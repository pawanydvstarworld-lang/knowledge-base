// StudySpace.jsx — Student Study Space (3D Star Progress + Active Live Rooms Dropdown + 3-Way Learning)
import React, { useState, useEffect, useMemo } from 'react';
import { ref, onValue, update, push, set } from 'firebase/database';
import { db } from '../../firebase';
import { unlockMentorTier } from '../services/dreamBackend';
import { ASSET_PATHS } from '../services/assetManager';

function SafeAssetImg({ src, alt, fallback, width = 24, height = 24, className = '', style = {} }) {
  const [failed, setFailed] = useState(false);
  if (failed || !src) {
    return (
      <span
        className={className}
        style={{ fontSize: `${Math.max(15, Math.round((width || 24) * 0.72))}px`, lineHeight: 1, ...style }}
      >
        {fallback}
      </span>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      onError={() => setFailed(true)}
      className={className}
      style={{ objectFit: 'contain', ...style }}
    />
  );
}

function StarRatingRow({ rating = 0, size = 20 }) {
  const num = Number(rating) || 0;
  const clamped = Math.max(0, Math.min(5, Math.round(num * 2) / 2));
  const slots = [1, 2, 3, 4, 5].map((pos) => {
    if (clamped >= pos) {
      return { key: pos, src: ASSET_PATHS.images.starFull, fallback: '★', alt: 'Full Star' };
    }
    if (clamped >= pos - 0.5) {
      return { key: pos, src: ASSET_PATHS.images.starHalf, fallback: '⯨', alt: 'Half Star' };
    }
    return { key: pos, src: ASSET_PATHS.images.starEmpty, fallback: '☆', alt: 'Empty Star' };
  });

  return (
    <span className="d-inline-flex align-items-center gap-1">
      {slots.map((s) => (
        <SafeAssetImg
          key={s.key}
          src={s.src}
          alt={s.alt}
          fallback={s.fallback}
          width={size}
          height={size}
        />
      ))}
      <span className="ms-1 fw-bold text-dark" style={{ fontSize: '0.85rem' }}>
        {clamped.toFixed(1)}/5
      </span>
    </span>
  );
}

export default function StudySpace({
  currentUser,
  onLaunchLiveRoom,
  onOpenLibrary,
  onOpenCourseManager
}) {
  const uid = currentUser?.uid || '';

  const [progressData, setProgressData] = useState(null);
  const [contentMap, setContentMap] = useState({});
  const [coursesList, setCoursesList] = useState([]);
  const [liveRoomsList, setLiveRoomsList] = useState([]);
  const [selectedLiveRoomId, setSelectedLiveRoomId] = useState('');
  const [activeTab, setActiveTab] = useState('saved');
  const [newRoutineTitle, setNewRoutineTitle] = useState('');
  const [newRoutineTime, setNewRoutineTime] = useState('18:00');
  const [statusMsg, setStatusMsg] = useState('');
  const [mentorBusy, setMentorBusy] = useState(false);
  const [mentorDismissed, setMentorDismissed] = useState(false);

  useEffect(() => {
    if (!uid) {
      setProgressData(null);
      return;
    }
    const progRef = ref(db, `dreamProject/userProgress/${uid}`);
    const unsub = onValue(progRef, (snap) => {
      setProgressData(snap.val() || {});
    });
    return () => unsub();
  }, [uid]);

  useEffect(() => {
    const contentRef = ref(db, 'dreamProject/content');
    const unsub = onValue(contentRef, (snap) => {
      setContentMap(snap.val() || {});
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const coursesRef = ref(db, 'dreamProject/courses');
    const unsub = onValue(coursesRef, (snap) => {
      const raw = snap.val() || {};
      const list = Object.entries(raw).map(([id, val]) => ({ id, ...(val || {}) }));
      setCoursesList(list);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const roomsRef = ref(db, 'dreamProject/liveRooms');
    const unsub = onValue(roomsRef, (snap) => {
      const raw = snap.val() || {};
      const list = Object.entries(raw)
        .map(([id, val]) => ({ id, ...(val || {}) }))
        .filter((r) => r.state?.status && r.state.status !== 'ended');
      setLiveRoomsList(list);
      if (list.length > 0) {
        setSelectedLiveRoomId((prev) =>
          list.some((item) => item.id === prev) ? prev : list[0].id
        );
      } else {
        setSelectedLiveRoomId('');
      }
    });
    return () => unsub();
  }, []);

  const stars = progressData?.stars || {};
  const overallStar = Number(stars.overall || 0);
  const categoryStars = stars.byCategory || {};
  const attemptsMap = progressData?.attempts || {};

  const savedItems = useMemo(() => {
    const savedObj = progressData?.myLearning?.saved || {};
    return Object.entries(savedObj)
      .filter(([, v]) => Boolean(v))
      .map(([contentId, meta]) => {
        const item = contentMap[contentId];
        return {
          id: contentId,
          title: item?.title || meta?.title || 'Saved Resource',
          subject: item?.subject || meta?.subject || 'General',
          classGrade: item?.classGrade || meta?.classGrade || '',
          contentType: item?.contentType || 'worksheet',
          exists: Boolean(item)
        };
      });
  }, [progressData, contentMap]);

  const joinedCourses = useMemo(() => {
    if (!uid) return [];
    return coursesList.filter((c) => Boolean(c.roster?.[uid]));
  }, [coursesList, uid]);

  const assignedItems = useMemo(() => {
    const list = [];
    joinedCourses.forEach((course) => {
      const assignments = course.assignments || {};
      Object.entries(assignments).forEach(([assignId, a]) => {
        const contentObj = a.contentId ? contentMap[a.contentId] : null;
        list.push({
          id: `${course.id}_${assignId}`,
          courseTitle: course.title || 'Course',
          title: a.title || contentObj?.title || 'Assigned Task',
          dueDate: a.dueDate || 'No deadline',
          priority: a.priority || 'Normal',
          completed: Boolean(a.completedBy?.[uid])
        });
      });
    });

    const userAssigned = progressData?.myLearning?.assigned || {};
    Object.entries(userAssigned).forEach(([aId, a]) => {
      list.push({
        id: aId,
        courseTitle: a.courseTitle || 'Mentor Assigned',
        title: a.title || 'Assigned Activity',
        dueDate: a.dueDate || 'No deadline',
        priority: a.priority || 'Normal',
        completed: Boolean(a.completed)
      });
    });

    return list;
  }, [joinedCourses, contentMap, progressData, uid]);

  const routineEnabled = Boolean(progressData?.routineEnabled);
  const routineItems = useMemo(() => {
    const raw = progressData?.myLearning?.routine || {};
    return Object.entries(raw).map(([id, item]) => ({ id, ...(item || {}) }));
  }, [progressData]);

  const handleToggleRoutine = async () => {
    if (!uid) return;
    const nextState = !routineEnabled;
    await update(ref(db, `dreamProject/userProgress/${uid}`), {
      routineEnabled: nextState
    });
    setStatusMsg(nextState ? 'Daily Routine Manager turned ON.' : 'Daily Routine Manager turned OFF (data preserved).');
  };

  const handleAddRoutineTask = async (e) => {
    e.preventDefault();
    if (!uid || !newRoutineTitle.trim()) return;
    const listRef = ref(db, `dreamProject/userProgress/${uid}/myLearning/routine`);
    const newItemRef = push(listRef);
    await set(newItemRef, {
      title: newRoutineTitle.trim(),
      time: newRoutineTime || '18:00',
      done: false,
      createdAt: Date.now()
    });
    setNewRoutineTitle('');
    setStatusMsg('Routine item added.');
  };

  const handleToggleRoutineItem = async (itemId, currentDone) => {
    if (!uid || !itemId) return;
    await update(ref(db, `dreamProject/userProgress/${uid}/myLearning/routine/${itemId}`), {
      done: !currentDone
    });
  };

  const handleRemoveSaved = async (contentId) => {
    if (!uid || !contentId) return;
    await update(ref(db, `dreamProject/userProgress/${uid}/myLearning/saved`), {
      [contentId]: null
    });
  };

  const handleUnlockMentor = async (tier) => {
    if (!uid) return;
    setMentorBusy(true);
    setStatusMsg('');
    try {
      await unlockMentorTier(uid, tier);
      setStatusMsg(
        tier === 'full_mentor'
          ? 'Full Access Mentor capability unlocked on your account!'
          : 'Content Contributor capability unlocked on your account!'
      );
    } catch (err) {
      setStatusMsg(err.message || 'Could not update mentor tier.');
    } finally {
      setMentorBusy(false);
    }
  };

  if (!uid) {
    return (
      <div className="card border-0 shadow-sm rounded-4 p-4 bg-white text-center">
        <div className="mb-2">
          <SafeAssetImg
            src={ASSET_PATHS.images.studyDashboard}
            alt="Student Study Space"
            fallback="📚"
            width={110}
            height={110}
          />
        </div>
        <h5 className="fw-bold mb-2">Student Study Space</h5>
        <p className="text-muted small mb-0">
          Sign in with your account to view your 1–5 Academic Stars, Saved/Assigned Learning, Routine, and Live Rooms.
        </p>
      </div>
    );
  }

  const chosenRoom =
    liveRoomsList.find((r) => r.id === selectedLiveRoomId) || liveRoomsList[0] || null;

  return (
    <div className="d-flex flex-column gap-3">
      {statusMsg && (
        <div className="alert alert-info py-2 px-3 small rounded-3 mb-0 d-flex justify-content-between align-items-center">
          <span>{statusMsg}</span>
          <button
            type="button"
            className="btn-close btn-sm"
            aria-label="Close"
            onClick={() => setStatusMsg('')}
          />
        </div>
      )}

      {/* 3D Academic Star Dashboard */}
      <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
          <div className="d-flex align-items-center gap-3">
            <SafeAssetImg
              src={ASSET_PATHS.images.studyDashboard}
              alt="Study Base"
              fallback="🎓"
              width={64}
              height={64}
              className="rounded-3 flex-shrink-0"
            />
            <div>
              <span className="badge bg-primary-subtle text-primary rounded-pill px-3 mb-1">
                Student Study Space
              </span>
              <h5 className="fw-bold mb-0">
                Welcome, {currentUser.name || 'Learner'}
              </h5>
            </div>
          </div>
          <div className="text-md-end">
            <div className="small text-muted fw-semibold mb-1">Overall Academic Star</div>
            <StarRatingRow rating={overallStar} size={22} />
          </div>
        </div>

        <div className="row g-2">
          <div className="col-4">
            <div className="p-2 rounded-3 bg-light border text-center">
              <div className="small text-muted mb-1">Quiz</div>
              <StarRatingRow rating={categoryStars.quiz || 0} size={15} />
            </div>
          </div>
          <div className="col-4">
            <div className="p-2 rounded-3 bg-light border text-center">
              <div className="small text-muted mb-1">Worksheet</div>
              <StarRatingRow rating={categoryStars.worksheet || 0} size={15} />
            </div>
          </div>
          <div className="col-4">
            <div className="p-2 rounded-3 bg-light border text-center">
              <div className="small text-muted mb-1">Mock Test</div>
              <StarRatingRow rating={categoryStars.mock || 0} size={15} />
            </div>
          </div>
        </div>
      </div>

      {/* Active Live Rooms Dropdown Selector */}
      <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <h6 className="fw-bold mb-0 d-flex align-items-center gap-2">
            <SafeAssetImg
              src={ASSET_PATHS.images.fastestBolt}
              alt="Live Rooms"
              fallback="🔴"
              width={22}
              height={22}
            />
            <span>Active Live Rooms ({liveRoomsList.length})</span>
          </h6>
          <span className="badge bg-danger-subtle text-danger rounded-pill">Live</span>
        </div>

        {liveRoomsList.length === 0 ? (
          <p className="small text-muted mb-0">
            No live rooms are currently active. Check back during scheduled sessions or explore Open Library.
          </p>
        ) : (
          <div className="d-flex flex-column flex-sm-row gap-2 align-items-stretch align-items-sm-center">
            <select
              className="form-select form-select-sm rounded-3 flex-grow-1"
              aria-label="Select an active live room"
              value={selectedLiveRoomId}
              onChange={(e) => setSelectedLiveRoomId(e.target.value)}
            >
              {liveRoomsList.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.meta?.title || 'Live Quiz Session'} — ({room.state?.status || 'waiting'})
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={!chosenRoom}
              onClick={() => chosenRoom && onLaunchLiveRoom && onLaunchLiveRoom(chosenRoom.id)}
              className="btn btn-sm btn-danger rounded-pill px-4 fw-bold flex-shrink-0"
            >
              JOIN ROOM
            </button>
          </div>
        )}
      </div>

      {/* 3-Way My Learning */}
      <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
        <div className="d-flex flex-wrap gap-2 mb-3">
          <button
            type="button"
            onClick={() => setActiveTab('saved')}
            className={`btn btn-sm rounded-pill px-3 fw-bold ${
              activeTab === 'saved' ? 'btn-primary' : 'btn-outline-secondary'
            }`}
          >
            🔖 Saved ({savedItems.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('assigned')}
            className={`btn btn-sm rounded-pill px-3 fw-bold ${
              activeTab === 'assigned' ? 'btn-primary' : 'btn-outline-secondary'
            }`}
          >
            📌 Assigned ({assignedItems.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('courses')}
            className={`btn btn-sm rounded-pill px-3 fw-bold ${
              activeTab === 'courses' ? 'btn-primary' : 'btn-outline-secondary'
            }`}
          >
            🎓 Courses ({joinedCourses.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`btn btn-sm rounded-pill px-3 fw-bold ${
              activeTab === 'history' ? 'btn-primary' : 'btn-outline-secondary'
            }`}
          >
            📊 Attempts ({Object.keys(attemptsMap).length})
          </button>
        </div>

        {activeTab === 'saved' && (
          <div>
            {savedItems.length === 0 ? (
              <div className="text-center py-2">
                <p className="small text-muted mb-2">No saved items yet.</p>
                {onOpenLibrary && (
                  <button
                    type="button"
                    onClick={onOpenLibrary}
                    className="btn btn-sm btn-outline-primary rounded-pill px-3"
                  >
                    Browse Open Library
                  </button>
                )}
              </div>
            ) : (
              <div className="d-flex flex-column gap-2">
                {savedItems.map((item) => (
                  <div
                    key={item.id}
                    className="d-flex justify-content-between align-items-center p-2 rounded-3 border"
                  >
                    <div>
                      <div className="fw-semibold small">{item.title}</div>
                      <div className="text-muted" style={{ fontSize: '12px' }}>
                        {[item.classGrade, item.subject].filter(Boolean).join(' • ') || 'Study Material'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveSaved(item.id)}
                      className="btn btn-sm btn-outline-danger rounded-pill px-2"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'assigned' && (
          <div>
            {assignedItems.length === 0 ? (
              <p className="small text-muted mb-0">No teacher-assigned tasks right now.</p>
            ) : (
              <div className="d-flex flex-column gap-2">
                {assignedItems.map((task) => (
                  <div
                    key={task.id}
                    className="d-flex justify-content-between align-items-center p-2 rounded-3 border"
                  >
                    <div>
                      <div className="fw-semibold small">{task.title}</div>
                      <div className="text-muted" style={{ fontSize: '12px' }}>
                        {task.courseTitle} • Due: {task.dueDate} • Priority: {task.priority}
                      </div>
                    </div>
                    <span
                      className={`badge rounded-pill ${
                        task.completed ? 'bg-success' : 'bg-warning text-dark'
                      }`}
                    >
                      {task.completed ? 'Done' : 'Pending'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'courses' && (
          <div>
            {joinedCourses.length === 0 ? (
              <div className="text-center py-2">
                <p className="small text-muted mb-2">You have not joined any course yet.</p>
                {onOpenCourseManager && (
                  <button
                    type="button"
                    onClick={onOpenCourseManager}
                    className="btn btn-sm btn-outline-primary rounded-pill px-3"
                  >
                    Explore / Manage Courses
                  </button>
                )}
              </div>
            ) : (
              <div className="d-flex flex-column gap-2">
                {joinedCourses.map((c) => (
                  <div key={c.id} className="p-2 rounded-3 border bg-light">
                    <div className="fw-bold small">{c.title}</div>
                    <div className="text-muted" style={{ fontSize: '12px' }}>
                      {[c.classGrade, c.subject].filter(Boolean).join(' • ') || 'Course'}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <div>
            {Object.keys(attemptsMap).length === 0 ? (
              <p className="small text-muted mb-0">
                Complete a worksheet or quiz in Open Library to record attempt history and stars.
              </p>
            ) : (
              <div className="d-flex flex-column gap-2">
                {Object.entries(attemptsMap).map(([assessId, rec]) => (
                  <div
                    key={assessId}
                    className="d-flex justify-content-between align-items-center p-2 rounded-3 border"
                  >
                    <div>
                      <div className="fw-semibold small">{rec.title || assessId}</div>
                      <div className="text-muted" style={{ fontSize: '12px' }}>
                        Attempts: {rec.attemptCount || 1} • Best: {rec.bestPercent ?? rec.bestScore ?? 0}%
                      </div>
                    </div>
                    <StarRatingRow rating={rec.stars || 0} size={15} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Optional Daily Routine Manager (ON/OFF) */}
      <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <div>
            <h6 className="fw-bold mb-0">🗓️ Daily Routine Manager</h6>
            <span className="text-muted" style={{ fontSize: '12px' }}>
              Optional personal study schedule (data stays safe when OFF)
            </span>
          </div>
          <button
            type="button"
            onClick={handleToggleRoutine}
            className={`btn btn-sm rounded-pill px-3 fw-bold ${
              routineEnabled ? 'btn-success' : 'btn-outline-secondary'
            }`}
          >
            {routineEnabled ? 'ON' : 'OFF'}
          </button>
        </div>

        {routineEnabled && (
          <div className="mt-2">
            <form onSubmit={handleAddRoutineTask} className="d-flex gap-2 mb-3">
              <input
                type="text"
                className="form-control form-control-sm rounded-3"
                placeholder="Study task (e.g., Revise Chapter 4)"
                value={newRoutineTitle}
                onChange={(e) => setNewRoutineTitle(e.target.value)}
              />
              <input
                type="time"
                className="form-control form-control-sm rounded-3"
                style={{ maxWidth: '120px' }}
                value={newRoutineTime}
                onChange={(e) => setNewRoutineTime(e.target.value)}
              />
              <button type="submit" className="btn btn-sm btn-primary rounded-3 px-3 fw-bold">
                Add
              </button>
            </form>

            {routineItems.length === 0 ? (
              <p className="small text-muted mb-0">No daily routine items added yet.</p>
            ) : (
              <div className="d-flex flex-column gap-2">
                {routineItems.map((item) => (
                  <div
                    key={item.id}
                    className="d-flex justify-content-between align-items-center p-2 rounded-3 border"
                  >
                    <label className="d-flex align-items-center gap-2 mb-0 small">
                      <input
                        type="checkbox"
                        checked={Boolean(item.done)}
                        onChange={() => handleToggleRoutineItem(item.id, item.done)}
                      />
                      <span
                        className={item.done ? 'text-decoration-line-through text-muted' : 'fw-semibold'}
                      >
                        {item.title}
                      </span>
                    </label>
                    <span className="badge bg-light text-dark border">{item.time || 'Anytime'}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Be a Mentor Card */}
      {!mentorDismissed && (
        <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
          <div className="d-flex justify-content-between align-items-start gap-2">
            <div>
              <span className="badge bg-warning text-dark rounded-pill px-2 mb-1">
                Growth Option
              </span>
              <h6 className="fw-bold mb-1">🌟 Be a Mentor</h6>
              <p className="small text-muted mb-2">
                Current tier: <strong>{currentUser.mentorTier || 'none'}</strong>. Keep your learner access and unlock contribution or mentorship capabilities.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMentorDismissed(true)}
              className="btn-close btn-sm"
              aria-label="Dismiss"
            />
          </div>
          <div className="d-flex flex-wrap gap-2">
            <button
              type="button"
              disabled={mentorBusy}
              onClick={() => handleUnlockMentor('contributor')}
              className="btn btn-sm btn-outline-primary rounded-pill px-3 fw-bold"
            >
              Content Contributor
            </button>
            <button
              type="button"
              disabled={mentorBusy}
              onClick={() => handleUnlockMentor('full_mentor')}
              className="btn btn-sm btn-primary rounded-pill px-3 fw-bold"
            >
              Full Access Mentor
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
