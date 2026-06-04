import { Products, productCard, bindProductGrid } from "./products.js";

export const Filters = {
  state: { category: "All", brand: "All", maxPrice: null, query: "" },
  apply() {
    return Products.all.filter(p => {
      if (this.state.category !== "All" && p.category !== this.state.category) return false;
      if (this.state.brand !== "All" && p.brand !== this.state.brand) return false;
      if (this.state.maxPrice && p.price > this.state.maxPrice) return false;
      if (this.state.query) {
        const q = this.state.query.toLowerCase();
        const hay = [p.name, p.brand, p.category, ...(p.tags||[])].join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }
};

export function renderFilteredInto(gridEl, opts = {}) {
  const list = Filters.apply();
  gridEl.innerHTML = list.length
    ? list.map(p => productCard(p, opts)).join("")
    : `<div style="grid-column:1/-1; padding:40px; text-align:center; color:var(--color-muted);">No products match your filters</div>`;
  bindProductGrid(gridEl);
  const counter = document.getElementById("results-count");
  if (counter) counter.textContent = list.length;
}
