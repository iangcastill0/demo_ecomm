/* ═══════════════════════════════════════════════════
   SCUFFERS — Cart Store (shared across all pages)
   ═══════════════════════════════════════════════════ */

'use strict';

const CartStore = {
  KEY: 'scuffers-cart',

  get() {
    try { return JSON.parse(localStorage.getItem(this.KEY)) || []; }
    catch { return []; }
  },

  save(items) {
    localStorage.setItem(this.KEY, JSON.stringify(items));
    this.updateBadge();
  },

  add(item) {
    const items    = this.get();
    const existing = items.find(i => i.id === item.id);
    if (existing) { existing.qty += 1; }
    else          { items.push({ ...item, qty: 1 }); }
    this.save(items);
  },

  remove(id) {
    this.save(this.get().filter(i => i.id !== id));
  },

  updateQty(id, qty) {
    const items = this.get();
    const item  = items.find(i => i.id === id);
    if (item) { item.qty = Math.max(1, qty); }
    this.save(items);
  },

  total() {
    return this.get().reduce((s, i) => s + i.price * i.qty, 0);
  },

  count() {
    return this.get().reduce((s, i) => s + i.qty, 0);
  },

  getItems() {
    return this.get();
  },

  clear() {
    this.save([]);
  },

  updateBadge() {
    const badge = document.getElementById('cart-badge');
    if (!badge) return;
    const n = this.count();
    badge.textContent = n;
    badge.classList.toggle('cart-badge--hidden', n === 0);
  }
};

document.addEventListener('DOMContentLoaded', () => CartStore.updateBadge());
