---
phase: Phase 11
title: Student Study System
status: Provisional Freeze
summary: Unified Student Study Space balancing Teacher-managed Courses and independent learning, three-tier My Learning, optional Daily Routine Manager, Performance Calendar, and two-tier Be a Mentor unlock.
---

# Phase 11 — Student Study System

- **Status:** COMPLETED — PROVISIONAL FREEZE
- **Development Status:** Parallel Sandbox Active (Production Build Gated)
- **Inherits:** Phase 0 Governance, Phase 1 Vision, Phase 2 Workspaces, Phase 3 Roles, Phase 4 Library, Phase 5 Upload Security, Phase 6 Attribution, Phase 7 Worksheets, Phase 8 Quizzes/Mock Tests, Phase 9 Live Room Engine & Phase 10 Teacher Management

---

## 1. Phase Objective
The objective of Phase 11 is to define a complete, student-first **Study Space** where a learner can seamlessly combine Teacher/Mentor-guided learning with self-paced independent study, Open Content Library discovery, live sessions, personal routine planning, and performance tracking—without ever locking the student into a purely teacher-dependent workflow.

---

## 2. Core Learning Philosophy (`Course Learning ≠ Entire Learning`)
- **Parallel Managed + Independent Learning:**
  - When a student joins a Course/Batch, Teacher/Mentor-managed learning (`Course → Subject → Chapter → Topic → Content/Activities`) takes structured priority inside that Course.
  - Simultaneously, the student retains unrestricted freedom to explore the Open Content Library, search topics, practice independent worksheets/quizzes, and save personal study resources (`Course Learning ≠ Student's entire learning`).
  - Connecting to a Teacher/Mentor is **optional**, never mandatory.

---

## 3. Student Study Home Architecture (Priority-First Mobile Layout)
To prevent vertical scroll overload on mobile screens while keeping all 12 core capabilities accessible (final UI styling deferred to Phase 16), Study Home follows a scannable priority hierarchy:
- **Top Header:** User Profile chip, Quick Search Bar, and `☰` Hamburger Side Menu.
- **Performance Snapshot Strip:** Quick glance at Today's Assigned Tasks, Completed vs. Pending Tasks, Completion %, Overall Performance %, Quiz/Mock Test/Worksheet summaries, and active Study Streak (exact formulas finalized in Phase 12).
- **Priority Action Zone:** `Continue Learning` (recent active items) and `Assigned Learning` (upcoming deadlines & priority tasks).
- **Structured & Open Learning Shelves:** `My Courses`, `Independent Learning` (`Class / Subject → Chapter → Topic → Content/Activity`), `Open Content Library`, and optional `Recommended Content`.
- **Live & Growth Cards:** `Live Teachers & Mentors` (with live room join badges) and a dismissible `Be a Mentor` invitation card.
- **Personal Managers:** Quick access to `Daily Routine Manager` (when toggled ON) and `Performance Manager`.

---

## 4. `My Learning` Organization (Three-Way Separation + Personal Folders)
Aligned with Phase 2 and Phase 4, `My Learning` cleanly separates managed and independent resources:
1. **Recent / Active Learning:** Automatically tracks recently viewed or in-progress materials.
2. **Teacher / Mentor Assigned Learning:** Displays individual and Course/Batch assignments with clear indicators for `Assigned`, `Due Date / Deadline`, `Priority`, `Pending`, `In Progress`, `Completed`, `Late`, and `Missed`.
3. **Saved Content & Personal Folders:** Students manually bookmark accessible content and organize it into custom personal folders (e.g., `Maths`, `Science`, `Important`, `Revision`), retaining latest-version auto-linking and deleted-item tombstones from Phase 4.

---

