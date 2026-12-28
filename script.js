/**
 * Paperless Office System - Core Client Application Logic
 * Pure Vanilla JavaScript - LocalStorage Persistent State
 */

// Global Application State
let state = {
  documents: JSON.parse(localStorage.getItem("paperless_docs")) || [],
  filterCategory: "all",
  searchQuery: "",
  sortBy: "newest",
  viewMode: localStorage.getItem("paperless_view") || "grid",
  theme: localStorage.getItem("paperless_theme") || "light",
  currentFileUpload: null
};

// Initial Sample Data if workspace is empty
const defaultDocuments = [
  {
    id: "doc-1692837200000",
    name: "Q3 Sustainability Report 2026",
    note: "Comprehensive overview of carbon footprint reductions, zero-paper adoption rates, and digital workflow migration milestones.",
    category: "report",
    tags: ["sustainability", "eco", "q3"],
    pinned: true,
    fileData: null,
    fileName: null,
    fileType: null,
    fileSize: 1048576,
    date: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    id: "doc-1692837210000",
    name: "Vendor Contract - Green Data Solutions",
    note: "Annual agreement for encrypted cloud backup services adhering to ISO 14001 environmental management standards.",
    category: "contract",
    tags: ["legal", "vendor", "cloud"],
    pinned: false,
    fileData: null,
    fileName: null,
    fileType: null,
    fileSize: 2097152,
    date: new Date(Date.now() - 86400000 * 5).toISOString()
  },
  {
    id: "doc-1692837220000",
    name: "Solar Panel Maintenance Invoice",
    note: "Quarterly rooftop solar array inspection and cleaning service receipt.",
    category: "invoice",
    tags: ["solar", "maintenance", "finance"],
    pinned: true,
    fileData: null,
    fileName: null,
    fileType: null,
    fileSize: 524288,
    date: new Date(Date.now() - 86400000 * 10).toISOString()
  }
];

// Document Initialization
document.addEventListener("DOMContentLoaded", () => {
  // Populate defaults if fresh load
  if (state.documents.length === 0) {
    state.documents = defaultDocuments;
    saveState();
  }

  initTheme();
  setViewMode(state.viewMode);
  setupEventListeners();
  renderEcoStats();
  renderDocuments();
});

/* --- Theme Management --- */
function initTheme() {
  document.documentElement.setAttribute("data-theme", state.theme);
  const themeBtn = document.getElementById("themeToggleBtn");
  if (themeBtn) {
    themeBtn.innerHTML = state.theme === "dark" ? "☀️ Light" : "🌙 Dark";
  }
}

function toggleTheme() {
  state.theme = state.theme === "light" ? "dark" : "light";
  localStorage.setItem("paperless_theme", state.theme);
  initTheme();
  showToast(`Switched to ${state.theme} mode`);
}

/* --- Storage Persistence --- */
function saveState() {
  try {
    localStorage.setItem("paperless_docs", JSON.stringify(state.documents));
    renderEcoStats();
  } catch (err) {
    showToast("Storage quota exceeded! Please export and remove old attachments.", "danger");
  }
}

/* --- Eco Impact Calculation --- */
function renderEcoStats() {
  const docCount = state.documents.length;
  const totalPagesSaved = docCount * 4; // Average 4 pages per document note
  const treesSaved = (totalPagesSaved / 8333).toFixed(3); // ~8,333 sheets per tree
  const co2AvoidedKg = (totalPagesSaved * 0.005).toFixed(2); // ~5g CO2 per paper sheet
  
  // Calculate total estimated digital file size
  const totalSizeBytes = state.documents.reduce((sum, doc) => sum + (doc.fileSize || 50000), 0);
  const totalMb = (totalSizeBytes / (1024 * 1024)).toFixed(1);

  document.getElementById("statDocCount").innerText = docCount;
  document.getElementById("statPagesSaved").innerText = totalPagesSaved;
  document.getElementById("statTreesSaved").innerText = treesSaved;
  document.getElementById("statCo2Avoided").innerText = `${co2AvoidedKg} kg`;
}

