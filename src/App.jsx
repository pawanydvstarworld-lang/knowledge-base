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

const APP_STYLES = `
  body { background-color: #f8fafc; padding-bottom: 72px; }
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
`;

function BottomBar({ onOpenProfile, onOpenLogin }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser } = useAuth();
  const isHome = location.pathname === '/';
  const isHub = location.pathname.startsWith('/dream-project') || location.pathname === '/hub';

  return (
    <nav className="fixed-bottom bg-white border-top py-2" style={{ zIndex: 1030 }}>
      <div className="container d-flex justify-content-around" style={{ maxWidth: '640px' }}>
        <Link to="/" className={`btn btn-sm border-0 rounded-pill px-3 ${isHome ? 'btn-primary fw-bold' : 'btn-light'}`}>
          Home
        </Link>
        <Link to="/dream-project" className={`btn btn-sm border-0 rounded-pill px-3 ${isHub ? 'btn-primary fw-bold' : 'btn-light'}`}>
          Hub
        </Link>
        <button type="button" onClick={() => navigate('/dream-project')} className="btn btn-sm btn-light border-0 rounded-pill px-3">
          Live
        </button>
        <button
          type="button"
          onClick={() => (currentUser ? onOpenProfile() : onOpenLogin())}
          className="btn btn-sm btn-light border-0 rounded-pill px-3"
        >
          {currentUser ? 'Profile' : 'Login'}
        </button>
      </div>
    </nav>
  );
}

function HomePage() {
  const { currentUser, approvedTeachers, toggleFollowTeacher } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGrade, setSelectedGrade] = useState('All');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const visibleWorksheets = WORKSHEETS.filter((ws) => !ws.hidden);
  const grades = ['All', ...Array.from(new Set(visibleWorksheets.map((ws) => ws.grade).filter(Boolean)))];

  const filtered = visibleWorksheets.filter((ws) => {
    if (selectedGrade !== 'All' && ws.grade !== selectedGrade) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return `${ws.title} ${ws.subject} ${ws.grade} ${ws.description}`.toLowerCase().includes(q);
  });

  return (
    <>
      <main className="container py-3" style={{ maxWidth: '900px' }}>
        <div className="d-flex align-items-center gap-2 mb-3">
          <input
            type="text"
            className="form-control rounded-pill px-3 bg-white"
            placeholder="Search worksheets, classes, subjects..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {!currentUser ? (
            <button type="button" onClick={() => setShowAuthModal((v) => !v)} className="btn kb-btn-primary btn-sm rounded-pill px-3 flex-shrink-0">
              Login
            </button>
          ) : (
            <button type="button" onClick={() => setShowProfile((v) => !v)} className="btn btn-light border btn-sm rounded-pill px-2 flex-shrink-0">
              <img src={currentUser.photoURL || DEFAULT_AVATAR} alt="" width="24" height="24" className="rounded-circle" />
            </button>
          )}
        </div>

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

        <div className="row g-3 mb-4">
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

      <BottomBar onOpenProfile={() => setShowProfile(true)} onOpenLogin={() => setShowAuthModal(true)} />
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
