import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';

// Automatically loads every .jsx file inside src/worksheets/
const worksheetModules = import.meta.glob('./worksheets/*.jsx', { eager: true });

const KNOWN_DETAILS = {
  Class6ScienceWs10: {
    title: 'Class 6 Science — Ws 10: Living Creatures',
    subject: 'MCQs, Assertion-Reason, Diagrams & Case Study',
    type: 'Student-Paced & Teacher-Controlled'
  },
  Class10MathsCh5AP: {
    title: 'Class 10 Maths — Ch 5: Arithmetic Progressions',
    subject: '20 MCQs • nth Term & Sum of n Terms (NCERT)',
    type: 'Teacher-Controlled & Student-Paced'
  },
  SampleQuiz: {
    title: 'Sample Live Quiz (Demo)',
    subject: 'Maths & Science • Live Sync Test',
    type: 'Live Sync Demo'
  }
};

function formatFileName(slug) {
  return slug
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/([0-9]+)/g, ' $1 ')
    .replace(/\s+/g, ' ')
    .trim();
}

const WORKSHEETS = Object.entries(worksheetModules)
  .map(([filePath, mod]) => {
    const slug = filePath.replace('./worksheets/', '').replace('.jsx', '');
    const meta = mod.META || KNOWN_DETAILS[slug] || {};
    return {
      id: slug,
      title: meta.title || formatFileName(slug),
      subject: meta.subject || 'Interactive Live Worksheet & Quiz',
      type: meta.type || 'Student-Paced & Teacher-Controlled',
      path: `/${slug.toLowerCase()}`,
      Component: mod.default
    };
  })
  .filter((ws) => ws.Component);

function HomePage() {
  return (
    <div className="container py-4" style={{ maxWidth: '850px' }}>
      <div className="p-4 mb-4 text-white rounded-4 shadow-sm" style={{ background: 'linear-gradient(135deg, #0f766e, #115e59)' }}>
        <span className="badge bg-warning text-dark mb-2">Knowledge Base Classes</span>
        <h2 className="fw-bold mb-1">Interactive Learning Hub</h2>
        <p className="mb-0 opacity-75">Live Classes, Interactive Worksheets &amp; Quizzes ({WORKSHEETS.length} Available)</p>
      </div>

      <h5 className="fw-bold mb-3">Available Live Worksheets</h5>
      <div className="row g-3">
        {WORKSHEETS.map((ws) => (
          <div className="col-md-6" key={ws.id}>
            <div className="card border-0 shadow-sm rounded-4 h-100 p-3">
              <div className="card-body d-flex flex-column justify-content-between">
                <div>
                  <span className="badge bg-light text-dark border mb-2">{ws.type}</span>
                  <h5 className="fw-bold">{ws.title}</h5>
                  <p className="text-muted small">{ws.subject}</p>
                </div>
                <Link to={ws.path} className="btn btn-success fw-bold w-100 mt-2">
                  Open Worksheet →
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        {WORKSHEETS.map((ws) => (
          <Route key={ws.id} path={ws.path} element={<ws.Component />} />
        ))}
      </Routes>
    </BrowserRouter>
  );
}
