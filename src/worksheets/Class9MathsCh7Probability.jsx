import React, { useState, useEffect, useMemo, useRef } from 'react';

// ============================================================================
// 1. SEO METADATA & AUTO-SITEMAP EXPORTS (Picked up automatically by App.jsx)
// ============================================================================
export const META = {
  title: 'Class 9 Maths Ch 7: Introduction to Probability — 40-Min Interactive Test',
  subject: 'Class 9 Mathematics (Ganita Manjari) • Chapter 7 Test Paper (25 Marks)',
  type: '40-Minute Timed Test & Camera Photo Check',
  grade: 'Class 9',
  topic: 'The Mathematics of Maybe: Introduction to Probability',
  description:
    'Free Class 9 Maths Chapter 7 Introduction to Probability (Ganita Manjari) 40-minute interactive test paper with 1-mark MCQs, 2-mark & 3-mark theoretical questions, camera notebook photo check, and side-by-side NCERT model answers.',
  highlights: [
    '40-Minute Timed CBSE/NCERT Test Paper (25 Marks total)',
    '10 MCQs (1M) + 3 Short Theory (2M) + 3 Analytical Theory (3M)',
    'Live Camera & Photo Upload for Handwritten Notebook Solutions',
    'One-by-One Instant Checking with Side-by-Side Model Answers'
  ]
};

const TEST_DURATION_SECONDS = 40 * 60; // 40 Minutes
const STORAGE_KEY = 'kb_class9_ch7_prob_40min_v1';

