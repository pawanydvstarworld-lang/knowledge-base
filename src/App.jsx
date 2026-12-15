import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import AdminPanel from './AdminPanel';
import * as DreamProjectMod from './dream-project/DreamProject';

const DreamProject = DreamProjectMod.default || DreamProjectMod.DreamProject;

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, info: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    this.setState({ error, info });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="container py-4" style={{ maxWidth: '720px' }}>
          <div className="card border-danger shadow-sm rounded-4 p-4 bg-white">
            <h5 className="fw-bold text-danger mb-2">⚠️ App Runtime Error Caught</h5>
            <p className="small text-muted mb-2">
              {String(this.state.error?.message || this.state.error || 'Unknown error')}
            </p>
            {this.state.info?.componentStack && (
              <pre
                className="bg-light p-3 rounded-3 small text-dark overflow-auto"
                style={{ maxHeight: '240px', fontSize: '11px' }}
              >
                {this.state.info.componentStack}
              </pre>
            )}
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn btn-dark btn-sm rounded-pill px-4 mt-2 fw-bold"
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

const SITE_URL = 'https://knowledge-base-eta-pink.vercel.app';
const DEFAULT_AVATAR = 'https://cdn-icons-png.flaticon.com/512/149/149071.png';
const worksheetModules = import.meta.glob('./worksheets/*.jsx', { eager: true });

const KNOWN_DETAILS = {
  Class6ScienceWs10: {
    title: 'Class 6 Science — Ws 10: Living Creatures & Their Characteristics',
    subject: 'Class 6 Science • NCERT Chapter 10 Worksheet',
    type: 'Student-Paced & Teacher-Controlled',
    grade: 'Class 6',
    topic: 'Living Creatures: Exploring their Characteristics',
    description:
      'Interactive Class 6 Science Worksheet 10 on Living Creatures (NCERT). Practice MCQs, Assertion-Reason, Diagram-based questions, and Case Study with instant feedback.',
    highlights: [
      'Characteristics of living beings: growth, movement, respiration, excretion, reproduction & response to stimuli',
      'Seed germination conditions (air, water, warmth) & plant responses (phototropism, touch-me-not)',
      'Life cycles of plants, mosquitoes, and frogs (tadpole to adult)',
      'Includes MCQs, Assertion-Reason, Diagram labeling & Case-Based questions'
    ]
  },
  Class10MathsCh5AP: {
    title: 'Class 10 Maths — Ch 5: Arithmetic Progressions (AP) Worksheet',
    subject: 'Class 10 Mathematics • 20 NCERT MCQs (nth Term & Sum)',
    type: 'Teacher-Controlled & Student-Paced',
    grade: 'Class 10',
    topic: 'Arithmetic Progressions (Chapter 5)',
    description:
      'Free Class 10 Maths Chapter 5 Arithmetic Progressions (AP) interactive worksheet with 20 board-level MCQs covering nth term (an), common difference (d), and sum of n terms (Sn).',
    highlights: [
      'Identifying an Arithmetic Progression (AP) and finding the common difference (d)',
      'Finding the nth term from the beginning and from the end: a_n = a + (n - 1)d',
      'Sum of first n terms formulas: S_n = n/2 [2a + (n - 1)d] and S_n = n/2 (a + l)',
      'CBSE & NCERT Board exam pattern 20 interactive multiple-choice questions'
    ]
  },
  SampleQuiz: {
    title: 'Sample Live Quiz — Maths & Science Interactive Demo',
    subject: 'Maths & Science • Real-Time Live Sync Practice',
    type: 'Live Sync Demo',
    grade: 'All Classes',
    topic: 'General Maths & Science Live Quiz',
    description:
      'Try a live interactive Maths & Science demo quiz on Knowledge Base with real-time classroom sync and instant score tracking.',
    highlights: [
      'Real-time teacher-controlled and student-paced quiz modes',
      'Instant answer verification and live leaderboard tracking'
    ]
  }
};

function formatFileName(slug) {
  return slug
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/([0-9]+)/g, ' $1 ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeSearchToken(token) {
  const aliases = {
    '6th': '6',
    '7th': '7',
    '8th': '8',
    '9th': '9',
    '10th': '10',
    '11th': '11',
    '12th': '12',
    math: 'math',
    maths: 'math',
    mathematics: 'math',
    sci: 'science',
    bio: 'biology',
    chem: 'chemistry',
    phy: 'physics'
  };
  return aliases[token] || token;
}

const WORKSHEETS = Object.entries(worksheetModules)
  .map(([filePath, mod]) => {
    const slug = filePath.replace('./worksheets/', '').replace('.jsx', '');
    const meta = mod.META || KNOWN_DETAILS[slug] || {};
    const fallback = KNOWN_DETAILS[slug] || {};
    const title = meta.title || fallback.title || formatFileName(slug);
    const subject = meta.subject || fallback.subject || 'Interactive Live Worksheet & Quiz';
    return {
      id: slug,
      title,
      subject,
      type: meta.type || fallback.type || 'Student-Paced & Teacher-Controlled',
      grade: meta.grade || fallback.grade || 'General',
      topic: meta.topic || fallback.topic || title,
      description:
        meta.description ||
        fallback.description ||
        `${title} — Free interactive worksheet, practice questions, and live quiz on Knowledge Base.`,
      highlights: meta.highlights || fallback.highlights || [],
      questions: mod.QUESTIONS || mod.PREVIEW_QUESTIONS || [],
      hidden: Boolean(meta.hidden),
      path: `/${slug.toLowerCase()}`,
      Component: mod.default
    };
  })
  .filter((ws) => ws.Component);

