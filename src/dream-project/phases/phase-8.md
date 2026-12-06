---
phase: Phase 8
title: Quiz & Mock Test System
status: Provisional Freeze
summary: Distinct Quiz and Mock Test architectures powered by a declarative JSON assessment engine, question bank randomization, polling, sectional mock exams, and strict attempt/timer rules.
---

# Phase 8 — Quiz & Mock Test System

- **Status:** COMPLETED — PROVISIONAL FREEZE
- **Development Status:** Parallel Sandbox Active (Production Build Gated)
- **Inherits:** Phase 0 Governance, Phase 1 Vision, Phase 2 Workspaces, Phase 3 Roles, Phase 4 Library, Phase 5 Security (`CR-01`/`CR-02`), Phase 6 Contribution & Phase 7 Worksheet Engine

---

## 1. Phase Objective
The objective of Phase 8 is to define the conceptual and functional architecture for **Quizzes** and **Mock Tests** as distinct assessment systems on Dream Project, built on a clean separation of responsibilities:
- **Assessment Engine & Config Layer (`Native React Assessment Engine + Declarative KB-Assessment JSON`):** Governs question papers, sections, randomization, timers, negative marking, and exam interaction rules safely without executing untrusted user-uploaded JavaScript (aligned with Phase 5 `CR-01`).
- **Platform Management Layer:** Governs hosting, access control (`Open`, `Assigned`, `Live Room`), student identity, course/batch assignments, attempt persistence, and analytics.

---

## 2. Quiz vs. Mock Test — Core Functional Distinction

| Feature | Quiz System | Mock Test System |
| :--- | :--- | :--- |
| **Primary Purpose** | Quick practice, knowledge checks, chapter/topic drills & polling | Full-length examination simulation (School, CBSE Board & Competitive) |
| **Question Style** | Primarily MCQ, Multi-Select, Assertion-Reason & Interactive Polls | Full exam patterns (MCQs, Assertion-Reason, Case Study, Numerical & Subjective) |
| **Question Selection** | Fixed Question Set OR Random Selection from a Question Bank | Fixed Exam Paper (every eligible student receives the exact same paper) |
| **Question & Option Order** | Creator-controlled: Fixed Order OR Automatic Randomization | Fixed Paper Order (no random paper generation in Phase 8) |
| **Sections** | Single unified question stream | Multi-section exam structure (e.g., Section A, B, C, D) |
| **Attempt Policy** | Practice Quiz (Unlimited) OR Assessment Quiz (Creator-capped) | Exam-configured (1 Official Attempt default + optional Practice Re-attempt) |
| **Timer** | Optional countdown (per-quiz or per-question) | Optional full-exam countdown timer with timestamp integrity |
| **Negative Marking** | Configurable (ON/OFF & deduction value) | Configurable at exam, section, or individual question level |
| **Live Room Support** | Supported (Host-controlled live quiz/poll) | Supported (Scheduled/synchronized live mock exam) |

---

## 3. Quiz System Architecture

### 3.1 Supported Quiz Question Formats
Built on the extensible question engine from Phase 7:
- Single-Correct MCQ
- Multiple-Correct / Multiple-Select MCQ
- Assertion & Reason
- Interactive Polling (Scored & Non-Scored)
- Extensible for future rapid-response formats without core platform rewrites.

### 3.2 Polling Rules & Vote Integrity
- **Scored Poll:** Evaluates against a creator-defined target option and contributes to quiz score.
- **Non-Scored Poll:** Collects student opinions or classroom pulse checks and displays live/post-submit response distribution percentages.
- **Single-Vote Enforcement:** To prevent skewed poll distributions, each authenticated student can submit **only 1 vote** on a non-scored poll.

### 3.3 Quiz Question Selection & Ordering
- **Selection Modes:**
  1. **Fixed Quiz:** Creator defines the exact question list manually.
  2. **Question Bank Quiz:** Creator links a tagged Question Bank and configures how many questions to draw automatically per attempt.
- **Ordering Modes:**
  1. **Fixed Order:** Questions appear in the creator's exact sequence.
  2. **Random Order:** Questions (and optionally answer options) shuffle automatically per attempt.

### 3.4 Quiz Attempt Models
- **Practice Quiz:** Allows unlimited attempts for self-paced mastery.
- **Assessment Quiz:** Enforces a creator-defined maximum attempt limit (e.g., 1, 2, or 3 attempts).

---

## 4. Mock Test System Architecture

### 4.1 Fixed Exam Paper & Multi-Section Structure
- In Phase 8, every Mock Test uses a **Fixed Exam Paper** prepared by the creator so all eligible students are evaluated on the exact same standard paper in the exact same order.
- **Sections & Pattern Customization:** Creators can organize questions into exam sections (matching CBSE Board or competitive patterns), define per-section instructions, assign per-question or per-section marks, and apply predefined exam UI presets (e.g., *CBSE Board Pattern*, *Competitive CBT Pattern*) without losing custom control.

