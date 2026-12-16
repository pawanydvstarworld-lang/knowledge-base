// StudentPanel.jsx — Student Panel Core Module (Scoped Course + Milestones + RTDB 2P/4P + Live Rooms + Content Data)
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { ref, onValue, update, set, remove, push } from 'firebase/database';
import { db, auth } from '../../firebase';
import * as assetManager from '../services/assetManager';
import { getPublishedChapters, calculateChapterProgress } from '../utils/contentLoader';

const rawImages = assetManager.ASSET_PATHS?.images || assetManager.IMAGE_PATHS || {};
const rawAnims = assetManager.ASSET_PATHS?.animations || assetManager.ANIMATION_PATHS || {};

const IMAGE_ASSETS = {
  avatarStudentDefault: rawImages.avatarStudentDefault || '/assets/images/avatar-student-default.webp',
  avatarTeacherDefault: rawImages.avatarTeacherDefault || '/assets/images/avatar-teacher-default.webp',
  fastestBolt: rawImages.fastestBolt || '/assets/images/fastest-bolt.webp',
  liveWaiting: rawImages.liveWaiting || '/assets/images/live-waiting.webp',
  studyChallengeCrest: rawImages.studyChallengeCrest || '/assets/images/study-challenge-crest.webp',
  studyDashboard: rawImages.studyDashboard || '/assets/images/study-dashboard.webp',
  trophyBronze: rawImages.trophyBronze || '/assets/images/trophy-bronze.webp',
  trophyChampion: rawImages.trophyChampion || '/assets/images/trophy-champion.webp',
  trophyGold: rawImages.trophyGold || '/assets/images/trophy-gold.webp',
  trophyPodium: rawImages.trophyPodium || '/assets/images/trophy-podium.webp',
  trophySilver: rawImages.trophySilver || '/assets/images/trophy-silver.webp'
};

function resolveAnimationPath(key) {
  if (typeof assetManager.getAnimationPath === 'function') {
    return assetManager.getAnimationPath(key) || '';
  }
  const defaults = {
    livePulse: '/assets/animations/live-pulse.json',
    matchmakingRadar: '/assets/animations/matchmaking-radar.json',
    trophyUnlock: '/assets/animations/trophy-unlock.json'
  };
  return rawAnims[key] || defaults[key] || '';
}

const ANIMATION_ASSETS = {
  livePulse: resolveAnimationPath('livePulse'),
  matchmakingRadar: resolveAnimationPath('matchmakingRadar'),
  trophyUnlock: resolveAnimationPath('trophyUnlock')
};

const SOUND_FALLBACKS = {
  challengeInvite: '/assets/sounds/challenge-invite.wav',
  correct: '/assets/sounds/correct.wav',
  fastest: '/assets/sounds/fastest.wav',
  questionPop: '/assets/sounds/question-pop.wav',
  starUnlock: '/assets/sounds/star-unlock.wav',
  taskComplete: '/assets/sounds/task-complete.wav',
  tick: '/assets/sounds/tick.wav',
  victory: '/assets/sounds/victory.wav',
  wrong: '/assets/sounds/wrong.wav'
};

function readSoundEnabled() {
  if (typeof assetManager.isSoundEnabled === 'function') return Boolean(assetManager.isSoundEnabled());
  if (typeof assetManager.isSfxMuted === 'function') return !assetManager.isSfxMuted();
  return true;
}

function toggleSoundSetting(currentOn) {
  if (typeof assetManager.toggleSfxMute === 'function') {
    const muted = assetManager.toggleSfxMute();
    if (typeof muted === 'boolean') return !muted;
  }
  if (typeof assetManager.setSoundEnabled === 'function') {
    assetManager.setSoundEnabled(!currentOn);
  }
  return !currentOn;
}

function readAnimationEnabled() {
  if (typeof assetManager.isAnimationEnabled === 'function') return Boolean(assetManager.isAnimationEnabled());
  return true;
}

function toggleAnimationSetting(currentOn) {
  if (typeof assetManager.toggleAnimationEnabled === 'function') {
    const next = assetManager.toggleAnimationEnabled();
    if (typeof next === 'boolean') return next;
  }
  if (typeof assetManager.setAnimationEnabled === 'function') {
    assetManager.setAnimationEnabled(!currentOn);
  }
  return !currentOn;
}

function playSoundAsset(eventName, soundOn) {
  if (!soundOn) return;
  if (typeof assetManager.playSound === 'function') {
    try {
      assetManager.playSound(eventName);
      return;
    } catch (_) {}
  }
  const src = SOUND_FALLBACKS[eventName];
  if (!src) return;
  try {
    const audio = new Audio(src);
    audio.play().catch(() => {});
  } catch (_) {}
}

function TopBarIcon({ name, size = 18 }) {
  const s = { width: size, height: size, flexShrink: 0 };
  if (name === 'menu') {
    return (
      <svg style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
        <path d="M4 6.5H20" />
        <path d="M4 12H20" />
        <path d="M4 17.5H20" />
      </svg>
    );
  }
  return (
    <svg style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20L16.5 16.5" />
    </svg>
  );
}

function BottomTabIcon({ name, size = 18 }) {
  const s = { width: size, height: size, flexShrink: 0 };
  switch (name) {
    case 'home':
      return (
        <svg style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3.5 10.5L12 3.5L20.5 10.5V20H14.5V14H9.5V20H3.5V10.5Z" />
        </svg>
      );
    case 'batches':
      return (
        <svg style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 11C17.66 11 19 9.66 19 8C19 6.34 17.66 5 16 5" />
          <path d="M20.5 19.5C20.5 17.3 18.9 15.5 16.8 15.5" />
          <circle cx="9.5" cy="8.5" r="3.4" />
          <path d="M3.5 19.5C3.5 16.7 6.2 14.5 9.5 14.5C12.8 14.5 15.5 16.7 15.5 19.5" />
        </svg>
      );
    case 'live':
      return (
        <svg style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
          <circle cx="12" cy="12" r="2.2" fill="currentColor" />
          <path d="M8.5 8.5A5 5 0 0 0 8.5 15.5" />
          <path d="M15.5 8.5A5 5 0 0 1 15.5 15.5" />
          <path d="M5.8 5.8A8.8 8.8 0 0 0 5.8 18.2" />
          <path d="M18.2 5.8A8.8 8.8 0 0 1 18.2 18.2" />
        </svg>
      );
    case 'library':
      return (
        <svg style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 6.5C9.8 5 6.8 4.6 3.5 5.4V18.4C6.8 17.6 9.8 18 12 19.5C14.2 18 17.2 17.6 20.5 18.4V5.4C17.2 4.6 14.2 5 12 6.5Z" />
          <path d="M12 6.5V19.5" />
        </svg>
      );
    default:
      return (
        <svg style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="8.5" r="3.4" />
          <path d="M5 19.5C5 16.7 8.1 14.5 12 14.5C15.9 14.5 19 16.7 19 19.5" />
        </svg>
      );
  }
}

