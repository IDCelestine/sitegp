// script.js — interactions, theme toggle, form validation, reveal on scroll
(() => {
  // DOM helpers
  const $ = sel => document.querySelector(sel);
  const $$ = sel => Array.from(document.querySelectorAll(sel));

  // Elements
  const navToggle = $('#navToggle');
  const navMenu = $('#navMenu');
  const themeToggle = $('#themeToggle');
  const body = document.documentElement;
  const contactForm = $('#contactForm');
  const formStatus = $('#formStatus');
  const yearEl = $('#year');

  // Init year
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Mobile nav
  navToggle?.addEventListener('click', () => {
    const expanded = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!expanded));
    navMenu.classList.toggle('show');
  });

  // Close nav on link click (mobile)
  $$('#navMenu a').forEach(a => a.addEventListener('click', () => {
    navMenu.classList.remove('show');
    navToggle?.setAttribute('aria-expanded','false');
  }));

  // Smooth scroll for internal links
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (href === '#' || href === '#!') return;
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({behavior:'smooth',block:'start'});
      history.replaceState(null, '', href);
    }
  });

  // Theme toggle (persist)
  const THEME_KEY = 'nova-theme';
  const current = localStorage.getItem(THEME_KEY) || (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  if (current === 'light') body.classList.add('light'), themeToggle && (themeToggle.textContent = 'Light');
  else body.classList.remove('light'), themeToggle && (themeToggle.textContent = 'Dark');

  themeToggle?.addEventListener('click', () => {
    const isLight = body.classList.toggle('light');
    localStorage.setItem(THEME_KEY, isLight ? 'light' : 'dark');
    themeToggle.setAttribute('aria-pressed', String(isLight));
    themeToggle.textContent = isLight ? 'Light' : 'Dark';
  });

  // Simple Reveal on scroll using IntersectionObserver
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          obs.unobserve(entry.target);
        }
      });
    }, {threshold: 0.12});
    revealEls.forEach(el => obs.observe(el));
  } else {
    // fallback
    revealEls.forEach(el => el.classList.add('revealed'));
  }

  // Simple form validation and fake submit
  contactForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fields = ['name','email','message'];
    let valid = true;

    fields.forEach(name => {
      const el = contactForm.querySelector(`[name="${name}"]`);
      const errorSpan = el.nextElementSibling;
      errorSpan.textContent = '';
      if (!el.checkValidity()) {
        valid = false;
        if (el.validity.valueMissing) {
          errorSpan.textContent = 'This field is required.';
        } else if (el.validity.typeMismatch) {
          errorSpan.textContent = 'Please enter a valid value.';
        } else if (el.validity.tooShort) {
          errorSpan.textContent = `Please lengthen this to ${el.minLength} characters.`;
        } else {
          errorSpan.textContent = 'Invalid value.';
        }
      }
    });

    if (!valid) {
      formStatus.textContent = 'Please correct the errors above.';
      formStatus.style.color = '#ffb4b4';
      return;
    }

    // Simulate submit (no backend) — replace with fetch() to a real endpoint
    formStatus.textContent = 'Sending…';
    formStatus.style.color = '';

    setTimeout(() => {
      formStatus.textContent = 'Thanks! Your message has been sent.';
      formStatus.style.color = 'var(--accent)';
      contactForm.reset();
    }, 900);
  });

  // Accessibility: allow Escape to close menus/modals
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (navMenu.classList.contains('show')) {
        navMenu.classList.remove('show');
        navToggle?.setAttribute('aria-expanded','false');
      }
    }
  });

})();
