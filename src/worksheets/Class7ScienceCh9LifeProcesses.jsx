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
    'Practice 25 NCERT Class 7 Science Chapter 9 Life Processes in Animals MCQs in a mobile-friendly 25-minute student-paced quiz with clickable question palette, instant red/green checking, and detailed explanations.',
  highlights: [
    '25 NCERT Curiosity (2026–27) Chapter 9 Balanced-Option MCQs',
    'Mobile Portrait-First Layout with Question-First Screen & 5×5 Palette Drawer',
    '25-Minute Student-Paced Timer with Auto-Save Progress',
    'Instant Green/Red Checking & NCERT Explanation After Every Question'
  ]
};

const QUIZ_DURATION_SECONDS = 25 * 60; // 25 Minutes
const STORAGE_KEY = 'kb_class7_sci_ch9_life_processes_v2';

// Balanced, equal-length options so students cannot guess by option length
export const QUESTIONS = [
  {
    q: 'Which set correctly lists four essential life processes required for the survival of living beings?',
    options: [
      'Nutrition, respiration, excretion, reproduction',
      'Germination, pollination, dispersal, sprouting',
      'Digestion, rumination, egestion, mastication',
      'Inhalation, exhalation, diffusion, filtration'
    ],
    answer: 0,
    topic: 'Introduction to Life Processes',
    explanation:
      'Processes essential for the survival of living beings—such as nutrition, respiration, excretion, and reproduction—are collectively called life processes.'
  },
  {
    q: 'Different animals have specialised ways of taking in food. Which pair correctly matches the animal and its feeding mode?',
    options: [
      'Python — filters tiny food particles in water',
      'Sunbird — sucks sweet nectar from the flowers',
      'Honeybee — swallows whole prey without chewing',
      'Human infant — chews solid grains from birth'
    ],
    answer: 1,
    topic: '9.1 Nutrition in Animals',
    explanation:
      'Bees and sunbirds suck flower nectar, human infants feed on mother’s milk, pythons swallow prey whole, and some aquatic animals filter tiny floating food particles.'
  },
  {
    q: 'Arrange the parts of the human alimentary canal in the exact sequence through which food passes:',
    options: [
      'Mouth → Stomach → Food pipe → Small intestine → Anus',
      'Mouth → Food pipe → Stomach → Large intestine → Anus',
      'Mouth → Food pipe → Stomach → Small intestine → Anus',
      'Mouth → Liver → Pancreas → Stomach → Small intestine'
    ],
    answer: 2,
    topic: '9.1.1 Human Alimentary Canal',
    explanation:
      'Food travels sequentially from the mouth through the food pipe (oesophagus), stomach, small intestine, large intestine, and rectum before waste exits through the anus.'
  },
  {
    q: 'When you chew a piece of chapati or boiled rice for 30–60 seconds, it begins to taste sweet because:',
    options: [
      'Teeth release sweet sugar crystals while crushing food',
      'Saliva breaks down complex starch into simple sugars',
      'Tongue absorbs all bitter salts present in the chapati',
      'Stomach acid rises up into the mouth during chewing'
    ],
    answer: 1,
    topic: 'Mouth Cavity & Saliva',
    explanation:
      'Chapati and rice contain starch (a carbohydrate). Saliva in the mouth contains a digestive juice that breaks down starch into simple sugars, giving a sweet taste.'
  },
  {
    q: 'In Activity 9.1, iodine solution is added to Tube A (boiled rice) and Tube B (chewed boiled rice). What happens?',
    options: [
      'Tube A turns blue-black; Tube B shows little or no change',
      'Tube A stays colourless; Tube B turns dark blue-black',
      'Both Tube A and Tube B turn dark blue-black together',
      'Both Tube A and Tube B turn milky white on mixing'
    ],
    answer: 0,
    topic: 'Activity 9.1 • Starch Test',
    explanation:
      'Iodine turns blue-black with starch. Tube A has unchewed rice (starch present → blue-black), whereas in Tube B saliva has already broken down most or all starch into sugars.'
  },
  {
    q: 'How does chewed food move downward through the food pipe (oesophagus) into the stomach?',
    options: [
      'By the downward pull of gravity when standing upright',
      'By wave-like contraction and relaxation of pipe walls',
      'By gentle suction created inside lungs while breathing',
      'By strong stomach acids dissolving solid food pieces'
    ],
    answer: 1,
    topic: 'Oesophagus (Food Pipe)',
    explanation:
      'The muscular walls of the food pipe gently contract and relax in a wave-like motion throughout the alimentary canal to push food forward into the stomach.'
  },
  {
    q: 'The stomach lining secretes digestive juice, acid, and mucus. What is the specific function of mucus?',
    options: [
      'It breaks down dietary fats into tiny liquid droplets',
      'It kills harmful bacteria entering along with the food',
      'It protects the inner stomach lining from strong acid',
      'It converts complex starch directly into simple sugar'
    ],
    answer: 2,
    topic: 'Stomach Secretions',
    explanation:
      'In the stomach, digestive juice breaks down proteins, acid helps protein breakdown and kills bacteria, and mucus protects the inner stomach wall from acid damage.'
  },
  {
    q: 'In 1822, how did Dr. William Beaumont study digestion inside a living human stomach?',
    options: [
      'By scanning healthy volunteers using an X-ray machine',
      'By observing food through Alexis St. Martin’s wound',
      'By dissecting bird gizzards under a light microscope',
      'By testing iodine drops on boiled rice in test tubes'
    ],
    answer: 1,
    topic: 'History of Science • Stomach Digestion',
    explanation:
      'Alexis St. Martin survived an accidental shotgun wound in 1822 that left a permanent small opening into his stomach, letting Dr. William Beaumont observe digestion directly.'
  },
  {
    q: 'Which part of the human alimentary canal is the longest when stretched out end-to-end?',
    options: [
      'Oesophagus (nearly 2.5 metres long)',
      'Large intestine (nearly 1.5 metres)',
      'Small intestine (nearly 6.0 metres)',
      'Rectum and anus (nearly 3.0 metres)'
    ],
    answer: 2,
    topic: 'Small Intestine',
    explanation:
      'Although narrower in width than the large intestine, the small intestine is nearly 6 metres long—making it the longest part of the human alimentary canal.'
  },
  {
    q: 'The liver secretes mildly basic bile into the small intestine. What does bile do during digestion?',
    options: [
      'Neutralises stomach acid and breaks fats into droplets',
      'Digests starch into sugar and absorbs excess water',
      'Secretes strong acid and kills bacteria in the stomach',
      'Stores semi-solid waste and expels it through the anus'
    ],
    answer: 0,
    topic: 'Role of Liver & Bile',
    explanation:
      'Bile is mildly basic—it neutralises the acidic food coming from the stomach and breaks down fats into tiny droplets so digestive juices can act easily.'
  },
  {
    q: 'Which basic secretion enters the small intestine and breaks down carbohydrates, proteins, and fats?',
    options: [
      'Salivary juice secreted inside the mouth cavity',
      'Gastric mucus secreted by the stomach lining',
      'Pancreatic juice secreted into small intestine',
      'Hydrochloric acid released during food churning'
    ],
    answer: 2,
    topic: 'Role of Pancreas',
    explanation:
      'The pancreas secretes basic pancreatic juice into the small intestine, where it neutralises stomach acid and breaks down carbohydrates, proteins, and fats.'
  },
  {
    q: 'How is the inner wall of the small intestine structured for rapid absorption of digested nutrients?',
    options: [
      'Covered with thick mucus to block acid damage',
      'Lined with finger-like projections for absorption',
      'Filled with tiny stones to grind hard food bits',
      'Completely smooth and non-porous to hold water'
    ],
    answer: 1,
    topic: 'Absorption in Small Intestine',
    explanation:
      'The thin inner lining of the small intestine has thousands of tiny finger-like projections that increase the surface area so nutrients pass efficiently into blood vessels.'
  },
  {
    q: 'People with celiac disease must avoid gluten (in wheat, barley, rye). Which foods are naturally gluten-free?',
    options: [
      'Whole wheat chapati and roasted barley',
      'Refined wheat flour (maida) and rye',
      'Millets such as jowar, bajra, and ragi',
      'Barley porridge and whole wheat bread'
    ],
    answer: 2,
    topic: 'Science & Society • Celiac Disease',
    explanation:
      'Gluten found in wheat, barley, and rye damages the small intestine lining in celiac disease. Millets like jowar, bajra, and ragi are naturally gluten-free alternatives.'
  },
  {
    q: 'Why is the 1.5-metre-long large intestine named "large" even though it is shorter than the small intestine?',
    options: [
      'Because it is wider in diameter than small intestine',
      'Because it is longer in length than small intestine',
      'Because it digests large pieces of meat and protein',
      'Because it stores digested food for several weeks'
    ],
    answer: 0,
    topic: 'Large Intestine & Egestion',
    explanation:
      'The large intestine is about 1.5 m long (shorter than the 6 m small intestine), but it is wider in diameter. It absorbs water and some salts from undigested food.'
  },
  {
    q: 'How do beneficial bacteria living inside a healthy human large intestine support digestion?',
    options: [
      'They secrete strong acid to digest complex proteins',
      'They break down undigested fibre and make nutrients',
      'They pump oxygen directly from intestine into heart',
      'They convert simple sugars back into stored starch'
    ],
    answer: 1,
    topic: 'Gut Health & Fermented Foods',
    explanation:
      'Helpful bacteria in the large intestine break down undigested food (especially dietary fibre) and produce essential nutrients. Fermented foods like curd support them.'
  },
  {
    q: 'Grass-eating animals like cows keep chewing even when not grazing. What is this process called?',
    options: [
      'Egestion — expelling undigested waste from body',
      'Rumination — chewing returned partially digested food',
      'Emulsification — breaking dietary fats into droplets',
      'Absorption — passing digested nutrients into blood'
    ],
    answer: 1,
    topic: '9.1.2 Digestion in Ruminants',
    explanation:
      'Ruminants (cows, buffaloes, goats) swallow partially chewed grass into the rumen and later bring the partially digested food back to the mouth for gradual chewing (rumination).'
  },
  {
    q: 'Birds lack teeth to chew food. Which specialised organ grinds food using swallowed grit (small stones)?',
    options: [
      'Rumen — a large sac that stores partially chewed grass',
      'Gizzard — a muscular chamber that crushes food with grit',
      'Alveoli — tiny balloon-like sacs inside the bird lungs',
      'Rectum — the lower chamber that stores semi-solid waste'
    ],
    answer: 1,
    topic: 'Digestion in Birds',
    explanation:
      'Birds have a muscular chamber called the gizzard whose walls contract and relax—often with swallowed grit (small stones)—to grind food in place of teeth.'
  },
  {
    q: 'Which statement accurately distinguishes between breathing and respiration in humans?',
    options: [
      'Breathing is physical air exchange; respiration releases energy',
      'Breathing happens inside blood cells; respiration happens in nose',
      'Breathing produces glucose sugar; respiration produces oxygen gas',
      'Breathing occurs only in green plants; respiration occurs in animals'
    ],
    answer: 0,
    topic: '9.2 Breathing vs Respiration',
    explanation:
      'Breathing is the physical movement of air into and out of the lungs, whereas respiration is the chemical breakdown of glucose using oxygen inside cells to release energy.'
  },
  {
    q: 'Which word equation correctly represents the chemical process of respiration inside the body?',
    options: [
      'Carbon dioxide + Water + Energy → Glucose + Oxygen',
      'Glucose + Oxygen → Carbon dioxide + Water + Energy',
      'Complex Starch + Saliva → Glucose + Carbon dioxide',
      'Glucose + Nitrogen → Oxygen + Water + Heat Energy'
    ],
    answer: 1,
    topic: 'Word Equation of Respiration',
    explanation:
      'Inside cells, oxygen breaks down sugar (glucose) to release energy along with carbon dioxide and water: Glucose + Oxygen → Carbon dioxide + Water + Energy.'
  },
  {
    q: 'Where in the human respiratory system does gas exchange between inhaled air and blood occur?',
    options: [
      'Inside nostrils lined with fine hair and sticky mucus',
      'Inside the windpipe tube leading down into the chest',
      'Across thin walls of balloon-like sacs called alveoli',
      'Inside the dome-shaped muscular sheet called diaphragm'
    ],
    answer: 2,
    topic: 'Alveoli & Gas Exchange',
    explanation:
      'Fine air passages inside the lungs end in thin-walled balloon-like sacs called alveoli surrounded by blood vessels, where oxygen enters blood and carbon dioxide exits.'
  },
  {
    q: 'In Activity 9.2 (bottle, Y-tube, balloons, and rubber sheet model), what happens when you pull the rubber sheet down?',
    options: [
      'Bottle space shrinks and balloons deflate (exhalation)',
      'Bottle space expands and balloons inflate (inhalation)',
      'Rubber sheet acts as rib cage and blocks air movement',
      'Balloons represent diaphragm and fill with lime water'
    ],
    answer: 1,
    topic: 'Activity 9.2 • Mechanism of Breathing',
    explanation:
      'Pulling the rubber sheet (diaphragm) downwards increases space inside the bottle (chest cavity), drawing air in so the balloons (lungs) inflate—representing inhalation.'
  },
  {
    q: 'Compare the approximate percentages of oxygen and carbon dioxide in inhaled air versus exhaled air:',
    options: [
      'Inhaled: ~21% O₂, 0.04% CO₂ | Exhaled: ~16–17% O₂, 4–5% CO₂',
      'Inhaled: ~16% O₂, 4–5% CO₂ | Exhaled: ~21% O₂, 0.04% CO₂',
      'Inhaled: ~78% O₂, 0.04% CO₂ | Exhaled: ~21% O₂, 16% CO₂',
      'Inhaled: ~21% O₂, 4–5% CO₂ | Exhaled: ~21% O₂, 0.04% CO₂'
    ],
    answer: 0,
    topic: 'Inhaled vs Exhaled Air Composition',
    explanation:
      'Inhaled air has ~21% oxygen and ~0.04% carbon dioxide. Because not all oxygen is used up, exhaled air still contains ~16–17% oxygen alongside ~4–5% carbon dioxide.'
  },
  {
    q: 'In Activity 9.3, room air is pumped into Tube A (lime water) and exhaled air is blown into Tube B (lime water). What happens?',
    options: [
      'Tube A turns milky white while Tube B stays completely clear',
      'Tube B turns milky white due to higher exhaled carbon dioxide',
      'Both Tube A and Tube B turn dark blue-black within seconds',
      'Neither Tube A nor Tube B changes colour during the experiment'
    ],
    answer: 1,
    topic: 'Activity 9.3 • Lime Water Test',
    explanation:
      'Lime water turns milky when exposed to carbon dioxide. Tube B turns milky because exhaled air has much more carbon dioxide (4–5%) than inhaled room air (0.04%).'
  },
  {
    q: 'Which organ system transports absorbed nutrients and oxygen to every part of the body and carries away wastes?',
    options: [
      'Excretory system (kidneys, ureters, and urinary bladder)',
      'Circulatory system (heart, blood, and blood vessels)',
      'Skeletal system (rib cage, skull, and vertebral column)',
      'Digestive system (stomach, liver, and large intestine)'
    ],
    answer: 1,
    topic: 'Circulatory System Transport',
    explanation:
      'The circulatory system—consisting of the heart, blood, and blood vessels—pumps blood throughout the body to deliver nutrients and oxygen and remove waste products.'
  },
  {
    q: 'Which option correctly matches each animal with its primary breathing structure?',
    options: [
      'Fish: lungs | Earthworm: gills | Adult frog on land: gills',
      'Fish: gills | Earthworm: moist skin | Frog: lungs & skin',
      'Tadpole: lungs | Snake: gills | Bird: moist outer skin',
      'Goat: gills | Lizard: moist skin | Fish: lung alveoli'
    ],
    answer: 1,
    topic: '9.2.2 Breathing in Other Animals',
    explanation:
      'Fish breathe dissolved oxygen through gills, earthworms exchange gases through moist skin, and adult frogs breathe via lungs on land and moist skin in water.'
  }
];

