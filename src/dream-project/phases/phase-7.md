---
phase: Phase 7
title: Interactive Worksheet Engine
status: Provisional Freeze
summary: Unified native React worksheet engine driven by XSS-safe KB-Worksheet JSON configuration, multi-type questions, layouts, scoring, timers, and auto-save recovery.
---

# Phase 7 — Interactive Worksheet Engine

- **Status:** COMPLETED — PROVISIONAL FREEZE
- **Development Status:** Parallel Sandbox Active (Production Build Gated)
- **Inherits:** Phase 0 Governance, Phase 1 Vision, Phase 2 Workspaces, Phase 3 Roles, Phase 4 Library, Phase 5 Security (`CR-01`/`CR-02`) & Phase 6 Contribution Rules

---

## 1. Phase Objective
The objective of Phase 7 is to define a single, unified, extensible **Interactive Worksheet Engine** capable of serving learners from **Nursery to Class 12**, board exam preparation, daily concept practice, and competitive-exam style drills—without requiring separate engines for different grade levels.

---

## 2. Core Architectural Principle
- **Unified Principle:** `Common Native Platform Engine + Creator-Controlled KB-Worksheet JSON Configuration`
- **Security Alignment (Phase 5 CR-01):** All interactive worksheets run inside Dream Project's built-in React Interactive Player using validated, data-only **KB-Worksheet JSON** configurations—never untrusted raw HTML or uploaded JavaScript.
- **1-Tap Configuration Presets:** Alongside granular custom controls, creators can apply quick presets (e.g., *Self-Learning Practice*, *CBSE Board Practice*, *Junior Activity*, or *Timed Exam-Style Worksheet*) to configure feedback, timer, and review behavior in one step.

---

## 3. Extensible Question Engine & Mixed Question Support
The engine uses a modular question-renderer architecture so new question types can be added over time without rewriting core worksheet logic:
- **Supported Core Question Types:**
  - Single-Choice MCQ
  - Multiple-Correct / Multiple-Select MCQ
  - True / False
  - Fill in the Blank (with case-insensitive and accepted-synonym matching)
  - Short Answer & Long Answer
  - Match the Following
  - Drag & Drop / Arrange & Ordering
  - Image-Based Questions, Image Hotspot & Label Diagram
  - Numerical Answer (with optional decimal/range tolerance) & Formula / Equation-Based Questions
  - Passage / Comprehension & Case / Scenario-Based Questions
- **Seamless Mixed Question Types:** A single worksheet can combine any mix of question types (e.g., `Q1 MCQ → Q2 Fill in the Blank → Q3 Match → Q4 Numerical → Q5 Case Study`) without needing a separate "Mixed Mode".
- **Mobile-First Touch Support:** Interactive types like `Drag & Drop`, `Ordering`, and `Label Diagram` support **Tap-to-Select / Tap-to-Place** alongside touch dragging so students on Android phones can solve them effortlessly.
- **Manual Question Ordering:** Creators define exact question order manually (automatic question shuffling is excluded from Phase 7 and handled separately in Phase 8 for Quizzes/Mock Tests).

---

## 4. Worksheet Layouts & Question Palette Navigation
Creators choose how questions are presented and navigated:
- **Supported Layouts:**
  1. **Single Question View:** Displays one question per screen with focused mobile ergonomics.
  2. **Full Page View:** Displays multiple or all questions in a scrollable vertical sheet.
  3. **Question Palette Drawer / Bar:** Quick-jump navigation grid allowing direct question selection alongside `Previous / Next` controls (creator-configurable).
- **Creator-Controlled Palette Status Indicators:**
  - `Current Question`
  - `Answered`
  - `Unanswered`
  - `Marked for Review`
  - Extensible for future custom status tags.

---

## 5. Creator-Controlled Feedback & Grading Model
- **Three Feedback Modes:**
  1. **Instant Feedback:** Displays Correct/Incorrect status and step-by-step explanation immediately after answering each question.
  2. **End-of-Worksheet Feedback:** Reveals feedback and explanations only after final worksheet submission.
  3. **No Feedback:** Hides answer feedback (useful for teacher-graded or strict self-evaluation practice).
- **Objective Auto-Grading vs. Subjective Evaluation:**
  - **Auto-Graded Types:** MCQs, Multi-Select, True/False, Fill-in-the-Blank, Match, Ordering, Hotspot, Label Diagram, and Numerical questions calculate scores automatically.
  - **Subjective Types (`Short Answer` / `Long Answer`):** Support creator-provided **Model Answer & Key Points** for student self-evaluation in self-learning mode, or `Pending Teacher Review` status when assigned inside a Teacher/Mentor course.

