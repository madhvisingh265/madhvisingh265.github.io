/* Quick-commerce scenario model. Pure functions, no DOM. Works in the browser (window.QCModel) and in Node (require). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.QCModel = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* values: { adoption (%), frequency, aov (₹), share (%), breakeven (orders/day/store) } */
  function compute(data, v) {
    var k = data.constants, m = data.meta;
    var adoption = v.adoption / 100, share = v.share / 100;
    var towns = data.towns.map(function (t) {
      var hh = t.pop2021 * k.growth / k.personsPerHousehold;
      return { name: t.name, pop: t.pop2021 * k.growth, households: hh,
               market: hh * adoption * v.frequency / m.daysPerMonth };
    });
    var households = towns.reduce(function (s, t) { return s + t.households; }, 0);
    var market = households * adoption * v.frequency / m.daysPerMonth;
    var zepto = market * share;
    var gmv = market * m.daysPerYearForGmv * v.aov / 1e7;      /* ₹ crore per year */
    var som = zepto * m.daysPerYearForGmv * v.aov / 1e7;
    return {
      households: households, towns: towns,
      market: market, zepto: zepto, gmvCr: gmv, somCr: som,
      storesSupported: zepto / v.breakeven,
      fourStores: k.storesNew * v.breakeven,
      elevenStores: k.storesExisting * v.breakeven,
      elevenMultiple: (k.storesExisting * v.breakeven) / market
    };
  }
  return { compute: compute };
});
