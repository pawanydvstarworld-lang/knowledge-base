import React, { useState, useEffect, useMemo } from 'react';

// ============================================================================
// 1. SEO METADATA & AUTO-SITEMAP EXPORTS (Automatically read by src/App.jsx)
// ============================================================================
export const META = {
  title: 'Class 7 Science Ch 9: Life Processes in Animals — 25-Min Interactive Quiz',
  subject: 'Class 7 Science (Curiosity) • NCERT Chapter 9 MCQ Quiz',
  type: '25-Minute Student-Paced Landscape Quiz',
  grade: 'Class 7',
  topic: 'Life Processes in Animals (Nutrition, Digestion & Respiration)',
  description:
    'Practice 25 NCERT Class 7 Science Chapter 9 Life Processes in Animals MCQs in a 25-minute non-pausable interactive landscape quiz with clickable 1-25 question palette, instant red/green checking, and explanations.',
  highlights: [
    '25 Balanced-Option NCERT Curiosity (2026–27) Chapter 9 MCQs',
    'Unstoppable 25-Minute Real-Time Countdown Timer (No Pause)',
    'Landscape Split-Screen UI: Question on Left, 1–25 Palette on Right',
    'Instant Green/Red Checking & NCERT Explanation After Every Question'
  ]
};

const QUIZ_DURATION_MS = 25 * 60 * 1000; // 25 Minutes in milliseconds
const STORAGE_KEY = 'kb_class7_sci_ch9_life_processes_landscape_v3';

