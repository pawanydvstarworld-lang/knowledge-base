// src/dream-project/modules/TeacherPanel.jsx — Desktop-First Teacher Panel (Dream Project)
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { ref, onValue, set } from 'firebase/database';
import { db, auth } from '../../firebase';
import * as assetManager from '../services/assetManager';

const rawImages = assetManager.ASSET_PATHS?.images || assetManager.IMAGE_PATHS || {};
const rawAnims = assetManager.ASSET_PATHS?.animations || assetManager.ANIMATION_PATHS || {};

const ASSETS = {
  assistantBadge: rawImages.assistantTeacherBadge || '/assets/images/assistant-teacher-badge.webp',
  batchBanner: rawImages.coachingBatchBanner || '/assets/images/coaching-batch-banner.webp',
  needsCheck: rawImages.copyNeedsCheck || '/assets/images/copy-needs-check.webp',
  checkedStamp: rawImages.copyCheckedStamp || '/assets/images/copy-checked-stamp.webp',
  liveBoard: rawImages.teachLiveBoard || '/assets/images/teach-live-board.webp',
  teacherAvatar: rawImages.avatarTeacherDefault || '/assets/images/avatar-teacher-default.webp',
  liveRoomActive: rawAnims.liveRoomActive || '/assets/animations/live-room-active.json',
  quizLivePulse: rawAnims.quizLivePulse || '/assets/animations/quiz-live-pulse.json',
  copyCheckDone: rawAnims.copyCheckDone || '/assets/animations/copy-check-done.json'
};

const QUIZ_SEAT_CAP = 20;
const ALLOWED_MIME = ['image/webp', 'image/png', 'image/jpeg'];
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const PROFANITY_LIST = ['abuse', 'profane', 'badword_test', 'spam_test'];

// Mandatory Security Validation Helper (Malware/Magic-Byte + Profanity + Integrity)
export async function validateUploadSecurity({ file, textFields = [] }) {
  const combinedText = textFields.join(' ').toLowerCase();
  if (PROFANITY_LIST.some((word) => combinedText.includes(word))) {
    return { ok: false, error: 'Rejected: Abusive or profane text detected in content/metadata.' };
  }

  if (!file) return { ok: true };

  if (!file.size || file.size <= 0) {
    return { ok: false, error: 'Rejected: Corrupted or zero-byte file.' };
  }
  if (file.size > MAX_FILE_BYTES) {
    return { ok: false, error: 'Rejected: File exceeds maximum allowed size (5 MB).' };
  }
  if (file.type && !ALLOWED_MIME.includes(file.type)) {
    return { ok: false, error: 'Rejected: Unsupported or potentially unsafe file format.' };
  }

  // Magic-byte header check for JPEG / PNG / WEBP
  try {
    const buf = await file.slice(0, 12).arrayBuffer();
    const bytes = new Uint8Array(buf);
    const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    const isPng =
      bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
    const isWebp =
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50;

    if (!isJpeg && !isPng && !isWebp) {
      return { ok: false, error: 'Rejected: File signature/header failed security check.' };
    }
  } catch (_) {
    return { ok: false, error: 'Rejected: File integrity check failed.' };
  }

  return { ok: true };
}

function getSoundEnabled() {
  if (typeof assetManager.isSoundEnabled === 'function') return Boolean(assetManager.isSoundEnabled());
  if (typeof assetManager.isSfxMuted === 'function') return !assetManager.isSfxMuted();
  return true;
}

function playCue(key, enabled) {
  if (!enabled) return;
  if (typeof assetManager.playSound === 'function') {
    try {
      assetManager.playSound(key);
    } catch (_) {}
  }
}

function toEmbedUrl(url = '') {
  const raw = String(url || '').trim();
  if (!raw) return '';
  const ytMatch = raw.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|live\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  if (ytMatch?.[1]) return `https://www.youtube.com/embed/${ytMatch[1]}`;
  return '';
}