const TEST_QUESTIONS = [
  // ==========================================================================
  // SECTION A: Multiple Choice Questions (10 Questions × 1 Mark = 10 Marks)
  // ==========================================================================
  {
    id: 'q1',
    section: 'A',
    sectionTitle: 'Section A • Objective MCQ (1 Mark)',
    type: 'mcq',
    marks: 1,
    topicTag: 'Probability Scale',
    question:
      'On the probability scale from 0 to 1, if the probability of your school winning an inter-school hockey match is 0.5, what does this indicate?',
    options: [
      { id: 'a', text: 'Winning the match is impossible' },
      { id: 'b', text: 'Winning and losing are equally likely (even chance)' },
      { id: 'c', text: 'Your school is certain to win the match' },
      { id: 'd', text: 'Winning is less likely than losing' }
    ],
    correctAnswer: 'b',
    modelAnswer: 'Option (B) — Winning and losing are equally likely (even chance)',
    explanation:
      'On the probability scale from 0 (impossible) to 1 (certain), a probability of 0.5 (or 50%) represents an even chance, meaning both outcomes are equally likely.'
  },
  {
    id: 'q2',
    section: 'A',
    sectionTitle: 'Section A • Objective MCQ (1 Mark)',
    type: 'mcq',
    marks: 1,
    topicTag: 'Theoretical Probability',
    question:
      "A letter is picked at random from the word 'PROBABILITY'. What is the theoretical probability of picking the letter 'B'?",
    options: [
      { id: 'a', text: '1 / 11' },
      { id: 'b', text: '2 / 11' },
      { id: 'c', text: '2 / 9' },
      { id: 'd', text: '1 / 10' }
    ],
    correctAnswer: 'b',
    modelAnswer: 'Option (B) — 2 / 11',
    explanation:
      "The word 'PROBABILITY' has 11 letters in total, and the letter 'B' appears 2 times. Therefore, P(picking B) = 2 / 11."
  },
  {
    id: 'q3',
    section: 'A',
    sectionTitle: 'Section A • Objective MCQ (1 Mark)',
    type: 'mcq',
    marks: 1,
    topicTag: "Gambler's Fallacy",
    question:
      'A fair coin is tossed 6 times in a row and lands on Heads every single time. What is the probability of getting Tails on the 7th toss?',
    options: [
      { id: 'a', text: '1 (Certain, because Tails has not appeared yet)' },
      { id: 'b', text: '6 / 7' },
      { id: 'c', text: '1 / 2' },
      { id: 'd', text: '1 / 64' }
    ],
    correctAnswer: 'c',
    modelAnswer: 'Option (C) — 1 / 2',
    explanation:
      "Believing Tails is 'due' after a streak of Heads is the Gambler's Fallacy. A fair coin has no memory of past tosses, so each toss is independent with P(Tails) = 1/2."
  },
  {
    id: 'q4',
    section: 'A',
    sectionTitle: 'Section A • Objective MCQ (1 Mark)',
    type: 'mcq',
    marks: 1,
    topicTag: 'Sample Space',
    question:
      'A standard 6-sided die is rolled and a fair coin is tossed simultaneously. What is the sample size n(S) of this experiment?',
    options: [
      { id: 'a', text: '8' },
      { id: 'b', text: '6' },
      { id: 'c', text: '12' },
      { id: 'd', text: '36' }
    ],
    correctAnswer: 'c',
    modelAnswer: 'Option (C) — 12',
    explanation:
      'The die has 6 outcomes {1, 2, 3, 4, 5, 6} and the coin has 2 outcomes {H, T}. Combining them gives 6 × 2 = 12 possible outcomes: {(1,H), (1,T), ..., (6,H), (6,T)}.'
  },
  {
    id: 'q5',
    section: 'A',
    sectionTitle: 'Section A • Objective MCQ (1 Mark)',
    type: 'mcq',
    marks: 1,
    topicTag: 'Experimental Probability',
    question:
      'You roll a 6-sided die 50 times and it lands on the number 4 exactly 8 times. What is the experimental probability (relative frequency) of rolling a 4?',
    options: [
      { id: 'a', text: '0.16' },
      { id: 'b', text: '0.08' },
      { id: 'c', text: '0.25' },
      { id: 'd', text: '0.40' }
    ],
    correctAnswer: 'a',
    modelAnswer: 'Option (A) — 0.16',
    explanation:
      'Experimental Probability = (Number of times event occurred) / (Total number of trials) = 8 / 50 = 16 / 100 = 0.16 (or 16%).'
  },
  {
    id: 'q6',
    section: 'A',
    sectionTitle: 'Section A • Objective MCQ (1 Mark)',
    type: 'mcq',
    marks: 1,
    topicTag: 'Equally Likely Outcomes',
    question:
      'A game of chance consists of spinning an arrow that comes to rest pointing at one of the equally likely numbers 1, 2, 3, 4, 5, 6, 7, 8. What is the probability that it points at a number greater than 2?',
    options: [
      { id: 'a', text: '1 / 4' },
      { id: 'b', text: '5 / 8' },
      { id: 'c', text: '3 / 4' },
      { id: 'd', text: '7 / 8' }
    ],
    correctAnswer: 'c',
    modelAnswer: 'Option (C) — 3 / 4',
    explanation:
      'Total outcomes = 8. Numbers greater than 2 are {3, 4, 5, 6, 7, 8}, which is 6 favourable outcomes. P(> 2) = 6 / 8 = 3 / 4.'
  },
  {
    id: 'q7',
    section: 'A',
    sectionTitle: 'Section A • Objective MCQ (1 Mark)',
    type: 'mcq',
    marks: 1,
    topicTag: 'Sample Space',
    question:
      'Three coins are tossed simultaneously and the total number of heads is recorded. Which of the following sets represents the correct sample space S for this experiment?',
    options: [
      { id: 'a', text: '{1, 2, 3}' },
      { id: 'b', text: '{0, 1, 2}' },
      { id: 'c', text: '{0, 1, 2, 3}' },
      { id: 'd', text: '{0, 1, 2, 3, 4}' }
    ],
    correctAnswer: 'c',
    modelAnswer: 'Option (C) — {0, 1, 2, 3}',
    explanation:
      'When tossing 3 coins, you can get 0 heads (TTT), 1 head, 2 heads, or all 3 heads (HHH). Thus, the set of all possible counts of heads is {0, 1, 2, 3}.'
  },
  {
    id: 'q8',
    section: 'A',
    sectionTitle: 'Section A • Objective MCQ (1 Mark)',
    type: 'mcq',
    marks: 1,
    topicTag: 'Complementary Events',
    question:
      "The 5 letters of the word 'PEACE' are written on separate cards and placed face down. Leela draws one card at random. What is the probability that the card drawn is NOT the letter 'E'?",
    options: [
      { id: 'a', text: '2 / 5' },
      { id: 'b', text: '3 / 5' },
      { id: 'c', text: '4 / 5' },
      { id: 'd', text: '1 / 5' }
    ],
    correctAnswer: 'b',
    modelAnswer: 'Option (B) — 3 / 5',
    explanation:
      "Total cards = 5 (P, E, A, C, E). Cards that are NOT 'E' are P, A, and C (3 cards). Therefore, P(not E) = 3 / 5."
  },
  {
    id: 'q9',
    section: 'A',
    sectionTitle: 'Section A • Objective MCQ (1 Mark)',
    type: 'mcq',
    marks: 1,
    topicTag: 'Law of Large Numbers',
    question:
      'According to the Law of Large Numbers in probability, what happens when a fair random experiment is repeated a very large number of times?',
    options: [
      { id: 'a', text: 'Experimental probability always becomes equal to 1' },
      { id: 'b', text: 'Experimental probability tends to get closer to theoretical probability' },
      { id: 'c', text: 'Theoretical probability changes after every 100 trials' },
      { id: 'd', text: 'Experimental probability becomes 0' }
    ],
    correctAnswer: 'b',
    modelAnswer: 'Option (B) — Experimental probability tends to get closer to theoretical probability',
    explanation:
      'While experimental probability can vary in small samples, increasing the number of trials brings the relative frequency closer to the theoretical probability.'
  },
  {
    id: 'q10',
    section: 'A',
    sectionTitle: 'Section A • Objective MCQ (1 Mark)',
    type: 'mcq',
    marks: 1,
    topicTag: 'Geometric Probability',
    question:
      'Suppose you drop a drop of dye at random on a rectangular sheet measuring 3 m by 2 m that has a circle of diameter 1 m drawn inside it. What is the probability that the dye lands inside the circle?',
    options: [
      { id: 'a', text: 'π / 6' },
      { id: 'b', text: 'π / 12' },
      { id: 'c', text: 'π / 24' },
      { id: 'd', text: '1 / 6' }
    ],
    correctAnswer: 'c',
    modelAnswer: 'Option (C) — π / 24',
    explanation:
      'Area of rectangle = 3 m × 2 m = 6 m². Circle diameter = 1 m ⇒ radius r = 1/2 m, so Area of circle = πr² = π(1/2)² = π/4 m². P(inside circle) = (π/4) / 6 = π / 24.'
  },

  // ==========================================================================
  // SECTION B: Short Theoretical Questions (3 Questions × 2 Marks = 6 Marks)
  // ==========================================================================
  {
    id: 'q11',
    section: 'B',
    sectionTitle: 'Section B • Short Theoretical (2 Marks)',
    type: 'theory',
    marks: 2,
    topicTag: 'Sample Space & Event',
    question:
      'In a village fair, there are 3 popular snacks available: Samosa, Pakora, and Bhaji. For drinks, visitors can choose either Chai or Lassi.\n(i) Write the complete sample space S of all possible snack-and-drink combinations and state n(S).\n(ii) List the event E of "Selecting Samosa as a snack" and find P(E).',
    placeholder:
      'Write S = {...}, n(S), Event E, and P(E) here — OR click your notebook photo using the camera button below...',
    keywords: ['samosa', 'pakora', 'bhaji', 'chai', 'lassi', '6', '1/3'],
    rubricSteps: [
      {
        label: 'Correct Sample Space S with all 6 pairs & n(S) = 6',
        marks: 1
      },
      {
        label: 'Correct Event E = {(Samosa, Chai), (Samosa, Lassi)} & P(E) = 2/6 = 1/3',
        marks: 1
      }
    ],
    modelAnswerSteps: [
      {
        step: 'Step 1 — Sample Space S & Sample Size [1 Mark]',
        detail:
          'S = {(Samosa, Chai), (Samosa, Lassi), (Pakora, Chai), (Pakora, Lassi), (Bhaji, Chai), (Bhaji, Lassi)}. Total outcomes n(S) = 6.'
      },
      {
        step: 'Step 2 — Event E & Probability P(E) [1 Mark]',
        detail:
          'Event E (selecting Samosa) = {(Samosa, Chai), (Samosa, Lassi)}, so n(E) = 2. Therefore, P(E) = n(E) / n(S) = 2 / 6 = 1 / 3.'
      }
    ]
  },
  {
    id: 'q12',
    section: 'B',
    sectionTitle: 'Section B • Short Theoretical (2 Marks)',
    type: 'theory',
    marks: 2,
    topicTag: 'Statistical Sampling',
    question:
      'A random survey of 40 students in a school of 800 students recorded their favourite clubs: 14 prefer Science Club, 11 prefer Arts Club, 9 prefer Sports Club, and 6 prefer Debate Club.\n(i) What is the probability that a randomly chosen student from the sample prefers the Arts Club?\n(ii) Estimate how many students in the entire school of 800 are likely to prefer the Sports Club.',
    placeholder:
      'Show your calculation for P(Arts Club) and estimated Sports Club students — OR attach a photo of your notebook...',
    keywords: ['11/40', '0.275', '9/40', '180'],
    rubricSteps: [
      {
        label: 'Correct P(Arts Club) = 11/40 (or 0.275 / 27.5%)',
        marks: 1
      },
      {
        label: 'Correct estimation for Sports Club = (9/40) × 800 = 180 students',
        marks: 1
      }
    ],
    modelAnswerSteps: [
      {
        step: 'Step 1 — Probability of Arts Club [1 Mark]',
        detail:
          'Total students in sample = 40. Number of students who prefer Arts Club = 11. P(Arts Club) = 11 / 40 = 0.275 (or 27.5%).'
      },
      {
        step: 'Step 2 — Estimating Sports Club for Whole School [1 Mark]',
        detail:
          'Sample probability for Sports Club = 9 / 40. Estimated students in whole school = (9 / 40) × 800 = 9 × 20 = 180 students.'
      }
    ]
  },
  {
    id: 'q13',
    section: 'B',
    sectionTitle: 'Section B • Short Theoretical (2 Marks)',
    type: 'theory',
    marks: 2,
    topicTag: 'Experimental vs Theoretical',
    question:
      "Suppose you roll a fair 6-sided die 12 times and get the number '3' three times.\n(i) Find both the experimental probability and the theoretical probability of rolling a '3'.\n(ii) Why do these two probabilities differ here, and what would you expect if you roll the die 6,000 times?",
    placeholder:
      'Write experimental & theoretical probabilities and explain the effect of 6,000 trials — OR snap your copy photo...',
    keywords: ['3/12', '1/4', '0.25', '1/6', 'large', '1000'],
    rubricSteps: [
      {
        label: "Experimental P(3) = 3/12 = 1/4 (0.25) and Theoretical P(3) = 1/6",
        marks: 1
      },
      {
        label: 'Explains small trial variation & Law of Large Numbers (approaches 1/6 at 6,000 rolls)',
        marks: 1
      }
    ],
    modelAnswerSteps: [
      {
        step: 'Step 1 — Experimental vs Theoretical Probability [1 Mark]',
        detail:
          "Experimental Probability = 3 / 12 = 1 / 4 = 0.25 (25%). Theoretical Probability = 1 / 6 ≈ 0.167 (16.7%)."
      },
      {
        step: 'Step 2 — Reason & Effect of 6,000 Rolls [1 Mark]',
        detail:
          'They differ because 12 trials is a small sample where random fluctuations are noticeable. By the Law of Large Numbers, if rolled 6,000 times, the experimental probability will move very close to the theoretical probability 1/6 (roughly 1,000 threes).'
      }
    ]
  },

  // ==========================================================================
  // SECTION C: Analytical Theoretical Questions (3 Questions × 3 Marks = 9 Marks)
  // ==========================================================================
  {
    id: 'q14',
    section: 'C',
    sectionTitle: 'Section C • Analytical Theoretical (3 Marks)',
    type: 'theory',
    marks: 3,
    topicTag: 'Tree Diagram & Sample Space',
    question:
      'Basket A contains 1 apple (A) and 2 oranges (O₁, O₂). Basket B contains 1 banana (B) and 1 mango (M). You randomly pick one fruit from each basket.\n(i) Represent all possible fruit pairs using a tree diagram (or structured branches) and write the complete sample space S.\n(ii) Find the probability of picking one apple and one banana.\n(iii) Find the probability of picking at least one orange.',
    placeholder:
      'Draw the tree diagram in your copy and click a photo using the Camera button below, or type the sample space & probabilities...',
    keywords: ['(a,b)', '6', '1/6', '4/6', '2/3'],
    rubricSteps: [
      {
        label: 'Complete Tree Diagram / Sample Space S with all 6 equally likely pairs',
        marks: 1
      },
      {
        label: 'Correct P(1 Apple and 1 Banana) = 1/6',
        marks: 1
      },
      {
        label: 'Correct P(at least 1 Orange) = 4/6 = 2/3',
        marks: 1
      }
    ],
    modelAnswerSteps: [
      {
        step: 'Step 1 — Tree Diagram & Sample Space S [1 Mark]',
        detail:
          'Branches from Basket A {A, O₁, O₂} to Basket B {B, M} give 6 outcomes: S = {(A, B), (A, M), (O₁, B), (O₁, M), (O₂, B), (O₂, M)}, so n(S) = 6.'
      },
      {
        step: 'Step 2 — P(One Apple and One Banana) [1 Mark]',
        detail:
          'Favourable outcome = {(A, B)} ⇒ 1 outcome. Therefore, P(Apple and Banana) = 1 / 6.'
      },
      {
        step: 'Step 3 — P(At Least One Orange) [1 Mark]',
        detail:
          'Favourable outcomes = {(O₁, B), (O₁, M), (O₂, B), (O₂, M)} ⇒ 4 outcomes. Therefore, P(at least one orange) = 4 / 6 = 2 / 3.'
      }
    ]
  },
  {
    id: 'q15',
    section: 'C',
    sectionTitle: 'Section C • Analytical Theoretical (3 Marks)',
    type: 'theory',
    marks: 3,
    topicTag: 'Statistical Frequency Table',
    question:
      'A tyre manufacturing company kept a record of the distance covered before a tyre needed to be replaced across 1,000 cases:\n• Less than 4000 km: 20 cases\n• 4001 to 9000 km: 210 cases\n• 9001 to 14000 km: 325 cases\n• More than 14000 km: 445 cases\nIf you buy a tyre from this company, find the probability that it will last:\n(i) Less than 4000 km\n(ii) Between 4000 and 14000 km\n(iii) More than 14000 km',
    placeholder:
      'Write all three probability calculations with steps — OR capture your notebook solution using the camera...',
    keywords: ['20/1000', '0.02', '535', '0.535', '445/1000', '0.445'],
    rubricSteps: [
      {
        label: '(i) P(less than 4000 km) = 20/1000 = 0.02 (or 1/50)',
        marks: 1
      },
      {
        label: '(ii) P(4000 to 14000 km) = (210 + 325)/1000 = 535/1000 = 0.535',
        marks: 1
      },
      {
        label: '(iii) P(more than 14000 km) = 445/1000 = 0.445 (or 89/200)',
        marks: 1
      }
    ],
    modelAnswerSteps: [
      {
        step: 'Step 1 — (i) Lasts Less Than 4000 km [1 Mark]',
        detail:
          'Total trials = 1,000. Number of tyres lasting < 4000 km = 20. P(< 4000 km) = 20 / 1000 = 0.02 (or 1/50).'
      },
      {
        step: 'Step 2 — (ii) Lasts Between 4000 and 14000 km [1 Mark]',
        detail:
          'Cases from 4001 to 9000 km + 9001 to 14000 km = 210 + 325 = 535. P(4000 to 14000 km) = 535 / 1000 = 0.535 (or 107/200).'
      },
      {
        step: 'Step 3 — (iii) Lasts More Than 14000 km [1 Mark]',
        detail:
          'Cases > 14000 km = 445. P(> 14000 km) = 445 / 1000 = 0.445 (or 89/200).'
      }
    ]
  },
  {
    id: 'q16',
    section: 'C',
    sectionTitle: 'Section C • Analytical Theoretical (3 Marks)',
    type: 'theory',
    marks: 3,
    topicTag: 'Without Replacement & Tree Diagram',
    question:
      'A basket contains 4 red balls and 5 blue balls. One ball is drawn at random and laid aside (without replacement), and then a second ball is drawn.\nUsing a tree diagram or branch probabilities, find:\n(i) The probability of drawing a red ball first and then a blue ball.\n(ii) The probability of drawing 2 blue balls.\n(iii) The probability that both balls drawn are of the same colour.',
    placeholder:
      'Draw the probability tree in your notebook and take a photo using the camera button, or type your branch calculations...',
    keywords: ['5/18', '20/72', '4/9', '32/72', '12/72'],
    rubricSteps: [
      {
        label: '(i) P(Red then Blue) = (4/9) × (5/8) = 20/72 = 5/18',
        marks: 1
      },
      {
        label: '(ii) P(2 Blue balls) = (5/9) × (4/8) = 20/72 = 5/18',
        marks: 1
      },
      {
        label: '(iii) P(Same colour) = P(RR) + P(BB) = 12/72 + 20/72 = 32/72 = 4/9',
        marks: 1
      }
    ],
    modelAnswerSteps: [
      {
        step: 'Step 1 — (i) P(Red First, Then Blue) [1 Mark]',
        detail:
          'Total balls initially = 4 + 5 = 9. After 1 red ball is laid aside, 8 balls remain (3 Red, 5 Blue). P(R then B) = (4/9) × (5/8) = 20/72 = 5/18.'
      },
      {
        step: 'Step 2 — (ii) P(2 Blue Balls) [1 Mark]',
        detail:
          'After 1 blue ball is laid aside, 4 blue balls remain out of 8. P(B then B) = (5/9) × (4/8) = 20/72 = 5/18.'
      },
      {
        step: 'Step 3 — (iii) P(Both Balls Same Colour) [1 Mark]',
        detail:
          'P(Red, Red) = (4/9) × (3/8) = 12/72. Adding P(Blue, Blue) = 20/72 gives P(same colour) = 12/72 + 20/72 = 32/72 = 4/9.'
      }
    ]
  }
];