// ============================================================================
// 2. 25 BALANCED-LENGTH QUESTIONS (No visual length clue for correct option)
// ============================================================================
export const QUESTIONS = [
  {
    q: 'Which group correctly lists the four essential life processes required for the survival of living beings?',
    options: [
      'Nutrition, respiration, excretion, and reproduction',
      'Photosynthesis, germination, pollination, and growth',
      'Digestion, rumination, egestion, and absorption',
      'Inhalation, exhalation, circulation, and mastication'
    ],
    answer: 0,
    topic: 'Introduction to Life Processes',
    explanation:
      'Processes essential for the survival of living beings—such as nutrition, respiration, excretion, and reproduction—are collectively called life processes.'
  },
  {
    q: 'Different animals obtain food in specialised ways. Which pair correctly matches the animal with its mode of feeding?',
    options: [
      'Python — filters tiny floating food particles',
      'Sunbird — sucks sweet nectar from flowers',
      'Honeybee — swallows whole prey without chewing',
      'Human infant — chews solid grains from birth'
    ],
    answer: 1,
    topic: '9.1 Nutrition in Animals',
    explanation:
      'Bees and sunbirds suck the nectar of flowers, human and mammal infants feed on mother’s milk, pythons swallow whole prey, and some aquatic animals filter floating particles.'
  },
  {
    q: 'Identify the exact sequence of organs in the human alimentary canal through which food passes from entry to exit:',
    options: [
      'Mouth → Stomach → Oesophagus → Small intestine → Large intestine → Anus',
      'Mouth → Oesophagus → Stomach → Large intestine → Small intestine → Anus',
      'Mouth → Oesophagus → Stomach → Small intestine → Large intestine → Anus',
      'Mouth → Liver → Pancreas → Stomach → Small intestine → Large intestine'
    ],
    answer: 2,
    topic: '9.1.1 Human Alimentary Canal',
    explanation:
      'Food enters through the mouth and travels sequentially through the oesophagus (food pipe), stomach, small intestine, large intestine, rectum, and exits through the anus.'
  },
  {
    q: 'When boiled rice or a piece of chapati is chewed for 30–60 seconds, it begins to taste sweet. What causes this change?',
    options: [
      'Teeth release stored glucose crystals while crushing grains',
      'Saliva contains a digestive juice that breaks starch into sugar',
      'The tongue absorbs salty minerals out of the chewed food',
      'Mild acid from the stomach moves upward during chewing'
    ],
    answer: 1,
    topic: 'Mouth Cavity & Saliva',
    explanation:
      'Chapati and rice contain starch (a carbohydrate). Saliva in the mouth contains a digestive juice that breaks down starch into simple sugars, giving a sweet taste.'
  },
  {
    q: 'In Activity 9.1, iodine drops are added to Test Tube A (unchewed boiled rice) and Test Tube B (chewed boiled rice). What happens?',
    options: [
      'Tube A turns blue-black; Tube B shows little or no colour change',
      'Tube A stays colourless; Tube B turns dark blue-black',
      'Both Tube A and Tube B turn dark blue-black immediately',
      'Both Tube A and Tube B turn milky white on shaking'
    ],
    answer: 0,
    topic: 'Activity 9.1 • Starch Test',
    explanation:
      'Iodine gives a blue-black colour with starch. Tube A has unchewed rice containing starch (turns blue-black), while in Tube B saliva has already broken down most starch into sugar.'
  },
  {
    q: 'How is softened, chewed food pushed downward through the food pipe (oesophagus) into the stomach?',
    options: [
      'By downward pull of gravity when a person stands upright',
      'By wave-like contraction and relaxation of food pipe walls',
      'By suction pressure created inside the lungs during breathing',
      'By strong acid dissolving solid food into liquid drops'
    ],
    answer: 1,
    topic: 'Oesophagus (Food Pipe)',
    explanation:
      'The muscular walls of the food pipe gently contract and relax in a wave-like motion throughout the alimentary canal to push food forward into the stomach.'
  },
  {
    q: 'The inner lining of the stomach secretes digestive juice, acid, and mucus. What is the main function of mucus?',
    options: [
      'It breaks complex fats into tiny digestible droplets',
      'It kills harmful bacteria entering along with swallowed food',
      'It protects the inner stomach lining from damage by acid',
      'It converts chewed starch directly into simple sugars'
    ],
    answer: 2,
    topic: 'Stomach Secretions',
    explanation:
      'In the stomach, digestive juice breaks down proteins, acid helps protein breakdown and kills harmful bacteria, and mucus protects the stomach wall from the acid.'
  },
  {
    q: 'In 1822, how did Dr. William Beaumont study the process of digestion inside a living human stomach?',
    options: [
      'By scanning healthy volunteers with early X-ray plates',
      'By observing food breakdown through Alexis St. Martin’s wound',
      'By examining the muscular gizzard of birds under lenses',
      'By testing iodine drops on boiled rice inside glass tubes'
    ],
    answer: 1,
    topic: 'History of Science • Stomach Digestion',
    explanation:
      'In 1822, Alexis St. Martin survived a gunshot wound that healed with a small permanent opening into his stomach, allowing Dr. William Beaumont to observe digestion directly.'
  },
  {
    q: 'Which part of the human alimentary canal is the longest, measuring nearly 6 metres when stretched out?',
    options: [
      'Oesophagus (Food pipe)',
      'Large intestine',
      'Small intestine',
      'Stomach chamber'
    ],
    answer: 2,
    topic: 'Small Intestine',
    explanation:
      'Although called the "small" intestine because it is narrower in width, it is nearly 6 metres long—making it the longest part of the human alimentary canal.'
  },
  {
    q: 'Bile secreted by the liver enters the small intestine. Which statement accurately describes its two actions?',
    options: [
      'It neutralises stomach acid and breaks fats into tiny droplets',
      'It digests starch into sugar and absorbs water from waste',
      'It produces strong acid and kills bacteria inside the stomach',
      'It stores semi-solid waste and expels it through the anus'
    ],
    answer: 0,
    topic: 'Role of Liver & Bile',
    explanation:
      'Bile is mildly basic in nature—it neutralises the acidic food coming from the stomach and breaks down fats into tiny droplets so enzymes can digest them easily.'
  },
  {
    q: 'Which digestive juice is basic in nature and breaks down carbohydrates, proteins, and fats in the small intestine?',
    options: [
      'Salivary juice',
      'Stomach mucus',
      'Pancreatic juice',
      'Gastric acid'
    ],
    answer: 2,
    topic: 'Role of Pancreas',
    explanation:
      'The pancreas secretes pancreatic juice into the small intestine; it is basic in nature, neutralises stomach acid, and breaks down carbohydrates, proteins, and fats.'
  },
  {
    q: 'How is the inner wall of the small intestine structured to absorb digested nutrients rapidly into the blood?',
    options: [
      'It is coated with thick mucus and strong digestive acid',
      'It has thousands of finger-like projections increasing surface area',
      'It contains small swallowed stones to crush food particles',
      'It is completely smooth and watertight to hold liquid food'
    ],
    answer: 1,
    topic: 'Absorption in Small Intestine',
    explanation:
      'The thin inner lining of the small intestine has thousands of finger-like projections that greatly increase the surface area for efficient absorption of nutrients into blood vessels.'
  },
  {
    q: 'People with celiac disease must avoid gluten found in wheat, barley, and rye. Which grains are naturally gluten-free?',
    options: [
      'Whole wheat, barley, and rye',
      'Refined wheat, oats, and barley',
      'Jowar, bajra, and ragi millets',
      'Broken wheat, rye, and maida'
    ],
    answer: 2,
    topic: 'Science & Society • Celiac Disease',
    explanation:
      'In celiac disease, gluten (in wheat, barley, and rye) damages the small intestine lining. Millets such as jowar, bajra, and ragi are naturally gluten-free alternatives.'
  },
  {
    q: 'Why is the 1.5-metre-long large intestine called "large" even though it is shorter than the 6-metre small intestine?',
    options: [
      'Because it is wider in diameter than the small intestine',
      'Because it digests much larger pieces of protein and fat',
      'Because it stores undigested food for several weeks',
      'Because it stretches all the way from mouth to stomach'
    ],
    answer: 0,
    topic: 'Large Intestine & Egestion',
    explanation:
      'The large intestine is about 1.5 metres long (shorter than the small intestine), but it is called "large" because it is wider in diameter. It absorbs water and some salts.'
  },
  {
    q: 'What useful role do the beneficial bacteria living inside a healthy human large intestine perform?',
    options: [
      'They secrete strong acid to break down meat proteins',
      'They break down undigested fibre and make vital nutrients',
      'They carry inhaled oxygen directly into blood vessels',
      'They convert simple sugars back into complex starch'
    ],
    answer: 1,
    topic: 'Gut Health & Fermented Foods',
    explanation:
      'Helpful bacteria in the large intestine break down undigested food (especially fibre) and produce essential nutrients. Fibre-rich and fermented foods keep them healthy.'
  },
  {
    q: 'Cows and buffaloes bring partially digested grass back from the stomach to the mouth for gradual chewing. This process is:',
    options: [
      'Egestion',
      'Rumination',
      'Absorption',
      'Inhalation'
    ],
    answer: 1,
    topic: '9.1.2 Digestion in Ruminants',
    explanation:
      'Grass-eating ruminants (cows, buffaloes, goats) swallow partially chewed grass into the rumen and later return it to the mouth for thorough chewing—called rumination.'
  },
  {
    q: 'Birds lack teeth to chew food. Which muscular organ grinds food in birds with the help of swallowed grit (small stones)?',
    options: [
      'Rumen',
      'Gizzard',
      'Alveoli',
      'Rectum'
    ],
    answer: 1,
    topic: 'Digestion in Birds',
    explanation:
      'Birds do not have teeth; instead, they have a muscular chamber called the gizzard that contracts and relaxes—often with swallowed grit (small stones)—to grind food.'
  },
  {
    q: 'Which statement accurately explains the difference between breathing and respiration in humans?',
    options: [
      'Breathing is a physical air exchange; respiration is a chemical energy release',
      'Breathing occurs inside blood vessels; respiration occurs only in nostrils',
      'Breathing produces glucose sugar; respiration produces oxygen gas',
      'Breathing happens only in plants; respiration happens only in animals'
    ],
    answer: 0,
    topic: '9.2 Breathing vs Respiration',
    explanation:
      'Breathing is the physical process of inhaling and exhaling air, whereas respiration is the chemical process inside cells where oxygen breaks down glucose to release energy.'
  },
  {
    q: 'Select the correct word equation representing the chemical process of respiration inside the body:',
    options: [
      'Carbon dioxide + Water + Energy → Glucose + Oxygen',
      'Glucose + Oxygen → Carbon dioxide + Water + Energy',
      'Starch + Saliva → Glucose + Carbon dioxide + Water',
      'Glucose + Nitrogen → Oxygen + Carbon dioxide + Energy'
    ],
    answer: 1,
    topic: 'Word Equation of Respiration',
    explanation:
      'During respiration, oxygen breaks down simple sugar (glucose) into carbon dioxide and water while releasing usable energy: Glucose + Oxygen → Carbon dioxide + Water + Energy.'
  },
  {
    q: 'Where inside the human lungs does the exchange of oxygen and carbon dioxide with the blood take place?',
    options: [
      'Across the nasal passages and tiny nostril hair',
      'Inside the upper windpipe cartilage rings',
      'Across the thin walls of balloon-like sacs called alveoli',
      'Inside the dome-shaped diaphragm muscle sheet'
    ],
    answer: 2,
    topic: 'Alveoli & Gas Exchange',
    explanation:
      'Fine air branches in the lungs end in balloon-like sacs called alveoli surrounded by fine blood vessels, where oxygen enters the blood and carbon dioxide is released.'
  },
  {
    q: 'In Activity 9.2 (bottle, Y-tube, two balloons, and rubber sheet model), what happens when the rubber sheet is pulled down?',
    options: [
      'Space inside the bottle shrinks and balloons deflate (exhalation)',
      'Space inside the bottle increases and balloons inflate (inhalation)',
      'The rubber sheet blocks the Y-tube and stops air movement',
      'The balloons fill with carbon dioxide and turn milky white'
    ],
    answer: 1,
    topic: 'Activity 9.2 • Mechanism of Breathing',
    explanation:
      'Pulling the rubber sheet (diaphragm) downward increases space inside the bottle (chest cavity), drawing air in so the balloons (lungs) inflate—demonstrating inhalation.'
  },
  {
    q: 'Which option shows the correct approximate percentages of oxygen and carbon dioxide in inhaled versus exhaled air?',
    options: [
      'Inhaled: ~21% O₂, ~0.04% CO₂ | Exhaled: ~16–17% O₂, ~4–5% CO₂',
      'Inhaled: ~16% O₂, ~5.00% CO₂ | Exhaled: ~21–22% O₂, ~0.04% CO₂',
      'Inhaled: ~78% O₂, ~0.04% CO₂ | Exhaled: ~21–22% O₂, ~4–5% CO₂',
      'Inhaled: ~21% O₂, ~4.50% CO₂ | Exhaled: ~16–17% O₂, ~0.04% CO₂'
    ],
    answer: 0,
    topic: 'Inhaled vs Exhaled Air Composition',
    explanation:
      'Inhaled air contains nearly 21% oxygen and 0.04% carbon dioxide, while exhaled air contains nearly 16–17% oxygen and 4–5% carbon dioxide.'
  },
  {
    q: 'In Activity 9.3, room air is pumped into Tube A (lime water) and exhaled air is blown into Tube B (lime water). What happens?',
    options: [
      'Lime water in Tube A turns milky while Tube B stays clear',
      'Lime water in Tube B turns milky due to higher carbon dioxide',
      'Both Tube A and Tube B turn dark blue-black immediately',
      'Neither Tube A nor B changes its colour at all'
    ],
    answer: 1,
    topic: 'Activity 9.3 • Lime Water Test',
    explanation:
      'Lime water turns milky when it reacts with carbon dioxide. Exhaled air blown into Tube B contains 4–5% CO₂ (much more than inhaled air), turning the lime water milky.'
  },
  {
    q: 'Which organ system transports absorbed nutrients and oxygen to all body parts while carrying away wastes?',
    options: [
      'Excretory system (kidneys and urinary bladder)',
      'Circulatory system (heart, blood, and blood vessels)',
      'Respiratory system (nostrils, windpipe, and lungs)',
      'Digestive system (stomach, liver, and intestines)'
    ],
    answer: 1,
    topic: 'Circulatory System Transport',
    explanation:
      'The circulatory system includes the heart, blood, and blood vessels. The heart pumps blood to transport nutrients and oxygen to every cell and remove waste products.'
  },
  {
    q: 'Which row correctly matches three organisms with their primary breathing organs?',
    options: [
      'Fish — lungs; Earthworm — gills; Adult frog on land — gills',
      'Fish — gills; Earthworm — moist skin; Adult frog on land — lungs',
      'Tadpole — lungs; Snake — gills; Bird — moist outer skin',
      'Goat — gills; Lizard — moist skin; Fish — lung alveoli'
    ],
    answer: 1,
    topic: '9.2.2 Breathing in Other Animals',
    explanation:
      'Fish and tadpoles breathe through gills; earthworms exchange gases through moist skin; birds, snakes, lizards, and goats use lungs; adult frogs use lungs on land and skin in water.'
  }
];

