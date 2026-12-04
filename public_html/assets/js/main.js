/* MH FinEdge Consulting — site interactions (no dependencies) */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.remove('no-js');
  doc.classList.add('js');

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Sticky header shadow + back-to-top ---------- */
  var header = $('.site-header');
  var toTop = $('.fab-top');
  var onScroll = function () {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('is-scrolled', y > 8);
    if (toTop) toTop.classList.toggle('is-visible', y > 600);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    var skip = $('#main'); if (skip) skip.focus({ preventScroll: true });
  });

  /* ---------- Desktop dropdown (click + hover + keyboard) ---------- */
  $$('.has-dd').forEach(function (li) {
    var btn = $('.nav-dd-toggle', li);
    var closeTimer;
    var set = function (open) { li.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', String(open)); };
    btn.addEventListener('click', function (e) { e.preventDefault(); set(!li.classList.contains('is-open')); });
    li.addEventListener('mouseenter', function () { clearTimeout(closeTimer); set(true); });
    li.addEventListener('mouseleave', function () { closeTimer = setTimeout(function () { set(false); }, 160); });
    li.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); btn.focus(); } });
    document.addEventListener('click', function (e) { if (!li.contains(e.target)) set(false); });
    li.addEventListener('focusout', function (e) { if (!li.contains(e.relatedTarget)) set(false); });
  });

  /* ---------- Mobile drawer ---------- */
  var drawer = $('.mobile-nav');
  var openBtn = $('.nav-toggle');
  if (drawer && openBtn) {
    var lastFocus;
    var focusables = function () { return $$('a, button, input', drawer).filter(function (el) { return el.offsetParent !== null; }); };
    var open = function () {
      lastFocus = document.activeElement;
      drawer.classList.add('is-open'); drawer.setAttribute('aria-hidden', 'false');
      document.body.classList.add('nav-open'); openBtn.setAttribute('aria-expanded', 'true');
      setTimeout(function () { var f = $('.mobile-nav__close', drawer); if (f) f.focus(); }, 60);
    };
    var close = function () {
      drawer.classList.remove('is-open'); drawer.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('nav-open'); openBtn.setAttribute('aria-expanded', 'false');
      if (lastFocus) lastFocus.focus();
    };
    openBtn.addEventListener('click', open);
    $$('[data-close-nav]', drawer).forEach(function (el) { el.addEventListener('click', close); });
    drawer.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') {
        var f = focusables(); if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    $$('a', drawer).forEach(function (a) { a.addEventListener('click', function () { if (a.hash && a.pathname === location.pathname) close(); }); });
    $$('.m-sub-toggle', drawer).forEach(function (b) {
      b.addEventListener('click', function () {
        var sub = document.getElementById(b.getAttribute('aria-controls'));
        var isOpen = b.getAttribute('aria-expanded') === 'true';
        b.setAttribute('aria-expanded', String(!isOpen)); sub.classList.toggle('is-open', !isOpen);
      });
    });
    window.addEventListener('resize', function () { if (window.innerWidth >= 1024 && drawer.classList.contains('is-open')) close(); });
  }

  /* ---------- FAQ accordion ---------- */
  $$('.faq').forEach(function (faq) {
    $$('.faq-q', faq).forEach(function (q) {
      q.addEventListener('click', function () {
        var item = q.closest('.faq-item');
        var isOpen = q.getAttribute('aria-expanded') === 'true';
        $$('.faq-item.is-open', faq).forEach(function (o) { if (o !== item) { o.classList.remove('is-open'); $('.faq-q', o).setAttribute('aria-expanded', 'false'); } });
        item.classList.toggle('is-open', !isOpen); q.setAttribute('aria-expanded', String(!isOpen));
      });
    });
  });

  /* ---------- Smooth in-page anchors (respecting sticky header via CSS scroll-padding) ---------- */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href').slice(1); if (!id) return;
      var t = document.getElementById(id); if (!t) return;
      e.preventDefault(); t.scrollIntoView({ behavior: 'smooth', block: 'start' });
      history.replaceState(null, '', '#' + id);
    });
  });

  /* ---------- Reveal on scroll ---------- */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else { reveals.forEach(function (el) { el.classList.add('is-in'); }); }

  /* ---------- Blog: search + category filter ---------- */
  var list = $('[data-post-list]');
  if (list) {
    var cards = $$('.post-card', list);
    var search = $('#blog-search');
    var chips = $$('.filter-chips button');
    var empty = $('.empty-state');
    var count = $('[data-result-count]');
    var params = new URLSearchParams(location.search);
    var state = { cat: params.get('category') || 'all', q: params.get('q') || '' };
    if (search) search.value = state.q;
    var norm = function (s) { return (s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, ''); };
    var apply = function () {
      var q = norm(state.q).trim(), shown = 0;
      cards.forEach(function (c) {
        var okCat = state.cat === 'all' || c.dataset.category === state.cat;
        var okQ = !q || q.split(/\s+/).every(function (w) { return norm(c.dataset.search).indexOf(w) > -1; });
        c.hidden = !(okCat && okQ); if (!c.hidden) shown++;
      });
      chips.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.filter === state.cat)); });
      if (empty) empty.classList.toggle('is-visible', shown === 0);
      if (count) count.textContent = shown + (shown === 1 ? ' article' : ' articles');
      var p = new URLSearchParams();
      if (state.cat !== 'all') p.set('category', state.cat);
      if (state.q) p.set('q', state.q);
      history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : ''));
    };
    chips.forEach(function (b) { b.addEventListener('click', function () { state.cat = b.dataset.filter; apply(); }); });
    if (search) {
      var t; search.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { state.q = search.value; apply(); }, 120); });
      var form = search.closest('form'); if (form) form.addEventListener('submit', function (e) { e.preventDefault(); state.q = search.value; apply(); });
    }
    var reset = $('[data-reset-filters]');
    if (reset) reset.addEventListener('click', function () { state = { cat: 'all', q: '' }; if (search) search.value = ''; apply(); });
    apply();
  }

  /* ---------- Current year ---------- */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
