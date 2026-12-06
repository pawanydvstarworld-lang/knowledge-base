---
phase: Phase 5
title: Content Creation & Upload
status: Provisional Freeze (Updated via CR-02)
summary: Upload-focused creation workflow, PDF-to-Interactive AI conversion, hardened XSS/malware security, and full copyright governance.
---

# Phase 5 — Content Creation & Upload

- **Status:** COMPLETED — PROVISIONAL FREEZE (Updated via CR-01 & CR-02)
- **Development Status:** Parallel Sandbox Active (Production Build Gated)
- **Inherits:** Phase 0 Governance, Phase 1 Vision, Phase 2 Workspaces, Phase 3 Roles & Phase 4 Open Content Library

---

## 1. Phase Objective
The objective of Phase 5 is to define a secure, copyright-compliant, zero-coding workflow to upload, validate, convert, preview, test, publish, version, archive, and manage educational content on Dream Project:
`Upload (PDF/Doc/Image/JSON) → Security & Copyright Check → AI/Form Metadata → Interactive Preview → Final Review → Publish`

---

## 2. Upload-Focused & Security-First Creation Model
- **Primary Model:** Creators upload existing educational files (`PDF`, `DOC/DOCX`, `PPT/PPTX`, `Images`) or structured worksheet data rather than writing raw code.
- **Raw HTML / Script Upload Disabled (CR-01):** To eliminate Stored XSS vulnerabilities and session hijacking risks, **raw HTML/JavaScript file uploads are permanently disabled**. All interactive worksheets run natively inside Dream Project's built-in React Interactive Engine using safe, data-only schemas.
- **Single-File Upload Rule:** One upload produces one independent content item (`One Upload → One Content Item`). Bulk/multi-file upload is out of scope for Phase 5.
- **Who Can Upload:** Registered `Student`, `Peer Mentor`, and `Teacher` accounts (visitors must sign up/log in first), subject to role-based daily upload quotas to prevent storage spam.

---

## 3. Supported Content Formats & Display Behavior
1. **Static Documents (`PDF`, `DOC`, `DOCX`):**
   - `PDF` renders inside an isolated, sandboxed in-app viewer and supports logged-in download.
   - `DOC` / `DOCX` display a structured metadata summary card with logged-in file download (and optional server-side PDF preview conversion to be finalized in Phase 17).
2. **Presentations & Visuals (`PPT`, `PPTX`, `PNG`, `JPG/JPEG`, `WEBP`):**
   - Raster images (`PNG`, `JPG`, `WEBP`) render inline; `PPT` / `PPTX` support logged-in download and optional slide-to-PDF preview.
   - **Blocked Unsafe Formats:** Raw `.svg` uploads and macro-enabled office files (`.docm`, `.pptm`, `.xlsm`) are strictly blocked at upload.
3. **Interactive Worksheets, Quizzes & Mock Tests (Safe Structured Data):**
   - Stored as lightweight, XSS-safe **KB-Worksheet JSON** data (containing only plain text, options, answer keys, explanations, marks, and strictly whitelisted safe geometric SVG primitives—never executable scripts or event attributes).
   - Rendered natively inside `Content Page → Built-in Interactive Player → Full-Screen Mode` with **no raw file download button**.

---

## 4. Three-Way Interactive Worksheet Creation Flow (Zero-Coding UX)
To help teachers and students convert PDFs or notes into interactive worksheets without coding, the upload screen provides three guided paths:
1. **Path A — Direct PDF Upload → AI Auto-Conversion:**
   - Creator uploads a `PDF` and selects *"Convert to Interactive Worksheet"* along with the desired mode (e.g., *Self-Learning Practice*, *CBSE Strict Test*, *Gamified Live Quiz*, or *Hybrid Notebook Check*).
   - The AI extraction pipeline (protected by system-level prompt-injection guards) parses questions, options, and answers into the safe **KB-Worksheet JSON** format for creator review and editing.
2. **Path B — Guided AI Prompt Assistant ("Create with External AI"):**
   - Upload UI provides a 1-tap **"📋 Copy AI Prompt"** button pre-configured with Dream Project's exact JSON schema rules.
   - Creators attach their PDF in any AI assistant, paste the prompt, and paste/upload the resulting structured worksheet data directly into Dream Project.
3. **Path C — Built-in Question Builder Form:**
   - Creators can add or edit questions directly via a clean mobile-friendly form (supporting MCQs, Fill-in-the-Blanks, True/False, Assertion-Reason, Numeric, and Case-Study questions).

