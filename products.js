import { Icons, starRow, money } from "./ui.js";
import { Wishlist } from "./wishlist.js";
import { Cart } from "./cart.js";

export const Products = {
  all: [],
  async load() {
    if (this.all.length) return this.all;
    const res = await fetch("data/products.json");
    const data = await res.json();
    this.all = data.products;
    return this.all;
  },
  get(id) { return this.all.find(p => p.id === id); },
  categories() { return [...new Set(this.all.map(p => p.category))]; },
  brands() { return [...new Set(this.all.map(p => p.brand))]; },
  priceRange() {
    const prices = this.all.map(p => p.price);
    return { min: Math.floor(Math.min(...prices)), max: Math.ceil(Math.max(...prices)) };
  }
};

export function productCard(p, { link = "product-details.html" } = {}) {
  const wished = Wishlist.has(p.id);
  return `
  <article class="product-card" data-id="${p.id}">
    <a class="product-media" href="${link}?id=${p.id}" aria-label="View ${p.name}">
      ${p.discount ? `<span class="discount-tag">-${p.discount}%</span>` : ""}
      <button class="wishlist-btn ${wished ? "active" : ""}" data-act="wish" aria-label="Add to wishlist">
        ${Icons.heart}
      </button>
      <img src="${p.image}" alt="${p.name}" loading="lazy" />
    </a>
    <div class="product-info">
      <span class="brand-name">${p.brand}</span>
      <a href="${link}?id=${p.id}" class="product-name-link"><h3 class="product-name">${p.name}</h3></a>
      <div class="rating">${starRow(p.rating)} <span class="count">${p.rating} (${p.reviewsCount})</span></div>
      <div class="price-row">
        <span class="price-now">${money(p.price)}</span>
        ${p.oldPrice ? `<span class="price-old">${money(p.oldPrice)}</span>` : ""}
      </div>
      <div class="card-foot">
        <div class="colors">${(p.colors || []).map(c => `<span style="background:${c}"></span>`).join("")}</div>
        <button class="add-cart-btn" data-act="add" aria-label="Add to cart">${Icons.cart}</button>
      </div>
    </div>
  </article>`;
}

export function bindProductGrid(rootEl) {
  rootEl.addEventListener("click", (e) => {
    const card = e.target.closest(".product-card");
    if (!card) return;
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    e.preventDefault();
    const id = card.dataset.id;
    if (btn.dataset.act === "add") {
      Cart.add(id, 1);
    } else if (btn.dataset.act === "wish") {
      Wishlist.toggle(id);
      btn.classList.toggle("active");
    }
  });
}
