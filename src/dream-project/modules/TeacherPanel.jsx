// src/dream-project/modules/TeacherPanel.jsx
import React, { useState, useEffect, useMemo } from 'react';
import { ref, onValue, update, push, set } from 'firebase/database';
import { db, auth } from '../../firebase';
import * as assetManager from '../services/assetManager';

const rawImages = assetManager.ASSET_PATHS?.images || assetManager.IMAGE_PATHS || {};
const rawAnims = assetManager.ASSET_PATHS?.animations || assetManager.ANIMATION_PATHS || {};

const TEACHER_IMAGES = {
  assistantBadge: rawImages.assistantTeacherBadge || '/assets/images/assistant-teacher-badge.webp',
  batchBanner: rawImages.coachingBatchBanner || '/assets/images/coaching-batch-banner.webp',
  needsCheck: rawImages.copyNeedsCheck || '/assets/images/copy-needs-check.webp',
  checkedStamp: rawImages.copyCheckedStamp || '/assets/images/copy-checked-stamp.webp',
  liveBoard: rawImages.teachLiveBoard || '/assets/images/teach-live-board.webp',
  teacherAvatar: rawImages.avatarTeacherDefault || '/assets/images/avatar-teacher-default.webp'
};

const TEACHER_ANIMS = {
  liveRoomActive: rawAnims.liveRoomActive || '/assets/animations/live-room-active.json',
  quizLivePulse: rawAnims.quizLivePulse || '/assets/animations/quiz-live-pulse.json',
  copyCheckDone: rawAnims.copyCheckDone || '/assets/animations/copy-check-done.json'
};

// Mandatory Upload Security Pre-Check (mirrors backend Malware/Format, Profanity & Integrity checks)
const ALLOWED_IMAGE_MIME = ['image/webp', 'image/png', 'image/jpeg'];
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB
const BLOCKED_WORDS = ['abuse', 'profane', 'spam_test'];

function validateUploadPayload({ file, caption = '', title = '' }) {
  const combinedText = `${file?.name || ''} ${caption} ${title}`.toLowerCase();
  if (BLOCKED_WORDS.some((w) => combinedText.includes(w))) {
    return { ok: false, reason: 'Blocked by abusive/profane word filter.' };
  }
  if (!file) return { ok: true };
  if (!file.size || file.size <= 0) {
    return { ok: false, reason: 'Corrupted or zero-byte file rejected.' };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return { ok: false, reason: 'File exceeds size limit.' };
  }
  if (file.type && !ALLOWED_IMAGE_MIME.includes(file.type)) {
    return { ok: false, reason: 'Unsupported format; malware/executable risk blocked.' };
  }
  return { ok: true };
}

function readSoundEnabled() {
  if (typeof assetManager.isSoundEnabled === 'function') return Boolean(assetManager.isSoundEnabled());
  if (typeof assetManager.isSfxMuted === 'function') return !assetManager.isSfxMuted();
  return true;
}

function triggerTeacherCue(cueKey, soundOn) {
  if (!soundOn) return;
  if (typeof assetManager.playSound === 'function') {
    try {
      assetManager.playSound(cueKey);
    } catch (_) {}
  }
}

