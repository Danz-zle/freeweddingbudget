/* Small calculators used inside guides and on the homepage. Runs in the browser only; nothing is saved or sent. */
(function (root) {
  'use strict';
  function n(value) { var x = parseFloat(value); return isFinite(x) && x > 0 ? x : 0; }

  // Catering: food, then service charge, then tax, then other fixed costs.
  function catering(v) {
    var food = n(v.guests) * n(v.price);
    var service = food * n(v.service) / 100;
    var tax = (food + (v.taxService ? service : 0)) * n(v.tax) / 100;
    var total = food > 0 ? food + service + tax + n(v.other) : 0;
    return { food: food, service: service, tax: tax, other: food > 0 ? n(v.other) : 0, total: total, perGuest: n(v.guests) ? total / n(v.guests) : 0 };
  }

  // Banquet: the hotel bills the larger of the tables you need and its minimum, then service charge, then tax on the new total.
  function banquet(v) {
    var needed = Math.ceil(n(v.tables)), billed = needed ? Math.max(needed, Math.ceil(n(v.minimum))) : 0;
    var food = billed * n(v.price), service = food * n(v.service) / 100, tax = (food + service) * n(v.tax) / 100;
    var total = food + service + tax, headline = needed * n(v.price), guests = needed * n(v.seats);
    return { billed: billed, food: food, service: service, tax: tax, total: total, headline: headline, extra: total - headline,
      perTable: needed ? total / needed : 0, perGuest: guests ? total / guests : 0 };
  }

  var api = { catering: catering, banquet: banquet };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

  function money(x) { return x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function read(form) {
    var v = {};
    form.querySelectorAll('input[name]').forEach(function (i) { v[i.name] = i.type === 'checkbox' ? i.checked : i.value; });
    return v;
  }
  function put(box, key, text) { var el = box.querySelector('[data-out="' + key + '"]'); if (el) el.textContent = text; }

  function update(box) {
    var v = read(box.querySelector('form'));
    if (box.dataset.miniCalc === 'catering') {
      var r = catering(v);
      ['food', 'service', 'tax', 'other', 'total', 'perGuest'].forEach(function (k) { put(box, k, money(r[k])); });
      [50, 100, 150].forEach(function (g) {
        var x = catering(Object.assign({}, v, { guests: g }));
        put(box, 'total' + g, money(x.total)); put(box, 'per' + g, money(x.perGuest));
      });
    } else {
      var b = banquet(v);
      ['food', 'service', 'tax', 'total', 'headline', 'extra', 'perTable', 'perGuest'].forEach(function (k) { put(box, k, money(b[k])); });
      put(box, 'billed', String(b.billed));
    }
  }

  document.querySelectorAll('[data-mini-calc]').forEach(function (box) {
    var form = box.querySelector('form');
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    form.addEventListener('input', function () { update(box); });
    form.addEventListener('change', function () { update(box); });
    box.querySelectorAll('[data-service]').forEach(function (button) {
      button.addEventListener('click', function () {
        form.elements.service.value = button.dataset.service; form.elements.tax.value = button.dataset.tax;
        box.querySelectorAll('[data-service]').forEach(function (b) { b.setAttribute('aria-pressed', String(b === button)); });
        update(box);
      });
    });
    update(box);
  });
})(this);
