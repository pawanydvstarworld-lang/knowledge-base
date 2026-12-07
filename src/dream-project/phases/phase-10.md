---
phase: Phase 10
title: Teacher Management System
status: Provisional Freeze
summary: Central Teacher/Mentor Management Dashboard for independent Courses/Batches, student rosters, targeted assignments, learning sequences, text announcements, and progress views.
---

# Phase 10 — Teacher Management System

- **Status:** COMPLETED — PROVISIONAL FREEZE
- **Development Status:** Parallel Sandbox Active (Production Build Gated)
- **Inherits:** Phase 0 Governance, Phase 1 Vision, Phase 2 Workspaces, Phase 3 Roles, Phase 4 Library, Phase 5 Upload Security, Phase 6 Attribution, Phase 7 Worksheets, Phase 8 Quizzes/Mock Tests & Phase 9 Live Room Engine

---

## 1. Phase Objective
The objective of Phase 10 is to define a **Central Management Dashboard** where a Teacher (or Peer Mentor for peer batches) can organize and manage Courses/Batches, Students, Content, Assignments, Quizzes, Mock Tests, Live Rooms, and Results/Progress—built on top of the foundational systems frozen in Phases 2 through 9.

---

## 2. Central Teacher Management Dashboard
The dashboard serves as a modular, extensible command center with the following primary sections:
- **Students** (Course/Batch rosters & Individual Student views)
- **Courses / Batches** (Independent learning-management workspaces)
- **Content** (Open Library contributions & Personal/Private content)
- **Assignments** (Individual & Batch-level task distribution)
- **Quiz** (Practice & Assessment Quizzes)
- **Mock Test** (Sectional exam simulations)
- **Live Rooms** (Flagship YouTube Live + Synchronized Quiz/Worksheet sessions)
- **Results & Progress** (Individual & Course/Batch summary views)
- **Future Teacher Tools** (Extensible module slot)

---

## 3. Course / Batch Workspace Independence & Single Ownership
- **Logical Isolation:** Every Course or Batch operates as an independent management workspace with its own student roster, content sequence, assignments, quizzes, mock tests, Live Rooms, announcements, progress summary, and settings (`Public` / `Private`, join rules, permissions).
- **Single Primary Owner Rule:** Each Course/Batch has **one Primary Teacher/Mentor Owner**. Co-teachers, multiple managers, and collaborative faculty permissions are intentionally excluded from Phase 10.
- **Role Alignment:** Admin-approved `Teachers` manage official academic Courses/Batches, while `Peer Mentors` (unlocked via `Become a Mentor` in Phase 6) use the same single-owner structure for peer-learning batches.

---

## 4. Student Management & Roster Lifecycle
- **Management Granularity:** Teachers manage students **Course/Batch-wise** as well as **Individually**. Custom student sub-tags or arbitrary sub-groups are excluded from Phase 10.
- **Three Course / Batch Joining Methods (Aligned with Phase 2):**
  1. **Open Join:** Any eligible logged-in student joins immediately.
  2. **Approval Required:** Student submits a join request; Teacher reviews and clicks `Approve` or `Reject`.
  3. **Invite / Add:** Teacher directly adds a student or shares a Course **Invite Link / QR Code**.
- **Student Removal & Historical Data Safety:** Removing a student from a Course/Batch immediately revokes access to future `Restricted` batch materials and private Live Rooms, while preserving the student's historical completed quiz/worksheet attempts in their personal `Study Space`.

---

## 5. Content Placement, Ownership & Learning Sequence
- **Two Content Placement Options (Aligned with Phases 4–6):**
  1. **Open Content Library:** Published publicly for open discovery and reusable inside any Course/Batch.
  2. **Personal Content / My Content:** Kept non-public (`Private` or `Restricted`) and assigned exclusively to selected Courses/Batches or individual students.
- **Reuse & Attribution Carry-Forward (Phase 6):**
  - **Direct Use / Assign:** Stays live-linked to the original resource so students automatically receive the latest published version, preserving `Original Creator` and `Distributor` attribution.
  - **Copy to My Content:** Creates an independent copy with explicit visibility selection (`Public` / `Private` / `Restricted`) while preserving `Original Creator` credit.
- **Curriculum Organization & Sequence:**
  `Create / Upload → Open Library OR Personal Content → Assign → Organize Sequence`
  - Inside a Course/Batch, Teachers organize items by **Chapters**, **Topics**, **Learning Sequence / Order**, **Due Dates / Deadlines**, **Mandatory vs. Optional** flags, and logical **Prerequisites**.

