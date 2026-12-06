---
phase: Phase 3
title: Authentication & Account
status: Provisional Freeze
summary: Unified account identity, Student-Mentor mode switching, verified Teacher role, username rules, and recovery architecture.
---

# Phase 3 — Authentication & Account

- **Status:** COMPLETED — PROVISIONAL FREEZE
- **Development Status:** Parallel Sandbox Active (Production Build Gated)
- **Inherits:** Phase 0 Governance, Phase 1 Vision & Phase 2 Dual Workspace Model

---

## 1. Phase Objective
The objective of Phase 3 is to establish the core authentication, identity, role-switching, profile, and account security foundation for Dream Project:
- Frictionless Signup & Login (Email/Password + Google OAuth)
- Reconciled Role Architecture (`Student ↔ Peer Mentor` mode switching + verified `Teacher` role)
- Unique Username & Progressive Public Profile System
- Reliable Password Recovery & Basic Account Security

---

## 2. Authentication & Signup Methods
Users can register and sign in using two primary methods:

### Method 1 — Standard Email & Password Signup
- Required fields at signup:
  - Full Name
  - Email Address *(required to guarantee self-service password recovery without SMS OTP cost)*
  - Mobile Number *(optional at signup, editable in profile)*
  - Password *(minimum 6 characters)*
  - Initial Role Selection (`Student`, `Peer Mentor`, or `Teacher`)

### Method 2 — Continue with Google (1-Tap OAuth)
- Direct authentication via Google account on both Signup and Login screens.
- After first-time Google sign-in, the user completes a lightweight onboarding step to confirm their **Username**, **Initial Role**, and **Class/Subject**.

---

## 3. Reconciled Role & Identity Architecture
To maintain full alignment with Phase 1 and Phase 2 (which avoid splitting professional educators into separate Teacher/Mentor roles) while supporting student peer-leadership, accounts operate under two base identities:

### 3.1 Learner Account (`Student` ↔ `Peer Mentor Mode`)
- **Student Mode (Default for Learners):**
  - Accesses `Study Space` as primary workspace.
  - Joins Courses, explores the Open Content Library, attempts Quizzes/Mock Tests/Interactive Worksheets, participates in Live Rooms, and hosts peer study rooms.
- **Peer Mentor Mode (Senior Student / Peer-Learning Leader):**
  - Activated by students who want to guide juniors/classmates, create study notes/quizzes, organize peer courses, and host peer Live Rooms.
  - **No Admin Approval Needed:** Any learner can toggle `Peer Mentor Mode` without creating a separate account (subject to Phase 1 public library moderation rules).

### 3.2 Professional Teacher Account (`Teacher`)
- **Distinct Verified Educator Identity:**
  - Represents formal teachers and educators.
  - **Verification Gate:** Requires Admin verification/approval (aligned with the existing Knowledge Base approval workflow) before publishing directly to the public Open Library or hosting official public Live Rooms.
  - **Capabilities:** Creates/manages official Courses, assigns graded Worksheets/Quizzes/Mock Tests, hosts Live Rooms, and views full cohort analytics.
  - **Study Space Access:** Teachers retain access to `Study Space` in learner/observer mode without losing their core `Teacher` identity.

---

## 4. Seamless `Student ↔ Peer Mentor` Mode Switching
- **Single Account, Dual Mode:** A learner account can switch between `Student Mode` and `Peer Mentor Mode` anytime from the workspace switcher.
- **Data Preservation:** Switching modes never creates a duplicate account; all progress, saved items, courses, and created content remain intact under one user ID.
- **Teacher Role Stability:** A verified `Teacher` account does not downgrade to a student account; when joining another educator's session to learn, it enters `Learner / Observer Mode`.

---

## 5. Live Room Role & Leaderboard Fairness Rules
Role capability and competitive leaderboard eligibility are strictly separated:
- **Host / Creator (`Student`, `Peer Mentor`, or `Teacher`):** Can create, control, and monitor their own Live Room, but **cannot** be a competitive participant in a room they host (`Host ≠ Participant`).
- **Student (in Student Mode):** Can join eligible Live Rooms as a **Competitive Participant** and receive a leaderboard rank.
- **Peer Mentor (in Mentor Mode):** Cannot join another Live Room as a competitive participant; must switch to **Student Mode** to compete on student leaderboards.
- **Teacher (in Learner / Observer Mode):** Can join another educator's Live Room to observe or practice, but joins as **Unranked / Practice-Only** by default so professional teachers do not skew school student leaderboard rankings.
- **Core Leaderboard Rule:** Only eligible learners participating in Student Mode receive competitive ranks.

