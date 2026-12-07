import React, { useState, useMemo } from 'react';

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
      { id: 'd', text: '40%' },
    ],
    correctAnswer: 'b',
    hint: 'The whole mixture equals 1 (or 100%). Subtract the red fraction (3/4) from 1 before converting to a percentage.',
    explanation:
      'Red paint = 3/4 = (3 × 25)/(4 × 25) = 75/100 = 75%. Therefore, yellow paint = 1 - 3/4 = 1/4 = 25/100 = 25%.',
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
      { id: 'd', text: 'Cannot be compared' },
    ],
    correctAnswer: 'b',
    hint: 'Think about how many parts out of 100 one-third (1/3) represents. Is 1/3 greater than 30/100?',
    explanation:
      '1/3 as a percentage is (1/3) × 100 = 33.33%. Since 30% < 33.33%, the correct symbol is <.',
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
      'Sugar eaten by Madhav = 35% of 95 g = (35/100) × 95 = 0.35 × 95 = 33.25 g. (Even though Madhav ate fewer biscuits than Madhu, he consumed more sugar than Madhu’s 25% of 120 g = 30 g.)',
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
      'Ratio of millet to water = 2 : 7, so millet makes up 2/(2+7) = 2/9 of the mixture (≈ 22.22%). For 500 ml: (2/9) × 500 = 1000/9 ≈ 111.1 ml.',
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
      'Method 1 (Unitary/Bar Model): 40% = 92 km ⇒ 20% = 46 km. Remaining 60% = 92 + 46 = 138 km. Method 2: Total distance = (92 × 100)/40 = 230 km; Remaining = 230 - 92 = 138 km.',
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
      { id: 'd', text: '390%' },
    ],
    correctAnswer: 'c',
    hint: 'Divide this year’s harvest (650 kg) by last year’s base harvest (260 kg) and multiply by 100.',
    explanation:
      'Percentage = (650 / 260) × 100 = (5 / 2) × 100 = 2.5 × 100 = 250% (2.5 times last year’s harvest).',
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
      { id: 'd', text: 'A is false, but R is true.' },
    ],
    correctAnswer: 'a',
    hint: 'Calculate (42/50) × 100 and (70/80) × 100 to verify both statements.',
    explanation:
      'English = (42/50) × 100 = 84%. Science = (70/80) × 100 = 87.5%. Since 87.5% > 84%, Eesha did better in Science, and R accurately explains why percentage standardization is required.',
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
      { id: 'd', text: 'A is false, but R is true.' },
    ],
    correctAnswer: 'd',
    hint: 'Test with a cost price of ₹100: +50% makes it ₹150, then -50% of ₹150 gives ₹75.',
    explanation:
      'Assertion (A) is FALSE because she actually incurs a 25% loss! Reason (R) is TRUE: 50% of 1.5x is 0.75x, leaving a 0.25x (25%) loss.',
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
      'CGST = 9% of 450 = ₹40.50. SGST = 9% of 450 = ₹40.50. Total Amount = ₹450 + ₹40.50 + ₹40.50 = ₹531 (or 450 × 1.18 = ₹531).',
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
      { id: 'd', text: '₹2,200' },
    ],
    correctAnswer: 'b',
    hint: 'Without compounding: P(1 + rt). With compounding: P(1 + r)^t.',
    explanation:
      'Without compounding: 20,000 × (1 + 0.10 × 2) = ₹24,000. With compounding: 20,000 × 1.1 × 1.1 = ₹24,200. Difference = ₹24,200 - ₹24,000 = ₹200.',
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
      'Depreciation = 5% of 21,000 = 0.05 × 21,000 = ₹1,050. Value after 1 year = ₹21,000 - ₹1,050 = ₹19,950 (or 0.95 × 21,000 = ₹19,950).',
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
      { id: 'd', text: 'Cakify is cheaper by ₹20' },
    ],
    correctAnswer: 'c',
    hint: 'At Cakely, apply 30% off ₹200 first (₹140), then apply 20% off the new ₹140 price.',
    explanation:
      'Cakely: ₹200 - 30% (₹60) = ₹140; then ₹140 - 20% (₹28) = ₹112. Cakify: ₹200 - 50% (₹100) = ₹100. Thus, Cakify is cheaper by ₹12.',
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
      'Initially: 99 left-handed, 1 right-handed. When left-handed people drop to 98%, the 1 right-handed person makes up 2% of the remaining group. Since 2% of N = 1, N = 50 total people. Therefore, 100 - 50 = 50 left-handed people must leave.',
  },
];

