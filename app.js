(function () {
  "use strict";
  var PHI = (1 + Math.sqrt(5)) / 2;
  var RATIO = { short: 1, long: PHI, total: PHI + 1 };
  var KEY = "gs-state-v1";
  var T = {
    de: {
      locale: "de-DE", doc: "Goldener-Schnitt-Rechner", title: "Goldener-Schnitt-Rechner",
      hint: "Trage in ein beliebiges Feld eine Zahl ein. Die beiden anderen Felder werden sofort berechnet.",
      unit: "Einheit", m: "Meter", cm: "Zentimeter",
      short: "Kurze Strecke", long: "Lange Strecke", total: "Gesamtlänge", totalsub: "Kurze + lange Strecke",
      barlong: "Lang", barshort: "Kurz", reset: "Alle Felder leeren",
      err: "Bitte eine Zahl größer als 0 eingeben, z. B. 12,5",
      formula: "Lange Strecke = Kurze Strecke × 1,618034. Gesamtlänge = Kurze + Lange Strecke. Angezeigt wird auf zwei Nachkommastellen gerundet."
    },
    en: {
      locale: "en-US", doc: "Golden Ratio Calculator", title: "Golden Ratio Calculator",
      hint: "Enter a number in any field. The other two fields are calculated instantly.",
      unit: "Unit", m: "Meters", cm: "Centimeters",
      short: "Short segment", long: "Long segment", total: "Total length", totalsub: "Short + long segment",
      barlong: "Long", barshort: "Short", reset: "Clear all fields",
      err: "Please enter a number greater than 0, e.g. 12.5",
      formula: "Long segment = Short segment × 1.618034. Total length = Short + Long segment. Values are displayed rounded to two decimal places."
    }
  };

  var state = { lang: "de", unit: "m", src: null, val: "" };
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || "null");
    if (saved) {
      if (saved.lang === "de" || saved.lang === "en") state.lang = saved.lang;
      if (saved.unit === "m" || saved.unit === "cm") state.unit = saved.unit;
      if (saved.src && RATIO[saved.src] && typeof saved.val === "string") { state.src = saved.src; state.val = saved.val; }
    } else if ((navigator.language || "").toLowerCase().indexOf("de") !== 0) {
      state.lang = "en";
    }
  } catch (e) {}

  var $ = function (id) { return document.getElementById(id); };
  var inputs = { short: $("short"), long: $("long"), total: $("total") };
  var errEl = $("err");
  var fmt;

  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  function round2(x) { return Math.round(x * 100 + 1e-9) / 100; }
  function show(x) { return fmt.format(round2(x)); }
  function parse(s) {
    s = (s || "").trim();
    if (!/^\d+([.,]\d{0,2})?$/.test(s)) return NaN;
    return parseFloat(s.replace(",", "."));
  }

  function render(keepSrcText) {
    var d = T[state.lang];
    fmt = new Intl.NumberFormat(d.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: false });
    errEl.textContent = "";
    Object.keys(inputs).forEach(function (k) { inputs[k].setAttribute("aria-invalid", "false"); });

    var n = state.src ? parse(state.val) : NaN;
    Object.keys(inputs).forEach(function (k) {
      if (k === state.src) { if (!keepSrcText) inputs[k].value = state.val; return; }
      inputs[k].value = "";
    });
    if (!state.src || isNaN(n)) return;
    if (n <= 0) {
      inputs[state.src].setAttribute("aria-invalid", "true");
      errEl.textContent = d.err;
      return;
    }
    var base = n / RATIO[state.src];
    Object.keys(inputs).forEach(function (k) {
      if (k !== state.src) inputs[k].value = show(base * RATIO[k]);
    });
  }

  function texts() {
    var d = T[state.lang];
    document.documentElement.lang = state.lang;
    document.title = d.doc;
    $("t-title").textContent = d.title; $("t-hint").textContent = d.hint; $("t-unit").textContent = d.unit;
    $("unit-m").textContent = d.m; $("unit-cm").textContent = d.cm;
    $("t-short").textContent = d.short; $("t-long").textContent = d.long;
    $("t-total").textContent = d.total; $("t-totalsub").textContent = d.totalsub;
    $("t-barlong").textContent = d.barlong; $("t-barshort").textContent = d.barshort;
    $("reset").textContent = d.reset; $("t-formula").textContent = d.formula;
    $("lang-de").setAttribute("aria-pressed", state.lang === "de");
    $("lang-en").setAttribute("aria-pressed", state.lang === "en");
    $("unit-m").setAttribute("aria-pressed", state.unit === "m");
    $("unit-cm").setAttribute("aria-pressed", state.unit === "cm");
    Array.prototype.forEach.call(document.querySelectorAll("[data-unit]"), function (u) { u.textContent = state.unit; });
  }

  function reformatSrc() {
    var n = parse(state.val);
    if (state.src && !isNaN(n)) state.val = fmt.format(round2(n));
  }

  Object.keys(inputs).forEach(function (k) {
    var el = inputs[k];
    el.addEventListener("focus", function () { try { el.select(); } catch (e) {} });
    el.addEventListener("input", function () {
      var v = el.value.replace(/\s+/g, "");
      if (v !== "" && !/^\d{0,9}([.,]\d{0,2})?$/.test(v)) { render(false); return; }
      if (v === "") { state.src = null; state.val = ""; }
      else { state.src = k; state.val = v; }
      save(); render(true);
    });
    el.addEventListener("blur", function () {
      if (state.src === k) { reformatSrc(); save(); render(false); }
    });
  });

  function setUnit(u) {
    if (u === state.unit) return;
    var n = state.src ? parse(state.val) : NaN;
    if (state.src && !isNaN(n)) {
      var f = (state.unit === "m") ? 100 : 0.01;
      state.val = fmt.format(round2(n * f));
    }
    state.unit = u; save(); texts(); render(false);
  }
  function setLang(l) {
    var n = state.src ? parse(state.val) : NaN;
    state.lang = l; texts(); render(false);
    if (state.src && !isNaN(n)) { state.val = fmt.format(round2(n)); }
    save(); render(false);
  }

  $("unit-m").addEventListener("click", function () { setUnit("m"); });
  $("unit-cm").addEventListener("click", function () { setUnit("cm"); });
  $("lang-de").addEventListener("click", function () { setLang("de"); });
  $("lang-en").addEventListener("click", function () { setLang("en"); });
  $("reset").addEventListener("click", function () {
    state.src = null; state.val = ""; save(); render(false); inputs.short.focus();
  });

  fmt = new Intl.NumberFormat(T[state.lang].locale, { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: false });
  texts(); render(false);

  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });
  }
})();
