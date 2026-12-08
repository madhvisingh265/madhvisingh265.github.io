(function () {
  'use strict';
  var doc = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* mobile menu */
  var btn = document.querySelector('.menu-btn'), nav = document.getElementById('site-nav');
  if (btn && nav) {
    function setMenu(open) { nav.classList.toggle('open', open); btn.setAttribute('aria-expanded', open ? 'true' : 'false'); }
    btn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); btn.focus(); } });
  }

  /* one-time reveals (blocks and charts). Content is fully visible without JS or with reduced motion. */
  var targets = document.querySelectorAll('.rv, .chart');
  if (reduce || !('IntersectionObserver' in window)) {
    targets.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    targets.forEach(function (el) { io.observe(el); });
  }


  /* interactive chart controls: highlight one series (never required to read the chart) */
  function makeSeg(name, legend, opts, onChange) {
    var f = document.createElement('fieldset'); f.className = 'seg';
    var lg = document.createElement('legend'); lg.textContent = legend; f.appendChild(lg);
    opts.forEach(function (o, i) {
      var l = document.createElement('label'), r = document.createElement('input'), sp = document.createElement('span');
      r.type = 'radio'; r.name = name; r.value = o[0]; if (i === 0) r.checked = true; sp.textContent = o[1];
      r.addEventListener('change', function () { onChange(o[0]); });
      l.appendChild(r); l.appendChild(sp); f.appendChild(l);
    });
    return f;
  }
  document.querySelectorAll('figure.chart').forEach(function (fig, n) {
    var attr = fig.querySelector('[data-g]') ? 'data-g' : (fig.querySelector('[data-a]') ? 'data-a' : null);
    if (!attr) return;
    var opts = attr === 'data-g' ? [['all', 'Both'], ['30', 'By 30 days'], ['90', 'By 90 days']] : [['all', 'All apps'], ['Naukri', 'Naukri'], ['Internshala', 'Internshala'], ['Unstop', 'Unstop']];
    var ctl = document.createElement('div'); ctl.className = 'chart-ctl';
    var t = document.createElement('span'); t.className = 't'; t.textContent = 'Highlight'; ctl.appendChild(t);
    ctl.appendChild(makeSeg('hl' + n, 'Highlight a series in the chart', opts, function (v) {
      fig.querySelectorAll('[' + attr + ']').forEach(function (g) { g.classList.toggle('dim', v !== 'all' && g.getAttribute(attr) !== v); });
    }));
    var first = fig.querySelector('.cv-d'); if (first) fig.insertBefore(ctl, first);
  });

  /* feasibility explorer: show one design at a time (all are visible without JS) */
  var feas = document.getElementById('feas');
  if (feas) {
    var panels = feas.querySelectorAll('.feas-panel');
    panels.forEach(function (p, i) { p.hidden = i !== 0; });
    feas.querySelectorAll('input[name="feas-d"]').forEach(function (r) {
      r.addEventListener('change', function () { panels.forEach(function (p) { p.hidden = p.getAttribute('data-design') !== r.value; }); });
    });
  }

  /* decision-path progress / active section */
  var path = document.querySelector('.path');
  if (path) {
    var links = Array.prototype.slice.call(path.querySelectorAll('a[href^="#"]'));
    var secs = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
    var items = links.map(function (a) { return a.parentNode; });
    var ticking = false;
    var update = function () {
      ticking = false;
      var probe = window.innerHeight * 0.35, active = 0, frac = 0;
      secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top <= probe) active = i; });
      var cur = secs[active], nxt = secs[active + 1];
      if (cur && nxt) {
        var a = cur.getBoundingClientRect().top, b = nxt.getBoundingClientRect().top;
        frac = Math.max(0, Math.min(1, (probe - a) / Math.max(1, b - a)));
      } else if (cur) {
        var r = cur.getBoundingClientRect();
        frac = Math.max(0, Math.min(1, (probe - r.top) / Math.max(1, r.height)));
      }
      var p = secs.length > 1 ? (active + frac) / (secs.length - 1) : 0;
      path.style.setProperty('--p', Math.min(1, p).toFixed(3));
      items.forEach(function (li, i) {
        li.classList.toggle('on', i === active);
        li.classList.toggle('done', i < active);
        if (i === active) links[i].setAttribute('aria-current', 'location'); else links[i].removeAttribute('aria-current');
      });
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }
})();
