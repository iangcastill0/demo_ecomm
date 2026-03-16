/* ═══════════════════════════════════════════════════
   SCUFFERS — Cart Page
   ═══════════════════════════════════════════════════ */

'use strict';

// ── Theme ──────────────────────────────────────────────
(function initTheme() {
  const saved       = localStorage.getItem('scuffers-theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.dataset.theme = saved || (prefersDark ? 'dark' : 'light');
})();

document.getElementById('theme-toggle').addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  document.documentElement.dataset.theme = next;
  localStorage.setItem('scuffers-theme', next);
});

// ── Lenis Smooth Scroll ─────────────────────────────────
const lenis = new Lenis({
  duration: 1.2,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothWheel: true,
});
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

// ── Page Fade In ────────────────────────────────────────
document.body.style.opacity = '0';
window.addEventListener('load', () => {
  gsap.to(document.body, { opacity: 1, duration: 0.45, ease: 'power2.out' });
});

// ── Page Exit Transitions ───────────────────────────────
document.querySelectorAll('a[href]').forEach(link => {
  const href = link.getAttribute('href');
  if (!href || href.startsWith('#') || href.startsWith('http')) return;
  link.addEventListener('click', (e) => {
    e.preventDefault();
    gsap.to(document.body, {
      opacity: 0, duration: 0.3, ease: 'power2.in',
      onComplete: () => { window.location.href = href; }
    });
  });
});

// ── Hero Entrance ───────────────────────────────────────
gsap.registerPlugin(ScrollTrigger);

gsap.fromTo('.cart-label',
  { opacity: 0, y: 24 },
  { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out', delay: 0.15 }
);
gsap.fromTo('.cart-title',
  { opacity: 0, y: 40 },
  { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', delay: 0.25 }
);

// ── Render Cart ─────────────────────────────────────────
function updateTotals() {
  const t = CartStore.total();
  document.getElementById('summary-subtotal').textContent = '\u00a3' + t;
  document.getElementById('summary-total').textContent    = '\u00a3' + t;
}

function renderCart() {
  const items     = CartStore.get();
  const container = document.getElementById('cart-items');
  const empty     = document.getElementById('cart-empty');

  // Remove existing cart item elements
  container.querySelectorAll('.cart-item').forEach(el => el.remove());

  if (items.length === 0) {
    empty.classList.remove('cart-empty--hidden');
    updateTotals();
    return;
  }

  empty.classList.add('cart-empty--hidden');

  items.forEach(item => {
    const el = document.createElement('article');
    el.className  = 'cart-item';
    el.dataset.id = item.id;
    el.innerHTML  = `
      <div class="cart-item-image">
        <img src="${item.image}" alt="${item.name}" loading="lazy" />
      </div>
      <div class="cart-item-info">
        <span class="cart-item-name">${item.name}</span>
        <span class="cart-item-variant">${item.variant} &middot; Size ${item.size}</span>
        <span class="cart-item-price">&pound;${item.price}</span>
      </div>
      <div class="cart-item-controls">
        <div class="qty-control">
          <button type="button" class="qty-btn" data-action="dec">&#8722;</button>
          <span class="qty-value">${item.qty}</span>
          <button type="button" class="qty-btn" data-action="inc">&#43;</button>
        </div>
        <button type="button" class="btn-remove" data-id="${item.id}">Remove</button>
      </div>`;
    container.insertBefore(el, empty);
  });

  updateTotals();

  // Stagger items in
  gsap.fromTo('.cart-item',
    { opacity: 0, y: 28 },
    { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.1 }
  );

  // Qty buttons
  container.querySelectorAll('.qty-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id   = btn.closest('.cart-item').dataset.id;
      const item = CartStore.get().find(i => i.id === id);
      if (!item) return;

      if (btn.dataset.action === 'inc') {
        CartStore.updateQty(id, item.qty + 1);
        renderCart();
      } else if (item.qty > 1) {
        CartStore.updateQty(id, item.qty - 1);
        renderCart();
      } else {
        // Animate out then remove
        gsap.to(btn.closest('.cart-item'), {
          opacity: 0, x: -24, duration: 0.3, ease: 'power2.in',
          onComplete: () => { CartStore.remove(id); renderCart(); }
        });
      }
    });
  });

  // Remove buttons
  container.querySelectorAll('.btn-remove').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      gsap.to(btn.closest('.cart-item'), {
        opacity: 0, x: -30, height: 0, paddingTop: 0, paddingBottom: 0,
        duration: 0.38, ease: 'power2.in',
        onComplete: () => { CartStore.remove(id); renderCart(); }
      });
    });
  });
}

// ── Checkout ────────────────────────────────────────────
document.getElementById('btn-checkout-all')?.addEventListener('click', () => {
  const btn = document.getElementById('btn-checkout-all');
  gsap.to(btn, {
    opacity: 0.55, duration: 0.15, ease: 'power2.in',
    yoyo: true, repeat: 1,
    onComplete: () => {
      alert('Proceed to Checkout\n\nConnect to your payment system to complete this order.');
    }
  });
});

// ── Init ────────────────────────────────────────────────
renderCart();
