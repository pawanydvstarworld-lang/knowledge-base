import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import AdminPanel from './AdminPanel';
import AuthCard from './components/AuthCard';
import ProfileModal from './components/ProfileModal';
import WorksheetPage from './components/WorksheetPage';
import * as DreamProjectMod from './dream-project/DreamProject';

const DreamProject = DreamProjectMod.default || DreamProjectMod.DreamProject;
const DEFAULT_AVATAR = 'https://cdn-icons-png.flaticon.com/512/149/149071.png';
const worksheetModules = import.meta.glob('./worksheets/*.jsx', { eager: true });

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="container py-4" style={{ maxWidth: '680px' }}>
          <div className="card border-danger rounded-4 p-4 bg-white">
            <h5 className="fw-bold text-danger mb-2">⚠️ App Runtime Error Caught</h5>
            <p className="small text-muted mb-3">
              {String(this.state.error?.message || this.state.error || 'Unknown error')}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn btn-dark btn-sm rounded-pill px-4 fw-bold"
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function formatFileName(slug) {
  return slug
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/([0-9]+)/g, ' $1 ')
    .replace(/\s+/g, ' ')
    .trim();
}

const WORKSHEETS = Object.entries(worksheetModules)
  .map(([filePath, mod]) => {
    const slug = filePath.replace('./worksheets/', '').replace('.jsx', '');
    const meta = mod.META || {};
    return {
      id: slug,
      title: meta.title || formatFileName(slug),
      subject: meta.subject || 'Interactive Live Worksheet & Quiz',
      type: meta.type || 'Student-Paced & Teacher-Controlled',
      grade: meta.grade || 'Class 10',
      topic: meta.topic || meta.title || formatFileName(slug),
      description:
        meta.description ||
        `${meta.title || formatFileName(slug)} — Free interactive worksheet on Knowledge Base.`,
      hidden: Boolean(meta.hidden),
      path: `/${slug.toLowerCase()}`,
      Component: mod.default
    };
  })
  .filter((ws) => ws.Component);

