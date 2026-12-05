import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import AdminPanel from './AdminPanel';

const worksheetModules = import.meta.glob('./worksheets/*.jsx', { eager: true });

const KNOWN_DETAILS = {
  Class6ScienceWs10: {
    title: 'Class 6 Science — Ws 10: Living Creatures',
    subject: 'MCQs, Assertion-Reason, Diagrams & Case Study',
    type: 'Student-Paced & Teacher-Controlled'
  },
  Class10MathsCh5AP: {
    title: 'Class 10 Maths — Ch 5: Arithmetic Progressions',
    subject: '20 MCQs • nth Term & Sum of n Terms (NCERT)',
    type: 'Teacher-Controlled & Student-Paced'
  },
  SampleQuiz: {
    title: 'Sample Live Quiz (Demo)',
    subject: 'Maths & Science • Live Sync Test',
    type: 'Live Sync Demo'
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
    return {
      id: slug,
      title: meta.title || formatFileName(slug),
      subject: meta.subject || 'Interactive Live Worksheet & Quiz',
      type: meta.type || 'Student-Paced & Teacher-Controlled',
      path: `/${slug.toLowerCase()}`,
      Component: mod.default
    };
  })
  .filter((ws) => ws.Component);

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

// Authentic Multi-Color Google 'G' SVG Icon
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

// Compress uploaded profile photo from phone gallery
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

// PREMIUM LOGIN & GMAIL-VERIFIED SIGN-UP CARD
function AuthCard({ onSuccess, onClose }) {
  const {
    pendingGoogleUser,
    setPendingGoogleUser,
    continueWithGoogle,
    completeRegistration,
    loginWithMobilePassword
  } = useAuth();

  const [mode, setMode] = useState('login'); // login | signup
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  // Sign-Up Form Fields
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
      {/* Gradient Brand Header */}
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
          {mode === 'login' ? 'Sign in to join live classes & worksheets' : 'Create your verified student or teacher account'}
        </p>
      </div>

      {/* Form Body */}
      <div className="p-4 bg-white">
        {/* Segmented Pill Switcher */}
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
                    Verify your Google account first to prevent fake registrations and automatically import your profile photo.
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

                {/* Role Selector Cards */}
                <label className="form-label small fw-bold text-secondary mb-1">Select Account Type *</label>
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
                    <label className="form-label small fw-bold text-secondary mb-1">Subject(s) You Teach *</label>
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
                  <label className="form-label small fw-bold text-secondary mb-1">10-Digit Mobile Number *</label>
                  <div className="input-group kb-input-group">
                    <span className="input-group-text bg-transparent border-0 text-muted fw-bold pe-1">+91</span>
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
                  <label className="form-label small fw-bold text-secondary mb-1">Create Password *</label>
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
          <div className="alert alert-danger small py-2 mt-3 mb-0 rounded-3">
            ⚠️ {errorMsg}
          </div>
        )}
      </div>
    </div>
  );
}

