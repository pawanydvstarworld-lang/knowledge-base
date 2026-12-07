import React, { useState, useMemo } from 'react';

export const META = {
  title: 'Class 8 Maths — Ch 1: Fractions in Disguise (Percentages)',
  subject: 'Class 8 Mathematics (Ganita Prakash Part-II) • 13 Competency Questions',
  type: 'Student-Paced & Full Worksheet',
  grade: 'Class 8',
  topic: 'Fractions in Disguise (Percentages, Bar Models, GST & Compounding)',
  description:
    'Interactive CBSE Class 8 Mathematics Chapter 1 Fractions in Disguise worksheet covering fractions as percentages, bar models, Assertion-Reason, GST, and compounding with hints and step-by-step solutions.',
  highlights: [
    'Converting fractions and ratios into percentages using bar models',
    'CBSE Assertion–Reason competency questions with logical explanations',
    'Applied commercial math: GST calculation, depreciation, and annual compounding',
    'Student-paced step-by-step mode and full printable worksheet view'
  ]
};

const WORKSHEET_QUESTIONS = [
  // ==========================================
  // SECTION A: Multiple Choice Questions (1.1 & 1.2)
  // ==========================================
  {
    id: 'q1',
    section: '1.1',
    sectionTitle: '1.1 Fractions as Percentages',
    type: 'mcq',
    cbseTypology: 'Understanding & Application (1 Mark)',
    marks: 1,
    question:
      'Surya mixes red and yellow paint to create a deep sunset orange colour. If red paint makes up 3/4 of the mixture, what percentage of the colour is made using yellow paint?',
    visualType: 'paint-bar',
    options: [
      { id: 'a', text: '75%' },
      { id: 'b', text: '25%' },
      { id: 'c', text: '34%' },
      { id: 'd', text: '40%' }
    ],
    correctAnswer: 'b',
    hint: 'The whole mixture equals 1 (or 100%). Subtract the red fraction (3/4) from 1 before converting to a percentage.',
    explanation:
      'Red paint = 3/4 = (3 × 25)/(4 × 25) = 75/100 = 75%. Therefore, yellow paint = 1 - 3/4 = 1/4 = 25/100 = 25%.'
  },
  {
    id: 'q2',
    section: '1.1',
    sectionTitle: '1.1 Fractions as Percentages',
    type: 'mcq',
    cbseTypology: 'Number Sense & Estimation (1 Mark)',
    marks: 1,
    question:
      'Without heavy calculation, choose the correct symbol to compare the pair of quantities:   30%  [ ___ ]  1/3',
    options: [
      { id: 'a', text: '>' },
      { id: 'b', text: '<' },
      { id: 'c', text: '=' },
      { id: 'd', text: 'Cannot be compared' }
    ],
    correctAnswer: 'b',
    hint: 'Think about how many parts out of 100 one-third (1/3) represents. Is 1/3 greater than 30/100?',
    explanation:
      '1/3 as a percentage is (1/3) × 100 = 33.33%. Since 30% < 33.33%, the correct symbol is <.'
  },
  {
    id: 'q3',
    section: '1.2',
    sectionTitle: '1.2 Percentage of Some Quantity',
    type: 'numeric',
    cbseTypology: 'Proportional Reasoning (2 Marks)',
    marks: 2,
    question:
      'Madhu ate 120 g of biscuits containing 25% sugar, while Madhav ate 95 g of biscuits containing 35% sugar. How many grams of sugar did Madhav eat? (Enter exact decimal)',
    unit: 'g',
    correctAnswer: 33.25,
    tolerance: 0.01,
    hint: 'Find 35% of 95 g using (35 / 100) × 95 or 0.35 × 95.',
    explanation:
      'Sugar eaten by Madhav = 35% of 95 g = (35/100) × 95 = 0.35 × 95 = 33.25 g. (Even though Madhav ate fewer biscuits than Madhu, he consumed more sugar than Madhu’s 25% of 120 g = 30 g.)'
  },
  {
    id: 'q4',
    section: '1.2',
    sectionTitle: '1.2 Percentage of Some Quantity',
    type: 'numeric',
    cbseTypology: 'Ratios to Percentages (2 Marks)',
    marks: 2,
    question:
      'To prepare millet kanji (porridge), millet and water are mixed in the ratio 2 : 7. If 500 ml of the total mixture is prepared, how much millet (in ml, rounded to 1 decimal place) is required?',
    unit: 'ml',
    correctAnswer: 111.1,
    tolerance: 0.15,
    hint: 'First find the total parts in the mixture (2 + 7 = 9). Millet is 2/9 of the mixture.',
    explanation:
      'Ratio of millet to water = 2 : 7, so millet makes up 2/(2+7) = 2/9 of the mixture (≈ 22.22%). For 500 ml: (2/9) × 500 = 1000/9 ≈ 111.1 ml.'
  },
  {
    id: 'q5',
    section: '1.2',
    sectionTitle: '1.2 Percentage of Some Quantity',
    type: 'numeric',
    cbseTypology: 'Bar Model & Reverse Percentage (2 Marks)',
    marks: 2,
    question:
      'A cyclist travelling from Delhi to Agra has completed 40% of the journey, which equals 92 km. How many MORE kilometres must he travel to reach Agra?',
    visualType: 'cyclist-bar',
    unit: 'km',
    correctAnswer: 138,
    tolerance: 0,
    hint: 'If 40% = 92 km, then 20% = 46 km. The remaining journey is 100% - 40% = 60%.',
    explanation:
      'Method 1 (Unitary/Bar Model): 40% = 92 km ⇒ 20% = 46 km. Remaining 60% = 92 + 46 = 138 km. Method 2: Total distance = (92 × 100)/40 = 230 km; Remaining = 230 - 92 = 138 km.'
  },
  {
    id: 'q6',
    section: '1.2',
    sectionTitle: '1.2 Percentage of Some Quantity',
    type: 'mcq',
    cbseTypology: 'Percentages Greater than 100% (1 Mark)',
    marks: 1,
    question:
      'A farmer harvested 260 kg of wheat last year and 650 kg of wheat this year. This year’s harvest is what percentage of last year’s harvest?',
    options: [
      { id: 'a', text: '40%' },
      { id: 'b', text: '150%' },
      { id: 'c', text: '250%' },
      { id: 'd', text: '390%' }
    ],
    correctAnswer: 'c',
    hint: 'Divide this year’s harvest (650 kg) by last year’s base harvest (260 kg) and multiply by 100.',
    explanation:
      'Percentage = (650 / 260) × 100 = (5 / 2) × 100 = 2.5 × 100 = 250% (2.5 times last year’s harvest).'
  },

  // ==========================================
  // SECTION B: CBSE Assertion-Reason Questions (1.3)
  // ==========================================
  {
    id: 'q7',
    section: '1.3',
    sectionTitle: '1.3 Using Percentages (Comparisons & Commerce)',
    type: 'mcq',
    cbseTypology: 'CBSE Assertion–Reason (1 Mark)',
    marks: 1,
    assertion:
      'Eesha scored 42 marks out of 50 in English and 70 marks out of 80 in Science, so she performed better in Science.',
    reason:
      'Converting both scores to percentages (84% in English vs. 87.5% in Science) compares them on a common base of 100.',
    question: 'Choose the correct option for the Assertion (A) and Reason (R) above:',
    options: [
      { id: 'a', text: 'Both A and R are true, and R is the correct explanation of A.' },
      { id: 'b', text: 'Both A and R are true, but R is NOT the correct explanation of A.' },
      { id: 'c', text: 'A is true, but R is false.' },
      { id: 'd', text: 'A is false, but R is true.' }
    ],
    correctAnswer: 'a',
    hint: 'Calculate (42/50) × 100 and (70/80) × 100 to verify both statements.',
    explanation:
      'English = (42/50) × 100 = 84%. Science = (70/80) × 100 = 87.5%. Since 87.5% > 84%, Eesha did better in Science, and R accurately explains why percentage standardization is required.'
  },
  {
    id: 'q8',
    section: '1.3',
    sectionTitle: '1.3 Using Percentages (Comparisons & Commerce)',
    type: 'mcq',
    cbseTypology: 'CBSE Assertion–Reason (1 Mark)',
    marks: 1,
    assertion:
      'If a shopkeeper sets a 50% profit margin on cookware and later offers a 50% discount on the marked selling price, she ends up with neither profit nor loss.',
    reason:
      'A 50% discount on a price of 1.5x reduces the final selling price to 0.75x, which is 25% below the cost price x.',
    question: 'Choose the correct option for the Assertion (A) and Reason (R) above:',
    options: [
      { id: 'a', text: 'Both A and R are true, and R is the correct explanation of A.' },
      { id: 'b', text: 'Both A and R are true, but R is NOT the correct explanation of A.' },
      { id: 'c', text: 'A is true, but R is false.' },
      { id: 'd', text: 'A is false, but R is true.' }
    ],
    correctAnswer: 'd',
    hint: 'Test with a cost price of ₹100: +50% makes it ₹150, then -50% of ₹150 gives ₹75.',
    explanation:
      'Assertion (A) is FALSE because she actually incurs a 25% loss! Reason (R) is TRUE: 50% of 1.5x is 0.75x, leaving a 0.25x (25%) loss.'
  },

  // ==========================================
  // SECTION C: Applied Mathematics (GST, Compounding, Depreciation)
  // ==========================================
  {
    id: 'q9',
    section: '1.3',
    sectionTitle: '1.3 Using Percentages (Comparisons & Commerce)',
    type: 'numeric',
    cbseTypology: 'Commercial Math & GST (2 Marks)',
    marks: 2,
    question:
      'A customer buys 3 CFL bulbs at ₹150 each (Sub Total = ₹450). If CGST is 9% and SGST is 9%, what is the final bill amount (in ₹) payable by the customer?',
    unit: '₹',
    correctAnswer: 531,
    tolerance: 0,
    hint: 'Total GST = 9% + 9% = 18% of ₹450. Add this tax to the ₹450 subtotal.',
    explanation:
      'CGST = 9% of 450 = ₹40.50. SGST = 9% of 450 = ₹40.50. Total Amount = ₹450 + ₹40.50 + ₹40.50 = ₹531 (or 450 × 1.18 = ₹531).'
  },
  {
    id: 'q10',
    section: '1.3',
    sectionTitle: '1.3 Using Percentages (Comparisons & Commerce)',
    type: 'mcq',
    cbseTypology: 'Growth & Compounding (2 Marks)',
    marks: 2,
    question:
      'Bank of Yahapur offers 10% p.a. interest on a deposit of ₹20,000 for 2 years. How much MORE money will a depositor receive with annual compounding compared to without compounding?',
    visualType: 'compounding-compare',
    options: [
      { id: 'a', text: '₹0 (Both give ₹24,000)' },
      { id: 'b', text: '₹200' },
      { id: 'c', text: '₹400' },
      { id: 'd', text: '₹2,200' }
    ],
    correctAnswer: 'b',
    hint: 'Without compounding: P(1 + rt). With compounding: P(1 + r)^t.',
    explanation:
      'Without compounding: 20,000 × (1 + 0.10 × 2) = ₹24,000. With compounding: 20,000 × 1.1 × 1.1 = ₹24,200. Difference = ₹24,200 - ₹24,000 = ₹200.'
  },
  {
    id: 'q11',
    section: '1.3',
    sectionTitle: '1.3 Using Percentages (Comparisons & Commerce)',
    type: 'numeric',
    cbseTypology: 'Depreciation / Decline (2 Marks)',
    marks: 2,
    question:
      'A television is purchased for ₹21,000. After 1 year, its value depreciates by 5%. What is the value of the television (in ₹) after 1 year?',
    unit: '₹',
    correctAnswer: 19950,
    tolerance: 0,
    hint: 'A 5% decrease means the TV retains 95% (0.95) of its original value.',
    explanation:
      'Depreciation = 5% of 21,000 = 0.05 × 21,000 = ₹1,050. Value after 1 year = ₹21,000 - ₹1,050 = ₹19,950 (or 0.95 × 21,000 = ₹19,950).'
  },

  // ==========================================
  // SECTION D: Competency Case-Study (Tricky Percentages)
  // ==========================================
  {
    id: 'q12',
    section: '1.3',
    sectionTitle: '1.3 Using Percentages (Comparisons & Commerce)',
    type: 'mcq',
    cbseTypology: 'Case-Study: Successive Discounts (2 Marks)',
    marks: 2,
    caseContext:
      'Two rival bakeries are running festive sales on a cake priced at ₹200: "Cakely" advertises a "30% + 20% OFF" successive discount, while "Cakify" advertises a flat "50% OFF".',
    question: 'Which bakery sells the ₹200 cake at a lower price, and by how much?',
    options: [
      { id: 'a', text: 'Both charge the exact same price (₹100)' },
      { id: 'b', text: 'Cakely is cheaper by ₹12' },
      { id: 'c', text: 'Cakify is cheaper by ₹12' },
      { id: 'd', text: 'Cakify is cheaper by ₹20' }
    ],
    correctAnswer: 'c',
    hint: 'At Cakely, apply 30% off ₹200 first (₹140), then apply 20% off the new ₹140 price.',
    explanation:
      'Cakely: ₹200 - 30% (₹60) = ₹140; then ₹140 - 20% (₹28) = ₹112. Cakify: ₹200 - 50% (₹100) = ₹100. Thus, Cakify is cheaper by ₹12.'
  },
  {
    id: 'q13',
    section: '1.3',
    sectionTitle: '1.3 Using Percentages (Comparisons & Commerce)',
    type: 'numeric',
    cbseTypology: 'HOTS / Non-Routine Puzzle (2 Marks)',
    marks: 2,
    question:
      'In a room of 100 people, 99% are left-handed. How many left-handed people must leave the room to bring the percentage of left-handed people down to 98%?',
    unit: 'people',
    correctAnswer: 50,
    tolerance: 0,
    hint: 'Notice that the number of right-handed people (1 person) does not change! If 1 person becomes 2% of the room, what is the new total?',
    explanation:
      'Initially: 99 left-handed, 1 right-handed. When left-handed people drop to 98%, the 1 right-handed person makes up 2% of the remaining group. Since 2% of N = 1, N = 50 total people. Therefore, 100 - 50 = 50 left-handed people must leave.'
  }
];

