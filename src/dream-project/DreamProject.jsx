<section
  className="rounded-4 p-3 p-md-4 mb-3 text-white shadow-sm position-relative"
  style={{
    background: 'linear-gradient(135deg, #1e1b4b 0%, #0f766e 55%, #0d9488 100%)'
  }}
>
  <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
    <div className="d-flex flex-wrap align-items-center gap-2">
      <span className="badge bg-warning text-dark rounded-pill px-3 py-1 fw-bold">
        Knowledge Base Hub
      </span>
      <span
        className="badge rounded-pill px-3 py-1 fw-semibold"
        style={{ background: 'rgba(255,255,255,0.18)', color: '#ffffff' }}
      >
        ● {displayName || 'Pawan Yadav'}
      </span>
    </div>

    <button
      type="button"
      onClick={() => setHeroMenuOpen((prev) => !prev)}
      aria-expanded={heroMenuOpen}
      className="btn btn-light btn-sm rounded-pill px-3 fw-bold shadow-sm"
    >
      {heroMenuOpen ? 'Menu ▴' : 'Menu ▾'}
    </button>
  </div>

  <h1 className="h4 fw-bold mb-1">Knowledge Base</h1>
  <p className="small mb-0 opacity-90">
    Student Panel • Merged Worksheets ({worksheetsCount ?? 6}) • Live Rooms ({liveRoomsCount ?? 10})
  </p>

  {heroMenuOpen && (
    <div
      className="card border-0 shadow-lg rounded-4 p-2 bg-white text-dark mt-3"
      style={{ maxWidth: '340px' }}
    >
      <div className="d-flex flex-column gap-1">
        <button
          type="button"
          onClick={() => {
            setHeroMenuOpen(false);
            if (typeof onBackHome === 'function') onBackHome();
          }}
          className="btn btn-light btn-sm text-start rounded-3 px-3 py-2 fw-semibold d-flex justify-content-between align-items-center"
        >
          <span>← Home</span>
          <span className="text-muted">›</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setHeroMenuOpen(false);
            setActiveTab('student');
          }}
          className="btn btn-light btn-sm text-start rounded-3 px-3 py-2 fw-semibold d-flex justify-content-between align-items-center"
        >
          <span>🎓 Student Panel</span>
          <span className="badge bg-warning text-dark rounded-pill">Active</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setHeroMenuOpen(false);
            setActiveTab('worksheets');
          }}
          className="btn btn-light btn-sm text-start rounded-3 px-3 py-2 fw-semibold d-flex justify-content-between align-items-center"
        >
          <span>📝 Worksheets ({worksheetsCount ?? 6})</span>
          <span className="text-muted">›</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setHeroMenuOpen(false);
            setActiveTab('live');
          }}
          className="btn btn-light btn-sm text-start rounded-3 px-3 py-2 fw-semibold d-flex justify-content-between align-items-center"
        >
          <span>🔴 Live Room ({liveRoomsCount ?? 10})</span>
          <span className="text-muted">›</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setHeroMenuOpen(false);
            setActiveTab('guides');
          }}
          className="btn btn-light btn-sm text-start rounded-3 px-3 py-2 fw-semibold d-flex justify-content-between align-items-center"
        >
          <span>📚 Guides ({guidesCount ?? 18})</span>
          <span className="text-muted">›</span>
        </button>
      </div>
    </div>
  )}
</section>
