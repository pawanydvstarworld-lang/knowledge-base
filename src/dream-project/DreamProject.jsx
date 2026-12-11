// DreamProject.jsx — Slim Knowledge Base Hub (Student Panel + Merged Worksheets + Live Room + Guides)
import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ref, onValue } from 'firebase/database';
import { auth, db } from '../firebase';
import { subscribeDreamAuth, syncDreamUser, loginWithDreamGoogle } from './services/dreamBackend';
import { parseMarkdownFile, renderSimpleMarkdown } from './utils/markdownHelper';
import StudentPanel from './modules/StudentPanel';
import LiveRoom from './modules/LiveRoom';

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

export default function DreamProject({ defaultTab = 'student' }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const invitedRoomId = searchParams.get('room') || '';

  const [dreamUser, setDreamUser] = useState(null);
  const [activeTab, setActiveTab] = useState(invitedRoomId ? 'live' : defaultTab);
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
              meta.description || `${title} — Available inside Knowledge Base learning hub.`,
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
      const unsub = onValue(
        ref(db, 'dreamProject/liveRooms'),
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

  const handleLaunchLiveRoom = (roomId) => {
    if (roomId) setLaunchedRoomId(roomId);
    setActiveTab('live');
  };

  const handleOpenLibrary = () => {
    setActiveWorksheetSlug('');
    setActiveTab('worksheets');
  };

  const selectedWorksheet = mergedWorksheets.find((w) => w.slug === activeWorksheetSlug) || null;
  const activeRoomId = launchedRoomId || invitedRoomId;

  const tabs = [
    { id: 'student', label: '🎓 Student Panel' },
    { id: 'worksheets', label: `📝 Worksheets (${mergedWorksheets.length})` },
    { id: 'live', label: `🔴 Live Room (${liveRoomCount})` },
    ...(phases.length > 0 ? [{ id: 'phases', label: `📚 Guides (${phases.length})` }] : [])
  ];

  const studentProps = {
    currentUser: effectiveUser,
    onLaunchLiveRoom: handleLaunchLiveRoom,
    onOpenLibrary: handleOpenLibrary
  };

  const liveProps = {
    key: `live-${activeRoomId || 'lobby'}`,
    currentUser: effectiveUser,
    initialRoomId: activeRoomId
  };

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
                Knowledge Base Hub
              </span>
              <span className="badge bg-light text-dark rounded-pill px-3">
                {effectiveUser ? `🟢 ${effectiveUser.name || 'Member'}` : '🌐 Guest Access Open'}
              </span>
            </div>
            <h3 className="fw-bold mb-1">Knowledge Base</h3>
            <p className="small mb-0 opacity-75">
              Student Panel • Merged Worksheets ({mergedWorksheets.length}) • Live Rooms ({liveRoomCount})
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

      {activeTab === 'student' && React.createElement(StudentPanel, studentProps)}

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
                  <Link
                    className="btn btn-outline-primary btn-sm rounded-pill px-3 fw-semibold"
                    to={selectedWorksheet.routePath}
                  >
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
              <h5 className="fw-bold mb-1">
                📝 Knowledge Base Worksheets ({filteredWorksheets.length})
              </h5>
              <p className="small text-muted mb-3">
                All existing worksheets are merged here and open for everyone.
              </p>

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
                          <Link
                            className="btn btn-outline-dark btn-sm rounded-pill px-3 fw-semibold"
                            to={ws.routePath}
                          >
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

      {activeTab === 'live' && React.createElement(LiveRoom, liveProps)}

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

