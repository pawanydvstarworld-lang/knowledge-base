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
            type="button"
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
                    type="button"
                    className="btn btn-sm btn-link text-danger p-0 text-decoration-none small"
                    onClick={() => setPendingGoogleUser(null)}
                  >
                    Change
                  </button>
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-bold text-secondary mb-1">I am a</label>
                  <div className="d-grid gap-2" style={{ gridTemplateColumns: '1fr 1fr' }}>
                    <div
                      className={`kb-role-card ${role === 'student' ? 'selected' : ''}`}
                      onClick={() => setRole('student')}
                    >
                      <div className="fs-5">🎓</div>
                      <div className="small fw-bold">Student</div>
                    </div>
                    <div
                      className={`kb-role-card ${role === 'teacher' ? 'selected' : ''}`}
                      onClick={() => setRole('teacher')}
                    >
                      <div className="fs-5">👩‍🏫</div>
                      <div className="small fw-bold">Teacher</div>
                    </div>
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-bold text-secondary mb-1">Full Name</label>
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
                  <div className="mb-3">
                    <label className="form-label small fw-bold text-secondary mb-1">Class / Grade</label>
                    <div className="input-group kb-input-group">
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g., Class 10 or Class 6"
                        value={className}
                        onChange={(e) => setClassName(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                ) : (
                  <div className="mb-3">
                    <label className="form-label small fw-bold text-secondary mb-1">Subject</label>
                    <div className="input-group kb-input-group">
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g., Mathematics / Science"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                )}

                <div className="mb-3">
                  <label className="form-label small fw-bold text-secondary mb-1">Mobile Number</label>
                  <div className="input-group kb-input-group">
                    <span className="input-group-text bg-transparent border-0 text-muted fw-bold pe-1">+91</span>
                    <input
                      type="tel"
                      maxLength="10"
                      className="form-control"
                      placeholder="10-digit mobile number"
                      value={regMobile}
                      onChange={(e) => setRegMobile(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label className="form-label small fw-bold text-secondary mb-1">Create Password</label>
                  <div className="input-group kb-input-group">
                    <input
                      type={showRegPass ? 'text' : 'password'}
                      className="form-control"
                      placeholder="Min 4 characters"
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
                  {busy ? 'Creating Account...' : 'Complete Registration →'}
                </button>
              </form>
            )}
          </>
        )}

        {errorMsg && (
          <div className="alert alert-danger py-2 px-3 small mt-3 mb-0 rounded-3">
            ⚠️ {errorMsg}
          </div>
        )}
      </div>
    </div>
  );
}