## 5. Search, Open Content Library & Content Actions
- **Universal Accessible Search:** Searches across all `Public` library items plus `Private`/`Restricted` resources from the student's joined Courses/Teachers (ranking algorithms defined in Phase 13).
- **Supported Library Formats:** Notes, PDFs/Documents, Worksheets, Interactive Worksheets, Quizzes, Mock Tests, Question Banks, Question Papers, Flashcards, Explanations, and External Educational Resources.
- **Standard Content Actions:** `View / Read`, `Save to My Learning`, `Practice / Attempt`, `Share / Copy Link`, and `Download` (strictly governed by Phase 4 & Phase 6 rules: Public PDFs downloadable after login; Private/Restricted files and interactive assessments non-downloadable).

---

## 6. Two Separate Student Managers: Routine vs. Performance
The student receives two distinct personal management systems:

### 6.1 Manager 1 — Daily Routine Manager (`Time + Schedule + Study Routine`)
- **Purpose:** Personal daily timetable, study time blocks, personal study tasks, and scheduled sessions for assigned tasks.
- **Strict Deadline Separation Rule:** `Change in Routine ≠ Change in Assignment Deadline`. Scheduling or rescheduling an assigned task inside the Routine Manager helps personal planning but never alters the Teacher/Mentor's official due date. Completing an assignment automatically updates its linked routine task status.
- **Optional `ON / OFF` Toggle:** Non-mandatory; students can toggle `Daily Routine Manager` `OFF` to hide routine UI clutter from Study Space without affecting `Performance Manager`. Toggling it `OFF` preserves existing routine data in case the student turns it back `ON` later via Settings/Menu.

### 6.2 Manager 2 — Performance Manager (`Performance + Progress + History`)
- **Two-Level Performance Breakdown:**
  1. **Activity-Wise Performance:** Separate metrics for Task Completion %, Quiz %, Mock Test %, Interactive Worksheet %, and other activities (weighting and formulas finalized in Phase 12).
  2. **Overall Performance:** Combined longitudinal learning performance indicator.
- **Date-Wise Performance Calendar:** Clicking any local calendar date opens a detailed daily learning log showing that day's Overall Performance %, Assigned/Completed/Pending/Missed tasks, and individual Quiz, Mock Test, and Interactive Worksheet attempts.

---

## 7. Live Teachers & Mentors Discovery & Live Room Access
- **Live Teachers & Mentors Section:** Displays active/relevant educators with Profile Photo, Name, Role (`Verified Teacher` / `Peer Mentor`), Subjects, Classes, relevance rank (Phase 13), and live status (`Open`, `Private`, or `Restricted`).
- **Session Entry Rules (Aligned with Phase 9):**
  - **Open Live Room:** Direct 1-tap `JOIN`.
  - **Private / Restricted Live Room:** Prompts the student with the relevant Course/Batch `Join / Request Access` flow.
  - Joining a Live Room never creates a permanent Teacher/Mentor connection (`Live Room Join ≠ Permanent Connection`).

---

## 8. Two-Tier `Be a Mentor` Unlock (`Learn + Contribute + Mentor`)
- **Non-Permanent Card Cooldown:** The `Be a Mentor` card on Study Home can be dismissed/ignored by the student; ignoring hides it for a session cooldown window rather than permanently deleting the option, while unlocking Mentor mode permanently hides the promotional card.
- **Two Progressive Mentor Tiers (Aligned with Phases 3, 5 & 6):**
  1. **Option 1 — Content Contributor:** Unlocks basic Creator Space capabilities to upload and share educational content (`Public`, `Private`, `Restricted`) with a basic Mentor profile, subject to Phase 5 copyright attestation and quality gates.
  2. **Option 2 — Full Access Mentor:** Unlocks full peer-mentorship and management tools (managing peer students, Courses/Batches, assignments, quizzes, mock tests, peer Live Rooms, and batch results). **Mandatory Gate:** Requires completing the **Mandatory Mentor Profile Form** (Name, Photo, Bio, Class/Grade, Subjects, Skills) before unlocking.
- **Identity Preservation:** Activating either Mentor tier never terminates the user's `Student` identity or learning progress—enabling `Learn + Contribute + Mentor` on a single unified account.

---

