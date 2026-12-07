---
phase: Phase 9
title: Live Room System (Flagship Real-Time Class & Quiz Engine)
status: Provisional Freeze
summary: Flagship synchronized Live Room combining Teacher YouTube Live floating/split video, Delay Sync Offset, real-time Quiz/Worksheet delivery, Fastest-Finger tracking, and per-student live rank HUD.
---

# Phase 9 — Live Room System (Flagship Core Feature)

- **Status:** COMPLETED — PROVISIONAL FREEZE (Priority Flagship Architecture)
- **Development Status:** Parallel Sandbox Active (Production Build Gated)
- **Inherits:** Phase 0 Governance, Phase 1 Vision, Phase 2 Workspaces, Phase 3 Roles, Phase 6 Attribution, Phase 7 Worksheet Engine & Phase 8 Quiz/Mock Test Rules

---

## 1. Phase Objective & Flagship Vision
The Live Room System is Dream Project's **#1 Flagship Feature**, creating an interactive real-time classroom where:
- A Teacher or Peer Mentor goes live on **YouTube Live** (configured directly from the Teacher Dashboard) while simultaneously conducting a synchronized **Quiz, Mock Test, or Interactive Worksheet**.
- Every participating student watches the Teacher's live video inside a **draggable floating Picture-in-Picture (PiP) screen or docked side-by-side panel** while solving questions live on the same screen.
- The engine tracks **who answered correctly first (Fastest-Finger speed)** and displays a **real-time Topper & Personal Live Rank HUD** directly on every individual student's screen.

---

## 2. Live Video Integration, Latency Sync & Multi-Source Support

