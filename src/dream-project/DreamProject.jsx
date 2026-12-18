// src/dream-project/DreamProject.jsx — Knowledge Base Hub (Student Panel + Teacher Panel + Merged Worksheets + Live Room)
import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ref, onValue } from 'firebase/database';
import { auth, db } from '../firebase';
import { subscribeDreamAuth, syncDreamUser, loginWithDreamGoogle } from './services/dreamBackend';
import { parseMarkdownFile, renderSimpleMarkdown } from './utils/markdownHelper';
import StudentPanel from './modules/StudentPanel';
import TeacherPanel from './modules/teacher/TeacherPanel';
import LiveRoom from './modules/LiveRoom';

const phaseFiles = import.meta.glob('./phases/*.md', {
  query: '?raw',
  import: 'default',
  eager: true
});
const existingWorksheetFiles = import.meta.glob('../worksheets/*.jsx', { eager: true });

const VALID_TABS = new Set(['student', 'teacher', 'worksheets', 'live', 'phases']);

function formatWorksheetSlug(slug = '') {
  return String(slug)
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/([0-9]+)/g, ' $1 ')
    .replace(/\s+/g, ' ')
    .trim();
}

function DreamProject({ openForAll = true }) {
  const [searchParams] = useSearchParams();
  const invitedRoomId = searchParams.get('room') || '';
  const requestedTab = (searchParams.get('tab') || '').toLowerCase();

  const resolveInitialTab = () => {
    if (invitedRoomId) return 'live';
    if (VALID_TABS.has(requestedTab)) return requestedTab;
    return 'student';
  };

  const [dreamUser, setDreamUser] = useState(null);
  const [authUser, setAuthUser] = useState(() => auth?.currentUser || null);
  const [activeTab, setActiveTab] = useState(resolveInitialTab);
  const [heroMenuOpen, setHeroMenuOpen] = useState(false);
  const [launchedRoomId, setLaunchedRoomId] = useState('');
  const [activeWorksheetSlug, setActiveWorksheetSlug] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [liveRoomCount, setLiveRoomCount] = useState(0);
  const [authBusy, setAuthBusy] = useState(false);
  const [authErr, setAuthErr] = useState('');

  useEffect(() => {
    if (invitedRoomId) {
      setActiveTab('live');
    } else if (VALID_TABS.has(requestedTab)) {
      setActiveTab(requestedTab);
    }
  }, [invitedRoomId, requestedTab]);

  useEffect(() => {
    const unsubAuth = subscribeDreamAuth(async (payload) => {
      const user = payload?.user || payload || null;
      setAuthUser(user);
      if (user?.uid) {
        try {
          const synced = payload?.profile || (await syncDreamUser(user));
          setDreamUser(
            synced || {
              uid: user.uid,
              name: user.displayName || 'Student',
              email: user.email || '',
              photoURL: user.photoURL || ''
            }
          );
        } catch (_) {
          setDreamUser({
            uid: user.uid,
            name: user.displayName || 'Student',
            email: user.email || '',
            photoURL: user.photoURL || ''
          });
        }
      } else {
        setDreamUser(null);
      }
    });

    return () => {
      if (typeof unsubAuth === 'function') unsubAuth();
    };
  }, []);

  useEffect(() => {
    const unsubRooms = onValue(ref(db, 'dreamProject/liveRooms'), (snap) => {
      const raw = snap.val() || {};
      const activeCount = Object.values(raw).filter(
        (room) => room?.state?.status && room.state.status !== 'ended'
      ).length;
      setLiveRoomCount(activeCount);
    });
    return () => unsubRooms();
  }, []);

  const effectiveUser = useMemo(() => {
    if (dreamUser) return dreamUser;
    if (authUser?.uid) {
      return {
        uid: authUser.uid,
        name: authUser.displayName || 'Student',
        email: authUser.email || '',
        photoURL: authUser.photoURL || ''
      };
    }
    return openForAll
      ? {
          uid: 'guest-learner',
          name: 'Guest Learner',
          email: '',
          photoURL: '',
          isGuest: true
        }
      : null;
  }, [dreamUser, authUser, openForAll]);

  const mergedWorksheets = useMemo(() => {
    return Object.entries(existingWorksheetFiles)
      .map(([filePath, mod]) => {
        const slug = filePath.replace('../worksheets/', '').replace('.jsx', '');
        const meta = mod?.META || {};
        return {
          slug,
          title: meta.title || formatWorksheetSlug(slug),
          subject: meta.subject || 'Interactive Practice Worksheet',
          grade: meta.grade || 'General',
          Component: mod?.default
        };
      })
      .filter((item) => typeof item.Component === 'function');
  }, []);

  const filteredWorksheets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return mergedWorksheets;
    return mergedWorksheets.filter((w) =>
      [w.title, w.subject, w.grade, w.slug].join(' ').toLowerCase().includes(q)
    );
  }, [mergedWorksheets, searchQuery]);

  const phases = useMemo(() => {
    return Object.entries(phaseFiles).map(([filePath, raw]) =>
      parseMarkdownFile(raw)
    );
  }, []);

  const [selectedPhaseIdx, setSelectedPhaseIdx] = useState(0);
  const activePhase = phases[selectedPhaseIdx] || phases[0] || null;

  const handleQuickGoogleSignIn = async () => {
    setAuthErr('');
    setAuthBusy(true);
    try {
      const result = await loginWithDreamGoogle();
      const user = result?.user || result;
      if (user?.uid) {
        const synced = result?.profile || (await syncDreamUser(user));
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

  const selectedWorksheet =
    mergedWorksheets.find((w) => w.slug === activeWorksheetSlug) || null;
  const activeRoomId = launchedRoomId || invitedRoomId;

  const tabs = [
    { id: 'student', label: '🎓 Student Panel' },
    { id: 'teacher', label: '👨‍🏫 Teacher Panel' },
    { id: 'worksheets', label: `📝 Worksheets (${mergedWorksheets.length})` },
    { id: 'live', label: `🔴 Live Room (${liveRoomCount})` },
    ...(phases.length > 0 ? [{ id: 'phases', label: `📚 Guides (${phases.length})` }] : [])
  ];

  const activeTabLabel =
    tabs.find((t) => t.id === activeTab)?.label || '🎓 Student Panel';

  return (
    <div className="container py-3 pb-5" style={{ maxWidth: '1080px' }}>
      {/* Hero Banner with Dropdown Menu */}
      <section
        className="p-3 p-md-4 mb-3 text-white rounded-4 shadow-sm"
        style={{
          background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 55%, #0d9488 100%)'
        }}
      >
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
          <div className="d-flex flex-wrap align-items-center gap-2">
            <span className="badge bg-warning text-dark rounded-pill px-3 py-1 fw-bold">
              Knowledge Base Hub
            </span>
            <span className="badge bg-light text-dark rounded-pill px-3 py-1 fw-semibold">
              {effectiveUser ? `● ${effectiveUser.name || 'Member'}` : 'Guest Access'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setHeroMenuOpen((prev) => !prev)}
            aria-expanded={heroMenuOpen}
            className="btn btn-light btn-sm rounded-pill px-3 fw-bold shadow-sm"
          >
            {activeTabLabel} {heroMenuOpen ? '▴' : '▾'}
          </button>
        </div>

        <h1 className="h4 fw-bold mb-1">Knowledge Base</h1>
        <p className="small mb-0 opacity-75">
          Student Panel • Teacher Panel • Merged Worksheets ({mergedWorksheets.length}) • Live Rooms ({liveRoomCount})
        </p>

        {heroMenuOpen && (
          <div
            className="card border-0 shadow-lg rounded-4 p-2 bg-white text-dark mt-3"
            style={{ maxWidth: '340px' }}
          >
            <div className="d-flex flex-column gap-1">
              <Link
                to="/"
                onClick={() => setHeroMenuOpen(false)}
                className="btn btn-light btn-sm text-start rounded-3 px-3 py-2 fw-semibold text-decoration-none d-flex justify-content-between align-items-center"
              >
                <span>← Home</span>
                <span className="text-muted">›</span>
              </Link>

              {tabs.map((tab) => {
                const isCurrent = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setActiveWorksheetSlug('');
                      setHeroMenuOpen(false);
                    }}
                    className={`btn btn-sm text-start rounded-3 px-3 py-2 fw-semibold d-flex justify-content-between align-items-center ${
                      isCurrent ? 'btn-primary text-white' : 'btn-light text-dark'
                    }`}
                  >
                    <span>{tab.label}</span>
                    {isCurrent && <span className="badge bg-warning text-dark rounded-pill">Active</span>}
                  </button>
                );
              })}

              {(!dreamUser || dreamUser?.isGuest) && (
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => {
                    setHeroMenuOpen(false);
                    handleQuickGoogleSignIn();
                  }}
                  className="btn btn-outline-dark btn-sm text-start rounded-3 px-3 py-2 fw-bold mt-1"
                >
                  {authBusy ? 'Signing in...' : '🔐 Google Sign-In for Cloud Sync'}
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {authErr && (
        <div className="alert alert-danger py-2 px-3 small rounded-3">⚠️ {authErr}</div>
      )}

      {/* Tab 1: Student Panel */}
      {activeTab === 'student' && (
        <StudentPanel
          currentUser={effectiveUser}
          onLaunchLiveRoom={handleLaunchLiveRoom}
          onOpenLibrary={handleOpenLibrary}
        />
      )}

      {/* Tab 2: Teacher Panel (from modules/teacher/TeacherPanel.jsx) */}
      {activeTab === 'teacher' && (
        <TeacherPanel
          currentUser={effectiveUser}
          onLaunchLiveRoom={handleLaunchLiveRoom}
        />
      )}

      {/* Tab 3: Merged Worksheets */}
      {activeTab === 'worksheets' && (
        <div className="card border-0 shadow-sm rounded-4 p-3 p-md-4 bg-white">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <div>
              <h5 className="fw-bold mb-0">Interactive Worksheets</h5>
              <span className="text-muted small">
                {filteredWorksheets.length} worksheets available
              </span>
            </div>
            <input
              type="text"
              className="form-control form-control-sm rounded-pill px-3"
              style={{ maxWidth: '280px' }}
              placeholder="Search worksheet or class..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {selectedWorksheet ? (
            <div>
              <button
                type="button"
                onClick={() => setActiveWorksheetSlug('')}
                className="btn btn-light border btn-sm rounded-pill px-3 mb-3 fw-semibold"
              >
                ← Back to Worksheets List
              </button>
              <div className="border rounded-4 p-3 bg-light">
                {React.createElement(selectedWorksheet.Component, {
                  currentUser: effectiveUser
                })}
              </div>
            </div>
          ) : (
            <div className="row g-3">
              {filteredWorksheets.map((ws) => (
                <div className="col-md-6" key={ws.slug}>
                  <div className="card border rounded-4 p-3 h-100 bg-light">
                    <div className="d-flex justify-content-between align-items-center gap-2 mb-2">
                      <span className="badge bg-primary-subtle text-primary rounded-pill px-2 py-1">
                        {ws.grade}
                      </span>
                      <Link
                        to={`/${ws.slug.toLowerCase()}`}
                        className="small text-decoration-none fw-semibold"
                      >
                        Full Page ↗
                      </Link>
                    </div>
                    <h6 className="fw-bold mb-1">{ws.title}</h6>
                    <p className="text-muted small mb-3">{ws.subject}</p>
                    <button
                      type="button"
                      onClick={() => setActiveWorksheetSlug(ws.slug)}
                      className="btn btn-primary btn-sm rounded-pill w-100 mt-auto fw-bold"
                    >
                      Practice Here →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Live Room */}
      {activeTab === 'live' && (
        <div className="card border-0 shadow-sm rounded-4 p-3 p-md-4 bg-white">
          <LiveRoom
            key={`live-${activeRoomId || 'lobby'}`}
            currentUser={effectiveUser}
            initialRoomId={activeRoomId}
          />
        </div>
      )}

      {/* Tab 5: Guides / Phases */}
      {activeTab === 'phases' && activePhase && (
        <div className="card border-0 shadow-sm rounded-4 p-3 p-md-4 bg-white">
          <div className="d-flex flex-wrap gap-2 mb-3">
            {phases.map((ph, idx) => (
              <button
                key={ph.title || idx}
                type="button"
                onClick={() => setSelectedPhaseIdx(idx)}
                className={`btn btn-sm rounded-pill px-3 ${
                  selectedPhaseIdx === idx ? 'btn-dark fw-bold' : 'btn-light border'
                }`}
              >
                {ph.title || `Guide ${idx + 1}`}
              </button>
            ))}
          </div>
          <div className="border-top pt-3">
            <h5 className="fw-bold mb-2">{activePhase.title}</h5>
            <div dangerouslySetInnerHTML={{ __html: renderSimpleMarkdown(activePhase.body) }} />
          </div>
        </div>
      )}
    </div>
  );
}

export { DreamProject };
export default DreamProject;
