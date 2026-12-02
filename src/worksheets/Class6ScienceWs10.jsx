import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ref, onValue, set, update } from 'firebase/database';
import { db } from '../firebase';

const DB_ROOT = 'live_class6_science_ws10_living_creatures';
const TEACHER_PIN = '1234';

const CASE_PASSAGE =
  'After heavy monsoon rains, students of Knowledge Base Classes observed jelly-like clusters of frog eggs and tiny wriggling mosquito larvae in a stagnant rainwater puddle near their garden. Over the next two weeks, the frog eggs hatched into tailed tadpoles that swam in water and breathed through gills, gradually developing legs and lungs to live on land. Meanwhile, the mosquito eggs hatched into larvae and pupae that repeatedly rose to the water surface to inhale air before transforming into adult mosquitoes. To prevent the spread of malaria and dengue, the students drained the stagnant puddles and spread a thin film of oil over unused water containers.';

const ITEMS = [
  // SECTION I: OBJECTIVE-TYPE QUESTIONS (10 MCQs)
  {
    id: 1,
    section: 'Section I • Objective MCQ (1M)',
    kind: 'mcq',
    q: 'What is the fish-like aquatic larval stage that hatches from a frog’s spawn and breathes through gills called?',
    options: ['Pupa', 'Tadpole', 'Nymph', 'Cocoon'],
    answer: 1,
    modelAnswer: '(b) Tadpole — Frog eggs (spawn) hatch into aquatic tadpoles that have a tail and gills before undergoing metamorphosis into adult frogs.'
  },
  {
    id: 2,
    section: 'Section I • Objective MCQ (1M)',
    kind: 'mcq',
    q: 'Which combination of conditions is essential for the germination of a healthy bean seed?',
    options: [
      'Water, air, and suitable warmth',
      'Bright sunlight, chemical fertilizer, and dry sand',
      'Freezing cold temperature and complete darkness',
      'Only direct sunlight and strong wind'
    ],
    answer: 0,
    modelAnswer: '(a) Water, air, and suitable warmth — Water softens the seed coat, air provides oxygen for respiration, and warmth activates enzymes.'
  },
  {
    id: 3,
    section: 'Section I • Objective MCQ (1M)',
    kind: 'mcq',
    q: 'Why does spraying a thin layer of kerosene or oil on stagnant water help control mosquito breeding?',
    options: [
      'It serves as food for adult mosquitoes',
      'It cuts off air supply at the surface so larvae and pupae cannot breathe',
      'It converts mosquito larvae into harmless butterflies',
      'It freezes the stagnant water'
    ],
    answer: 1,
    modelAnswer: '(b) It cuts off air supply at the surface so larvae and pupae cannot breathe — Oil forms a barrier between water and air, suffocating larvae and pupae.'
  },
  {
    id: 4,
    section: 'Section I • Objective MCQ (1M)',
    kind: 'mcq',
    q: 'When a potted plant is kept near an open window, its shoot bends towards the incoming sunlight. Which characteristic of living beings does this show?',
    options: ['Excretion', 'Response to stimuli', 'Germination', 'Transpiration'],
    answer: 1,
    modelAnswer: '(b) Response to stimuli — Sunlight acts as a stimulus, and the bending of the plant shoot towards light is its response.'
  },
  {
    id: 5,
    section: 'Section I • Objective MCQ (1M)',
    kind: 'mcq',
    q: 'A student compares a dry wooden log with a growing mango sapling. Which observation best proves that the mango sapling is a living organism?',
    options: [
      'It has a brown outer bark',
      'It occupies space and has mass',
      'It grows, respires, and responds to changes in its surroundings',
      'It remains fixed in one place'
    ],
    answer: 2,
    modelAnswer: '(c) It grows, respires, and responds to changes in its surroundings — Life processes like growth, respiration, and sensitivity distinguish living beings from non-living objects.'
  },
  {
    id: 6,
    section: 'Section I • Objective MCQ (1M)',
    kind: 'mcq',
    q: 'Which life process ensures the continuity of a species generation after generation?',
    options: ['Excretion', 'Reproduction', 'Respiration', 'Germination'],
    answer: 1,
    modelAnswer: '(b) Reproduction — Reproduction enables living organisms to produce young ones of their own kind.'
  },
  {
    id: 7,
    section: 'Section I • Assertion & Reason (1M)',
    kind: 'mcq',
    q: 'Assertion (A): Removal of waste products generated inside the body is called excretion.\nReason (R): Plants excrete gaseous wastes through stomata and store some wastes as gum or resin.',
    options: [
      '(i) Both A and R are true and R is the correct explanation of A.',
      '(ii) Both A and R are true but R is not the correct explanation of A.',
      '(iii) A is true but R is false.',
      '(iv) A is false but R is true.'
    ],
    answer: 1,
    modelAnswer: '(ii) Both A and R are true, but R is not the correct explanation of A — A defines excretion in general, while R gives specific examples of excretion in plants.'
  },
  {
    id: 8,
    section: 'Section I • Assertion & Reason (1M)',
    kind: 'mcq',
    q: 'Assertion (A): Seeds kept completely submerged in deep water without air germinate faster than seeds kept on moist cotton.\nReason (R): Germinating seeds require oxygen from air for respiration to release energy for growth.',
    options: [
      '(i) Both A and R are true and R is the correct explanation of A.',
      '(ii) Both A and R are true but R is not the correct explanation of A.',
      '(iii) A is true but R is false.',
      '(iv) A is false but R is true.'
    ],
    answer: 3,
    modelAnswer: '(iv) A is false but R is true — Seeds submerged in deep water lack sufficient oxygen and rot instead of germinating.'
  },
  {
    id: 9,
    section: 'Section I • Assertion & Reason (1M)',
    kind: 'mcq',
    q: 'Assertion (A): All living organisms continue to increase in height throughout their entire lifespan.\nReason (R): Animals stop growing after reaching maturity, whereas most plants continue to grow throughout their life.',
    options: [
      '(i) Both A and R are true and R is the correct explanation of A.',
      '(ii) Both A and R are true but R is not the correct explanation of A.',
      '(iii) A is true but R is false.',
      '(iv) A is false but R is true.'
    ],
    answer: 3,
    modelAnswer: '(iv) A is false but R is true — Growth in animals is limited to a certain age, whereas plants grow continuously.'
  },
  {
    id: 10,
    section: 'Section I • Assertion & Reason (1M)',
    kind: 'mcq',
    q: 'Assertion (A): Respiration is essential for all living organisms to obtain energy from food.\nReason (R): During respiration, oxygen helps break down food inside the body to release energy.',
    options: [
      '(i) Both A and R are true and R is the correct explanation of A.',
      '(ii) Both A and R are true but R is not the correct explanation of A.',
      '(iii) A is true but R is false.',
      '(iv) A is false but R is true.'
    ],
    answer: 0,
    modelAnswer: '(i) Both A and R are true and R is the correct explanation of A.'
  },

  // SECTION II: SHORT ANSWER TYPE QUESTIONS (2M)
  {
    id: 11,
    section: 'Section II • Short Answer (2M)',
    kind: 'subjective',
    q: '1. Differentiate between growth in plants and growth in animals with one example each.',
    modelAnswer: 'Plants continue to grow throughout their lifespan (e.g., a mango tree keeps growing new branches and leaves every year), whereas animals grow only up to a certain stage of maturity (e.g., humans or dogs stop growing in height after adulthood).'
  },
  {
    id: 12,
    section: 'Section II • Short Answer (2M)',
    kind: 'subjective',
    q: '2. Clouds move across the sky and increase in size, yet they are considered non-living. Give two reasons to justify this.',
    modelAnswer: '(1) Clouds do not have cellular structure and cannot respire, excrete, or reproduce. (2) Their movement is caused externally by wind and their size increases due to accumulation of water droplets, not internal biological growth.'
  },
  {
    id: 13,
    section: 'Section II • Short Answer (2M)',
    kind: 'subjective',
    q: '3. What is meant by "response to stimuli"? Give one example each from plants and animals.',
    modelAnswer: 'Any change in the surroundings that makes an organism react is called a stimulus, and the reaction is called response to stimuli. Plant example: Folding of touch-me-not (Mimosa) leaves when touched. Animal example: Pulling back our hand immediately upon touching a hot object.'
  },
  {
    id: 14,
    section: 'Section II • Short Answer (2M)',
    kind: 'subjective',
    q: '4. How do specialized features (adaptations) help living organisms survive in their habitats? Give one example.',
    modelAnswer: 'Adaptations are special body features or habits that enable an organism to survive and reproduce comfortably in its specific habitat. Example: A camel has padded feet, long eyelashes, and stores fat in its hump to survive in hot deserts.'
  },
  {
    id: 15,
    section: 'Section II • Short Answer (2M)',
    kind: 'subjective',
    q: '5. Why do insectivorous plants like the pitcher plant or Venus flytrap trap insects even though they are green and perform photosynthesis?',
    modelAnswer: 'Insectivorous plants grow in soil that is poor in nitrogen and certain minerals. While they make carbohydrates via photosynthesis, they trap and digest insects to fulfill their nitrogen and mineral nutrient requirements.'
  },
  {
    id: 16,
    section: 'Section II • Short Answer (2M)',
    kind: 'subjective',
    q: '6. State two important functions of a seed coat in a bean seed.',
    modelAnswer: '(1) It protects the delicate baby plant (embryo) and stored food inside the seed from physical injury, drying out, and microbes. (2) Upon absorbing water, it softens and splits open to allow the radicle and plumule to emerge during germination.'
  },

  // SECTION III: SHORT ANSWER TYPE QUESTIONS (3M)
  {
    id: 17,
    section: 'Section III • Short Answer (3M)',
    kind: 'subjective',
    q: '1. How does exchange of gases (respiration) take place in: (a) Earthworms, (b) Fish, and (c) Plant leaves?',
    modelAnswer: '(a) Earthworms: Through their thin, moist skin. (b) Fish: Through gills, which absorb oxygen dissolved in water. (c) Plant leaves: Through tiny pores on the leaf surface called stomata.'
  },
  {
    id: 18,
    section: 'Section III • Short Answer (3M)',
    kind: 'subjective',
    q: '2. How do plants get rid of their waste products? Mention any three ways.',
    modelAnswer: '(1) Plants release excess water vapour and waste gases (oxygen/carbon dioxide) through stomata. (2) Some plants store waste substances in leaves, bark, or fruits that later fall off. (3) Some plants secrete wastes in the form of gum, resin, or latex.'
  },
  {
    id: 19,
    section: 'Section III • Short Answer (3M)',
    kind: 'subjective',
    q: '3. Why is movement from one place to another not considered the sole criterion to decide whether something is living or non-living? Explain with examples.',
    modelAnswer: 'Many non-living things like cars, rivers, and clouds move from one place to another due to external forces or fuel, yet they are non-living. Conversely, plants are fixed in the soil and do not walk around, yet they are living because they respire, grow, respond to stimuli, and reproduce.'
  },
  {
    id: 20,
    section: 'Section III • Short Answer (3M)',
    kind: 'subjective',
    q: '4. Explain three different types of movements observed in plants with suitable examples.',
    modelAnswer: '(1) Growth movement towards light (Phototropism): Shoot tip bends towards sunlight. (2) Opening and closing of flowers/leaves: Sunflower turns towards the sun, or lotus petals open in morning and close at night. (3) Touch response: Leaves of touch-me-not (Mimosa) droop immediately when touched.'
  },
  {
    id: 21,
    section: 'Section III • Short Answer (3M)',
    kind: 'subjective',
    q: '5. What are the three essential conditions required for seed germination? Explain the role of any two.',
    modelAnswer: 'The three essential conditions are Water, Air (Oxygen), and Suitable Warmth. Role of Water: Softens the seed coat and activates enzymes to digest stored food. Role of Air: Provides oxygen needed by the embryo for respiration to generate energy for growth.'
  },

  // SECTION IV: LONG ANSWER TYPE QUESTIONS (5M) — WITH UPLOADED ASSETS
  {
    id: 22,
    section: 'Section IV • Long Answer & Diagram Study (5M)',
    kind: 'subjective',
    image: '/assets/Screenshot_20261201_203026.jpg',
    imageCaption: 'Reference Diagram 1 (Asset: Screenshot_20261201_203026.jpg)',
    q: '1. Observe the reference diagram above carefully and explain the sequential stages in the life cycle of a bean plant from a dormant seed to a mature seed-bearing plant.',
    modelAnswer: 'Stages of Bean Plant Life Cycle: (1) Seed: Absorbs water, swells, and softens its seed coat. (2) Germination: The radicle emerges first and grows downward into the soil to form roots, followed by the plumule growing upward to form the shoot. (3) Seedling: Young leaves unfold and begin photosynthesis. (4) Adult Plant & Flowering: The plant matures and produces flowers. (5) Fruit/Pod Formation: Flowers develop into bean pods containing new seeds, completing the cycle.'
  },
  {
    id: 23,
    section: 'Section IV • Long Answer & Diagram Study (5M)',
    kind: 'subjective',
    image: '/assets/Screenshot_20261201_203042.jpg',
    imageCaption: 'Reference Diagram 2 (Asset: Screenshot_20261201_203042.jpg)',
    q: '2. Observe the reference diagram above and describe the stages of metamorphosis in the life cycle of a frog, mentioning two differences between a tadpole and an adult frog.',
    modelAnswer: 'Stages of Frog Life Cycle: (1) Spawn (Eggs): Laid in clusters in water. (2) Tadpole: Hatches from egg; has a tail and gills. (3) Tadpole with legs: Develops hind legs, then forelegs, while tail shortens. (4) Adult Frog: Tail disappears, lungs develop, lives both in water and on land. Differences: A tadpole breathes through gills and swims with a tail, whereas an adult frog breathes through lungs/moist skin and moves using four limbs.'
  },

  // SECTION V: SOURCE-BASED / CASE STUDY-BASED QUESTIONS (4M)
  {
    id: 24,
    section: 'Section V • Case Study-Based Questions (4M)',
    kind: 'subjective',
    caseText: CASE_PASSAGE,
    q: 'Based on the passage above, answer all three sub-questions:\n(i) Why do tadpoles require gills while adult frogs can survive on land?\n(ii) How does draining stagnant puddles and spreading oil break the life cycle of mosquitoes?\n(iii) Name two diseases prevented by stopping mosquito breeding.',
    modelAnswer: '(i) Tadpoles live strictly underwater and use gills to absorb dissolved oxygen, whereas adult frogs develop lungs to breathe air on land (and use moist skin in water). (ii) Draining puddles removes the aquatic habitat needed by eggs, larvae, and pupae, while oil blocks surface air so larvae and pupae cannot breathe and die. (iii) Malaria and Dengue (also Chikungunya).'
  }
];