---

## 5. Hardened Security & Upload Validation Gates (CR-02)
Every upload passes through strict multi-layer validation before preview or publishing:
- **Magic-Byte & MIME Verification:** Validates actual file header signatures (magic bytes) rather than trusting file extensions alone, blocking disguised executables or scripts.
- **File Integrity & Size Limits:** Rejects corrupted files and enforces per-type MB limits (configurable by Admin in Phases 15 & 17).
- **JSON Schema & Payload Hardening:** Enforces strict schema structure, strips any raw HTML/script tags, blocks prototype-pollution keys, and caps JSON payload size (e.g., max 200 KB / 100 questions per worksheet).
- **Isolated Storage & Signed URLs:** Uploaded binary files are stored on an isolated storage domain separate from the main application origin, served with `Content-Disposition` headers and short-lived signed download URLs to prevent XSS execution and bulk scraping.
- **Public Quality Gate (Aligned with Phases 1–4):** Admin-approved `Teacher` accounts can publish interactive worksheets directly; unverified `Student` or `Peer Mentor` interactive items can be practiced in `Private` / `Restricted` mode and undergo Admin/community quality checks for public library visibility.

---

## 6. Copyright Governance & Intellectual Property Protection (CR-02)
To protect both third-party publishers/authors and Dream Project creators:
- **Mandatory Copyright & Originality Attestation:** Before publishing (`Public` or `Restricted`), every uploader must explicitly confirm via a mandatory checkbox that the material is their original work or that they hold legal rights/permission to distribute it (prohibiting unauthorized scans of copyrighted textbooks, guides, or third-party coaching modules).
- **Source & License Attribution Field:** Uploaders can specify content origin (`Self-Authored`, `NCERT-Aligned Original Practice`, `Open Educational Resource`, or `Permitted Reference`) so proper credit is displayed.
- **SHA-256 Piracy Hash Blocklist:** Whenever a file is removed due to a verified copyright infringement claim, its `SHA-256` cryptographic hash is permanently recorded. Any future attempt by any user to re-upload the exact same copyrighted file is automatically blocked at upload.
- **Dedicated Copyright Takedown & 3-Strike Enforcement:**
  - Every public content page includes a dedicated **"Report Copyright Infringement"** option alongside general content reporting.
  - Credible copyright claims trigger an immediate **`Hold` (Public Hidden)** state pending Admin review, with full audit logging (Phase 14).
  - Repeat infringers face a strict **3-Strike Copyright Policy**: Strike 1 = Formal Warning & Removal, Strike 2 = Temporary Upload Suspension, Strike 3 = Permanent Account Suspension.
- **Creator Attribution Stamp:** Downloadable PDFs include non-intrusive metadata/attribution (`Uploaded by @username on Knowledge Base`) to protect original teachers' content from unauthorized redistribution.

---

## 7. Automatic Metadata Extraction & Creator Control
- Upon file upload or AI parsing, the system attempts to extract helpful metadata (Title, Subject, Class, Chapter, Topic, Content Type, Language, and Search Keywords) to pre-fill the form.
- **Creator Authority:** Auto-extraction is strictly assistive; the creator reviews, edits, and confirms all fields before publishing.
- **Mandatory vs. Unlabeled Fields (Aligned with Phase 4):** Only `Content Title*`, `Search Keywords*`, and the `Copyright Attestation` checkbox are mandatory at publish; remaining metadata fields appear cleanly without "Optional" labels or mandatory stars.

---

## 8. Pre-Publish Preview, Interactive Testing & Final Review
Before publishing, creators have full verification tools:
- **Responsive Preview:** Switch between **Desktop View** and **Mobile View** to verify layout readability.
- **Live Interactive Dry-Run:** Creators can test every parsed/built question, option feedback, timer, and scoring rule inside the native player before going live.
- **Final Publishing Review Screen:** Clicking `Publish` opens a confirmation summary displaying Title, Type, Keywords, Class/Subject/Chapter/Topic, Language, Board, Tags, Description, Visibility, Copyright Attestation status, and content preview (`Review → Confirm Publish → Published`).

---

## 9. Draft System & Resumable Large Uploads
- **Auto-Save + Manual Draft:** Form metadata and parsed questions save automatically in the background alongside a manual `Save as Draft` button. Drafts remain strictly private to the creator and never appear in the Open Content Library.
- **Interrupted Upload / Resume:** Large uploads (`PDF`, `PPT/PPTX`) use resumable upload sessions so if internet connectivity drops, progress is preserved and the creator can resume from the interruption point later.

