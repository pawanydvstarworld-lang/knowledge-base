import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ref, onValue, set, update } from 'firebase/database';
import { db } from '../firebase';

export const META = {
  title: 'Test Preview Worksheet (Branch Test)',
  subject: '5 Quick Questions • Auto-Loader & Live Sync Test',
  type: 'Preview Test'
};

const DB_ROOT = 'test_preview_ws_branch';
const TEACHER_PIN = '1234';

const QUESTIONS = [
  {
    q: 'Test Q1: What is 15 × 4?',
    options: ['45', '50', '60', '75'],
    answer: 2
  },
  {
    q: 'Test Q2: Which planet is known as the Red Planet?',
    options: ['Venus', 'Mars', 'Jupiter', 'Saturn'],
    answer: 1
  },
  {
    q: 'Test Q3: What is the value of 2³ + 3²?',
    options: ['15', '17', '19', '13'],
    answer: 1
  },
  {
    q: 'Test Q4: Which gas do plants absorb from the atmosphere for photosynthesis?',
    options: ['Oxygen', 'Nitrogen', 'Carbon Dioxide', 'Hydrogen'],
    answer: 2
  },
  {
    q: 'Test Q5: If x + 9 = 21, then x = ?',
    options: ['10', '11', '12', '13'],
    answer: 2
  }
];

