# Technical Requirements Document (TRD) — Paperless Office System

**Version:** 1.0  
**Last Updated:** December 28, 2026  

---

## 1. System Architecture

The **Paperless Office System** is a static, zero-build, client-side Single-Page Application (SPA) built with vanilla web standards:
- **Markup:** Semantic HTML5 ([index.html](index.html), [privacy.html](privacy.html), [h1.html](h1.html) legacy redirect).
- **Styling:** Vanilla CSS3 ([style.css](style.css)) using CSS custom properties for light/dark theming, glassmorphic cards, CSS Grid, and Flexbox.
- **Application Logic:** ES6+ Vanilla JavaScript ([script.js](script.js)) with no external runtime dependencies.

---

## 2. File & Module Structure

| File | Responsibility |
| :--- | :--- |
| [index.html](index.html) | Main dashboard layout, eco-impact banner, document form, toolbar, modal, and toast container. |
| [h1.html](h1.html) | Legacy entry point redirecting to `index.html` via meta refresh and `window.location.href`. |
| [style.css](style.css) | Design tokens (`[data-theme="light"]` / `[data-theme="dark"]`), responsive grid/list layouts, animations. |
| [script.js](script.js) | State management, `localStorage` persistence, CRUD, search/filter/sort, FileReader encoding, JSON export/import. |
| [privacy.html](privacy.html) | Standalone HTML Privacy Policy page. |
| [PRIVACY_POLICY.md](PRIVACY_POLICY.md) | Markdown Privacy Policy documentation. |
| [README.md](README.md) | Project overview, quick start, and documentation. |

---

## 3. Data Model & Storage Schema

### 3.1 `localStorage` Keys
| Key | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `paperless_docs` | JSON Array | `defaultDocuments` (3 items) | Array of digitized document objects. |
| `paperless_theme` | String | `"light"` | Active UI theme (`"light"` or `"dark"`). |
| `paperless_view` | String | `"grid"` | Active document list layout (`"grid"` or `"list"`). |

### 3.2 Document Object Schema
```json
{
  "id": "doc-1692837200000",
  "name": "string (required)",
  "note": "string (required)",
  "category": "report | invoice | contract | receipt | note | personal",
  "tags": ["string"],
  "pinned": false,
  "fileData": "string (Base64 Data URL) | null",
  "fileName": "string | null",
  "fileType": "string (MIME type) | null",
  "fileSize": 1048576,
  "date": "ISO-8601 timestamp"
}
```

---

## 4. Core Technical Flows

### 4.1 Initialization (`DOMContentLoaded`)
1. Load `paperless_docs` from `localStorage`; seed `defaultDocuments` if empty.
2. Initialize theme (`initTheme()`) and saved view mode (`setViewMode(state.viewMode)`).
3. Bind form submit, search input, sort selector, and drag-and-drop/file input listeners (`setupEventListeners()`).
4. Compute eco stats (`renderEcoStats()`) and render document cards (`renderDocuments()`).

### 4.2 File Attachment Processing
- Enforces a **5 MB** (`5 * 1024 * 1024` bytes) client-side limit before reading.
- Uses `FileReader.readAsDataURL(file)` to encode attachments as Base64 Data URLs for `localStorage` persistence.
- `saveState()` wraps `localStorage.setItem` in a `try/catch` block to surface quota-exceeded errors via `showToast(..., "danger")`.

### 4.3 Filtering, Sorting & Rendering
- **Filter:** Matches `state.filterCategory` and case-insensitive substring match of `state.searchQuery` against `name`, `note`, and `tags`.
- **Sort:** Pinned documents (`doc.pinned === true`) always sort first, followed by `newest`, `oldest`, `title` (`localeCompare`), or `size`.
- **XSS Mitigation:** All user-entered strings (`name`, `note`, `tags`, `fileName`) pass through `escapeHtml()` before DOM insertion.

### 4.4 Backup & Restore
- **Export (`exportDataJSON`):** Serializes `state.documents` with `JSON.stringify(..., null, 2)` into a `data:text/json` anchor download.
- **Import (`importDataJSON`):** Reads `.json` via `FileReader.readAsText`, validates `Array.isArray(importedDocs)`, updates state, saves, re-renders, and resets the file input value.

---

## 5. Verification & Compatibility
- **Syntax Check:** Verified with `node --check script.js` (exit code 0).
- **Browser Support:** Modern evergreen browsers supporting ES6+, CSS Custom Properties, `FileReader`, and `localStorage` (Chrome, Edge, Firefox, Safari).
