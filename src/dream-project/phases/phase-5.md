---
phase: Phase 5
title: Content Creation & Upload
status: Provisional Freeze (Updated via CR-01)
summary: Upload-focused creation workflow, PDF-to-Interactive AI conversion, XSS-safe structured JSON schema, resumable drafts, and versioning.
---

# Phase 5 — Content Creation & Upload

- **Status:** COMPLETED — PROVISIONAL FREEZE (Updated via Change Request CR-01)
- **Development Status:** Parallel Sandbox Active (Production Build Gated)
- **Inherits:** Phase 0 Governance, Phase 1 Vision, Phase 2 Workspaces, Phase 3 Roles & Phase 4 Open Content Library

---

## 1. Phase Objective
The objective of Phase 5 is to define a secure, zero-coding workflow to upload, validate, convert, preview, test, publish, version, archive, and manage educational content on Dream Project:
`Upload (PDF/Doc/Image/JSON) → Validation & AI Parsing → Metadata → Interactive Preview → Final Review → Publish`

---

## 2. Upload-Focused & Security-First Creation Model
- **Primary Model:** Creators upload existing educational files (`PDF`, `DOC/DOCX`, `PPT/PPTX`, `Images`) or structured worksheet data rather than writing raw code.
- **Raw HTML / Script Upload Removed (Security Decision CR-01):** To eliminate Stored XSS vulnerabilities, session hijacking risks, and inconsistent mobile layouts, **raw HTML/JavaScript file uploads are permanently disabled**. All interactive worksheets run natively inside Dream Project's built-in React Interactive Engine using safe, data-only schemas.
- **Single-File Upload Rule:** One upload produces one independent content item (`One Upload → One Content Item`). Bulk/multi-file upload is out of scope for Phase 5.
- **Who Can Upload:** Registered `Student`, `Peer Mentor`, and `Teacher` accounts (visitors must sign up/log in first).
- **Duplicate Upload Policy:** Duplicate uploads are not blocked automatically; every upload is treated as an independent item subject to copyright, moderation, and anti-abuse rules.

---

## 3. Supported Content Formats & Display Behavior
1. **Static Documents (`PDF`, `DOC`, `DOCX`):**
   - `PDF` renders directly inside the in-app document viewer and supports logged-in download.
   - `DOC` / `DOCX` display a structured metadata summary card with logged-in file download (and optional server-side PDF preview conversion to be finalized in Phase 17).
2. **Presentations & Visuals (`PPT`, `PPTX`, `Images`):**
   - `Images` render directly inline; `PPT` / `PPTX` support logged-in download and optional slide-to-PDF preview.
3. **Interactive Worksheets, Quizzes & Mock Tests (Safe Structured Data):**
   - Stored as lightweight, XSS-safe **KB-Worksheet JSON** data (containing only text, options, answer keys, explanations, marks, and safe SVG primitives—never executable scripts).
   - Rendered natively inside `Content Page → Built-in Interactive Player → Full-Screen Mode` with **no raw file download button**.

---

## 4. Three-Way Interactive Worksheet Creation Flow (Zero-Coding UX)
To help teachers and students easily convert PDFs or notes into interactive worksheets without writing code, the upload screen provides three guided paths:
1. **Path A — Direct PDF Upload → AI Auto-Conversion:**
   - Creator uploads a `PDF` and selects *"Convert to Interactive Worksheet"* along with the desired mode (e.g., *Self-Learning Practice*, *CBSE Strict Test*, *Gamified Live Quiz*, or *Hybrid Notebook Check*).
   - The AI extraction pipeline parses questions, options, and answers into the safe **KB-Worksheet JSON** format for immediate creator review and editing.
2. **Path B — Guided AI Prompt Assistant ("Create with External AI"):**
   - Upload UI provides a 1-tap **"📋 Copy AI Prompt"** button pre-configured with Dream Project's exact schema rules.
   - Creators attach their PDF in any AI assistant, paste the prompt, and paste/upload the resulting structured worksheet data directly into Dream Project.
3. **Path C — Built-in Question Builder Form:**
   - Creators can add or edit questions directly via a clean mobile-friendly form (supporting MCQs, Fill-in-the-Blanks, True/False, Assertion-Reason, Numeric, and Case-Study questions).

---

## 5. Upload Validation & Security Rules
Every upload passes through two mandatory validation gates before preview or publishing:
- **Basic File Validation:** Allowed file extension check (`PDF`, `DOC`, `DOCX`, `PPT`, `PPTX`, `PNG/JPG/WEBP`, `JSON`), MIME-type vs. extension match, file integrity check, and per-type file size limits (exact MB caps configurable by Admin in Phases 15 & 17).
- **Security Validation:**
  - Malware/unsafe file screening and rejection of corrupted or disguised executables.
  - Strict JSON schema sanitization (stripping any raw `<script>` tags or unsafe attributes from text fields).
  - **Public Quality Gate (Aligned with Phases 1–4):** Admin-approved `Teacher` accounts can publish interactive worksheets directly; unverified `Student` or `Peer Mentor` interactive items can be practiced in `Private` / `Restricted` mode and undergo Admin/community quality checks for public library visibility.

---

## 6. Automatic Metadata Extraction & Creator Control
- Upon file upload or AI parsing, the system automatically extracts helpful metadata (Title, Subject, Class, Chapter, Topic, Content Type, Language, and Search Keywords) to pre-fill the form.
- **Creator Authority:** Auto-extraction is strictly assistive; the creator reviews, edits, and confirms all fields before publishing.
- **Mandatory vs. Unlabeled Fields (Aligned with Phase 4):** Only `Content Title*` and `Search Keywords*` are mandatory; remaining fields appear cleanly without "Optional" labels or mandatory stars.

