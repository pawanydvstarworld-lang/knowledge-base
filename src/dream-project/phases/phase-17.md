---
phase: Phase 17
title: Technical Architecture
status: Provisional Freeze
summary: Server-portable technical architecture covering React/Vite frontend layering, Firebase MVP backend, 9-node real-time database schema, security rules, and Custom Domain & Dedicated Server migration readiness.
---

# Phase 17 — Technical Architecture

- **Status:** COMPLETED — PROVISIONAL FREEZE
- **Development Status:** Frontend Complete; Backend Wiring Gated Behind Phase 17 Freeze
- **Inherits:** Phase 0 Governance, Phases 2–6 Workspace/Library/Security/Attribution Rules, Phases 7–9 Assessment & Flagship Live Room Engines, Phases 10–12 Dashboards/Stars & Phases 13–16 Discovery/Moderation/Admin/Design

---

## 1. Phase Objective
The objective of Phase 17 is to define a clean, secure, low-maintenance, and **server-portable technical architecture** that powers all functional requirements from Phases 1 through 16—enabling immediate launch on **Vercel + Firebase** while ensuring seamless future migration to a **Custom Domain and Dedicated Server** without rewriting frontend UI screens.

---

## 2. Two-Stage Infrastructure & Portability Strategy
- **Stage 1 — Serverless MVP Stack (Immediate Launch):**
  - **Frontend Hosting & CDN:** React 18 + Vite 5 + Bootstrap 5.3 deployed on Vercel (supporting custom domain binding with SSL).
  - **Authentication:** Firebase Authentication (Email/Password, Google Sign-In, Email OTP 2FA, and role-based access).
  - **Real-Time & Core Database:** Firebase Realtime Database for sub-second Live Room synchronization, live chats, assignments, and Star progress.
  - **Binary File Storage:** Firebase Storage with short-lived signed download URLs for static educational files (`PDF`, `DOC/DOCX`, `PPT/PPTX`, `PNG/JPG/WEBP`).
  - **Lightweight Edge Functions:** Vercel Serverless Functions for short-lived signed URL generation, PDF-to-KB-Worksheet JSON AI extraction, and step-up Admin verification.
- **Stage 2 — Dedicated Server & Custom Domain Migration (Future Scale):**
  - Designed so Dream Project can transition to an independent domain and self-hosted/dedicated backend server (e.g., Node.js + WebSockets + managed database/object storage) via DNS switch and service-adapter swap without rebuilding React UI components.

---

## 3. Four Architectural Portability & Isolation Rules
1. **Dynamic Origin & Environment Configuration:** No `.vercel.app` URL or fixed domain is hardcoded in application logic. All share links, Live Room invites, QR codes, and canonical SEO URLs derive dynamically from `window.location.origin` or `VITE_APP_URL`.
2. **Strict Service Layer Isolation (`src/dream-project/services/`):** React UI components never call Firebase SDK methods directly. All backend operations route through modular service adapters (`authService.js`, `liveRoomService.js`, `contentService.js`, `progressService.js`, `storageService.js`, `adminService.js`) so swapping Firebase for a custom server requires updating only the service layer.
3. **Platform-Neutral JSON Schemas:** All interactive worksheets, quizzes, mock tests (`KB-Worksheet JSON`), user records, courses, and Star ratings follow clean, standard JSON schemas for straightforward data export and migration.
4. **Legacy Production Isolation:** All new Dream Project code lives under `src/dream-project/` and all database nodes reside under the `dreamProject/` root path—keeping existing production routes and legacy `session/` live worksheets isolated and unaffected.

---

## 4. Four-Tier Application Layer Architecture
- **Layer 1 — Presentation Layer (`React 18 + Vite 5 + React Router v6 + Bootstrap 5.3`):** Role-separated workspaces (`Study Space`, `Creator / Mentor Workspace`, `Admin Panel`), semantic `--kb-*` Light-Mode-first CSS tokens, mobile bottom navigation, and responsive Live Room Floating PiP / Split-View players.
- **Layer 2 — State, Role Guards & Offline Buffer Layer:** `DreamAuthContext` for session/role state, route guards (including 2-Step Admin Lock), and local browser storage buffering for mid-quiz/worksheet network drops.
- **Layer 3 — Swappable Service Adapter Layer (`src/dream-project/services/`):** Clean async functions and real-time subscription hooks decoupling UI components from backend providers.
- **Layer 4 — Backend, Security Rules & Storage Infrastructure:** Firebase Auth, Realtime Database, Storage, and Vercel Serverless Functions.

