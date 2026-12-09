import React, { useState, useEffect, useMemo } from 'react';

// ============================================================================
// 1. SEO METADATA & AUTO-SITEMAP EXPORTS (Automatically read by src/App.jsx)
// ============================================================================
export const META = {
  title: 'Class 7 Science Ch 9: Life Processes in Animals — 25-Min Interactive Quiz',
  subject: 'Class 7 Science (Curiosity) • NCERT Chapter 9 MCQ Quiz',
  type: '25-Minute Student-Paced Quiz',
  grade: 'Class 7',
  topic: 'Life Processes in Animals (Nutrition, Digestion & Respiration)',
  description:
    'Practice 25 NCERT Class 7 Science Chapter 9 Life Processes in Animals MCQs in a 25-minute student-paced interactive quiz with clickable question palette, instant red/green answer checking, and step-by-step explanations.',
  highlights: [
    '25 NCERT Curiosity (2026–27) Chapter 9 MCQs',
    '25-Minute Countdown Timer with Auto-Save Progress',
    'Clickable 1–25 Question Palette with Live Red/Green Status',
    'Instant Green/Red Checking & Detailed Explanation After Every Question'
  ]
};

const QUIZ_DURATION_SECONDS = 25 * 60; // 25 Minutes (1500 seconds)
const STORAGE_KEY = 'kb_class7_sci_ch9_life_processes_25m_v1';

