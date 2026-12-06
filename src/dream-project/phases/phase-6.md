---
phase: Phase 6
title: Contribution & Download System
status: Provisional Freeze
summary: Student-to-Mentor contribution unlock, Public/Private/Restricted access, signed PDF downloads, Direct Assign vs. Copy reuse, and First Distributor reach tracking.
---

# Phase 6 — Contribution & Download System

- **Status:** COMPLETED — PROVISIONAL FREEZE
- **Development Status:** Parallel Sandbox Active (Production Build Gated)
- **Inherits:** Phase 0 Governance, Phase 1 Vision, Phase 2 Workspaces, Phase 3 Roles, Phase 4 Library & Phase 5 Upload Security/Copyright

---

## 1. Phase Objective
The objective of Phase 6 is to define the complete content contribution, download, reuse, and attribution architecture:
- Default `Student` learning boundaries vs. `Become a Mentor` capability unlock
- `Teacher` and `Peer Mentor` contribution workflows across `Public`, `Private`, and `Restricted` tiers
- Role-based Download rules and anti-leak protections
- Public Library reuse (`Direct Use / Assign` vs. `Copy to My Content`)
- Permanent `Original Creator` attribution and `First Distributor` unique reach tracking

---

## 2. User Contribution Model & `Become a Mentor` Unlock

### 2.1 Default Student Mode (`Study-First`)
- By default, a `Student` account is focused purely on learning without creator clutter:
  `Study → Practice → Assessment → Progress`
- **Allowed in Default Student Mode:** Search Open Library, read Notes/PDFs, solve Interactive Worksheets, attempt Quizzes/Mock Tests, join Live Rooms, complete Teacher/Mentor assigned tasks, and download Public PDFs/Documents for personal study.
- **Not Available by Default:** Public library contribution and batch distribution tools remain hidden until `Become a Mentor` is activated.

### 2.2 `Become a Mentor` Flow (`Student → Peer Mentor Mode`)
- Inside the Student Section, users have a **`Become a Mentor`** option:
  `Student Section → Become a Mentor → Complete Required Mentor Profile → Peer Mentor Capabilities Unlocked`
- **Minimum Required Mentor Profile Fields:** Name, Profile Photo, Bio / About, Class / Grade, Subjects, and Skills *(with an optional progressive "Complete Your Profile" prompt later; no mandatory Admin pre-verification required for peer mentoring)*.
- **Dual Capability Retention:** Activating Mentor mode never removes Student access—the single account retains **`Student Capabilities + Peer Mentor Capabilities`** simultaneously, allowing the user to self-study, contribute content, create peer batches, assign worksheets/quizzes, and host Live Rooms.

### 2.3 Teacher & Peer Mentor Contribution Powers
Both `Teacher` (Admin-verified educator with `✓ Verified Educator` badge) and `Peer Mentor` can:
- Upload educational content subject to Phase 5 security validation and copyright attestation.
- Contribute `Public` resources to the Open Content Library, store `Private` resources, or share `Restricted` resources with specific batches/courses.
- Reuse Open Library content via `Direct Use / Assign` or `Copy to My Content`.

---

## 3. Mandatory Visibility Selection & Access Rules
Selecting visibility is **mandatory** at every upload (`Public`, `Private`, or `Restricted`):

### 3.1 `Public` Content
- Published to the Open Content Library and eligible for search & Google SEO indexing.
- Discoverable by all visitors and users; static files (`PDF`, `DOC/DOCX`, `PPT/PPTX`, `Images`) are downloadable by logged-in users.
- Flow: `Mentor/Teacher Upload → Visibility = Public → Open Library → Discover / View / Practice / Download`

### 3.2 `Private` Content
- Hidden from the Open Content Library, public profiles, and search engine indexing.
- Remains inside the Mentor/Teacher's private workspace and is accessible only to directly connected/approved learners of that Mentor/Teacher (or kept creator-only).
- **Student Permissions:** View (`Yes`), Practice Interactive Content (`Yes`), Download File (`No`).

### 3.3 `Restricted` Content (Batch / Course-Specific)
- Designed for educators managing multiple batches or courses.
- At upload, the Mentor/Teacher selects one or more specific batches/courses (e.g., `Batch A + Batch C`).
- Only enrolled students of the selected batches can view or practice the item; hidden from the Open Library and non-enrolled users.
- **Student Permissions:** View (`Yes`), Practice Interactive Content (`Yes`), Download File (`No`).

---

## 4. Separation of Student Section vs. Mentor / Teacher Section
- **Student Section:** Displays only learner-facing views (`Self Study`, `My Learning`, `Joined Courses/Batches`, `Assigned Learning`, `Practice`, `Worksheets`, `Quizzes`, `Mock Tests`, `Live Rooms`, `Progress`, `Results`). Creator management internals never clutter the Student Section.
- **Mentor / Teacher Section:** Displays full creator and teaching operations (`Uploaded Content`, `Public / Private / Restricted Tabs`, `Batches / Courses`, `Connected Students`, `Worksheets & Quizzes`, `Live Rooms`, `Results`, `Distribution & Reach Analytics`).

---