/* --- Event Listeners Setup --- */
function setupEventListeners() {
  // Form submission
  const docForm = document.getElementById("docForm");
  if (docForm) {
    docForm.addEventListener("submit", handleSaveDocument);
  }

  // Search input
  const searchInput = document.getElementById("searchInput");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      state.searchQuery = e.target.value.toLowerCase().trim();
      renderDocuments();
    });
  }

  // Sort Selector
  const sortSelect = document.getElementById("sortSelect");
  if (sortSelect) {
    sortSelect.addEventListener("change", (e) => {
      state.sortBy = e.target.value;
      renderDocuments();
    });
  }

  // Drag & Drop File Handler
  const dropZone = document.getElementById("dropZone");
  const fileInput = document.getElementById("fileAttachment");

  if (dropZone && fileInput) {
    dropZone.addEventListener("click", () => fileInput.click());

    dropZone.addEventListener("dragover", (e) => {
      e.preventDefault();
      dropZone.classList.add("dragover");
    });

    dropZone.addEventListener("dragleave", () => {
      dropZone.classList.remove("dragover");
    });

    dropZone.addEventListener("drop", (e) => {
      e.preventDefault();
      dropZone.classList.remove("dragover");
      if (e.dataTransfer.files.length > 0) {
        handleFileSelect(e.dataTransfer.files[0]);
      }
    });

    fileInput.addEventListener("change", (e) => {
      if (e.target.files.length > 0) {
        handleFileSelect(e.target.files[0]);
      }
    });
  }
}

/* --- File Processing --- */
function handleFileSelect(file) {
  if (file.size > 5 * 1024 * 1024) {
    showToast("File size exceeds 5MB limit for local storage", "danger");
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    state.currentFileUpload = {
      name: file.name,
      type: file.type,
      size: file.size,
      data: e.target.result
    };

    const previewBadge = document.getElementById("filePreviewBadge");
    if (previewBadge) {
      previewBadge.style.display = "inline-flex";
      previewBadge.innerHTML = `📎 ${file.name} (${(file.size / 1024).toFixed(1)} KB) <span onclick="removeFileAttachment(event)" style="cursor:pointer;margin-left:6px;">✕</span>`;
    }
  };
  reader.readAsDataURL(file);
}

function removeFileAttachment(e) {
  if (e) e.stopPropagation();
  state.currentFileUpload = null;
  const fileInput = document.getElementById("fileAttachment");
  if (fileInput) fileInput.value = "";
  const previewBadge = document.getElementById("filePreviewBadge");
  if (previewBadge) previewBadge.style.display = "none";
}

/* --- Document CRUD Operations --- */
function handleSaveDocument(e) {
  e.preventDefault();
  const nameInput = document.getElementById("fileName");
  const noteInput = document.getElementById("fileNote");
  const categorySelect = document.getElementById("fileCategory");
  const tagsInput = document.getElementById("fileTags");

  const name = nameInput.value.trim();
  const note = noteInput.value.trim();
  const category = categorySelect.value;
  const tags = tagsInput.value.split(",").map(t => t.trim()).filter(t => t.length > 0);

  if (!name || !note) {
    showToast("Please complete the required title and notes fields", "danger");
    return;
  }

  const newDoc = {
    id: `doc-${Date.now()}`,
    name: name,
    note: note,
    category: category,
    tags: tags,
    pinned: false,
    fileData: state.currentFileUpload ? state.currentFileUpload.data : null,
    fileName: state.currentFileUpload ? state.currentFileUpload.name : null,
    fileType: state.currentFileUpload ? state.currentFileUpload.type : null,
    fileSize: state.currentFileUpload ? state.currentFileUpload.size : note.length * 2,
    date: new Date().toISOString()
  };

  state.documents.unshift(newDoc);
  saveState();
  renderDocuments();

  // Reset Form
  nameInput.value = "";
  noteInput.value = "";
  tagsInput.value = "";
  removeFileAttachment();

  showToast("🌱 Document digitized and saved!");
}

function deleteDocument(id) {
  if (confirm("Are you sure you want to delete this document from local storage?")) {
    state.documents = state.documents.filter(doc => doc.id !== id);
    saveState();
    renderDocuments();
    showToast("Document deleted successfully");
  }
}

