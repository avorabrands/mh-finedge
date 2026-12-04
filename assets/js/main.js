/* MH FinEdge Consulting - site interactions.
   Menu, dropdown and FAQ accordion are handled by Bootstrap's JS (assets/vendor/bootstrap). */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.remove('no-js');
  doc.classList.add('js');

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    var main = $('#main'); if (main) main.focus({ preventScroll: true });
  });

  /* ---------- Smooth in-page anchors (closes the mobile menu first) ---------- */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href').slice(1); if (!id) return;
      var t = document.getElementById(id); if (!t) return;
      e.preventDefault();
      var oc = a.closest('.offcanvas');
      if (oc && window.bootstrap) { var inst = window.bootstrap.Offcanvas.getInstance(oc); if (inst) inst.hide(); }
      t.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      history.replaceState(null, '', '#' + id);
    });
  });

  /* ---------- Reveal on scroll ---------- */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else { reveals.forEach(function (el) { el.classList.add('is-in'); }); }

  /* ---------- Blog: search + category filter ---------- */
  var list = $('[data-post-list]');
  if (list) {
    var cards = $$('[data-category]', list);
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
