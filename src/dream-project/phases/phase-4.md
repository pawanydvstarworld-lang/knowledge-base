---
phase: Phase 4
title: Open Content Library
status: Provisional Freeze
summary: Central educational discovery engine, visibility tiers, guest-to-login conversion flows, Smart Mix ranking, SEO pages, and moderation controls.
---

# Phase 4 — Open Content Library

- **Status:** COMPLETED — PROVISIONAL FREEZE
- **Development Status:** Parallel Sandbox Active (Production Build Gated)
- **Inherits:** Phase 0 Governance, Phase 1 Vision, Phase 2 Dual Workspace & Phase 3 Account Architecture

---

## 1. Library Purpose
The Open Content Library is Dream Project's central educational resource discovery system. Users can:
- Search & Browse open educational resources
- Read Notes, PDFs, and Explanations
- Practice Interactive Worksheets, Quizzes, and Mock Tests
- Save items to personal folders in `My Learning`
- Download eligible static files (PDFs/Documents)
- React (Like/Dislike), Share/Copy Link, and Report inappropriate or copyrighted content

---

## 2. Content Visibility Tiers
Every uploaded content item operates under one of three visibility levels:
- **Public:**
  - Discoverable in the Open Content Library and on the creator's public profile.
  - Eligible for Google Search indexing (`index, follow`) and dynamic `sitemap.xml` inclusion.
  - Displays Creator Profile card and `Join` / `Follow` action on the content page.
- **Private:**
  - Visible only to the creator (or explicitly approved personal learners where applicable).
  - Hidden from the Open Content Library, public profiles, and search engine indexing (`noindex, nofollow`).
- **Restricted:**
  - Accessible exclusively to selected Courses, batches, or invited learners.
  - Hidden from the Open Content Library, public profiles, and search engine indexing (`noindex, nofollow`).

---

## 3. Guest vs. Logged-In Access & Conversion Flows
### 3.1 Available Without Login (Guest Access)
- View and read Public content pages.
- Attempt public interactive content in **Guest Practice Mode** (in-browser instant feedback without permanent score storage or leaderboard ranking).
- Give Like/Dislike reactions (protected by anti-abuse safeguards).
- Share / Copy Link and submit a Content Report.

### 3.2 Login / Signup Required
- Upload or create new content.
- Save content to `My Learning` (no temporary guest browser-only saves).
- Save permanent scores, attempt history, and mastery analytics.
- Join or Follow a Teacher/Mentor or Course.
- Download static files (PDFs/Documents).

### 3.3 Seamless Download & Save Conversion Rules
- **Download Rule (Static Files Only):**
  `Click Download → Login/Signup Prompt → Successful Auth → Automatic File Download`
- **Non-Downloadable Interactive Rule:** Interactive Worksheets, Quizzes, and Mock Tests execute live in-app and **never** display a raw file download button.
- **Save Rule:**
  `Click Save → Login/Signup Prompt → Successful Auth → Added to My Learning`

---

## 4. Supported Content Types
Core educational content types supported in the Open Content Library:
- Notes / Study Material
- PDF / Documents
- Static Worksheet
- Interactive Worksheet
- Quiz & Mock Test
- Question Bank & Question Paper
- Chapter / Topic Resource
- Assignment / Practice Set
- Flashcards
- Solution / Explanation
- Infographic / Diagram
- External Educational Resource / Link
- *(Note: Native video hosting/streaming is excluded from core library scope to keep bandwidth and storage costs sustainable; external educational links may reference study videos where permitted).*

---

## 5. Upload Permissions & Metadata Rules
- **Who Can Upload:** Registered `Student`, `Peer Mentor`, and `Teacher` accounts. Visitors must sign up/log in first.
- **Mandatory Upload Fields (Only 2):**
  1. `Content Title*`
  2. `Search Keywords*`
- **Additional Metadata Fields (Unlabeled — no "Optional" text or `*` clutter in UI):**
  - Subject, Class/Grade, Chapter, Topic, Content Type, Language, Board, Tags, and Short Description.
- **Auto-Derived Search Metadata:** At upload time, the system automatically extracts normalized tokens (e.g., class, subject, chapter, content format) from the Title and Search Keywords into `derivedTags` so search and Smart Filters work even when extra dropdowns are left blank.

---

## 6. Immediate Public Publishing & Post-Publish Safety Guardrails
- **Immediate Publishing:** Public content appears immediately in the Open Content Library upon upload without a mandatory pre-approval bottleneck.
- **Reconciled Safety & Quality Layers (Aligned with Phase 1–2 Minor Safety):**
  - **Verified Educator Distinction:** Content uploaded by Admin-approved `Teacher` accounts displays a `✓ Verified Educator` badge so learners can easily identify official faculty resources.
  - **Automated Upload Hygiene:** Basic spam, blocked-keyword, and file-type/size validation runs on upload.
  - **Community Report Auto-Hold:** If an unverified public item crosses a defined abuse/copyright report threshold, it automatically transitions to `Under Review (Hold)` until inspected by an Admin.
  - **Full Admin Controls:** Admins can `Hold`, `Remove`, `Restore`, `Change Visibility`, or `Feature / Top 20` any item at any time.

---

