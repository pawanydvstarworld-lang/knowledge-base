import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import AdminPanel from './AdminPanel';
import DreamProject from './dream-project/DreamProject';

const SITE_URL = 'https://knowledge-base-eta-pink.vercel.app';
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
      grade: meta.grade || fallback.grade || 'School Level',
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

// Dynamic SEO Head Manager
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

// Custom Brand Styles matching Knowledge Base Magenta-Purple Identity
const BRAND_STYLES = `
  .kb-gradient-bg {
    background: linear-gradient(135deg, #3b0764 0%, #6b21a8 45%, #be185d 100%);
  }
  .kb-btn-primary {
    background: linear-gradient(135deg, #581c87 0%, #be185d 100%);
    border: none;
    color: #fff;
    border-radius: 12px;
    padding: 12px 18px;
    font-weight: 700;
    letter-spacing: 0.2px;
    box-shadow: 0 6px 18px rgba(190, 24, 93, 0.28);
    transition: transform 0.15s ease, box-shadow 0.15s ease, opacity 0.15s ease;
  }
  .kb-btn-primary:hover:not(:disabled) {
    color: #fff;
    transform: translateY(-1px);
    box-shadow: 0 8px 22px rgba(190, 24, 93, 0.36);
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
    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08);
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
    border: 1px solid #f1f5f9;
    border-radius: 18px;
    transition: transform 0.18s ease, box-shadow 0.18s ease;
  }
  .kb-ws-card:hover {
    transform: translateY(-3px);
    box-shadow: 0 12px 26px rgba(88, 28, 135, 0.1) !important;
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

// LOGIN & GMAIL-VERIFIED SIGN-UP CARD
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
        borderRadius: '24px',
        boxShadow: '0 20px 45px rgba(59, 7, 100, 0.14)'
      }}
    >
      <div className="kb-gradient-bg text-white p-4 position-relative text-center">
        {onClose && (
          <button
            onClick={onClose}
            aria-label="Close"
            className="btn btn-sm position-absolute top-0 end-0 m-3 text-white"
            style={{
              background: 'rgba(255,255,255,0.18)',
              borderRadius: '50%',
              width: '32px',
              height: '32px',
              padding: 0
            }}
          >
            ✕
          </button>
        )}
        <img
          src="/assets/icon-192.png"
          alt="Knowledge Base"
          width="58"
          height="58"
          className="rounded-4 shadow-sm mb-2 border border-2 border-white"
          onError={(e) => { e.currentTarget.style.display = 'none'; }}
        />
        <h5 className="fw-bold mb-1">Knowledge Base Portal</h5>
        <p className="small mb-0 opacity-75">
          {mode === 'login' ? 'Sign in to join live classes & attempt worksheets' : 'Create your verified student or teacher account'}
        </p>
      </div>

      <div className="p-4 bg-white">
        <div className="kb-segmented mb-4">
          <button
            type="button"
            className={`kb-seg-btn ${mode === 'login' ? 'active' : ''}`}
            onClick={() => { setMode('login'); setErrorMsg(''); }}
          >
            Login
          </button>
          <button
            type="button"
            className={`kb-seg-btn ${mode === 'signup' ? 'active' : ''}`}
            onClick={() => { setMode('signup'); setErrorMsg(''); }}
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
              <span className="text-muted fw-semibold" style={{ fontSize: '11px', letterSpacing: '0.6px' }}>
                OR MOBILE &amp; PASSWORD
              </span>
              <hr className="flex-grow-1 m-0 text-muted" />
            </div>

            <form onSubmit={handleMobileLogin}>
              <div className="mb-3">
                <label className="form-label small fw-bold text-secondary mb-1">Mobile Number</label>
                <div className="input-group kb-input-group">
                  <span className="input-group-text bg-transparent border-0 text-muted fw-bold pe-1">+91</span>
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

              <div className="mb-4">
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
                    Verify your Google account first to prevent fake registrations and save your progress across devices.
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
                    type="
