// AdminPanel.jsx — Dream Project Safety, Moderation, Copyright & Admin Workspace (Phases 14 & 15)
import React, { useState, useEffect, useMemo } from 'react';
import { ref, onValue, update, push, set } from 'firebase/database';
import { db } from '../../firebase';
import StudySpace from './StudySpace';
import CourseManager from './CourseManager';

const TEST_ACCOUNTS = [
  {
    key: 'alka_teacher',
    name: 'Alka Yadav',
    email: 'alkaydv94@gmail.com',
    username: 'alkayadav_teacher',
    role: 'teacher',
    isVerifiedEducator: true,
    mentorTier: 'full_mentor',
    subject: 'Science & Maths',
    classGrade: 'Class 10'
  },
  {
    key: 'sanvi_student',
    name: 'Sanvi',
    email: 'knowledgebase406@gmail.com',
    username: 'sanvi_learner',
    role: 'student',
    isVerifiedEducator: false,
    mentorTier: 'none',
    subject: 'General Studies',
    classGrade: 'Class 6'
  }
];

function sanitizeUidFromEmail(email = '') {
  return `test_${String(email).toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
}

export default function AdminPanel({ currentUser, onLaunchLiveRoom }) {
  const uid = currentUser?.uid || '';
  const actorName = currentUser?.name || currentUser?.username || 'Admin';

  const [usersMap, setUsersMap] = useState({});
  const [contentMap, setContentMap] = useState({});
  const [reportsMap, setReportsMap] = useState({});
  const [top20Map, setTop20Map] = useState({});
  const [blocklistMap, setBlocklistMap] = useState({});
  const [supportMap, setSupportMap] = useState({});
  const [auditMap, setAuditMap] = useState({});

  const [section, setSection] = useState('users');
  const [statusMsg, setStatusMsg] = useState('');
  const [errMsg, setErrMsg] = useState('');
  const [newHashInput, setNewHashInput] = useState('');
  const [newHashReason, setNewHashReason] = useState('');
  const [replyDrafts, setReplyDrafts] = useState({});
  const [testingTarget, setTestingTarget] = useState(null); // { uid, name, email, role }

  useEffect(() => {
    const subs = [
      onValue(ref(db, 'dreamProject/users'), (s) => setUsersMap(s.val() || {})),
      onValue(ref(db, 'dreamProject/content'), (s) => setContentMap(s.val() || {})),
      onValue(ref(db, 'dreamProject/governance/reports'), (s) => setReportsMap(s.val() || {})),
      onValue(ref(db, 'dreamProject/governance/adminTop20'), (s) => setTop20Map(s.val() || {})),
      onValue(ref(db, 'dreamProject/governance/copyrightBlocklist'), (s) =>
        setBlocklistMap(s.val() || {})
      ),
      onValue(ref(db, 'dreamProject/governance/supportChats'), (s) =>
        setSupportMap(s.val() || {})
      ),
      onValue(ref(db, 'dreamProject/governance/auditLogs'), (s) => setAuditMap(s.val() || {}))
    ];
    return () => subs.forEach((unsub) => unsub());
  }, []);

  const appendAuditLog = async ({ action, targetType, targetId, oldValue, newValue, note = '' }) => {
    if (!uid) return;
    const logRef = push(ref(db, 'dreamProject/governance/auditLogs'));
    await set(logRef, {
      actorUid: uid,
      actorName,
      action,
      targetType,
      targetId,
      oldValue: oldValue ?? null,
      newValue: newValue ?? null,
      note,
      createdAt: Date.now()
    });
  };

  const usersList = useMemo(
    () => Object.entries(usersMap).map(([id, v]) => ({ id, ...(v || {}) })),
    [usersMap]
  );

  // Focus test entries for Alka Yadav (Teacher) & Sanvi (Student)
  const testEntries = useMemo(() => {
    return TEST_ACCOUNTS.map((preset) => {
      const matched = usersList.find(
        (u) => (u.email || '').toLowerCase() === preset.email.toLowerCase()
      );
      const targetUid = matched?.id || sanitizeUidFromEmail(preset.email);
      return {
        ...preset,
        id: targetUid,
        existsInDb: Boolean(matched),
        role: matched?.role || preset.role,
        name: matched?.name || preset.name,
        email: matched?.email || preset.email,
        isVerifiedEducator:
          matched?.isVerifiedEducator !== undefined
            ? matched.isVerifiedEducator
            : preset.isVerifiedEducator
      };
    });
  }, [usersList]);

  const contentList = useMemo(
    () =>
      Object.entries(contentMap)
        .map(([id, v]) => ({ id, ...(v || {}) }))
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)),
    [contentMap]
  );

  const reportsList = useMemo(
    () =>
      Object.entries(reportsMap)
        .map(([id, v]) => ({ id, ...(v || {}) }))
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)),
    [reportsMap]
  );

  const top20Ids = useMemo(() => {
    if (Array.isArray(top20Map)) return top20Map.filter(Boolean);
    return Object.entries(top20Map)
      .filter(([, val]) => Boolean(val))
      .map(([key, val]) => (typeof val === 'string' ? val : key));
  }, [top20Map]);

  const blocklistEntries = useMemo(
    () => Object.entries(blocklistMap).map(([hashKey, v]) => ({ hashKey, ...(v || {}) })),
    [blocklistMap]
  );

  const supportThreads = useMemo(
    () => Object.entries(supportMap).map(([threadUid, v]) => ({ threadUid, ...(v || {}) })),
    [supportMap]
  );

  const auditEntries = useMemo(
    () =>
      Object.entries(auditMap)
        .map(([id, v]) => ({ id, ...(v || {}) }))
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)),
    [auditMap]
  );

  const handleSeedTestAccounts = async () => {
    setErrMsg('');
    setStatusMsg('');
    if (!uid) return;
    try {
      for (const preset of TEST_ACCOUNTS) {
        const matched = usersList.find(
          (u) => (u.email || '').toLowerCase() === preset.email.toLowerCase()
        );
        const targetUid = matched?.id || sanitizeUidFromEmail(preset.email);
        await update(ref(db, `dreamProject/users/${targetUid}`), {
          uid: targetUid,
          name: matched?.name || preset.name,
          email: preset.email,
          username: matched?.username || preset.username,
          role: preset.role,
          mentorTier: preset.mentorTier,
          isVerifiedEducator: preset.isVerifiedEducator,
          subject: preset.subject,
          classGrade: preset.classGrade,
          isTestAccount: true,
          updatedAt: Date.now(),
          createdAt: matched?.createdAt || Date.now()
        });
      }
      await appendAuditLog({
        action: 'seed_test_roles',
        targetType: 'users',
        targetId: 'alka_and_sanvi',
        oldValue: null,
        newValue: 'teacher:alkaydv94@gmail.com, student:knowledgebase406@gmail.com'
      });
      setStatusMsg(
        'Test entries ready: Alka Yadav as Teacher & Sanvi as Student.'
      );
    } catch (err) {
      setErrMsg(err.message || 'Could not seed test accounts.');
    }
  };

  const handleUserRoleChange = async (targetUser, nextRole) => {
    setErrMsg('');
    setStatusMsg('');
    if (!uid || !targetUser?.id) return;
    const prevRole = targetUser.role || 'student';
    const verifiedFlag = nextRole === 'teacher' || nextRole === 'super_admin';
    try {
      await update(ref(db, `dreamProject/users/${targetUser.id}`), {
        uid: targetUser.id,
        name: targetUser.name || 'Test User',
        email: targetUser.email || '',
        role: nextRole,
        isVerifiedEducator: verifiedFlag,
        mentorTier: nextRole === 'teacher' ? 'full_mentor' : 'none',
        isTestAccount: true,
        updatedAt: Date.now()
      });
      if (testingTarget?.uid === targetUser.id) {
        setTestingTarget((prev) => (prev ? { ...prev, role: nextRole } : null));
      }
      await appendAuditLog({
        action: 'user_role_update',
        targetType: 'user',
        targetId: targetUser.id,
        oldValue: prevRole,
        newValue: nextRole
      });
      setStatusMsg(`Updated ${targetUser.name || targetUser.id} role to ${nextRole}.`);
    } catch (err) {
      setErrMsg(err.message || 'Could not update user role (check Firebase rules).');
    }
  };

  const handleModerateContent = async (item, nextStatus) => {
    setErrMsg('');
    setStatusMsg('');
    if (!uid || !item?.id) return;
    const prevStatus = item.moderationStatus || item.status || 'published';
    try {
      await update(ref(db, `dreamProject/content/${item.id}`), {
        moderationStatus: nextStatus,
        visibility: nextStatus === 'published' ? 'public' : 'hidden',
        moderatedAt: Date.now(),
        moderatedBy: uid
      });
      await appendAuditLog({
        action: `content_${nextStatus}`,
        targetType: 'content',
        targetId: item.id,
        oldValue: prevStatus,
        newValue: nextStatus
      });
      setStatusMsg(`Content "${item.title || item.id}" set to ${nextStatus}.`);
    } catch (err) {
      setErrMsg(err.message || 'Could not moderate content.');
    }
  };

  const handleToggleTop20 = async (contentId) => {
    setErrMsg('');
    setStatusMsg('');
    if (!uid || !contentId) return;
    const isPinned = top20Ids.includes(contentId);
    if (!isPinned && top20Ids.length >= 20) {
      setErrMsg('Admin Top 20 already has 20 items. Unpin one first.');
      return;
    }
    try {
      await update(ref(db, 'dreamProject/governance/adminTop20'), {
        [contentId]: isPinned ? null : true
      });
      await appendAuditLog({
        action: isPinned ? 'unpin_top20' : 'pin_top20',
        targetType: 'content',
        targetId: contentId,
        oldValue: isPinned,
        newValue: !isPinned
      });
      setStatusMsg(isPinned ? 'Removed from Admin Top 20.' : 'Pinned to Admin Top 20.');
    } catch (err) {
      setErrMsg(err.message || 'Could not update Admin Top 20.');
    }
  };

  const handleReportStatus = async (report, nextStatus) => {
    setErrMsg('');
    setStatusMsg('');
    if (!uid || !report?.id) return;
    const prevStatus = report.status || 'pending';
    try {
      await update(ref(db, `dreamProject/governance/reports/${report.id}`), {
        status: nextStatus,
        reviewedAt: Date.now(),
        reviewedBy: uid
      });
      await appendAuditLog({
        action: `report_${nextStatus}`,
        targetType: 'report',
        targetId: report.id,
        oldValue: prevStatus,
        newValue: nextStatus
      });
      setStatusMsg(`Report #${report.id.slice(-6)} marked as ${nextStatus}.`);
    } catch (err) {
      setErrMsg(err.message || 'Could not update report status.');
    }
  };

  const handleAddCopyrightHash = async (e) => {
    e.preventDefault();
    setErrMsg('');
    setStatusMsg('');
    const cleanHash = newHashInput.trim().toLowerCase();
    if (!uid || !cleanHash) return;
    try {
      await set(ref(db, `dreamProject/governance/copyrightBlocklist/${cleanHash}`), {
        sha256: cleanHash,
        reason: newHashReason.trim() || 'Confirmed copyright infringement',
        addedBy: uid,
        addedAt: Date.now()
      });
      await appendAuditLog({
        action: 'blocklist_hash_add',
        targetType: 'copyrightBlocklist',
        targetId: cleanHash,
        oldValue: null,
        newValue: cleanHash
      });
      setNewHashInput('');
      setNewHashReason('');
      setStatusMsg('SHA-256 hash added to copyright blocklist.');
    } catch (err) {
      setErrMsg(err.message || 'Could not add hash.');
    }
  };

  const handleRemoveCopyrightHash = async (hashKey) => {
    if (!uid || !hashKey) return;
    await update(ref(db, 'dreamProject/governance/copyrightBlocklist'), {
      [hashKey]: null
    });
    await appendAuditLog({
      action: 'blocklist_hash_remove',
      targetType: 'copyrightBlocklist',
      targetId: hashKey,
      oldValue: hashKey,
      newValue: null
    });
    setStatusMsg('Hash removed from copyright blocklist.');
  };

  const handleSendSupportReply = async (threadUid) => {
    const text = (replyDrafts[threadUid] || '').trim();
    if (!uid || !threadUid || !text) return;
    const msgRef = push(ref(db, `dreamProject/governance/supportChats/${threadUid}/messages`));
    await set(msgRef, {
      senderUid: uid,
      senderName: actorName,
      senderRole: 'admin',
      text,
      createdAt: Date.now()
    });
    await update(ref(db, `dreamProject/governance/supportChats/${threadUid}`), {
      status: 'active',
      updatedAt: Date.now()
    });
    await appendAuditLog({
      action: 'support_reply',
      targetType: 'supportChat',
      targetId: threadUid,
      oldValue: null,
      newValue: text.slice(0, 80)
    });
    setReplyDrafts((prev) => ({ ...prev, [threadUid]: '' }));
    setStatusMsg('Support reply sent.');
  };

  if (!uid) {
    return (
      <div className="card border-0 shadow-sm rounded-4 p-4 bg-white text-center">
        <h5 className="fw-bold mb-2">🛡️ Dream Admin &amp; Safety Panel</h5>
        <p className="text-muted small mb-0">Sign in with your Admin account to access moderation tools.</p>
      </div>
    );
  }

  const pendingReportsCount = reportsList.filter(
    (r) => !r.status || r.status === 'pending' || r.status === 'under_review'
  ).length;

  return (
    <div className="d-flex flex-column gap-3">
      {statusMsg && (
        <div className="alert alert-success py-2 px-3 small rounded-3 mb-0 d-flex justify-content-between align-items-center">
          <span>✅ {statusMsg}</span>
          <button type="button" className="btn-close btn-sm" onClick={() => setStatusMsg('')} />
        </div>
      )}
      {errMsg && (
        <div className="alert alert-danger py-2 px-3 small rounded-3 mb-0 d-flex justify-content-between align-items-center">
          <span>⚠️ {errMsg}</span>
          <button type="button" className="btn-close btn-sm" onClick={() => setErrMsg('')} />
        </div>
      )}

      {/* Section Switcher Bar */}
      <div className="card border-0 shadow-sm rounded-4 p-3 bg-white">
        <div className="d-flex flex-wrap gap-2">
          {[
            { id: 'users', label: '👥 Test Roles (Alka & Sanvi)' },
            { id: 'overview', label: '📊 Overview' },
            { id: 'content', label: `📚 Content & Top 20 (${contentList.length})` },
            { id: 'reports', label: `🚨 Reports & Copyright (${pendingReportsCount})` },
            { id: 'support', label: `💬 Support (${supportThreads.length})` },
            { id: 'audit', label: `📜 Audit Log (${auditEntries.length})` }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id)}
              className={`btn btn-sm rounded-pill px-3 fw-bold ${
                section === tab.id ? 'btn-dark' : 'btn-outline-secondary'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 1. Test Roles (Alka Yadav as Teacher & Sanvi as Student) + Role Features Sandbox */}
      {section === 'users' && (
        <div className="d-flex flex-column gap-3">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <div>
                <h6 className="fw-bold mb-1">🎯 Teacher &amp; Student Test Entries</h6>
                <p className="small text-muted mb-0">
                  Manage Alka Yadav (Teacher) and Sanvi (Student) roles and open their role-specific features right here.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSeedTestAccounts}
                className="btn btn-sm btn-primary rounded-pill px-3 fw-bold"
              >
                + Sync Alka &amp; Sanvi Roles
              </button>
            </div>

            <div className="d-flex flex-column gap-2">
              {testEntries.map((entry) => {
                const isSelected = testingTarget?.uid === entry.id;
                return (
                  <div
                    key={entry.id}
                    className={`p-3 rounded-3 border d-flex flex-wrap justify-content-between align-items-center gap-2 ${
                      isSelected ? 'bg-primary-subtle border-primary' : 'bg-light'
                    }`}
                  >
                    <div>
                      <div className="fw-bold small">
                        {entry.name}{' '}
                        <span className="badge bg-dark rounded-pill ms-1">{entry.role}</span>
                      </div>
                      <div className="text-muted" style={{ fontSize: '12px' }}>
                        {entry.email} • {entry.subject}
                      </div>
                    </div>

                    <div className="d-flex flex-wrap align-items-center gap-2">
                      <select
                        className="form-select form-select-sm rounded-3 bg-white"
                        style={{ maxWidth: '140px' }}
                        value={entry.role}
                        onChange={(e) => handleUserRoleChange(entry, e.target.value)}
                      >
                        <option value="teacher">teacher</option>
                        <option value="student">student</option>
                      </select>

                      <button
                        type="button"
                        onClick={() =>
                          setTestingTarget(
                            isSelected
                              ? null
                              : {
                                  uid: entry.id,
                                  name: entry.name,
                                  email: entry.email,
                                  role: entry.role
                                }
                          )
                        }
                        className={`btn btn-sm rounded-pill px-3 fw-bold ${
                          isSelected ? 'btn-success' : 'btn-outline-primary'
                        }`}
                      >
                        {isSelected
                          ? 'Testing Active'
                          : entry.role === 'teacher'
                          ? 'Open Teacher Features'
                          : 'Open Student Features'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Active Role Testing Workspace Inside Admin Panel */}
          {testingTarget && (
            <div className="card border-primary border-2 shadow-sm rounded-4 p-4 bg-white">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pb-3 mb-3 border-bottom">
                <div>
                  <span className="badge bg-warning text-dark rounded-pill px-3 mb-1">
                    Admin Role Testing Mode
                  </span>
                  <h6 className="fw-bold mb-0">
                    Testing as <strong>{testingTarget.name}</strong> ({testingTarget.role.toUpperCase()})
                  </h6>
                </div>
                <div className="d-flex gap-2">
                  {testingTarget.role === 'teacher' && onLaunchLiveRoom && (
                    <button
                      type="button"
                      onClick={() => onLaunchLiveRoom('')}
                      className="btn btn-sm btn-danger rounded-pill px-3 fw-bold"
                    >
                      🔴 Host Live Room
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setTestingTarget(null)}
                    className="btn btn-sm btn-outline-secondary rounded-pill px-3"
                  >
                    Close Test View
                  </button>
                </div>
              </div>

              {testingTarget.role === 'teacher' ? (
                <CourseManager
                  currentUser={{
                    uid: testingTarget.uid,
                    name: testingTarget.name,
                    email: testingTarget.email,
                    role: 'teacher'
                  }}
                />
              ) : (
                <StudySpace
                  currentUser={{
                    uid: testingTarget.uid,
                    name: testingTarget.name,
                    email: testingTarget.email,
                    role: 'student'
                  }}
                  onLaunchLiveRoom={onLaunchLiveRoom}
                />
              )}
            </div>
          )}
        </div>
      )}

      {/* 2. Overview */}
      {section === 'overview' && (
        <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
          <h5 className="fw-bold mb-3">🛡️ Admin &amp; Safety Control Overview</h5>
          <div className="row g-2">
            <div className="col-6 col-md-3">
              <div className="p-3 rounded-3 bg-light border text-center">
                <div className="small text-muted">Registered Users</div>
                <div className="fs-5 fw-bold">{usersList.length}</div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="p-3 rounded-3 bg-light border text-center">
                <div className="small text-muted">Library Items</div>
                <div className="fs-5 fw-bold">{contentList.length}</div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="p-3 rounded-3 bg-light border text-center">
                <div className="small text-muted">Open Reports</div>
                <div className="fs-5 fw-bold text-danger">{pendingReportsCount}</div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="p-3 rounded-3 bg-light border text-center">
                <div className="small text-muted">Admin Top 20</div>
                <div className="fs-5 fw-bold text-primary">{top20Ids.length}/20</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. Content Moderation & Admin Top 20 */}
      {section === 'content' && (
        <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
          <h6 className="fw-bold mb-3">
            📚 Content Moderation &amp; Admin Top 20 ({top20Ids.length}/20 Pinned)
          </h6>
          {contentList.length === 0 ? (
            <p className="small text-muted mb-0">No content items found in dreamProject/content.</p>
          ) : (
            <div className="d-flex flex-column gap-2">
              {contentList.map((item) => {
                const pinned = top20Ids.includes(item.id);
                const modState = item.moderationStatus || 'published';
                return (
                  <div
                    key={item.id}
                    className="p-3 rounded-3 border d-flex flex-wrap justify-content-between align-items-center gap-2"
                  >
                    <div>
                      <div className="fw-bold small">
                        {item.title || item.id}{' '}
                        <span className="badge bg-secondary-subtle text-dark ms-1">{modState}</span>
                        {pinned && (
                          <span className="badge bg-warning text-dark ms-1">⭐ Top 20</span>
                        )}
                      </div>
                      <div className="text-muted" style={{ fontSize: '12px' }}>
                        {[item.classGrade, item.subject, item.contentType].filter(Boolean).join(' • ')}
                      </div>
                    </div>
                    <div className="d-flex flex-wrap gap-1">
                      <button
                        type="button"
                        onClick={() => handleModerateContent(item, 'published')}
                        className="btn btn-xs btn-outline-success py-1 px-2 rounded-pill"
                        style={{ fontSize: '11.5px' }}
                      >
                        Restore
                      </button>
                      <button
                        type="button"
                        onClick={() => handleModerateContent(item, 'hold')}
                        className="btn btn-xs btn-outline-warning py-1 px-2 rounded-pill"
                        style={{ fontSize: '11.5px' }}
                      >
                        Hold
                      </button>
                      <button
                        type="button"
                        onClick={() => handleModerateContent(item, 'removed')}
                        className="btn btn-xs btn-outline-danger py-1 px-2 rounded-pill"
                        style={{ fontSize: '11.5px' }}
                      >
                        Remove
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleTop20(item.id)}
                        className={`btn btn-xs py-1 px-2 rounded-pill ${
                          pinned ? 'btn-warning fw-bold' : 'btn-outline-primary'
                        }`}
                        style={{ fontSize: '11.5px' }}
                      >
                        {pinned ? 'Unpin Top 20' : 'Pin Top 20'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 4. Reports & Copyright Blocklist */}
      {section === 'reports' && (
        <div className="d-flex flex-column gap-3">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
            <h6 className="fw-bold mb-2">🚨 Safety &amp; Content Reports ({reportsList.length})</h6>
            {reportsList.length === 0 ? (
              <p className="small text-muted mb-0">No reports submitted yet.</p>
            ) : (
              <div className="d-flex flex-column gap-2">
                {reportsList.map((rep) => (
                  <div
                    key={rep.id}
                    className="p-3 rounded-3 border d-flex flex-wrap justify-content-between align-items-center gap-2"
                  >
                    <div>
                      <div className="fw-bold small">
                        {rep.category || 'General Report'} •{' '}
                        <span className="badge bg-info-subtle text-dark">
                          {rep.status || 'pending'}
                        </span>
                      </div>
                      <div className="text-muted small">
                        Target: <code>{rep.targetId || 'N/A'}</code> • {rep.reason || rep.details || ''}
                      </div>
                    </div>
                    <div className="d-flex gap-1">
                      {['under_review', 'resolved', 'rejected'].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => handleReportStatus(rep, st)}
                          className="btn btn-xs btn-outline-dark py-1 px-2 rounded-pill"
                          style={{ fontSize: '11px' }}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
            <h6 className="fw-bold mb-2">
              ©️ Copyright SHA-256 Blocklist ({blocklistEntries.length})
            </h6>
            <form onSubmit={handleAddCopyrightHash} className="row g-2 mb-3">
              <div className="col-md-6">
                <input
                  type="text"
                  className="form-control form-control-sm rounded-3"
                  placeholder="SHA-256 hash fingerprint"
                  value={newHashInput}
                  onChange={(e) => setNewHashInput(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-4">
                <input
                  type="text"
                  className="form-control form-control-sm rounded-3"
                  placeholder="Reason (optional)"
                  value={newHashReason}
                  onChange={(e) => setNewHashReason(e.target.value)}
                />
              </div>
              <div className="col-md-2">
                <button type="submit" className="btn btn-sm btn-danger w-100 fw-bold rounded-3">
                  Block Hash
                </button>
              </div>
            </form>

            {blocklistEntries.length === 0 ? (
              <p className="small text-muted mb-0">No blocked file hashes recorded.</p>
            ) : (
              <div className="d-flex flex-column gap-2">
                {blocklistEntries.map((entry) => (
                  <div
                    key={entry.hashKey}
                    className="p-2 rounded-3 border d-flex justify-content-between align-items-center small"
                  >
                    <div>
                      <code className="text-danger">{entry.sha256 || entry.hashKey}</code>
                      <div className="text-muted" style={{ fontSize: '11.5px' }}>
                        {entry.reason || 'Copyright violation'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveCopyrightHash(entry.hashKey)}
                      className="btn btn-xs btn-outline-secondary py-0 px-2 rounded-pill"
                      style={{ fontSize: '11px' }}
                    >
                      Unblock
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 5. Support Chat */}
      {section === 'support' && (
        <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
          <h6 className="fw-bold mb-3">💬 Admin Support Threads ({supportThreads.length})</h6>
          {supportThreads.length === 0 ? (
            <p className="small text-muted mb-0">No support conversations yet.</p>
          ) : (
            <div className="d-flex flex-column gap-3">
              {supportThreads.map((th) => {
                const msgs = Object.entries(th.messages || {}).map(([mId, m]) => ({
                  id: mId,
                  ...(m || {})
                }));
                return (
                  <div key={th.threadUid} className="p-3 rounded-3 border bg-light">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="fw-bold small">Thread UID: {th.threadUid}</span>
                      <span className="badge bg-primary-subtle text-primary rounded-pill">
                        {th.status || 'pending'}
                      </span>
                    </div>
                    <div className="d-flex flex-column gap-1 mb-2">
                      {msgs.map((m) => (
                        <div key={m.id} className="p-2 rounded bg-white border small">
                          <strong>{m.senderName || m.senderRole || 'User'}:</strong> {m.text}
                        </div>
                      ))}
                    </div>
                    <div className="d-flex gap-2">
                      <input
                        type="text"
                        className="form-control form-control-sm rounded-3 bg-white"
                        placeholder="Write admin reply..."
                        value={replyDrafts[th.threadUid] || ''}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({ ...prev, [th.threadUid]: e.target.value }))
                        }
                      />
                      <button
                        type="button"
                        onClick={() => handleSendSupportReply(th.threadUid)}
                        className="btn btn-sm btn-primary rounded-3 px-3 fw-bold"
                      >
                        Reply
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 6. Immutable Audit Log */}
      {section === 'audit' && (
        <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
          <h6 className="fw-bold mb-2">📜 Append-Only Audit Log ({auditEntries.length})</h6>
          {auditEntries.length === 0 ? (
            <p className="small text-muted mb-0">No administrative actions logged yet.</p>
          ) : (
            <div className="d-flex flex-column gap-2">
              {auditEntries.map((log) => (
                <div key={log.id} className="p-2 rounded-3 border small">
                  <div className="fw-bold">
                    {log.action} • <span className="text-muted fw-normal">{log.actorName}</span>
                  </div>
                  <div className="text-muted" style={{ fontSize: '11.5px' }}>
                    Target: {log.targetType}/{log.targetId} • {String(log.oldValue)} →{' '}
                    {String(log.newValue)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
