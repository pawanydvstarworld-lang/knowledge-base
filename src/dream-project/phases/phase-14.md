---
phase: Phase 14
title: Safety, Moderation & Copyright
status: Provisional Freeze
summary: Platform-wide content moderation, evidence-backed reporting, Admin Support Chat, copyright enforcement, minor student chat/friend protections, and two-step account security.
---

# Phase 14 — Safety, Moderation & Copyright

- **Status:** COMPLETED — PROVISIONAL FREEZE
- **Development Status:** Parallel Sandbox Active (Production Build Gated)
- **Inherits:** Phase 0 Governance, Phase 1 Vision, Phase 3 Account/Username Rules, Phase 4 Open Library, Phase 5 Upload Security & Copyright (`CR-01`/`CR-02`), and Phases 9–11 Communication Boundaries

---

## 1. Phase Objective
The objective of Phase 14 is to establish a safe, trustworthy, and well-moderated educational environment for Students, Peer Mentors, and Teachers across Dream Project—covering Content Moderation, Content & Chat Reporting, Admin Support Chat, Copyright Protection, Graduated User Restrictions, Privacy Controls, Public Profile Boundaries, Moderated Chats/Friends, Minor Student Safety, and Account Security.

---

## 2. Content Moderation Policy (`Auto Checks + Suspicious Hold + Admin Review`)
Aligned with Phases 4 and 5:
- **Frictionless Valid Publishing:** Standard educational uploads publish immediately without blocking all creators behind manual pre-approval queues.
- **Automated Hygiene & Safety Checks:** Every upload undergoes automated file-signature, keyword/spam, and policy screening at submission.
- **Suspicious Content Auto-Hold:** Content flagged by automated checks or crossing community report thresholds is automatically placed on temporary **`Hold` (Publicly Hidden)** pending Admin review.
- **Admin Moderation Actions:** Admins review flagged items and can `Approve / Restore`, `Keep on Hold`, `Change Visibility`, or `Remove` rule-violating content.

---

## 3. Content Report System & Status Tracking
Users can report inaccurate, abusive, or infringing content directly from any Content Page:
- **Report Categories:** `Copyright Violation`, `Inappropriate Content`, `Spam`, `Wrong Information`, `Misleading Content`, and `Other`.
- **Evidence Attachments:** Users can attach supporting details and safe screenshot images (`PNG/JPG/WEBP`, validated per Phase 5 and visible strictly to the reporter and Admins).
- **Transparent Status Tracking:** Submitters can track their report lifecycle across four states:
  `Pending → Under Review → Resolved / Rejected`

---

## 4. Dedicated Admin Support Chat
Dream Project includes a built-in **Admin Support Chat** for both general learner/teacher queries and technical/moderation issues:
- **Hybrid Live + Asynchronous Messaging:** Users initiate a support thread with a greeting and query description; if an Admin is online, messages flow as real-time chat, and if offline, messages save securely for later Admin reply.
- **Conversation History:** Users can view their past support threads and Admin responses anytime inside their account.

---

## 5. Copyright Protection (`Temporary Hide + Admin Review + 3-Strike Policy`)
Reconciled with Phase 5 (`CR-02`) copyright rules:
- **Pre-Publish Attestation:** Creators confirm originality/distribution rights before publishing.
- **Dispute & Temporary Hide:** Upon a credible copyright complaint, the disputed item is temporarily hidden (`Hold`) while the Admin investigates.
- **Confirmed Violation & `SHA-256` Hash Blacklist:** If infringement is confirmed, the content is removed and its `SHA-256` digital fingerprint is blacklisted so the exact pirated file cannot be re-uploaded by any user.
- **3-Strike Repeat Violator Policy:** Users who repeatedly violate copyright rules face graduated restrictions (Formal Warning → Temporary Upload Ban → Account Suspension/Ban).
- **Fair Investigation & Scope Boundary:** No user is penalized without investigation. Formal legal Ownership Counter-Claim and Appeal workflows remain outside Phase 14 scope (users may reach out via Admin Support Chat for general assistance).

---

## 6. Graduated User Action & Account Restrictions
Admins enforce proportional disciplinary actions matching violation severity:
1. **Warning** (Formal policy notice recorded on account)
2. **Content Removal** (Deletion of violating material)
3. **Temporary Feature Restriction** (e.g., temporary upload or chat mute)
4. **Temporary Account Suspension** (Time-bound login/access freeze)
5. **Permanent Account Ban** (Reserved for severe safety violations or repeated rule breaches)

---

## 7. User Privacy & Data Protection
- **Data Minimization:** Only essential information required for educational participation is collected.
- **Profile Privacy Controls:** Users manage visibility of optional profile details; sensitive credentials (`Password`, `Mobile Number`, `Email Address`, and internal security tokens) are strictly private and omitted from public APIs and profiles.
- **Account & Data Deletion (Aligned with Phase 3):** Users can request account deletion (with re-authentication and the 7-day soft-delete recovery grace period), processed in compliance with applicable legal and safety audit-retention obligations.

