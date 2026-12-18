// src/dream-project/modules/teacher/LiveTeachShell.jsx
// Unified Teach Live room controls, embed/external fallback, side-panel quiz/notes/diagram & scheduling
import React, { useState } from 'react';

const QUIZ_SEAT_CAP = 20;

function toEmbedUrl(url = '') {
  const raw = String(url || '').trim();
  if (!raw) return '';
  const match = raw.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|live\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  return match?.[1] ? `https://www.youtube.com/embed/${match[1]}` : '';
}

export default function LiveTeachShell({
  batch,
  onUpdateLiveTeach,
  onToggleTeachLive,
  onLaunchInstantQuiz,
  onReturnFromQuiz,
  onScheduleClass
}) {
  const [customQuizQ, setCustomQuizQ] = useState('');
  const [customQuizOpts, setCustomQuizOpts] = useState('Option A, Option B, Option C, Option D');
  const [scheduleForm, setScheduleForm] = useState({
    date: '',
    time: '',
    topic: '',
    platform: 'YouTube Live',
    link: ''
  });

  if (!batch) return null;

  const live = batch.liveTeach || {};
  const embedUrl = toEmbedUrl(live.streamUrl);

  const handleScheduleSubmit = (e) => {
    e.preventDefault();
    if (!scheduleForm.topic.trim() || !scheduleForm.date || !scheduleForm.time) return;
    onScheduleClass?.({
      ...scheduleForm,
      topic: scheduleForm.topic.trim(),
      link: scheduleForm.link.trim()
    });
    setScheduleForm({ date: '', time: '', topic: '', platform: 'YouTube Live', link: '' });
  };

  return (
    <section aria-label="Live Teach Shell" className="row g-3">
      <div className="col-lg-7">
        <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <div>
              <h6 className="fw-bold mb-0">Unified Teach Live Room</h6>
              <div className="small text-muted">
                Host / Controller / Observer • Seat Cap: <strong>{QUIZ_SEAT_CAP}</strong> • Responses:{' '}
                <strong>{live.responsesCount || 0}</strong>
              </div>
            </div>
            <div className="d-flex gap-2">
              {!live.active ? (
                <button
                  type="button"
                  onClick={() => onToggleTeachLive?.(true)}
                  className="btn btn-sm btn-danger rounded-pill px-3 fw-bold"
                >
                  ▶ Start Teach Live
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onToggleTeachLive?.(false)}
                  className="btn btn-sm btn-outline-dark rounded-pill px-3 fw-bold"
                >
                  ■ End Teach Live
                </button>
              )}
            </div>
          </div>

          <div className="row g-2 mb-3">
            <div className="col-md-4">
              <select
                className="form-select form-select-sm"
                value={live.platform || 'YouTube Live'}
                onChange={(e) => onUpdateLiveTeach?.({ platform: e.target.value })}
              >
                <option value="YouTube Live">YouTube Live</option>
                <option value="Google Meet">Google Meet</option>
                <option value="Custom Stream">Custom Link</option>
              </select>
            </div>
            <div className="col-md-8">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Paste YouTube Live / Google Meet / Stream URL..."
                value={live.streamUrl || ''}
                onChange={(e) => onUpdateLiveTeach?.({ streamUrl: e.target.value })}
              />
            </div>
          </div>

          {embedUrl ? (
            <div className="ratio ratio-16x9 rounded-3 overflow-hidden border mb-3">
              <iframe src={embedUrl} title="Live Stream Preview" allowFullScreen />
            </div>
          ) : (
            <div className="p-3 rounded-3 border bg-light d-flex justify-content-between align-items-center mb-3">
              <div className="small">
                <strong>{live.platform || 'External Session'}</strong> — Embed not available or external launch fallback.
              </div>
              {live.streamUrl && (
                <a
                  href={live.streamUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-sm btn-primary rounded-pill px-3 fw-bold"
                >
                  Launch External ↗
                </a>
              )}
            </div>
          )}

          <div className="p-3 rounded-3 border bg-light">
            <div className="small fw-bold mb-2">Instant Quiz Trigger &amp; Smooth Return</div>
            <div className="row g-2 mb-2">
              <div className="col-md-6">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Quick live question..."
                  value={customQuizQ}
                  onChange={(e) => setCustomQuizQ(e.target.value)}
                />
              </div>
              <div className="col-md-6">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Options (comma-separated)"
                  value={customQuizOpts}
                  onChange={(e) => setCustomQuizOpts(e.target.value)}
                />
              </div>
            </div>
            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  onLaunchInstantQuiz?.({
                    question: customQuizQ.trim() || live.quizQuestion || 'Quick Class Check Question',
                    options: customQuizOpts
                      .split(',')
                      .map((o) => o.trim())
                      .filter(Boolean)
                  })
                }
                className="btn btn-sm btn-success rounded-pill px-3 fw-bold"
              >
                ⚡ Launch Instant Quiz
              </button>
              {live.quizActive && (
                <button
                  type="button"
                  onClick={() => onReturnFromQuiz?.()}
                  className="btn btn-sm btn-outline-primary rounded-pill px-3 fw-bold"
                >
                  ↩ Return to Class / Notes
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="col-lg-5">
        <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-3">
          <div className="d-flex justify-content-between align-items-center gap-2 mb-2">
            <span className="small fw-bold">Side Panel ({live.sidePanelMode || 'notes'})</span>
            <div className="btn-group btn-group-sm">
              {['notes', 'diagram', 'quiz'].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onUpdateLiveTeach?.({ sidePanelMode: mode })}
                  className={`btn ${live.sidePanelMode === mode ? 'btn-dark' : 'btn-outline-secondary'}`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          {live.sidePanelMode === 'quiz' ? (
            <div className="p-3 rounded-3 border bg-light small">
              <div className="fw-bold mb-1">Active Quiz: {live.quizQuestion || '—'}</div>
              <div className="text-muted mb-2">
                Responses: <strong>{live.responsesCount || 0}</strong> • Cap: <strong>{QUIZ_SEAT_CAP}</strong>
              </div>
              {(live.quizOptions || []).map((opt, idx) => (
                <div key={idx} className="p-2 rounded bg-white border mb-1">
                  <strong>{String.fromCharCode(65 + idx)}.</strong> {opt}
                </div>
              ))}
            </div>
          ) : live.sidePanelMode === 'diagram' ? (
            <div className="p-3 rounded-3 border bg-light text-center small">
              <div className="fw-bold">Diagram / Board Slot</div>
              <div className="text-muted mt-1">{live.diagramCaption || 'Class Diagram Preview'}</div>
            </div>
          ) : (
            <div className="p-3 rounded-3 border bg-light small">
              <div className="fw-bold mb-1">Class Notes</div>
              <div>{live.noteText || 'Notes & key formulas appear here during live class.'}</div>
            </div>
          )}
        </div>

        <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
          <h6 className="fw-bold mb-2">Schedule Class &amp; Reminder</h6>
          <form onSubmit={handleScheduleSubmit} className="row g-2">
            <div className="col-6">
              <input
                type="date"
                className="form-control form-control-sm"
                value={scheduleForm.date}
                onChange={(e) => setScheduleForm((p) => ({ ...p, date: e.target.value }))}
                required
              />
            </div>
            <div className="col-6">
              <input
                type="time"
                className="form-control form-control-sm"
                value={scheduleForm.time}
                onChange={(e) => setScheduleForm((p) => ({ ...p, time: e.target.value }))}
                required
              />
            </div>
            <div className="col-12">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Class Topic..."
                value={scheduleForm.topic}
                onChange={(e) => setScheduleForm((p) => ({ ...p, topic: e.target.value }))}
                required
              />
            </div>
            <div className="col-6">
              <select
                className="form-select form-select-sm"
                value={scheduleForm.platform}
                onChange={(e) => setScheduleForm((p) => ({ ...p, platform: e.target.value }))}
              >
                <option value="YouTube Live">YouTube Live</option>
                <option value="Google Meet">Google Meet</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="col-6">
              <button type="submit" className="btn btn-sm btn-primary rounded-pill w-100 fw-bold">
                Save Schedule
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