export default function Class6ScienceWs10() {
  const [role, setRole] = useState('login'); // 'login' | 'student' | 'teacher'
  const [studentName, setStudentName] = useState('');
  const [studentClassSec, setStudentClassSec] = useState('');
  const [studentId, setStudentId] = useState('');
  const [showPinBox, setShowPinBox] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // DEFAULT MODE SET TO 'self' (Student-Paced Mode)
  const [sessionState, setSessionState] = useState({ status: 'waiting', mode: 'self', currentQ: 0 });
  const [students, setStudents] = useState({});
  const [selfIdx, setSelfIdx] = useState(0);
  const [draftText, setDraftText] = useState('');
  const [saveToast, setSaveToast] = useState('');
  const [showTeacherKey, setShowTeacherKey] = useState(false);
  const [selectedStudentForReview, setSelectedStudentForReview] = useState(null);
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

  const myData = students[studentId] || {};
  const myAnswers = myData.answers || {};
  const myWritten = myData.written || {};

  // Sync draft text when changing subjective question
  const activeStudentIdx = sessionState.mode === 'teacher' ? (sessionState.currentQ || 0) : selfIdx;
  useEffect(() => {
    if (role === 'student' && ITEMS[activeStudentIdx]?.kind === 'subjective') {
      setDraftText(myWritten[activeStudentIdx] || '');
      setSaveToast('');
    }
  }, [activeStudentIdx, role]);

  const joinAsStudent = () => {
    const cleanName = studentName.trim();
    const cleanSec = studentClassSec.trim() || 'VI';
    if (!cleanName) {
      setErrorMsg('Please enter your name to join.');
      return;
    }
    setErrorMsg('');
    const id = 'stu_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
    setStudentId(id);
    update(ref(db, `${DB_ROOT}/students/${id}`), {
      name: cleanName,
      classSec: cleanSec,
      currentQ: 0,
      correct: 0,
      wrong: 0,
      writtenCount: 0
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

  const submitMcq = (idx, selectedOpt) => {
    if (myAnswers[idx]) return;
    const isCorrect = selectedOpt === ITEMS[idx].answer;
    const updatedAnswers = { ...myAnswers, [idx]: { selected: selectedOpt, isCorrect } };
    const correctCount = Object.values(updatedAnswers).filter((a) => a.isCorrect).length;
    const wrongCount = Object.values(updatedAnswers).filter((a) => !a.isCorrect).length;

    update(ref(db, `${DB_ROOT}/students/${studentId}`), {
      currentQ: idx + 1,
      correct: correctCount,
      wrong: wrongCount,
      [`answers/${idx}`]: { selected: selectedOpt, isCorrect }
    });
  };

  const saveWrittenAnswer = (idx) => {
    const trimmed = draftText.trim();
    if (!trimmed) {
      setSaveToast('Please write your answer before saving.');
      return;
    }
    const updatedWritten = { ...myWritten, [idx]: trimmed };
    update(ref(db, `${DB_ROOT}/students/${studentId}`), {
      currentQ: idx + 1,
      writtenCount: Object.keys(updatedWritten).length,
      [`written/${idx}`]: trimmed
    });
    setSaveToast('✅ Answer saved & synced with teacher!');
  };

  const handleSelfNav = (nextIdx) => {
    if (nextIdx < 0 || nextIdx >= ITEMS.length) return;
    setSelfIdx(nextIdx);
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
      state: { status: 'waiting', mode: 'self', currentQ: 0 },
      students: null
    });
  };

  const mcqTotal = ITEMS.filter((i) => i.kind === 'mcq').length;
  const subjTotal = ITEMS.filter((i) => i.kind === 'subjective').length;

  return (
    <div className="container py-4" style={{ maxWidth: '920px' }}>
      {/* Top Bar */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <Link to="/" className="btn btn-outline-secondary btn-sm">← All Worksheets</Link>
        <span className="badge bg-primary">Knowledge Base Classes • Class VI Science</span>
      </div>

      {/* School Worksheet Header Banner */}
      <div className="card border-0 shadow-sm rounded-4 mb-3 overflow-hidden">
        <div className="p-3 text-white" style={{ background: 'linear-gradient(135deg, #0f766e, #115e59)' }}>
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div>
              <span className="badge bg-warning text-dark mb-1">KNOWLEDGE BASE CLASSES</span>
              <h4 className="fw-bold mb-0">Living Creatures: Exploring Their Characteristics</h4>
            </div>
            <div className="text-md-end small">
              <div><strong>Class:</strong> VI &nbsp;|&nbsp; <strong>Subject:</strong> Science</div>
              <div><strong>Worksheet No.:</strong> 10</div>
            </div>
          </div>
        </div>
      </div>

      {/* 1. LOGIN SCREEN */}
      {role === 'login' && (
        <div className="card shadow-sm border-0 rounded-4 p-4 mx-auto" style={{ maxWidth: '470px' }}>
          <h5 className="fw-bold text-primary text-center mb-1">Join Live Interactive Worksheet</h5>
          <p className="text-muted text-center small mb-3">
            Includes Objective MCQs, Assertion-Reason, Short/Long Answers &amp; Case Study
          </p>

          <input
            type="text"
            className="form-control form-control-lg mb-2"
            placeholder="Student Full Name..."
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
          />
          <input
            type="text"
            className="form-control mb-3"
            placeholder="Class & Section (e.g., VI-A)"
            value={studentClassSec}
            onChange={(e) => setStudentClassSec(e.target.value)}
          />
          <button className="btn btn-primary btn-lg w-100 fw-bold" onClick={joinAsStudent}>
            Join Worksheet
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
            <span className="badge bg-primary fs-6 px-3 py-2">
              {myData.name || studentName} ({myData.classSec || studentClassSec || 'VI'})
            </span>
            <div className="d-flex flex-wrap gap-2">
              <span className="badge bg-success fs-6 px-3 py-2">
                MCQ Score: {myData.correct || 0}/{mcqTotal}
              </span>
              <span className="badge bg-info text-dark fs-6 px-3 py-2">
                Written: {Object.keys(myWritten).length}/{subjTotal}
              </span>
            </div>
          </div>

          {/* Waiting Screen */}
          {sessionState.status === 'waiting' && (
            <div className="card shadow-sm border-0 rounded-4 p-5 text-center">
              <div className="spinner-border text-primary mx-auto mb-3" role="status"></div>
              <h5 className="fw-bold">Waiting for Teacher to start the worksheet...</h5>
              <p className="text-muted mb-0">
                Default mode is <strong>Student-Paced</strong>. Questions will appear automatically when started.
              </p>
            </div>
          )}

          {/* Ended Screen */}
          {sessionState.status === 'ended' && (
            <div className="card shadow-sm border-0 rounded-4 p-5 text-center">
              <h3 className="fw-bold text-success">Worksheet Submitted!</h3>
              <p className="fs-5 mt-2 mb-1">
                Objective MCQ Score: <strong>{myData.correct || 0} / {mcqTotal}</strong>
              </p>
              <p className="text-muted mb-0">
                Written Responses Submitted: <strong>{Object.keys(myWritten).length} / {subjTotal}</strong>
              </p>
            </div>
          )}

          {/* Active Question Screen */}
          {sessionState.status === 'active' && (() => {
            const isTeacherMode = sessionState.mode === 'teacher';
            const qIdx = isTeacherMode ? (sessionState.currentQ || 0) : selfIdx;
            const item = ITEMS[qIdx];

            return (
              <div>
                {/* Question Quick-Jump Pills in Student-Paced Mode */}
                {!isTeacherMode && (
                  <div className="card shadow-sm border-0 rounded-4 p-3 mb-3">
                    <div className="small fw-bold text-muted mb-2">
                      Student-Paced Navigator (Tap any question number):
                    </div>
                    <div className="d-flex flex-wrap gap-1">
                      {ITEMS.map((it, idx) => {
                        let btnStyle = 'btn-outline-secondary';
                        if (idx === selfIdx) btnStyle = 'btn-primary fw-bold';
                        else if (it.kind === 'mcq' && myAnswers[idx]) {
                          btnStyle = myAnswers[idx].isCorrect ? 'btn-success' : 'btn-danger';
                        } else if (it.kind === 'subjective' && myWritten[idx]) {
                          btnStyle = 'btn-info text-dark';
                        }
                        return (
                          <button
                            key={it.id}
                            className={`btn btn-sm ${btnStyle}`}
                            style={{ minWidth: '34px', padding: '2px 6px', fontSize: '12px' }}
                            onClick={() => handleSelfNav(idx)}
                          >
                            {idx + 1}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="card shadow-sm border-0 rounded-4 p-4">
                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                    <span className="badge bg-dark">{item.section}</span>
                    <span className="badge bg-info text-dark">
                      {isTeacherMode ? 'Teacher-Controlled Mode' : 'Student-Paced Mode'} • Item {qIdx + 1}/{ITEMS.length}
                    </span>
                  </div>

                  {/* Case Study Passage if present */}
                  {item.caseText && (
                    <div className="p-3 mb-3 rounded-3 border-start border-4 border-primary bg-light small">
                      <div className="fw-bold text-primary text-uppercase mb-1">Read the Passage Carefully:</div>
                      <div>{item.caseText}</div>
                    </div>
                  )}

                  {/* Uploaded Asset Diagram if present */}
                  {item.image && (
                    <div className="text-center p-3 mb-3 bg-light rounded-3 border">
                      <img
                        src={item.image}
                        alt={item.imageCaption || 'Worksheet Reference Diagram'}
                        className="img-fluid rounded shadow-sm"
                        style={{ maxHeight: '340px', objectFit: 'contain' }}
                      />
                      {item.imageCaption && (
                        <div className="small text-muted fst-italic mt-2">{item.imageCaption}</div>
                      )}
                    </div>
                  )}

                  {/* Question Statement */}
                  <h5 className="fw-bold mb-4" style={{ whiteSpace: 'pre-line', lineHeight: '1.55' }}>
                    Q{qIdx + 1}. {item.q}
                  </h5>

                  {/* MCQ Options */}
                  {item.kind === 'mcq' && (() => {
                    const answered = myAnswers[qIdx];
                    return (
                      <div>
                        <div className="d-grid gap-2">
                          {item.options.map((opt, optIdx) => {
                            let btnClass = 'btn text-start p-3 rounded-3 fw-semibold border ';
                            if (answered) {
                              if (optIdx === answered.selected) {
                                btnClass += answered.isCorrect ? 'btn-success' : 'btn-danger';
                              } else {
                                btnClass += 'btn-light text-muted';
                              }
                            } else {
                              btnClass += 'btn-outline-primary';
                            }
                            return (
                              <button
                                key={optIdx}
                                className={btnClass}
                                disabled={!!answered}
                                onClick={() => submitMcq(qIdx, optIdx)}
                              >
                                {String.fromCharCode(65 + optIdx)}. {opt}
                              </button>
                            );
                          })}
                        </div>

                        {answered && (
                          <div className={`alert mt-3 mb-0 py-2 fw-bold ${answered.isCorrect ? 'alert-success' : 'alert-danger'}`}>
                            {answered.isCorrect ? '✅ Correct Answer!' : '❌ Incorrect Answer!'}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Subjective Textbox */}
                  {item.kind === 'subjective' && (
                    <div>
                      <label className="form-label small fw-bold text-muted">Write your answer below:</label>
                      <textarea
                        className="form-control mb-2"
                        rows="5"
                        placeholder="Type your complete answer here..."
                        value={draftText}
                        onChange={(e) => setDraftText(e.target.value)}
                      ></textarea>
                      <button
                        className="btn btn-success fw-bold"
                        onClick={() => saveWrittenAnswer(qIdx)}
                      >
                        Save Written Answer
                      </button>
                      {saveToast && (
                        <div className="small fw-bold text-success mt-2">{saveToast}</div>
                      )}
                    </div>
                  )}

                  {/* Student-Paced Prev / Next Bar */}
                  {!isTeacherMode && (
                    <div className="mt-4 pt-3 border-top d-flex justify-content-between align-items-center">
                      <button
                        className="btn btn-outline-secondary btn-sm"
                        disabled={selfIdx <= 0}
                        onClick={() => handleSelfNav(selfIdx - 1)}
                      >
                        ← Previous
                      </button>
                      <span className="small text-muted">
                        Question {selfIdx + 1} of {ITEMS.length}
                      </span>
                      <button
                        className="btn btn-primary btn-sm fw-bold"
                        disabled={selfIdx >= ITEMS.length - 1}
                        onClick={() => handleSelfNav(selfIdx + 1)}
                      >
                        Next →
                      </button>
                    </div>
                  )}
                </div>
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
                  Joined Students: <strong>{Object.keys(students).length}</strong>
                </small>
              </div>
              <div className="d-flex gap-2">
                <button
                  className="btn btn-outline-primary btn-sm"
                  onClick={() => setShowTeacherKey(!showTeacherKey)}
                >
                  {showTeacherKey ? 'Hide Answer Key' : '📘 Full Answer Key'}
                </button>
                <button className="btn btn-outline-danger btn-sm" onClick={handleReset}>
                  {resetConfirm ? 'Tap Again to Confirm' : 'Reset Data'}
                </button>
              </div>
            </div>

            {/* Mode Selector & Play/End Buttons */}
            <div className="row g-2 align-items-center mb-3">
              <div className="col-md-7">
                <label className="form-label small fw-bold mb-1">Active Mode (Default: Student-Paced):</label>
                <select
                  className="form-select"
                  value={sessionState.mode || 'self'}
                  onChange={(e) => update(ref(db, `${DB_ROOT}/state`), { mode: e.target.value })}
                >
                  <option value="self">Student-Paced Mode (Default — Students solve at own speed)</option>
                  <option value="teacher">Teacher-Controlled Mode (One question at a time)</option>
                </select>
              </div>
              <div className="col-md-5 d-flex gap-2 pt-md-4">
                {sessionState.status !== 'active' ? (
                  <button
                    className="btn btn-success fw-bold flex-fill"
                    onClick={() => set(ref(db, `${DB_ROOT}/state`), {
                      status: 'active',
                      mode: sessionState.mode || 'self',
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

            {/* Teacher-Controlled Question Stepper */}
            {sessionState.status === 'active' && sessionState.mode === 'teacher' && (() => {
              const currIdx = sessionState.currentQ || 0;
              const currItem = ITEMS[currIdx];
              return (
                <div className="p-3 bg-light rounded-3 border">
                  <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
                    <span className="badge bg-dark">
                      Item {currIdx + 1} / {ITEMS.length} • {currItem.section}
                    </span>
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
                        disabled={currIdx >= ITEMS.length - 1}
                        onClick={() => update(ref(db, `${DB_ROOT}/state`), { currentQ: currIdx + 1 })}
                      >
                        Next Item →
                      </button>
                    </div>
                  </div>
                  <div className="fw-bold mb-2" style={{ whiteSpace: 'pre-line' }}>{currItem.q}</div>
                  <div className="p-2 bg-white rounded border small text-success">
                    <strong>Model Answer:</strong> {currItem.modelAnswer}
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Full Answer Key (Teacher Only) */}
          {showTeacherKey && (
            <div className="card shadow-sm border-0 rounded-4 p-4 mb-3">
              <h6 className="fw-bold text-primary mb-3">Teacher Answer Key (All 24 Items)</h6>
              <div className="d-grid gap-2">
                {ITEMS.map((item, idx) => (
                  <div key={item.id} className="p-3 bg-light rounded-3 border small">
                    <span className="badge bg-secondary mb-1">{item.section}</span>
                    <div className="fw-bold" style={{ whiteSpace: 'pre-line' }}>Q{idx + 1}. {item.q}</div>
                    <div className="text-success mt-1">
                      <strong>Model Answer:</strong> {item.modelAnswer}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Selected Student Written Answers Modal/Card */}
          {selectedStudentForReview && students[selectedStudentForReview] && (() => {
            const stu = students[selectedStudentForReview];
            const written = stu.written || {};
            return (
              <div className="card shadow-sm border-primary rounded-4 p-4 mb-3">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h6 className="fw-bold text-primary mb-0">
                    Written Answers — {stu.name} ({stu.classSec})
                  </h6>
                  <button
                    className="btn btn-outline-secondary btn-sm"
                    onClick={() => setSelectedStudentForReview(null)}
                  >
                    Close ✕
                  </button>
                </div>
                <div className="d-grid gap-2">
                  {ITEMS.map((item, idx) => {
                    if (item.kind !== 'subjective') return null;
                    return (
                      <div key={item.id} className="p-3 bg-light rounded-3 border small">
                        <div className="fw-bold">Q{idx + 1} ({item.section}): {item.q}</div>
                        <div className="mt-2 p-2 bg-white rounded border">
                          <strong>Student Response:</strong>{' '}
                          {written[idx] ? written[idx] : <span className="text-muted">Not submitted yet</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {/* Live Student Progress Table */}
          <div className="card shadow-sm border-0 rounded-4 p-4">
            <h6 className="fw-bold mb-3">Live Student Progress</h6>
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Student</th>
                    <th>MCQ Score</th>
                    <th>Written</th>
                    <th>Q1–Q10 MCQ Status</th>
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
                    Object.entries(students).map(([id, stu]) => (
                      <tr key={id}>
                        <td>
                          <div className="fw-bold">{stu.name}</div>
                          <small className="text-muted">Class {stu.classSec || 'VI'}</small>
                        </td>
                        <td>
                          <span className="text-success fw-bold">✅ {stu.correct || 0}</span> /{' '}
                          <span className="text-danger fw-bold">❌ {stu.wrong || 0}</span>
                        </td>
                        <td>
                          <button
                            className="btn btn-outline-primary btn-sm"
                            onClick={() => setSelectedStudentForReview(id)}
                          >
                            View ({Object.keys(stu.written || {}).length}/{subjTotal})
                          </button>
                        </td>
                        <td style={{ minWidth: '210px' }}>
                          {ITEMS.slice(0, 10).map((_, qI) => {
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
