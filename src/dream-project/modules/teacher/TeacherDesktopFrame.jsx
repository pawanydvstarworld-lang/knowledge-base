// src/dream-project/modules/teacher/TeacherDesktopFrame.jsx
// Desktop / Landscape canvas wrapper for Teacher Studio on mobile screens
import React, { useState } from 'react';

export default function TeacherDesktopFrame({ children }) {
  const [forceDesktopCanvas, setForceDesktopCanvas] = useState(true);

  return (
    <div className="w-100">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 px-3 py-2 mb-2 rounded-3 bg-dark text-white small">
        <span>🖥️ Teacher Studio — Desktop Layout Mode</span>
        <button
          type="button"
          onClick={() => setForceDesktopCanvas((v) => !v)}
          className="btn btn-sm btn-warning rounded-pill px-3 py-0 fw-bold text-dark"
        >
          {forceDesktopCanvas ? 'Fit Mobile Width' : 'Force Desktop View'}
        </button>
      </div>

      <div
        style={{
          overflowX: forceDesktopCanvas ? 'auto' : 'visible',
          WebkitOverflowScrolling: 'touch',
          borderRadius: '16px'
        }}
      >
        <div
          style={{
            minWidth: forceDesktopCanvas ? '1024px' : '100%'
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