// USER PROFILE, PHOTO UPDATE, PASSWORD CHANGE & FOLLOW TEACHERS MODAL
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
    <div className="card border-0 shadow-lg rounded-4 p-4 mb-4">
      <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
        <h5 className="fw-bold mb-0" style={{ color: '#4c1d95' }}>My Profile &amp; Teachers</h5>
        <div className="d-flex gap-2">
          <button
            onClick={() => { logoutUser(); onClose(); }}
            className="btn btn-outline-danger btn-sm rounded-3 fw-semibold"
          >
            Logout
          </button>
          <button onClick={onClose} className="btn btn-light btn-sm rounded-3 border">✕ Close</button>
        </div>
      </div>

      {statusMsg && <div className="alert alert-success py-2 small rounded-3">✅ {statusMsg}</div>}
      {errMsg && <div className="alert alert-danger py-2 small rounded-3">⚠️ {errMsg}</div>}

      <div className="row g-4">
        <div className="col-md-6">
          <form onSubmit={handleSaveProfile}>
            <div className="d-flex align-items-center gap-3 mb-3 p-3 rounded-4" style={{ background: '#f8fafc' }}>
              <img
                src={photoPreview || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'}
                alt="Profile"
                width="68"
                height="68"
                className="rounded-circle object-fit-cover border border-2 border-white shadow-sm"
              />
              <div>
                <label className="btn btn-sm btn-outline-dark fw-bold mb-1 rounded-3">
                  📷 Change Photo
                  <input type="file" accept="image/*" hidden onChange={handlePhotoUpload} />
                </label>
                <div className="small text-muted text-truncate" style={{ maxWidth: '190px' }}>{currentUser.email}</div>
                {currentUser.role === 'teacher' && (
                  <span className="badge mt-1" style={{ background: '#fdf2f8', color: '#be185d', border: '1px solid #fbcfe8' }}>
                    👥 {myFollowersCount} Followers
                  </span>
                )}
              </div>
            </div>

            <div className="mb-2">
              <label className="form-label small fw-bold text-secondary">Full Name</label>
              <input
                type="text"
                className="form-control rounded-3"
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
                className="form-control rounded-3"
                value={editClassOrSub}
                onChange={(e) => setEditClassOrSub(e.target.value)}
              />
            </div>
            <div className="mb-3">
              <label className="form-label small fw-bold text-secondary">Mobile Number</label>
              <input
                type="tel"
                maxLength="10"
                className="form-control rounded-3"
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
          <h6 className="fw-bold mb-2" style={{ color: '#4c1d95' }}>Your Teachers (Follow / Unfollow)</h6>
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
                        src={t.photoURL || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'}
                        alt={t.fullName}
                        width="44"
                        height="44"
                        className="rounded-circle object-fit-cover border"
                      />
                      <div>
                        <div className="fw-bold small">{t.fullName}</div>
                        <div className="text-muted" style={{ fontSize: '12px' }}>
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

// PROTECTED WORKSHEET WRAPPER
function ProtectedWorksheet({ Component }) {
  const { loading, currentUser, logoutUser } = useAuth();

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border" style={{ color: '#be185d' }} role="status"></div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="container py-4" style={{ maxWidth: '850px' }}>
        <div className="mb-3">
          <Link to="/" className="btn btn-light border btn-sm rounded-pill px-3 fw-semibold">
            ← Back to Worksheets
          </Link>
        </div>
        <AuthCard />
      </div>
    );
  }

  if (currentUser.blocked) {
    return (
      <div className="container py-5 text-center" style={{ maxWidth: '480px' }}>
        <div className="card border-0 shadow rounded-4 p-4">
          <h4 className="fw-bold text-danger">Account Blocked</h4>
          <p className="text-muted">
            Your account has been blocked by the Knowledge Base Admin. Contact your teacher for assistance.
          </p>
          <button onClick={logoutUser} className="btn btn-outline-dark btn-sm rounded-pill">Logout</button>
        </div>
      </div>
    );
  }

  if (currentUser.role === 'teacher' && !currentUser.approved) {
    return (
      <div className="container py-5 text-center" style={{ maxWidth: '500px' }}>
        <div className="card border-0 shadow rounded-4 p-4">
          <span className="badge bg-warning text-dark mx-auto mb-2 px-3 py-2 rounded-pill">Pending Approval</span>
          <h4 className="fw-bold">Teacher Verification Pending</h4>
          <p className="text-muted">
            Hello <strong>{currentUser.fullName}</strong>, your teacher account is waiting for Admin approval before you can conduct live worksheets.
          </p>
          <div className="d-flex justify-content-center gap-2">
            <Link to="/" className="btn kb-btn-primary btn-sm px-3">← Back to Home</Link>
            <button onClick={logoutUser} className="btn btn-outline-danger btn-sm rounded-3">Logout</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="bg-white border-bottom py-2 px-3 shadow-sm">
        <div className="container d-flex justify-content-between align-items-center" style={{ maxWidth: '900px' }}>
          <div className="d-flex align-items-center gap-2">
            <img
              src={currentUser.photoURL || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'}
              alt={currentUser.fullName}
              width="32"
              height="32"
              className="rounded-circle object-fit-cover border"
            />
            <span className="small fw-bold">{currentUser.fullName}</span>
            <span
              className="badge rounded-pill"
              style={{ background: '#f3e8ff', color: '#6b21a8' }}
            >
              {currentUser.role === 'teacher' ? `Teacher (${currentUser.subject})` : currentUser.className}
            </span>
          </div>
          <Link to="/" className="btn btn-light border btn-sm rounded-pill px-3 py-0 fw-semibold">Home</Link>
        </div>
      </div>
      <Component currentUser={currentUser} />
    </div>
  );
}

function HomePage() {
  const { currentUser, approvedTeachers, toggleFollowTeacher } = useAuth();
  const [installPrompt, setInstallPrompt] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallClick = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') setInstallPrompt(null);
  };

  return (
    <div className="container py-4" style={{ maxWidth: '880px' }}>
      {/* Hero Banner */}
      <div className="p-4 mb-4 text-white rounded-4 shadow kb-gradient-bg">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div className="d-flex align-items-center gap-3">
            <img
              src="/assets/icon-192.png"
              alt="Knowledge Base"
              width="54"
              height="54"
              className="rounded-4 shadow-sm border border-2 border-white"
              onError={(e) => { e.currentTarget.style.display = 'none'; }}
            />
            <div>
              <span className="badge bg-warning text-dark mb-1 rounded-pill px-3">Knowledge Base Classes</span>
              <h3 className="fw-bold mb-0">Interactive Learning Hub</h3>
              <p className="mb-0 small opacity-75">
                Live Classes &amp; Smart Worksheets ({WORKSHEETS.length} Available)
              </p>
            </div>
          </div>

          <div className="d-flex flex-wrap align-items-center gap-2">
            {installPrompt && (
              <button onClick={handleInstallClick} className="btn btn-light btn-sm fw-bold rounded-pill px-3 shadow-sm">
                📲 Install App
              </button>
            )}

            {!currentUser ? (
              <button
                onClick={() => setShowAuthModal(!showAuthModal)}
                className="btn btn-warning btn-sm fw-bold rounded-pill px-3 shadow-sm"
              >
                🔐 Login / Sign Up
              </button>
            ) : (
              <button
                onClick={() => setShowProfile(!showProfile)}
                className="btn btn-light btn-sm fw-bold d-flex align-items-center gap-2 rounded-pill pe-3 shadow-sm"
              >
                <img
                  src={currentUser.photoURL || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'}
                  alt={currentUser.fullName}
                  width="26"
                  height="26"
                  className="rounded-circle object-fit-cover"
                />
                <span>{currentUser.fullName}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Inline Login / Sign-Up Card */}
      {!currentUser && showAuthModal && (
        <div className="mb-4">
          <AuthCard
            onSuccess={() => setShowAuthModal(false)}
            onClose={() => setShowAuthModal(false)}
          />
        </div>
      )}

      {/* User Profile & Follow Teachers Panel */}
      {currentUser && showProfile && (
        <ProfileModal onClose={() => setShowProfile(false)} />
      )}

      {/* Available Live Worksheets */}
      <h5 className="fw-bold mb-3" style={{ color: '#1e1b4b' }}>Available Live Worksheets</h5>
      <div className="row g-3 mb-4">
        {WORKSHEETS.map((ws) => (
          <div className="col-md-6" key={ws.id}>
            <div className="card kb-ws-card shadow-sm h-100 p-3 bg-white">
              <div className="card-body d-flex flex-column justify-content-between">
                <div>
                  <span
                    className="badge rounded-pill mb-2 px-3 py-1"
                    style={{ background: '#f3e8ff', color: '#6b21a8' }}
                  >
                    {ws.type}
                  </span>
                  <h5 className="fw-bold text-dark">{ws.title}</h5>
                  <p className="text-muted small">{ws.subject}</p>
                </div>
                <Link to={ws.path} className="btn kb-btn-primary w-100 mt-2 py-2">
                  Open Worksheet →
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Approved Teachers Directory */}
      {approvedTeachers.length > 0 && (
        <div className="card border-0 shadow-sm rounded-4 p-4 mb-4 bg-white">
          <h6 className="fw-bold mb-3" style={{ color: '#1e1b4b' }}>Our Faculty &amp; Teachers</h6>
          <div className="row g-2">
            {approvedTeachers.map((t) => {
              const isFollowing = Boolean(currentUser?.following && currentUser.following[t.id]);
              const fCount = t.followers ? Object.keys(t.followers).length : 0;
              return (
                <div className="col-md-6" key={t.id}>
                  <div className="p-2 px-3 border rounded-4 d-flex justify-content-between align-items-center bg-light">
                    <div className="d-flex align-items-center gap-2">
                      <img
                        src={t.photoURL || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'}
                        alt={t.fullName}
                        width="44"
                        height="44"
                        className="rounded-circle object-fit-cover border"
                      />
                      <div>
                        <div className="fw-bold small">{t.fullName}</div>
                        <div className="text-muted" style={{ fontSize: '12px' }}>
                          {t.subject || 'Teacher'} • {fCount} Followers
                        </div>
                      </div>
                    </div>
                    {currentUser ? (
                      currentUser.id !== t.id && (
                        <button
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
        </div>
      )}

      {/* Subtle Footer Link to Admin Panel */}
      <div className="text-center mt-4">
        <Link to="/admin" className="text-muted small text-decoration-none">
          Admin Control Panel
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <style>{BRAND_STYLES}</style>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/admin" element={<AdminPanel />} />
          {WORKSHEETS.map((ws) => (
            <Route
              key={ws.id}
              path={ws.path}
              element={<ProtectedWorksheet Component={ws.Component} />}
            />
          ))}
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
