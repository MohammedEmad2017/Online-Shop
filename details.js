import { Icons, starRow, money, toast } from "./ui.js";
import { Products, productCard, bindProductGrid } from "./products.js";
import { Cart, renderCart, bindCartUI, updateAllCartBadges } from "./cart.js";
import { Wishlist, updateAllBadges } from "./wishlist.js";

function paintIcons() {
  document.querySelectorAll("[data-icon]").forEach(el => {
    const n = el.dataset.icon; if (Icons[n]) el.innerHTML = Icons[n];
  });
}

let selectedSize = null;
let selectedColor = null;

function render(p) {
  document.title = `${p.name} — NovaShop`;
  const gallery = (p.gallery && p.gallery.length ? p.gallery : [p.image]);
  selectedSize = p.sizes?.[0] || null;
  selectedColor = p.colors?.[0] || null;

  document.getElementById("pd-root").innerHTML = `
    <a href="index.html" class="page-back">${Icons.chevron.replace('d="M9 18l6-6-6-6"','d="M15 18l-6-6 6-6"')} Back to shop</a>
    <section class="pd-section">
      <div class="pd-gallery">
        <div class="main-img"><img id="pd-main-img" src="${gallery[0]}" alt="${p.name}"/></div>
        <div class="pd-thumbs">
          ${gallery.map((g,i) => `<button data-idx="${i}" class="${i===0?'active':''}"><img src="${g}" alt=""/></button>`).join("")}
        </div>
      </div>
      <div class="pd-info">
        <span class="pd-brand">${p.brand}</span>
        <h1>${p.name}</h1>
        <div class="pd-rating">${starRow(p.rating)} <span>${p.rating} · ${p.reviewsCount} reviews</span></div>
        <div class="pd-stock">In stock — ready to ship</div>
        <div class="pd-price">
          <span class="now">${money(p.price)}</span>
          ${p.oldPrice ? `<span class="old">${money(p.oldPrice)}</span><span class="save">Save ${p.discount}%</span>` : ""}
        </div>
        <p class="pd-desc">${p.description}</p>

        <div class="pd-block">
          <div class="pd-block-title">Color</div>
          <div class="color-row">
            ${(p.colors||[]).map((c,i)=>`<span data-color="${c}" class="${i===0?'active':''}" style="background:${c}"></span>`).join("")}
          </div>
        </div>

        <div class="pd-block">
          <div class="pd-block-title">Size</div>
          <div class="size-row">
            ${(p.sizes||[]).map((s,i)=>`<button class="size-pill ${i===0?'active':''}" data-size="${s}">${s}</button>`).join("")}
          </div>
        </div>

        <div class="pd-actions">
          <button id="pd-add" class="btn-primary">Add to Cart — ${money(p.price)}</button>
          <button id="pd-wish" class="btn-icon ${Wishlist.has(p.id)?'active':''}" aria-label="Wishlist">${Icons.heart}</button>
        </div>
      </div>
    </section>

    <section class="products-section" style="margin-top:20px">
      <div class="section-head"><h2>You may also like</h2></div>
      <div id="pd-related" class="product-grid"></div>
    </section>
  `;

  // Thumb interaction
  document.querySelectorAll(".pd-thumbs button").forEach(b => {
    b.addEventListener("click", () => {
      document.querySelectorAll(".pd-thumbs button").forEach(x => x.classList.remove("active"));
      b.classList.add("active");
      document.getElementById("pd-main-img").src = gallery[+b.dataset.idx];
    });
  });

  document.querySelectorAll(".size-pill").forEach(b => {
    b.addEventListener("click", () => {
      document.querySelectorAll(".size-pill").forEach(x => x.classList.remove("active"));
      b.classList.add("active");
      selectedSize = b.dataset.size;
    });
  });
  document.querySelectorAll(".color-row span").forEach(b => {
    b.addEventListener("click", () => {
      document.querySelectorAll(".color-row span").forEach(x => x.classList.remove("active"));
      b.classList.add("active");
      selectedColor = b.dataset.color;
    });
  });

  document.getElementById("pd-add").addEventListener("click", () => {
    Cart.add(p.id, 1);
  });
  document.getElementById("pd-wish").addEventListener("click", (e) => {
    Wishlist.toggle(p.id);
    // rely on wishlist:change listener to sync button state
    updateButtons();
  });

  function updateButtons() {
    const wishBtn = document.getElementById("pd-wish");
    const addBtn = document.getElementById("pd-add");
    if (wishBtn) wishBtn.classList.toggle("active", Wishlist.has(p.id));
    if (addBtn) {
      const inCart = Cart.has ? Cart.has(p.id) : Cart.items.some(i => String(i.id) === String(p.id));
      addBtn.disabled = !!inCart;
      addBtn.textContent = inCart ? "In Cart" : `Add to Cart — ${money(p.price)}`;
    }
    updateAllBadges();
  }

  // sync when cart or wishlist change elsewhere
  document.addEventListener("wishlist:change", updateButtons);
  document.addEventListener("cart:change", updateButtons);

  // Related (same category)
  const related = document.getElementById("pd-related");
  related.innerHTML = Products.all.filter(x => x.category === p.category && x.id !== p.id)
    .slice(0, 4).map(x => productCard(x)).join("") ||
    Products.all.filter(x => x.id !== p.id).slice(0,4).map(x => productCard(x)).join("");
  bindProductGrid(related);

  paintIcons();
}

async function init() {
  paintIcons();
  await Products.load();
  const id = new URLSearchParams(location.search).get("id");
  const p = Products.get(id) || Products.all[0];
  if (!p) {
    document.getElementById("pd-root").innerHTML = `<div class="empty-state"><h3>Product not found</h3><a href="index.html">← Back to shop</a></div>`;
    return;
  }
  render(p);
  bindCartUI();
  renderCart();

  // wishlist count + cart count refresh
  document.addEventListener("wishlist:change", updateAllBadges);
  updateAllBadges();
  document.addEventListener("cart:change", updateAllCartBadges);
  updateAllCartBadges();
}

document.addEventListener("DOMContentLoaded", init);
