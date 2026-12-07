import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ref, onValue, set, update } from 'firebase/database';
import { db } from '../firebase';

const DB_ROOT = 'live_class10_science_ch11_electricity';
const TEACHER_PIN = '1234';

export const META = {
  title: 'Class 10 Science — Ch 11: Electricity (Board Practice Worksheet)',
  subject: 'Class 10 Science (086) • 25 NCERT & Board-Level Questions',
  type: 'Student-Paced Practice',
  grade: 'Class 10',
  topic: 'Electricity (Chapter 11)',
  description:
    'Free CBSE Class 10 Science Chapter 11 Electricity student-paced interactive worksheet with 25 board-standard MCQs, numericals, V-I graph questions, and Assertion-Reason problems with step-by-step NCERT solutions.'
};

export const QUESTIONS = [
  {
    q: 'A current of 0.5 A is drawn by a filament of an electric bulb for 10 minutes. How many electrons flow through the cross-section of the filament during this time? (Take e = 1.6 × 10⁻¹⁹ C)',
    options: [
      '1.875 × 10²¹ electrons',
      '3.0 × 10²⁰ electrons',
      '1.875 × 10¹⁹ electrons',
      '6.25 × 10¹⁸ electrons'
    ],
    answer: 0,
    topic: 'Electric Current & Charge',
    type: 'Numerical MCQ',
    solution:
      'Given: I = 0.5 A, t = 10 min = 600 s, e = 1.6 × 10⁻¹⁹ C. Formula: Q = I × t = 0.5 × 600 = 300 C. Number of electrons n = Q / e = 300 / (1.6 × 10⁻¹⁹) = 1.875 × 10²¹ electrons.'
  },
  {
    q: 'How much energy is given to each coulomb of charge passing through a 6 V battery?',
    options: ['1 J', '6 J', '12 J', '0.16 J'],
    answer: 1,
    topic: 'Electric Potential & PD',
    type: 'Conceptual MCQ',
    solution:
      'Given: Potential difference V = 6 V, Charge Q = 1 C. Formula: Work done (Energy) W = V × Q = 6 V × 1 C = 6 J.'
  },
  {
    q: 'In an electric circuit, how are an ammeter and a voltmeter connected to measure the current through a resistor and the potential difference across it?',
    options: [
      'Both ammeter and voltmeter in series with the resistor',
      'Both ammeter and voltmeter in parallel across the resistor',
      'Ammeter in series and voltmeter in parallel across the resistor',
      'Ammeter in parallel and voltmeter in series with the resistor'
    ],
    answer: 2,
    topic: 'Circuit Diagrams & Instruments',
    type: 'Conceptual MCQ',
    solution:
      'An ammeter has very low resistance and is always connected in series to measure total current. A voltmeter has very high resistance and is always connected in parallel across the two points where potential difference is measured.'
  },
  {
    q: 'A component used in an electric circuit to regulate current without changing the voltage source is called:',
    options: ['Galvanometer', 'Rheostat (Variable resistor)', 'Voltmeter', 'Plug key'],
    answer: 1,
    topic: 'Circuit Diagrams & Instruments',
    type: 'Conceptual MCQ',
    solution:
      'According to NCERT Section 11.4, a component used to regulate current without changing the voltage source is called variable resistance, and a device called a rheostat is often used to change resistance in a circuit.'
  },
  {
    q: 'From the V–I graph of a metallic conductor shown below (passing through origin with V = 1.6 V at I = 0.4 A), what is the resistance of the conductor?',
    svgType: 'vi-graph',
    options: ['0.25 Ω', '0.64 Ω', '4.0 Ω', '2.0 Ω'],
    answer: 2,
    topic: "Ohm's Law & V-I Graph",
    type: 'Graph-Based MCQ',
    solution:
      "By Ohm's Law, R = V / I. From the linear V–I graph, at V = 1.6 V, current I = 0.4 A. Therefore, R = 1.6 V / 0.4 A = 4.0 Ω."
  },
  {
    q: 'If the potential difference across the two ends of a fixed resistor decreases to half of its former value while its temperature remains constant, what happens to the current flowing through it?',
    options: [
      'Current becomes double',
      'Current decreases to half',
      'Current becomes four times',
      'Current remains unchanged'
    ],
    answer: 1,
    topic: "Ohm's Law & V-I Graph",
    type: 'Competency MCQ',
    solution:
      "By Ohm's law, I = V / R. Since resistance R remains constant, current I is directly proportional to potential difference V. When V becomes V/2, current I also decreases to half (I/2)."
  },
  {
    q: 'A wire of given material having length l and area of cross-section A has a resistance of 4 Ω. What would be the resistance of another wire of the same material having length l/2 and area of cross-section 2A?',
    options: ['1 Ω', '2 Ω', '4 Ω', '16 Ω'],
    answer: 0,
    topic: 'Factors Affecting Resistance',
    type: 'Numerical MCQ',
    solution:
      'For the first wire: R₁ = ρ(l / A) = 4 Ω. For the second wire of same material (same ρ): R₂ = ρ[(l/2) / (2A)] = (1/4) × ρ(l / A) = (1/4) × 4 Ω = 1 Ω.'
  },
  {
    q: 'A copper wire of resistance 5 Ω is stretched uniformly so that its length becomes double its original length without any change in volume. Its new resistance will be:',
    options: ['2.5 Ω', '10 Ω', '20 Ω', '40 Ω'],
    answer: 2,
    topic: 'Factors Affecting Resistance',
    type: 'Competency Numerical',
    solution:
      'When length is doubled (l′ = 2l) at constant volume (A × l = A′ × l′), the area of cross-section becomes half (A′ = A/2). New resistance R′ = ρ(2l / (A/2)) = 4 × ρ(l / A) = 4 × 5 Ω = 20 Ω.'
  },
  {
    q: 'The electrical resistivity of a metallic wire depends upon:',
    options: [
      'Length of the wire only',
      'Thickness (area of cross-section) of the wire only',
      'Both length and thickness of the wire',
      'Nature of the material and temperature'
    ],
    answer: 3,
    topic: 'Resistivity',
    type: 'Conceptual MCQ',
    solution:
      'Electrical resistivity (ρ) is a characteristic property of the material (SI unit: Ω m). It does not depend on the length or thickness of the conductor; it depends only on the nature of the material and temperature.'
  },
  {
    q: 'Why are coils of electric toasters and electric irons made of an alloy (such as nichrome) rather than a pure metal?',
    options: [
      'Alloys have lower resistivity and melt easily',
      'Alloys have higher resistivity than constituent metals and do not oxidise (burn) readily at high temperatures',
      'Alloys have zero resistance at high temperatures',
      'Alloys are cheaper than all pure metals'
    ],
    answer: 1,
    topic: 'Resistivity & Heating Devices',
    type: 'Application MCQ',
    solution:
      'Alloys like nichrome have much higher resistivity than their constituent pure metals (producing more heat) and do not oxidise (burn) readily even at red-hot temperatures.'
  },
  {
    q: 'An electric lamp of resistance 20 Ω and a conductor of 4 Ω resistance are connected in series to a 6 V battery. What is the potential difference across the 20 Ω electric lamp?',
    options: ['1 V', '4 V', '5 V', '6 V'],
    answer: 2,
    topic: 'Resistors in Series',
    type: 'Numerical MCQ',
    solution:
      'Total series resistance Rₛ = 20 Ω + 4 Ω = 24 Ω. Circuit current I = V / Rₛ = 6 V / 24 Ω = 0.25 A. Potential difference across the lamp V₁ = I × R₁ = 0.25 A × 20 Ω = 5 V.'
  },
  {
    q: 'A battery of 9 V is connected in series with resistors of 0.2 Ω, 0.3 Ω, 0.4 Ω, 0.5 Ω and 12 Ω respectively. How much current flows through the 12 Ω resistor?',
    options: ['0.75 A', '0.67 A', '1.34 A', '9.0 A'],
    answer: 1,
    topic: 'Resistors in Series',
    type: 'Numerical MCQ',
    solution:
      'In a series circuit, the same current flows through every resistor. Total resistance Rₛ = 0.2 + 0.3 + 0.4 + 0.5 + 12 = 13.4 Ω. Current I = V / Rₛ = 9 V / 13.4 Ω ≈ 0.67 A.'
  },
  {
    q: 'A piece of wire of resistance R is cut into five equal parts. These parts are then connected in parallel. If the equivalent resistance of this combination is R′, then the ratio R / R′ is:',
    options: ['1/25', '1/5', '5', '25'],
    answer: 3,
    topic: 'Resistors in Parallel',
    type: 'Numerical MCQ',
    solution:
      'Resistance of each of the 5 equal parts = R/5. When connected in parallel: 1/R′ = 5/(R/5) = 25/R ⇒ R′ = R/25. Therefore, the ratio R / R′ = 25.'
  },
  {
    q: 'How many 176 Ω resistors must be connected in parallel to carry a total current of 5 A on a 220 V supply line?',
    options: ['2 resistors', '3 resistors', '4 resistors', '5 resistors'],
    answer: 2,
    topic: 'Resistors in Parallel',
    type: 'Numerical MCQ',
    solution:
      'Required equivalent resistance Rₚ = V / I = 220 V / 5 A = 44 Ω. If n identical resistors of 176 Ω are connected in parallel, Rₚ = 176 / n = 44 ⇒ n = 176 / 44 = 4 resistors.'
  },
  {
    q: 'How can three resistors of resistances 2 Ω, 3 Ω, and 6 Ω be connected together to give a total equivalent resistance of 4 Ω?',
    options: [
      'All three connected in series',
      'All three connected in parallel',
      '3 Ω and 6 Ω in parallel, and this combination in series with 2 Ω',
      '2 Ω and 3 Ω in parallel, and this combination in series with 6 Ω'
    ],
    answer: 2,
    topic: 'Mixed Resistor Combinations',
    type: 'Competency MCQ',
    solution:
      'Connecting 3 Ω and 6 Ω in parallel gives Rₚ = (3 × 6) / (3 + 6) = 18 / 9 = 2 Ω. Connecting this 2 Ω combination in series with the remaining 2 Ω resistor gives R_total = 2 Ω + 2 Ω = 4 Ω.'
  },
  {
    q: 'Which of the following is NOT an advantage of connecting electrical appliances in parallel in domestic circuits?',
    options: [
      'Each appliance gets the full mains voltage (220 V)',
      'If one appliance fuses or stops working, all other appliances continue to work normally',
      'Each appliance has its own independent switch and draws current according to its requirement',
      'The total current drawn from the mains is equally divided among all appliances regardless of their resistance'
    ],
    answer: 3,
    topic: 'Resistors in Parallel',
    type: 'Conceptual MCQ',
    solution:
      'In a parallel circuit, branch current I = V / R is inversely proportional to each appliance’s resistance—it is NOT divided equally unless all appliances have identical resistance.'
  },
  {
    q: '100 J of heat is produced each second in a 4 Ω resistance. What is the potential difference across the resistor?',
    options: ['5 V', '10 V', '20 V', '25 V'],
    answer: 2,
    topic: 'Heating Effect of Current',
    type: 'Numerical MCQ',
    solution:
      'Given: H = 100 J, R = 4 Ω, t = 1 s. From H = I²Rt, I = √(H / Rt) = √(100 / (4 × 1)) = √25 = 5 A. Potential difference V = I × R = 5 A × 4 Ω = 20 V.'
  },
  {
    q: 'Two conducting wires of the same material and of equal lengths and equal diameters are first connected in series and then in parallel across the same potential difference. The ratio of heat produced in series and parallel combinations is:',
    options: ['1 : 2', '2 : 1', '1 : 4', '4 : 1'],
    answer: 2,
    topic: 'Heating Effect of Current',
    type: 'Competency Numerical',
    solution:
      'Let each wire have resistance R. In series: Rₛ = 2R. In parallel: Rₚ = R/2. Across the same potential difference V and time t, H = V²t / R. Thus, Hₛ / Hₚ = Rₚ / Rₛ = (R/2) / (2R) = 1 : 4.'
  },
  {
    q: 'An electric iron consumes 1 kW electric power when operated at 220 V. Which fuse rating should be used in series with this electric iron for safe operation?',
    options: ['1 A', '2 A', '3 A', '5 A'],
    answer: 3,
    topic: 'Electric Fuse & Safety',
    type: 'Application MCQ',
    solution:
      'Given: P = 1 kW = 1000 W, V = 220 V. Normal operating current I = P / V = 1000 / 220 = 4.54 A. Hence, a 5 A fuse (just above 4.54 A) must be connected in series.'
  },
  {
    q: 'Which of the following terms does NOT represent electrical power in an electric circuit?',
    options: ['I²R', 'IR²', 'VI', 'V² / R'],
    answer: 1,
    topic: 'Electric Power',
    type: 'Conceptual MCQ',
    solution:
      'Electric power P = VI. Substituting V = IR gives P = I²R, and substituting I = V/R gives P = V²/R. Therefore, IR² does not represent electric power.'
  },
  {
    q: 'An electric bulb is rated 220 V and 100 W. When it is operated on 110 V, the power consumed will be:',
    options: ['100 W', '75 W', '50 W', '25 W'],
    answer: 3,
    topic: 'Electric Power',
    type: 'Numerical MCQ',
    solution:
      'Resistance of bulb R = V² / P = (220)² / 100 = 484 Ω. When operated at V′ = 110 V, power consumed P′ = (V′)² / R = (110)² / 484 = 12100 / 484 = 25 W.'
  },
  {
    q: 'Two lamps, one rated 100 W at 220 V and the other 60 W at 220 V, are connected in parallel to a 220 V electric mains supply. What total current is drawn from the line?',
    options: ['0.27 A', '0.45 A', '0.73 A', '1.37 A'],
    answer: 2,
    topic: 'Electric Power',
    type: 'Numerical MCQ',
    solution:
      'In parallel across 220 V, both lamps receive their rated voltage. Total power P = 100 W + 60 W = 160 W. Total current drawn I = P / V = 160 W / 220 V = 8 / 11 ≈ 0.73 A.'
  },
  {
    q: 'Which appliance consumes more electrical energy: a 250 W TV set operated for 1 hour, or a 1200 W toaster operated for 10 minutes?',
    options: [
      '1200 W toaster (uses 0.30 kWh)',
      '250 W TV set (uses 0.25 kWh vs 0.20 kWh)',
      'Both consume equal energy (0.25 kWh)',
      '1200 W toaster (uses 1.2 kWh)'
    ],
    answer: 1,
    topic: 'Electrical Energy & kWh',
    type: 'Numerical MCQ',
    solution:
      'Energy used by TV = 250 W × 1 h = 250 Wh = 0.25 kWh. Energy used by toaster = 1200 W × (10/60) h = 200 Wh = 0.20 kWh. Thus, the 250 W TV set uses more energy.'
  },
  {
    q: 'Assertion (A): Tungsten metal is used almost exclusively for making filaments of incandescent electric bulbs.\nReason (R): Tungsten has a very high melting point (3380 °C) and does not melt when heated to emit light.',
    options: [
      'Both A and R are true, and R is the correct explanation of A',
      'Both A and R are true, but R is not the correct explanation of A',
      'A is true, but R is false',
      'A is false, but R is true'
    ],
    answer: 0,
    topic: 'Heating Effect Applications',
    type: 'Assertion–Reason (1M)',
    solution:
      'Both Assertion and Reason are true, and Reason accurately explains why tungsten is used: its extremely high melting point (3380 °C) allows the filament to become white-hot and emit light without melting.'
  },
  {
    q: 'Assertion (A): The cord of an electric heater does not glow while its heating element glows red-hot.\nReason (R): The copper cord has much higher resistance than the nichrome heating element.',
    options: [
      'Both A and R are true, and R is the correct explanation of A',
      'Both A and R are true, but R is not the correct explanation of A',
      'A is true, but R is false',
      'A is false, but R is true'
    ],
    answer: 2,
    topic: 'Heating Effect of Current',
    type: 'Assertion–Reason (1M)',
    solution:
      'Assertion (A) is true, but Reason (R) is false. Both carry the same current in series, and since H = I²Rt, the nichrome heating element has a much HIGHER resistance than the thick copper cord, so far more heat is generated in the heating element.'
  }
];

