/* Contextual Practical Mode — curated scenarios only.
   P is available solely when a scenario matches the current page + reveal stage.
   Pages 01–07 and 21–30 intentionally register nothing (theory / on-slide labs). */
(function () {
  const SCENARIOS = [
    {
      id: "p08-shell",
      page: 8,
      minStage: 8,
      maxStage: 10,
      class: "PRACTICAL_AVAILABLE",
      title: {
        en: "Discover your real shell",
        ar: "اكتشف الـ Shell الحقيقي"
      },
      lab: { l: "l2", s: "shell" }
    },
    {
      id: "p09-fhs",
      page: 9,
      minStage: 4,
      maxStage: 8,
      class: "PRACTICAL_AVAILABLE",
      title: {
        en: "Explore the file system tree",
        ar: "استكشف شجرة نظام الملفات"
      },
      lab: { l: "l3", s: "where" }
    },
    {
      id: "p10-anatomy",
      page: 10,
      minStage: 6,
      maxStage: 10,
      class: "PRACTICAL_AVAILABLE",
      title: {
        en: "Command anatomy and man pages",
        ar: "تشريح الأمر وصفحات man"
      },
      lab: { l: "l3", s: "help" }
    },
    {
      id: "p11-nav",
      page: 11,
      minStage: 4,
      maxStage: 11,
      class: "PRACTICAL_AVAILABLE",
      title: {
        en: "Navigate with cd like a developer",
        ar: "تنقّل بـ cd كمهندس"
      },
      lab: { l: "l3", s: "nav" }
    },
    {
      id: "p12-paths",
      page: 12,
      minStage: 4,
      maxStage: 10,
      class: "PRACTICAL_AVAILABLE",
      title: {
        en: "Absolute vs relative paths in the lab",
        ar: "مسارات مطلقة ونسبية في المعمل"
      },
      lab: { l: "l3", s: "nav" }
    },
    {
      id: "p13-hidden",
      page: 13,
      minStage: 4,
      maxStage: 11,
      class: "PRACTICAL_AVAILABLE",
      title: {
        en: "Hidden files and long listings",
        ar: "الملفات المخفية والعرض التفصيلي"
      },
      lab: { l: "l3", s: "where" }
    },
    {
      id: "p14-create",
      page: 14,
      minStage: 4,
      maxStage: 12,
      class: "PRACTICAL_AVAILABLE",
      title: {
        en: "Create project files and directories",
        ar: "أنشئ ملفات ومجلدات المشروع"
      },
      lab: { l: "l4", s: "text" }
    },
    {
      id: "p15-cpmv",
      page: 15,
      minStage: 4,
      maxStage: 13,
      class: "PRACTICAL_AVAILABLE",
      title: {
        en: "Copy, move, and delete safely",
        ar: "انسخ وانقل واحذف بأمان"
      },
      lab: { l: "l4", s: "cpmv" }
    },
    {
      id: "p16-edit",
      page: 16,
      minStage: 5,
      maxStage: 14,
      class: "PRACTICAL_AVAILABLE",
      title: {
        en: "Read and edit files in the lab",
        ar: "اقرأ وعدّل الملفات في المعمل"
      },
      lab: { l: "l4", s: "nano" }
    },
    {
      id: "p17-redir-core",
      page: 17,
      minStage: 3,
      maxStage: 8,
      class: "PRACTICAL_AVAILABLE",
      title: {
        en: "Redirect output into files",
        ar: "أعد توجيه الخرج إلى ملفات"
      },
      lab: { free: true },
      kitPage: 17
    },
    {
      id: "p17-system-report",
      page: 17,
      minStage: 9,
      maxStage: 12,
      class: "INTEGRATED_ENGINEERING_TASK",
      title: {
        en: "Build a system report with redirection",
        ar: "ابنِ تقرير نظام بإعادة التوجيه"
      },
      lab: { free: true },
      kitPage: 17
    },
    {
      id: "p18-pipeline",
      page: 18,
      minStage: 3,
      maxStage: 16,
      class: "PRACTICAL_AVAILABLE",
      title: {
        en: "Build an error-report pipeline",
        ar: "ابنِ خط أنابيب لتقرير الأخطاء"
      },
      lab: { free: true },
      kitPage: 18
    },
    {
      id: "p18-chaining",
      page: 18,
      minStage: 9,
      maxStage: 16,
      class: "PRACTICAL_AVAILABLE",
      title: {
        en: "Chain commands with && and ||",
        ar: "اربط الأوامر بـ && و ||"
      },
      lab: { free: true },
      kitPage: 18
    },
    {
      id: "p19-search",
      page: 19,
      minStage: 5,
      maxStage: 14,
      class: "PRACTICAL_AVAILABLE",
      title: {
        en: "Search like an engineer (find / grep)",
        ar: "ابحث كمهندس (find / grep)"
      },
      lab: { l: "l4", s: "grep" }
    },
    {
      id: "p20-archive",
      page: 20,
      minStage: 5,
      maxStage: 13,
      class: "PRACTICAL_AVAILABLE",
      title: {
        en: "Package and restore with tar",
        ar: "احزم واستعد بـ tar"
      },
      lab: { l: "l4", s: "tar" }
    }
  ];

  function matches(sc, page, stage) {
    if (!sc || sc.page !== page) return false;
    if (stage == null || stage < 1) return false;
    if (stage < (sc.minStage || 1)) return false;
    if (sc.maxStage != null && stage > sc.maxStage) return false;
    return true;
  }

  window.PRACTICAL_SCENARIOS = SCENARIOS;
  window.PracticalRegistry = {
    all() {
      return SCENARIOS.slice();
    },
    forPageStage(page, stage) {
      return SCENARIOS.filter((sc) => matches(sc, page, stage));
    },
    byId(id) {
      return SCENARIOS.find((sc) => sc.id === id) || null;
    }
  };
})();
