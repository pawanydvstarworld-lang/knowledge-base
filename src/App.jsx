import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import SampleQuiz from './worksheets/SampleQuiz.jsx';
import Class10MathsCh5AP from './worksheets/Class10MathsCh5AP.jsx';

const WORKSHEETS = [
  {
    id: 'sample-quiz',
    title: 'Sample Live Quiz (Demo)',
    subject: 'Maths & Science • Live Sync Test',
    type: 'Type 1: Gamified Live Quiz',
    path: '/sample-quiz'
  }
];

  {
    id: 'class10-maths-ch5',
    title: 'Class 10 Maths — Ch 5: Arithmetic Progressions',
    subject: '20 MCQs • nth Term & Sum of n Terms (NCERT)',
    type: 'Teacher-Controlled & Student-Paced',
    path: '/class10-maths-ch5'
  },

function HomePage() {
  return (
    <div className="container py-4" style={{ maxWidth: '850px' }}>
      <div className="p-4 mb-4 text-white rounded-4 shadow-sm" style={{ background: 'linear-gradient(135deg, #0f766e, #115e59)' }}>
        <span className="badge bg-warning text-dark mb-2">Interactive Learning Hub</span>
        <h2 className="fw-bold mb-1">Knowledge Base</h2>
        <p className="mb-0 opacity-75">Live Classes, Interactive Worksheets & Quizzes</p>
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
        <Route path="/sample-quiz" element={<SampleQuiz />} />

          <Route path="/class10-maths-ch5" element={<Class10MathsCh5AP />} />
    </Routes>
    </BrowserRouter>
  );
}
