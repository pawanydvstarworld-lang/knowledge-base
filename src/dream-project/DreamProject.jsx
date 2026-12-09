// DreamProject.jsx — Knowledge Base Workspace (Merged Existing Worksheets + Live Room)
import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { signInWithPopup, signOut } from 'firebase/auth';
import { ref, onValue, set } from 'firebase/database';
import { auth, db, googleProvider } from '../firebase';
import { LOCKED_ADMIN_MOBILE, LOCKED_ADMIN_EMAIL } from '../AuthContext';
import { subscribeDreamAuth, syncDreamUser } from './services/dreamBackend';
import LiveRoom from './modules/LiveRoom';

// Automatically loads all .md files placed inside src/dream-project/phases/
const phaseFiles = import.meta.glob('./phases/*.md', {
  query: '?raw',
  import: 'default',
  eager: true
});

// Automatically loads all existing worksheets from ../worksheets/*.jsx
const existingWorksheetFiles = import.meta.glob('../worksheets/*.jsx', {
  eager: true
});

function formatWorksheetSlug(slug) {
  return slug
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/([0-9]+)/g, ' $1 ')
    .replace(/\s+/g, ' ')
    .trim();
}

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
  const [statusMsg, setStatusMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const [dreamUser, setDreamUser] = useState(null);
  const [activeTab, setActiveTab] = useState('worksheets');
  const [activeWorksheetSlug, setActiveWorksheetSlug] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [syncingLibrary, setSyncingLibrary] = useState(false);

  const phases = Object.entries(phaseFiles)
    .map(([path, raw]) => parseMarkdownFile(path, raw))
    .sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));

  const [selectedId, setSelectedId] = useState(phases[0]?.id || null);
  const activePhase = phases.find((p) => p.id === selectedId) || phases[0];

  const mergedWorksheets = useMemo(() => {
    return Object.entries(existingWorksheetFiles)
      .map(([filePath, mod]) => {
        const slug = filePath.replace('../worksheets/', '').replace('.jsx', '');
        const meta = mod?.META || {};
        const title = meta.title || formatWorksheetSlug(slug);
        const questions = mod?.QUESTIONS || mod?.PREVIEW_QUESTIONS || [];
        return {
          id: slug,
          slug,
          title,
          subject: meta.subject || 'Interactive Worksheet & Quiz',
          grade: meta.grade || 'School Level',
          type: meta.type || 'Student-Paced & Teacher-Controlled',
          description:
            meta.description ||
            `${title} — Merged into Knowledge Base interactive learning hub.`,
          questions,
          routePath: `/${slug.toLowerCase()}`,
          Component: mod?.default || null
        };
      })
      .filter((ws) => Boolean(ws.Component));
  }, []);

  const filteredWorksheets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return mergedWorksheets;
    return mergedWorksheets.filter(
      (ws) =>
        ws.title.toLowerCase().includes(q) ||
        ws.subject.toLowerCase().includes(q) ||
        ws.grade.toLowerCase().includes(q)
    );
  }, [mergedWorksheets, searchQuery]);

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

  const liveRoomProps = {
    currentUser: effectiveUser,
    initialRoomId: invitedRoomId
  };

  if (invitedRoomId && !isUnlocked) {
    return (
      <div className="container py-3" style={{ maxWidth: '1050px' }}>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <Link className="btn btn-outline-secondary btn-sm rounded-pill px-3" to="/">
            ← Home
          </Link>
          <span className="badge bg-primary-subtle text-primary rounded-pill px-3">
            Knowledge Base • Student Live Session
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
        setErrorMsg('Access Denied! Only the authorized Admin account can unlock Knowledge Base.');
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
    setStatusMsg('');
    setActiveWorksheetSlug('');
    try {
      await signOut(auth);
    } catch (_) {}
  };

  const handleSyncExistingWorksheets = async () => {
    setErrorMsg('');
    setStatusMsg('');
    if (!effectiveUser?.uid) {
      setErrorMsg('Please verify your account first to sync worksheets.');
      return;
    }
    setSyncingLibrary(true);
    try {
      for (const ws of mergedWorksheets) {
        const itemId = `legacy_${ws.slug.toLowerCase()}`;
        await set(ref(db, `dreamProject/content/${itemId}`), {
          id: itemId,
          legacySlug: ws.slug,
          routePath: ws.routePath,
          title: ws.title,
          subject: ws.subject,
          classGrade: ws.grade,
          contentType: 'worksheet',
          questionCount: Array.isArray(ws.questions) ? ws.questions.length : 0,
          source: 'worksheets_folder',
          visibility: 'public',
          moderationStatus: 'published',
          updatedAt: Date.now()
        });
      }
      setStatusMsg(
        `${mergedWorksheets.length} existing worksheets merged & synced into Knowledge Base library!`
      );
    } catch (err) {
      setErrorMsg(err.message || 'Could not sync existing worksheets.');
    } finally {
      setSyncingLibrary(false);
    }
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
            <h4 className="fw-bold mb-1">Knowledge Base Locked</h4>
            <p className="small mb-0 opacity-75">
              Admin-only preview area. Existing public worksheets remain active.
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
                  Step 2: Verify with your authorized Admin Google Account to unlock Knowledge Base.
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

  const selectedWorksheet = mergedWorksheets.find((w) => w.slug === activeWorksheetSlug) || null;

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
                Knowledge Base • Integrated Hub
              </span>
              <span className="badge bg-success rounded-pill px-3">
                {effectiveUser
                  ? `🟢 Connected (@${effectiveUser.username || 'admin'})`
                  : '🟡 Syncing User...'}
              </span>
            </div>
            <h3 className="fw-bold mb-1">Knowledge Base</h3>
            <p className="small mb-0 opacity-75">
              All existing worksheets ({mergedWorksheets.length}) merged with Live Room &amp; Phase blueprints.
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
            onClick={() => {
              setActiveTab('worksheets');
              setActiveWorksheetSlug('');
            }}
            className={`btn btn-sm rounded-pill px-3 fw-bold ${
              activeTab === 'worksheets' ? 'btn-warning text-dark' : 'btn-outline-light'
            }`}
          >
            📝 Merged Worksheets ({mergedWorksheets.length})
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
            📚 Phase Blueprints ({phases.length})
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="alert alert-success py-2 px-3 small rounded-3 d-flex justify-content-between align-items-center">
          <span>✅ {statusMsg}</span>
          <button type="button" className="btn-close btn-sm" onClick={() => setStatusMsg('')} />
        </div>
      )}
      {errMsg && (
        <div className="alert alert-danger py-2 px-3 small rounded-3 d-flex justify-content-between align-items-center">
          <span>⚠️ {errMsg}</span>
          <button type="button" className="btn-close btn-sm" onClick={() => setErrMsg('')} />
        </div>
      )}

      {activeTab === 'worksheets' && (
        <div>
          {selectedWorksheet ? (
            <div className="card border-0 shadow-sm rounded-4 p-3 p-md-4 bg-white">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pb-3 mb-3 border-bottom">
                <div>
                  <span className="badge bg-primary-subtle text-primary rounded-pill mb-1">
                    {selectedWorksheet.grade} • {selectedWorksheet.subject}
                  </span>
                  <h5 className="fw-bold mb-0">{selectedWorksheet.title}</h5>
                </div>
                <div className="d-flex gap-2">
                  <Link className="btn btn-outline-primary btn-sm rounded-pill px-3 fw-semibold" to="{selectedWorksheet.routePath}">
                    Open Full Page ↗
                  </Link>
                  <button
                    type="button"
                    onClick={() => setActiveWorksheetSlug('')}
                    className="btn btn-dark btn-sm rounded-pill px-3 fw-bold"
                  >
                    ← All Merged Worksheets
                  </button>
                </div>
              </div>
              {React.createElement(selectedWorksheet.Component, {
                currentUser: effectiveUser
              })}
            </div>
          ) : (
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <div>
                  <h5 className="fw-bold mb-1">
                    📝 Existing Worksheets Merged into Knowledge Base ({filteredWorksheets.length})
                  </h5>
                  <p className="small text-muted mb-0">
                    Run any existing worksheet directly inside Knowledge Base or open its standalone route.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={syncingLibrary}
                  onClick={handleSyncExistingWorksheets}
                  className="btn btn-primary btn-sm rounded-pill px-3 fw-bold"
                >
                  {syncingLibrary ? 'Syncing...' : '🔄 Sync All to Database'}
                </button>
              </div>

              <div className="mb-3">
                <input
                  type="text"
                  className="form-control form-control-sm rounded-3"
                  placeholder="Search worksheet by title, class, or subject..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {filteredWorksheets.length === 0 ? (
                <p className="small text-muted mb-0">No worksheets found matching your filter.</p>
              ) : (
                <div className="row g-3">
                  {filteredWorksheets.map((ws) => (
                    <div className="col-md-6" key={ws.slug}>
                      <div className="p-3 rounded-4 border h-100 bg-light d-flex flex-column justify-content-between">
                        <div>
                          <div className="d-flex justify-content-between align-items-center mb-1">
                            <span className="badge bg-primary-subtle text-primary rounded-pill">
                              {ws.grade}
                            </span>
                            <span className="text-muted small">{ws.type}</span>
                          </div>
                          <h6 className="fw-bold mb-1">{ws.title}</h6>
                          <div className="text-muted small mb-2">{ws.subject}</div>
                          <p className="small text-secondary mb-2">{ws.description}</p>
                        </div>
                        <div className="d-flex gap-2 mt-2">
                          <button
                            type="button"
                            onClick={() => setActiveWorksheetSlug(ws.slug)}
                            className="btn btn-primary btn-sm rounded-pill px-3 fw-bold flex-fill"
                          >
                            ▶ Run Here
                          </button>
                          <Link className="btn btn-outline-dark btn-sm rounded-pill px-3 fw-semibold" to="{ws.routePath}">
                            Route ↗
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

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
