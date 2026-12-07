---
phase: Phase 13
title: Search, Discovery & Recommendation
status: Provisional Freeze
summary: Unified multi-entity search with tabs and hybrid filters, relevance-first ranking, non-AI academic synonym matching, and rule-based recommendations.
---

# Phase 13 — Search, Discovery & Recommendation

- **Status:** COMPLETED — PROVISIONAL FREEZE
- **Development Status:** Parallel Sandbox Active (Production Build Gated)
- **Inherits:** Phase 0 Governance, Phase 1 Vision, Phase 2 Workspaces, Phase 4 Open Content Library, Phase 5 Lifecycle/Moderation, Phase 6 Attribution/Reach, Phase 9 Live Rooms & Phase 12 Star Analytics

---

## 1. Phase Objective
The objective of Phase 13 is to provide a fast, intuitive, and accurate **Search, Discovery, and Recommendation System** that helps learners and educators find relevant educational resources, Teachers/Mentors, Courses, and Live Rooms in minimal time without unnecessary UI or AI complexity.

---

## 2. Unified Search Structure (`Unified Search + Tabs / Filters`)
- **Single Search Entry Point:** Users search from one unified search bar rather than navigating separate search pages for different entity types.
- **Unified Results Page with Category Tabs:** Results render on a single unified view with quick category tabs (`All`, `Content`, `Teachers / Mentors`, `Courses`, `Live Rooms`) so users can view combined matches or focus on one entity type instantly.
- **Top Entity Highlights (Aligned with Phase 4):** On `All` results, matching `Teacher / Mentor` profile cards (with `✓ Verified Educator` and `LIVE NOW` badges) appear prominently alongside matching educational content.

---

## 3. Searchable Entities & Strict Visibility Guardrails
Directly searchable platform entities:
1. **Educational Content:** Notes, PDFs/Documents, Static Worksheets, Interactive Worksheets, Quizzes, Mock Tests, Question Banks, Question Papers, Flashcards, Explanations, and External Educational Resources.
2. **Teachers & Peer Mentors:** Public educator profiles (`/profile/@username`).
3. **Courses & Batches:** Discoverable `Public` Courses.
4. **Live Rooms:** Active `Open` Live Rooms (and eligible Course-linked Live Rooms for enrolled students).
- **Strict Access & Moderation Guardrail (Aligned with Phases 2, 4, 5 & 9):**
  - Global public search indexes and returns **`Public` / `Open` entities only**.
  - `Private` and `Restricted` content, private Courses, and batch-restricted Live Rooms never leak to unauthorized users; enrolled students see their authorized batch items within scoped course searches.
  - Content in `Draft`, `Archived`, `Trash`, or moderation/copyright `Hold` states is immediately excluded from search and discovery.

---

## 4. Three-Factor Search Ranking (`Relevance > Popularity > User Activity`)
Search results are ranked using three weighted signals:
1. **A. Search Relevance (Highest Priority):** Exact and normalized match across Title, Search Keywords, Auto-Derived Tags (Phase 4), Subject, Class, Chapter, Topic, Content Type, Board, and Language.
2. **B. Dampened Popularity & Quality Signals:** Verified practice/attempt completions, saves, downloads, likes/dislikes ratio (dampened per Phase 4 anti-abuse rules so 1–2 dislikes cannot bury valid resources), metadata completeness, and verified creator/distributor reach (Phase 6).
3. **C. User Activity & Personalization Signals:** Preferred Class/Grade, active Subjects, joined Courses, and past interactions.
- **Strict Relevance Supremacy Rule:** Personalization and popularity signals act as tie-breakers and contextual boosters—they must **never** push low-relevance results above highly relevant keyword matches.

---

## 5. Discovery Sections & Guest Fallback Rules
The Discovery hub organizes resources into five clear sections (alongside `Admin Top 20` curated highlights from Phase 4):
1. **Popular Content:** High-engagement, well-rated educational resources across classes and subjects.
2. **New Content:** Recently published public study materials and assessments.
3. **Related Content:** Contextually linked resources sharing the same Subject, Chapter, Topic, or Creator as the currently viewed item.
4. **Recently Viewed:** Chronological quick-return history of resources recently opened by the user.
5. **Recommended for You:** Personalized rule-based suggestions tailored to the learner's profile and study signals.
- **Graceful Guest Fallback (Aligned with Phase 4):** For unauthenticated visitors without account history, `Recently Viewed` and `Recommended for You` gracefully fall back to **Trending Class/Subject Content & Admin Top 20** (with an optional sign-in prompt for personalized feeds) so discovery sections never render empty.