function togglePin(id, e) {
  if (e) e.stopPropagation();
  const doc = state.documents.find(d => d.id === id);
  if (doc) {
    doc.pinned = !doc.pinned;
    saveState();
    renderDocuments();
    showToast(doc.pinned ? "Pinned document to top 📌" : "Unpinned document");
  }
}

/* --- Filter & Category Controls --- */
function setCategoryFilter(category, btnElement) {
  state.filterCategory = category;
  document.querySelectorAll(".pill").forEach(p => p.classList.remove("active"));
  if (btnElement) btnElement.classList.add("active");
  renderDocuments();
}

function setViewMode(mode) {
  state.viewMode = mode;
  localStorage.setItem("paperless_view", mode);
  const container = document.getElementById("documentContainer");
  if (container) {
    if (mode === "list") {
      container.classList.add("list-view");
    } else {
      container.classList.remove("list-view");
    }
  }
}

/* --- Document Rendering --- */
function renderDocuments() {
  const container = document.getElementById("documentContainer");
  if (!container) return;

  // Filter
  let docs = state.documents.filter(doc => {
    const matchesCategory = state.filterCategory === "all" || doc.category === state.filterCategory;
    const matchesSearch = doc.name.toLowerCase().includes(state.searchQuery) ||
                          doc.note.toLowerCase().includes(state.searchQuery) ||
                          doc.tags.some(t => t.toLowerCase().includes(state.searchQuery));
    return matchesCategory && matchesSearch;
  });

  // Sort (Pinned always on top)
  docs.sort((a, b) => {
    if (a.pinned !== b.pinned) return b.pinned ? 1 : -1;
    if (state.sortBy === "newest") return new Date(b.date) - new Date(a.date);
    if (state.sortBy === "oldest") return new Date(a.date) - new Date(b.date);
    if (state.sortBy === "title") return a.name.localeCompare(b.name);
    if (state.sortBy === "size") return (b.fileSize || 0) - (a.fileSize || 0);
    return 0;
  });

  if (docs.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <div class="empty-icon">🍃</div>
        <h3>No documents found</h3>
        <p>Try searching for a different keyword or create a new digital document record.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = docs.map(doc => {
    const formattedDate = new Date(doc.date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });

    const categoryBadgeClass = `badge-${doc.category || "note"}`;
    const fileIcon = doc.fileType && doc.fileType.includes("image") ? "🖼️" :
                     doc.fileType && doc.fileType.includes("pdf") ? "📄" : "📑";

    return `
      <div class="doc-card ${doc.pinned ? "pinned" : ""}">
        <div class="doc-header">
          <div class="doc-icon">${fileIcon}</div>
          <div class="doc-actions">
            <button class="pin-btn ${doc.pinned ? "active" : ""}" onclick="togglePin('${doc.id}', event)" title="${doc.pinned ? "Unpin" : "Pin to Top"}">
              📌
            </button>
          </div>
        </div>
        
        <h4 class="doc-title">${escapeHtml(doc.name)}</h4>
        <p class="doc-note">${escapeHtml(doc.note)}</p>
        
        <div class="doc-meta">
          <span class="badge ${categoryBadgeClass}">${doc.category || "Note"}</span>
          ${doc.tags.map(t => `<span style="opacity:0.8;">#${escapeHtml(t)}</span>`).join(" ")}
        </div>

        <div class="doc-footer">
          <span class="doc-date">${formattedDate}</span>
          <div style="display:flex; gap:6px;">
            <button class="btn btn-secondary btn-sm" onclick="openPreviewModal('${doc.id}')">View</button>
            <button class="btn btn-danger btn-sm" onclick="deleteDocument('${doc.id}')">Delete</button>
          </div>
        </div>
      </div>
    `;
  }).join("");
}

/* --- Document Preview Modal --- */
function openPreviewModal(id) {
  const doc = state.documents.find(d => d.id === id);
  if (!doc) return;

  const modalOverlay = document.getElementById("modalOverlay");
  const modalBody = document.getElementById("modalBody");
  const modalTitle = document.getElementById("modalTitle");

  modalTitle.innerText = doc.name;

  let attachmentHtml = "";
  if (doc.fileData) {
    if (doc.fileType && doc.fileType.startsWith("image/")) {
      attachmentHtml = `
        <div class="preview-box">
          <img src="${doc.fileData}" alt="${escapeHtml(doc.fileName)}" />
        </div>
      `;
    } else {
      attachmentHtml = `
        <div class="preview-box" style="padding:20px;">
          <p>📎 Attached File: <strong>${escapeHtml(doc.fileName)}</strong></p>
          <a href="${doc.fileData}" download="${escapeHtml(doc.fileName)}" class="btn btn-primary btn-sm" style="margin-top:10px;">
            Download Attachment
          </a>
        </div>
      `;
    }
  }

  modalBody.innerHTML = `
    <div style="display:flex; gap:10px; margin-bottom:12px;">
      <span class="badge badge-${doc.category || "note"}">${doc.category}</span>
      <span style="font-size:0.85rem; color:var(--text-muted);">Added on ${new Date(doc.date).toLocaleString()}</span>
    </div>
    <div style="background:var(--surface-card); border-radius:var(--border-radius-md); padding:16px; border:1px solid var(--surface-border); line-height:1.7;">
      ${escapeHtml(doc.note).replace(/\n/g, '<br>')}
    </div>
    ${attachmentHtml}
    ${doc.tags && doc.tags.length > 0 ? `
      <div style="margin-top:16px; font-size:0.85rem; color:var(--text-muted);">
        <strong>Tags:</strong> ${doc.tags.map(t => `#${escapeHtml(t)}`).join(" ")}
      </div>
    ` : ''}
  `;

  modalOverlay.classList.add("active");
}

function closeModal() {
  const modalOverlay = document.getElementById("modalOverlay");
  if (modalOverlay) modalOverlay.classList.remove("active");
}

/* --- Privacy Policy Modal --- */
function openPrivacyModal() {
  const modalOverlay = document.getElementById("modalOverlay");
  const modalBody = document.getElementById("modalBody");
  const modalTitle = document.getElementById("modalTitle");

  modalTitle.innerText = "🔒 Privacy Policy & Data Security";

  modalBody.innerHTML = `
    <div style="line-height:1.7; color:var(--text-main);">
      <p style="margin-bottom:12px;">
        <strong>100% Client-Side Privacy Guarantee</strong><br>
        The Paperless Office System operates entirely inside your local web browser. None of your document titles, notes, or uploaded attachments are ever transmitted to any external server or third-party cloud.
      </p>
      <h4 style="margin:12px 0 6px; color:var(--primary-color);">Data Storage</h4>
      <p style="margin-bottom:12px;">
        Your digital files and metadata are saved securely in your browser's <code>localStorage</code> database. You retain 100% data ownership and control.
      </p>
      <h4 style="margin:12px 0 6px; color:var(--primary-color);">Zero Tracking</h4>
      <p style="margin-bottom:12px;">
        We do not collect telemetry, usage metrics, cookies, or personal identifiers.
      </p>
      <p>
        <a href="privacy.html" target="_blank" style="color:var(--primary-color); font-weight:600;">Read Full Privacy Policy Page &rarr;</a>
      </p>
    </div>
  `;

  modalOverlay.classList.add("active");
}

/* --- Data Backup & Restore (Import / Export JSON) --- */
function exportDataJSON() {
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state.documents, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", `Paperless_Office_Backup_${new Date().toISOString().slice(0,10)}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
  showToast("📦 Exported JSON data backup");
}

function importDataJSON(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (evt) => {
    try {
      const importedDocs = JSON.parse(evt.target.result);
      if (Array.isArray(importedDocs)) {
        state.documents = importedDocs;
        saveState();
        renderDocuments();
        showToast("✅ Successfully imported backup documents!");
      } else {
        showToast("Invalid backup JSON format", "danger");
      }
    } catch (err) {
      showToast("Error parsing JSON file", "danger");
    }
  };
  reader.readAsText(file);
  e.target.value = "";
}

/* --- Toast Notifications --- */
function showToast(message, type = "success") {
  const toastContainer = document.getElementById("toastContainer");
  if (!toastContainer) return;

  const toast = document.createElement("div");
  toast.className = "toast";
  if (type === "danger") toast.style.borderLeftColor = "#e53935";

  toast.innerHTML = `<span>${message}</span>`;
  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3000);
}

/* --- Utility Helper --- */
function escapeHtml(str) {
  if (!str) return "";
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}
