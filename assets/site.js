(function () {
  var doc = document.documentElement;
  doc.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // sticky nav shadow
  var bar = document.querySelector('.topbar');
  function onScroll() { if (bar) bar.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // reveal on scroll
  var items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || reduce) { items.forEach(function (e) { e.classList.add('in'); }); }
  else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (e) { io.observe(e); });
  }

  // count-up numbers
  document.querySelectorAll('[data-count]').forEach(function (el) {
    var end = parseFloat(el.getAttribute('data-count')), dec = (el.getAttribute('data-dec') | 0),
        suffix = el.getAttribute('data-suffix') || '';
    function fmt(v) { return v.toFixed(dec) + suffix; }
    if (reduce || !('IntersectionObserver' in window)) { el.textContent = fmt(end); return; }
    var seen = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return; seen.disconnect();
      var t0 = performance.now(), dur = 1100;
      (function tick(t) { var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(end * e); if (p < 1) requestAnimationFrame(tick); else el.textContent = fmt(end); })(t0);
    }, { threshold: 0.6 });
    seen.observe(el);
  });
})();
