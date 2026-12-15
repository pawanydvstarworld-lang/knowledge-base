import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';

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

export default function AuthCard({ onSuccess, onClose }) {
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
      <div className="kb-hero-banner text-white p-3 position-relative text-center">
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

            <form onSubmit={handleMobileLogin}>
              <div className="mb-3">
                <label className="form-label small fw-bold text-secondary mb-1">Mobile Number</label>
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
