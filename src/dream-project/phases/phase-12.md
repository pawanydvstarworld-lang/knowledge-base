---
phase: Phase 12
title: Progress & Analytics
status: Provisional Freeze (Updated with Modern Mastery Upgrades)
summary: Student-first 1–5 Half-Star academic rating system with encouraging mastery labels, growth trend badges, Boost nudges, Teacher cohort smart filters, and shareable Parent report cards.
---

# Phase 12 — Progress & Analytics

- **Status:** COMPLETED — PROVISIONAL FREEZE (Enhanced with Modern EdTech Mastery Layer)
- **Development Status:** Parallel Sandbox Active (Production Build Gated)
- **Inherits:** Phase 0 Governance, Phase 1 Vision, Phase 2 Workspaces, Phase 7 Worksheet Engine, Phase 8 Quiz/Mock Test Rules, Phase 9 Live Room & Phases 10–11 Management Systems

---

## 1. Phase Objective
The objective of Phase 12 is to track, calculate, and present student academic performance across Dream Project using a simple, encouraging, and intuitive **Star-Based Rating System**:
- **Primary Student-Facing Metric:** `⭐` Academic Stars (`0★` and `1.0★` to `5.0★` with `0.5★` half-star precision).
- **Role of Raw Marks & Percentages:** Used in the background for grading, band mapping, and teacher diagnostic insights rather than serving as the primary student-facing identity metric.

---

## 2. Overall Academic Star Scale & Encouraging Mastery Labels
Overall Academic Performance is displayed using a 1–5 Star visual scale with half-star increments paired with positive, growth-oriented mastery labels:
- `0★` — **Unrated / Starting Out** (Exact 0% score or no scored attempts yet)
- `⭐ 1.0` to `⭐½ 1.5` — **Building Basics** (Foundational concept familiarity)
- `⭐⭐ 2.0` to `⭐⭐½ 2.5` — **Developing** (Active practice and steady concept building)
- `⭐⭐⭐ 3.0` to `⭐⭐⭐½ 3.5` — **Proficient** (Solid syllabus grasp and reliable accuracy)
- `⭐⭐⭐⭐ 4.0` to `⭐⭐⭐⭐½ 4.5` — **Advanced** (Strong exam readiness and high consistency)
- `⭐⭐⭐⭐⭐ 5.0` — **Star Scholar** (Complete topic mastery)
- **Half-Star Display Rounding Rule:** Internal averages are computed to two decimal places and rounded to the nearest `0.5★` for visual display (e.g., `4.33 → 4.5★`, `4.24 → 4.0★`).

---

## 3. Strict Academic Basis (Engagement Metrics Excluded)
Overall Academic Stars measure **Academic Assessment Performance Only**. Non-academic engagement signals are excluded from Star calculations:
- Excluded: Daily Routine adherence, Task completion counts, Study Time/Duration, Login/Practice Streaks, and general activity consistency.
- Those engagement metrics remain isolated inside the Student's `Daily Routine Manager` and `Performance Calendar` (Phase 11).

---

## 4. Three Independent Assessment Star Categories
Academic Stars are tracked separately across three distinct assessment pillars without blending them into a single undifferentiated bucket:
1. **Quiz Stars:** Calculated from scored Quizzes (excluding non-scored classroom polls from Phase 8).
2. **Mock Test Stars:** Calculated from Official Mock Test attempts (excluding unranked post-exam practice retries from Phase 8).
3. **Interactive Worksheet Stars:** Calculated from each worksheet's **Best Qualifying Score** (aligned with Phase 7).

---

## 5. Exact Performance Bands & Higher-Band Boundary Rule
Every scored assessment maps its percentage score (`0%` to `100%`) to a fixed 5-band Star rating using exact, gap-free intervals where **exact boundary scores round up to the higher Star band**:

| Percentage Score Range | Boundary Rule Check | Assigned Star Rating |
| :--- | :--- | :--- |
| `0%` (Exact Zero) | `0% = 0★` | `0★` (No guaranteed 1★ for zero) |
| `> 0%` to `< 20%` (`0.01% – 19.99%`) | Below 20% | `⭐` (`1.0★`) |
| `20%` to `< 40%` (`20.00% – 39.99%`) | `20% → 2★` | `⭐⭐` (`2.0★`) |
| `40%` to `< 60%` (`40.00% – 59.99%`) | `40% → 3★` | `⭐⭐⭐` (`3.0★`) |
| `60%` to `< 80%` (`60.00% – 79.99%`) | `60% → 4★` | `⭐⭐⭐⭐` (`4.0★`) |
| `80%` to `100%` (`80.00% – 100%`) | `80% → 5★` | `⭐⭐⭐⭐⭐` (`5.0★`) |

---

## 6. Assessment Inclusion Control & Unattempted Category Rule
- **Course-Level Teacher Configuration:** Inside each managed Course/Batch (Phase 10), the Teacher/Mentor selects which assessment categories contribute to that Course's Overall Stars (e.g., `Quiz + Mock Test` only, excluding `Interactive Worksheets`).
- **Independent Student Default (Phase 1 & 11 Alignment):** For independent self-study learners (and global Study Space overview), all three categories (`Quiz`, `Mock Test`, `Interactive Worksheet`) are included by default.
- **Unattempted Category Rule (`Not Attempted`):** If an included category has **zero attempted assessments** by the student so far, it is excluded from the denominator rather than treated as `0★`—ensuring an unattempted category does not unfairly penalize a student's Overall Stars.

