/* ================================================
   FUTURISTIC PORTFOLIO — script.js
   Vanilla JavaScript — No External Libraries
   ================================================ */

'use strict';

/* ============================================================
   UTILITY
   ============================================================ */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

/* Detect reduced-motion preference */
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Detect touch device */
const isTouchDevice = () => window.matchMedia('(hover: none)').matches;

/* ============================================================
   LOADER
   ============================================================ */
function initLoader() {
  const loader = $('.loader');
  if (!loader) return;

  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('hidden');
      document.body.style.overflow = '';
    }, 600);
  });

  document.body.style.overflow = 'hidden';
}

/* ============================================================
   CUSTOM CURSOR
   ============================================================ */
function initCursor() {
  if (isTouchDevice() || prefersReducedMotion) return;

  const dot = $('.cursor-dot');
  const ring = $('.cursor-ring');
  if (!dot || !ring) return;

  let mouseX = 0, mouseY = 0;
  let ringX = 0, ringY = 0;
  let raf;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.left = mouseX + 'px';
    dot.style.top = mouseY + 'px';
  });

  function animateRing() {
    const ease = 0.12;
    ringX += (mouseX - ringX) * ease;
    ringY += (mouseY - ringY) * ease;
    ring.style.left = ringX + 'px';
    ring.style.top = ringY + 'px';
    raf = requestAnimationFrame(animateRing);
  }
  animateRing();

  /* Hover state on interactive elements */
  const interactives = $$('a, button, [data-tilt], .skill-card, .project-card, .social-btn');
  interactives.forEach(el => {
    el.addEventListener('mouseenter', () => {
      dot.classList.add('hover');
      ring.classList.add('hover');
    });
    el.addEventListener('mouseleave', () => {
      dot.classList.remove('hover');
      ring.classList.remove('hover');
    });
  });
}

/* ============================================================
   MOUSE GLOW EFFECT
   ============================================================ */
function initMouseGlow() {
  if (isTouchDevice() || prefersReducedMotion) return;

  const glow = $('.mouse-glow');
  if (!glow) return;

  let rafId;
  let targetX = 0, targetY = 0;
  let currentX = 0, currentY = 0;

  document.addEventListener('mousemove', (e) => {
    targetX = e.clientX;
    targetY = e.clientY;
  });

  function animate() {
    const ease = 0.08;
    currentX += (targetX - currentX) * ease;
    currentY += (targetY - currentY) * ease;
    glow.style.left = currentX + 'px';
    glow.style.top = currentY + 'px';
    rafId = requestAnimationFrame(animate);
  }
  animate();
}

/* ============================================================
   PARTICLE CANVAS
   ============================================================ */