export const QUESTIONS = WORKSHEET_QUESTIONS.map((item) => ({
  q: item.question,
  options: item.options ? item.options.map((o) => o.text) : [],
  solution: item.explanation
}));

function QuestionVisual({ type }) {
  if (type === 'paint-bar') {
    return (
      <div className="my-3 p-3 bg-light border rounded-3">
        <div className="small fw-bold text-uppercase text-muted mb-2">
          NCERT Bar Model Reference (Paint Mixture)
        </div>
        <div className="d-flex justify-content-between small text-muted fw-semibold mb-1">
          <span>0</span>
          <span>1/4</span>
          <span>1/2</span>
          <span>3/4</span>
          <span>4/4 = 1</span>
        </div>
        <div className="progress" style={{ height: '32px', borderRadius: '10px' }}>
          <div
            className="progress-bar bg-danger fw-bold"
            role="progressbar"
            style={{ width: '75%' }}
          >
            Red Paint (3/4 = 75%)
          </div>
          <div
            className="progress-bar bg-warning text-dark fw-bold"
            role="progressbar"
            style={{ width: '25%' }}
          >
            Yellow (?)
          </div>
        </div>
      </div>
    );
  }

  if (type === 'cyclist-bar') {
    return (
      <div className="my-3 p-3 bg-light border rounded-3">
        <div className="small fw-bold text-uppercase text-muted mb-2">
          Journey Bar Model (Delhi → Agra)
        </div>
        <div className="d-flex justify-content-between small text-muted fw-semibold mb-1">
          <span>Delhi (0%)</span>
          <span>40% Covered</span>
          <span>Agra (100%)</span>
        </div>
        <div className="progress border" style={{ height: '32px', borderRadius: '10px' }}>
          <div
            className="progress-bar bg-primary fw-bold"
            role="progressbar"
            style={{ width: '40%' }}
          >
            92 km (40%)
          </div>
          <div
            className="progress-bar bg-info-subtle text-dark fw-bold"
            role="progressbar"
            style={{ width: '60%' }}
          >
            Remaining Distance = ? km (60%)
          </div>
        </div>
      </div>
    );
  }

  if (type === 'compounding-compare') {
    return (
      <div className="my-3 p-3 bg-light border rounded-3">
        <div className="small fw-bold text-uppercase text-muted mb-2">
          Interest Growth Structure (Principal = ₹20,000 @ 10% p.a.)
        </div>
        <div className="row g-2 small">
          <div className="col-sm-6">
            <div className="p-2 px-3 bg-white rounded-3 border h-100">
              <div className="fw-bold text-dark">Without Compounding</div>
              <div className="text-muted">Year 1: +₹2,000 | Year 2: +₹2,000</div>
            </div>
          </div>
          <div className="col-sm-6">
            <div className="p-2 px-3 bg-success-subtle rounded-3 border border-success h-100">
              <div className="fw-bold text-success-emphasis">With Annual Compounding</div>
              <div className="text-success-emphasis">Year 1: ₹22,000 → Year 2: ₹22,000 × 1.1</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

export default function FractionsInDisguiseWorksheet() {
  const [studentName, setStudentName] = useState('');
  const [viewMode, setViewMode] = useState('paced'); // 'paced' | 'all'
  const [sectionFilter, setSectionFilter] = useState('ALL');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [checked, setChecked] = useState({});
  const [hintsOpen, setHintsOpen] = useState({});
  const [showReport, setShowReport] = useState(false);

  const filteredQuestions = useMemo(() => {
    if (sectionFilter === 'ALL') return WORKSHEET_QUESTIONS;
    return WORKSHEET_QUESTIONS.filter((q) => q.section === sectionFilter);
  }, [sectionFilter]);

  const safeIndex = Math.min(currentIndex, Math.max(0, filteredQuestions.length - 1));

  const isQuestionCorrect = (q) => {
    const userAns = answers[q.id];
    if (userAns === undefined || userAns === '') return false;
    if (q.type === 'mcq') {
      return userAns === q.correctAnswer;
    }
    const parsed = parseFloat(userAns);
    if (Number.isNaN(parsed)) return false;
    return Math.abs(parsed - q.correctAnswer) <= (q.tolerance ?? 0);
  };

  const stats = useMemo(() => {
    let totalMarks = 0;
    let earnedMarks = 0;
    let attemptedCount = 0;
    let correctCount = 0;

    WORKSHEET_QUESTIONS.forEach((q) => {
      totalMarks += q.marks;
      if (checked[q.id]) {
        attemptedCount += 1;
        if (isQuestionCorrect(q)) {
          earnedMarks += q.marks;
          correctCount += 1;
        }
      }
    });

    return {
      totalMarks,
      earnedMarks,
      attemptedCount,
      correctCount,
      totalQuestions: WORKSHEET_QUESTIONS.length,
      percentage: totalMarks > 0 ? Math.round((earnedMarks / totalMarks) * 100) : 0
    };
  }, [answers, checked]);

  const handleSelectOption = (qId, optionId) => {
    if (checked[qId]) return;
    setAnswers((prev) => ({ ...prev, [qId]: optionId }));
  };

  const handleNumericChange = (qId, val) => {
    if (checked[qId]) return;
    setAnswers((prev) => ({ ...prev, [qId]: val }));
  };

  const handleCheckAnswer = (qId) => {
    if (answers[qId] === undefined || answers[qId] === '') return;
    setChecked((prev) => ({ ...prev, [qId]: true }));
  };

  const handleRetryQuestion = (qId) => {
    setChecked((prev) => {
      const next = { ...prev };
      delete next[qId];
      return next;
    });
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[qId];
      return next;
    });
  };

  const handleResetAll = () => {
    setAnswers({});
    setChecked({});
    setHintsOpen({});
    setCurrentIndex(0);
    setShowReport(false);
  };

  const renderQuestionCard = (q, displayNum) => {
    const isChecked = !!checked[q.id];
    const correct = isQuestionCorrect(q);
    const hasAnswer = answers[q.id] !== undefined && answers[q.id] !== '';

    let borderClass = 'border-0';
    if (isChecked) {
      borderClass = correct ? 'border border-2 border-success' : 'border border-2 border-danger';
    }

    return (
      <div key={q.id} className={`card shadow-sm rounded-4 p-4 mb-3 ${borderClass}`}>
        {/* Top Metadata Row */}
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div className="d-flex flex-wrap align-items-center gap-2">
            <span className="badge rounded-pill bg-primary px-2 py-1">{displayNum}</span>
            <span className="badge rounded-pill bg-primary-subtle text-primary-emphasis border">
              {q.sectionTitle}
            </span>
            <span className="badge rounded-pill bg-light text-dark border">
              {q.cbseTypology}
            </span>
          </div>
          <span className="small fw-bold text-muted">
            [{q.marks} {q.marks === 1 ? 'Mark' : 'Marks'}]
          </span>
        </div>

        {/* Optional Case Study Box */}
        {q.caseContext && (
          <div className="alert alert-warning rounded-3 small mb-3">
            <div className="fw-bold text-uppercase mb-1">Case Study Context</div>
            <div>{q.caseContext}</div>
          </div>
        )}

        {/* Optional Assertion-Reason Box */}
        {q.assertion && q.reason && (
          <div className="p-3 rounded-3 bg-light border small mb-3">
            <p className="mb-1">
              <strong className="text-primary">Assertion (A):</strong> {q.assertion}
            </p>
            <p className="mb-0">
              <strong className="text-primary">Reason (R):</strong> {q.reason}
            </p>
          </div>
        )}

        {/* Question Prompt */}
        <h5 className="fw-bold text-dark mb-3" style={{ lineHeight: '1.55' }}>
          {q.question}
        </h5>

        {/* Visual Bar Model if applicable */}
        {q.visualType && <QuestionVisual type={q.visualType} />}

        {/* Input Area: MCQ vs Numeric */}
        {q.type === 'mcq' ? (
          <div className="row g-2 mt-2">
            {q.options.map((opt) => {
              const selected = answers[q.id] === opt.id;
              const isRightOption = opt.id === q.correctAnswer;

              let btnClass = 'btn w-100 text-start p-3 rounded-3 d-flex align-items-center gap-2 border ';
              if (isChecked) {
                if (isRightOption) {
                  btnClass += 'btn-success fw-bold';
                } else if (selected && !isRightOption) {
                  btnClass += 'btn-danger';
                } else {
                  btnClass += 'btn-light text-muted';
                }
              } else if (selected) {
                btnClass += 'btn-primary fw-bold';
              } else {
                btnClass += 'btn-outline-secondary text-dark bg-white';
              }

              return (
                <div className="col-12 col-sm-6" key={opt.id}>
                  <button
                    type="button"
                    disabled={isChecked}
                    onClick={() => handleSelectOption(q.id, opt.id)}
                    className={btnClass}
                  >
                    <span className="badge bg-light text-dark border text-uppercase">
                      {opt.id}
                    </span>
                    <span className="small">{opt.text}</span>
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="d-flex align-items-center gap-2 mt-3" style={{ maxWidth: '320px' }}>
            <input
              type="number"
              step="any"
              disabled={isChecked}
              value={answers[q.id] ?? ''}
              onChange={(e) => handleNumericChange(q.id, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCheckAnswer(q.id);
              }}
              placeholder="Enter your answer..."
              className="form-control form-control-lg fw-semibold"
            />
            {q.unit && <span className="fw-bold text-secondary fs-5">{q.unit}</span>}
          </div>
        )}

        {/* Action Controls: Hint & Check Answer */}
        <div className="mt-4 pt-3 border-top d-flex flex-wrap justify-content-between align-items-center gap-2">
          <button
            type="button"
            onClick={() => setHintsOpen((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
            className="btn btn-outline-warning text-dark btn-sm fw-semibold"
          >
            {hintsOpen[q.id] ? 'Hide Hint' : '💡 Need a Hint?'}
          </button>

          <div>
            {isChecked ? (
              <button
                type="button"
                onClick={() => handleRetryQuestion(q.id)}
                className="btn btn-outline-secondary btn-sm fw-semibold"
              >
                ↻ Retry Question
              </button>
            ) : (
              <button
                type="button"
                disabled={!hasAnswer}
                onClick={() => handleCheckAnswer(q.id)}
                className="btn btn-primary btn-sm fw-bold px-3 py-2"
              >
                Check Answer ✓
              </button>
            )}
          </div>
        </div>

        {/* Hint Drawer */}
        {hintsOpen[q.id] && !isChecked && (
          <div className="alert alert-warning mt-3 mb-0 small rounded-3">
            <strong>Hint:</strong> {q.hint}
          </div>
        )}

        {/* Instant Feedback & NCERT Step-by-Step Solution */}
        {isChecked && (
          <div
            className={`alert mt-3 mb-0 rounded-3 small ${
              correct ? 'alert-success' : 'alert-danger'
            }`}
          >
            <div className="d-flex flex-wrap justify-content-between align-items-center mb-1">
              <strong className="fs-6">
                {correct ? '✅ Correct! Well done.' : '❌ Incorrect — Review the NCERT Method:'}
              </strong>
              {!correct && q.type === 'numeric' && (
                <span className="badge bg-light text-danger border">
                  Correct Answer: {q.correctAnswer} {q.unit}
                </span>
              )}
            </div>
            <p className="mb-0 text-dark">{q.explanation}</p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="container py-4" style={{ maxWidth: '900px' }}>
      {/* CBSE Worksheet Header */}
      <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 pb-3 border-bottom">
          <div>
            <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
              <span className="badge bg-primary">CBSE Class 8 Mathematics</span>
              <span className="badge bg-light text-dark border">Ganita Prakash (Part-II) • Ch 1</span>
            </div>
            <h3 className="fw-bold text-dark mb-1">
              Fractions in Disguise — Interactive Worksheet
            </h3>
            <p className="text-muted small mb-0">
              Student-paced competency quiz covering percentages, bar models, profit &amp; loss, GST, and compounding.
            </p>
          </div>

          {/* Live Score Card */}
          <div className="p-3 rounded-4 bg-primary-subtle border border-primary-subtle text-end">
            <div className="small fw-bold text-primary">Current Score</div>
            <div className="fs-3 fw-bold text-primary-emphasis">
              {stats.earnedMarks} / {stats.totalMarks}
            </div>
            <div className="small text-muted">
              {stats.attemptedCount} of {stats.totalQuestions} checked
            </div>
          </div>
        </div>

        {/* Student Info & Mode Controls */}
        <div className="pt-3 d-flex flex-wrap justify-content-between align-items-center gap-3">
          <input
            type="text"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="Enter Student Name (Optional)"
            className="form-control form-control-sm"
            style={{ maxWidth: '250px' }}
          />

          <div className="d-flex flex-wrap align-items-center gap-2">
            <div className="btn-group btn-group-sm" role="group">
              <button
                type="button"
                onClick={() => {
                  setViewMode('paced');
                  setShowReport(false);
                }}
                className={`btn fw-semibold ${
                  viewMode === 'paced' && !showReport ? 'btn-primary' : 'btn-outline-primary'
                }`}
              >
                Step-by-Step Mode
              </button>
              <button
                type="button"
                onClick={() => {
                  setViewMode('all');
                  setShowReport(false);
                }}
                className={`btn fw-semibold ${
                  viewMode === 'all' && !showReport ? 'btn-primary' : 'btn-outline-primary'
                }`}
              >
                Full Worksheet View
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowReport((prev) => !prev)}
              className="btn btn-success btn-sm fw-bold"
            >
              {showReport ? '← Back to Questions' : '📊 View Summary'}
            </button>
          </div>
        </div>

        {/* Topic Filter Pills */}
        {!showReport && (
          <div className="mt-3 pt-3 border-top d-flex flex-wrap align-items-center gap-2">
            <span className="small fw-bold text-muted me-1">Topic:</span>
            {[
              { id: 'ALL', label: 'All Topics (13)' },
              { id: '1.1', label: '1.1 Fractions as %' },
              { id: '1.2', label: '1.2 % of Quantity' },
              { id: '1.3', label: '1.3 Profit, GST & Compounding' }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setSectionFilter(tab.id);
                  setCurrentIndex(0);
                }}
                className={`btn btn-sm rounded-pill fw-semibold ${
                  sectionFilter === tab.id ? 'btn-dark' : 'btn-outline-secondary'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Content Area */}
      {showReport ? (
        /* Summary Report Card */
        <div className="card border-0 shadow-sm rounded-4 p-4">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 pb-3 mb-4 border-bottom">
            <div>
              <h4 className="fw-bold text-dark mb-1">CBSE Competency Assessment Summary</h4>
              <p className="text-muted small mb-0">
                Student: <strong>{studentName || 'Guest Learner'}</strong> • Chapter 1: Fractions in Disguise
              </p>
            </div>
            <div className="text-end">
              <div className="fs-2 fw-bold text-primary">{stats.percentage}%</div>
              <div className="small text-muted">
                {stats.earnedMarks} out of {stats.totalMarks} Marks Earned
              </div>
            </div>
          </div>

          <h6 className="fw-bold text-uppercase text-muted small mb-3">
            Subtopic Performance Breakdown
          </h6>
          <div className="d-flex flex-column gap-3 mb-4">
            {['1.1', '1.2', '1.3'].map((sec) => {
              const secQs = WORKSHEET_QUESTIONS.filter((q) => q.section === sec);
              const secTotal = secQs.reduce((acc, q) => acc + q.marks, 0);
              const secEarned = secQs.reduce(
                (acc, q) => (checked[q.id] && isQuestionCorrect(q) ? acc + q.marks : acc),
                0
              );
              const pct = secTotal > 0 ? Math.round((secEarned / secTotal) * 100) : 0;
              const label = secQs[0]?.sectionTitle || sec;

              return (
                <div key={sec}>
                  <div className="d-flex justify-content-between small fw-bold mb-1">
                    <span>{label}</span>
                    <span className="text-muted">
                      {secEarned}/{secTotal} Marks ({pct}%)
                    </span>
                  </div>
                  <div className="progress" style={{ height: '12px' }}>
                    <div
                      className="progress-bar bg-primary"
                      role="progressbar"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-top d-flex flex-wrap justify-content-between gap-2">
            <button
              type="button"
              onClick={handleResetAll}
              className="btn btn-outline-danger btn-sm fw-semibold"
            >
              Reset Entire Worksheet
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="btn btn-dark btn-sm fw-semibold"
            >
              🖨️ Print / Save as PDF
            </button>
          </div>
        </div>
      ) : viewMode === 'paced' ? (
        /* Student-Paced Single Question Mode */
        <div>
          {/* Progress Navigator Pills */}
          <div className="card border-0 shadow-sm rounded-4 p-3 mb-3">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
              <div className="d-flex flex-wrap gap-1">
                {filteredQuestions.map((q, idx) => {
                  const isCurrent = idx === safeIndex;
                  const isDone = !!checked[q.id];
                  const ok = isQuestionCorrect(q);

                  let pillClass = 'btn btn-sm ';
                  if (isDone) {
                    pillClass += ok ? 'btn-success' : 'btn-danger';
                  } else {
                    pillClass += 'btn-outline-secondary';
                  }
                  if (isCurrent) {
                    pillClass += ' border-2 border-dark fw-bold';
                  }

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      className={pillClass}
                      style={{ width: '34px', height: '34px', padding: 0 }}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <span className="small fw-bold text-muted">
                Question {safeIndex + 1} of {filteredQuestions.length}
              </span>
            </div>
          </div>

          {filteredQuestions[safeIndex] &&
            renderQuestionCard(filteredQuestions[safeIndex], safeIndex + 1)}

          {/* Previous / Next Controls */}
          <div className="d-flex justify-content-between align-items-center mt-3">
            <button
              type="button"
              disabled={safeIndex === 0}
              onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
              className="btn btn-outline-secondary fw-semibold"
            >
              ← Previous
            </button>

            {safeIndex < filteredQuestions.length - 1 ? (
              <button
                type="button"
                onClick={() =>
                  setCurrentIndex((prev) => Math.min(filteredQuestions.length - 1, prev + 1))
                }
                className="btn btn-primary fw-bold px-4"
              >
                Next Question →
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowReport(true)}
                className="btn btn-success fw-bold px-4"
              >
                Finish &amp; View Summary
              </button>
            )}
          </div>
        </div>
      ) : (
        /* Full Scrollable Worksheet Mode */
        <div>{filteredQuestions.map((q, idx) => renderQuestionCard(q, idx + 1))}</div>
      )}
    </div>
  );
}
