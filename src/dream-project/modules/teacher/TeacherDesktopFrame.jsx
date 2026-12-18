// src/dream-project/modules/teacher/TeacherDesktopFrame.jsx
// Desktop / Landscape canvas wrapper for Teacher Studio on mobile screens
import React, { useState, useEffect } from 'react';

export default function TeacherDesktopFrame({ children }) {
  const [viewMode, setViewMode] = useState('desktop-scroll'); // 'desktop-scroll' | 'rotate-90' | 'fit'
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 390,
    h: typeof window !== 'undefined' ? window.innerHeight : 844
  }));

  useEffect(() => {
    const onResize = () => {
      setViewport({
        w: window.innerWidth,
        h: window.innerHeight
      });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const isMobilePortrait = viewport.w < 768 && viewport.h >= viewport.w;
  const effectiveMode = viewMode === 'rotate-90' && !isMobilePortrait ? 'desktop-scroll' : viewMode;

  const rotatedWidth = Math.max(viewport.h - 140, 520);
  const rotatedHeight = Math.max(viewport.w - 24, 340);

  return (
    <div className="w-100">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 px-3 py-2 mb-2 rounded-3 bg-dark text-white small">
        <span>🖥️ Teacher Studio — Layout Mode</span>
        <div className="d-flex flex-wrap gap-1">
          <button
            type="button"
            onClick={() => setViewMode('desktop-scroll')}
            className={`btn btn-sm rounded-pill px-3 py-0 fw-bold ${
              effectiveMode === 'desktop-scroll' ? 'btn-warning text-dark' : 'btn-outline-light'
            }`}
          >
            Desktop Scroll
          </button>
          <button
            type="button"
            onClick={() => setViewMode('rotate-90')}
            className={`btn btn-sm rounded-pill px-3 py-0 fw-bold ${
              effectiveMode === 'rotate-90' ? 'btn-warning text-dark' : 'btn-outline-light'
            }`}
          >
            Rotate 90°
          </button>
          <button
            type="button"
            onClick={() => setViewMode('fit')}
            className={`btn btn-sm rounded-pill px-3 py-0 fw-bold ${
              effectiveMode === 'fit' ? 'btn-warning text-dark' : 'btn-outline-light'
            }`}
          >
            Fit Mobile
          </button>
        </div>
      </div>

      {effectiveMode === 'rotate-90' ? (
        <div
          className="border rounded-4 bg-light position-relative overflow-auto"
          style={{
            width: '100%',
            height: `${rotatedWidth + 24}px`,
            WebkitOverflowScrolling: 'touch'
          }}
        >
          <div
            style={{
              width: `${rotatedWidth}px`,
              minHeight: `${rotatedHeight}px`,
              transform: 'rotate(90deg)',
              transformOrigin: 'top left',
              position: 'absolute',
              top: '12px',
              left: `${rotatedHeight + 12}px`
            }}
          >
            {children}
          </div>
        </div>
      ) : (
        <div
          style={{
            overflowX: effectiveMode === 'desktop-scroll' ? 'auto' : 'visible',
            WebkitOverflowScrolling: 'touch',
            borderRadius: '16px'
          }}
        >
          <div
            style={{
              minWidth: effectiveMode === 'desktop-scroll' ? '1024px' : '100%'
            }}
          >
            {children}
          </div>
        </div>
      )}
    </div>
  );
}
