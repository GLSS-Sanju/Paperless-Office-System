# Product Requirements Document (PRD) — Paperless Office System

**Version:** 1.0  
**Last Updated:** December 28, 2026  
**Status:** Implemented  

---

## 1. Product Overview

**Paperless Office System** is a 100% client-side, privacy-first web workspace that helps offices, small businesses, and individuals digitize records, eliminate paper waste, and track their real-time environmental impact directly in the browser without any backend server or account setup.

### Vision & Goals
- **Eliminate Paper Dependency:** Provide a fast, zero-friction digital filing cabinet for everyday office documents.
- **Quantify Eco-Impact:** Motivate sustainable habits by translating digitized records into sheets saved, trees preserved, and CO₂ offset.
- **Zero-Server Privacy:** Guarantee that sensitive documents, notes, and attachments never leave the user's local device.

---

## 2. Target Users

| Persona | Needs |
| :--- | :--- |
| **Small Business / Office Admin** | Organize invoices, vendor contracts, receipts, and reports with quick search and backups. |
| **Individual / Freelancer** | Store personal records, notes, and scanned receipts locally without cloud subscriptions. |
| **Sustainability-Focused Teams** | Track measurable paper reduction and environmental impact metrics. |

---

## 3. Functional Requirements

### 3.1 Real-Time Eco-Impact Dashboard
- Display four live metrics in the top banner:
  - **Documents Digitized:** Total count of stored document records.
  - **Paper Sheets Saved:** Computed at 4 sheets per digitized document.
  - **Trees Preserved:** Computed at `sheets / 8333` (formatted to 3 decimal places).
  - **CO₂ Offset:** Computed at `sheets * 0.005 kg` (formatted to 2 decimal places).
- Metrics update immediately on document creation, deletion, or JSON import.

### 3.2 Document Creation & Digitization
- Users can create a document record with:
  - **Document Title** (required)
  - **Category** (`report`, `invoice`, `contract`, `receipt`, `note`, `personal`)
  - **Tags** (optional, comma-separated)
  - **Document Notes / Content** (required)
  - **Optional File Attachment** via drag-and-drop or file picker (`image/*`, `.pdf`, `.txt`, `.doc`, `.docx`, max 5 MB).
- Fresh workspaces are seeded with 3 sample sustainability documents on first load.

### 3.3 Document Organization, Search & Filtering
- **Instant Search:** Real-time filtering across document title, notes/content, and tags.
- **Category Pills:** Filter by `All Documents` or any individual category.
- **Sorting:** Sort by `Newest First`, `Oldest First`, `Title A-Z`, or `File Size`.
- **Pinning:** Pin/unpin documents so pinned items always appear first.
- **View Modes:** Toggle between Grid View and List View, persisted across sessions.

### 3.4 Document Preview & Deletion
- **Preview Modal:** View full document metadata, formatted notes, tags, inline image previews, and downloadable file attachments.
- **Delete:** Remove a document after user confirmation.

### 3.5 Data Portability (Backup & Restore)
- **Export JSON:** Download all stored documents as `Paperless_Office_Backup_YYYY-MM-DD.json`.
- **Import JSON:** Restore documents from a valid JSON array backup file.

### 3.6 Theme & Privacy Controls
- **Light / Dark Theme Toggle:** Switch themes with instant persistence.
- **Privacy Modal & Dedicated Policy Page:** In-app privacy modal and standalone [privacy.html](privacy.html) / [PRIVACY_POLICY.md](PRIVACY_POLICY.md).
- **Toast Notifications:** Non-blocking feedback for actions and errors.

---

## 4. Non-Functional Requirements

- **Zero Backend / Offline Capable:** Runs directly from static HTML/CSS/JS files (`index.html`, `style.css`, `script.js`).
- **Security:** Escape user-supplied text (`escapeHtml`) before rendering into HTML to prevent XSS.
- **Storage Resilience:** Handle browser `localStorage` quota errors gracefully without crashing.
- **Responsive Design:** Usable on desktop, tablet, and mobile viewports.

---

## 5. Out of Scope (v1.0)
- Multi-user cloud sync or authentication.
- Server-side OCR or PDF text extraction.
- External database storage.
