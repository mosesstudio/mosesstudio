/* AR Construction Birmingham — interactions
   Principles: every animation earns its place; nothing blocks input;
   all effects degrade gracefully and respect prefers-reduced-motion. */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Header: shrink on scroll, hide on scroll-down ---------- */
  var hdr = $('.hdr');
  if (hdr) {
    var last = 0, ticking = false;
    var onScroll = function () {
      var y = window.pageYOffset;
      hdr.classList.toggle('is-stuck', y > 24);
      if (!$('.drawer.is-open')) {
        hdr.classList.toggle('is-hidden', y > 520 && y > last + 4);
      }
      last = y;
      ticking = false;
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
    }, { passive: true });
    onScroll();
  }

  /* ---------- Scroll progress ---------- */
  var bar = $('.progress');
  if (bar) {
    var raf = false;
    var draw = function () {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(window.pageYOffset / h, 1) : 0) + ')';
      raf = false;
    };
    window.addEventListener('scroll', function () {
      if (!raf) { raf = true; window.requestAnimationFrame(draw); }
    }, { passive: true });
    draw();
  }

  /* ---------- Mobile drawer ---------- */
  var burger = $('.burger'), drawer = $('.drawer');
  if (burger && drawer) {
    var links = $$('.drawer__nav a', drawer);
    links.forEach(function (a, i) { a.style.setProperty('--d', (0.12 + i * 0.055) + 's'); });

    var setOpen = function (open) {
      burger.setAttribute('aria-expanded', String(open));
      drawer.classList.toggle('is-open', open);
      document.body.classList.toggle('no-scroll', open);
      if (open) { hdr && hdr.classList.remove('is-hidden'); }
    };
    burger.addEventListener('click', function () {
      setOpen(burger.getAttribute('aria-expanded') !== 'true');
    });
    $$('.drawer a').forEach(function (a) {
      a.addEventListener('click', function () { setOpen(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) { setOpen(false); burger.focus(); }
    });
  }

  /* ---------- Scroll reveals ---------- */
  var rv = $$('[data-rv], .figure, .proc__step, .reveal-line');
  if (rv.length) {
    if (!('IntersectionObserver' in window) || reduced) {
      rv.forEach(function (el) { el.classList.add('is-in'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
      rv.forEach(function (el) { io.observe(el); });
    }
  }

  /* stagger children marked with data-rv-group */
  $$('[data-rv-group]').forEach(function (g) {
    var step = parseFloat(g.getAttribute('data-rv-group')) || 0.08;
    $$('[data-rv]', g).forEach(function (el, i) { el.style.setProperty('--rvd', (i * step) + 's'); });
  });

  /* ---------- Animated counters ---------- */
  var nums = $$('[data-count]');
  if (nums.length) {
    var run = function (el) {
      var target = parseFloat(el.getAttribute('data-count'));
      var dec = (el.getAttribute('data-dec') | 0);
      if (reduced) { el.textContent = target.toFixed(dec); return; }
      var t0 = null, dur = 1400;
      var tick = function (t) {
        if (t0 === null) t0 = t;
        var p = Math.min((t - t0) / dur, 1);
        var e = 1 - Math.pow(1 - p, 3);
        el.textContent = (target * e).toFixed(dec);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    if (!('IntersectionObserver' in window)) { nums.forEach(run); }
    else {
      var cio = new IntersectionObserver(function (en) {
        en.forEach(function (e) { if (e.isIntersecting) { run(e.target); cio.unobserve(e.target); } });
      }, { threshold: 0.6 });
      nums.forEach(function (n) { cio.observe(n); });
    }
  }

  /* ---------- Hero parallax (transform only, rAF-throttled) ---------- */
  var pmedia = $('.hero__media');
  if (pmedia && !reduced && window.matchMedia('(min-width: 48rem)').matches) {
    var pRaf = false;
    var move = function () {
      var y = window.pageYOffset;
      if (y < window.innerHeight * 1.2) {
        pmedia.style.transform = 'translate3d(0,' + (y * 0.16).toFixed(2) + 'px,0)';
      }
      pRaf = false;
    };
    window.addEventListener('scroll', function () {
      if (!pRaf) { pRaf = true; requestAnimationFrame(move); }
    }, { passive: true });
  }

  /* ---------- Services: cursor-follow preview ---------- */
  var peek = $('.svc__peek');
  if (peek && window.matchMedia('(hover: hover) and (min-width: 60rem)').matches && !reduced) {
    var pimg = $('img', peek), tx = 0, ty = 0, cx = 0, cy = 0, on = false, loop = null;
    var animate = function () {
      cx += (tx - cx) * 0.14;
      cy += (ty - cy) * 0.14;
      peek.style.transform = 'translate(' + cx + 'px,' + cy + 'px) translate(-50%,-50%) scale(' + (on ? 1 : 0.94) + ')';
      loop = requestAnimationFrame(animate);
    };
    $$('.svc__row').forEach(function (row) {
      row.addEventListener('mouseenter', function () {
        var src = row.getAttribute('data-peek');
        if (src) pimg.src = src;
        on = true; peek.classList.add('is-on');
        if (!loop) { cx = tx; cy = ty; animate(); }
      });
      row.addEventListener('mouseleave', function () {
        on = false; peek.classList.remove('is-on');
      });
    });
    var list = $('.svc__list');
    if (list) {
      list.addEventListener('mousemove', function (e) { tx = e.clientX; ty = e.clientY; }, { passive: true });
      list.addEventListener('mouseleave', function () {
        on = false; peek.classList.remove('is-on');
        if (loop) { cancelAnimationFrame(loop); loop = null; }
      });
    }
  }

  /* ---------- FAQ accordion ---------- */
  $$('.faq__q').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq__item');
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      item.classList.toggle('is-open', !open);
    });
  });

  /* ---------- Contact form: client-side validation only ---------- */
  var form = $('#enquiry');
  if (form) {
    var fail = function (field, msg) {
      field.classList.add('is-bad');
      var e = $('.err', field); if (e) e.textContent = msg;
    };
    var clear = function (field) {
      field.classList.remove('is-bad');
      var e = $('.err', field); if (e) e.textContent = '';
    };
    $$('.field input, .field textarea, .field select', form).forEach(function (i) {
      i.addEventListener('input', function () { clear(i.closest('.field')); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      $$('[data-required]', form).forEach(function (input) {
        var field = input.closest('.field');
        var v = (input.value || '').trim();
        clear(field);
        if (!v) { fail(field, 'Please complete this field.'); ok = false; return; }
        if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
          fail(field, 'Please enter a valid email address.'); ok = false;
        }
        if (input.type === 'tel' && v.replace(/[^\d]/g, '').length < 9) {
          fail(field, 'Please enter a contactable phone number.'); ok = false;
        }
      });
      if (!ok) { var bad = $('.is-bad input, .is-bad textarea, .is-bad select', form); bad && bad.focus(); return; }
      var note = $('#formOk');
      if (note) {
        note.classList.add('is-on');
        note.setAttribute('tabindex', '-1');
        note.focus();
      }
      form.reset();
    });
  }

  /* ---------- Current year ---------- */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Local time in Birmingham ----------
     The only opening detail published by the business is that the line
     opens at 9am, so we show local time rather than asserting a schedule. */
  var clock = $('[data-localtime]');
  if (clock) {
    var paint = function () {
      try {
        clock.textContent = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Europe/London', hour: '2-digit', minute: '2-digit', hour12: false
        }).format(new Date());
      } catch (err) { /* leave fallback text */ }
    };
    paint();
    setInterval(paint, 30000);
  }
})();
