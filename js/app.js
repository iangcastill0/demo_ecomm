/* ═══════════════════════════════════════════════════
   SCUFFERS — SS25 Scroll-Driven Landing Page
   ═══════════════════════════════════════════════════ */

'use strict';

// ── Configuration ──────────────────────────────────────
const FRAME_COUNT  = 121;
const FRAME_PREFIX = 'frames/frame_';
const FRAME_EXT    = '.webp';
const FRAME_SPEED  = 2.0;   // animation completes at ~50% scroll
const IMAGE_SCALE  = 0.88;  // padded cover (shirt has breathing room)

function framePath(i) {
  return FRAME_PREFIX + String(i).padStart(4, '0') + FRAME_EXT;
}

// ── DOM References ─────────────────────────────────────
const loader      = document.getElementById('loader');
const loaderBar   = document.getElementById('loader-bar');
const loaderPct   = document.getElementById('loader-percent');
const canvas      = document.getElementById('canvas');
const ctx         = canvas.getContext('2d');
const canvasWrap  = document.getElementById('canvas-wrap');
const darkOverlay = document.getElementById('dark-overlay');
const heroSection = document.getElementById('hero-standalone');
const scrollCont  = document.getElementById('scroll-container');
const marqueeWrap = document.getElementById('marquee-wrap');
const themeToggle = document.getElementById('theme-toggle');

const frames = new Array(FRAME_COUNT).fill(null);
let currentFrame     = 0;
let sampledBg        = '#0a0a0a';
let lastSampledFrame = -999;

// ── Theme ──────────────────────────────────────────────
function getTheme() {
  return document.documentElement.dataset.theme || 'dark';
}