---

## 6. Hybrid Filtering System (`Advanced Filters + Smart Filters`)
Aligned with Phase 4, Search and Discovery combine static and dynamic filtering:
- **Core Advanced Filters:** `Subject`, `Class / Grade`, `Chapter`, `Topic`, `Content Type`, `Difficulty Level`, `Board`, `Language`, `Tags`, `Creator`, and `Course`.
- **Contextual / Dynamic Smart Filters:** Filters adapt dynamically to the active search tab and available result metadata (e.g., `Difficulty Level` and `Content Type` appear for educational content, while `Subjects`, `Classes`, and `Live Now` appear for Teachers/Mentors).

---

## 7. Rule-Based Recommendation Engine (MVP — No AI Dependency)
- **MVP Decision:** Dream Project uses a deterministic, transparent **Rule-Based Recommendation Engine** in MVP rather than expensive or opaque AI/ML recommendation pipelines (AI recommendations remain deferred for post-MVP evaluation).
- **Rule-Based Input Signals:**
  - Student's selected Class/Grade and preferred Subjects
  - Joined Courses and recent search/view history
  - Saved items and positive interactions (likes/completions)
  - **Phase 12 Star-Boost Signal:** Subjects or chapters where the student currently holds `< 3.0★` automatically prioritize foundational notes and practice worksheets to help boost mastery.

---

## 8. Non-AI Smart Search Matching & Academic Synonym Normalization
To ensure queries like `"class 10 science light"` or `"10th maths ch 2 mcq"` return accurate results without AI API overhead, the search parser uses lightweight deterministic text processing:
- **Token Normalization & Stemming:** Case-insensitive matching, punctuation stripping, and singular/plural normalization.
- **Built-in Academic Synonym & Alias Dictionary:** Maps common Indian school shorthand equivalents automatically (e.g., `10th = Class 10 = Grade 10 = X`, `Maths = Mathematics`, `Bio = Biology`, `Chem = Chemistry`, `Ch = Chapter`, `PYQ = Previous Year Question`, `MCQ = Quiz`).
- **Spelling Mistake & Typo Tolerance:** Lightweight fuzzy token matching handles minor spelling typos in subjects, chapters, and titles without external AI dependencies.

---

## 9. Context-Aware Dynamic Sorting
Search results provide clean sorting controls tailored to the active tab:
- **Most Relevant** *(Default for keyword searches)*
- **Most Popular** *(Default when browsing without a search query)*
- **Newest**
- **Most Liked**
- **Recently Updated**

---

## 10. Deferred Technical Decisions (Phases 17 & 18)
The following implementation details are intentionally deferred to Technical & Development Architecture:
- Search index storage engine (e.g., client-side inverted index, Algolia/Typesense, or Firebase indexed queries)
- Database indexing structure and pagination / infinite-scroll batch sizes
- Caching strategy, debounce intervals, and query latency budgets
- Exact mathematical weights for Relevance, Popularity, and User Activity scoring

---

## 11. Core Principles Locked in Phase 13 (Provisional Freeze)
1. **Unified Search + Category Tabs** allows searching Educational Content, Teachers/Mentors, Courses, and Live Rooms from a single interface.
2. Global search strictly returns **`Public` / `Open` entities only**—`Private`, `Restricted`, `Archived`, `Trash`, and `Hold` items never leak across unauthorized boundaries.
3. Three-factor ranking prioritizes **Search Relevance first**, followed by dampened Popularity and User Activity signals.
4. Five Discovery sections (`Popular`, `New`, `Related`, `Recently Viewed`, `Recommended for You`) operate with a clean Trending/Top-20 fallback for unauthenticated guests.
5. Hybrid filtering combines **Advanced Filters + Dynamic Smart Filters** relevant to each entity tab.
6. MVP uses a deterministic **Rule-Based Recommendation Engine** (integrated with Phase 12 Star-Boost signals) and **Non-AI Academic Synonym + Typo Matching** to eliminate external AI costs.

---

## 12. Phase Status
- **Phase 13:** ✅ COMPLETED — PROVISIONAL FREEZE
- **Next Phase:** Phase 14 — Safety, Moderation & Copyright
