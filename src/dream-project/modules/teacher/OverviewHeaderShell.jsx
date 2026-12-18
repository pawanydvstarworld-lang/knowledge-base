// src/dream-project/modules/teacher/OverviewHeaderShell.jsx
import React from 'react';

export default function OverviewHeaderShell({
  teacherName = 'Teacher Slot',
  teacherPhoto = '',
  activeBatch,
  batches = [],
  upcomingSchedule,
  isLiveActive = false,
  onSelectBatch,
  onToggleMode,
  onOpenCreateBatch,
  onLaunchLiveRoom
}) {
  return (
    <header aria-label="Teacher Panel Overview Header" className="d-flex flex-column gap-3 mb-3">
      {/* Top Header & Quick Action Slots */}
      <div className="card border-0 shadow-sm rounded-4 p-3 bg-white">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div className="d-flex align-items-center gap-3">
            {teacherPhoto ? (
              <img
                src={teacherPhoto}
                alt={teacherName}
                width="48"
                height="48"
                className="rounded-circle border object-fit-cover"
              />
            ) : (
              <div
                className="rounded-circle bg-light border d-flex align-items-center justify-content-center"
                style={{ width: 48, height: 48 }}
              >
                👨‍🏫
              </div>
            )}
            <div>
              <div className="d-flex flex-wrap align-items-center gap-2">
                <h5 className="fw-bold mb-0">{teacherName}</h5>
                <span className="badge bg-primary-subtle text-primary rounded-pill">
                  Desktop Teacher Panel
                </span>
                <span className="badge bg-success-subtle text-success rounded-pill">
                  Free Mode
                </span>
              </div>
              <div className="small text-muted">
                Batch: <strong>{activeBatch?.title || 'Select Batch'}</strong> •{' '}
                {activeBatch?.className || 'Class'} • {activeBatch?.coachingName || 'Coaching Centre'}
              </div>
            </div>
          </div>

          <div className="d-flex flex-wrap gap-2">
            {typeof onLaunchLiveRoom === 'function' && (
              <button
                type="button"
                onClick={() => onLaunchLiveRoom('')}
                className="btn btn-sm btn-outline-danger rounded-pill px-3 fw-bold"
              >
                🔴 Open Live Room
              </button>
            )}
            <button
              type="button"
              onClick={onOpenCreateBatch}
              className="btn btn-sm btn-primary rounded-pill px-4 fw-bold"
            >
              + Create Batch
            </button>
          </div>
        </div>

        {/* Batch Switcher Strip */}
        <div className="d-flex flex-wrap gap-2 mt-3 pt-2 border-top">
          {batches.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => onSelectBatch?.(b.id)}
              className={`btn btn-sm rounded-pill px-3 ${
                b.id === activeBatch?.id ? 'btn-dark fw-bold' : 'btn-light border'
              }`}
            >
              {b.title || 'Untitled Batch'}
            </button>
          ))}
        </div>
      </div>

      {/* Overview Cards: Batch Banner + Mode Toggles + Upcoming Class */}
      {activeBatch && (
        <div className="row g-3">
          <div className="col-xl-8">
            <div className="card border-0 shadow-sm rounded-4 p-3 h-100 bg-white">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
                <div>
                  <div className="fw-bold">{activeBatch.title}</div>
                  <div className="small text-muted">
                    {activeBatch.description || 'Batch description & coaching centre overview.'}
                  </div>
                </div>

                <div className="d-flex flex-wrap gap-2">
                  {[
                    ['liveClasses', 'Live Classes'],
                    ['quizzes', 'Quizzes'],
                    ['autoAssist', 'App Auto-Assist']
                  ].map(([key, label]) => {
                    const isOn = Boolean(activeBatch.modes?.[key]);
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => onToggleMode?.(key)}
                        className={`btn btn-sm rounded-pill px-3 fw-bold ${
                          isOn ? 'btn-success' : 'btn-outline-secondary'
                        }`}
                      >
                        {label}: {isOn ? 'ON' : 'OFF'}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="col-xl-4">
            <div className="card border-0 shadow-sm rounded-4 p-3 h-100 bg-white">
              <div className="d-flex justify-content-between align-items-center mb-1">
                <span className="small fw-bold text-primary">Upcoming Class</span>
                {isLiveActive && <span className="badge bg-danger rounded-pill">LIVE</span>}
              </div>
              <div className="small text-muted">
                {upcomingSchedule
                  ? `${upcomingSchedule.topic} • ${upcomingSchedule.date} ${upcomingSchedule.time}`
                  : 'No upcoming class scheduled yet.'}
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
