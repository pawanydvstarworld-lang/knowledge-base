// src/dream-project/modules/teacher/TeacherDesktopFrame.jsx
import React, { useState } from 'react';

export default function TeacherDesktopFrame({ children, desktopMinWidth = 1024 }) {
  const [mode, setMode] = useState('desktop-scroll'); // 'desktop-scroll' | 'fit'
  const [orientationHint, setOrientationHint] = useState('');

  const handleTryLandscapeLock = async () => {
    try {
      if (typeof document !== 'undefined' && document.documentElement?.requestFullscreen && !document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      }
      if (typeof screen !== 'undefined' && screen.orientation?.lock) {
        await screen.orientation.lock('landscape');
        setOrientationHint('Landscape lock applied.');
        return;
      }
    } catch (_) {
      // Browsers/PWAs frequently block programmatic orientation lock
    }
    setMode('desktop-scroll');
    setOrientationHint('Auto-rotate lock browser me blocked hai — phone ko haath se ghumayein ya Desktop Scroll use karein.');
  };

  const isScroll = mode === 'desktop-scroll';

  return (
    <div className="w-100" style={{ minWidth: 0, maxWidth: '100%' }}>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 px-3 py-2 mb-2 rounded-3 bg-dark text-white small">
        <span>Teacher Studio — {isScroll ? `Desktop Scroll (${desktopMinWidth}px)` : 'Fit Mobile'}</span>
        <div className="d-flex flex-wrap gap-1">
          <button
            type="button"
            onClick={handleTryLandscapeLock}
            className="btn btn-sm btn-info rounded-pill px-3 py-0 fw-bold text-dark"
          >
            Try Landscape
          </button>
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

      {orientationHint && (
        <div className="alert alert-secondary py-2 px-3 small rounded-3 mb-2">
          {orientationHint}
        </div>
      )}

      <div
        className="border rounded-4 bg-light"
        style={{
          display: 'block',
          width: '100%',
          maxWidth: '100%',
          minWidth: 0,
          overflowX: isScroll ? 'auto' : 'visible',
          overflowY: 'visible',
          WebkitOverflowScrolling: 'touch',
          touchAction: 'pan-x pan-y'
        }}
      >
        <div
          style={{
            width: isScroll ? `${desktopMinWidth}px` : '100%',
            minWidth: isScroll ? `${desktopMinWidth}px` : '100%'
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
