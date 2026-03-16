/* ═══════════════════════════════════════════════════
   SCUFFERS — Collection Page
   ═══════════════════════════════════════════════════ */

'use strict';

// ── Theme ──────────────────────────────────────────────
function initTheme() {
  const saved       = localStorage.getItem('scuffers-theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.dataset.theme = saved || (prefersDark ? 'dark' : 'light');
}

document.getElementById('theme-toggle').addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  document.documentElement.dataset.theme = next;
  localStorage.setItem('scuffers-theme', next);
});

initTheme();

// ── Lenis Smooth Scroll ─────────────────────────────────
const lenis = new Lenis({
  duration: 1.2,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothWheel: true,
});

gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

// ── GSAP Setup ─────────────────────────────────────────
gsap.registerPlugin(ScrollTrigger);
lenis.on('scroll', ScrollTrigger.update);

// ── Entrance Animations ─────────────────────────────────
function initEntranceAnimations() {
  const label    = document.querySelector('.col-label');
  const title    = document.querySelector('.col-title');
  const subtitle = document.querySelector('.col-subtitle');
  const cards    = document.querySelectorAll('.product-card');

  // Hero text — stagger in on load
  const heroTl = gsap.timeline({ delay: 0.1 });
  heroTl
    .to(label,    { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out',
                    fromVars: { opacity: 0, y: 28 } })
    .to(title,    { opacity: 1, y: 0, duration: 0.9,  ease: 'power3.out' }, '-=0.3')
    .to(subtitle, { opacity: 1, y: 0, duration: 0.6,  ease: 'power3.out' }, '-=0.45');

  gsap.set([label, title, subtitle], { y: 28 });

  const heroTl2 = gsap.timeline({ delay: 0.1 });
  heroTl2
    .fromTo(label,    { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out' })
    .fromTo(title,    { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.9,  ease: 'power3.out' }, '-=0.3')
    .fromTo(subtitle, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6,  ease: 'power3.out' }, '-=0.45');

  // Cards — stagger in when grid enters viewport
  gsap.fromTo(cards,
    { opacity: 0, y: 55 },
    {
      opacity: 1,
      y: 0,
      duration: 0.95,
      ease: 'power3.out',
      stagger: { amount: 0.45, from: 'start' },
      scrollTrigger: {
        trigger: '.col-grid',
        start: 'top 82%',
        toggleActions: 'play none none none',
      }
    }
  );
}

// ── Size Selection ──────────────────────────────────────
function initSizeSelection() {
  document.querySelectorAll('.size-selector').forEach(selector => {
    selector.querySelectorAll('.size-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        selector.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        // Small scale pulse on active
        gsap.fromTo(btn, { scale: 0.9 }, { scale: 1, duration: 0.25, ease: 'back.out(3)' });
      });
    });
  });
}

// ── Add to Cart ─────────────────────────────────────────
function initCartButtons() {
  document.querySelectorAll('.btn-cart').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();

      if (btn.classList.contains('added')) return; // debounce

      const card    = btn.closest('.product-card');
      const size    = card.querySelector('.size-btn.active')?.dataset.size || 'M';
      const name    = card.querySelector('.product-name')?.textContent || 'Citrus Oversized Tee';
      const variant = card.querySelector('.product-variant')?.textContent || '';
      const img     = card.querySelector('.product-image').getAttribute('src');
      const slug    = name.toLowerCase().replace(/\s+/g, '-');

      // Persist to CartStore
      CartStore.add({
        id:    `${slug}-${size}`,
        name, variant, size,
        price: 85,
        image: img,
      });

      btn.textContent = 'Added \u2713';
      btn.classList.add('added');

      gsap.fromTo(btn,
        { scale: 0.94 },
        { scale: 1, duration: 0.35, ease: 'back.out(2.5)' }
      );

      // Badge pulse
      const badge = document.getElementById('cart-badge');
      if (badge) {
        gsap.fromTo(badge, { scale: 1 }, { scale: 1.4, duration: 0.2, ease: 'back.out(3)', yoyo: true, repeat: 1 });
      }

      setTimeout(() => {
        btn.textContent = 'Add to Cart';
        btn.classList.remove('added');
      }, 2000);
    });
  });
}

// ── Checkout ────────────────────────────────────────────
function initCheckoutButtons() {
  document.querySelectorAll('.btn-checkout').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();

      const card = btn.closest('.product-card');
      const size = card.querySelector('.size-btn.active')?.dataset.size || 'M';
      const name = card.querySelector('.product-name')?.textContent || 'Citrus Oversized Tee';

      // Smooth pulse, then stub action
      gsap.to(btn, {
        opacity: 0.5,
        duration: 0.12,
        ease: 'power2.in',
        yoyo: true,
        repeat: 1,
        onComplete: () => {
          // Replace this alert with your actual checkout/payment URL
          alert(`Checkout\n\n${name}\nSize: ${size}\n\nConnect to your payment system to complete.`);
        }
      });
    });
  });
}

// ── Card Hover: subtle info slide-up ───────────────────
function initCardHoverInfo() {
  document.querySelectorAll('.product-card').forEach(card => {
    const info = card.querySelector('.product-info');

    card.addEventListener('mouseenter', () => {
      gsap.to(info, { y: -4, duration: 0.4, ease: 'power2.out' });
    });

    card.addEventListener('mouseleave', () => {
      gsap.to(info, { y: 0, duration: 0.4, ease: 'power2.out' });
    });
  });
}

// ── Page Transition ─────────────────────────────────────
// Fade body in on load (avoids flash)
document.body.style.opacity = '0';
window.addEventListener('load', () => {
  gsap.to(document.body, { opacity: 1, duration: 0.5, ease: 'power2.out' });
});

// Smooth page exit on nav links
document.querySelectorAll('a[href]').forEach(link => {
  const href = link.getAttribute('href');
  // Only intercept same-origin, non-hash links
  if (!href || href.startsWith('#') || href.startsWith('http')) return;

  link.addEventListener('click', (e) => {
    e.preventDefault();
    gsap.to(document.body, {
      opacity: 0,
      duration: 0.35,
      ease: 'power2.in',
      onComplete: () => { window.location.href = href; }
    });
  });
});

// ── Init ────────────────────────────────────────────────
function init() {
  initEntranceAnimations();
  initSizeSelection();
  initCartButtons();
  initCheckoutButtons();
  initCardHoverInfo();
  ScrollTrigger.refresh();
}

init();
