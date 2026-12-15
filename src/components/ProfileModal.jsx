import React, { useState } from 'react';
import { useAuth } from '../AuthContext';

const DEFAULT_AVATAR = 'https://cdn-icons-png.flaticon.com/512/149/149071.png';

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

export default function ProfileModal({ onClose }) {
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
            <div className="d-flex align-items-center gap-3 mb-3 p-3 rounded-4 bg-light">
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
                  <span className="badge mt-1 bg-danger-subtle text-danger">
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