## 7. Library Ranking & Admin Top 20
- **Default Ranking — Smart Mix:** Combines search keyword relevance, likes/dislikes ratio, views, saves, downloads, practice completions, freshness/recent activity, metadata completeness, and clean moderation status. (`Private` and `Restricted` items are strictly excluded).
- **Admin Top 20 Curated Slots:** Admins can pin or promote up to 20 high-value resources into featured **Top 20** positions displayed above standard Smart Mix results.

---

## 8. Anti-Abuse Like / Dislike System
- Supports one-tap Like/Dislike for both guests and logged-in users with strict anti-manipulation rules:
  - Logged-in reactions are stored deterministically per `userId` (toggleable `Like` / `Dislike` / `Neutral`).
  - Guest reactions use device/session fingerprinting and rate-limiting to prevent repeated spam taps from the same browser.
  - Suspicious spikes are downweighted or flagged for Admin review.
  - Content ranking uses dampened scoring so 1–2 early dislikes never unfairly bury valid educational content.

---

## 9. Search System & Result Hierarchy
- **Natural Keyword Search:** Matches across Title, Search Keywords, Auto-Derived Tags, Subject, Class, Chapter, Topic, Content Type, Description, Board, and Language (e.g., `"Science Class 8 Chapter 2 Worksheet"`).
- **Two-Tier Search Result Layout:**
  1. **Top Section — Matching Teacher / Mentor Profiles:** Displays Profile Photo, Name, Role (`Verified Teacher` / `Peer Mentor`), Subjects, Classes/Grades, and a `Join` / `Follow` button.
  2. **Main Section — Related Educational Content:** Ranked by relevance and Smart Mix signals rather than raw popularity alone.
- **Hybrid Filtering (`Advanced Filters + Smart Filters`):**
  - **Advanced Filters:** Class, Subject, Chapter, Topic, Content Type, Board, and Language.
  - **Smart Filters:** Dynamically generated filter chips derived from matching result metadata.

---

## 10. SEO Pages, Public Profiles & Live Room Badge
- **SEO-Friendly Content Pages:** Public items generate clean URLs with dynamic `<title>`, meta description, semantic headings, canonical URL, Open Graph tags, Schema.org (`LearningResource` / `Quiz`) structured data, and `sitemap.xml` registration.
- **Public Teacher / Mentor Profiles (`/profile/@username`):** Displays public bio, subjects, grades, `Join` button, and **Public Content Only** (`Private` and `Restricted` items never appear on public profiles; Courses remain in their dedicated system).
- **Live Room Integration on Profile:** When a Teacher/Mentor has an active Live Room, a real-time **`LIVE NOW — Join Live Room`** indicator appears on their profile and automatically disappears when the session ends. Joining a Live Room does not create a permanent Teacher/Mentor connection.

---

## 11. Content Page, My Learning Folders & Lifecycle Rules
- **Public Content Page Elements:** Content viewer/interactive player, Creator Profile card with `Join`, Creator's other Public Content, `Like`, `Dislike`, `Save`, `Share / Copy Link`, and `Report Content`.
- **My Learning Organization:**
  - **Personal Folders:** Logged-in users can create custom folders (e.g., `Class 8 Science`, `Maths Practice`, `Exam Preparation`) and organize saved items into them.
  - **Smart Filters:** Filter saved items by Subject, Class, Chapter, Content Type, Teacher/Mentor, Recently Saved, and Recently Used.
- **Content Versioning Rule:** When a creator updates or replaces a resource, saved references in students' `My Learning` automatically point to the latest version without requiring re-saving.
- **Deleted Content Retention Rule:** If a creator deletes a resource, the student's saved bookmark record remains visible in their folder so they know what existed, but opening it displays **`"Content no longer available"`** and disables viewing, downloading, and practicing.
- **Teacher / Mentor Join from Content Page:** Supports `Open Join` (instant connection) or `Approval Required` (sends join request for teacher approval). Viewing content or joining a Live Room never auto-enrolls a student.

---

## 12. Open Content Library Homepage Structure
- Search Bar (Natural Keyword Search)
- Top 20 Featured Content
- Content Categories (Notes, PDFs, Worksheets, Interactive Worksheets, Quizzes, Mock Tests, Question Banks)
- Smart Filters
- Trending Content
- Recently Added Content

---

## 13. Core Principles Locked in Phase 4 (Provisional Freeze)
1. Open Content Library is the central discovery hub with `Public`, `Private`, and `Restricted` visibility tiers.
2. Only `Public` content and public Teacher/Mentor profiles are eligible for Google indexing and `sitemap.xml`.
3. Guests can view, read, practice in Guest Mode, react, share, and report without login; `Save` and `PDF Download` trigger a seamless login-to-auto-complete flow.
4. Interactive assessments never expose raw file downloads.
5. Only `Content Title*` and `Search Keywords*` are mandatory at upload, backed by automatic derived keyword extraction.
6. Public content publishes immediately with Verified Educator badges, community report auto-hold, and full Admin post-moderation (`Hold`, `Remove`, `Restore`, `Top 20`).
7. Search displays matching Teacher/Mentor profiles above related content, combining `Advanced Filters + Smart Filters`.
8. `My Learning` supports custom Personal Folders, automatic latest-version linking, and safe `"Content no longer available"` tombstones for deleted items.

---

## 14. Phase Status
- **Phase 4:** ✅ COMPLETED — PROVISIONAL FREEZE
- **Next Phase:** Phase 5 — Content Creation & Upload
