// OpenLibrary.jsx — Phase 4, 6, 7 & 12 Open Content Library + Safe Interactive Player
import React, { useState, useEffect } from 'react';
import { ref, get, onValue, runTransaction } from 'firebase/database';
import { db } from '../../firebase';
import {
  saveToMyLearning,
  recordAssessmentResult,
  createLiveRoom,
  submitSafetyReport,
  percentageToStars
} from '../services/dreamBackend';

const INTERACTIVE_TYPES = ['Quiz', 'Interactive Worksheet', 'Mock Test'];

function categoryFromType(contentType = '') {
  const lower = contentType.toLowerCase();
  if (lower.includes('mock')) return 'mock';
  if (lower.includes('worksheet')) return 'worksheet';
  return 'quiz';
}

function renderStarIcons(starValue) {
  const full = Math.floor(starValue || 0);
  const half = (starValue || 0) - full >= 0.5;
  return `${'★'.repeat(full)}${half ? '½' : ''}${'☆'.repeat(Math.max(0, 5 - full - (half ? 1 : 0)))}`;
}

export default function OpenLibrary({ currentUser, onLaunchLiveRoom, onOpenCreator }) {
  const [allItems, setAllItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [scopeFilter, setScopeFilter] = useState('public'); // public | mine

  // Active Opened Item & Interactive Player States
  const [activeItem, setActiveItem] = useState(null);
  const [assessment, setAssessment] = useState(null);
  const [loadingItem, setLoadingItem] = useState(false);

  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [resultSummary, setResultSummary] = useState(null);

  // Action Feedback States
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [launchingId, setLaunchingId] = useState('');
  const [reportingId, setReportingId] = useState('');
  const [reportReason, setReportReason] = useState('');

  // Real-time subscription to dreamProject/content
  useEffect(() => {
    const contentRef = ref(db, 'dreamProject/content');
    const unsub = onValue(
      contentRef,
      (snap) => {
        const raw = snap.val() || {};
        const list = Object.values(raw)
          .filter((item) => item && item.status === 'published')
          .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setAllItems(list);
        setLoading(false);
      },
      () => {
        setLoading(false);
      }
    );
    return () => unsub();
  }, []);

  // Filtered Library List
  const filteredItems = allItems.filter((item) => {
    if (scopeFilter === 'public') {
      if (item.visibility !== 'public') return false;
    } else if (scopeFilter === 'mine') {
      if (!currentUser?.uid || item.originalCreatorId !== currentUser.uid) return false;
    }

    if (typeFilter !== 'All' && item.contentType !== typeFilter) return false;

    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;

    const haystack = [
      item.title,
      item.keywords,
      item.subject,
      item.classGrade,
      item.chapter,
      item.topic,
      item.board,
      item.originalCreatorName,
      ...(Array.isArray(item.derivedTags) ? item.derivedTags : [])
    ]
      .join(' ')
      .toLowerCase();

    return q.split(/\s+/).every((token) => haystack.includes(token));
  });

  const handleOpenItem = async (item) => {
    setErrorMsg('');
    setStatusMsg('');
    setActiveItem(item);
    setAssessment(null);
    setAnswers({});
    setSubmitted(false);
    setResultSummary(null);

    // Increment view counter safely
    try {
      runTransaction(ref(db, `dreamProject/content/${item.id}/stats/views`), (c) => (c || 0) + 1);
    } catch (_) {}

    if (INTERACTIVE_TYPES.includes(item.contentType)) {
      setLoadingItem(true);
      try {
        const snap = await get(ref(db, `dreamProject/assessments/${item.id}`));
        setAssessment(snap.val() || null);
      } catch (err) {
        setErrorMsg('Could not load interactive questions.');
      } finally {
        setLoadingItem(false);
      }
    }
  };

  const handleLikeItem = async (itemId) => {
    if (!currentUser?.uid) {
      setErrorMsg('Sign in to like content.');
      return;
    }
    try {
      await runTransaction(ref(db, `dreamProject/content/${itemId}/stats/likes`), (c) => (c || 0) + 1);
      setStatusMsg('👍 Liked!');
      setTimeout(() => setStatusMsg(''), 2000);
    } catch (_) {}
  };

  const handleSaveItem = async (itemId) => {
    if (!currentUser?.uid) {
      setErrorMsg('Sign in to save items to My Learning.');
      return;
    }
    try {
      await saveToMyLearning(currentUser.uid, itemId, 'Saved Library');
      setStatusMsg('🔖 Saved to My Learning!');
      setTimeout(() => setStatusMsg(''), 2500);
    } catch (err) {
      setErrorMsg(err.message || 'Could not save item.');
    }
  };

  const handleQuickLaunchLive = async (item, loadedQuestions = null) => {
    if (!currentUser?.uid) {
      setErrorMsg('Sign in first to launch a Live Room.');
      return;
    }
    setLaunchingId(item.id);
    setErrorMsg('');
    try {
      let qs = loadedQuestions;
      if (!Array.isArray(qs) || qs.length === 0) {
        const snap = await get(ref(db, `dreamProject/assessments/${item.id}`));
        qs = snap.val()?.questions || [];
      }
      if (!qs.length) {
        setErrorMsg('This item has no interactive MCQ questions to run in Live Room.');
        return;
      }
      const newRoomId = await createLiveRoom(currentUser.uid, currentUser.name, {
        title: item.title,
        activityId: item.id,
        delaySyncSec: 3,
        questions: qs
      });
      if (onLaunchLiveRoom) onLaunchLiveRoom(newRoomId);
    } catch (err) {
      setErrorMsg(err.message || 'Could not launch Live Room.');
    } finally {
      setLaunchingId('');
    }
  };

  const handleSelectOption = (qIdx, optIdx) => {
    if (submitted) return;
    if (assessment?.feedbackMode === 'instant' && answers[qIdx] !== undefined) return;
    setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
  };

  const handleSubmitPractice = async () => {
    const qs = assessment?.questions || [];
    if (!qs.length) return;

    let correct = 0;
    qs.forEach((q, idx) => {
      if (answers[idx] === q.correctIndex) correct += 1;
    });

    const percentage = Math.round((correct / qs.length) * 100);
    const earnedStars = percentageToStars(percentage);

    setSubmitted(true);
    setResultSummary({
      correct,
      total: qs.length,
      percentage,
      earnedStars,
      overallStars: null
    });

    try {
      runTransaction(ref(db, `dreamProject/content/${activeItem.id}/stats/attempts`), (c) => (c || 0) + 1);
    } catch (_) {}

    if (currentUser?.uid) {
      try {
        const saved = await recordAssessmentResult(currentUser.uid, {
          assessmentId: activeItem.id,
          subject: activeItem.subject || 'General',
          category: categoryFromType(activeItem.contentType),
          percentage,
          isOfficial: true
        });
        if (saved?.overallStars !== undefined) {
          setResultSummary((prev) => ({ ...prev, overallStars: saved.overallStars }));
        }
      } catch (_) {}
    }
  };

  const handleSendReport = async (itemId) => {
    if (!reportReason.trim()) return;
    try {
      await submitSafetyReport(currentUser?.uid || 'guest', {
        targetType: 'content',
        targetId: itemId,
        category: 'Content Review',
        details: reportReason.trim()
      });
      setReportingId('');
      setReportReason('');
      setStatusMsg('🚩 Safety report submitted to Admin queue.');
      setTimeout(() => setStatusMsg(''), 3000);
    } catch (err) {
      setErrorMsg('Could not submit report.');
    }
  };

  // =========================================================
  // OPENED CONTENT / INTERACTIVE PLAYER VIEW
  // =========================================================
  if (activeItem) {
    const qs = assessment?.questions || [];
    const isInstant = (assessment?.feedbackMode || 'instant') === 'instant';
    const attemptedCount = Object.keys(answers).length;

    return (
      <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 border-bottom pb-3 mb-3">
          <div>
            <button
              type="button"
              onClick={() => setActiveItem(null)}
              className="btn btn-outline-secondary btn-sm rounded-pill px-3 mb-2"
            >
              ← Back to Open Library
            </button>
            <div className="d-flex flex-wrap gap-1 mb-1">
              <span className="badge bg-primary rounded-pill">{activeItem.contentType}</span>
              {activeItem.classGrade && (
                <span className="badge bg-light text-dark border rounded-pill">
                  {activeItem.classGrade}
                </span>
              )}
              {activeItem.subject && (
                <span className="badge bg-info-subtle text-info-emphasis rounded-pill">
                  {activeItem.subject}
                </span>
              )}
              <span className="badge bg-dark-subtle text-dark rounded-pill text-uppercase">
                {activeItem.visibility}
              </span>
            </div>
            <h4 className="fw-bold mb-0">{activeItem.title}</h4>
            <div className="small text-muted">
              By <strong>{activeItem.originalCreatorName}</strong>
              {activeItem.isVerifiedEducator ? ' ✅ Verified' : ''} • {activeItem.board || 'CBSE'} •{' '}
              {activeItem.language || 'English'}
            </div>
          </div>

          <div className="d-flex flex-wrap gap-2">
            {INTERACTIVE_TYPES.includes(activeItem.contentType) && qs.length > 0 && onLaunchLiveRoom && (
              <button
                type="button"
                disabled={launchingId === activeItem.id}
                onClick={() => handleQuickLaunchLive(activeItem, qs)}
                className="btn btn-danger btn-sm fw-bold rounded-pill px-3"
              >
                {launchingId === activeItem.id ? 'Launching...' : '🔴 Go Live with This'}
              </button>
            )}
            <button
              type="button"
              onClick={() => handleSaveItem(activeItem.id)}
              className="btn btn-outline-primary btn-sm fw-bold rounded-pill px-3"
            >
              🔖 Save
            </button>
            <button
              type="button"
              onClick={() => handleLikeItem(activeItem.id)}
              className="btn btn-outline-dark btn-sm fw-bold rounded-pill px-3"
            >
              👍 Like ({activeItem.stats?.likes || 0})
            </button>
          </div>
        </div>

        {statusMsg && <div className="alert alert-success small py-2 rounded-3">{statusMsg}</div>}
        {errorMsg && <div className="alert alert-danger small py-2 rounded-3">⚠️ {errorMsg}</div>}

        {activeItem.description && (
          <p className="small text-secondary mb-3">{activeItem.description}</p>
        )}

        {/* Result Banner (Phase 12 Academic Stars) */}
        {resultSummary && (
          <div
            className="p-4 rounded-4 text-white mb-4"
            style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 60%, #0d9488 100%)' }}
          >
            <div className="row align-items-center g-2 text-center text-md-start">
              <div className="col-md-5">
                <div className="small opacity-75">Practice Result</div>
                <h3 className="fw-bold mb-0">
                  {resultSummary.correct} / {resultSummary.total} ({resultSummary.percentage}%)
                </h3>
              </div>
              <div className="col-md-4">
                <div className="small opacity-75">Academic Stars Earned</div>
                <div className="fs-4 text-warning fw-bold">
                  {renderStarIcons(resultSummary.earnedStars)} ({resultSummary.earnedStars} ★)
                </div>
                {resultSummary.overallStars !== null && (
                  <div className="small opacity-75">
                    Updated Profile Rating: {resultSummary.overallStars} ★
                  </div>
                )}
              </div>
              <div className="col-md-3 text-md-end">
                <button
                  type="button"
                  onClick={() => {
                    setAnswers({});
                    setSubmitted(false);
                    setResultSummary(null);
                  }}
                  className="btn btn-warning btn-sm fw-bold rounded-pill px-3"
                >
                  🔄 Practice Again
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Interactive Questions Player */}
        {INTERACTIVE_TYPES.includes(activeItem.contentType) ? (
          loadingItem ? (
            <div className="text-center py-4 small text-muted">Loading safe questions...</div>
          ) : qs.length === 0 ? (
            <div className="alert alert-info small rounded-3">
              No interactive questions found for this item.
            </div>
          ) : (
            <div>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <span className="small fw-bold text-primary">
                  Attempted: {attemptedCount} / {qs.length}
                </span>
                <span className="badge bg-light text-dark border">
                  Mode: {isInstant ? 'Instant Feedback' : 'End-of-Quiz Feedback'}
                </span>
              </div>

              <div className="d-flex flex-column gap-3">
                {qs.map((qObj, qIdx) => {
                  const chosen = answers[qIdx];
                  const showOutcome = submitted || (isInstant && chosen !== undefined);

                  return (
                    <div key={qIdx} className="card border rounded-4 p-3 bg-light">
                      <div className="fw-bold mb-2">
                        Q{qIdx + 1}. {qObj.q}
                      </div>
                      <div className="d-flex flex-column gap-2">
                        {(qObj.options || []).map((optText, optIdx) => {
                          let cls = 'btn-outline-dark bg-white';
                          if (showOutcome) {
                            if (optIdx === qObj.correctIndex) {
                              cls = 'btn-success text-white fw-bold';
                            } else if (optIdx === chosen) {
                              cls = 'btn-danger text-white fw-bold';
                            }
                          } else if (optIdx === chosen) {
                            cls = 'btn-primary text-white fw-bold';
                          }

                          return (
                            <button
                              key={optIdx}
                              type="button"
                              disabled={submitted || (isInstant && chosen !== undefined)}
                              onClick={() => handleSelectOption(qIdx, optIdx)}
                              className={`btn ${cls} btn-sm text-start p-2 px-3 rounded-3`}
                            >
                              <strong className="me-2">{String.fromCharCode(65 + optIdx)}.</strong>
                              {optText}
                            </button>
                          );
                        })}
                      </div>
                      {showOutcome && qObj.explanation && (
                        <div className="small text-secondary mt-2 p-2 rounded-3 bg-white border">
                          <strong>Explanation:</strong> {qObj.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {!submitted && (
                <button
                  type="button"
                  onClick={handleSubmitPractice}
                  className="btn btn-success w-100 fw-bold py-2 rounded-3 mt-4"
                >
                  ✅ Submit & Calculate Academic Stars
                </button>
              )}
            </div>
          )
        ) : (
          <div className="p-4 rounded-4 bg-light border text-center">
            <div className="fs-2 mb-2">📄</div>
            <h6 className="fw-bold mb-2">{activeItem.contentType}</h6>
            {activeItem.fileUrl ? (
              <a
                href={activeItem.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary fw-bold rounded-pill px-4"
              >
                Open Safe HTTPS Resource ↗
              </a>
            ) : (
              <p className="small text-muted mb-0">
                No external file attached. Refer to the summary description above.
              </p>
            )}
          </div>
        )}
      </div>
    );
  }

  // =========================================================
  // OPEN LIBRARY BROWSE & SEARCH VIEW
  // =========================================================
  return (
    <div>
      {/* Search & Filter Header Card */}
      <div className="card border-0 shadow-sm rounded-4 p-3 mb-3 bg-white">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div>
            <h5 className="fw-bold mb-0">📚 Open Content Library</h5>
            <div className="small text-muted">
              Search quizzes, interactive worksheets &amp; study material across Knowledge Base.
            </div>
          </div>
          {onOpenCreator && (
            <button
              type="button"
              onClick={onOpenCreator}
              className="btn btn-primary btn-sm fw-bold rounded-pill px-3"
            >
              + Create Safe Content
            </button>
          )}
        </div>

        <div className="row g-2">
          <div className="col-md-5">
            <input
              type="text"
              className="form-control form-control-sm rounded-3"
              placeholder="🔍 Search by class, subject, chapter, topic, keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="col-6 col-md-4">
            <select
              className="form-select form-select-sm rounded-3"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="All">All Content Types</option>
              <option value="Quiz">Quiz</option>
              <option value="Interactive Worksheet">Interactive Worksheet</option>
              <option value="Mock Test">Mock Test</option>
              <option value="Notes / Study Material">Notes / Study Material</option>
              <option value="PDF / Documents">PDF / Documents</option>
              <option value="Question Bank">Question Bank</option>
            </select>
          </div>
          <div className="col-6 col-md-3 d-flex gap-1">
            <button
              type="button"
              onClick={() => setScopeFilter('public')}
              className={`btn btn-sm flex-fill rounded-3 ${
                scopeFilter === 'public' ? 'btn-dark fw-bold' : 'btn-outline-secondary'
              }`}
            >
              🌍 Public
            </button>
            <button
              type="button"
              onClick={() => setScopeFilter('mine')}
              className={`btn btn-sm flex-fill rounded-3 ${
                scopeFilter === 'mine' ? 'btn-dark fw-bold' : 'btn-outline-secondary'
              }`}
            >
              👤 Mine
            </button>
          </div>
        </div>

        {statusMsg && <div className="alert alert-success small py-2 mt-2 mb-0 rounded-3">{statusMsg}</div>}
        {errorMsg && <div className="alert alert-danger small py-2 mt-2 mb-0 rounded-3">⚠️ {errorMsg}</div>}
      </div>

      {/* Results Grid */}
      {loading ? (
        <div className="card border-0 shadow-sm rounded-4 p-5 text-center bg-white">
          <div className="small text-muted">Loading Open Library...</div>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="card border-0 shadow-sm rounded-4 p-5 text-center bg-white">
          <div className="fs-1 mb-2">📭</div>
          <h6 className="fw-bold mb-1">No matching content yet</h6>
          <p className="small text-muted mb-3">
            Create your first safe Quiz or Interactive Worksheet—it will appear here immediately!
          </p>
          {onOpenCreator && (
            <button
              type="button"
              onClick={onOpenCreator}
              className="btn btn-primary btn-sm fw-bold rounded-pill px-4"
            >
              ✍️ Open Safe Creator
            </button>
          )}
        </div>
      ) : (
        <div className="row g-3">
          {filteredItems.map((item) => {
            const isInteractive = INTERACTIVE_TYPES.includes(item.contentType);
            return (
              <div key={item.id} className="col-md-6">
                <div className="card border-0 shadow-sm rounded-4 p-3 bg-white h-100 d-flex flex-column justify-content-between">
                  <div>
                    <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                      <div className="d-flex flex-wrap gap-1">
                        <span className="badge bg-primary-subtle text-primary rounded-pill">
                          {item.contentType}
                        </span>
                        {item.classGrade && (
                          <span className="badge bg-light text-dark border rounded-pill">
                            {item.classGrade}
                          </span>
                        )}
                        {item.subject && (
                          <span className="badge bg-success-subtle text-success rounded-pill">
                            {item.subject}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setReportingId(reportingId === item.id ? '' : item.id)}
                        className="btn btn-link btn-sm text-muted p-0 text-decoration-none"
                        title="Report Content"
                      >
                        🚩
                      </button>
                    </div>

                    <h6 className="fw-bold mb-1">{item.title}</h6>
                    <div className="small text-muted mb-2">
                      By <strong>{item.originalCreatorName}</strong>
                      {item.isVerifiedEducator ? ' ✅' : ''} • 👁️ {item.stats?.views || 0} • 👍{' '}
                      {item.stats?.likes || 0} • 🔖 {item.stats?.saves || 0}
                    </div>
                    {item.description && (
                      <p className="small text-secondary mb-2">{item.description}</p>
                    )}

                    {reportingId === item.id && (
                      <div className="p-2 bg-light rounded-3 border mb-2">
                        <input
                          type="text"
                          className="form-control form-control-sm mb-1"
                          placeholder="Reason for report (copyright, wrong info, etc.)"
                          value={reportReason}
                          onChange={(e) => setReportReason(e.target.value)}
                        />
                        <button
                          type="button"
                          onClick={() => handleSendReport(item.id)}
                          className="btn btn-danger btn-xs py-0 px-2 rounded-pill"
                          style={{ fontSize: '11px' }}
                        >
                          Submit Report
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="d-flex flex-wrap gap-2 mt-2 pt-2 border-top">
                    <button
                      type="button"
                      onClick={() => handleOpenItem(item)}
                      className="btn btn-primary btn-sm fw-bold rounded-pill px-3 flex-fill"
                    >
                      {isInteractive ? '▶ Practice Now' : '📄 Open'}
                    </button>
                    {isInteractive && onLaunchLiveRoom && (
                      <button
                        type="button"
                        disabled={launchingId === item.id}
                        onClick={() => handleQuickLaunchLive(item)}
                        className="btn btn-outline-danger btn-sm fw-bold rounded-pill px-3"
                      >
                        {launchingId === item.id ? '...' : '🔴 Go Live'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleSaveItem(item.id)}
                      className="btn btn-outline-secondary btn-sm rounded-pill px-2"
                      title="Save to My Learning"
                    >
                      🔖
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
