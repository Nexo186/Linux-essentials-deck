/* Linux Lab · the animated explainer videos of lesson 1 (lecture 1). One video for each point of the lesson; the lesson
   opens it before the practical part. Scenes are drawn on a 1280×720 stage with Motion (motion.js). */
(function () {
  const V = window.VIDEOS = window.VIDEOS || {};
  const S = (dur, build) => ({ dur, build });
  const head = (b, html, at, y) => { const e = b.box(html, { cls: "mv-h", y: y == null ? 50 : y }); b.in(e, at || .2, "down", .6); return e; };
  const intro = (kick, title, cap) => S(6, b => { b.bg(); b.title(kick, title, .3); b.cap(.3, cap); });
  const summary = (items, capLast, dur) => S(dur || 4 + items.length * 1.9, b => {
    b.bg(); b.bullets(items, { x: 150, y: 110, w: 980, at: .3, gap: 1.8 });
    b.cap(.3, "الخلاصة:"); items.forEach((t, i) => b.cap(.9 + i * 1.8, t)); if (capLast) b.cap(1.2 + items.length * 1.8, capLast);
  });
  /* move an element in from (dx,dy) */
  const fly = (b, el, at, dx, dy, dur) => { b.set(el, { x: dx, y: dy, o: 0, s: .5 }); b.to(el, at, dur || .9, { x: 0, y: 0, o: 1, s: 1 }, "back"); };

  /* =============================================================== 1 · what is an operating system */
  V["l1-os"] = { title: "ما هو نظام التشغيل؟", scenes: [
    intro("الدرس 1 · النقطة 1", "ما هو <em>نظام التشغيل</em>؟", "في هذا الفيديو ستعرف ما هو نظام التشغيل، ومن يتعامل مع من داخل الكمبيوتر."),

    S(12, b => {
      b.bg();
      const m = b.monitor({ x: 390, y: 70, w: 500 }); b.in(m.el, .2, "up", .8);
      const pw = b.box("⏻", { cls: "mv-dot", x: 608, y: 520, style: "width:64px;height:64px;font-size:36px" }); b.in(pw, .6, "pop"); b.glow(pw, 1.1, 1.2);
      const t1 = b.box("Boot program", { parent: m.screen, x: 26, y: 26, style: "font:24px 'Ubuntu Mono',monospace;color:#ddd" }); b.in(t1, 1.8, "fade", .3);
      const bar = b.box('<i style="display:block;height:100%;width:0;background:#e95420;border-radius:8px"></i>', { parent: m.screen, x: 26, y: 70, w: 420, h: 14, style: "background:#333;border-radius:8px;overflow:hidden" });
      b.in(bar, 1.9, "fade", .2); b.fn(2.1, 2.4, p => { bar.firstChild.style.width = p * 100 + "%"; });
      const t2 = b.box("Loading Linux…", { parent: m.screen, x: 26, y: 100, style: "font:24px 'Ubuntu Mono',monospace;color:#8ae234" }); b.in(t2, 4.4, "fade", .3);
      const desk = b.box("", { parent: m.screen, x: 0, y: 0, w: 472, h: 284, style: "background:radial-gradient(circle at 70% 30%,#e95420,#77216f 60%,#2a0c24)" }); b.in(desk, 7.4, "fade", .8);
      const peng = b.box("🐧", { parent: m.screen, x: 186, y: 80, style: "font-size:96px" }); b.in(peng, 6.4, "pop");
      const dock = b.box("📁 🦊 ⌨ 📝", { parent: m.screen, x: 8, y: 60, w: 52, style: "display:grid;gap:10px;font-size:30px;padding:10px 6px;border-radius:12px;background:rgba(0,0,0,.35)" }); b.in(dock, 8.2, "right", .6);
      const tag = b.box("نظام التشغيل جاهز ✓", { cls: "mv-tag g", x: 520, y: 610 }); b.in(tag, 9, "up");
      b.cap(.2, "تخيّل أنك ضغطت زر تشغيل الكمبيوتر الآن…");
      b.cap(1.8, "أول ما يعمل برنامج صغير اسمه <b>برنامج الإقلاع (Boot program)</b>.");
      b.cap(4.4, "وظيفته الوحيدة أن يحمّل أهم برنامج في الجهاز…");
      b.cap(6.6, "وهو <b>نظام التشغيل</b>. بعد تحميله يصبح الجهاز جاهزاً لتستخدمه.");
    }),

    S(13, b => {
      b.bg();
      head(b, "نظام التشغيل · <em>Operating System</em>", .2);
      const os = b.chip("🐧", "نظام التشغيل", { x: 490, y: 230, w: 300, h: 230, color: "#0e8f9d" }); b.in(os, .8, "pop");
      const hw = b.chip("🔩", "Hardware", { x: 70, y: 245, w: 300, h: 200, sub: "المكونات المادية", color: "#5b6770" }); b.in(hw, 2.4, "right");
      const sw = b.chip("🧩", "Software", { x: 910, y: 245, w: 300, h: 200, sub: "البرمجيات", color: "#b8327a" }); b.in(sw, 3.2, "left");
      b.arrow(485, 345, 380, 345, 4, .6); b.arrow(795, 345, 900, 345, 4.3, .6);
      const t = b.box("يدير موارد الجهاز", { cls: "mv-tag", x: 520, y: 520 }); b.in(t, 5, "up");
      b.glow(os, 5, 2.5);
      b.cap(.2, "<b>نظام التشغيل (Operating System)</b> هو البرنامج الأساسي في الكمبيوتر.");
      b.cap(2.4, "يدير المكونات المادية <b>(Hardware)</b>: المعالج والذاكرة والشاشة…");
      b.cap(3.2, "ويدير البرمجيات <b>(Software)</b>: كل البرامج التي تعمل على الجهاز.");
      b.cap(5.2, "أي أنه هو المسؤول عن إدارة كل موارد الجهاز.");
    }),

    S(11, b => {
      b.bg();
      const u = b.chip("👤", "أنت", { x: 70, y: 250, w: 260, h: 220, sub: "المستخدم", color: "#e95420" }); b.in(u, .3, "right");
      const hw = b.chip("🖥", "الجهاز", { x: 950, y: 250, w: 260, h: 220, sub: "Hardware", color: "#5b6770" }); b.in(hw, .6, "left");
      const gap = b.box("؟", { x: 600, y: 300, style: "font-size:110px;color:rgba(255,255,255,.35)" }); b.in(gap, 1.4, "fade"); b.out(gap, 3.2);
      const br = b.box("🐧 نظام التشغيل", { cls: "mv-piece", x: 350, y: 305, w: 580, h: 110, style: "background:linear-gradient(90deg,#0e8f9d,#0b6f7a)" });
      b.set(br, { y: -260, o: 0 }); b.to(br, 3.3, 1, { y: 0, o: 1 }, "back");
      const tag = b.box("وسيط (bridge)", { cls: "mv-tag b", x: 540, y: 455 }); b.in(tag, 4.6, "up");
      const dot = b.box("طلب", { cls: "mv-dot", x: 300, y: 328, style: "width:auto;padding:0 18px;border-radius:99px;font-size:26px;height:64px" });
      b.set(dot, { o: 0 }); b.to(dot, 6, .3, { o: 1 }); b.to(dot, 6.3, 2.2, { x: 640 }, "inout"); b.out(dot, 8.6, .3);
      b.glow(hw, 8.4, 1.5);
      b.cap(.3, "بينك وبين الأجهزة الإلكترونية داخل الكمبيوتر فجوة كبيرة: أنت لا تفهم لغتها، وهي لا تفهم لغتك.");
      b.cap(3.3, "نظام التشغيل هو <b>الوسيط (bridge)</b> الذي يربط بينكما.");
      b.cap(6, "كل طلب منك يعبر من خلاله حتى يصل إلى الجهاز.");
    }),

    S(16, b => {
      b.bg();
      head(b, "من يتعامل <em>مع من</em>؟", .2, 30);
      const L = b.stack([
        { icon: "🔩", t: "Hardware", d: "المكونات المادية", c: "#5b6770" },
        { icon: "🐧", t: "Operating System", d: "نظام التشغيل", c: "#0e8f9d" },
        { icon: "🧩", t: "Applications", d: "التطبيقات", c: "#b8327a" },
        { icon: "👤", t: "User", d: "المستخدم", c: "#e95420" }
      ], { x: 330, y: 130, w: 620, h: 100, gap: 16, at: .8, step: 1.3 });
      [[0, 1, 6], [1, 2, 7], [2, 3, 8]].forEach(([a, c, at]) => {
        const ya = 130 + (3 - a) * 116 + 20, yc = 130 + (3 - c) * 116 + 80;
        b.arrow(985, ya, 985, yc, at, .5, "#7ee2a8", { bend: -30, width: 5 }); b.arrow(1010, yc, 1010, ya, at + .25, .5, "#7ee2a8", { bend: -30, width: 5 });
      });
      const ok = b.box("✓ كل طبقة مع جارتها فقط", { cls: "mv-tag g", x: 940, y: 620, style: "font-size:22px" }); b.in(ok, 8.8, "up");
      const bad = b.arrow(300, 170, 300, 520, 10.4, .8, "#ff4d4d", { bend: 60, dash: "14 12" });
      const x = b.box("✕", { cls: "mv-x", x: 180, y: 270, style: "font-size:110px" }); b.in(x, 11.3, "pop");
      b.cap(.8, "من الأسفل: <b>المكونات المادية (Hardware)</b>: المعالج والذاكرة والشاشة ولوحة المفاتيح.");
      b.cap(2.1, "فوقها <b>نظام التشغيل</b>.");
      b.cap(3.4, "ثم <b>التطبيقات (Applications)</b> مثل المتصفح والطرفية.");
      b.cap(4.7, "وفي الأعلى أنت: <b>المستخدم (User)</b>.");
      b.cap(6, "القاعدة المهمة: كل طبقة تتعامل فقط مع الطبقة المجاورة لها.");
      b.cap(10.4, "لذلك <b>المستخدم لا يتعامل مع المكونات المادية مباشرة أبداً</b>، بل مع التطبيقات فقط.");
    }),

    S(17, b => {
      b.bg();
      head(b, "رحلة <em>حرف A</em>", .1, 24);
      const L = b.stack([
        { icon: "🔩", t: "Hardware", c: "#5b6770" }, { icon: "🐧", t: "Linux", c: "#0e8f9d" }, { icon: "📝", t: "Writer", c: "#b8327a" }, { icon: "👤", t: "User", c: "#e95420" }
      ], { x: 470, y: 130, w: 460, h: 96, gap: 18, at: .2, step: .25 });
      const ys = [130, 244, 358, 472];  /* user, app, os, hw */
      const dot = b.box("A", { cls: "mv-dot", x: 380, y: ys[0] + 16 });
      b.in(dot, 1.4, "pop");
      const said = ["تضغط حرف A على لوحة المفاتيح", "برنامج Writer يطلب من النظام كتابة الحرف", "النظام يقرأ الإشارة ويخاطب كارت الشاشة", "لوحة المفاتيح أرسلت الإشارة وكارت الشاشة رسم الحرف"];
      const back = ["الشاشة حدّثت الصورة", "النظام أعاد النتيجة للتطبيق", "البرنامج عرض الحرف في المستند", "ظهر الحرف أمامك ✓"];
      const box = (txt, at, until, c) => { const e = b.box(txt, { cls: "mv-card", x: 40, y: 0, w: 320, style: `font-size:24px;line-height:1.5;padding:16px 18px;border-color:${c}` }); return e; };
      said.forEach((s, i) => {
        const at = 1.8 + i * 1.9;
        if (i) b.to(dot, at - .5, .5, { y: ys[i] - ys[0] }, "inout");
        b.glow(L[3 - i], at - .1, 1.6);
        const e = box(s); b.set(e, { y: ys[i] + 4 }); b.in(e, at, "right", .5); b.out(e, at + 1.6, .3);
      });
      back.forEach((s, i) => {
        const at = 9.8 + i * 1.6, lvl = 3 - i;
        b.to(dot, at - .45, .45, { y: ys[lvl] - ys[0] }, "inout");
        b.glow(L[i], at - .1, 1.3);
        const e = box(s); e.style.left = "960px"; e.style.borderColor = "#24a35f"; b.set(e, { y: ys[lvl] + 4 }); b.in(e, at, "left", .5); b.out(e, at + 1.4, .3);
      });
      b.cap(1.8, "لنتابع ما يحدث عندما تكتب حرف A في برنامج Writer…");
      b.cap(3.7, "الطلب ينزل: من المستخدم، إلى التطبيق، إلى نظام التشغيل، إلى الجهاز.");
      b.cap(9.8, "ثم تعود النتيجة صاعدة بالطريق نفسه حتى يظهر الحرف أمامك.");
      b.cap(14.5, "كل هذا في جزء من الثانية، وأنت لم تتعامل إلا مع التطبيق.");
    }),

    S(9, b => {
      b.bg();
      head(b, "أشهر <em>أنظمة التشغيل</em>", .2);
      const w = b.chip("🪟", "Windows", { x: 110, y: 190, w: 300, h: 270, sub: "Microsoft", color: "#3b82f6" });
      const m = b.chip("🍎", "macOS", { x: 490, y: 190, w: 300, h: 270, sub: "Apple", color: "#9ca3af" });
      const l = b.chip("🐧", "Linux", { x: 870, y: 190, w: 300, h: 270, sub: "مجاني · مفتوح المصدر", color: "#e95420" });
      b.in(w, .8, "pop"); b.in(m, 1.4, "pop"); b.in(l, 2, "pop");
      b.to(w, 4.4, .5, { o: .35, s: .92 }); b.to(m, 4.4, .5, { o: .35, s: .92 }); b.to(l, 4.4, .6, { s: 1.08 }, "back"); b.glow(l, 4.5, 4);
      const t = b.box("موضوع هذا المقرر", { cls: "mv-tag", x: 905, y: 500 }); b.in(t, 5, "up");
      b.cap(.8, "أشهر أنظمة التشغيل: <b>Windows</b> من Microsoft، و<b>macOS</b> من Apple…");
      b.cap(2, "و<b>Linux</b>: نظام مجاني ومفتوح المصدر.");
      b.cap(4.6, "وLinux هو موضوع هذا المقرر، وهو النظام الذي يعمل على جهاز المعمل.");
    }),

    summary(["نظام التشغيل يدير الـ Hardware والـ Software", "يعمل وسيطاً بين المستخدم والجهاز", "المستخدم ← التطبيقات ← نظام التشغيل ← الجهاز", "يحمّله برنامج الإقلاع (Boot program)"], "والآن دورك: اطلب من نظام التشغيل الوقت والتاريخ بنفسك على الجهاز.")
  ] };

  /* =============================================================== 2 · the story of Linux */
  V["l1-history"] = { title: "قصة Linux", scenes: [
    intro("الدرس 1 · النقطة 2", "قصة <em>Linux</em>", "من أين جاء Linux؟ القصة تبدأ قبل ميلاده بعشرين سنة."),

    S(13, b => {
      b.bg();
      const y = b.box("1970s", { cls: "mv-year", x: 1010, y: 120, style: "font-size:34px" }); b.in(y, .3, "pop");
      const c = b.box("<h3>Unix</h3><p>طوّرته معامل AT&amp;T Bell Labs. قوي، ويدعم عدة مستخدمين.</p>", { cls: "mv-card", x: 150, y: 110, w: 820 }); b.in(c, 1, "left");
      const tags = [["💰 غالٍ", ""], ["🏢 تجاري", "m"], ["🔒 مغلق المصدر", "d"]].map(([t, k], i) => { const e = b.box(t, { cls: "mv-tag " + k, x: 700 - i * 260, y: 330 }); b.in(e, 4 + i * .9, "pop"); return e; });
      const st = b.chip("🎓", "الطلاب والهواة", { x: 470, y: 440, w: 340, h: 190, cls: "sm", color: "#0e8f9d" }); b.in(st, 7.4, "up");
      const x = b.box("✕", { cls: "mv-x", x: 820, y: 450, style: "font-size:130px" }); b.in(x, 8.6, "pop");
      b.cap(.3, "في السبعينيات طوّرت معامل <b>AT&amp;T Bell Labs</b> نظاماً اسمه <b>Unix</b>.");
      b.cap(1.8, "كان قوياً جداً، ويستطيع أن يعمل عليه أكثر من مستخدم في وقت واحد.");
      b.cap(4, "لكنه كان <b>غالياً، وتجارياً، ومغلق المصدر</b>…");
      b.cap(7.4, "فلم يكن متاحاً للطلاب والهواة.");
    }),

    S(14, b => {
      b.bg();
      const y = b.box("1983", { cls: "mv-year", x: 1010, y: 90 }); b.in(y, .3, "pop");
      const rs = b.chip("🧔", "Richard Stallman", { x: 960, y: 290, w: 300, h: 240, sub: "مؤسس مشروع GNU", cls: "sm", color: "#b8327a" }); b.in(rs, 1, "left");
      const fr = b.box("مجاني · مفتوح المصدر", { cls: "mv-tag g", x: 975, y: 560 }); b.in(fr, 2.8, "up");
      const pcs = ["أدوات", "مكتبات", "مترجم", "محرر"].map((t, i) => { const e = b.box(t, { cls: "mv-piece", x: 140 + (i % 2) * 260, y: 130 + Math.floor(i / 2) * 170, w: 240, h: 150, style: "background:linear-gradient(135deg,#b8327a,#77216f)" }); b.in(e, 4 + i * .6, "pop"); return e; });
      const k = b.box("Kernel ؟", { cls: "mv-piece", x: 270, y: 470, w: 240, h: 150, style: "border:4px dashed #f6a03d;color:#ffd7c2;background:rgba(246,160,61,.08)" }); b.in(k, 8, "pop"); b.glow(k, 8.6, 5);
      b.cap(.3, "في عام <b>1983</b> قرر <b>Richard Stallman</b> أن يصنع البديل…");
      b.cap(1.8, "بدأ مشروع <b>GNU</b>: نظام شبيه بـ Unix، لكن <b>مجاني ومفتوح المصدر</b> للجميع.");
      b.cap(4, "كتب فريق GNU تقريباً كل الأدوات التي يحتاجها النظام…");
      b.cap(8, "لكن بقي ينقصهم أهم جزء: <b>النواة (Kernel)</b>، المحرك الأساسي للنظام.");
    }),

    S(12, b => {
      b.bg();
      const y = b.box("1991", { cls: "mv-year", x: 1010, y: 90 }); b.in(y, .3, "pop");
      const lt = b.chip("👨‍💻", "Linus Torvalds", { x: 960, y: 290, w: 300, h: 240, sub: "طالب جامعي · فنلندا", cls: "sm", color: "#e95420" }); b.in(lt, 1, "left");
      const kn = b.box("🐧 Linux Kernel", { cls: "mv-piece", x: 380, y: 230, w: 380, h: 170, style: "background:linear-gradient(135deg,#e95420,#b8327a);font-size:40px" });
      b.in(kn, 4.6, "pop"); b.glow(kn, 5.2, 2);
      const gl = b.chip("🌍", "على الإنترنت", { x: 90, y: 420, w: 260, h: 190, cls: "sm", color: "#0e8f9d" }); b.in(gl, 7.6, "up");
      b.arrow(390, 400, 300, 450, 7.2, .6);
      b.cap(.3, "وفي عام <b>1991</b>…");
      b.cap(1.2, "طالب جامعي فنلندي اسمه <b>Linus Torvalds</b> لم يكفه نظام Minix التعليمي الذي يدرس عليه.");
      b.cap(4.6, "فكتب بنفسه <b>نواة نظام تشغيل</b> كهواية، وسماها <b>Linux</b>.");
      b.cap(7.6, "ونشرها مجاناً على الإنترنت ليستخدمها ويطورها الجميع.");
    }),

    S(12, b => {
      b.bg();
      const y = b.box("1992", { cls: "mv-year", x: 1010, y: 90 }); b.in(y, .2, "pop");
      const pcs = ["أدوات", "مكتبات", "مترجم", "محرر"].map((t, i) => b.box(t, { cls: "mv-piece", x: 140 + (i % 2) * 260, y: 130 + Math.floor(i / 2) * 170, w: 240, h: 150, show: true, style: "background:linear-gradient(135deg,#b8327a,#77216f)" }));
      const slot = b.box("", { cls: "mv-piece", x: 270, y: 470, w: 240, h: 150, show: true, style: "border:4px dashed #f6a03d;background:transparent" });
      const kn = b.box("🐧 Kernel", { cls: "mv-piece", x: 700, y: 300, w: 240, h: 150, style: "background:linear-gradient(135deg,#e95420,#b8327a)" });
      b.in(kn, .6, "pop"); b.to(kn, 2.4, 1.4, { x: -430, y: 170 }, "inout"); b.out(slot, 3.6, .2);
      const name = b.box("GNU<em>/</em>Linux", { cls: "mv-title", x: 640, y: 380, w: 600, style: "font-size:84px;direction:ltr" }); b.in(name, 4.6, "zoom");
      const t = b.box("نظام تشغيل كامل ومجاني", { cls: "mv-tag g", x: 790, y: 530 }); b.in(t, 5.6, "up");
      b.cap(.6, "وفي <b>1992</b> اجتمعت القطعتان:");
      b.cap(2.4, "وضع المطورون <b>نواة Linux</b> في المكان الناقص بين <b>أدوات GNU</b>…");
      b.cap(4.6, "فاكتمل نظام تشغيل كامل ومجاني اسمه رسمياً <b>GNU/Linux</b>.");
    }),

    S(12, b => {
      b.bg();
      head(b, "Linux <em>اليوم</em>", .2);
      const s = b.chip("🖥🖥🖥", "أغلب خوادم الإنترنت", { x: 120, y: 180, w: 480, h: 250, color: "#0e8f9d" }); b.in(s, 1, "pop");
      const sec = b.chip("🔒", "آمن جداً", { x: 680, y: 180, w: 480, h: 250, color: "#24a35f" }); b.in(sec, 2.6, "pop");
      ["Ubuntu", "Fedora", "Debian", "Linux Mint"].forEach((d, i) => { const e = b.box(d, { cls: "mv-tag " + ["", "b", "m", "g"][i], x: 860 - i * 240, y: 520 }); b.in(e, 5.4 + i * .5, "up"); });
      b.cap(1, "اليوم يشغّل Linux <b>أغلب خوادم الإنترنت</b> في العالم…");
      b.cap(2.6, "لأنه آمن جداً، ومستقر، ومجاني.");
      b.cap(5.4, "ويصلك في صورة <b>توزيعات (Distributions)</b> مثل Ubuntu وFedora وDebian وMint.");
    }),

    S(13, b => {
      b.bg();
      const t = b.term({ x: 120, y: 90, w: 1040, h: 330 }); b.in(t.el, .2, "up");
      const a = t.line(.8, "uname -a", ["Linux linux-lab 6.8.0-45-generic x86_64 <mark>GNU/Linux</mark>"]);
      t.mark(a.end + .4, a.outs[0]);
      const g = b.box("GNU = الأدوات", { cls: "mv-tag m", x: 700, y: 470 }); b.in(g, a.end + 1.4, "up");
      const l = b.box("Linux = النواة", { cls: "mv-tag", x: 360, y: 470 }); b.in(l, a.end + 2.2, "up");
      const c = t.line(a.end + 4.4, "uname", ["<mark>Linux</mark>"]); t.mark(c.end + .3, c.outs[0]);
      b.cap(.8, "ويمكنك أن ترى القصة كلها على جهاز المعمل بأمر واحد: <code>uname -a</code>");
      b.cap(a.end + .4, "انظر إلى آخر السطر: <b>GNU/Linux</b>، أدوات GNU مع نواة Linux.");
      b.cap(a.end + 4.4, "أما <code>uname</code> وحده فيعرض اسم النواة فقط: <b>Linux</b>.");
    }),

    summary(["Unix (السبعينيات): قوي لكنه تجاري ومغلق المصدر", "GNU (1983) بدأه Richard Stallman: أدوات بلا نواة", "Linux (1991) كتبه Linus Torvalds: النواة", "1992: GNU + Linux = نظام كامل مجاني"], "والآن على الجهاز: اسأل النظام عن اسمه ونواته بنفسك.")
  ] };

  /* =============================================================== 3 · the parts of Linux */
  V["l1-parts"] = { title: "مكونات Linux", scenes: [
    intro("الدرس 1 · النقطة 3", "مكونات <em>Linux</em>", "نظام Linux مبني من أربع طبقات، مثل مبنى من أربعة أدوار."),

    S(13, b => {
      b.bg();
      head(b, "مبنى من <em>أربعة أدوار</em>", .2, 30);
      b.stack([
        { icon: "⚙️", t: "Kernel", d: "النواة", c: "#e95420" },
        { icon: "📚", t: "GNU & Tool Chain", d: "المكتبات", c: "#b8327a" },
        { icon: "🪟", t: "Graphical Environment", d: "الواجهة الرسومية", c: "#0e8f9d" },
        { icon: "📦", t: "Package Manager", d: "مدير الحزم", c: "#5b6770" }
      ], { x: 300, y: 130, w: 680, h: 100, gap: 16, at: 1, step: 2 });
      b.cap(1, "الدور الأول، الأساس: <b>النواة (Kernel)</b>.");
      b.cap(3, "فوقها <b>GNU &amp; Tool Chain</b>: مكتبات وأدوات.");
      b.cap(5, "ثم <b>الواجهة الرسومية (Graphical Environment)</b>.");
      b.cap(7, "وفي الأعلى <b>مدير الحزم (Package Manager)</b>.");
      b.cap(9.2, "لنتعرف على كل دور منها.");
    }),

    S(12, b => {
      b.bg();
      const k = b.box("⚙️ Kernel · النواة", { cls: "mv-layer", x: 340, y: 110, w: 600, h: 110, style: "--c:#e95420;justify-content:center" }); b.in(k, .3, "down");
      const parts = [["💾", "RAM", "الذاكرة"], ["🧠", "Processor", "المعالج"], ["🖥", "VGA", "كارت الشاشة"]].map(([i, t, d], n) => { const e = b.chip(i, t, { x: 140 + n * 380, y: 410, w: 240, h: 210, sub: d, cls: "sm", color: "#5b6770" }); b.in(e, 2 + n * .7, "up"); return e; });
      [260, 640, 1020].forEach((x, n) => b.arrow(640, 225, x, 405, 3.6 + n * .4, .6, "#f6a03d", { bend: 20 }));
      b.cap(.3, "<b>النواة (Kernel)</b> هي قلب النظام.");
      b.cap(2, "وهي الوحيدة التي تتعامل مباشرة مع المكونات المادية:");
      b.cap(3.6, "الذاكرة <b>(RAM)</b>، والمعالج <b>(Processor)</b>، وكارت الشاشة <b>(VGA)</b>.");
    }),

    S(14, b => {
      b.bg();
      const k = b.box("⚙️ Kernel", { cls: "mv-layer", x: 470, y: 300, w: 340, h: 110, show: true, style: "--c:#e95420;justify-content:center" });
      const dev = [["🖱", "الفأرة", 120, 110, "psmouse"], ["⌨", "لوحة المفاتيح", 900, 110, "usbhid"], ["🖨", "الطابعة", 120, 470, "usblp"], ["📷", "الكاميرا", 900, 470, "uvcvideo"]];
      dev.forEach(([i, t, x, y, m], n) => {
        const e = b.chip(i, t, { x, y, w: 260, h: 160, cls: "sm", color: "#0e8f9d" }); b.in(e, .5 + n * .5, "pop");
        const cx = x + 130, cy = y + 80;
        b.arrow(cx + (x < 600 ? 130 : -130), cy, x < 600 ? 470 : 810, 355, 3 + n * .3, .5, "#7ee2a8");
        const tg = b.box(m, { cls: "mv-tag g", x: x < 600 ? 300 : 730, y: y < 300 ? 250 : 430, style: "font-family:'Ubuntu Mono',monospace;direction:ltr" }); b.in(tg, 6.6 + n * .5, "pop");
      });
      b.cap(.5, "كل جهاز متصل بالكمبيوتر يحتاج برنامجاً يشغّله.");
      b.cap(3, "في Windows نسمّيه «تعريف» <b>(driver)</b>…");
      b.cap(5, "أما في Linux فاسمه <b>Module</b>، وهو جزء من النواة.");
      b.cap(6.6, "ولكل Module اسم، وستعرض أسماءها بنفسك بالأمر <code>lsmod</code>.");
    }),

    S(11, b => {
      b.bg();
      const apps = [["📝", "Writer"], ["🦊", "Firefox"], ["⌨", "Terminal"]].map(([i, t], n) => { const e = b.chip(i, t, { x: 190 + n * 330, y: 90, w: 240, h: 170, cls: "sm", color: "#b8327a" }); b.in(e, .3 + n * .4, "down"); return e; });
      const lib = b.box("📚 GNU &amp; Tool Chain · libraries", { cls: "mv-layer", x: 190, y: 400, w: 900, h: 110, style: "--c:#b8327a;justify-content:center" }); b.in(lib, 2, "up");
      [310, 640, 970].forEach((x, n) => b.arrow(x, 265, x, 395, 3 + n * .3, .5, "#f6a03d"));
      ["date", "cal", "ls"].forEach((c, n) => { const e = b.box(c, { cls: "mv-tag d", x: 470 + n * 130, y: 560, style: "font-family:'Ubuntu Mono',monospace" }); b.in(e, 6 + n * .4, "pop"); });
      b.cap(.3, "التطبيقات لا تعمل وحدها…");
      b.cap(2, "بل تعتمد على <b>GNU &amp; Tool Chain</b>: مجموعة <b>مكتبات (libraries)</b> وأدوات.");
      b.cap(6, "وحتى الأوامر التي ستكتبها مثل <code>date</code> و<code>cal</code> من هذه الأدوات.");
    }),

    S(13, b => {
      b.bg();
      const cli = b.box('<div style="font:26px \'Ubuntu Mono\',monospace;color:#8ae234;padding:24px;direction:ltr;text-align:left">student@linux-lab:~$ ▌</div>', { cls: "mv-card", x: 90, y: 150, w: 470, h: 280, style: "background:#300a24" }); b.in(cli, .3, "right");
      const cl = b.box("CLI · سطر الأوامر", { cls: "mv-tag d", x: 210, y: 460 }); b.in(cl, .8, "up");
      const win = b.box('<div style="display:flex;gap:10px;padding:12px 16px;background:#2b2b2b;border-radius:18px 18px 0 0"><i style="width:14px;height:14px;border-radius:50%;background:#ff5f57"></i><i style="width:14px;height:14px;border-radius:50%;background:#febc2e"></i><i style="width:14px;height:14px;border-radius:50%;background:#28c840"></i></div><div style="display:flex;gap:26px;padding:30px;font-size:60px">📁📁📁</div>', { cls: "mv-card", x: 720, y: 150, w: 470, h: 280, style: "padding:0;background:#f2f2f2" });
      b.in(win, 2, "pop");
      const gl = b.box("GUI · الواجهة الرسومية", { cls: "mv-tag b", x: 800, y: 460 }); b.in(gl, 2.4, "up");
      const g1 = b.box("GNOME · في Ubuntu", { cls: "mv-tag", x: 300, y: 590 }); b.in(g1, 6, "up");
      const g2 = b.box("KDE Plasma", { cls: "mv-tag m", x: 720, y: 590 }); b.in(g2, 7.4, "up");
      b.cap(.3, "بدون واجهة رسومية سترى شاشة سوداء تكتب فيها الأوامر فقط.");
      b.cap(2, "<b>الواجهة الرسومية (Graphical Environment)</b> هي التي توفر <b>القوائم والنوافذ</b>.");
      b.cap(6, "في Ubuntu اسمها <b>GNOME</b>…");
      b.cap(7.4, "ومن أمثلتها أيضاً <b>KDE Plasma</b>: أسهل في التخصيص لكنها أعقد في الاستخدام.");
    }),

    S(11, b => {
      b.bg();
      const pm = b.chip("📦", "Package Manager", { x: 140, y: 200, w: 340, h: 270, sub: "مثل apt في Ubuntu", color: "#5b6770" }); b.in(pm, .3, "pop");
      const dockBox = b.box("", { cls: "mv-card", x: 700, y: 250, w: 440, h: 170 }); b.in(dockBox, 1.4, "fade");
      ["🦊", "📝", "🎵"].forEach((i, n) => { const e = b.box(i, { x: 740 + n * 130, y: 280, style: "font-size:80px" }); fly(b, e, 3 + n * 1, -520 - n * 130, -20, 1); });
      const t = b.box("تثبيت ✓", { cls: "mv-tag g", x: 860, y: 460 }); b.in(t, 6.4, "up");
      b.cap(.3, "وفي الأعلى <b>مدير الحزم (Package Manager)</b>.");
      b.cap(3, "وظيفته <b>تثبيت البرامج والتطبيقات</b> وتحديثها وحذفها.");
      b.cap(6.6, "وفي Ubuntu اسمه <code>apt</code>.");
    }),

    summary(["Kernel: تتعامل مع RAM والمعالج وكارت الشاشة", "تعريفات الأجهزة في Linux اسمها Modules", "GNU & Tool Chain: مكتبات لتشغيل التطبيقات", "Graphical Environment: القوائم والنوافذ", "Package Manager: تثبيت البرامج"], "والآن على الجهاز: اعرض الـ Modules بنفسك، وجرّب الواجهتين.")
  ] };

  /* =============================================================== 4 · distributions */
  V["l1-distro"] = { title: "توزيعات Linux", scenes: [
    intro("الدرس 1 · النقطة 4", "توزيعات <em>Linux</em>", "ما هي التوزيعة؟ ولماذا يوجد أكثر من Linux؟"),

    S(14, b => {
      b.bg();
      const box = b.chip("📀", "التوزيعة", { x: 490, y: 220, w: 300, h: 260, sub: "Distribution", color: "#e95420" }); b.in(box, .3, "pop");
      const pcs = [["⚙️ Kernel", "#e95420", -380, -150], ["📚 GNU", "#b8327a", 380, -150], ["📦 Package Manager", "#5b6770", -400, 120], ["🪟 GUI", "#0e8f9d", 400, 120], ["🧩 برامج", "#3b82f6", 0, 260]];
      pcs.forEach(([t, c, dx, dy], i) => {
        const e = b.box(t, { cls: "mv-piece", x: 500, y: 300, w: 280, h: 90, style: `background:${c};font-size:28px` });
        b.set(e, { x: dx, y: dy, o: 0 }); b.to(e, 1.2 + i * .6, .5, { o: 1 });
        b.to(e, 5 + i * .5, .8, { x: 0, y: 0, s: .3, o: 0 }, "in");
      });
      b.glow(box, 8, 3);
      b.cap(1.2, "التوزيعة نظام تشغيل كامل يُجمَّع من عدة قطع:");
      b.cap(2.6, "نواة Linux، وأدوات GNU، ومدير الحزم، والواجهة الرسومية، والبرامج.");
      b.cap(5, "تُجمع كل هذه القطع في حزمة واحدة جاهزة للتثبيت…");
      b.cap(8, "وهذه هي <b>التوزيعة (Distribution)</b>، وتسمى اختصاراً <b>distro</b>.");
    }),

    S(12, b => {
      b.bg();
      const k = b.chip("🐧", "نواة واحدة", { x: 520, y: 250, w: 240, h: 210, cls: "sm", color: "#e95420" }); b.in(k, .3, "pop");
      const ds = [["Ubuntu", 160, 110], ["Debian", 160, 330], ["Mint", 160, 550], ["Fedora", 1000, 110], ["Arch", 1000, 330], ["Kali", 1000, 550]];
      ds.forEach(([d, x, y], i) => { const e = b.box(d, { cls: "mv-tag " + ["", "m", "g", "b", "d", "m"][i], x: x - 30, y }); b.in(e, 1.4 + i * .4, "pop"); b.arrow(x < 600 ? 515 : 765, 355, x < 600 ? x + 120 : x - 40, y + 24, 1.6 + i * .4, .5, "rgba(255,255,255,.4)", { width: 3 }); });
      b.cap(.3, "كل التوزيعات تشترك في الشيء نفسه: <b>نواة Linux</b>.");
      b.cap(4, "لكنها تختلف في البرامج، والشكل، و<b>مدير الحزم</b>، والجمهور الذي تستهدفه.");
    }),

    S(17, b => {
      b.bg();
      const cols = [["APT", "", 980], ["DNF", "b", 680], ["Pacman", "m", 380], ["Zypper", "g", 80]];
      cols.forEach(([t, k, x], i) => { const e = b.box(t, { cls: "mv-tag " + k, x: x + 40, y: 60, style: "font-size:30px;font-family:'Ubuntu Mono',monospace" }); b.in(e, .3 + i * .3, "down"); });
      const card = (name, use, x, y, at) => { const e = b.box(`<b style="font-size:28px">${name}</b><br><span style="font-size:20px;opacity:.8">${use}</span>`, { cls: "mv-card", x, y, w: 230, style: "padding:12px 16px;border-radius:16px" }); b.in(e, at, "down", .6); return e; };
      [["Ubuntu", "الخوادم والتعليم"], ["Debian", "الأنظمة المستقرة"], ["Linux Mint", "المبتدئون"], ["Kali Linux", "اختبار الاختراق"]].forEach(([n, u], i) => card(n, u, 980, 140 + i * 130, 1.8 + i * .6));
      [["Fedora", "التطوير"], ["RHEL", "خوادم المؤسسات"], ["CentOS Stream", "الخوادم والتطوير"]].forEach(([n, u], i) => card(n, u, 680, 140 + i * 130, 6 + i * .6));
      card("Arch Linux", "المستخدم المتقدم", 380, 140, 9.6);
      card("openSUSE", "الخوادم", 80, 140, 11.2);
      b.cap(.3, "ونقسمها هنا حسب <b>مدير الحزم</b>:");
      b.cap(1.8, "<b>APT</b>: Ubuntu للخوادم والتعليم، وDebian للأنظمة المستقرة، وMint للمبتدئين، وKali للأمن السيبراني.");
      b.cap(6, "<b>DNF</b>: Fedora للتطوير، وRHEL لخوادم المؤسسات، وCentOS Stream.");
      b.cap(9.6, "<b>Pacman</b>: Arch Linux للمستخدم المتقدم الذي يحب التخصيص.");
      b.cap(11.2, "و<b>Zypper</b>: openSUSE للخوادم.");
    }),

    S(10, b => {
      b.bg();
      const u = b.chip("🟠", "Ubuntu", { x: 490, y: 120, w: 300, h: 250, sub: "توزيعة المعمل", color: "#e95420" }); b.in(u, .3, "pop"); b.glow(u, 1, 6);
      [["⭐ الأشهر", ""], ["👥 مجتمع كبير", "m"], ["🛟 دعم سهل", "g"]].forEach(([t, k], i) => { const e = b.box(t, { cls: "mv-tag " + k, x: 880 - i * 300, y: 440 }); b.in(e, 1.8 + i * 1.3, "up"); });
      b.cap(.3, "واختيرت <b>Ubuntu</b> لهذا المعمل لثلاثة أسباب:");
      b.cap(1.8, "إنها <b>أشهر توزيعة</b>، ولها <b>مجتمع (community) كبير</b>، و<b>الدعم فيها سهل</b>.");
    }),

    S(13, b => {
      b.bg();
      const t = b.term({ x: 150, y: 70, w: 980, h: 440 }); b.in(t.el, .2, "up");
      const a = t.line(.8, "cat /etc/os-release", ['<mark>PRETTY_NAME="Ubuntu 24.04 LTS"</mark>', 'NAME="Ubuntu"', 'VERSION_ID="24.04"', "ID=ubuntu", "<mark>ID_LIKE=debian</mark>"]);
      t.mark(a.end + .3, a.outs[0]); t.mark(a.end + 3.4, a.outs[4]);
      b.cap(.8, "واسم التوزيعة مكتوب في ملف داخل النظام: <code>/etc/os-release</code>");
      b.cap(a.end + .3, "السطر <b>PRETTY_NAME</b> يخبرك أن التوزيعة Ubuntu 24.04.");
      b.cap(a.end + 3.4, "و<b>ID_LIKE=debian</b> يعني أن Ubuntu مبنية على توزيعة Debian.");
    }),

    summary(["التوزيعة = نواة Linux + أدوات + مدير حزم + واجهة + برامج", "كل التوزيعات تشترك في نواة Linux", "APT · DNF · Pacman · Zypper", "Ubuntu الأشهر: مجتمع كبير ودعم سهل"], "والآن على الجهاز: اقرأ اسم التوزيعة بنفسك.")
  ] };

  /* =============================================================== 5 · hardware requirements and advantages */
  V["l1-hw"] = { title: "متطلبات التشغيل ومزايا Linux", scenes: [
    intro("الدرس 1 · النقطة 5", "متطلبات التشغيل و<em>مزايا Linux</em>", "ماذا يحتاج الجهاز لتثبيت Linux؟ ولماذا نختار Linux أصلاً؟"),

    S(16, b => {
      b.bg();
      const pc = b.chip("🖥", "الكمبيوتر", { x: 510, y: 270, w: 260, h: 190, cls: "sm", color: "#e95420" }); b.in(pc, .3, "pop");
      const parts = [["🧠", "CPU", "المعالج", 110, 80], ["💾", "Main memory", "الذاكرة الرئيسية", 930, 80], ["🖼", "Graphic card", "كارت الشاشة", 90, 400], ["🗄", "Hard drive", "القرص الصلب", 950, 400], ["🔊", "Sound card", "كارت الصوت", 520, 520]];
      parts.forEach(([i, t, d, x, y], n) => { const e = b.chip(i, t, { x, y, w: 240, h: 180, sub: d, cls: "sm", color: "#0e8f9d" }); fly(b, e, 1.4 + n * 1.6, 640 - x - 120, 360 - y - 90, .9); });
      b.cap(.3, "لتثبيت Linux يحتاج الجهاز إلى خمسة مكونات:");
      b.cap(1.4, "<b>المعالج (CPU)</b> لتنفيذ الأوامر…");
      b.cap(3, "و<b>الذاكرة الرئيسية (Main memory)</b> لحفظ البرامج أثناء عملها…");
      b.cap(4.6, "و<b>كارت الشاشة (Graphic card)</b> لرسم الصورة…");
      b.cap(6.2, "و<b>القرص الصلب (Hard drive)</b> لحفظ النظام والملفات…");
      b.cap(7.8, "و<b>كارت الصوت (Sound card)</b>.");
    }),

    S(10, b => {
      b.bg();
      const p = b.chip("🖨", "Printer", { x: 230, y: 170, w: 300, h: 240, sub: "الطابعة", color: "#5b6770" }); b.in(p, .3, "pop");
      const s = b.chip("📠", "Scanner", { x: 750, y: 170, w: 300, h: 240, sub: "الماسح الضوئي", color: "#5b6770" }); b.in(s, .8, "pop");
      const x1 = b.box("✕", { cls: "mv-x", x: 320, y: 190 }); b.in(x1, 2.4, "pop");
      const x2 = b.box("✕", { cls: "mv-x", x: 840, y: 190 }); b.in(x2, 2.8, "pop");
      const t = b.box("⚠️ ليست من متطلبات التثبيت", { cls: "mv-tag", x: 430, y: 480, style: "font-size:30px" }); b.in(t, 3.6, "up");
      b.cap(.3, "انتبه: سؤال شائع في الامتحان…");
      b.cap(2.4, "<b>الطابعة (Printer)</b> و<b>الماسح الضوئي (Scanner)</b> ليسا من متطلبات تثبيت Linux.");
      b.cap(5.4, "فهما أجهزة إضافية يمكن توصيلها أو الاستغناء عنها.");
    }),

    S(12, b => {
      b.bg();
      head(b, "افحصها <em>بنفسك</em>", .2);
      [["🧠", "المعالج", "lscpu"], ["💾", "الذاكرة", "free -h"], ["🗄", "القرص الصلب", "df -h"]].forEach(([i, t, c], n) => {
        const y = 170 + n * 160;
        const e = b.chip(i, t, { x: 760, y, w: 340, h: 130, cls: "sm", color: "#0e8f9d", style: "" }); e.style.flexDirection = "row"; b.in(e, 1 + n * 1.6, "left");
        b.arrow(750, y + 65, 560, y + 65, 1.6 + n * 1.6, .5);
        const cm = b.box(c, { cls: "mv-tag d", x: 300, y: y + 38, style: "font:700 34px 'Ubuntu Mono',monospace;background:#300a24;direction:ltr" }); b.in(cm, 2 + n * 1.6, "pop");
      });
      b.cap(1, "وكل مكوّن من هذه تستطيع أن تسأل عنه النظام من الطرفية:");
      b.cap(2, "<code>lscpu</code> للمعالج…");
      b.cap(3.6, "<code>free -h</code> للذاكرة…");
      b.cap(5.2, "و<code>df -h</code> للقرص الصلب. وستجربها كلها بعد قليل.");
    }),

    S(14, b => {
      b.bg();
      head(b, "لماذا <em>Linux</em>؟", .2, 30);
      const adv = [["💸", "مجاني", "Costless"], ["📖", "مفتوح المصدر", "Open source"], ["🧱", "مستقر", "Stable"], ["✅", "موثوق", "Reliable"], ["⚡", "قوي جداً", "Extremely powerful"], ["🔒", "آمن جداً", "Highly secure"]];
      adv.forEach(([i, t, e], n) => { const c = b.chip(i, t, { x: 880 - (n % 3) * 380, y: 140 + Math.floor(n / 3) * 270, w: 320, h: 230, sub: e, cls: "sm", color: ["#24a35f", "#0e8f9d", "#b8327a", "#3b82f6", "#e95420", "#77216f"][n] }); b.in(c, 1 + n * 1.5, "pop"); });
      b.cap(1, "ولماذا نستخدم Linux؟ لأن له ست مزايا:");
      b.cap(1.8, "<b>مجاني</b>، و<b>مفتوح المصدر</b>…");
      b.cap(4.6, "و<b>مستقر</b>، و<b>موثوق</b>…");
      b.cap(7.6, "و<b>قوي جداً</b>، و<b>آمن جداً</b>.");
    }),

    summary(["المتطلبات: CPU وMain memory وGraphic card وHard drive وSound card", "الطابعة والماسح الضوئي ليسا من المتطلبات", "lscpu · free -h · df -h", "مجاني، مفتوح المصدر، مستقر، موثوق، قوي، آمن"], "والآن على الجهاز: افحص المعالج والذاكرة والقرص بنفسك.")
  ] };

  /* =============================================================== 6 · users and sudo */
  V["l1-users"] = { title: "أنواع المستخدمين والأمر sudo", scenes: [
    intro("الدرس 1 · النقطة 6", "أنواع المستخدمين و<em>sudo</em>", "من يملك الصلاحية في Linux؟ وكيف تحصل عليها عند الحاجة؟"),

    S(10, b => {
      b.bg();
      const pc = b.chip("🐧", "جهاز Linux", { x: 510, y: 250, w: 260, h: 200, cls: "sm", color: "#e95420" }); b.in(pc, .3, "pop");
      [["👩‍💻", 140, 100], ["👨‍💼", 900, 100], ["🧑‍🎓", 520, 510]].forEach(([i, x, y], n) => { const e = b.box(i, { cls: "mv-big-ic", x, y, style: "font-size:110px" }); b.in(e, 1.4 + n * .6, "pop"); b.arrow(x + 120, y + 70, 640, 350, 2 + n * .6, .5, "rgba(255,255,255,.5)", { width: 3, noHead: true }); });
      b.cap(.3, "Linux نظام <b>متعدد المستخدمين</b>: يعمل عليه أكثر من شخص.");
      b.cap(3.6, "ولكي لا يُفسد أحدٌ النظام، لكل مستخدم <b>صلاحيات</b> مختلفة.");
    }),

    S(16, b => {
      b.bg();
      const T = [["👤", "Normal", "مستخدم عادي", 0.22, "#5b6770", 880], ["🛡", "Privileged", "يستخدم sudo", 0.6, "#0e8f9d", 490], ["👑", "Root", "المدير · كل الصلاحيات", 1, "#e95420", 100]];
      T.forEach(([i, t, d, lvl, c, x], n) => {
        const at = .5 + n * 4;
        const e = b.chip(i, t, { x, y: 110, w: 300, h: 260, sub: d, color: c }); b.in(e, at, "pop");
        const bar = b.box('<i style="display:block;height:100%;width:0;border-radius:99px;background:linear-gradient(90deg,#24a35f,#f6a03d,#ff4d4d)"></i>', { x, y: 410, w: 300, h: 26, style: "border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden" });
        b.in(bar, at + .6, "fade", .3); b.fn(at + .9, 1.2, p => { bar.firstChild.style.width = lvl * p * 100 + "%"; });
        const lb = b.box("الصلاحيات", { x, y: 450, w: 300, style: "text-align:center;font-size:22px;color:rgba(255,255,255,.7)" }); b.in(lb, at + .6, "fade");
      });
      const s = b.box("sudo ← صلاحيات root مؤقتاً", { cls: "mv-tag b", x: 460, y: 540 }); b.in(s, 6.6, "up");
      b.cap(.5, "<b>المستخدم العادي (Normal)</b> لا يملك صلاحية إجراء تغييرات كبيرة في النظام.");
      b.cap(4.5, "<b>المستخدم ذو الصلاحيات (Privileged)</b> يستطيع أن يحصل على صلاحيات المدير مؤقتاً بالأمر <code>sudo</code>.");
      b.cap(8.5, "<b>المدير (Root)</b> هو المسؤول (Administrator)، ويملك كل الصلاحيات.");
    }),

    S(13, b => {
      b.bg();
      const door = b.box('<div style="font-size:90px">🔒</div><b style="font:700 38px \'Ubuntu Mono\',monospace;direction:ltr">/root</b>', { cls: "mv-lock", x: 860, y: 170, w: 300, h: 330 }); b.in(door, .3, "left");
      const u = b.chip("👤", "student", { x: 110, y: 220, w: 260, h: 220, sub: "مستخدم عادي", cls: "sm", color: "#5b6770" }); b.in(u, .8, "right");
      b.to(u, 3, .7, { x: 380 }, "inout"); b.to(u, 3.75, .5, { x: 300 }, "out");
      const pd = b.box("Permission denied", { cls: "mv-tag", x: 470, y: 520, style: "background:#c0392b;font:700 32px 'Ubuntu Mono',monospace;direction:ltr" }); b.in(pd, 3.8, "pop");
      b.cap(.3, "هذا مجلد المدير <code>/root</code>: فيه ملفات لا يراها إلا root.");
      b.cap(3, "عندما يحاول المستخدم العادي فتحه…");
      b.cap(3.9, "يرفض النظام: <b>Permission denied</b>، أي ليس لديك صلاحية.");
    }),

    S(16, b => {
      b.bg();
      const sd = b.box("sudo = <em>S</em>uper<em>U</em>ser <em>DO</em>", { cls: "mv-h", y: 50, style: "direction:ltr" }); b.in(sd, .3, "zoom");
      const door = b.box('<div style="font-size:90px">🔒</div><b style="font:700 38px \'Ubuntu Mono\',monospace;direction:ltr">/root</b>', { cls: "mv-lock", x: 860, y: 190, w: 300, h: 330, show: true });
      const open = b.box('<div style="font-size:90px">🔓</div><b style="font:700 30px \'Ubuntu Mono\',monospace;direction:ltr">admin-notes.txt</b>', { cls: "mv-lock", x: 860, y: 190, w: 300, h: 330, style: "border-color:#4ade80;background:linear-gradient(#1f5c3a,#123a24)" });
      const key = b.box("🔑", { x: 200, y: 290, style: "font-size:110px" }); b.in(key, 3, "pop"); b.to(key, 4.6, 1.2, { x: 560, r: 30 }, "inout"); b.out(key, 6, .3);
      const pw = b.box("[sudo] password for student: <span>●●●</span>", { cls: "mv-term", x: 120, y: 560, w: 700, style: "padding:14px 20px;font:26px 'Ubuntu Mono',monospace;color:#ddd" }); b.in(pw, 6.2, "up");
      b.fn(6.6, 1.2, p => { pw.querySelector("span").textContent = "●".repeat(Math.round(p * 3)); });
      b.in(open, 8.6, "zoom"); b.out(door, 8.6, .3); b.glow(open, 9, 3);
      b.cap(.3, "الحل: الأمر <code>sudo</code>، واختصاره <b>SuperUser DO</b>، أي «نفّذ هذا الأمر بصلاحيات المدير».");
      b.cap(3, "تكتب sudo قبل الأمر فتحصل على مفتاح root لهذا الأمر فقط…");
      b.cap(6.2, "ويطلب منك النظام كلمة مرورك للتأكد أنك أنت. ولاحظ: لا يظهر أي حرف أثناء الكتابة، وهذا طبيعي.");
      b.cap(8.6, "فيُفتح المجلد وترى ما بداخله.");
    }),

    S(14, b => {
      b.bg();
      const t = b.term({ x: 150, y: 80, w: 980, h: 420 }); b.in(t.el, .2, "up");
      const a = t.line(.8, "whoami", ["<mark>student</mark>"]); t.mark(a.end + .2, a.outs[0], a.end + 3);
      const c = t.line(a.end + 3.2, "sudo whoami", ["[sudo] password for student:", "<mark>root</mark>"]); t.mark(c.end + .3, c.outs[1]);
      b.cap(.8, "على الطرفية: <code>whoami</code> يعرض اسم المستخدم الحالي: <b>student</b>.");
      b.cap(a.end + 3.2, "ومع sudo يعمل الأمر نفسه باسم <b>root</b>، ثم تعود مستخدماً عادياً بعد انتهائه.");
    }),

    summary(["Normal: لا يجري تغييرات كبيرة", "Privileged: يحصل على صلاحيات root بـ sudo", "Root: المدير، ويملك كل الصلاحيات", "sudo = SuperUser DO، ويطلب كلمة المرور"], "والآن على الجهاز: جرّب أن تفتح مجلد المدير بدون sudo ثم بـ sudo.")
  ] };
})();