---

## 7. Overall & Subject-Wise Formulas + Growth Trend Indicators
- **Overall Academic Stars:** Simple Average of the category star ratings across all included categories that have at least one scored attempt:
  `Overall Academic Stars = Sum of Included Attempted Category Stars / Count of Included Attempted Categories`
  *(Example: Quiz `4★` + Mock Test `3★` + Interactive Worksheet `5★` → `(4 + 3 + 5) / 3 = 4.0★`)*
- **Subject-Wise Academic Stars:** Uses the exact same Simple Average logic scoped to assessments tagged under a specific Subject (e.g., Mathematics: Quiz `4★` + Mock Test `4★` + Worksheet `5★` → `4.33` internal → `⭐⭐⭐⭐½ 4.5★` displayed).
- **Momentum & Growth Trend Indicators:** Alongside cumulative Stars, recent assessment momentum displays an encouraging trajectory badge (`↗ Improving`, `→ Steady`, or `↘ Needs Revision`) so learners immediately see recent upward progress even while historical averages catch up.
- **Real-Time Update Frequency:** Overall, Subject-wise, Category-wise Stars, and Trend Badges recalculate immediately upon completion of every relevant assessment.

---

## 8. Hierarchical Student Progress View, `"Boost Your Stars"` Nudges & Self-Comparison Policy
- **Four-Layer Student Progress Hierarchy:**
  `Overall Academic Stars → Subject-Wise Stars → Assessment Category Stars → Personal Progress Trends`
- **Actionable `"Boost Your Stars"` Nudges:** Below any lower-rated Subject or Category card (e.g., `Science 2.5★`), the Progress view displays a direct **`⚡ Boost to 3.5★`** action button that routes the student straight to revision notes or practice worksheets for their weakest chapter.
- **Visual Progress Graph:** Displays longitudinal Star trends over time (detailed chart styling deferred to Phase 16).
- **Self-Historical Comparison Only (No Class/Grade Peer Ranking):**
  - Students compare their current Stars against their **own historical performance** to spot growth or topic drops.
  - Permanent class-wide or grade-wide peer comparison leaderboards are excluded from the Progress System to maintain focus on stress-free self-improvement (temporary session leaderboards remain isolated inside Phase 9 Live Rooms when enabled by a Host).

---

## 9. Teacher / Mentor Progress Dashboard & Cohort Smart Filters
- **Teacher Analytics Views (Aligned with Phase 10):** Teachers and Mentors view Overall Academic Stars, Subject-Wise Stars, Category Stars (`Quiz`, `Mock Test`, `Worksheet`), growth trends, and underlying diagnostic percentages for students enrolled in their managed Courses/Batches.
- **3 Teacher Cohort Smart Filter Chips (Teacher-Only View):** To manage large batches effortlessly without exposing peer comparisons to students, Teachers get one-tap cohort filters:
  1. **🚨 Needs Attention:** Students below `2.5★` or showing a `↘ Needs Revision` drop across consecutive assessments.
  2. **🚀 Top Improvers:** Students showing the strongest upward Star momentum (`↗ Improving`).
  3. **⭐ Star Performers:** Students achieving `4.5★` and above.
- **Privacy Enforcement (Aligned with Phases 5 & 10):** Teachers inspect detailed analytics only for learners connected to their managed Courses/Batches; unlinked students' private study analytics remain strictly private.

---

## 10. 1-Tap Shareable Parent / WhatsApp Star Report Card
- Both Students and Teachers can generate a clean, read-only **Visual Star Report Card** (`📄 Share Star Report Card`) summarizing Overall Academic Stars, Mastery Label, Subject-Wise Stars, and optional Teacher remarks—formatted for easy sharing with parents via WhatsApp or PDF print without exposing sensitive account credentials.

---

## 11. Core Principles Locked in Phase 12 (Provisional Freeze)
1. Student academic performance is represented primarily via **1–5 Stars + Half-Star (`0.5★`) increments** (`nearest 0.5★` display rounding) paired with positive **Mastery Labels**, keeping percentages internal.
2. Overall Academic Stars rely on **Academic Assessment Performance Only**—excluding routines, streaks, task counts, and study time.
3. `Quiz Stars`, `Mock Test Stars`, and `Interactive Worksheet Stars` are tracked independently across **5 uniform 20% bands** (`0% = 0★`, exact boundaries `20%/40%/60%/80%` round up to the higher band).
4. Overall and Subject-Wise Stars use a **Simple Average** of included categories with at least one scored attempt (`Not Attempted` categories do not count as `0★`).
5. Teachers/Mentors control which categories count toward their Course's Stars; Independent Learners default to all three categories.
6. Student Progress features **Growth Trend Badges**, **`"Boost Your Stars"`** practice nudges, **Self-Historical Comparison Only** (no class peer ranking), **Teacher Smart Cohort Filters**, and a **Shareable Parent Star Report Card**.

---

## 12. Phase Status
- **Phase 12:** ✅ COMPLETED — PROVISIONAL FREEZE (Enhanced with Modern Mastery Upgrades)
- **Next Phase:** Phase 13 — Search, Discovery & Recommendation
