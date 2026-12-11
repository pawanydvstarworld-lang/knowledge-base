// markdownHelper.js — Clean Markdown Parser & Renderer for Knowledge Base Guides
import React from 'react';

export function parseMarkdownFile(filePath, rawContent) {
  const fileName = filePath.replace('../phases/', '').replace('./phases/', '').replace('.md', '');
  const meta = {
    phase: fileName,
    title: fileName.replace(/[-_]/g, ' ').toUpperCase(),
    status: 'Planned',
    summary: ''
  };
  let body = rawContent || '';

  const fmMatch = body.match(/^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/);
  if (fmMatch) {
    fmMatch[1].split('\n').forEach((line) => {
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

export function renderSimpleMarkdown(mdText) {
  const lines = String(mdText || '').split('\n');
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
        <h5 key={`h2-${idx}`} className="fw-bold mt-4 mb-2" style={{ color: '#1e3a8a' }}>
          {trimmed.replace('## ', '')}
        </h5>
      );
    } else if (trimmed.startsWith('# ')) {
      elements.push(
        <h4 key={`h1-${idx}`} className="fw-bold mt-3 mb-2" style={{ color: '#0f172a' }}>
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
