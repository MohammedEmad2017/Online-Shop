// js/coupons.js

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

/* ── Storage helpers ── */
const STORAGE_KEY = "novashop_coupons";

function loadCoupons() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultCoupons();
  } catch {
    return defaultCoupons();
  }
}

function saveCoupons(coupons) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(coupons));
}

/* ── Default coupons data ── */
function defaultCoupons() {
  return [
    {
      id: 1,
      code: "NOVA20",
      type: "percent",        // percent | flat | free | flash
      discount: "20% OFF",
      description: "Get 20% off on your entire order",
      expiry: "2026-07-31",
      minOrder: 30,
      status: "available"    // available | used | expired
    },
    {
      id: 2,
      code: "SHIP50",
      type: "free",
      discount: "FREE SHIPPING",
      description: "Free shipping on orders over $50",
      expiry: "2026-06-15",
      minOrder: 50,
      status: "available"
    },
    {
      id: 3,
      code: "SAVE10",
      type: "flat",
      discount: "$10 OFF",
      description: "Flat $10 off on orders above $60",
      expiry: "2026-08-01",
      minOrder: 60,
      status: "available"
    },
    {
      id: 4,
      code: "FLASH70",
      type: "flash",
      discount: "70% OFF",
      description: "Flash sale — limited time only!",
      expiry: "2026-06-02",
      minOrder: 0,
      status: "available"
    },
    {
      id: 5,
      code: "SUMMER15",
      type: "percent",
      discount: "15% OFF",
      description: "Summer collection discount",
      expiry: "2026-05-01",
      minOrder: 20,
      status: "expired"
    },
    {
      id: 6,
      code: "WELCOME5",
      type: "flat",
      discount: "$5 OFF",
      description: "Welcome discount for new members",
      expiry: "2026-04-01",
      minOrder: 0,
      status: "used"
    }
  ];
}

/* ── Valid promo codes that can be entered manually ── */
const VALID_CODES = {
  "NOVA30":   { type: "percent", discount: "30% OFF", description: "Special promo — 30% off sitewide", expiry: "2026-09-01", minOrder: 0 },
  "EXTRA15":  { type: "flat",    discount: "$15 OFF",  description: "Extra $15 off your order",        expiry: "2026-08-15", minOrder: 50 },
  "FREESHIP": { type: "free",    discount: "FREE SHIPPING", description: "Free shipping, no minimum",  expiry: "2026-07-01", minOrder: 0 },
};

/* ── State ── */
let coupons = loadCoupons();
let activeTab = "available";

/* ── Check expiry ── */
function isExpired(expiry) {
  return new Date(expiry) < new Date();
}

