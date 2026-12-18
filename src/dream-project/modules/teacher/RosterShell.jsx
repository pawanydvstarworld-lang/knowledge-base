// src/dream-project/modules/teacher/RosterShell.jsx
// Student direct invites, join request approvals & batch roster table
import React, { useState } from 'react';

export default function RosterShell({
  batch,
  onInviteStudent,
  onJoinDecision
}) {
  const [inviteForm, setInviteForm] = useState({
    name: '',
    className: batch?.className || 'Class 10'
  });

  if (!batch) return null;

  const handleSubmitInvite = (e) => {
    e.preventDefault();
    const cleanName = inviteForm.name.trim();
    if (!cleanName) return;
    onInviteStudent?.({
      name: cleanName,
      className: inviteForm.className.trim() || batch.className || 'Class 10'
    });
    setInviteForm({ name: '', className: batch.className || 'Class 10' });
  };

  const joinRequests = batch.joinRequests || [];
  const students = batch.students || [];

  return (
    <section aria-label="Roster Shell" className="card border-0 shadow-sm rounded-4 p-4 bg-white">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h6 className="fw-bold mb-0">Student Invites, Join Requests &amp; Roster</h6>
          <span className="text-muted small">
            Batch: <strong>{batch.title}</strong> • Total Students: <strong>{students.length}</strong>
          </span>
        </div>
        {joinRequests.length > 0 && (
          <span className="badge bg-warning text-dark rounded-pill px-3 py-2">
            {joinRequests.length} Pending Request{joinRequests.length > 1 ? 's' : ''}
          </span>
        )}
      </div>

      {/* Direct Student Invite Form */}
      <form onSubmit={handleSubmitInvite} className="row g-2 mb-3">
        <div className="col-md-5">
          <input
            type="text"
            className="form-control form-control-sm"
            placeholder="Student name for direct invite..."
            value={inviteForm.name}
            onChange={(e) => setInviteForm((prev) => ({ ...prev, name: e.target.value }))}
            required
          />
        </div>
        <div className="col-md-4">
          <input
            type="text"
            className="form-control form-control-sm"
            placeholder="Class (e.g., Class 10)"
            value={inviteForm.className}
            onChange={(e) => setInviteForm((prev) => ({ ...prev, className: e.target.value }))}
          />
        </div>
        <div className="col-md-3">
          <button type="submit" className="btn btn-sm btn-primary rounded-pill w-100 fw-bold">
            + Send Invite
          </button>
        </div>
      </form>

      {/* Pending Join Requests */}
      {joinRequests.length > 0 && (
        <div className="mb-3">
          <div className="small fw-bold mb-2">Join Requests</div>
          <div className="d-flex flex-column gap-2">
            {joinRequests.map((req) => (
              <div
                key={req.id}
                className="p-2 px-3 rounded-3 border bg-warning-subtle d-flex flex-wrap justify-content-between align-items-center gap-2"
              >
                <span className="small fw-semibold">
                  {req.name} {req.className ? `(${req.className})` : ''}
                </span>
                <div className="d-flex gap-2">
                  <button
                    type="button"
                    onClick={() => onJoinDecision?.(req.id, true)}
                    className="btn btn-sm btn-success rounded-pill px-3 py-0 fw-semibold"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => onJoinDecision?.(req.id, false)}
                    className="btn btn-sm btn-outline-danger rounded-pill px-3 py-0 fw-semibold"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Batch Student Roster Table */}
      <div className="table-responsive">
        <table className="table table-sm align-middle small mb-0">
          <thead>
            <tr>
              <th>Student</th>
              <th>Milestone</th>
              <th>Copy-Pen</th>
              <th>Quiz Score</th>
              <th>Attention / Feedback</th>
            </tr>
          </thead>
          <tbody>
            {students.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center text-muted py-3">
                  No students in this batch yet. Send an invite or approve a join request.
                </td>
              </tr>
            ) : (
              students.map((st) => (
                <tr key={st.uid}>
                  <td className="fw-semibold">{st.name}</td>
                  <td>{st.milestone || '—'}</td>
                  <td>{st.copyPen || 'Pending'}</td>
                  <td>{st.quizScore || '—'}</td>
                  <td>
                    {st.needsAttention && (
                      <span className="badge bg-danger rounded-pill me-2">Needs Attention</span>
                    )}
                    <span className="text-muted">{st.feedback || '—'}</span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
