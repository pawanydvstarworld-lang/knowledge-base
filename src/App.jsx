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

// Compress uploaded profile photo from phone gallery to lightweight Data URL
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

// LOGIN & GMAIL-VERIFIED SIGN-UP CARD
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

  // Sign-Up Form Fields (unlocked after Gmail verification)
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('student');
  const [className, setClassName] = useState('');
  const [subject, setSubject] = useState('');
  const [regMobile, setRegMobile] = useState('');
  const [regPassword, setRegPassword] = useState('');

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
    <div className="card border-0 shadow rounded-4 p-4 mx-auto" style={{ maxWidth: '460px' }}>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h5 className="fw-bold mb-0">
          {mode === 'login' ? 'Student & Teacher Login' : 'Verified Gmail Sign Up'}
        </h5>
        {onClose && (
          <button onClick={onClose} className="btn btn-sm btn-outline-secondary">✕</button>
        )}
      </div>

      {/* Mode Switch Tabs */}
      <div className="btn-group w-100 mb-3">
        <button
          type="button"
          className={`btn btn-sm fw-bold ${mode === 'login' ? 'btn-primary' : 'btn-outline-primary'}`}
          onClick={() => { setMode('login'); setErrorMsg(''); }}
        >
          Login
        </button>
        <button
          type="button"
          className={`btn btn-sm fw-bold ${mode === 'signup' ? 'btn-primary' : 'btn-outline-primary'}`}
          onClick={() => { setMode('signup'); setErrorMsg(''); }}
        >
          New Account Sign Up
        </button>
      </div>

      {mode === 'login' && (
        <>
          <button
            type="button"
            disabled={busy}
            onClick={handleGoogleAction}
            className="btn btn-outline-dark w-100 fw-bold py-2 mb-3 d-flex align-items-center justify-content-center gap-2"
          >
            <span>🔵</span> Continue with Google (1-Tap Login)
          </button>

          <div className="text-center text-muted small mb-3">— OR Login with Mobile &amp; Password —</div>

          <form onSubmit={handleMobileLogin}>
            <div className="mb-2">
              <label className="form-label small fw-bold">Mobile Number</label>
              <input
                type="tel"
                maxLength="10"
                className="form-control"
                placeholder="Enter 10-digit mobile number"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label small fw-bold">Password</label>
              <input
                type="password"
                className="form-control"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" disabled={busy} className="btn btn-primary w-100 fw-bold py-2">
              {busy ? 'Please wait...' : 'Login to Knowledge Base'}
            </button>
          </form>
        </>
      )}

      {mode === 'signup' && (
        <>
          {!pendingGoogleUser ? (
            <div className="text-center py-3">
              <p className="text-muted small mb-3">
                To prevent fake accounts, all Students and Teachers must verify their Gmail first.
              </p>
              <button
                type="button"
                disabled={busy}
                onClick={handleGoogleAction}
                className="btn btn-danger w-100 fw-bold py-2"
              >
                {busy ? 'Verifying...' : 'Step 1: Verify Gmail with Google'}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSignUpSubmit}>
              <div className="alert alert-success py-2 small d-flex justify-content-between align-items-center">
                <span>✅ Verified: <strong>{pendingGoogleUser.email}</strong></span>
                <button
                  type="button"
                  className="btn btn-link btn-sm p-0 text-danger"
                  onClick={() => setPendingGoogleUser(null)}
                >
                  Change
                </button>
              </div>

              <div className="mb-2">
                <label className="form-label small fw-bold">I am signing up as *</label>
                <select className="form-select" value={role} onChange={(e) => setRole(e.target.value)}>
                  <option value="student">Student</option>
                  <option value="teacher">Teacher (Requires Admin Approval)</option>
                </select>
              </div>

              <div className="mb-2">
                <label className="form-label small fw-bold">Full Name *</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>

              {role === 'student' ? (
                <div className="mb-2">
                  <label className="form-label small fw-bold">Class *</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g., Class 6, Class 9, Class 10"
                    value={className}
                    onChange={(e) => setClassName(e.target.value)}
                    required
                  />
                </div>
              ) : (
                <div className="mb-2">
                  <label className="form-label small fw-bold">Subject(s) You Teach *</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g., Mathematics, Science, English"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    required
                  />
                </div>
              )}

              <div className="mb-2">
                <label className="form-label small fw-bold">10-Digit Mobile Number *</label>
                <input
                  type="tel"
                  maxLength="10"
                  className="form-control"
                  placeholder="Enter 10-digit mobile number"
                  value={regMobile}
                  onChange={(e) => setRegMobile(e.target.value)}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-bold">Create Password *</label>
                <input
                  type="password"
                  className="form-control"
                  placeholder="Create a strong password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  required
                />
              </div>

              <button type="submit" disabled={busy} className="btn btn-success w-100 fw-bold py-2">
                {busy ? 'Creating Account...' : 'Complete Registration'}
              </button>
            </form>
          )}
        </>
      )}

      {errorMsg && <div className="alert alert-danger small py-2 mt-3 mb-0">{errorMsg}</div>}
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
    <div className="card border-0 shadow rounded-4 p-4 mb-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h5 className="fw-bold mb-0">My Profile &amp; Teachers</h5>
        <div className="d-flex gap-2">
          <button
            onClick={() => { logoutUser(); onClose(); }}
            className="btn btn-outline-danger btn-sm"
          >
            Logout
          </button>
          <button onClick={onClose} className="btn btn-outline-secondary btn-sm">✕ Close</button>
        </div>
      </div>

      {statusMsg && <div className="alert alert-success py-2 small">{statusMsg}</div>}
      {errMsg && <div className="alert alert-danger py-2 small">{errMsg}</div>}

      <div className="row g-4">
        {/* Left: Update Profile & Photo */}
        <div className="col-md-6">
          <form onSubmit={handleSaveProfile}>
            <div className="d-flex align-items-center gap-3 mb-3">
              <img
                src={photoPreview || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'}
                alt="Profile"
                width="68"
                height="68"
                className="rounded-circle object-fit-cover border shadow-sm"
              />
              <div>
                <label className="btn btn-sm btn-outline-primary fw-bold mb-1">
                  📷 Change Profile Picture
                  <input type="file" accept="image/*" hidden onChange={handlePhotoUpload} />
                </label>
                <div className="small text-muted">{currentUser.email}</div>
                {currentUser.role === 'teacher' && (
                  <span className="badge bg-info text-dark">👥 {myFollowersCount} Followers</span>
                )}
              </div>
            </div>

            <div className="mb-2">
              <label className="form-label small fw-bold">Full Name</label>
              <input
                type="text"
                className="form-control form-control-sm"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
              />
            </div>
            <div className="mb-2">
              <label className="form-label small fw-bold">
                {currentUser.role === 'teacher' ? 'Subject(s)' : 'Class'}
              </label>
              <input
                type="text"
                className="form-control form-control-sm"
                value={editClassOrSub}
                onChange={(e) => setEditClassOrSub(e.target.value)}
              />
            </div>
            <div className="mb-3">
              <label className="form-label small fw-bold">Mobile Number</label>
              <input
                type="tel"
                maxLength="10"
                className="form-control form-control-sm"
                value={editMobile}
                onChange={(e) => setEditMobile(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary btn-sm fw-bold w-100">
              Save Profile Changes
            </button>
          </form>

          {/* Change Password Section */}
          <hr />
          <form onSubmit={handlePasswordChange}>
            <h6 className="fw-bold small mb-2">Change Account Password</h6>
            <input
              type="password"
              className="form-control form-control-sm mb-2"
              placeholder="Current Password"
              value={oldPass}
              onChange={(e) => setOldPass(e.target.value)}
              required
            />
            <input
              type="password"
              className="form-control form-control-sm mb-2"
              placeholder="New Password"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              required
            />
            <button type="submit" className="btn btn-dark btn-sm w-100 fw-bold">
              Update Password
            </button>
          </form>
        </div>

        {/* Right: Follow / Unfollow Teachers */}
        <div className="col-md-6">
          <h6 className="fw-bold mb-2">Your Teachers (Follow / Unfollow)</h6>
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
                    className="p-2 border rounded-3 d-flex justify-content-between align-items-center bg-light"
                  >
                    <div className="d-flex align-items-center gap-2">
                      <img
                        src={t.photoURL || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'}
                        alt={t.fullName}
                        width="42"
                        height="42"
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
                        className={`btn btn-sm fw-bold ${
                          isFollowing ? 'btn-outline-secondary' : 'btn-primary'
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

// PROTECTED WORKSHEET WRAPPER (Requires Login & Blocks Unauthorized/Blocked Accounts)
function ProtectedWorksheet({ Component }) {
  const { loading, currentUser, logoutUser } = useAuth();

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status"></div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="container py-4" style={{ maxWidth: '850px' }}>
        <div className="mb-3">
          <Link to="/" className="btn btn-outline-secondary btn-sm">← Back to Worksheets</Link>
        </div>
        <div className="alert alert-info text-center small mb-3">
          Please Login or Sign Up with your verified Gmail to open this live worksheet.
        </div>
        <AuthCard />
      </div>
    );
  }

  if (currentUser.blocked) {
    return (
      <div className="container py-5 text-center" style={{ maxWidth: '500px' }}>
        <div className="card border-0 shadow rounded-4 p-4">
          <h4 className="fw-bold text-danger">Account Blocked</h4>
          <p className="text-muted">
            Your account has been blocked by the Knowledge Base Admin. Contact your teacher for assistance.
          </p>
          <button onClick={logoutUser} className="btn btn-outline-dark btn-sm">Logout</button>
        </div>
      </div>
    );
  }

  if (currentUser.role === 'teacher' && !currentUser.approved) {
    return (
      <div className="container py-5 text-center" style={{ maxWidth: '520px' }}>
        <div className="card border-0 shadow rounded-4 p-4">
          <span className="badge bg-warning text-dark mx-auto mb-2">Pending Approval</span>
          <h4 className="fw-bold">Teacher Verification Pending</h4>
          <p className="text-muted">
            Hello <strong>{currentUser.fullName}</strong>, your teacher account is waiting for Admin approval before you can conduct live worksheets.
          </p>
          <div className="d-flex justify-content-center gap-2">
            <Link to="/" className="btn btn-primary btn-sm">← Back to Home</Link>
            <button onClick={logoutUser} className="btn btn-outline-danger btn-sm">Logout</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Logged-In Identity Strip */}
      <div className="bg-white border-bottom py-2 px-3 shadow-sm">
        <div className="container d-flex justify-content-between align-items-center" style={{ maxWidth: '900px' }}>
          <div className="d-flex align-items-center gap-2">
            <img
              src={currentUser.photoURL || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'}
              alt={currentUser.fullName}
              width="30"
              height="30"
              className="rounded-circle object-fit-cover border"
            />
            <span className="small fw-bold">{currentUser.fullName}</span>
            <span className="badge bg-light text-dark border">
              {currentUser.role === 'teacher' ? `Teacher (${currentUser.subject})` : currentUser.className}
            </span>
          </div>
          <Link to="/" className="btn btn-outline-secondary btn-sm py-0">Home</Link>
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
      {/* Header Banner */}
      <div
        className="p-4 mb-4 text-white rounded-4 shadow-sm"
        style={{ background: 'linear-gradient(135deg, #4c1d95, #be185d)' }}
      >
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-2">
          <div>
            <span className="badge bg-warning text-dark mb-2">Knowledge Base Classes</span>
            <h2 className="fw-bold mb-1">Interactive Learning Hub</h2>
            <p className="mb-0 opacity-75">
              Live Classes, Interactive Worksheets &amp; Quizzes ({WORKSHEETS.length} Available)
            </p>
          </div>

          <div className="d-flex flex-wrap align-items-center gap-2">
            {installPrompt && (
              <button onClick={handleInstallClick} className="btn btn-light btn-sm fw-bold shadow-sm">
                📲 Install Android App
              </button>
            )}

            {!currentUser ? (
              <button
                onClick={() => setShowAuthModal(!showAuthModal)}
                className="btn btn-warning btn-sm fw-bold shadow-sm"
              >
                🔐 Student / Teacher Login
              </button>
            ) : (
              <button
                onClick={() => setShowProfile(!showProfile)}
                className="btn btn-light btn-sm fw-bold d-flex align-items-center gap-2 shadow-sm"
              >
                <img
                  src={currentUser.photoURL || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'}
                  alt={currentUser.fullName}
                  width="24"
                  height="24"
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
      <h5 className="fw-bold mb-3">Available Live Worksheets</h5>
      <div className="row g-3 mb-4">
        {WORKSHEETS.map((ws) => (
          <div className="col-md-6" key={ws.id}>
            <div className="card border-0 shadow-sm rounded-4 h-100 p-3">
              <div className="card-body d-flex flex-column justify-content-between">
                <div>
                  <span className="badge bg-light text-dark border mb-2">{ws.type}</span>
                  <h5 className="fw-bold">{ws.title}</h5>
                  <p className="text-muted small">{ws.subject}</p>
                </div>
                <Link to={ws.path} className="btn btn-success fw-bold w-100 mt-2">
                  Open Worksheet →
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Approved Teachers Directory (Follow / Unfollow) */}
      {approvedTeachers.length > 0 && (
        <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">
          <h6 className="fw-bold mb-3">Our Faculty &amp; Teachers</h6>
          <div className="row g-2">
            {approvedTeachers.map((t) => {
              const isFollowing = Boolean(currentUser?.following && currentUser.following[t.id]);
              const fCount = t.followers ? Object.keys(t.followers).length : 0;
              return (
                <div className="col-md-6" key={t.id}>
                  <div className="p-2 border rounded-3 d-flex justify-content-between align-items-center">
                    <div className="d-flex align-items-center gap-2">
                      <img
                        src={t.photoURL || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'}
                        alt={t.fullName}
                        width="42"
                        height="42"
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
                          className={`btn btn-sm fw-bold ${
                            isFollowing ? 'btn-outline-secondary' : 'btn-primary'
                          }`}
                        >
                          {isFollowing ? 'Following ✓' : '+ Follow'}
                        </button>
                      )
                    ) : (
                      <button
                        onClick={() => setShowAuthModal(true)}
                        className="btn btn-outline-primary btn-sm"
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