## 9. Student Side Menu (`☰`) & Profile Controls
- Accessible from the Study Home Header (`☰` Hamburger Menu / Side Slider):
  - `Profile` (Basic Information & Update Profile per Phase 3 `@username` rules)
  - `Account Settings`
  - `Daily Routine Manager` (`ON / OFF` toggle & schedule)
  - `Performance Manager` (Reports & Calendar)
  - Workspace Switcher (when Mentor capabilities are active)

---

## 10. Student Study Architecture Tree
- **STUDENT STUDY SPACE**
  - ├── **HEADER (`Profile` • `Quick Search` • `☰ Menu`)**
  - ├── **PERFORMANCE SNAPSHOT STRIP**
  - ├── **MANAGED LEARNING (`My Courses` • `Assigned Learning` with Deadlines & Status)**
  - ├── **INDEPENDENT LEARNING (`Class/Subject → Chapter → Topic` • `Open Library` • `Recommended`)**
  - ├── **MY LEARNING (`Recent` • `Assigned` • `Saved Content` + `Personal Folders`)**
  - ├── **LIVE TEACHERS & MENTORS (`Open` & `Course-Restricted` Live Rooms)**
  - ├── **BE A MENTOR (`Option 1: Content Contributor` • `Option 2: Full Access Mentor` via Mandatory Form)**
  - └── **TWO PERSONAL MANAGERS**
  -     ├── `Daily Routine Manager` (`Timetable` • `Personal Tasks` • `ON/OFF Toggle`)
  -     └── `Performance Manager` (`Activity-wise %` • `Overall %` • `Date-wise Performance Calendar`)

---

## 11. Core Principles Locked in Phase 11 (Provisional Freeze)
1. Managed Course learning and independent self-learning run side-by-side (`Course Learning ≠ Student's entire learning`).
2. `My Learning` cleanly separates `Recent Learning`, `Assigned Learning`, and `Saved Content` (with custom `Personal Folders`).
3. `Daily Routine Manager` is optional (`ON/OFF`), preserves data when toggled off, and never alters official Teacher assignment deadlines (`Change in Routine ≠ Change in Assignment Deadline`).
4. `Performance Manager` tracks activity-wise and overall performance alongside a date-wise **Performance Calendar** learning history.
5. `Live Teachers & Mentors` allows 1-tap entry to Open Live Rooms and Course-gated entry to Private Live Rooms without creating permanent auto-connections.
6. `Be a Mentor` offers two progressive tiers—**Content Contributor** and **Full Access Mentor** (gated by a Mandatory Mentor Form)—while keeping all Student learning features intact on one account.

---

## 12. Phase Status
- **Phase 11:** ✅ COMPLETED — PROVISIONAL FREEZE
- **Next Phase:** Phase 12 — Progress & Analytics

---

## 13. Master Roadmap Progress (Phases 0–23)
- Phase 0 — Project Reset & Rules: `Completed / Provisional Freeze`
- Phase 1 — Vision & Core Purpose: `Completed / Provisional Freeze`
- Phase 2 — User & Workspace Model: `Completed / Provisional Freeze`
- Phase 3 — Authentication & Account: `Completed / Provisional Freeze`
- Phase 4 — Open Content Library: `Completed / Provisional Freeze`
- Phase 5 — Content Creation & Upload: `Completed / Provisional Freeze (CR-01 & CR-02)`
- Phase 6 — Contribution & Download System: `Completed / Provisional Freeze`
- Phase 7 — Interactive Worksheet Engine: `Completed / Provisional Freeze`
- Phase 8 — Quiz & Mock Test System: `Completed / Provisional Freeze`
- Phase 9 — Live Room System (Flagship): `Completed / Provisional Freeze`
- Phase 10 — Teacher Management System: `Completed / Provisional Freeze`
- Phase 11 — Student Study System: `Completed / Provisional Freeze`
- Phase 12 — Progress & Analytics: `Pending`
- Phases 13–23: `Pending`
