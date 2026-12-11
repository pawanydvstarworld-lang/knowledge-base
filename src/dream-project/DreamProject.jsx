// DreamProject.jsx — Knowledge Base Hub (Student Panel + Merged Worksheets + Modules + Live Room)
import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ref, onValue } from 'firebase/database';
import { auth, db } from '../firebase';
import { subscribeDreamAuth, syncDreamUser, loginWithDreamGoogle } from './services/dreamBackend';
import StudentPanel from './modules/StudentPanel';
import LiveRoom from './modules/LiveRoom';
import OpenLibrary from './modules/OpenLibrary';
import SafeCreator from './modules/SafeCreator';
import StudySpace from './modules/StudySpace';
import CourseManager from './modules/CourseManager';
import AdminPanel from './modules/AdminPanel';

const phaseFiles = import.meta.glob('./phases/*.md', {
  query: '?raw',
  import: 'default',
  eager: true
});

const existingWorksheetFiles = import.meta.glob('../worksheets/*.jsx', {
  eager: true
});

function formatWorksheetSlug(slug = '') {
  return String(slug)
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
    fmMatch[1].split('\n').forEach((line) => {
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

export default function DreamProject({ openForAll = true }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const invitedRoomId = searchParams.get('room') || '';

  const [dreamUser, setDreamUser] = useState(null);
  const [activeTab, setActiveTab] = useState(invitedRoomId ? 'live' : 'student');
  const [launchedRoomId, setLaunchedRoomId] = useState('');
  const [activeWorksheetSlug, setActiveWorksheetSlug] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [liveRoomCount, setLiveRoomCount] = useState(0);
  const [authBusy, setAuthBusy] = useState(false);
  const [authErr, setAuthErr] = useState('');

  const phases = useMemo(() => {
    try {
      return Object.entries(phaseFiles || {})
        .map(([path, raw]) => parseMarkdownFile(path, raw))
        .sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
    } catch (_) {
      return [];
    }
  }, []);

  const [selectedId, setSelectedId] = useState(phases[0]?.id || null);
  const activePhase = phases.find((p) => p.id === selectedId) || phases[0] || null;

  const mergedWorksheets = useMemo(() => {
    try {
      return Object.entries(existingWorksheetFiles || {})
        .map(([filePath, mod]) => {
          const slug = filePath.replace('../worksheets/', '').replace('.jsx', '');
          const meta = mod?.META || {};
          const title = meta.title || formatWorksheetSlug(slug);
          return {
            id: slug,
            slug,
            title,
            subject: meta.subject || 'Interactive Worksheet & Quiz',
            grade: meta.grade || 'All Classes',
            type: meta.type || 'Interactive Practice',
            description:
              meta.description ||
              `${title} — Available inside Knowledge Base learning hub.`,
            routePath: `/${slug.toLowerCase()}`,
            Component: mod?.default || null
          };
        })
        .filter((ws) => Boolean(ws.Component));
    } catch (_) {
      return [];
    }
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
    try {
      const unsub = subscribeDreamAuth(({ user, profile }) => {
        if (user) {
          setDreamUser(
            profile || {
              uid: user.uid,
              name: user.displayName || 'Learner',
              email: user.email || ''
            }
          );
        } else {
          setDreamUser(null);
        }
      });
      return () => unsub();
    } catch (_) {
      return undefined;
    }
  }, []);

  useEffect(() => {
    try {
      const roomsRef = ref(db, 'dreamProject/liveRooms');
      const unsub = onValue(
        roomsRef,
        (snap) => {
          const raw = snap.val() || {};
          const count = Object.values(raw).filter(
            (r) => r?.state?.status && r.state.status !== 'ended'
          ).length;
          setLiveRoomCount(count);
        },
        () => {}
      );
      return () => unsub();
    } catch (_) {
      return undefined;
    }
  }, []);

  const effectiveUser =
    dreamUser ||
    (auth?.currentUser
      ? {
          uid: auth.currentUser.uid,
          name: auth.currentUser.displayName || 'Learner',
          email: auth.currentUser.email || ''
        }
      : null);

  const handleQuickGoogleSignIn = async () => {
    setAuthErr('');
    setAuthBusy(true);
    try {
      const user = await loginWithDreamGoogle();
      if (user) {
        const synced = await syncDreamUser(user);
        if (synced) setDreamUser(synced);
      }
    } catch (err) {
      setAuthErr(err?.message || 'Sign-in could not be completed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLaunchLiveRoom = (roomId = '') => {
    if (roomId) setLaunchedRoomId(roomId);
    setActiveTab('live');
  };

  const handleOpenLibrary = () => {
    setActiveWorksheetSlug('');
    setActiveTab('worksheets');
  };

  const handleOpenCourseManager = () => {
    setActiveTab('courses');
  };

  const handleOpenCreator = () => {
    setActiveTab('creator');
  };

  const selectedWorksheet = mergedWorksheets.find((w) => w.slug === activeWorksheetSlug) || null;
  const activeRoomId = launchedRoomId || invitedRoomId;

  const tabs = [
    { id: 'student', label: '🎓 Student Panel' },
    { id: 'worksheets', label: `📝 Worksheets (${mergedWorksheets.length})` },
    { id: 'live', label: `🔴 Live Room (${liveRoomCount})` },
    { id: 'study', label: '🌟 Study Space' },
    { id: 'courses', label: '🎓 Courses' },
    { id: 'library', label: '📚 Open Library' },
    { id: 'creator', label: '✍️ Safe Creator' },
    { id: 'admin', label: '🛡️ Admin' }
  ];

  if (phases.length > 0) {
    tabs.push({ id: 'phases', label: `📄 Guides (${phases.length})` });
  }

  return (
    <div className="container py-3" style={{ maxWidth: '1080px' }}>
      <div
        className="p-4 mb-3 text-white rounded-4 shadow-sm"
        style={{
          background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 55%, #0d9488 100%)'
        }}
      >
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div>
            <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
              <span className="badge bg-warning text-dark rounded-pill px-3">
                {openForAll ? 'Open Knowledge Base Hub' : 'Knowledge Base Hub'}
              </span>
              <span className="badge bg-light text-dark rounded-pill px-3">
                {effectiveUser
                  ? `🟢 ${effectiveUser.name || 'Member'}`
                  : '🌐 Guest Access Open'}
              </span>
            </div>
            <h3 className="fw-bold mb-1">Knowledge Base</h3>
            <p className="small mb-0 opacity-75">
              Student Panel • Merged Worksheets ({mergedWorksheets.length}) • Active Live Rooms ({liveRoomCount})
            </p>
          </div>

          <div className="d-flex flex-wrap gap-2">
            {!effectiveUser && (
              <button
                type="button"
                disabled={authBusy}
                onClick={handleQuickGoogleSignIn}
                className="btn btn-warning btn-sm fw-bold rounded-pill px-3"
              >
                {authBusy ? 'Signing in...' : '🔐 Google Sign-In'}
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('/')}
              className="btn btn-light btn-sm fw-bold rounded-pill px-3"
            >
              ← Home
            </button>
          </div>
        </div>

        <div className="d-flex flex-wrap gap-2 mt-3 pt-2 border-top border-white border-opacity-25">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                if (tab.id === 'worksheets') setActiveWorksheetSlug('');
              }}
              className={`btn btn-sm rounded-pill px-3 fw-bold ${
                activeTab === tab.id ? 'btn-warning text-dark' : 'btn-outline-light'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {authErr && (
        <div className="alert alert-warning py-2 px-3 small rounded-3">⚠️ {authErr}</div>
      )}

      {activeTab === 'student' && (
        <StudentPanel currentUser="{effectiveUser}" onLaunchLiveRoom="{handleLaunchLiveRoom}" onOpenLibrary="{handleOpenLibrary}"/>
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
                    Full Page ↗
                  </Link>
                  <button
                    type="button"
                    onClick={() => setActiveWorksheetSlug('')}
                    className="btn btn-dark btn-sm rounded-pill px-3 fw-bold"
                  >
                    ← All Worksheets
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
                    📝 Knowledge Base Worksheets ({filteredWorksheets.length})
                  </h5>
                  <p className="small text-muted mb-0">
                    All existing worksheets are merged here and open for everyone.
                  </p>
                </div>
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
                <p className="small text-muted mb-0">No worksheets found.</p>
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
                            ▶ Open Here
                          </button>
                          <Link className="btn btn-outline-dark btn-sm rounded-pill px-3 fw-semibold" to="{ws.routePath}">
                            Page ↗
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

      {activeTab === 'live' &&
        React.createElement(LiveRoom, {
          key: `live-${activeRoomId || 'lobby'}`,
          currentUser: effectiveUser,
          initialRoomId: activeRoomId
        })}

      {activeTab === 'study' &&
        React.createElement(StudySpace, {
          currentUser: effectiveUser,
          onLaunchLiveRoom: handleLaunchLiveRoom,
          onOpenLibrary: handleOpenLibrary,
          onOpenCourseManager: handleOpenCourseManager
        })}

      {activeTab === 'courses' &&
        React.createElement(CourseManager, {
          currentUser: effectiveUser
        })}

      {activeTab === 'library' &&
        React.createElement(OpenLibrary, {
          currentUser: effectiveUser,
          onLaunchLiveRoom: handleLaunchLiveRoom,
          onOpenCreator: handleOpenCreator
        })}

      {activeTab === 'creator' &&
        React.createElement(SafeCreator, {
          currentUser: effectiveUser,
          onPublished: () => {},
          onLaunchLiveRoom: handleLaunchLiveRoom
        })}

      {activeTab === 'admin' &&
        React.createElement(AdminPanel, {
          currentUser: effectiveUser
        })}

      {activeTab === 'phases' && phases.length > 0 && (
        <div className="row g-3">
          <div className="col-md-4">
            <div className="card border-0 shadow-sm rounded-4 p-3 bg-white">
              <h6 className="fw-bold mb-3 text-primary">Guides ({phases.length})</h6>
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
