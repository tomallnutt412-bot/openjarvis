/* ==========================================================================
   Avus Removals — site behaviour
   Small, dependency-free. Everything degrades gracefully without JS:
   links still work, FAQ uses native <details>, and the form still posts.
   ========================================================================== */
(function () {
  'use strict';

  var PHONE_HTML = '<a href="tel:+442392502955">023 9250 2955</a>';

  /* ---------- Sticky header shadow on scroll ---------- */
  var header = document.querySelector('.site-header');
  function onScroll() {
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile navigation ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('main-nav');

  function setNav(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('is-open', open);
  }
  toggle.addEventListener('click', function () {
    setNav(toggle.getAttribute('aria-expanded') !== 'true');
  });
  // Close the menu after choosing a link, or on Escape
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) setNav(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setNav(false);
  });

  /* ---------- Scroll-reveal (staggered within each group) ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        // Stagger siblings that enter together (e.g. cards in a grid)
        var siblings = Array.prototype.filter.call(el.parentElement.children, function (c) {
          return c.classList.contains('reveal');
        });
        var index = Math.max(0, siblings.indexOf(el));
        el.style.transitionDelay = Math.min(index * 70, 350) + 'ms';
        el.classList.add('is-visible');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- FAQ: keep only one answer open at a time ---------- */
  var faqItems = document.querySelectorAll('.faq-list details');
  faqItems.forEach(function (item) {
    item.addEventListener('toggle', function () {
      if (!item.open) return;
      faqItems.forEach(function (other) { if (other !== item) other.open = false; });
    });
  });

  /* ---------- Pre-select move type from service cards ---------- */
  var typeSelect = document.getElementById('f-type');
  document.querySelectorAll('[data-move-type]').forEach(function (link) {
    link.addEventListener('click', function () {
      typeSelect.value = link.getAttribute('data-move-type');
    });
  });

  /* ---------- Date field: don't allow dates in the past ---------- */
  var dateInput = document.getElementById('f-date');
  if (dateInput) {
    var today = new Date();
    today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
    dateInput.min = today.toISOString().slice(0, 10);
  }

  /* ---------- Quote form: validation + submission ---------- */
  var form = document.getElementById('quote-form');
  var statusEl = form.querySelector('.form-status');
  var submitBtn = form.querySelector('button[type="submit"]');

  var messages = {
    name: 'Please tell us your name.',
    phone: 'Please enter a phone number so we can reach you.',
    email: 'Please enter a valid email address.',
    move_type: 'Please choose the type of move.'
  };

  function validateField(input) {
    var field = input.closest('.field');
    var errorEl = field && field.querySelector('.field-error');
    var value = input.value.trim();
    var msg = '';

    if (input.required && !value) msg = messages[input.name] || 'This field is required.';
    else if (input.type === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) msg = messages.email;
    else if (input.type === 'tel' && value && value.replace(/\D/g, '').length < 10) msg = 'Please check your phone number.';

    if (field) field.classList.toggle('has-error', !!msg);
    if (errorEl) errorEl.textContent = msg;
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    return !msg;
  }

  // Validate on blur, and re-check as the user corrects an error
  form.querySelectorAll('[required]').forEach(function (input) {
    input.addEventListener('blur', function () { validateField(input); });
    input.addEventListener('input', function () {
      if (input.closest('.field').classList.contains('has-error')) validateField(input);
    });
  });

  function setStatus(type, html) {
    statusEl.className = 'form-status' + (type ? ' is-' + type : '');
    statusEl.innerHTML = html;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    var firstInvalid = null;
    form.querySelectorAll('[required]').forEach(function (input) {
      if (!validateField(input) && !firstInvalid) firstInvalid = input;
    });
    if (firstInvalid) { firstInvalid.focus(); return; }

    // Spam honeypot filled in? Quietly pretend success.
    if (form.company && form.company.value) { form.reset(); return; }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';
    setStatus('', '');

    /*
     * Where the enquiry is sent:
     *  - If data-endpoint is set on the <form> (e.g. a Formspree URL),
     *    the form posts there as multipart form data.
     *  - Otherwise it posts URL-encoded to "/", which Netlify Forms
     *    captures automatically when the site is hosted on Netlify.
     */
    var endpoint = form.getAttribute('data-endpoint');
    var data = new FormData(form);
    var request = endpoint
      ? fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
      : fetch('/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams(data).toString()
        });

    request
      .then(function (res) {
        if (!res.ok) throw new Error('Request failed: ' + res.status);
        form.reset();
        setStatus('success', 'Thank you — your enquiry has been sent. We’ll be in touch shortly to arrange your free survey.');
      })
      .catch(function () {
        setStatus('error', 'Sorry, something went wrong sending your enquiry. Please call us on ' + PHONE_HTML + ' or <a href="tel:+447776103816">07776 103816</a>.');
      })
      .then(function () {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Send my enquiry';
      });
  });

  /* ---------- Footer year ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
