/* IT Lab · night / light mode and Arabic / English, shared by every page (and inlined into the 3D lab by build.py).
   English mode leaves the page code alone: i18n-en.js maps each Arabic text of the site to English (keys made by
   i18n/extract.py, `${...}` parts as {#}), and every text node, label and alert is swapped as it appears.
   Technical terms are written in English in both languages. Load this first in <head>, before any other script. */
(function () {
  var KT = "itlab.theme", KL = "itlab.lang", root = document.documentElement;
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  /* ---------- theme ---------- */
  var theme = get(KT) || (window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  root.setAttribute("data-theme", theme);
  function setTheme(t) {
    theme = t; put(KT, t); root.setAttribute("data-theme", t);
    window.dispatchEvent(new CustomEvent("themechange", { detail: t }));
    paint();
  }

  /* ---------- language ---------- */
  var lang = get(KL) === "en" ? "en" : "ar";
  root.lang = lang; root.dir = lang === "en" ? "ltr" : "rtl"; root.setAttribute("data-lang", lang);
  function setLang(l) { put(KL, l); location.reload(); }

  var css = document.createElement("style");
  css.textContent =
    'html[dir="ltr"] body,html[dir="ltr"] .volpop{direction:ltr}' +
    ".prefs{display:inline-flex;gap:4px;align-items:center}" +
    ".prefs button{display:grid;place-items:center;min-width:34px;height:34px;padding:0 8px;border-radius:10px;border:1px solid var(--line,rgba(0,0,0,.15));background:transparent;color:inherit;cursor:pointer;font:600 .8rem/1 var(--f-mono,monospace)}" +
    ".prefs button:hover{border-color:var(--accent,#0e8f9d)}.prefs svg{width:17px;height:17px}" +
    ".prefs.float{position:fixed;z-index:70;bottom:calc(env(safe-area-inset-bottom,0px) + 12px);inset-inline-start:12px;padding:5px;border-radius:14px;background:var(--surface,var(--glass,#fff));border:1px solid var(--line,rgba(0,0,0,.15));box-shadow:0 8px 24px rgba(0,0,0,.12)}";
  (document.head || root).appendChild(css);

  var MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>';
  var SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var box = null;
  function paint() {
    if (!box) return;
    var tb = box.querySelector("[data-t]"), lb = box.querySelector("[data-l]");
    tb.innerHTML = theme === "dark" ? SUN : MOON;
    tb.title = tb.ariaLabel = lang === "en" ? (theme === "dark" ? "Light mode" : "Night mode") : (theme === "dark" ? "الوضع النهاري" : "الوضع الليلي");
    lb.textContent = lang === "en" ? "ع" : "EN";
    lb.title = lb.ariaLabel = lang === "en" ? "العربية" : "English";
    lb.lang = lang === "en" ? "ar" : "en";
  }
  function mount() {
    if (box) return;
    box = document.createElement("span"); box.className = "prefs"; box.setAttribute("data-no-tr", "");
    box.innerHTML = '<button type="button" data-l></button><button type="button" data-t></button>';
    box.querySelector("[data-t]").addEventListener("click", function () { setTheme(theme === "dark" ? "light" : "dark"); });
    box.querySelector("[data-l]").addEventListener("click", function () { setLang(lang === "en" ? "ar" : "en"); });
    var slot = document.getElementById("prefsSlot"), spacer = document.querySelector(".topbar .spacer");
    if (slot) slot.appendChild(box);
    else if (spacer) spacer.parentNode.insertBefore(box, spacer.nextSibling);
    else { box.classList.add("float"); document.body.appendChild(box); }
    paint();
  }

  /* ---------- translation ---------- */
  var D = null, TPL = [], IDX = {};
  var AR = /[ء-ي]/, ARL = /[ء-غـ-ٰٟ-ۓ]/, WORD = /[\wء-غـ-ٰٟ-ۓ]/;
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  function prep() {
    if (D) return;
    D = window.I18N_EN || {}; var extra = {};
    for (var k in D) {
      if (k.indexOf("{#}") >= 0) {
        var parts = k.split("{#}"), anchor = parts.slice().sort(function (a, b) { return b.length - a.length; })[0].trim();
        if (anchor.length < 2) continue;
        TPL.push({ re: new RegExp("^" + parts.map(esc).join("(.*?)") + "$"), anchor: anchor, en: D[k], w: parts.join("").length });
        /* a {#} is often an element (an icon, a <b>), which splits the text: each piece is then its own text node */
        var ep = D[k].split("{#}");
        if (ep.length === parts.length) for (var p = 0; p < parts.length; p++) {
          var ap = parts[p].trim(), en = ep[p].trim();
          if (ap.length > 2 && AR.test(ap) && en && extra[ap] == null && D[ap] == null) extra[ap] = en;
        }
      } else if (k.length >= 1) {
        var h = k.charAt(0); (IDX[h] = IDX[h] || []).push(k);
      }
    }
    for (var e in extra) { D[e] = extra[e]; var h2 = e.charAt(0); (IDX[h2] = IDX[h2] || []).push(e); }
    TPL.sort(function (a, b) { return b.w - a.w; });   /* the most specific template wins */
    for (var c in IDX) IDX[c].sort(function (a, b) { return b.length - a.length; });
  }
  function punct(s) { return s.replace(/\s*،\s*/g, ", ").replace(/؟/g, "?").replace(/؛/g, ";").replace(/[«»]/g, '"'); }
  function core(n, depth) {
    if (D[n] != null) return D[n];
    if (depth < 3) for (var i = 0; i < TPL.length; i++) {
      var t = TPL[i]; if (n.indexOf(t.anchor) < 0) continue;
      var m = t.re.exec(n); if (!m) continue;
      var g = 1; return t.en.replace(/\{#\}/g, function () { var v = m[g++] || ""; return AR.test(v) ? core(v.trim(), depth + 1) : v; });
    }
    /* pieces: replace every known text found at a word start, longest first */
    var out = "", j = 0, hit = false;
    while (j < n.length) {
      var ch = n.charAt(j), list = IDX[ch];
      if (list && (j === 0 || !WORD.test(n.charAt(j - 1)))) {
        for (var q = 0; q < list.length; q++) {
          var key = list[q];
          if (n.substr(j, key.length) === key && !ARL.test(n.charAt(j + key.length) || "") && (AR.test(key))) { out += D[key]; j += key.length; hit = true; ch = null; break; }
        }
        if (ch === null) continue;
      }
      out += ch; j++;
    }
    if (!hit && !/\d\s*(ج|جنيه|جنيهاً)(?![\u0621-\u064A])/.test(n)) return n;
    return punct(out).replace(/(\d)\s*(?:ج|جنيهاً|جنيه)(?![\u0621-\u064A])/g, "$1 EGP");
  }
  var cache = new Map();
  function tr(s) {
    if (lang !== "en" || !s || !AR.test(s)) return s;
    var n = s.replace(/\s+/g, " ").trim();
    var r = cache.get(n);
    if (r === undefined) { r = core(n, 0); cache.set(n, r); }
    if (r === n) return s;
    var lead = /^\s*/.exec(s)[0], tail = /\s*$/.exec(s)[0];
    return (lead ? " " : "") + r + (tail ? " " : "");
  }
  var ATTRS = ["placeholder", "title", "aria-label", "alt"];
  function skip(el) { return el && (el.closest && el.closest("[data-no-tr],script,style,textarea")); }
  function node(nd) {
    if (nd.nodeType === 3) { if (!skip(nd.parentNode)) { var v = tr(nd.data); if (v !== nd.data) nd.data = v; } return; }
    if (nd.nodeType !== 1 || skip(nd)) return;
    for (var a = 0; a < ATTRS.length; a++) { var at = nd.getAttribute(ATTRS[a]); if (at && AR.test(at)) nd.setAttribute(ATTRS[a], tr(at)); }
    if ((nd.tagName === "INPUT" && /^(button|submit)$/.test(nd.type)) && AR.test(nd.value)) nd.value = tr(nd.value);
    var w = document.createTreeWalker(nd, 5), x;
    while ((x = w.nextNode())) {
      if (x.nodeType === 3) { if (AR.test(x.data) && !skip(x.parentNode)) { var y = tr(x.data); if (y !== x.data) x.data = y; } }
      else if (x !== nd) for (var b = 0; b < ATTRS.length; b++) { var av = x.getAttribute(ATTRS[b]); if (av && AR.test(av) && !skip(x)) x.setAttribute(ATTRS[b], tr(av)); }
    }
  }
  function start() {
    if (document.title) document.title = tr(document.title);
    node(document.body);
    new MutationObserver(function (list) {
      for (var i = 0; i < list.length; i++) {
        var m = list[i];
        if (m.type === "characterData") node(m.target);
        else if (m.type === "attributes") node(m.target);
        else for (var j = 0; j < m.addedNodes.length; j++) node(m.addedNodes[j]);
      }
      if (AR.test(document.title)) document.title = tr(document.title);
    }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  if (lang === "en") {
    var nA = window.alert, nC = window.confirm, nP = window.prompt;
    window.alert = function (m) { return nA.call(window, tr(String(m))); };
    window.confirm = function (m) { return nC.call(window, tr(String(m))); };
    window.prompt = function (m, d) { return nP.call(window, tr(String(m)), d); };
    /* text drawn into the 3D scene (signs, shelf labels, the lab monitor) goes through the same dictionary */
    var C2 = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype;
    if (C2) ["fillText", "strokeText", "measureText"].forEach(function (f) {
      var o = C2[f]; C2[f] = function (t) { var a = Array.prototype.slice.call(arguments); if (typeof t === "string" && AR.test(t)) { if (!D) prep(); a[0] = tr(t); } return o.apply(this, a); };
    });
    if (!window.I18N_EN) {
      var me = document.currentScript, v = me && /\?v=[\w]+/.exec(me.src);
      document.write('<script src="i18n-en.js' + (v ? v[0] : "") + '"><\/script>');
    }
  }
  window.LabPrefs = { tr: tr, lang: lang, get theme() { return theme; }, setTheme: setTheme, setLang: setLang, mount: mount };
  window.tr = tr;
  function ready() { if (lang === "en") { D = null; TPL = []; IDX = {}; cache.clear(); prep(); start(); } mount(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready); else ready();
})();
