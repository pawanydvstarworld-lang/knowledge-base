// src/dream-project/utils/markdownHelper.js
import React from 'react';

export function parseMarkdownFile(filePath, raw = '') {
  const fileName = String(filePath || '')
    .split('/')
    .pop()
    .replace(/\.md$/i, '');

  const normalized = String(raw || '').replace(/\r\n/g, '\n');
  const meta = {
    title: fileName || 'Guide',
    phase: 'Guide',
    status: 'Active',
    summary: ''
  };

  let body = normalized;

  if (normalized.startsWith('---')) {
    const endIdx = normalized.indexOf('\n---', 3);
    if (endIdx !== -1) {
      const frontmatter = normalized.slice(3, endIdx).trim();
      body = normalized.slice(endIdx + 4).trim();

      frontmatter.split('\n').forEach((line) => {
        const colonIdx = line.indexOf(':');
        if (colonIdx === -1) return;
        const key = line.slice(0, colonIdx).trim().toLowerCase();
        const val = line
          .slice(colonIdx + 1)
          .trim()
          .replace(/^["']|["']$/g, '');
        if (key && val) {
          meta[key] = val;
        }
      });
    }
  }

  return {
    id: fileName || 'guide',
    meta,
    body
  };
}

export function renderSimpleMarkdown(markdown = '') {
  const lines = String(markdown || '').replace(/\r\n/g, '\n').split('\n');
  const elements = [];
  let inCodeBlock = false;
  let codeLines = [];

  const flushCode = (keyPrefix) => {
    if (codeLines.length > 0) {
      elements.push(
        React.createElement(
          'pre',
          {
            key: `${keyPrefix}-pre`,
            className: 'bg-dark text-light p-3 rounded-3 small overflow-auto my-2'
          },
          React.createElement('code', { key: `${keyPrefix}-code` }, codeLines.join('\n'))
        )
      );
      codeLines = [];
    }
  };

  lines.forEach((line, idx) => {
    const trimmed = line.trim();

    if (trimmed.startsWith('```')) {
      if (inCodeBlock) {
        flushCode(`code-${idx}`);
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
        codeLines = [];
      }
      return;
    }

    if (inCodeBlock) {
      codeLines.push(line);
      return;
    }

    if (!trimmed) {
      return;
    }

    if (trimmed.startsWith('### ')) {
      elements.push(
        React.createElement(
          'h6',
          { key: `h6-${idx}`, className: 'fw-bold mt-3 mb-1 text-dark' },
          trimmed.slice(4)
        )
      );
    } else if (trimmed.startsWith('## ')) {
      elements.push(
        React.createElement(
          'h5',
          { key: `h5-${idx}`, className: 'fw-bold mt-3 mb-2 text-primary' },
          trimmed.slice(3)
        )
      );
    } else if (trimmed.startsWith('# ')) {
      elements.push(
        React.createElement(
          'h4',
          { key: `h4-${idx}`, className: 'fw-bold mt-2 mb-2 text-dark' },
          trimmed.slice(2)
        )
      );
    } else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      elements.push(
        React.createElement(
          'div',
          { key: `li-${idx}`, className: 'small text-secondary ms-2 mb-1' },
          `• ${trimmed.slice(2)}`
        )
      );
    } else {
      elements.push(
        React.createElement(
          'p',
          { key: `p-${idx}`, className: 'small text-secondary mb-2' },
          line
        )
      );
    }
  });

  if (inCodeBlock) {
    flushCode('code-end');
  }

  return elements.length > 0
    ? elements
    : [
        React.createElement(
          'p',
          { key: 'empty', className: 'small text-muted mb-0' },
          'No content available.'
        )
      ];
}