---

## 6. Configurable Scoring System
Scoring rules are defined declaratively inside the worksheet's JSON configuration:
- Uniform marks per question or custom per-question marks
- Optional negative marking (with configurable deduction rules)
- Optional partial marking (for multi-select, match-the-following, or multi-step questions)
- Total maximum marks and percentage calculation

---

## 7. Submission, Answer Editing & Attempt Rules
- **Submission Modes:** Supports **Auto-Save + Manual Final Submit** (and automatic auto-submit if a configured countdown timer expires).
- **Pre-Submission Answer Editing:** Students can navigate back to any previous question and modify their answers freely before clicking **Final Submit** (unless restricted by specific worksheet configuration). Once submitted, answers lock for that attempt.
- **Unlimited Practice Attempts:** By default, Interactive Worksheets allow **Unlimited Attempts** so students can master concepts through repeated practice.
- **Best Score + Full Attempt History:** For multiple attempts, the system preserves **Best Score** as the primary mastery benchmark alongside a complete chronological **Attempt History** (rather than letting a casual retry overwrite a student's best performance).
- **Guest Practice Mode (Phase 4 Alignment):** Unauthenticated visitors can attempt public worksheets in Guest Mode with instant on-screen results, while permanent attempt history and cloud auto-save require login.

---

## 8. Creator-Controlled Result & Answer Review Visibility
Creators decide exactly what students see after submission:
- **Result Breakdown Components:** Total Score, Percentage, Correct Count, Wrong Count, Unattempted Count, Question-wise Performance, and Attempt History.
- **Answer Review & Explanation Controls:**
  - Show or hide Correct Answers
  - Show or hide Step-by-Step Explanations
  - Restrict review to **Wrong Questions Only** or allow **All Questions**
  - Enable or disable the post-submit **Review Answers** screen

---

## 9. Automatic Progress Save, Continue / Start Again & Timer Controls
- **Resilient Auto-Save Progress:** Student responses are saved automatically in the background (with local browser buffering during temporary network drops and cloud sync on reconnect) to protect against accidental page refresh, app closure, or interrupted study sessions.
- **Continue vs. Start Again:** Returning to an unfinished worksheet prompts the student to either **Continue** from their last saved state or **Start Again** as a fresh attempt.
- **Optional Countdown Timer:** Timers are optional and creator-controlled (`Untimed` by default for practice, or `Timed` for exam drills).
- **Creator-Controlled Pause:** Creators decide whether students can **Pause** a timed worksheet or whether the clock runs continuously.
- **Mid-Session Exit Timer Behavior (Creator-Controlled):** If a student exits a timed worksheet midway and returns later, the timer follows the creator's configured rule:
  1. **Resume:** Continues counting down from the remaining time.
  2. **Reset:** Restarts the attempt with the full configured time.
  3. **Expire:** Marks the timed session as expired/auto-submitted.

---

## 10. Strict System Separation
The Interactive Worksheet Engine remains architecturally distinct from:
- **Quiz & Mock Test System (Phase 8)** — which introduces question/option randomization, strict exam proctoring rules, and fixed attempt caps.
- **Live Room System (Phase 9)** — which governs real-time synchronized host-controlled sessions and live leaderboards.
- **Course Assessment Gradebook (Phase 10)** — which governs formal batch grading policies.

---

## 11. Core Principles Locked in Phase 7 (Provisional Freeze)
1. Single native React engine powered by XSS-safe **KB-Worksheet JSON** configurations (`Common Engine + Creator Configuration`).
2. Supports 15+ extensible question types and mixed question types within a single worksheet, with mobile-friendly touch fallbacks.
3. Supports manual question ordering, `Single Question` and `Full Page` layouts, and configurable `Question Palette` status indicators.
4. Supports `Instant`, `End-of-Worksheet`, and `No Feedback` modes, plus clear separation between auto-graded objective items and model-answer/teacher-reviewed subjective items.
5. Configurable scoring (custom per-question marks, negative marking, partial marking) and creator-controlled result/review visibility.
6. Supports **Unlimited Attempts**, preserving **Best Score** alongside **Attempt History**.
7. Automatic progress saving enables **Continue / Start Again**, paired with creator-controlled **Optional Timer**, **Pause**, and **Resume / Reset / Expire** rules.

---

## 12. Phase Status
- **Phase 7:** ✅ COMPLETED — PROVISIONAL FREEZE
- **Next Phase:** Phase 8 — Quiz & Mock Test System