### 4.2 Mock Test Timer & Anti-Refresh Clock Integrity
- Timers are optional (`Timer ON/OFF`) and creator-configured with custom duration.
- **Timestamp-Verified Countdown:** When a timed Mock Test starts, the server/session records the official start timestamp so refreshing the browser or reopening the app never resets the remaining exam duration. Auto-submission triggers automatically when time expires.

### 4.3 Granular Negative Marking
- Creators configure negative marking cleanly in the test configuration:
  - Negative Marking `ON / OFF`
  - Uniform deduction (e.g., `-0.25` or `-1` mark per wrong answer)
  - Section-specific or question-specific negative marking overrides (unattempted questions incur zero penalty).

### 4.4 Official Attempt vs. Practice Re-Attempt
- By default, assigned Mock Tests enforce **1 Official Attempt** to preserve fair exam benchmarking.
- Creators may optionally enable **Post-Exam Practice Re-Attempts**, allowing students to retry the paper for learning without overwriting their official exam score or rank.

---

## 5. Unified Access Models (`Open + Assigned + Live Room`)
Both Quizzes and Mock Tests support three delivery channels:
1. **Open Access:** Discoverable in the Open Content Library; eligible users can attempt independently (with Guest Practice preview for public items per Phase 4).
2. **Assigned Access:** Assigned directly by a Teacher/Mentor to specific Students, Batches, or Courses with optional due windows.
3. **Live Room Access:** Conducted in a real-time host-controlled session (detailed session controls, join gates, and leaderboards defined in Phase 9).

---

## 6. Answer Change & Navigation Rules
- **Pre-Submission Answer Control (Creator-Configured):**
  - **Standard Exam Navigation:** Students can jump between questions/sections and modify or clear answers freely before clicking **Final Submit**.
  - **Strict Sequential Mode:** Creators can optionally lock answers once a student moves to the next question.
- **Resilient Auto-Save:** Selected responses auto-save continuously in the background to protect students against accidental page refreshes or brief network drops during long tests.
- **Post-Submission Lock:** Once submitted (manually or via timer expiry), answers are permanently locked for that attempt.

---

## 7. Two-Layer Assessment Architecture Diagram
- **DREAM PROJECT ASSESSMENT ECOSYSTEM**
  - ├── **PLATFORM LAYER (Hosting & Governance)**
  - │   ├── Access Control (`Open` / `Assigned` / `Live Room`)
  - │   ├── Course, Batch & Student Identity Management
  - │   ├── Attempt Caps, Official Score & Result Persistence
  - │   └── Progress & Cohort Analytics Integration
  - └── **ASSESSMENT LAYER (Native React Engine + KB-Assessment JSON)**
  -     ├── Declarative Question Paper & Multi-Section Structure
  -     ├── Question Bank Selection & Randomization Rules
  -     ├── Timestamp-Verified Timer & Auto-Submit Logic
  -     └── Marking Scheme, Negative Marking & Poll Distribution

---

## 8. Deferred Technical Specifications
Detailed database schemas, API payloads, and result-ingestion pipelines are intentionally deferred to:
- **Phase 9 — Live Room System:** Real-time synchronization, host controls, and live competitive leaderboards.
- **Phase 12 — Progress & Analytics:** Cross-test mastery graphs and teacher cohort reports.
- **Phases 17 & 18 — Technical & Development Architecture:** Score storage schema, anti-cheating telemetry, and server-side grading validation.

---

## 9. Core Principles Locked in Phase 8 (Provisional Freeze)
1. **Quiz** and **Mock Test** are distinct systems with separate defaults and rules.
2. All assessments execute safely inside Dream Project's **Native React Assessment Engine** configured via **Declarative KB-Assessment JSON** (zero raw user-uploaded JS).
3. **Quizzes** support Fixed or Question Bank selection, Fixed or Random order, Practice (unlimited) or Assessment (capped) attempts, and Scored/Non-Scored single-vote **Polls**.
4. **Mock Tests** enforce a Fixed Exam Paper and Fixed Order across all students, supporting multi-section layouts, granular negative marking, timestamp-verified timers, and 1 Official Attempt default.
5. Both Quizzes and Mock Tests support **Open**, **Assigned**, and **Live Room** access modes.
6. Pre-submission answer editing is creator-controlled with continuous background auto-save; post-submission answers lock permanently.

---

## 10. Phase Status
- **Phase 8:** ✅ COMPLETED — PROVISIONAL FREEZE
- **Next Phase:** Phase 9 — Live Room System
