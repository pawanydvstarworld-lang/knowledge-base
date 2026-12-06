---
phase: Phase 2
title: User & Workspace Model
status: Provisional Freeze
summary: Dual Study and Creator/Mentor workspaces, persistent course connections, temporary Live Rooms, and competitive leaderboard rules.
---

# Phase 2 — User & Workspace Model

- **Status:** COMPLETED — PROVISIONAL FREEZE
- **Development Status:** Parallel Sandbox Active (Production Build Gated)
- **Inherits:** Phase 0 Governance & Phase 1 Open Learning Community Vision

---

## 1. Phase Objective
The objective of Phase 2 is to define the structural model for users, workspaces, courses, and live sessions:
- Dual Workspace Architecture (`Study Space` & `Creator / Mentor Space`)
- Role-based Workspace Priority & Capability Boundaries
- Three-tier `My Learning` Separation (`Recent` vs. `Saved` vs. `Assigned`)
- Multi-Course Connection Model (Bidirectional Joining & Independent Course Settings)
- Live Room Relationship & Competitive Leaderboard Governance

---

## 2. Two Primary Workspaces
Every registered user account contains two integrated workspaces:
- **Study Space:** Focused on learning, content discovery, practice, assessments, and progress tracking.
- **Creator / Mentor Space:** Focused on creating content, managing courses, mentoring learners, and hosting Live Rooms.
- **Governance Layer Note:** Platform administration operates separately via the restricted Admin Control Panel (Phase 15) rather than as a public user workspace.

---

## 3. Workspace Priority & Access Rules
Both workspaces are accessible to every user, with default priority determined by account context:
- **Student Account:** Primary = `Study Space` | Secondary = `Basic Creator Space`
- **Teacher / Mentor Account:** Primary = `Creator / Mentor Space` | Secondary = `Study Space`
- **Core Principle:** Primary space does not mean exclusive access. Students can create study resources in their Creator Space, and Teachers/Mentors can explore and learn in their Study Space.

---

## 4. Study Space (Personalized Learning Home)
The Study Space serves as a unified learning home so students do not need to jump across disconnected tools:
- **Conceptual Flow:** `Continue → Discover → Learn → Practice → Assess → Track Progress`
- **Core Study Home Sections:**
  - Continue Learning (Recent / Active items)
  - My Courses (Enrolled persistent courses)
  - Teacher / Mentor Assigned Learning
  - Saved Learning (Bookmarked resources)
  - Open Content Library & Recommended Content
  - Live Rooms (Active Open & Course-linked sessions)
  - Practice, Quizzes & Mock Tests
  - Progress & Mastery Overview

---

## 5. My Learning — Three-Way Data Separation
The data model must maintain strict separation between three distinct learning states:
1. **Recent / Active Learning:** Content or activities recently opened or currently in progress (`Continue Learning`).
2. **Saved Learning:** Content explicitly bookmarked or saved by the student (`Add to My Learning`).
3. **Teacher / Mentor Assigned Learning:** Content, worksheets, quizzes, or mock tests assigned by a connected Teacher/Mentor.
- **Architectural Rule:** `Recent Learning ≠ Saved My Learning ≠ Teacher Assigned Learning`

---

## 6. Creator / Mentor Space & Safety Boundaries
- **Unified Role Model:** Teacher and Mentor remain a single unified `Teacher / Mentor` concept—never split into separate platform roles.
- **Core Creator / Mentor Capabilities:**
  - **Content Creation:** Notes, PDFs/Documents, Static Worksheets, Interactive Worksheets, Quizzes, and Mock Tests.
  - **My Content Management:** Manage `Drafts`, `Published`, `Private`, and `Restricted / Shared` items.
  - **Live Rooms:** Create, launch, control, monitor, and close live activity sessions.
  - **Course & Learner Management:** Manage enrolled students, assign activities, and view cohort results/analytics.
- **Minor Safety & Quality Boundary (Aligned with Phase 1):**
  - Both Students and Teachers receive a basic Creator Space for creating notes, quizzes, and worksheets.
  - Students can create `Private` or peer-shared (`Restricted`) study materials, whereas publishing directly to the **Public Open Library** and hosting **Public Open Live Rooms** require **Approved Teacher/Mentor** status (or Verified Contributor approval).

---

## 7. Multi-Course Connection Architecture
- **Teacher / Mentor Multi-Course Structure:** A single Teacher/Mentor can create and manage multiple independent courses (e.g., `Class 10 Maths`, `Polynomials Special Batch`, `Foundation Maths`).
- **Student Multi-Course Structure:** A Student can join multiple courses across different Teachers/Mentors independently (e.g., `Maths → Mahesh Sir`, `Science → Neha Ma'am`, `English → Rahul Sir`).
- **Follow vs. Course Enrollment Distinction:**
  - **Following a Teacher/Mentor:** Lightweight public connection to follow updates and receive general guidance.
  - **Course Connection:** Persistent formal enrollment enabling structured syllabus paths, assignments, private Live Rooms, and progress tracking.