function initParticles() {
  const canvas = $('#particleCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let particles = [];
  let animId;
  let W, H;

  const CONFIG = {
    count: prefersReducedMotion ? 0 : 55,
    colors: ['rgba(59,130,246,', 'rgba(139,92,246,', 'rgba(6,182,212,', 'rgba(248,250,252,'],
    minSize: 0.8,
    maxSize: 2.5,
    minSpeed: 0.15,
    maxSpeed: 0.55,
    minOpacity: 0.15,
    maxOpacity: 0.55,
    connectDist: 120,
    connectOpacity: 0.06,
  };

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  class Particle {
    constructor() { this.reset(true); }

    reset(initial = false) {
      this.x = Math.random() * W;
      this.y = initial ? Math.random() * H : H + 10;
      this.r = CONFIG.minSize + Math.random() * (CONFIG.maxSize - CONFIG.minSize);
      this.speed = CONFIG.minSpeed + Math.random() * (CONFIG.maxSpeed - CONFIG.minSpeed);
      this.vx = (Math.random() - 0.5) * 0.3;
      this.vy = -(this.speed);
      this.color = CONFIG.colors[Math.floor(Math.random() * CONFIG.colors.length)];
      this.opacity = CONFIG.minOpacity + Math.random() * (CONFIG.maxOpacity - CONFIG.minOpacity);
      this.life = 0;
      this.maxLife = 200 + Math.random() * 300;
      this.twinkle = Math.random() * Math.PI * 2;
      this.twinkleSpeed = 0.02 + Math.random() * 0.03;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.life++;
      this.twinkle += this.twinkleSpeed;
      this.vx += (Math.random() - 0.5) * 0.01;
      if (this.y < -10 || this.life > this.maxLife) this.reset();
    }

    draw() {
      const alpha = this.opacity * (0.7 + 0.3 * Math.sin(this.twinkle));
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = this.color + alpha + ')';
      ctx.fill();
    }
  }

  function init() {
    resize();
    particles = [];
    for (let i = 0; i < CONFIG.count; i++) {
      particles.push(new Particle());
    }
  }

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < CONFIG.connectDist) {
          const alpha = CONFIG.connectOpacity * (1 - dist / CONFIG.connectDist);
          ctx.beginPath();
          ctx.strokeStyle = `rgba(59,130,246,${alpha})`;
          ctx.lineWidth = 0.5;
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);
    drawConnections();
    particles.forEach(p => { p.update(); p.draw(); });
    animId = requestAnimationFrame(loop);
  }

  init();
  loop();

  window.addEventListener('resize', () => {
    cancelAnimationFrame(animId);
    init();
    loop();
  });
}

/* ============================================================
   TYPING ANIMATION
   ============================================================ */
function initTyping() {
  const el = $('.typing-text');
  if (!el) return;

  const phrases = ['Software Developer', 'AI/ML Enthusiast', 'Python Developer', 'Problem Solver'];
  let phraseIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let timeout;

  const SPEED_TYPE = 90;
  const SPEED_DELETE = 50;
  const PAUSE_AFTER_TYPE = 1800;
  const PAUSE_AFTER_DELETE = 300;

  if (prefersReducedMotion) {
    el.textContent = phrases[0];
    return;
  }

  function type() {
    const phrase = phrases[phraseIndex];
    if (isDeleting) {
      el.textContent = phrase.substring(0, charIndex - 1);
      charIndex--;
    } else {
      el.textContent = phrase.substring(0, charIndex + 1);
      charIndex++;
    }

    let delay = isDeleting ? SPEED_DELETE : SPEED_TYPE;

    if (!isDeleting && charIndex === phrase.length) {
      delay = PAUSE_AFTER_TYPE;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      delay = PAUSE_AFTER_DELETE;
    }

    timeout = setTimeout(type, delay);
  }

  setTimeout(type, 1200);
}

/* ============================================================
   NAVBAR BEHAVIOR
   ============================================================ */
function initNavbar() {
  const navbar = $('.navbar');
  const hamburger = $('.hamburger');
  const mobileNav = $('.mobile-nav');
  const navLinks = $$('.nav-links a, .mobile-nav a');

  if (!navbar) return;

  /* Scroll class */
  function onScroll() {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    /* Active section highlight */
    const sections = $$('section[id]');
    let current = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 100;
      if (window.scrollY >= sectionTop) {
        current = section.getAttribute('id');
      }
    });

    $$('.nav-links a').forEach(a => {
      a.classList.remove('active');
      if (a.getAttribute('href') === `#${current}`) {
        a.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Hamburger toggle */
  if (hamburger && mobileNav) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      mobileNav.classList.toggle('open');
    });
  }

  /* Close mobile nav on link click */
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      hamburger?.classList.remove('active');
      mobileNav?.classList.remove('open');
    });
  });

  /* Smooth scroll */
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href');
      if (href === '#') return;
      const target = $(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
}

/* ============================================================
   SCROLL REVEAL (IntersectionObserver)
   ============================================================ */
