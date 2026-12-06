import React, { useState } from 'react';
import { Link } from 'react-router-dom';

// Automatically loads all .md files placed inside src/dream-project/phases/
const phaseFiles = import.meta.glob('./phases/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

function parseMarkdownFile(filePath, rawContent) {
  const fileName = filePath.replace('./phases/', '').replace('.md', '');
  let meta = {
    phase: fileName,
    title: fileName.replace(/[-_]/g, ' ').toUpperCase(),
    status: 'Planned',
    summary: '',
  };
  let body = rawContent || '';

  const fmMatch = body.match(/^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/);
  if (fmMatch) {
    const fmLines = fmMatch[1].split('\n');
    fmLines.forEach((line) => {
      const idx = line.indexOf(':');
      if (idx > -1) {
        const key = line.slice(0, idx).trim().toLowerCase();
        const val = line.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
        if (key && val) meta[key] = val;
      }
    });
    body = fmMatch[2];
  }

  return { id: fileName, meta, body };
}

function renderSimpleMarkdown(mdText) {
  const lines = mdText.split('\n');
  const elements = [];
  let inCodeBlock = false;
  let codeLines = [];

  lines.forEach((line, idx) => {
    if (line.trim().startsWith('```')) {
      if (!inCodeBlock) {
        inCodeBlock = true;
        codeLines = [];
      } else {
        inCodeBlock = false;
        elements.push(
          <pre
            key={`code-${idx}`}
            className="bg-dark text-light p-3 rounded-3 small overflow-auto my-2"
          >
            <code>{codeLines.join('\n')}</code>
          </pre>
        );
      }
      return;
    }

    if (inCodeBlock) {
      codeLines.push(line);
      return;
    }

    const trimmed = line.trim();
    if (!trimmed) {
      elements.push(<div key={`sp-${idx}`} className="my-2" />);
    } else if (trimmed.startsWith('### ')) {
      elements.push(
        <h6 key={`h3-${idx}`} className="fw-bold mt-3 mb-1 text-dark">
          {trimmed.replace('### ', '')}
        </h6>
      );
    } else if (trimmed.startsWith('## ')) {
      elements.push(
        <h5 key={`h2-${idx}`} className="fw-bold mt-4 mb-2" style={{ color: '#4c1d95' }}>
          {trimmed.replace('## ', '')}
        </h5>
      );
    } else if (trimmed.startsWith('# ')) {
      elements.push(
        <h4 key={`h1-${idx}`} className="fw-bold mt-3 mb-2" style={{ color: '#3b0764' }}>
          {trimmed.replace('# ', '')}
        </h4>
      );
    } else if (trimmed.startsWith('- [x] ') || trimmed.startsWith('- [X] ')) {
      elements.push(
        <div key={`chk-${idx}`} className="small text-success fw-semibold ms-2 my-1">
          ✅ {trimmed.slice(6)}
        </div>
      );
    } else if (trimmed.startsWith('- [ ] ')) {
      elements.push(
        <div key={`unchk-${idx}`} className="small text-secondary ms-2 my-1">
          ⬜ {trimmed.slice(6)}
        </div>
      );
    } else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      elements.push(
        <div key={`li-${idx}`} className="small text-secondary ms-3 my-1">
          • {trimmed.slice(2)}
        </div>
      );
    } else {
      elements.push(
        <p key={`p-${idx}`} className="small text-secondary mb-1">
          {trimmed}
        </p>
      );
    }
  });

  return elements;
}

export default function DreamProject() {
  const phases = Object.entries(phaseFiles)
    .map(([path, raw]) => parseMarkdownFile(path, raw))
    .sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));

  const [selectedId, setSelectedId] = useState(phases[0]?.id || null);
  const activePhase = phases.find((p) => p.id === selectedId) || phases[0];

  return (
    <div className="container py-4" style={{ maxWidth: '900px' }}>
      <div
        className="p-4 mb-4 text-white rounded-4 shadow-sm"
        style={{ background: 'linear-gradient(135deg, #3b0764 0%, #6b21a8 50%, #be185d 100%)' }}
      >
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div>
            <span className="badge bg-warning text-dark rounded-pill px-3 mb-2">
              Dream Project Workspace
            </span>
            <h3 className="fw-bold mb-1">Knowledge Base — Next-Gen App</h3>
            <p className="small mb-0 opacity-75">
              Parallel build mode: Current Live Worksheets remain active while we build Phase by Phase.
            </p>
          </div>
          <Link className="btn btn-light btn-sm fw-bold rounded-pill px-3" to="/">
            ← Live Worksheets Home
          </Link>
        </div>
      </div>

      {phases.length === 0 ? (
        <div className="card border-0 shadow-sm rounded-4 p-4 text-center bg-white">
          <div className="fs-2 mb-2">🚀</div>
          <h5 className="fw-bold">Dream Project Route Ready!</h5>
          <p className="text-muted small mb-0">
            <code>/dream-project</code> successfully active ho gaya hai. Ab Phase 0 aur frontend files add karke hum yahan real features build karna shuru karenge.
          </p>
        </div>
      ) : (
        <div className="row g-3">
          <div className="col-md-4">
            <div className="card border-0 shadow-sm rounded-4 p-3 bg-white">
              <h6 className="fw-bold mb-3" style={{ color: '#4c1d95' }}>
                Project Phases ({phases.length})
              </h6>
              <div className="d-flex flex-column gap-2">
                {phases.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedId(p.id)}
                    className={`btn text-start rounded-3 p-2 border ${
                      activePhase?.id === p.id ? 'btn-dark fw-bold' : 'btn-light'
                    }`}
                  >
                    <div className="small">{p.meta.title}</div>
                    <span className="badge bg-secondary mt-1" style={{ fontSize: '10px' }}>
                      {p.meta.status}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="col-md-8">
            {activePhase && (
              <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
                <div className="d-flex justify-content-between align-items-center border-bottom pb-2 mb-3">
                  <div>
                    <span className="badge bg-primary-subtle text-primary rounded-pill mb-1">
                      {activePhase.meta.phase}
                    </span>
                    <h4 className="fw-bold mb-0">{activePhase.meta.title}</h4>
                  </div>
                  <span className="badge bg-success">{activePhase.meta.status}</span>
                </div>
                {activePhase.meta.summary && (
                  <p className="small text-muted fst-italic mb-3">{activePhase.meta.summary}</p>
                )}
                <div>{renderSimpleMarkdown(activePhase.body)}</div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
