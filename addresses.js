// js/addresses.js

import { Icons } from "./ui.js";
import { Cart, updateAllCartBadges } from "./cart.js";
import { Wishlist, updateAllBadges } from "./wishlist.js";

/* ── Paint SVG icons ── */
function paintIcons(root = document) {
  root.querySelectorAll("[data-icon]").forEach(el => {
    const n = el.dataset.icon;
    if (Icons[n]) el.innerHTML = Icons[n];
  });
}

/* ── Storage ── */
const KEY = "novashop_addresses";

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; }
  catch { return []; }
}
function save(data) {
  localStorage.setItem(KEY, JSON.stringify(data));
}

/* ── State ── */
let addresses = load();

/* ── Label config ── */
const LABEL_CONFIG = {
  Home:  { emoji: "🏠", cls: "home"  },
  Work:  { emoji: "🏢", cls: "work"  },
  Other: { emoji: "📍", cls: "other" },
};

/* ── Build one address card ── */
function addrCard(addr) {
  const cfg = LABEL_CONFIG[addr.label] || LABEL_CONFIG.Other;
  return `
    <div class="addr-card ${cfg.cls} ${addr.default ? "default" : ""}" data-id="${addr.id}">

      ${addr.default ? `<span class="addr-default-ribbon">Default</span>` : ""}

      <div class="addr-card-top">
        <div class="addr-card-icon ${cfg.cls}">${cfg.emoji}</div>
        <span class="addr-card-label">${addr.label}</span>
      </div>

      <p class="addr-card-name">${addr.name}</p>
      <p class="addr-card-details">${addr.street}<br/>${addr.city}, ${addr.state} ${addr.zip}<br/>${addr.country}</p>
      <div class="addr-card-phone">📞 ${addr.phone}</div>

      <div class="addr-card-actions">
        <button class="addr-set-default-btn" data-setdefault="${addr.id}">★ Set Default</button>
        <button class="addr-action-btn" data-edit="${addr.id}">✏️ Edit</button>
        <button class="addr-action-btn delete" data-delete="${addr.id}">🗑 Delete</button>
      </div>

    </div>`;
}

/* ── Render grid ── */
function renderAddresses() {
  const grid  = document.getElementById("addr-grid");
  const empty = document.getElementById("addr-empty");
  const total = document.getElementById("addr-total");

  if (total) total.textContent = `${addresses.length} saved`;

  if (!addresses.length) {
    grid.innerHTML      = "";
    grid.style.display  = "none";
    empty.style.display = "flex";
    return;
  }

  grid.style.display  = "";
  empty.style.display = "none";

  // Default address always first
  const sorted = [...addresses].sort((a, b) => (b.default ? 1 : 0) - (a.default ? 1 : 0));
  grid.innerHTML = sorted.map(addrCard).join("");

  paintIcons(grid);

  // Edit buttons
  grid.querySelectorAll("[data-edit]").forEach(btn => {
    btn.addEventListener("click", () => openModal(Number(btn.dataset.edit)));
  });

  // Delete buttons
  grid.querySelectorAll("[data-delete]").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.delete);
      if (confirm("Delete this address?")) {
        addresses = addresses.filter(a => a.id !== id);
        save(addresses);
        renderAddresses();
      }
    });
  });

  // Set default buttons
  grid.querySelectorAll("[data-setdefault]").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.setdefault);
      addresses.forEach(a => a.default = (a.id === id));
      save(addresses);
      renderAddresses();
    });
  });
}

/* ── Modal helpers ── */
let activeLabel = "Home";

function openModal(editId = null) {
  const overlay  = document.getElementById("addr-overlay");
  const title    = document.getElementById("addr-modal-title");
  const errEl    = document.getElementById("addr-modal-error");

  // Reset error
  errEl.textContent = "";

  if (editId) {
    const addr = addresses.find(a => a.id === editId);
    if (!addr) return;
    title.textContent = "Edit Address";
    document.getElementById("addr-edit-id").value    = addr.id;
    document.getElementById("addr-name").value        = addr.name;
    document.getElementById("addr-phone").value       = addr.phone;
    document.getElementById("addr-street").value      = addr.street;
    document.getElementById("addr-city").value        = addr.city;
    document.getElementById("addr-state").value       = addr.state;
    document.getElementById("addr-zip").value         = addr.zip;
    document.getElementById("addr-country").value     = addr.country;
    document.getElementById("addr-default").checked   = addr.default || false;
    setActiveLabel(addr.label);
  } else {
    title.textContent = "Add New Address";
    document.getElementById("addr-edit-id").value    = "";
    document.getElementById("addr-name").value        = "";
    document.getElementById("addr-phone").value       = "";
    document.getElementById("addr-street").value      = "";
    document.getElementById("addr-city").value        = "";
    document.getElementById("addr-state").value       = "";
    document.getElementById("addr-zip").value         = "";
    document.getElementById("addr-country").value     = "";
    document.getElementById("addr-default").checked   = addresses.length === 0;
    setActiveLabel("Home");
  }

  overlay.style.display = "flex";
  document.getElementById("addr-name").focus();
}