function VIGraphDiagram() {
  return (
    <div className="my-3 p-3 bg-light rounded-3 border text-center">
      <svg viewBox="0 0 320 210" style={{ maxWidth: '300px', width: '100%', height: 'auto' }} role="img" aria-label="V-I Graph for Ohm's Law">
        {/* Grid lines */}
        <line x1="55" y1="25" x2="55" y2="170" stroke="#334155" strokeWidth="2" />
        <line x1="55" y1="170" x2="290" y2="170" stroke="#334155" strokeWidth="2" />
        {/* Dashed guide lines at (0.4A, 1.6V) */}
        <line x1="55" y1="50" x2="215" y2="50" stroke="#94a3b8" strokeDasharray="4 4" strokeWidth="1.5" />
        <line x1="215" y1="50" x2="215" y2="170" stroke="#94a3b8" strokeDasharray="4 4" strokeWidth="1.5" />
        {/* Linear Ohm's law line */}
        <line x1="55" y1="170" x2="255" y2="20" stroke="#2563eb" strokeWidth="3" />
        {/* Highlighted point */}
        <circle cx="215" cy="50" r="5" fill="#dc2626" />
        {/* Axis labels */}
        <text x="15" y="100" fill="#1e293b" fontSize="11" fontWeight="bold" transform="rotate(-90 15 100)">
          Potential Difference V (V)
        </text>
        <text x="130" y="200" fill="#1e293b" fontSize="11" fontWeight="bold">
          Current I (A) →
        </text>
        {/* Ticks */}
        <text x="43" y="183" fill="#475569" fontSize="10">0</text>
        <text x="130" y="184" fill="#475569" fontSize="10">0.2</text>
        <text x="208" y="184" fill="#0f172a" fontSize="11" fontWeight="bold">0.4</text>
        <text x="32" y="114" fill="#475569" fontSize="10">0.8</text>
        <text x="32" y="54" fill="#0f172a" fontSize="11" fontWeight="bold">1.6</text>
      </svg>
    </div>
  );
}

