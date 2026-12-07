---
phase: Phase 15
title: Admin Panel
status: Provisional Freeze
summary: Two-tier Super Admin and Moderator governance, Teacher verification queue, Top 20 & copyright hash controls, priority safety triage, append-only audit logs, and step-up admin security.
---

# Phase 15 — Admin Panel

- **Status:** COMPLETED — PROVISIONAL FREEZE
- **Development Status:** Parallel Sandbox Active (Production Build Gated)
- **Inherits:** Phase 0 Governance, Phase 3 Roles/Verification, Phase 4 Library & Top 20, Phase 5 Security & Copyright (`CR-01`/`CR-02`), Phase 6 Attribution, Phases 9–11 Systems, Phase 13 Discovery & Phase 14 Moderation/Minor Safety

---

## 1. Phase Objective
The objective of Phase 15 is to establish a secure, structured, and accountable **Admin Panel** to govern Dream Project's users, educators, educational content library, reports, copyright claims, support chat, moderated community channels, platform settings, and analytics.

---

## 2. Two-Tier Admin Roles & Granular Permissions (RBAC)
Administrative access is separated into two hierarchical tiers:

### A. Super Admin
- Full unrestricted access across all Admin Panel modules and sensitive operations.
- Creates, configures, and revokes `Moderator` accounts and granular permission sets.
- Controls core Platform Settings, security thresholds, and upload quotas.
- Reviews and overrides any Moderator decision and inspects full system audit logs.

### B. Moderator
- Operates strictly within the permission boundaries assigned by the Super Admin.
- Reviews flagged content, processes user reports/copyright holds, removes rule-violating material, issues warnings/temporary chat mutes, and replies to assigned Support Chat threads.
- Cannot modify Super Admin accounts, alter core Platform Settings, or edit/delete Audit Logs.

---

## 3. Unified Admin Dashboard & Actionable Queues
The Admin Dashboard provides a real-time operational overview with priority action queues at the top:
- **User & Educator Metrics:** Total Users, Active Users, New Registrations, Student Count, Peer Mentor Count, Verified Teacher Count, and Pending Teacher Verification Requests.
- **Content & Activity Metrics:** Total Content, New Uploads, Downloads, Active Courses, Live Rooms, and Chat Activity.
- **Safety & Support Queues:** Pending Reports (sorted by `Critical` / `High` priority), Pending Copyright Complaints, Unresolved Admin Support Queries, and Suspended / Restricted Accounts.

---

## 4. User Management & Teacher Verification Queue
- **Complete User Directory:** Search and filter users by Name, `@username`, Role (`Student`, `Peer Mentor`, `Teacher`, `Moderator`), Account Status, and Verification State.
- **Teacher Verification Queue (Aligned with Phases 3 & 4):** Dedicated review workflow for `Teacher` role applications—allowing Admins to inspect educator credentials/profile details and `Approve` (granting the `✓ Verified Educator` badge and direct public publishing privileges) or `Reject` with feedback.
- **Graduated Disciplinary Actions (Aligned with Phase 14):** `Warning`, `Temporary Feature Restriction`, `Temporary Account Suspension`, and `Permanent Account Ban`, plus assisted Account Recovery support.
- **Privacy Boundary:** Passwords remain strictly hashed and invisible to Admins; private user messages are never browsed arbitrarily unless tied to an explicit abuse or minor-safety report.

---

## 5. Content Library Management, Top 20 & Copyright Controls
- **Library Operations:** Browse, search, filter, `Approve / Restore`, `Temporarily Hold`, `Edit Metadata`, `Change Visibility`, or `Delete` content items (including bulk moderation actions), plus Category and Tag management.
- **Admin Top 20 Curated Manager (Aligned with Phase 4):** Dedicated interface to pin, reorder, or remove up to 20 featured educational resources displayed above standard Smart Mix rankings.
- **Copyright & `SHA-256` Hash Blocklist Controls (Aligned with Phase 5 `CR-02`):** Manage disputed copyright holds, enforce 3-strike uploader restrictions, and inspect or revoke blacklisted `SHA-256` file hashes if a takedown is later cleared.

---

## 6. Centralized Reports & Complaints Management
- **Unified Triage Queue:** Aggregates all content reports, copyright complaints, and chat/user safety reports with filters by Category, Status (`Pending`, `Under Review`, `Resolved`, `Rejected`), and Priority (`Low`, `Medium`, `High`, `Critical`).
- **Minor Safety Priority Escalation (Aligned with Phase 14):** Any report involving minor student safety, harassment, or contact-sharing violations is automatically flagged as **`Critical` Priority** for immediate Admin review.
- **Collaboration & Traceability:** Supports Moderator assignment, private Internal Admin Notes, and full resolution action history.

