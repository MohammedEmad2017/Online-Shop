import { Icons, money, toast } from "./ui.js";
import { Products } from "./products.js";
import { Cart, updateAllCartBadges } from "./cart.js";

function paintIcons() {
  document.querySelectorAll("[data-icon]").forEach(el => {
    const n = el.dataset.icon; if (Icons[n]) el.innerHTML = Icons[n];
  });
}

function cleanInvalidCartItems() {
  const validItems = Cart.items.filter(item => Products.get(item.id));
  if (validItems.length !== Cart.items.length) {
    Cart.items = validItems;
    Cart.save();
  }
}

function render() {
  const list = document.getElementById("cp-list");
  const summary = document.getElementById("cp-summary");

  const renderedItems = Cart.items
    .map(i => ({ product: Products.get(i.id), qty: i.qty }))
    .filter(item => item.product);

  if (renderedItems.length === 0) {
    list.innerHTML = `
      <div class="empty-state">
        ${Icons.bag}
        <h3>Your cart is empty</h3>
        <p>Looks like you haven't added anything yet.</p>
        <a href="index.html">← Continue shopping</a>
      </div>`;
    summary.style.display = "none";
    updateAllCartBadges();
    return;
  }

  summary.style.display = "";
  list.innerHTML = renderedItems.map(({ product: p, qty }) => {
    return `
    <div class="cart-page-item" data-id="${p.id}">
      <img src="${p.image}" alt="${p.name}"/>
      <div>
        <h4>${p.name}</h4>
        <div class="meta">${p.brand} · ${p.category}</div>
        <div class="qty" style="margin-top:8px">
          <button data-act="dec" aria-label="Decrease">${Icons.minus}</button>
          <span class="v">${qty}</span>
          <button data-act="inc" aria-label="Increase">${Icons.plus}</button>
        </div>
      </div>
      <div class="price">${money(p.price * qty)}</div>
      <button class="del" data-act="del" aria-label="Remove">${Icons.trash} Remove</button>
    </div>`;
  }).join("");

  const sub = Cart.subtotal();
  const disc = Cart.discountTotal();
  summary.innerHTML = `
    <h3 style="margin-bottom:16px">Order Summary</h3>
    <div class="cart-row"><span>Subtotal</span><span>${money(sub)}</span></div>
    <div class="cart-row"><span>Discount</span><span style="color:var(--color-danger)">-${money(disc)}</span></div>
    <div class="cart-row"><span>Shipping</span><span style="color:var(--color-success);font-weight:600">Free</span></div>
    <div class="cart-row total"><span>Total</span><span>${money(sub)}</span></div>
    <button class="checkout-btn">${Icons.bag} Proceed to Checkout</button>
    <div class="payments" style="justify-content:center;margin-top:14px">
      <span>We accept</span>
      <span class="pay-chip">VISA</span><span class="pay-chip">MC</span>
      <span class="pay-chip">PP</span><span class="pay-chip">APAY</span>
    </div>
  `;

  updateAllCartBadges();
  paintIcons();
}

async function init() {
  paintIcons();
  await Products.load();
  cleanInvalidCartItems();
  render();

  document.getElementById("cp-list").addEventListener("click", (e) => {
    const row = e.target.closest(".cart-page-item");
    if (!row) return;
    const id = row.dataset.id;
    const act = e.target.closest("[data-act]")?.dataset.act;
    if (!act) return;
    if (act === "del") Cart.remove(id);
    if (act === "inc") Cart.setQty(id, (Cart.items.find(i=>i.id===id)?.qty||1) + 1);
    if (act === "dec") Cart.setQty(id, (Cart.items.find(i=>i.id===id)?.qty||1) - 1);
  });

  document.addEventListener("cart:change", render);

  document.body.addEventListener("click", (e) => {
    if (e.target.closest(".checkout-btn")) toast("Checkout flow — demo only");
  });

  updateAllCartBadges();
}

document.addEventListener("DOMContentLoaded", init);