function closeModal() {
  document.getElementById("addr-overlay").style.display = "none";
}

function setActiveLabel(label) {
  activeLabel = label;
  document.querySelectorAll(".addr-chip").forEach(chip => {
    chip.classList.toggle("active", chip.dataset.label === label);
  });
}

/* ── Save address ── */
function saveAddress() {
  const errEl = document.getElementById("addr-modal-error");
  errEl.textContent = "";

  const name    = document.getElementById("addr-name").value.trim();
  const phone   = document.getElementById("addr-phone").value.trim();
  const street  = document.getElementById("addr-street").value.trim();
  const city    = document.getElementById("addr-city").value.trim();
  const state   = document.getElementById("addr-state").value.trim();
  const zip     = document.getElementById("addr-zip").value.trim();
  const country = document.getElementById("addr-country").value.trim();
  const isDefault = document.getElementById("addr-default").checked;
  const editId  = document.getElementById("addr-edit-id").value;

  // Validation
  if (!name || !phone || !street || !city || !state || !zip || !country) {
    errEl.textContent = "Please fill in all fields.";
    return;
  }

  if (isDefault) {
    addresses.forEach(a => a.default = false);
  }

  if (editId) {
    // Edit existing
    const idx = addresses.findIndex(a => a.id === Number(editId));
    if (idx !== -1) {
      addresses[idx] = { ...addresses[idx], label: activeLabel, name, phone, street, city, state, zip, country, default: isDefault };
    }
  } else {
    // Add new
    addresses.push({
      id: Date.now(),
      label: activeLabel,
      name, phone, street, city, state, zip, country,
      default: isDefault || addresses.length === 0
    });
  }

  save(addresses);
  closeModal();
  renderAddresses();
}

/* ── Bind Modal ── */
function bindModal() {
  // Label chips
  document.querySelectorAll(".addr-chip").forEach(chip => {
    chip.addEventListener("click", () => setActiveLabel(chip.dataset.label));
  });

  // Close
  document.getElementById("addr-modal-close").addEventListener("click", closeModal);
  document.getElementById("addr-cancel-btn").addEventListener("click", closeModal);
  document.getElementById("addr-overlay").addEventListener("click", e => {
    if (e.target === document.getElementById("addr-overlay")) closeModal();
  });

  // Save
  document.getElementById("addr-save-btn").addEventListener("click", saveAddress);

  // Keyboard close
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") closeModal();
  });

  // ── Toggle track ──
  const checkbox    = document.getElementById("addr-default");
  const toggleTrack = document.querySelector(".addr-toggle-track");

  checkbox.addEventListener("change", () => {
    if (checkbox.checked) {
      toggleTrack.style.background = "var(--color-primary)";
    } else {
      toggleTrack.style.background = "#c42e8a";
      toggleTrack.style.color = "#747474";
      toggleTrack.style.border = "1px solid #8b19c0";
    }
  });
}

/* ── Bind Add buttons ── */
function bindAddButtons() {
  document.getElementById("addr-add-btn")?.addEventListener("click", () => openModal());
  document.getElementById("addr-empty-add")?.addEventListener("click", () => openModal());
}

/* ── Counters ── */
function updateCounters() {
  updateAllCartBadges();
  updateAllBadges();
}

/* ── Init ── */
document.addEventListener("DOMContentLoaded", () => {
  paintIcons();
  renderAddresses();
  bindModal();
  bindAddButtons();
  updateCounters();

  document.addEventListener("cart:change",     updateCounters);
  document.addEventListener("wishlist:change", updateCounters);
});