function formatMMSS(seconds) {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

// Create a reproducible per-session shuffled option order for all 25 questions
function generateOptionOrders(seed) {
  return QUESTIONS.map((_, qIdx) => {
    const arr = [0, 1, 2, 3];
    let s = (seed + (qIdx + 1) * 97) % 2147483647;
    for (let i = arr.length - 1; i > 0; i--) {
      s = (s * 16807) % 2147483647;
      const j = s % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  });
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

  const [sessionSeed, setSessionSeed] = useState(() =>
    typeof saved?.sessionSeed === 'number'
      ? saved.sessionSeed
      : Math.floor(Date.now() % 100000) + 17
  );
  const optionOrders = useMemo(() => generateOptionOrders(sessionSeed), [sessionSeed]);

  const [studentName, setStudentName] = useState(saved?.studentName || '');
  const [currentIdx, setCurrentIdx] = useState(
    typeof saved?.currentIdx === 'number' ? saved.currentIdx : 0
  );
  const [slideDir, setSlideDir] = useState('next'); // 'next' | 'prev'
  // answersMap stores ORIGINAL option index: { [qIndex]: originalOptIndex }
  const [answersMap, setAnswersMap] = useState(saved?.answersMap || {});
  const [secondsLeft, setSecondsLeft] = useState(
    typeof saved?.secondsLeft === 'number' ? saved.secondsLeft : QUIZ_DURATION_SECONDS
  );
  const [timerRunning, setTimerRunning] = useState(true);
  const [timeExpired, setTimeExpired] = useState(false);

  // Portrait Palette Drawer & Summary Report toggles
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [confirmRestart, setConfirmRestart] = useState(false);

  // Auto-save progress for Android App & Mobile Browser reliability
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          sessionSeed,
          studentName,
          currentIdx,
          answersMap,
          secondsLeft
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [sessionSeed, studentName, currentIdx, answersMap, secondsLeft]);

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

  const navigateToQuestion = (targetIdx) => {
    const bounded = Math.max(0, Math.min(QUESTIONS.length - 1, targetIdx));
    setSlideDir(bounded >= currentIdx ? 'next' : 'prev');
    setCurrentIdx(bounded);
    setShowSummary(false);
    setPaletteOpen(false);
  };

  const handleSelectOption = (qIndex, originalOptIndex) => {
    if (answersMap[qIndex] !== undefined || timeExpired) return;
    setAnswersMap((prev) => ({
      ...prev,
      [qIndex]: originalOptIndex
    }));
  };

  const handleRestartQuiz = () => {
    setSessionSeed(Math.floor(Date.now() % 100000) + 31);
    setAnswersMap({});
    setCurrentIdx(0);
    setSecondsLeft(QUIZ_DURATION_SECONDS);
    setTimerRunning(true);
    setTimeExpired(false);
    setShowSummary(false);
    setPaletteOpen(false);
    setConfirmRestart(false);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const currentQuestion = QUESTIONS[currentIdx];
  const currentOrder = optionOrders[currentIdx] || [0, 1, 2, 3];
  const selectedOrigOpt = answersMap[currentIdx];
  const isAnswered = selectedOrigOpt !== undefined;
  const isCorrect = isAnswered && selectedOrigOpt === currentQuestion.answer;

  // Find which displayed letter (A/B/C/D) corresponds to the correct answer
  const correctDisplayPos = currentOrder.indexOf(currentQuestion.answer);
  const correctDisplayLetter = String.fromCharCode(65 + correctDisplayPos);

  return (
    <section
      className="kb-portrait-quiz-shell py-2 py-md-4 px-2 px-sm-3"
      itemScope
      itemType="https://schema.org/Quiz"
    >
      {/* Scoped Portrait-First Styles with Generous Spacing & Smooth Slide */}
      <style>{`
        .kb-portrait-quiz-shell {
          max-width: 1080px;
          margin: 0 auto;
        }
        .kb-sticky-hud {
          position: sticky;
          top: 8px;
          z-index: 20;
          background: rgba(255, 255, 255, 0.96);
          backdrop-filter: blur(8px);
          border: 1px solid #e2e8f0;
          border-radius: 16px;
          padding: 10px 14px;
          box-shadow: 0 6px 18px rgba(15, 23, 42, 0.07);
        }
        .kb-q-card {
          background: #ffffff;
          border-radius: 20px;
          padding: 20px 18px;
          box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
        }
        @media (min-width: 576px) {
          .kb-q-card {
            padding: 26px 28px;
          }
        }
        .kb-slide-next {
          animation: kbSlideFromRight 0.22s ease-out;
        }
        .kb-slide-prev {
          animation: kbSlideFromLeft 0.22s ease-out;
        }
        @keyframes kbSlideFromRight {
          from { opacity: 0.35; transform: translateX(18px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes kbSlideFromLeft {
          from { opacity: 0.35; transform: translateX(-18px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .kb-opt-tile {
          min-height: 54px;
          padding: 13px 16px;
          border-radius: 14px;
          border: 1.5px solid #cbd5e1;
          background: #ffffff;
          color: #0f172a;
          text-align: left;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          line-height: 1.45;
          transition: transform 0.14s ease, border-color 0.14s ease, background-color 0.14s ease;
        }
        .kb-opt-tile:hover:not(:disabled) {
          border-color: #2563eb;
          background: #eff6ff;
          transform: translateY(-1px);
        }
        .kb-opt-tile.kb-opt-right {
          background: #dcfce7;
          border-color: #16a34a;
          color: #14532d;
          font-weight: 700;
        }
        .kb-opt-tile.kb-opt-wrong {
          background: #fee2e2;
          border-color: #dc2626;
          color: #7f1d1d;
          font-weight: 700;
        }
        .kb-opt-tile.kb-opt-dim {
          background: #f8fafc;
          border-color: #e2e8f0;
          color: #64748b;
        }
        .kb-opt-badge {
          width: 30px;
          height: 30px;
          border-radius: 9px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
          font-size: 0.85rem;
          flex-shrink: 0;
          background: #f1f5f9;
          color: #1e293b;
          border: 1px solid #cbd5e1;
        }
        .kb-opt-right .kb-opt-badge {
          background: #16a34a;
          color: #ffffff;
          border-color: #16a34a;
        }
        .kb-opt-wrong .kb-opt-badge {
          background: #dc2626;
          color: #ffffff;
          border-color: #dc2626;
        }
        .kb-palette-grid {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 10px;
        }
        .kb-palette-num {
          height: 42px;
          border-radius: 12px;
          font-weight: 700;
          font-size: 0.92rem;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1.5px solid #cbd5e1;
          background: #ffffff;
          color: #1e293b;
          transition: transform 0.12s ease;
        }
        .kb-palette-num:active {
          transform: scale(0.95);
        }
        .kb-palette-num.is-right {
          background: #16a34a;
          border-color: #15803d;
          color: #ffffff;
        }
        .kb-palette-num.is-wrong {
          background: #dc2626;
          border-color: #b91c1c;
          color: #ffffff;
        }
        .kb-palette-num.is-current {
          box-shadow: 0 0 0 3px #1e293b;
        }
      `}</style>

      {/* Semantic SEO Metadata */}
      <meta itemProp="name" content={META.title} />
      <meta itemProp="about" content={META.topic} />
      <meta itemProp="educationalLevel" content={META.grade} />

      {/* 1. COMPACT STICKY HUD BAR (So Question 1 is immediately visible in Portrait!) */}
      <header className="kb-sticky-hud mb-3">
        <div className="d-flex align-items-center justify-content-between gap-2">
          {/* Left: Chapter + Question Counter */}
          <div className="d-flex flex-column">
            <div className="d-flex align-items-center gap-2">
              <span className="badge bg-primary rounded-pill px-2 py-1">
                Q {currentIdx + 1}/{QUESTIONS.length}
              </span>
              <span className="fw-bold text-dark small d-none d-sm-inline">
                Class 7 Science • Ch 9: Life Processes in Animals
              </span>
              <span className="fw-bold text-dark small d-inline d-sm-none">
                Cl 7 Sci • Ch 9
              </span>
            </div>
            {/* Slim Progress Bar */}
            <div
              className="progress mt-1"
              style={{ height: '5px', width: '120px', backgroundColor: '#e2e8f0' }}
            >
              <div
                className="progress-bar bg-success"
                style={{ width: `${Math.round((stats.attempted / stats.total) * 100)}%` }}
              />
            </div>
          </div>

          {/* Right: Compact Timer + Score + Portrait Palette Drawer Toggle */}
          <div className="d-flex align-items-center gap-2">
            {/* Timer Pill */}
            <button
              type="button"
              disabled={timeExpired}
              onClick={() => setTimerRunning((prev) => !prev)}
              title="Tap to Pause or Resume 25-Minute Timer"
              className={`btn btn-sm rounded-pill fw-bold px-2 px-sm-3 border ${
                secondsLeft <= 180
                  ? 'btn-danger'
                  : 'btn-light text-dark'
              }`}
            >
              ⏱ {formatMMSS(secondsLeft)}
            </button>

            {/* Score Pill */}
            <button
              type="button"
              onClick={() => {
                setShowSummary((prev) => !prev);
                setPaletteOpen(false);
              }}
              title="Tap to Open Result Card"
              className="btn btn-sm rounded-pill fw-bold px-2 px-sm-3 bg-success-subtle text-success-emphasis border border-success"
            >
              ✓ {stats.correct}/{stats.total}
            </button>

            {/* Mobile Portrait Palette Drawer Toggle */}
            <button
              type="button"
              onClick={() => {
                setPaletteOpen((prev) => !prev);
                setShowSummary(false);
              }}
              aria-expanded={paletteOpen}
              className={`btn btn-sm rounded-pill fw-bold px-3 d-lg-none ${
                paletteOpen ? 'btn-dark' : 'btn-outline-primary bg-white'
              }`}
            >
              {paletteOpen ? '✕ Close' : '🧭 Grid'}
            </button>
          </div>
        </div>

        {/* Collapsible Mobile Portrait Question Palette Drawer (Well-Paced 5×5 Grid) */}
        {paletteOpen && (
          <div className="mt-3 pt-3 border-top d-lg-none">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <span className="small fw-bold text-dark">
                Jump to Any Question (5×5 Grid):
              </span>
              <div className="d-flex align-items-center gap-2 small">
                <span className="badge bg-success">✓ {stats.correct}</span>
                <span className="badge bg-danger">✕ {stats.wrong}</span>
                <span className="badge bg-light text-dark border">Left {stats.unattempted}</span>
              </div>
            </div>

            <div className="kb-palette-grid mb-3">
              {QUESTIONS.map((q, idx) => {
                const ans = answersMap[idx];
                let cls = 'kb-palette-num ';
                if (ans !== undefined) {
                  cls += ans === q.answer ? 'is-right' : 'is-wrong';
                }
                if (idx === currentIdx) {
                  cls += ' is-current';
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => navigateToQuestion(idx)}
                    className={cls}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pt-2 border-top">
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Student Name..."
                className="form-control form-control-sm"
                style={{ maxWidth: '175px' }}
              />
              <div className="d-flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowSummary(true);
                    setPaletteOpen(false);
                  }}
                  className="btn btn-primary btn-sm fw-bold"
                >
                  📊 Result
                </button>
                <button
                  type="button"
                  onClick={handleRestartQuiz}
                  className="btn btn-outline-danger btn-sm fw-semibold"
                >
                  ↻ Reset
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Time Expired Notice */}
      {timeExpired && (
        <div className="alert alert-danger rounded-4 fw-semibold small mb-3" role="alert">
          ⏰ 25 Minutes Completed! Review your score and explanations below or restart the quiz.
        </div>
      )}

      {/* 2. MAIN CONTENT: SUMMARY REPORT OR SPLIT/PORTRAIT WORKSPACE */}
      {showSummary ? (
        <div className="kb-q-card border">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 pb-3 mb-4 border-bottom">
            <div>
              <span className="badge bg-primary mb-1">Class 7 Science • Chapter 9</span>
              <h2 className="h4 fw-bold text-dark mb-1">
                Life Processes in Animals — Result Card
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
                <div className="small fw-bold text-success-emphasis">Correct</div>
                <div className="fs-3 fw-bold text-success">{stats.correct}</div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="p-3 rounded-4 bg-danger-subtle border border-danger text-center">
                <div className="small fw-bold text-danger-emphasis">Incorrect</div>
                <div className="fs-3 fw-bold text-danger">{stats.wrong}</div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="p-3 rounded-4 bg-light border text-center">
                <div className="small fw-bold text-muted">Skipped</div>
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

          <h3 className="h6 fw-bold text-dark mb-3">
            All 25 Questions &amp; Explanations Review:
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
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                    <span className="fw-bold small text-dark">
                      Q{idx + 1}. {q.q}
                    </span>
                    <span
                      className={`badge flex-shrink-0 ${
                        !attempted ? 'bg-secondary' : right ? 'bg-success' : 'bg-danger'
                      }`}
                    >
                      {!attempted ? 'Skipped' : right ? '✓ Correct' : '✕ Wrong'}
                    </span>
                  </div>
                  <div className="small mb-1">
                    <strong>Correct Answer:</strong>{' '}
                    <span className="text-success fw-bold">{q.options[q.answer]}</span>
                    {attempted && !right && (
                      <span className="d-block d-sm-inline ms-sm-2 text-danger fw-semibold">
                        | Your Choice: {q.options[userPick]}
                      </span>
                    )}
                  </div>
                  <div className="small text-dark mt-1">
                    <strong>Explanation:</strong> {q.explanation}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="d-flex flex-wrap justify-content-between gap-2 pt-3 border-top">
            <button
              type="button"
              onClick={() => setShowSummary(false)}
              className="btn btn-outline-primary fw-bold"
            >
              ← Back to Questions
            </button>
            <div className="d-flex gap-2">
              <button
                type="button"
                onClick={handleRestartQuiz}
                className="btn btn-outline-danger fw-bold"
              >
                ↻ Restart
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="btn btn-dark fw-bold"
              >
                🖨️ Print / PDF
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* RESPONSIVE LAYOUT: Full-Width Question First on Portrait | Side-by-Side Split on Wide Screens */
        <div className="row g-4 align-items-start">
          {/* LEFT / PRIMARY COLUMN: Active Question Card (Appears immediately at top in Portrait!) */}
          <div className="col-12 col-lg-8">
            <article
              key={currentIdx}
              className={`kb-q-card border ${
                slideDir === 'next' ? 'kb-slide-next' : 'kb-slide-prev'
              } ${
                !isAnswered
                  ? ''
                  : isCorrect
                  ? 'border-2 border-success'
                  : 'border-2 border-danger'
              }`}
            >
              {/* Question Topic & Status Header */}
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pb-3 mb-3 border-bottom">
                <span className="badge rounded-pill bg-primary-subtle text-primary-emphasis border px-3 py-2">
                  {currentQuestion.topic}
                </span>

                {isAnswered ? (
                  <span
                    className={`badge rounded-pill px-3 py-2 ${
                      isCorrect ? 'bg-success' : 'bg-danger'
                    }`}
                  >
                    {isCorrect ? '✓ Correct (+1)' : '✕ Incorrect (0)'}
                  </span>
                ) : (
                  <span className="small text-muted fw-semibold">
                    Tap an option to check
                  </span>
                )}
              </div>

              {/* Question Text with Comfortable Line Height */}
              <h1
                className="fw-bold text-dark mb-4"
                style={{ fontSize: '1.12rem', lineHeight: '1.65' }}
              >
                <span className="text-primary me-2">Q{currentIdx + 1}.</span>
                {currentQuestion.q}
              </h1>

              {/* 4 Balanced, Shuffled Options with Generous Spacing */}
              <div className="d-flex flex-column gap-3">
                {currentOrder.map((origOptIdx, displayPos) => {
                  const letter = String.fromCharCode(65 + displayPos);
                  const optText = currentQuestion.options[origOptIdx];
                  const isThisCorrect = origOptIdx === currentQuestion.answer;
                  const isThisPicked = origOptIdx === selectedOrigOpt;

                  let tileClass = 'kb-opt-tile ';
                  if (isAnswered) {
                    if (isThisCorrect) {
                      tileClass += 'kb-opt-right';
                    } else if (isThisPicked) {
                      tileClass += 'kb-opt-wrong';
                    } else {
                      tileClass += 'kb-opt-dim';
                    }
                  }

                  return (
                    <button
                      key={origOptIdx}
                      type="button"
                      disabled={isAnswered || timeExpired}
                      onClick={() => handleSelectOption(currentIdx, origOptIdx)}
                      className={tileClass}
                    >
                      <div className="d-flex align-items-center gap-3">
                        <span className="kb-opt-badge">{letter}</span>
                        <span style={{ fontSize: '0.98rem' }}>{optText}</span>
                      </div>

                      {isAnswered && isThisCorrect && (
                        <span className="badge bg-success text-white flex-shrink-0">✓ Right</span>
                      )}
                      {isAnswered && isThisPicked && !isThisCorrect && (
                        <span className="badge bg-danger text-white flex-shrink-0">✕ Wrong</span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Instant Red/Green Feedback & NCERT Explanation */}
              {isAnswered && (
                <div
                  role="status"
                  aria-live="polite"
                  className={`mt-4 p-3 p-sm-4 rounded-4 border ${
                    isCorrect
                      ? 'bg-success-subtle border-success text-success-emphasis'
                      : 'bg-danger-subtle border-danger text-danger-emphasis'
                  }`}
                >
                  <div className="fw-bold mb-2" style={{ fontSize: '1rem' }}>
                    {isCorrect
                      ? '✅ Sahi Jawab! (+1 Mark)'
                      : `❌ Galat Jawab! Sahi option hai (${correctDisplayLetter}) ${
                          currentQuestion.options[currentQuestion.answer]
                        }`}
                  </div>
                  <div
                    className="text-dark"
                    style={{ fontSize: '0.94rem', lineHeight: '1.65' }}
                  >
                    <strong>📘 Explanation:</strong> {currentQuestion.explanation}
                  </div>
                </div>
              )}

              {/* Bottom Student-Paced Navigation Bar */}
              <div className="d-flex justify-content-between align-items-center gap-2 mt-4 pt-3 border-top">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => navigateToQuestion(currentIdx - 1)}
                  className="btn btn-outline-secondary fw-semibold px-3 py-2 rounded-3"
                >
                  ← Prev
                </button>

                <span className="small text-muted fw-semibold">
                  {stats.attempted} / {QUESTIONS.length} Done
                </span>

                {currentIdx < QUESTIONS.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => navigateToQuestion(currentIdx + 1)}
                    className="btn btn-primary fw-bold px-4 py-2 rounded-3"
                  >
                    Next →
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowSummary(true)}
                    className="btn btn-success fw-bold px-4 py-2 rounded-3"
                  >
                    Finish &amp; Result →
                  </button>
                )}
              </div>
            </article>
          </div>

          {/* RIGHT SIDEBAR (Desktop / Landscape Split View — Always visible beside Question) */}
          <aside className="col-lg-4 d-none d-lg-block">
            <div className="kb-q-card border" style={{ position: 'sticky', top: '86px' }}>
              <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
                <span className="fw-bold text-dark">🧭 Question Palette</span>
                <span className="small fw-bold text-muted">
                  {stats.attempted}/{stats.total} Done
                </span>
              </div>

              {/* 5×5 Spacious Grid */}
              <div className="kb-palette-grid mb-3">
                {QUESTIONS.map((q, idx) => {
                  const ans = answersMap[idx];
                  let cls = 'kb-palette-num ';
                  if (ans !== undefined) {
                    cls += ans === q.answer ? 'is-right' : 'is-wrong';
                  }
                  if (idx === currentIdx) {
                    cls += ' is-current';
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => navigateToQuestion(idx)}
                      className={cls}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              {/* Color Legend */}
              <div className="d-flex flex-wrap gap-2 small mb-3 pb-3 border-bottom">
                <span className="badge bg-success">Green: Right ({stats.correct})</span>
                <span className="badge bg-danger">Red: Wrong ({stats.wrong})</span>
                <span className="badge bg-light text-dark border">
                  Left: {stats.unattempted}
                </span>
              </div>

              {/* Student Name & Actions */}
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Enter Student Name..."
                className="form-control form-control-sm mb-3"
              />

              <div className="d-grid gap-2">
                <button
                  type="button"
                  onClick={() => setShowSummary(true)}
                  className="btn btn-primary btn-sm fw-bold py-2"
                >
                  📊 View Full Result Card
                </button>

                {!confirmRestart ? (
                  <button
                    type="button"
                    onClick={() => setConfirmRestart(true)}
                    className="btn btn-outline-danger btn-sm fw-semibold"
                  >
                    ↻ Restart Quiz
                  </button>
                ) : (
                  <div className="d-flex gap-2">
                    <button
                      type="button"
                      onClick={handleRestartQuiz}
                      className="btn btn-danger btn-sm fw-bold flex-fill"
                    >
                      Confirm Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmRestart(false)}
                      className="btn btn-light btn-sm border flex-fill"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      )}
    </section>
  );
}