function initTheme() {
  const saved       = localStorage.getItem('scuffers-theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme       = saved || (prefersDark ? 'dark' : 'light');
  document.documentElement.dataset.theme = theme;
}

function updateCanvasBlend() {
  if (frames[currentFrame]) drawFrame(currentFrame);
}

themeToggle.addEventListener('click', () => {
  const next = getTheme() === 'light' ? 'dark' : 'light';
  document.documentElement.dataset.theme = next;
  localStorage.setItem('scuffers-theme', next);
  updateCanvasBlend();
});

// ── Canvas Setup ───────────────────────────────────────
let dpr = 1;

function resizeCanvas() {
  dpr = window.devicePixelRatio || 1;
  canvas.width  = window.innerWidth  * dpr;
  canvas.height = window.innerHeight * dpr;
  canvas.style.width  = window.innerWidth  + 'px';
  canvas.style.height = window.innerHeight + 'px';
  ctx.scale(dpr, dpr);
  if (frames[currentFrame]) drawFrame(currentFrame);
}

window.addEventListener('resize', () => {
  resizeCanvas();
  positionSections();
  if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
});

// ── Color Sampling ─────────────────────────────────────
function sampleBgColor(img) {
  try {
    const off  = document.createElement('canvas');
    off.width  = Math.min(img.naturalWidth,  64);
    off.height = Math.min(img.naturalHeight, 64);
    const octx = off.getContext('2d');
    octx.drawImage(img, 0, 0, off.width, off.height);
    const corners = [
      octx.getImageData(1, 1, 1, 1).data,
      octx.getImageData(off.width - 2, 1, 1, 1).data,
      octx.getImageData(1, off.height - 2, 1, 1).data,
      octx.getImageData(off.width - 2, off.height - 2, 1, 1).data,
    ];
    const r = Math.round(corners.reduce((s, c) => s + c[0], 0) / 4);
    const g = Math.round(corners.reduce((s, c) => s + c[1], 0) / 4);
    const b = Math.round(corners.reduce((s, c) => s + c[2], 0) / 4);
    return `rgb(${r},${g},${b})`;
  } catch (e) {
    return '#0a0a0a';
  }
}

// ── Frame Drawing ──────────────────────────────────────
function drawFrame(index) {
  const img = frames[index];
  if (!img || !img.complete || img.naturalWidth === 0) return;

  const cw = window.innerWidth;
  const ch = window.innerHeight;
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;

  // Padded cover: fills viewport but IMAGE_SCALE keeps shirt from clipping header
  const scale = Math.max(cw / iw, ch / ih) * IMAGE_SCALE;
  const dw = iw * scale;
  const dh = ih * scale;
  const dx = (cw - dw) / 2;
  const dy = (ch - dh) / 2;

  // Sample background color every 25 frames to avoid perf hit
  if (Math.abs(index - lastSampledFrame) >= 25) {
    sampledBg = sampleBgColor(img);
    lastSampledFrame = index;
  }

  const isDark = getTheme() !== 'light';
  const fillColor = isDark ? sampledBg : '#f5f2ec';

  // 1. Fill with bg color so padded edges match page
  ctx.fillStyle = fillColor;
  ctx.fillRect(0, 0, cw, ch);

  // 2. Draw the frame
  ctx.drawImage(img, dx, dy, dw, dh);

  // 3. Edge feathering — radial gradient from transparent center → bg at edges
  if (isDark) {
    const cx = cw / 2;
    const cy = ch / 2;
    const r  = Math.max(cw, ch) * 0.72;
    const grad = ctx.createRadialGradient(cx, cy, r * 0.42, cx, cy, r);
    grad.addColorStop(0, 'rgba(10,10,10,0)');
    grad.addColorStop(0.7, 'rgba(10,10,10,0)');
    grad.addColorStop(1, 'rgba(10,10,10,0.9)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, cw, ch);
  }
}

// ── Frame Preloader ─────────────────────────────────────
function loadFrames() {
  return new Promise(resolve => {
    let loaded = 0;
    const PHASE_1 = 10;

    function onLoad(i) {
      loaded++;
      const pct = Math.round((loaded / FRAME_COUNT) * 100);
      loaderBar.style.width = pct + '%';
      loaderPct.textContent = pct + '%';

      if (loaded === FRAME_COUNT) {
        drawFrame(0);
        setTimeout(() => {
          loader.classList.add('hidden');
          resolve();
        }, 350);
      }
    }

    // Phase 1: first 10 frames — immediate fast paint
    for (let i = 0; i < PHASE_1; i++) {
      const img = new Image();
      const idx = i;
      img.onload  = () => { frames[idx] = img; onLoad(idx); };
      img.onerror = () => { onLoad(idx); };
      img.src = framePath(i + 1);
    }

    // Phase 2: remaining frames — slight yield so phase 1 can paint
    setTimeout(() => {
      for (let i = PHASE_1; i < FRAME_COUNT; i++) {
        const img = new Image();
        const idx = i;
        img.onload  = () => { frames[idx] = img; onLoad(idx); };
        img.onerror = () => { onLoad(idx); };
        img.src = framePath(i + 1);
      }
    }, 60);
  });
}

// ── Lenis ──────────────────────────────────────────────
function initLenis() {
  const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

// ── Section Positioning ─────────────────────────────────
function positionSections() {
  const totalH = scrollCont.offsetHeight;
  const vh     = window.innerHeight;
  document.querySelectorAll('.scroll-section').forEach(section => {
    // CTA: anchor so its center matches viewport center at max scroll (no dead footer gap)
    if (section.classList.contains('section-cta')) {
      section.style.top = Math.max(0, totalH - vh / 2) + 'px';
      return;
    }
    const enter    = parseFloat(section.dataset.enter) / 100;
    const leave    = parseFloat(section.dataset.leave)  / 100;
    const midpoint = (enter + leave) / 2;
    section.style.top = (midpoint * totalH) + 'px';
  });
}

// ── Hero Entrance (on load) ─────────────────────────────
function initHeroEntrance() {
  const words    = document.querySelectorAll('.hero-heading .word');
  const label    = document.querySelector('.hero-standalone .section-label');
  const tagline  = document.querySelector('.hero-tagline');
  const sub      = document.querySelector('.hero-sub');
  const scrollInd= document.querySelector('.scroll-indicator');

  gsap.set([label, words, tagline, sub, scrollInd], { opacity: 0, y: 42 });

  const tl = gsap.timeline({ delay: 0.15 });
  tl.to(label,     { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out' })
    .to(words,     { opacity: 1, y: 0, duration: 1.0,  ease: 'power3.out', stagger: 0.07 }, '-=0.25')
    .to(tagline,   { opacity: 1, y: 0, duration: 0.7,  ease: 'power3.out' }, '-=0.5')
    .to(sub,       { opacity: 1, y: 0, duration: 0.6,  ease: 'power3.out' }, '-=0.4')
    .to(scrollInd, { opacity: 1, y: 0, duration: 0.5,  ease: 'power3.out' }, '-=0.35');
}

// ── Hero Transition (circle wipe + hero fade) ───────────
function initHeroTransition() {
  ScrollTrigger.create({
    trigger: scrollCont,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    onUpdate: (self) => {
      const p = self.progress;

      // Hero fades in first 7% of scroll
      const heroOpacity = Math.max(0, 1 - p * 14);
      heroSection.style.opacity = String(heroOpacity);
      // Invisible hero still sits above scroll content (z-index); release clicks to CTAs etc.
      heroSection.style.pointerEvents = heroOpacity < 0.02 ? 'none' : 'auto';

      // Canvas circle-wipe: 0.5% → 7% of progress → 0% to 75% circle
      const wipeP  = Math.min(1, Math.max(0, (p - 0.005) / 0.065));
      const radius = wipeP * 75;
      canvasWrap.style.clipPath = `circle(${radius}% at 50% 50%)`;
    }
  });
}

// ── Frame Scroll Binding ────────────────────────────────
function initFrameScroll() {
  ScrollTrigger.create({
    trigger: scrollCont,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    onUpdate: (self) => {
      const accelerated = Math.min(self.progress * FRAME_SPEED, 1);
      const index = Math.min(
        Math.floor(accelerated * FRAME_COUNT),
        FRAME_COUNT - 1
      );
      if (index !== currentFrame) {
        currentFrame = index;
        requestAnimationFrame(() => drawFrame(currentFrame));
      }
    }
  });
}

// ── Dark Overlay (stats section) ────────────────────────
function initDarkOverlay() {
  const ENTER = 0.56;
  const LEAVE = 0.76;
  const FADE  = 0.035;

  ScrollTrigger.create({
    trigger: scrollCont,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    onUpdate: (self) => {
      const p = self.progress;
      let opacity = 0;

      if (p >= ENTER - FADE && p <= ENTER) {
        opacity = (p - (ENTER - FADE)) / FADE;
      } else if (p > ENTER && p < LEAVE) {
        opacity = 0.92;
      } else if (p >= LEAVE && p <= LEAVE + FADE) {
        opacity = 0.92 * (1 - (p - LEAVE) / FADE);
      }

      darkOverlay.style.opacity = opacity;
    }
  });
}

// ── Marquee ─────────────────────────────────────────────
function initMarquee() {
  const line1 = document.querySelector('.marquee-line-1');
  const line2 = document.querySelector('.marquee-line-2');

  if (!line1 || !line2) return;

  gsap.to(line1, {
    xPercent: -20,
    ease: 'none',
    scrollTrigger: {
      trigger: scrollCont,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
    }
  });

  gsap.to(line2, {
    xPercent: 10,
    ease: 'none',
    scrollTrigger: {
      trigger: scrollCont,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
    }
  });

  // Opacity: fade in 28-32%, stay, fade out 63-67%
  ScrollTrigger.create({
    trigger: scrollCont,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    onUpdate: (self) => {
      const p     = self.progress;
      const IN_S  = 0.28, IN_E  = 0.32;
      const OUT_S = 0.63, OUT_E = 0.67;
      let opacity = 0;

      if (p >= IN_S && p <= IN_E) {
        opacity = (p - IN_S) / (IN_E - IN_S);
      } else if (p > IN_E && p < OUT_S) {
        opacity = 1;
      } else if (p >= OUT_S && p <= OUT_E) {
        opacity = 1 - (p - OUT_S) / (OUT_E - OUT_S);
      }

      marqueeWrap.style.opacity = opacity;
    }
  });
}

// ── Section Animations ──────────────────────────────────
function setupSectionAnimation(section) {
  const type    = section.dataset.animation;
  const persist = section.dataset.persist === 'true';
  const enter   = parseFloat(section.dataset.enter) / 100;
  const leave   = parseFloat(section.dataset.leave)  / 100;

  const children = Array.from(section.querySelectorAll(
    '.section-label, .section-heading, .section-body, .section-link, ' +
    '.cta-button, .stat, .stat-row, .stat-label'
  ));

  // Set initial hidden state
  gsap.set(children, { opacity: 0 });

  // Build fromVars based on animation type
  const fromBase = { opacity: 0, stagger: 0.13, overwrite: true };
  let fromVars, toVars;

  switch (type) {
    case 'slide-left':
      fromVars = { ...fromBase, x: -80, y: 0,  duration: 0.9, ease: 'power3.out' };
      toVars   = { x: 0,  y: 0, opacity: 1, stagger: 0.13, duration: 0.9, ease: 'power3.out', overwrite: true };
      break;
    case 'slide-right':
      fromVars = { ...fromBase, x: 80,  y: 0,  duration: 0.9, ease: 'power3.out' };
      toVars   = { x: 0,  y: 0, opacity: 1, stagger: 0.13, duration: 0.9, ease: 'power3.out', overwrite: true };
      break;
    case 'stagger-up':
      fromVars = { ...fromBase, x: 0,   y: 60, duration: 0.85, ease: 'power3.out' };
      toVars   = { x: 0,  y: 0, opacity: 1, stagger: 0.15, duration: 0.85, ease: 'power3.out', overwrite: true };
      break;
    case 'fade-up':
    default:
      fromVars = { ...fromBase, x: 0,   y: 50, duration: 0.9,  ease: 'power3.out' };
      toVars   = { x: 0,  y: 0, opacity: 1, stagger: 0.13, duration: 0.9, ease: 'power3.out', overwrite: true };
      break;
  }

  let isVisible = false;

  ScrollTrigger.create({
    trigger: scrollCont,
    start: 'top top',
    end: 'bottom bottom',
    scrub: false,
    onUpdate: (self) => {
      const p       = self.progress;
      const inRange = p >= enter && p <= leave;

      if (inRange && !isVisible) {
        isVisible = true;
        section.classList.add('visible');
        gsap.fromTo(children, fromVars, toVars);

      } else if (!inRange && isVisible && !persist) {
        isVisible = false;
        section.classList.remove('visible');

        // Exit in reverse direction
        const exitX = type === 'slide-left' ? -40 : type === 'slide-right' ? 40 : 0;
        const exitY = (type === 'fade-up' || type === 'stagger-up') ? 20 : 0;
        gsap.to(children, {
          opacity: 0,
          x: exitX,
          y: exitY,
          duration: 0.4,
          ease: 'power2.in',
          overwrite: true,
        });
      }
    }
  });
}

// ── Counter Animations ──────────────────────────────────
function initCounters() {
  document.querySelectorAll('.stat-number:not(.stat-season)').forEach(el => {
    const target   = parseFloat(el.dataset.value);
    const decimals = parseInt(el.dataset.decimals || '0');
    const isPad    = el.classList.contains('stat-pad');
    const section  = el.closest('.scroll-section');
    const enter    = parseFloat(section.dataset.enter) / 100;

    let triggered = false;

    ScrollTrigger.create({
      trigger: scrollCont,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        if (self.progress >= enter && !triggered) {
          triggered = true;
          const obj = { val: 0 };
          gsap.to(obj, {
            val: target,
            duration: 2,
            ease: 'power1.out',
            onUpdate: () => {
              const v = decimals === 0 ? Math.round(obj.val) : obj.val.toFixed(decimals);
              el.textContent = isPad ? String(v).padStart(3, '0') : v;
            },
            onComplete: () => {
              const v = decimals === 0 ? Math.round(target) : target.toFixed(decimals);
              el.textContent = isPad ? String(v).padStart(3, '0') : v;
            }
          });
        }
      }
    });
  });
}

// ── Mobile Scroll Height ────────────────────────────────
function applyMobileScrollHeight() {
  if (window.innerWidth < 768) {
    scrollCont.style.height = '450vh';
  } else {
    scrollCont.style.height = '';
  }
  positionSections();
}

// ── Main Init ───────────────────────────────────────────
async function init() {
  gsap.registerPlugin(ScrollTrigger);

  initTheme();
  resizeCanvas();

  // Load all frames — blocks until loader completes
  await loadFrames();

  // Wire up Lenis smooth scroll
  initLenis();

  // Layout
  applyMobileScrollHeight();
  positionSections();

  // Animations
  initHeroEntrance();
  initHeroTransition();
  initFrameScroll();
  initDarkOverlay();
  initMarquee();
  initCounters();

  document.querySelectorAll('.scroll-section').forEach(setupSectionAnimation);

  ScrollTrigger.refresh();
}

init();