---

## 6. Password Policy & Recovery Rules
### 6.1 Initial Password Policy
- Minimum **6 characters** required.
- Uppercase, lowercase, numbers, and special characters are recommended but not mandatory in the initial release to reduce signup friction.

### 6.2 Forgot Password & Recovery
- **Supported Methods:**
  1. **Email OTP Verification** sent to the registered email address.
  2. **Secure Password-Reset Link** sent to the registered email address.
- **Security Rules:**
  - Existing passwords are always hashed and **never** displayed or sent in plain text.
  - Every recovery flow requires setting a brand-new password.
  - Google-authenticated users can always sign back in via Google or set a backup password via email reset.

---

## 7. Account Verification Rules
- **Immediate Onboarding:** Learners can activate their account and start studying immediately after signup without blocking on email OTP.
- **Progressive Verification Gates:** Verified email/Google status is required before:
  - Requesting `Teacher` verification
  - Publishing public content or hosting public Live Rooms
  - Requesting permanent account deletion

---

## 8. Unique Username & Progressive Public Profile
### 8.1 Username System (`/profile/@username`)
- Every user receives a unique handle (e.g., `@pawan123`) accessible at `/profile/pawan123`.
- **Validation Rules:**
  - Length: **4 to 20 characters**.
  - Allowed characters: lowercase letters (`a-z`), numbers (`0-9`), and underscores (`_`).
  - Case-insensitive uniqueness (`@Pawan123` and `@pawan123` resolve to the same handle).
  - Reserved system terms (`admin`, `support`, `teacher`, `mentor`, `official`, `knowledgebase`, `dream-project`) are blocked.
- **UX Features:** Real-time availability check while typing, automatic available username suggestions if taken, and a cooldown rule on frequent username changes (to prevent impersonation).

### 8.2 Progressive Profile Model
- Only essential details are collected at signup; users enrich their profile later via **My Profile**:
  - Display Name, Profile Photo, `@username`, Bio / About
  - Student details: Class / Grade & Interests
  - Teacher/Mentor details: Subjects, Qualifications & Teaching Experience
  - Public showcase of published Courses and Open Library contributions
- **Privacy Controls:** Granular visibility (`Public`, `Connected Users Only`, `Private`) will be finalized in Phase 14 (Safety & Privacy).

---

## 9. Account Security, Multi-Device & Deletion Rules
### 9.1 Initial Security Scope
- Core features included: **Change Password**, **Forgot Password**, and **Logout** (current device and all devices).
- Advanced features (user-facing 2FA, login device history, active session manager) are deferred to post-MVP expansion (while Admin routes remain protected by the existing 2-Step Admin Lock).

### 9.2 Multi-Device Login
- Users can log in across multiple devices (e.g., phone + laptop), subject to a reasonable concurrent session cap to be finalized in Phase 17 (Technical Architecture).

### 9.3 Account Deletion Flow
- Requires explicit user intent, password or Google re-authentication, and final confirmation.
- **Grace Period & Data Integrity:** Accounts enter a **7-day soft-delete grace period** before permanent erasure to prevent accidental loss. Public educational content contributed to the community is anonymized/retained (per Phase 14 moderation rules) so enrolled students do not lose active course materials.

---

## 10. Default Landing Workspace After Login
- **Student (Default):** Opens `Study Space`
- **Peer Mentor (Active Mode):** Opens `Creator / Mentor Space`
- **Teacher (Approved):** Opens `Creator / Mentor Space` *(Pending teachers see a clear verification status banner while retaining Study Space access)*
- Users can switch spaces anytime via the main navigation bar.

---

## 11. Core Principles Locked in Phase 3 (Provisional Freeze)
1. Signup supports **Email + Password** (with mandatory recovery email) and **Continue with Google**.
2. Base identities separate **Learner Accounts** (`Student ↔ Peer Mentor` mode switching) from **Admin-Verified Teacher Accounts**.
3. Switching between `Student` and `Peer Mentor` preserves one unified account ID and all user data.
4. No host can compete in their own Live Room; only learners in `Student Mode` receive competitive leaderboard ranks.
5. Every user gets a unique, validated `@username` with real-time availability check and auto-suggestions.
6. Password minimum length is 6 characters; recovery works via Email OTP or Reset Link without ever exposing old passwords.
7. Account deletion includes re-authentication and a 7-day recovery grace period.

---

## 12. Phase Status
- **Phase 3:** ✅ COMPLETED — PROVISIONAL FREEZE
- **Next Phase:** Phase 4 — Open Content Library