- **Bidirectional Joining Methods:**
  - **Teacher / Mentor → Student:** Invite Link, QR Code, or Direct Invitation.
  - **Student → Teacher / Mentor:** Course Join button, Invite Link, QR Code, or Join Request.
- **Course Access Modes:** Each course independently configures `Open Join` (instant enrollment) or `Approval Required` (teacher approves join request).
- **Independent Course Management:** Every course maintains its own student roster, join requests, announcements, assigned content, results, analytics, and privacy settings (`Public` / `Private`).

---

## 8. Live Room Architecture & Competitive Rules
- **Persistent Course vs. Temporary Live Room:**
  - **Course Connection** = Persistent ongoing learning relationship.
  - **Live Room** = Temporary session-based activity participation (Quiz, Mock Test, or Interactive Worksheet).
- **Critical Rule — No Automatic Permanent Link:** `Live Room Join ≠ Teacher / Mentor Connection`. Participating in a Live Room does not automatically enroll the student into the host's permanent course roster after the session ends.
- **Room Visibility Modes:**
  - **Open Live Room:** Any eligible student can enter directly via the `JOIN` button from the Study Space Live Rooms feed.
  - **Private Live Room:** Restricted to connected course/batch learners; non-enrolled students see a `Join Course / Request Access` prompt (detailed permission flow in Phase 9).
- **Teacher / Mentor Host vs. Student Participant Rule:**
  - In a competitive Live Room hosted by a Teacher/Mentor, the host acts strictly as **Host / Controller / Observer** and **cannot** be a competitive participant.
  - **Leaderboard Rule:** Competitive leaderboards, ranks, and score distributions are calculated exclusively from **Eligible Student Participants** so host actions never distort student rankings.
  - *(Note: When a Teacher/Mentor joins another educator's session via their own Study Space, they participate in learner/observer mode without affecting student competition metrics.)*
- **Multi-Room Independence:** A Teacher/Mentor can create and manage multiple independent Live Rooms for different activities.

---

## 9. Homepage Live Activity Counters (Aligned with Unified Role Model)
- The public homepage header may display real-time platform activity counters aligned with our unified role model:
  - `Live Students`
  - `Live Teachers / Mentors`
  - `Active Live Rooms` (optional)
- **Technical Deferral:** Exact presence heartbeat intervals, inactivity timeouts, and cached aggregation rules will be finalized in Phase 17 (Technical Architecture) to keep database reads lightweight.

---

## 10. Overall User & Workspace Tree
- **REGISTERED USER**
  - ├── **STUDY SPACE** (Primary for Students | Secondary for Teachers)
  - │   ├── Continue Learning (Recent) & Saved Learning
  - │   ├── My Courses & Teacher Assigned Learning
  - │   ├── Open Content Library & Discover Courses
  - │   ├── Live Rooms (Open & Course-Linked)
  - │   └── Practice, Quizzes, Mock Tests & Progress
  - └── **CREATOR / MENTOR SPACE** (Primary for Teachers | Basic Access for Students)
  -     ├── Create Content (Notes, PDFs, Worksheets, Quizzes, Mock Tests)
  -     ├── My Content (Drafts, Published, Private, Restricted)
  -     ├── Courses (Roster, Requests, Assignments, Settings, Analytics)
  -     └── Live Rooms (Host, Control, Monitor, Student Leaderboard)

---

## 11. Core Architectural Rules Locked in Phase 2 (18 Rules)
1. Both Student and Teacher/Mentor have Study + Creator capabilities.
2. Student's primary workspace is `Study Space`.
3. Teacher/Mentor's primary workspace is `Creator / Mentor Space`.
4. Students can connect to multiple Courses and multiple Teachers/Mentors independently.
5. Teachers/Mentors can create and manage multiple independent Courses.
6. Teachers/Mentors can create and host multiple independent Live Rooms.
7. Course connection is a persistent learning relationship.
8. Live Room participation is temporary and session-scoped.
9. `Live Room Join ≠ Teacher / Mentor Connection` (no auto-enrollment on session exit).
10. A Teacher/Mentor cannot act as a competitive participant in their hosted Live Room.
11. Teacher/Mentor scores and ranks are excluded from competitive student leaderboards.
12. Students can discover available rooms from a dedicated `Live Rooms` section in Study Space.
13. Open Live Rooms support direct one-tap `JOIN`.
14. Private Live Rooms guide non-members through Course/connection access.
15. Every Course supports configurable `Open Join` or `Approval Required` access modes.
16. Teachers/Mentors can share Course access via Invite Link, QR Code, or Direct Invite.
17. Students can connect via Join Request, Invite Link, QR Code, or direct Course Join.
18. Every Course maintains isolated student lists, settings, assignments, and analytics.

---

## 12. Phase Status
- **Phase 2:** ✅ COMPLETED — PROVISIONAL FREEZE
- **Next Phase:** Phase 3 — Authentication & Account Structure
