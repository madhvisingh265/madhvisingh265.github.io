/* Quick-commerce view: wires the generic Explorer to the QC model and data. */
(function () {
  'use strict';
  var host = document.getElementById('qc-lab'), dataEl = document.getElementById('qc-data');
  if (!host || !dataEl || !window.Explorer || !window.QCModel) return;
  var data = JSON.parse(dataEl.textContent), E = window.Explorer, NS = 'http://www.w3.org/2000/svg';
  function s(tag, attrs, text) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; return e; }
  function niceMax(v) { var p = Math.pow(10, Math.floor(Math.log10(v))), n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p; }

  function panel(container, title, rows, ariaDesc) {
    var W = 560, L = 190, R = 24, rowH = 38, top = 8, H = top + rows.length * rowH + 30, plot = W - L - R;
    var max = niceMax(Math.max.apply(null, rows.map(function (r) { return r.value; })) * 1.05);
    container.appendChild(Object.assign(document.createElement('h4'), { textContent: title }));
    var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': ariaDesc });
    [0, .25, .5, .75, 1].forEach(function (t) {
      var x = L + plot * t;
      svg.appendChild(s('line', { x1: x, x2: x, y1: top, y2: H - 26, stroke: '#D9D2C3', 'stroke-width': 1 }));
      svg.appendChild(s('text', { x: x, y: H - 8, 'text-anchor': t === 0 ? 'start' : t === 1 ? 'end' : 'middle', class: 'axis' }, E.fmt0.format(max * t)));
    });
    rows.forEach(function (r, i) {
      var y = top + i * rowH, w = Math.max(2, plot * r.value / max);
      svg.appendChild(s('text', { x: 0, y: y + 22, class: 'lbl' }, r.label));
      svg.appendChild(s('rect', { x: L, y: y + 6, width: w, height: 24, class: r.kind }));
      var inside = w > plot * 0.8;
      svg.appendChild(s('text', { x: inside ? L + w - 6 : L + w + 6, y: y + 23, class: 'val', 'text-anchor': inside ? 'end' : 'start', fill: (inside && r.kind === 'm') ? '#FBF9F4' : '#17151F', style: (inside && r.kind === 'm') ? 'fill:#FBF9F4' : '' }, E.fmt0.format(r.value)));
    });
    container.appendChild(svg);
  }

  var view = {
    draw: function (viz, r, v) {
      viz.textContent = '';
      panel(viz, 'Zepto share vs store break-even, orders/day', [
        { label: 'Zepto, modelled share', value: r.zepto, kind: 'm' },
        { label: '1 store break-even', value: v.breakeven, kind: 'r' },
        { label: '4 new stores need', value: r.fourStores, kind: 'r' }
      ], 'Bar chart. Zepto modelled orders per day ' + Math.round(r.zepto) + ' against ' + v.breakeven + ' for one store and ' + r.fourStores + ' for four new stores.');
      panel(viz, 'All-platform demand vs the 11 existing stores (10 rivals + Zepto\'s 1), orders/day', [
        { label: 'All-platform demand', value: r.market, kind: 'm' },
        { label: '11 stores need', value: r.elevenStores, kind: 'r' }
      ], 'Bar chart. All-platform modelled demand ' + Math.round(r.market) + ' orders per day against ' + r.elevenStores + ' needed by 11 existing stores at the break-even benchmark.');
      var tb = document.getElementById('qc-town-body');
      if (tb) {
        tb.textContent = '';
        r.towns.forEach(function (t) {
          var tr = document.createElement('tr'), th = document.createElement('th'); th.scope = 'row'; th.textContent = t.name; tr.appendChild(th);
          [E.fmt0.format(t.households), E.fmt0.format(t.market)].forEach(function (x) { var td = document.createElement('td'); td.className = 'n'; td.textContent = x; tr.appendChild(td); });
          tb.appendChild(tr);
        });
        var tr2 = document.createElement('tr'), th2 = document.createElement('th'); th2.scope = 'row'; th2.textContent = 'Corridor'; tr2.appendChild(th2);
        [E.fmt0.format(r.households), E.fmt0.format(r.market)].forEach(function (x) { var td = document.createElement('td'); td.className = 'n'; td.innerHTML = ''; var b = document.createElement('b'); b.textContent = x; td.appendChild(b); tr2.appendChild(td); });
        tb.appendChild(tr2);
      }
    }
  };

  E.mount(host, {
    id: 'qc', data: data, model: window.QCModel.compute, view: view, resetPreset: 'base',
    outputs: [
      { label: 'All-platform orders per day', unit: 'orders/day', format: function (r) { return E.fmt0.format(r.market); } },
      { label: 'Zepto orders per day (modelled share)', unit: 'orders/day', format: function (r) { return E.fmt0.format(r.zepto); } },
      { label: 'Annual all-platform GMV', unit: '₹ crore', format: function (r) { return E.fmt1.format(r.gmvCr); } },
      { label: 'Annual Zepto GMV at that share', unit: '₹ crore', format: function (r) { return E.fmt1.format(r.somCr); } },
      { label: 'Zepto demand as a number of break-even stores', unit: 'stores', format: function (r) { return E.fmt2.format(r.storesSupported); } },
      { label: 'Corridor households (estimated)', unit: 'households', format: function (r) { return E.fmt0.format(r.households); } },
      { label: '4 new stores would need', unit: 'orders/day', format: function (r) { return E.fmt0.format(r.fourStores); } },
      { label: '11 existing stores would need', unit: 'orders/day', format: function (r) { return E.fmt0.format(r.elevenStores); } }
    ],
    summary: function (r, v) {
      return 'Modelled: all-platform demand about ' + E.fmt0.format(r.market) + ' orders per day; Zepto at ' + v.share + '% share about ' +
        E.fmt0.format(r.zepto) + ' per day, which is ' + E.fmt2.format(r.storesSupported) + ' of one store at ' + E.fmt0.format(v.breakeven) +
        ' orders per day. Four new stores would need ' + E.fmt0.format(r.fourStores) + '.';
    }
  });
})();