// Reusable NCERT-style SVG Bar Model Diagrams
function QuestionVisual({ type }) {
  if (type === 'paint-bar') {
    return (
      <div className="my-4 p-4 bg-slate-50 border border-slate-200 rounded-xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
          NCERT Bar Model Reference (Paint Mixture)
        </p>
        <div className="flex justify-between text-xs font-medium text-slate-600 mb-1">
          <span>0</span>
          <span>1/4</span>
          <span>2/4 (1/2)</span>
          <span>3/4</span>
          <span>4/4 = 1</span>
        </div>
        <div className="w-full h-8 rounded-lg overflow-hidden flex border border-slate-300 shadow-inner">
          <div className="w-3/4 bg-rose-500 flex items-center justify-center text-white text-xs font-bold">
            Red Paint (3/4 = 75%)
          </div>
          <div className="w-1/4 bg-amber-300 flex items-center justify-center text-slate-800 text-xs font-bold">
            Yellow (?)
          </div>
        </div>
      </div>
    );
  }

  if (type === 'cyclist-bar') {
    return (
      <div className="my-4 p-4 bg-slate-50 border border-slate-200 rounded-xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
          Journey Bar Model (Delhi → Agra)
        </p>
        <div className="flex justify-between text-xs font-medium text-slate-600 mb-1">
          <span>Delhi (0%)</span>
          <span>40% Covered</span>
          <span>Agra (100%)</span>
        </div>
        <div className="w-full h-8 rounded-lg overflow-hidden flex border border-slate-300">
          <div className="w-2/5 bg-indigo-600 flex items-center justify-center text-white text-xs font-bold">
            92 km (40%)
          </div>
          <div className="w-3/5 bg-indigo-100 flex items-center justify-center text-indigo-900 text-xs font-bold border-l-2 border-dashed border-indigo-400">
            Remaining Distance = ? km (60%)
          </div>
        </div>
      </div>
    );
  }

  if (type === 'compounding-compare') {
    return (
      <div className="my-4 p-4 bg-slate-50 border border-slate-200 rounded-xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
          Interest Growth Structure (Principal = ₹20,000 @ 10% p.a.)
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3 bg-white rounded-lg border border-slate-200">
            <span className="font-bold text-slate-700 block mb-1">Without Compounding</span>
            <span className="text-slate-600">Year 1: +₹2,000 | Year 2: +₹2,000</span>
          </div>
          <div className="p-3 bg-emerald-50/60 rounded-lg border border-emerald-200">
            <span className="font-bold text-emerald-800 block mb-1">With Annual Compounding</span>
            <span className="text-emerald-700">Year 1: ₹22,000 → Year 2: ₹22,000 × 1.1</span>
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
      percentage: totalMarks > 0 ? Math.round((earnedMarks / totalMarks) * 100) : 0,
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

    return (
      <div
        key={q.id}
        className={`bg-white rounded-2xl border transition-all shadow-sm p-6 ${
          isChecked
            ? correct
              ? 'border-emerald-300 ring-1 ring-emerald-100'
              : 'border-rose-300 ring-1 ring-rose-100'
            : 'border-slate-200'
        }`}
      >
        {/* Top Metadata Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-indigo-600 text-white text-xs font-bold">
              {displayNum}
            </span>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700">
              {q.sectionTitle}
            </span>
            <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
              {q.cbseTypology}
            </span>
          </div>
          <span className="text-xs font-bold text-slate-500">
            [{q.marks} {q.marks === 1 ? 'Mark' : 'Marks'}]
          </span>
        </div>

        {/* Optional Case Study Box */}
        {q.caseContext && (
          <div className="mb-4 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-950">
            <span className="font-bold uppercase text-xs tracking-wider text-amber-800 block mb-1">
              Case Study Context
            </span>
            {q.caseContext}
          </div>
        )}

        {/* Optional Assertion-Reason Box */}
        {q.assertion && q.reason && (
          <div className="mb-4 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-sm text-slate-800">
            <p>
              <strong className="text-indigo-700">Assertion (A):</strong> {q.assertion}
            </p>
            <p>
              <strong className="text-indigo-700">Reason (R):</strong> {q.reason}
            </p>
          </div>
        )}

        {/* Question Prompt */}
        <h3 className="text-base sm:text-lg font-semibold text-slate-900 leading-relaxed mb-3">
          {q.question}
        </h3>

        {/* Visual Bar Model if applicable */}
        {q.visualType && <QuestionVisual type={q.visualType} />}

        {/* Input Area: MCQ vs Numeric */}
        {q.type === 'mcq' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
            {q.options.map((opt) => {
              const selected = answers[q.id] === opt.id;
              const isRightOption = opt.id === q.correctAnswer;

              let btnStyle =
                'border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/40 text-slate-700';
              if (isChecked) {
                if (isRightOption) {
                  btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold';
                } else if (selected && !isRightOption) {
                  btnStyle = 'border-rose-500 bg-rose-50 text-rose-900';
                } else {
                  btnStyle = 'border-slate-200 opacity-60 text-slate-500';
                }
              } else if (selected) {
                btnStyle = 'border-indigo-600 bg-indigo-50 text-indigo-900 font-semibold ring-1 ring-indigo-600';
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={isChecked}
                  onClick={() => handleSelectOption(q.id, opt.id)}
                  className={`flex items-center gap-3 text-left p-3.5 rounded-xl border transition-all ${btnStyle}`}
                >
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold uppercase shrink-0 ${
                      selected
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {opt.id}
                  </span>
                  <span className="text-sm">{opt.text}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <div className="relative flex items-center">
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
                className="w-52 px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 font-medium disabled:bg-slate-100"
              />
              {q.unit && (
                <span className="ml-2.5 text-sm font-semibold text-slate-600">{q.unit}</span>
              )}
            </div>
          </div>
        )}

        {/* Action Controls: Hint & Check Answer */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() =>
              setHintsOpen((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
            }
            className="text-xs font-semibold text-amber-700 hover:text-amber-800 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 rounded-lg transition-colors"
          >
            {hintsOpen[q.id] ? 'Hide Hint' : 'Need a Hint?'}
          </button>

          <div className="flex items-center gap-2">
            {isChecked ? (
              <button
                type="button"
                onClick={() => handleRetryQuestion(q.id)}
                className="text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3.5 py-2 rounded-lg transition-colors"
              >
                Retry Question
              </button>
            ) : (
              <button
                type="button"
                disabled={!hasAnswer}
                onClick={() => handleCheckAnswer(q.id)}
                className="text-xs sm:text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed px-4 py-2 rounded-xl shadow-sm transition-colors"
              >
                Check Answer
              </button>
            )}
          </div>
        </div>

        {/* Hint Drawer */}
        {hintsOpen[q.id] && !isChecked && (
          <div className="mt-3 p-3 rounded-xl bg-amber-50/80 border border-amber-200 text-xs sm:text-sm text-amber-900">
            <strong>Hint:</strong> {q.hint}
          </div>
        )}

        {/* Instant Feedback & NCERT Step-by-Step Solution */}
        {isChecked && (
          <div
            className={`mt-4 p-4 rounded-xl border text-sm ${
              correct
                ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                : 'bg-rose-50 border-rose-200 text-rose-950'
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-bold">
                {correct ? 'Correct! Well done.' : 'Incorrect — Review the NCERT Method:'}
              </span>
              {!correct && q.type === 'numeric' && (
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-white/80 text-rose-800">
                  Correct Answer: {q.correctAnswer} {q.unit}
                </span>
              )}
            </div>
            <p className="leading-relaxed text-xs sm:text-sm opacity-95">{q.explanation}</p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-100 py-8 px-4 sm:px-6 lg:px-8 font-sans text-slate-800">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* CBSE Worksheet Header */}
        <header className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 mb-1">
                <span>CBSE Class 8 Mathematics</span>
                <span>•</span>
                <span>Ganita Prakash (Part-II)</span>
                <span>•</span>
                <span>Chapter 1</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                Fractions in Disguise — Interactive Worksheet
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                Student-paced competency quiz covering percentages, bar models, profit & loss, GST, and compounding.
              </p>
            </div>

            {/* Live Score Pill */}
            <div className="bg-indigo-50 border border-indigo-100 rounded-xl px-4 py-3 text-right shrink-0">
              <span className="text-xs font-semibold text-indigo-600 block">Current Score</span>
              <span className="text-2xl font-extrabold text-indigo-900">
                {stats.earnedMarks} / {stats.totalMarks}
              </span>
              <span className="text-xs text-indigo-700 block">
                {stats.attemptedCount} of {stats.totalQuestions} checked
              </span>
            </div>
          </div>

          {/* Student Info & Mode Controls */}
          <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <input
              type="text"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="Enter Student Name (Optional)"
              className="px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full sm:w-64"
            />

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-xl bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('paced');
                    setShowReport(false);
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                    viewMode === 'paced' && !showReport
                      ? 'bg-white text-indigo-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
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
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                    viewMode === 'all' && !showReport
                      ? 'bg-white text-indigo-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Full Worksheet View
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowReport((prev) => !prev)}
                className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
              >
                {showReport ? 'Back to Questions' : 'View Summary'}
              </button>
            </div>
          </div>

          {/* Topic Filter Pills */}
          {!showReport && (
            <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 mr-1">Topic:</span>
              {[
                { id: 'ALL', label: 'All Topics (13)' },
                { id: '1.1', label: '1.1 Fractions as %' },
                { id: '1.2', label: '1.2 % of Quantity' },
                { id: '1.3', label: '1.3 Profit, GST & Compounding' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setSectionFilter(tab.id);
                    setCurrentIndex(0);
                  }}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                    sectionFilter === tab.id
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}
        </header>

        {/* Main Content Area */}
        {showReport ? (
          /* Summary Report Card */
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  CBSE Competency Assessment Summary
                </h2>
                <p className="text-sm text-slate-500">
                  Student: <strong className="text-slate-800">{studentName || 'Guest Learner'}</strong> • Chapter 1: Fractions in Disguise
                </p>
              </div>
              <div className="text-left sm:text-right">
                <span className="text-3xl font-extrabold text-indigo-600">{stats.percentage}%</span>
                <p className="text-xs text-slate-500">
                  {stats.earnedMarks} out of {stats.totalMarks} Marks Earned
                </p>
              </div>
            </div>

            {/* Topic-Wise Mastery Bars */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                Subtopic Performance Breakdown
              </h3>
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
                  <div key={sec} className="space-y-1.5">
                    <div className="flex justify-between text-sm font-semibold">
                      <span>{label}</span>
                      <span className="text-slate-600">
                        {secEarned}/{secTotal} Marks ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-600 transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-4 border-t border-slate-100 flex flex-wrap justify-between gap-3">
              <button
                type="button"
                onClick={handleResetAll}
                className="px-4 py-2 text-xs font-semibold rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 transition-colors"
              >
                Reset Entire Worksheet
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-900 text-white hover:bg-slate-800 transition-colors"
              >
                Print / Save as PDF
              </button>
            </div>
          </div>
        ) : viewMode === 'paced' ? (
          /* Student-Paced Single Question Mode */
          <div className="space-y-4">
            {/* Progress Navigator Dots */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {filteredQuestions.map((q, idx) => {
                  const isCurrent = idx === safeIndex;
                  const isDone = !!checked[q.id];
                  const ok = isQuestionCorrect(q);

                  let pillClass = 'bg-slate-100 text-slate-600 hover:bg-slate-200';
                  if (isDone) {
                    pillClass = ok
                      ? 'bg-emerald-500 text-white'
                      : 'bg-rose-500 text-white';
                  }
                  if (isCurrent) {
                    pillClass += ' ring-2 ring-offset-2 ring-indigo-600';
                  }

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${pillClass}`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <span className="text-xs font-semibold text-slate-500">
                Question {safeIndex + 1} of {filteredQuestions.length}
              </span>
            </div>

            {filteredQuestions[safeIndex] &&
              renderQuestionCard(filteredQuestions[safeIndex], safeIndex + 1)}

            {/* Previous / Next Controls */}
            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                disabled={safeIndex === 0}
                onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                ← Previous
              </button>

              {safeIndex < filteredQuestions.length - 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    setCurrentIndex((prev) => Math.min(filteredQuestions.length - 1, prev + 1))
                  }
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm"
                >
                  Next Question →
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowReport(true)}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm"
                >
                  Finish & View Summary
                </button>
              )}
            </div>
          </div>
        ) : (
          /* Full Scrollable Worksheet Mode */
          <div className="space-y-5">
            {filteredQuestions.map((q, idx) => renderQuestionCard(q, idx + 1))}
          </div>
        )}
      </div>
    </div>
  );
}