---

## 6. Assignments & Status Tracking
- **Assignment Targets:** Assign any supported resource (`Study Material`, `Worksheet`, `Interactive Worksheet`, `Quiz`, `Mock Test`, or `Assignment`) either to an **Individual Student** or to an **Entire Course / Batch**.
- **Tracked Submission & Deadline States:**
  - `Completed` vs. `Not Completed`
  - `On-time`, `Late`, or `Missed` (relative to configured due date)
- **Manual Status Override (With Audit Flag):** Teachers can manually update or override a student's completion status when required (e.g., offline notebook verification or excused delay); manual updates record a `Teacher Verified / Manual Override` flag and timestamp for clear auditability.

---

## 7. Text-Only Course Announcements
- Teachers can post **plain text-only announcements** to a Course/Batch feed.
- **Phase 10 Scope & Safety Guardrail:** File attachments, clickable external links, and push-notification infrastructure are excluded from Phase 10 (preventing external spam/phishing links in student feeds while keeping announcement delivery lightweight).

---

## 8. Two-Tier Progress & Results Views
Teachers monitor learning outcomes through two core views (detailed charts, comparisons, and privacy matrices deferred to Phase 12):
1. **Individual Student View:** Displays basic profile, enrolled courses, assigned activities, completion status, Quiz/Mock Test/Worksheet results, and chronological learning history.
2. **Course / Batch Summary View:** Displays overall cohort completion rates, assignment status breakdowns, and aggregated activity performance.

---

## 9. Explicit Scope Exclusions in Phase 10
- **Dedicated Attendance System Excluded:** Phase 10 does not track Live Room attendance logs, manual roll-call attendance, or automatic attendance via worksheet completion.
- **Other Deferred Items:** Co-teacher collaboration, custom student sub-groups, attachment-based announcements, advanced analytics charts (Phase 12), privacy matrices (Phase 14), and database/API schemas (Phases 17–18).

---

## 10. Teacher Management System Tree
- **TEACHER / MENTOR MANAGEMENT DASHBOARD**
  - ├── **COURSES / BATCHES (Single-Owner Isolated Workspaces)**
  - │   ├── Joining (`Open Join` • `Approval Required` • `Invite Link / QR / Direct Add`)
  - │   ├── Curriculum Sequence (`Chapters` • `Topics` • `Order` • `Deadlines` • `Mandatory/Optional`)
  - │   ├── Text-Only Announcements
  - │   └── Course Settings (`Public / Private` • Join Rules)
  - ├── **STUDENTS**
  - │   ├── Course / Batch Roster Management
  - │   └── Individual Student Learning & Result View
  - ├── **CONTENT & ASSIGNMENTS**
  - │   ├── Open Library vs. Personal (`Private / Restricted`) Placement
  - │   ├── Assign to Individual Student OR Whole Course/Batch
  - │   └── Status Tracking (`On-time` • `Late` • `Missed` • `Manual Override`)
  - └── **ASSESSMENTS, LIVE ROOMS & PROGRESS**
  -     ├── Quizzes, Mock Tests & Interactive Worksheets
  -     ├── Flagship Live Room Launcher & Telemetry
  -     └── Individual & Course/Batch Summary Views

---

## 11. Core Principles Locked in Phase 10 (Provisional Freeze)
1. Central Teacher Dashboard unifies Students, Courses/Batches, Content, Assignments, Quizzes, Mock Tests, Live Rooms, and Progress.
2. Every Course/Batch is an independent workspace governed by **one Primary Owner** (no co-managers in Phase 10).
3. Students are managed Course/Batch-wise and individually, supporting `Open Join`, `Approval Required`, and `Invite / QR / Direct Add`.
4. Content/activities can be assigned to an **Individual Student** or an **Entire Course/Batch**, organized into Chapters, Topics, Sequences, and Deadlines.
5. Teachers track `Completed / Not Completed` and `On-time / Late / Missed` statuses with audited manual override support.
6. Announcements are strictly **text-only** in Phase 10, and a dedicated **attendance system is excluded**.
7. Progress reporting provides **Individual Student View** and **Course / Batch Summary View** (with deep analytics deferred to Phase 12).

---

## 12. Phase Status
- **Phase 10:** ✅ COMPLETED — PROVISIONAL FREEZE
- **Next Phase:** Phase 11 — Student Study System
