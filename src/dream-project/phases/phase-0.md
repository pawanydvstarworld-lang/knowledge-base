---
phase: Phase 0
title: Project Reset & Rules
status: Provisional Freeze
summary: Foundational governance, student-first philosophy, parallel build rules, and pre-development gates.
---

# Phase 0 — Project Reset & Rules

- **Status:** COMPLETED — PROVISIONAL FREEZE
- **Development Status:** Parallel Sandbox Active (Production Build Gated)
- **Planning Approach:** Documentation First
- **Active Baseline:** Knowledge Base Web & Android App (React + Vite + Bootstrap 5 + Firebase)

---

## 1. Phase Objective
The purpose of Phase 0 is to finalize the foundational project rules, governance model, and development philosophy for Dream Project. All subsequent phases (Phase 1 to Phase 23) will use these decisions as their baseline.

---

## 2. Final Decisions

### Q1. Primary Target — Student-First Learning Platform
- **Decision:** A — Student-first Learning Platform
- The primary focus of Dream Project is the **student learning experience**:
  - Concept Learning & Structured Reading
  - Interactive Practice & Worksheets
  - Quizzes, Assessments & Instant Feedback
  - Progress & Mastery Tracking
  - Open Content Access & Self-Learning
- Teacher and creator tools exist to support, guide, and enhance student learning outcomes.

### Q2. Business / Access Model — Free Core with Monetization-Ready Architecture
- **Decision:** D (Refined) — Monetization Deferred, Schema Monetization-Ready
- Active monetization is not finalized in Phase 0; initial focus remains on product quality, learning outcomes, usability, and adoption.
- **Architectural Rule:** Even while MVP remains free, database schemas and content/user models (in Phases 17–18) will include extensible hooks (such as `accessTier` / `planType`) so future paid or premium features can be added without rebuilding core data structures.

### Q3. Development Approach — Complete Planning First, Controlled Prototypes Allowed
- **Decision:** A (Refined) — Documentation First + Isolated Sandbox Testing
- Production replacement of the existing platform follows the strict pipeline:
  `Planning → Documentation → Review → Freeze → Production Development`
- **Parallel Build & Sandbox Rule:** Existing Live Worksheets on `knowledge-base-eta-pink.vercel.app` and the Android App remain untouched and active for students. Small UI or technical Proof-of-Concepts (PoCs) are permitted strictly inside the Admin-locked `/dream-project` workspace during planning, without affecting live users.

### Q4. Technology Decision — Requirements First, Existing Stack as Baseline
- **Decision:** B (Refined) — Final Tech Lock After Requirements (Phase 17)
- Technology choices will not be locked prematurely before mapping all functional, search, storage, and real-time requirements.
- **Current Baseline:** The existing React + Vite + Bootstrap 5 + Firebase Auth/Realtime Database + Vercel PWA/Android wrapper serves as the reference baseline. Phase 17 and Phase 18 will finalize whether to extend this stack or introduce dedicated backend/database layers, along with a zero-downtime migration plan from the current worksheet system.

### Q5. Product Complexity — Simple Core + Gradual Expansion
- **Decision:** B — Simple Core + Gradual Expansion
- Dream Project will launch as a `Simple + Useful + Stable Core` rather than an overloaded initial release, expanding iteratively based on real student and teacher feedback.

---

## 3. Project Planning Philosophy
Every major feature must follow the discovery sequence:
`Understand → Decide → Document → Review → Freeze → Build`

Before writing production code for any module, these 9 dimensions must be defined:
1. Purpose
2. Target User & Workspace
3. Functional Requirements
4. Step-by-Step Workflow
5. Business & Validation Rules
6. Role Permissions & Access Control
7. Edge Cases & Failure States
8. Mobile-First UI/UX Requirements
9. Technical & Data Requirements

---

## 4. Master Plan & Change Control Rule
- Decisions already settled in the Master Roadmap will be **carried forward** without unnecessary repetition.
- Subsequent phases will focus strictly on **new, unresolved, or conflicting requirements**.
- Any modification to a frozen decision requires an explicit **Change Request**:
  `Change Request → Impact Review → Updated Decision → Updated .md → Re-Freeze`

---

## 5. Scope Management Rule
All features across phases will be categorized into three tiers:
- **Core (MVP):** Essential features required for the initial stable release.
- **Expansion (Version 2):** High-value enhancements added after the core is validated.
- **Future:** Long-term capabilities deferred beyond early versions.

---

## 6. Production Development Start Gate (Pre-Requisite Checklist)
Full production cutover and replacement of the legacy worksheet app will begin only after sufficient clarity and documentation exist across:
- [x] Phase 0: Project Reset & Governance Rules
- [ ] Phase 1: Product Vision & Core Purpose
- [ ] Phase 2: User & Workspace Model
- [ ] Phase 3: Authentication & Account Structure
- [ ] Phases 4–9: Content Library, Uploads, Worksheets, Quizzes & Live Room
- [ ] Phases 10–13: Teacher, Student, Analytics & Search Systems
- [ ] Phases 14–15: Safety, Moderation, Copyright, Minor Student Privacy & Admin Panel
- [ ] Phases 16–20: UI/UX System, Technical Architecture, Dev Architecture, Asset Library & MVP Roadmap

---

## 7. Phase 0 Outcome (Provisionally Frozen)
- Student-first platform philosophy locked.
- Free initial access with monetization-ready data architecture locked.
- Documentation-first workflow with Admin-locked `/dream-project` parallel sandbox locked.
- Existing Live Worksheets preserved until full Dream Project readiness.
- Simple Core + Gradual Expansion scope discipline locked.
- Minor student privacy and safety compliance established as a mandatory pre-launch gate.

---

## 8. Next Phase
- **Next:** Phase 1 — Vision & Core Purpose (Finalizing exact purpose, core educational problem, learning philosophy, platform boundaries, and long-term direction).
