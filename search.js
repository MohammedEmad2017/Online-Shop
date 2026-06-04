/*import { Filters, renderFilteredInto } from "./filters.js";*/
/**/
/*export function bindSearch(inputEl, gridEl, opts = {}) {*/
/*  let timer;*/
/*  inputEl.addEventListener("input", () => {*/
/*    clearTimeout(timer);*/
/*    timer = setTimeout(() => {*/
/*      Filters.state.query = inputEl.value.trim();*/
/*      renderFilteredInto(gridEl, opts);*/
/*    }, 120);*/
/*  });*/
/*}*/


// js/search.js
 
import { Products, productCard, bindProductGrid } from "./products.js";
import { Filters } from "./filters.js";
 
export function bindSearch(inputEl) {
  if (!inputEl) return;
 
  const dealsGrid = document.getElementById("deals-grid");
  const recosGrid = document.getElementById("recos-grid");
  const dealsSec  = document.getElementById("deals");
 
  /* ── إنشاء الـ dropdown ── */
  const dropdown = document.createElement("div");
  dropdown.id = "search-dropdown";
  dropdown.style.cssText = `
    position: absolute;
    top: calc(100% + 8px);
    left: 0;
    right: 0;
    background: var(--color-surface, #fff);
    border-radius: 14px;
    box-shadow: 0 8px 30px rgba(0,0,0,.12);
    z-index: 999;
    max-height: 360px;
    overflow-y: auto;
    display: none;
    border: 1px solid #f0f0f5;
  `;
 
  /* الـ search wrapper محتاج position:relative */
  const searchWrap = inputEl.closest(".search");
  if (searchWrap) {
    searchWrap.style.position = "relative";
    searchWrap.appendChild(dropdown);
  }
 
  /* ── Search button ── */
  const searchBtn = document.querySelector(".search-btn");
  if (searchBtn) {
    searchBtn.addEventListener("click", () => {
      doSearch(inputEl.value);
      closeDropdown();
      dealsSec?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }
 
  /* ── لما يكتب ── */
  inputEl.addEventListener("input", () => {
    const q = inputEl.value.trim();
    if (!q) { closeDropdown(); resetGrids(); return; }
    showDropdown(q);
  });
 
  /* ── Enter ── */
  inputEl.addEventListener("keydown", e => {
    if (e.key === "Enter") {
      doSearch(inputEl.value);
      closeDropdown();
      dealsSec?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    if (e.key === "Escape") {
      closeDropdown();
    }
  });
 
  /* ── إغلاق لما يضغط برا ── */
  document.addEventListener("click", e => {
    if (!searchWrap?.contains(e.target)) closeDropdown();
  });
 
  /* ── showDropdown: بيعرض نتايج صغيرة تحت الـ input ── */
  function showDropdown(raw) {
    const q = raw.toLowerCase();
    const results = Products.all.filter(p => {
      return (p.name     || "").toLowerCase().includes(q)
          || (p.category || "").toLowerCase().includes(q)
          || (p.brand    || "").toLowerCase().includes(q);
    }).slice(0, 6); // أقصى 6 نتايج في الـ dropdown
 
    if (!results.length) {
      dropdown.innerHTML = `
        <div style="padding:20px;text-align:center;color:var(--color-muted,.888)">
          <div style="font-size:1.4rem">🔍</div>
          <div style="font-size:.85rem;margin-top:4px">No results for "<strong>${raw}</strong>"</div>
        </div>`;
      dropdown.style.display = "block";
      return;
    }
 
    dropdown.innerHTML = `
      <div style="padding:10px 14px 6px;font-size:.72rem;font-weight:700;text-transform:uppercase;letter-spacing:.5px;color:var(--color-muted,#aaa)">
        Products (${results.length})
      </div>
      ${results.map(p => `
        <div class="sd-item" data-id="${p.id}" style="
          display:flex;align-items:center;gap:12px;
          padding:10px 14px;cursor:pointer;
          transition:background .15s;border-radius:8px;margin:0 6px;
        ">
          <img src="${p.image || 'assets/images/product-shirt.jpg'}"
               style="width:42px;height:42px;border-radius:8px;object-fit:cover;flex-shrink:0;background:#f5f5f8"
               onerror="this.src='assets/images/product-shirt.jpg'" />
          <div style="flex:1;min-width:0">
            <div style="font-size:.88rem;font-weight:600;color:var(--color-text,#1a1a2e);
                        white-space:nowrap;overflow:hidden;text-overflow:ellipsis">
              ${highlight(p.name, q)}
            </div>
            <div style="font-size:.75rem;color:var(--color-muted,#888);margin-top:2px">
              ${p.category || ""}
            </div>
          </div>
          <div style="font-size:.9rem;font-weight:800;color:var(--color-text,#1a1a2e);flex-shrink:0">
            $${Number(p.price).toFixed(2)}
          </div>
        </div>
      `).join("")}
      <div style="padding:10px 14px;border-top:1px solid #f0f0f5;margin-top:4px">
        <button id="sd-see-all" style="
          width:100%;padding:9px;border-radius:9px;border:none;
          background:var(--color-primary,#7c3aed);color:#fff;
          font-size:.83rem;font-weight:700;cursor:pointer;
        ">See all results for "${raw}"</button>
      </div>`;
 
    dropdown.style.display = "block";
 
    /* كليك على item ── يفتح صفحة المنتج */
    dropdown.querySelectorAll(".sd-item").forEach(item => {
      item.addEventListener("mouseenter", () => item.style.background = "#f5f3ff");
      item.addEventListener("mouseleave", () => item.style.background = "");
      item.addEventListener("click", () => {
        const id = item.dataset.id;
        window.location.href = `product-details.html?id=${id}`;
      });
    });
 
    /* زرار "See all" ── يعمل full search ويسكرول */
    document.getElementById("sd-see-all")?.addEventListener("click", () => {
      doSearch(raw);
      closeDropdown();
      dealsSec?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }
 
  /* ── highlight: بيلوّن الكلمة المبحوث عنها ── */
  function highlight(text, q) {
    if (!q) return text;
    const regex = new RegExp(`(${q})`, "gi");
    return text.replace(regex, `<mark style="background:#ede9fe;color:var(--color-primary,#7c3aed);border-radius:3px;padding:0 2px">$1</mark>`);
  }
 
  function closeDropdown() {
    dropdown.style.display = "none";
  }
 
  /* ── doSearch: بيعرض النتايج في الـ grids ── */
  function doSearch(raw) {
    const q = raw.trim().toLowerCase();
    if (!q) { resetGrids(); return; }
 
    const results = Products.all.filter(p => {
      return (p.name        || "").toLowerCase().includes(q)
          || (p.category    || "").toLowerCase().includes(q)
          || (p.brand       || "").toLowerCase().includes(q)
          || (p.description || "").toLowerCase().includes(q);
    });
 
    if (!results.length) {
      if (dealsGrid) {
        dealsGrid.innerHTML = `
          <div style="grid-column:1/-1;padding:40px 0;text-align:center;color:var(--color-muted)">
            <div style="font-size:2rem;margin-bottom:8px">🔍</div>
            <div style="font-weight:600">No results for "<strong>${raw.trim()}</strong>"</div>
            <div style="font-size:.85rem;margin-top:4px">Try a different keyword</div>
          </div>`;
      }
      if (recosGrid) recosGrid.innerHTML = "";
      return;
    }
 
    if (dealsGrid) {
      dealsGrid.innerHTML = results.map(p => productCard(p)).join("");
      bindProductGrid(dealsGrid);
    }
    if (recosGrid) recosGrid.innerHTML = "";
 
    const dealsTitle = dealsSec?.querySelector(".section-head h2");
    if (dealsTitle) dealsTitle.textContent = `Results for "${raw.trim()}" (${results.length})`;
  }
 
  /* ── resetGrids ── */
  function resetGrids() {
    const dealsTitle = dealsSec?.querySelector(".section-head h2");
    if (dealsTitle) dealsTitle.textContent = "Best Deals for You";
 
    if (dealsGrid) {
      const cat = Filters?.state?.category || "All";
      const filtered = cat === "All"
        ? Products.all
        : Products.all.filter(p => p.category === cat);
      dealsGrid.innerHTML = filtered.slice(0, 4).map(p => productCard(p)).join("");
      bindProductGrid(dealsGrid);
    }
    if (recosGrid) {
      recosGrid.innerHTML = Products.all.slice(4, 12).map(p => productCard(p)).join("");
      bindProductGrid(recosGrid);
    }
  }
}

