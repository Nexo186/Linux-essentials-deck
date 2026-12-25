/* Optional VFS seed for free-lab teach demos (pages 17 & 18).
 *
 * WIRING (do not edit lab.js core logic — add one script tag only):
 *   In linuxlab/linux.html, after vfs.js and before lab.js:
 *     <script src="teach-kits/seed-redir-pipes.js"></script>
 *
 * OPEN:
 *   linuxlab/linux.html?kit=17   → ~/teach-p17 tree + empty reports/
 *   linuxlab/linux.html?kit=18   → ~/teach-p18 + app.log (matches deck page 18)
 *
 * MANUAL (console after lab loads):
 *   plantTeachKit(17)  or  plantTeachKit(18)
 *
 * When the deck adds ?kit=N to the free-lab URL on P-key, this auto-runs on load.
 */
(function () {
  const APP_LOG = [
    "INFO Server started",
    "ERROR Database timeout",
    "INFO User connected",
    "ERROR Invalid token",
    "ERROR Database timeout",
    "WARNING High memory usage",
    "ERROR Connection refused",
    "ERROR Invalid token",
    "INFO Request completed",
    "ERROR Database timeout",
    "ERROR Connection refused",
    "INFO Server ready"
  ].join("\n");

  const SPECS = {
    17: {
      "~/teach-p17": null,
      "~/teach-p17/reports": null,
      "~/teach-p17/README.txt": "مساحة تدريب إعادة التوجيه — صفحة 17.\nاستخدم system-report.txt و errors.log.\n"
    },
    18: {
      "~/teach-p18": null,
      "~/teach-p18/app.log": APP_LOG + "\n",
      "~/teach-p18/README.txt": "مساحة تدريب الأنابيب — صفحة 18.\nالملف app.log مطابق لسيناريو الشرائح.\n"
    }
  };

  function plant(page) {
    const V = window.VFS;
    if (!V || !V.plant) {
      console.warn("[teach-kit seed] VFS not ready");
      return false;
    }
    const spec = SPECS[page];
    if (!spec) {
      console.warn("[teach-kit seed] unknown kit page:", page);
      return false;
    }
    V.plant(spec);
    try {
      if (window.LAB && window.LAB.render) window.LAB.render(null);
    } catch (e) { /* lab may not be booted yet */ }
    return true;
  }

  function kitFromQuery() {
    try {
      const n = parseInt(new URLSearchParams(location.search).get("kit"), 10);
      return SPECS[n] ? n : null;
    } catch (e) {
      return null;
    }
  }

  window.plantTeachKit = plant;
  window.TEACH_KIT_SEEDS = { pages: Object.keys(SPECS).map(Number), specs: SPECS };

  /* Plant after lab.js boots so a saved free-lab machine does not wipe the teach tree,
     and so LAB.render can refresh the GUI. */
  function tryAuto() {
    const page = kitFromQuery();
    if (page == null) return;
    let n = 0;
    const tick = () => {
      if (window.VFS && window.VFS.plant && (window.LAB || n > 40)) {
        plant(page);
        return;
      }
      n += 1;
      if (n < 80) setTimeout(tick, 50);
    };
    tick();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", tryAuto);
  } else {
    tryAuto();
  }
})();