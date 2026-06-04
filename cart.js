import { Storage } from "./storage.js";
import { Icons, money, toast } from "./ui.js";
import { Products } from "./products.js";

const KEY = "nova.cart";

function normalizeId(id) {
  return String(id);
}

function normalizeItem(item) {
  return {
    id: normalizeId(item.id),
    qty: Math.max(1, Number(item.qty) || 1)
  };
}

export function updateAllCartBadges() {
  const badges = document.querySelectorAll("#cart-count, #checkout-count, #cart-title-count");
  badges.forEach(b => { b.textContent = Cart.count(); });
}

export const Cart = {
  items: (Storage.get(KEY, []) || []).map(normalizeItem).filter(i => i.qty > 0),
  save() {
    this.items = this.items.map(normalizeItem).filter(i => i.qty > 0);
    Storage.set(KEY, this.items);
    updateAllCartBadges();
    document.dispatchEvent(new CustomEvent("cart:change"));
  },
  add(idOrProduct, qty = 1) {
    // Accept either an id or a product object; normalize to string id
    let id = (typeof idOrProduct === 'object' && idOrProduct !== null) ? idOrProduct.id : idOrProduct;
    id = normalizeId(id);
    const existing = this.items.find(i => i.id === id);
    if (existing) {
      // item already in cart — do not increase quantity or add again
      return;
    }
    this.items.push({ id, qty });
    this.save();
    toast("Added to cart");
  },
  remove(id) {
    id = normalizeId(id);
    this.items = this.items.filter(i => i.id !== id);
    this.save();
  },
  setQty(id, qty) {
    id = normalizeId(id);
    const it = this.items.find(i => i.id === id);
    if (!it) return;
    it.qty = Math.max(1, qty);
    this.save();
  },
  has(id) {
    id = normalizeId(id);
    return this.items.some(i => i.id === id);
  },
  count() { return this.items.reduce((s, i) => s + i.qty, 0); },
  subtotal() {
    return this.items.reduce((s, i) => {
      const p = Products.get(i.id);
      return p ? s + p.price * i.qty : s;
    }, 0);
  },
  discountTotal() {
    return this.items.reduce((s, i) => {
      const p = Products.get(i.id);
      if (!p || !p.oldPrice) return s;
      return s + (p.oldPrice - p.price) * i.qty;
    }, 0);
  }
};

export function renderCart() {
  const list = document.getElementById("cart-items");
  const head = document.getElementById("cart-count");
  if (!list) return;

  if (Cart.items.length === 0) {
    list.innerHTML = `<div style="text-align:center; padding:24px; color:var(--color-muted); font-size:13px;">Your cart is empty</div>`;
  } else {
    list.innerHTML = Cart.items.map(i => {
      const p = Products.get(i.id);
      if (!p) return "";
      return `
      <div class="cart-item" data-id="${p.id}">
        <div class="ci-img"><img src="${p.image}" alt="${p.name}"></div>
        <div class="ci-info">
          <div class="ci-name">${p.name}</div>
          <div class="ci-meta">${p.brand} · ${p.category}</div>
          <div class="ci-price">${money(p.price)}</div>
        </div>
        <div class="ci-actions">
          <button class="del" data-act="del" aria-label="Remove">${Icons.trash}</button>
          <div class="qty">
            <button data-act="dec" aria-label="Decrease">${Icons.minus}</button>
            <span class="v">${i.qty}</span>
            <button data-act="inc" aria-label="Increase">${Icons.plus}</button>
          </div>
        </div>
      </div>`;
    }).join("");
  }

  // totals
  const sub = Cart.subtotal();
  const disc = Cart.discountTotal();
  const total = sub;
  document.getElementById("sum-sub").textContent = money(sub);
  document.getElementById("sum-disc").textContent = "-" + money(disc);
  document.getElementById("sum-total").textContent = money(total);
  document.getElementById("checkout-count").textContent = Cart.count();
  if (head) head.textContent = Cart.count();
  document.getElementById("cart-title-count").textContent = Cart.count();
}

export function bindCartUI() {
  const list = document.getElementById("cart-items");
  list.addEventListener("click", (e) => {
    const row = e.target.closest(".cart-item");
    if (!row) return;
    const id = row.dataset.id;
    const act = e.target.closest("[data-act]")?.dataset.act;
    if (act === "del") Cart.remove(id);
    if (act === "inc") Cart.setQty(id, (Cart.items.find(i=>i.id===id)?.qty||1) + 1);
    if (act === "dec") Cart.setQty(id, (Cart.items.find(i=>i.id===id)?.qty||1) - 1);
  });
  document.addEventListener("cart:change", renderCart);
}