---

## 8. Public User Profile Boundaries (`/profile/@username`)
- **Permitted Public Profile Fields:** `Name`, `Profile Photo`, `Role Badge` (`Verified Teacher` / `Peer Mentor` / `Student`), `@username`, `Bio`, `Subjects`, `Public Uploaded Content`, `Public Courses`, and `Achievements`.
- **Strict Exclusion:** `Private` and `Restricted` content/courses and private contact details (`Email`, `Mobile`, `Password`) are omitted from public profiles.

---

## 9. Moderated Communication & Friends System
Dream Project supports structured educational interaction alongside moderated peer community channels:
1. **Teacher / Mentor Course Communication:** Controlled course announcements and activity guidance aligned with Phase 10 rules.
2. **Global Chat:** Platform-wide public student/educator discussion room.
3. **Class-Wise Chat:** Dedicated discussion rooms scoped by Class/Grade.
4. **Subject-Wise Chat:** Dedicated discussion rooms scoped by Subject.
5. **Friends Search & Request System:** Users search peers by `Name` or `@username`, send Friend Requests, and receivers explicitly `Accept` or `Reject`.
6. **Private Friends Chat:** Enabled strictly after mutual acceptance of a Friend Request.
- **Chat Hygiene & Anti-Spam Guardrails:** Chat messages in MVP are **text-only** (preventing unmoderated image/file uploads in live chat), protected by anti-flood rate limiting and automated filters that block/mask personal phone numbers, email addresses, and external unverified links.

---

## 10. Global Chat Access & Probation Policy
- **Open Role Participation:** Registered `Students`, `Peer Mentors`, and `Teachers` can participate in Global Chat.
- **New-Account & Suspicious-User Safeguards:** Newly registered accounts undergo a brief initial posting cooldown/rate-limit, and Admins can apply targeted chat mutes or restrictions to suspicious accounts.

---

## 11. Chat Report & Block System
Every chat message includes quick safety actions:
- **Chat Report Categories:** `Inappropriate Message`, `Harassment / Bullying`, `Spam`, `Abuse / Threat`, `Misleading Information`, and `Other`.
- **User & Admin Safety Controls:** `Report Message`, `Report User`, `Block User` (immediately hides messages and blocks friend/DM interactions between the two users), plus Admin `Message Removal`, `Warning`, and `Account Restriction`.

---

## 12. Minor Student Safety Controls (School Learner Protection)
Because Dream Project serves school-age learners (Nursery to Class 12), minor accounts receive heightened default protections:
- **Stranger Request & DM Block:** Unconnected adult/stranger accounts cannot send unsolicited direct messages or arbitrary friend requests to minor accounts; minor friend discovery is restricted to shared Courses/Batches or exact `@username` lookup rather than open directory browsing.
- **Contact-Sharing Shield:** Automated chat filters block sharing of personal phone numbers, home addresses, or external off-platform chat links involving minor accounts.
- **One-Tap Block & Report + Admin Priority Review:** Minor safety reports receive priority Admin triage and immediate restriction enforcement when suspicious behavior is detected.

---

## 13. Account Security & Two-Step Verification
Aligned with Phase 3 security foundations:
- **Core Account Controls:** `Password Change`, `Logout from All Devices`, and `Email Account Recovery`.
- **Two-Step Verification & Login Protection:** Supports optional **Two-Step Verification** (via Email OTP or Google Authentication) and **Suspicious Login Alerts** to prevent unauthorized account access (alongside the dedicated 2-Step Admin Lock guarding administrative routes).

---

## 14. Core Principles Locked in Phase 14 (Provisional Freeze)
1. Content moderation combines **Automated Hygiene Checks + Suspicious Content Auto-Hold + Admin Review**.
2. Users can report content and chat messages with screenshot evidence and track report status (`Pending → Under Review → Resolved / Rejected`).
3. **Admin Support Chat** supports both real-time online chat and offline saved message threads.
4. Copyright disputes use **Temporary Hide + Admin Investigation + `SHA-256` Hash Blacklist + 3-Strike Repeat Violator Restrictions** (excluding formal Ownership Appeal systems in this phase).
5. Graduated enforcement spans `Warning → Content Removal → Temporary Restriction → Temporary Suspension → Permanent Ban`.
6. Public profiles display only safe public metadata and `Public` content/courses; `Email`, `Mobile`, and `Password` remain strictly private.
7. Global, Class, Subject, and mutual-approval Friends Chats run as **text-only** moderated channels with automated contact-info filtering, `Block/Report`, and strict **Minor Student Safety** controls.
8. Account security includes `Logout from All Devices`, `Suspicious Login Alerts`, and `Two-Step Verification`.

---

## 15. Phase Status
- **Phase 14:** ✅ COMPLETED — PROVISIONAL FREEZE
- **Next Phase:** Phase 15 — Admin Panel
