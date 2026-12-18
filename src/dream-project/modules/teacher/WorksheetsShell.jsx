
// src/dream-project/modules/teacher/WorksheetsShell.jsx
// Manual Worksheet Builder (no JSON paste/import) + optional image + Save Draft & Publish
import React, { useState } from 'react';

const ALLOWED_MIME = ['image/webp', 'image/png', 'image/jpeg'];
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const PROFANITY_LIST = ['abuse', 'profane', 'badword_test', 'spam_test'];

export async function validateUploadSecurity({ file, textFields = [] }) {
  const combined = textFields.join(' ').toLowerCase();
  if (PROFANITY_LIST.some((word) => combined.includes(word))) {
    return { ok: false, error: 'Rejected: Abusive or profane text detected.' };
  }

  if (!file) return { ok: true };

  if (!file.size || file.size <= 0) {
    return { ok: false, error: 'Rejected: Corrupted or zero-byte file.' };
  }
  if (file.size > MAX_FILE_BYTES) {
    return { ok: false, error: 'Rejected: File exceeds 5 MB limit.' };
  }
  if (file.type && !ALLOWED_MIME.includes(file.type)) {
    return { ok: false, error: 'Rejected: Unsupported image format.' };
  }

  try {
    const buf = await file.slice(0, 12).arrayBuffer();
    const bytes = new Uint8Array(buf);
    const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    const isPng =
      bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
    const isWebp =
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50;

    if (!isJpeg && !isPng && !isWebp) {
      return { ok: false, error: 'Rejected: File header failed security check.' };
    }
  } catch (_) {
    return { ok: false, error: 'Rejected: File integrity check failed.' };
  }

  return { ok: true };
}

export default function WorksheetsShell({
  batch,
  onSaveWorksheet,
  onError
}) {
  const [form, setForm] = useState({
    title: '',
    chapter: '',
    questionText: '',
    optionsText: 'Option A, Option B, Option C, Option D',
    correctAnswer: 'Option A',
    imageFile: null,
    imageCaption: ''
  });
  const [questions, setQuestions] = useState([]);

  if (!batch) return null;

  const worksheets = batch.worksheets || [];

  const handleAddQuestion = async () => {
    if (!form.questionText.trim()) return;
    const check = await validateUploadSecurity({
      file: form.imageFile,
      textFields: [form.title, form.chapter, form.questionText, form.optionsText, form.imageCaption]
    });
    if (!check.ok) {
      onError?.(check.error);
      return;
    }

    const options = form.optionsText
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean);

    setQuestions((prev) => [
      ...prev,
      {
        id: `wq-${Date.now()}`,
        questionText: form.questionText.trim(),
        options: options.length >= 2 ? options : ['Option A', 'Option B'],
        correctAnswer: form.correctAnswer.trim() || options[0] || 'Option A',
        imageName: form.imageFile?.name || '',
        imageCaption: form.imageCaption.trim()
      }
    ]);

    setForm((prev) => ({
      ...prev,
      questionText: '',
      imageFile: null,
      imageCaption: ''
    }));
  };

  const handleSave = (publish) => {
    if (!form.title.trim() && questions.length === 0) return;

    const entry = {
      id: `ws-${Date.now()}`,
      title: form.title.trim() || 'Manual Worksheet',
      chapter: form.chapter.trim(),
      status: publish ? 'published' : 'draft',
      monetization: { isPaid: false, tier: 'free' },
      questions,
      updatedAt: new Date().toLocaleString()
    };

    onSaveWorksheet?.(entry, publish);

    if (publish) {
      setForm({
        title: '',
        chapter: '',
        questionText: '',
        optionsText: 'Option A, Option B, Option C, Option D',
        correctAnswer: 'Option A',
        imageFile: null,
        imageCaption: ''
      });
      setQuestions([]);
    }
  };

  return (
    <section aria-label="Worksheets Shell" className="card border-0 shadow-sm rounded-4 p-4 bg-white">
      <h6 className="fw-bold mb-1">Manual Worksheet Builder (Save Draft + Publish)</h6>
      <p className="text-muted small mb-3">
        Manual typing only (no JSON paste/import) • Text options + optional image with security check.
      </p>

      <div className="row g-2 mb-3">
        <div className="col-md-6">
          <input
            type="text"
            className="form-control form-control-sm"
            placeholder="Worksheet Title"
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
          />
        </div>
        <div className="col-md-6">
          <input
            type="text"
            className="form-control form-control-sm"
            placeholder="Chapter"
            value={form.chapter}
            onChange={(e) => setForm((p) => ({ ...p, chapter: e.target.value }))}
          />
        </div>
        <div className="col-12">
          <textarea
            rows={2}
            className="form-control form-control-sm"
            placeholder="Type question manually..."
            value={form.questionText}
            onChange={(e) => setForm((p) => ({ ...p, questionText: e.target.value }))}
          />
        </div>
        <div className="col-md-4">
          <input
            type="text"
            className="form-control form-control-sm"
            placeholder="Options (comma-separated)"
            value={form.optionsText}
            onChange={(e) => setForm((p) => ({ ...p, optionsText: e.target.value }))}
          />
        </div>
        <div className="col-md-3">
          <input
            type="text"
            className="form-control form-control-sm"
            placeholder="Correct option"
            value={form.correctAnswer}
            onChange={(e) => setForm((p) => ({ ...p, correctAnswer: e.target.value }))}
          />
        </div>
        <div className="col-md-5">
          <input
            type="file"
            accept="image/webp,image/png,image/jpeg"
            className="form-control form-control-sm"
            onChange={(e) => setForm((p) => ({ ...p, imageFile: e.target.files?.[0] || null }))}
          />
        </div>
      </div>

      <div className="d-flex flex-wrap gap-2 mb-3">
        <button
          type="button"
          onClick={handleAddQuestion}
          className="btn btn-sm btn-outline-primary rounded-pill px-3 fw-bold"
        >
          + Add Question ({questions.length})
        </button>
        <button
          type="button"
          onClick={() => handleSave(false)}
          className="btn btn-sm btn-secondary rounded-pill px-3 fw-bold"
        >
          Save Draft
        </button>
        <button
          type="button"
          onClick={() => handleSave(true)}
          className="btn btn-sm btn-success rounded-pill px-3 fw-bold"
        >
          Publish
        </button>
      </div>

      {worksheets.length > 0 && (
        <div className="border-top pt-3 small">
          <div className="fw-bold mb-2">Saved Worksheets ({worksheets.length})</div>
          {worksheets.map((ws) => (
            <div key={ws.id} className="p-2 rounded border bg-light d-flex justify-content-between mb-1">
              <span>
                <strong>{ws.title}</strong> • {ws.questions?.length || 0} Qs
              </span>
              <span className="badge bg-dark rounded-pill text-uppercase">{ws.status}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
