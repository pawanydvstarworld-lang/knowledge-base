---
phase: Phase 16
title: UI/UX & Design System
status: Provisional Freeze
summary: Balanced mobile-first design system with Blue/Teal/Orange palette, Light-Mode-first CSS tokens, role-based hybrid navigation, Live Room PiP slots, and Smart Learning Reader.
---

# Phase 16 — UI/UX & Design System

- **Status:** COMPLETED — PROVISIONAL FREEZE
- **Development Status:** Parallel Sandbox Active (Production Build Gated)
- **Inherits:** Phase 0 Governance, Phase 1 Vision, Phase 2 Workspaces, Phases 4–6 Library/Content Rules, Phases 7–9 Assessment & Live Room Engines, Phases 10–12 Dashboards/Stars & Phases 13–15 Discovery/Safety/Admin

---

## 1. Phase Objective
The objective of Phase 16 is to establish a cohesive, accessible, mobile-first **UI/UX and Design System** across Dream Project that feels engaging and distraction-free for Students while remaining clean, structured, and authoritative for Teachers, Peer Mentors, and Admins across Mobile, Tablet, and Desktop.

---

## 2. Overall Design Style (`Balanced Design`)
- **Core Aesthetic:** `Professional + Modern + Simple`
- **Design Principles:**
  - Clean visual hierarchy with meaningful color accents and generous whitespace
  - Distraction-free reading and assessment views (avoiding heavy glassmorphism or ornamental clutter)
  - Purposeful, lightweight micro-interactions that never slow down budget smartphones

---

## 3. Color Theme & Dark-Mode-Ready Design Tokens
- **Primary Direction (`Blue-Based Flexible Theme`):**
  - **Primary:** Deep Blue (Trust, focus, academic structure)
  - **Secondary:** Teal (Learning progress, interactive highlights)
  - **Background / Surface:** Pure White & Light Cool Grey
  - **Accent:** Warm Orange (Action nudges, `"Boost Your Stars"` CTAs, live indicators)
  - **Semantic Status Colors:** Green (Success / Correct), Amber (Warning / Pending), Red (Error / Wrong / Live Badge)
- **Light Mode First + Future Dark Mode Token Architecture:**
  - MVP ships exclusively in **Light Mode** for maximum readability of educational notes and worksheets.
  - All colors are abstracted into semantic CSS Custom Properties (`--kb-bg-*`, `--kb-text-*`, `--kb-brand-*`, `--kb-status-*`) layered cleanly over Bootstrap 5.3 so Dark Mode can be added in a future release without rewriting component styles.
  - Exact hex codes and token scales will be locked in Phases 17–18.

---

## 4. Responsive Hybrid Layout & Mobile-First Ergonomics
- **Mobile-First Development Priority:** Designed first for single-handed smartphone ergonomics (`min 44×44px` touch targets), scaling cleanly up to Tablet and Desktop:
  - **Mobile (`< 768px`):** Compact Top Header + **Fixed Bottom Navigation Tab Bar** (`Home`, `Library`, `Live`, `My Learning`, `Profile/More`) + Adaptive single-column content cards.
  - **Tablet (`768px – 1024px`):** Collapsible Compact Sidebar + Top Navbar + Responsive 2-column grid layout.
  - **Desktop (`> 1024px`):** Persistent Left Sidebar + Top Navbar + Structured Multi-Column Workspace.
- **Screen Orientation Rules:**
  - **Portrait Mode** is default across mobile views.
  - **Landscape Mode** is seamlessly supported for Interactive Worksheets (Phase 7), Sectional Mock Tests (Phase 8), and Split-Screen Live Rooms (Phase 9).

---

## 5. Role-Based Smart Hybrid Navigation
Navigation adapts dynamically to the user's active workspace and role (aligned with Phases 2, 3, 10, 11 & 15):
- **Student Navigation:** `Study Home`, `My Courses`, `Open Library`, `Live Rooms`, `My Learning`, `Progress (Stars)`, `Routine / Performance`, and `Profile`.
- **Teacher Navigation:** `Teaching Dashboard`, `My Courses / Batches`, `Students`, `Content & Upload`, `Assignments / Tests`, `Live Rooms`, and `Cohort Analytics`.
- **Peer Mentor Navigation:** `Mentor Dashboard`, `My Batches`, `Contributions`, `Students`, `Live Rooms`, plus seamless switcher back to `Study Space`.
- **Admin Navigation:** Isolated behind the 2-Step Admin Lock (Phase 15).

---

## 6. Hybrid Homepage Experience (Guest vs. Logged-In)
- **Unauthenticated Visitors (Discovery & SEO Landing):**
  - Platform overview, Unified Search Bar, `Admin Top 20` & Popular Notes/Worksheets/Quizzes, Featured `✓ Verified Educators`, and `Login / Sign Up` CTAs (aligned with Phases 4 & 13).
