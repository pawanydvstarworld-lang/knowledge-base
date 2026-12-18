// src/dream-project/modules/teacher/TeacherDesktopFrame.jsx
// Desktop layout wrapper for Teacher Studio on mobile (scroll + fit, no broken 90deg rotation)
import React, { useState } from 'react';

export default function TeacherDesktopFrame({ children }) {
  const [mode, setMode] = useState('desktop-scroll'); // 'desktop-scroll' | 'fit'

  return (
    <div className="w-100">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 px-3 py-2 mb-2 rounded-3 bg-dark text-white small">
        <span>🖥️ Teacher Studio — Desktop Canvas</span>
        <div className="d-flex gap-1">
          <button
            type="button"
            onClick={() => setMode('desktop-scroll')}
            className={`btn btn-sm rounded-pill px-3 py-0 fw-bold ${
              mode === 'desktop-scroll' ? 'btn-warning text-dark' : 'btn-outline-light'
            }`}
          >
            Desktop Scroll
          </button>
          <button
            type="button"
            onClick={() => setMode('fit')}
            className={`btn btn-sm rounded-pill px-3 py-0 fw-bold ${
              mode === 'fit' ? 'btn-warning text-dark' : 'btn-outline-light'
            }`}
          >
            Fit Mobile
          </button>
        </div>
      </div>

      <div
        className="border rounded-4 bg-light"
        style={{
          overflowX: mode === 'desktop-scroll' ? 'auto' : 'visible',
          overflowY: 'visible',
          WebkitOverflowScrolling: 'touch',
          touchAction: 'pan-x pan-y'
        }}
      >
        <div
          style={{
            minWidth: mode === 'desktop-scroll' ? '980px' : '100%'
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
