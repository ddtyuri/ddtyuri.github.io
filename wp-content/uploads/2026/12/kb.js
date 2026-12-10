/* Winnermac Knowledge Center — filters, video player, small enhancements */
(function () {
  'use strict';

  /* ---------- category filter ---------- */
  function initFilter() {
    var chips = document.querySelectorAll('[data-kb-filter]');
    if (!chips.length) return;
    var items = document.querySelectorAll('[data-cat]');
    var empty = document.querySelector('[data-kb-empty]');
    var feat = document.querySelector('[data-kb-feature]');
    var secTitle = document.querySelector('[data-kb-list-title]');

    function apply(cat, push) {
      var shown = 0;
      Array.prototype.forEach.call(items, function (el) {
        var on = cat === 'all' || el.getAttribute('data-cat') === cat;
        el.style.display = on ? '' : 'none';
        if (on) shown++;
      });
      Array.prototype.forEach.call(chips, function (c) {
        c.classList.toggle('is-on', c.getAttribute('data-kb-filter') === cat);
      });
      if (empty) empty.style.display = shown ? 'none' : 'block';
      if (feat) feat.style.display = cat === 'all' ? '' : 'none';
      if (secTitle) {
        secTitle.textContent = cat === 'all' ? 'Latest' : secTitle.getAttribute('data-label-' + cat) || 'Latest';
      }
      if (push && window.history && window.history.replaceState) {
        var q = cat === 'all' ? location.pathname : location.pathname + '?cat=' + cat;
        window.history.replaceState(null, '', q);
      }
    }

    Array.prototype.forEach.call(chips, function (c) {
      c.addEventListener('click', function () {
        apply(c.getAttribute('data-kb-filter'), true);
      });
    });

    var m = location.search.match(/[?&]cat=([a-z]+)/);
    if (m) apply(m[1], false);
  }

  /* ---------- click-to-play video ---------- */
  function initVideo() {
    var poster = document.querySelector('[data-kb-video]');
    if (!poster) return;
    poster.addEventListener('click', function () {
      var src = poster.getAttribute('data-src');
      var type = poster.getAttribute('data-type') || 'video/mp4';
      var stage = poster.parentNode;
      var v = document.createElement('video');
      v.setAttribute('controls', '');
      v.setAttribute('playsinline', '');
      v.setAttribute('autoplay', '');
      v.setAttribute('preload', 'auto');
      if (poster.getAttribute('data-poster')) v.setAttribute('poster', poster.getAttribute('data-poster'));
      var s = document.createElement('source');
      s.setAttribute('src', src);
      s.setAttribute('type', type);
      v.appendChild(s);
      stage.innerHTML = '';
      stage.appendChild(v);
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
    });
  }

  /* ---------- toc active state ---------- */
  function initToc() {
    var links = document.querySelectorAll('.kb_toc a[href^="#"]');
    if (!links.length || !('IntersectionObserver' in window)) return;
    var map = {};
    Array.prototype.forEach.call(links, function (a) {
      map[a.getAttribute('href').slice(1)] = a;
    });
    var heads = document.querySelectorAll('.kb_body h2[id]');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          Array.prototype.forEach.call(links, function (a) { a.style.color = ''; a.style.fontWeight = ''; });
          var a = map[e.target.id];
          if (a) { a.style.color = '#0f8cbb'; a.style.fontWeight = '700'; }
        }
      });
    }, { rootMargin: '-90px 0px -70% 0px' });
    Array.prototype.forEach.call(heads, function (h) { io.observe(h); });
  }

  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  ready(function () {
    initFilter();
    initVideo();
    initToc();
  });
})();