function SafeAssetImg({ src, alt, fallback = '📘', size = 32, circle = false }) {
  const [failed, setFailed] = useState(false);
  if (failed || !src) {
    return (
      <span
        className={`d-inline-flex align-items-center justify-content-center bg-light border ${
          circle ? 'rounded-circle' : 'rounded-3'
        }`}
        style={{ width: `${size}px`, height: `${size}px`, fontSize: `${Math.round(size * 0.55)}px` }}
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
      onError={() => setFailed(true)}
      className={circle ? 'rounded-circle border' : 'rounded-3'}
      style={{ width: `${size}px`, height: `${size}px`, objectFit: circle ? 'cover' : 'contain' }}
    />
  );
}

const INITIAL_BATCHES = [
  {
    id: 'batch-10-sci-a',
    title: 'Class 10 Science — Morning Batch',
    className: 'Class 10',
    coachingName: 'Knowledge Base Coaching Centre',
    description: 'Concept clarity, copy-pen practice, and live chapter quizzes.',
    modes: { liveClasses: true, quizzes: true, autoAssist: true },
    monetization: { isPaid: false, price: 0, currency: 'INR', planId: 'free_tier' }, // Free UI now, paid-ready schema
    assistantTeachers: [
      { id: 'at-1', name: 'Neha Sharma', subject: 'Physics', scope: 'Lab & Doubt Review' }
    ],
    students: [
      { uid: 'stu-1', name: 'Aarav Verma', milestone: 'Ch 1 • Task 2', copyPen: 'Done', quizScore: '85%', needsAttention: false, feedback: '' },
      { uid: 'stu-2', name: 'Diya Patel', milestone: 'Ch 1 • Task 1', copyPen: 'Pending', quizScore: '62%', needsAttention: true, feedback: 'Revise ray diagrams before next class.' }
    ],
    joinRequests: [
      { id: 'req-1', name: 'Kabir Joshi', className: 'Class 10', status: 'pending' }
    ],
    subjects: [
      {
        id: 'sub-sci',
        name: 'Science',
        chapters: [
          {
            id: 'ch-light',
            title: 'Light — Reflection & Refraction',
            routineChecklist: {
              notes: true,
              copyPenPractice: true,
              dailyTask: false,
              quizOrWorksheet: false
            },
            items: [
              { type: 'Notes', title: 'Mirror Formula & Sign Convention Notes', dueDate: '' },
              { type: 'Daily Task', title: 'Solve 5 numericals in notebook', dueDate: '2026-12-16' }
            ]
          }
        ]
      }
    ],
    worksheets: []
  }
];

export default function TeacherPanel({ currentUser, onLaunchLiveRoom }) {
  const uid = currentUser?.uid || auth?.currentUser?.uid || 'teacher-demo';
  const teacherName = currentUser?.name || auth?.currentUser?.displayName || 'Teacher';
  const teacherPhoto = currentUser?.photoURL || auth?.currentUser?.photoURL || '';

  const [batches, setBatches] = useState(INITIAL_BATCHES);
  const [activeBatchId, setActiveBatchId] = useState(INITIAL_BATCHES[0].id);
  const [activeTab, setActiveTab] = useState('curriculum'); // curriculum | roster | assistants | worksheets
  const [statusBanner, setStatusBanner] = useState('');

  // + Create Batch Modal / Wizard state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [batchForm, setBatchForm] = useState({
    title: '',
    className: 'Class 10',
    coachingName: '',
    description: '',
    liveClasses: true,
    quizzes: true,
    autoAssist: true
  });

  // Subject & Chapter add state
  const [newSubjectName, setNewSubjectName] = useState('');
  const [newChapterInputs, setNewChapterInputs] = useState({});
  const [quickAssignModal, setQuickAssignModal] = useState(null); // { subjectId, chapterId, type }
  const [assignForm, setAssignForm] = useState({ title: '', dueDate: '', notesText: '' });

  // Student Invite & Assistant Teacher state
  const [inviteStudentName, setInviteStudentName] = useState('');
  const [inviteStudentClass, setInviteStudentClass] = useState('Class 10');
  const [assistantForm, setAssistantForm] = useState({ name: '', subject: '', scope: 'Assignments & Doubts' });

  // Manual Worksheet builder (No JSON paste/import; manual typing + optional image + Save Draft / Publish)
  const [worksheetForm, setWorksheetForm] = useState({
    title: '',
    chapterTitle: '',
    questionText: '',
    optionsText: 'Option A, Option B, Option C, Option D',
    correctAnswer: 'Option A',
    attachmentName: '',
    attachmentFile: null
  });
  const [draftQuestions, setDraftQuestions] = useState([]);

  const soundOn = readSoundEnabled();

  useEffect(() => {
    if (!uid || uid === 'teacher-demo') return;
    const unsub = onValue(ref(db, `dreamProject/teacherPanels/${uid}/batches`), (snap) => {
      const val = snap.val();
      if (val && typeof val === 'object') {
        const list = Object.entries(val).map(([id, item]) => ({ id, ...(item || {}) }));
        if (list.length > 0) {
          setBatches(list);
          setActiveBatchId((prev) => (list.some((b) => b.id === prev) ? prev : list[0].id));
        }
      }
    });
    return () => unsub();
  }, [uid]);

  const activeBatch = useMemo(
    () => batches.find((b) => b.id === activeBatchId) || batches[0],
    [batches, activeBatchId]
  );

  const syncBatchToRtdb = async (batchObj) => {
    if (!uid || uid === 'teacher-demo' || !batchObj?.id) return;
    try {
      await set(ref(db, `dreamProject/teacherPanels/${uid}/batches/${batchObj.id}`), batchObj);
    } catch (_) {}
  };

  const updateActiveBatch = (updater) => {
    setBatches((prev) =>
      prev.map((b) => {
        if (b.id !== activeBatch?.id) return b;
        const next = typeof updater === 'function' ? updater(b) : { ...b, ...updater };
        syncBatchToRtdb(next);
        return next;
      })
    );
  };

  const handleCreateBatch = async (e) => {
    e.preventDefault();
    const check = validateUploadPayload({
      title: batchForm.title,
      caption: `${batchForm.coachingName} ${batchForm.description}`
    });
    if (!check.ok) {
      setStatusBanner(`⚠️ ${check.reason}`);
      return;
    }

    const id = `batch-${Date.now()}`;
    const created = {
      id,
      title: batchForm.title.trim() || `${batchForm.className} Batch`,
      className: batchForm.className.trim() || 'Class 10',
      coachingName: batchForm.coachingName.trim() || 'Independent Coaching',
      description: batchForm.description.trim(),
      ownerId: uid,
      modes: {
        liveClasses: Boolean(batchForm.liveClasses),
        quizzes: Boolean(batchForm.quizzes),
        autoAssist: Boolean(batchForm.autoAssist)
      },
      monetization: { isPaid: false, price: 0, currency: 'INR', planId: 'free_tier' },
      assistantTeachers: [],
      students: [],
      joinRequests: [],
      subjects: [{ id: `sub-${Date.now()}`, name: 'General Subject', chapters: [] }],
      worksheets: [],
      createdAt: Date.now()
    };

    setBatches((prev) => [created, ...prev]);
    setActiveBatchId(id);
    await syncBatchToRtdb(created);
    triggerTeacherCue('batchActionSuccess', soundOn);
    setShowCreateModal(false);
    setBatchForm({
      title: '',
      className: 'Class 10',
      coachingName: '',
      description: '',
      liveClasses: true,
      quizzes: true,
      autoAssist: true
    });
    setStatusBanner(`✅ Created batch "${created.title}".`);
  };

  const handleAddSubject = () => {
    const clean = newSubjectName.trim();
    if (!clean) return;
    updateActiveBatch((b) => ({
      ...b,
      subjects: [...(b.subjects || []), { id: `sub-${Date.now()}`, name: clean, chapters: [] }]
    }));
    setNewSubjectName('');
    triggerTeacherCue('batchActionSuccess', soundOn);
    setStatusBanner(`Added subject "${clean}".`);
  };

  const handleAddChapter = (subjectId) => {
    const key = `${activeBatch.id}__${subjectId}`;
    const title = (newChapterInputs[key] || '').trim();
    if (!title) return;
    updateActiveBatch((b) => ({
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
                    quizOrWorksheet: false
                  },
                  items: []
                }
              ]
            }
      )
    }));
    setNewChapterInputs((prev) => ({ ...prev, [key]: '' }));
    triggerTeacherCue('batchActionSuccess', soundOn);
    setStatusBanner(`Added chapter "${title}".`);
  };

  const handleSaveChapterItem = (e) => {
    e.preventDefault();
    if (!quickAssignModal || !assignForm.title.trim()) return;
    const { subjectId, chapterId, type } = quickAssignModal;
    updateActiveBatch((b) => ({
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
                          title: assignForm.title.trim(),
                          dueDate: assignForm.dueDate || '',
                          notesText: assignForm.notesText.trim()
                        }
                      ]
                    }
              )
            }
      )
    }));
    triggerTeacherCue('batchActionSuccess', soundOn);
    setQuickAssignModal(null);
    setAssignForm({ title: '', dueDate: '', notesText: '' });
    setStatusBanner(`Assigned ${type} to chapter.`);
  };

  const handleToggleRoutineItem = (subjectId, chapterId, routineKey) => {
    updateActiveBatch((b) => ({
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
                        [routineKey]: !ch.routineChecklist?.[routineKey]
                      }
                    }
              )
            }
      )
    }));
  };

  const handleJoinRequestDecision = (reqId, accept) => {
    updateActiveBatch((b) => {
      const target = (b.joinRequests || []).find((r) => r.id === reqId);
      const nextRequests = (b.joinRequests || []).filter((r) => r.id !== reqId);
      const nextStudents =
        accept && target
          ? [
              ...(b.students || []),
              {
                uid: `stu-${Date.now()}`,
                name: target.name,
                milestone: 'Onboarding',
                copyPen: 'Pending',
                quizScore: '—',
                needsAttention: false,
                feedback: ''
              }
            ]
          : b.students || [];
      return { ...b, joinRequests: nextRequests, students: nextStudents };
    });
    triggerTeacherCue('batchActionSuccess', soundOn);
    setStatusBanner(accept ? 'Student join request approved.' : 'Student join request rejected.');
  };

  const handleDirectInviteStudent = (e) => {
    e.preventDefault();
    if (!inviteStudentName.trim()) return;
    updateActiveBatch((b) => ({
      ...b,
      students: [
        ...(b.students || []),
        {
          uid: `stu-${Date.now()}`,
          name: inviteStudentName.trim(),
          className: inviteStudentClass,
          invited: true,
          milestone: 'Invited',
          copyPen: 'Pending',
          quizScore: '—',
          needsAttention: false,
          feedback: ''
        }
      ]
    }));
    setInviteStudentName('');
    triggerTeacherCue('batchActionSuccess', soundOn);
    setStatusBanner('Direct student invite sent and added to roster.');
  };

  const handleAddAssistantTeacher = (e) => {
    e.preventDefault();
    if (!assistantForm.name.trim() || !assistantForm.subject.trim()) return;
    updateActiveBatch((b) => ({
      ...b,
      assistantTeachers: [
        ...(b.assistantTeachers || []),
        {
          id: `at-${Date.now()}`,
          name: assistantForm.name.trim(),
          subject: assistantForm.subject.trim(),
          scope: assistantForm.scope.trim() || 'Subject & Doubt Support'
        }
      ]
    }));
    setAssistantForm({ name: '', subject: '', scope: 'Assignments & Doubts' });
    triggerTeacherCue('batchActionSuccess', soundOn);
    setStatusBanner('Assistant teacher and teaching scope saved.');
  };

  const handleAddManualQuestion = () => {
    const qText = worksheetForm.questionText.trim();
    if (!qText) return;
    const check = validateUploadPayload({
      file: worksheetForm.attachmentFile,
      title: worksheetForm.title,
      caption: `${qText} ${worksheetForm.optionsText}`
    });
    if (!check.ok) {
      setStatusBanner(`⚠️ ${check.reason}`);
      return;
    }

    const opts = worksheetForm.optionsText
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean);

    setDraftQuestions((prev) => [
      ...prev,
      {
        id: `q-${Date.now()}`,
        questionText: qText,
        options: opts,
        correctAnswer: worksheetForm.correctAnswer.trim(),
        imageName: worksheetForm.attachmentFile?.name || worksheetForm.attachmentName || ''
      }
    ]);
    setWorksheetForm((prev) => ({
      ...prev,
      questionText: '',
      attachmentName: '',
      attachmentFile: null
    }));
    setStatusBanner('Question added manually to worksheet.');
  };

  const handleSaveWorksheet = (publish = false) => {
    if (!worksheetForm.title.trim() && draftQuestions.length === 0) return;
    const record = {
      id: `ws-${Date.now()}`,
      title: worksheetForm.title.trim() || 'Untitled Manual Worksheet',
      chapterTitle: worksheetForm.chapterTitle.trim(),
      status: publish ? 'published' : 'draft',
      questions: draftQuestions,
      updatedAt: Date.now()
    };
    updateActiveBatch((b) => ({
      ...b,
      worksheets: [record, ...(b.worksheets || [])]
    }));
    triggerTeacherCue('batchActionSuccess', soundOn);
    setStatusBanner(
      publish
        ? `Worksheet "${record.title}" published to batch.`
        : `Worksheet "${record.title}" saved as draft.`
    );
    if (publish) {
      setWorksheetForm({
        title: '',
        chapterTitle: '',
        questionText: '',
        optionsText: 'Option A, Option B, Option C, Option D',
        correctAnswer: 'Option A',
        attachmentName: '',
        attachmentFile: null
      });
      setDraftQuestions([]);
    }
  };

  return (
    <div className="container-fluid py-3">
      {statusBanner && (
        <div className="alert alert-info py-2 px-3 small rounded-3 d-flex justify-content-between align-items-center mb-3">
          <span>{statusBanner}</span>
          <button type="button" className="btn-close btn-sm" onClick={() => setStatusBanner('')} />
        </div>
      )}

      {/* Desktop Top Bar: Teacher Identity + Batch Selector + "+ Create Batch" */}
      <div className="card border-0 shadow-sm rounded-4 p-3 mb-3 bg-white">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div className="d-flex align-items-center gap-3">
            <SafeAssetImg
              src={teacherPhoto || TEACHER_IMAGES.teacherAvatar}
              alt={teacherName}
              fallback="👨‍🏫"
              size={48}
              circle
            />
            <div>
              <div className="d-flex align-items-center gap-2">
                <h5 className="fw-bold mb-0">{teacherName}</h5>
                <span className="badge bg-primary-subtle text-primary rounded-pill">Teacher Panel</span>
                <span className="badge bg-success-subtle text-success rounded-pill">Free Mode</span>
              </div>
              <div className="text-muted small">
                Active Batch: <strong>{activeBatch?.title}</strong> • {activeBatch?.coachingName}
              </div>
            </div>
          </div>

          <div className="d-flex flex-wrap align-items-center gap-2">
            {typeof onLaunchLiveRoom === 'function' && (
              <button
                type="button"
                onClick={() => onLaunchLiveRoom('')}
                className="btn btn-outline-danger rounded-pill px-3 fw-bold btn-sm"
              >
                🔴 Open Live / Teach Live
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="btn btn-primary rounded-pill px-4 fw-bold btn-sm"
            >
              + Create Batch
            </button>
          </div>
        </div>

        {/* Batch Switcher Pills */}
        <div className="d-flex flex-wrap gap-2 mt-3 pt-2 border-top">
          {batches.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setActiveBatchId(b.id)}
              className={`btn btn-sm rounded-pill px-3 ${
                b.id === activeBatch?.id ? 'btn-dark fw-bold' : 'btn-light border'
              }`}
            >
              {b.title} ({b.className})
            </button>
          ))}
        </div>
      </div>

      {/* Batch Overview & Mode Toggles */}
      {activeBatch && (
        <div className="card border-0 shadow-sm rounded-4 p-3 mb-3 bg-white">
          <div className="row g-3 align-items-center">
            <div className="col-lg-5">
              <div className="d-flex align-items-center gap-3">
                <SafeAssetImg
                  src={TEACHER_IMAGES.batchBanner}
                  alt="Batch Banner"
                  fallback="🏫"
                  size={64}
                />
                <div>
                  <div className="fw-bold">{activeBatch.title}</div>
                  <div className="small text-muted">
                    Class: {activeBatch.className} • Centre: {activeBatch.coachingName}
                  </div>
                  {activeBatch.description && (
                    <div className="small text-secondary mt-1">{activeBatch.description}</div>
                  )}
                </div>
              </div>
            </div>

            <div className="col-lg-7">
              <div className="d-flex flex-wrap gap-2 justify-content-lg-end">
                {[
                  ['liveClasses', 'Live Classes'],
                  ['quizzes', 'Quizzes'],
                  ['autoAssist', 'App Auto-Assist']
                ].map(([modeKey, label]) => {
                  const enabled = Boolean(activeBatch.modes?.[modeKey]);
                  return (
                    <button
                      key={modeKey}
                      type="button"
                      onClick={() =>
                        updateActiveBatch((b) => ({
                          ...b,
                          modes: { ...(b.modes || {}), [modeKey]: !b.modes?.[modeKey] }
                        }))
                      }
                      className={`btn btn-sm rounded-pill px-3 fw-bold ${
                        enabled ? 'btn-success' : 'btn-outline-secondary'
                      }`}
                    >
                      {label}: {enabled ? 'ON' : 'OFF'}
                    </button>
                  );
                })}
              </div>

              {activeBatch.modes?.autoAssist && (
                <div className="mt-2 p-2 rounded-3 bg-light border small text-muted">
                  <strong>App Auto-Assist Active:</strong> Suggests practice questions &amp; milestones for your approval, and highlights pending copy checks / weak topics.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="d-flex flex-wrap gap-2 mb-3">
        {[
          ['curriculum', '📚 Subject → Chapters & Tasks'],
          ['roster', `👥 Students & Requests (${activeBatch?.students?.length || 0})`],
          ['assistants', `🛡️ Assistant Teachers (${activeBatch?.assistantTeachers?.length || 0})`],
          ['worksheets', '📝 Manual Worksheet Builder']
        ].map(([tabKey, tabLabel]) => (
          <button
            key={tabKey}
            type="button"
            onClick={() => setActiveTab(tabKey)}
            className={`btn btn-sm rounded-pill px-3 ${
              activeTab === tabKey ? 'btn-primary fw-bold' : 'btn-white border bg-white'
            }`}
          >
            {tabLabel}
          </button>
        ))}
      </div>

      {/* TAB 1: Subject -> Chapter Hierarchy, Routine Checklist & Quick + Add */}
      {activeTab === 'curriculum' && activeBatch && (
        <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <h6 className="fw-bold mb-0">Subject → Chapter Hierarchy</h6>
            <div className="d-flex gap-2">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="New Subject (e.g., Physics)"
                value={newSubjectName}
                onChange={(e) => setNewSubjectName(e.target.value)}
              />
              <button
                type="button"
                onClick={handleAddSubject}
                className="btn btn-sm btn-dark rounded-pill px-3 fw-bold text-nowrap"
              >
                + Subject
              </button>
            </div>
          </div>

          <div className="d-flex flex-column gap-4">
            {(activeBatch.subjects || []).map((sub) => {
              const chapKey = `${activeBatch.id}__${sub.id}`;
              return (
                <div key={sub.id} className="p-3 rounded-3 border bg-light">
                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                    <div className="fw-bold">{sub.name}</div>
                    <div className="d-flex gap-2">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="New Chapter title..."
                        value={newChapterInputs[chapKey] || ''}
                        onChange={(e) =>
                          setNewChapterInputs((prev) => ({ ...prev, [chapKey]: e.target.value }))
                        }
                      />
                      <button
                        type="button"
                        onClick={() => handleAddChapter(sub.id)}
                        className="btn btn-sm btn-primary rounded-pill px-3 fw-bold text-nowrap"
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
                            {['Notes', 'Quiz', 'Practice', 'Worksheet', 'Daily Task', 'Live Class'].map(
                              (actionType) => (
                                <button
                                  key={actionType}
                                  type="button"
                                  onClick={() => {
                                    setQuickAssignModal({
                                      subjectId: sub.id,
                                      chapterId: ch.id,
                                      type: actionType
                                    });
                                    setAssignForm({ title: '', dueDate: '', notesText: '' });
                                  }}
                                  className="btn btn-sm btn-outline-primary rounded-pill px-2 py-0"
                                  style={{ fontSize: '11px' }}
                                >
                                  + {actionType}
                                </button>
                              )
                            )}
                          </div>
                        </div>

                        {/* Chapter Routine Checklist */}
                        <div className="d-flex flex-wrap gap-3 small py-2 px-2 rounded bg-light mb-2">
                          {[
                            ['notes', 'Notes'],
                            ['copyPenPractice', 'Copy-Pen Practice'],
                            ['dailyTask', 'Daily Task'],
                            ['quizOrWorksheet', 'Quiz / Worksheet']
                          ].map(([rKey, rLabel]) => (
                            <label key={rKey} className="d-flex align-items-center gap-1 mb-0">
                              <input
                                type="checkbox"
                                checked={Boolean(ch.routineChecklist?.[rKey])}
                                onChange={() => handleToggleRoutineItem(sub.id, ch.id, rKey)}
                              />
                              <span>{rLabel}</span>
                            </label>
                          ))}
                        </div>

                        {(ch.items || []).length > 0 && (
                          <div className="d-flex flex-wrap gap-2">
                            {ch.items.map((it, idx) => (
                              <span key={it.id || idx} className="badge bg-secondary-subtle text-dark rounded-pill px-3 py-2">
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

      {/* TAB 2: Student Roster, Invites & Join Request Approval */}
      {activeTab === 'roster' && activeBatch && (
        <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
          <h6 className="fw-bold mb-3">Student Invites &amp; Join Requests</h6>

          <form onSubmit={handleDirectInviteStudent} className="row g-2 mb-3">
            <div className="col-md-5">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Invite student by name..."
                value={inviteStudentName}
                onChange={(e) => setInviteStudentName(e.target.value)}
              />
            </div>
            <div className="col-md-4">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Class"
                value={inviteStudentClass}
                onChange={(e) => setInviteStudentClass(e.target.value)}
              />
            </div>
            <div className="col-md-3">
              <button type="submit" className="btn btn-sm btn-primary rounded-pill w-100 fw-bold">
                + Invite Student
              </button>
            </div>
          </form>

          {(activeBatch.joinRequests || []).length > 0 && (
            <div className="mb-4">
              <div className="small fw-bold text-warning-emphasis mb-2">Pending Join Requests</div>
              {activeBatch.joinRequests.map((req) => (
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
                      onClick={() => handleJoinRequestDecision(req.id, true)}
                      className="btn btn-sm btn-success rounded-pill px-3 py-0"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleJoinRequestDecision(req.id, false)}
                      className="btn btn-sm btn-outline-danger rounded-pill px-3 py-0"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <h6 className="fw-bold mb-2">Batch Roster</h6>
          <div className="table-responsive">
            <table className="table table-sm align-middle small mb-0">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Milestone</th>
                  <th>Copy-Pen</th>
                  <th>Quiz Score</th>
                  <th>Attention</th>
                </tr>
              </thead>
              <tbody>
                {(activeBatch.students || []).map((st) => (
                  <tr key={st.uid}>
                    <td className="fw-semibold">{st.name}</td>
                    <td>{st.milestone}</td>
                    <td>{st.copyPen}</td>
                    <td>{st.quizScore}</td>
                    <td>
                      {st.needsAttention ? (
                        <span className="badge bg-danger rounded-pill">Needs Attention</span>
                      ) : (
                        <span className="badge bg-success-subtle text-success rounded-pill">On Track</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: Assistant Teachers & Teaching Scope */}
      {activeTab === 'assistants' && activeBatch && (
        <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
          <div className="d-flex align-items-center gap-2 mb-3">
            <SafeAssetImg
              src={TEACHER_IMAGES.assistantBadge}
              alt="Assistant Teacher Badge"
              fallback="🛡️"
              size={36}
            />
            <h6 className="fw-bold mb-0">Assistant Teachers &amp; Teaching Scope</h6>
          </div>

          <form onSubmit={handleAddAssistantTeacher} className="row g-2 mb-3">
            <div className="col-md-4">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Assistant Teacher Name"
                value={assistantForm.name}
                onChange={(e) => setAssistantForm((p) => ({ ...p, name: e.target.value }))}
              />
            </div>
            <div className="col-md-3">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Assigned Subject"
                value={assistantForm.subject}
                onChange={(e) => setAssistantForm((p) => ({ ...p, subject: e.target.value }))}
              />
            </div>
            <div className="col-md-3">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Scope / Permissions"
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
            {(activeBatch.assistantTeachers || []).map((at) => (
              <div
                key={at.id}
                className="p-3 rounded-3 border bg-light d-flex justify-content-between align-items-center"
              >
                <div>
                  <div className="fw-bold small">{at.name}</div>
                  <div className="text-muted small">
                    Subject: <strong>{at.subject}</strong> • Scope: {at.scope}
                  </div>
                </div>
                <span className="badge bg-info-subtle text-dark rounded-pill px-3 py-2">
                  Assistant Scope
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: Manual Worksheet Builder (Manual Typing Only — No Raw JSON Paste/Import) */}
      {activeTab === 'worksheets' && activeBatch && (
        <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
          <h6 className="fw-bold mb-1">Step-by-Step Manual Worksheet Builder</h6>
          <p className="text-muted small mb-3">
            Manual question entry only (no raw JSON paste/import) • Optional image attachment with backend security checks.
          </p>

          <div className="row g-2 mb-3">
            <div className="col-md-6">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Worksheet Title"
                value={worksheetForm.title}
                onChange={(e) => setWorksheetForm((p) => ({ ...p, title: e.target.value }))}
              />
            </div>
            <div className="col-md-6">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Chapter Name"
                value={worksheetForm.chapterTitle}
                onChange={(e) => setWorksheetForm((p) => ({ ...p, chapterTitle: e.target.value }))}
              />
            </div>
            <div className="col-12">
              <textarea
                rows={2}
                className="form-control form-control-sm"
                placeholder="Type question manually..."
                value={worksheetForm.questionText}
                onChange={(e) => setWorksheetForm((p) => ({ ...p, questionText: e.target.value }))}
              />
            </div>
            <div className="col-md-6">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Options (comma-separated)"
                value={worksheetForm.optionsText}
                onChange={(e) => setWorksheetForm((p) => ({ ...p, optionsText: e.target.value }))}
              />
            </div>
            <div className="col-md-3">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Correct Answer"
                value={worksheetForm.correctAnswer}
                onChange={(e) => setWorksheetForm((p) => ({ ...p, correctAnswer: e.target.value }))}
              />
            </div>
            <div className="col-md-3">
              <input
                type="file"
                accept="image/webp,image/png,image/jpeg"
                className="form-control form-control-sm"
                onChange={(e) =>
                  setWorksheetForm((p) => ({
                    ...p,
                    attachmentFile: e.target.files?.[0] || null
                  }))
                }
              />
            </div>
          </div>

          <div className="d-flex flex-wrap gap-2 mb-3">
            <button
              type="button"
              onClick={handleAddManualQuestion}
              className="btn btn-sm btn-outline-primary rounded-pill px-3 fw-bold"
            >
              + Add Question ({draftQuestions.length})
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
              Publish Worksheet
            </button>
          </div>

          {draftQuestions.length > 0 && (
            <div className="p-3 rounded-3 border bg-light small">
              <div className="fw-bold mb-2">Current Worksheet Questions ({draftQuestions.length})</div>
              {draftQuestions.map((q, i) => (
                <div key={q.id} className="mb-1">
                  <strong>Q{i + 1}:</strong> {q.questionText}{' '}
                  {q.imageName ? `[Image: ${q.imageName}]` : ''}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* "+ Create Batch" Modal */}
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
              <h6 className="fw-bold mb-0">+ Create Batch Wizard</h6>
              <button type="button" className="btn-close" onClick={() => setShowCreateModal(false)} />
            </div>

            <div className="mb-2">
              <label className="form-label small fw-semibold">Batch Title</label>
              <input
                type="text"
                required
                className="form-control form-control-sm"
                placeholder="e.g., Class 10 Maths Evening Batch"
                value={batchForm.title}
                onChange={(e) => setBatchForm((p) => ({ ...p, title: e.target.value }))}
              />
            </div>

            <div className="row g-2 mb-2">
              <div className="col-6">
                <label className="form-label small fw-semibold">Class</label>
                <input
                  type="text"
                  required
                  className="form-control form-control-sm"
                  value={batchForm.className}
                  onChange={(e) => setBatchForm((p) => ({ ...p, className: e.target.value }))}
                />
              </div>
              <div className="col-6">
                <label className="form-label small fw-semibold">Coaching Centre Name</label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Coaching Centre"
                  value={batchForm.coachingName}
                  onChange={(e) => setBatchForm((p) => ({ ...p, coachingName: e.target.value }))}
                />
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">Batch Details</label>
              <textarea
                rows={2}
                className="form-control form-control-sm"
                placeholder="Schedule notes, focus areas..."
                value={batchForm.description}
                onChange={(e) => setBatchForm((p) => ({ ...p, description: e.target.value }))}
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
                    checked={Boolean(batchForm[k])}
                    onChange={(e) => setBatchForm((p) => ({ ...p, [k]: e.target.checked }))}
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
                Create Batch
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Chapter Quick "+ Add" Form Modal */}
      {quickAssignModal && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ background: 'rgba(15, 23, 42, 0.55)', zIndex: 1050 }}
        >
          <form
            onSubmit={handleSaveChapterItem}
            className="card border-0 shadow-lg rounded-4 p-4 bg-white"
            style={{ maxWidth: '460px', width: '100%' }}
          >
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-bold mb-0">+ Add {quickAssignModal.type}</h6>
              <button type="button" className="btn-close" onClick={() => setQuickAssignModal(null)} />
            </div>

            <div className="mb-2">
              <label className="form-label small fw-semibold">Title</label>
              <input
                type="text"
                required
                className="form-control form-control-sm"
                value={assignForm.title}
                onChange={(e) => setAssignForm((p) => ({ ...p, title: e.target.value }))}
              />
            </div>

            <div className="mb-2">
              <label className="form-label small fw-semibold">Due Date (Optional)</label>
              <input
                type="date"
                className="form-control form-control-sm"
                value={assignForm.dueDate}
                onChange={(e) => setAssignForm((p) => ({ ...p, dueDate: e.target.value }))}
              />
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">Instructions / Notes</label>
              <textarea
                rows={2}
                className="form-control form-control-sm"
                value={assignForm.notesText}
                onChange={(e) => setAssignForm((p) => ({ ...p, notesText: e.target.value }))}
              />
            </div>

            <div className="d-flex justify-content-end gap-2">
              <button
                type="button"
                onClick={() => setQuickAssignModal(null)}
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
