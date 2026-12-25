/* Teach-kit schema helper. Kit files assign into window.TEACH_KITS[page]. */
(function () {
  window.TEACH_KITS = window.TEACH_KITS || {};
  window.TeachKit = {
    get(page) {
      const k = window.TEACH_KITS && window.TEACH_KITS[page];
      return k || null;
    },
    lang() {
      const ar = document.documentElement.lang === "ar" || document.documentElement.classList.contains("lang-ar");
      return ar ? "ar" : "en";
    },
    text(obj) {
      if (!obj) return "";
      if (typeof obj === "string") return obj;
      const lang = this.lang();
      return obj[lang] || obj.en || obj.ar || "";
    }
  };
})();
