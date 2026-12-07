// SafeCreator.jsx — Phase 5 Zero-Coding XSS-Safe Content & Quiz Creator
import React, { useState } from 'react';
import { publishDreamContent, createLiveRoom } from '../services/dreamBackend';

const CONTENT_TYPES = [
  'Quiz',
  'Interactive Worksheet',
  'Mock Test',
  'Notes / Study Material',
  'PDF / Documents',
  'Question Bank',
  'External Educational Resource'
];

const INTERACTIVE_TYPES = ['Quiz', 'Interactive Worksheet', 'Mock Test'];

const AI_SCHEMA_PROMPT = `Convert the attached chapter/PDF into a clean JSON array for Knowledge Base (Dream Project).
STRICT RULES:
- Return ONLY a valid JSON array (no markdown text outside JSON).
- Maximum 25 questions, plain text only (no HTML tags, no scripts).
- Exact format:
[
  {
    "q": "Question text here?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctIndex": 0,
    "explanation": "Short clear explanation of the answer."
  }
]`;

function cleanText(val, maxLen = 500) {
  return String(val || '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLen);
}

function isSafeHttpsUrl(url) {
  const trimmed = String(url || '').trim();
  if (!trimmed) return true;
  return /^https:\/\/[^\s]+$/i.test(trimmed);
}

function createEmptyQuestion() {
  return {
    q: '',
    options: ['', '', '', ''],
    correctIndex: 0,
    explanation: ''
  };
}

export default function SafeCreator({ currentUser, onPublished, onLaunchLiveRoom }) {
  // Core Metadata (Only Title & Keywords mandatory per Phase 4/5)
  const [title, setTitle] = useState('');
  const [keywords, setKeywords] = useState('');
  const [contentType, setContentType] = useState('Quiz');
  const [visibility, setVisibility] = useState('public');
  const [classGrade, setClassGrade] = useState('');
  const [subject, setSubject] = useState('');
  const [chapter, setChapter] = useState('');
  const [topic, setTopic] = useState('');
  const [board, setBoard] = useState('CBSE');
  const [language, setLanguage] = useState('English');
  const [description, setDescription] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [feedbackMode, setFeedbackMode] = useState('instant');
  const [sourceOrigin, setSourceOrigin] = useState('Self-Authored');
  const [copyrightAccepted, setCopyrightAccepted] = useState(false);

  // Interactive Question Builder States
  const [questions, setQuestions] = useState([createEmptyQuestion()]);
  const [showJsonImport, setShowJsonImport] = useState(false);
  const [jsonInput, setJsonInput] = useState('');
  const [promptCopied, setPromptCopied] = useState(false);

  // Flow States
  const [step, setStep] = useState('edit'); // edit | review | done
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [publishedItem, setPublishedItem] = useState(null);
  const [publishedQuestions, setPublishedQuestions] = useState([]);
  const [launchingLive, setLaunchingLive] = useState(false);

  const isInteractive = INTERACTIVE_TYPES.includes(contentType);

  const updateQuestionField = (qIdx, field, value) => {
    setQuestions((prev) =>
      prev.map((item, idx) => (idx === qIdx ? { ...item, [field]: value } : item))
    );
  };

  const updateOptionText = (qIdx, optIdx, value) => {
    setQuestions((prev) =>
      prev.map((item, idx) => {
        if (idx !== qIdx) return item;
        const nextOpts = [...item.options];
        nextOpts[optIdx] = value;
        return { ...item, options: nextOpts };
      })
    );
  };

  const addQuestion = () => {
    if (questions.length >= 100) {
      setErrorMsg('Maximum 100 questions allowed per interactive worksheet.');
      return;
    }
    setQuestions((prev) => [...prev, createEmptyQuestion()]);
  };

  const removeQuestion = (qIdx) => {
    if (questions.length <= 1) return;
    setQuestions((prev) => prev.filter((_, idx) => idx !== qIdx));
  };

  const handleCopyAiPrompt = () => {
    navigator.clipboard?.writeText(AI_SCHEMA_PROMPT);
    setPromptCopied(true);
    setTimeout(() => setPromptCopied(false), 2500);
  };

  // Strict XSS-Safe JSON Importer (Phase 5 CR-02)
  const handleImportJson = () => {
    setErrorMsg('');
    if (!jsonInput.trim()) {
      setErrorMsg('Please paste valid JSON questions first.');
      return;
    }
    if (jsonInput.length > 200000) {
      setErrorMsg('JSON payload exceeds 200 KB safety limit.');
      return;
    }
    if (/__proto__|constructor|prototype/i.test(jsonInput)) {
      setErrorMsg('Blocked unsafe JSON keys for security.');
      return;
    }

    try {
      const cleanedRaw = jsonInput
        .trim()
        .replace(/^```(?:json)?/i, '')
        .replace(/```$/i, '')
        .trim();
      const parsed = JSON.parse(cleanedRaw);
      const list = Array.isArray(parsed) ? parsed : parsed?.questions;

      if (!Array.isArray(list) || list.length === 0) {
        setErrorMsg('JSON must be a non-empty array of questions.');
        return;
      }

      const safeList = list
        .slice(0, 100)
        .map((item) => {
          const opts = Array.isArray(item.options)
            ? item.options.slice(0, 4).map((o) => cleanText(o, 250))
            : ['', '', '', ''];
          while (opts.length < 4) opts.push('');
          const cIdx = Number(item.correctIndex);
          return {
            q: cleanText(item.q || item.question, 600),
            options: opts,
            correctIndex: cIdx >= 0 && cIdx < 4 ? cIdx : 0,
            explanation: cleanText(item.explanation, 600)
          };
        })
        .filter((item) => item.q && item.options[0] && item.options[1]);

      if (safeList.length === 0) {
        setErrorMsg('No valid questions found. Each question needs "q" and at least 2 options.');
        return;
      }

      setQuestions(safeList);
      setJsonInput('');
      setShowJsonImport(false);
    } catch (err) {
      setErrorMsg('Invalid JSON format. Copy the AI Prompt above and paste clean JSON output.');
    }
  };

  const getSanitizedQuestions = () =>
    questions
      .map((item) => ({
        q: cleanText(item.q, 600),
        options: item.options.map((o) => cleanText(o, 250)).filter(Boolean),
        correctIndex: Number(item.correctIndex) || 0,
        explanation: cleanText(item.explanation, 600)
      }))
      .filter((item) => item.q && item.options.length >= 2)
      .map((item) => ({
        ...item,
        correctIndex: item.correctIndex < item.options.length ? item.correctIndex : 0
      }));

  const handleGoToReview = (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!currentUser?.uid) {
      setErrorMsg('Please sign in first to create or upload content.');
      return;
    }
    if (!title.trim() || !keywords.trim()) {
      setErrorMsg('Content Title and Search Keywords are mandatory.');
      return;
    }
    if (!isSafeHttpsUrl(fileUrl)) {
      setErrorMsg('Resource link must start with https:// (unsafe links are blocked).');
      return;
    }
    if (isInteractive && getSanitizedQuestions().length === 0) {
      setErrorMsg('Add at least 1 complete question with 2+ options for interactive content.');
      return;
    }
    if (!copyrightAccepted) {
      setErrorMsg('Please accept the Copyright & Originality Declaration before publishing.');
      return;
    }

    setStep('review');
  };

  const handleConfirmPublish = async () => {
    setErrorMsg('');
    setBusy(true);
    try {
      const safeQs = isInteractive ? getSanitizedQuestions() : [];
      const metadata = {
        title: cleanText(title, 180),
        keywords: cleanText(keywords, 300),
        contentType,
        visibility,
        classGrade: cleanText(classGrade, 40),
        subject: cleanText(subject, 60),
        chapter: cleanText(chapter, 100),
        topic: cleanText(topic, 100),
        board: cleanText(board, 40),
        language: cleanText(language, 40),
        description: cleanText(
          description ? `${description} [Origin: ${sourceOrigin}]` : `Origin: ${sourceOrigin}`,
          600
        ),
        fileUrl: isInteractive ? '' : fileUrl.trim()
      };

      const assessmentPayload = isInteractive
        ? {
            mode: contentType,
            feedbackMode,
            questions: safeQs
          }
        : null;

      const created = await publishDreamContent(
        currentUser.uid,
        {
          name: currentUser.name || 'Educator',
          isVerifiedEducator: Boolean(currentUser.isVerifiedEducator)
        },
        metadata,
        assessmentPayload
      );

      setPublishedItem(created);
      setPublishedQuestions(safeQs);
      setStep('done');
      if (onPublished) onPublished(created);
    } catch (err) {
      setErrorMsg(err.message || 'Could not publish content.');
    } finally {
      setBusy(false);
    }
  };

  const handleLaunchInLiveRoom = async () => {
    if (!publishedItem || publishedQuestions.length === 0 || !currentUser?.uid) return;
    setLaunchingLive(true);
    setErrorMsg('');
    try {
      const newRoomId = await createLiveRoom(currentUser.uid, currentUser.name, {
        title: publishedItem.title,
        activityId: publishedItem.id,
        delaySyncSec: 3,
        questions: publishedQuestions
      });
      if (onLaunchLiveRoom) {
        onLaunchLiveRoom(newRoomId);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Could not launch Live Room.');
    } finally {
      setLaunchingLive(false);
    }
  };

  const handleResetCreator = () => {
    setTitle('');
    setKeywords('');
    setDescription('');
    setFileUrl('');
    setCopyrightAccepted(false);
    setQuestions([createEmptyQuestion()]);
    setPublishedItem(null);
    setPublishedQuestions([]);
    setErrorMsg('');
    setStep('edit');
  };

  // =========================================================
  // PUBLISHED SUCCESS VIEW
  // =========================================================
  if (step === 'done' && publishedItem) {
    return (
      <div className="card border-0 shadow-sm rounded-4 p-4 bg-white text-center">
        <div className="fs-1 mb-2">🎉</div>
        <h4 className="fw-bold text-success mb-1">Content Published Safely!</h4>
        <p className="small text-muted mb-3">
          <strong>{publishedItem.title}</strong> is now live with{' '}
          <span className="badge bg-primary text-uppercase">{publishedItem.visibility}</span>{' '}
          visibility.
        </p>

        <div className="d-flex flex-wrap justify-content-center gap-2">
          {publishedQuestions.length > 0 && onLaunchLiveRoom && (
            <button
              type="button"
              disabled={launchingLive}
              onClick={handleLaunchInLiveRoom}
              className="btn btn-danger fw-bold rounded-pill px-4"
            >
              {launchingLive ? 'Launching...' : '🔴 Launch This Quiz in Live Room'}
            </button>
          )}
          <button
            type="button"
            onClick={handleResetCreator}
            className="btn btn-outline-primary fw-bold rounded-pill px-4"
          >
            + Create Another Item
          </button>
        </div>

        {errorMsg && (
          <div className="alert alert-danger small py-2 mt-3 mb-0 rounded-3">⚠️ {errorMsg}</div>
        )}
      </div>
    );
  }

  // =========================================================
  // FINAL PUBLISHING REVIEW SCREEN (Phase 5 Rule)
  // =========================================================
  if (step === 'review') {
    const readyQs = isInteractive ? getSanitizedQuestions() : [];
    return (
      <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
        <div className="d-flex justify-content-between align-items-center border-bottom pb-2 mb-3">
          <div>
            <span className="badge bg-warning text-dark rounded-pill mb-1">
              Final Publishing Review
            </span>
            <h5 className="fw-bold mb-0">Confirm Before Publishing</h5>
          </div>
          <button
            type="button"
            onClick={() => setStep('edit')}
            className="btn btn-outline-secondary btn-sm rounded-pill px-3"
          >
            ← Edit Details
          </button>
        </div>

        <div className="row g-2 small mb-3">
          <div className="col-md-6">
            <strong>Title:</strong> {title}
          </div>
          <div className="col-md-6">
            <strong>Type:</strong> {contentType}
          </div>
          <div className="col-md-6">
            <strong>Visibility:</strong>{' '}
            <span className="badge bg-dark text-uppercase">{visibility}</span>
          </div>
          <div className="col-md-6">
            <strong>Keywords:</strong> {keywords}
          </div>
          {classGrade && (
            <div className="col-md-4">
              <strong>Class:</strong> {classGrade}
            </div>
          )}
          {subject && (
            <div className="col-md-4">
              <strong>Subject:</strong> {subject}
            </div>
          )}
          {chapter && (
            <div className="col-md-4">
              <strong>Chapter:</strong> {chapter}
            </div>
          )}
          <div className="col-md-6">
            <strong>Board / Language:</strong> {board} • {language}
          </div>
          <div className="col-md-6">
            <strong>Copyright Declaration:</strong> ✅ Verified ({sourceOrigin})
          </div>
        </div>

        {isInteractive ? (
          <div className="p-3 bg-light rounded-3 mb-3">
            <div className="fw-bold small mb-2">
              Interactive Preview ({readyQs.length} Safe Questions • {feedbackMode} feedback)
            </div>
            {readyQs.slice(0, 3).map((item, idx) => (
              <div key={idx} className="small text-secondary mb-1">
                <strong>Q{idx + 1}.</strong> {item.q}{' '}
                <span className="text-success">
                  (Ans: {item.options[item.correctIndex]})
                </span>
              </div>
            ))}
            {readyQs.length > 3 && (
              <div className="small text-muted fst-italic">
                + {readyQs.length - 3} more questions ready...
              </div>
            )}
          </div>
        ) : (
          <div className="p-3 bg-light rounded-3 mb-3 small">
            <strong>Resource URL:</strong> {fileUrl || 'Text/Notes Summary Only'}
          </div>
        )}

        {errorMsg && (
          <div className="alert alert-danger small py-2 mb-3 rounded-3">⚠️ {errorMsg}</div>
        )}

        <div className="d-flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={handleConfirmPublish}
            className="btn btn-success fw-bold px-4 py-2 rounded-3"
          >
            {busy ? 'Publishing...' : '✅ Confirm & Publish Now'}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => setStep('edit')}
            className="btn btn-outline-secondary px-4 py-2 rounded-3"
          >
            Back to Edit
          </button>
        </div>
      </div>
    );
  }

  // =========================================================
  // MAIN CREATOR FORM (Phase 5 Zero-Coding & Security-First)
  // =========================================================
  return (
    <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <span className="badge bg-success-subtle text-success rounded-pill px-3 mb-1">
            🛡️ XSS-Safe Zero-Coding Creator (Phase 5)
          </span>
          <h5 className="fw-bold mb-0">Create Quiz, Interactive Worksheet or Study Material</h5>
        </div>
        <span className="small text-muted">Raw HTML/JS disabled for security</span>
      </div>

      <form onSubmit={handleGoToReview}>
        {/* Mandatory Fields Only (* applied strictly to Title & Keywords) */}
        <div className="row g-3 mb-3">
          <div className="col-md-6">
            <label className="form-label small fw-bold">Content Title *</label>
            <input
              type="text"
              className="form-control rounded-3"
              placeholder="e.g., Class 10 Science Light Reflection Quiz"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-bold">Search Keywords *</label>
            <input
              type="text"
              className="form-control rounded-3"
              placeholder="e.g., class 10 science light mirror lens mcq cbse"
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              required
            />
          </div>
        </div>

        {/* Content Type & Mandatory Visibility */}
        <div className="row g-3 mb-3">
          <div className="col-md-6">
            <label className="form-label small fw-bold">Content Type</label>
            <select
              className="form-select rounded-3"
              value={contentType}
              onChange={(e) => setContentType(e.target.value)}
            >
              {CONTENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-6">
            <label className="form-label small fw-bold">Visibility *</label>
            <div className="d-flex gap-2">
              {[
                { id: 'public', label: '🌍 Public' },
                { id: 'private', label: '🔒 Private' },
                { id: 'restricted', label: '👥 Restricted' }
              ].map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVisibility(v.id)}
                  className={`btn btn-sm flex-fill rounded-3 ${
                    visibility === v.id ? 'btn-dark fw-bold' : 'btn-outline-secondary'
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Clean Unlabeled Metadata Fields */}
        <div className="row g-2 mb-3">
          <div className="col-6 col-md-3">
            <label className="form-label small text-secondary mb-1">Class / Grade</label>
            <input
              type="text"
              className="form-control form-control-sm rounded-3"
              placeholder="Class 10"
              value={classGrade}
              onChange={(e) => setClassGrade(e.target.value)}
            />
          </div>
          <div className="col-6 col-md-3">
            <label className="form-label small text-secondary mb-1">Subject</label>
            <input
              type="text"
              className="form-control form-control-sm rounded-3"
              placeholder="Science"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>
          <div className="col-6 col-md-3">
            <label className="form-label small text-secondary mb-1">Chapter</label>
            <input
              type="text"
              className="form-control form-control-sm rounded-3"
              placeholder="Chapter 9"
              value={chapter}
              onChange={(e) => setChapter(e.target.value)}
            />
          </div>
          <div className="col-6 col-md-3">
            <label className="form-label small text-secondary mb-1">Topic</label>
            <input
              type="text"
              className="form-control form-control-sm rounded-3"
              placeholder="Spherical Mirrors"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            />
          </div>
          <div className="col-6 col-md-4">
            <label className="form-label small text-secondary mb-1">Board</label>
            <input
              type="text"
              className="form-control form-control-sm rounded-3"
              value={board}
              onChange={(e) => setBoard(e.target.value)}
            />
          </div>
          <div className="col-6 col-md-4">
            <label className="form-label small text-secondary mb-1">Language</label>
            <input
              type="text"
              className="form-control form-control-sm rounded-3"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            />
          </div>
          <div className="col-12 col-md-4">
            <label className="form-label small text-secondary mb-1">Source Attribution</label>
            <select
              className="form-select form-select-sm rounded-3"
              value={sourceOrigin}
              onChange={(e) => setSourceOrigin(e.target.value)}
            >
              <option value="Self-Authored">Self-Authored Original</option>
              <option value="NCERT-Aligned Original Practice">NCERT-Aligned Practice</option>
              <option value="Open Educational Resource">Open Educational Resource</option>
              <option value="Permitted Reference">Permitted Reference</option>
            </select>
          </div>
        </div>

        <div className="mb-3">
          <label className="form-label small text-secondary mb-1">Short Description</label>
          <textarea
            rows="2"
            className="form-control form-control-sm rounded-3"
            placeholder="Brief summary of what students will learn or practice..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        {/* Interactive Builder OR Safe Resource Link */}
        {isInteractive ? (
          <div className="p-3 rounded-4 border bg-light mb-3">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <div>
                <h6 className="fw-bold mb-0">
                  🧩 Interactive Question Builder ({questions.length} Qs)
                </h6>
                <div className="small text-muted">
                  Works in Open Library Practice AND 1-Tap YouTube Live Room!
                </div>
              </div>
              <div className="d-flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleCopyAiPrompt}
                  className="btn btn-outline-dark btn-sm rounded-pill px-3 fw-semibold"
                >
                  {promptCopied ? '✅ AI Prompt Copied!' : '📋 Copy AI Prompt'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowJsonImport(!showJsonImport)}
                  className="btn btn-outline-primary btn-sm rounded-pill px-3 fw-semibold"
                >
                  {showJsonImport ? 'Close JSON Import' : '⚡ Paste AI JSON'}
                </button>
              </div>
            </div>

            {/* Feedback Mode */}
            <div className="d-flex align-items-center gap-2 mb-3">
              <span className="small fw-bold text-secondary">Practice Feedback:</span>
              <button
                type="button"
                onClick={() => setFeedbackMode('instant')}
                className={`btn btn-xs py-1 px-3 rounded-pill ${
                  feedbackMode === 'instant' ? 'btn-primary fw-bold' : 'btn-outline-secondary'
                }`}
                style={{ fontSize: '12px' }}
              >
                Instant Feedback
              </button>
              <button
                type="button"
                onClick={() => setFeedbackMode('end')}
                className={`btn btn-xs py-1 px-3 rounded-pill ${
                  feedbackMode === 'end' ? 'btn-primary fw-bold' : 'btn-outline-secondary'
                }`}
                style={{ fontSize: '12px' }}
              >
                End-of-Quiz Feedback
              </button>
            </div>

            {/* Path B: External AI JSON Importer */}
            {showJsonImport && (
              <div className="card border-primary border-1 rounded-3 p-3 mb-3 bg-white">
                <div className="small fw-bold text-primary mb-1">
                  Paste AI-Generated KB-Worksheet JSON Array
                </div>
                <textarea
                  rows="5"
                  className="form-control form-control-sm font-monospace mb-2"
                  placeholder='[{"q":"2 + 2 = ?","options":["3","4","5","6"],"correctIndex":1,"explanation":"2 plus 2 equals 4."}]'
                  value={jsonInput}
                  onChange={(e) => setJsonInput(e.target.value)}
                />
                <button
                  type="button"
                  onClick={handleImportJson}
                  className="btn btn-primary btn-sm fw-bold rounded-3"
                >
                  Validate & Load Safe Questions
                </button>
              </div>
            )}

            {/* Question Cards */}
            <div className="d-flex flex-column gap-3">
              {questions.map((item, qIdx) => (
                <div key={qIdx} className="card border-0 shadow-sm rounded-3 p-3 bg-white">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="badge bg-primary rounded-pill">Question {qIdx + 1}</span>
                    {questions.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeQuestion(qIdx)}
                        className="btn btn-link btn-sm text-danger p-0 text-decoration-none fw-bold"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  <input
                    type="text"
                    className="form-control form-control-sm rounded-3 mb-2 fw-semibold"
                    placeholder="Enter question statement..."
                    value={item.q}
                    onChange={(e) => updateQuestionField(qIdx, 'q', e.target.value)}
                  />

                  <div className="row g-2 mb-2">
                    {item.options.map((opt, optIdx) => (
                      <div key={optIdx} className="col-md-6">
                        <div className="input-group input-group-sm">
                          <span className="input-group-text bg-light">
                            <input
                              type="radio"
                              name={`correct-${qIdx}`}
                              checked={item.correctIndex === optIdx}
                              onChange={() => updateQuestionField(qIdx, 'correctIndex', optIdx)}
                              title="Mark as correct answer"
                            />
                            <strong className="ms-1">{String.fromCharCode(65 + optIdx)}</strong>
                          </span>
                          <input
                            type="text"
                            className="form-control"
                            placeholder={`Option ${String.fromCharCode(65 + optIdx)}`}
                            value={opt}
                            onChange={(e) => updateOptionText(qIdx, optIdx, e.target.value)}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <input
                    type="text"
                    className="form-control form-control-sm rounded-3"
                    placeholder="Explanation (shown after answer)"
                    value={item.explanation}
                    onChange={(e) => updateQuestionField(qIdx, 'explanation', e.target.value)}
                  />
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={addQuestion}
              className="btn btn-outline-primary btn-sm fw-bold rounded-pill px-3 mt-3"
            >
              + Add Question
            </button>
          </div>
        ) : (
          <div className="mb-3">
            <label className="form-label small fw-bold">
              Safe HTTPS Study Resource / PDF Link
            </label>
            <input
              type="url"
              className="form-control rounded-3"
              placeholder="https://drive.google.com/... or https://..."
              value={fileUrl}
              onChange={(e) => setFileUrl(e.target.value)}
            />
            <div className="form-text small">
              Only secure <code>https://</code> links are accepted.
            </div>
          </div>
        )}

        {/* Mandatory Copyright & Originality Declaration (Phase 5 CR-02) */}
        <div className="form-check p-3 rounded-3 bg-warning-subtle border border-warning mb-3">
          <input
            id="kb-copyright-check"
            type="checkbox"
            className="form-check-input ms-0 me-2"
            checked={copyrightAccepted}
            onChange={(e) => setCopyrightAccepted(e.target.checked)}
          />
          <label htmlFor="kb-copyright-check" className="form-check-label small fw-semibold">
            I confirm this educational material is my original work or I have legal permission to
            share it (not an unauthorized scan of a copyrighted textbook or coaching module). *
          </label>
        </div>

        {errorMsg && (
          <div className="alert alert-danger small py-2 mb-3 rounded-3">⚠️ {errorMsg}</div>
        )}

        <button type="submit" className="btn btn-primary w-100 fw-bold py-2 rounded-3">
          Preview & Final Review →
        </button>
      </form>
    </div>
  );
}
