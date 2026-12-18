// src/dream-project/modules/teacher/AssistantsShell.jsx
// Assistant teachers assignment (class, subject & teaching scope)
import React, { useState } from 'react';

const SCOPE_OPTIONS = [
  'Doubts & Copy Check',
  'Notes & Practice Review',
  'Live Co-Host & Quiz Support',
  'Full Subject Teaching Scope'
];

export default function AssistantsShell({
  batch,
  onAddAssistant,
  onRemoveAssistant
}) {
  const [form, setForm] = useState({
    name: '',
    className: batch?.className || 'Class 10',
    subject: '',
    scope: 'Doubts & Copy Check'
  });

  if (!batch) return null;

  const assistants = batch.assistantTeachers || [];

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanName = form.name.trim();
    const cleanSubject = form.subject.trim();
    if (!cleanName || !cleanSubject) return;

    onAddAssistant?.({
      name: cleanName,
      className: form.className.trim() || batch.className || 'Class 10',
      subject: cleanSubject,
      scope: form.scope.trim() || 'Doubts & Copy Check'
    });

    setForm({
      name: '',
      className: batch.className || 'Class 10',
      subject: '',
      scope: 'Doubts & Copy Check'
    });
  };

  return (
    <section aria-label="Assistants Shell" className="card border-0 shadow-sm rounded-4 p-4 bg-white">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h6 className="fw-bold mb-0">Assistant Teachers &amp; Assigned Scope</h6>
          <span className="text-muted small">
            Main teacher keeps batch ownership; assistants handle assigned class/subject scope[span_1](start_span)[span_1](end_span).
          </span>
        </div>
        <span className="badge bg-info-subtle text-dark rounded-pill px-3 py-2">
          {assistants.length} Assistant{assistants.length === 1 ? '' : 's'}
        </span>
      </div>

      {/* Add Assistant Form */}
      <form onSubmit={handleSubmit} className="row g-2 mb-3">
        <div className="col-md-3">
          <input
            type="text"
            className="form-control form-control-sm"
            placeholder="Assistant Teacher Name"
            value={form.name}
            onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
            required
          />
        </div>
        <div className="col-md-2">
          <input
            type="text"
            className="form-control form-control-sm"
            placeholder="Class"
            value={form.className}
            onChange={(e) => setForm((prev) => ({ ...prev, className: e.target.value }))}
          />
        </div>
        <div className="col-md-3">
          <input
            type="text"
            className="form-control form-control-sm"
            placeholder="Subject (e.g., Science)"
            value={form.subject}
            onChange={(e) => setForm((prev) => ({ ...prev, subject: e.target.value }))}
            required
          />
        </div>
        <div className="col-md-2">
          <select
            className="form-select form-select-sm"
            value={form.scope}
            onChange={(e) => setForm((prev) => ({ ...prev, scope: e.target.value }))}
          >
            {SCOPE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
        <div className="col-md-2">
          <button type="submit" className="btn btn-sm btn-primary rounded-pill w-100 fw-bold">
            + Add
          </button>
        </div>
      </form>

      {/* Assigned Assistants List */}
      <div className="d-flex flex-column gap-2">
        {assistants.length === 0 ? (
          <div className="p-3 rounded-3 border bg-light small text-muted text-center">
            No assistant teachers assigned to this batch yet.
          </div>
        ) : (
          assistants.map((at) => (
            <div
              key={at.id}
              className="p-3 rounded-3 border bg-light d-flex flex-wrap justify-content-between align-items-center gap-2"
            >
              <div>
                <div className="fw-bold small">{at.name}</div>
                <div className="small text-muted">
                  Class: <strong>{at.className}</strong> • Subject: <strong>{at.subject}</strong> • Scope: {at.scope}
                </div>
              </div>
              <div className="d-flex align-items-center gap-2">
                <span className="badge bg-info-subtle text-dark rounded-pill px-3 py-2">
                  Scoped Assistant
                </span>
                {typeof onRemoveAssistant === 'function' && (
                  <button
                    type="button"
                    onClick={() => onRemoveAssistant(at.id)}
                    className="btn btn-sm btn-outline-danger rounded-pill px-3"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