---

## 10. Content Lifecycle: Draft → Published → Archived → Trash
- **Draft:** Work in progress; visible only to the creator; can be previewed, edited, or published later.
- **Published:** Active and accessible according to its visibility (`Public`, `Private`, or `Restricted`).
- **Archived:** Removed from active public discovery/search without permanent deletion; creator can `Restore` anytime.
- **Trash:** Soft-deleted content moved to Trash; creator can `♻️ Restore` or `🗑️ Permanently Delete` (exact auto-purge retention window to be finalized in Phases 15 & 17; copyright-blacklisted hashes remain retained even after deletion).

---

## 11. Archived vs. Deleted Impact on Student `My Learning` (Reconciled with Phase 4)
- **When Creator Archives Content:**
  - The item is hidden from the Public Open Content Library and new searches.
  - Students who previously saved the item in `My Learning` (or are enrolled in an assigned Course) retain access to the last published version labeled **`"Archived by Creator"`**, provided visibility was not changed to `Private`.
- **When Creator Moves Content to Trash / Deletes (or Removed for Copyright/Safety):**
  - Access is immediately revoked; student saved records remain as a tombstone displaying **`"Content no longer available"`** with viewing, downloading, and practicing disabled.

---

## 12. Versioning, File Replacement & Visibility Control
- **File / Question Replacement & New Versions (`v1 → v2 → v3`):**
  - Creators can update an existing item via **Direct Replace**, **Upload New Version**, or **Edit Interactive Questions** (each replacement re-runs security validation and copyright attestation). Content updates increment the version while preserving the canonical content ID/URL and existing student bookmarks (`My Learning` automatically points to the latest version).
- **Metadata-Only Edits:** Editing Title, Keywords, Class, Subject, Chapter, Topic, Language, Board, Tags, or Description updates the active item cleanly without forcing a file re-upload.
- **Dynamic Visibility Switching:** Creators can switch visibility anytime (`Public ↔ Private ↔ Restricted`), subject to Admin moderation and copyright overrides.

---

## 13. `My Content` Management Workspace, Ownership & Analytics
- **My Content Tabs:** `Drafts`, `Published`, `Private`, `Restricted`, `Archived`, and `Trash / Deleted`.
- **Strict Single-Owner Attribution:** The uploader is the sole content owner. Collaborative multi-user editing is excluded from Phase 5.
- **Public Attribution Card:** Displays Creator Name, Profile Photo, Role badge (`Verified Teacher` / `Peer Mentor` / `Student`), link to `/profile/@username`, source attribution, and the creator's Public Content only.
- **Privacy-Safe Content Analytics:** Views, Likes, Dislikes, Saves, Downloads, Interactive Attempts, Completion Rate, and aggregate quiz scores are visible to the creator without exposing individual student sensitive data.

---

## 14. Core Principles Locked in Phase 5 (Provisional Freeze — CR-02)
1. Content creation is **Upload-Focused** (`One Upload → One Content Item`), supporting `PDF`, `DOC/DOCX`, `PPT/PPTX`, safe raster `Images` (`PNG/JPG/WEBP`), and sanitized **KB-Worksheet JSON** data.
2. **Raw HTML/JS, `.svg` files, and macro-enabled Office files are blocked**; all interactive worksheets run natively inside Dream Project's React Interactive Player with Full-Screen mode and no raw download button.
3. Uploads undergo **magic-byte signature checks**, schema/XSS sanitization, daily upload quotas, and isolated CDN delivery with short-lived signed URLs.
4. Creators generate interactive worksheets via **Direct PDF-to-AI Conversion**, a **1-Tap Copy AI Prompt Helper**, or a **Built-in Question Builder Form**.
5. **Copyright Governance** is enforced via mandatory originality attestation, source attribution, `SHA-256` takedown hash blacklisting, immediate copyright-report `Hold`, and a **3-Strike Enforcement Policy**.
6. Auto-Save Drafts, Resumable Uploads, Desktop/Mobile Preview, Live Interactive Dry-Run, and Final Review are mandatory before publishing.
7. Content follows `Draft → Published → Archived → Trash` with version history (`v1 → v2`) and clear distinction between `Archived` and `Trash/Removed`.

---

## 15. Phase Status
- **Phase 5:** ✅ COMPLETED — PROVISIONAL FREEZE (Security & Copyright Hardened via CR-02)
- **Next Phase:** Phase 6 — Contribution & Download System