function initScrollReveal() {
  const elements = $$('.scroll-reveal');
  if (!elements.length) return;

  if (prefersReducedMotion) {
    elements.forEach(el => el.classList.add('revealed'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = parseInt(entry.target.dataset.delay || 0);
        setTimeout(() => {
          entry.target.classList.add('revealed');
        }, delay);
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -60px 0px',
  });

  elements.forEach(el => observer.observe(el));
}

/* ============================================================
   3D CARD TILT
   ============================================================ */
function initTiltEffect() {
  if (isTouchDevice() || prefersReducedMotion) return;

  const cards = $$('[data-tilt]');

  cards.forEach(card => {
    const MAX_TILT = parseFloat(card.dataset.tiltMax || 10);
    const SCALE = parseFloat(card.dataset.tiltScale || 1.03);
    let rect, rafId;
    let active = false;

    card.addEventListener('mouseenter', (e) => {
      rect = card.getBoundingClientRect();
      active = true;
      card.style.transition = 'none';
    });

    card.addEventListener('mousemove', (e) => {
      if (!active) return;
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const tiltX = clamp(((y - centerY) / centerY) * -MAX_TILT, -MAX_TILT, MAX_TILT);
        const tiltY = clamp(((x - centerX) / centerX) * MAX_TILT, -MAX_TILT, MAX_TILT);
        card.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(${SCALE})`;
      });
    });

    card.addEventListener('mouseleave', () => {
      active = false;
      cancelAnimationFrame(rafId);
      card.style.transition = 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)';
    });
  });
}

/* ============================================================
   BUTTON RIPPLE EFFECT
   ============================================================ */
function initRipple() {
  $$('.btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
      const rect = this.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const size = Math.max(rect.width, rect.height) * 2;

      const ripple = document.createElement('span');
      ripple.classList.add('ripple');
      ripple.style.cssText = `
        width: ${size}px;
        height: ${size}px;
        left: ${x - size / 2}px;
        top: ${y - size / 2}px;
      `;
      this.appendChild(ripple);
      setTimeout(() => ripple.remove(), 700);
    });
  });
}

/* ============================================================
   BACK TO TOP
   ============================================================ */
function initBackToTop() {
  const btn = $('.back-to-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 500) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ============================================================
   SCROLL INDICATOR
   ============================================================ */
function initScrollIndicator() {
  const indicator = $('.scroll-indicator');
  if (!indicator) return;

  indicator.addEventListener('click', () => {
    const about = $('#about');
    if (about) about.scrollIntoView({ behavior: 'smooth' });
  });

  window.addEventListener('scroll', () => {
    if (window.scrollY > 100) {
      indicator.style.opacity = '0';
    } else {
      indicator.style.opacity = '';
    }
  }, { passive: true });
}

/* ============================================================
   STAT COUNTER ANIMATION
   ============================================================ */
function initCounters() {
  const counters = $$('.stat-number[data-target]');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(counter => observer.observe(counter));
}

function animateCounter(el) {
  if (prefersReducedMotion) {
    el.textContent = el.dataset.target;
    return;
  }

  const target = el.dataset.target;
  const isNumeric = !isNaN(parseInt(target));
  if (!isNumeric) { el.textContent = target; return; }

  const end = parseInt(target);
  const suffix = target.replace(/[0-9]/g, '');
  const duration = 1500;
  const start = performance.now();

  function update(timestamp) {
    const progress = Math.min((timestamp - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(eased * end) + suffix;
    if (progress < 1) requestAnimationFrame(update);
  }

  requestAnimationFrame(update);
}

/* ============================================================
   MAGNETIC BUTTON EFFECT
   ============================================================ */
function initMagnetic() {
  if (isTouchDevice() || prefersReducedMotion) return;

  $$('.btn-primary').forEach(btn => {
    let rect;

    btn.addEventListener('mouseenter', () => {
      rect = btn.getBoundingClientRect();
    });

    btn.addEventListener('mousemove', (e) => {
      if (!rect) return;
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      const strength = 0.35;
      btn.style.transform = `translate(${x * strength}px, ${y * strength}px) scale(1.05)`;
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.transition = 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)';
      btn.style.transform = '';
      setTimeout(() => { btn.style.transition = ''; }, 400);
    });
  });
}

/* ============================================================
   NAVBAR LOGO CLICK
   ============================================================ */
function initLogoClick() {
  const logo = $('.nav-logo');
  if (logo) {
    logo.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

/* ============================================================
   STAGGER DELAYS FOR CARDS (auto-assign)
   ============================================================ */
function assignStaggerDelays() {
  const groups = [
    '.projects-grid .project-card',
    '.skills-grid .skill-category',
    '.stats-grid .stat-card',
    '.contact-info .contact-item',
  ];

  groups.forEach(selector => {
    $$(selector).forEach((el, i) => {
      if (!el.dataset.delay) {
        el.dataset.delay = i * 120;
      }
    });
  });
}

/* ============================================================
   SECTION HEADING ANIMATION
   ============================================================ */
function initHeadingAnimations() {
  $$('.section-title').forEach(el => {
    el.classList.add('scroll-reveal');
  });
  $$('.section-tag').forEach(el => {
    el.classList.add('scroll-reveal');
  });
}

/* ============================================================
   HOVER GLOW ON NAV LINKS (desktop mouse trail effect)
   ============================================================ */
function initNavHoverEffect() {
  const nav = $('.nav-links');
  if (!nav || isTouchDevice()) return;

  const indicator = document.createElement('div');
  indicator.style.cssText = `
    position: absolute;
    border-radius: 8px;
    background: rgba(59,130,246,0.12);
    pointer-events: none;
    transition: all 0.2s ease;
    z-index: 0;
  `;
  nav.style.position = 'relative';
  nav.appendChild(indicator);

  $$('.nav-links a').forEach(link => {
    link.addEventListener('mouseenter', () => {
      const rect = link.getBoundingClientRect();
      const navRect = nav.getBoundingClientRect();
      indicator.style.width = rect.width + 'px';
      indicator.style.height = rect.height + 'px';
      indicator.style.left = (rect.left - navRect.left) + 'px';
      indicator.style.top = (rect.top - navRect.top) + 'px';
      indicator.style.opacity = '1';
    });
    link.addEventListener('mouseleave', () => {
      indicator.style.opacity = '0';
    });
  });
}

/* ============================================================
   ACTIVE SECTION HIGHLIGHT IN NAV
   ============================================================ */
function updateActiveNav() {
  const sections = $$('section[id]');

  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - 120) {
        current = sec.id;
      }
    });
    $$('.nav-links a, .mobile-nav a').forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === `#${current}`);
    });
  }, { passive: true });
}

/* ============================================================
   PERFORMANCE: PAUSE ANIMATIONS WHEN TAB IS HIDDEN
   ============================================================ */
function initVisibilityOptimization() {
  document.addEventListener('visibilitychange', () => {
    const canvas = $('#particleCanvas');
    if (!canvas) return;
    canvas.style.opacity = document.hidden ? '0' : '';
  });
}

/* ============================================================
   TECH BADGE HOVER SOUND (visual only — no audio)
   ============================================================ */
function initTechBadgeEffects() {
  $$('.tech-badge').forEach((badge, i) => {
    badge.addEventListener('mouseenter', function() {
      this.style.transform = 'scale(1.15) translateY(-4px)';
      this.style.boxShadow = '0 0 25px rgba(59,130,246,0.4)';
      this.style.transition = 'all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)';
    });
    badge.addEventListener('mouseleave', function() {
      this.style.transform = '';
      this.style.boxShadow = '';
    });
  });
}

/* ============================================================
   INIT ALL
   ============================================================ */
function init() {
  initLoader();
  initCursor();
  initMouseGlow();
  initParticles();
  initTyping();
  initNavbar();
  initLogoClick();
  initNavHoverEffect();
  updateActiveNav();
  assignStaggerDelays();
  initHeadingAnimations();
  initScrollReveal();
  initTiltEffect();
  initRipple();
  initBackToTop();
  initScrollIndicator();
  initCounters();
  initMagnetic();
  initTechBadgeEffects();
  initVisibilityOptimization();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
