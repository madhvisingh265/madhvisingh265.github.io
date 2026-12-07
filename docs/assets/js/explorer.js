/* Reusable scenario explorer. Presentation only: all inputs, bounds, presets and notes come from a data object;
   all arithmetic comes from the `model` function; chart/table drawing comes from the `view` callbacks. */
(function (root) {
  'use strict';
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  var fmt0 = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 });
  var fmt1 = new Intl.NumberFormat('en-GB', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  var fmt2 = new Intl.NumberFormat('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  function mount(host, cfg) {
    var data = cfg.data, state = {}, ui = {}, timer;
    var presets = data.presets, baseId = cfg.resetPreset || 'base';
    function presetById(id) { return presets.filter(function (p) { return p.id === id; })[0]; }

    /* bar: preset selector + reset */
    var bar = el('div', 'lab-bar'), left = el('div', 'left'), seg = el('fieldset', 'seg'), leg = el('legend', null, 'Scenario preset');
    seg.appendChild(leg);
    presets.forEach(function (p) {
      var l = el('label'), i = el('input'); i.type = 'radio'; i.name = cfg.id + '-preset'; i.value = p.id;
      i.addEventListener('change', function () { apply(p.values); announce(true); });
      l.appendChild(i); l.appendChild(el('span', null, p.label)); seg.appendChild(l); ui['preset-' + p.id] = i;
    });
    left.appendChild(seg);
    var custom = el('span', 'seg-custom', 'Custom values'); left.appendChild(custom);
    var reset = el('button', 'btn sm', 'Reset to Base'); reset.type = 'button';
    reset.addEventListener('click', function () { apply(presetById(baseId).values); announce(true); });
    bar.appendChild(left); bar.appendChild(reset);

    /* controls */
    var body = el('div', 'lab-body'), controls = el('div', 'lab-controls'), out = el('div', 'lab-out');
    data.inputs.forEach(function (d) {
      var wrap = el('div', 'ctl'), top = el('div', 'ctl-top');
      var name = el('label', 'name', d.label); name.htmlFor = cfg.id + '-n-' + d.id;
      var nb = el('span', 'numbox'), num = el('input'); num.type = 'number'; num.id = cfg.id + '-n-' + d.id;
      num.min = d.min; num.max = d.max; num.step = d.step; num.inputMode = 'decimal';
      num.setAttribute('aria-describedby', cfg.id + '-note-' + d.id);
      nb.appendChild(num); nb.appendChild(el('span', 'u', d.unit)); top.appendChild(name); top.appendChild(nb);
      var rng = el('input'); rng.type = 'range'; rng.min = d.min; rng.max = d.max; rng.step = d.step;
      rng.setAttribute('aria-label', d.label + ' (slider)');
      var b = el('div', 'bounds'); b.appendChild(el('span', null, d.min + ' ' + d.unit)); b.appendChild(el('span', null, d.max + ' ' + d.unit));
      b.setAttribute('aria-hidden', 'true');
      var note = el('p', 'note', d.note); note.id = cfg.id + '-note-' + d.id;
      wrap.appendChild(top); wrap.appendChild(rng); wrap.appendChild(b); wrap.appendChild(note); controls.appendChild(wrap);
      function set(v, fromNum) {
        v = Number(v); if (!isFinite(v)) return;
        v = Math.min(d.max, Math.max(d.min, v));
        state[d.id] = v; rng.value = v; if (!fromNum) num.value = v;
        refresh();
      }
      rng.addEventListener('input', function () { set(rng.value); });
      rng.addEventListener('change', function () { announce(); });
      num.addEventListener('input', function () { if (num.value !== '' && isFinite(Number(num.value))) set(num.value, true); });
      num.addEventListener('change', function () { set(num.value || d.min); num.value = state[d.id]; announce(); });
      ui[d.id] = { rng: rng, num: num, set: set };
    });
    body.appendChild(controls); body.appendChild(out);
    host.textContent = ''; host.classList.add('lab'); host.appendChild(bar); host.appendChild(body);

    var outs = el('dl', 'outs'); out.appendChild(outs);
    var summary = el('p', 'small'); out.appendChild(summary);
    var viz = el('div', 'bars'); out.appendChild(viz);
    var live = el('p', 'vh'); live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite'); out.appendChild(live);

    var outEls = cfg.outputs.map(function (o) {
      var box = el('div', 'out' + (o.wide ? ' wide' : '')), dt = el('dt', null, o.label), dd = el('dd');
      var v = el('span', 'v'), u = el('span', 'u', o.unit || ''), st = el('span', 'stamp modelled', 'Modelled');
      dd.appendChild(v); dd.appendChild(u); dd.appendChild(st); box.appendChild(dt); box.appendChild(dd); outs.appendChild(box);
      return { def: o, v: v };
    });

    function values() { var o = {}; data.inputs.forEach(function (d) { o[d.id] = state[d.id]; }); return o; }
    function matchPreset() {
      return presets.filter(function (p) { return data.inputs.every(function (d) { return Math.abs(p.values[d.id] - state[d.id]) < 1e-9; }); })[0];
    }
    function refresh() {
      var res = cfg.model(data, values()), m = matchPreset();
      presets.forEach(function (p) { ui['preset-' + p.id].checked = !!m && m.id === p.id; });
      host.classList.toggle('is-custom', !m);
      outEls.forEach(function (o) { o.v.textContent = o.def.format(res, values()); });
      summary.textContent = cfg.summary(res, values());
      cfg.view.draw(viz, res, values(), data);
      host._last = res;
    }
    function announce(now) {
      clearTimeout(timer);
      var go = function () { live.textContent = cfg.summary(host._last, values()); };
      if (now) go(); else timer = setTimeout(go, 350);
    }
    function apply(vals) { data.inputs.forEach(function (d) { ui[d.id].num.value = vals[d.id]; ui[d.id].rng.value = vals[d.id]; state[d.id] = vals[d.id]; }); refresh(); }
    apply(presetById(baseId).values);
    return { apply: apply };
  }
  root.Explorer = { mount: mount, fmt0: fmt0, fmt1: fmt1, fmt2: fmt2, el: el };
})(window);