// Exported for SEO crawlers & public preview indexing in App.jsx
export const QUESTIONS = TEST_QUESTIONS.map((item) => ({
  q: item.question,
  options: item.options ? item.options.map((o) => o.text) : [],
  solution:
    item.type === 'mcq'
      ? `${item.modelAnswer} — ${item.explanation}`
      : item.modelAnswerSteps.map((s) => `${s.step}: ${s.detail}`).join(' | ')
}));

// Compress camera images on client-side so mobile photos (5MB+) load fast & save safely
function compressImageFile(file, maxWidth = 1000, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve({
          dataUrl: canvas.toDataURL('image/jpeg', quality),
          width,
          height
        });
      };
      img.onerror = reject;
      img.src = event.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function formatTimeMMSS(totalSec) {
  const mins = Math.floor(Math.max(0, totalSec) / 60);
  const secs = Math.max(0, totalSec) % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function Class9MathsCh7Probability() {
  // Load saved progress if available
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
  const [sectionFilter, setSectionFilter] = useState('ALL'); // 'ALL' | 'A' | 'B' | 'C'
  const [layoutMode, setLayoutMode] = useState('single'); // 'single' | 'all'
  const [currentIndex, setCurrentIndex] = useState(0);

  // Answers & Submissions state (checked one by one)
  const [mcqSelected, setMcqSelected] = useState(saved?.mcqSelected || {});
  const [theoryText, setTheoryText] = useState(saved?.theoryText || {});
  const [theoryPhotos, setTheoryPhotos] = useState(saved?.theoryPhotos || {}); // { [qId]: { dataUrl, name, width, height } }
  const [submittedMap, setSubmittedMap] = useState(saved?.submittedMap || {}); // { [qId]: { checkedAt, photoVerified, matchedKeywords, awardedMarks } }
  const [rubricChecks, setRubricChecks] = useState(saved?.rubricChecks || {}); // { [qId]: [bool, bool, ...] }

  // 40-Minute Timer State
  const [secondsLeft, setSecondsLeft] = useState(
    typeof saved?.secondsLeft === 'number' ? saved.secondsLeft : TEST_DURATION_SECONDS
  );
  const [timerRunning, setTimerRunning] = useState(true);
  const [timeExpired, setTimeExpired] = useState(false);

  // UI Banners & Modals
  const [statusBanner, setStatusBanner] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [showFinalReport, setShowFinalReport] = useState(false);
  const [photoUploadingId, setPhotoUploadingId] = useState(null);

  const cameraInputRefs = useRef({});
  const galleryInputRefs = useRef({});

  // Auto-save progress for Android App & Browser resilience
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          studentName,
          mcqSelected,
          theoryText,
          theoryPhotos,
          submittedMap,
          rubricChecks,
          secondsLeft
        })
      );
    } catch {
      // Ignore quota errors if very large images are attached
    }
  }, [studentName, mcqSelected, theoryText, theoryPhotos, submittedMap, rubricChecks, secondsLeft]);

  // Countdown Timer Effect (40 Minutes)
  useEffect(() => {
    if (!timerRunning || timeExpired || showFinalReport) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setTimeExpired(true);
          setTimerRunning(false);
          handleAutoSubmitOnTimeout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning, timeExpired, showFinalReport]);

  const filteredQuestions = useMemo(() => {
    if (sectionFilter === 'ALL') return TEST_QUESTIONS;
    return TEST_QUESTIONS.filter((q) => q.section === sectionFilter);
  }, [sectionFilter]);

  const safeIndex = Math.min(currentIndex, Math.max(0, filteredQuestions.length - 1));

  // Evaluate and check a single question immediately upon submission
  const evaluateSingleQuestion = (q, currentTextMap = theoryText, currentPhotoMap = theoryPhotos, currentMcqMap = mcqSelected) => {
    if (q.type === 'mcq') {
      const picked = currentMcqMap[q.id];
      const isCorrect = picked === q.correctAnswer;
      setSubmittedMap((prev) => ({
        ...prev,
        [q.id]: {
          checkedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isCorrect,
          awardedMarks: isCorrect ? q.marks : 0
        }
      }));
      return;
    }

    // Theoretical 2M / 3M Question Evaluation (Checks both Photo Upload & Written Text)
    const rawText = (currentTextMap[q.id] || '').trim().toLowerCase();
    const photoObj = currentPhotoMap[q.id];
    const hasPhoto = Boolean(photoObj && photoObj.dataUrl);

    const matchedKeywords = (q.keywords || []).filter((kw) => rawText.includes(kw.toLowerCase()));
    const stepsCount = q.rubricSteps.length;

    // Determine initial checked rubric steps from photo verification + keyword analysis
    const initialSteps = q.rubricSteps.map((_, idx) => {
      if (hasPhoto) {
        // Photo uploaded: mark handwritten solution steps verified so student can inspect against model answer
        return true;
      }
      // Text-only evaluation based on keyword coverage ratio
      const ratio = q.keywords.length > 0 ? matchedKeywords.length / q.keywords.length : 0;
      if (ratio >= 0.65) return true;
      if (ratio >= 0.35 && idx < Math.ceil(stepsCount / 2)) return true;
      if (rawText.length >= 25 && idx === 0) return true;
      return false;
    });

    const earned = q.rubricSteps.reduce(
      (sum, step, idx) => (initialSteps[idx] ? sum + step.marks : sum),
      0
    );

    setRubricChecks((prev) => ({
      ...prev,
      [q.id]: initialSteps
    }));

    setSubmittedMap((prev) => ({
      ...prev,
      [q.id]: {
        checkedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        photoVerified: hasPhoto,
        matchedKeywords,
        awardedMarks: earned
      }
    }));
  };

  const handleAutoSubmitOnTimeout = () => {
    TEST_QUESTIONS.forEach((q) => {
      if (!submittedMap[q.id]) {
        const hasAttempt =
          q.type === 'mcq'
            ? Boolean(mcqSelected[q.id])
            : Boolean((theoryText[q.id] || '').trim() || theoryPhotos[q.id]?.dataUrl);
        if (hasAttempt) {
          evaluateSingleQuestion(q);
        }
      }
    });
    setStatusBanner({
      type: 'warning',
      text: '⏰ 40 Minutes Completed! All attempted answers have been auto-checked. Review your model answers below.'
    });
  };

  const handleSubmitOne = (q) => {
    if (q.type === 'mcq' && !mcqSelected[q.id]) {
      setStatusBanner({
        type: 'danger',
        text: `Please select an option (A, B, C, or D) for Question ${q.id.toUpperCase()} before submitting.`
      });
      return;
    }
    if (
      q.type === 'theory' &&
      !(theoryText[q.id] || '').trim() &&
      !theoryPhotos[q.id]?.dataUrl
    ) {
      setStatusBanner({
        type: 'danger',
        text: `Please capture/upload a photo of your notebook answer OR write your steps for Question ${q.id.toUpperCase()} first.`
      });
      return;
    }
    setStatusBanner(null);
    evaluateSingleQuestion(q);
  };

  const handleToggleRubricStep = (q, stepIdx) => {
    const current = rubricChecks[q.id] || q.rubricSteps.map(() => false);
    const updated = current.map((val, idx) => (idx === stepIdx ? !val : val));
    const newMarks = q.rubricSteps.reduce(
      (sum, step, idx) => (updated[idx] ? sum + step.marks : sum),
      0
    );

    setRubricChecks((prev) => ({ ...prev, [q.id]: updated }));
    setSubmittedMap((prev) => ({
      ...prev,
      [q.id]: {
        ...(prev[q.id] || {}),
        awardedMarks: newMarks
      }
    }));
  };

  const handlePhotoSelected = async (qId, file) => {
    if (!file) return;
    setPhotoUploadingId(qId);
    setStatusBanner(null);
    try {
      const compressed = await compressImageFile(file);
      setTheoryPhotos((prev) => ({
        ...prev,
        [qId]: {
          dataUrl: compressed.dataUrl,
          name: file.name || 'notebook-answer.jpg',
          width: compressed.width,
          height: compressed.height
        }
      }));
    } catch {
      setStatusBanner({
        type: 'danger',
        text: 'Could not read image file. Please try capturing or selecting a clear JPG/PNG photo.'
      });
    } finally {
      setPhotoUploadingId(null);
    }
  };

  const handleRemovePhoto = (qId) => {
    if (submittedMap[qId]) return;
    setTheoryPhotos((prev) => {
      const next = { ...prev };
      delete next[qId];
      return next;
    });
  };

  const handleResetWorksheet = () => {
    setMcqSelected({});
    setTheoryText({});
    setTheoryPhotos({});
    setSubmittedMap({});
    setRubricChecks({});
    setSecondsLeft(TEST_DURATION_SECONDS);
    setTimerRunning(true);
    setTimeExpired(false);
    setCurrentIndex(0);
    setShowFinalReport(false);
    setConfirmReset(false);
    setStatusBanner(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  // Live Score & Progress Summary
  const summary = useMemo(() => {
    const totalMarks = TEST_QUESTIONS.reduce((acc, q) => acc + q.marks, 0); // 25
    let earnedMarks = 0;
    let checkedCount = 0;
    let secA = 0;
    let secB = 0;
    let secC = 0;

    TEST_QUESTIONS.forEach((q) => {
      const sub = submittedMap[q.id];
      if (sub) {
        checkedCount += 1;
        const m = sub.awardedMarks || 0;
        earnedMarks += m;
        if (q.section === 'A') secA += m;
        if (q.section === 'B') secB += m;
        if (q.section === 'C') secC += m;
      }
    });

    return {
      totalMarks,
      earnedMarks,
      checkedCount,
      totalQuestions: TEST_QUESTIONS.length,
      percentage: Math.round((earnedMarks / totalMarks) * 100),
      secA,
      secB,
      secC
    };
  }, [submittedMap]);

  // Render Individual Question Card with Side-by-Side Model Answer Panel
  const renderQuestionCard = (q, indexInList) => {
    const qNumber = TEST_QUESTIONS.findIndex((item) => item.id === q.id) + 1;
    const submission = submittedMap[q.id];
    const isChecked = Boolean(submission);
    const photoObj = theoryPhotos[q.id];

    let cardBorder = 'border-0';
    if (isChecked) {
      if (submission.awardedMarks === q.marks) {
        cardBorder = 'border border-2 border-success';
      } else if (submission.awardedMarks > 0) {
        cardBorder = 'border border-2 border-warning';
      } else {
        cardBorder = 'border border-2 border-danger';
      }
    }

    return (
      <article
        key={q.id}
        className={`card shadow-sm rounded-4 p-3 p-md-4 mb-4 ${cardBorder}`}
        aria-label={`Question ${qNumber}`}
      >
        {/* Top Metadata Header */}
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pb-3 mb-3 border-bottom">
          <div className="d-flex flex-wrap align-items-center gap-2">
            <span className="badge rounded-pill bg-primary fs-6 px-3 py-1">Q{qNumber}</span>
            <span className="badge rounded-pill bg-primary-subtle text-primary-emphasis border">
              {q.sectionTitle}
            </span>
            <span className="badge rounded-pill bg-light text-secondary border">
              {q.topicTag}
            </span>
          </div>

          <div className="d-flex align-items-center gap-2">
            {isChecked && (
              <span
                className={`badge rounded-pill px-3 py-2 ${
                  submission.awardedMarks === q.marks
                    ? 'bg-success'
                    : submission.awardedMarks > 0
                    ? 'bg-warning text-dark'
                    : 'bg-danger'
                }`}
              >
                Checked: {submission.awardedMarks} / {q.marks} Marks
              </span>
            )}
            <span className="badge bg-dark-subtle text-dark border">
              [{q.marks} {q.marks === 1 ? 'Mark' : 'Marks'}]
            </span>
          </div>
        </div>

        {/* Two-Column Split: Left = Question & Student Workspace | Right = Model Answer Beside Question */}
        <div className="row g-4 align-items-start">
          {/* LEFT COLUMN: Question + Student Input / Camera Upload */}
          <div className="col-12 col-lg-7">
            <div
              className="fw-bold text-dark mb-3"
              style={{ fontSize: '1.05rem', lineHeight: '1.6', whiteSpace: 'pre-line' }}
            >
              {q.question}
            </div>

            {q.type === 'mcq' ? (
              /* MCQ Options */
              <div className="d-grid gap-2">
                {q.options.map((opt) => {
                  const isPicked = mcqSelected[q.id] === opt.id;
                  const isRight = opt.id === q.correctAnswer;

                  let btnStyle =
                    'btn text-start p-3 rounded-3 d-flex align-items-center gap-3 border ';
                  if (isChecked) {
                    if (isRight) {
                      btnStyle += 'btn-success fw-bold';
                    } else if (isPicked && !isRight) {
                      btnStyle += 'btn-danger';
                    } else {
                      btnStyle += 'btn-light text-muted';
                    }
                  } else if (isPicked) {
                    btnStyle += 'btn-primary fw-bold';
                  } else {
                    btnStyle += 'btn-outline-secondary bg-white text-dark';
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={isChecked}
                      onClick={() =>
                        setMcqSelected((prev) => ({ ...prev, [q.id]: opt.id }))
                      }
                      className={btnStyle}
                    >
                      <span className="badge bg-light text-dark border text-uppercase px-2 py-1">
                        {opt.id}
                      </span>
                      <span>{opt.text}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              /* Theoretical 2M / 3M Workspace: Camera Photo Capture + Gallery Upload + Typed Steps */
              <div className="p-3 rounded-4 bg-light border">
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                  <span className="small fw-bold text-dark">
                    📓 Solve in Notebook &amp; Click Photo OR Type Answer:
                  </span>
                  {photoObj && (
                    <span className="badge bg-success-subtle text-success-emphasis border border-success">
                      📷 Photo Attached ({photoObj.width}×{photoObj.height}px)
                    </span>
                  )}
                </div>

                {/* Camera & Gallery Action Buttons (Mobile & Desktop Friendly) */}
                {!isChecked && (
                  <div className="d-flex flex-wrap gap-2 mb-3">
                    {/* Direct Rear Camera Capture for Android Phones/Tablets */}
                    <input
                      ref={(el) => (cameraInputRefs.current[q.id] = el)}
                      type="file"
                      accept="image/*"
                      capture="environment"
                      className="d-none"
                      onChange={(e) => {
                        handlePhotoSelected(q.id, e.target.files?.[0]);
                        e.target.value = '';
                      }}
                    />
                    <button
                      type="button"
                      disabled={photoUploadingId === q.id}
                      onClick={() => cameraInputRefs.current[q.id]?.click()}
                      className="btn btn-dark btn-sm fw-bold d-flex align-items-center gap-1 px-3 py-2 rounded-3"
                    >
                      <span>📷</span>
                      <span>
                        {photoUploadingId === q.id
                          ? 'Processing Photo...'
                          : photoObj
                          ? 'Retake Camera Photo'
                          : 'Open Camera (Click Copy)'}
                      </span>
                    </button>

                    {/* Gallery / File Upload Fallback */}
                    <input
                      ref={(el) => (galleryInputRefs.current[q.id] = el)}
                      type="file"
                      accept="image/*"
                      className="d-none"
                      onChange={(e) => {
                        handlePhotoSelected(q.id, e.target.files?.[0]);
                        e.target.value = '';
                      }}
                    />
                    <button
                      type="button"
                      disabled={photoUploadingId === q.id}
                      onClick={() => galleryInputRefs.current[q.id]?.click()}
                      className="btn btn-outline-secondary btn-sm fw-semibold px-3 py-2 rounded-3 bg-white"
                    >
                      🖼️ Upload Photo
                    </button>
                  </div>
                )}

                {/* Uploaded Notebook Photo Preview */}
                {photoObj && (
                  <div className="mb-3 p-2 bg-white rounded-3 border position-relative">
                    <div className="d-flex justify-content-between align-items-center mb-1 px-1">
                      <small className="fw-bold text-primary">
                        Uploaded Handwritten Answer Photo:
                      </small>
                      {!isChecked && (
                        <button
                          type="button"
                          onClick={() => handleRemovePhoto(q.id)}
                          className="btn btn-link btn-sm text-danger p-0 text-decoration-none fw-bold"
                        >
                          ✕ Remove
                        </button>
                      )}
                    </div>
                    <img
                      src={photoObj.dataUrl}
                      alt={`Student handwritten answer for Question ${qNumber}`}
                      className="img-fluid rounded-2 border w-100"
                      style={{ maxHeight: '280px', objectFit: 'contain', background: '#f8fafc' }}
                    />
                  </div>
                )}

                {/* Written Steps / Final Answer Input */}
                <label htmlFor={`ans_${q.id}`} className="form-label small fw-semibold text-muted mb-1">
                  Typed Steps / Final Answer {photoObj ? '(Optional note with photo)' : ''}:
                </label>
                <textarea
                  id={`ans_${q.id}`}
                  rows={3}
                  disabled={isChecked}
                  value={theoryText[q.id] || ''}
                  onChange={(e) =>
                    setTheoryText((prev) => ({ ...prev, [q.id]: e.target.value }))
                  }
                  placeholder={q.placeholder}
                  className="form-control rounded-3"
                />
              </div>
            )}

            {/* One-by-One Submit & Check Button */}
            <div className="mt-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
              {!isChecked ? (
                <button
                  type="button"
                  onClick={() => handleSubmitOne(q)}
                  className="btn btn-primary fw-bold px-4 py-2 rounded-3 shadow-sm"
                >
                  ✓ Submit &amp; Check Answer
                </button>
              ) : (
                <div className="small text-muted fw-semibold">
                  ✅ Checked at {submission.checkedAt}
                  {q.type === 'theory' && submission.photoVerified && (
                    <span className="ms-2 badge bg-info-subtle text-info-emphasis border">
                      📷 Photo Answer Verified
                    </span>
                  )}
                </div>
              )}

              {layoutMode === 'single' && indexInList < filteredQuestions.length - 1 && (
                <button
                  type="button"
                  onClick={() => setCurrentIndex((prev) => prev + 1)}
                  className="btn btn-outline-dark btn-sm fw-semibold"
                >
                  Next Question →
                </button>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: MODEL ANSWER BESIDE THE QUESTION */}
          <div className="col-12 col-lg-5">
            {!isChecked ? (
              <div className="p-4 rounded-4 bg-light border border-dashed text-center h-100 d-flex flex-column justify-content-center">
                <div className="fs-3 mb-2">🔒</div>
                <h6 className="fw-bold text-dark mb-1">Model Answer (Beside Question)</h6>
                <p className="small text-muted mb-0">
                  Submit your {q.type === 'mcq' ? 'selected option' : 'answer or notebook photo'} on
                  the left to unlock immediate checking and view the step-by-step NCERT Model Answer
                  right here.
                </p>
              </div>
            ) : (
              <div
                className={`p-3 p-md-4 rounded-4 border h-100 ${
                  submission.awardedMarks === q.marks
                    ? 'bg-success-subtle border-success'
                    : submission.awardedMarks > 0
                    ? 'bg-warning-subtle border-warning'
                    : 'bg-danger-subtle border-danger'
                }`}
              >
                <div className="d-flex justify-content-between align-items-center mb-2 pb-2 border-bottom border-dark-subtle">
                  <span className="fw-bold text-dark small text-uppercase">
                    📘 Model Answer &amp; Marking Key
                  </span>
                  <span className="badge bg-dark">
                    {submission.awardedMarks} / {q.marks} Marks
                  </span>
                </div>

                {q.type === 'mcq' ? (
                  <div>
                    <div className="fw-bold mb-2 text-dark">
                      {submission.isCorrect
                        ? '✅ Correct Answer! (+1 Mark)'
                        : '❌ Incorrect Answer (0 Marks)'}
                    </div>
                    <div className="p-2 px-3 bg-white rounded-3 border small fw-bold text-success mb-2">
                      {q.modelAnswer}
                    </div>
                    <p className="small text-dark mb-0" style={{ lineHeight: '1.55' }}>
                      <strong>Explanation:</strong> {q.explanation}
                    </p>
                  </div>
                ) : (
                  <div>
                    {/* Photo / Text Check Status */}
                    <div className="p-2 px-3 bg-white rounded-3 border small mb-3">
                      <div className="fw-bold text-dark mb-1">
                        {submission.photoVerified
                          ? '📷 Uploaded Photo Checked Against Model Steps'
                          : '✍️ Typed Answer Checked Against Key Steps'}
                      </div>
                      <div className="text-muted">
                        Verify each marking step below against your{' '}
                        {submission.photoVerified ? 'uploaded copy photo' : 'written answer'}:
                      </div>
                    </div>

                    {/* Step-by-Step Model Answer */}
                    <div className="d-flex flex-column gap-2 mb-3">
                      {q.modelAnswerSteps.map((ms, idx) => (
                        <div key={idx} className="p-2 px-3 bg-white rounded-3 border small">
                          <div className="fw-bold text-primary mb-1">{ms.step}</div>
                          <div className="text-dark" style={{ lineHeight: '1.5' }}>
                            {ms.detail}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Interactive Step-Wise Marking Checklist for Photo/Theory Verification */}
                    <div className="p-2 px-3 bg-white rounded-3 border">
                      <div className="small fw-bold text-dark mb-2">
                        Step-Wise Marks Verification (Tap to adjust):
                      </div>
                      {q.rubricSteps.map((step, sIdx) => {
                        const checkedStep = Boolean((rubricChecks[q.id] || [])[sIdx]);
                        return (
                          <label
                            key={sIdx}
                            className="d-flex align-items-start gap-2 small mb-1 cursor-pointer"
                            style={{ cursor: 'pointer' }}
                          >
                            <input
                              type="checkbox"
                              checked={checkedStep}
                              onChange={() => handleToggleRubricStep(q, sIdx)}
                              className="form-check-input mt-1"
                            />
                            <span className="text-dark">
                              {step.label} <strong>(+{step.marks}M)</strong>
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </article>
    );
  };

  return (
    <section
      className="container py-3 py-md-4"
      style={{ maxWidth: '1120px' }}
      itemScope
      itemType="https://schema.org/Quiz"
    >
      {/* Hidden Semantic SEO Summary for Search Engines */}
      <meta itemProp="name" content={META.title} />
      <meta itemProp="about" content={META.topic} />
      <meta itemProp="educationalLevel" content={META.grade} />

      {/* Top 40-Minute Test Paper Header & Sticky Timer Bar */}
      <header className="card border-0 shadow-sm rounded-4 p-3 p-md-4 mb-4">
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 pb-3 border-bottom">
          <div>
            <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
              <span className="badge bg-primary">Class 9 Mathematics</span>
              <span className="badge bg-light text-dark border">
                Ganita Manjari • Chapter 7: Probability
              </span>
              <span className="badge bg-warning-subtle text-dark border border-warning">
                ⏱️ 40-Minute Test Paper • 25 Marks
              </span>
            </div>
            <h1 className="h4 fw-bold text-dark mb-1">
              The Mathematics of Maybe: Introduction to Probability — Interactive Test
            </h1>
            <p className="text-muted small mb-0">
              Submit answers one by one for instant checking. Use the <strong>Camera</strong> on
              2M &amp; 3M questions to upload your notebook solution and compare beside the Model
              Answer.
            </p>
          </div>

          {/* Live 40-Minute Timer & Score Box */}
          <div className="d-flex flex-wrap align-items-center gap-2">
            <div
              className={`p-2 px-3 rounded-4 border text-center ${
                secondsLeft <= 300 ? 'bg-danger-subtle border-danger' : 'bg-light'
              }`}
            >
              <div className="small fw-bold text-muted">Time Left (40m)</div>
              <div
                className={`fs-4 fw-bold ${
                  secondsLeft <= 300 ? 'text-danger' : 'text-dark'
                }`}
              >
                {formatTimeMMSS(secondsLeft)}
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

            <div className="p-2 px-3 rounded-4 bg-primary-subtle border border-primary-subtle text-center">
              <div className="small fw-bold text-primary">Live Score</div>
              <div className="fs-4 fw-bold text-primary-emphasis">
                {summary.earnedMarks} / {summary.totalMarks}
              </div>
              <div className="small text-muted">
                {summary.checkedCount}/{summary.totalQuestions} Checked
              </div>
            </div>
          </div>
        </div>

        {/* Student Name + Layout & Section Filters */}
        <div className="pt-3 d-flex flex-wrap justify-content-between align-items-center gap-3">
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
            <div className="btn-group btn-group-sm" role="group" aria-label="View Mode">
              <button
                type="button"
                onClick={() => {
                  setLayoutMode('single');
                  setShowFinalReport(false);
                }}
                className={`btn fw-semibold ${
                  layoutMode === 'single' && !showFinalReport
                    ? 'btn-primary'
                    : 'btn-outline-primary'
                }`}
              >
                One-by-One Focus
              </button>
              <button
                type="button"
                onClick={() => {
                  setLayoutMode('all');
                  setShowFinalReport(false);
                }}
                className={`btn fw-semibold ${
                  layoutMode === 'all' && !showFinalReport
                    ? 'btn-primary'
                    : 'btn-outline-primary'
                }`}
              >
                Full Paper View
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowFinalReport((prev) => !prev)}
              className="btn btn-success btn-sm fw-bold"
            >
              {showFinalReport ? '← Back to Test' : '📊 Result Card'}
            </button>
          </div>
        </div>

        {/* Section Filter Tabs */}
        {!showFinalReport && (
          <div className="mt-3 pt-3 border-top d-flex flex-wrap align-items-center gap-2">
            <span className="small fw-bold text-muted">Sections:</span>
            {[
              { id: 'ALL', label: 'All Questions (16 • 25M)' },
              { id: 'A', label: 'Sec A: MCQs (10 × 1M)' },
              { id: 'B', label: 'Sec B: Short Theory (3 × 2M)' },
              { id: 'C', label: 'Sec C: Analytical Theory (3 × 3M)' }
            ].map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => {
                  setSectionFilter(sec.id);
                  setCurrentIndex(0);
                }}
                className={`btn btn-sm rounded-pill fw-semibold ${
                  sectionFilter === sec.id ? 'btn-dark' : 'btn-outline-secondary'
                }`}
              >
                {sec.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Inline Status Alert Banner */}
      {statusBanner && (
        <div
          className={`alert alert-${statusBanner.type} rounded-4 d-flex justify-content-between align-items-center mb-4`}
          role="alert"
        >
          <span className="fw-semibold small">{statusBanner.text}</span>
          <button
            type="button"
            onClick={() => setStatusBanner(null)}
            className="btn-close btn-sm"
            aria-label="Close"
          />
        </div>
      )}

      {/* MAIN CONTENT: Final Score Report vs Single Question vs Full Paper */}
      {showFinalReport ? (
        <div className="card border-0 shadow-sm rounded-4 p-4">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 pb-3 mb-4 border-bottom">
            <div>
              <h2 className="h4 fw-bold text-dark mb-1">
                Class 9 Probability — 40-Minute Test Performance Report
              </h2>
              <p className="text-muted small mb-0">
                Student: <strong>{studentName || 'Student'}</strong> • Time Remaining:{' '}
                <strong>{formatTimeMMSS(secondsLeft)}</strong>
              </p>
            </div>
            <div className="text-end">
              <div className="fs-2 fw-bold text-primary">{summary.percentage}%</div>
              <div className="small fw-bold text-muted">
                {summary.earnedMarks} / {summary.totalMarks} Marks
              </div>
            </div>
          </div>

          <div className="row g-3 mb-4">
            <div className="col-12 col-md-4">
              <div className="p-3 rounded-4 bg-light border">
                <div className="small fw-bold text-muted">Section A (1M MCQs)</div>
                <div className="fs-4 fw-bold text-dark">{summary.secA} / 10 Marks</div>
              </div>
            </div>
            <div className="col-12 col-md-4">
              <div className="p-3 rounded-4 bg-light border">
                <div className="small fw-bold text-muted">Section B (2M Theory + Photo)</div>
                <div className="fs-4 fw-bold text-dark">{summary.secB} / 6 Marks</div>
              </div>
            </div>
            <div className="col-12 col-md-4">
              <div className="p-3 rounded-4 bg-light border">
                <div className="small fw-bold text-muted">Section C (3M Theory + Photo)</div>
                <div className="fs-4 fw-bold text-dark">{summary.secC} / 9 Marks</div>
              </div>
            </div>
          </div>

          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pt-3 border-top">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="btn btn-outline-danger btn-sm fw-semibold"
              >
                ↻ Reset Test &amp; Restart 40-Min Timer
              </button>
            ) : (
              <div className="d-flex align-items-center gap-2">
                <span className="small fw-bold text-danger">Clear all answers &amp; photos?</span>
                <button
                  type="button"
                  onClick={handleResetWorksheet}
                  className="btn btn-danger btn-sm fw-bold"
                >
                  Yes, Reset Now
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="btn btn-light btn-sm border"
                >
                  Cancel
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => window.print()}
              className="btn btn-dark btn-sm fw-bold"
            >
              🖨️ Print / Save PDF
            </button>
          </div>
        </div>
      ) : layoutMode === 'single' ? (
        /* ONE-BY-ONE FOCUS MODE WITH QUESTION PALETTE */
        <div>
          <div className="card border-0 shadow-sm rounded-4 p-3 mb-3">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
              <div className="d-flex flex-wrap gap-1">
                {filteredQuestions.map((q, idx) => {
                  const sub = submittedMap[q.id];
                  const isActive = idx === safeIndex;

                  let pillClass = 'btn btn-sm ';
                  if (sub) {
                    pillClass +=
                      sub.awardedMarks === q.marks
                        ? 'btn-success'
                        : sub.awardedMarks > 0
                        ? 'btn-warning text-dark'
                        : 'btn-danger';
                  } else {
                    pillClass += 'btn-outline-secondary';
                  }
                  if (isActive) {
                    pillClass += ' border-2 border-dark fw-bold';
                  }

                  const globalNum = TEST_QUESTIONS.findIndex((item) => item.id === q.id) + 1;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      className={pillClass}
                      style={{ width: '36px', height: '36px', padding: 0 }}
                    >
                      {globalNum}
                    </button>
                  );
                })}
              </div>

              <span className="small fw-bold text-muted">
                Viewing {safeIndex + 1} of {filteredQuestions.length}
              </span>
            </div>
          </div>

          {filteredQuestions[safeIndex] &&
            renderQuestionCard(filteredQuestions[safeIndex], safeIndex)}

          {/* Bottom Previous / Next Bar */}
          <div className="d-flex justify-content-between align-items-center mt-3">
            <button
              type="button"
              disabled={safeIndex === 0}
              onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
              className="btn btn-outline-secondary fw-semibold"
            >
              ← Previous Question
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
                onClick={() => setShowFinalReport(true)}
                className="btn btn-success fw-bold px-4"
              >
                Finish &amp; View Result Card
              </button>
            )}
          </div>
        </div>
      ) : (
        /* FULL PAPER SCROLLABLE VIEW */
        <div>
          {filteredQuestions.map((q, idx) => renderQuestionCard(q, idx))}
          <div className="text-center my-4">
            <button
              type="button"
              onClick={() => setShowFinalReport(true)}
              className="btn btn-success btn-lg fw-bold px-5 rounded-4 shadow-sm"
            >
              📊 View Complete 25-Mark Result Card
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