function SafeImg({ src, alt, fallback = '📘', size = 36, rounded = 'rounded-3' }) {
  const [broken, setBroken] = useState(false);
  if (broken || !src) {
    return (
      <span
        className={`d-inline-flex align-items-center justify-content-center bg-light border ${rounded}`}
        style={{ width: `${size}px`, height: `${size}px`, fontSize: `${Math.round(size * 0.5)}px` }}
      >
        {fallback}
      </span>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      onError={() => setBroken(true)}
      className={rounded}
      style={{ width: `${size}px`, height: `${size}px`, objectFit: 'cover' }}
    />
  );
}

const DEFAULT_BATCHES = [
  {
    id: 'batch-10-maths-a',
    title: 'Class 10 Mathematics — Foundation Batch',
    className: 'Class 10',
    coachingName: 'Knowledge Base Coaching Centre',
    description: 'Concept building, chapter routine tracking, live quizzes, and copy reviews.',
    modes: { liveClasses: true, quizzes: true, autoAssist: true },
    // Purely free UI now; schema structured for future paid courses/batches/notes/worksheets/video
    monetization: {
      isPaid: false,
      tier: 'free',
      priceAmount: 0,
      currency: 'INR',
      billingReady: true
    },
    assistantTeachers: [
      { id: 'at-1', name: 'Neha Sharma', className: 'Class 10', subject: 'Science', scope: 'Doubts & Copy Review' }
    ],
    joinRequests: [
      { id: 'jr-1', name: 'Kabir Joshi', className: 'Class 10', status: 'pending' }
    ],
    students: [
      {
        uid: 'stu-101',
        name: 'Aarav Verma',
        milestone: 'Ch 5 • Practice Done',
        copyPen: 'Submitted',
        quizScore: '90%',
        needsAttention: false,
        feedback: ''
      },
      {
        uid: 'stu-102',
        name: 'Diya Patel',
        milestone: 'Ch 5 • Notes Pending',
        copyPen: 'Pending',
        quizScore: '60%',
        needsAttention: true,
        feedback: 'Complete AP formula practice set.'
      }
    ],
    subjects: [
      {
        id: 'sub-maths',
        name: 'Mathematics',
        chapters: [
          {
            id: 'ch-ap',
            title: 'Arithmetic Progressions',
            routineChecklist: {
              notes: true,
              copyPenPractice: true,
              dailyTask: false,
              quizOrWorksheet: false,
              liveClasses: true
            },
            items: [
              { id: 'it-1', type: 'Notes', title: 'nth Term & Sum of n Terms Notes', dueDate: '' },
              { id: 'it-2', type: 'Daily Task', title: 'Solve 6 word problems in copy', dueDate: '2026-12-18' }
            ]
          }
        ]
      }
    ],
    schedules: [
      {
        id: 'sch-1',
        date: '2026-12-16',
        time: '18:00',
        topic: 'AP & Live Quiz Practice',
        platform: 'YouTube Live',
        link: ''
      }
    ],
    liveTeach: {
      active: false,
      platform: 'YouTube Live',
      streamUrl: '',
      sidePanelMode: 'notes', // notes | diagram | quiz
      noteText: 'Key Formula: a_n = a + (n - 1)d • S_n = n/2 [2a + (n - 1)d]',
      diagramCaption: 'AP Step Progression & Common Difference Diagram',
      quizActive: false,
      quizQuestion: 'Find the 10th term of AP: 2, 7, 12...',
      quizOptions: ['42', '47', '52', '37'],
      quizSeatCap: QUIZ_SEAT_CAP,
      activeSeats: 14,
      responsesCount: 9,
      alertMsg: ''
    },
    worksheets: [],
    copySubmissions: [
      {
        id: 'cp-1',
        studentName: 'Aarav Verma',
        chapter: 'Arithmetic Progressions',
        fileName: 'aarav_ap_copy.jpg',
        status: 'Needs Check',
        feedback: '',
        submittedAt: 'End of Class'
      },
      {
        id: 'cp-2',
        studentName: 'Sneha Rao',
        chapter: 'Arithmetic Progressions',
        fileName: 'sneha_ap_copy.jpg',
        status: 'Checked',
        feedback: 'Clean steps! Check sign in Q4.',
        submittedAt: 'End of Class'
      }
    ]
  }
];

export default function TeacherPanel({ currentUser, onLaunchLiveRoom, initialSection = 'curriculum' }) {
  const uid = currentUser?.uid || auth?.currentUser?.uid || 'teacher-local';
  const teacherName = currentUser?.name || auth?.currentUser?.displayName || 'Teacher';
  const teacherPhoto = currentUser?.photoURL || auth?.currentUser?.photoURL || '';

  const [batches, setBatches] = useState(DEFAULT_BATCHES);
  const [activeBatchId, setActiveBatchId] = useState(DEFAULT_BATCHES[0].id);
  const [activeSection, setActiveSection] = useState(initialSection); // curriculum | roster | assistants | live | worksheets | copybox
  const [banner, setBanner] = useState('');
  const [errorBanner, setErrorBanner] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(() => getSoundEnabled());

  const batchesRef = useRef(batches);
  batchesRef.current = batches;

  // + Create Batch Modal State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createForm, setCreateForm] = useState({
    title: '',
    className: 'Class 10',
    coachingName: '',
    description: '',
    liveClasses: true,
    quizzes: true,
    autoAssist: true
  });

  // Curriculum & Routine State
  const [subjectInput, setSubjectInput] = useState('');
  const [chapterInputs, setChapterInputs] = useState({});
  const [addModal, setAddModal] = useState(null); // { subjectId, chapterId, type }
  const [itemForm, setItemForm] = useState({ title: '', dueDate: '', detail: '' });

  // Roster & Assistant Teacher State
  const [inviteForm, setInviteForm] = useState({ name: '', className: 'Class 10' });
  const [assistantForm, setAssistantForm] = useState({
    name: '',
    className: 'Class 10',
    subject: '',
    scope: 'Doubts & Copy Check'
  });

  // Schedule & Teach Live State
  const [scheduleForm, setScheduleForm] = useState({
    date: '',
    time: '',
    topic: '',
    platform: 'YouTube Live',
    link: ''
  });
  const [customQuizQ, setCustomQuizQ] = useState('');
  const [customQuizOpts, setCustomQuizOpts] = useState('Option A, Option B, Option C, Option D');

  // Manual Worksheet Builder State (No JSON paste/import)
  const [wsForm, setWsForm] = useState({
    title: '',
    chapter: '',
    questionText: '',
    optionsText: 'Option A, Option B, Option C, Option D',
    correctAnswer: 'Option A',
    imageFile: null,
    imageCaption: ''
  });
  const [wsQuestions, setWsQuestions] = useState([]);

  // End-of-Class Copy Photo Chat Box State
  const [copyFilter, setCopyFilter] = useState('All'); // All | Needs Check | Checked
  const [copyDraft, setCopyDraft] = useState({
    studentName: '',
    chapter: '',
    photoFile: null,
    caption: ''
  });
  const [feedbackInputs, setFeedbackInputs] = useState({});

  useEffect(() => {
    setActiveSection(initialSection || 'curriculum');
  }, [initialSection]);

  useEffect(() => {
    setSoundEnabled(getSoundEnabled());
    if (!uid || uid === 'teacher-local') return;
    const unsub = onValue(ref(db, `dreamProject/teacherPanels/${uid}/batches`), (snap) => {
      const val = snap.val();
      if (val && typeof val === 'object') {
        const parsed = Object.entries(val).map(([id, data]) => ({ id, ...(data || {}) }));
        if (parsed.length > 0) {
          setBatches(parsed);
          setActiveBatchId((prev) => (parsed.some((b) => b.id === prev) ? prev : parsed[0].id));
        }
      }
    });
    return () => unsub();
  }, [uid]);

  const batch = useMemo(
    () => batches.find((b) => b.id === activeBatchId) || batches[0],
    [batches, activeBatchId]
  );

  const persistBatch = async (nextBatch) => {
    if (!uid || uid === 'teacher-local' || !nextBatch?.id) return;
    try {
      await set(ref(db, `dreamProject/teacherPanels/${uid}/batches/${nextBatch.id}`), nextBatch);
    } catch (_) {}
  };

  // Explicit state + DB persistence (avoids duplicate writes in React StrictMode)
  const mutateBatch = (fn) => {
    const current = batchesRef.current.find((item) => item.id === batch?.id);
    if (!current) return;
    const updated = fn(current);
    batchesRef.current = batchesRef.current.map((item) => (item.id === updated.id ? updated : item));
    setBatches(batchesRef.current);
    void persistBatch(updated);
  };

  const notifyInfo = (msg, cue = 'batchActionSuccess') => {
    setErrorBanner('');
    setBanner(msg);
    if (cue) playCue(cue, soundEnabled);
  };

  const notifyError = (msg) => {
    setBanner('');
    setErrorBanner(msg);
  };

  // 1. Create Batch Wizard
  const handleCreateBatch = async (e) => {
    e.preventDefault();
    const check = await validateUploadSecurity({
      textFields: [createForm.title, createForm.className, createForm.coachingName, createForm.description]
    });
    if (!check.ok) return notifyError(check.error);

    const id = `batch-${Date.now()}`;
    const created = {
      id,
      title: createForm.title.trim(),
      className: createForm.className.trim() || 'Class 10',
      coachingName: createForm.coachingName.trim() || 'Independent Coaching',
      description: createForm.description.trim(),
      ownerId: uid,
      modes: {
        liveClasses: Boolean(createForm.liveClasses),
        quizzes: Boolean(createForm.quizzes),
        autoAssist: Boolean(createForm.autoAssist)
      },
      monetization: {
        isPaid: false,
        tier: 'free',
        priceAmount: 0,
        currency: 'INR',
        billingReady: true
      },
      assistantTeachers: [],
      joinRequests: [],
      students: [],
      subjects: [{ id: `sub-${Date.now()}`, name: 'General', chapters: [] }],
      schedules: [],
      liveTeach: {
        active: false,
        platform: 'YouTube Live',
        streamUrl: '',
        sidePanelMode: 'notes',
        noteText: 'Welcome to Teach Live! Notes & diagrams appear here alongside live quiz.',
        diagramCaption: 'Class Diagram Preview',
        quizActive: false,
        quizQuestion: '',
        quizOptions: ['Option A', 'Option B', 'Option C', 'Option D'],
        quizSeatCap: QUIZ_SEAT_CAP,
        activeSeats: 0,
        responsesCount: 0,
        alertMsg: ''
      },
      worksheets: [],
      copySubmissions: []
    };

    const nextBatches = [created, ...batchesRef.current];
    batchesRef.current = nextBatches;
    setBatches(nextBatches);
    setActiveBatchId(id);
    await persistBatch(created);
    setShowCreateModal(false);
    setCreateForm({
      title: '',
      className: 'Class 10',
      coachingName: '',
      description: '',
      liveClasses: true,
      quizzes: true,
      autoAssist: true
    });
    notifyInfo(`Batch "${created.title}" created.`);
  };

  // 2. Subject -> Chapter + Routine Checklist + Quick + Add
  const handleAddSubject = () => {
    const name = subjectInput.trim();
    if (!name) return;
    mutateBatch((b) => ({
      ...b,
      subjects: [...(b.subjects || []), { id: `sub-${Date.now()}`, name, chapters: [] }]
    }));
    setSubjectInput('');
    notifyInfo(`Subject "${name}" added.`);
  };

  const handleAddChapter = (subjectId) => {
    const key = `${batch.id}__${subjectId}`;
    const title = (chapterInputs[key] || '').trim();
    if (!title) return;
    mutateBatch((b) => ({
      ...b,
      subjects: (b.subjects || []).map((s) =>
        s.id !== subjectId
          ? s
          : {
              ...s,
              chapters: [
                ...(s.chapters || []),
                {
                  id: `ch-${Date.now()}`,
                  title,
                  routineChecklist: {
                    notes: false,
                    copyPenPractice: false,
                    dailyTask: false,
                    quizOrWorksheet: false,
                    liveClasses: false
                  },
                  items: []
                }
              ]
            }
      )
    }));
    setChapterInputs((p) => ({ ...p, [key]: '' }));
    notifyInfo(`Chapter "${title}" added.`);
  };

  const handleSaveChapterItem = (e) => {
    e.preventDefault();
    if (!addModal || !itemForm.title.trim()) return;
    const { subjectId, chapterId, type } = addModal;
    mutateBatch((b) => ({
      ...b,
      subjects: (b.subjects || []).map((s) =>
        s.id !== subjectId
          ? s
          : {
              ...s,
              chapters: (s.chapters || []).map((ch) =>
                ch.id !== chapterId
                  ? ch
                  : {
                      ...ch,
                      items: [
                        ...(ch.items || []),
                        {
                          id: `item-${Date.now()}`,
                          type,
                          title: itemForm.title.trim(),
                          dueDate: itemForm.dueDate || '',
                          detail: itemForm.detail.trim()
                        }
                      ]
                    }
              )
            }
      )
    }));
    setAddModal(null);
    setItemForm({ title: '', dueDate: '', detail: '' });
    notifyInfo(`${type} added to chapter.`);
  };

  const handleToggleRoutine = (subjectId, chapterId, field) => {
    mutateBatch((b) => ({
      ...b,
      subjects: (b.subjects || []).map((s) =>
        s.id !== subjectId
          ? s
          : {
              ...s,
              chapters: (s.chapters || []).map((ch) =>
                ch.id !== chapterId
                  ? ch
                  : {
                      ...ch,
                      routineChecklist: {
                        ...(ch.routineChecklist || {}),
                        [field]: !ch.routineChecklist?.[field]
                      }
                    }
              )
            }
      )
    }));
  };

  // 3. Student Invites, Join Requests & Assistant Teachers
  const handleInviteStudent = (e) => {
    e.preventDefault();
    if (!inviteForm.name.trim()) return;
    mutateBatch((b) => ({
      ...b,
      students: [
        ...(b.students || []),
        {
          uid: `stu-${Date.now()}`,
          name: inviteForm.name.trim(),
          className: inviteForm.className,
          milestone: 'Invited',
          copyPen: 'Pending',
          quizScore: '—',
          needsAttention: false,
          feedback: ''
        }
      ]
    }));
    setInviteForm({ name: '', className: batch?.className || 'Class 10' });
    notifyInfo('Student invited to batch.');
  };

  const handleJoinDecision = (reqId, approve) => {
    mutateBatch((b) => {
      const target = (b.joinRequests || []).find((r) => r.id === reqId);
      const remaining = (b.joinRequests || []).filter((r) => r.id !== reqId);
      const nextStudents =
        approve && target
          ? [
              ...(b.students || []),
              {
                uid: `stu-${Date.now()}`,
                name: target.name,
                milestone: 'Joined',
                copyPen: 'Pending',
                quizScore: '—',
                needsAttention: false,
                feedback: ''
              }
            ]
          : b.students || [];
      return { ...b, joinRequests: remaining, students: nextStudents };
    });
    notifyInfo(approve ? 'Join request approved.' : 'Join request rejected.');
  };

  const handleAddAssistant = (e) => {
    e.preventDefault();
    if (!assistantForm.name.trim() || !assistantForm.subject.trim()) return;
    mutateBatch((b) => ({
      ...b,
      assistantTeachers: [
        ...(b.assistantTeachers || []),
        {
          id: `at-${Date.now()}`,
          name: assistantForm.name.trim(),
          className: assistantForm.className.trim() || b.className,
          subject: assistantForm.subject.trim(),
          scope: assistantForm.scope.trim() || 'Doubts & Copy Check'
        }
      ]
    }));
    setAssistantForm({
      name: '',
      className: batch?.className || 'Class 10',
      subject: '',
      scope: 'Doubts & Copy Check'
    });
    notifyInfo('Assistant teacher and scope saved.');
  };

  // 4. Class Scheduling + Live / Teach Live Room Controls
  const handleScheduleClass = (e) => {
    e.preventDefault();
    if (!scheduleForm.topic.trim() || !scheduleForm.date || !scheduleForm.time) return;
    mutateBatch((b) => ({
      ...b,
      schedules: [
        {
          id: `sch-${Date.now()}`,
          ...scheduleForm,
          topic: scheduleForm.topic.trim(),
          link: scheduleForm.link.trim()
        },
        ...(b.schedules || [])
      ]
    }));
    setScheduleForm({ date: '', time: '', topic: '', platform: 'YouTube Live', link: '' });
    notifyInfo('Class scheduled and added to upcoming card.');
  };

  const handleToggleTeachLive = (active) => {
    mutateBatch((b) => ({
      ...b,
      liveTeach: {
        ...(b.liveTeach || {}),
        active,
        quizActive: active ? Boolean(b.liveTeach?.quizActive) : false,
        alertMsg: active
          ? `Live / Teach Live started on ${b.liveTeach?.platform || 'YouTube Live'} (Seat cap: ${QUIZ_SEAT_CAP}).`
          : 'Returned to normal class view.'
      }
    }));
    notifyInfo(
      active ? 'Teach Live session started.' : 'Teach Live session ended.',
      active ? 'teacherQuizLaunch' : null
    );
  };

  const handleLaunchInstantQuiz = () => {
    const seats = Number(batch?.liveTeach?.activeSeats || 0);
    if (seats >= QUIZ_SEAT_CAP) {
      return notifyError(`Live quiz seat cap (${QUIZ_SEAT_CAP}) reached.`);
    }
    const qText = customQuizQ.trim() || batch?.liveTeach?.quizQuestion || 'Quick Class Check Question';
    const opts = customQuizOpts
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean);

    mutateBatch((b) => ({
      ...b,
      liveTeach: {
        ...(b.liveTeach || {}),
        active: true,
        sidePanelMode: 'quiz',
        quizActive: true,
        quizQuestion: qText,
        quizOptions: opts.length >= 2 ? opts : ['Option A', 'Option B', 'Option C', 'Option D'],
        responsesCount: (b.liveTeach?.responsesCount || 0) + 1,
        alertMsg: `Quiz pushed to students (Seat cap: ${QUIZ_SEAT_CAP}).`
      }
    }));
    notifyInfo('Instant live quiz launched! Sound/in-app alert sent to students.', 'teacherQuizLaunch');
  };

  const handleReturnFromQuizToClass = () => {
    mutateBatch((b) => ({
      ...b,
      liveTeach: {
        ...(b.liveTeach || {}),
        quizActive: false,
        sidePanelMode: 'notes',
        alertMsg: 'Returned smoothly to class notes/board view.'
      }
    }));
    notifyInfo('Smoothly returned to normal class/notes view.', null);
  };

  // 5. Manual Worksheet Builder (No JSON paste/import)
  const handleAddWorksheetQuestion = async () => {
    if (!wsForm.questionText.trim()) return;
    const check = await validateUploadSecurity({
      file: wsForm.imageFile,
      textFields: [wsForm.title, wsForm.chapter, wsForm.questionText, wsForm.optionsText, wsForm.imageCaption]
    });
    if (!check.ok) return notifyError(check.error);

    const options = wsForm.optionsText
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean);

    setWsQuestions((prev) => [
      ...prev,
      {
        id: `wq-${Date.now()}`,
        questionText: wsForm.questionText.trim(),
        options: options.length >= 2 ? options : ['Option A', 'Option B'],
        correctAnswer: wsForm.correctAnswer.trim() || options[0] || 'Option A',
        imageName: wsForm.imageFile?.name || '',
        imageCaption: wsForm.imageCaption.trim()
      }
    ]);
    setWsForm((p) => ({ ...p, questionText: '', imageFile: null, imageCaption: '' }));
    notifyInfo('Question added manually to worksheet.', null);
  };

  const handleSaveWorksheet = (publish) => {
    if (!wsForm.title.trim() && wsQuestions.length === 0) return;
    const entry = {
      id: `ws-${Date.now()}`,
      title: wsForm.title.trim() || 'Manual Worksheet',
      chapter: wsForm.chapter.trim(),
      status: publish ? 'published' : 'draft',
      monetization: { isPaid: false, tier: 'free' },
      questions: wsQuestions,
      updatedAt: new Date().toLocaleString()
    };
    mutateBatch((b) => ({
      ...b,
      worksheets: [entry, ...(b.worksheets || [])]
    }));
    notifyInfo(
      publish
        ? `Worksheet "${entry.title}" published.`
        : `Worksheet "${entry.title}" saved as draft.`
    );
    if (publish) {
      setWsForm({
        title: '',
        chapter: '',
        questionText: '',
        optionsText: 'Option A, Option B, Option C, Option D',
        correctAnswer: 'Option A',
        imageFile: null,
        imageCaption: ''
      });
      setWsQuestions([]);
    }
  };

  // 6. End-of-Class Copy Photo Chat Box + Checking Flow
  const handleSubmitCopyPhoto = async (e) => {
    e.preventDefault();
    if (!copyDraft.studentName.trim()) return;
    const check = await validateUploadSecurity({
      file: copyDraft.photoFile,
      textFields: [copyDraft.studentName, copyDraft.chapter, copyDraft.caption]
    });
    if (!check.ok) return notifyError(check.error);

    const newSub = {
      id: `cp-${Date.now()}`,
      studentName: copyDraft.studentName.trim(),
      chapter: copyDraft.chapter.trim() || 'Current Chapter',
      fileName: copyDraft.photoFile?.name || 'copy-photo.jpg',
      caption: copyDraft.caption.trim(),
      status: 'Needs Check',
      feedback: '',
      submittedAt: 'Just now'
    };

    mutateBatch((b) => ({
      ...b,
      copySubmissions: [newSub, ...(b.copySubmissions || [])]
    }));
    setCopyDraft({ studentName: '', chapter: '', photoFile: null, caption: '' });
    notifyInfo(`Copy photo received from ${newSub.studentName} (Needs Check).`, 'copySubmissionAlert');
  };

  const handleMarkCopyChecked = (subId) => {
    const reply = (feedbackInputs[subId] || '').trim();
    mutateBatch((b) => ({
      ...b,
      copySubmissions: (b.copySubmissions || []).map((item) =>
        item.id !== subId
          ? item
          : {
              ...item,
              status: 'Checked',
              feedback: reply || item.feedback || 'Checked by teacher.'
            }
      )
    }));
    notifyInfo('Copy marked as Checked with feedback.', 'batchActionSuccess');
  };

  const pendingCopyCount = useMemo(
    () => (batch?.copySubmissions || []).filter((c) => c.status === 'Needs Check').length,
    [batch]
  );

  const filteredCopySubmissions = useMemo(() => {
    const list = batch?.copySubmissions || [];
    if (copyFilter === 'All') return list;
    return list.filter((c) => c.status === copyFilter);
  }, [batch, copyFilter]);

  const upcomingSchedule = batch?.schedules?.[0] || null;
  const liveState = batch?.liveTeach || {};
  const embedUrl = toEmbedUrl(liveState.streamUrl);

  return (
    <div className="container-fluid py-3">
      {banner && (
        <div className="alert alert-success py-2 px-3 small rounded-3 d-flex justify-content-between align-items-center mb-3">
          <span>✅ {banner}</span>
          <button type="button" className="btn-close btn-sm" onClick={() => setBanner('')} />
        </div>
      )}
      {errorBanner && (
        <div className="alert alert-danger py-2 px-3 small rounded-3 d-flex justify-content-between align-items-center mb-3">
          <span>⚠️ {errorBanner}</span>
          <button type="button" className="btn-close btn-sm" onClick={() => setErrorBanner('')} />
        </div>
      )}

      {/* Desktop Top Header & Batch Bar */}
      <div className="card border-0 shadow-sm rounded-4 p-3 mb-3 bg-white">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div className="d-flex align-items-center gap-3">
            <SafeImg src={teacherPhoto || ASSETS.teacherAvatar} alt={teacherName} fallback="👨‍🏫" size={48} rounded="rounded-circle" />
            <div>
              <div className="d-flex align-items-center gap-2">
                <h5 className="fw-bold mb-0">{teacherName}</h5>
                <span className="badge bg-primary-subtle text-primary rounded-pill">Desktop Teacher Panel</span>
                <span className="badge bg-success-subtle text-success rounded-pill">Free Mode</span>
              </div>
              <div className="small text-muted">
                Batch: <strong>{batch?.title}</strong> • {batch?.className} • {batch?.coachingName}
              </div>
            </div>
          </div>

          <div className="d-flex flex-wrap gap-2">
            {typeof onLaunchLiveRoom === 'function' && (
              <button
                type="button"
                onClick={() => onLaunchLiveRoom('')}
                className="btn btn-sm btn-outline-danger rounded-pill px-3 fw-bold"
              >
                🔴 Open Live Room Module
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="btn btn-sm btn-primary rounded-pill px-4 fw-bold"
            >
              + Create Batch
            </button>
          </div>
        </div>

        {/* Batch Switcher */}
        <div className="d-flex flex-wrap gap-2 mt-3 pt-2 border-top">
          {batches.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setActiveBatchId(b.id)}
              className={`btn btn-sm rounded-pill px-3 ${
                b.id === batch?.id ? 'btn-dark fw-bold' : 'btn-light border'
              }`}
            >
              {b.title}
            </button>
          ))}
        </div>
      </div>

      {/* Batch Overview, Mode Toggles & Upcoming Class Card */}
      {batch && (
        <div className="row g-3 mb-3">
          <div className="col-xl-8">
            <div className="card border-0 shadow-sm rounded-4 p-3 h-100 bg-white">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
                <div className="d-flex align-items-center gap-3">
                  <SafeImg src={ASSETS.batchBanner} alt="Batch Overview" fallback="🏫" size={64} />
                  <div>
                    <div className="fw-bold">{batch.title}</div>
                    <div className="small text-muted">
                      Class: {batch.className} • Centre: {batch.coachingName}
                    </div>
                    {batch.description && <div className="small text-secondary mt-1">{batch.description}</div>}
                  </div>
                </div>

                <div className="d-flex flex-wrap gap-2">
                  {[
                    ['liveClasses', 'Live Classes'],
                    ['quizzes', 'Quizzes'],
                    ['autoAssist', 'App Auto-Assist']
                  ].map(([k, lbl]) => {
                    const isOn = Boolean(batch.modes?.[k]);
                    return (
                      <button
                        key={k}
                        type="button"
                        onClick={() =>
                          mutateBatch((b) => ({
                            ...b,
                            modes: { ...(b.modes || {}), [k]: !b.modes?.[k] }
                          }))
                        }
                        className={`btn btn-sm rounded-pill px-3 fw-bold ${
                          isOn ? 'btn-success' : 'btn-outline-secondary'
                        }`}
                      >
                        {lbl}: {isOn ? 'ON' : 'OFF'}
                      </button>
                    );
                  })}
                </div>
              </div>

              {batch.modes?.autoAssist && (
                <div className="mt-3 p-2 px-3 rounded-3 bg-light border small text-secondary">
                  <strong>App Auto-Assist:</strong> Suggests practice questions &amp; chapter milestones for your approval, and highlights pending copy checks / weak topics.
                </div>
              )}
            </div>
          </div>

          <div className="col-xl-4">
            <div className="card border-0 shadow-sm rounded-4 p-3 h-100 bg-white">
              <div className="d-flex justify-content-between align-items-center mb-1">
                <span className="small fw-bold text-primary">📅 Upcoming Class Card</span>
                {liveState.active && <span className="badge bg-danger rounded-pill">LIVE</span>}
              </div>
              {upcomingSchedule ? (
                <div className="small">
                  <div className="fw-bold">{upcomingSchedule.topic}</div>
                  <div className="text-muted">
                    {upcomingSchedule.date} at {upcomingSchedule.time} • {upcomingSchedule.platform}
                  </div>
                </div>
              ) : (
                <div className="small text-muted">No upcoming class scheduled yet.</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Desktop Section Tabs */}
      <div className="d-flex flex-wrap gap-2 mb-3">
        {[
          ['curriculum', '📚 Subject → Chapters & Routine'],
          ['roster', `👥 Students & Requests (${batch?.students?.length || 0})`],
          ['assistants', `🛡️ Assistant Teachers (${batch?.assistantTeachers?.length || 0})`],
          ['live', '🎥 Live / Teach Live & Schedule'],
          ['worksheets', '📝 Manual Worksheet'],
          ['copybox', `📷 Copy Photo Chat Box (${pendingCopyCount} Pending)`]
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setActiveSection(key)}
            className={`btn btn-sm rounded-pill px-3 ${
              activeSection === key ? 'btn-primary fw-bold' : 'btn-white border bg-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* SECTION 1: Subject -> Chapter Hierarchy, Routine Checklist & Quick + Add */}
      {activeSection === 'curriculum' && batch && (
        <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <h6 className="fw-bold mb-0">Subject → Chapter Hierarchy &amp; Routine Checklist</h6>
            <div className="d-flex gap-2">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Add Subject (e.g., Science)"
                value={subjectInput}
                onChange={(e) => setSubjectInput(e.target.value)}
              />
              <button type="button" onClick={handleAddSubject} className="btn btn-sm btn-dark rounded-pill px-3 fw-bold">
                + Subject
              </button>
            </div>
          </div>

          <div className="d-flex flex-column gap-3">
            {(batch.subjects || []).map((sub) => {
              const cKey = `${batch.id}__${sub.id}`;
              return (
                <div key={sub.id} className="p-3 rounded-3 border bg-light">
                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                    <div className="fw-bold">{sub.name}</div>
                    <div className="d-flex gap-2">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="New Chapter name..."
                        value={chapterInputs[cKey] || ''}
                        onChange={(e) => setChapterInputs((p) => ({ ...p, [cKey]: e.target.value }))}
                      />
                      <button
                        type="button"
                        onClick={() => handleAddChapter(sub.id)}
                        className="btn btn-sm btn-primary rounded-pill px-3 fw-bold"
                      >
                        + Chapter
                      </button>
                    </div>
                  </div>

                  <div className="d-flex flex-column gap-3">
                    {(sub.chapters || []).map((ch) => (
                      <div key={ch.id} className="p-3 rounded-3 bg-white border">
                        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                          <div className="fw-bold small">{ch.title}</div>
                          <div className="d-flex flex-wrap gap-1">
                            {['Notes', 'Quiz', 'Practice', 'Worksheet', 'Daily Task', 'Live Class'].map((act) => (
                              <button
                                key={act}
                                type="button"
                                onClick={() => {
                                  setAddModal({ subjectId: sub.id, chapterId: ch.id, type: act });
                                  setItemForm({ title: '', dueDate: '', detail: '' });
                                }}
                                className="btn btn-sm btn-outline-primary rounded-pill px-2 py-0"
                                style={{ fontSize: '11px' }}
                              >
                                + {act}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="d-flex flex-wrap gap-3 small p-2 rounded bg-light mb-2">
                          {[
                            ['notes', 'Notes'],
                            ['copyPenPractice', 'Copy-Pen Practice'],
                            ['dailyTask', 'Daily Task'],
                            ['quizOrWorksheet', 'Quiz / Worksheet'],
                            ['liveClasses', 'Live Classes']
                          ].map(([rKey, rLbl]) => (
                            <label key={rKey} className="d-flex align-items-center gap-1 mb-0">
                              <input
                                type="checkbox"
                                checked={Boolean(ch.routineChecklist?.[rKey])}
                                onChange={() => handleToggleRoutine(sub.id, ch.id, rKey)}
                              />
                              <span>{rLbl}</span>
                            </label>
                          ))}
                        </div>

                        {(ch.items || []).length > 0 && (
                          <div className="d-flex flex-wrap gap-2">
                            {ch.items.map((it) => (
                              <span key={it.id} className="badge bg-secondary-subtle text-dark rounded-pill px-3 py-2">
                                {it.type}: {it.title} {it.dueDate ? `(Due: ${it.dueDate})` : ''}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION 2: Student Roster, Invites & Join Requests */}
      {activeSection === 'roster' && batch && (
        <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
          <h6 className="fw-bold mb-3">Student Invites, Join Requests &amp; Roster</h6>

          <form onSubmit={handleInviteStudent} className="row g-2 mb-3">
            <div className="col-md-5">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Student name for direct invite..."
                value={inviteForm.name}
                onChange={(e) => setInviteForm((p) => ({ ...p, name: e.target.value }))}
              />
            </div>
            <div className="col-md-4">
              <input
                type="text"
                className="form-control form-control-sm"
                value={inviteForm.className}
                onChange={(e) => setInviteForm((p) => ({ ...p, className: e.target.value }))}
              />
            </div>
            <div className="col-md-3">
              <button type="submit" className="btn btn-sm btn-primary rounded-pill w-100 fw-bold">
                + Send Invite
              </button>
            </div>
          </form>

          {(batch.joinRequests || []).length > 0 && (
            <div className="mb-3">
              <div className="small fw-bold mb-2">Join Requests</div>
              {batch.joinRequests.map((req) => (
                <div
                  key={req.id}
                  className="p-2 px-3 rounded-3 border bg-warning-subtle d-flex justify-content-between align-items-center mb-2"
                >
                  <span className="small fw-semibold">
                    {req.name} ({req.className})
                  </span>
                  <div className="d-flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleJoinDecision(req.id, true)}
                      className="btn btn-sm btn-success rounded-pill px-3 py-0"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleJoinDecision(req.id, false)}
                      className="btn btn-sm btn-outline-danger rounded-pill px-3 py-0"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="table-responsive">
            <table className="table table-sm align-middle small mb-0">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Milestone</th>
                  <th>Copy-Pen</th>
                  <th>Quiz Score</th>
                  <th>Attention / Feedback</th>
                </tr>
              </thead>
              <tbody>
                {(batch.students || []).map((st) => (
                  <tr key={st.uid}>
                    <td className="fw-semibold">{st.name}</td>
                    <td>{st.milestone}</td>
                    <td>{st.copyPen}</td>
                    <td>{st.quizScore}</td>
                    <td>
                      {st.needsAttention && <span className="badge bg-danger rounded-pill me-2">Needs Attention</span>}
                      <span className="text-muted">{st.feedback || '—'}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SECTION 3: Assistant Teachers & Teaching Scope */}
      {activeSection === 'assistants' && batch && (
        <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
          <div className="d-flex align-items-center gap-2 mb-3">
            <SafeImg src={ASSETS.assistantBadge} alt="Assistant Teacher" fallback="🛡️" size={36} />
            <h6 className="fw-bold mb-0">Assistant Teachers &amp; Assigned Teaching Scope</h6>
          </div>

          <form onSubmit={handleAddAssistant} className="row g-2 mb-3">
            <div className="col-md-3">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Assistant Teacher Name"
                value={assistantForm.name}
                onChange={(e) => setAssistantForm((p) => ({ ...p, name: e.target.value }))}
              />
            </div>
            <div className="col-md-2">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Class"
                value={assistantForm.className}
                onChange={(e) => setAssistantForm((p) => ({ ...p, className: e.target.value }))}
              />
            </div>
            <div className="col-md-3">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Subject"
                value={assistantForm.subject}
                onChange={(e) => setAssistantForm((p) => ({ ...p, subject: e.target.value }))}
              />
            </div>
            <div className="col-md-2">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Scope"
                value={assistantForm.scope}
                onChange={(e) => setAssistantForm((p) => ({ ...p, scope: e.target.value }))}
              />
            </div>
            <div className="col-md-2">
              <button type="submit" className="btn btn-sm btn-primary rounded-pill w-100 fw-bold">
                + Add
              </button>
            </div>
          </form>

          <div className="d-flex flex-column gap-2">
            {(batch.assistantTeachers || []).map((at) => (
              <div key={at.id} className="p-3 rounded-3 border bg-light d-flex justify-content-between align-items-center">
                <div>
                  <div className="fw-bold small">{at.name}</div>
                  <div className="small text-muted">
                    Class: <strong>{at.className}</strong> • Subject: <strong>{at.subject}</strong> • Scope: {at.scope}
                  </div>
                </div>
                <span className="badge bg-info-subtle text-dark rounded-pill px-3 py-2">Scoped Assistant</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 4: Live / Teach Live Room + Side-Panel Quiz/Notes/Diagram + Scheduling */}
      {activeSection === 'live' && batch && (
        <div className="row g-3">
          <div className="col-lg-7">
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-3">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <div>
                  <h6 className="fw-bold mb-0">Unified Teach Live Room</h6>
                  <div className="small text-muted">
                    Host/Controller/Observer mode • Quiz Seat Cap: <strong>{QUIZ_SEAT_CAP}</strong> • Live Responses:{' '}
                    <strong>{liveState.responsesCount || 0}</strong>
                  </div>
                </div>
                <div className="d-flex gap-2">
                  {!liveState.active ? (
                    <button
                      type="button"
                      onClick={() => handleToggleTeachLive(true)}
                      className="btn btn-sm btn-danger rounded-pill px-3 fw-bold"
                    >
                      ▶ Start Teach Live
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleToggleTeachLive(false)}
                      className="btn btn-sm btn-outline-dark rounded-pill px-3 fw-bold"
                    >
                      ■ End Teach Live
                    </button>
                  )}
                </div>
              </div>

              <div className="row g-2 mb-3">
                <div className="col-md-4">
                  <select
                    className="form-select form-select-sm"
                    value={liveState.platform || 'YouTube Live'}
                    onChange={(e) =>
                      mutateBatch((b) => ({
                        ...b,
                        liveTeach: { ...(b.liveTeach || {}), platform: e.target.value }
                      }))
                    }
                  >
                    <option value="YouTube Live">YouTube Live</option>
                    <option value="Google Meet">Google Meet</option>
                    <option value="Custom Stream">Custom Link</option>
                  </select>
                </div>
                <div className="col-md-8">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Paste YouTube Live / Google Meet / Stream URL..."
                    value={liveState.streamUrl || ''}
                    onChange={(e) =>
                      mutateBatch((b) => ({
                        ...b,
                        liveTeach: { ...(b.liveTeach || {}), streamUrl: e.target.value }
                      }))
                    }
                  />
                </div>
              </div>

              {embedUrl ? (
                <div className="ratio ratio-16x9 rounded-3 overflow-hidden border mb-3">
                  <iframe src={embedUrl} title="Live Stream Preview" allowFullScreen />
                </div>
              ) : (
                <div className="p-3 rounded-3 border bg-light d-flex justify-content-between align-items-center mb-3">
                  <div className="small">
                    <strong>{liveState.platform || 'External Session'}</strong> — Embed not available or link external.
                  </div>
                  {liveState.streamUrl && (
                    <a
                      href={liveState.streamUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-sm btn-primary rounded-pill px-3 fw-bold"
                    >
                      Launch External ↗
                    </a>
                  )}
                </div>
              )}

              {/* Instant Quiz Trigger & Smooth Return */}
              <div className="p-3 rounded-3 border bg-light">
                <div className="small fw-bold mb-2">Instant Quiz Trigger &amp; Smooth Return</div>
                <div className="row g-2 mb-2">
                  <div className="col-md-6">
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="Quick live question..."
                      value={customQuizQ}
                      onChange={(e) => setCustomQuizQ(e.target.value)}
                    />
                  </div>
                  <div className="col-md-6">
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="Options (comma-separated)"
                      value={customQuizOpts}
                      onChange={(e) => setCustomQuizOpts(e.target.value)}
                    />
                  </div>
                </div>
                <div className="d-flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleLaunchInstantQuiz}
                    className="btn btn-sm btn-success rounded-pill px-3 fw-bold"
                  >
                    ⚡ Launch Instant Quiz
                  </button>
                  {liveState.quizActive && (
                    <button
                      type="button"
                      onClick={handleReturnFromQuizToClass}
                      className="btn btn-sm btn-outline-primary rounded-pill px-3 fw-bold"
                    >
                      ↩ Return to Class / Notes
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-5">
            {/* Side-Panel: Quiz / Notes / Diagram */}
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-3">
              <div className="d-flex justify-content-between align-items-center gap-2 mb-2">
                <span className="small fw-bold">Side Panel ({liveState.sidePanelMode || 'notes'})</span>
                <div className="btn-group btn-group-sm">
                  {['notes', 'diagram', 'quiz'].map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() =>
                        mutateBatch((b) => ({
                          ...b,
                          liveTeach: { ...(b.liveTeach || {}), sidePanelMode: mode }
                        }))
                      }
                      className={`btn ${
                        liveState.sidePanelMode === mode ? 'btn-dark' : 'btn-outline-secondary'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              {liveState.sidePanelMode === 'quiz' ? (
                <div className="p-3 rounded-3 border bg-light small">
                  <div className="fw-bold mb-1">Active Quiz: {liveState.quizQuestion}</div>
                  <div className="text-muted mb-2">
                    Responses: <strong>{liveState.responsesCount || 0}</strong> • Cap: <strong>{QUIZ_SEAT_CAP}</strong>
                  </div>
                  {(liveState.quizOptions || []).map((opt, idx) => (
                    <div key={idx} className="p-2 rounded bg-white border mb-1">
                      <strong>{String.fromCharCode(65 + idx)}.</strong> {opt}
                    </div>
                  ))}
                </div>
              ) : liveState.sidePanelMode === 'diagram' ? (
                <div className="p-3 rounded-3 border bg-light text-center">
                  <SafeImg src={ASSETS.liveBoard} alt="Diagram Board" fallback="📐" size={96} />
                  <div className="small fw-bold mt-2">{liveState.diagramCaption}</div>
                </div>
              ) : (
                <div className="p-3 rounded-3 border bg-light small">
                  <div className="fw-bold mb-1">Class Notes</div>
                  <div>{liveState.noteText}</div>
                </div>
              )}
            </div>

            {/* Class Scheduling Form */}
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
              <h6 className="fw-bold mb-2">Schedule Class &amp; Reminder</h6>
              <form onSubmit={handleScheduleClass} className="row g-2">
                <div className="col-6">
                  <input
                    type="date"
                    className="form-control form-control-sm"
                    value={scheduleForm.date}
                    onChange={(e) => setScheduleForm((p) => ({ ...p, date: e.target.value }))}
                    required
                  />
                </div>
                <div className="col-6">
                  <input
                    type="time"
                    className="form-control form-control-sm"
                    value={scheduleForm.time}
                    onChange={(e) => setScheduleForm((p) => ({ ...p, time: e.target.value }))}
                    required
                  />
                </div>
                <div className="col-12">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Class Topic..."
                    value={scheduleForm.topic}
                    onChange={(e) => setScheduleForm((p) => ({ ...p, topic: e.target.value }))}
                    required
                  />
                </div>
                <div className="col-6">
                  <select
                    className="form-select form-select-sm"
                    value={scheduleForm.platform}
                    onChange={(e) => setScheduleForm((p) => ({ ...p, platform: e.target.value }))}
                  >
                    <option value="YouTube Live">YouTube Live</option>
                    <option value="Google Meet">Google Meet</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="col-6">
                  <button type="submit" className="btn btn-sm btn-primary rounded-pill w-100 fw-bold">
                    Save Schedule
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 5: Manual Worksheet Builder (Manual Typing + Image + Save Draft / Publish — No JSON Import) */}
      {activeSection === 'worksheets' && batch && (
        <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
          <h6 className="fw-bold mb-1">Manual Worksheet Builder (Save Draft + Publish)</h6>
          <p className="text-muted small mb-3">
            Manual question entry only (no JSON paste/import) • Text options + optional main image/diagram with security validation.
          </p>

          <div className="row g-2 mb-3">
            <div className="col-md-6">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Worksheet Title"
                value={wsForm.title}
                onChange={(e) => setWsForm((p) => ({ ...p, title: e.target.value }))}
              />
            </div>
            <div className="col-md-6">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Chapter"
                value={wsForm.chapter}
                onChange={(e) => setWsForm((p) => ({ ...p, chapter: e.target.value }))}
              />
            </div>
            <div className="col-12">
              <textarea
                rows={2}
                className="form-control form-control-sm"
                placeholder="Type question manually..."
                value={wsForm.questionText}
                onChange={(e) => setWsForm((p) => ({ ...p, questionText: e.target.value }))}
              />
            </div>
            <div className="col-md-5">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Text options (comma-separated)"
                value={wsForm.optionsText}
                onChange={(e) => setWsForm((p) => ({ ...p, optionsText: e.target.value }))}
              />
            </div>
            <div className="col-md-3">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Correct option"
                value={wsForm.correctAnswer}
                onChange={(e) => setWsForm((p) => ({ ...p, correctAnswer: e.target.value }))}
              />
            </div>
            <div className="col-md-4">
              <input
                type="file"
                accept="image/webp,image/png,image/jpeg"
                className="form-control form-control-sm"
                onChange={(e) => setWsForm((p) => ({ ...p, imageFile: e.target.files?.[0] || null }))}
              />
            </div>
          </div>

          <div className="d-flex flex-wrap gap-2 mb-3">
            <button
              type="button"
              onClick={handleAddWorksheetQuestion}
              className="btn btn-sm btn-outline-primary rounded-pill px-3 fw-bold"
            >
              + Add Question ({wsQuestions.length})
            </button>
            <button
              type="button"
              onClick={() => handleSaveWorksheet(false)}
              className="btn btn-sm btn-secondary rounded-pill px-3 fw-bold"
            >
              Save Draft
            </button>
            <button
              type="button"
              onClick={() => handleSaveWorksheet(true)}
              className="btn btn-sm btn-success rounded-pill px-3 fw-bold"
            >
              Publish
            </button>
          </div>

          {(batch.worksheets || []).length > 0 && (
            <div className="border-top pt-3 small">
              <div className="fw-bold mb-2">Saved Worksheets ({batch.worksheets.length})</div>
              {batch.worksheets.map((ws) => (
                <div key={ws.id} className="p-2 rounded border bg-light d-flex justify-content-between mb-1">
                  <span>
                    <strong>{ws.title}</strong> • {ws.questions?.length || 0} Qs
                  </span>
                  <span className="badge bg-dark rounded-pill text-uppercase">{ws.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SECTION 6: End-of-Class Copy Photo Chat Box + Checking Flow */}
      {activeSection === 'copybox' && batch && (
        <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <h6 className="fw-bold mb-0">End-of-Class Copy Photo Chat Box &amp; Checking Flow</h6>
            <div className="btn-group btn-group-sm">
              {['All', 'Needs Check', 'Checked'].map((flt) => (
                <button
                  key={flt}
                  type="button"
                  onClick={() => setCopyFilter(flt)}
                  className={`btn ${copyFilter === flt ? 'btn-dark fw-bold' : 'btn-outline-secondary'}`}
                >
                  {flt}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmitCopyPhoto} className="row g-2 p-3 rounded-3 border bg-light mb-3">
            <div className="col-12 small fw-bold">Submit / Log Student Copy Photo (End of Class)</div>
            <div className="col-md-3">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Student Name"
                value={copyDraft.studentName}
                onChange={(e) => setCopyDraft((p) => ({ ...p, studentName: e.target.value }))}
                required
              />
            </div>
            <div className="col-md-3">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Chapter"
                value={copyDraft.chapter}
                onChange={(e) => setCopyDraft((p) => ({ ...p, chapter: e.target.value }))}
              />
            </div>
            <div className="col-md-3">
              <input
                type="file"
                accept="image/webp,image/png,image/jpeg"
                className="form-control form-control-sm"
                onChange={(e) => setCopyDraft((p) => ({ ...p, photoFile: e.target.files?.[0] || null }))}
              />
            </div>
            <div className="col-md-3">
              <button type="submit" className="btn btn-sm btn-primary rounded-pill w-100 fw-bold">
                Send Copy Photo
              </button>
            </div>
          </form>

          <div className="d-flex flex-column gap-2">
            {filteredCopySubmissions.map((item) => {
              const isChecked = item.status === 'Checked';
              return (
                <div key={item.id} className="p-3 rounded-3 border bg-white">
                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                    <div className="d-flex align-items-center gap-2">
                      <SafeImg
                        src={isChecked ? ASSETS.checkedStamp : ASSETS.needsCheck}
                        alt={item.status}
                        fallback={isChecked ? '✅' : '🕒'}
                        size={32}
                      />
                      <div>
                        <div className="fw-bold small">
                          {item.studentName} • <span className="text-muted">{item.chapter}</span>
                        </div>
                        <div className="small text-muted">File: {item.fileName}</div>
                      </div>
                    </div>
                    <span className={`badge rounded-pill ${isChecked ? 'bg-success' : 'bg-warning text-dark'}`}>
                      {item.status}
                    </span>
                  </div>

                  {item.feedback && (
                    <div className="small text-secondary bg-light p-2 rounded mb-2">
                      <strong>Feedback:</strong> {item.feedback}
                    </div>
                  )}

                  <div className="d-flex gap-2">
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="Write teacher feedback reply..."
                      value={feedbackInputs[item.id] ?? item.feedback ?? ''}
                      onChange={(e) =>
                        setFeedbackInputs((p) => ({ ...p, [item.id]: e.target.value }))
                      }
                    />
                    <button
                      type="button"
                      onClick={() => handleMarkCopyChecked(item.id)}
                      className="btn btn-sm btn-success rounded-pill px-3 fw-bold text-nowrap"
                    >
                      Mark Checked
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* "+ Create Batch" Wizard Modal */}
      {showCreateModal && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ background: 'rgba(15, 23, 42, 0.55)', zIndex: 1050 }}
        >
          <form
            onSubmit={handleCreateBatch}
            className="card border-0 shadow-lg rounded-4 p-4 bg-white"
            style={{ maxWidth: '520px', width: '100%' }}
          >
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-bold mb-0">+ Create Batch</h6>
              <button type="button" className="btn-close" onClick={() => setShowCreateModal(false)} />
            </div>

            <div className="mb-2">
              <label className="form-label small fw-semibold">Batch Title</label>
              <input
                type="text"
                className="form-control form-control-sm"
                value={createForm.title}
                onChange={(e) => setCreateForm((p) => ({ ...p, title: e.target.value }))}
                required
              />
            </div>

            <div className="row g-2 mb-2">
              <div className="col-6">
                <label className="form-label small fw-semibold">Class</label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  value={createForm.className}
                  onChange={(e) => setCreateForm((p) => ({ ...p, className: e.target.value }))}
                  required
                />
              </div>
              <div className="col-6">
                <label className="form-label small fw-semibold">Coaching Centre Name</label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  value={createForm.coachingName}
                  onChange={(e) => setCreateForm((p) => ({ ...p, coachingName: e.target.value }))}
                />
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">Batch Details</label>
              <textarea
                rows={2}
                className="form-control form-control-sm"
                value={createForm.description}
                onChange={(e) => setCreateForm((p) => ({ ...p, description: e.target.value }))}
              />
            </div>

            <div className="d-flex flex-wrap gap-3 small mb-3">
              {[
                ['liveClasses', 'Live Classes'],
                ['quizzes', 'Quizzes'],
                ['autoAssist', 'App Auto-Assist']
              ].map(([k, lbl]) => (
                <label key={k} className="d-flex align-items-center gap-1 mb-0">
                  <input
                    type="checkbox"
                    checked={Boolean(createForm[k])}
                    onChange={(e) => setCreateForm((p) => ({ ...p, [k]: e.target.checked }))}
                  />
                  <span>{lbl}</span>
                </label>
              ))}
            </div>

            <div className="d-flex justify-content-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="btn btn-sm btn-outline-secondary rounded-pill px-3"
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-sm btn-primary rounded-pill px-4 fw-bold">
                Create
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Chapter Quick "+ Add" Modal */}
      {addModal && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ background: 'rgba(15, 23, 42, 0.55)', zIndex: 1050 }}
        >
          <form
            onSubmit={handleSaveChapterItem}
            className="card border-0 shadow-lg rounded-4 p-4 bg-white"
            style={{ maxWidth: '440px', width: '100%' }}
          >
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-bold mb-0">+ Add {addModal.type}</h6>
              <button type="button" className="btn-close" onClick={() => setAddModal(null)} />
            </div>

            <div className="mb-2">
              <label className="form-label small fw-semibold">Title</label>
              <input
                type="text"
                className="form-control form-control-sm"
                value={itemForm.title}
                onChange={(e) => setItemForm((p) => ({ ...p, title: e.target.value }))}
                required
              />
            </div>

            <div className="mb-2">
              <label className="form-label small fw-semibold">Due Date</label>
              <input
                type="date"
                className="form-control form-control-sm"
                value={itemForm.dueDate}
                onChange={(e) => setItemForm((p) => ({ ...p, dueDate: e.target.value }))}
              />
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">Notes / Details</label>
              <textarea
                rows={2}
                className="form-control form-control-sm"
                value={itemForm.detail}
                onChange={(e) => setItemForm((p) => ({ ...p, detail: e.target.value }))}
              />
            </div>

            <div className="d-flex justify-content-end gap-2">
              <button
                type="button"
                onClick={() => setAddModal(null)}
                className="btn btn-sm btn-outline-secondary rounded-pill px-3"
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-sm btn-primary rounded-pill px-4 fw-bold">
                Save
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
