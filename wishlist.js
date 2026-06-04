import { Storage } from "./storage.js";
import { toast } from "./ui.js";

const KEY = "nova.wishlist";

export function updateAllBadges() {
  const badges = document.querySelectorAll("#wish-count, #wishlist-count");
  badges.forEach(b => b.textContent = Wishlist.items.length);
}

export const Wishlist = {
  items: Storage.get(KEY, []),
  has(id) { return this.items.includes(id); },
  toggle(id) {
    if (this.has(id)) {
      this.items = this.items.filter(x => x !== id);
      toast("Removed from wishlist");
    } else {
      this.items.push(id);
      toast("Added to wishlist ♥");
    }
    Storage.set(KEY, this.items);
    updateAllBadges();
    document.dispatchEvent(new CustomEvent("wishlist:change", { detail: this.items.length }));
  },
  clearAll() {
    const count = this.items.length;
    this.items = [];
    Storage.set(KEY, this.items);
    updateAllBadges();
    document.dispatchEvent(new CustomEvent("wishlist:change", { detail: 0 }));
    toast(`Removed ${count} item${count !== 1 ? "s" : ""} from wishlist`);
  }
};
