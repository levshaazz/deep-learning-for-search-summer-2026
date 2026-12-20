/* AUTO-GENERATED offline classic bundle of widgets/highd-histogram/logic.js — do not edit. Rebuild: node scripts/build-deck-widgets.mjs */
(() => {
  // widgets/_widget-base.js
  var SVGNS = "http://www.w3.org/2000/svg";
  function svgEl(tag, attrs, parent) {
    const n = document.createElementNS(SVGNS, tag);
    if (attrs) for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function esc(s) {
    return String(s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
  }
  function fmt(n, digits = 6) {
    if (typeof n !== "number" || !isFinite(n)) return "";
    return Number.isInteger(n) ? String(n) : n.toFixed(digits);
  }
  function mountName(id) {
    return "mount" + String(id).split("-").map((s) => s.charAt(0).toUpperCase() + s.slice(1)).join("");
  }
  function defineWidget({
    id,
    maxStep,
    stepVariants = {},
    render,
    rootClass,
    exportName,
    fade = true,
    bareRoot = false,
    scaffold = true
  }) {
    const cls = rootClass || `${id}-root`;
    function mount(host, { data, labels = {}, ...rest } = {}) {
      var _a, _b;
      const variant = Object.hasOwn(stepVariants, labels.variant) ? stepVariants[labels.variant] : null;
      const MAX = (_a = variant == null ? void 0 : variant.maxStep) != null ? _a : maxStep;
      const captionPrefix = (_b = variant == null ? void 0 : variant.captionPrefix) != null ? _b : "s";
      if (bareRoot) {
        host.classList.add(cls);
      } else {
        host.classList.add("wgt-root", cls);
        if (fade) host.classList.add("wgt-fade");
      }
      host.innerHTML = "";
      const i18nAll = rest && rest.i18nAll && typeof rest.i18nAll === "object" ? rest.i18nAll : null;
      const active = { ...labels };
      const localeKeys = /* @__PURE__ */ new Set();
      if (i18nAll) for (const map of Object.values(i18nAll)) {
        if (map && typeof map === "object") for (const key of Object.keys(map)) localeKeys.add(key);
      }
      const configKeys = /* @__PURE__ */ new Set(["role", "variant", "series"]);
      const base = Object.fromEntries(Object.entries(labels).filter(([key]) => !localeKeys.has(key) || configKeys.has(key)));
      const ctx = { host, data, labels: active, el: svgEl, svg: svgEl, esc, fmt, maxStep: MAX, ...rest };
      let cap = null, counter = null;
      if (scaffold) {
        cap = document.createElement("div");
        cap.className = "wgt-caption";
        counter = document.createElement("div");
        counter.className = "wgt-counter";
      }
      const rendered = () => host.getClientRects().length > 0;
      let dirty = false;
      const originalHostRole = host.getAttribute("role");
      const originalHostAlt = host.getAttribute("aria-label");
      let ownsHostAlt = false;
      let update = null;
      function paint() {
        if (!rendered()) {
          dirty = true;
          return;
        }
        dirty = false;
        host.innerHTML = "";
        update = render(ctx);
        if (active.alt && !host.querySelector('[role="img"]')) {
          const interactive = host.querySelector('button, input, select, textarea, a[href], [tabindex="0"], table, [role="table"]');
          host.setAttribute("role", interactive ? "group" : "img");
          host.setAttribute("aria-label", active.alt);
          ownsHostAlt = true;
        } else if (ownsHostAlt) {
          for (const [key, value] of [["role", originalHostRole], ["aria-label", originalHostAlt]]) {
            if (value === null) host.removeAttribute(key);
            else host.setAttribute(key, value);
          }
          ownsHostAlt = false;
        }
        if (scaffold) {
          host.appendChild(cap);
          host.appendChild(counter);
        }
      }
      paint();
      let step = -1;
      function setStep(k, { reset = false } = {}) {
        k = Math.max(0, Math.min(MAX, k | 0));
        let same = k === step && !reset;
        step = k;
        host.dataset.step = String(k);
        if (!rendered()) {
          dirty = true;
          return;
        }
        if (dirty) {
          paint();
          same = false;
        }
        if (typeof update === "function" && !same) update(k);
        if (scaffold) {
          cap.textContent = active[captionPrefix + k] || "";
          counter.textContent = `${k} / ${MAX}`;
        }
      }
      setStep(0);
      if (typeof document !== "undefined" && document.fonts && document.fonts.status !== "loaded") {
        document.fonts.ready.then(() => {
          const at = step;
          paint();
          step = -1;
          setStep(at);
          lockCaptionHeight();
        });
      }
      function lockCaptionHeight() {
        if (!scaffold || !cap || cap.offsetParent === null) return;
        const langs = i18nAll ? Object.values(i18nAll) : [active];
        const prevText = cap.textContent, prevMin = cap.style.minHeight;
        cap.style.minHeight = "0px";
        let max = 0;
        for (const L of langs) for (let k = 0; k <= MAX; k++) {
          cap.textContent = L && L[captionPrefix + k] || "";
          const h = cap.getBoundingClientRect().height;
          if (h > max) max = h;
        }
        cap.textContent = prevText;
        cap.style.minHeight = max > 0 ? Math.ceil(max) + "px" : prevMin;
      }
      lockCaptionHeight();
      let obs = null;
      if (typeof MutationObserver === "function" && typeof document !== "undefined" && document.documentElement) {
        const rootEl = document.documentElement;
        const pickLang = () => (rootEl.dataset.lang || rootEl.lang || "en").slice(0, 2);
        let curLang = pickLang();
        obs = new MutationObserver(() => {
          const lang = pickLang();
          if (lang === curLang) return;
          curLang = lang;
          if (i18nAll) {
            for (const k of Object.keys(active)) delete active[k];
            Object.assign(active, i18nAll.en || {}, i18nAll[lang] || {}, base);
            const at = step;
            paint();
            step = -1;
            setStep(at);
          }
          lockCaptionHeight();
        });
        obs.observe(rootEl, { attributes: true, attributeFilter: ["data-lang", "lang"] });
      }
      return {
        setStep,
        get step() {
          return step;
        },
        get maxStep() {
          return MAX;
        },
        root: host,
        relock: lockCaptionHeight,
        destroy() {
          if (obs) obs.disconnect();
        }
      };
    }
    if (typeof window !== "undefined") window[exportName || mountName(id)] = mount;
    return mount;
  }

  // widgets/highd-histogram/logic.js
  var mountHighdHistogram = defineWidget({
    id: "highd-histogram",
    rootClass: "hd-root",
    exportName: "mountHighdHistogram",
    maxStep: 3,
    render({ host, data, labels, el }) {
      const W = 480, H = 320;
      const box = { x: 48, y: 24, w: W - 70, h: H - 70 };
      const dims = data.dims;
      const centers = data.binCenters;
      const nb = centers.length;
      const maxDensity = Math.max(...dims.flatMap((d) => d.hist)) * 1.05;
      const xmin = centers[0], xmax = centers[nb - 1];
      const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, class: "wgt-svg hd-svg", role: "img", "aria-label": labels.alt || "" }, host);
      const sx = (x) => box.x + (x - xmin) / (xmax - xmin) * box.w;
      const sy = (y) => box.y + box.h - y / maxDensity * box.h;
      const bw = box.w / nb - 2;
      el("line", { x1: box.x, y1: box.y + box.h, x2: box.x + box.w, y2: box.y + box.h, class: "hd-axis" }, svg);
      el("line", { x1: sx(1), y1: box.y, x2: sx(1), y2: box.y + box.h, class: "hd-mean" }, svg);
      el("text", { x: sx(1), y: box.y - 6, class: "hd-axlbl", "text-anchor": "middle" }, svg).textContent = "mean";
      const TICKS = [0.5, 1, 1.5].filter((v) => v > xmin && v < xmax && Math.abs(v - 1) > 1e-6);
      TICKS.forEach((v) => {
        el("line", { x1: sx(v), y1: box.y + box.h, x2: sx(v), y2: box.y + box.h + 4, class: "hd-axis" }, svg);
        el("text", { x: sx(v), y: box.y + box.h + 16, class: "hd-axlbl", "text-anchor": "middle" }, svg).textContent = v.toFixed(1);
      });
      el("text", { x: box.x + box.w, y: box.y + box.h + 32, class: "hd-axlbl", "text-anchor": "end" }, svg).textContent = labels.xaxis || "distance / mean \u2192";
      const bars = centers.map((c) => el("rect", { x: sx(c) - bw / 2, width: bw, y: sy(0), height: 0, class: "hd-bar" }, svg));
      const dLbl = el("text", { x: box.x + box.w - 6, y: box.y + 20, class: "hd-dim", "text-anchor": "end" }, svg);
      const cvLbl = el("text", { x: box.x + box.w - 6, y: box.y + 40, class: "hd-cv", "text-anchor": "end" }, svg);
      return function update(k) {
        const dim = dims[k];
        dim.hist.forEach((h, i) => {
          bars[i].setAttribute("y", sy(h));
          bars[i].setAttribute("height", Math.max(0, box.y + box.h - sy(h)));
        });
        dLbl.textContent = `d = ${dim.d.toLocaleString("en-US")}`;
        cvLbl.textContent = `cv = std/mean = ${dim.cv.toFixed(3)}`;
      };
    }
  });
})();
