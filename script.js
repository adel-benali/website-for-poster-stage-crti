/* ═══════════════════════════════════════════════════════════════════════════
   script.js — Robot YSA Presentation Website
   Handles: Loader · Navbar · Scroll Reveal · Lightbox · Video · Nav Active
   ═══════════════════════════════════════════════════════════════════════════ */

/* ─── 1. LOADER ─────────────────────────────────────────────────────────── */
window.addEventListener('load', () => {
  const loader = document.getElementById('loader');
  setTimeout(() => {
    loader.classList.add('hidden');
    triggerHeroReveals();
  }, 1200);
});

function triggerHeroReveals() {
  const heroReveals = document.querySelectorAll('.hero .reveal');
  heroReveals.forEach((el, i) => {
    setTimeout(() => el.classList.add('visible'), i * 120);
  });
}

/* ─── 2. NAVBAR — scroll style + active section highlight ───────────────── */
const navbar   = document.getElementById('navbar');
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('section[id]');

function onScroll() {
  /* sticky background */
  navbar.classList.toggle('scrolled', window.scrollY > 40);

  /* active link */
  let currentSection = '';
  sections.forEach(section => {
    const top    = section.offsetTop - 110;
    const bottom = top + section.offsetHeight;
    if (window.scrollY >= top && window.scrollY < bottom) {
      currentSection = section.getAttribute('id');
    }
  });
  navLinks.forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === `#${currentSection}`);
  });

  revealOnScroll(); // fallback for old browsers
}

window.addEventListener('scroll', onScroll, { passive: true });

/* ─── 3. MOBILE NAV TOGGLE ──────────────────────────────────────────────── */
const navToggle    = document.getElementById('navToggle');
const navLinksList = document.getElementById('navLinks');

navToggle.addEventListener('click', () => {
  const open = navLinksList.classList.toggle('open');
  navToggle.classList.toggle('open', open);
  navToggle.setAttribute('aria-expanded', open);
});

navLinksList.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    navLinksList.classList.remove('open');
    navToggle.classList.remove('open');
    navToggle.setAttribute('aria-expanded', false);
  });
});

document.addEventListener('click', (e) => {
  if (!navbar.contains(e.target)) {
    navLinksList.classList.remove('open');
    navToggle.classList.remove('open');
  }
});

/* ─── 4. SCROLL REVEAL (IntersectionObserver) ───────────────────────────── */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);

function initRevealObserver() {
  document.querySelectorAll('.section .reveal').forEach(el => revealObserver.observe(el));
}

/* Fallback for browsers without IntersectionObserver */
function revealOnScroll() {
  if ('IntersectionObserver' in window) return;
  document.querySelectorAll('.reveal:not(.visible)').forEach(el => {
    if (el.getBoundingClientRect().top < window.innerHeight - 60) {
      el.classList.add('visible');
    }
  });
}

/* ─── 5. LIGHTBOX ───────────────────────────────────────────────────────── */
const lightbox        = document.getElementById('lightbox');
const lightboxImg     = document.getElementById('lightboxImg');
const lightboxCaption = document.getElementById('lightboxCaption');
const lightboxClose   = document.getElementById('lightboxClose');

function openLightbox(src, caption) {
  lightboxImg.src             = src;
  lightboxImg.alt             = caption || '';
  lightboxCaption.textContent = caption || '';
  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
  setTimeout(() => { lightboxImg.src = ''; }, 300);
}

lightboxClose.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && lightbox.classList.contains('open')) closeLightbox();
});

function initGallery() {
  document.querySelectorAll('.gallery-item').forEach(item => {
    item.setAttribute('tabindex', '0');
    item.setAttribute('role', 'button');

    const activate = () => {
      const img = item.querySelector('img');
      if (img && img.src && !img.src.endsWith(window.location.href)) {
        openLightbox(img.src, item.dataset.caption || '');
      } else {
        /* pulse placeholder */
        item.style.borderColor = 'rgba(212,160,23,0.7)';
        item.style.boxShadow   = '0 0 20px rgba(212,160,23,0.3)';
        setTimeout(() => { item.style.borderColor = ''; item.style.boxShadow = ''; }, 800);
      }
    };

    item.addEventListener('click', activate);
    item.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); } });
  });
}

/* ─── 6. VIDEO PLAYER ───────────────────────────────────────────────────── */
function initVideo() {
  const video      = document.getElementById('mainVideo');
  const playerWrap = video ? video.closest('.video-player-wrap') : null;

  if (!video || !playerWrap) return;

  video.addEventListener('loadedmetadata', () => playerWrap.classList.add('has-video'));
  video.addEventListener('error', () => playerWrap.classList.remove('has-video'));

  const source = video.querySelector('source');
  if (source && source.src) {
    fetch(source.src, { method: 'HEAD' })
      .then(res => { if (res.ok) playerWrap.classList.add('has-video'); })
      .catch(() => {});
  }
}

/* ─── 7. PDF IFRAME FALLBACK ────────────────────────────────────────────── */
function initPdfFallback() {
  const iframe   = document.querySelector('.pdf-embed');
  const fallback = document.querySelector('.pdf-fallback');
  if (!iframe || !fallback) return;

  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  if (isMobile) {
    iframe.style.display = 'none';
    fallback.classList.add('visible');
  }

  iframe.addEventListener('error', () => {
    iframe.style.display = 'none';
    fallback.classList.add('visible');
  });
}

