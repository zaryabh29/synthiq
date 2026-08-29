/* ==========================================================================
   SynthIQ — behaviour
   --------------------------------------------------------------------------
   No dependencies, no build step. Everything here is progressive: with JS
   disabled the page still reads, the FAQ answers stay open, and the form
   falls back to native browser validation.

   CONTENTS
     01  Helpers
     02  Sticky header
     03  Scroll rail (spine progress)
     04  Scroll reveal
     05  Active nav link
     06  Mobile nav
     07  FAQ accordion
     08  Count-up figures
     09  Contact form
     10  Footer year
   ========================================================================== */

(function () {
  'use strict';

  /* 01  HELPERS =========================================================== */

  var $  = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* Coalesce scroll work into one frame. Scroll fires far more often than the
     screen repaints, so without this we do the same layout maths 5× per frame. */
  function onFrame(fn) {
    var queued = false;
    return function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () { queued = false; fn(); });
    };
  }

  /* 02  STICKY HEADER ===================================================== */

  var header = $('#header');

  /* 03  SCROLL RAIL ======================================================= */

  var rail = $('#rail');

  var onScroll = onFrame(function () {
    var y = window.scrollY || document.documentElement.scrollTop;

    if (header) header.classList.toggle('is-stuck', y > 12);

    if (rail) {
      var scrollable = document.documentElement.scrollHeight - window.innerHeight;
      var pct = scrollable > 0 ? Math.min(100, (y / scrollable) * 100) : 0;
      rail.style.setProperty('--rail-progress', pct.toFixed(2) + '%');
    }
  });

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  /* 04  SCROLL REVEAL ===================================================== */

  var revealables = $$('.reveal');

  if (!('IntersectionObserver' in window) || reduceMotion.matches) {
    // No observer, or the visitor asked for less motion: show everything now.
    revealables.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        revealObserver.unobserve(entry.target); // reveal once, then stop watching
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });

    revealables.forEach(function (el) { revealObserver.observe(el); });
  }

  /* 05  ACTIVE NAV LINK =================================================== */

  var navLinks = $$('.nav-link');
  var sectionsById = {};

  navLinks.forEach(function (link) {
    var id = link.getAttribute('href');
    if (!id || id.charAt(0) !== '#' || id === '#') return;
    var section = document.getElementById(id.slice(1));
    if (section) sectionsById[id.slice(1)] = link;
  });

  if ('IntersectionObserver' in window) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var link = sectionsById[entry.target.id];
        if (!link) return;
        if (entry.isIntersecting) {
          navLinks.forEach(function (l) { l.classList.remove('is-active'); });
          link.classList.add('is-active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    Object.keys(sectionsById).forEach(function (id) {
      navObserver.observe(document.getElementById(id));
    });
  }

  /* 06  MOBILE NAV ======================================================== */

  var navToggle = $('#navToggle');
  var nav = $('#nav');

  function setNav(open) {
    if (!nav || !navToggle) return;
    nav.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  if (navToggle && nav) {
    navToggle.addEventListener('click', function () {
      setNav(navToggle.getAttribute('aria-expanded') !== 'true');
    });

    // Tapping a link should navigate and close, not leave the panel covering it.
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setNav(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || navToggle.getAttribute('aria-expanded') !== 'true') return;
      setNav(false);
      navToggle.focus();
    });

    document.addEventListener('click', function (e) {
      if (navToggle.getAttribute('aria-expanded') !== 'true') return;
      if (e.target.closest('#nav') || e.target.closest('#navToggle')) return;
      setNav(false);
    });

    // Leaving mobile width with the panel open would strand it open on desktop.
    window.matchMedia('(min-width: 1001px)').addEventListener('change', function (e) {
      if (e.matches) setNav(false);
    });
  }

  /* 07  FAQ ACCORDION ===================================================== */

  /* One answer open at a time. The panel height is animated in CSS via
     grid-template-rows, so nothing here touches layout values. */
  $$('.qa-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var isOpen = btn.getAttribute('aria-expanded') === 'true';

      $$('.qa-btn').forEach(function (other) {
        other.setAttribute('aria-expanded', 'false');
      });

      btn.setAttribute('aria-expanded', String(!isOpen));
    });
  });

  /* 08  COUNT-UP FIGURES ================================================== */

  /* Animates the spec readout from zero the first time it scrolls into view.
     The final value is already in the markup, so this only ever makes an
     already-correct number livelier. */
  function countUp(el) {
    var target = parseFloat(el.getAttribute('data-count-to'));
    var suffix = el.getAttribute('data-count-suffix') || '';
    if (isNaN(target)) return;

    var duration = 1300;
    var start = null;

    function step(now) {
      if (start === null) start = now;
      var t = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - t, 3); // ease-out cubic
      el.textContent = Math.round(target * eased) + suffix;
      if (t < 1) requestAnimationFrame(step);
    }

    requestAnimationFrame(step);
  }

  var counters = $$('[data-count-to]');

  if (counters.length && 'IntersectionObserver' in window && !reduceMotion.matches) {
    var countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        countUp(entry.target);
        countObserver.unobserve(entry.target);
      });
    }, { threshold: 0.6 });

    counters.forEach(function (el) { countObserver.observe(el); });
  }

  /* 09  CONTACT FORM ====================================================== */

  var form = $('#briefForm');

  if (form) {
    var messages = {
      name:    'Please tell us your name.',
      email:   'We need a valid email to reply to.',
      service: 'Pick the closest match — you can change it later.',
      message: 'A sentence or two is plenty to start.'
    };

    function fieldError(field) {
      return $('[data-error-for="' + field.id + '"]', form);
    }

    function showError(field, text) {
      var slot = fieldError(field);
      if (slot) slot.textContent = text;
      field.setAttribute('aria-invalid', 'true');
    }

    function clearError(field) {
      var slot = fieldError(field);
      if (slot) slot.textContent = '';
      field.removeAttribute('aria-invalid');
    }

    function validate(field) {
      if (!field.hasAttribute('required')) return true;

      var value = (field.value || '').trim();

      if (!value) {
        showError(field, messages[field.name] || 'This one is required.');
        return false;
      }

      // Deliberately loose: the only reliable test of an address is sending to it.
      if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
        showError(field, messages.email);
        return false;
      }

      clearError(field);
      return true;
    }

    var fields = $$('.input', form);

    fields.forEach(function (field) {
      field.addEventListener('blur', function () { validate(field); });
      field.addEventListener('input', function () {
        if (field.getAttribute('aria-invalid') === 'true') validate(field);
      });
      field.addEventListener('change', function () {
        if (field.tagName === 'SELECT') validate(field);
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var firstBad = null;

      fields.forEach(function (field) {
        if (!validate(field) && !firstBad) firstBad = field;
      });

      if (firstBad) {
        firstBad.focus();
        return;
      }

      const formData = new FormData(form);

      // We are adding the Web3Forms/Formspree fetch call here.
      // IMPORTANT: Replace 'YOUR_FORMSPREE_ID' with the Form ID you get from Formspree.io!
      fetch('https://formspree.io/f/mjyvkebg', {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: formData
      })
        .then(function (r) { 
          if (!r.ok) throw new Error(r.statusText); 
        })
        .then(function () { 
          form.classList.add('is-sent'); 
          
          // Move focus to the confirmation so screen readers announce the change.
          var done = $('.form-done', form);
          if (done) {
            done.setAttribute('tabindex', '-1');
            done.focus();
          }
        })
        .catch(function (error) {
          console.error('Form submission failed:', error);
          // Surface a real failure rather than a false success by opening default mail client.
          window.location.href = 'mailto:synthiq.hello@gmail.com';
        });
    });
  }

  /* 10  FOOTER YEAR ======================================================= */

  var year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());

})();
