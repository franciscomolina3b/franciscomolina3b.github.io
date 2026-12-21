document.getElementById('year').textContent = new Date().getFullYear();
(function (C, A, L) { let p = function (a, ar) { a.q.push(ar); }; let d = C.document; C.Cal = C.Cal || function () { let cal = C.Cal; let ar = arguments; if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; d.head.appendChild(d.createElement("script")).src = A; cal.loaded = true; } if (ar[0] === L) { const api = function () { p(api, arguments); }; const namespace = ar[1]; api.q = api.q || []; if (typeof namespace === "string") { cal.ns[namespace] = cal.ns[namespace] || api; p(cal.ns[namespace], ar); p(cal, ["initNamespace", namespace]); } else p(cal, ar); return; } p(cal, ar); }; })(window, "https://app.cal.com/embed/embed.js", "init");
Cal("init", "sesion", { origin: "https://cal.com" });
Cal.ns.sesion("inline", {
  elementOrSelector: "#cal-inline",
  calLink: "francisco-molina-gonzalez/sesion-1a1",
  config: { layout: "month_view", theme: "dark" }
});
Cal("init", "pack", { origin: "https://cal.com" });
Cal.ns.pack("inline", {
  elementOrSelector: "#cal-inline-pack",
  calLink: "francisco-molina-gonzalez/pack-2-sesiones",
  config: { layout: "month_view", theme: "dark" }
});
Cal.ns.sesion("ui", { theme: "dark", hideEventTypeDetails: false, layout: "month_view",
  cssVarsPerTheme: { dark: { "cal-brand": "#e3b448" } } });

/* Pestañas de modalidad: sesión individual (60 €) o pack de 2 sesiones (100 €) */
(function () {
  var panels = { individual: document.getElementById('cal-inline'), pack: document.getElementById('cal-inline-pack') };
  var tabs = document.querySelectorAll('[data-plan-tab]');
  function selectPlan(plan) {
    if (!panels[plan]) return;
    tabs.forEach(function (t) {
      var on = t.getAttribute('data-plan-tab') === plan;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    Object.keys(panels).forEach(function (k) { panels[k].hidden = (k !== plan); });
  }
  tabs.forEach(function (t) {
    t.addEventListener('click', function () { selectPlan(t.getAttribute('data-plan-tab')); });
  });
  document.querySelectorAll('[data-plan]').forEach(function (a) {
    a.addEventListener('click', function () { selectPlan(a.getAttribute('data-plan')); });
  });
})();