---

## 5. Master Database Schema (`dreamProject/` Root)
All platform entities map to nine structured, normalized JSON branches:

1. **`dreamProject/users/{uid}`**
   - `uid`, `name`, `username` (`@username`), `photoURL`, `role` (`student` | `teacher` | `moderator` | `super_admin`), `mentorTier` (`none` | `contributor` | `full_mentor`), `isVerifiedEducator` (`boolean`), `isMinor` (`boolean`), `routineEnabled` (`boolean`), `blockedUsers`, `copyrightStrikes`, `accountStatus` (`active` | `restricted` | `suspended` | `banned`), `createdAt`.
2. **`dreamProject/usernames/{username}`**
   - Maps lowercase `@username` to `{ uid, reservedUntil }` to guarantee uniqueness and enforce the 7-day soft-delete reservation rule (Phase 3).
3. **`dreamProject/courses/{courseId}`**
   - `title`, `description`, `subject`, `classGrade`, `ownerId` (single primary owner per Phase 10), `visibility` (`public` | `private`), `joinMode` (`open` | `approval` | `invite`), `inviteCode`, `starIncludedCategories` (`quiz`, `mock`, `worksheet`), `roster/{studentUid}`, `sequence`, and plain-text `announcements`.
4. **`dreamProject/content/{contentId}`**
   - `title`, `keywords`, `derivedTags`, `subject`, `classGrade`, `chapter`, `topic`, `contentType`, `language`, `board`, `visibility` (`public` | `private` | `restricted`), `allowedBatches`, `status` (`draft` | `published` | `archived` | `trash` | `hold`), `version`, `originalCreatorId`, `sourceLicense`, `sha256Hash`, `storagePath`, `assessmentId`, and `stats` (`views`, `likes`, `dislikes`, `saves`, `downloads`).
5. **`dreamProject/assessments/{assessmentId}`**
   - Stores XSS-safe **KB-Worksheet / Quiz / Mock Test JSON** configurations: `mode` (`worksheet` | `quiz` | `mock`), `layout`, `feedbackMode`, `timerConfig`, `attemptPolicy`, `negativeMarking`, `sections`, and sanitized `questions` array.
6. **`dreamProject/userProgress/{uid}`**
   - `stars`: `overall`, `bySubject/{subject}`, `byCategory/{quiz|mock|worksheet}`, `trend` (`improving` | `steady` | `needs_revision`).
   - `attempts/{assessmentId}`: `bestScore`, `officialAttempt`, `attemptCount`, and chronological `history`.
   - `myLearning`: `recent`, `saved`, `folders/{folderId}`, `assigned/{assignmentId}`, and `routine`.
7. **`dreamProject/distributorReach/{studentUid}_{contentId}`**
   - Stores `{ firstDistributorId, contentId, studentUid, createdAt }` to enforce `Unique Student + Unique Content` counting and the immutable **First Distributor Rule** (Phase 6).
8. **`dreamProject/liveRooms/{roomId}` (Flagship Real-Time Engine)**
   - `meta`: `hostId`, `title`, `activityId`, `activityType`, `accessMode` (`open` | `private`), `courseId`, `youtubeUrl`, `showVideo`, `delaySyncSec` (`0` | `3` | `5` | `8`), `leaderboardEnabled`, `chatEnabled`.
   - `state`: `status` (`waiting` | `active` | `paused` | `ended`), `pacingMode` (`teacher` | `self`), `currentQ`, `questionActivatedAt`, `isLocked`, `isRevealed`.
   - `responses/{qIndex}/{uid}`: `selected`, `isCorrect`, `responseTimeMs`, `submittedAt`.
   - `leaderboardSummary`: Compact broadcast object containing only **Top 10 Rankers**, **Current Q Top 3 Fastest Responders**, and **Total Participant Count** so 200+ concurrent learners run smoothly on budget Android devices without read overload.
