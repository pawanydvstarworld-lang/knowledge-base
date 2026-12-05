import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { signInWithPopup, signOut } from 'firebase/auth';
import { ref, onValue, set, update, remove } from 'firebase/database';
import { auth, db, googleProvider } from './firebase';
import { LOCKED_ADMIN_MOBILE, LOCKED_ADMIN_EMAIL } from './AuthContext';

export default function AdminPanel() {
  const [step, setStep] = useState(() =>
    sessionStorage.getItem('kb_admin_verified') === 'true' ? 'dashboard' : 'credentials'
  );
  const [mobileInput, setMobileInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [masterPassword, setMasterPassword] = useState('admin@123');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [usersMap, setUsersMap] = useState({});
  const [activeTab, setActiveTab] = useState('teachers'); // teachers | students | add | settings
  const [searchTerm, setSearchTerm] = useState('');

  // Add User Form State
  const [newRole, setNewRole] = useState('student');
  const [newName, setNewName] = useState('');
  const [newClassOrSub, setNewClassOrSub] = useState('');
  const [newMobile, setNewMobile] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');

  // Change Master Password State
  const [updatedMasterPass, setUpdatedMasterPass] = useState('');

  useEffect(() => {
    const passRef = ref(db, 'kb_auth/admin/masterPassword');
    const unsubPass = onValue(passRef, (snap) => {
      if (snap.val()) setMasterPassword(snap.val());
    });

    const usersRef = ref(db, 'kb_auth/users');
    const unsubUsers = onValue(usersRef, (snap) => {
      setUsersMap(snap.val() || {});
    });

    return () => {
      unsubPass();
      unsubUsers();
    };
  }, []);

  const handleStep1Submit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    const cleanMobile = mobileInput.replace(/\D/g, '');
    if (cleanMobile !== LOCKED_ADMIN_MOBILE || passwordInput.trim() !== masterPassword) {
      setErrorMsg('Invalid Admin Mobile Number or Master Password.');
      return;
    }
    setStep('google_verify');
  };

  const handleAdminGoogleVerify = async () => {
    setErrorMsg('');
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const email = (result.user.email || '').toLowerCase();
      if (email !== LOCKED_ADMIN_EMAIL.toLowerCase()) {
        await signOut(auth);
        setErrorMsg('Access Denied! This Google account is not authorized for Admin access.');
        return;
      }
      sessionStorage.setItem('kb_admin_verified', 'true');
      setStep('dashboard');
    } catch (err) {
      setErrorMsg(err.message || 'Google verification failed.');
    }
  };

  const handleAdminLogout = async () => {
    sessionStorage.removeItem('kb_admin_verified');
    setStep('credentials');
    setMobileInput('');
    setPasswordInput('');
    try {
      await signOut(auth);
    } catch (_) {}
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    const cleanMobile = newMobile.replace(/\D/g, '');
    if (!newName.trim() || cleanMobile.length !== 10 || !newPassword.trim()) {
      setErrorMsg('Please fill Full Name, 10-digit Mobile Number, and Password.');
      return;
    }
    const exists = Object.values(usersMap).some((u) => u.mobile === cleanMobile);
    if (exists) {
      setErrorMsg('Mobile number already registered.');
      return;
    }

    const id = 'manual_' + Date.now();
    await set(ref(db, `kb_auth/users/${id}`), {
      fullName: newName.trim(),
      email: newEmail.trim().toLowerCase(),
      role: newRole,
      className: newRole === 'student' ? newClassOrSub.trim() : '',
      subject: newRole === 'teacher' ? newClassOrSub.trim() : '',
      mobile: cleanMobile,
      password: newPassword.trim(),
      photoURL: '',
      approved: true,
      blocked: false,
      createdAt: Date.now()
    });

    setNewName('');
    setNewClassOrSub('');
    setNewMobile('');
    setNewEmail('');
    setNewPassword('');
    setSuccessMsg(`${newRole === 'teacher' ? 'Teacher' : 'Student'} account created successfully!`);
  };

  const handleChangeMasterPassword = async (e) => {
    e.preventDefault();
    if (updatedMasterPass.trim().length < 5) {
      setErrorMsg('New Master Password must be at least 5 characters.');
      return;
    }
    await set(ref(db, 'kb_auth/admin/masterPassword'), updatedMasterPass.trim());
    setUpdatedMasterPass('');
    setErrorMsg('');
    setSuccessMsg('Admin Master Password updated successfully!');
  };

  const allUsers = Object.entries(usersMap).map(([id, u]) => ({ id, ...u }));
  const teachers = allUsers.filter((u) => u.role === 'teacher');
  const students = allUsers.filter((u) => u.role === 'student');
  const pendingTeachers = teachers.filter((t) => !t.approved);
  const blockedCount = allUsers.filter((u) => u.blocked).length;

  const filterList = (list) => {
    const q = searchTerm.toLowerCase().trim();
    if (!q) return list;
    return list.filter(
      (u) =>
        (u.fullName || '').toLowerCase().includes(q) ||
        (u.mobile || '').includes(q) ||
        (u.email || '').toLowerCase().includes(q) ||
        (u.className || '').toLowerCase().includes(q) ||
        (u.subject || '').toLowerCase().includes(q)
    );
  };

  // ADMIN LOGIN SCREEN (NO MOBILE OR EMAIL EXPOSED)
  if (step !== 'dashboard') {
    return (
      <div className="container py-5" style={{ maxWidth: '460px' }}>
        <div className="mb-3">
          <Link to="/" className="btn btn-outline-secondary btn-sm">← Back to Home</Link>
        </div>
        <div className="card border-0 shadow rounded-4 p-4">
          <div className="text-center mb-3">
            <span className="badge bg-danger mb-2">Restricted Admin Access</span>
            <h4 className="fw-bold mb-1">Knowledge Base Admin</h4>
            <p className="text-muted small mb-0">2-Step Mobile &amp; Official Google Verification</p>
          </div>

          {step === 'credentials' && (
            <form onSubmit={handleStep1Submit} autoComplete="off">
              <div className="mb-3">
                <label className="form-label small fw-bold">Admin Mobile Number</label>
                <input
                  type="tel"
                  maxLength="10"
                  className="form-control"
                  placeholder="Enter registered admin mobile"
                  value={mobileInput}
                  onChange={(e) => setMobileInput(e.target.value)}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label small fw-bold">Admin Master Password</label>
                <input
                  type="password"
                  className="form-control"
                  placeholder="Enter Master Password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn btn-dark w-100 fw-bold py-2">
                Continue to Google Verification →
              </button>
            </form>
          )}

          {step === 'google_verify' && (
            <div className="text-center">
              <div className="alert alert-info small">
                Step 2: Verify with your authorized Admin Google Account to unlock the dashboard.
              </div>
              <button onClick={handleAdminGoogleVerify} className="btn btn-primary w-100 fw-bold py-2 mb-2">
                🔐 Verify with Google Account
              </button>
              <button
                onClick={() => { setStep('credentials'); setErrorMsg(''); }}
                className="btn btn-link btn-sm text-muted"
              >
                ← Back
              </button>
            </div>
          )}

          {errorMsg && <div className="alert alert-danger small py-2 mt-3 mb-0">{errorMsg}</div>}
        </div>
      </div>
    );
  }

  // SUPER ADMIN DASHBOARD
  return (
    <div className="container py-4" style={{ maxWidth: '1050px' }}>
      <div
        className="p-4 mb-4 text-white rounded-4 shadow-sm d-flex flex-wrap justify-content-between align-items-center gap-2"
        style={{ background: 'linear-gradient(135deg, #1e1b4b, #4c1d95)' }}
      >
        <div>
          <span className="badge bg-warning text-dark mb-1">Super Admin Control Center</span>
          <h3 className="fw-bold mb-0">Knowledge Base Management</h3>
          <small className="opacity-75">Verified Admin Session • 7982****43</small>
        </div>
        <div className="d-flex gap-2">
          <Link to="/" className="btn btn-outline-light btn-sm">Home</Link>
          <button onClick={handleAdminLogout} className="btn btn-danger btn-sm fw-bold">Logout</button>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <div className="card border-0 shadow-sm rounded-4 p-3 text-center">
            <h3 className="fw-bold text-primary mb-0">{students.length}</h3>
            <small className="text-muted fw-semibold">Total Students</small>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="card border-0 shadow-sm rounded-4 p-3 text-center">
            <h3 className="fw-bold text-success mb-0">{teachers.length}</h3>
            <small className="text-muted fw-semibold">Total Teachers</small>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="card border-0 shadow-sm rounded-4 p-3 text-center">
            <h3 className="fw-bold text-warning mb-0">{pendingTeachers.length}</h3>
            <small className="text-muted fw-semibold">Pending Approvals</small>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="card border-0 shadow-sm rounded-4 p-3 text-center">
            <h3 className="fw-bold text-danger mb-0">{blockedCount}</h3>
            <small className="text-muted fw-semibold">Blocked Accounts</small>
          </div>
        </div>
      </div>

      {successMsg && <div className="alert alert-success py-2 small">{successMsg}</div>}
      {errorMsg && <div className="alert alert-danger py-2 small">{errorMsg}</div>}

      {/* Navigation Tabs */}
      <div className="d-flex flex-wrap gap-2 mb-3">
        <button
          className={`btn btn-sm fw-bold ${activeTab === 'teachers' ? 'btn-primary' : 'btn-outline-primary'}`}
          onClick={() => { setActiveTab('teachers'); setSuccessMsg(''); setErrorMsg(''); }}
        >
          Teachers ({teachers.length}) {pendingTeachers.length > 0 && `• ${pendingTeachers.length} Pending`}
        </button>
        <button
          className={`btn btn-sm fw-bold ${activeTab === 'students' ? 'btn-primary' : 'btn-outline-primary'}`}
          onClick={() => { setActiveTab('students'); setSuccessMsg(''); setErrorMsg(''); }}
        >
          Students ({students.length})
        </button>
        <button
          className={`btn btn-sm fw-bold ${activeTab === 'add' ? 'btn-success' : 'btn-outline-success'}`}
          onClick={() => { setActiveTab('add'); setSuccessMsg(''); setErrorMsg(''); }}
        >
          + Add Student / Teacher
        </button>
        <button
          className={`btn btn-sm fw-bold ${activeTab === 'settings' ? 'btn-dark' : 'btn-outline-dark'}`}
          onClick={() => { setActiveTab('settings'); setSuccessMsg(''); setErrorMsg(''); }}
        >
          Admin Security Settings
        </button>
      </div>

      {/* TEACHERS & STUDENTS TABLES */}
      {(activeTab === 'teachers' || activeTab === 'students') && (
        <div className="card border-0 shadow-sm rounded-4 p-3">
          <div className="mb-3">
            <input
              type="text"
              className="form-control"
              placeholder={`Search ${activeTab} by Name, Mobile, Gmail, or Class/Subject...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>User &amp; Gmail</th>
                  <th>{activeTab === 'teachers' ? 'Subject & Followers' : 'Class'}</th>
                  <th>Mobile &amp; Password</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filterList(activeTab === 'teachers' ? teachers : students).length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center text-muted py-4">No records found.</td>
                  </tr>
                ) : (
                  filterList(activeTab === 'teachers' ? teachers : students).map((u) => {
                    const followerCount = u.followers ? Object.keys(u.followers).length : 0;
                    return (
                      <tr key={u.id} className={u.blocked ? 'table-danger' : ''}>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <img
                              src={u.photoURL || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'}
                              alt={u.fullName}
                              width="38"
                              height="38"
                              className="rounded-circle object-fit-cover border"
                            />
                            <div>
                              <div className="fw-bold">{u.fullName}</div>
                              <small className="text-muted">{u.email || 'Added by Admin'}</small>
                            </div>
                          </div>
                        </td>
                        <td>
                          {activeTab === 'teachers' ? (
                            <div>
                              <span className="badge bg-info text-dark">{u.subject || 'General'}</span>
                              <div className="small text-muted mt-1">👥 {followerCount} Followers</div>
                            </div>
                          ) : (
                            <span className="badge bg-secondary">{u.className || 'N/A'}</span>
                          )}
                        </td>
                        <td>
                          <div className="fw-bold font-monospace">{u.mobile}</div>
                          <small className="text-primary font-monospace">Pass: {u.password}</small>
                        </td>
                        <td>
                          {u.blocked ? (
                            <span className="badge bg-danger">Blocked</span>
                          ) : u.role === 'teacher' && !u.approved ? (
                            <span className="badge bg-warning text-dark">Pending Approval</span>
                          ) : (
                            <span className="badge bg-success">Active</span>
                          )}
                        </td>
                        <td>
                          <div className="d-flex flex-wrap gap-1">
                            {u.role === 'teacher' && !u.approved && (
                              <button
                                className="btn btn-success btn-sm"
                                onClick={() => update(ref(db, `kb_auth/users/${u.id}`), { approved: true })}
                              >
                                Approve
                              </button>
                            )}
                            <button
                              className={`btn btn-sm ${u.blocked ? 'btn-outline-success' : 'btn-outline-warning'}`}
                              onClick={() => update(ref(db, `kb_auth/users/${u.id}`), { blocked: !u.blocked })}
                            >
                              {u.blocked ? 'Unblock' : 'Block'}
                            </button>
                            <button
                              className="btn btn-outline-danger btn-sm"
                              onClick={() => {
                                if (window.confirm(`Remove ${u.fullName} permanently?`)) {
                                  remove(ref(db, `kb_auth/users/${u.id}`));
                                }
                              }}
                            >
                              Remove
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ADD NEW STUDENT OR TEACHER */}
      {activeTab === 'add' && (
        <div className="card border-0 shadow-sm rounded-4 p-4" style={{ maxWidth: '520px' }}>
          <h5 className="fw-bold mb-3">Create New Student or Teacher Account</h5>
          <form onSubmit={handleAddUser}>
            <div className="mb-3">
              <label className="form-label small fw-bold">Account Role</label>
              <select className="form-select" value={newRole} onChange={(e) => setNewRole(e.target.value)}>
                <option value="student">Student</option>
                <option value="teacher">Teacher (Auto-Approved)</option>
              </select>
            </div>
            <div className="mb-3">
              <label className="form-label small fw-bold">Full Name *</label>
              <input
                type="text"
                className="form-control"
                placeholder="Enter full name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label small fw-bold">
                {newRole === 'student' ? 'Class (e.g., Class 10)' : 'Subject(s) (e.g., Maths & Science)'}
              </label>
              <input
                type="text"
                className="form-control"
                placeholder={newRole === 'student' ? 'Class 6 / Class 10' : 'Mathematics'}
                value={newClassOrSub}
                onChange={(e) => setNewClassOrSub(e.target.value)}
              />
            </div>
            <div className="mb-3">
              <label className="form-label small fw-bold">10-Digit Mobile Number *</label>
              <input
                type="tel"
                maxLength="10"
                className="form-control"
                placeholder="9876543210"
                value={newMobile}
                onChange={(e) => setNewMobile(e.target.value)}
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label small fw-bold">Gmail Address (Optional for 1-Tap Google Login)</label>
              <input
                type="email"
                className="form-control"
                placeholder="user@gmail.com"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
              />
            </div>
            <div className="mb-3">
              <label className="form-label small fw-bold">Password *</label>
              <input
                type="text"
                className="form-control"
                placeholder="Set login password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-success w-100 fw-bold">
              Create Account
            </button>
          </form>
        </div>
      )}

      {/* ADMIN SECURITY SETTINGS */}
      {activeTab === 'settings' && (
        <div className="card border-0 shadow-sm rounded-4 p-4" style={{ maxWidth: '520px' }}>
          <h5 className="fw-bold mb-3">Admin Security Settings</h5>
          <div className="mb-3">
            <label className="form-label small fw-bold">Locked Admin Mobile</label>
            <input type="text" className="form-control bg-light" value="7982****43 (Locked)" readOnly />
          </div>
          <div className="mb-3">
            <label className="form-label small fw-bold">Locked Admin Google Account</label>
            <input type="text" className="form-control bg-light" value="pawan.ydv.***@gmail.com (Locked)" readOnly />
          </div>
          <hr />
          <form onSubmit={handleChangeMasterPassword}>
            <label className="form-label small fw-bold">Change Admin Master Password</label>
            <input
              type="text"
              className="form-control mb-2"
              placeholder="Enter new master password"
              value={updatedMasterPass}
              onChange={(e) => setUpdatedMasterPass(e.target.value)}
              required
            />
            <button type="submit" className="btn btn-dark fw-bold w-100">
              Update Master Password
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
