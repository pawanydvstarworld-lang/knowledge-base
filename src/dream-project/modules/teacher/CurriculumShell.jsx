// src/dream-project/modules/teacher/CurriculumShell.jsx
// Subject -> Chapter hierarchy, quick + Add actions & pre-built routine checklist
import React, { useState } from 'react';

const QUICK_ADD_TYPES = ['Notes', 'Quiz', 'Practice', 'Worksheet', 'Daily Task', 'Live Class'];

const ROUTINE_FIELDS = [
  ['notes', 'Notes'],
  ['copyPenPractice', 'Copy-Pen Practice'],
  ['dailyTask', 'Daily Task'],
  ['quizOrWorksheet', 'Quiz / Worksheet'],
  ['liveClasses', 'Live Classes']
];

export default function CurriculumShell({
  batch,
  onAddSubject,
  onAddChapter,
  onOpenAddModal,
  onToggleRoutine
}) {
  const [subjectInput, setSubjectInput] = useState('');
  const [chapterInputs, setChapterInputs] = useState({});

  if (!batch) return null;

  const handleSubjectSubmit = () => {
    const clean = subjectInput.trim();
    if (!clean) return;
    onAddSubject?.(clean);
    setSubjectInput('');
  };

  const handleChapterSubmit = (subjectId) => {
    const key = `${batch.id}__${subjectId}`;
    const clean = (chapterInputs[key] || '').trim();
    if (!clean) return;
    onAddChapter?.(subjectId, clean);
    setChapterInputs((prev) => ({ ...prev, [key]: '' }));
  };

  return (
    <section aria-label="Curriculum Shell" className="card border-0 shadow-sm rounded-4 p-4 bg-white">
      {/* Header & Add Subject */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h6 className="fw-bold mb-0">Subject → Chapter Curriculum &amp; Routine</h6>
          <span className="text-muted small">
            Batch: <strong>{batch.title}</strong> • Assign items &amp; track chapter routine
          </span>
        </div>

        <div className="d-flex gap-2">
          <input
            type="text"
            className="form-control form-control-sm"
            placeholder="New Subject (e.g., Science)"
            value={subjectInput}
            onChange={(e) => setSubjectInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleSubjectSubmit();
              }
            }}
          />
          <button
            type="button"
            onClick={handleSubjectSubmit}
            className="btn btn-sm btn-dark rounded-pill px-3 fw-bold text-nowrap"
          >
            + Subject
          </button>
        </div>
      </div>

      {/* Subjects & Chapters */}
      <div className="d-flex flex-column gap-3">
        {(batch.subjects || []).map((sub) => {
          const cKey = `${batch.id}__${sub.id}`;
          return (
            <div key={sub.id} className="p-3 rounded-3 border bg-light">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <div className="fw-bold">{sub.name}</div>
                <div className="d-flex gap-2">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="New Chapter name..."
                    value={chapterInputs[cKey] || ''}
                    onChange={(e) =>
                      setChapterInputs((prev) => ({ ...prev, [cKey]: e.target.value }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleChapterSubmit(sub.id);
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => handleChapterSubmit(sub.id)}
                    className="btn btn-sm btn-primary rounded-pill px-3 fw-bold text-nowrap"
                  >
                    + Chapter
                  </button>
                </div>
              </div>

              <div className="d-flex flex-column gap-3">
                {(sub.chapters || []).map((ch) => (
                  <div key={ch.id} className="p-3 rounded-3 bg-white border">
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                      <div className="fw-bold small">{ch.title}</div>
                      <div className="d-flex flex-wrap gap-1">
                        {QUICK_ADD_TYPES.map((type) => (
                          <button
                            key={type}
                            type="button"
                            onClick={() =>
                              onOpenAddModal?.({
                                subjectId: sub.id,
                                chapterId: ch.id,
                                type
                              })
                            }
                            className="btn btn-sm btn-outline-primary rounded-pill px-2 py-0"
                            style={{ fontSize: '11px' }}
                          >
                            + {type}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Pre-built Chapter Routine Checklist */}
                    <div className="d-flex flex-wrap gap-3 small p-2 rounded bg-light mb-2">
                      {ROUTINE_FIELDS.map(([field, label]) => (
                        <label key={field} className="d-flex align-items-center gap-1 mb-0">
                          <input
                            type="checkbox"
                            checked={Boolean(ch.routineChecklist?.[field])}
                            onChange={() => onToggleRoutine?.(sub.id, ch.id, field)}
                          />
                          <span>{label}</span>
                        </label>
                      ))}
                    </div>

                    {/* Assigned Items Chips */}
                    {(ch.items || []).length > 0 && (
                      <div className="d-flex flex-wrap gap-2">
                        {ch.items.map((item) => (
                          <span
                            key={item.id}
                            className="badge bg-secondary-subtle text-dark rounded-pill px-3 py-2"
                          >
                            {item.type}: {item.title}
                            {item.dueDate ? ` (Due: ${item.dueDate})` : ''}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