function NavIcon({ name, size = 18 }) {
  const s = { width: size, height: size, flexShrink: 0 };
  switch (name) {
    case 'menu':
      return (
        <svg style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <path d="M4 6.5H20" />
          <path d="M4 12H20" />
          <path d="M4 17.5H20" />
        </svg>
      );
    case 'search':
      return (
        <svg style={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20L16.5 16.5" />
        </svg>
      );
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

const APP_STYLES = `
  body { background-color: #f8fafc; padding-bottom: 76px; }
  .kb-top-bar { background: #ffffff; border-bottom: 1px solid #e2e8f0; position: sticky; top: 0; z-index: 1035; }
  .kb-hero-banner { background: linear-gradient(125deg, #3b0764 0%, #701a75 48%, #c2410c 100%); }
  .kb-btn-primary {
    background: linear-gradient(135deg, #581c87 0%, #be185d 100%);
    border: none; color: #fff; border-radius: 12px; padding: 10px 16px; font-weight: 700;
  }
  .kb-google-btn {
    background: #fff; border: 1.5px solid #e2e8f0; color: #1e293b;
    border-radius: 12px; padding: 11px 16px; font-weight: 700;
  }
  .kb-segmented { background: #f1f5f9; padding: 4px; border-radius: 12px; display: grid; grid-template-columns: 1fr 1fr; gap: 4px; }
  .kb-seg-btn { border: none; background: transparent; padding: 9px 12px; border-radius: 9px; font-weight: 700; font-size: 0.9rem; color: #64748b; }
  .kb-seg-btn.active { background: #fff; color: #6b21a8; }
  .kb-input-group { border: 1.5px solid #e2e8f0; border-radius: 12px; overflow: hidden; background: #f8fafc; }
  .kb-input-group .form-control { border: none; background: transparent; padding: 11px 12px; box-shadow: none !important; }
  .kb-role-card { border: 1.5px solid #e2e8f0; border-radius: 12px; padding: 10px 12px; cursor: pointer; background: #f8fafc; text-align: center; }
  .kb-role-card.selected { border-color: #be185d; background: #fdf2f8; color: #831843; }
  .kb-pill-scroll { display: flex; gap: 8px; overflow-x: auto; scrollbar-width: none; }
  .kb-pill-scroll::-webkit-scrollbar { display: none; }
  .kb-menu-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.2);
    z-index: 1040;
  }
  .kb-dropdown-panel {
    position: absolute;
    top: calc(100% + 8px);
    left: 0;
    width: 280px;
    max-width: 92vw;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 16px;
    box-shadow: 0 14px 32px rgba(15, 23, 42, 0.16);
    z-index: 1050;
    padding: 8px;
  }
  .kb-drop-item {
    width: 100%;
    border: none;
    background: transparent;
    border-radius: 10px;
    padding: 9px 12px;
    text-align: left;
    font-size: 0.88rem;
    font-weight: 600;
    color: #1e293b;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .kb-drop-item:hover { background: #f1f5f9; }
  .kb-bottom-nav {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    background: #ffffff;
    border-top: 1px solid #e2e8f0;
    z-index: 1030;
    padding: 4px 8px;
  }
`;

function BottomBar({ onOpenProfile, onOpenLogin, onFocusLibrary }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser } = useAuth();

  const isHome = location.pathname === '/';
  const isDream = location.pathname.startsWith('/dream-project') || location.pathname === '/hub';

  const tabs = [
    {
      key: 'home',
      label: 'Home',
      icon: 'home',
      active: isHome,
      onClick: () => navigate('/')
    },
    {
      key: 'batches',
      label: 'Batches',
      icon: 'batches',
      active: isDream,
      onClick: () => navigate('/dream-project')
    },
    {
      key: 'live',
      label: 'Live',
      icon: 'live',
      active: false,
      onClick: () => navigate('/dream-project')
    },
    {
      key: 'library',
      label: 'Library',
      icon: 'library',
      active: false,
      onClick: () => {
        if (!isHome) navigate('/');
        if (onFocusLibrary) onFocusLibrary();
      }
    },
    {
      key: 'profile',
      label: currentUser ? 'Profile' : 'Login',
      icon: 'profile',
      active: false,
      onClick: () => (currentUser ? onOpenProfile() : onOpenLogin())
    }
  ];

  return (
    <nav className="kb-bottom-nav" aria-label="Bottom Navigation">
      <div className="container d-flex justify-content-around align-items-center" style={{ maxWidth: '640px' }}>
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={t.onClick}
            className="btn border-0 d-flex flex-column align-items-center justify-content-center px-3 py-1"
            style={{
              borderRadius: '14px',
              background: t.active ? '#eef2ff' : 'transparent',
              color: t.active ? '#4f46e5' : '#64748b',
              fontWeight: t.active ? 700 : 500,
              fontSize: '11px',
              lineHeight: 1.2
            }}
          >
            <NavIcon name={t.icon} size={18} />
            <span className="mt-1">{t.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}

function HomePage() {
  const navigate = useNavigate();
  const { currentUser, approvedTeachers, toggleFollowTeacher, logoutUser } = useAuth();
  const [installPrompt, setInstallPrompt] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGrade, setSelectedGrade] = useState('All');
  const [menuOpen, setMenuOpen] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const visibleWorksheets = WORKSHEETS.filter((ws) => !ws.hidden);
  const grades = ['All', ...Array.from(new Set(visibleWorksheets.map((ws) => ws.grade).filter(Boolean)))];

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    setMenuOpen(false);
    if (!installPrompt) return;
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') setInstallPrompt(null);
  };

  const scrollToWorksheets = () => {
    const el = document.getElementById('ws-list');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const navigateFromMenu = (path) => {
    setMenuOpen(false);
    navigate(path);
  };

  const filtered = visibleWorksheets.filter((ws) => {
    if (selectedGrade !== 'All' && ws.grade !== selectedGrade) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return `${ws.title} ${ws.subject} ${ws.grade} ${ws.description}`.toLowerCase().includes(q);
  });

  return (
    <>
      {menuOpen && (
        <div
          className="kb-menu-backdrop"
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      <div className="kb-top-bar py-2 mb-3">
        <div className="container position-relative" style={{ maxWidth: '900px' }}>
          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-label="Open Navigation Menu"
              className="btn btn-light border rounded-3 d-inline-flex align-items-center justify-content-center text-dark flex-shrink-0"
              style={{ width: '38px', height: '38px', padding: 0 }}
            >
              <NavIcon name="menu" size={18} />
            </button>

            <div className="position-relative flex-grow-1">
              <span
                className="position-absolute top-50 start-0 translate-middle-y ms-3 text-muted d-inline-flex align-items-center"
                style={{ pointerEvents: 'none' }}
              >
                <NavIcon name="search" size={15} />
              </span>
              <input
                type="text"
                className="form-control rounded-pill border bg-white text-dark"
                placeholder="Search batches, worksheets, classes, teachers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ height: '38px', paddingLeft: '34px', fontSize: '0.86rem' }}
              />
            </div>

            {!currentUser ? (
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setShowAuthModal((v) => !v);
                }}
                className="btn btn-light border rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0"
                style={{ width: '38px', height: '38px', padding: 0 }}
                title="Login"
              >
                <NavIcon name="profile" size={18} />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setShowProfile((v) => !v);
                }}
                className="btn p-0 border-0 rounded-circle overflow-hidden flex-shrink-0"
                style={{ width: '38px', height: '38px' }}
                title={currentUser.fullName}
              >
                <img
                  src={currentUser.photoURL || DEFAULT_AVATAR}
                  alt={currentUser.fullName}
                  width="38"
                  height="38"
                  className="w-100 h-100 object-fit-cover"
                />
              </button>
            )}
          </div>

          {menuOpen && (
            <div className="kb-dropdown-panel" role="menu">
              <div className="px-2 py-1 border-bottom mb-1 d-flex justify-content-between align-items-center">
                <div style={{ minWidth: 0 }}>
                  <div className="fw-bold small text-truncate">
                    {currentUser ? currentUser.fullName : 'Knowledge Base'}
                  </div>
                  <div className="text-muted text-truncate" style={{ fontSize: '11px' }}>
                    {currentUser ? currentUser.email : 'Student & Teacher Hub'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  className="btn-close"
                  style={{ fontSize: '10px' }}
                  aria-label="Close Menu"
                />
              </div>

              <button
                type="button"
                role="menuitem"
                onClick={() => navigateFromMenu('/')}
                className="kb-drop-item"
              >
                <span>🏠 Home</span>
                <span className="text-muted">›</span>
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => navigateFromMenu('/dream-project')}
                className="kb-drop-item"
              >
                <span>🚀 Knowledge Base Hub</span>
                <span className="text-muted">›</span>
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  scrollToWorksheets();
                }}
                className="kb-drop-item"
              >
                <span>📝 Worksheets ({visibleWorksheets.length})</span>
                <span className="text-muted">›</span>
              </button>

              {currentUser ? (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    setShowProfile(true);
                  }}
                  className="kb-drop-item"
                >
                  <span>👤 My Profile</span>
                  <span className="text-muted">›</span>
                </button>
              ) : (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    setShowAuthModal(true);
                  }}
                  className="kb-drop-item"
                >
                  <span>🔐 Login / Sign Up</span>
                  <span className="text-muted">›</span>
                </button>
              )}

              {installPrompt && (
                <button type="button" role="menuitem" onClick={handleInstall} className="kb-drop-item">
                  <span>📲 Install App</span>
                  <span className="badge bg-success-subtle text-success">App</span>
                </button>
              )}

              <button
                type="button"
                role="menuitem"
                onClick={() => navigateFromMenu('/admin')}
                className="kb-drop-item"
              >
                <span>⚙️ Admin Panel</span>
                <span className="text-muted">›</span>
              </button>

              {currentUser && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    logoutUser();
                  }}
                  className="btn btn-outline-danger btn-sm w-100 rounded-pill mt-2 fw-bold"
                >
                  Logout
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <main className="container py-1" style={{ maxWidth: '900px' }}>
        <div className="kb-pill-scroll mb-3">
          {grades.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setSelectedGrade(g)}
              className={`btn btn-sm rounded-pill px-3 flex-shrink-0 ${selectedGrade === g ? 'btn-dark fw-bold' : 'btn-light border'}`}
            >
              {g === 'All' ? 'All Batches' : g}
            </button>
          ))}
        </div>

        {!currentUser && showAuthModal && (
          <div className="mb-3">
            <AuthCard onSuccess={() => setShowAuthModal(false)} onClose={() => setShowAuthModal(false)} />
          </div>
        )}

        {currentUser && showProfile && <ProfileModal onClose={() => setShowProfile(false)} />}

        <div className="kb-hero-banner text-white rounded-4 p-4 mb-3">
          <h1 className="h5 fw-bold mb-1">Knowledge Base</h1>
          <p className="small mb-3 opacity-90">Interactive Worksheets, Batches &amp; Live Sessions</p>
          <Link to="/dream-project" className="btn btn-warning btn-sm fw-bold rounded-pill px-4">
            Open Hub →
          </Link>
        </div>

        <div id="ws-list" className="row g-3 mb-4">
          {filtered.map((ws) => (
            <div className="col-md-6" key={ws.id}>
              <div className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white">
                <span className="badge bg-light text-dark border mb-2 align-self-start">{ws.grade}</span>
                <h2 className="h6 fw-bold">{ws.title}</h2>
                <p className="small text-muted">{ws.subject}</p>
                <p className="small text-secondary flex-grow-1">{ws.description}</p>
                <Link to={ws.path} className="btn kb-btn-primary btn-sm w-100 mt-2">
                  Open Worksheet →
                </Link>
              </div>
            </div>
          ))}
        </div>

        {approvedTeachers.length > 0 && (
          <div className="card border-0 shadow-sm rounded-4 p-3 bg-white mb-3">
            <h6 className="fw-bold mb-2">Teachers</h6>
            <div className="d-flex flex-column gap-2">
              {approvedTeachers.map((t) => {
                const isFollowing = Boolean(currentUser?.following && currentUser.following[t.id]);
                return (
                  <div key={t.id} className="p-2 px-3 rounded-3 border bg-light d-flex justify-content-between align-items-center">
                    <div>
                      <div className="fw-bold small">{t.fullName}</div>
                      <div className="text-muted small">{t.subject || 'Faculty'}</div>
                    </div>
                    {currentUser && currentUser.id !== t.id && (
                      <button
                        type="button"
                        onClick={() => toggleFollowTeacher(t.id)}
                        className={`btn btn-sm rounded-pill px-3 ${isFollowing ? 'btn-outline-secondary' : 'btn-outline-primary'}`}
                      >
                        {isFollowing ? 'Following' : '+ Follow'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <footer className="text-center small text-muted py-2">
          © 2026 Knowledge Base • <Link to="/admin" className="text-muted text-decoration-none">Admin Panel</Link>
        </footer>
      </main>

      <BottomBar
        onOpenProfile={() => setShowProfile(true)}
        onOpenLogin={() => setShowAuthModal(true)}
        onFocusLibrary={scrollToWorksheets}
      />
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <style>{APP_STYLES}</style>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/admin" element={<AdminPanel />} />
            <Route path="/dream-project/*" element={<DreamProject openForAll={true} />} />
            <Route path="/hub" element={<DreamProject openForAll={true} />} />
            {WORKSHEETS.map((ws) => (
              <Route key={ws.id} path={ws.path} element={<WorksheetPage ws={ws} />} />
            ))}
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}