### 2.1 Zero-Server-Cost YouTube Live Primary Architecture
- Live Rooms embed **YouTube Live** (`Unlisted` for private/batch classes or `Public` for open sessions) rather than heavy proprietary video servers, keeping streaming infrastructure free and adaptive on slow mobile networks.
- **Multi-Source Extensibility:** While YouTube Live is the primary default, the video player adapter supports optional secondary public stream links (such as Facebook Public Live) if needed in future expansions.
- **Recommended Stream Settings:** Teachers are guided to use **YouTube Studio Ultra-Low Latency (~2–4s delay)** at **720p (30fps)** for optimal mobile clarity and minimal lag. *(Teacher onboarding also notes YouTube's 50-subscriber requirement for direct mobile app live streaming versus immediate desktop/OBS streaming).*

### 2.2 Teacher Dashboard Video Feed & Delay Sync Controls
Inside the Host / Teacher Dashboard, the educator controls:
- **Paste / Update Stream Link & Instant Embed Check:** Entering a YouTube Live URL validates embedding permissions immediately; if embedding is restricted on YouTube, the dashboard warns the host and provides students a fallback pop-up link.
- **Instant Visibility Toggle:** `Show Live Video` / `Hide Video` / `Switch Stream URL` pushes updates in real time to all connected students without refreshing their quiz progress.
- **Video Delay Sync Offset (`0s | 3s | 5s | 8s`):** Because live streams carry natural broadcast latency (~2–15 seconds depending on YouTube latency settings), the Teacher Dashboard includes a configurable **Delay Sync Offset**. When the Host clicks `Push Question`, the system delays displaying the question on student screens by the selected offset so the question appears at the exact moment the Teacher's voice reaches students.

### 2.3 Responsive Student Screen Layout & Mobile UX Guards
- **Desktop & Tablet Layout (Side-by-Side Split View):** Displays the Teacher's live video in a dedicated side panel alongside the active Quiz / Interactive Worksheet.
- **Mobile Phone Layout (Draggable Floating PiP / Docked Mini-Player):** Displays the Teacher's live video in a docked top player or a **draggable Floating PiP mini-screen** with 1-tap expand, dock, or audio-only minimize controls so question text and option buttons stay clear.
- **Mobile Browser Autoplay & Exit Protection:**
  - Tapping `JOIN LIVE ROOM` initiates playback, paired with a prominent **`🔊 Unmute Teacher`** button on the mini-player to satisfy mobile browser audio policies.
  - An **Exit Confirmation Guard** prevents accidental Android back-button presses from kicking a student out mid-quiz.

---

## 3. Fastest-Finger Speed Tracking & Individual Student Live Rank HUD

### 3.1 Authoritative Fastest-Finger Speed (`responseTimeMs`)
- When a question becomes active on student screens, the session records both the server activation timestamp and the client render timestamp (`questionRenderedAt`), validated against server clock bounds to prevent clock-tampering.
- Upon answer submission, exact response time (`responseTimeMs`) is calculated.
- **First Correct Responder Spotlight:** After a question is locked or revealed, both the Teacher Dashboard and every student's screen highlight **who answered correctly first** (e.g., `⚡ Fastest Answer: Aarav (1.8s)`) along with the Top 3 fastest correct responders for that question.

### 3.2 Individual Student Screen Live HUD (Topper + Personal Rank)
When Live Leaderboard is enabled by the Host, every participating student sees a real-time **Personal Rank & Topper Bar** directly on their own screen:
- **🏆 Current Topper (#1):** Displays the current #1 student's name, avatar, and score.
- **📊 Your Live Rank:** Displays the student's exact live rank (e.g., `Rank #4 of 62`), updating dynamically after each question.
- **🎯 Personal Stats & Streak:** Displays current score, correct/wrong count, consecutive correct streak, and points needed to reach the next rank.

---

## 4. Scalable Real-Time Sync & Compact Leaderboard Architecture
- **Preventing $N^2$ Mobile Read Overload:** To ensure smooth performance on budget Android phones even with 200+ concurrent students, individual students do not subscribe to every other student's raw answer node.
- **Compact `leaderboardSummary` Node:** Each student writes only to their own response path, while a lightweight summary node broadcasts only the **Top 10 Leaderboard**, **Current Question Top 3 Fastest**, and **Total Participant Count**, keeping bandwidth and database reads minimal.
- **Network Drop Resilience:** Built-in local offline buffering queues student answer taps during brief 4G/5G drops and syncs automatically on reconnect.

---

## 5. Host vs. Participant Role & Eligibility Rules (Aligned with Phases 2, 3 & 6)
- **Who Can Create & Host a Live Room:**
  - Verified **`Teacher`** accounts (can host both `Open` and `Private/Batch` Live Rooms).
  - **`Peer Mentor`** accounts unlocked via `Become a Mentor` (can host peer-learning Live Rooms).
  - Default **`Student`** accounts join strictly as participants (`Become a Mentor` must be activated first to host).
- **Strict Non-Competitive Host Rule (`Host ≠ Participant`):**
  - The Teacher/Mentor acts exclusively as **Host + Controller + Observer** and is excluded from the student competitive leaderboard and rank calculations.

---

## 6. Supported Live Room Activities & Pacing Modes
- **Supported Activity Types (Extensible):**
  1. **Live Quiz** (MCQ, Multi-Select, Assertion-Reason, Live Polls)
  2. **Live Mock Test** (Timed sectional exam simulation)
  3. **Live Interactive Worksheet** (Step-by-step guided problem solving)
  4. Future extensible interactive activity modules.
- **Two Live Session Pacing Modes:**
  1. **Teacher-Paced Mode (Synchronized):** Host controls which question appears on all student screens simultaneously (`Push Q1 → Lock → Reveal → Push Q2`)—ideal for live YouTube teaching.
  2. **Self-Paced Live Mode:** All participants solve questions at their own speed within the live session window while watching the Teacher's stream and live leaderboard.

---

## 7. Teacher Dashboard Live Controls, Device Setups & 4-Tier Monitoring
- **Supported Teacher Operating Setups:** Dashboard onboarding supports **2-Device Mode** (Device 1 streaming YouTube Live, Device 2 controlling the Quiz Dashboard), **Laptop/PC Split Mode**, and **Android Split-Screen Mode** so single-phone camera pause issues are avoided.
- **Session Controls:** `Start Room`, `Pause / Resume`, `Push Next Question`, `Lock Question`, `Reveal Answer`, `End Room`, and `Reset / Export Summary`.
- **Stream & Interaction Controls:** `YouTube Live Link` (`Show / Hide`), `Video Delay Sync Offset`, `Leaderboard ON / OFF`, and `Participant Interaction ON / OFF` (`Live Chat`, `Quick Reactions`, `Raise Hand`).
- **4-Level Participant Monitoring:**
  - **Level 1 — Presence:** Total joined count, active vs. disconnected students.
  - **Level 2 — Activity Status:** Waiting, solving, submitted, or completed.
  - **Level 3 — Live Answer & Speed Telemetry:** Per-question option distribution (`% A / B / C / D`), Fastest Correct Responder (`⚡ First Correct`), and live student score/status matrix (`Q1 ✅ | Q2 ❌ | Q3 ⏳`).
  - **Level 4 — Extensible Telemetry:** Future focus/engagement indicators.
- **Visibility Control:** Host decides whether student names/ranks are shown publicly on the room leaderboard or restricted to each individual student (`Personal Rank Only`).

---

## 8. Live Room Access & Non-Persistent Connection Rule
- **Access Modes:**
  1. **Open Room:** Discoverable in Study Space `Live Rooms` feed; any eligible logged-in student joins in 1 tap.
  2. **Private / Batch-Restricted Room:** Restricted to enrolled students of selected Courses/Batches (with `Join Course / Request Access` prompt for non-members).
  3. **Direct Room Link / Room Code:** Instant entry for invited participants.
- **Critical Architectural Rule (`Live Room Join ≠ Permanent Connection`):**
  - Participating in a Live Room is strictly temporary for that session and does not automatically enroll a student into the Host's permanent Course roster. Persistent connections require the separate Course Join flow.

---

## 9. Session Ending, Post-Live Summary & Optional Rating
- **Dual Ending Modes:** `Manual End` (Host clicks `End Room`) or `Auto End` (when configured questions/timers finish or inactivity timeout triggers).
- **Post-Live Student Experience:** Immediately upon session end, students view their final rank, total score, accuracy percentage, fastest-answer highlights, and creator-permitted answer explanations.
- **Optional Teacher / Mentor Rating (Anti-Abuse Protected):**
  - After session completion, participants see an optional, non-compulsory rating prompt for the Host.
  - Only authenticated students who actually participated in that session can submit **1 rating** (exact rating scale, review moderation, and aggregation rules finalized in Phases 12, 14 & 15).

---

## 10. Live Room Flagship Architecture Tree
- **DREAM PROJECT LIVE ROOM ENGINE**
  - ├── **HOST / TEACHER DASHBOARD**
  - │   ├── YouTube Live Stream Feed (`Show / Hide / Embed Check` + `Delay Sync Offset`)
  - │   ├── Synchronized Pacing (`Start / Pause / Push Q / Lock / Reveal / End`)
  - │   ├── Classroom Toggles (`Leaderboard ON/OFF` • `Chat/Reactions/Raise Hand`)
  - │   └── Live Telemetry (`Fastest Responder` • `Option %` • `Student Matrix`)
  - └── **STUDENT LIVE SCREEN (Desktop Split / Mobile Floating PiP)**
  -     ├── Floating / Docked YouTube Live Video Player (`Unmute` & `Exit Guard`)
  -     ├── Synchronized Activity Player (`Quiz` / `Mock Test` / `Worksheet`)
  -     ├── Live HUD (`🏆 Current Topper #1` • `📊 Your Live Rank` • `⚡ Fastest Answer`)
  -     └── Post-Live Scorecard, Answer Review & Optional Host Rating

---

## 11. Core Principles Locked in Phase 9 (Provisional Freeze)
1. Live Room combines **Teacher YouTube Live Video** (controlled from Teacher Dashboard with **Video Delay Sync Offset**) and **real-time synchronized Quizzes, Mock Tests, and Interactive Worksheets**.
2. Student UI adapts automatically: **Side-by-Side Split View** on Desktop/Tablet and **Draggable Floating PiP / Docked Mini-Player** on Mobile with unmute and exit guards.
3. Authoritative response timing accurately determines **Fastest-Finger First Correct Responders** per question.
4. When Leaderboard is enabled, every student sees **Current Topper (#1)**, **Their Own Live Rank**, and **Fastest Answer highlights** directly on their individual screen via a scalable compact summary node.
5. Only `Teachers` and `Peer Mentors` can host Live Rooms; Hosts are excluded from student leaderboards (`Host ≠ Participant`).
6. `Live Room Join ≠ Permanent Connection`; sessions end via `Manual End` or `Auto End`, followed by personal scorecards and an optional participant-verified Host rating.

---

## 12. Phase Status
- **Phase 9:** ✅ COMPLETED — PROVISIONAL FREEZE (Flagship Live Room Architecture Locked)
- **Next Phase:** Phase 10 — Teacher Management System
