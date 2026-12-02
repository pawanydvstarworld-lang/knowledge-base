import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ref, onValue, set, update } from 'firebase/database';
import { db } from '../firebase';

const DB_ROOT = 'live_class10_maths_ch5_ap';
const TEACHER_PIN = '1234';

const QUESTIONS = [
  {
    q: 'A taxi charges ₹15 for the first km and ₹8 for each additional km. The fares (in ₹) after 1 km, 2 km, 3 km, 4 km form:',
    options: [
      'An AP with a = 15, d = 8',
      'An AP with a = 8, d = 15',
      'Not an AP because fare increases',
      'An AP with a = 15, d = 23'
    ],
    answer: 0,
    solution: 'Fares are 15, 23, 31, 39, ... Since the difference between consecutive terms is constant (d = 23 - 15 = 8), it forms an AP with a = 15 and d = 8.'
  },
  {
    q: 'For the AP: 3/2, 1/2, -1/2, -3/2, ..., what are the first term (a) and common difference (d)?',
    options: [
      'a = 3/2, d = 1',
      'a = 3/2, d = -1',
      'a = 1/2, d = -1',
      'a = 3/2, d = -1/2'
    ],
    answer: 1,
    solution: 'First term a = 3/2. Common difference d = a₂ - a₁ = 1/2 - 3/2 = -2/2 = -1.'
  },
  {
    q: 'Which of the following lists of numbers forms an Arithmetic Progression (AP)?',
    options: [
      '2, 4, 8, 16, ...',
      '√2, √8, √18, √32, ...',
      '1², 3², 5², 7², ...',
      '0.2, 0.22, 0.222, ...'
    ],
    answer: 1,
    solution: '√2, √8, √18, √32 simplifies to √2, 2√2, 3√2, 4√2, ... Here the common difference is constant (d = √2).'
  },
  {
    q: 'The 30th term of the AP: 10, 7, 4, ... is:',
    options: ['97', '77', '-77', '-87'],
    answer: 2,
    solution: 'Here a = 10, d = 7 - 10 = -3, n = 30. Using aₙ = a + (n - 1)d: a₃₀ = 10 + (30 - 1)(-3) = 10 - 87 = -77.'
  },
  {
    q: 'The 11th term of the AP: -3, -1/2, 2, ... is:',
    options: ['28', '22', '-38', '-48½'],
    answer: 1,
    solution: 'Here a = -3, d = -1/2 - (-3) = 5/2, n = 11. a₁₁ = -3 + (11 - 1)(5/2) = -3 + 25 = 22.'
  },
  {
    q: 'Which term of the AP: 21, 18, 15, ... is -81?',
    options: ['33rd term', '34th term', '35th term', '36th term'],
    answer: 2,
    solution: 'a = 21, d = -3, aₙ = -81. -81 = 21 + (n - 1)(-3) ⇒ -102 = -3(n - 1) ⇒ n - 1 = 34 ⇒ n = 35.'
  },
  {
    q: 'Which term of the AP: 3, 8, 13, 18, ... is 78?',
    options: ['15th term', '16th term', '17th term', '18th term'],
    answer: 1,
    solution: 'a = 3, d = 5, aₙ = 78. 78 = 3 + (n - 1)(5) ⇒ 75 = 5(n - 1) ⇒ n - 1 = 15 ⇒ n = 16.'
  },
  {
    q: 'How many two-digit numbers are divisible by 3?',
    options: ['29', '30', '31', '33'],
    answer: 1,
    solution: 'Two-digit numbers divisible by 3 are 12, 15, 18, ..., 99. Here a = 12, d = 3, aₙ = 99. 99 = 12 + (n - 1)3 ⇒ 87 = 3(n - 1) ⇒ n = 30.'
  },
  {
    q: 'How many three-digit numbers are divisible by 7?',
    options: ['126', '127', '128', '129'],
    answer: 2,
    solution: 'Three-digit multiples of 7 are 105, 112, ..., 994. 994 = 105 + (n - 1)7 ⇒ 889 = 7(n - 1) ⇒ n - 1 = 127 ⇒ n = 128.'
  },
  {
    q: 'Find the 11th term from the last term (towards the first term) of the AP: 10, 7, 4, ..., -62.',
    options: ['-29', '-32', '-35', '-20'],
    answer: 1,
    solution: 'Reversing the AP gives first term a = -62 and common difference d = +3. 11th term from end = -62 + (11 - 1)(3) = -62 + 30 = -32.'
  },
  {
    q: 'The 17th term of an AP exceeds its 10th term by 7. What is the common difference (d)?',
    options: ['1', '7', '-1', '1/7'],
    answer: 0,
    solution: 'a₁₇ - a₁₀ = 7 ⇒ (a + 16d) - (a + 9d) = 7 ⇒ 7d = 7 ⇒ d = 1.'
  },
  {
    q: 'Two APs have the same common difference. The difference between their 100th terms is 100. What is the difference between their 1000th terms?',
    options: ['100', '1000', '900', '10'],
    answer: 0,
    solution: '(a₁ + 99d) - (a₂ + 99d) = a₁ - a₂ = 100. Since d is equal, (a₁ + 999d) - (a₂ + 999d) = a₁ - a₂ = 100.'
  },
  {
    q: 'For what value of n are the nth terms of two APs: 63, 65, 67, ... and 3, 10, 17, ... equal?',
    options: ['11', '12', '13', '15'],
    answer: 2,
    solution: '63 + (n - 1)(2) = 3 + (n - 1)(7) ⇒ 60 = 5(n - 1) ⇒ n - 1 = 12 ⇒ n = 13.'
  },
  {
    q: 'Which term of the AP: 121, 117, 113, ... is its first negative term?',
    options: ['30th term', '31st term', '32nd term', '33rd term'],
    answer: 2,
    solution: 'a = 121, d = -4. For aₙ < 0: 121 + (n - 1)(-4) < 0 ⇒ 125 - 4n < 0 ⇒ n > 31.25. Thus, the 32nd term (-3) is the first negative term.'
  },
  {
    q: 'What is the sum of the first 22 terms of the AP: 8, 3, -2, ...?',
    options: ['-979', '979', '-890', '-1078'],
    answer: 0,
    solution: 'a = 8, d = 3 - 8 = -5, n = 22. S₂₂ = (22/2)[2(8) + 21(-5)] = 11[16 - 105] = 11 × (-89) = -979.'
  },
  {
    q: 'The sum of the first 1000 positive integers is:',
    options: ['50500', '500500', '500050', '1001000'],
    answer: 1,
    solution: 'Using Sₙ = n(a + l)/2 with n = 1000, a = 1, l = 1000: S₁₀₀₀ = 1000 × (1 + 1000) / 2 = 500 × 1001 = 500500.'
  },
  {
    q: 'The first term of an AP is 5, the last term is 45, and the sum is 400. Find the number of terms (n) and common difference (d).',
    options: [
      'n = 16, d = 8/3',
      'n = 16, d = 5/2',
      'n = 15, d = 8/3',
      'n = 18, d = 2'
    ],
    answer: 0,
    solution: 'Sₙ = (n/2)(a + l) ⇒ 400 = (n/2)(5 + 45) = 25n ⇒ n = 16. Also 45 = 5 + 15d ⇒ 15d = 40 ⇒ d = 40/15 = 8/3.'
  },
  {
    q: 'If the sum of the first n terms of an AP is Sₙ = 4n - n², what is the 10th term (a₁₀) of the AP?',
    options: ['-13', '-15', '-17', '15'],
    answer: 1,
    solution: 'a₁₀ = S₁₀ - S₉ = [4(10) - 10²] - [4(9) - 9²] = (40 - 100) - (36 - 81) = -60 - (-45) = -15.'
  },
  {
    q: 'Find the sum of the first 40 positive integers divisible by 6.',
    options: ['4800', '4920', '5040', '2460'],
    answer: 1,
    solution: 'AP is 6, 12, 18, ... (a = 6, d = 6, n = 40). S₄₀ = (40/2)[2(6) + 39(6)] = 20[12 + 234] = 20 × 246 = 4920.'
  },
  {
    q: 'What is the sum of all odd numbers between 0 and 50?',
    options: ['600', '625', '650', '1225'],
    answer: 1,
    solution: 'Odd numbers are 1, 3, 5, ..., 49 (n = 25, a = 1, l = 49). S₂₅ = (25/2)(1 + 49) = 25 × 25 = 625.'
  }
];