// PROFILE MODAL
function ProfileModal({ onClose }) {
  const { userProfile, updateProfileDetails, logout } = useAuth();
  const [name, setName] = useState(userProfile?.fullName || '');
  const [className, setClassName] = useState(userProfile?.className || '');
  const [subject, setSubject] = useState(userProfile?.subject || '');
  const [photo, setPhoto] = useState(userProfile?.photoData || '');
  const [saving, setSaving] = useState(false);

  if (!userProfile) return null;

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImage(file);
      setPhoto(compressed);
    } catch {
      alert('Could not process image.');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfileDetails({
        fullName: name,
        className: userProfile.role === 'student' ? className : '',
        subject: userProfile.role === 'teacher' ? subject : '',
        photoData: photo
      });
      onClose();
    } catch (err) {
      alert(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
      style={{ background: 'rgba(15, 23, 42, 0.55)', zIndex: 1050 }}
    >
      <div className="card border-0 rounded-4 shadow-lg w-100" style={{ maxWidth: '420px' }}>
        <div className="kb-gradient-bg text-white p-3 px-4 rounded-top-4 d-flex justify-content-between align-items-center">
          <h6 className="fw-bold mb-0">👤 My Profile</h6>
          <button type="button" onClick={onClose} className="btn btn-sm text-white">✕</button>
        </div>
        <form onSubmit={handleSave} className="p-4 bg-white rounded-bottom-4">
          <div className="text-center mb-3">
            <img
              src={photo || '/assets/icon-192.png'}
              alt={name}
              width="76"
              height="76"
              className="rounded-circle border border-3 border-light shadow-sm object-fit-cover mb-2"
            />
            <div>
              <label className="btn btn-sm btn-outline-secondary rounded-pill px-3">
                📷 Change Photo
                <input type="file" accept="image/*" hidden onChange={handlePhotoChange} />
              </label>
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label small fw-bold text-secondary mb-1">Full Name</label>
            <input
              type="text"
              className="form-control rounded-3"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          {userProfile.role === 'student' && (
            <div className="mb-3">
              <label className="form-label small fw-bold text-secondary mb-1">Class</label>
              <input
                type="text"
                className="form-control rounded-3"
                value={className}
                onChange={(e) => setClassName(e.target.value)}
              />
            </div>
          )}

          {userProfile.role === 'teacher' && (
            <div className="mb-3">
              <label className="form-label small fw-bold text-secondary mb-1">Subject</label>
              <input
                type="text"
                className="form-control rounded-3"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>
          )}

          <div className="small text-muted mb-3">
            <div>📧 {userProfile.email}</div>
            <div>📱 +91 {userProfile.mobile}</div>
          </div>

          <div className="d-flex gap-2">
            <button type="submit" disabled={saving} className="btn kb-btn-primary flex-grow-1">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
            <button
              type="button"
              onClick={() => { logout(); onClose(); }}
              className="btn btn-outline-danger rounded-3 fw-semibold"
            >
              Logout
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// TOP NAVBAR
function Navbar({ onOpenAuth, onOpenProfile }) {
  const { userProfile, isAdmin } = useAuth();

  return (
    <nav className="navbar navbar-expand-lg navbar-dark kb-gradient-bg shadow-sm sticky-top">
      <div className="container">
        <Link className="navbar-brand fw-bold d-flex align-items-center gap-2" to="/">
          <img
            src="/assets/icon-192.png"
            alt="KB"
            width="34"
            height="34"
            className="rounded-3 border border-white"
            onError={(e) => { e.currentTarget.style.display = 'none'; }}
          />
          <span>Knowledge Base</span>
        </Link>

        <div className="d-flex align-items-center gap-2 flex-wrap">
          <Link to="/dream-project" className="btn btn-sm btn-warning fw-bold rounded-pill px-3">
            🚀 Dream Project
          </Link>

          {isAdmin && (
            <Link to="/admin" className="btn btn-sm btn-light fw-bold rounded-pill px-3 text-dark">
              🛡️ Admin
            </Link>
          )}

          {userProfile ? (
            <button
              type="button"
              onClick={onOpenProfile}
              className="btn btn-sm text-white fw-semibold d-flex align-items-center gap-2 rounded-pill px-3"
              style={{ background: 'rgba(255,255,255,0.16)', border: '1px solid rgba(255,255,255,0.28)' }}
            >
              <span>👤 {userProfile.fullName?.split(' ')[0] || 'Profile'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="btn btn-sm btn-light fw-bold rounded-pill px-3 text-dark"
            >
              Login / Sign Up
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}

// HOME PAGE
function HomePage({ onOpenAuth }) {
  const { userProfile, isAdmin } = useAuth();
  const visibleWorksheets = WORKSHEETS.filter((ws) => !ws.hidden);

  return (
    <>
      <SeoHead
        title="Knowledge Base — Interactive Live Worksheets & NCERT Quizzes"
        description="Free interactive Maths & Science worksheets and real-time live classroom quizzes for Class 6 to Class 10 students and teachers."
        path="/"
      />

      <header className="kb-gradient-bg text-white py-5">
        <div className="container text-center">
          <span className="badge bg-white text-dark rounded-pill px-3 py-2 mb-3 fw-bold">
            ✨ Live Interactive Learning Platform
          </span>
          <h1 className="display-6 fw-bold mb-2">Knowledge Base Classes &amp; Live Worksheets</h1>
          <p className="lead opacity-75 mx-auto mb-4" style={{ maxWidth: '640px' }}>
            Practice NCERT Maths &amp; Science worksheets with instant feedback or join your teacher&apos;s live synchronized session.
          </p>
          <div className="d-flex justify-content-center gap-2 flex-wrap">
            <Link to="/dream-project" className="btn btn-warning btn-lg fw-bold rounded-pill px-4 shadow-sm">
              🚀 Open Dream Project
            </Link>
            {isAdmin && (
              <Link to="/admin" className="btn btn-light btn-lg fw-bold rounded-pill px-4 text-dark shadow-sm">
                🛡️ Open Admin Panel
              </Link>
            )}
            {!userProfile && (
              <button
                type="button"
                onClick={onOpenAuth}
                className="btn btn-outline-light btn-lg fw-bold rounded-pill px-4"
              >
                Student / Teacher Login
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="container py-5">
        <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
          <div>
            <h2 className="h4 fw-bold mb-1">📚 Available Interactive Worksheets</h2>
            <p className="text-muted small mb-0">Select any worksheet below to start practicing immediately</p>
          </div>
          <span className="badge bg-primary-subtle text-primary rounded-pill px-3 py-2">
            {visibleWorksheets.length} Live {visibleWorksheets.length === 1 ? 'Worksheet' : 'Worksheets'}
          </span>
        </div>

        <div className="row g-4">
          {visibleWorksheets.map((ws) => (
            <div className="col-md-6 col-lg-4" key={ws.id}>
              <div className="card h-100 kb-ws-card shadow-sm bg-white">
                <div className="card-body d-flex flex-column p-4">
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                    <span className="badge rounded-pill" style={{ background: '#f3e8ff', color: '#6b21a8' }}>
                      {ws.grade}
                    </span>
                    <button
                      type="button"
                      onClick={() => shareLink(ws.title, ws.path)}
                      className="btn btn-sm btn-light rounded-pill px-2 py-1 small"
                      title="Share Worksheet"
                    >
                      🔗 Share
                    </button>
                  </div>

                  <h3 className="h5 fw-bold text-dark mb-1">{ws.title}</h3>
                  <p className="small text-muted fw-semibold mb-2">{ws.subject}</p>
                  <p className="small text-secondary flex-grow-1 mb-3">{ws.description}</p>

                  <div className="d-flex gap-2 mt-auto">
                    <Link to={ws.path} className="btn kb-btn-primary w-100 text-center">
                      Start Worksheet →
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}

// WORKSHEET WRAPPER PAGE
function WorksheetRoute({ ws }) {
  const Component = ws.Component;
  return (
    <>
      <SeoHead
        title={`${ws.title} | Knowledge Base`}
        description={ws.description}
        path={ws.path}
      />
      <Component />
    </>
  );
}

// MAIN APP SHELL
function AppContent() {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);

  return (
    <div className="min-vh-100 d-flex flex-column bg-light">
      <style>{BRAND_STYLES}</style>
      <Navbar
        onOpenAuth={() => setShowAuthModal(true)}
        onOpenProfile={() => setShowProfileModal(true)}
      />

      <div className="flex-grow-1">
        <Routes>
          <Route path="/" element={<HomePage onOpenAuth={() => setShowAuthModal(true)} />} />
          <Route path="/admin" element={<AdminPanel />} />
          <Route path="/dream-project/*" element={<DreamProject />} />
          {WORKSHEETS.map((ws) => (
            <Route key={ws.id} path={ws.path} element={<WorksheetRoute ws={ws} />} />
          ))}
          <Route
            path="*"
            element={
              <div className="container py-5 text-center">
                <h2 className="fw-bold mb-2">404 — Page Not Found</h2>
                <p className="text-muted mb-4">The page you are looking for does not exist.</p>
                <Link to="/" className="btn kb-btn-primary px-4">← Back to Home</Link>
              </div>
            }
          />
        </Routes>
      </div>

      <footer className="bg-white border-top py-3 mt-5">
        <div className="container d-flex justify-content-between align-items-center flex-wrap gap-2 small text-muted">
          <span>© {new Date().getFullYear()} Knowledge Base Coaching Centre</span>
          <div className="d-flex gap-3">
            <Link to="/" className="text-decoration-none text-muted">Home</Link>
            <Link to="/dream-project" className="text-decoration-none text-muted">Dream Project</Link>
            <Link to="/admin" className="text-decoration-none text-muted">Admin</Link>
          </div>
        </div>
      </footer>

      {showAuthModal && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3 overflow-auto"
          style={{ background: 'rgba(15, 23, 42, 0.6)', zIndex: 1055 }}
        >
          <div className="w-100" style={{ maxWidth: '460px' }}>
            <AuthCard
              onSuccess={() => setShowAuthModal(false)}
              onClose={() => setShowAuthModal(false)}
            />
          </div>
        </div>
      )}

      {showProfileModal && (
        <ProfileModal onClose={() => setShowProfileModal(false)} />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </AuthProvider>
  );
}