const COURSES_CATALOG = [
  {
    id: 'class-9-maths',
    classId: 'class-9',
    classLabel: 'Class 9',
    subject: 'Mathematics',
    subjectId: 'mathematics',
    title: 'Class 9 Maths — Ganita Manjari & Coordinate Geometry',
    topTeachers: [
      { id: 't-901', name: 'Siddharth Nair', subject: 'Mathematics', rating: '4.9', isPaid: false, planId: 'free_mvp' }
    ],
    subjects: [
      {
        id: 'mathematics',
        name: 'Mathematics',
        chapters: [
          { id: 'ch-01-orienting-yourself-coordinates', title: 'Ch 1: Orienting Yourself: The Use of Coordinates', questionCount: 5 }
        ]
      }
    ]
  },
  {
    id: 'class-10-science',
    classId: 'class-10',
    classLabel: 'Class 10',
    subject: 'Science',
    subjectId: 'science',
    title: 'Class 10 Science — Physics, Chem & Bio',
    topTeachers: [
      { id: 't-101', name: 'Ananya Verma', subject: 'Physics', rating: '4.9', isPaid: false, planId: 'free_mvp' },
      { id: 't-102', name: 'Rohan Kulkarni', subject: 'Chemistry', rating: '4.8', isPaid: false, planId: 'free_mvp' }
    ],
    subjects: [
      {
        id: 'physics',
        name: 'Physics',
        chapters: [
          { id: 'ch-light', title: 'Ch 10: Light — Reflection & Refraction', questionCount: 18 },
          { id: 'ch-eye', title: 'Ch 11: Human Eye & Colourful World', questionCount: 14 }
        ]
      },
      {
        id: 'chemistry',
        name: 'Chemistry',
        chapters: [
          { id: 'ch-acids', title: 'Ch 2: Acids, Bases & Salts', questionCount: 16 },
          { id: 'ch-metals', title: 'Ch 3: Metals & Non-Metals', questionCount: 15 }
        ]
      }
    ]
  },
  {
    id: 'class-10-maths',
    classId: 'class-10',
    classLabel: 'Class 10',
    subject: 'Mathematics',
    subjectId: 'mathematics',
    title: 'Class 10 Maths — Algebra, Trig & Geometry',
    topTeachers: [
      { id: 't-201', name: 'Siddharth Nair', subject: 'Mathematics', rating: '4.9', isPaid: false, planId: 'free_mvp' }
    ],
    subjects: [
      {
        id: 'algebra',
        name: 'Algebra',
        chapters: [
          { id: 'ch-quad', title: 'Ch 4: Quadratic Equations', questionCount: 20 },
          { id: 'ch-ap', title: 'Ch 5: Arithmetic Progressions', questionCount: 18 }
        ]
      },
      {
        id: 'trigonometry',
        name: 'Trigonometry',
        chapters: [
          { id: 'ch-trig', title: 'Ch 8: Introduction to Trigonometry', questionCount: 16 }
        ]
      }
    ]
  }
];

const TROPHY_TIERS = [
  { key: 'bronze', label: 'Bronze', minStars: 0, targetStars: 5, img: IMAGE_ASSETS.trophyBronze },
  { key: 'silver', label: 'Silver', minStars: 5, targetStars: 12, img: IMAGE_ASSETS.trophySilver },
  { key: 'gold', label: 'Gold', minStars: 12, targetStars: 22, img: IMAGE_ASSETS.trophyGold },
  { key: 'champion', label: 'Champion', minStars: 22, targetStars: 30, img: IMAGE_ASSETS.trophyChampion }
];

const DEFAULT_SCOPED_STATE = {
  stars: 2,
  streakDays: 3,
  completedTasks: {},
  joinedTeachers: {}
};

function SafeImg({ src, alt, fallback = '⭐', size = 28, roundedCircle = false }) {
  const [broken, setBroken] = useState(false);
  if (broken || !src) {
    return (
      <span
        className={`d-inline-flex align-items-center justify-content-center ${
          roundedCircle ? 'rounded-circle bg-light border' : ''
        }`}
        style={{ width: `${size}px`, height: `${size}px`, fontSize: `${Math.round(size * 0.6)}px` }}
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
      className={roundedCircle ? 'rounded-circle border' : ''}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        objectFit: roundedCircle ? 'cover' : 'contain'
      }}
    />
  );
}

