import React, { useState, useEffect, useMemo, useRef } from 'react';

// ============================================================================
// 1. SEO METADATA & AUTO-SITEMAP EXPORTS (Automatically read by src/App.jsx)
// ============================================================================
export const META = {
  title: 'Class 7 Science Ch 9: Life Processes in Animals — 25-Min Gamified Quiz',
  subject: 'Class 7 Science (Curiosity) • NCERT Chapter 9 Gamified MCQ Quiz',
  type: '25-Minute Gamified Landscape Quiz',
  grade: 'Class 7',
  topic: 'Life Processes in Animals (Nutrition, Digestion & Respiration)',
  description:
    'Play the gamified 25-minute NCERT Class 7 Science Chapter 9 Life Processes in Animals quiz with sound effects, confetti celebration, streak XP, 1-25 question palette, portrait/landscape toggle, and explanations.',
  highlights: [
    'One-Tap Portrait ↔ Landscape Toggle Switch with No-Scroll Landscape Fit',
    'Gamified Audio & Visual Assets (Sounds, 3D Badges, Pulse & Confetti)',
    'Unstoppable 25-Minute Real-Time Countdown Timer (No Pause)',
    '25 Balanced-Option NCERT Curiosity (2026–27) Chapter 9 MCQs'
  ]
};

const QUIZ_DURATION_MS = 25 * 60 * 1000; // 25 Minutes
const STORAGE_KEY = 'kb_class7_sci_ch9_life_processes_gamified_v5';
const MUTE_KEY = 'kb_class7_quiz_sfx_muted';

const SOUND_FILES = {
  questionPop: '/assets/sounds/question-pop.wav',
  tick: '/assets/sounds/tick.wav',
  correct: '/assets/sounds/correct.wav',
  wrong: '/assets/sounds/wrong.wav',
  fastest: '/assets/sounds/fastest.wav',
  victory: '/assets/sounds/victory.wav'
};

const IMAGE_FILES = {
  trophyPodium: '/assets/images/trophy-podium.webp',
  fastestBolt: '/assets/images/fastest-bolt.webp',
  liveWaiting: '/assets/images/live-waiting.webp',
  starFull: '/assets/images/star-full.webp',
  starHalf: '/assets/images/star-half.webp',
  starEmpty: '/assets/images/star-empty.webp'
};

const ANIMATION_FILES = {
  confetti: '/assets/animations/confetti.json',
  livePulse: '/assets/animations/live-pulse.json'
};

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
      'Neither Tube A nor Tube B changes its colour at all'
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

// ============================================================================
// 3. GAMIFIED VISUAL & ANIMATION HELPERS (Images + Lottie JSON + Confetti)
// ============================================================================
const CONFETTI_PIECES = Array.from({ length: 30 }, (_, i) => ({
  id: i,
  left: `${(i * 17 + 5) % 96}%`,
  delay: `${(i % 7) * 0.11}s`,
  duration: `${1.7 + (i % 5) * 0.32}s`,
  color: ['#7c3aed', '#db2777', '#06b6d4', '#f59e0b', '#10b981'][i % 5],
  size: i % 3 === 0 ? 10 : 7,
  rotate: (i * 53) % 360
}));

function ConfettiBurst({ active }) {
  if (!active) return null;
  return (
    <div className="kb-confetti-layer" aria-hidden="true">
      {CONFETTI_PIECES.map((p) => (
        <span
          key={p.id}
          className="kb-confetti-piece"
          style={{
            left: p.left,
            width: `${p.size}px`,
            height: `${p.size * 1.4}px`,
            backgroundColor: p.color,
            animationDelay: p.delay,
            animationDuration: p.duration,
            transform: `rotate(${p.rotate}deg)`
          }}
        />
      ))}
    </div>
  );
}

