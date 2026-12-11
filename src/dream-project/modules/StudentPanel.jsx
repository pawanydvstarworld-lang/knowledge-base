// StudentPanel.jsx — Student Panel Core Module (Scoped Class/Course, Milestones, Trophies, Challenges & Live Rooms)
import React, { useState, useEffect, useMemo } from 'react';
import { ref, onValue, update } from 'firebase/database';
import { db, auth } from '../../firebase';
import * as assetManager from '../services/assetManager';

const ASSET_PATHS = assetManager.ASSET_PATHS || {
  images: {
    trophyBronze: '',
    trophySilver: '',
    trophyGold: '',
    trophyChampion: '',
    avatarStudentDefault: '',
    avatarTeacherDefault: '',
    studyChallengeCrest: ''
  }
};

function readSoundEnabled() {
  if (typeof assetManager.isSoundEnabled === 'function') {
    return Boolean(assetManager.isSoundEnabled());
  }
  if (typeof assetManager.isSfxMuted === 'function') {
    return !assetManager.isSfxMuted();
  }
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
  if (typeof assetManager.isAnimationEnabled === 'function') {
    return Boolean(assetManager.isAnimationEnabled());
  }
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

function resolveAnimationPath(key) {
  if (typeof assetManager.getAnimationPath === 'function') {
    return assetManager.getAnimationPath(key) || '';
  }
  return assetManager.ANIMATION_PATHS?.[key] || '';
}

function triggerSound(eventName, soundOn) {
  if (!soundOn) return;
  if (typeof assetManager.playSound === 'function') {
    try {
      assetManager.playSound(eventName);
    } catch (_) {}
  }
}

const COURSES_CATALOG = [
  {
    id: 'class-10-science',
    classLabel: 'Class 10',
    subject: 'Science',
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
    classLabel: 'Class 10',
    subject: 'Mathematics',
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
  { key: 'bronze', label: 'Bronze', minStars: 0, targetStars: 5, img: ASSET_PATHS.images?.trophyBronze },
  { key: 'silver', label: 'Silver', minStars: 5, targetStars: 12, img: ASSET_PATHS.images?.trophySilver },
  { key: 'gold', label: 'Gold', minStars: 12, targetStars: 22, img: ASSET_PATHS.images?.trophyGold },
  { key: 'champion', label: 'Champion', minStars: 22, targetStars: 30, img: ASSET_PATHS.images?.trophyChampion }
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
  const [selectedSubjectId, setSelectedSubjectId] = useState('physics');
  const [selectedChapterIds, setSelectedChapterIds] = useState(['ch-light']);
  const [combinedMode, setCombinedMode] = useState(false);

  const [bottomTab, setBottomTab] = useState('pathway');
  const [distractionFree, setDistractionFree] = useState(false);

  const [challengeOpen, setChallengeOpen] = useState(false);
  const [challengeMode, setChallengeMode] = useState('2P');
  const [questionFormat, setQuestionFormat] = useState('mcq_only');
  const [availableForChallenge, setAvailableForChallenge] = useState(true);
  const [matchStatus, setMatchStatus] = useState('idle');
  const [inviteBanner, setInviteBanner] = useState(null);

  const [liveRooms, setLiveRooms] = useState([]);
  const [soundOn, setSoundOn] = useState(() => readSoundEnabled());
  const [animOn, setAnimOn] = useState(() => readAnimationEnabled());
  const [feedbackMsg, setFeedbackMsg] = useState('');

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

  const activeCourse = useMemo(
    () => COURSES_CATALOG.find((c) => c.id === activeCourseId) || COURSES_CATALOG[0],
    [activeCourseId]
  );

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

  const activeSubject = useMemo(() => {
    return (
      activeCourse.subjects.find((s) => s.id === selectedSubjectId) ||
      activeCourse.subjects[0]
    );
  }, [activeCourse, selectedSubjectId]);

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
    await update(ref(db, `dreamProject/studentPanels/${uid}/courses/${activeCourse.id}`), {
      ...patch,
      updatedAt: Date.now()
    });
  };

  const handleSelectCourse = (nextCourseId) => {
    if (nextCourseId === activeCourseId) return;
    setActiveCourseId(nextCourseId);
    const targetCourse = COURSES_CATALOG.find((c) => c.id === nextCourseId);
    const hasSaved = Boolean(scopedMap[nextCourseId]);
    setSelectedSubjectId(targetCourse?.subjects?.[0]?.id || '');
    setSelectedChapterIds(
      targetCourse?.subjects?.[0]?.chapters?.[0]?.id
        ? [targetCourse.subjects[0].chapters[0].id]
        : []
    );
    setCombinedMode(false);
    setRestoreBadge(
      hasSaved
        ? `Restored progress for ${targetCourse?.title || nextCourseId}`
        : `Switched to ${targetCourse?.title || nextCourseId} (fresh scoped workspace)`
    );
  };

  const handleToggleChapterSelect = (chapterId) => {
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
    triggerSound('taskComplete', soundOn);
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
    await persistCoursePatch({
      stars: nextStars,
      completedTasks: nextTasks
    });
    triggerSound('starUnlock', soundOn);
    setFeedbackMsg(`+${starReward} Star unlocked! Next step: continue milestone sequence or bonus practice.`);
  };

  const handleJoinTeacherFree = async (teacher) => {
    const nextJoined = { ...currentScoped.joinedTeachers, [teacher.id]: true };
    await persistCoursePatch({ joinedTeachers: nextJoined });
    triggerSound('taskComplete', soundOn);
    setFeedbackMsg(`Joined ${teacher.name} (${teacher.subject}) for Free.`);
  };

  const handleStartAutoMatch = () => {
    if (!availableForChallenge) {
      setFeedbackMsg('Turn ON "Ready / Available" first to enter Study Challenge matchmaking.');
      return;
    }
    setMatchStatus('searching');
    triggerSound('challengeInvite', soundOn);
    setTimeout(() => {
      setMatchStatus('matched');
      setInviteBanner({
        mode: challengeMode,
        format: questionFormat,
        expiresInSec: 30
      });
    }, 900);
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

  const livePeersCount = Math.max(4, liveRooms.length * 6 + 3);
  const trophyAnim = resolveAnimationPath('trophyUnlock');
  const radarAnim = resolveAnimationPath('matchmakingRadar');

  return (
    <div className="d-flex flex-column gap-3 pb-5">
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

      {inviteBanner && (
        <div className="alert alert-warning py-2 px-3 small rounded-3 mb-0 d-flex flex-wrap justify-content-between align-items-center gap-2">
          <span>
            ⚡ <strong>{inviteBanner.mode} Study Challenge</strong> matched ({inviteBanner.format === 'mcq_only' ? 'Only MCQs' : 'MCQs + T/F + FIB + One-Word'}) • Auto-expires in {inviteBanner.expiresInSec}s
          </span>
          <div className="d-flex gap-2">
            <button
              type="button"
              onClick={() => {
                setInviteBanner(null);
                setMatchStatus('idle');
                setFeedbackMsg('Challenge lobby ready!');
              }}
              className="btn btn-sm btn-dark rounded-pill px-3 fw-bold"
            >
              Accept
            </button>
            <button
              type="button"
              onClick={() => {
                setInviteBanner(null);
                setMatchStatus('idle');
              }}
              className="btn btn-sm btn-outline-dark rounded-pill px-2"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {!distractionFree && (
        <div className="card border-0 shadow-sm rounded-4 p-3 bg-white">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
            <div className="d-flex align-items-center gap-2">
              <SafeImg
                src={photoUrl || ASSET_PATHS.images?.avatarStudentDefault}
                alt={displayName}
                fallback="🎓"
                size={40}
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
              size={52}
            />
            <div>
              <div className="small text-muted">{activeCourse.title}</div>
              <h6 className="fw-bold mb-1">
                Tier: {trophyProgress.currentTier.label} → Next: {trophyProgress.nextTier.label}
              </h6>
              <div className="d-flex flex-wrap gap-2 small">
                <span className="badge bg-warning text-dark rounded-pill">⭐ {currentScoped.stars} Stars</span>
                <span className="badge bg-info-subtle text-dark rounded-pill">🔥 {currentScoped.streakDays}d Streak</span>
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
                Lottie ready: {trophyAnim}
              </div>
            )}
          </div>
        </div>
      </div>

      {bottomTab === 'pathway' && (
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
              {(activeSubject?.chapters || []).map((ch) => {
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
                            onClick={() => {
                              handleCompleteMilestone(ch.id, 'quiz', 2);
                              if (onOpenLibrary) onOpenLibrary();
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
                          src={ASSET_PATHS.images?.avatarTeacherDefault}
                          alt={teacher.name}
                          fallback="👩‍🏫"
                          size={42}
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

      {bottomTab === 'challenges' && (
        <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <div className="d-flex align-items-center gap-2">
              <SafeImg
                src={ASSET_PATHS.images?.studyChallengeCrest}
                alt="Study Challenge"
                fallback="🎯"
                size={36}
              />
              <div>
                <h6 className="fw-bold mb-0">Study Challenge (2P / 4P)</h6>
                <span className="text-muted small">{livePeersCount} peers active in {activeCourse.classLabel}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAvailableForChallenge((v) => !v)}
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
              onClick={handleStartAutoMatch}
              className="btn btn-primary rounded-pill px-4 fw-bold"
            >
              {matchStatus === 'searching' ? 'Searching Peers...' : `Auto-Match (${challengeMode})`}
            </button>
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

          {challengeOpen && (
            <div className="mt-3 p-3 rounded-3 border bg-light small">
              <div className="fw-bold mb-1">Challenge Lobby Rules</div>
              <div>• Pool: {activeCourse.subject} ({combinedMode ? `${selectedChapterIds.length} combined chapters` : 'selected chapter'})</div>
              <div>• Scoring: Base Points + Speed Bonus (teacher negative marking optional in hosted rooms)</div>
            </div>
          )}
        </div>
      )}

      {bottomTab === 'rooms' && (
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
              src={photoUrl || ASSET_PATHS.images?.avatarStudentDefault}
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
          className="fixed-bottom bg-white border-top shadow-sm d-flex justify-content-around py-2"
          style={{ zIndex: 1040 }}
        >
          {[
            ['pathway', '📚 Pathway'],
            ['challenges', '⚡ 2P/4P'],
            ['rooms', '🔴 Live'],
            ['profile', '👤 Profile']
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setBottomTab(key)}
              className={`btn btn-sm rounded-pill px-3 ${
                bottomTab === key ? 'btn-primary fw-bold' : 'btn-light text-dark'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