export default function StudentPanel({
  currentUser,
  onLaunchLiveRoom,
  onOpenLibrary
}) {
  const uid = currentUser?.uid || auth?.currentUser?.uid || '';
  const displayName = currentUser?.name || auth?.currentUser?.displayName || 'Student';
  const photoUrl = currentUser?.photoURL || auth?.currentUser?.photoURL || '';

  const [activeCourseId, setActiveCourseId] = useState(COURSES_CATALOG[0].id);
  const [scopedMap, setScopedMap] = useState({});
  const [restoreBadge, setRestoreBadge] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState('mathematics');
  const [selectedChapterIds, setSelectedChapterIds] = useState(['ch-01-orienting-yourself-coordinates']);
  const [combinedMode, setCombinedMode] = useState(false);
  const [activeStructuredChapterId, setActiveStructuredChapterId] = useState('ch-01-orienting-yourself-coordinates');

  const [searchText, setSearchText] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [bottomTab, setBottomTab] = useState('home');
  const [distractionFree, setDistractionFree] = useState(false);

  const [challengeOpen, setChallengeOpen] = useState(false);
  const [challengeMode, setChallengeMode] = useState('2P');
  const [questionFormat, setQuestionFormat] = useState('mcq_only');
  const [availableForChallenge, setAvailableForChallenge] = useState(true);
  const [matchStatus, setMatchStatus] = useState('idle');
  const [queueEntries, setQueueEntries] = useState({});
  const [challengesMap, setChallengesMap] = useState({});
  const [activeChallenge, setActiveChallenge] = useState(null);
  const [matchBusy, setMatchBusy] = useState(false);
  const [nowTick, setNowTick] = useState(() => Date.now());

  const [liveRooms, setLiveRooms] = useState([]);
  const [soundOn, setSoundOn] = useState(() => readSoundEnabled());
  const [animOn, setAnimOn] = useState(() => readAnimationEnabled());
  const [feedbackMsg, setFeedbackMsg] = useState('');

  const matchStatusRef = useRef(matchStatus);
  matchStatusRef.current = matchStatus;

  useEffect(() => {
    if (!uid) return;
    const unsub = onValue(ref(db, `dreamProject/studentPanels/${uid}/courses`), (snap) => {
      setScopedMap(snap.val() || {});
    });
    return () => unsub();
  }, [uid]);

  useEffect(() => {
    const unsub = onValue(ref(db, 'dreamProject/liveRooms'), (snap) => {
      const raw = snap.val() || {};
      const list = Object.entries(raw)
        .map(([id, val]) => ({ id, ...(val || {}) }))
        .filter((r) => r.state?.status && r.state.status !== 'ended');
      setLiveRooms(list);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const unsub = onValue(ref(db, `dreamProject/challengeQueue/${challengeMode}`), (snap) => {
      setQueueEntries(snap.val() || {});
    });
    return () => unsub();
  }, [challengeMode]);

  useEffect(() => {
    const unsub = onValue(ref(db, 'dreamProject/challenges'), (snap) => {
      const raw = snap.val() || {};
      setChallengesMap(raw);

      if (!uid) return;
      const now = Date.now();
      const myChallenges = Object.entries(raw)
        .map(([id, val]) => ({ id, ...(val || {}) }))
        .filter(
          (ch) =>
            ch.players &&
            Boolean(ch.players[uid]) &&
            ['pending', 'active'].includes(ch.status) &&
            (!ch.expiresAt || ch.expiresAt > now)
        )
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

      if (myChallenges.length > 0) {
        const latest = myChallenges[0];
        setActiveChallenge(latest);
        setMatchStatus(latest.status === 'active' ? 'active' : 'matched');
      } else if (matchStatusRef.current === 'matched' || matchStatusRef.current === 'active') {
        setActiveChallenge(null);
        setMatchStatus('idle');
      }
    });
    return () => unsub();
  }, [uid]);

  useEffect(() => {
    if (!activeChallenge || activeChallenge.status !== 'pending' || !activeChallenge.expiresAt) return;
    const timer = setInterval(() => {
      const currentNow = Date.now();
      setNowTick(currentNow);
      if (activeChallenge.expiresAt <= currentNow) {
        setActiveChallenge(null);
        if (matchStatusRef.current === 'matched') {
          setMatchStatus('idle');
        }
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [activeChallenge]);

  useEffect(() => {
    return () => {
      if (uid && matchStatusRef.current === 'searching') {
        remove(ref(db, `dreamProject/challengeQueue/${challengeMode}/${uid}`)).catch(() => {});
      }
    };
  }, [uid, challengeMode]);

  const activeCourse = useMemo(
    () => COURSES_CATALOG.find((c) => c.id === activeCourseId) || COURSES_CATALOG[0],
    [activeCourseId]
  );

  const structuredChapters = useMemo(() => {
    const bySubject = getPublishedChapters({
      classId: activeCourse.classId,
      subjectId: activeCourse.subjectId
    });
    if (bySubject.length > 0) return bySubject;
    return getPublishedChapters({ classId: activeCourse.classId });
  }, [activeCourse.classId, activeCourse.subjectId]);

  const currentStructuredChapter = useMemo(() => {
    return (
      structuredChapters.find((c) => c.chapterId === activeStructuredChapterId) ||
      structuredChapters[0] ||
      null
    );
  }, [structuredChapters, activeStructuredChapterId]);

  const currentScoped = useMemo(() => {
    const saved = scopedMap[activeCourse.id] || {};
    return {
      ...DEFAULT_SCOPED_STATE,
      ...saved,
      stars: Number(saved.stars ?? DEFAULT_SCOPED_STATE.stars),
      streakDays: Number(saved.streakDays ?? DEFAULT_SCOPED_STATE.streakDays),
      completedTasks: saved.completedTasks || {},
      joinedTeachers: saved.joinedTeachers || {}
    };
  }, [scopedMap, activeCourse.id]);

  const chapterProgressSummary = useMemo(() => {
    const stepMap = {};
    if (currentStructuredChapter) {
      const cid = currentStructuredChapter.chapterId;
      if (currentScoped.completedTasks[`${cid}__notes`]) stepMap[`${cid}:notes`] = true;
      if (currentScoped.completedTasks[`${cid}__copy_pen`]) stepMap[`${cid}:copyPen`] = true;
      if (currentScoped.completedTasks[`${cid}__quiz`]) stepMap[`${cid}:worksheet`] = true;
    }
    return calculateChapterProgress(currentStructuredChapter, stepMap);
  }, [currentStructuredChapter, currentScoped.completedTasks]);

  const activeSubject = useMemo(() => {
    return (
      activeCourse.subjects.find((s) => s.id === selectedSubjectId) ||
      activeCourse.subjects[0]
    );
  }, [activeCourse, selectedSubjectId]);

  const filteredChapters = useMemo(() => {
    const baseList = activeSubject?.chapters || [];
    const mergedMap = new Map();
    baseList.forEach((ch) => mergedMap.set(ch.id, ch));
    structuredChapters.forEach((sc) => {
      if (!mergedMap.has(sc.chapterId)) {
        mergedMap.set(sc.chapterId, {
          id: sc.chapterId,
          title: `Ch ${sc.sequenceOrder}: ${sc.title}`,
          questionCount: sc.worksheet?.questions?.length || 0
        });
      }
    });
    const list = Array.from(mergedMap.values());
    const q = searchText.trim().toLowerCase();
    if (!q) return list;
    return list.filter((ch) => ch.title.toLowerCase().includes(q));
  }, [activeSubject, structuredChapters, searchText]);

  const trophyProgress = useMemo(() => {
    const totalStars = currentScoped.stars;
    const currentTier =
      [...TROPHY_TIERS].reverse().find((t) => totalStars >= t.minStars) || TROPHY_TIERS[0];
    const nextTier =
      TROPHY_TIERS.find((t) => t.key !== currentTier.key && totalStars < t.targetStars) ||
      TROPHY_TIERS[TROPHY_TIERS.length - 1];
    const span = Math.max(1, nextTier.targetStars - currentTier.minStars);
    const pct = Math.min(100, Math.round(((totalStars - currentTier.minStars) / span) * 100));
    return { currentTier, nextTier, pct };
  }, [currentScoped.stars]);

  const persistCoursePatch = async (patch) => {
    if (!uid) return;
    try {
      await update(ref(db, `dreamProject/studentPanels/${uid}/courses/${activeCourse.id}`), {
        ...patch,
        updatedAt: Date.now()
      });
    } catch (err) {
      setFeedbackMsg(err?.message || 'Could not save progress right now.');
    }
  };

  const handleSelectCourse = (nextCourseId) => {
    if (nextCourseId === activeCourseId) return;
    setActiveCourseId(nextCourseId);
    const targetCourse = COURSES_CATALOG.find((c) => c.id === nextCourseId);
    const hasSaved = Boolean(scopedMap[nextCourseId]);
    const nextSub = targetCourse?.subjects?.[0];
    setSelectedSubjectId(nextSub?.id || '');
    setSelectedChapterIds(
      nextSub?.chapters?.[0]?.id ? [nextSub.chapters[0].id] : []
    );
    setActiveStructuredChapterId(nextSub?.chapters?.[0]?.id || '');
    setCombinedMode(false);
    playSoundAsset('questionPop', soundOn);
    setRestoreBadge(
      hasSaved
        ? `Restored progress for ${targetCourse?.title || nextCourseId}`
        : `Switched to ${targetCourse?.title || nextCourseId} (fresh scoped workspace)`
    );
  };

  const handleToggleChapterSelect = (chapterId) => {
    setActiveStructuredChapterId(chapterId);
    setSelectedChapterIds((prev) => {
      const exists = prev.includes(chapterId);
      const next = exists ? prev.filter((id) => id !== chapterId) : [...prev, chapterId];
      if (next.length < 2) setCombinedMode(false);
      return next;
    });
  };

  const handleCombineSelectedChapters = () => {
    if (selectedChapterIds.length < 2) {
      setFeedbackMsg('Select at least 2 chapters to use "Combine Selected Chapters".');
      return;
    }
    setCombinedMode(true);
    playSoundAsset('taskComplete', soundOn);
    setFeedbackMsg(`Combined ${selectedChapterIds.length} chapters into unified practice session.`);
  };

  const handleCompleteMilestone = async (chapterId, taskKey, starReward = 1) => {
    const compKey = `${chapterId}__${taskKey}`;
    if (currentScoped.completedTasks[compKey]) {
      setFeedbackMsg('Milestone already completed. Try next step or bonus practice!');
      return;
    }
    const nextStars = currentScoped.stars + starReward;
    const nextTasks = { ...currentScoped.completedTasks, [compKey]: true };
    try {
      await persistCoursePatch({
        stars: nextStars,
        completedTasks: nextTasks
      });
      playSoundAsset('starUnlock', soundOn);
      setFeedbackMsg(`+${starReward} Star unlocked! Next step: continue milestone sequence or bonus practice.`);
    } catch (err) {
      setFeedbackMsg(err?.message || 'Could not update milestone progress.');
    }
  };

  const handleJoinTeacherFree = async (teacher) => {
    const nextJoined = { ...currentScoped.joinedTeachers, [teacher.id]: true };
    try {
      await persistCoursePatch({ joinedTeachers: nextJoined });
      playSoundAsset('taskComplete', soundOn);
      setFeedbackMsg(`Joined ${teacher.name} (${teacher.subject}) for Free.`);
    } catch (err) {
      setFeedbackMsg(err?.message || 'Could not join teacher batch right now.');
    }
  };

  const handleToggleAvailability = async () => {
    const nextVal = !availableForChallenge;
    setAvailableForChallenge(nextVal);
    if (!nextVal && uid) {
      try {
        await remove(ref(db, `dreamProject/challengeQueue/${challengeMode}/${uid}`));
        if (matchStatus === 'searching') setMatchStatus('idle');
      } catch (_) {}
    }
  };

  const handleStartAutoMatch = async () => {
    if (!availableForChallenge) {
      setFeedbackMsg('Turn ON "Ready" first to enter Study Challenge matchmaking.');
      return;
    }
    if (!uid) {
      setFeedbackMsg('Please sign in to join live RTDB 2P/4P matchmaking.');
      return;
    }

    setMatchBusy(true);
    setMatchStatus('searching');
    playSoundAsset('challengeInvite', soundOn);

    const neededPeers = challengeMode === '4P' ? 3 : 1;
    const myQueueRef = ref(db, `dreamProject/challengeQueue/${challengeMode}/${uid}`);
    const payload = {
      uid,
      name: displayName,
      courseId: activeCourse.id,
      classLabel: activeCourse.classLabel,
      subject: activeCourse.subject,
      chapterIds: selectedChapterIds,
      combinedMode,
      questionFormat,
      status: 'searching',
      updatedAt: Date.now()
    };

    try {
      await set(myQueueRef, payload);

      const waitingPeers = Object.entries(queueEntries || {})
        .filter(
          ([peerUid, entry]) =>
            peerUid !== uid &&
            entry?.status === 'searching' &&
            entry?.courseId === activeCourse.id
        )
        .sort((a, b) => (a[1]?.updatedAt || 0) - (b[1]?.updatedAt || 0));

      if (waitingPeers.length >= neededPeers) {
        const picked = waitingPeers.slice(0, neededPeers);
        const players = {
          [uid]: {
            uid,
            name: displayName,
            score: 0,
            ready: true,
            decision: 'accepted'
          }
        };

        for (const [peerUid, peerData] of picked) {
          players[peerUid] = {
            uid: peerUid,
            name: peerData?.name || 'Peer Learner',
            score: 0,
            ready: false,
            decision: 'pending'
          };
        }

        const challengeRef = push(ref(db, 'dreamProject/challenges'));
        const now = Date.now();
        const challengeObj = {
          mode: challengeMode,
          courseId: activeCourse.id,
          classLabel: activeCourse.classLabel,
          subject: activeCourse.subject,
          chapterIds: selectedChapterIds,
          combinedMode,
          questionFormat,
          status: 'pending',
          hostUid: uid,
          players,
          createdAt: now,
          expiresAt: now + 30000
        };

        await set(challengeRef, challengeObj);
        await remove(myQueueRef);
        for (const [peerUid] of picked) {
          await remove(ref(db, `dreamProject/challengeQueue/${challengeMode}/${peerUid}`));
        }

        setActiveChallenge({ id: challengeRef.key, ...challengeObj });
        setMatchStatus('matched');
        setFeedbackMsg(`Matched ${picked.length + 1}/${challengeMode === '4P' ? 4 : 2} players in RTDB!`);
      } else {
        setFeedbackMsg(
          `Searching ${challengeMode} peers in ${activeCourse.classLabel} (${activeCourse.subject})...`
        );
      }
    } catch (err) {
      setMatchStatus('idle');
      setFeedbackMsg(err?.message || 'Could not connect to challenge queue.');
    } finally {
      setMatchBusy(false);
    }
  };

  const handleCancelSearch = async () => {
    if (uid) {
      try {
        await remove(ref(db, `dreamProject/challengeQueue/${challengeMode}/${uid}`));
      } catch (_) {}
    }
    setMatchStatus('idle');
    setFeedbackMsg('Matchmaking search cancelled.');
  };

  const handleRespondChallenge = async (decision) => {
    if (!activeChallenge?.id || !uid) return;
    const chRef = ref(db, `dreamProject/challenges/${activeChallenge.id}`);
    try {
      if (decision === 'decline') {
        await update(chRef, {
          [`players/${uid}/decision`]: 'declined',
          status: 'declined',
          updatedAt: Date.now()
        });
        setActiveChallenge(null);
        setMatchStatus('idle');
        setFeedbackMsg('Challenge declined.');
        return;
      }

      const nextPlayers = {
        ...(activeChallenge.players || {}),
        [uid]: {
          ...(activeChallenge.players?.[uid] || {}),
          uid,
          name: displayName,
          ready: true,
          decision: 'accepted'
        }
      };

      const allAccepted = Object.values(nextPlayers).every((p) => p?.decision === 'accepted');
      const nextStatus = allAccepted ? 'active' : 'pending';

      await update(chRef, {
        players: nextPlayers,
        status: nextStatus,
        updatedAt: Date.now()
      });

      setMatchStatus(nextStatus);
      setFeedbackMsg(
        nextStatus === 'active'
          ? 'All players accepted! Study Challenge is now ACTIVE.'
          : 'Accepted! Waiting for remaining players to accept...'
      );
    } catch (err) {
      setFeedbackMsg(err?.message || 'Could not update challenge response.');
    }
  };

  const handleJoinLiveRoom = (room) => {
    const participantsCount = Object.keys(room.participants || {}).length;
    const cap = Number(room.maxParticipants || 20);
    if (participantsCount >= cap) {
      setFeedbackMsg(`Live Quiz is full (${participantsCount}/${cap}).`);
      return;
    }
    if (onLaunchLiveRoom) {
      onLaunchLiveRoom(room.id);
    }
  };

  const handleSoundToggle = () => {
    setSoundOn((prev) => toggleSoundSetting(prev));
  };

  const handleAnimToggle = () => {
    setAnimOn((prev) => toggleAnimationSetting(prev));
  };

  const searchingPeersList = useMemo(() => {
    return Object.entries(queueEntries || {})
      .filter(([peerUid, item]) => peerUid !== uid && item?.status === 'searching')
      .map(([peerUid, item]) => ({ uid: peerUid, ...(item || {}) }));
  }, [queueEntries, uid]);

  const activeLiveRoomParticipants = useMemo(() => {
    return liveRooms.reduce(
      (sum, room) => sum + Object.keys(room.participants || {}).length,
      0
    );
  }, [liveRooms]);

  const livePeersCount =
    searchingPeersList.length +
    (matchStatus === 'searching' ? 1 : 0) +
    activeLiveRoomParticipants;

  const trophyAnim = ANIMATION_ASSETS.trophyUnlock;
  const radarAnim = ANIMATION_ASSETS.matchmakingRadar;
  const remainingSec = activeChallenge?.expiresAt
    ? Math.max(0, Math.ceil((activeChallenge.expiresAt - nowTick) / 1000))
    : 30;

  return (
    <div className="d-flex flex-column gap-3 pb-5">
      <div className="bg-white border-bottom py-2 px-2 rounded-3 mb-1">
        <div className="d-flex align-items-center gap-2">
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-label="Open Student Panel Menu"
            className="btn btn-light border rounded-3 d-inline-flex align-items-center justify-content-center text-dark flex-shrink-0"
            style={{ width: '38px', height: '38px', padding: 0 }}
          >
            <TopBarIcon name="menu" size={18} />
          </button>

          <div className="position-relative flex-grow-1">
            <span
              className="position-absolute top-50 start-0 translate-middle-y ms-3 text-muted d-inline-flex align-items-center"
              style={{ pointerEvents: 'none' }}
            >
              <TopBarIcon name="search" size={15} />
            </span>
            <input
              type="text"
              className="form-control rounded-pill border bg-white text-dark"
              placeholder="Search batches, worksheets, chapters, or teachers..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{ height: '38px', paddingLeft: '34px', fontSize: '0.86rem' }}
            />
          </div>

          <button
            type="button"
            onClick={() => setBottomTab('profile')}
            aria-label="Profile"
            className="btn p-0 border-0 rounded-circle overflow-hidden flex-shrink-0"
            style={{ width: '38px', height: '38px', background: '#0f172a' }}
          >
            <SafeImg
              src={photoUrl || IMAGE_ASSETS.avatarStudentDefault}
              alt={displayName}
              fallback="🎓"
              size={38}
              roundedCircle
            />
          </button>
        </div>

        {menuOpen && (
          <div className="mt-2 pt-2 border-top d-flex flex-wrap justify-content-between align-items-center gap-2 small">
            <div className="d-flex flex-wrap gap-1">
              {COURSES_CATALOG.map((course) => (
                <button
                  key={course.id}
                  type="button"
                  onClick={() => {
                    handleSelectCourse(course.id);
                    setMenuOpen(false);
                  }}
                  className={`btn btn-sm rounded-pill px-2 py-0 ${
                    course.id === activeCourse.id ? 'btn-primary fw-bold' : 'btn-light border'
                  }`}
                  style={{ fontSize: '11px' }}
                >
                  {course.classLabel} • {course.subject}
                </button>
              ))}
            </div>
            <div className="d-flex gap-1">
              <button
                type="button"
                onClick={handleSoundToggle}
                className="btn btn-sm btn-light border rounded-pill px-2 py-0"
                style={{ fontSize: '11px' }}
              >
                {soundOn ? 'Sound ON' : 'Sound OFF'}
              </button>
              <button
                type="button"
                onClick={handleAnimToggle}
                className="btn btn-sm btn-light border rounded-pill px-2 py-0"
                style={{ fontSize: '11px' }}
              >
                {animOn ? 'Anim ON' : 'Anim OFF'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setDistractionFree((v) => !v);
                  setMenuOpen(false);
                }}
                className="btn btn-sm btn-outline-dark rounded-pill px-2 py-0"
                style={{ fontSize: '11px' }}
              >
                {distractionFree ? 'Normal' : 'Focus'}
              </button>
            </div>
          </div>
        )}
      </div>

      {restoreBadge && (
        <div className="alert alert-success py-2 px-3 small rounded-3 mb-0 d-flex justify-content-between align-items-center">
          <span>🔄 <strong>{restoreBadge}</strong></span>
          <button type="button" className="btn-close btn-sm" onClick={() => setRestoreBadge('')} />
        </div>
      )}

      {feedbackMsg && (
        <div className="alert alert-info py-2 px-3 small rounded-3 mb-0 d-flex justify-content-between align-items-center">
          <span>{feedbackMsg}</span>
          <button type="button" className="btn-close btn-sm" onClick={() => setFeedbackMsg('')} />
        </div>
      )}

      {activeChallenge && ['pending', 'active'].includes(activeChallenge.status) && (
        <div className="alert alert-warning py-2 px-3 small rounded-3 mb-0 d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div>
            ⚡ <strong>{activeChallenge.mode} Study Challenge</strong> ({activeChallenge.status.toUpperCase()}) •{' '}
            {activeChallenge.questionFormat === 'mcq_only' ? 'Only MCQs' : 'MCQs + T/F + FIB + One-Word'}
            {activeChallenge.status === 'pending' ? ` • Expires in ~${remainingSec}s` : ''}
          </div>
          <div className="d-flex gap-2">
            {activeChallenge.status === 'pending' && (
              <>
                <button
                  type="button"
                  onClick={() => handleRespondChallenge('accept')}
                  className="btn btn-sm btn-dark rounded-pill px-3 fw-bold"
                >
                  Accept
                </button>
                <button
                  type="button"
                  onClick={() => handleRespondChallenge('decline')}
                  className="btn btn-sm btn-outline-dark rounded-pill px-2"
                >
                  Decline
                </button>
              </>
            )}
            {activeChallenge.status === 'active' && (
              <button
                type="button"
                onClick={() => {
                  setBottomTab('batches');
                  setChallengeOpen(true);
                }}
                className="btn btn-sm btn-success rounded-pill px-3 fw-bold"
              >
                Open Match Lobby
              </button>
            )}
          </div>
        </div>
      )}

      {!distractionFree && (
        <div className="card border-0 shadow-sm rounded-4 p-3 bg-white">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
            <div className="d-flex align-items-center gap-2">
              <SafeImg
                src={photoUrl || IMAGE_ASSETS.avatarStudentDefault}
                alt={displayName}
                fallback="🎓"
                size={42}
                roundedCircle
              />
              <div>
                <div className="fw-bold small">{displayName}</div>
                <span className="badge bg-success-subtle text-success rounded-pill" style={{ fontSize: '10px' }}>
                  Free Access • Scoped Course
                </span>
              </div>
            </div>

            <div className="d-flex flex-wrap gap-1">
              <button
                type="button"
                onClick={handleSoundToggle}
                className={`btn btn-sm rounded-pill px-2 ${soundOn ? 'btn-outline-primary' : 'btn-outline-secondary'}`}
                style={{ fontSize: '11px' }}
              >
                {soundOn ? '🔊 Sound ON' : '🔇 Sound OFF'}
              </button>
              <button
                type="button"
                onClick={handleAnimToggle}
                className={`btn btn-sm rounded-pill px-2 ${animOn ? 'btn-outline-primary' : 'btn-outline-secondary'}`}
                style={{ fontSize: '11px' }}
              >
                {animOn ? '✨ Anim ON' : '⏸ Anim OFF'}
              </button>
              <button
                type="button"
                onClick={() => setDistractionFree(true)}
                className="btn btn-sm btn-outline-dark rounded-pill px-2"
                style={{ fontSize: '11px' }}
              >
                Focus Mode
              </button>
            </div>
          </div>

          <div className="d-flex flex-wrap gap-2">
            {COURSES_CATALOG.map((course) => {
              const isSelected = course.id === activeCourse.id;
              return (
                <button
                  key={course.id}
                  type="button"
                  onClick={() => handleSelectCourse(course.id)}
                  className={`btn btn-sm rounded-pill px-3 fw-bold ${
                    isSelected ? 'btn-primary' : 'btn-light border'
                  }`}
                >
                  {course.classLabel} • {course.subject}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {distractionFree && (
        <div className="d-flex justify-content-between align-items-center px-2">
          <span className="badge bg-dark rounded-pill px-3 py-2">Distraction-Free Study Mode</span>
          <button
            type="button"
            onClick={() => setDistractionFree(false)}
            className="btn btn-sm btn-outline-dark rounded-pill px-3"
          >
            Exit Focus
          </button>
        </div>
      )}

      <div className="card border-0 shadow-sm rounded-4 p-3 bg-white">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div className="d-flex align-items-center gap-3">
            <SafeImg
              src={trophyProgress.currentTier.img}
              alt={`${trophyProgress.currentTier.label} Trophy`}
              fallback="🏆"
              size={54}
            />
            <div>
              <div className="small text-muted">{activeCourse.title}</div>
              <h6 className="fw-bold mb-1">
                Tier: {trophyProgress.currentTier.label} → Next: {trophyProgress.nextTier.label}
              </h6>
              <div className="d-flex flex-wrap align-items-center gap-2 small">
                <span className="badge bg-warning text-dark rounded-pill d-inline-flex align-items-center gap-1">
                  <SafeImg src={IMAGE_ASSETS.trophyPodium} alt="Stars" fallback="⭐" size={14} />
                  <span>{currentScoped.stars} Stars</span>
                </span>
                <span className="badge bg-info-subtle text-dark rounded-pill d-inline-flex align-items-center gap-1">
                  <SafeImg src={IMAGE_ASSETS.fastestBolt} alt="Streak" fallback="🔥" size={14} />
                  <span>{currentScoped.streakDays}d Streak</span>
                </span>
              </div>
            </div>
          </div>

          <div style={{ minWidth: '170px', flex: '1 1 170px', maxWidth: '260px' }}>
            <div className="d-flex justify-content-between small mb-1">
              <span className="text-muted">Next Trophy</span>
              <span className="fw-bold">{trophyProgress.pct}%</span>
            </div>
            <div className="progress rounded-pill" style={{ height: '8px' }}>
              <div
                className="progress-bar bg-primary"
                role="progressbar"
                style={{ width: `${trophyProgress.pct}%` }}
              />
            </div>
            {animOn && trophyAnim && (
              <div className="text-muted mt-1" style={{ fontSize: '10px' }}>
                Animation asset: {trophyAnim}
              </div>
            )}
          </div>
        </div>

        {currentStructuredChapter && (
          <div className="mt-3 pt-3 border-top">
            <div className="d-flex justify-content-between small mb-1">
              <strong>
                Chapter Progress: {currentStructuredChapter.title} ({chapterProgressSummary.percent}%)
              </strong>
              <span className="text-muted">Next: {chapterProgressSummary.nextStepLabel}</span>
            </div>
            <div className="progress rounded-pill" style={{ height: '7px' }}>
              <div
                className="progress-bar bg-success"
                role="progressbar"
                style={{ width: `${chapterProgressSummary.percent}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {bottomTab === 'home' && (
        <>
          <div className="card border-0 shadow-sm rounded-4 p-3 bg-white">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <div>
                <h6 className="fw-bold mb-0">Subject → Chapter Pathway</h6>
                <span className="text-muted small">Pick 2+ chapters to combine practice</span>
              </div>
              <button
                type="button"
                onClick={handleCombineSelectedChapters}
                className="btn btn-sm btn-success rounded-pill px-3 fw-bold"
              >
                Combine Selected Chapters ({selectedChapterIds.length})
              </button>
            </div>

            <div className="d-flex flex-wrap gap-2 mb-3">
              {activeCourse.subjects.map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setSelectedSubjectId(sub.id)}
                  className={`btn btn-sm rounded-pill px-3 ${
                    activeSubject?.id === sub.id ? 'btn-dark fw-bold' : 'btn-outline-secondary'
                  }`}
                >
                  {sub.name}
                </button>
              ))}
            </div>

            {combinedMode && (
              <div className="alert alert-primary py-2 px-3 small rounded-3 mb-3">
                <strong>Combined Chapter Mode Active:</strong> Practicing across {selectedChapterIds.length} selected chapters in {activeCourse.subject}.
              </div>
            )}

            <div className="d-flex flex-column gap-3">
              {filteredChapters.map((ch) => {
                const isChecked = selectedChapterIds.includes(ch.id);
                const t1Key = `${ch.id}__notes`;
                const t2Key = `${ch.id}__copy_pen`;
                const t3Key = `${ch.id}__quiz`;

                return (
                  <div key={ch.id} className="p-3 rounded-3 border bg-light">
                    <div className="d-flex justify-content-between align-items-center gap-2 mb-2">
                      <label className="d-flex align-items-center gap-2 fw-bold small mb-0">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleChapterSelect(ch.id)}
                        />
                        <span>{ch.title}</span>
                      </label>
                      <span className="badge bg-secondary-subtle text-dark rounded-pill">
                        {ch.questionCount} Qs
                      </span>
                    </div>

                    <div className="row g-2">
                      <div className="col-12 col-md-4">
                        <div className="p-2 rounded-3 bg-white border h-100 d-flex flex-column justify-content-between">
                          <div className="small fw-semibold mb-1">Task 1: Notes &amp; Concept</div>
                          <button
                            type="button"
                            onClick={() => handleCompleteMilestone(ch.id, 'notes', 1)}
                            className={`btn btn-sm rounded-pill w-100 ${
                              currentScoped.completedTasks[t1Key] ? 'btn-success' : 'btn-outline-primary'
                            }`}
                          >
                            {currentScoped.completedTasks[t1Key] ? '✓ Completed (+1⭐)' : 'Complete Notes (+1⭐)'}
                          </button>
                        </div>
                      </div>

                      <div className="col-12 col-md-4">
                        <div className="p-2 rounded-3 bg-white border h-100 d-flex flex-column justify-content-between">
                          <div className="small fw-semibold mb-1">Task 2: Copy-Pen Practice</div>
                          <button
                            type="button"
                            onClick={() => handleCompleteMilestone(ch.id, 'copy_pen', 1)}
                            className={`btn btn-sm rounded-pill w-100 ${
                              currentScoped.completedTasks[t2Key] ? 'btn-success' : 'btn-outline-primary'
                            }`}
                          >
                            {currentScoped.completedTasks[t2Key] ? '✓ Notebook Checked (+1⭐)' : 'Copy-Pen Check-In (+1⭐)'}
                          </button>
                        </div>
                      </div>

                      <div className="col-12 col-md-4">
                        <div className="p-2 rounded-3 bg-white border h-100 d-flex flex-column justify-content-between">
                          <div className="small fw-semibold mb-1">Task 3: Quiz / Worksheet</div>
                          <button
                            type="button"
                            onClick={async () => {
                              await handleCompleteMilestone(ch.id, 'quiz', 2);
                              if (onOpenLibrary) {
                                onOpenLibrary(currentStructuredChapter?.chapterId || ch.id);
                              }
                            }}
                            className={`btn btn-sm rounded-pill w-100 ${
                              currentScoped.completedTasks[t3Key] ? 'btn-success' : 'btn-primary'
                            }`}
                          >
                            {currentScoped.completedTasks[t3Key] ? '✓ Quiz Done (+2⭐)' : 'Start Quiz (+2⭐)'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {currentStructuredChapter && (
              <div className="mt-3 p-3 rounded-3 border bg-white">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <div className="fw-bold small">
                    Structured Chapter Bundle: {currentStructuredChapter.title}
                  </div>
                  {currentStructuredChapter.notes?.lightPdfUrl && (
                    <a
                      href={currentStructuredChapter.notes.lightPdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-sm btn-link p-0 small"
                    >
                      Light PDF
                    </a>
                  )}
                </div>
                {currentStructuredChapter.notes?.summaryPoints?.length > 0 && (
                  <div className="small text-muted mb-2">
                    <strong>Key Note:</strong> {currentStructuredChapter.notes.summaryPoints[0]}
                  </div>
                )}
                {currentStructuredChapter.copyPenTasks?.dailyTask?.title && (
                  <div className="small text-muted mb-2">
                    <strong>Copy-Pen Daily Task:</strong> {currentStructuredChapter.copyPenTasks.dailyTask.title}{' '}
                    <span className="badge bg-light text-dark border">
                      {currentStructuredChapter.copyPenTasks.dailyTask.photoCheckIn?.status || 'Needs Check'}
                    </span>
                  </div>
                )}
                {currentStructuredChapter.worksheet?.questions?.length > 0 && (
                  <div className="small text-muted">
                    <strong>Worksheet Questions:</strong> {currentStructuredChapter.worksheet.questions.length} ready with step-by-step model answers.
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="card border-0 shadow-sm rounded-4 p-3 bg-white">
            <h6 className="fw-bold mb-3">Top Teachers — {activeCourse.classLabel} ({activeCourse.subject})</h6>
            <div className="row g-2">
              {activeCourse.topTeachers.map((teacher) => {
                const joined = Boolean(currentScoped.joinedTeachers[teacher.id]);
                return (
                  <div key={teacher.id} className="col-12 col-md-6">
                    <div className="p-3 rounded-3 border bg-light d-flex justify-content-between align-items-center gap-2">
                      <div className="d-flex align-items-center gap-2">
                        <SafeImg
                          src={IMAGE_ASSETS.avatarTeacherDefault}
                          alt={teacher.name}
                          fallback="👩‍🏫"
                          size={44}
                          roundedCircle
                        />
                        <div>
                          <div className="fw-bold small">{teacher.name}</div>
                          <div className="text-muted" style={{ fontSize: '12px' }}>
                            {teacher.subject} • ⭐ {teacher.rating}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleJoinTeacherFree(teacher)}
                        className={`btn btn-sm rounded-pill px-3 fw-bold ${
                          joined ? 'btn-success' : 'btn-outline-primary'
                        }`}
                      >
                        {joined ? 'Joined Free ✓' : 'Join Free'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {bottomTab === 'batches' && (
        <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <div className="d-flex align-items-center gap-2">
              <SafeImg
                src={IMAGE_ASSETS.studyChallengeCrest}
                alt="Study Challenge"
                fallback="🎯"
                size={40}
              />
              <div>
                <h6 className="fw-bold mb-0">Study Challenge (2P / 4P) • Live RTDB</h6>
                <span className="text-muted small">
                  {livePeersCount} active in {activeCourse.classLabel} • {searchingPeersList.length} waiting in {challengeMode} queue
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleToggleAvailability}
              className={`btn btn-sm rounded-pill px-3 fw-bold ${
                availableForChallenge ? 'btn-success' : 'btn-outline-secondary'
              }`}
            >
              {availableForChallenge ? 'Ready' : 'Busy'}
            </button>
          </div>

          <div className="d-flex gap-2 my-3">
            {['2P', '4P'].map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setChallengeMode(mode)}
                className={`btn btn-sm rounded-pill px-4 fw-bold ${
                  challengeMode === mode ? 'btn-primary' : 'btn-outline-primary'
                }`}
              >
                {mode} Challenge
              </button>
            ))}
          </div>

          <div className="mb-3">
            <div className="small fw-semibold mb-1">Pre-Quiz Question Format</div>
            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setQuestionFormat('mcq_only')}
                className={`btn btn-sm rounded-pill px-3 ${
                  questionFormat === 'mcq_only' ? 'btn-dark fw-bold' : 'btn-light border'
                }`}
              >
                Only MCQs
              </button>
              <button
                type="button"
                onClick={() => setQuestionFormat('mixed_formats')}
                className={`btn btn-sm rounded-pill px-3 ${
                  questionFormat === 'mixed_formats' ? 'btn-dark fw-bold' : 'btn-light border'
                }`}
              >
                MCQs + T/F + FIB + One-Word
              </button>
            </div>
          </div>

          <div className="d-flex flex-wrap gap-2">
            <button
              type="button"
              disabled={matchBusy}
              onClick={handleStartAutoMatch}
              className="btn btn-primary rounded-pill px-4 fw-bold"
            >
              {matchStatus === 'searching'
                ? `Searching ${challengeMode} Peers...`
                : `Auto-Match (${challengeMode})`}
            </button>

            {matchStatus === 'searching' && (
              <button
                type="button"
                onClick={handleCancelSearch}
                className="btn btn-outline-danger rounded-pill px-3"
              >
                Cancel Search
              </button>
            )}

            <button
              type="button"
              onClick={() => setChallengeOpen((v) => !v)}
              className="btn btn-outline-secondary rounded-pill px-3"
            >
              {challengeOpen ? 'Hide Lobby Details' : 'Open Lobby'}
            </button>
          </div>

          {matchStatus === 'searching' && animOn && radarAnim && (
            <div className="text-muted small mt-2">Matching radar active ({radarAnim})...</div>
          )}

          {activeChallenge && (
            <div className="mt-3 p-3 rounded-3 border bg-light small">
              <div className="fw-bold mb-1">
                Match ID: {activeChallenge.id} • Status: {String(activeChallenge.status || '').toUpperCase()}
              </div>
              <div className="d-flex flex-wrap gap-2 mt-2">
                {Object.values(activeChallenge.players || {}).map((p) => (
                  <span key={p.uid} className="badge bg-white text-dark border rounded-pill px-3 py-2">
                    {p.name || 'Student'} ({p.decision || 'pending'})
                  </span>
                ))}
              </div>
            </div>
          )}

          {challengeOpen && (
            <div className="mt-3 p-3 rounded-3 border bg-light small">
              <div className="fw-bold mb-1">Challenge Lobby Rules</div>
              <div>• Pool: {activeCourse.subject} ({combinedMode ? `${selectedChapterIds.length} combined chapters` : `${selectedChapterIds.length || 1} selected chapter`})</div>
              <div>• Total RTDB Challenges Logged: {Object.keys(challengesMap || {}).length}</div>
              <div>• Scoring: Base Points + Speed Bonus (teacher negative marking optional in hosted rooms)</div>
            </div>
          )}
        </div>
      )}

      {bottomTab === 'live' && (
        <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
          <h6 className="fw-bold mb-3">Active Live Rooms (Quiz Cap: Max 20)</h6>
          {liveRooms.length === 0 ? (
            <p className="text-muted small mb-0">No active live rooms right now.</p>
          ) : (
            <div className="d-flex flex-column gap-2">
              {liveRooms.map((room) => {
                const count = Object.keys(room.participants || {}).length;
                const cap = Number(room.maxParticipants || 20);
                const isFull = count >= cap;
                const isQuiz = (room.meta?.mode || 'quiz') !== 'class';

                return (
                  <div
                    key={room.id}
                    className="p-3 rounded-3 border bg-light d-flex justify-content-between align-items-center gap-2"
                  >
                    <div>
                      <div className="fw-bold small">{room.meta?.title || 'Live Session'}</div>
                      <div className="text-muted" style={{ fontSize: '12px' }}>
                        {isQuiz ? `Quiz Capacity: ${count}/${cap}` : 'Live Class • Direct Join'}
                      </div>
                    </div>

                    {isQuiz && isFull ? (
                      <span className="badge bg-danger rounded-pill px-3 py-2">20/20 Full</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleJoinLiveRoom(room)}
                        className="btn btn-sm btn-danger rounded-pill px-3 fw-bold"
                      >
                        {isQuiz ? 'Join Quiz' : 'Join Live Class'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {bottomTab === 'profile' && (
        <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
          <div className="d-flex align-items-center gap-3 mb-3">
            <SafeImg
              src={photoUrl || IMAGE_ASSETS.avatarStudentDefault}
              alt={displayName}
              fallback="🎓"
              size={56}
              roundedCircle
            />
            <div>
              <h6 className="fw-bold mb-1">{displayName}</h6>
              <span className="badge bg-success rounded-pill">Free Access</span>
            </div>
          </div>
          <div className="small text-muted">
            • Active Class/Course: <strong>{activeCourse.title}</strong><br />
            • Scoped Stars: <strong>{currentScoped.stars}</strong> • Trophies Unlocked: <strong>{trophyProgress.currentTier.label}</strong><br />
            • Account schema ready for future paid/enrolled courses without disrupting free access.
          </div>
        </div>
      )}

      {!distractionFree && (
        <div
          className="fixed-bottom bg-white border-top shadow-sm d-flex justify-content-around align-items-center py-1"
          style={{ zIndex: 1040 }}
        >
          {[
            { key: 'home', label: 'Home', icon: 'home', onPress: () => setBottomTab('home') },
            { key: 'batches', label: 'Batches', icon: 'batches', onPress: () => setBottomTab('batches') },
            { key: 'live', label: 'Live', icon: 'live', onPress: () => setBottomTab('live') },
            {
              key: 'library',
              label: 'Library',
              icon: 'library',
              onPress: () => {
                setBottomTab('home');
                if (onOpenLibrary) onOpenLibrary(currentStructuredChapter?.chapterId);
              }
            },
            { key: 'profile', label: 'Profile', icon: 'profile', onPress: () => setBottomTab('profile') }
          ].map((tab) => {
            const active = bottomTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={tab.onPress}
                className="btn border-0 d-flex flex-column align-items-center justify-content-center px-3 py-1"
                style={{
                  borderRadius: '14px',
                  background: active ? '#eef2ff' : 'transparent',
                  color: active ? '#4f46e5' : '#64748b',
                  fontWeight: active ? 700 : 500,
                  fontSize: '11px',
                  lineHeight: 1.2
                }}
              >
                <BottomTabIcon name={tab.icon} size={18} />
                <span className="mt-1">{tab.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