function formatMMSS(seconds) {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function generateShuffledOptionOrders(count) {
  const orders = {};
  for (let i = 0; i < count; i++) {
    const arr = [0, 1, 2, 3];
    for (let j = arr.length - 1; j > 0; j--) {
      const k = Math.floor(Math.random() * (j + 1));
      [arr[j], arr[k]] = [arr[k], arr[j]];
    }
    orders[i] = arr;
  }
  return orders;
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

  // Anchor timer to an absolute endTimestamp so refreshing or switching apps CANNOT pause it
  const [endTimestamp, setEndTimestamp] = useState(() =>
    typeof saved?.endTimestamp === 'number' ? saved.endTimestamp : Date.now() + QUIZ_DURATION_MS
  );
  const [secondsLeft, setSecondsLeft] = useState(() => {
    const target =
      typeof saved?.endTimestamp === 'number' ? saved.endTimestamp : Date.now() + QUIZ_DURATION_MS;
    return Math.max(0, Math.ceil((target - Date.now()) / 1000));
  });

  const [studentName, setStudentName] = useState(saved?.studentName || '');
  const [currentIdx, setCurrentIdx] = useState(
    typeof saved?.currentIdx === 'number' ? saved.currentIdx : 0
  );
  const [answersMap, setAnswersMap] = useState(saved?.answersMap || {});
  const [optionOrders, setOptionOrders] = useState(
    saved?.optionOrders || (() => generateShuffledOptionOrders(QUESTIONS.length))
  );
  const [showSummary, setShowSummary] = useState(false);
  const [confirmRestart, setConfirmRestart] = useState(false);
  const [isPortraitPhone, setIsPortraitPhone] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 560 && window.innerHeight > window.innerWidth : false
  );

  const timeExpired = secondsLeft <= 0;

  // Monitor orientation changes
  useEffect(() => {
    const checkOrientation = () => {
      setIsPortraitPhone(window.innerWidth < 560 && window.innerHeight > window.innerWidth);
    };
    window.addEventListener('resize', checkOrientation);
    window.addEventListener('orientationchange', checkOrientation);
    return () => {
      window.removeEventListener('resize', checkOrientation);
      window.removeEventListener('orientationchange', checkOrientation);
    };
  }, []);

  // Auto-save state + endTimestamp
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          studentName,
          currentIdx,
          answersMap,
          optionOrders,
          endTimestamp
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [studentName, currentIdx, answersMap, optionOrders, endTimestamp]);

  // Unstoppable Real-Clock Countdown Timer (Cannot be paused)
  useEffect(() => {
    const tick = () => {
      const rem = Math.max(0, Math.ceil((endTimestamp - Date.now()) / 1000));
      setSecondsLeft(rem);
      if (rem <= 0) {
        setShowSummary(true);
      }
    };
    tick();
    const timer = setInterval(tick, 250);
    return () => clearInterval(timer);
  }, [endTimestamp]);

  // Keyboard navigation (A/B/C/D or 1/2/3/4 & Left/Right arrows)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (showSummary || e.target.tagName === 'INPUT') return;
      const key = e.key.toUpperCase();
      const order = optionOrders[currentIdx] || [0, 1, 2, 3];
      if (['1', '2', '3', '4'].includes(key)) {
        handleSelectOption(currentIdx, order[Number(key) - 1]);
      } else if (['A', 'B', 'C', 'D'].includes(key)) {
        handleSelectOption(currentIdx, order[key.charCodeAt(0) - 65]);
      } else if (e.key === 'ArrowRight' && currentIdx < QUESTIONS.length - 1) {
        setCurrentIdx((prev) => prev + 1);
      } else if (e.key === 'ArrowLeft' && currentIdx > 0) {
        setCurrentIdx((prev) => prev - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentIdx, showSummary, answersMap, optionOrders, timeExpired]);

  // Request Fullscreen + Landscape Lock on supported Android devices
  const handleEnterLandscapeFullscreen = async () => {
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
      if (window.screen?.orientation?.lock) {
        await window.screen.orientation.lock('landscape');
      }
    } catch {
      // If browser restricts orientation lock, user can simply rotate their phone
    }
  };

  // Live Score & Palette Stats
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

  const handleSelectOption = (qIndex, originalOptIndex) => {
    if (answersMap[qIndex] !== undefined || timeExpired) return;
    setAnswersMap((prev) => ({
      ...prev,
      [qIndex]: originalOptIndex
    }));
  };

  const handleRestartQuiz = () => {
    const freshOrders = generateShuffledOptionOrders(QUESTIONS.length);
    const newEnd = Date.now() + QUIZ_DURATION_MS;
    setAnswersMap({});
    setOptionOrders(freshOrders);
    setCurrentIdx(0);
    setEndTimestamp(newEnd);
    setSecondsLeft(Math.ceil(QUIZ_DURATION_MS / 1000));
    setShowSummary(false);
    setConfirmRestart(false);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const currentQuestion = QUESTIONS[currentIdx];
  const currentOrder = optionOrders[currentIdx] || [0, 1, 2, 3];
  const selectedOriginalOpt = answersMap[currentIdx];
  const isAnswered = selectedOriginalOpt !== undefined;
  const isCorrect = isAnswered && selectedOriginalOpt === currentQuestion.answer;

  const correctDisplaySlot = currentOrder.indexOf(currentQuestion.answer);
  const correctDisplayLetter = String.fromCharCode(
    65 + (correctDisplaySlot >= 0 ? correctDisplaySlot : 0)
  );

  return (
    <section
      className="kb-landscape-quiz-root py-2 py-md-3 px-2 px-md-3 mx-auto"
      style={{ maxWidth: '1240px' }}
      itemScope
      itemType="https://schema.org/Quiz"
    >
      {/* Scoped Landscape Split-View Styles (Works even on 640px-wide Landscape Phones!) */}
      <style>{`
        .kb-split-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 14px;
          align-items: start;
        }
        /* Activate 2-Column Landscape Split View on all Landscape screens & Tablets/Desktops */
        @media (orientation: landscape), (min-width: 600px) {
          .kb-split-grid {
            grid-template-columns: minmax(0, 1.65fr) minmax(260px, 1fr);
            gap: 16px;
          }
          .kb-right-sidebar {
            position: sticky;
            top: 10px;
          }
        }
        .kb-palette-grid {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 7px;
        }
        .kb-palette-btn {
          height: 36px;
          border-radius: 9px;
          padding: 0;
          font-size: 0.85rem;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: transform 0.12s ease;
        }
        .kb-palette-btn:active {
          transform: scale(0.95);
        }
        .kb-opt-btn {
          padding: 12px 15px;
          font-size: 0.96rem;
          line-height: 1.45;
          border-radius: 12px;
          transition: all 0.15s ease;
        }
        @media (min-width: 992px) {
          .kb-opt-btn {
            padding: 15px 18px;
            font-size: 1.02rem;
          }
        }
      `}</style>

      {/* Semantic SEO Metadata */}
      <meta itemProp="name" content={META.title} />
      <meta itemProp="about" content={META.topic} />
      <meta itemProp="educationalLevel" content={META.grade} />

      {/* Portrait Phone Prompt Banner (Encourages Landscape View) */}
      {isPortraitPhone && !showSummary && (
        <div className="alert alert-primary border-0 shadow-sm rounded-4 py-2 px-3 mb-2 d-flex justify-content-between align-items-center gap-2">
          <div className="small fw-semibold">
            🔄 <strong>Landscape View Recommended:</strong> Rotate phone sideways for wide Question
            + Palette split view.
          </div>
          <button
            type="button"
            onClick={handleEnterLandscapeFullscreen}
            className="btn btn-primary btn-sm fw-bold rounded-pill px-3 flex-shrink-0"
          >
            ⛶ Landscape
          </button>
        </div>
      )}

      {/* Time Expired Notice */}
      {timeExpired && (
        <div className="alert alert-danger rounded-4 fw-semibold small py-2 px-3 mb-2" role="alert">
          ⏰ 25 Minutes Completed! Your quiz time has ended. Check your final score and NCERT
          explanations below.
        </div>
      )}

      {/* ====================================================================
          MAIN VIEW: FINAL RESULT REPORT OR LANDSCAPE 2-COLUMN SPLIT QUIZ
         ==================================================================== */}
      {showSummary ? (
        <div className="card border-0 shadow-sm rounded-4 p-3 p-md-4 bg-white">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 pb-3 mb-4 border-bottom">
            <div>
              <span className="badge bg-primary mb-1">Class 7 Science • Chapter 9</span>
              <h1 className="h4 fw-bold text-dark mb-1">
                Life Processes in Animals — Quiz Performance Report
              </h1>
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
            <div className="col-6 col-sm-3">
              <div className="p-3 rounded-4 bg-success-subtle border border-success text-center">
                <div className="small fw-bold text-success-emphasis">Correct (Green)</div>
                <div className="fs-3 fw-bold text-success">{stats.correct}</div>
              </div>
            </div>
            <div className="col-6 col-sm-3">
              <div className="p-3 rounded-4 bg-danger-subtle border border-danger text-center">
                <div className="small fw-bold text-danger-emphasis">Incorrect (Red)</div>
                <div className="fs-3 fw-bold text-danger">{stats.wrong}</div>
              </div>
            </div>
            <div className="col-6 col-sm-3">
              <div className="p-3 rounded-4 bg-light border text-center">
                <div className="small fw-bold text-muted">Unattempted</div>
                <div className="fs-3 fw-bold text-dark">{stats.unattempted}</div>
              </div>
            </div>
            <div className="col-6 col-sm-3">
              <div className="p-3 rounded-4 bg-primary-subtle border border-primary-subtle text-center">
                <div className="small fw-bold text-primary">Accuracy</div>
                <div className="fs-3 fw-bold text-primary-emphasis">{stats.accuracy}%</div>
              </div>
            </div>
          </div>

          <h2 className="h6 fw-bold text-dark mb-3">
            All 25 Questions &amp; NCERT Explanations Review:
          </h2>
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
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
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
                      <span className="ms-2 text-danger fw-semibold">
                        | Your Choice: {q.options[userPick]}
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
              ↻ Start Fresh 25-Minute Quiz
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="btn btn-dark fw-bold"
            >
              🖨️ Print / Save PDF
            </button>
          </div>
        </div>
      ) : (
        /* ==================================================================
           LANDSCAPE 2-COLUMN SPLIT WORKSPACE:
           - LEFT: Spacious Question + Balanced Options + Green/Red Explanation
           - RIGHT: Unstoppable 25-Min Timer + Live Score + 5x5 Question Palette
           ================================================================== */
        <div className="kb-split-grid">
          {/* LEFT PANEL: ACTIVE QUESTION & OPTIONS */}
          <article
            className={`card shadow-sm rounded-4 p-3 p-md-4 bg-white ${
              !isAnswered
                ? 'border-0'
                : isCorrect
                ? 'border border-2 border-success'
                : 'border border-2 border-danger'
            }`}
          >
            {/* Compact Chapter + Question Number Bar */}
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pb-2 mb-3 border-bottom">
              <div className="d-flex flex-wrap align-items-center gap-2">
                <span className="badge bg-primary rounded-pill px-3 py-1">
                  Q{currentIdx + 1} / {QUESTIONS.length}
                </span>
                <span className="badge bg-light text-secondary border px-2 py-1">
                  {currentQuestion.topic}
                </span>
              </div>

              <div className="d-flex align-items-center gap-2">
                {isAnswered && (
                  <span
                    className={`badge rounded-pill px-3 py-1 ${
                      isCorrect ? 'bg-success' : 'bg-danger'
                    }`}
                  >
                    {isCorrect ? '✓ Correct (+1)' : '✕ Incorrect (0)'}
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleEnterLandscapeFullscreen}
                  title="Fullscreen Landscape"
                  className="btn btn-outline-secondary btn-sm py-0 px-2 rounded-pill"
                  style={{ fontSize: '12px' }}
                >
                  ⛶
                </button>
              </div>
            </div>

            {/* Question Statement */}
            <h1
              className="fw-bold text-dark mb-3"
              style={{ fontSize: '1.08rem', lineHeight: '1.6' }}
            >
              {currentQuestion.q}
            </h1>

            {/* 4 Shuffled Balanced-Length Options */}
            <div className="d-grid gap-2 gap-md-3">
              {currentOrder.map((origOptIdx, displayIdx) => {
                const letter = String.fromCharCode(65 + displayIdx);
                const optText = currentQuestion.options[origOptIdx];
                const isThisCorrect = origOptIdx === currentQuestion.answer;
                const isThisPicked = origOptIdx === selectedOriginalOpt;

                let btnClasses =
                  'btn kb-opt-btn text-start d-flex align-items-center justify-content-between gap-2 border ';
                let badgeClasses =
                  'badge rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0 ';

                if (isAnswered) {
                  if (isThisCorrect) {
                    btnClasses += 'btn-success fw-bold shadow-sm';
                    badgeClasses += 'bg-white text-success';
                  } else if (isThisPicked && !isThisCorrect) {
                    btnClasses += 'btn-danger fw-bold shadow-sm';
                    badgeClasses += 'bg-white text-danger';
                  } else {
                    btnClasses += 'btn-light text-muted';
                    badgeClasses += 'bg-secondary-subtle text-secondary';
                  }
                } else {
                  btnClasses += 'btn-outline-secondary bg-white text-dark fw-semibold';
                  badgeClasses += 'bg-light text-dark border';
                }

                return (
                  <button
                    key={origOptIdx}
                    type="button"
                    disabled={isAnswered || timeExpired}
                    onClick={() => handleSelectOption(currentIdx, origOptIdx)}
                    className={btnClasses}
                  >
                    <div className="d-flex align-items-start gap-2 gap-md-3">
                      <span
                        className={badgeClasses}
                        style={{
                          width: '28px',
                          height: '28px',
                          fontSize: '0.85rem',
                          marginTop: '1px'
                        }}
                      >
                        {letter}
                      </span>
                      <span>{optText}</span>
                    </div>

                    {isAnswered && isThisCorrect && (
                      <span className="badge bg-white text-success fw-bold flex-shrink-0">
                        ✓ Right
                      </span>
                    )}
                    {isAnswered && isThisPicked && !isThisCorrect && (
                      <span className="badge bg-white text-danger fw-bold flex-shrink-0">
                        ✕ Wrong
                      </span>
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
                className={`mt-3 p-3 rounded-4 border ${
                  isCorrect
                    ? 'bg-success-subtle border-success text-success-emphasis'
                    : 'bg-danger-subtle border-danger text-danger-emphasis'
                }`}
              >
                <div className="fw-bold mb-1" style={{ fontSize: '0.96rem' }}>
                  {isCorrect
                    ? '✅ Correct Answer! Well done.'
                    : `❌ Incorrect! Correct option is (${correctDisplayLetter}) ${
                        currentQuestion.options[currentQuestion.answer]
                      }.`}
                </div>
                <div
                  className="text-dark"
                  style={{ fontSize: '0.92rem', lineHeight: '1.6' }}
                >
                  <strong>📘 Explanation:</strong> {currentQuestion.explanation}
                </div>
              </div>
            )}

            {/* Previous / Next Navigation Bar */}
            <div className="d-flex justify-content-between align-items-center mt-3 pt-3 border-top">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((prev) => Math.max(0, prev - 1))}
                className="btn btn-outline-secondary btn-sm fw-semibold px-3 py-2 rounded-3"
              >
                ← Previous
              </button>

              <span className="small text-muted fw-semibold">
                {stats.attempted} / {QUESTIONS.length} Answered
              </span>

              {currentIdx < QUESTIONS.length - 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    setCurrentIdx((prev) => Math.min(QUESTIONS.length - 1, prev + 1))
                  }
                  className="btn btn-primary btn-sm fw-bold px-4 py-2 rounded-3"
                >
                  Next Question →
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowSummary(true)}
                  className="btn btn-success btn-sm fw-bold px-4 py-2 rounded-3"
                >
                  Finish &amp; Result →
                </button>
              )}
            </div>
          </article>

          {/* RIGHT SIDEBAR PANEL: UNSTOPPABLE TIMER + LIVE SCORE + 1–25 PALETTE */}
          <aside className="kb-right-sidebar">
            <div className="card border-0 shadow-sm rounded-4 p-3 bg-white">
              {/* Row 1: Unstoppable 25-Min Timer & Live Score */}
              <div className="row g-2 mb-3">
                <div className="col-6">
                  <div
                    className={`p-2 rounded-3 border text-center h-100 d-flex flex-column justify-content-center ${
                      secondsLeft <= 180
                        ? 'bg-danger-subtle border-danger text-danger'
                        : 'bg-light border-secondary-subtle text-dark'
                    }`}
                  >
                    <div className="fw-bold" style={{ fontSize: '0.72rem', opacity: 0.8 }}>
                      ⏱ UNSTOPPABLE TIMER
                    </div>
                    <div className="fs-4 fw-bold lh-1 my-1">{formatMMSS(secondsLeft)}</div>
                    <div style={{ fontSize: '0.68rem' }} className="text-muted fw-semibold">
                      {timeExpired ? 'Time Up' : 'Live • No Pause'}
                    </div>
                  </div>
                </div>

                <div className="col-6">
                  <div className="p-2 rounded-3 bg-success-subtle border border-success text-center h-100 d-flex flex-column justify-content-center">
                    <div
                      className="fw-bold text-success-emphasis"
                      style={{ fontSize: '0.72rem' }}
                    >
                      🎯 LIVE SCORE
                    </div>
                    <div className="fs-4 fw-bold text-success lh-1 my-1">
                      {stats.correct} / {stats.total}
                    </div>
                    <div style={{ fontSize: '0.72rem' }} className="fw-bold">
                      <span className="text-success">✓ {stats.correct}</span> •{' '}
                      <span className="text-danger">✕ {stats.wrong}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Student Name Input */}
              <div className="mb-3">
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Enter Student Name..."
                  aria-label="Student Name"
                  className="form-control form-control-sm rounded-3"
                />
              </div>

              {/* Progress Bar */}
              <div className="mb-3">
                <div className="d-flex justify-content-between small fw-bold mb-1">
                  <span className="text-primary" style={{ fontSize: '0.78rem' }}>
                    Question Palette (Click to Jump)
                  </span>
                  <span className="text-muted" style={{ fontSize: '0.78rem' }}>
                    {stats.attempted}/25
                  </span>
                </div>
                <div className="progress" style={{ height: '6px' }}>
                  <div
                    className="progress-bar bg-primary"
                    style={{
                      width: `${Math.round((stats.attempted / QUESTIONS.length) * 100)}%`
                    }}
                  />
                </div>
              </div>

              {/* 5x5 Clickable Question Palette (1 to 25) */}
              <div className="kb-palette-grid mb-3">
                {QUESTIONS.map((q, idx) => {
                  const ans = answersMap[idx];
                  const isCurrent = idx === currentIdx;

                  let btnStyle = 'btn kb-palette-btn ';
                  if (ans !== undefined) {
                    btnStyle += ans === q.answer ? 'btn-success' : 'btn-danger';
                  } else {
                    btnStyle += 'btn-outline-secondary bg-white text-dark';
                  }
                  if (isCurrent) {
                    btnStyle += ' border-3 border-dark shadow-sm';
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCurrentIdx(idx)}
                      aria-label={`Jump to Question ${idx + 1}`}
                      aria-current={isCurrent ? 'step' : undefined}
                      className={btnStyle}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              {/* Legend */}
              <div className="d-flex justify-content-between small text-muted pb-2 mb-2 border-bottom" style={{ fontSize: '0.75rem' }}>
                <span>
                  <strong className="text-success">■</strong> Right ({stats.correct})
                </span>
                <span>
                  <strong className="text-danger">■</strong> Wrong ({stats.wrong})
                </span>
                <span>
                  <strong className="text-secondary">□</strong> Left ({stats.unattempted})
                </span>
              </div>

              {/* Bottom Result & Reset Controls */}
              <div className="d-flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowSummary(true)}
                  className="btn btn-primary btn-sm fw-bold flex-fill rounded-3"
                >
                  📊 Result Card
                </button>

                {!confirmRestart ? (
                  <button
                    type="button"
                    onClick={() => setConfirmRestart(true)}
                    className="btn btn-outline-danger btn-sm fw-semibold rounded-3"
                  >
                    ↻ Reset
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleRestartQuiz}
                    className="btn btn-danger btn-sm fw-bold rounded-3"
                  >
                    Confirm Reset
                  </button>
                )}
              </div>
            </div>
          </aside>
        </div>
      )}
    </section>
  );
}
