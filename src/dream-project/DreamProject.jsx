// DreamProject.jsx — Compact Mobile-First Workspace with Clean Dropdown Navigation
import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { signInWithPopup, signOut } from 'firebase/auth';
import { ref, onValue } from 'firebase/database';
import { auth, db, googleProvider } from '../firebase';
import { LOCKED_ADMIN_MOBILE, LOCKED_ADMIN_EMAIL } from '../AuthContext';
import { subscribeDreamAuth, syncDreamUser } from './services/dreamBackend';
import LiveRoom from './modules/LiveRoom';
import OpenLibrary from './modules/OpenLibrary';
import SafeCreator from './modules/SafeCreator';
import StudySpace from './modules/StudySpace';
import CourseManager from './modules/CourseManager';
import AdminPanel from './modules/AdminPanel';

// Automatically loads all .md files placed inside src/dream-project/phases/
const phaseFiles = import.meta.glob('./phases/*.md', {
  query: '?raw',
  import: 'default',
  eager: true
});

function parseMarkdownFile(filePath, rawContent) {
  const fileName = filePath.replace('./phases/', '').replace('.md', '');
  let meta = {
    phase: fileName,
    title: fileName.replace(/[-_]/g, ' ').toUpperCase(),
    status: 'Planned',
    summary: ''
  };
  let body = rawContent || '';

  const fmMatch = body.match(/^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/);
  if (fmMatch) {
    const fmLines = fmMatch[1].split('\n');
    fmLines.forEach((line) => {
      const idx = line.indexOf(':');
      if (idx > -1) {
        const key = line.slice(0, idx).trim().toLowerCase();
        const val = line.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
        if (key && val) meta[key] = val;
      }
    });
    body = fmMatch[2];
  }
  return { id: fileName, meta, body };
}

function renderSimpleMarkdown(mdText) {
  const lines = String(mdText || '').split('\n');
  const elements = [];
  let inCodeBlock = false;
  let codeLines = [];

  lines.forEach((line, idx) => {
    if (line.trim().startsWith('```')) {
      if (!inCodeBlock) {
        inCodeBlock = true;
        codeLines = [];
      } else {
        inCodeBlock = false;
        elements.push(
          <pre
            key={`code-${idx}`}
            className="bg-dark text-light p-3 rounded-3 small overflow-auto my-2"
          >
            <code>{codeLines.join('\n')}</code>
          </pre>
        );
      }
      return;
    }

    if (inCodeBlock) {
      codeLines.push(line);
      return;
    }

    const trimmed = line.trim();
    if (!trimmed) {
      elements.push(<div key={`sp-${idx}`} className="my-2" />);
    } else if (trimmed.startsWith('### ')) {
      elements.push(
        <h6 key={`h3-${idx}`} className="fw-bold mt-3 mb-1 text-dark">
          {trimmed.replace('### ', '')}
        </h6>
      );
    } else if (trimmed.startsWith('## ')) {
      elements.push(
        <h5 key={`h2-${idx}`} className="fw-bold mt-4 mb-2" style={{ color: '#1e3a8a' }}>
          {trimmed.replace('## ', '')}
        </h5>
      );
    } else if (trimmed.startsWith('# ')) {
      elements.push(
        <h4 key={`h1-${idx}`} className="fw-bold mt-3 mb-2" style={{ color: '#0f172a' }}>
          {trimmed.replace('# ', '')}
        </h4>
      );
    } else if (trimmed.startsWith('- [x] ') || trimmed.startsWith('- [X] ')) {
      elements.push(
        <div key={`chk-${idx}`} className="small text-success fw-semibold ms-2 my-1">
          ✅ {trimmed.slice(6)}
        </div>
      );
    } else if (trimmed.startsWith('- [ ] ')) {
      elements.push(
        <div key={`unchk-${idx}`} className="small text-secondary ms-2 my-1">
          ⬜ {trimmed.slice(6)}
        </div>
      );
    } else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      elements.push(
        <div key={`li-${idx}`} className="small text-secondary ms-3 my-1">
          • {trimmed.slice(2)}
        </div>
      );
    } else {
      elements.push(
        <p key={`p-${idx}`} className="small text-secondary mb-1">
          {trimmed}
        </p>
      );
    }
  });

  return elements;
}