/* ─── 8. SMOOTH SCROLL for anchor links ─────────────────────────────────── */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const id = anchor.getAttribute('href');
      if (id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const offset = navbar ? navbar.offsetHeight : 64;
      window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - offset, behavior: 'smooth' });
    });
  });
}

/* ─── 9. CURSOR GLOW (desktop only) ─────────────────────────────────────── */
function initCursorGlow() {
  if (window.matchMedia('(pointer: coarse)').matches) return;
  const glow = document.createElement('div');
  Object.assign(glow.style, {
    position: 'fixed', width: '320px', height: '320px',
    borderRadius: '50%', pointerEvents: 'none', zIndex: '0',
    background: 'radial-gradient(circle, rgba(192,57,43,0.055) 0%, transparent 70%)',
    transform: 'translate(-50%, -50%)',
    transition: 'left 0.1s ease, top 0.1s ease',
    left: '-999px', top: '-999px',
  });
  document.body.appendChild(glow);
  document.addEventListener('mousemove', e => {
    glow.style.left = e.clientX + 'px';
    glow.style.top  = e.clientY + 'px';
  });
}

/* ─── 10. SCROLL PROGRESS BAR ───────────────────────────────────────────── */
function initScrollProgress() {
  const bar = document.createElement('div');
  Object.assign(bar.style, {
    position: 'fixed', top: '0', left: '0', height: '2px',
    width: '0%', zIndex: '9999',
    background: 'linear-gradient(to right, #c0392b, #d4a017)',
    transition: 'width 0.1s linear',
    pointerEvents: 'none',
  });
  document.body.appendChild(bar);

  window.addEventListener('scroll', () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (h > 0 ? (window.scrollY / h) * 100 : 0) + '%';
  }, { passive: true });
}

/* ─── 11. NAVBAR HIDE ON SCROLL DOWN (mobile UX) ───────────────────────── */
let lastY   = 0;
let ticking = false;

function handleNavVisibility() {
  const y = window.scrollY;
  if (window.innerWidth < 768 && y > 200) {
    if (y > lastY + 4)       navbar.style.transform = 'translateY(-100%)';
    else if (y < lastY - 4)  navbar.style.transform = 'translateY(0)';
  } else {
    navbar.style.transform = 'translateY(0)';
  }
  lastY   = y;
  ticking = false;
}

window.addEventListener('scroll', () => {
  if (!ticking) { requestAnimationFrame(handleNavVisibility); ticking = true; }
}, { passive: true });

navbar.style.transition = 'transform 0.35s cubic-bezier(0.4,0,0.2,1), background 0.35s ease, box-shadow 0.35s ease';

/* ─── 12. TECH TAG RIPPLE ───────────────────────────────────────────────── */
function initTechTagRipple() {
  /* inject keyframe once */
  const style = document.createElement('style');
  style.textContent = '@keyframes rippleAnim { to { transform: scale(2.8); opacity: 0; } }';
  document.head.appendChild(style);

  document.querySelectorAll('.tech-tag').forEach(tag => {
    tag.style.position = 'relative';
    tag.style.overflow = 'hidden';
    tag.addEventListener('click', e => {
      const rect   = tag.getBoundingClientRect();
      const size   = Math.max(rect.width, rect.height);
      const ripple = document.createElement('span');
      Object.assign(ripple.style, {
        position: 'absolute', borderRadius: '50%',
        width: size + 'px', height: size + 'px',
        left: (e.clientX - rect.left - size / 2) + 'px',
        top:  (e.clientY - rect.top  - size / 2) + 'px',
        background: 'rgba(192,57,43,0.28)', transform: 'scale(0)',
        animation: 'rippleAnim 0.5s ease-out forwards',
        pointerEvents: 'none',
      });
      tag.appendChild(ripple);
      setTimeout(() => ripple.remove(), 550);
    });
  });
}

/* ─── 13. RESULT COUNTER ANIMATION ─────────────────────────────────────── */
function initResultCounters() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        const el   = entry.target;
        const text = el.textContent.trim();
        /* Only animate pure numbers */
        const num  = parseFloat(text);
        if (isNaN(num)) return;
        const start    = performance.now();
        const duration = 1300;
        const suffix   = text.replace(String(num), '');
        const update   = (now) => {
          const p = Math.min((now - start) / duration, 1);
          const v = 1 - Math.pow(1 - p, 3); // ease-out cubic
          el.textContent = Math.round(num * v) + suffix;
          if (p < 1) requestAnimationFrame(update);
          else        el.textContent = text;
        };
        requestAnimationFrame(update);
      });
    },
    { threshold: 0.6 }
  );
  document.querySelectorAll('.result-val').forEach(el => observer.observe(el));
}
/* ─── Rapport PDF fallback (mobile) ─────────────────────────────────────── */
function initRapportPdfFallback() {
  const fallback = document.getElementById('rapportFallback');
  const iframe   = fallback ? fallback.previousElementSibling : null;
  if (!iframe || !fallback) return;

  if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
    iframe.style.display = 'none';
    fallback.classList.add('visible');
  }
}
/* ─── INIT ──────────────────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initRevealObserver();
  initGallery();
  initVideo();
  initPdfFallback();
  initSmoothScroll();
  initCursorGlow();
  initScrollProgress();
  initTechTagRipple();
  initResultCounters();
  onScroll(); // run once on load
  initRapportPdfFallback();
});