---

## 7. Admin Support Chat Management
- Centralized inbox for all user-initiated **Admin Support Chat** threads (Phase 14):
  - View and reply to live or offline user messages.
  - Filter by Status (`Pending`, `Active`, `Resolved`, `Closed`) and Priority (`Low`, `Medium`, `High`, `Critical`).
  - Assign threads to specific Admins/Moderators and attach internal resolution notes.

---

## 8. Chat & Community Management
- **Room & Channel Controls:** Create, edit, configure, or archive Class-wise and Subject-wise chat rooms, and manage Global Chat settings.
- **Real-Time Safety Enforcement:** Review reported chat messages, remove abusive messages, issue temporary chat mutes/bans, monitor suspicious spam patterns, and enforce Phase 14 minor safety and contact-filtering rules.

---

## 9. Platform Settings & Quota Management (Super Admin)
Super Admins configure core platform parameters without requiring code deployments:
- **Branding & Identity:** Website Name, Logo, and basic platform metadata.
- **Registration & Access:** Signup toggles, role onboarding rules, and session limits.
- **Library, Upload & Quota Controls (Aligned with Phase 5):** Per-file-type MB upload limits, daily upload quotas for unverified vs. verified creators, and download/moderation thresholds.
- **Community & Security Settings:** Global Chat cooldowns, auto-hold report thresholds, and security policy parameters.

---

## 10. Immutable Append-Only Audit Log
Every administrative and moderation action is recorded automatically in a tamper-evident **Audit Log**:
- **Logged Fields:** Acting Admin/Moderator ID & Role, Timestamp, Action Type, Target User/Content/Setting ID, `Old Value`, `New Value`, and Optional Reason/Note.
- **Immutability Rule:** Audit Logs are strictly **append-only**—neither Moderators nor Super Admins can edit or delete historical audit entries, guaranteeing complete institutional accountability.

---

## 11. Admin Analytics & Exportable Reports
- **User Analytics:** Total Users, DAU / WAU / MAU trends, New Registrations, and Role-wise growth breakdowns.
- **Content Analytics:** Total Uploads, Views, Likes, Downloads, Popular Subjects/Classes, and Top Contributors/Distributors (Phase 6).
- **Platform Engagement:** Course enrollments, Live Room sessions/participation, and Chat activity.
- **Scheduled & Exportable Reports:** Viewable across `Daily`, `Weekly`, and `Monthly` timeframes with clean export support (e.g., CSV/PDF summary export to be finalized in Phase 17).

---

## 12. Hardened Admin Panel Access & Step-Up Security
Building on Knowledge Base's existing 2-Step Admin Lock (`Admin Mobile + Master Password + Authorized Google Account` and `noindex` route isolation):
- **Mandatory Multi-Factor Access:** Requires Admin credentials + Two-Step Verification, paired with real-time **Admin Login Alerts** and **Logout All Devices**.
- **Step-Up Verification for Sensitive Actions:** Executing high-impact actions—including **Permanent User Ban**, **Admin/Moderator Role or Permission Changes**, **Core Platform Settings Updates**, and **Critical Data Deletion**—requires fresh step-up password/2FA confirmation immediately before execution.

---

## 13. Core Principles Locked in Phase 15 (Provisional Freeze)
1. Two-tier Admin architecture separates **Super Admin** (full control) from **Moderator** (strictly Super Admin-assigned permissions).
2. Admin Dashboard highlights priority queues alongside a dedicated **Teacher Verification Queue** (`✓ Verified Educator` approval).
3. Content Management includes **Admin Top 20** curation and **Copyright `SHA-256` Hash Blocklist** governance.
4. Centralized Reports Triage automatically escalates minor-safety reports to **`Critical` Priority** and tracks full resolution history.
5. Admin Support Chat, Community Chat Rooms, and Platform Settings/Upload Quotas are managed centrally from the Admin Panel.
6. Audit Logs are strictly **append-only and immutable** across all admin tiers.
7. Admin access enforces multi-factor authentication, login alerts, and **step-up re-authentication** before sensitive actions.

---

## 14. Phase Status
- **Phase 15:** ✅ COMPLETED — PROVISIONAL FREEZE
- **Next Phase:** Phase 16 — UI/UX & Design System