function SeoHead({ title, description, path = '/', schema = null }) {
  useEffect(() => {
    const fullUrl = `${SITE_URL}${path}`;
    document.title = title;

    const setMeta = (attr, key, value) => {
      let el = document.querySelector(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', value);
    };

    setMeta('name', 'description', description);
    setMeta('name', 'robots', 'index, follow, max-snippet:-1, max-image-preview:large');
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:url', fullUrl);
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', fullUrl);

    const existingScript = document.getElementById('kb-json-ld');
    if (existingScript) existingScript.remove();

    if (schema) {
      const script = document.createElement('script');
      script.id = 'kb-json-ld';
      script.type = 'application/ld+json';
      script.text = JSON.stringify(schema);
      document.head.appendChild(script);
    }
  }, [title, description, path, schema]);

  return null;
}

const BRAND_STYLES = `
  body {
    background-color: #f8fafc;
    padding-bottom: 76px;
  }
  .kb-top-shell {
    background: linear-gradient(180deg, #fef9c3 0%, #ffffff 100%);
    border-bottom: 1px solid #f1f5f9;
  }
  .kb-gradient-bg {
    background: linear-gradient(135deg, #3b0764 0%, #6b21a8 45%, #be185d 100%);
  }
  .kb-btn-primary {
    background: linear-gradient(135deg, #581c87 0%, #be185d 100%);
    border: none;
    color: #fff;
    border-radius: 12px;
    padding: 10px 16px;
    font-weight: 700;
    letter-spacing: 0.2px;
    box-shadow: 0 6px 16px rgba(190, 24, 93, 0.24);
    transition: transform 0.15s ease, box-shadow 0.15s ease, opacity 0.15s ease;
  }
  .kb-btn-primary:hover:not(:disabled) {
    color: #fff;
    transform: translateY(-1px);
    box-shadow: 0 8px 20px rgba(190, 24, 93, 0.34);
  }
  .kb-btn-primary:disabled {
    opacity: 0.65;
    color: #fff;
  }
  .kb-google-btn {
    background: #ffffff;
    border: 1.5px solid #e2e8f0;
    color: #1e293b;
    border-radius: 12px;
    padding: 11px 16px;
    font-weight: 700;
    box-shadow: 0 2px 8px rgba(15, 23, 42, 0.05);
    transition: all 0.15s ease;
  }
  .kb-google-btn:hover:not(:disabled) {
    background: #f8fafc;
    border-color: #cbd5e1;
    transform: translateY(-1px);
  }
  .kb-segmented {
    background: #f1f5f9;
    padding: 4px;
    border-radius: 12px;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 4px;
  }
  .kb-seg-btn {
    border: none;
    background: transparent;
    padding: 9px 12px;
    border-radius: 9px;
    font-weight: 700;
    font-size: 0.9rem;
    color: #64748b;
    transition: all 0.2s ease;
  }
  .kb-seg-btn.active {
    background: #ffffff;
    color: #6b21a8;
    box-shadow: 0 2px 8px rgba(15, 23, 42, 0.08);
  }
  .kb-input-group {
    border: 1.5px solid #e2e8f0;
    border-radius: 12px;
    overflow: hidden;
    background: #f8fafc;
    transition: border-color 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
  }
  .kb-input-group:focus-within {
    border-color: #9333ea;
    background: #ffffff;
    box-shadow: 0 0 0 3.5px rgba(147, 51, 234, 0.14);
  }
  .kb-input-group .form-control {
    border: none;
    background: transparent;
    padding: 11px 12px;
    font-size: 0.96rem;
    box-shadow: none !important;
  }
  .kb-role-card {
    border: 1.5px solid #e2e8f0;
    border-radius: 12px;
    padding: 10px 12px;
    cursor: pointer;
    background: #f8fafc;
    transition: all 0.15s ease;
    text-align: center;
  }
  .kb-role-card.selected {
    border-color: #be185d;
    background: #fdf2f8;
    color: #831843;
    box-shadow: 0 4px 12px rgba(190, 24, 93, 0.12);
  }
  .kb-ws-card {
    border: 1px solid #e2e8f0;
    border-radius: 16px;
    transition: transform 0.18s ease, box-shadow 0.18s ease;
  }
  .kb-ws-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 24px rgba(88, 28, 135, 0.1) !important;
  }
  .kb-pill-scroll {
    display: flex;
    gap: 8px;
    overflow-x: auto;
    padding-bottom: 2px;
    scrollbar-width: none;
  }
  .kb-pill-scroll::-webkit-scrollbar {
    display: none;
  }
  .kb-class-strip {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 14px;
    padding: 10px 14px;
  }
  .kb-promo-card {
    background: linear-gradient(135deg, #fffbeb 0%, #fdf2f8 100%);
    border: 1.5px solid #fbcfe8;
    border-radius: 18px;
  }
  .kb-drawer-backdrop {
    position: fixed;
    inset: 0;
    z-index: 1040;
    background: rgba(15, 23, 42, 0.35);
  }
  .kb-left-drawer {
    position: fixed;
    top: 0;
    left: 0;
    bottom: 0;
    width: 82vw;
    max-width: 320px;
    background: #ffffff;
    z-index: 1050;
    box-shadow: 8px 0 28px rgba(15, 23, 42, 0.18);
    overflow-y: auto;
  }
  .kb-drawer-item {
    border: none;
    background: transparent;
    width: 100%;
    text-align: left;
    padding: 10px 12px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    color: #1e293b;
    font-weight: 600;
    font-size: 0.9rem;
  }
  .kb-drawer-item:hover {
    background: #f8fafc;
  }
  .kb-bottom-nav {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    background: #ffffff;
    border-top: 1px solid #e2e8f0;
    z-index: 1030;
    padding: 6px 8px;
    box-shadow: 0 -4px 16px rgba(15, 23, 42, 0.06);
  }
  .kb-bottom-btn {
    border: none;
    background: transparent;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    font-size: 11px;
    font-weight: 600;
    color: #64748b;
    padding: 4px 8px;
    border-radius: 10px;
    text-decoration: none;
  }
  .kb-bottom-btn.active {
    color: #6b21a8;
    background: #f3e8ff;
    font-weight: 700;
  }
`;

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const size = 180;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function shareLink(title, path) {
  const url = `${SITE_URL}${path}`;
  if (navigator.share) {
    navigator.share({ title, text: `Practice "${title}" on Knowledge Base:`, url }).catch(() => {});
  } else if (navigator.clipboard) {
    navigator.clipboard.writeText(url);
    alert('Worksheet link copied! Share it on WhatsApp or anywhere.');
  }
}

function AuthCard({ onSuccess, onClose }) {
  const {
    pendingGoogleUser,
    setPendingGoogleUser,
    continueWithGoogle,
    completeRegistration,
    loginWithMobilePassword
  } = useAuth();

  const [mode, setMode] = useState('login');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('student');
  const [className, setClassName] = useState('');
  const [subject, setSubject] = useState('');
  const [regMobile, setRegMobile] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPass, setShowRegPass] = useState(false);

  const [errorMsg, setErrorMsg] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (pendingGoogleUser) {
      setMode('signup');
      setFullName(pendingGoogleUser.displayName || '');
    }
  }, [pendingGoogleUser]);

  const handleGoogleAction = async () => {
    setErrorMsg('');
    setBusy(true);
    try {
      const res = await continueWithGoogle();
      if (res.status === 'logged_in' && onSuccess) onSuccess();
    } catch (err) {
      setErrorMsg(err.message || 'Google authentication failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleMobileLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setBusy(true);
    try {
      await loginWithMobilePassword(mobile, password);
      if (onSuccess) onSuccess();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleSignUpSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setBusy(true);
    try {
      await completeRegistration({
        fullName,
        role,
        className,
        subject,
        mobile: regMobile,
        password: regPassword
      });
      if (onSuccess) onSuccess();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="card border-0 mx-auto overflow-hidden"
      style={{
        maxWidth: '450px',
        borderRadius: '22px',
        boxShadow: '0 20px 45px rgba(59, 7, 100, 0.14)'
      }}
    >
      <div className="kb-gradient-bg text-white p-3 position-relative text-center">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="btn btn-sm position-absolute top-0 end-0 m-2 text-white"
            style={{
              background: 'rgba(255,255,255,0.18)',
              borderRadius: '50%',
              width: '30px',
              height: '30px',
              padding: 0
            }}
          >
            ✕
          </button>
        )}
        <h6 className="fw-bold mb-0">Knowledge Base Portal</h6>
        <p className="small mb-0 opacity-75" style={{ fontSize: '12px' }}>
          {mode === 'login'
            ? 'Sign in to join live classes & attempt worksheets'
            : 'Create your verified student or teacher account'}
        </p>
      </div>

      <div className="p-4 bg-white">
        <div className="kb-segmented mb-3">
          <button
            type="button"
            className={`kb-seg-btn ${mode === 'login' ? 'active' : ''}`}
            onClick={() => {
              setMode('login');
              setErrorMsg('');
            }}
          >
            Login
          </button>
          <button
            type="button"
            className={`kb-seg-btn ${mode === 'signup' ? 'active' : ''}`}
            onClick={() => {
              setMode('signup');
              setErrorMsg('');
            }}
          >
            New Account
          </button>
        </div>

        {mode === 'login' && (
          <>
            <button
              type="button"
              disabled={busy}
              onClick={handleGoogleAction}
              className="btn kb-google-btn w-100 d-flex align-items-center justify-content-center gap-2 mb-3"
            >
              <GoogleIcon />
              <span>Continue with Google</span>
            </button>

            <div className="d-flex align-items-center gap-2 my-3">
              <hr className="flex-grow-1 m-0 text-muted" />
              <span
                className="text-muted fw-semibold"
                style={{ fontSize: '11px', letterSpacing: '0.6px' }}
              >
                OR MOBILE &amp; PASSWORD
              </span>
              <hr className="flex-grow-1 m-0 text-muted" />
            </div>

            <form onSubmit={handleMobileLogin}>
              <div className="mb-3">
                <label className="form-label small fw-bold text-secondary mb-1">
                  Mobile Number
                </label>
                <div className="input-group kb-input-group">
                  <span className="input-group-text bg-transparent border-0 text-muted fw-bold pe-1">
                    +91
                  </span>
                  <input
                    type="tel"
                    maxLength="10"
                    className="form-control"
                    placeholder="Enter 10-digit number"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-bold text-secondary mb-1">Password</label>
                <div className="input-group kb-input-group">
                  <input
                    type={showPass ? 'text' : 'password'}
                    className="form-control"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="btn border-0 text-muted px-3"
                    onClick={() => setShowPass(!showPass)}
                    tabIndex="-1"
                  >
                    {showPass ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={busy} className="btn kb-btn-primary w-100">
                {busy ? 'Signing in...' : 'Login to Knowledge Base →'}
              </button>
            </form>
          </>
        )}

        {mode === 'signup' && (
          <>
            {!pendingGoogleUser ? (
              <div className="text-center py-2">
                <div
                  className="p-3 rounded-4 mb-3 text-start"
                  style={{ background: '#fdf2f8', border: '1px solid #fbcfe8' }}
                >
                  <div className="fw-bold small text-dark mb-1">🛡️ 1-Step Gmail Verification</div>
                  <p className="text-muted mb-0" style={{ fontSize: '12.5px' }}>
                    Verify your Google account first to prevent fake registrations and save your
                    progress across devices.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleGoogleAction}
                  className="btn kb-google-btn w-100 d-flex align-items-center justify-content-center gap-2 py-3"
                >
                  <GoogleIcon />
                  <span>{busy ? 'Connecting...' : 'Verify Gmail with Google'}</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleSignUpSubmit}>
                <div
                  className="p-2 px-3 rounded-3 mb-3 d-flex justify-content-between align-items-center"
                  style={{ background: '#ecfdf5', border: '1px solid #a7f3d0' }}
                >
                  <div className="small text-success fw-semibold text-truncate pe-2">
                    ✅ {pendingGoogleUser.email}
                  </div>
                  <button
                    type="button"
                    className="btn btn-link btn-sm p-0 text-danger fw-bold text-decoration-none"
                    onClick={() => setPendingGoogleUser(null)}
                  >
                    Change
                  </button>
                </div>

                <label className="form-label small fw-bold text-secondary mb-1">
                  Select Account Type *
                </label>
                <div className="row g-2 mb-3">
                  <div className="col-6">
                    <div
                      className={`kb-role-card ${role === 'student' ? 'selected' : ''}`}
                      onClick={() => setRole('student')}
                    >
                      <div className="fs-5">🎓</div>
                      <div className="fw-bold small">Student</div>
                    </div>
                  </div>
                  <div className="col-6">
                    <div
                      className={`kb-role-card ${role === 'teacher' ? 'selected' : ''}`}
                      onClick={() => setRole('teacher')}
                    >
                      <div className="fs-5">👨‍🏫</div>
                      <div className="fw-bold small">Teacher</div>
                    </div>
                  </div>
                </div>

                <div className="mb-2">
                  <label className="form-label small fw-bold text-secondary mb-1">Full Name *</label>
                  <div className="input-group kb-input-group">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Enter your full name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                    />
                  </div>
                </div>

                {role === 'student' ? (
                  <div className="mb-2">
                    <label className="form-label small fw-bold text-secondary mb-1">Class *</label>
                    <div className="input-group kb-input-group">
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g., Class 6, Class 9, Class 10"
                        value={className}
                        onChange={(e) => setClassName(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                ) : (
                  <div className="mb-2">
                    <label className="form-label small fw-bold text-secondary mb-1">
                      Subject(s) You Teach *
                    </label>
                    <div className="input-group kb-input-group">
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g., Mathematics, Science"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                )}

                <div className="mb-2">
                  <label className="form-label small fw-bold text-secondary mb-1">
                    10-Digit Mobile Number *
                  </label>
                  <div className="input-group kb-input-group">
                    <span className="input-group-text bg-transparent border-0 text-muted fw-bold pe-1">
                      +91
                    </span>
                    <input
                      type="tel"
                      maxLength="10"
                      className="form-control"
                      placeholder="Enter 10-digit mobile"
                      value={regMobile}
                      onChange={(e) => setRegMobile(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-bold text-secondary mb-1">
                    Create Password *
                  </label>
                  <div className="input-group kb-input-group">
                    <input
                      type={showRegPass ? 'text' : 'password'}
                      className="form-control"
                      placeholder="Set a login password"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      className="btn border-0 text-muted px-3"
                      onClick={() => setShowRegPass(!showRegPass)}
                      tabIndex="-1"
                    >
                      {showRegPass ? '🙈' : '👁️'}
                    </button>
                  </div>
                </div>

                <button type="submit" disabled={busy} className="btn kb-btn-primary w-100">
                  {busy ? 'Creating Account...' : 'Complete Registration ✓'}
                </button>
              </form>
            )}
          </>
        )}

        {errorMsg && (
          <div className="alert alert-danger small py-2 mt-3 mb-0 rounded-3">⚠️ {errorMsg}</div>
        )}
      </div>
    </div>
  );
}

function ProfileModal({ onClose }) {
  const {
    currentUser,
    approvedTeachers,
    updateUserProfile,
    changeUserPassword,
    toggleFollowTeacher,
    logoutUser
  } = useAuth();

  const [editName, setEditName] = useState(currentUser?.fullName || '');
  const [editClassOrSub, setEditClassOrSub] = useState(
    currentUser?.role === 'teacher' ? currentUser?.subject || '' : currentUser?.className || ''
  );
  const [editMobile, setEditMobile] = useState(currentUser?.mobile || '');
  const [photoPreview, setPhotoPreview] = useState(currentUser?.photoURL || '');

  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [errMsg, setErrMsg] = useState('');

  if (!currentUser) return null;

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImage(file);
      setPhotoPreview(compressed);
    } catch (_) {
      setErrMsg('Could not process image. Please choose another photo.');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setErrMsg('');
    const cleanMobile = editMobile.replace(/\D/g, '');
    if (!editName.trim() || cleanMobile.length !== 10) {
      setErrMsg('Name and valid 10-digit mobile are required.');
      return;
    }
    await updateUserProfile({
      fullName: editName.trim(),
      mobile: cleanMobile,
      photoURL: photoPreview,
      ...(currentUser.role === 'teacher'
        ? { subject: editClassOrSub.trim() }
        : { className: editClassOrSub.trim() })
    });
    setStatusMsg('Profile updated successfully!');
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setErrMsg('');
    setStatusMsg('');
    try {
      await changeUserPassword(oldPass, newPass);
      setOldPass('');
      setNewPass('');
      setStatusMsg('Password changed successfully!');
    } catch (err) {
      setErrMsg(err.message);
    }
  };

  const myFollowersCount = currentUser.followers ? Object.keys(currentUser.followers).length : 0;

  return (
    <div className="card border-0 shadow-lg rounded-4 p-3 p-md-4 mb-3 bg-white">
      <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
        <h6 className="fw-bold mb-0" style={{ color: '#4c1d95' }}>
          My Profile &amp; Teachers
        </h6>
        <div className="d-flex gap-2">
          <button
            type="button"
            onClick={() => {
              logoutUser();
              onClose();
            }}
            className="btn btn-outline-danger btn-sm rounded-3 fw-semibold"
          >
            Logout
          </button>
          <button type="button" onClick={onClose} className="btn btn-light btn-sm rounded-3 border">
            ✕ Close
          </button>
        </div>
      </div>

      {statusMsg && <div className="alert alert-success py-2 small rounded-3">✅ {statusMsg}</div>}
      {errMsg && <div className="alert alert-danger py-2 small rounded-3">⚠️ {errMsg}</div>}

      <div className="row g-4">
        <div className="col-md-6">
          <form onSubmit={handleSaveProfile}>
            <div
              className="d-flex align-items-center gap-3 mb-3 p-3 rounded-4"
              style={{ background: '#f8fafc' }}
            >
              <img
                src={photoPreview || DEFAULT_AVATAR}
                alt="Profile"
                width="64"
                height="64"
                className="rounded-circle object-fit-cover border border-2 border-white shadow-sm"
              />
              <div>
                <label className="btn btn-sm btn-outline-dark fw-bold mb-1 rounded-3">
                  📷 Change Photo
                  <input type="file" accept="image/*" hidden onChange={handlePhotoUpload} />
                </label>
                <div className="small text-muted text-truncate" style={{ maxWidth: '185px' }}>
                  {currentUser.email}
                </div>
                {currentUser.role === 'teacher' && (
                  <span
                    className="badge mt-1"
                    style={{
                      background: '#fdf2f8',
                      color: '#be185d',
                      border: '1px solid #fbcfe8'
                    }}
                  >
                    👥 {myFollowersCount} Followers
                  </span>
                )}
              </div>
            </div>

            <div className="mb-2">
              <label className="form-label small fw-bold text-secondary">Full Name</label>
              <input
                type="text"
                className="form-control form-control-sm rounded-3"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
              />
            </div>
            <div className="mb-2">
              <label className="form-label small fw-bold text-secondary">
                {currentUser.role === 'teacher' ? 'Subject(s)' : 'Class'}
              </label>
              <input
                type="text"
                className="form-control form-control-sm rounded-3"
                value={editClassOrSub}
                onChange={(e) => setEditClassOrSub(e.target.value)}
              />
            </div>
            <div className="mb-3">
              <label className="form-label small fw-bold text-secondary">Mobile Number</label>
              <input
                type="tel"
                maxLength="10"
                className="form-control form-control-sm rounded-3"
                value={editMobile}
                onChange={(e) => setEditMobile(e.target.value)}
              />
            </div>
            <button type="submit" className="btn kb-btn-primary btn-sm w-100 py-2">
              Save Profile Changes
            </button>
          </form>

          <hr className="my-3" />
          <form onSubmit={handlePasswordChange}>
            <h6 className="fw-bold small text-secondary mb-2">Change Account Password</h6>
            <input
              type="password"
              className="form-control form-control-sm rounded-3 mb-2"
              placeholder="Current Password"
              value={oldPass}
              onChange={(e) => setOldPass(e.target.value)}
              required
            />
            <input
              type="password"
              className="form-control form-control-sm rounded-3 mb-2"
              placeholder="New Password"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              required
            />
            <button type="submit" className="btn btn-dark btn-sm w-100 fw-bold rounded-3 py-2">
              Update Password
            </button>
          </form>
        </div>

        <div className="col-md-6">
          <h6 className="fw-bold mb-2" style={{ color: '#4c1d95' }}>
            Your Teachers (Follow / Unfollow)
          </h6>
          {approvedTeachers.length === 0 ? (
            <p className="text-muted small">No approved teachers listed yet.</p>
          ) : (
            <div className="d-flex flex-column gap-2">
              {approvedTeachers.map((t) => {
                const isFollowing = Boolean(currentUser.following && currentUser.following[t.id]);
                const fCount = t.followers ? Object.keys(t.followers).length : 0;
                return (
                  <div
                    key={t.id}
                    className="p-2 px-3 border rounded-4 d-flex justify-content-between align-items-center bg-light"
                  >
                    <div className="d-flex align-items-center gap-2">
                      <img
                        src={t.photoURL || DEFAULT_AVATAR}
                        alt={t.fullName}
                        width="40"
                        height="40"
                        className="rounded-circle object-fit-cover border"
                      />
                      <div>
                        <div className="fw-bold small">{t.fullName}</div>
                        <div className="text-muted" style={{ fontSize: '11.5px' }}>
                          {t.subject || 'Faculty'} • {fCount} Followers
                        </div>
                      </div>
                    </div>
                    {currentUser.id !== t.id && (
                      <button
                        type="button"
                        onClick={() => toggleFollowTeacher(t.id)}
                        className={`btn btn-sm fw-bold rounded-pill px-3 ${
                          isFollowing ? 'btn-outline-secondary' : 'kb-btn-primary py-1'
                        }`}
                      >
                        {isFollowing ? 'Following ✓' : '+ Follow'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function WorksheetPage({ ws }) {
  const { loading, currentUser, logoutUser } = useAuth();
  const [showLoginBox, setShowLoginBox] = useState(false);

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Quiz',
    name: ws.title,
    description: ws.description,
    educationalLevel: ws.grade,
    about: ws.topic,
    url: `${SITE_URL}${ws.path}`,
    isAccessibleForFree: true,
    provider: {
      '@type': 'EducationalOrganization',
      name: 'Knowledge Base',
      url: SITE_URL
    }
  };

  const pageTitle = `${ws.title} — Knowledge Base`;

  if (!loading && currentUser) {
    if (currentUser.blocked) {
      return (
        <div className="container py-5 text-center" style={{ maxWidth: '480px' }}>
          <SeoHead title={pageTitle} description={ws.description} path={ws.path} schema={schema} />
          <div className="card border-0 shadow rounded-4 p-4">
            <h4 className="fw-bold text-danger">Account Blocked</h4>
            <p className="text-muted">
              Your account has been blocked by the Knowledge Base Admin. Contact your teacher for
              assistance.
            </p>
            <button
              type="button"
              onClick={logoutUser}
              className="btn btn-outline-dark btn-sm rounded-pill"
            >
              Logout
            </button>
          </div>
        </div>
      );
    }

    if (currentUser.role === 'teacher' && !currentUser.approved) {
      return (
        <div className="container py-5 text-center" style={{ maxWidth: '500px' }}>
          <SeoHead title={pageTitle} description={ws.description} path={ws.path} schema={schema} />
          <div className="card border-0 shadow rounded-4 p-4">
            <span className="badge bg-warning text-dark mx-auto mb-2 px-3 py-2 rounded-pill">
              Pending Approval
            </span>
            <h4 className="fw-bold">Teacher Verification Pending</h4>
            <p className="text-muted">
              Hello <strong>{currentUser.fullName}</strong>, your teacher account is waiting for
              Admin approval before you can conduct live worksheets.
            </p>
            <div className="d-flex justify-content-center gap-2">
              <Link to="/" className="btn kb-btn-primary btn-sm px-3">
                ← Back to Home
              </Link>
              <button
                type="button"
                onClick={logoutUser}
                className="btn btn-outline-danger btn-sm rounded-3"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      );
    }

    const WorksheetComponent = ws.Component;
    return (
      <div>
        <SeoHead title={pageTitle} description={ws.description} path={ws.path} schema={schema} />
        <div className="bg-white border-bottom py-2 px-3 shadow-sm">
          <div
            className="container d-flex justify-content-between align-items-center"
            style={{ maxWidth: '900px' }}
          >
            <div className="d-flex align-items-center gap-2">
              <img
                src={currentUser.photoURL || DEFAULT_AVATAR}
                alt={currentUser.fullName}
                width="30"
                height="30"
                className="rounded-circle object-fit-cover border"
              />
              <span className="small fw-bold">{currentUser.fullName}</span>
              <span
                className="badge rounded-pill"
                style={{ background: '#f3e8ff', color: '#6b21a8' }}
              >
                {currentUser.role === 'teacher'
                  ? `Teacher (${currentUser.subject})`
                  : currentUser.className}
              </span>
            </div>
            <div className="d-flex gap-2">
              <button
                type="button"
                onClick={() => shareLink(ws.title, ws.path)}
                className="btn btn-outline-primary btn-sm rounded-pill px-3 py-0 fw-semibold"
              >
                🔗 Share
              </button>
              <Link to="/" className="btn btn-light border btn-sm rounded-pill px-3 py-0 fw-semibold">
                Home
              </Link>
            </div>
          </div>
        </div>
        {React.createElement(WorksheetComponent, { currentUser })}
      </div>
    );
  }

  return (
    <main className="container py-3" style={{ maxWidth: '880px' }}>
      <SeoHead title={pageTitle} description={ws.description} path={ws.path} schema={schema} />

      <nav aria-label="breadcrumb" className="d-flex justify-content-between align-items-center mb-3">
        <Link to="/" className="btn btn-light border btn-sm rounded-pill px-3 fw-semibold">
          ← All Worksheets
        </Link>
        <button
          type="button"
          onClick={() => shareLink(ws.title, ws.path)}
          className="btn btn-outline-dark btn-sm rounded-pill px-3 fw-semibold"
        >
          🔗 Share Worksheet
        </button>
      </nav>

      <article className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4 bg-white">
        <div className="kb-gradient-bg text-white p-3 p-md-4">
          <div className="d-flex flex-wrap gap-2 mb-2">
            <span className="badge bg-warning text-dark rounded-pill px-3">{ws.grade}</span>
            <span className="badge bg-light text-dark rounded-pill px-3">{ws.type}</span>
          </div>
          <h1 className="h4 fw-bold mb-1">{ws.title}</h1>
          <p className="mb-0 small opacity-75">{ws.subject}</p>
        </div>

        <div className="p-3 p-md-4">
          <p className="text-secondary small mb-3">{ws.description}</p>

          {ws.highlights.length > 0 && (
            <div
              className="p-3 rounded-4 mb-3"
              style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}
            >
              <h2 className="h6 fw-bold mb-2" style={{ color: '#4c1d95' }}>
                📚 Key Concepts &amp; Topics Covered
              </h2>
              <ul className="mb-0 small text-secondary ps-3">
                {ws.highlights.map((item, idx) => (
                  <li key={idx} className="mb-1">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div
            className="p-3 rounded-4 text-center mb-3"
            style={{ background: '#fdf2f8', border: '1.5px solid #fbcfe8' }}
          >
            <h2 className="h6 fw-bold mb-1" style={{ color: '#831843' }}>
              Attempt Interactive Worksheet &amp; Check Live Score
            </h2>
            <p className="small text-muted mb-3">
              Sign in with 1-Tap Google or Mobile Number to solve questions interactively and join
              live classes.
            </p>
            <button
              type="button"
              onClick={() => setShowLoginBox(!showLoginBox)}
              className="btn kb-btn-primary px-4"
            >
              {showLoginBox ? 'Hide Login Box ▲' : '🚀 Start Interactive Worksheet (Free Login) →'}
            </button>
          </div>

          {showLoginBox && (
            <div className="mt-3">
              <AuthCard onClose={() => setShowLoginBox(false)} />
            </div>
          )}

          {ws.questions.length > 0 && (
            <section className="mt-4 pt-3 border-top">
              <h2 className="h6 fw-bold mb-3" style={{ color: '#1e1b4b' }}>
                Worksheet Questions Preview ({ws.questions.length} Questions)
              </h2>
              <div className="d-flex flex-column gap-2">
                {ws.questions.map((item, idx) => (
                  <div key={idx} className="p-3 border rounded-4 bg-light">
                    <div className="fw-bold small mb-2">
                      Q{idx + 1}. {item.q || item.question}
                    </div>
                    {Array.isArray(item.options) && (
                      <div className="row g-2 small text-muted">
                        {item.options.map((opt, oIdx) => (
                          <div className="col-sm-6" key={oIdx}>
                            ({String.fromCharCode(65 + oIdx)}) {opt}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>
    </main>
  );
}

function LeftDrawerMenu({
  open,
  onClose,
  installPrompt,
  onInstallClick,
  onOpenProfile,
  onOpenLogin,
  onFocusSearch
}) {
  const navigate = useNavigate();
  const { currentUser, logoutUser } = useAuth();

  if (!open) return null;

  const go = (path) => {
    onClose();
    navigate(path);
  };

  return (
    <>
      <div className="kb-drawer-backdrop" onClick={onClose} />
      <aside className="kb-left-drawer p-3" aria-label="Knowledge Base Navigation Drawer">
        <div className="d-flex justify-content-between align-items-start pb-3 mb-3 border-bottom">
          <div className="d-flex align-items-center gap-2">
            <img
              src={currentUser?.photoURL || DEFAULT_AVATAR}
              alt={currentUser?.fullName || 'Guest Learner'}
              width="48"
              height="48"
              className="rounded-circle object-fit-cover border shadow-sm"
            />
            <div>
              <div className="fw-bold text-dark" style={{ fontSize: '0.98rem', lineHeight: 1.2 }}>
                {currentUser?.fullName || 'Learner'}
              </div>
              <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                {currentUser?.className || 'Knowledge Base'}
              </div>
              {currentUser ? (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenProfile();
                  }}
                  className="btn btn-link p-0 small fw-semibold text-decoration-none"
                  style={{ color: '#6b21a8', fontSize: '0.78rem' }}
                >
                  View profile ›
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenLogin();
                  }}
                  className="btn btn-link p-0 small fw-semibold text-decoration-none"
                  style={{ color: '#be185d', fontSize: '0.78rem' }}
                >
                  Sign in to sync ›
                </button>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Menu"
            className="btn btn-light btn-sm rounded-circle border"
            style={{ width: '30px', height: '30px', padding: 0 }}
          >
            ✕
          </button>
        </div>

        <div className="text-muted fw-bold px-2 mb-1" style={{ fontSize: '10.5px', letterSpacing: '0.5px' }}>
          ACADEMIC &amp; STUDY
        </div>
        <div className="d-flex flex-column gap-1 mb-3">
          <button type="button" onClick={() => go('/')} className="kb-drawer-item">
            <span>🏠 Home &amp; Batches</span>
            <span className="text-muted small">›</span>
          </button>

          <button type="button" onClick={() => go('/dream-project')} className="kb-drawer-item">
            <span>🚀 Knowledge Base Hub</span>
            <span className="badge rounded-pill bg-primary-subtle text-primary">Open</span>
          </button>

          <button type="button" onClick={() => go('/dream-project')} className="kb-drawer-item">
            <span>🔴 Live Classes &amp; Quizzes</span>
            <span className="badge rounded-pill bg-danger-subtle text-danger">LIVE</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onFocusSearch();
            }}
            className="kb-drawer-item"
          >
            <span>📝 Interactive Worksheets</span>
            <span className="text-muted small">›</span>
          </button>
        </div>

        <div className="text-muted fw-bold px-2 mb-1" style={{ fontSize: '10.5px', letterSpacing: '0.5px' }}>
          ACCOUNT &amp; MORE
        </div>
        <div className="d-flex flex-column gap-1">
          {currentUser ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenProfile();
              }}
              className="kb-drawer-item"
            >
              <span>👤 My Profile &amp; Teachers</span>
              <span className="text-muted small">›</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenLogin();
              }}
              className="kb-drawer-item"
            >
              <span>🔐 Student / Teacher Login</span>
              <span className="text-muted small">›</span>
            </button>
          )}

          {installPrompt && (
            <button type="button" onClick={onInstallClick} className="kb-drawer-item">
              <span>📲 Install Android App</span>
              <span className="badge rounded-pill bg-success-subtle text-success">App</span>
            </button>
          )}

          <button type="button" onClick={() => go('/admin')} className="kb-drawer-item">
            <span>⚙️ Admin Control Panel</span>
            <span className="text-muted small">›</span>
          </button>
        </div>

        {currentUser && (
          <div className="mt-3 pt-3 border-top">
            <button
              type="button"
              onClick={() => {
                onClose();
                logoutUser();
              }}
              className="btn btn-outline-danger btn-sm w-100 rounded-pill fw-bold"
            >
              Logout Account
            </button>
          </div>
        )}
      </aside>
    </>
  );
}

function BottomNavBar({ onOpenProfile, onOpenLogin }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser } = useAuth();

  const isHome = location.pathname === '/';
  const isDream = location.pathname.startsWith('/dream-project') || location.pathname === '/hub';

  return (
    <nav className="kb-bottom-nav" aria-label="Bottom Navigation">
      <div
        className="container d-flex justify-content-around align-items-center"
        style={{ maxWidth: '640px' }}
      >
        <Link to="/" className={`kb-bottom-btn ${isHome ? 'active' : ''}`}>
          <span style={{ fontSize: '16px' }}>🏠</span>
          <span>Home</span>
        </Link>

        <Link to="/dream-project" className={`kb-bottom-btn ${isDream ? 'active' : ''}`}>
          <span style={{ fontSize: '16px' }}>🚀</span>
          <span>Hub</span>
        </Link>

        <button
          type="button"
          onClick={() => navigate('/dream-project')}
          className="kb-bottom-btn"
        >
          <span style={{ fontSize: '16px' }}>🔴</span>
          <span>Live</span>
        </button>

        <button
          type="button"
          onClick={() => (currentUser ? onOpenProfile() : onOpenLogin())}
          className="kb-bottom-btn"
        >
          <span style={{ fontSize: '16px' }}>{currentUser ? '👤' : '🔐'}</span>
          <span>{currentUser ? 'Profile' : 'Login'}</span>
        </button>
      </div>
    </nav>
  );
}

function HomePage() {
  const navigate = useNavigate();
  const { currentUser, approvedTeachers, toggleFollowTeacher } = useAuth();
  const [installPrompt, setInstallPrompt] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGrade, setSelectedGrade] = useState('All');

  const visibleWorksheets = WORKSHEETS.filter((ws) => !ws.hidden);

  const gradeOptions = [
    'All',
    ...Array.from(new Set(visibleWorksheets.map((ws) => ws.grade).filter(Boolean)))
  ];

  const activeClassLabel =
    selectedGrade !== 'All'
      ? `${selectedGrade} • NCERT & CBSE`
      : currentUser?.className
        ? `${currentUser.className} • NCERT & CBSE`
        : 'Class 10 - CBSE Board';

  const filteredWorksheets = visibleWorksheets.filter((ws) => {
    if (selectedGrade !== 'All' && ws.grade !== selectedGrade) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;

    const haystack = [ws.title, ws.subject, ws.grade, ws.topic, ws.type, ws.description]
      .join(' ')
      .toLowerCase();

    return q
      .split(/\s+/)
      .map(normalizeSearchToken)
      .every((token) => haystack.includes(token));
  });

  const featuredWorksheet = filteredWorksheets[0] || visibleWorksheets[0] || null;

  const homeSchema = {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: 'Knowledge Base',
    url: SITE_URL,
    logo: `${SITE_URL}/assets/icon-512.png`,
    description:
      'Interactive learning hub offering free NCERT & CBSE live worksheets, quizzes, and real-time classroom sessions for students worldwide.'
  };

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallClick = async () => {
    setDrawerOpen(false);
    if (!installPrompt) return;
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') setInstallPrompt(null);
  };

  const cycleClassFilter = () => {
    if (gradeOptions.length <= 1) return;
    const currentIdx = gradeOptions.indexOf(selectedGrade);
    const nextGrade = gradeOptions[(currentIdx + 1) % gradeOptions.length];
    setSelectedGrade(nextGrade);
  };

  const scrollToWorksheets = () => {
    setSelectedGrade('All');
    setSearchQuery('');
    const el = document.getElementById('ws-heading');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
    else navigate('/');
  };

  return (
    <>
      <LeftDrawerMenu
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        installPrompt={installPrompt}
        onInstallClick={handleInstallClick}
        onOpenProfile={() => setShowProfile(true)}
        onOpenLogin={() => setShowAuthModal(true)}
        onFocusSearch={scrollToWorksheets}
      />

      <div className="kb-top-shell pt-2 pb-3 mb-3">
        <div className="container" style={{ maxWidth: '920px' }}>
          <header className="d-flex align-items-center gap-2">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-expanded={drawerOpen}
              aria-label="Open Knowledge Base Drawer"
              className="btn btn-light border rounded-3 px-2 py-2 fw-bold flex-shrink-0 shadow-sm"
              style={{ lineHeight: 1, fontSize: '1rem' }}
            >
              ☰
            </button>

            <div className="position-relative flex-grow-1">
              <input
                type="text"
                className="form-control rounded-pill ps-3 pe-5 bg-white border shadow-sm"
                placeholder="🔍 Search batches, worksheets, classes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ height: '40px', fontSize: '0.88rem' }}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="btn btn-link btn-sm text-muted position-absolute top-50 end-0 translate-middle-y text-decoration-none pe-3"
                  aria-label="Clear search"
                >
                  ✕
                </button>
              )}
            </div>

            {!currentUser ? (
              <button
                type="button"
                onClick={() => setShowAuthModal(!showAuthModal)}
                className="btn kb-btn-primary btn-sm rounded-pill px-3 py-2 flex-shrink-0"
                style={{ fontSize: '0.78rem' }}
              >
                🔐 Login
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowProfile(!showProfile)}
                className="btn btn-light border btn-sm fw-bold d-flex align-items-center gap-1 rounded-pill px-2 py-1 shadow-sm flex-shrink-0"
                style={{ fontSize: '0.78rem', background: '#ffffff' }}
              >
                <img
                  src={currentUser.photoURL || DEFAULT_AVATAR}
                  alt={currentUser.fullName}
                  width="24"
                  height="24"
                  className="rounded-circle object-fit-cover"
                />
                <span className="d-none d-sm-inline">{currentUser.fullName.split(' ')[0]}</span>
              </button>
            )}
          </header>
        </div>
      </div>

      <main className="container py-1" style={{ maxWidth: '920px' }}>
        <SeoHead
          title="Knowledge Base — Interactive Live Worksheets, NCERT Quizzes & Classes"
          description="Practice free interactive Maths & Science worksheets, Class 6 to Class 10 NCERT MCQs, and live classroom quizzes on Knowledge Base."
          path="/"
          schema={homeSchema}
        />

        <section className="kb-class-strip d-flex justify-content-between align-items-center mb-3 shadow-sm">
          <div className="d-flex align-items-center gap-2">
            <span
              className="badge rounded-pill px-2 py-1"
              style={{ background: '#f3e8ff', color: '#6b21a8' }}
            >
              🎯 Target
            </span>
            <span className="fw-bold small text-dark">{activeClassLabel}</span>
          </div>
          <button
            type="button"
            onClick={cycleClassFilter}
            className="btn btn-link btn-sm p-0 fw-bold text-decoration-none"
            style={{ color: '#6b21a8', fontSize: '0.8rem' }}
          >
            (Change) ↻
          </button>
        </section>

        <section className="mb-3">
          <div className="d-flex align-items-center justify-content-between gap-2">
            <div className="kb-pill-scroll">
              {gradeOptions.map((grade) => {
                const isSelected = selectedGrade === grade;
                return (
                  <button
                    key={grade}
                    type="button"
                    onClick={() => setSelectedGrade(grade)}
                    className={`btn btn-sm rounded-pill px-3 py-1 flex-shrink-0 ${
                      isSelected ? 'btn-dark fw-bold' : 'btn-light border text-secondary'
                    }`}
                    style={{ fontSize: '12px', background: isSelected ? undefined : '#ffffff' }}
                  >
                    {grade === 'All' ? 'All Batches' : grade}
                  </button>
                );
              })}
            </div>
            <span
              className="badge rounded-pill text-bg-light border text-secondary flex-shrink-0"
              style={{ fontSize: '11px' }}
            >
              {filteredWorksheets.length} found
            </span>
          </div>
        </section>

        {!currentUser && showAuthModal && (
          <div className="mb-3">
            <AuthCard
              onSuccess={() => setShowAuthModal(false)}
              onClose={() => setShowAuthModal(false)}
            />
          </div>
        )}

        {currentUser && showProfile && <ProfileModal onClose={() => setShowProfile(false)} />}

        <section className="kb-gradient-bg text-white rounded-4 p-3 p-md-4 mb-3 shadow-sm">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div>
              <span className="badge bg-warning text-dark rounded-pill px-3 mb-2">
                ● LIVE CLASS &amp; QUIZZES
              </span>
              <h1 className="h5 fw-bold mb-1">Interactive Worksheets &amp; Live Quizzes</h1>
              <p className="small mb-0 opacity-75">
                Instant feedback, board-pattern MCQs &amp; real-time classroom practice.
              </p>
            </div>
            <Link to="/dream-project" className="btn btn-warning btn-sm fw-bold rounded-pill px-3 py-2">
              Join Live &amp; Quiz →
            </Link>
          </div>
        </section>

        {featuredWorksheet && (
          <section className="kb-promo-card p-3 p-md-4 mb-4 shadow-sm">
            <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3">
              <div>
                <div
                  className="fw-bold small text-uppercase mb-1"
                  style={{ color: '#be185d', letterSpacing: '0.5px' }}
                >
                  🔥 Featured Practice Set • {featuredWorksheet.grade}
                </div>
                <h2 className="h6 fw-bold text-dark mb-1">{featuredWorksheet.title}</h2>
                <p className="small text-secondary mb-0">{featuredWorksheet.subject}</p>
              </div>
              <Link
                to={featuredWorksheet.path}
                className="btn btn-dark btn-sm fw-bold rounded-pill px-4 py-2 flex-shrink-0"
              >
                ATTEMPT FREE!
              </Link>
            </div>
          </section>
        )}

        <section aria-labelledby="ws-heading">
          <div className="d-flex justify-content-between align-items-center mb-2 px-1">
            <h2 id="ws-heading" className="h6 fw-bold mb-0" style={{ color: '#1e1b4b' }}>
              ✨ Popular Interactive Worksheets
            </h2>
            {(searchQuery || selectedGrade !== 'All') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedGrade('All');
                }}
                className="btn btn-link btn-sm p-0 text-decoration-none fw-semibold"
                style={{ fontSize: '12px', color: '#be185d' }}
              >
                Reset Filters
              </button>
            )}
          </div>

          {filteredWorksheets.length === 0 ? (
            <div className="card border-0 shadow-sm rounded-4 p-4 text-center bg-white mb-4">
              <div className="fs-2 mb-1">🔎</div>
              <h6 className="fw-bold mb-1">No matching worksheets found</h6>
              <p className="small text-muted mb-2">
                Try a different keyword or switch back to <strong>All Batches</strong>.
              </p>
              <div>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedGrade('All');
                  }}
                  className="btn btn-outline-primary btn-sm rounded-pill px-3 fw-semibold"
                >
                  Show All Worksheets
                </button>
              </div>
            </div>
          ) : (
            <div className="row g-3 mb-4">
              {filteredWorksheets.map((ws) => (
                <div className="col-md-6" key={ws.id}>
                  <article className="card kb-ws-card shadow-sm h-100 p-3 bg-white">
                    <div className="card-body p-1 d-flex flex-column justify-content-between">
                      <div>
                        <div className="d-flex justify-content-between align-items-center gap-2 mb-2">
                          <div className="d-flex flex-wrap gap-1">
                            <span
                              className="badge rounded-pill px-2 py-1"
                              style={{ background: '#f3e8ff', color: '#6b21a8', fontSize: '11px' }}
                            >
                              {ws.grade}
                            </span>
                            <span
                              className="badge rounded-pill bg-light text-secondary border px-2 py-1"
                              style={{ fontSize: '10.5px' }}
                            >
                              {ws.type}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => shareLink(ws.title, ws.path)}
                            className="btn btn-link btn-sm text-muted p-0 text-decoration-none flex-shrink-0"
                            title="Share Worksheet Link"
                            style={{ fontSize: '12px' }}
                          >
                            🔗 Share
                          </button>
                        </div>
                        <h3 className="h6 fw-bold text-dark mb-1">{ws.title}</h3>
                        <p className="text-muted mb-1" style={{ fontSize: '12px' }}>
                          {ws.subject}
                        </p>
                        <p className="text-secondary mb-0" style={{ fontSize: '12.5px' }}>
                          {ws.description}
                        </p>
                      </div>
                      <Link to={ws.path} className="btn kb-btn-primary btn-sm w-100 mt-3 py-2">
                        Open Worksheet →
                      </Link>
                    </div>
                  </article>
                </div>
              ))}
            </div>
          )}
        </section>

        {approvedTeachers.length > 0 && (
          <section className="card border-0 shadow-sm rounded-4 p-3 p-md-4 mb-3 bg-white">
            <h2 className="h6 fw-bold mb-3" style={{ color: '#1e1b4b' }}>
              👨‍🏫 Our Faculty &amp; Teachers
            </h2>
            <div className="row g-2">
              {approvedTeachers.map((t) => {
                const isFollowing = Boolean(currentUser?.following && currentUser.following[t.id]);
                const fCount = t.followers ? Object.keys(t.followers).length : 0;
                return (
                  <div className="col-md-6" key={t.id}>
                    <div className="p-2 px-3 border rounded-4 d-flex justify-content-between align-items-center bg-light">
                      <div className="d-flex align-items-center gap-2">
                        <img
                          src={t.photoURL || DEFAULT_AVATAR}
                          alt={t.fullName}
                          width="40"
                          height="40"
                          className="rounded-circle object-fit-cover border"
                        />
                        <div>
                          <div className="fw-bold small">{t.fullName}</div>
                          <div className="text-muted" style={{ fontSize: '11.5px' }}>
                            {t.subject || 'Teacher'} • {fCount} Followers
                          </div>
                        </div>
                      </div>
                      {currentUser ? (
                        currentUser.id !== t.id && (
                          <button
                            type="button"
                            onClick={() => toggleFollowTeacher(t.id)}
                            className={`btn btn-sm fw-bold rounded-pill px-3 ${
                              isFollowing ? 'btn-outline-secondary' : 'kb-btn-primary py-1'
                            }`}
                          >
                            {isFollowing ? 'Following ✓' : '+ Follow'}
                          </button>
                        )
                      ) : (
                        <button
                          type="button"
                          onClick={() => setShowAuthModal(true)}
                          className="btn btn-outline-dark btn-sm rounded-pill px-3"
                        >
                          Login to Follow
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        <footer className="text-center py-2">
          <span className="text-muted small">© 2026 Knowledge Base • </span>
          <Link to="/admin" className="text-muted small text-decoration-none">
            Admin Panel
          </Link>
        </footer>
      </main>

      <BottomNavBar
        onOpenProfile={() => setShowProfile(true)}
        onOpenLogin={() => setShowAuthModal(true)}
      />
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <style>{BRAND_STYLES}</style>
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