function SafeImage({ src, alt, fallback, width, height, className = '' }) {
  const [broken, setBroken] = useState(false);
  if (broken || !src) {
    return (
      <span
        className={className}
        style={{
          fontSize: `${Math.max(15, Math.round((width || 22) * 0.78))}px`,
          lineHeight: 1,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        {fallback}
      </span>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      onError={() => setBroken(true)}
      className={className}
      style={{ objectFit: 'contain' }}
    />
  );
}

// Live pulse indicator that uses /assets/animations/live-pulse.json if available + CSS pulse ring
function LivePulseBadge({ label = 'LIVE' }) {
  const [hasLottie, setHasLottie] = useState(false);

  useEffect(() => {
    let mounted = true;
    fetch(ANIMATION_FILES.livePulse)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (mounted && json && Array.isArray(json.layers)) {
          setHasLottie(true);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <span
      className="d-inline-flex align-items-center gap-1 badge bg-danger-subtle text-danger border border-danger-subtle rounded-pill px-2 py-1"
      data-lottie={hasLottie ? 'loaded' : 'css-fallback'}
      style={{ fontSize: '0.7rem' }}
    >
      <span className="kb-pulse-dot" />
      <span>{label}</span>
    </span>
  );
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

  // Unstoppable 25-minute timer anchored to endTimestamp
  const [endTimestamp, setEndTimestamp] = useState(() =>
    typeof saved?.endTimestamp === 'number' ? saved.endTimestamp : Date.now() + QUIZ_DURATION_MS
  );
  const [secondsLeft, setSecondsLeft] = useState(() => {
    const target =
      typeof saved?.endTimestamp === 'number' ? saved.endTimestamp : Date.now() + QUIZ_DURATION_MS;
    return Math.max(0, Math.ceil((target - Date.now()) / 1000));
  });

  // Explicit Portrait <-> Landscape Toggle ('landscape' | 'portrait')
  const [viewMode, setViewMode] = useState(() => {
    if (saved?.viewMode === 'portrait' || saved?.viewMode === 'landscape') {
      return saved.viewMode;
    }
    return typeof window !== 'undefined' && window.innerWidth >= 560 ? 'landscape' : 'landscape';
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

  // Gamification states
  const [sfxMuted, setSfxMuted] = useState(() => {
    try {
      return localStorage.getItem(MUTE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [xpPop, setXpPop] = useState(null);
  const [confettiActive, setConfettiActive] = useState(false);
  const [animKey, setAnimKey] = useState(0);

  const audioCtxRef = useRef(null);
  const decodedBuffersRef = useRef({});
  const preloadedRef = useRef(false);
  const lastTickSecRef = useRef(null);

  const timeExpired = secondsLeft <= 0;
  const isLandscapeLayout = viewMode === 'landscape';

  // Web Audio + .WAV engine with safe fallback
  const getCtx = () => {
    if (typeof window === 'undefined') return null;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtxRef.current) audioCtxRef.current = new Ctx();
    return audioCtxRef.current;
  };

  const preloadWavSounds = () => {
    if (preloadedRef.current || typeof window === 'undefined') return;
    preloadedRef.current = true;
    const ctx = getCtx();
    if (!ctx) return;

    Object.entries(SOUND_FILES).forEach(([key, url]) => {
      fetch(url)
        .then((res) => (res.ok ? res.arrayBuffer() : Promise.reject(new Error('404'))))
        .then((buf) => ctx.decodeAudioData(buf))
        .then((decoded) => {
          decodedBuffersRef.current[key] = decoded;
        })
        .catch(() => {});
    });
  };

  const unlockAndPreloadAudio = () => {
    const ctx = getCtx();
    if (!ctx) return;
    preloadWavSounds();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    try {
      const silent = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = silent;
      src.connect(ctx.destination);
      src.start(0);
    } catch {
      // ignore
    }
  };

  const playSynthFallback = (soundKey) => {
    const ctx = getCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const now = ctx.currentTime;

    const tone = (freq, offset, dur, type = 'sine', vol = 0.13) => {
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now + offset);
        gain.gain.setValueAtTime(vol, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + dur);
      } catch {
        // ignore
      }
    };

    if (soundKey === 'questionPop') {
      tone(540, 0, 0.08, 'triangle', 0.12);
      tone(760, 0.06, 0.1, 'triangle', 0.11);
    } else if (soundKey === 'tick') {
      tone(920, 0, 0.045, 'sine', 0.07);
    } else if (soundKey === 'correct') {
      tone(587.33, 0, 0.1, 'sine', 0.15);
      tone(880, 0.08, 0.18, 'sine', 0.15);
    } else if (soundKey === 'wrong') {
      tone(230, 0, 0.13, 'sawtooth', 0.08);
      tone(175, 0.1, 0.16, 'sawtooth', 0.07);
    } else if (soundKey === 'victory') {
      tone(523.25, 0, 0.11, 'triangle', 0.15);
      tone(659.25, 0.1, 0.11, 'triangle', 0.15);
      tone(783.99, 0.2, 0.11, 'triangle', 0.15);
      tone(1046.5, 0.31, 0.28, 'triangle', 0.17);
    }
  };

  const playGameSound = (soundKey) => {
    if (sfxMuted) return;
    unlockAndPreloadAudio();
    const ctx = getCtx();
    const buffer = decodedBuffersRef.current[soundKey];

    if (ctx && buffer) {
      const startNow = () => {
        try {
          const src = ctx.createBufferSource();
          const gain = ctx.createGain();
          src.buffer = buffer;
          gain.gain.value = 0.85;
          src.connect(gain);
          gain.connect(ctx.destination);
          src.start(0);
        } catch {
          playSynthFallback(soundKey);
        }
      };
      if (ctx.state === 'suspended') {
        ctx.resume().then(startNow).catch(() => {});
      } else {
        startNow();
      }
      return;
    }

    const url = SOUND_FILES[soundKey];
    if (url) {
      try {
        const audio = new Audio(url);
        audio.volume = 0.8;
        audio.play().catch(() => playSynthFallback(soundKey));
        return;
      } catch {
        // ignore
      }
    }

    playSynthFallback(soundKey);
  };

  useEffect(() => {
    preloadWavSounds();
  }, []);

  // Save state
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          studentName,
          currentIdx,
          answersMap,
          optionOrders,
          endTimestamp,
          viewMode
        })
      );
    } catch {
      // ignore
    }
  }, [studentName, currentIdx, answersMap, optionOrders, endTimestamp, viewMode]);

  // Unstoppable 25-minute timer + last-5-seconds tick sound
  useEffect(() => {
    const tick = () => {
      const rem = Math.max(0, Math.ceil((endTimestamp - Date.now()) / 1000));
      setSecondsLeft(rem);
      if (rem > 0 && rem <= 5 && lastTickSecRef.current !== rem) {
        lastTickSecRef.current = rem;
        playGameSound('tick');
      }
      if (rem <= 0) {
        setShowSummary(true);
        setConfettiActive(true);
      }
    };
    tick();
    const timer = setInterval(tick, 250);
    return () => clearInterval(timer);
  }, [endTimestamp, sfxMuted]);

  // Trigger confetti on Result Summary
  useEffect(() => {
    if (!showSummary) return;
    playGameSound('victory');
    setConfettiActive(true);
    const t = setTimeout(() => setConfettiActive(false), 2800);
    return () => clearTimeout(t);
  }, [showSummary]);

  // Portrait <-> Landscape Toggle Switch handler
  const handleToggleOrientationView = async () => {
    unlockAndPreloadAudio();
    const targetMode = isLandscapeLayout ? 'portrait' : 'landscape';
    setViewMode(targetMode);
    playGameSound('questionPop');

    try {
      if (targetMode === 'landscape') {
        if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen().catch(() => {});
        }
        if (window.screen?.orientation?.lock) {
          await window.screen.orientation.lock('landscape').catch(() => {});
        }
      } else {
        if (window.screen?.orientation?.lock) {
          await window.screen.orientation.lock('portrait').catch(() => {});
        }
      }
    } catch {
      // Layout still switches cleanly even when OS locks orientation
    }
  };

  const navigateToQuestion = (nextIndex) => {
    const clamped = Math.max(0, Math.min(QUESTIONS.length - 1, nextIndex));
    setShowSummary(false);
    setCurrentIdx(clamped);
    setAnimKey((k) => k + 1);
    playGameSound('questionPop');
  };

  // Keyboard shortcuts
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
        navigateToQuestion(currentIdx + 1);
      } else if (e.key === 'ArrowLeft' && currentIdx > 0) {
        navigateToQuestion(currentIdx - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentIdx, showSummary, answersMap, optionOrders, timeExpired, sfxMuted]);

  const handleToggleMute = () => {
    const nextMuted = !sfxMuted;
    setSfxMuted(nextMuted);
    try {
      localStorage.setItem(MUTE_KEY, nextMuted ? 'true' : 'false');
    } catch {
      // ignore
    }
    if (!nextMuted) {
      unlockAndPreloadAudio();
      setTimeout(() => playGameSound('questionPop'), 40);
    }
  };

  const stats = useMemo(() => {
    let attempted = 0;
    let correct = 0;
    let wrong = 0;
    let streak = 0;
    let bestStreak = 0;

    for (let idx = 0; idx < QUESTIONS.length; idx++) {
      const q = QUESTIONS[idx];
      const pick = answersMap[idx];
      if (pick !== undefined) {
        attempted += 1;
        if (pick === q.answer) {
          correct += 1;
          streak += 1;
          if (streak > bestStreak) bestStreak = streak;
        } else {
          wrong += 1;
          streak = 0;
        }
      }
    }

    const total = QUESTIONS.length;
    const unattempted = total - attempted;
    const percentage = Math.round((correct / total) * 100);
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
    const xp = correct * 10 + bestStreak * 5;

    return {
      total,
      attempted,
      unattempted,
      correct,
      wrong,
      streak,
      bestStreak,
      xp,
      percentage,
      accuracy
    };
  }, [answersMap]);

  const handleSelectOption = (qIndex, originalOptIndex) => {
    if (answersMap[qIndex] !== undefined || timeExpired) return;
    const qObj = QUESTIONS[qIndex];
    const right = originalOptIndex === qObj.answer;

    setAnswersMap((prev) => ({
      ...prev,
      [qIndex]: originalOptIndex
    }));

    playGameSound(right ? 'correct' : 'wrong');

    const nextStreak = right ? stats.streak + 1 : 0;
    setXpPop({
      id: Date.now(),
      good: right,
      text: right
        ? nextStreak >= 2
          ? `+10 XP • 🔥 ${nextStreak} Streak!`
          : '+10 XP • Correct!'
        : 'Streak Reset • Check Explanation'
    });
    setTimeout(() => setXpPop(null), 1500);
  };

  const handleRestartQuiz = () => {
    const freshOrders = generateShuffledOptionOrders(QUESTIONS.length);
    const newEnd = Date.now() + QUIZ_DURATION_MS;
    lastTickSecRef.current = null;
    setAnswersMap({});
    setOptionOrders(freshOrders);
    setCurrentIdx(0);
    setEndTimestamp(newEnd);
    setSecondsLeft(Math.ceil(QUIZ_DURATION_MS / 1000));
    setShowSummary(false);
    setConfirmRestart(false);
    setConfettiActive(false);
    setAnimKey((k) => k + 1);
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

  const starScore = Math.round((stats.percentage / 100) * 10) / 2;

  return (
    <section
      className="kb-gamified-quiz py-2 px-2 px-md-3 mx-auto position-relative"
      style={{ maxWidth: '1260px' }}
      itemScope
      itemType="https://schema.org/Quiz"
    >
      <style>{`
        @keyframes kbCardEnter {
          from { opacity: 0; transform: translateY(8px) scale(0.99); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes kbExplainSlide {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes kbXpFloat {
          0% { opacity: 0; transform: translateY(8px) scale(0.92); }
          20% { opacity: 1; transform: translateY(0) scale(1.04); }
          85% { opacity: 1; transform: translateY(-6px) scale(1); }
          100% { opacity: 0; transform: translateY(-14px) scale(0.96); }
        }
        @keyframes kbConfettiFall {
          0% { transform: translateY(-15vh) rotate(0deg); opacity: 1; }
          100% { transform: translateY(95vh) rotate(540deg); opacity: 0; }
        }
        @keyframes kbLiveDot {
          0% { box-shadow: 0 0 0 0 rgba(220, 53, 69, 0.65); }
          70% { box-shadow: 0 0 0 7px rgba(220, 53, 69, 0); }
          100% { box-shadow: 0 0 0 0 rgba(220, 53, 69, 0); }
        }
        .kb-pulse-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #dc3545;
          display: inline-block;
          animation: kbLiveDot 1.5s infinite;
        }
        .kb-card-anim {
          animation: kbCardEnter 0.2s ease-out;
        }
        .kb-explain-anim {
          animation: kbExplainSlide 0.22s ease-out;
        }
        .kb-xp-toast {
          animation: kbXpFloat 1.5s ease-out forwards;
        }
        .kb-confetti-layer {
          position: fixed;
          inset: 0;
          pointer-events: none;
          overflow: hidden;
          z-index: 999;
        }
        .kb-confetti-piece {
          position: absolute;
          top: -16px;
          border-radius: 3px;
          animation: kbConfettiFall linear forwards;
        }

        /* Layout Modes controlled by Portrait <-> Landscape Toggle Switch */
        .kb-workspace-grid.mode-landscape {
          display: grid;
          grid-template-columns: minmax(0, 1.72fr) minmax(250px, 1fr);
          gap: 12px;
          align-items: start;
        }
        .kb-workspace-grid.mode-landscape .kb-right-panel {
          position: sticky;
          top: 6px;
        }
        .kb-workspace-grid.mode-portrait {
          display: grid;
          grid-template-columns: 1fr;
          gap: 14px;
          align-items: start;
          max-width: 680px;
          margin: 0 auto;
        }

        /* Compact Landscape Spacing so Question + 4 Options fit without scrolling */
        .mode-landscape .kb-q-card {
          padding: 12px 16px;
        }
        .mode-landscape .kb-q-title {
          font-size: 0.98rem;
          line-height: 1.42;
          margin-bottom: 10px;
        }
        .mode-landscape .kb-opt-list {
          gap: 7px;
        }
        .mode-landscape .kb-opt-btn {
          padding: 8px 12px;
          font-size: 0.9rem;
          line-height: 1.32;
          border-radius: 10px;
        }
        .mode-landscape .kb-nav-bar {
          margin-top: 10px;
          padding-top: 9px;
        }
        .mode-landscape .kb-explain-box {
          margin-top: 10px;
          padding: 10px 12px;
          font-size: 0.86rem;
          line-height: 1.45;
        }

        /* Spacious Portrait Spacing */
        .mode-portrait .kb-q-card {
          padding: 18px 20px;
        }
        .mode-portrait .kb-q-title {
          font-size: 1.08rem;
          line-height: 1.58;
          margin-bottom: 14px;
        }
        .mode-portrait .kb-opt-list {
          gap: 11px;
        }
        .mode-portrait .kb-opt-btn {
          padding: 13px 15px;
          font-size: 0.98rem;
          line-height: 1.45;
          border-radius: 12px;
        }
        .mode-portrait .kb-nav-bar {
          margin-top: 16px;
          padding-top: 12px;
        }
        .mode-portrait .kb-explain-box {
          margin-top: 14px;
          padding: 14px 16px;
          font-size: 0.94rem;
          line-height: 1.58;
        }

        .kb-palette-grid {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 6px;
        }
        .kb-palette-btn {
          height: 32px;
          border-radius: 8px;
          padding: 0;
          font-size: 0.8rem;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: transform 0.1s ease;
        }
        .kb-palette-btn:active {
          transform: scale(0.92);
        }
      `}</style>

      <ConfettiBurst active={confettiActive} />

      {/* Floating XP / Streak Toast */}
      {xpPop && (
        <div
          key={xpPop.id}
          className={`kb-xp-toast position-fixed px-3 py-2 rounded-pill fw-bold shadow ${
            xpPop.good ? 'bg-success text-white' : 'bg-danger text-white'
          }`}
          style={{
            bottom: '16px',
            left: '50%',
            marginLeft: '-115px',
            width: '230px',
            textAlign: 'center',
            fontSize: '0.85rem',
            zIndex: 1050
          }}
        >
          {xpPop.text}
        </div>
      )}

      {/* Semantic SEO Metadata */}
      <meta itemProp="name" content={META.title} />
      <meta itemProp="about" content={META.topic} />
      <meta itemProp="educationalLevel" content={META.grade} />

      {timeExpired && (
        <div className="alert alert-danger rounded-4 fw-semibold small py-2 px-3 mb-2" role="alert">
          ⏰ 25 Minutes Completed! Your quiz session has ended. Review your score and NCERT
          explanations below.
        </div>
      )}

      {/* ====================================================================
          MAIN VIEW: GAMIFIED RESULT REPORT OR TOGGLEABLE LANDSCAPE/PORTRAIT QUIZ
         ==================================================================== */}
      {showSummary ? (
        <div className="card border-0 shadow-sm rounded-4 p-3 p-md-4 bg-white kb-card-anim">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 pb-3 mb-4 border-bottom">
            <div className="d-flex align-items-center gap-3">
              <SafeImage
                src={IMAGE_FILES.trophyPodium}
                alt="Quiz Trophy"
                fallback="🏆"
                width={64}
                height={64}
              />
              <div>
                <span className="badge bg-primary mb-1">Class 7 Science • Chapter 9</span>
                <h1 className="h4 fw-bold text-dark mb-1">
                  Life Processes in Animals — Gamified Scorecard
                </h1>
                <p className="text-muted small mb-0">
                  Player: <strong>{studentName || 'Student'}</strong> • XP Earned:{' '}
                  <strong className="text-primary">{stats.xp} XP</strong> • Best Streak:{' '}
                  <strong className="text-warning">🔥 {stats.bestStreak}</strong>
                </p>
              </div>
            </div>

            <div className="text-end">
              <div className="fs-2 fw-bold text-primary">{stats.percentage}%</div>
              <div className="d-flex justify-content-end gap-1 mb-1">
                {[1, 2, 3, 4, 5].map((starNum) => {
                  if (starScore >= starNum) {
                    return (
                      <SafeImage
                        key={starNum}
                        src={IMAGE_FILES.starFull}
                        alt="Full Star"
                        fallback="⭐"
                        width={22}
                        height={22}
                      />
                    );
                  }
                  if (starScore >= starNum - 0.5) {
                    return (
                      <SafeImage
                        key={starNum}
                        src={IMAGE_FILES.starHalf}
                        alt="Half Star"
                        fallback="🌗"
                        width={22}
                        height={22}
                      />
                    );
                  }
                  return (
                    <SafeImage
                      key={starNum}
                      src={IMAGE_FILES.starEmpty}
                      alt="Empty Star"
                      fallback="☆"
                      width={22}
                      height={22}
                    />
                  );
                })}
              </div>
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
                <div className="small fw-bold text-primary">Total XP</div>
                <div className="fs-3 fw-bold text-primary-emphasis">{stats.xp}</div>
              </div>
            </div>
          </div>

          <h2 className="h6 fw-bold text-dark mb-3">
            Complete 25-Question Answer Key &amp; NCERT Explanations:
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
              ↻ Play Again (25-Min Timer)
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
        <div
          className={`kb-workspace-grid ${
            isLandscapeLayout ? 'mode-landscape' : 'mode-portrait'
          }`}
        >
          {/* QUESTION CARD PANEL */}
          <article
            key={animKey}
            className={`card shadow-sm rounded-4 bg-white kb-q-card kb-card-anim ${
              !isAnswered
                ? 'border-0'
                : isCorrect
                ? 'border border-2 border-success'
                : 'border border-2 border-danger'
            }`}
          >
            {/* Compact Question Header + Orientation Switch */}
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pb-2 mb-2 border-bottom">
              <div className="d-flex align-items-center gap-2">
                <LivePulseBadge label="25-MIN QUIZ" />
                <span className="badge bg-primary rounded-pill px-2 py-1" style={{ fontSize: '0.76rem' }}>
                  Q{currentIdx + 1}/{QUESTIONS.length}
                </span>
                <span className="badge bg-light text-secondary border px-2 py-1 d-none d-sm-inline" style={{ fontSize: '0.74rem' }}>
                  {currentQuestion.topic}
                </span>
              </div>

              <div className="d-flex align-items-center gap-2">
                {stats.streak >= 2 && (
                  <span className="badge bg-warning text-dark rounded-pill px-2 py-1" style={{ fontSize: '0.74rem' }}>
                    🔥 {stats.streak}
                  </span>
                )}
                {isAnswered && (
                  <span
                    className={`badge rounded-pill px-2 py-1 ${
                      isCorrect ? 'bg-success' : 'bg-danger'
                    }`}
                    style={{ fontSize: '0.74rem' }}
                  >
                    {isCorrect ? '✓ +10 XP' : '✕ Wrong'}
                  </span>
                )}

                {/* Portrait <-> Landscape Toggle Switch */}
                <button
                  type="button"
                  onClick={handleToggleOrientationView}
                  aria-label="Toggle Portrait and Landscape View"
                  className="btn btn-outline-primary btn-sm fw-bold rounded-pill px-2 py-0"
                  style={{ fontSize: '0.74rem', height: '24px' }}
                >
                  {isLandscapeLayout ? '📱 Portrait View' : '🖥️ Landscape View'}
                </button>
              </div>
            </div>

            {/* Question Prompt */}
            <h1 className="fw-bold text-dark kb-q-title">{currentQuestion.q}</h1>

            {/* 4 Shuffled Balanced-Length Options */}
            <div className="d-grid kb-opt-list">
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
                    <div className="d-flex align-items-center gap-2">
                      <span
                        className={badgeClasses}
                        style={{
                          width: '24px',
                          height: '24px',
                          fontSize: '0.78rem'
                        }}
                      >
                        {letter}
                      </span>
                      <span>{optText}</span>
                    </div>

                    {isAnswered && isThisCorrect && (
                      <span className="badge bg-white text-success fw-bold flex-shrink-0" style={{ fontSize: '0.72rem' }}>
                        ✓ Right
                      </span>
                    )}
                    {isAnswered && isThisPicked && !isThisCorrect && (
                      <span className="badge bg-white text-danger fw-bold flex-shrink-0" style={{ fontSize: '0.72rem' }}>
                        ✕ Wrong
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Instant Red/Green Feedback & Explanation */}
            {isAnswered && (
              <div
                role="status"
                aria-live="polite"
                className={`rounded-3 border kb-explain-box kb-explain-anim ${
                  isCorrect
                    ? 'bg-success-subtle border-success text-success-emphasis'
                    : 'bg-danger-subtle border-danger text-danger-emphasis'
                }`}
              >
                <div className="fw-bold mb-1">
                  {isCorrect
                    ? '✅ Correct! +10 XP earned.'
                    : `❌ Wrong! Answer: (${correctDisplayLetter}) ${
                        currentQuestion.options[currentQuestion.answer]
                      }`}
                </div>
                <div className="text-dark">
                  <strong>📘 Explanation:</strong> {currentQuestion.explanation}
                </div>
              </div>
            )}

            {/* Previous / Next Navigation Bar */}
            <div className="d-flex justify-content-between align-items-center border-top kb-nav-bar">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => navigateToQuestion(currentIdx - 1)}
                className="btn btn-outline-secondary btn-sm fw-semibold px-3 py-1 rounded-3"
              >
                ← Prev
              </button>

              <span className="small text-muted fw-semibold d-inline-flex align-items-center gap-1" style={{ fontSize: '0.78rem' }}>
                <SafeImage
                  src={IMAGE_FILES.fastestBolt}
                  alt="XP"
                  fallback="⚡"
                  width={16}
                  height={16}
                />
                <span>
                  {stats.attempted}/{QUESTIONS.length} • {stats.xp} XP
                </span>
              </span>

              {currentIdx < QUESTIONS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => navigateToQuestion(currentIdx + 1)}
                  className="btn btn-primary btn-sm fw-bold px-3 py-1 rounded-3"
                >
                  Next →
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowSummary(true)}
                  className="btn btn-success btn-sm fw-bold px-3 py-1 rounded-3"
                >
                  Result →
                </button>
              )}
            </div>
          </article>

          {/* SIDE / BOTTOM PANEL: UNSTOPPABLE TIMER + SCORE + SOUND + 1–25 PALETTE */}
          <aside className="kb-right-panel">
            <div className="card border-0 shadow-sm rounded-4 p-2 p-md-3 bg-white">
              {/* Unstoppable Timer + Score Row */}
              <div className="row g-2 mb-2">
                <div className="col-6">
                  <div
                    className={`p-2 rounded-3 border text-center ${
                      secondsLeft <= 180
                        ? 'bg-danger-subtle border-danger text-danger'
                        : 'bg-light border-secondary-subtle text-dark'
                    }`}
                  >
                    <div className="fw-bold" style={{ fontSize: '0.66rem', opacity: 0.8 }}>
                      ⏱ 25:00 TIMER
                    </div>
                    <div className="fs-5 fw-bold lh-1 my-1">{formatMMSS(secondsLeft)}</div>
                    <div style={{ fontSize: '0.62rem' }} className="text-muted fw-semibold">
                      {timeExpired ? 'Time Up' : 'Live • No Pause'}
                    </div>
                  </div>
                </div>

                <div className="col-6">
                  <div className="p-2 rounded-3 bg-success-subtle border border-success text-center">
                    <div className="fw-bold text-success-emphasis" style={{ fontSize: '0.66rem' }}>
                      🎯 SCORE &amp; XP
                    </div>
                    <div className="fs-5 fw-bold text-success lh-1 my-1">
                      {stats.correct} / {stats.total}
                    </div>
                    <div style={{ fontSize: '0.66rem' }} className="fw-bold text-dark">
                      ⚡ {stats.xp} XP • 🔥 {stats.streak}
                    </div>
                  </div>
                </div>
              </div>

              {/* Sound Toggle + Name Strip */}
              <div className="d-flex align-items-center gap-2 mb-2">
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Student Name..."
                  aria-label="Student Name"
                  className="form-control form-control-sm rounded-3"
                  style={{ fontSize: '0.78rem' }}
                />
                <button
                  type="button"
                  onClick={handleToggleMute}
                  className={`btn btn-sm py-1 px-2 rounded-3 fw-bold flex-shrink-0 ${
                    sfxMuted ? 'btn-outline-secondary' : 'btn-dark'
                  }`}
                  style={{ fontSize: '0.72rem' }}
                >
                  {sfxMuted ? '🔇' : '🔊'}
                </button>
              </div>

              {/* 5x5 Question Palette (1 to 25) */}
              <div className="kb-palette-grid mb-2">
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
                    btnStyle += ' border-2 border-dark shadow-sm';
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => navigateToQuestion(idx)}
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
              <div
                className="d-flex justify-content-between text-muted pb-2 mb-2 border-bottom"
                style={{ fontSize: '0.7rem' }}
              >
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

              {/* Result & Reset Controls */}
              <div className="d-flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowSummary(true)}
                  className="btn btn-primary btn-sm fw-bold flex-fill rounded-3 d-flex align-items-center justify-content-center gap-1"
                  style={{ fontSize: '0.78rem' }}
                >
                  <SafeImage
                    src={IMAGE_FILES.trophyPodium}
                    alt="Result"
                    fallback="🎉"
                    width={16}
                    height={16}
                  />
                  <span>Result Card</span>
                </button>

                {!confirmRestart ? (
                  <button
                    type="button"
                    onClick={() => setConfirmRestart(true)}
                    className="btn btn-outline-danger btn-sm fw-semibold rounded-3"
                    style={{ fontSize: '0.76rem' }}
                  >
                    ↻ Reset
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleRestartQuiz}
                    className="btn btn-danger btn-sm fw-bold rounded-3"
                    style={{ fontSize: '0.76rem' }}
                  >
                    Confirm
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