/* ── Days until expiry ── */
function daysUntil(expiry) {
  const diff = new Date(expiry) - new Date();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

/* ── Build one coupon card ── */
function couponCard(coupon) {
  const expired = isExpired(coupon.expiry) || coupon.status === "expired";
  const used    = coupon.status === "used";
  const days    = daysUntil(coupon.expiry);
  const soon    = days <= 5 && days > 0 && !expired && !used;

  const statusClass = used ? "used" : expired ? "expired" : "";
  const expiryText  = used
    ? ""
    : expired
      ? "Expired"
      : soon
        ? `Expires in ${days} day${days !== 1 ? "s" : ""}!`
        : `Expires ${new Date(coupon.expiry).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`;

  return `
    <div class="cp-card type-${coupon.type} ${statusClass}" data-id="${coupon.id}">
      <div class="cp-card-strip"></div>
      <div class="cp-card-body">
        <div class="cp-card-type-label">${coupon.type === "percent" ? "% Discount" : coupon.type === "flat" ? "Flat Discount" : coupon.type === "free" ? "Free Shipping" : "Flash Deal"}</div>
        <div class="cp-card-discount">${coupon.discount}</div>
        <p class="cp-card-desc">${coupon.description}${coupon.minOrder > 0 ? ` · Min. order $${coupon.minOrder}` : ""}</p>
        <div class="cp-card-footer">
          <div class="cp-card-code-wrap">
            <span class="cp-card-code">${coupon.code}</span>
            ${!used && !expired
              ? `<button class="cp-copy-btn" data-copy="${coupon.code}">Copy</button>`
              : `<span class="cp-card-status ${statusClass}">${used ? "Used" : "Expired"}</span>`
            }
          </div>
          ${expiryText ? `<span class="cp-card-expiry ${soon ? "soon" : ""}">${expiryText}</span>` : ""}
        </div>
      </div>
    </div>`;
}

/* ── Render grid based on active tab ── */
function renderCoupons() {
  const grid  = document.getElementById("cp-grid");
  const empty = document.getElementById("cp-empty");
  const total = document.getElementById("cp-total");

  // Auto-mark expired ones
  coupons.forEach(c => {
    if (c.status === "available" && isExpired(c.expiry)) c.status = "expired";
  });

  const filtered = coupons.filter(c => {
    if (activeTab === "available") return c.status === "available";
    if (activeTab === "used")      return c.status === "used";
    if (activeTab === "expired")   return c.status === "expired";
    return true;
  });

  const availableCount = coupons.filter(c => c.status === "available").length;
  if (total) total.textContent = `${availableCount} available`;

  if (!filtered.length) {
    grid.innerHTML      = "";
    grid.style.display  = "none";
    empty.style.display = "flex";
    return;
  }

  grid.style.display  = "";
  empty.style.display = "none";
  grid.innerHTML = filtered.map(couponCard).join("");

  paintIcons(grid);

  // ── Copy buttons ──
  grid.querySelectorAll("[data-copy]").forEach(btn => {
    btn.addEventListener("click", () => {
      const code = btn.dataset.copy;
      navigator.clipboard.writeText(code).catch(() => {
        // fallback for environments without clipboard API
        const ta = document.createElement("textarea");
        ta.value = code;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      });
      btn.textContent = "Copied!";
      btn.classList.add("copied");
      setTimeout(() => {
        btn.textContent = "Copy";
        btn.classList.remove("copied");
      }, 2000);
    });
  });
}

/* ── Tabs ── */
function bindTabs() {
  document.querySelectorAll(".cp-tab").forEach(tab => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".cp-tab").forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      activeTab = tab.dataset.tab;
      renderCoupons();
    });
  });
}

/* ── Enter promo code ── */
function bindEnterCode() {
  const input  = document.getElementById("cp-input");
  const btn    = document.getElementById("cp-apply-btn");
  const msg    = document.getElementById("cp-msg");

  function apply() {
    const code = input.value.trim().toUpperCase();
    msg.className = "cp-enter-msg";
    msg.textContent = "";

    if (!code) {
      msg.textContent = "Please enter a coupon code.";
      msg.classList.add("error");
      return;
    }

    // Already in list?
    const existing = coupons.find(c => c.code === code);
    if (existing) {
      if (existing.status === "used") {
        msg.textContent = `"${code}" has already been used.`;
      } else if (existing.status === "expired" || isExpired(existing.expiry)) {
        msg.textContent = `"${code}" has expired.`;
      } else {
        msg.textContent = `"${code}" is already in your coupons!`;
      }
      msg.classList.add("error");
      return;
    }

    // Check valid codes
    const valid = VALID_CODES[code];
    if (!valid) {
      msg.textContent = `"${code}" is not a valid coupon code.`;
      msg.classList.add("error");
      return;
    }

    // Add it
    const newCoupon = {
      id: Date.now(),
      code,
      ...valid,
      status: "available"
    };
    coupons.unshift(newCoupon);
    saveCoupons(coupons);

    msg.textContent = `🎉 "${code}" added successfully!`;
    msg.classList.add("success");
    input.value = "";

    // Switch to available tab and re-render
    activeTab = "available";
    document.querySelectorAll(".cp-tab").forEach(t => {
      t.classList.toggle("active", t.dataset.tab === "available");
    });
    renderCoupons();
  }

  btn.addEventListener("click", apply);
  input.addEventListener("keydown", e => { if (e.key === "Enter") apply(); });
}

/* ── Counters (cart & wishlist) ── */
function updateCounters() {
  updateAllCartBadges();
  updateAllBadges();
}

/* ── Init ── */
document.addEventListener("DOMContentLoaded", () => {
  paintIcons();
  renderCoupons();
  bindTabs();
  bindEnterCode();
  updateCounters();

  document.addEventListener("cart:change",     updateCounters);
  document.addEventListener("wishlist:change", updateCounters);
});