9. **`dreamProject/governance/` (Safety, Copyright & Admin)**
   - `adminTop20`: Ordered list of up to 20 curated featured content IDs.
   - `copyrightBlocklist/{sha256Hash}`: Permanent fingerprint records of removed copyrighted files.
   - `reports/{reportId}`: Category, target ID, evidence screenshot path, `priority` (`critical` auto-assigned for minor safety), `status` (`pending` | `under_review` | `resolved` | `rejected`), and resolution notes.
   - `supportChats/{threadId}`: User-to-Admin hybrid live/offline support messages.
   - `auditLogs/{logId}`: Append-only immutable administrative action log.

---

## 6. File Storage, Validation & Anti-Leak Pipeline (Phases 5 & 6)
- **Upload Gate:** Client-side and server-side checks enforce allowed formats (`PDF`, `DOC/DOCX`, `PPT/PPTX`, `PNG`, `JPG/JPEG`, `WEBP`), verify binary magic-byte signatures, compute `SHA-256` hashes against `copyrightBlocklist`, and block raw `.html`, `.js`, `.svg`, and macro-enabled Office files (`.docm`, `.pptm`, `.xlsm`).
- **Delivery Security:** Files are stored in isolated storage paths; `Public` downloads use short-lived signed URLs for authenticated users, while `Private` and `Restricted` documents render inside the Smart Learning Reader with download/print disabled and a dynamic `@student_username` watermark.

---

## 7. Authoritative Database & Storage Security Rules
Backend security rules enforce platform invariants independently of frontend UI controls:
- **Privilege Escalation Lock:** Authenticated users can update their own profile fields and unlock `mentorTier` (`contributor` | `full_mentor`), but cannot self-assign `role: "teacher"`, `role: "super_admin"`, or `isVerifiedEducator: true`.
- **Visibility Enforcement:** `Private` and `Restricted` content and courses are readable only by their owner and verified enrolled batch members.
- **Live Room Integrity:** The Live Room `hostId` is blocked from writing to `responses/` (`Host ≠ Participant`), and response timestamps are bounded against server time.
- **Single-Vote & Rating Guards:** Non-scored polls and post-live Host ratings allow at most one write per authenticated participant `uid`.
- **Minor Safety & Contact Filter:** Chat writes validate message length and strip/block 10-digit phone numbers, email addresses, and unauthorized external URLs.
- **Immutable Audit Logs:** `dreamProject/governance/auditLogs/{logId}` permits creation (`!data.exists()`) by authorized Admins/Moderators while forbidding updates or deletions across all roles.

---

## 8. Performance, Offline Resilience & Budget-Device Optimization
- **Code Splitting:** Heavy modules (`LiveRoom`, `TeacherDashboard`, `AdminPanel`, `SmartReader`) load via `React.lazy` and `Suspense` so initial page loads stay fast on 4G connections.
- **Offline Tolerance:** In-progress worksheet and quiz answers cache locally in `localStorage` and sync automatically via Firebase's offline queue when connectivity resumes.
- **Asset Discipline:** Illustrations use compressed `WebP` or lightweight `SVG` files rather than heavy 3D WebGL bundles.

---

## 9. Core Principles Locked in Phase 17 (Provisional Freeze)
1. **Two-Stage Portability:** Launches immediately on **Vercel + Firebase** while maintaining clean service-layer isolation (`src/dream-project/services/`) and dynamic origin URLs for seamless future migration to a **Custom Domain and Dedicated Server**.
2. **Legacy Safety:** All new code (`src/dream-project/`) and data (`dreamProject/`) remain isolated from existing production worksheets (`session/`).
3. **Scalable 9-Node Schema:** Supports all Phase 1–16 features, including compact `leaderboardSummary` broadcasting for 200+ concurrent Live Room students.
4. **Authoritative Backend Security:** Enforces role locks, `Host ≠ Participant`, `SHA-256` piracy hash blocking, minor chat contact shields, and immutable append-only audit logs.

---

## 10. Phase Status
- **Phase 17:** ✅ COMPLETED — PROVISIONAL FREEZE
- **Next Phase:** Phase 18 — Development & Implementation Roadmap (Step-by-Step Backend Wiring Plan)