export default function DreamProject() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const invitedRoomId = searchParams.get('room') || '';

  const [isUnlocked, setIsUnlocked] = useState(
    () => sessionStorage.getItem('kb_admin_verified') === 'true'
  );
  const [authStep, setAuthStep] = useState('credentials');
  const [mobileInput, setMobileInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [masterPassword, setMasterPassword] = useState('admin@123');
  const [errorMsg, setErrorMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const [dreamUser, setDreamUser] = useState(null);
  const [activeTab, setActiveTab] = useState(invitedRoomId ? 'live' : 'study');
  const [launchedRoomId, setLaunchedRoomId] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  const phases = Object.entries(phaseFiles)
    .map(([path, raw]) => parseMarkdownFile(path, raw))
    .sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));

  const [selectedId, setSelectedId] = useState(phases[0]?.id || null);
  const activePhase = phases.find((p) => p.id === selectedId) || phases[0];

  useEffect(() => {
    const passRef = ref(db, 'kb_auth/admin/masterPassword');
    const unsub = onValue(passRef, (snap) => {
      if (snap.val()) setMasterPassword(snap.val());
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const unsub = subscribeDreamAuth(({ user, profile }) => {
      if (user) {
        setDreamUser(
          profile || {
            uid: user.uid,
            name: user.displayName || 'Participant',
            email: user.email || ''
          }
        );
      } else {
        setDreamUser(null);
      }
    });
    return () => unsub();
  }, []);

  const effectiveUser =
    dreamUser ||
    (auth.currentUser
      ? {
          uid: auth.currentUser.uid,
          name: auth.currentUser.displayName || 'Educator',
          email: auth.currentUser.email || ''
        }
      : null);

  const activeRoomId = launchedRoomId || invitedRoomId;

  const handleGoHome = () => {
    setMenuOpen(false);
    navigate('/');
  };

  const handleToggleMenu = () => {
    setMenuOpen((prev) => !prev);
  };

  const handleCloseMenu = () => {
    setMenuOpen(false);
  };

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    setMenuOpen(false);
  };

  const handleLaunchLiveRoom = (newRoomId) => {
    setLaunchedRoomId(newRoomId || '');
    setActiveTab('live');
    setMenuOpen(false);
  };

  const handleOpenCreator = () => {
    handleSelectTab('creator');
  };

  const handleOpenLibrary = () => {
    handleSelectTab('library');
  };

  const handleOpenCourseManager = () => {
    handleSelectTab('courses');
  };

  // Direct Student Invite Link View (Bypasses Admin Lock for Students)
  if (invitedRoomId && !isUnlocked) {
    const studentLiveProps = {
      key: `student-${invitedRoomId}`,
      currentUser: effectiveUser,
      initialRoomId: invitedRoomId
    };
    return (
      <div className="container py-2" style={{ maxWidth: '1050px' }}>
        <div className="d-flex justify-content-between align-items-center mb-2">
          <button
            type="button"
            onClick={handleGoHome}
            className="btn btn-outline-secondary btn-sm rounded-pill px-3"
          >
            ← Home
          </button>
          <span className="badge bg-primary-subtle text-primary rounded-pill px-3">
            Dream Project • Student Live Session
          </span>
        </div>
        {React.createElement(LiveRoom, studentLiveProps)}
      </div>
    );
  }

  const handleStep1Submit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    const cleanMobile = mobileInput.replace(/\D/g, '');
    if (cleanMobile !== LOCKED_ADMIN_MOBILE || passwordInput.trim() !== masterPassword) {
      setErrorMsg('Invalid Admin Mobile Number or Master Password.');
      return;
    }
    setAuthStep('google_verify');
  };

  const handleGoogleVerify = async () => {
    setErrorMsg('');
    setBusy(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const email = (result.user.email || '').toLowerCase();
      if (email !== LOCKED_ADMIN_EMAIL.toLowerCase()) {
        await signOut(auth);
        setErrorMsg('Access Denied! Only the authorized Admin account can unlock Dream Project.');
        return;
      }
      const synced = await syncDreamUser(result.user);
      if (synced) setDreamUser(synced);
      sessionStorage.setItem('kb_admin_verified', 'true');
      setIsUnlocked(true);
    } catch (err) {
      setErrorMsg(err.message || 'Google verification failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleLockWorkspace = async () => {
    setMenuOpen(false);
    sessionStorage.removeItem('kb_admin_verified');
    setIsUnlocked(false);
    setAuthStep('credentials');
    setMobileInput('');
    setPasswordInput('');
    setErrorMsg('');
    try {
      await signOut(auth);
    } catch (_) {}
  };

  // Locked Admin Gate Screen
  if (!isUnlocked) {
    return (
      <div className="container py-4" style={{ maxWidth: '460px' }}>
        <div className="mb-3">
          <button
            type="button"
            onClick={handleGoHome}
            className="btn btn-outline-secondary btn-sm rounded-pill px-3"
          >
            ← Back to Home
          </button>
        </div>
        <div className="card border-0 shadow-lg rounded-4 overflow-hidden">
          <div
            className="p-3 text-white text-center"
            style={{
              background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 60%, #0d9488 100%)'
            }}
          >
            <span className="badge bg-warning text-dark rounded-pill px-3 mb-1">
              🔒 Private Testing Mode
            </span>
            <h5 className="fw-bold mb-1">Dream Project Locked</h5>
            <p className="small mb-0 opacity-75">
              Admin-only preview area. Public access is currently disabled.
            </p>
          </div>
          <div className="card-body p-4 bg-white">
            {authStep === 'credentials' ? (
              <form onSubmit={handleStep1Submit} autoComplete="off">
                <div className="mb-3">
                  <label className="form-label small fw-bold">Admin Mobile Number</label>
                  <input
                    type="tel"
                    maxLength="10"
                    className="form-control rounded-3"
                    placeholder="10-digit Admin Mobile"
                    value={mobileInput}
                    onChange={(e) => setMobileInput(e.target.value)}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label small fw-bold">Master Password</label>
                  <input
                    type="password"
                    className="form-control rounded-3"
                    placeholder="Enter Master Password"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    required
                  />
                </div>
                {errorMsg && (
                  <div className="alert alert-danger small py-2 rounded-3 mb-3">{errorMsg}</div>
                )}
                <button type="submit" className="btn btn-primary w-100 fw-bold py-2 rounded-3">
                  Continue to Step 2 →
                </button>
              </form>
            ) : (
              <div className="text-center">
                <p className="small text-muted mb-3">
                  Step 2: Verify your authorized Admin Google account to unlock Dream Project.
                </p>
                {errorMsg && (
                  <div className="alert alert-danger small py-2 rounded-3 mb-3">{errorMsg}</div>
                )}
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleGoogleVerify}
                  className="btn btn-dark w-100 fw-bold py-2 rounded-3 mb-2"
                >
                  {busy ? 'Verifying...' : 'Verify with Admin Google Account'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthStep('credentials');
                    setErrorMsg('');
                  }}
                  className="btn btn-link btn-sm text-secondary text-decoration-none"
                >
                  ← Back to Step 1
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Navigation Menu Items
  const navItems = [
    { id: 'study', icon: '🌟', label: 'Study Space', desc: '1–5 stars, learning & routine' },
    { id: 'courses', icon: '🎓', label: 'Courses & Batches', desc: 'Create batches, tasks & notices' },
    { id: 'library', icon: '📚', label: 'Open Library', desc: 'Browse, search & practice' },
    { id: 'creator', icon: '✍️', label: 'Safe Creator', desc: 'Create quizzes & worksheets' },
    { id: 'live', icon: '🔴', label: 'Flagship Live Room', desc: 'YouTube + Fastest-Finger quiz' },
    { id: 'admin', icon: '🛡️', label: 'Admin & Safety', desc: 'Moderation, Top 20, reports & logs' },
    {
      id: 'phases',
      icon: '📄',
      label: `Blueprints (${phases.length})`,
      desc: 'Project roadmap & phase docs'
    }
  ];

  const currentNav = navItems.find((item) => item.id === activeTab) || navItems[0];

  const studyProps = {
    currentUser: effectiveUser,
    onLaunchLiveRoom: handleLaunchLiveRoom,
    onOpenLibrary: handleOpenLibrary,
    onOpenCourseManager: handleOpenCourseManager
  };

  const courseProps = {
    currentUser: effectiveUser
  };

  const libraryProps = {
    currentUser: effectiveUser,
    onLaunchLiveRoom: handleLaunchLiveRoom,
    onOpenCreator: handleOpenCreator
  };

  const creatorProps = {
    currentUser: effectiveUser,
    onPublished: () => {},
    onLaunchLiveRoom: handleLaunchLiveRoom
  };

  const liveRoomProps = {
    key: `live-${activeRoomId || 'lobby'}`,
    currentUser: effectiveUser,
    initialRoomId: activeRoomId
  };

  const adminProps = {
    currentUser: effectiveUser
  };

  return (
    <div className="container py-2 py-md-3" style={{ maxWidth: '1080px' }}>
      {/* Compact Hero Bar + Dropdown Navigation */}
      <div className="position-relative mb-3">
        <div
          className="px-3 py-2 text-white rounded-4 shadow-sm d-flex justify-content-between align-items-center gap-2"
          style={{
            background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 60%, #0d9488 100%)'
          }}
        >
          {/* Compact Left Title + Live Status */}
          <div className="d-flex flex-column" style={{ minWidth: 0 }}>
            <div className="fw-bold" style={{ fontSize: '0.96rem', lineHeight: 1.2 }}>
              🚀 Dream Project
            </div>
            <div
              className="opacity-75 text-truncate"
              style={{ fontSize: '11px', lineHeight: 1.2 }}
            >
              🟢 {effectiveUser?.username ? `@${effectiveUser.username}` : 'Connected'} • Admin Lab
            </div>
          </div>

          {/* Compact Right Dropdown Trigger */}
          <button
            type="button"
            onClick={handleToggleMenu}
            aria-expanded={menuOpen}
            className="btn btn-warning btn-sm fw-bold rounded-pill px-3 py-1 d-flex align-items-center gap-1 shadow-sm flex-shrink-0"
            style={{ fontSize: '0.82rem' }}
          >
            <span>{currentNav.icon}</span>
            <span>{currentNav.label}</span>
            <span style={{ fontSize: '10px', marginLeft: '2px' }}>{menuOpen ? '▲' : '▼'}</span>
          </button>
        </div>

        {/* Click-Outside Backdrop */}
        {menuOpen && (
          <div
            onClick={handleCloseMenu}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 1040,
              background: 'rgba(15, 23, 42, 0.18)'
            }}
          />
        )}

        {/* Clean Dropdown Menu Panel */}
        {menuOpen && (
          <div
            className="card border-0 shadow-lg rounded-4 p-2 bg-white position-absolute end-0 mt-2"
            style={{
              width: '100%',
              maxWidth: '300px',
              zIndex: 1050
            }}
          >
            <div
              className="px-2 py-1 text-uppercase fw-bold text-muted"
              style={{ fontSize: '10px', letterSpacing: '0.5px' }}
            >
              Switch Workspace Module
            </div>

            <div className="d-flex flex-column gap-1 my-1">
              {navItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectTab(item.id)}
                    className={`btn btn-sm text-start rounded-3 px-2 py-2 d-flex align-items-center justify-content-between ${
                      isActive ? 'btn-primary text-white fw-bold' : 'btn-light text-dark border-0'
                    }`}
                  >
                    <div className="d-flex align-items-center gap-2">
                      <span style={{ fontSize: '1.05rem' }}>{item.icon}</span>
                      <div>
                        <div style={{ fontSize: '0.86rem', lineHeight: 1.15 }}>{item.label}</div>
                        <div
                          className={isActive ? 'opacity-75' : 'text-muted'}
                          style={{ fontSize: '10.5px', fontWeight: 400 }}
                        >
                          {item.desc}
                        </div>
                      </div>
                    </div>
                    {isActive && <span style={{ fontSize: '12px' }}>✓</span>}
                  </button>
                );
              })}
            </div>

            <hr className="my-2" />

            <div className="d-flex gap-2 px-1 pb-1">
              <button
                type="button"
                onClick={handleGoHome}
                className="btn btn-outline-secondary btn-sm fw-semibold rounded-pill flex-fill"
                style={{ fontSize: '0.78rem' }}
              >
                ← Home
              </button>
              <button
                type="button"
                onClick={handleLockWorkspace}
                className="btn btn-outline-danger btn-sm fw-semibold rounded-pill flex-fill"
                style={{ fontSize: '0.78rem' }}
              >
                🔒 Lock Lab
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Active Workspace Module */}
      {activeTab === 'study' && React.createElement(StudySpace, studyProps)}
      {activeTab === 'courses' && React.createElement(CourseManager, courseProps)}
      {activeTab === 'library' && React.createElement(OpenLibrary, libraryProps)}
      {activeTab === 'creator' && React.createElement(SafeCreator, creatorProps)}
      {activeTab === 'live' && React.createElement(LiveRoom, liveRoomProps)}
      {activeTab === 'admin' && React.createElement(AdminPanel, adminProps)}

      {activeTab === 'phases' && (
        <div className="row g-3">
          <div className="col-md-4">
            <div className="card border-0 shadow-sm rounded-4 p-3 bg-white">
              <h6 className="fw-bold mb-3 text-primary">Project Phases ({phases.length})</h6>
              <div className="d-flex flex-column gap-2">
                {phases.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedId(p.id)}
                    className={`btn text-start rounded-3 p-2 border ${
                      activePhase?.id === p.id ? 'btn-dark fw-bold' : 'btn-light'
                    }`}
                  >
                    <div className="small">{p.meta.title}</div>
                    <span className="badge bg-secondary mt-1" style={{ fontSize: '10px' }}>
                      {p.meta.status}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="col-md-8">
            {activePhase && (
              <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
                <div className="d-flex justify-content-between align-items-center border-bottom pb-2 mb-3">
                  <div>
                    <span className="badge bg-primary-subtle text-primary rounded-pill mb-1">
                      {activePhase.meta.phase}
                    </span>
                    <h4 className="fw-bold mb-0">{activePhase.meta.title}</h4>
                  </div>
                  <span className="badge bg-success">{activePhase.meta.status}</span>
                </div>
                {activePhase.meta.summary && (
                  <p className="small text-muted fst-italic mb-3">{activePhase.meta.summary}</p>
                )}
                <div>{renderSimpleMarkdown(activePhase.body)}</div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
