import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import AdminPanel from './AdminPanel';
import AuthCard from './components/AuthCard';
import ProfileModal from './components/ProfileModal';
import WorksheetPage from './components/WorksheetPage';
import * as DreamProjectMod from './dream-project/DreamProject';
import { resolveTeacherEntry } from './dream-project/services/dreamBackend';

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
    case 'brand-cap':
      return (
        <svg style={s} viewBox="0 0 24 24" fill="none">
          <rect width="24" height="24" rx="6" fill="#4f46e5" />
          <path d="M12 6.5L4.5 10.5L12 14.5L19.5 10.5L12 6.5Z" fill="#fde047" />
          <path d="M8.5 12.6V16C8.5 17.5 10.1 18.5 12 18.5C13.9 18.5 15.5 17.5 15.5 16V12.6" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'dashboard':
      return (
        <svg style={s} viewBox="0 0 24 24" fill="none">
          <path d="M12 4C7.03 4 3 8.03 3 13C3 15.4 3.94 17.58 5.47 19.2H18.53C20.06 17.58 21 15.4 21 13C21 8.03 16.97 4 12 4Z" fill="#ede9fe" stroke="#6d28d9" strokeWidth="1.8" />
          <path d="M12 13L15.8 9.2" stroke="#be185d" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="12" cy="13" r="1.8" fill="#4c1d95" />
        </svg>
      );
    case 'calendar':
      return (
        <svg style={s} viewBox="0 0 24 24" fill="none">
          <rect x="3.5" y="5.5" width="17" height="15" rx="3" fill="#ffffff" stroke="#e11d48" strokeWidth="1.8" />
          <path d="M3.5 9.5H20.5" stroke="#e11d48" strokeWidth="1.8" />
          <rect x="3.5" y="5.5" width="17" height="4" rx="2" fill="#fb7185" />
        </svg>
      );
    case 'live-cam':
      return (
        <svg style={s} viewBox="0 0 24 24" fill="none">
          <rect x="3" y="6.5" width="12.5" height="11" rx="2.5" fill="#ef4444" />
          <path d="M16 10.2L21 7.5V16.5L16 13.8V10.2Z" fill="#dc2626" />
        </svg>
      );
    case 'puzzle':
      return (
        <svg style={s} viewBox="0 0 24 24" fill="none">
          <path d="M6 5H10.5C10.5 3.6 11.6 2.5 13 2.5C14.4 2.5 15.5 3.6 15.5 5H19V9.5C20.4 9.5 21.5 10.6 21.5 12C21.5 13.4 20.4 14.5 19 14.5V19H14.5C14.5 17.6 13.4 16.5 12 16.5C10.6 16.5 9.5 17.6 9.5 19H6V5Z" fill="#2563eb" />
        </svg>
      );
    case 'pdf':
      return (
        <svg style={s} viewBox="0 0 24 24" fill="none">
          <path d="M6 3.5H14.5L18.5 7.5V20.5H6V3.5Z" fill="#ef4444" />
          <text x="12" y="15.5" textAnchor="middle" fill="#ffffff" fontSize="6.2" fontWeight="800">PDF</text>
        </svg>
      );
    case 'book-amber':
      return (
        <svg style={s} viewBox="0 0 24 24" fill="none">
          <path d="M5.5 4.5C5.5 3.67 6.17 3 7 3H18.5V20.5H7C6.17 20.5 5.5 19.83 5.5 19V4.5Z" fill="#f59e0b" />
          <path d="M8 3V20.5" stroke="#b45309" strokeWidth="1.8" />
        </svg>
      );
    case 'library-bars':
      return (
        <svg style={s} viewBox="0 0 24 24" fill="none">
          <rect x="4" y="5" width="3.5" height="14" rx="1" fill="#ef4444" />
          <rect x="9" y="4" width="3.5" height="15" rx="1" fill="#10b981" />
          <rect x="14" y="6" width="3.5" height="13" rx="1" fill="#3b82f6" />
        </svg>
      );
    case 'check-green':
      return (
        <svg style={s} viewBox="0 0 24 24" fill="none">
          <rect x="4.5" y="3.5" width="15" height="17" rx="3" fill="#22c55e" />
          <path d="M8.5 12.2L11 14.7L15.8 9.8" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'leaderboard':
      return (
        <svg style={s} viewBox="0 0 24 24" fill="none">
          <rect x="4" y="13" width="4.5" height="7" rx="1.2" fill="#3b82f6" />
          <rect x="9.75" y="9" width="4.5" height="11" rx="1.2" fill="#8b5cf6" />
          <rect x="15.5" y="15" width="4.5" height="5" rx="1.2" fill="#ec4899" />
        </svg>
      );
    case 'task':
      return (
        <svg style={s} viewBox="0 0 24 24" fill="none">
          <rect x="4.5" y="3.5" width="15" height="17" rx="3" fill="#ecfeff" stroke="#0891b2" strokeWidth="1.8" />
          <path d="M8 9H16M8 13H16M8 17H13" stroke="#0e7490" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'chat':
      return (
        <svg style={s} viewBox="0 0 24 24" fill="none">
          <path d="M12 3.5C7.3 3.5 3.5 7 3.5 11.3C3.5 13.1 4.2 14.8 5.4 16.1L4.2 20.2L8.5 19C9.6 19.4 10.8 19.6 12 19.6C16.7 19.6 20.5 16.1 20.5 11.3C20.5 7 16.7 3.5 12 3.5Z" fill="#22c55e" />
        </svg>
      );
    case 'doubt':
      return (
        <svg style={s} viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="8.5" fill="#a855f7" />
          <text x="12" y="15.8" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="800">?</text>
        </svg>
      );
    case 'studio':
      return (
        <svg style={s} viewBox="0 0 24 24" fill="none">
          <rect x="2.5" y="6.5" width="19" height="11" rx="5.5" fill="#d1fae5" stroke="#10b981" strokeWidth="1.6" />
          <circle cx="8" cy="12" r="3.4" fill="#10b981" />
        </svg>
      );
    case 'bookmark':
      return (
        <svg style={s} viewBox="0 0 24 24" fill="none">
          <path d="M6.5 4.5C6.5 3.67 7.17 3 8 3H16C16.83 3 17.5 3.67 17.5 4.5V20.5L12 17L6.5 20.5V4.5Z" fill="#4f46e5" />
        </svg>
      );
    case 'cloud':
      return (
        <svg style={s} viewBox="0 0 24 24" fill="none">
          <path d="M7.5 18.5H17.5C19.7 18.5 21.5 16.7 21.5 14.5C21.5 12.4 19.9 10.7 17.8 10.5C17.1 7.6 14.5 5.5 11.4 5.5C7.8 5.5 4.9 8.4 4.9 12C4.9 12.2 4.9 12.4 5 12.6C3.5 13.2 2.5 14.6 2.5 16.3C2.5 17.5 3.5 18.5 4.7 18.5H7.5Z" fill="#0ea5e9" />
        </svg>
      );
    case 'help':
      return (
        <svg style={s} viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="8.5" fill="#db2777" />
          <text x="12" y="15.8" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="800">?</text>
        </svg>
      );
    case 'settings':
      return (
        <svg style={s} viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="3.2" fill="#64748b" />
          <path d="M12 3.5V6M12 18V20.5M3.5 12H6M18 12H20.5M6 6L7.8 7.8M16.2 16.2L18 18M18 6L16.2 7.8M7.8 16.2L6 18" stroke="#64748b" strokeWidth="2.2" strokeLinecap="round" />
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

const LEFT_DRAWER_SECTIONS = [
  {
    heading: 'ACADEMIC & STUDY',
    items: [
      { id: 'dashboard', icon: 'dashboard', label: 'My Dashboard', action: 'home' },
      { id: 'batches', icon: 'calendar', label: 'My Batches & Schedule', pill: 'Live soon', pillClass: 'bg-danger-subtle text-danger', route: '/dream-project' },
      { id: 'live-quiz', icon: 'live-cam', label: 'Live Classes & Quizzes', pill: 'LIVE', pillClass: 'bg-danger text-white', intent: 'live' },
      { id: 'interactive-ws', icon: 'puzzle', label: 'Interactive Worksheets', trail: '✨', action: 'worksheets' },
      { id: 'pdf-ws', icon: 'pdf', label: 'PDF Worksheets & Tests', trail: '⬇️', action: 'worksheets' },
      { id: 'notes', icon: 'book-amber', label: 'Notes & Reference Material', action: 'worksheets' },
      { id: 'open-lib', icon: 'library-bars', label: 'Open Library (All Subjects)', route: '/dream-project?tab=worksheets' }
    ]
  },
  {
    heading: 'MY PROGRESS & SUBMISSIONS',
    items: [
      { id: 'submitted', icon: 'check-green', label: 'Submitted Answers & Checked Work', pill: '2 New', pillClass: 'bg-warning-subtle text-dark', action: 'profile_or_login' },
      { id: 'leaderboard', icon: 'leaderboard', label: 'Leaderboard & Stats', route: '/dream-project' },
      { id: 'routine', icon: 'task', label: 'Routine Tasks & Homework', route: '/dream-project' }
    ]
  },
  {
    heading: 'CONNECT & INTERACT',
    items: [
      { id: 'chat', icon: 'chat', label: 'Inbox & Teacher Chat', pill: '1', pillClass: 'bg-danger text-white', route: '/dream-project' },
      { id: 'doubt', icon: 'doubt', label: 'Doubt Room', trail: '📹', route: '/dream-project' }
    ]
  },
  {
    heading: 'TEACHER CORNER',
    items: [
      { id: 'teacher-studio', icon: 'studio', label: 'Teacher Studio (Switch View)', sub: 'Create Batch & Go Live', intent: 'studio' }
    ]
  },
  {
    heading: 'MORE',
    items: [
      { id: 'saved', icon: 'bookmark', label: 'Bookmark / Saved', action: 'worksheets' },
      { id: 'downloads', icon: 'cloud', label: 'Offline Downloads', action: 'worksheets' },
      { id: 'help', icon: 'help', label: 'Help & Support', route: '/dream-project' },
      { id: 'settings', icon: 'settings', label: 'Settings & Logout', action: 'profile_or_login' }
    ]
  }
];

const APP_STYLES = `
  body { background-color: #f8fafc; padding-bottom: 76px; }
  .kb-top-bar { background: #ffffff; border-bottom: 1px solid #e2e8f0; position: sticky; top: 0; z-index: 1035; }
  .kb-hero-banner { background: linear-gradient(125deg, #3b0764 0%, #701a75 48%, #c2410c 100%); }
  .kb-btn-primary {
    background: linear-gradient(135deg, #581c87 0%, #be185d 100%);
    border: none; color: #fff; border-radius: 12px; padding: 10px 16px; font-weight: 700;
  }
  .kb-pill-scroll { display: flex; gap: 8px; overflow-x: auto; scrollbar-width: none; }
  .kb-pill-scroll::-webkit-scrollbar { display: none; }
  .kb-drawer-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.35);
    z-index: 1040;
  }
  .kb-left-drawer {
    position: fixed;
    top: 0;
    left: 0;
    bottom: 0;
    width: 84vw;
    max-width: 340px;
    background: #ffffff;
    z-index: 1050;
    box-shadow: 8px 0 28px rgba(15, 23, 42, 0.2);
    overflow-y: auto;
    padding: 14px;
  }
  .kb-drop-item {
    width: 100%;
    border: none;
    background: transparent;
    border-radius: 10px;
    padding: 8px 10px;
    text-align: left;
    font-size: 0.86rem;
    font-weight: 600;
    color: #1e293b;
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 8px;
    line-height: 1.25;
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

function useIntentNavigator() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  return (intent) => {
    const isAdminVerified =
      typeof sessionStorage !== 'undefined' &&
      sessionStorage.getItem('kb_admin_verified') === 'true';
    const decision = resolveTeacherEntry({
      user: currentUser,
      intent,
      isAdminVerified
    });

    if (decision.target === 'teacher_panel') {
      navigate(`/dream-project?tab=teacher&section=${decision.section}`);
      return;
    }
    if (decision.target === 'live_room') {
      navigate('/dream-project?tab=live');
      return;
    }
    if (decision.reason === 'blocked') {
      navigate('/');
      return;
    }
    navigate('/dream-project?tab=student');
  };
}

function LeftDrawerMenu({
  open,
  onClose,
  onNavigateRoute,
  onFocusWorksheets,
  onOpenProfile,
  onOpenLogin,
  installPrompt,
  onInstall
}) {
  const { currentUser, logoutUser } = useAuth();
  const handleIntent = useIntentNavigator();

  if (!open) return null;

  const uniqueSections = Array.from(
    new Map(LEFT_DRAWER_SECTIONS.map((sec) => [sec.heading, sec])).values()
  );

  const handleItem = (item) => {
    onClose();
    if (item.intent) {
      handleIntent(item.intent);
      return;
    }
    if (item.route) {
      onNavigateRoute(item.route);
      return;
    }
    if (item.action === 'worksheets') {
      onFocusWorksheets();
      return;
    }
    if (item.action === 'home') {
      onNavigateRoute('/');
      return;
    }
    if (item.action === 'profile_or_login') {
      if (currentUser) onOpenProfile();
      else onOpenLogin();
    }
  };

  return (
    <>
      <div className="kb-drawer-backdrop" onClick={onClose} aria-hidden="true" />
      <aside className="kb-left-drawer" role="menu" aria-label="Knowledge Base Menu">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div className="d-flex align-items-center gap-2">
            <NavIcon name="brand-cap" size={28} />
            <span className="fw-bold" style={{ fontSize: '0.98rem' }}>
              Knowledge Base
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-light btn-sm rounded-circle border"
            style={{ width: '30px', height: '30px', padding: 0 }}
            aria-label="Close Menu"
          >
            ✕
          </button>
        </div>

        <div className="p-2 px-3 rounded-4 border bg-light mb-3 d-flex justify-content-between align-items-center">
          <div className="d-flex align-items-center gap-2" style={{ minWidth: 0 }}>
            <img
              src={currentUser?.photoURL || DEFAULT_AVATAR}
              alt={currentUser?.fullName || 'Student Learner'}
              width="38"
              height="38"
              className="rounded-circle object-fit-cover border flex-shrink-0"
            />
            <div style={{ minWidth: 0 }}>
              <div className="fw-bold small text-truncate">
                {currentUser?.fullName || 'Student Learner'}
              </div>
              <div className="text-muted text-truncate" style={{ fontSize: '11px' }}>
                {currentUser?.className || 'Class 9 • NCERT & CBSE'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              onClose();
              if (currentUser) onOpenProfile();
              else onOpenLogin();
            }}
            className="btn btn-link btn-sm p-0 text-decoration-none text-muted flex-shrink-0"
            title="Profile"
          >
            ✏️
          </button>
        </div>

        {uniqueSections.map((sec) => {
          const uniqueItems = Array.from(
            new Map((sec.items || []).map((it) => [it.id, it])).values()
          );
          return (
            <div key={sec.heading} className="mb-3">
              <div
                className="text-muted fw-bold px-2 mb-1"
                style={{ fontSize: '10px', letterSpacing: '0.5px' }}
              >
                {sec.heading}
              </div>
              <div className="d-flex flex-column gap-1">
                {uniqueItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitem"
                    onClick={() => handleItem(item)}
                    className="kb-drop-item"
                  >
                    <span className="d-flex align-items-start gap-2" style={{ minWidth: 0 }}>
                      <span className="mt-1">
                        <NavIcon name={item.icon} size={17} />
                      </span>
                      <span style={{ whiteSpace: 'normal' }}>
                        <span className="d-block">{item.label}</span>
                        {item.sub && (
                          <span className="text-muted d-block" style={{ fontSize: '10.5px', fontWeight: 400 }}>
                            {item.sub}
                          </span>
                        )}
                      </span>
                    </span>
                    {item.pill && (
                      <span className={`badge rounded-pill flex-shrink-0 ${item.pillClass}`} style={{ fontSize: '10px' }}>
                        {item.pill}
                      </span>
                    )}
                    {item.trail && (
                      <span className="flex-shrink-0" style={{ fontSize: '12px' }}>
                        {item.trail}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          );
        })}

        {installPrompt && (
          <button type="button" role="menuitem" onClick={onInstall} className="kb-drop-item mb-1">
            <span>📲 Install App</span>
            <span className="badge bg-success-subtle text-success flex-shrink-0">App</span>
          </button>
        )}

        <button
          type="button"
          role="menuitem"
          onClick={() => {
            onClose();
            onNavigateRoute('/admin');
          }}
          className="kb-drop-item"
        >
          <span>⚙️ Admin Panel</span>
          <span className="text-muted flex-shrink-0">›</span>
        </button>

        {currentUser && (
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onClose();
              logoutUser();
            }}
            className="btn btn-outline-danger btn-sm w-100 rounded-pill mt-2 fw-bold"
          >
            Logout
          </button>
        )}
      </aside>
    </>
  );
}

function BottomBar({ onOpenProfile, onOpenLogin, onFocusLibrary }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser } = useAuth();
  const handleIntent = useIntentNavigator();

  const search = new URLSearchParams(location.search);
  const tabParam = search.get('tab');

  const isHome = location.pathname === '/';
  const isDream = location.pathname.startsWith('/dream-project') || location.pathname === '/hub';
  const isLive = isDream && tabParam === 'live';
  const isLibrary = isDream && tabParam === 'worksheets';
  const isBatches = isDream && !isLive && !isLibrary;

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
      active: isBatches,
      onClick: () => navigate('/dream-project')
    },
    {
      key: 'live',
      label: 'Live',
      icon: 'live',
      active: isLive,
      onClick: () => handleIntent('live')
    },
    {
      key: 'library',
      label: 'Library',
      icon: 'library',
      active: isLibrary,
      onClick: () => {
        if (!isHome) navigate('/dream-project?tab=worksheets');
        else if (onFocusLibrary) onFocusLibrary();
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
  const { currentUser, approvedTeachers, toggleFollowTeacher } = useAuth();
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

  const filtered = visibleWorksheets.filter((ws) => {
    if (selectedGrade !== 'All' && ws.grade !== selectedGrade) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return `${ws.title} ${ws.subject} ${ws.grade} ${ws.description}`.toLowerCase().includes(q);
  });

  return (
    <>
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

          <LeftDrawerMenu
            open={menuOpen}
            onClose={() => setMenuOpen(false)}
            onNavigateRoute={(path) => navigate(path)}
            onFocusWorksheets={scrollToWorksheets}
            onOpenProfile={() => setShowProfile(true)}
            onOpenLogin={() => setShowAuthModal(true)}
            installPrompt={installPrompt}
            onInstall={handleInstall}
          />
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