export default function Class10ScienceCh11Electricity() {
  const [role, setRole] = useState('entry'); // 'entry' | 'student' | 'teacher'
  const [studentName, setStudentName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [showPinBox, setShowPinBox] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Default to ACTIVE + STUDENT-PACED ('self') so students can immediately solve at their own pace
  const [sessionState, setSessionState] = useState({ status: 'active', mode: 'self', currentQ: 0 });
  const [students, setStudents] = useState({});
  const [localAnswers, setLocalAnswers] = useState({});
  const [markedReview, setMarkedReview] = useState({});
  const [selfQ, setSelfQ] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [retryQueue, setRetryQueue] = useState(null); // null or array of question indices
  const [showAllSolutions, setShowAllSolutions] = useState(false);
  const [resetConfirm, setResetConfirm] = useState(false);

  useEffect(() => {
    const stateRef = ref(db, `${DB_ROOT}/state`);
    const unsubState = onValue(stateRef, (snap) => {
      const val = snap.val();
      if (val) {
        setSessionState(val);
      } else {
        setSessionState({ status: 'active', mode: 'self', currentQ: 0 });
      }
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

  const startStudentPractice = (customName) => {
    const cleanName = (customName || studentName).trim() || 'Student';
    setStudentName(cleanName);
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

  const submitAnswer = (qIdx, selectedIdx) => {
    if (localAnswers[qIdx] !== undefined) return;
    const isCorrect = selectedIdx === QUESTIONS[qIdx].answer;
    const updated = { ...localAnswers, [qIdx]: { selected: selectedIdx, isCorrect } };
    setLocalAnswers(updated);

    const correctCount = Object.values(updated).filter((a) => a.isCorrect).length;
    const wrongCount = Object.values(updated).filter((a) => !a.isCorrect).length;

    if (studentId) {
      update(ref(db, `${DB_ROOT}/students/${studentId}`), {
        currentQ: qIdx + 1,
        correct: correctCount,
        wrong: wrongCount,
        [`answers/${qIdx}`]: { selected: selectedIdx, isCorrect }
      });
    }
  };

  const toggleReview = (qIdx) => {
    setMarkedReview((prev) => ({ ...prev, [qIdx]: !prev[qIdx] }));
  };

  const activeIndices = retryQueue || QUESTIONS.map((_, idx) => idx);
  const currentActualIdx = activeIndices[selfQ] ?? 0;

  const handleNav = (nextPos) => {
    if (nextPos < 0) return;
    if (nextPos >= activeIndices.length) {
      setCompleted(true);
      return;
    }
    setSelfQ(nextPos);
    if (studentId) {
      update(ref(db, `${DB_ROOT}/students/${studentId}`), {
        currentQ: activeIndices[nextPos]
      });
    }
  };

  const startRetryIncorrect = () => {
    const wrongIndices = QUESTIONS.map((_, idx) => idx).filter(
      (idx) => localAnswers[idx] && !localAnswers[idx].isCorrect
    );
    if (wrongIndices.length === 0) return;
    const cleared = { ...localAnswers };
    wrongIndices.forEach((idx) => delete cleared[idx]);
    setLocalAnswers(cleared);
    setRetryQueue(wrongIndices);
    setSelfQ(0);
    setCompleted(false);
  };

  const restartFullWorksheet = () => {
    setLocalAnswers({});
    setMarkedReview({});
    setRetryQueue(null);
    setSelfQ(0);
    setCompleted(false);
  };

  const handleReset = () => {
    if (!resetConfirm) {
      setResetConfirm(true);
      setTimeout(() => setResetConfirm(false), 4000);
      return;
    }
    setResetConfirm(false);
    set(ref(db, DB_ROOT), {
      state: { status: 'active', mode: 'self', currentQ: 0 },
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

  const correctTotal = Object.values(localAnswers).filter((a) => a.isCorrect).length;
  const wrongTotal = Object.values(localAnswers).filter((a) => !a.isCorrect).length;
  const attemptedTotal = correctTotal + wrongTotal;

  // Topic-wise analytics for final report
  const topicStats = QUESTIONS.reduce((acc, qItem, idx) => {
    const t = qItem.topic;
    if (!acc[t]) acc[t] = { total: 0, correct: 0, attempted: 0 };
    acc[t].total += 1;
    if (localAnswers[idx]) {
      acc[t].attempted += 1;
      if (localAnswers[idx].isCorrect) acc[t].correct += 1;
    }
    return acc;
  }, {});

  return (
    <div className="container py-4" style={{ maxWidth: '920px' }}>
      {/* Top Bar */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <Link to="/" className="btn btn-outline-secondary btn-sm">← All Worksheets</Link>
        <span className="badge bg-primary">CBSE Class 10 Science (086) • Ch 11: Electricity</span>
      </div>

      {/* 1. STUDENT ENTRY SCREEN */}
      {role === 'entry' && (
        <div className="card shadow-sm border-0 rounded-4 p-4 mx-auto" style={{ maxWidth: '480px' }}>
          <div className="text-center mb-3">
            <span className="badge bg-success-subtle text-success border mb-2">
              Student-Paced Practice • 25 Board Questions
            </span>
            <h4 className="fw-bold text-primary mb-1">Chapter 11: Electricity</h4>
            <p className="text-muted small mb-0">
              Solve at your own pace with instant CBSE step-by-step solutions
            </p>
          </div>

          <input
            type="text"
            className="form-control form-control-lg mb-3"
            placeholder="Enter your name (optional)..."
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && startStudentPractice()}
          />
          <button
            className="btn btn-primary btn-lg w-100 fw-bold"
            onClick={() => startStudentPractice()}
          >
            Start Practice Worksheet →
          </button>

          <hr className="my-4" />
          <button
            className="btn btn-outline-dark btn-sm w-100"
            onClick={() => { setShowPinBox(!showPinBox); setErrorMsg(''); }}
          >
            Teacher Control Panel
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

      {/* 2. STUDENT PRACTICE VIEW (STUDENT-PACED BY DEFAULT) */}
      {role === 'student' && (
        <div>
          {/* Live Score Strip */}
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <div className="d-flex align-items-center gap-2">
              <span className="badge bg-primary fs-6 px-3 py-2">{studentName}</span>
              {retryQueue && (
                <span className="badge bg-warning text-dark">Retry Incorrect Mode</span>
              )}
            </div>
            <div className="d-flex gap-2">
              <span className="badge bg-success fs-6 px-3 py-2">Correct: {correctTotal}</span>
              <span className="badge bg-danger fs-6 px-3 py-2">Wrong: {wrongTotal}</span>
              <button
                className="btn btn-outline-dark btn-sm fw-bold"
                onClick={() => setCompleted(true)}
              >
                Finish & Report
              </button>
            </div>
          </div>

          {/* FINAL PERFORMANCE REPORT SCREEN */}
          {completed ? (
            <div className="card shadow-sm border-0 rounded-4 p-4">
              <div className="text-center mb-4">
                <span className="badge bg-success-subtle text-success border mb-2">
                  CBSE Class 10 Science • Practice Report
                </span>
                <h3 className="fw-bold text-primary mb-1">Worksheet Performance Summary</h3>
                <p className="text-muted mb-0">Student: <strong>{studentName}</strong></p>
              </div>

              <div className="row g-3 text-center mb-4">
                <div className="col-6 col-md-3">
                  <div className="p-3 bg-light rounded-3 border">
                    <div className="small text-muted">Total Score</div>
                    <div className="fs-4 fw-bold text-primary">{correctTotal} / {QUESTIONS.length}</div>
                  </div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="p-3 bg-light rounded-3 border">
                    <div className="small text-muted">Accuracy</div>
                    <div className="fs-4 fw-bold text-success">
                      {attemptedTotal > 0 ? Math.round((correctTotal / attemptedTotal) * 100) : 0}%
                    </div>
                  </div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="p-3 bg-light rounded-3 border">
                    <div className="small text-muted">Attempted</div>
                    <div className="fs-4 fw-bold">{attemptedTotal} / {QUESTIONS.length}</div>
                  </div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="p-3 bg-light rounded-3 border">
                    <div className="small text-muted">Incorrect</div>
                    <div className="fs-4 fw-bold text-danger">{wrongTotal}</div>
                  </div>
                </div>
              </div>

              {/* Topic-wise Breakdown */}
              <h6 className="fw-bold mb-2">Topic-Wise Performance Breakdown</h6>
              <div className="table-responsive mb-4">
                <table className="table table-sm table-bordered align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>NCERT Topic</th>
                      <th className="text-center">Attempted</th>
                      <th className="text-center">Correct</th>
                      <th className="text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(topicStats).map(([topicName, st]) => {
                      const pct = st.attempted > 0 ? Math.round((st.correct / st.attempted) * 100) : 0;
                      return (
                        <tr key={topicName}>
                          <td className="fw-semibold small">{topicName}</td>
                          <td className="text-center small">{st.attempted}/{st.total}</td>
                          <td className="text-center small fw-bold text-success">{st.correct}</td>
                          <td className="text-center">
                            {st.attempted === 0 ? (
                              <span className="badge bg-secondary">Unattempted</span>
                            ) : pct >= 70 ? (
                              <span className="badge bg-success">Strong ({pct}%)</span>
                            ) : (
                              <span className="badge bg-warning text-dark">Revise ({pct}%)</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Action Buttons */}
              <div className="d-flex flex-wrap justify-content-center gap-2">
                <button
                  className="btn btn-outline-primary fw-bold"
                  onClick={() => setCompleted(false)}
                >
                  ← Back to Questions & Solutions
                </button>
                {wrongTotal > 0 && (
                  <button
                    className="btn btn-warning fw-bold"
                    onClick={startRetryIncorrect}
                  >
                    Practise {wrongTotal} Incorrect Questions Again
                  </button>
                )}
                <button
                  className="btn btn-outline-secondary"
                  onClick={restartFullWorksheet}
                >
                  Reset & Start Fresh
                </button>
              </div>
            </div>
          ) : (
            (() => {
              const isTeacherControlled = sessionState.mode === 'teacher' && sessionState.status === 'active';
              const qIdx = isTeacherControlled ? (sessionState.currentQ || 0) : currentActualIdx;
              const qObj = QUESTIONS[qIdx];
              const answered = localAnswers[qIdx];

              return (
                <>
                  {/* Main Question Card */}
                  <div className="card shadow-sm border-0 rounded-4 p-4 mb-3">
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                      <span className="fw-bold text-primary">
                        Question {qIdx + 1} of {QUESTIONS.length}
                      </span>
                      <div className="d-flex flex-wrap gap-1">
                        <span className="badge bg-light text-dark border">{qObj.topic}</span>
                        <span className="badge bg-info-subtle text-dark border">{qObj.type}</span>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="progress mb-3" style={{ height: '6px' }}>
                      <div
                        className="progress-bar bg-primary"
                        style={{ width: `${(attemptedTotal / QUESTIONS.length) * 100}%` }}
                      ></div>
                    </div>

                    {/* Question Stem */}
                    <h5 className="fw-bold mb-3" style={{ lineHeight: '1.55', whiteSpace: 'pre-line' }}>
                      {qObj.q}
                    </h5>

                    {/* Inline SVG Diagram if applicable */}
                    {qObj.svgType === 'vi-graph' && <VIGraphDiagram />}

                    {/* Options */}
                    <div className="d-grid gap-2 mt-2">
                      {qObj.options.map((opt, idx) => {
                        let btnClass = 'btn text-start p-3 rounded-3 fw-semibold border ';
                        if (answered) {
                          if (idx === qObj.answer) {
                            btnClass += 'btn-success';
                          } else if (idx === answered.selected && !answered.isCorrect) {
                            btnClass += 'btn-danger';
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
                            ({String.fromCharCode(65 + idx)}) {opt}
                          </button>
                        );
                      })}
                    </div>

                    {/* Instant CBSE Step-by-Step Explanation */}
                    {answered && (
                      <div className={`alert mt-3 mb-0 rounded-3 ${answered.isCorrect ? 'alert-success' : 'alert-danger'}`}>
                        <div className="fw-bold mb-1">
                          {answered.isCorrect
                            ? '✅ Correct Answer!'
                            : `❌ Incorrect — Correct Option is (${String.fromCharCode(65 + qObj.answer)})`}
                        </div>
                        <div className="small text-dark">
                          <strong>CBSE Step-by-Step Solution:</strong> {qObj.solution}
                        </div>
                      </div>
                    )}

                    {/* Student-Paced Navigation Footer */}
                    {!isTeacherControlled && (
                      <div className="mt-4 pt-3 border-top d-flex flex-wrap justify-content-between align-items-center gap-2">
                        <button
                          className="btn btn-outline-secondary btn-sm"
                          disabled={selfQ <= 0}
                          onClick={() => handleNav(selfQ - 1)}
                        >
                          ← Previous
                        </button>

                        <button
                          className={`btn btn-sm ${markedReview[qIdx] ? 'btn-warning fw-bold' : 'btn-outline-warning text-dark'}`}
                          onClick={() => toggleReview(qIdx)}
                        >
                          {markedReview[qIdx] ? '★ Marked for Review' : '☆ Mark for Review'}
                        </button>

                        <button
                          className="btn btn-primary btn-sm fw-bold"
                          onClick={() => handleNav(selfQ + 1)}
                        >
                          {selfQ === activeIndices.length - 1 ? 'Submit & View Report →' : 'Next Question →'}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Quick Question Navigation Palette */}
                  {!isTeacherControlled && (
                    <div className="card shadow-sm border-0 rounded-4 p-3">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className="small fw-bold text-muted">Question Palette (Tap to Jump)</span>
                        <span className="small text-muted">
                          Attempted: {attemptedTotal}/{QUESTIONS.length}
                        </span>
                      </div>
                      <div className="d-flex flex-wrap gap-1">
                        {activeIndices.map((actualIdx, posIdx) => {
                          const ans = localAnswers[actualIdx];
                          const isCurr = posIdx === selfQ;
                          const isRev = markedReview[actualIdx];
                          let pillClass = 'btn btn-sm ';
                          if (ans) {
                            pillClass += ans.isCorrect ? 'btn-success' : 'btn-danger';
                          } else if (isRev) {
                            pillClass += 'btn-warning';
                          } else {
                            pillClass += 'btn-outline-secondary';
                          }
                          if (isCurr) pillClass += ' border-2 border-dark fw-bold';

                          return (
                            <button
                              key={actualIdx}
                              className={pillClass}
                              style={{ width: '36px', height: '34px', padding: 0 }}
                              onClick={() => setSelfQ(posIdx)}
                            >
                              {actualIdx + 1}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              );
            })()
          )}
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
                  {showAllSolutions ? 'Hide Solutions' : '📘 All 25 Solutions'}
                </button>
                <button className="btn btn-outline-danger btn-sm" onClick={handleReset}>
                  {resetConfirm ? 'Tap Again to Confirm' : 'Reset Data'}
                </button>
              </div>
            </div>

            <div className="row g-2 align-items-center">
              <div className="col-md-8">
                <label className="form-label small fw-bold mb-1">Worksheet Pacing Mode:</label>
                <select
                  className="form-select"
                  value={sessionState.mode || 'self'}
                  onChange={(e) =>
                    update(ref(db, `${DB_ROOT}/state`), { status: 'active', mode: e.target.value })
                  }
                >
                  <option value="self">Student-Paced Mode (Default — Students solve freely)</option>
                  <option value="teacher">Teacher-Controlled Mode (One question at a time)</option>
                </select>
              </div>
              {sessionState.mode === 'teacher' && (
                <div className="col-md-4 d-flex gap-2 pt-md-4">
                  <button
                    className="btn btn-outline-secondary btn-sm flex-fill"
                    disabled={(sessionState.currentQ || 0) <= 0}
                    onClick={() =>
                      update(ref(db, `${DB_ROOT}/state`), { currentQ: (sessionState.currentQ || 0) - 1 })
                    }
                  >
                    ← Prev Q
                  </button>
                  <button
                    className="btn btn-primary btn-sm fw-bold flex-fill"
                    disabled={(sessionState.currentQ || 0) >= QUESTIONS.length - 1}
                    onClick={() =>
                      update(ref(db, `${DB_ROOT}/state`), { currentQ: (sessionState.currentQ || 0) + 1 })
                    }
                  >
                    Next Q →
                  </button>
                </div>
              )}
            </div>
          </div>

          {showAllSolutions && (
            <div className="card shadow-sm border-0 rounded-4 p-4 mb-3">
              <h6 className="fw-bold text-primary mb-3">CBSE Marking Key & Step-by-Step Solutions</h6>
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
            <h6 className="fw-bold mb-3">Live Student Progress</h6>
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Student</th>
                    <th>Performance</th>
                    <th>Score</th>
                    <th>Q1–Q25 Tracker</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.keys(students).length === 0 ? (
                    <tr>
                      <td colSpan="4" className="text-center text-muted py-3">
                        No students have started yet...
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
                          <td style={{ minWidth: '250px' }}>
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
