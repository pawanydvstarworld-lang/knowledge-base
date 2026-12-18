// src/dream-project/modules/teacher/CopyBoxShell.jsx
// End-of-class copy photo chat box, Needs Check / Checked filters & teacher feedback replies
import React, { useMemo, useState } from 'react';
import { validateUploadSecurity } from './WorksheetsShell';

const FILTERS = ['All', 'Needs Check', 'Checked'];

export default function CopyBoxShell({
  batch,
  onSubmitCopyPhoto,
  onMarkCopyChecked,
  onError
}) {
  const [filter, setFilter] = useState('All');
  const [draft, setDraft] = useState({
    studentName: '',
    chapter: '',
    photoFile: null,
    caption: ''
  });
  const [feedbackInputs, setFeedbackInputs] = useState({});

  if (!batch) return null;

  const submissions = batch.copySubmissions || [];

  const pendingCount = useMemo(
    () => submissions.filter((c) => c.status === 'Needs Check').length,
    [submissions]
  );

  const filteredSubmissions = useMemo(() => {
    if (filter === 'All') return submissions;
    return submissions.filter((c) => c.status === filter);
  }, [submissions, filter]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!draft.studentName.trim()) return;

    const check = await validateUploadSecurity({
      file: draft.photoFile,
      textFields: [draft.studentName, draft.chapter, draft.caption]
    });

    if (!check.ok) {
      onError?.(check.error);
      return;
    }

    onSubmitCopyPhoto?.({
      studentName: draft.studentName.trim(),
      chapter: draft.chapter.trim() || 'Current Chapter',
      fileName: draft.photoFile?.name || 'copy-photo.jpg',
      caption: draft.caption.trim()
    });

    setDraft({
      studentName: '',
      chapter: '',
      photoFile: null,
      caption: ''
    });
  };

  const handleCheck = (subId, existingFeedback = '') => {
    const reply = (feedbackInputs[subId] ?? existingFeedback ?? '').trim();
    onMarkCopyChecked?.(subId, reply || 'Checked by teacher.');
  };

  return (
    <section aria-label="Copy Box Shell" className="card border-0 shadow-sm rounded-4 p-4 bg-white">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h6 className="fw-bold mb-0">End-of-Class Copy Photo Chat Box &amp; Checking Flow</h6>
          <span className="text-muted small">
            Pending: <strong>{pendingCount}</strong> • Total: <strong>{submissions.length}</strong>
          </span>
        </div>

        <div className="btn-group btn-group-sm">
          {FILTERS.map((flt) => (
            <button
              key={flt}
              type="button"
              onClick={() => setFilter(flt)}
              className={`btn ${filter === flt ? 'btn-dark fw-bold' : 'btn-outline-secondary'}`}
            >
              {flt}
            </button>
          ))}
        </div>
      </div>

      {/* End-of-Class Copy Submission / Log Form */}
      <form onSubmit={handleSubmit} className="row g-2 p-3 rounded-3 border bg-light mb-3">
        <div className="col-12 small fw-bold">
          Submit / Log Student Copy Photo (End of Class)
        </div>
        <div className="col-md-3">
          <input
            type="text"
            className="form-control form-control-sm"
            placeholder="Student Name"
            value={draft.studentName}
            onChange={(e) => setDraft((p) => ({ ...p, studentName: e.target.value }))}
            required
          />
        </div>
        <div className="col-md-3">
          <input
            type="text"
            className="form-control form-control-sm"
            placeholder="Chapter"
            value={draft.chapter}
            onChange={(e) => setDraft((p) => ({ ...p, chapter: e.target.value }))}
          />
        </div>
        <div className="col-md-3">
          <input
            type="file"
            accept="image/webp,image/png,image/jpeg"
            className="form-control form-control-sm"
            onChange={(e) => setDraft((p) => ({ ...p, photoFile: e.target.files?.[0] || null }))}
          />
        </div>
        <div className="col-md-3">
          <button type="submit" className="btn btn-sm btn-primary rounded-pill w-100 fw-bold">
            Send Copy Photo
          </button>
        </div>
      </form>

      {/* Submissions List */}
      <div className="d-flex flex-column gap-2">
        {filteredSubmissions.length === 0 ? (
          <div className="p-3 rounded-3 border bg-light small text-muted text-center">
            No copy submissions in "{filter}".
          </div>
        ) : (
          filteredSubmissions.map((item) => {
            const isChecked = item.status === 'Checked';
            return (
              <div key={item.id} className="p-3 rounded-3 border bg-white">
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                  <div>
                    <div className="fw-bold small">
                      {item.studentName} • <span className="text-muted">{item.chapter}</span>
                    </div>
                    <div className="small text-muted">
                      File: {item.fileName} • {item.submittedAt || 'End of Class'}
                    </div>
                  </div>
                  <span
                    className={`badge rounded-pill ${
                      isChecked ? 'bg-success' : 'bg-warning text-dark'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                {item.feedback && (
                  <div className="small text-secondary bg-light p-2 rounded mb-2">
                    <strong>Feedback:</strong> {item.feedback}
                  </div>
                )}

                <div className="d-flex gap-2">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Write teacher feedback reply..."
                    value={feedbackInputs[item.id] ?? item.feedback ?? ''}
                    onChange={(e) =>
                      setFeedbackInputs((p) => ({ ...p, [item.id]: e.target.value }))
                    }
                  />
                  <button
                    type="button"
                    onClick={() => handleCheck(item.id, item.feedback)}
                    className="btn btn-sm btn-success rounded-pill px-3 fw-bold text-nowrap"
                  >
                    Mark Checked
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
