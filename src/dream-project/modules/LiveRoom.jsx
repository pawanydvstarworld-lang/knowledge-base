import React, { useState, useEffect, useRef } from 'react';
import { ref, onValue } from 'firebase/database';
import { db } from '../../firebase';
import {
  createLiveRoom,
  updateLiveRoomStream,
  pushLiveQuestion,
  submitLiveAnswer,
  subscribeLiveRoom,
  loginWithDreamGoogle
} from '../services/dreamBackend';
import {
  ASSET_PATHS,
  playSound,
  isSfxMuted,
  toggleSfxMute,
  unlockAudio,
  preloadAllSounds
} from '../services/assetManager';

function SafeAssetImg({ src, alt, fallback, width, height, className = '', style = {} }) {
  const [failed, setFailed] = useState(false);
  if (failed || !src) {
    return (
      <span
        className={className}
        style={{ fontSize: `${Math.max(16, Math.round((width || 24) * 0.72))}px`, lineHeight: 1, ...style }}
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

function RankMedal({ rank, size = 28 }) {
  if (rank === 1) {
    return <SafeAssetImg src={ASSET_PATHS.images.medalGold} alt="Gold #1" fallback="🥇" width={size} height={size} />;
  }
  if (rank === 2) {
    return <SafeAssetImg src={ASSET_PATHS.images.medalSilver} alt="Silver #2" fallback="🥈" width={size} height={size} />;
  }
  if (rank === 3) {
    return <SafeAssetImg src={ASSET_PATHS.images.medalBronze} alt="Bronze #3" fallback="🥉" width={size} height={size} />;
  }
  return <strong className="me-1">#{rank}</strong>;
}

function extractYouTubeId(input = '') {
  const trimmed = String(input).trim();
  if (!trimmed) return '';
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const match = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|live\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  return match ? match[1] : '';
}

const SAMPLE_DEMO_QUESTIONS = [
  {
    q: 'Light travels fastest in which of the following media?',
    options: ['Glass', 'Water', 'Vacuum', 'Diamond'],
    correctIndex: 2
  },
  {
    q: 'What is the SI unit of power of a lens?',
    options: ['Watt', 'Dioptre', 'Newton', 'Joule'],
    correctIndex: 1
  },
  {
    q: 'If the focal length of a convex lens is 50 cm, its power is:',
    options: ['+2 D', '-2 D', '+0.5 D', '+5 D'],
    correctIndex: 0
  },
  {
    q: 'Which mirror is used by dentists to see an enlarged image of teeth?',
    options: ['Convex mirror', 'Plane mirror', 'Concave mirror', 'Cylindrical mirror'],
    correctIndex: 2
  }
];

function RoomDropdown({ rooms, selectedId, onSelect, placeholder = 'Select Live Room' }) {
  const [open, setOpen] = useState(false);
  const currentRoom = rooms.find((r) => r.id === selectedId) || null;

  return (
    <div className="position-relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="btn btn-light border rounded-3 w-100 px-3 py-2 d-flex justify-content-between align-items-center text-start"
        style={{ fontSize: '0.84rem' }}
      >
        <span className="text-truncate fw-semibold">
          {currentRoom
            ? `🔴 ${currentRoom.meta?.title || 'Live Room'} (${currentRoom.state?.status || 'waiting'})`
            : placeholder}
        </span>
        <span className="ms-2 flex-shrink-0" style={{ fontSize: '10px' }}>
          {open ? '▲' : '▼'}
        </span>
      </button>

      {open && (
        <div
          className="card border-0 shadow-lg rounded-3 p-1 bg-white position-absolute start-0 end-0 mt-1"
          style={{ zIndex: 1060, maxHeight: '240px', overflowY: 'auto' }}
        >
          {rooms.length === 0 ? (
            <div className="px-3 py-2 small text-muted">No live rooms available</div>
          ) : (
            rooms.map((r) => {
              const active = r.id === selectedId;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    onSelect(r.id);
                    setOpen(false);
                  }}
                  className={`btn btn-sm text-start rounded-2 px-3 py-2 d-flex justify-content-between align-items-center ${
                    active ? 'btn-primary fw-bold' : 'btn-light text-dark'
                  }`}
                >
                  <span className="text-truncate me-2">
                    {r.meta?.title || 'Live Quiz Session'}
                  </span>
                  <span
                    className={`badge rounded-pill flex-shrink-0 ${
                      active ? 'bg-light text-primary' : 'bg-secondary-subtle text-dark'
                    }`}
                    style={{ fontSize: '10px' }}
                  >
                    {r.state?.status || 'waiting'}
                  </span>
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

export default function LiveRoom({ currentUser, initialRoomId = '' }) {
  const [roomId, setRoomId] = useState(initialRoomId);
  const [joinInput, setJoinInput] = useState(initialRoomId);
  const [roomData, setRoomData] = useState(null);
  const [availableRooms, setAvailableRooms] = useState([]);
  const [dropdownRoomId, setDropdownRoomId] = useState(initialRoomId);

  const [roomTitle, setRoomTitle] = useState('Class 10 Science: Light Mega Live Quiz ⚡');
  const [youtubeInput, setYoutubeInput] = useState('');
  const [delaySyncSec, setDelaySyncSec] = useState(3);
  const [creating, setCreating] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);

  const [isMuted, setIsMuted] = useState(true);
  const [sfxMuted, setSfxMuted] = useState(() => isSfxMuted());
  const [soundReady, setSoundReady] = useState(false);
  const [pipMinimized, setPipMinimized] = useState(false);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [answerResult, setAnswerResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [syncRemaining, setSyncRemaining] = useState(0);
  const [nowTick, setNowTick] = useState(Date.now());
  const [actionError, setActionError] = useState('');

  const prevStatusRef = useRef('');
  const prevQIndexRef = useRef(-1);
  const prevRevealedRef = useRef(false);

  useEffect(() => {
    preloadAllSounds();
  }, []);

  useEffect(() => {
    const roomsRef = ref(db, 'dreamProject/liveRooms');
    const unsub = onValue(roomsRef, (snap) => {
      const raw = snap.val() || {};
      const list = Object.entries(raw)
        .map(([id, val]) => ({ id, ...(val || {}) }))
        .filter((r) => r.state?.status !== 'ended')
        .sort((a, b) => (b.meta?.createdAt || 0) - (a.meta?.createdAt || 0));
      setAvailableRooms(list);
      if (list.length > 0) {
        setDropdownRoomId((prev) => {
          if (roomId && list.some((r) => r.id === roomId)) return roomId;
          if (prev && list.some((r) => r.id === prev)) return prev;
          return list[0].id;
        });
      }
    });
    return () => unsub();
  }, [roomId]);

  const handleEnableStudentSound = () => {
    unlockAudio();
    if (sfxMuted) {
      const nextMuted = toggleSfxMute();
      setSfxMuted(nextMuted);
    }
    setSoundReady(true);
    playSound('questionPop');
  };

  const handleToggleSfx = () => {
    unlockAudio();
    const nextMuted = toggleSfxMute();
    setSfxMuted(nextMuted);
    if (!nextMuted) {
      setSoundReady(true);
      playSound('questionPop');
    }
  };

  const handleTestSound = () => {
    unlockAudio();
    if (sfxMuted) {
      const nextMuted = toggleSfxMute();
      setSfxMuted(nextMuted);
    }
    setSoundReady(true);
    playSound('correct');
  };

  useEffect(() => {
    if (!roomId) {
      setRoomData(null);
      prevStatusRef.current = '';
      prevQIndexRef.current = -1;
      prevRevealedRef.current = false;
      return;
    }
    const unsub = subscribeLiveRoom(roomId, (data) => {
      setRoomData(data);
    });
    return () => unsub();
  }, [roomId]);

  const roomStatus = roomData?.state?.status || '';
  const currentQIndex = roomData?.state?.currentQ ?? 0;
  const isRevealed = Boolean(roomData?.state?.isRevealed);
  const questionActivatedAt = roomData?.state?.questionActivatedAt;
  const streamDelay = Number(roomData?.meta?.delaySyncSec || 0);

  useEffect(() => {
    if (!roomData) return;

    if (
      roomStatus === 'active' &&
      (prevStatusRef.current !== 'active' || prevQIndexRef.current !== currentQIndex)
    ) {
      playSound('questionPop');
    } else if (roomStatus === 'active' && isRevealed && !prevRevealedRef.current) {
      playSound('fastest');
    } else if (
      roomStatus === 'ended' &&
      prevStatusRef.current &&
      prevStatusRef.current !== 'ended'
    ) {
      playSound('victory');
    }

    prevStatusRef.current = roomStatus;
    prevQIndexRef.current = currentQIndex;
    prevRevealedRef.current = isRevealed;
  }, [roomData, roomStatus, currentQIndex, isRevealed]);

  useEffect(() => {
    setSelectedOpt(null);
    setAnswerResult(null);

    if (!questionActivatedAt || streamDelay <= 0) {
      setSyncRemaining(0);
      return;
    }

    const updateDelay = () => {
      const startMs = typeof questionActivatedAt === 'number' ? questionActivatedAt : Date.now();
      const elapsedSec = (Date.now() - startMs) / 1000;
      const rem = Math.max(0, Math.ceil(streamDelay - elapsedSec));
      setSyncRemaining(rem);
    };

    updateDelay();
    const timer = setInterval(updateDelay, 250);
    return () => clearInterval(timer);
  }, [currentQIndex, questionActivatedAt, streamDelay]);

  useEffect(() => {
    if (roomData?.state?.status !== 'active') return;
    const t = setInterval(() => setNowTick(Date.now()), 200);
    return () => clearInterval(t);
  }, [roomData?.state?.status]);

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    unlockAudio();
    setSoundReady(true);
    setActionError('');
    if (!currentUser?.uid) {
      setActionError('Please sign in first to host a Live Room.');
      return;
    }
    setCreating(true);
    try {
      const newId = await createLiveRoom(currentUser.uid, currentUser.name, {
        title: roomTitle,
        youtubeUrl: youtubeInput.trim(),
        delaySyncSec,
        questions: SAMPLE_DEMO_QUESTIONS
      });
      playSound('questionPop');
      setRoomId(newId);
      setDropdownRoomId(newId);
    } catch (err) {
      setActionError(err.message || 'Failed to create Live Room.');
    } finally {
      setCreating(false);
    }
  };

  const handleJoinById = (e) => {
    e.preventDefault();
    unlockAudio();
    setSoundReady(true);
    const clean = joinInput.trim();
    if (clean) {
      playSound('questionPop');
      setRoomId(clean);
      setDropdownRoomId(clean);
    }
  };

  const handleSelectFromDropdown = (targetId) => {
    setDropdownRoomId(targetId);
    setJoinInput(targetId);
    if (targetId) {
      unlockAudio();
      setSoundReady(true);
      playSound('questionPop');
      setRoomId(targetId);
    }
  };

  const handleCopyInviteLink = () => {
    const shareUrl = `${window.location.origin}/dream-project?room=${roomId}`;
    navigator.clipboard?.writeText(shareUrl);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2500);
  };

  const handleStudentOptionClick = async (optIdx) => {
    unlockAudio();
    setSoundReady(true);

    if (!roomData || submitting || answerResult !== null) return;
    if (roomData.state?.status !== 'active' || roomData.state?.isLocked) return;
    if (syncRemaining > 0) return;

    if (!currentUser?.uid) {
      setActionError('Please sign in with Google below to submit your live answer!');
      return;
    }

    const qObj = roomData.questions?.[currentQIndex];
    if (!qObj) return;

    const isCorrect = optIdx === qObj.correctIndex;
    playSound(isCorrect ? 'correct' : 'wrong');

    setSelectedOpt(optIdx);
    setSubmitting(true);
    setActionError('');

    const effectiveStartMs =
      (typeof questionActivatedAt === 'number' ? questionActivatedAt : Date.now()) +
      streamDelay * 1000;

    try {
      await submitLiveAnswer(
        roomId,
        currentQIndex,
        currentUser.uid,
        currentUser.name,
        optIdx,
        isCorrect,
        effectiveStartMs
      );
      const speedSec = Math.max(0.2, (Date.now() - effectiveStartMs) / 1000).toFixed(2);
      setAnswerResult({ isCorrect, speedSec });
    } catch (err) {
      setActionError(
        err.message?.includes('PERMISSION_DENIED')
          ? 'Host cannot submit student answers! Open the Invite Link in an Incognito tab with another Google account to test Student mode.'
          : err.message || 'Could not submit answer.'
      );
      setSelectedOpt(null);
    } finally {
      setSubmitting(false);
    }
  };

  if (!roomId || !roomData) {
    return (
      <div className="row g-3">
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
              <div className="d-flex align-items-center gap-2">
                <span className="badge bg-danger rounded-pill px-3">🔴 Flagship Engine</span>
                <span className="badge bg-primary-subtle text-primary rounded-pill">Phase 9 Live</span>
              </div>
              <div className="d-flex gap-1">
                <button
                  type="button"
                  onClick={handleTestSound}
                  className="btn btn-outline-success btn-sm rounded-pill px-2 py-0 fw-semibold"
                  style={{ fontSize: '12px' }}
                >
                  🔔 Test Sound
                </button>
                <button
                  type="button"
                  onClick={handleToggleSfx}
                  className={`btn btn-sm rounded-pill px-2 py-0 fw-semibold ${
                    sfxMuted ? 'btn-outline-secondary' : 'btn-dark'
                  }`}
                  style={{ fontSize: '12px' }}
                >
                  {sfxMuted ? '🔇 SFX Off' : '🔊 SFX On'}
                </button>
              </div>
            </div>

            <h5 className="fw-bold mb-1">Host a YouTube + Fastest-Finger Live Room</h5>
            <p className="small text-muted mb-3">
              Start an instant interactive quiz synchronized with your YouTube Live stream.
            </p>

            <form onSubmit={handleCreateRoom}>
              <div className="mb-3">
                <label className="form-label small fw-bold">Live Session Title</label>
                <input
                  type="text"
                  className="form-control rounded-3"
                  value={roomTitle}
                  onChange={(e) => setRoomTitle(e.target.value)}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-bold">
                  YouTube Live / Video Link <span className="text-muted fw-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  className="form-control rounded-3"
                  placeholder="https://www.youtube.com/watch?v=... or youtu.be/..."
                  value={youtubeInput}
                  onChange={(e) => setYoutubeInput(e.target.value)}
                />
                <div className="form-text small">
                  Students will see your video in a Floating PiP Mini-Player on mobile and Split View on desktop.
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-bold">
                  YouTube Stream Delay Sync Offset: <span className="text-primary">{delaySyncSec}s</span>
                </label>
                <div className="d-flex flex-wrap gap-2">
                  {[0, 3, 5, 8].map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setDelaySyncSec(sec)}
                      className={`btn btn-sm rounded-pill px-3 ${
                        delaySyncSec === sec ? 'btn-primary fw-bold' : 'btn-outline-secondary'
                      }`}
                    >
                      {sec === 0 ? '0s (Instant)' : `${sec}s Delay`}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={creating}
                className="btn btn-primary w-100 fw-bold py-2 rounded-3"
              >
                {creating ? 'Creating Live Room...' : '🚀 Launch Live Room Now'}
              </button>
            </form>

            {actionError && (
              <div className="alert alert-danger small py-2 mt-3 mb-0 rounded-3">
                ⚠️ {actionError}
              </div>
            )}
          </div>
        </div>

        <div className="col-lg-5">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100 d-flex flex-column justify-content-between">
            <div>
              <div className="text-center mb-2">
                <SafeAssetImg
                  src={ASSET_PATHS.images.fastestBolt}
                  alt="Fastest Finger Live Battle"
                  fallback="⚡"
                  width={76}
                  height={76}
                />
              </div>
              <h6 className="fw-bold mb-2 text-center">🎓 Join an Active Live Room</h6>

              <div className="mb-3">
                <label className="form-label small fw-bold">
                  Live Rooms ({availableRooms.length})
                </label>
                <RoomDropdown
                  rooms={availableRooms}
                  selectedId={dropdownRoomId}
                  onSelect={handleSelectFromDropdown}
                  placeholder="Choose an Active Live Room"
                />
              </div>

              <form onSubmit={handleJoinById}>
                <label className="form-label small fw-bold">Or Enter Room ID</label>
                <div className="mb-3">
                  <input
                    type="text"
                    className="form-control rounded-3"
                    placeholder="Paste Room ID (e.g. -O9x...)"
                    value={joinInput}
                    onChange={(e) => setJoinInput(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-outline-primary w-100 fw-bold rounded-3">
                  Enter Live Room →
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isHost = currentUser?.uid && roomData.meta?.hostId === currentUser.uid;
  const questions = roomData.questions || [];
  const activeQ = questions[currentQIndex];
  const ytId = extractYouTubeId(roomData.meta?.youtubeUrl);
  const showVideo = Boolean(ytId && roomData.meta?.showVideo);

  const summary = roomData.leaderboardSummary || {};
  const top10 = summary.top10 || [];
  const fastestTop3 = summary.fastestTop3 || [];
  const participantCount = summary.participantCount || 0;
  const currentTopper = top10[0] || null;
  const myRankIndex = currentUser?.uid
    ? top10.findIndex((item) => item.uid === currentUser.uid)
    : -1;

  const elapsedLiveSec =
    roomData.state?.status === 'active' && typeof questionActivatedAt === 'number'
      ? Math.max(0, (nowTick - questionActivatedAt - streamDelay * 1000) / 1000).toFixed(1)
      : '0.0';

  return (
    <div className="pb-5">
      <div className="card border-0 shadow-sm rounded-4 p-3 mb-3 bg-white">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <span className="badge bg-danger rounded-pill">
                ● {roomData.state?.status?.toUpperCase() || 'WAITING'}
              </span>
              <span className="badge bg-dark-subtle text-dark rounded-pill">
                👥 {participantCount} Active
              </span>
              <span className="badge bg-info-subtle text-info-emphasis rounded-pill">
                {isHost ? '👨‍🏫 Host View' : '🎓 Student View'}
              </span>
            </div>
            <h5 className="fw-bold mb-0">{roomData.meta?.title}</h5>
            <div className="small text-muted">
              Host: <strong>{roomData.meta?.hostName}</strong> • Room ID: <code>{roomId}</code>
            </div>
          </div>

          <div className="d-flex flex-wrap align-items-center gap-2">
            {availableRooms.length > 0 && (
              <div style={{ minWidth: '190px' }}>
                <RoomDropdown
                  rooms={availableRooms}
                  selectedId={roomId}
                  onSelect={handleSelectFromDropdown}
                  placeholder="Switch Room"
                />
              </div>
            )}
            <button
              type="button"
              onClick={handleToggleSfx}
              className={`btn btn-sm fw-bold rounded-pill px-3 ${
                sfxMuted ? 'btn-outline-secondary' : 'btn-dark'
              }`}
              title="Toggle Quiz Sound Effects"
            >
              {sfxMuted ? '🔇 SFX Off' : '🔊 SFX On'}
            </button>
            <button
              type="button"
              onClick={handleCopyInviteLink}
              className="btn btn-outline-primary btn-sm fw-bold rounded-pill px-3"
            >
              {copySuccess ? '✅ Student Link Copied!' : '🔗 Copy Student Invite Link'}
            </button>
            <button
              type="button"
              onClick={() => setRoomId('')}
              className="btn btn-outline-secondary btn-sm rounded-pill px-3"
            >
              Exit Room
            </button>
          </div>
        </div>
      </div>

      {!isHost && !soundReady && !sfxMuted && (
        <div className="alert alert-info border-0 shadow-sm rounded-4 py-2 px-3 mb-3 d-flex justify-content-between align-items-center gap-2">
          <span className="small fw-semibold">
            🔊 Tap once to activate Live Quiz sound effects on your phone!
          </span>
          <button
            type="button"
            onClick={handleEnableStudentSound}
            className="btn btn-primary btn-sm fw-bold rounded-pill px-3 flex-shrink-0"
          >
            Enable Sound
          </button>
        </div>
      )}

      <div
        className="card border-0 shadow-sm rounded-4 p-3 mb-3 text-white"
        style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 60%, #0d9488 100%)' }}
      >
        <div className="row g-2 align-items-center text-center text-md-start">
          <div className="col-6 col-md-4">
            <div className="small opacity-75 d-flex align-items-center justify-content-center justify-content-md-start gap-1">
              <RankMedal rank={1} size={20} />
              <span>Current Topper (#1)</span>
            </div>
            <div className="fw-bold">
              {currentTopper
                ? `${currentTopper.name} (${currentTopper.score} pts)`
                : 'Waiting for first answer...'}
            </div>
          </div>
          <div className="col-6 col-md-4">
            <div className="small opacity-75">🎯 Your Live Rank</div>
            <div className="fw-bold">
              {isHost
                ? 'Host Mode (Unranked)'
                : myRankIndex >= 0
                ? `#${myRankIndex + 1} (${top10[myRankIndex].score} pts)`
                : 'Answer Q1 to enter Rank!'}
            </div>
          </div>
          <div className="col-12 col-md-4 text-md-end">
            <div className="small opacity-75 d-flex align-items-center justify-content-center justify-content-md-end gap-1">
              <SafeAssetImg src={ASSET_PATHS.images.fastestBolt} alt="Fastest" fallback="⚡" width={20} height={20} />
              <span>Q{currentQIndex + 1} Fastest Correct</span>
            </div>
            <div className="fw-bold text-warning">
              {fastestTop3[0]
                ? `${fastestTop3[0].name} (${(fastestTop3[0].responseTimeMs / 1000).toFixed(2)}s)`
                : 'Open for Fastest Finger!'}
            </div>
          </div>
        </div>
      </div>

      <div className="row g-3">
        {showVideo && (
          <div className="col-lg-5">
            <div className="card border-0 shadow-sm rounded-4 overflow-hidden bg-dark text-white">
              <div className="p-2 px-3 d-flex justify-content-between align-items-center bg-black">
                <span className="small fw-bold text-danger">● YouTube Live Stream</span>
                <div className="d-flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsMuted(!isMuted)}
                    className="btn btn-warning btn-sm fw-bold py-0 px-2 rounded-pill"
                  >
                    {isMuted ? '🔊 Unmute Teacher' : '🔇 Mute'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPipMinimized(!pipMinimized)}
                    className="btn btn-outline-light btn-sm py-0 px-2 rounded-pill d-lg-none"
                  >
                    {pipMinimized ? 'Expand' : 'Mini PiP'}
                  </button>
                </div>
              </div>
              {!pipMinimized && (
                <div className="ratio ratio-16x9">
                  <iframe
                    src={`https://www.youtube.com/embed/${ytId}?autoplay=1&mute=${
                      isMuted ? 1 : 0
                    }&rel=0&modestbranding=1&playsinline=1`}
                    title="YouTube Live Class"
                    allow="autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              )}
            </div>
          </div>
        )}

        <div className={showVideo ? 'col-lg-7' : 'col-lg-8'}>
          {isHost && (
            <div className="card border-primary border-2 shadow-sm rounded-4 p-3 mb-3 bg-primary-subtle">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                <span className="fw-bold text-primary small">
                  🎛️ Teacher Live Controls (Question {currentQIndex + 1} of {questions.length})
                </span>
                <div className="d-flex flex-wrap gap-2">
                  {roomData.state?.status === 'waiting' && (
                    <button
                      type="button"
                      onClick={() => {
                        unlockAudio();
                        pushLiveQuestion(roomId, 0, { status: 'active' });
                      }}
                      className="btn btn-success btn-sm fw-bold rounded-pill px-3"
                    >
                      ▶ Start Live Quiz (Push Q1)
                    </button>
                  )}
                  {roomData.state?.status === 'active' && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          pushLiveQuestion(roomId, currentQIndex, {
                            status: 'active',
                            isLocked: true,
                            isRevealed: true
                          })
                        }
                        className="btn btn-warning btn-sm fw-bold rounded-pill px-3"
                      >
                        🔒 Lock & Reveal Answer
                      </button>
                      {currentQIndex + 1 < questions.length ? (
                        <button
                          type="button"
                          onClick={() =>
                            pushLiveQuestion(roomId, currentQIndex + 1, { status: 'active' })
                          }
                          className="btn btn-primary btn-sm fw-bold rounded-pill px-3"
                        >
                          Next Question (Q{currentQIndex + 2}) →
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            pushLiveQuestion(roomId, currentQIndex, {
                              status: 'ended',
                              isLocked: true,
                              isRevealed: true
                            })
                          }
                          className="btn btn-danger btn-sm fw-bold rounded-pill px-3"
                        >
                          🏁 End Live Session
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>

              <div className="row g-2 align-items-center mt-1">
                <div className="col-md-7">
                  <input
                    type="text"
                    className="form-control form-control-sm rounded-3"
                    placeholder="Paste YouTube Live URL to attach video..."
                    defaultValue={roomData.meta?.youtubeUrl || ''}
                    onBlur={(e) =>
                      updateLiveRoomStream(roomId, {
                        youtubeUrl: e.target.value.trim(),
                        showVideo: Boolean(e.target.value.trim())
                      })
                    }
                  />
                </div>
                <div className="col-md-5 d-flex align-items-center gap-1">
                  <span className="small fw-bold text-secondary">Delay:</span>
                  {[0, 3, 5, 8].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => updateLiveRoomStream(roomId, { delaySyncSec: s })}
                      className={`btn btn-xs py-0 px-2 rounded-pill ${
                        streamDelay === s ? 'btn-dark fw-bold' : 'btn-outline-dark'
                      }`}
                      style={{ fontSize: '11px' }}
                    >
                      {s}s
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
            {!currentUser?.uid && (
              <div className="alert alert-warning d-flex justify-content-between align-items-center rounded-3 mb-3">
                <span className="small fw-semibold">
                  Sign in with Google to participate & claim your Live Rank!
                </span>
                <button
                  type="button"
                  onClick={() => {
                    unlockAudio();
                    setSoundReady(true);
                    loginWithDreamGoogle();
                  }}
                  className="btn btn-primary btn-sm fw-bold rounded-pill px-3"
                >
                  Continue with Google
                </button>
              </div>
            )}

            {roomData.state?.status === 'waiting' ? (
              <div className="text-center py-3">
                <div className="mb-2">
                  <SafeAssetImg
                    src={ASSET_PATHS.images.liveWaiting}
                    alt="Waiting for Teacher"
                    fallback="⏳"
                    width={150}
                    height={150}
                  />
                </div>
                <h5 className="fw-bold">Waiting for Teacher to Push Question 1...</h5>
                <p className="small text-muted mb-3">
                  Stay on this screen—the question and Fastest-Finger timer will unlock automatically!
                </p>
                {!isHost && (
                  <button
                    type="button"
                    onClick={handleEnableStudentSound}
                    className={`btn btn-sm fw-bold rounded-pill px-4 ${
                      soundReady ? 'btn-success' : 'btn-primary'
                    }`}
                  >
                    {soundReady ? '✅ Live Quiz Sound Ready!' : '🔊 Tap to Enable Quiz Sound'}
                  </button>
                )}
              </div>
            ) : roomData.state?.status === 'ended' ? (
              <div className="text-center py-3">
                <div className="mb-2">
                  <SafeAssetImg
                    src={ASSET_PATHS.images.trophyPodium}
                    alt="Live Quiz Champions"
                    fallback="🏆"
                    width={145}
                    height={145}
                  />
                </div>
                <h4 className="fw-bold mb-1">Live Quiz Completed!</h4>
                <p className="small text-muted mb-3">
                  Today&apos;s Fastest-Finger Champions Podium
                </p>

                {top10.length > 0 && (
                  <div className="row g-2 justify-content-center">
                    {top10.slice(0, 3).map((winner, idx) => (
                      <div key={winner.uid} className="col-4">
                        <div
                          className={`p-2 rounded-4 border h-100 ${
                            idx === 0
                              ? 'bg-warning-subtle border-warning shadow-sm'
                              : 'bg-light'
                          }`}
                        >
                          <div className="mb-1">
                            <RankMedal rank={idx + 1} size={idx === 0 ? 44 : 36} />
                          </div>
                          <div className="fw-bold small text-truncate">{winner.name}</div>
                          <div className="text-muted" style={{ fontSize: '11px' }}>
                            {winner.score} pts • {(winner.totalTimeMs / 1000).toFixed(1)}s
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : activeQ ? (
              <>
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="badge bg-primary rounded-pill px-3">
                    Question {currentQIndex + 1} / {questions.length}
                  </span>
                  <span className="badge bg-light text-dark border">
                    ⏱️ Live Timer:{' '}
                    {syncRemaining > 0 ? `Syncing (${syncRemaining}s)` : `${elapsedLiveSec}s`}
                  </span>
                </div>

                <h5 className="fw-bold my-3">{activeQ.q}</h5>

                {syncRemaining > 0 && !isHost ? (
                  <div className="alert alert-info text-center rounded-3 py-3">
                    ⏳ Syncing question with YouTube Live stream... unlocking in{' '}
                    <strong>{syncRemaining}s</strong>
                  </div>
                ) : (
                  <div className="d-flex flex-column gap-2">
                    {activeQ.options.map((optText, idx) => {
                      const isChosen = selectedOpt === idx;
                      const showReveal = roomData.state?.isRevealed || isHost;
                      const isRightOpt = idx === activeQ.correctIndex;

                      let btnClass = 'btn-outline-dark';
                      if (showReveal && isRightOpt) {
                        btnClass = 'btn-success text-white fw-bold';
                      } else if (isChosen && answerResult) {
                        btnClass = answerResult.isCorrect
                          ? 'btn-success text-white fw-bold'
                          : 'btn-danger text-white fw-bold';
                      } else if (isChosen) {
                        btnClass = 'btn-primary text-white fw-bold';
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={
                            isHost ||
                            submitting ||
                            answerResult !== null ||
                            roomData.state?.isLocked
                          }
                          onClick={() => handleStudentOptionClick(idx)}
                          className={`btn ${btnClass} text-start p-3 rounded-3 d-flex justify-content-between align-items-center`}
                        >
                          <span>
                            <strong className="me-2">{String.fromCharCode(65 + idx)}.</strong>
                            {optText}
                          </span>
                          {showReveal && isRightOpt && <span>✅ Correct Answer</span>}
                          {!showReveal && isChosen && answerResult && (
                            <span>
                              {answerResult.isCorrect
                                ? `✅ Locked in ${answerResult.speedSec}s`
                                : '❌ Incorrect'}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}

                {answerResult && (
                  <div
                    className={`alert ${
                      answerResult.isCorrect ? 'alert-success' : 'alert-danger'
                    } small fw-semibold mt-3 mb-0 rounded-3`}
                  >
                    {answerResult.isCorrect
                      ? `⚡ Awesome! Correct answer recorded in ${answerResult.speedSec} seconds!`
                      : '❌ Incorrect option selected. Get ready for the next question!'}
                  </div>
                )}

                {actionError && (
                  <div className="alert alert-warning small py-2 mt-3 mb-0 rounded-3">
                    ⚠️ {actionError}
                  </div>
                )}
              </>
            ) : null}
          </div>
        </div>

        <div className={showVideo ? 'col-12' : 'col-lg-4'}>
          <div className="card border-0 shadow-sm rounded-4 p-3 bg-white">
            <h6 className="fw-bold mb-2 d-flex align-items-center gap-1">
              <SafeAssetImg src={ASSET_PATHS.images.fastestBolt} alt="Fastest" fallback="⚡" width={22} height={22} />
              <span>Q{currentQIndex + 1} Fastest Correct Responders</span>
            </h6>
            {fastestTop3.length === 0 ? (
              <p className="small text-muted mb-3">No correct responses yet for this question.</p>
            ) : (
              <div className="d-flex flex-wrap gap-2 mb-3">
                {fastestTop3.map((f, i) => (
                  <span
                    key={f.uid}
                    className="badge bg-warning-subtle text-dark border px-3 py-2 rounded-pill d-inline-flex align-items-center gap-1"
                  >
                    <RankMedal rank={i + 1} size={18} />
                    <span>
                      {f.name} • {(f.responseTimeMs / 1000).toFixed(2)}s
                    </span>
                  </span>
                ))}
              </div>
            )}

            <h6 className="fw-bold mb-2 d-flex align-items-center gap-1">
              <SafeAssetImg src={ASSET_PATHS.images.trophyPodium} alt="Leaderboard" fallback="🏆" width={22} height={22} />
              <span>Top 10 Live Leaderboard</span>
            </h6>
            {top10.length === 0 ? (
              <p className="small text-muted mb-0">Leaderboard updates live as students answer.</p>
            ) : (
              <div className="list-group list-group-flush">
                {top10.map((entry, idx) => (
                  <div
                    key={entry.uid}
                    className={`list-group-item px-2 py-2 d-flex justify-content-between align-items-center ${
                      entry.uid === currentUser?.uid ? 'bg-primary-subtle rounded-3 fw-bold' : ''
                    }`}
                  >
                    <span className="small d-flex align-items-center gap-2">
                      <RankMedal rank={idx + 1} size={26} />
                      <span>{entry.name}</span>
                    </span>
                    <span className="badge bg-primary rounded-pill">
                      {entry.score} pts • {(entry.totalTimeMs / 1000).toFixed(1)}s
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