// Exported for Search Engine Crawlers & Public SEO Preview in App.jsx
export const QUESTIONS = [
  {
    q: 'Which of the following sets correctly lists the four essential life processes mentioned in the chapter for the survival of living beings?',
    options: [
      'Nutrition, respiration, excretion, and reproduction',
      'Photosynthesis, germination, pollination, and transpiration',
      'Digestion, rumination, egestion, and filtration',
      'Inhalation, exhalation, circulation, and mastication'
    ],
    answer: 0,
    topic: 'Introduction to Life Processes',
    explanation:
      'Processes essential for the survival of living beings—such as nutrition, respiration, excretion, and reproduction—are collectively called life processes.'
  },
  {
    q: 'Different animals have specialised ways of taking in food. Which pair correctly matches the animal with its mode of feeding?',
    options: [
      'Python — filters tiny floating food particles from water',
      'Sunbird — sucks nectar from flowers',
      'Bee — swallows whole prey without chewing',
      'Human infant — chews solid grains from birth'
    ],
    answer: 1,
    topic: '9.1 Nutrition in Animals',
    explanation:
      'Bees and sunbirds suck the nectar of flowers, human and mammal infants feed on their mother’s milk, pythons swallow the animals they prey upon whole, and some aquatic animals filter tiny floating food particles.'
  },
  {
    q: 'Arrange the organs of the human alimentary canal in the exact sequence through which food travels from entry to exit:',
    options: [
      'Mouth → Stomach → Oesophagus → Small intestine → Large intestine → Anus',
      'Mouth → Oesophagus → Stomach → Large intestine → Small intestine → Anus',
      'Mouth → Oesophagus → Stomach → Small intestine → Large intestine → Rectum → Anus',
      'Mouth → Liver → Pancreas → Stomach → Small intestine → Rectum → Anus'
    ],
    answer: 2,
    topic: '9.1.1 Human Alimentary Canal',
    explanation:
      'The human alimentary canal is a continuous long tube starting at the mouth and passing sequentially through the oesophagus (food pipe), stomach, small intestine, large intestine, rectum, and ending at the anus.'
  },
  {
    q: 'When you chew a piece of chapati or boiled rice for 30–60 seconds, it starts tasting sweet. Why does this happen?',
    options: [
      'Teeth release sugar crystals when crushing food',
      'Saliva contains a digestive juice that breaks down starch into simple sugars',
      'The tongue absorbs bitter salts from the chapati',
      'Acid from the stomach rises into the mouth during chewing'
    ],
    answer: 1,
    topic: 'Mouth Cavity & Saliva',
    explanation:
      'Chapati and rice are rich in starch (a carbohydrate). Saliva secreted in the mouth contains a digestive juice that breaks down starch into simple sugars, giving a sweet taste.'
  },
  {
    q: 'In Activity 9.1, iodine solution is added to Test Tube A (unchewed boiled rice) and Test Tube B (boiled rice chewed for 30–60 seconds). What observation is expected?',
    options: [
      'Test Tube A turns blue-black; Test Tube B shows no colour change or only a very light blue-black colour',
      'Both Test Tubes A and B turn dark blue-black',
      'Test Tube A stays colourless; Test Tube B turns dark blue-black',
      'Both Test Tubes A and B turn milky white'
    ],
    answer: 0,
    topic: 'Activity 9.1 • Starch Test',
    explanation:
      'Iodine turns blue-black in the presence of starch. Test Tube A contains unchewed boiled rice (starch present → blue-black), whereas in Test Tube B saliva has broken down the starch into sugars.'
  },
  {
    q: 'How does chewed food move down the food pipe (oesophagus) from the mouth to the stomach?',
    options: [
      'Solely due to the pull of gravity when standing upright',
      'By wave-like contraction and relaxation of the muscular walls of the food pipe',
      'By suction created by the lungs during inhalation',
      'By digestive juices dissolving the food into gas'
    ],
    answer: 1,
    topic: 'Oesophagus (Food Pipe)',
    explanation:
      'The walls of the food pipe (oesophagus) gently contract and relax in a wave-like motion (peristalsis) that pushes softened food forward into the stomach.'
  },
  {
    q: 'The inner lining of the human stomach secretes digestive juice, acid, and mucus. What is the specific role of mucus in the stomach?',
    options: [
      'It breaks down fats into tiny droplets',
      'It kills harmful bacteria entering with food',
      'It protects the inner lining of the stomach from damage by acid',
      'It converts starch directly into glucose'
    ],
    answer: 2,
    topic: 'Stomach Secretions',
    explanation:
      'In the stomach, digestive juice breaks down proteins, acid helps break down proteins and kills harmful bacteria, and mucus protects the stomach lining from being damaged by the acid.'
  },
  {
    q: 'In 1822, how did Dr. William Beaumont discover how digestion works inside a living human stomach?',
    options: [
      'By using an X-ray scanner on healthy volunteers',
      'By observing digestion through a permanent unhealed gunshot wound in Alexis St. Martin’s stomach',
      'By studying the gizzard of birds under a microscope',
      'By testing iodine on boiled rice in glass tubes'
    ],
    answer: 1,
    topic: 'History of Science • Stomach Digestion',
    explanation:
      'In 1822, Alexis St. Martin survived a shotgun wound that healed leaving a small permanent opening into his stomach, allowing Dr. William Beaumont to directly observe food breakdown.'
  },
  {
    q: 'Which part of the human alimentary canal is the longest, measuring nearly 6 metres in length?',
    options: [
      'Oesophagus (Food pipe)',
      'Large intestine',
      'Small intestine',
      'Rectum'
    ],
    answer: 2,
    topic: 'Small Intestine',
    explanation:
      'Although called the "small" intestine because it is narrower in width, it is nearly 6 metres long—making it the longest part of the human alimentary canal.'
  },
  {
    q: 'The liver secretes bile into the small intestine. What are the two main functions of bile?',
    options: [
      'It neutralises stomach acid (being mildly basic) and breaks down fats into tiny droplets',
      'It digests starch into sugar and absorbs water from waste',
      'It produces hydrochloric acid and kills bacteria in the stomach',
      'It stores stool and expels it through the anus'
    ],
    answer: 0,
    topic: 'Role of Liver & Bile',
    explanation:
      'Bile secreted by the liver is mildly basic in nature—it neutralises the acidic semi-liquid food arriving from the stomach and emulsifies (breaks down) fats into tiny droplets for easier digestion.'
  },
  {
    q: 'Which digestive secretion is basic in nature and breaks down all three major nutrients—carbohydrates, proteins, and fats—in the small intestine?',
    options: [
      'Saliva',
      'Gastric mucus',
      'Pancreatic juice',
      'Hydrochloric acid'
    ],
    answer: 2,
    topic: 'Role of Pancreas',
    explanation:
      'The pancreas secretes pancreatic juice, which is basic in nature, neutralises acid from the stomach, and contains enzymes that break down carbohydrates, proteins, and fats.'
  },
  {
    q: 'How is the inner lining of the small intestine adapted for efficient absorption of digested nutrients into the blood?',
    options: [
      'It is coated with thick mucus and strong acid',
      'It has thousands of thin finger-like projections that greatly increase the surface area',
      'It contains small stones (grit) to crush food particles',
      'It is completely smooth and non-porous to retain water'
    ],
    answer: 1,
    topic: 'Absorption in Small Intestine',
    explanation:
      'The thin inner lining of the small intestine has thousands of finger-like projections (villi) that increase the surface area so digested nutrients pass efficiently into blood vessels.'
  },
  {
    q: 'Celiac disease damages the inner lining of the small intestine when a person consumes gluten (found in wheat, barley, and rye). Which grains are naturally gluten-free alternatives?',
    options: [
      'Wheat and barley',
      'Rye and refined wheat flour (maida)',
      'Millets such as jowar, bajra, and ragi',
      'Whole wheat bread and barley soup'
    ],
    answer: 2,
    topic: 'Science & Society • Celiac Disease',
    explanation:
      'People with celiac disease must avoid gluten found in wheat, barley, and rye. Millets like jowar, bajra, and ragi are naturally gluten-free and safe alternatives.'
  },
  {
    q: 'Why is the 1.5-metre-long large intestine called "large" even though it is much shorter than the 6-metre-long small intestine?',
    options: [
      'Because it is wider in diameter than the small intestine',
      'Because it digests larger pieces of protein and fat',
      'Because it holds food for several weeks before digestion',
      'Because it extends from the mouth all the way to the stomach'
    ],
    answer: 0,
    topic: 'Large Intestine & Egestion',
    explanation:
      'The large intestine is about 1.5 metres long (shorter than the small intestine), but it is called the large intestine because it is wider in width. It absorbs water and some salts from undigested food.'
  },
  {
    q: 'What is the role of the beneficial bacteria naturally living inside a healthy human large intestine?',
    options: [
      'They produce hydrochloric acid to digest meat',
      'They break down undigested food (especially fibre) and produce essential nutrients',
      'They pump oxygen from the intestine into the heart',
      'They convert simple sugars back into starch'
    ],
    answer: 1,
    topic: 'Gut Health & Fermented Foods',
    explanation:
      'Helpful bacteria in the large intestine break down undigested fibre and produce essential nutrients. Fibre-rich and fermented foods (like curd and buttermilk) support these gut microbes.'
  },
  {
    q: 'Cows and buffaloes keep chewing continuously even when they are not actively grazing. What is this process called?',
    options: [
      'Egestion',
      'Rumination',
      'Emulsification',
      'Inhalation'
    ],
    answer: 1,
    topic: '9.1.2 Digestion in Ruminants',
    explanation:
      'Grass-eating ruminants (cows, buffaloes, goats) partially chew grass, swallow it into the stomach (rumen), and later bring the partially digested cud back to the mouth for gradual chewing—a process called rumination.'
  },
  {
    q: 'Birds do not have teeth to chew their food. Which specialised organ in a bird’s digestive system grinds food with the help of swallowed grit (small stones)?',
    options: [
      'Rumen',
      'Gizzard',
      'Alveoli',
      'Diaphragm'
    ],
    answer: 1,
    topic: 'Digestion in Birds',
    explanation:
      'Birds lack teeth and instead possess a muscular chamber called the gizzard, whose walls contract and relax—often using swallowed grit (small stones)—to grind food.'
  },
  {
    q: 'Sanvi explains to Anil that breathing and respiration are NOT the same process. Which statement accurately distinguishes the two?',
    options: [
      'Breathing is a physical process of inhaling and exhaling air, whereas respiration is a chemical process that releases energy from food',
      'Breathing occurs inside blood vessels, whereas respiration occurs only in the nostrils',
      'Breathing produces glucose, whereas respiration produces oxygen',
      'Breathing happens only in plants, whereas respiration happens only in animals'
    ],
    answer: 0,
    topic: '9.2 Breathing vs Respiration',
    explanation:
      'Breathing is the physical process of moving air into and out of the lungs, while respiration is the chemical process inside cells where oxygen breaks down glucose to release usable energy.'
  },
  {
    q: 'Which word equation correctly represents the chemical process of respiration inside the human body?',
    options: [
      'Carbon dioxide + Water + Energy → Glucose + Oxygen',
      'Glucose + Oxygen → Carbon dioxide + Water + Energy',
      'Starch + Saliva → Glucose + Carbon dioxide',
      'Glucose + Nitrogen → Oxygen + Water + Energy'
    ],
    answer: 1,
    topic: 'Word Equation of Respiration',
    explanation:
      'During respiration, oxygen taken in through breathing breaks down digested sugar (glucose) into carbon dioxide and water while releasing energy: Glucose + Oxygen → Carbon dioxide + Water + Energy.'
  },
  {
    q: 'Where in the human lungs does the actual exchange of oxygen and carbon dioxide with the blood take place?',
    options: [
      'Inside the nostrils and nasal hair',
      'Inside the windpipe rings',
      'Across the thin walls of tiny balloon-like sacs called alveoli',
      'Inside the dome-shaped diaphragm muscle'
    ],
    answer: 2,
    topic: 'Alveoli & Gas Exchange',
    explanation:
      'In the lungs, fine air branches end in balloon-like sacs called alveoli surrounded by blood capillaries. Oxygen passes from the alveoli into the blood, and carbon dioxide moves from the blood into the alveoli.'
  },
  {
    q: 'In Activity 9.2 (the plastic bottle, Y-tube, two balloons, and rubber sheet model of breathing), what happens when you pull the rubber sheet downwards?',
    options: [
      'Space inside the bottle decreases and the balloons deflate (exhalation)',
      'Space inside the bottle increases and air rushes in to inflate the balloons (inhalation)',
      'The rubber sheet represents the rib cage and stops air flow',
      'Carbon dioxide turns the balloons milky'
    ],
    answer: 1,
    topic: 'Activity 9.2 • Mechanism of Breathing',
    explanation:
      'In the model, the balloons represent lungs and the rubber sheet represents the diaphragm. Pulling the diaphragm downwards increases chest space so air enters and inflates the lungs (inhalation).'
  },
  {
    q: 'Compare the approximate percentage of oxygen and carbon dioxide in inhaled air versus exhaled air in humans:',
    options: [
      'Inhaled: ~21% O₂, ~0.04% CO₂  |  Exhaled: ~16–17% O₂, ~4–5% CO₂',
      'Inhaled: ~16% O₂, ~5% CO₂  |  Exhaled: ~21% O₂, ~0.04% CO₂',
      'Inhaled: ~100% O₂, 0% CO₂  |  Exhaled: 0% O₂, ~100% CO₂',
      'Inhaled: ~21% O₂, ~4% CO₂  |  Exhaled: ~21% O₂, ~0.04% CO₂'
    ],
    answer: 0,
    topic: 'Inhaled vs Exhaled Air Composition',
    explanation:
      'Inhaled air contains nearly 21% oxygen and 0.04% carbon dioxide. Not all oxygen is used up—exhaled air still has ~16–17% oxygen, while carbon dioxide rises to ~4–5%.'
  },
  {
    q: 'In Activity 9.3, Rakshita passes normal room air into Test Tube A (lime water) and blows exhaled air through a straw into Test Tube B (lime water). What happens?',
    options: [
      'Lime water in Test Tube A turns milky, while Test Tube B stays clear',
      'Lime water in Test Tube B turns milky because exhaled air contains more carbon dioxide',
      'Both Test Tubes A and B turn blue-black',
      'Neither Test Tube A nor B shows any change'
    ],
    answer: 1,
    topic: 'Activity 9.3 • Lime Water Test',
    explanation:
      'Lime water turns milky when it reacts with carbon dioxide. Test Tube B turns milky rapidly because exhaled air contains a much higher concentration of carbon dioxide (4–5%) than inhaled air (0.04%).'
  },
  {
    q: 'Which organ system works together with the digestive and respiratory systems to transport absorbed nutrients and oxygen to all parts of the body?',
    options: [
      'Excretory system',
      'Circulatory system (heart, blood, and blood vessels)',
      'Skeletal system (rib cage)',
      'Muscular system (diaphragm)'
    ],
    answer: 1,
    topic: 'Circulatory System Transport',
    explanation:
      'The circulatory system—comprising the heart, blood, and blood vessels—pumps and transports absorbed nutrients and oxygen to every cell while carrying away carbon dioxide and wastes.'
  },
  {
    q: 'Which group of organisms correctly matches their primary breathing organs?',
    options: [
      'Fish — lungs; Earthworm — gills; Adult frog on land — gills',
      'Fish — gills; Earthworm — moist skin; Adult frog — lungs on land and moist skin in water',
      'Tadpole — lungs; Snake — gills; Bird — moist skin',
      'Goat — gills; Lizard — moist skin; Fish — alveoli'
    ],
    answer: 1,
    topic: '9.2.2 Breathing in Other Animals',
    explanation:
      'Fish and tadpoles breathe dissolved oxygen through gills; earthworms breathe through moist skin; birds, snakes, and lizards use lungs; adult frogs use lungs on land and moist skin in water.'
  }
];

