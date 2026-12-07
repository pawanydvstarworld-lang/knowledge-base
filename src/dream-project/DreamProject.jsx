// DreamProject.jsx — Admin Testing Workspace (Live Room + Open Library + Safe Creator)
import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { signInWithPopup, signOut } from 'firebase/auth';
import { ref, onValue } from 'firebase/database';
import { auth, db, googleProvider } from '../firebase';
import { LOCKED_ADMIN_MOBILE, LOCKED_ADMIN_EMAIL } from '../AuthContext';
import { subscribeDreamAuth, syncDreamUser } from './services/dreamBackend';
import LiveRoom from './modules/LiveRoom';
import SafeCreator from './modules/SafeCreator';
import OpenLibrary from './modules/OpenLibrary';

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
  const lines = mdText.split('\n');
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
  const [activeTab, setActiveTab] = useState(invitedRoomId ? 'live' : 'library');
  const [launchedRoomId, setLaunchedRoomId] = useState('');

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

  const handleLaunchLiveRoom = (newRoomId) => {
    setLaunchedRoomId(newRoomId);
    setActiveTab('live');
  };

  const liveRoomProps = {
    key: `live-${activeRoomId || 'lobby'}`,
    currentUser: effectiveUser,
    initialRoomId: activeRoomId
  };

  const creatorProps = {
    currentUser: effectiveUser,
    onLaunchLiveRoom: handleLaunchLiveRoom
  };

  const libraryProps = {
    currentUser: effectiveUser,
    onLaunchLiveRoom: handleLaunchLiveRoom,
    onOpenCreator: () => setActiveTab('creator')
  };

  if (invitedRoomId && !isUnlocked) {
    return (
      <div className="container py-3" style={{ maxWidth: '1050px' }}>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <Link className="btn btn-outline-secondary btn-sm rounded-pill px-3" to="/">
            ← Home
          </Link>
          <span className="badge bg-primary-subtle text-primary rounded-pill px-3">
            Dream Project • Student Live Session
          </span>
        </div>
        {React.createElement(LiveRoom, liveRoomProps)}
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

  if (!isUnlocked) {
    return (
      <div className="container py-5" style={{ maxWidth: '460px' }}>
        <div className="mb-3">
          <Link className="btn btn-outline-secondary btn-sm rounded-pill px-3" to="/">
            ← Back to Home
          </Link>
        </div>
        <div className="card border-0 shadow-lg rounded-4 overflow-hidden">
          <div
            className="p-4 text-white text-center"
            style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 60%, #0d9488 100%)' }}
          >
            <span className="badge bg-warning text-dark rounded-pill px-3 mb-2">
              🔒 Private Testing Mode
            </span>
            <h4 className="fw-bold mb-1">Dream Project Locked</h4>
            <p className="small mb-0 opacity-75">
              Admin-only preview area. Public access is currently disabled.
            </p>
          </div>

          <div className="p-4 bg-white">
            {authStep === 'credentials' && (
              <form onSubmit={handleStep1Submit} autoComplete="off">
                <div className="mb-3">
                  <label className="form-label small fw-bold text-secondary">
                    Admin Mobile Number
                  </label>
                  <input
                    type="tel"
                    maxLength="10"
                    className="form-control rounded-3"
                    placeholder="Enter registered admin mobile"
                    value={mobileInput}
                    onChange={(e) => setMobileInput(e.target.value)}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label small fw-bold text-secondary">
                    Admin Master Password
                  </label>
                  <input
                    type="password"
                    className="form-control rounded-3"
                    placeholder="Enter Master Password"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-dark w-100 fw-bold py-2 rounded-3">
                  Continue to Google Verification →
                </button>
              </form>
            )}

            {authStep === 'google_verify' && (
              <div className="text-center">
                <div className="alert alert-info small rounded-3">
                  Step 2: Verify with your authorized Admin Google Account to unlock Dream Project.
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleGoogleVerify}
                  className="btn btn-primary w-100 fw-bold py-2 rounded-3 mb-2"
                >
                  {busy ? 'Verifying...' : '🔐 Verify with Authorized Google Account'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthStep('credentials');
                    setErrorMsg('');
                  }}
                  className="btn btn-link btn-sm text-muted text-decoration-none"
                >
                  ← Back
                </button>
              </div>
            )}

            {errorMsg && (
              <div className="alert alert-danger small py-2 mt-3 mb-0 rounded-3">
                ⚠️ {errorMsg}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-3" style={{ maxWidth: '1080px' }}>
      <div
        className="p-4 mb-3 text-white rounded-4 shadow-sm"
        style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 55%, #0d9488 100%)' }}
      >
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div>
            <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
              <span className="badge bg-warning text-dark rounded-pill px-3">
                Admin Testing Workspace • Unlocked
              </span>
              <span className="badge bg-success rounded-pill px-3">
                {effectiveUser
                  ? `🟢 Backend Connected (@${effectiveUser.username || 'admin'})`
                  : '🟡 Syncing User...'}
              </span>
            </div>
            <h3 className="fw-bold mb-1">Knowledge Base — Dream Project</h3>
            <p className="small mb-0 opacity-75">
              Isolated sandbox: Existing Live Worksheets remain completely safe for students.
            </p>
          </div>
          <div className="d-flex gap-2">
            <Link className="btn btn-light btn-sm fw-bold rounded-pill px-3" to="/">
              ← Home
            </Link>
            <button
              type="button"
              onClick={handleLockWorkspace}
              className="btn btn-danger btn-sm fw-bold rounded-pill px-3"
            >
              🔒 Lock
            </button>
          </div>
        </div>

        <div className="d-flex flex-wrap gap-2 mt-3 pt-2 border-top border-white border-opacity-25">
          <button
            type="button"
            onClick={() => setActiveTab('library')}
            className={`btn btn-sm rounded-pill px-3 fw-bold ${
              activeTab === 'library' ? 'btn-warning text-dark' : 'btn-outline-light'
            }`}
          >
            📚 Open Library
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('creator')}
            className={`btn btn-sm rounded-pill px-3 fw-bold ${
              activeTab === 'creator' ? 'btn-warning text-dark' : 'btn-outline-light'
            }`}
          >
            ✍️ Safe Creator
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('live')}
            className={`btn btn-sm rounded-pill px-3 fw-bold ${
              activeTab === 'live' ? 'btn-warning text-dark' : 'btn-outline-light'
            }`}
          >
            🔴 Flagship Live Room
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('phases')}
            className={`btn btn-sm rounded-pill px-3 fw-bold ${
              activeTab === 'phases' ? 'btn-warning text-dark' : 'btn-outline-light'
            }`}
          >
            📄 Blueprints ({phases.length})
          </button>
        </div>
      </div>

      {activeTab === 'library' && React.createElement(OpenLibrary, libraryProps)}
      {activeTab === 'creator' && React.createElement(SafeCreator, creatorProps)}
      {activeTab === 'live' && React.createElement(LiveRoom, liveRoomProps)}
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
