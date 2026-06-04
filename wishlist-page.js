// js/wishlist-page.js
// Renders the wishlist page and hooks into the shared Wishlist & Cart modules

import { Icons } from "./ui.js";
import { Wishlist, updateAllBadges } from "./wishlist.js";
import { Cart, updateAllCartBadges } from "./cart.js";
import { Auth } from "./auth.js";
import { Products } from "./products.js";

/* ── Paint SVG icons ── */
function paintIcons(root = document) {
  root.querySelectorAll("[data-icon]").forEach(el => {
    const n = el.dataset.icon;
    if (Icons[n]) el.innerHTML = Icons[n];
  });
}

/* ── Add CSS animation if not exists ── */
if (!document.getElementById("wishlist-animations")) {
  const style = document.createElement("style");
  style.id = "wishlist-animations";
  style.textContent = `
    @keyframes fadeOut {
      from { opacity: 1; transform: scale(1); }
      to { opacity: 0; transform: scale(0.95); }
    }
  `;
  document.head.appendChild(style);
}

/* ── Star rating helper ── */
function stars(rating = 0) {
  const full  = Math.round(rating);
  const empty = 5 - full;
  return "★".repeat(full) + "☆".repeat(empty);
}

/* ── Build one wishlist card ── */
function wishCard(product) {
  const hasDiscount = product.originalPrice && product.originalPrice > product.price;
  const discountPct = hasDiscount
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0;

  return `
    <div class="wl-card" data-id="${product.id}">

      <button class="wl-card-remove" data-remove="${product.id}" aria-label="Remove from wishlist">
        <svg viewBox="0 0 24 24" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>

      <img
        class="wl-card-img"
        src="${product.image || 'assets/images/product-shirt.jpg'}"
        alt="${product.name}"
        onerror="this.src='assets/images/product-shirt.jpg'"
      />

      <div class="wl-card-body">
        <div class="wl-card-category">${product.category || 'Fashion'}</div>
        <p class="wl-card-name">${product.name}</p>

        <div class="wl-card-stars">
          ${stars(product.rating)}
          <span>(${product.reviewCount ?? product.reviews ?? 0})</span>
        </div>

        <div class="wl-card-price-row">
          <span class="wl-card-price">$${Number(product.price).toFixed(2)}</span>
          ${hasDiscount ? `<span class="wl-card-old">$${Number(product.originalPrice).toFixed(2)}</span>` : ""}
          ${discountPct > 0 ? `<span class="wl-card-discount">-${discountPct}%</span>` : ""}
        </div>
      </div>

      <button class="wl-card-atc" data-atc="${product.id}" aria-label="Add to cart">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
        </svg>
        Add to Cart
      </button>

    </div>`;
}

/* ── Render the full grid ── */
function renderWishlist() {
  const grid  = document.getElementById("wl-grid");
  const empty = document.getElementById("wl-empty");
  const total = document.getElementById("wl-total");
  const wishCount = document.getElementById("wish-count");

  const ids = Wishlist.items;
  const items = ids.map(id => Products.get(id)).filter(p => p);

  // Update counters
  if (total)     total.textContent = `${items.length} item${items.length !== 1 ? "s" : ""}`;
  if (wishCount) wishCount.textContent = items.length;

  if (!items.length) {
    grid.innerHTML  = "";
    grid.style.display  = "none";
    empty.style.display = "flex";
    return;
  }

  grid.style.display  = "";
  empty.style.display = "none";
  grid.innerHTML = items.map(wishCard).join("");

  // Paint icons inside new cards
  paintIcons(grid);

  // ── Remove buttons ──
  grid.querySelectorAll("[data-remove]").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.remove;
      const card = btn.closest(".wl-card");
      if (card) {
        card.style.animation = "fadeOut 300ms ease-out forwards";
        setTimeout(() => {
          Wishlist.toggle(id);
          renderWishlist();
        }, 300);
      } else {
        Wishlist.toggle(id);
        renderWishlist();
      }
    });
  });

  // ── Add to Cart buttons ──
  grid.querySelectorAll("[data-atc]").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.atc;
      const product = items.find(p => p.id === id);
      if (product) {
      Cart.add(product.id);
        // Visual feedback
        btn.textContent = "✓ Added!";
        btn.style.background = "#22c55e";
        setTimeout(() => {
          btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
          </svg> Add to Cart`;
          btn.style.background = "";
        }, 1500);
      }
    });
  });
}

/* ── "Clear All" button ── */
function bindClearAll() {
  document.getElementById("wl-clear-all")?.addEventListener("click", () => {
    if (!Wishlist.items.length) return;
    if (confirm("Remove all items from your wishlist?")) {
      Wishlist.clearAll();
      renderWishlist();
    }
  });
}

/* ── "Add All to Cart" button ── */
function bindAddAll() {
  document.getElementById("wl-add-all")?.addEventListener("click", () => {
    const items = Wishlist.items.map(id => Products.get(id)).filter(p => p);
    items.forEach(p => Cart.add(p.id));
    const btn = document.getElementById("wl-add-all");
    btn.textContent = "✓ All Added!";
    btn.style.background = "#22c55e";
    setTimeout(() => {
      btn.innerHTML = `<span data-icon="cart"></span> Add All to Cart`;
      btn.style.background = "";
      paintIcons(btn.parentElement);
    }, 1800);
  });
}

/* ── User display ── */
function paintUser() {
  const user = Auth.currentUser();
  if (!user) return;
}

/* ── Init ── */
document.addEventListener("DOMContentLoaded", async () => {
  await Products.load();
  paintIcons();
  paintUser();
  renderWishlist();
  bindClearAll();
  bindAddAll();

  // React to wishlist changes triggered from other tabs / pages
  document.addEventListener("wishlist:change", renderWishlist);

  // Cart count badge
  updateAllCartBadges();
  document.addEventListener("cart:change", updateAllCartBadges);
});