## 5. Download System & Anti-Leak Safeguards
- **Public Static Files (`PDF`, `DOC/DOCX`, `PPT/PPTX`, `Images`):** Downloadable by logged-in Students, Peer Mentors, and Teachers (`Click Download → Login/Signup → Automatic Download` via short-lived signed URLs from Phase 5) strictly for **Personal Study** without external redistribution.
- **Interactive Assessments (`Interactive Worksheet`, `Quiz`, `Mock Test`):** Never offered as raw downloadable files; executed natively inside Dream Project's interactive player.
- **Private & Restricted Files (`No Download`):** Download buttons and direct file URLs are disabled for Students. In-app document viewers render pages securely with a subtle dynamic student identifier (`@username`) to discourage unauthorized screenshots or external sharing.

---

## 6. Public Content Reuse: `Direct Assign` vs. `Copy to My Content`
Mentors and Teachers can reuse any `Public` Open Library resource in two distinct ways:

### 6.1 Option 1 — `Direct Use / Assign` (Live-Linked Reference)
- Mentor/Teacher directly assigns an Open Library item to their Batch, Course, or connected Students without duplicating it.
- **Automatic Latest Version Sync:** If the Original Creator later updates the resource (`v1 → v2`), students automatically receive the latest published version without the Teacher needing to re-assign it.
- **Attribution Displayed:** `Created by: [Original Creator] • Distributed by: [Mentor/Teacher]`

### 6.2 Option 2 — `Copy to My Content` (Independent Fork)
- Flow: `Open Library → Copy to My Content → Independent Copy → Choose Mandatory Visibility (Private / Restricted / Public)`
- **Mandatory Visibility Choice:** Original visibility is never copied automatically; the Mentor/Teacher must explicitly choose visibility for their copy.
- **Independence & Versioning:** The copy becomes an independent item managed under Phase 5 versioning rules; future edits by the Original Creator do not overwrite the copied item.
- **Anti-Clone Spam & Attribution Guardrail:** `Original Content by: [Original Creator]` attribution is permanently preserved on copied items and cannot be stripped. Re-publishing an unmodified clone back into the public Open Library is blocked to prevent duplicate clutter; `Copy to My Content` is intended for `Private` or `Restricted` batch customization unless meaningful original edits are added.

---

## 7. Original Creator, Distributor Attribution & Unique Reach Tracking

### 7.1 Attribution Display Rules
- **Original Creator:** Always preserved and prominently displayed on every Content Page (`Original Content by: [Name]`).
- **Direct Open Library Access (No Intermediary):** Displays `Created by: [Original Creator]` only; no Distributor is shown.
- **Distributed Context (Batch, Course, Assignment, or Mentor Share):** Displays both `Created by: [Original Creator]` and `Distributed by: [Mentor/Teacher]`.

### 7.2 Unique Distribution Reach Formula
- Distribution reach is measured strictly on a **Unique Student + Unique Content** basis:
  `Distribution Reach = Count of Unique (Student ID + Content ID) pairs`
- Assigning or sharing the same content multiple times with the same student counts **only once**. Sharing a different content item with that same student adds `+1` reach.
- **Anti-Abuse Rule:** Reach increments only for legitimately connected/enrolled students or verified content opens—bulk-tagging unconnected users does not inflate reach counts.

### 7.3 First Distributor Rule (Deterministic Credit)
- If multiple Mentors/Teachers deliver the exact same content item to the same student over time, the **First Distributor** who delivered it to that student retains permanent distributor attribution for that `(Student, Content)` pair.
- Subsequent Mentors/Teachers sharing the same item with that student do not overwrite the First Distributor or receive duplicate reach counts.

### 7.4 Recognition & Future Discovery Signals
- Platform leaderboards/highlights (exact ranking formulas deferred to Phase 13) will recognize two distinct community pillars:
  1. **Top Content Providers / Creators** (ranked by original educational contributions and quality).
  2. **Top Content Distributors** (ranked by verified unique student reach).

---

## 8. Core Principles Locked in Phase 6 (Provisional Freeze)
1. Default `Student` accounts focus on learning without creator clutter; **`Become a Mentor`** unlocks `Peer Mentor Mode` on the same account after completing minimum profile fields.
2. Both `Student` and `Peer Mentor` capabilities remain active together after unlocking Mentor mode.
3. Visibility selection (`Public`, `Private`, `Restricted`) is mandatory on every upload.
4. Logged-in users can download `Public` PDFs/Documents for personal study; `Private` and `Restricted` items disable downloads, and interactive assessments never expose raw file downloads.
5. Mentors/Teachers can reuse Open Library content via **`Direct Use / Assign`** (auto-syncs to creator's latest version) or **`Copy to My Content`** (independent copy requiring explicit visibility choice, with permanent original creator credit and anti-clone spam protection).
6. Every Content Page preserves `Original Creator` attribution; distributed items also display `Distributor` attribution.
7. Distribution reach counts unique `(Student + Content)` pairs once under the **First Distributor Rule**.

---

## 9. Phase Status
- **Phase 6:** ✅ COMPLETED — PROVISIONAL FREEZE
- **Next Phase:** Phase 7 — Interactive Worksheet Engine
