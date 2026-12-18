// src/dream-project/modules/teacher/TeacherDesktopFrame.jsx
// Reliable horizontal desktop scroll + fit-mobile wrapper for Teacher Studio
import React, { useState } from 'react';

export default function TeacherDesktopFrame({ children, desktopMinWidth = 1024 }) {
  const [mode, setMode] = useState('desktop-scroll'); // 'desktop-scroll' | 'fit'
  const isScroll = mode === 'desktop-scroll';

  return (
    <div
      className="w-100"
      style={{
        minWidth: 0,
        maxWidth: '100%'
      }}
    >
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 px-3 py-2 mb-2 rounded-3 bg-dark text-white small">
        <span>🖥️ Teacher Studio — {isScroll ? `Desktop Scroll (${desktopMinWidth}px)` : 'Fit Mobile'}</span>
        <div className="d-flex gap-1">
          <button
            type="button"
            onClick={() => setMode('desktop-scroll')}
            className={`btn btn-sm rounded-pill px-3 py-0 fw-bold ${
              isScroll ? 'btn-warning text-dark' : 'btn-outline-light'
            }`}
          >
            Desktop Scroll
          </button>
          <button
            type="button"
            onClick={() => setMode('fit')}
            className={`btn btn-sm rounded-pill px-3 py-0 fw-bold ${
              !isScroll ? 'btn-warning text-dark' : 'btn-outline-light'
            }`}
          >
            Fit Mobile
          </button>
        </div>
      </div>

      <div
        className="border rounded-4 bg-light"
        style={{
          display: 'block',
          width: '100%',
          maxWidth: '100%',
          minWidth: 0,
          overflowX: isScroll ? 'scroll' : 'visible',
          overflowY: 'visible',
          WebkitOverflowScrolling: 'touch',
          touchAction: 'pan-x pan-y'
        }}
      >
        <div
          style={{
            display: 'inline-block',
            width: isScroll ? `${desktopMinWidth}px` : '100%',
            minWidth: isScroll ? `${desktopMinWidth}px` : '100%',
            verticalAlign: 'top'
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