export default function TestPreviewWs() {
  const [role, setRole] = useState('login'); // 'login' | 'student' | 'teacher'
  const [studentName, setStudentName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [showPinBox, setShowPinBox] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [sessionState, setSessionState] = useState({ status: 'waiting', mode: 'self', currentQ: 0 });
  const [students, setStudents] = useState({});
  const [selfQ, setSelfQ] = useState(0);
  const [resetConfirm, setResetConfirm] = useState(false);

  useEffect(() => {
    const stateRef = ref(db, `${DB_ROOT}/state`);
    const unsubState = onValue(stateRef, (snap) => {
      setSessionState(snap.val() || { status: 'waiting', mode: 'self', currentQ: 0 });
    });

    const studentsRef = ref(db, `${DB_ROOT}/students`);
    const unsubStudents = onValue(studentsRef, (snap) => {
      setStudents(snap.val() || {});
    });

    return () => {
      unsubState();
      unsubStudents();
    };
  }, []);

  const joinAsStudent = () => {
    const cleanName = studentName.trim();
    if (!cleanName) {
      setErrorMsg('Please apna naam likhein!');
      return;
    }
    setErrorMsg('');
    const id = 'stu_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
    setStudentId(id);
    update(ref(db, `${DB_ROOT}/students/${id}`), {
      name: cleanName,
      currentQ: 0,
      correct: 0,
      wrong: 0
    });
    setRole('student');
  };

  const loginTeacher = () => {
    if (pinInput.trim() !== TEACHER_PIN) {
      setErrorMsg('Galat PIN! (Default: 1234)');
      return;
    }
    setErrorMsg('');
    setRole('teacher');
  };

  const myData = students[studentId] || {};
  const myAnswers = myData.answers || {};

  const submitAnswer = (qIdx, selectedIdx) => {
    if (myAnswers[qIdx]) return;
    const isCorrect = selectedIdx === QUESTIONS[qIdx].answer;
    const updatedAnswers = { ...myAnswers, [qIdx]: { selected: selectedIdx, isCorrect } };
    const correctCount = Object.values(updatedAnswers).filter((a) => a.isCorrect).length;
    const wrongCount = Object.values(updatedAnswers).filter((a) => !a.isCorrect).length;

    update(ref(db, `${DB_ROOT}/students/${studentId}`), {
      currentQ: qIdx + 1,
      correct: correctCount,
      wrong: wrongCount,
      [`answers/${qIdx}`]: { selected: selectedIdx, isCorrect }
    });
  };

  const handleReset = () => {
    if (!resetConfirm) {
      setResetConfirm(true);
      setTimeout(() => setResetConfirm(false), 4000);
      return;
    }
    setResetConfirm(false);
    set(ref(db, DB_ROOT), {
      state: { status: 'waiting', mode: 'self', currentQ: 0 },
      students: null
    });
  };

  return (
    <div className="container py-4" style={{ maxWidth: '850px' }}>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <Link to="/" className="btn btn-outline-secondary btn-sm">← All Worksheets</Link>
        <span className="badge bg-warning text-dark">Branch Preview Test</span>
      </div>

      {/* 1. LOGIN SCREEN */}
      {role === 'login' && (
        <div className="card shadow-sm border-0 rounded-4 p-4 mx-auto" style={{ maxWidth: '450px' }}>
          <h4 className="fw-bold text-primary text-center mb-1">Branch Preview Test</h4>
          <p className="text-muted text-center small mb-3">Testing Student-Paced &amp; Teacher-Controlled Modes</p>

          <input
            type="text"
            className="form-control form-control-lg mb-3"
            placeholder="Enter test student name..."
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
          />
          <button className="btn btn-primary btn-lg w-100 fw-bold" onClick={joinAsStudent}>
            Join as Student
          </button>

          <hr className="my-4" />
          <button
            className="btn btn-outline-dark btn-sm w-100"
            onClick={() => { setShowPinBox(!showPinBox); setErrorMsg(''); }}
          >
            Teacher Dashboard Login
          </button>

          {showPinBox && (
            <div className="mt-3 p-3 bg-light rounded border">
              <input
                type="password"
                className="form-control mb-2"
                placeholder="Teacher PIN (1234)"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
              />
              <button className="btn btn-success btn-sm w-100 fw-bold" onClick={loginTeacher}>
                Login as Teacher
              </button>
            </div>
          )}

          {errorMsg && <div className="text-danger small fw-bold text-center mt-2">{errorMsg}</div>}
        </div>
      )}

      {/* 2. STUDENT SCREEN */}
      {role === 'student' && (
        <div>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <span className="badge bg-primary fs-6 px-3 py-2">{myData.name || studentName}</span>
            <span className="badge bg-success fs-6 px-3 py-2">Score: {myData.correct || 0} / {QUESTIONS.length}</span>
          </div>

          {sessionState.status === 'waiting' && (
            <div className="card shadow-sm border-0 rounded-4 p-5 text-center">
              <div className="spinner-border text-primary mx-auto mb-3" role="status"></div>
              <h5 className="fw-bold">Teacher ke Play dabane ka intezaar hai...</h5>
            </div>
          )}

          {sessionState.status === 'ended' && (
            <div className="card shadow-sm border-0 rounded-4 p-5 text-center">
              <h3 className="fw-bold text-success">Test Complete!</h3>
              <p className="fs-5 mt-2">Final Score: {myData.correct || 0} / {QUESTIONS.length}</p>
            </div>
          )}

          {sessionState.status === 'active' && (() => {
            const isTeacherMode = sessionState.mode === 'teacher';
            const qIdx = isTeacherMode ? (sessionState.currentQ || 0) : selfQ;

            if (qIdx >= QUESTIONS.length) {
              return (
                <div className="card shadow-sm border-0 rounded-4 p-5 text-center">
                  <h3 className="fw-bold text-success">Sabhi 5 Questions Complete!</h3>
                  <p className="fs-5 mt-2">Score: {myData.correct || 0} / {QUESTIONS.length}</p>
                  <button className="btn btn-outline-primary btn-sm mt-2" onClick={() => setSelfQ(0)}>
                    Review Questions
                  </button>
                </div>
              );
            }

            const qObj = QUESTIONS[qIdx];
            const answered = myAnswers[qIdx];

            return (
              <div className="card shadow-sm border-0 rounded-4 p-4">
                <div className="d-flex justify-content-between text-muted mb-2">
                  <span className="fw-bold">Question {qIdx + 1} of {QUESTIONS.length}</span>
                  <span className="badge bg-info text-dark">
                    {isTeacherMode ? 'Teacher-Controlled' : 'Student-Paced'}
                  </span>
                </div>
                <h5 className="fw-bold mb-4">{qObj.q}</h5>
                <div className="d-grid gap-2">
                  {qObj.options.map((opt, idx) => {
                    let btnClass = 'btn text-start p-3 rounded-3 fw-semibold border ';
                    if (answered) {
                      if (idx === answered.selected) {
                        btnClass += answered.isCorrect ? 'btn-success' : 'btn-danger';
                      } else {
                        btnClass += 'btn-light text-muted';
                      }
                    } else {
                      btnClass += 'btn-outline-primary';
                    }
                    return (
                      <button
                        key={idx}
                        className={btnClass}
                        disabled={!!answered}
                        onClick={() => submitAnswer(qIdx, idx)}
                      >
                        {String.fromCharCode(65 + idx)}. {opt}
                      </button>
                    );
                  })}
                </div>

                {answered && (
                  <div className={`mt-3 fw-bold ${answered.isCorrect ? 'text-success' : 'text-danger'}`}>
                    {answered.isCorrect ? '✅ Correct!' : '❌ Incorrect!'}
                  </div>
                )}

                {!isTeacherMode && (
                  <div className="mt-4 d-flex justify-content-between">
                    <button
                      className="btn btn-outline-secondary btn-sm"
                      disabled={selfQ <= 0}
                      onClick={() => setSelfQ(selfQ - 1)}
                    >
                      ← Prev
                    </button>
                    <button
                      className="btn btn-primary btn-sm fw-bold"
                      onClick={() => setSelfQ(selfQ + 1)}
                    >
                      Next →
                    </button>
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      )}

      {/* 3. TEACHER DASHBOARD */}
      {role === 'teacher' && (
        <div>
          <div className="card shadow-sm border-0 rounded-4 p-4 mb-3">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h5 className="fw-bold text-primary mb-0">Teacher Test Control Panel</h5>
                <small className="text-muted">Joined: <strong>{Object.keys(students).length}</strong></small>
              </div>
              <button className="btn btn-outline-danger btn-sm" onClick={handleReset}>
                {resetConfirm ? 'Tap Again to Confirm' : 'Reset Data'}
              </button>
            </div>

            <div className="row g-2 align-items-center mb-3">
              <div className="col-md-6">
                <select
                  className="form-select"
                  value={sessionState.mode || 'self'}
                  onChange={(e) => update(ref(db, `${DB_ROOT}/state`), { mode: e.target.value })}
                >
                  <option value="self">Student-Paced Mode (Default)</option>
                  <option value="teacher">Teacher-Controlled Mode</option>
                </select>
              </div>
              <div className="col-md-6 d-flex gap-2">
                {sessionState.status !== 'active' ? (
                  <button
                    className="btn btn-success fw-bold flex-fill"
                    onClick={() => set(ref(db, `${DB_ROOT}/state`), { status: 'active', mode: sessionState.mode || 'self', currentQ: 0 })}
                  >
                    ▶ Play / Start
                  </button>
                ) : (
                  <button
                    className="btn btn-danger fw-bold flex-fill"
                    onClick={() => update(ref(db, `${DB_ROOT}/state`), { status: 'ended' })}
                  >
                    ⏹ End Test
                  </button>
                )}
              </div>
            </div>

            {sessionState.status === 'active' && sessionState.mode === 'teacher' && (
              <div className="p-3 bg-light rounded border d-flex justify-content-between align-items-center flex-wrap gap-2">
                <div>
                  <span className="badge bg-dark me-2">Q{(sessionState.currentQ || 0) + 1} / {QUESTIONS.length}</span>
                  <span className="fw-bold">{QUESTIONS[sessionState.currentQ || 0]?.q}</span>
                </div>
                <div className="d-flex gap-2">
                  <button
                    className="btn btn-outline-secondary btn-sm"
                    disabled={(sessionState.currentQ || 0) <= 0}
                    onClick={() => update(ref(db, `${DB_ROOT}/state`), { currentQ: (sessionState.currentQ || 0) - 1 })}
                  >
                    ← Prev
                  </button>
                  <button
                    className="btn btn-primary btn-sm fw-bold"
                    disabled={(sessionState.currentQ || 0) >= QUESTIONS.length - 1}
                    onClick={() => update(ref(db, `${DB_ROOT}/state`), { currentQ: (sessionState.currentQ || 0) + 1 })}
                  >
                    Next →
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="card shadow-sm border-0 rounded-4 p-4">
            <h6 className="fw-bold mb-3">Live Student Progress</h6>
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Student</th>
                    <th>Score</th>
                    <th>Q1–Q5 Status</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.keys(students).length === 0 ? (
                    <tr><td colSpan="3" className="text-center text-muted">Abhi kisi ne join nahi kiya hai...</td></tr>
                  ) : (
                    Object.values(students).map((stu, idx) => (
                      <tr key={idx}>
                        <td className="fw-bold">{stu.name}</td>
                        <td>
                          <span className="text-success fw-bold">✅ {stu.correct || 0}</span> /{' '}
                          <span className="text-danger fw-bold">❌ {stu.wrong || 0}</span>
                        </td>
                        <td>
                          {QUESTIONS.map((_, qI) => {
                            const ans = stu.answers?.[qI];
                            let bg = 'bg-secondary';
                            if (ans) bg = ans.isCorrect ? 'bg-success' : 'bg-danger';
                            return <span key={qI} className={`badge ${bg} me-1`}>Q{qI + 1}</span>;
                          })}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
