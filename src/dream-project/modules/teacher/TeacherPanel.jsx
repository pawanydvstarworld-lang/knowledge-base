// src/dream-project/modules/teacher/TeacherPanel.jsx
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { ref, onValue, set } from 'firebase/database';
import { db, auth } from '../../../firebase';
import OverviewHeaderShell from './OverviewHeaderShell';

const DEFAULT_BATCHES = [
  {
    id: 'batch-10-maths-a',
    title: 'Class 10 Mathematics — Foundation Batch',
    className: 'Class 10',
    coachingName: 'Knowledge Base Coaching Centre',
    description: 'Concept building, chapter routine tracking, live quizzes, and copy reviews.',
    modes: { liveClasses: true, quizzes: true, autoAssist: true },
    monetization: { isPaid: false, tier: 'free', priceAmount: 0, currency: 'INR', billingReady: true },
    assistantTeachers: [],
    joinRequests: [],
    students: [],
    subjects: [],
    schedules: [],
    liveTeach: { active: false },
    worksheets: [],
    copySubmissions: []
  }
];

export default function TeacherPanel({
  currentUser,
  onLaunchLiveRoom,
  initialSection = 'overview'
}) {
  const uid = currentUser?.uid || auth?.currentUser?.uid || 'teacher-local';
  const teacherName = currentUser?.name || auth?.currentUser?.displayName || 'Teacher';
  const teacherPhoto = currentUser?.photoURL || auth?.currentUser?.photoURL || '';

  const [batches, setBatches] = useState(DEFAULT_BATCHES);
  const [activeBatchId, setActiveBatchId] = useState(DEFAULT_BATCHES[0].id);
  const [activeSection, setActiveSection] = useState(initialSection);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createForm, setCreateForm] = useState({
    title: '',
    className: 'Class 10',
    coachingName: '',
    description: '',
    liveClasses: true,
    quizzes: true,
    autoAssist: true
  });

  const batchesRef = useRef(batches);
  batchesRef.current = batches;

  useEffect(() => {
    if (!uid || uid === 'teacher-local') return;
    const unsub = onValue(ref(db, `dreamProject/teacherPanels/${uid}/batches`), (snap) => {
      const val = snap.val();
      if (val && typeof val === 'object') {
        const parsed = Object.entries(val).map(([id, data]) => ({ id, ...(data || {}) }));
        if (parsed.length > 0) {
          setBatches(parsed);
          setActiveBatchId((prev) => (parsed.some((b) => b.id === prev) ? prev : parsed[0].id));
        }
      }
    });
    return () => unsub();
  }, [uid]);

  const activeBatch = useMemo(
    () => batches.find((b) => b.id === activeBatchId) || batches[0],
    [batches, activeBatchId]
  );

  const persistBatch = async (nextBatch) => {
    if (!uid || uid === 'teacher-local' || !nextBatch?.id) return;
    try {
      await set(ref(db, `dreamProject/teacherPanels/${uid}/batches/${nextBatch.id}`), nextBatch);
    } catch (_) {}
  };

  const handleToggleMode = (modeKey) => {
    const current = batchesRef.current.find((b) => b.id === activeBatch?.id);
    if (!current) return;
    const updated = {
      ...current,
      modes: {
        ...(current.modes || {}),
        [modeKey]: !current.modes?.[modeKey]
      }
    };
    const nextList = batchesRef.current.map((b) => (b.id === updated.id ? updated : b));
    batchesRef.current = nextList;
    setBatches(nextList);
    void persistBatch(updated);
  };

  const handleCreateBatch = async (e) => {
    e.preventDefault();
    const id = `batch-${Date.now()}`;
    const created = {
      id,
      title: createForm.title.trim(),
      className: createForm.className.trim() || 'Class 10',
      coachingName: createForm.coachingName.trim() || 'Independent Coaching',
      description: createForm.description.trim(),
      ownerId: uid,
      modes: {
        liveClasses: Boolean(createForm.liveClasses),
        quizzes: Boolean(createForm.quizzes),
        autoAssist: Boolean(createForm.autoAssist)
      },
      monetization: { isPaid: false, tier: 'free', priceAmount: 0, currency: 'INR', billingReady: true },
      assistantTeachers: [],
      joinRequests: [],
      students: [],
      subjects: [],
      schedules: [],
      liveTeach: { active: false },
      worksheets: [],
      copySubmissions: []
    };
    const nextList = [created, ...batchesRef.current];
    batchesRef.current = nextList;
    setBatches(nextList);
    setActiveBatchId(id);
    await persistBatch(created);
    setShowCreateModal(false);
    setCreateForm({
      title: '',
      className: 'Class 10',
      coachingName: '',
      description: '',
      liveClasses: true,
      quizzes: true,
      autoAssist: true
    });
  };

  const sectionTabs = [
    ['overview', 'Overview'],
    ['curriculum', 'Curriculum'],
    ['roster', 'Roster'],
    ['assistants', 'Assistants'],
    ['live', 'Live / Teach Live'],
    ['worksheets', 'Worksheets'],
    ['copybox', 'Copy Box']
  ];

  return (
    <div className="container-fluid py-3">
      <OverviewHeaderShell
        teacherName={teacherName}
        teacherPhoto={teacherPhoto}
        activeBatch={activeBatch}
        batches={batches}
        upcomingSchedule={activeBatch?.schedules?.[0] || null}
        isLiveActive={Boolean(activeBatch?.liveTeach?.active)}
        onSelectBatch={setActiveBatchId}
        onToggleMode={handleToggleMode}
        onOpenCreateBatch={() => setShowCreateModal(true)}
        onLaunchLiveRoom={onLaunchLiveRoom}
      />

      <div className="d-flex flex-wrap gap-2 mb-3">
        {sectionTabs.map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setActiveSection(key)}
            className={`btn btn-sm rounded-pill px-3 ${
              activeSection === key ? 'btn-primary fw-bold' : 'btn-white border bg-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
        <h6 className="fw-bold mb-1">
          {sectionTabs.find(([k]) => k === activeSection)?.[1] || 'Section'} Shell
        </h6>
        <p className="small text-muted mb-0">
          Located at <code>src/dream-project/modules/teacher/TeacherPanel.jsx</code>.
        </p>
      </div>

      {showCreateModal && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ background: 'rgba(15, 23, 42, 0.55)', zIndex: 1050 }}
        >
          <form
            onSubmit={handleCreateBatch}
            className="card border-0 shadow-lg rounded-4 p-4 bg-white"
            style={{ maxWidth: '520px', width: '100%' }}
          >
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-bold mb-0">+ Create Batch</h6>
              <button type="button" className="btn-close" onClick={() => setShowCreateModal(false)} />
            </div>

            <div className="mb-2">
              <label className="form-label small fw-semibold">Batch Title</label>
              <input
                type="text"
                className="form-control form-control-sm"
                value={createForm.title}
                onChange={(e) => setCreateForm((p) => ({ ...p, title: e.target.value }))}
                required
              />
            </div>

            <div className="row g-2 mb-2">
              <div className="col-6">
                <label className="form-label small fw-semibold">Class</label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  value={createForm.className}
                  onChange={(e) => setCreateForm((p) => ({ ...p, className: e.target.value }))}
                  required
                />
              </div>
              <div className="col-6">
                <label className="form-label small fw-semibold">Coaching Centre Name</label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  value={createForm.coachingName}
                  onChange={(e) => setCreateForm((p) => ({ ...p, coachingName: e.target.value }))}
                />
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">Batch Details</label>
              <textarea
                rows={2}
                className="form-control form-control-sm"
                value={createForm.description}
                onChange={(e) => setCreateForm((p) => ({ ...p, description: e.target.value }))}
              />
            </div>

            <div className="d-flex flex-wrap gap-3 small mb-3">
              {[
                ['liveClasses', 'Live Classes'],
                ['quizzes', 'Quizzes'],
                ['autoAssist', 'App Auto-Assist']
              ].map(([k, lbl]) => (
                <label key={k} className="d-flex align-items-center gap-1 mb-0">
                  <input
                    type="checkbox"
                    checked={Boolean(createForm[k])}
                    onChange={(e) => setCreateForm((p) => ({ ...p, [k]: e.target.checked }))}
                  />
                  <span>{lbl}</span>
                </label>
              ))}
            </div>

            <div className="d-flex justify-content-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="btn btn-sm btn-outline-secondary rounded-pill px-3"
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-sm btn-primary rounded-pill px-4 fw-bold">
                Create
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