function formatMMSS(seconds) {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function Class7ScienceCh9LifeProcesses() {
  const loadSaved = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };

  const saved = useMemo(() => loadSaved(), []);

  const [studentName, setStudentName] = useState(saved?.studentName || '');
  const [currentIdx, setCurrentIdx] = useState(
    typeof saved?.currentIdx === 'number' ? saved.currentIdx : 0
  );
  // answersMap: { [qIndex]: selectedOptionIndex }
  const [answersMap, setAnswersMap] = useState(saved?.answersMap || {});
  const [secondsLeft, setSecondsLeft] = useState(
    typeof saved?.secondsLeft === 'number' ? saved.secondsLeft : QUIZ_DURATION_SECONDS
  );
  const [timerRunning, setTimerRunning] = useState(true);
  const [timeExpired, setTimeExpired] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [confirmRestart, setConfirmRestart] = useState(false);

  // Auto-save progress for browser & Android App reliability
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          studentName,
          currentIdx,
          answersMap,
          secondsLeft
        })
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [studentName, currentIdx, answersMap, secondsLeft]);

  // 25-Minute Countdown Timer
  useEffect(() => {
    if (!timerRunning || timeExpired || showSummary) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setTimeExpired(true);
          setTimerRunning(false);
          setShowSummary(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [timerRunning, timeExpired, showSummary]);

  // Live Score & Palette Statistics
  const stats = useMemo(() => {
    let attempted = 0;
    let correct = 0;
    let wrong = 0;

    QUESTIONS.forEach((q, idx) => {
      if (answersMap[idx] !== undefined) {
        attempted += 1;
        if (answersMap[idx] === q.answer) {
          correct += 1;
        } else {
          wrong += 1;
        }
      }
    });

    const total = QUESTIONS.length;
    const unattempted = total - attempted;
    const percentage = Math.round((correct / total) * 100);
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;

    return { total, attempted, unattempted, correct, wrong, percentage, accuracy };
  }, [answersMap]);

  const handleSelectOption = (qIndex, optIndex) => {
    if (answersMap[qIndex] !== undefined || timeExpired) return;
    setAnswersMap((prev) => ({
      ...prev,
      [qIndex]: optIndex
    }));
  };

  const handleRestartQuiz = () => {
    setAnswersMap({});
    setCurrentIdx(0);
    setSecondsLeft(QUIZ_DURATION_SECONDS);
    setTimerRunning(true);
    setTimeExpired(false);
    setShowSummary(false);
    setConfirmRestart(false);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const currentQuestion = QUESTIONS[currentIdx];
  const selectedOpt = answersMap[currentIdx];
  const isAnswered = selectedOpt !== undefined;
  const isCorrect = isAnswered && selectedOpt === currentQuestion.answer;

  return (
    <section
      className="container py-3 py-md-4"
      style={{ maxWidth: '1060px' }}
      itemScope
      itemType="https://schema.org/Quiz"
    >
      {/* Semantic SEO Metadata */}
      <meta itemProp="name" content={META.title} />
      <meta itemProp="about" content={META.topic} />
      <meta itemProp="educationalLevel" content={META.grade} />

      {/* 1. HEADER & 25-MINUTE TIMER BAR */}
      <header className="card border-0 shadow-sm rounded-4 p-3 p-md-4 mb-3">
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 pb-3 border-bottom">
          <div>
            <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
              <span className="badge bg-primary">Class 7 Science • Curiosity</span>
              <span className="badge bg-light text-dark border">
                Chapter 9: Life Processes in Animals
              </span>
              <span className="badge bg-info-subtle text-info-emphasis border">
                Student-Paced • 25 Questions
              </span>
            </div>
            <h1 className="h4 fw-bold text-dark mb-1">
              Life Processes in Animals — 25-Minute Interactive Quiz
            </h1>
            <p className="text-muted small mb-0">
              Click any question from the palette or move at your own pace. Answers are checked
              immediately in <strong className="text-success">Green</strong> &amp;{' '}
              <strong className="text-danger">Red</strong> with a full NCERT explanation.
            </p>
          </div>

          {/* 25-Minute Timer + Live Score */}
          <div className="d-flex flex-wrap align-items-center gap-2">
            <div
              className={`p-2 px-3 rounded-4 border text-center ${
                secondsLeft <= 180 ? 'bg-danger-subtle border-danger' : 'bg-light'
              }`}
            >
              <div className="small fw-bold text-muted">Time Left (25m)</div>
              <div
                className={`fs-4 fw-bold ${
                  secondsLeft <= 180 ? 'text-danger' : 'text-dark'
                }`}
              >
                {formatMMSS(secondsLeft)}
              </div>
              <button
                type="button"
                disabled={timeExpired}
                onClick={() => setTimerRunning((prev) => !prev)}
                className="btn btn-link btn-sm p-0 text-decoration-none fw-semibold"
              >
                {timeExpired ? 'Time Up' : timerRunning ? '⏸ Pause' : '▶ Resume'}
              </button>
            </div>

            <div className="p-2 px-3 rounded-4 bg-success-subtle border border-success text-center">
              <div className="small fw-bold text-success-emphasis">Live Score</div>
              <div className="fs-4 fw-bold text-success">
                {stats.correct} / {stats.total}
              </div>
              <div className="small text-muted">
                <span className="text-success fw-bold">✓ {stats.correct}</span> •{' '}
                <span className="text-danger fw-bold">✕ {stats.wrong}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Student Name + Summary / Restart Controls */}
        <div className="pt-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
          <input
            type="text"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="Enter Student Name..."
            aria-label="Student Name"
            className="form-control form-control-sm"
            style={{ maxWidth: '230px' }}
          />

          <div className="d-flex flex-wrap align-items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSummary((prev) => !prev)}
              className="btn btn-primary btn-sm fw-bold"
            >
              {showSummary ? '← Back to Quiz' : '📊 View Result Card'}
            </button>

            {!confirmRestart ? (
              <button
                type="button"
                onClick={() => setConfirmRestart(true)}
                className="btn btn-outline-danger btn-sm fw-semibold"
              >
                ↻ Restart
              </button>
            ) : (
              <div className="d-flex align-items-center gap-1">
                <button
                  type="button"
                  onClick={handleRestartQuiz}
                  className="btn btn-danger btn-sm fw-bold"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmRestart(false)}
                  className="btn btn-light btn-sm border"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Time Expired Notice */}
      {timeExpired && (
        <div className="alert alert-danger rounded-4 fw-semibold small mb-3" role="alert">
          ⏰ 25 Minutes Completed! Your quiz session has ended. Review your score and explanations
          below or click Restart to practice again.
        </div>
      )}

      {/* 2. CLICKABLE QUESTION PALETTE (1 TO 25) */}
      <nav
        className="card border-0 shadow-sm rounded-4 p-3 mb-4"
        aria-label="Question Navigation Palette"
      >
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
          <span className="fw-bold small text-dark">
            🧭 Question Palette (Click any number to jump):
          </span>
          <div className="d-flex flex-wrap align-items-center gap-2 small">
            <span className="badge bg-success">Green = Correct ({stats.correct})</span>
            <span className="badge bg-danger">Red = Wrong ({stats.wrong})</span>
            <span className="badge bg-light text-dark border">
              Pending ({stats.unattempted})
            </span>
          </div>
        </div>

        <div className="d-flex flex-wrap gap-2">
          {QUESTIONS.map((q, idx) => {
            const ans = answersMap[idx];
            const isCurrent = !showSummary && idx === currentIdx;

            let btnClass = 'btn btn-sm fw-bold ';
            if (ans !== undefined) {
              btnClass += ans === q.answer ? 'btn-success' : 'btn-danger';
            } else {
              btnClass += 'btn-outline-secondary bg-white text-dark';
            }

            if (isCurrent) {
              btnClass += ' border-3 border-dark shadow-sm';
            }

            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setShowSummary(false);
                  setCurrentIdx(idx);
                }}
                aria-label={`Go to Question ${idx + 1}`}
                aria-current={isCurrent ? 'step' : undefined}
                className={btnClass}
                style={{ width: '38px', height: '38px', padding: 0, borderRadius: '10px' }}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </nav>

      {/* 3. MAIN VIEW: SCORE REPORT OR ACTIVE QUESTION CARD */}
      {showSummary ? (
        <div className="card border-0 shadow-sm rounded-4 p-4">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 pb-3 mb-4 border-bottom">
            <div>
              <h2 className="h4 fw-bold text-dark mb-1">
                Class 7 Science Ch 9 — Quiz Performance Report
              </h2>
              <p className="text-muted small mb-0">
                Student: <strong>{studentName || 'Student'}</strong> • Time Remaining:{' '}
                <strong>{formatMMSS(secondsLeft)}</strong>
              </p>
            </div>
            <div className="text-end">
              <div className="fs-2 fw-bold text-primary">{stats.percentage}%</div>
              <div className="small fw-bold text-muted">
                Score: {stats.correct} / {stats.total}
              </div>
            </div>
          </div>

          <div className="row g-3 mb-4">
            <div className="col-6 col-md-3">
              <div className="p-3 rounded-4 bg-success-subtle border border-success text-center">
                <div className="small fw-bold text-success-emphasis">Correct (Green)</div>
                <div className="fs-3 fw-bold text-success">{stats.correct}</div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="p-3 rounded-4 bg-danger-subtle border border-danger text-center">
                <div className="small fw-bold text-danger-emphasis">Incorrect (Red)</div>
                <div className="fs-3 fw-bold text-danger">{stats.wrong}</div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="p-3 rounded-4 bg-light border text-center">
                <div className="small fw-bold text-muted">Unattempted</div>
                <div className="fs-3 fw-bold text-dark">{stats.unattempted}</div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="p-3 rounded-4 bg-primary-subtle border border-primary-subtle text-center">
                <div className="small fw-bold text-primary">Accuracy</div>
                <div className="fs-3 fw-bold text-primary-emphasis">{stats.accuracy}%</div>
              </div>
            </div>
          </div>

          {/* Complete 25-Question Review List */}
          <h3 className="h6 fw-bold text-dark mb-3">
            All 25 Questions &amp; Explanations Review (Click any question to inspect):
          </h3>
          <div className="d-flex flex-column gap-3 mb-4">
            {QUESTIONS.map((q, idx) => {
              const userPick = answersMap[idx];
              const right = userPick === q.answer;
              const attempted = userPick !== undefined;

              return (
                <div
                  key={idx}
                  className={`p-3 rounded-4 border ${
                    !attempted
                      ? 'bg-light'
                      : right
                      ? 'bg-success-subtle border-success'
                      : 'bg-danger-subtle border-danger'
                  }`}
                >
                  <div className="d-flex justify-content-between align-items-center gap-2 mb-1">
                    <span className="fw-bold small text-dark">
                      Q{idx + 1}. {q.q}
                    </span>
                    <span
                      className={`badge ${
                        !attempted ? 'bg-secondary' : right ? 'bg-success' : 'bg-danger'
                      }`}
                    >
                      {!attempted ? 'Skipped' : right ? '✓ Correct' : '✕ Wrong'}
                    </span>
                  </div>
                  <div className="small mb-1">
                    <strong>Correct Answer:</strong>{' '}
                    <span className="text-success fw-bold">
                      ({String.fromCharCode(65 + q.answer)}) {q.options[q.answer]}
                    </span>
                    {attempted && !right && (
                      <span className="ms-2 text-danger fw-semibold">
                        | Your Choice: ({String.fromCharCode(65 + userPick)}) {q.options[userPick]}
                      </span>
                    )}
                  </div>
                  <div className="small text-dark">
                    <strong>Explanation:</strong> {q.explanation}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="d-flex flex-wrap justify-content-between gap-2 pt-3 border-top">
            <button
              type="button"
              onClick={handleRestartQuiz}
              className="btn btn-primary fw-bold"
            >
              ↻ Restart 25-Minute Quiz
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="btn btn-dark fw-bold"
            >
              🖨️ Print / Save Result PDF
            </button>
          </div>
        </div>
      ) : (
        <article
          className={`card shadow-sm rounded-4 p-3 p-md-4 ${
            !isAnswered
              ? 'border-0'
              : isCorrect
              ? 'border border-2 border-success'
              : 'border border-2 border-danger'
          }`}
        >
          {/* Question Top Bar */}
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pb-3 mb-3 border-bottom">
            <div className="d-flex flex-wrap align-items-center gap-2">
              <span className="badge rounded-pill bg-primary fs-6 px-3 py-1">
                Question {currentIdx + 1} of {QUESTIONS.length}
              </span>
              <span className="badge rounded-pill bg-light text-secondary border">
                {currentQuestion.topic}
              </span>
            </div>

            {isAnswered && (
              <span
                className={`badge rounded-pill px-3 py-2 ${
                  isCorrect ? 'bg-success' : 'bg-danger'
                }`}
              >
                {isCorrect ? '✓ Correct (+1 Mark)' : '✕ Incorrect (0 Marks)'}
              </span>
            )}
          </div>

          {/* Question Statement */}
          <h2 className="h5 fw-bold text-dark mb-4" style={{ lineHeight: '1.6' }}>
            {currentQuestion.q}
          </h2>

          {/* Four MCQ Options with Immediate Green & Red Highlighting */}
          <div className="d-grid gap-3">
            {currentQuestion.options.map((optText, optIdx) => {
              const letter = String.fromCharCode(65 + optIdx);
              const isThisCorrect = optIdx === currentQuestion.answer;
              const isThisPicked = optIdx === selectedOpt;

              let btnClasses =
                'btn text-start p-3 rounded-3 d-flex align-items-center justify-content-between gap-3 border ';
              let badgeClasses = 'badge border px-2 py-1 ';

              if (isAnswered) {
                if (isThisCorrect) {
                  // Always highlight the right option in GREEN after answering
                  btnClasses += 'btn-success fw-bold shadow-sm';
                  badgeClasses += 'bg-white text-success border-white';
                } else if (isThisPicked && !isThisCorrect) {
                  // Highlight the wrong picked option in RED
                  btnClasses += 'btn-danger fw-bold shadow-sm';
                  badgeClasses += 'bg-white text-danger border-white';
                } else {
                  btnClasses += 'btn-light text-muted';
                  badgeClasses += 'bg-light text-muted';
                }
              } else {
                btnClasses += 'btn-outline-secondary bg-white text-dark fw-semibold';
                badgeClasses += 'bg-light text-dark';
              }

              return (
                <button
                  key={optIdx}
                  type="button"
                  disabled={isAnswered || timeExpired}
                  onClick={() => handleSelectOption(currentIdx, optIdx)}
                  className={btnClasses}
                  style={{ fontSize: '1rem' }}
                >
                  <div className="d-flex align-items-center gap-3">
                    <span className={badgeClasses}>{letter}</span>
                    <span>{optText}</span>
                  </div>

                  {isAnswered && isThisCorrect && (
                    <span className="badge bg-white text-success fw-bold">✓ Right Answer</span>
                  )}
                  {isAnswered && isThisPicked && !isThisCorrect && (
                    <span className="badge bg-white text-danger fw-bold">✕ Your Choice</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Instant Red/Green Feedback & Detailed Explanation Box */}
          {isAnswered && (
            <div
              role="status"
              aria-live="polite"
              className={`mt-4 p-3 p-md-4 rounded-4 border ${
                isCorrect
                  ? 'bg-success-subtle border-success text-success-emphasis'
                  : 'bg-danger-subtle border-danger text-danger-emphasis'
              }`}
            >
              <div className="fw-bold fs-6 mb-1">
                {isCorrect
                  ? '✅ Correct Answer! Well done.'
                  : `❌ Incorrect! The correct option is (${String.fromCharCode(
                      65 + currentQuestion.answer
                    )}) ${currentQuestion.options[currentQuestion.answer]}.`}
              </div>
              <div className="text-dark small mt-2" style={{ lineHeight: '1.65', fontSize: '0.95rem' }}>
                <strong>📘 Explanation:</strong> {currentQuestion.explanation}
              </div>
            </div>
          )}

          {/* Student-Paced Previous / Next Footer */}
          <div className="d-flex justify-content-between align-items-center mt-4 pt-3 border-top">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((prev) => Math.max(0, prev - 1))}
              className="btn btn-outline-secondary fw-semibold px-3"
            >
              ← Previous
            </button>

            <span className="small text-muted fw-semibold">
              {stats.attempted} of {QUESTIONS.length} Answered
            </span>

            {currentIdx < QUESTIONS.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIdx((prev) => Math.min(QUESTIONS.length - 1, prev + 1))}
                className="btn btn-primary fw-bold px-4"
              >
                Next Question →
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowSummary(true)}
                className="btn btn-success fw-bold px-4"
              >
                Finish &amp; See Result →
              </button>
            )}
          </div>
        </article>
      )}
    </section>
  );
}
