// CourseManager.jsx — Teacher Course & Batch Manager (Step 4 Part 2)
import React, { useState, useEffect, useMemo } from 'react';
import { ref, onValue, push, set, update } from 'firebase/database';
import { db } from '../../firebase';

export default function CourseManager({ currentUser }) {
  const uid = currentUser?.uid || '';

  const [coursesList, setCoursesList] = useState([]);
  const [contentMap, setContentMap] = useState({});
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [errMsg, setErrMsg] = useState('');

  // Create Course Form States
  const [title, setTitle] = useState('');
  const [classGrade, setClassGrade] = useState('Class 10');
  const [subject, setSubject] = useState('Mathematics');
  const [joinMode, setJoinMode] = useState('open'); // open | approval | invite
  const [visibility, setVisibility] = useState('public'); // public | private
  const [creating, setCreating] = useState(false);

  // Assignment & Announcement States
  const [assignTitle, setAssignTitle] = useState('');
  const [assignContentId, setAssignContentId] = useState('');
  const [assignDueDate, setAssignDueDate] = useState('');
  const [assignPriority, setAssignPriority] = useState('Normal');
  const [announcementText, setAnnouncementText] = useState('');
  const [inviteStudentUid, setInviteStudentUid] = useState('');

  useEffect(() => {
    const coursesRef = ref(db, 'dreamProject/courses');
    const unsub = onValue(coursesRef, (snap) => {
      const raw = snap.val() || {};
      const list = Object.entries(raw).map(([id, val]) => ({ id, ...(val || {}) }));
      list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      setCoursesList(list);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const contentRef = ref(db, 'dreamProject/content');
    const unsub = onValue(contentRef, (snap) => {
      setContentMap(snap.val() || {});
    });
    return () => unsub();
  }, []);

  const activeCourse = useMemo(() => {
    if (!coursesList.length) return null;
    return coursesList.find((c) => c.id === selectedCourseId) || coursesList[0];
  }, [coursesList, selectedCourseId]);

  const isCourseOwner = Boolean(uid && activeCourse && activeCourse.ownerId === uid);
  const isEnrolled = Boolean(uid && activeCourse && activeCourse.roster?.[uid]);
  const hasPendingRequest = Boolean(uid && activeCourse && activeCourse.joinRequests?.[uid]);

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    setErrMsg('');
    setStatusMsg('');
    if (!uid) {
      setErrMsg('Please sign in first to create a course or batch.');
      return;
    }
    if (!title.trim()) {
      setErrMsg('Please enter a course or batch title.');
      return;
    }

    setCreating(true);
    try {
      const coursesRef = ref(db, 'dreamProject/courses');
      const newRef = push(coursesRef);
      const newCourse = {
        title: title.trim(),
        classGrade: classGrade.trim() || 'General',
        subject: subject.trim() || 'General',
        ownerId: uid,
        ownerName: currentUser.name || 'Educator',
        visibility,
        joinMode,
        starIncludedCategories: {
          quiz: true,
          mock: true,
          worksheet: true
        },
        roster: {
          [uid]: {
            name: currentUser.name || 'Educator',
            role: 'owner',
            joinedAt: Date.now()
          }
        },
        createdAt: Date.now()
      };
      await set(newRef, newCourse);
      setSelectedCourseId(newRef.key);
      setTitle('');
      setStatusMsg(`Course "${newCourse.title}" created!`);
    } catch (err) {
      setErrMsg(err.message || 'Could not create course.');
    } finally {
      setCreating(false);
    }
  };

  const handleJoinCourse = async (course) => {
    setErrMsg('');
    setStatusMsg('');
    if (!uid || !course) return;

    const mode = course.joinMode || 'open';
    if (mode === 'open') {
      await update(ref(db, `dreamProject/courses/${course.id}/roster/${uid}`), {
        name: currentUser.name || 'Learner',
        role: 'student',
        joinedAt: Date.now()
      });
      setStatusMsg(`Joined "${course.title}"!`);
    } else if (mode === 'approval') {
      await update(ref(db, `dreamProject/courses/${course.id}/joinRequests/${uid}`), {
        name: currentUser.name || 'Learner',
        requestedAt: Date.now(),
        status: 'pending'
      });
      setStatusMsg(`Join request sent for "${course.title}". Waiting for owner approval.`);
    } else {
      setErrMsg('This batch uses Invite / Direct Add. Ask your Teacher/Mentor for an invite.');
    }
  };

  const handleApproveRequest = async (studentUid, reqInfo) => {
    if (!isCourseOwner || !activeCourse || !studentUid) return;
    await update(ref(db, `dreamProject/courses/${activeCourse.id}/roster/${studentUid}`), {
      name: reqInfo?.name || 'Student',
      role: 'student',
      joinedAt: Date.now()
    });
    await update(ref(db, `dreamProject/courses/${activeCourse.id}/joinRequests`), {
      [studentUid]: null
    });
    setStatusMsg(`Approved ${reqInfo?.name || studentUid} into the course.`);
  };

  const handleRejectRequest = async (studentUid) => {
    if (!isCourseOwner || !activeCourse || !studentUid) return;
    await update(ref(db, `dreamProject/courses/${activeCourse.id}/joinRequests`), {
      [studentUid]: null
    });
    setStatusMsg('Join request removed.');
  };

  const handleDirectInviteAdd = async (e) => {
    e.preventDefault();
    if (!isCourseOwner || !activeCourse || !inviteStudentUid.trim()) return;
    const targetUid = inviteStudentUid.trim();
    await update(ref(db, `dreamProject/courses/${activeCourse.id}/roster/${targetUid}`), {
      name: `Invited Learner (${targetUid.slice(0, 6)})`,
      role: 'student',
      joinedAt: Date.now()
    });
    setInviteStudentUid('');
    setStatusMsg(`Added student (${targetUid}) to roster.`);
  };

  const handleAddAssignment = async (e) => {
    e.preventDefault();
    if (!isCourseOwner || !activeCourse || !assignTitle.trim()) return;
    const assignRef = push(ref(db, `dreamProject/courses/${activeCourse.id}/assignments`));
    await set(assignRef, {
      title: assignTitle.trim(),
      contentId: assignContentId || '',
      dueDate: assignDueDate || 'No deadline',
      priority: assignPriority,
      createdBy: uid,
      createdAt: Date.now()
    });
    setAssignTitle('');
    setAssignContentId('');
    setAssignDueDate('');
    setStatusMsg('Assignment added to course.');
  };

  const handlePostAnnouncement = async (e) => {
    e.preventDefault();
    if (!isCourseOwner || !activeCourse || !announcementText.trim()) return;
    // Plain text-only announcement guardrail
    const plainText = announcementText.replace(/<[^>]*>/g, '').trim();
    if (!plainText) return;

    const annRef = push(ref(db, `dreamProject/courses/${activeCourse.id}/announcements`));
    await set(annRef, {
      text: plainText,
      authorName: currentUser.name || 'Educator',
      createdAt: Date.now()
    });
    setAnnouncementText('');
    setStatusMsg('Text announcement posted.');
  };

  const handleUpdateCourseMode = async (nextJoinMode) => {
    if (!isCourseOwner || !activeCourse) return;
    await update(ref(db, `dreamProject/courses/${activeCourse.id}`), {
      joinMode: nextJoinMode
    });
    setStatusMsg(`Course join mode updated to "${nextJoinMode}".`);
  };

  if (!uid) {
    return (
      <div className="card border-0 shadow-sm rounded-4 p-4 bg-white text-center">
        <h5 className="fw-bold mb-2">🎓 Courses &amp; Batch Manager</h5>
        <p className="text-muted small mb-0">
          Sign in to create or join batches, assign worksheets, and post announcements.
        </p>
      </div>
    );
  }

  const rosterEntries = Object.entries(activeCourse?.roster || {});
  const requestEntries = Object.entries(activeCourse?.joinRequests || {}).filter(([, v]) => Boolean(v));
  const assignmentEntries = Object.entries(activeCourse?.assignments || {});
  const announcementEntries = Object.entries(activeCourse?.announcements || {}).reverse();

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

      {/* Create Course / Batch Card */}
      <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
          <h5 className="fw-bold mb-0">🏫 Create Course / Study Batch</h5>
          <span className="badge bg-primary-subtle text-primary rounded-pill px-3">
            Single-Owner Workspace
          </span>
        </div>

        <form onSubmit={handleCreateCourse} className="row g-2">
          <div className="col-md-5">
            <input
              type="text"
              className="form-control form-control-sm rounded-3"
              placeholder="Batch Title (e.g., Class 10 Maths Warriors)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div className="col-md-3">
            <input
              type="text"
              className="form-control form-control-sm rounded-3"
              placeholder="Class (e.g., Class 10)"
              value={classGrade}
              onChange={(e) => setClassGrade(e.target.value)}
            />
          </div>
          <div className="col-md-4">
            <input
              type="text"
              className="form-control form-control-sm rounded-3"
              placeholder="Subject (e.g., Science, Maths)"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>
          <div className="col-md-4">
            <select
              className="form-select form-select-sm rounded-3"
              value={joinMode}
              onChange={(e) => setJoinMode(e.target.value)}
            >
              <option value="open">Join Mode: Open Join</option>
              <option value="approval">Join Mode: Approval Required</option>
              <option value="invite">Join Mode: Invite / Direct Add</option>
            </select>
          </div>
          <div className="col-md-4">
            <select
              className="form-select form-select-sm rounded-3"
              value={visibility}
              onChange={(e) => setVisibility(e.target.value)}
            >
              <option value="public">Visibility: Public</option>
              <option value="private">Visibility: Private</option>
            </select>
          </div>
          <div className="col-md-4">
            <button
              type="submit"
              disabled={creating}
              className="btn btn-primary btn-sm w-100 fw-bold rounded-3"
            >
              {creating ? 'Creating...' : '+ Create Batch'}
            </button>
          </div>
        </form>
      </div>

      {/* Course Selector & Active Batch Workspace */}
      <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
        <h6 className="fw-bold mb-2">📚 Available Courses &amp; Batches ({coursesList.length})</h6>

        {coursesList.length === 0 ? (
          <p className="small text-muted mb-0">No batches created yet. Create one above to start.</p>
        ) : (
          <>
            <div className="d-flex flex-wrap gap-2 mb-3">
              {coursesList.map((c) => {
                const selected = activeCourse?.id === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedCourseId(c.id)}
                    className={`btn btn-sm rounded-pill px-3 ${
                      selected ? 'btn-dark fw-bold' : 'btn-outline-secondary'
                    }`}
                  >
                    {c.title} ({c.joinMode || 'open'})
                  </button>
                );
              })}
            </div>

            {activeCourse && (
              <div className="border rounded-4 p-3 bg-light">
                <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
                  <div>
                    <h6 className="fw-bold mb-1">{activeCourse.title}</h6>
                    <div className="small text-muted">
                      Owner: <strong>{activeCourse.ownerName || activeCourse.ownerId}</strong> •{' '}
                      {[activeCourse.classGrade, activeCourse.subject].filter(Boolean).join(' • ')} •
                      Roster: <strong>{rosterEntries.length}</strong>
                    </div>
                  </div>

                  {!isCourseOwner && (
                    <div>
                      {isEnrolled ? (
                        <span className="badge bg-success rounded-pill px-3 py-2">
                          ✅ Enrolled Member
                        </span>
                      ) : hasPendingRequest ? (
                        <span className="badge bg-warning text-dark rounded-pill px-3 py-2">
                          ⏳ Request Pending
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleJoinCourse(activeCourse)}
                          className="btn btn-sm btn-primary rounded-pill px-3 fw-bold"
                        >
                          {activeCourse.joinMode === 'approval'
                            ? 'Request to Join'
                            : activeCourse.joinMode === 'invite'
                            ? 'Invite Only'
                            : 'Join Batch'}
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Owner Management Controls */}
                {isCourseOwner && (
                  <div className="d-flex flex-wrap align-items-center gap-2 mb-3 pb-2 border-bottom">
                    <span className="small fw-bold text-secondary">Join Mode:</span>
                    {['open', 'approval', 'invite'].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => handleUpdateCourseMode(m)}
                        className={`btn btn-xs py-0 px-2 rounded-pill ${
                          (activeCourse.joinMode || 'open') === m
                            ? 'btn-primary fw-bold'
                            : 'btn-outline-dark'
                        }`}
                        style={{ fontSize: '12px' }}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                )}

                {/* Pending Join Requests (Owner) */}
                {isCourseOwner && requestEntries.length > 0 && (
                  <div className="mb-3 p-2 rounded-3 bg-white border">
                    <div className="small fw-bold text-warning-emphasis mb-2">
                      📥 Pending Join Requests ({requestEntries.length})
                    </div>
                    <div className="d-flex flex-column gap-2">
                      {requestEntries.map(([reqUid, reqInfo]) => (
                        <div
                          key={reqUid}
                          className="d-flex justify-content-between align-items-center small"
                        >
                          <span>
                            <strong>{reqInfo?.name || 'Student'}</strong> ({reqUid.slice(0, 8)}...)
                          </span>
                          <div className="d-flex gap-1">
                            <button
                              type="button"
                              onClick={() => handleApproveRequest(reqUid, reqInfo)}
                              className="btn btn-xs btn-success py-0 px-2 rounded-pill"
                              style={{ fontSize: '11px' }}
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRejectRequest(reqUid)}
                              className="btn btn-xs btn-outline-danger py-0 px-2 rounded-pill"
                              style={{ fontSize: '11px' }}
                            >
                              Reject
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Direct Student Invite / Add (Owner) */}
                {isCourseOwner && (
                  <form onSubmit={handleDirectInviteAdd} className="d-flex gap-2 mb-3">
                    <input
                      type="text"
                      className="form-control form-control-sm rounded-3 bg-white"
                      placeholder="Direct Add by Student UID..."
                      value={inviteStudentUid}
                      onChange={(e) => setInviteStudentUid(e.target.value)}
                    />
                    <button type="submit" className="btn btn-sm btn-outline-primary rounded-3 px-3 fw-bold">
                      + Add Student
                    </button>
                  </form>
                )}

                {/* Assign Content / Task Form (Owner) */}
                {isCourseOwner && (
                  <form onSubmit={handleAddAssignment} className="row g-2 mb-3 p-2 rounded-3 bg-white border">
                    <div className="col-12 small fw-bold text-primary">📌 Assign Worksheet / Task</div>
                    <div className="col-md-5">
                      <input
                        type="text"
                        className="form-control form-control-sm rounded-3"
                        placeholder="Task Title (e.g., Practice Ch 5 MCQs)"
                        value={assignTitle}
                        onChange={(e) => setAssignTitle(e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-md-3">
                      <select
                        className="form-select form-select-sm rounded-3"
                        value={assignContentId}
                        onChange={(e) => setAssignContentId(e.target.value)}
                      >
                        <option value="">Custom Task (No Library Item)</option>
                        {Object.entries(contentMap).map(([cid, cObj]) => (
                          <option key={cid} value={cid}>
                            {cObj?.title || cid}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-2">
                      <input
                        type="date"
                        className="form-control form-control-sm rounded-3"
                        value={assignDueDate}
                        onChange={(e) => setAssignDueDate(e.target.value)}
                      />
                    </div>
                    <div className="col-md-2">
                      <button type="submit" className="btn btn-sm btn-success w-100 fw-bold rounded-3">
                        Assign
                      </button>
                    </div>
                  </form>
                )}

                {/* Assignments List */}
                <div className="mb-3">
                  <div className="small fw-bold mb-1">📝 Assigned Tasks ({assignmentEntries.length})</div>
                  {assignmentEntries.length === 0 ? (
                    <div className="text-muted small">No assignments in this batch yet.</div>
                  ) : (
                    <div className="d-flex flex-column gap-1">
                      {assignmentEntries.map(([aId, a]) => (
                        <div
                          key={aId}
                          className="p-2 rounded-3 bg-white border d-flex justify-content-between align-items-center small"
                        >
                          <div>
                            <strong>{a.title}</strong>
                            <div className="text-muted" style={{ fontSize: '11.5px' }}>
                              Due: {a.dueDate || 'No deadline'} • Priority: {a.priority || 'Normal'}
                            </div>
                          </div>
                          <span className="badge bg-primary-subtle text-primary rounded-pill">
                            Assigned
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Text-Only Announcements */}
                <div>
                  <div className="small fw-bold mb-1">📢 Text Announcements ({announcementEntries.length})</div>
                  {isCourseOwner && (
                    <form onSubmit={handlePostAnnouncement} className="d-flex gap-2 mb-2">
                      <input
                        type="text"
                        maxLength="280"
                        className="form-control form-control-sm rounded-3 bg-white"
                        placeholder="Write a plain-text batch announcement..."
                        value={announcementText}
                        onChange={(e) => setAnnouncementText(e.target.value)}
                      />
                      <button type="submit" className="btn btn-sm btn-dark rounded-3 px-3 fw-bold">
                        Post
                      </button>
                    </form>
                  )}
                  {announcementEntries.length === 0 ? (
                    <div className="text-muted small">No announcements posted yet.</div>
                  ) : (
                    <div className="d-flex flex-column gap-1">
                      {announcementEntries.map(([annId, ann]) => (
                        <div key={annId} className="p-2 rounded-3 bg-white border small">
                          <div>{ann.text}</div>
                          <div className="text-muted" style={{ fontSize: '11px' }}>
                            By {ann.authorName || 'Educator'}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