export default function Class10MathsCh5AP() {
  const [role, setRole] = useState('login'); // 'login' | 'student' | 'teacher'
  const [studentName, setStudentName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [showPinBox, setShowPinBox] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [sessionState, setSessionState] = useState({ status: 'waiting', mode: 'teacher', currentQ: 0 });
  const [students, setStudents] = useState({});
  const [selfQ, setSelfQ] = useState(0);
  const [showAllSolutions, setShowAllSolutions] = useState(false);
  const [resetConfirm, setResetConfirm] = useState(false);

  useEffect(() => {
    const stateRef = ref(db, `${DB_ROOT}/state`);
    const unsubState = onValue(stateRef, (snap) => {
      setSessionState(snap.val() || { status: 'waiting', mode: 'teacher', currentQ: 0 });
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
      setErrorMsg('Please enter your full name to join.');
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
      setErrorMsg('Incorrect Teacher PIN.');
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

  const handleSelfNav = (nextIdx) => {
    if (nextIdx < 0 || nextIdx > QUESTIONS.length) return;
    setSelfQ(nextIdx);
    update(ref(db, `${DB_ROOT}/students/${studentId}`), {
      currentQ: nextIdx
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
      state: { status: 'waiting', mode: 'teacher', currentQ: 0 },
      students: null
    });
  };

  const getPerformanceBadge = (stu) => {
    const attempted = (stu.correct || 0) + (stu.wrong || 0);
    if (attempted === 0) return <span className="badge bg-secondary">Not Started</span>;
    const pct = Math.round(((stu.correct || 0) / attempted) * 100);
    if (pct >= 75) return <span className="badge bg-success">Doing Well ({pct}%)</span>;
    if (pct >= 40) return <span className="badge bg-warning text-dark">Average ({pct}%)</span>;
    return <span className="badge bg-danger">Needs Help ({pct}%)</span>;
  };

  return (
    <div className="container py-4" style={{ maxWidth: '900px' }}>
      {/* Top Navigation Bar */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <Link to="/" className="btn btn-outline-secondary btn-sm">← All Worksheets</Link>
        <span className="badge bg-primary">Class 10 Maths • Ch 5: Arithmetic Progressions</span>
      </div>

      {/* 1. LOGIN SCREEN */}
      {role === 'login' && (
        <div className="card shadow-sm border-0 rounded-4 p-4 mx-auto" style={{ maxWidth: '460px' }}>
          <div className="text-center mb-3">
            <span className="badge bg-success-subtle text-success border mb-2">20 MCQs • Live Interactive Worksheet</span>
            <h4 className="fw-bold text-primary mb-1">Arithmetic Progressions</h4>
            <p className="text-muted small mb-0">Enter your name to join the live session</p>
          </div>

          <input
            type="text"
            className="form-control form-control-lg mb-3"
            placeholder="Enter your full name..."
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
          />
          <button className="btn btn-primary btn-lg w-100 fw-bold" onClick={joinAsStudent}>
            Join Live Worksheet
          </button>

          <hr className="my-4" />
          <button
            className="btn btn-outline-dark btn-sm w-100"
            onClick={() => { setShowPinBox(!showPinBox); setErrorMsg(''); }}
          >
            Teacher Live Control Panel
          </button>

          {showPinBox && (
            <div className="mt-3 p-3 bg-light rounded-3 border">
              <input
                type="password"
                className="form-control mb-2"
                placeholder="Enter Teacher PIN"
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

      {/* 2. STUDENT VIEW */}
      {role === 'student' && (
        <div>
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <span className="badge bg-primary fs-6 px-3 py-2">{myData.name || studentName}</span>
            <div className="d-flex gap-2">
              <span className="badge bg-success fs-6 px-3 py-2">Correct: {myData.correct || 0}</span>
              <span className="badge bg-danger fs-6 px-3 py-2">Wrong: {myData.wrong || 0}</span>
            </div>
          </div>

          {/* Waiting Lobby */}
          {sessionState.status === 'waiting' && (
            <div className="card shadow-sm border-0 rounded-4 p-5 text-center">
              <div className="spinner-border text-primary mx-auto mb-3" role="status"></div>
              <h5 className="fw-bold">Waiting for Teacher to start...</h5>
              <p className="text-muted mb-0">Questions will appear automatically once the teacher presses Play.</p>
            </div>
          )}

          {/* Ended Summary Screen */}
          {sessionState.status === 'ended' && (
            <div className="card shadow-sm border-0 rounded-4 p-5 text-center">
              <h3 className="fw-bold text-success">Worksheet Completed!</h3>
              <p className="fs-5 mt-2 mb-1">
                Final Score: <strong>{myData.correct || 0} / {QUESTIONS.length}</strong>
              </p>
              <p className="text-muted mb-0">
                Attempted: {(myData.correct || 0) + (myData.wrong || 0)} | Accuracy:{' '}
                {(myData.correct || 0) + (myData.wrong || 0) > 0
                  ? Math.round(((myData.correct || 0) / ((myData.correct || 0) + (myData.wrong || 0))) * 100)
                  : 0}%
              </p>
            </div>
          )}

          {/* Active Question Screen */}
          {sessionState.status === 'active' && (() => {
            const isTeacherMode = sessionState.mode === 'teacher';
            const qIdx = isTeacherMode ? (sessionState.currentQ || 0) : selfQ;

            if (qIdx >= QUESTIONS.length) {
              return (
                <div className="card shadow-sm border-0 rounded-4 p-5 text-center">
                  <h3 className="fw-bold text-success">All 20 Questions Completed!</h3>
                  <p className="fs-5 mt-2">
                    Your Score: <strong>{myData.correct || 0} / {QUESTIONS.length}</strong>
                  </p>
                  <button className="btn btn-outline-primary btn-sm mt-2" onClick={() => handleSelfNav(0)}>
                    Review My Attempted Questions
                  </button>
                </div>
              );
            }

            const qObj = QUESTIONS[qIdx];
            const answered = myAnswers[qIdx];

            return (
              <div className="card shadow-sm border-0 rounded-4 p-4">
                <div className="d-flex justify-content-between align-items-center text-muted mb-3">
                  <span className="fw-bold">Question {qIdx + 1} of {QUESTIONS.length}</span>
                  <span className="badge bg-info text-dark">
                    {isTeacherMode ? 'Teacher-Controlled Mode' : 'Student-Paced Mode'}
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="progress mb-4" style={{ height: '6px' }}>
                  <div
                    className="progress-bar bg-primary"
                    style={{ width: `${((qIdx + 1) / QUESTIONS.length) * 100}%` }}
                  ></div>
                </div>

                <h5 className="fw-bold mb-4" style={{ lineHeight: '1.5' }}>{qObj.q}</h5>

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

                {/* Instant Correctness Feedback (Without revealing full solution during active test) */}
                {answered && (
                  <div className={`alert mt-3 mb-0 py-2 fw-bold ${answered.isCorrect ? 'alert-success' : 'alert-danger'}`}>
                    {answered.isCorrect ? '✅ Correct Answer!' : '❌ Incorrect Answer!'}
                  </div>
                )}

                {/* Student-Paced Navigation Controls */}
                {!isTeacherMode && (
                  <div className="mt-4 d-flex justify-content-between align-items-center">
                    <button
                      className="btn btn-outline-secondary btn-sm"
                      disabled={selfQ <= 0}
                      onClick={() => handleSelfNav(selfQ - 1)}
                    >
                      ← Prev
                    </button>
                    <span className="small text-muted">
                      Attempted: {Object.keys(myAnswers).length} / {QUESTIONS.length}
                    </span>
                    <button
                      className="btn btn-primary btn-sm fw-bold"
                      onClick={() => handleSelfNav(selfQ + 1)}
                    >
                      {selfQ === QUESTIONS.length - 1 ? 'Finish →' : 'Next →'}
                    </button>
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      )}

      {/* 3. TEACHER LIVE DASHBOARD */}
      {role === 'teacher' && (
        <div>
          <div className="card shadow-sm border-0 rounded-4 p-4 mb-3">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <div>
                <h5 className="fw-bold text-primary mb-0">Teacher Live Control Panel</h5>
                <small className="text-muted">
                  Students Joined: <strong>{Object.keys(students).length}</strong>
                </small>
              </div>
              <div className="d-flex gap-2">
                <button
                  className="btn btn-outline-primary btn-sm"
                  onClick={() => setShowAllSolutions(!showAllSolutions)}
                >
                  {showAllSolutions ? 'Hide Solutions' : '📘 All 20 Solutions'}
                </button>
                <button className="btn btn-outline-danger btn-sm" onClick={handleReset}>
                  {resetConfirm ? 'Tap Again to Confirm' : 'Reset Data'}
                </button>
              </div>
            </div>

            {/* Mode & Play Controls */}
            <div className="row g-2 align-items-center mb-3">
              <div className="col-md-7">
                <label className="form-label small fw-bold mb-1">Active Mode:</label>
                <select
                  className="form-select"
                  value={sessionState.mode || 'teacher'}
                  onChange={(e) => update(ref(db, `${DB_ROOT}/state`), { mode: e.target.value })}
                >
                  <option value="teacher">Teacher-Controlled Mode (One question at a time)</option>
                  <option value="self">Student-Paced Mode (Students solve at own speed)</option>
                </select>
              </div>
              <div className="col-md-5 d-flex gap-2 pt-md-4">
                {sessionState.status !== 'active' ? (
                  <button
                    className="btn btn-success fw-bold flex-fill"
                    onClick={() => set(ref(db, `${DB_ROOT}/state`), {
                      status: 'active',
                      mode: sessionState.mode || 'teacher',
                      currentQ: 0
                    })}
                  >
                    ▶ Play / Start
                  </button>
                ) : (
                  <button
                    className="btn btn-danger fw-bold flex-fill"
                    onClick={() => update(ref(db, `${DB_ROOT}/state`), { status: 'ended' })}
                  >
                    ⏹ End Class
                  </button>
                )}
              </div>
            </div>

            {/* Teacher-Controlled Question Navigator + Solution Preview */}
            {sessionState.status === 'active' && sessionState.mode === 'teacher' && (() => {
              const currIdx = sessionState.currentQ || 0;
              const currQ = QUESTIONS[currIdx];
              return (
                <div className="p-3 bg-light rounded-3 border">
                  <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
                    <span className="badge bg-dark">Question {currIdx + 1} / {QUESTIONS.length}</span>
                    <div className="d-flex gap-2">
                      <button
                        className="btn btn-outline-secondary btn-sm"
                        disabled={currIdx <= 0}
                        onClick={() => update(ref(db, `${DB_ROOT}/state`), { currentQ: currIdx - 1 })}
                      >
                        ← Prev
                      </button>
                      <button
                        className="btn btn-primary btn-sm fw-bold"
                        disabled={currIdx >= QUESTIONS.length - 1}
                        onClick={() => update(ref(db, `${DB_ROOT}/state`), { currentQ: currIdx + 1 })}
                      >
                        Next Question →
                      </button>
                    </div>
                  </div>
                  <div className="fw-bold mb-2">{currQ?.q}</div>
                  <div className="p-2 bg-white rounded border small">
                    <span className="text-success fw-bold">
                      Answer: ({String.fromCharCode(65 + currQ.answer)}) {currQ.options[currQ.answer]}
                    </span>
                    <div className="text-muted mt-1">{currQ.solution}</div>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* All Solutions Drawer (Teacher Only) */}
          {showAllSolutions && (
            <div className="card shadow-sm border-0 rounded-4 p-4 mb-3">
              <h6 className="fw-bold text-primary mb-3">Teacher Answer Key & Step-by-Step Solutions</h6>
              <div className="d-grid gap-2">
                {QUESTIONS.map((item, idx) => (
                  <div key={idx} className="p-3 bg-light rounded-3 border small">
                    <div className="fw-bold">Q{idx + 1}. {item.q}</div>
                    <div className="text-success fw-bold mt-1">
                      Correct Option: ({String.fromCharCode(65 + item.answer)}) {item.options[item.answer]}
                    </div>
                    <div className="text-muted mt-1">{item.solution}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Live Student Performance Table */}
          <div className="card shadow-sm border-0 rounded-4 p-4">
            <h6 className="fw-bold mb-3">Live Student Progress & Performance</h6>
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Student</th>
                    <th>Status</th>
                    <th>Score</th>
                    <th>Q1–Q20 Live Tracker</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.keys(students).length === 0 ? (
                    <tr>
                      <td colSpan="4" className="text-center text-muted py-3">
                        No students have joined yet...
                      </td>
                    </tr>
                  ) : (
                    Object.values(students)
                      .sort((a, b) => (b.correct || 0) - (a.correct || 0))
                      .map((stu, idx) => (
                        <tr key={idx}>
                          <td>
                            <div className="fw-bold">{stu.name}</div>
                            <small className="text-muted">
                              On Q{Math.min((stu.currentQ || 0) + 1, QUESTIONS.length)}
                            </small>
                          </td>
                          <td>{getPerformanceBadge(stu)}</td>
                          <td>
                            <span className="text-success fw-bold">✅ {stu.correct || 0}</span> /{' '}
                            <span className="text-danger fw-bold">❌ {stu.wrong || 0}</span>
                          </td>
                          <td style={{ minWidth: '240px' }}>
                            {QUESTIONS.map((_, qI) => {
                              const ans = stu.answers?.[qI];
                              let bg = 'bg-secondary';
                              if (ans) bg = ans.isCorrect ? 'bg-success' : 'bg-danger';
                              return (
                                <span key={qI} className={`badge ${bg} me-1 mb-1`} style={{ fontSize: '10px' }}>
                                  {qI + 1}
                                </span>
                              );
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