---

## 7. Pre-Publish Preview, Interactive Testing & Final Review
Before publishing, creators have full verification tools:
- **Responsive Preview:** Switch between **Desktop View** and **Mobile View** to verify layout readability.
- **Live Interactive Dry-Run:** Creators can test every parsed/built question, option feedback, timer, and scoring rule inside the native player before going live.
- **Final Publishing Review Screen:** Clicking `Publish` opens a confirmation summary displaying Title, Type, Keywords, Class/Subject/Chapter/Topic, Language, Board, Tags, Description, Visibility, and content preview (`Review → Confirm Publish → Published`).

---

## 8. Draft System & Resumable Large Uploads
- **Auto-Save + Manual Draft:** Form metadata and parsed questions save automatically in the background alongside a manual `Save as Draft` button. Drafts remain strictly private to the creator and never appear in the Open Content Library.
- **Interrupted Upload / Resume:** Large uploads (`PDF`, `PPT/PPTX`) use resumable upload sessions so if internet connectivity drops, progress is preserved and the creator can resume from the interruption point later.

---

## 9. Content Lifecycle: Draft → Published → Archived → Trash
- **Draft:** Work in progress; visible only to the creator; can be previewed, edited, or published later.
- **Published:** Active and accessible according to its visibility (`Public`, `Private`, or `Restricted`).
- **Archived:** Removed from active public discovery/search without permanent deletion; creator can `Restore` anytime.
- **Trash:** Soft-deleted content moved to Trash; creator can `♻️ Restore` or `🗑️ Permanently Delete` (exact auto-purge retention window to be finalized in Phases 15 & 17).

---

## 10. Archived vs. Deleted Impact on Student `My Learning` (Reconciled with Phase 4)
- **When Creator Archives Content:**
  - The item is hidden from the Public Open Content Library and new searches.
  - Students who previously saved the item in `My Learning` (or are enrolled in an assigned Course) retain access to the last published version labeled **`"Archived by Creator"`**, provided visibility was not changed to `Private`.
- **When Creator Moves Content to Trash / Deletes:**
  - Access is immediately revoked; student saved records remain as a tombstone displaying **`"Content no longer available"`** with viewing, downloading, and practicing disabled.

---

## 11. Versioning, File Replacement & Visibility Control
- **File / Question Replacement & New Versions (`v1 → v2 → v3`):**
  - Creators can update an existing item via **Direct Replace**, **Upload New Version**, or **Edit Interactive Questions**. Content updates increment the version while preserving the canonical content ID/URL and existing student bookmarks (`My Learning` automatically points to the latest version).
- **Metadata-Only Edits:** Editing Title, Keywords, Class, Subject, Chapter, Topic, Language, Board, Tags, or Description updates the active item cleanly without forcing a file re-upload.
- **Dynamic Visibility Switching:** Creators can switch visibility anytime (`Public ↔ Private ↔ Restricted`), subject to Admin moderation overrides from Phase 4.

---

## 12. `My Content` Management Workspace & Ownership
- **My Content Tabs:** `Drafts`, `Published`, `Private`, `Restricted`, `Archived`, and `Trash / Deleted`.
- **Strict Single-Owner Attribution:** The uploader is the sole content owner. Collaborative multi-user editing is excluded from Phase 5.
- **Public Attribution Card:** Displays Creator Name, Profile Photo, Role badge (`Verified Teacher` / `Peer Mentor` / `Student`), link to `/profile/@username`, and the creator's Public Content only.

---

## 13. Creator Content Analytics (Privacy-Safe)
- **Available Metrics:** Views, Likes, Dislikes, Saves, Downloads, Interactive Attempts, Completion Rate, Quiz/Mock Test performance aggregates, and engagement trends over time.
- **Student Privacy Rule:** Individual student personal/sensitive data is never exposed publicly or to unlinked creators without explicit course/permission rules (detailed in Phase 12 — Progress & Analytics).

---

## 14. Core Principles Locked in Phase 5 (Provisional Freeze — CR-01)
1. Content creation is **Upload-Focused** (`One Upload → One Content Item`), supporting `PDF`, `DOC/DOCX`, `PPT/PPTX`, `Images`, and safe **KB-Worksheet JSON** interactive data.
2. **Raw HTML/JS uploads are disabled** for security; all interactive worksheets run inside Dream Project's native React Interactive Player with Full-Screen mode and no raw download button.
3. Creators can generate interactive worksheets via **Direct PDF-to-AI Conversion**, a **1-Tap Copy AI Prompt Helper**, or a **Built-in Question Builder Form**.
4. Upload includes file/schema validation, assistive auto-metadata extraction, Desktop/Mobile preview, live interactive testing, and a Final Review confirmation screen.
5. Auto-Save Drafts and Resumable Uploads protect creators against connection drops.
6. Content follows `Draft → Published → Archived → Trash` with version history (`v1 → v2`), canonical URL preservation, and clear distinction between `Archived` and `Trash`.
7. Single-owner editing applies across `My Content`, with privacy-safe creator analytics.

---

## 15. Phase Status
- **Phase 5:** ✅ COMPLETED — PROVISIONAL FREEZE (Updated with CR-01)
- **Next Phase:** Phase 6 — Contribution & Download System
