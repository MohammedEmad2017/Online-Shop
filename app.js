import { Icons } from "./ui.js";
import { Products, productCard, bindProductGrid } from "./products.js";
import { Cart, renderCart, bindCartUI, updateAllCartBadges } from "./cart.js";
import { Wishlist, updateAllBadges } from "./wishlist.js";
import { Auth } from "./auth.js";
import { Filters, renderFilteredInto } from "./filters.js";
import { bindSearch } from "./search.js";

function paintIcons(root = document) {
  root.querySelectorAll("[data-icon]").forEach(el => {
    const name = el.dataset.icon;
    if (Icons[name]) el.innerHTML = Icons[name];
  });
}

function paintUser() {
  const user = Auth.currentUser();
  const nameEl = document.querySelector(".user .name");
  const avatarEl = document.querySelector(".user .avatar");
  const userBox = document.querySelector(".user");
  if (!user) {
    if (userBox) {
      userBox.innerHTML = `<a href="login.html" style="font-weight:600;padding:6px 12px;">Sign in</a>`;
    }
    return;
  }
  if (nameEl) nameEl.textContent = user.name;
  if (avatarEl) avatarEl.textContent = user.name.slice(0, 2).toUpperCase();
}

async function init() {
  paintIcons();
  await Products.load();

  const deals = document.getElementById("deals-grid");
  deals.innerHTML = Products.all.slice(0, 4).map(p => productCard(p)).join("");
  bindProductGrid(deals);

  const recos = document.getElementById("recos-grid");
  recos.innerHTML = Products.all.slice(4, 12).map(p => productCard(p)).join("");
  bindProductGrid(recos);

  bindCartUI();
  renderCart();

  bindSearch(document.getElementById("search-input"));

  updateAllBadges();
  document.addEventListener("wishlist:change", updateAllBadges);
  updateAllCartBadges();
  document.addEventListener("cart:change", updateAllCartBadges);

  // Sidebar + category-chip filtering
  document.querySelectorAll("[data-filter-category]").forEach(el => {
    el.addEventListener("click", () => {
      const cat = el.dataset.filterCategory;
      Filters.state.category = cat;
      document.querySelectorAll(".nav-item").forEach(i => i.classList.remove("active"));
      if (el.classList.contains("nav-item")) el.classList.add("active");
      renderFilteredInto(deals);
      document.getElementById("deals").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  paintUser();
}

document.addEventListener("DOMContentLoaded", init);