- **Authenticated Users (Role-Tailored Workspace Landing):**
  - Automatically lands on the user's primary workspace (`Study Home` for Students, `Creator / Mentor Dashboard` for Teachers/Mentors) with clear separation between learner and educator views.

---

## 7. Typography, Cards, Icons & Performance-Safe Assets
- **Balanced Typography:** Clean, high-legibility Sans-Serif font stack with clear heading scales, comfortable line-height (`1.5–1.65`) for long-form notes, and responsive scaling across mobile and desktop.
- **Standardized Cards & Forms:** Consistent rounded corners, subtle elevation shadows, unified form inputs, and accessible validation states (avoiding heavy blur/glass effects).
- **Icons & Lightweight Illustrations:**
  - Consistent line-icon family across navigation and actions.
  - Selective 3D / colorful illustrations reserved for the Homepage and key Student Dashboard milestones—delivered as lightweight optimized `WebP` / compressed `SVG` assets (avoiding heavy 3D WebGL libraries so budget Android phones and 4G connections stay fast).

---

## 8. Dedicated Live Room & Assessment UI Layout Rules (Phases 7–9 Alignment)
- **Live Room Floating PiP & Split View Safety:**
  - On Mobile, Phase 9's draggable **Floating PiP Video Mini-Player** occupies a dedicated non-blocking overlay layer with safe bottom padding so it never obscures quiz option buttons, the `Final Submit` bar, or the `Live Rank / Topper HUD`.
  - On Desktop/Tablet, Live Rooms render in a clean **Side-by-Side Split View** (Video Panel + Interactive Activity Panel).
- **Assessment Focus Mode:** During timed Mock Tests (Phase 8), non-essential site navigation collapses into a focused exam header displaying the countdown timer, section switcher, and Question Palette drawer.

---

## 9. Smart Learning Reader (With Phase 6 Security Alignment)
- **Interactive Reading Features:** Clean distraction-free reader view for Notes and PDFs with `Zoom In / Zoom Out`, `Page Jump`, `Bookmarks`, `Text Highlighting`, and personal `Annotations` (saved per logged-in learner).
- **Content Protection Alignment (Phase 6):** When rendering `Private` or `Restricted` course documents, the reader hides download/print triggers and overlays a subtle dynamic `@student_username` anti-leak watermark without obstructing text legibility.

---

## 10. Contextual System States, Accessibility & Dashboard Customization
- **Contextual UI States:** Every module implements clear states for `No Content Found` (with reset-filter suggestions), `Empty Dashboard` (with 1-tap starter actions), `Skeleton / Spinner Loading`, `Actionable Error + Retry`, `Success Confirmation`, and a non-intrusive **`Offline / Reconnecting Banner`** (protecting auto-saved worksheet/quiz progress).
- **Embedded Accessibility:** WCAG AA color contrast, scalable readable fonts, full keyboard tab navigation, screen-reader ARIA labels, and touch-friendly controls.
- **Smart Dashboard Customization:** Users can toggle visibility of optional dashboard sections (such as `Daily Routine Manager` in Phase 11) and restore defaults anytime without altering core Role-Based Navigation.

---

## 11. Core Principles Locked in Phase 16 (Provisional Freeze)
1. **Balanced Design (`Professional + Modern + Simple`)** prioritizes reading comfort, speed, and zero visual clutter over decorative effects.
2. **Blue-Based Theme (`Deep Blue + Teal + Warm Orange`)** ships in **Light Mode First**, built on semantic CSS tokens ready for future Dark Mode.
3. **Mobile-First Responsive Hybrid Layout** pairs a Mobile Bottom Tab Bar (`44×44px` touch targets) with Tablet/Desktop Left Sidebar + Top Navbar, supporting Landscape mode for assessments and Live Rooms.
4. **Role-Based Hybrid Navigation** dynamically separates Student, Teacher, Peer Mentor, and Admin workspaces.
5. **Smart Learning Reader** provides Zoom, Distraction-Free Mode, Bookmarks, Highlights, and Annotations while enforcing Phase 6 no-download watermarks on `Private/Restricted` files.
6. Live Room Floating PiP overlays, lightweight `WebP/SVG` illustrations, offline/reconnecting banners, and WCAG accessibility are mandatory design standards.

---

## 12. Phase Status
- **Phase 16:** ✅ COMPLETED — PROVISIONAL FREEZE
- **Next Phase:** Phase 17 — Technical Architecture (Frontend, Backend, Database, Storage & Real-Time Engine Blueprint)
