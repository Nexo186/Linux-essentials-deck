/* Linux Lab · the six lessons of the course, one lesson for each lecture.
   A lesson is a row of parts, then its test:
     { id, title, learn: { html, widgets }, tasks: [...], quiz: [...] }   a part: the explanation, then the student does it on the machine
     { ..., extra: true }                                               an enrichment part: taught and practised, never in the test
     { id, title, ticket: { ... } }                                     the practical test: a ticket from the system administrator
     { id, title, exam: [...], count, pass }                            the theory test
     { id, title, cert: true }                                          the medal and certificate
   A practice task:  { title, text, hint, show, cli, check(res, X) }
     res = { line, source: "cli" | "gui", cmds, ok, cwd, cwdBefore, errCode, nanoSaved }
     X   = { V, S, home, cwd, has(p), isDir(p), read(p), user(n), group(n), inGroup(u, g), mode(p), owner(p), ran(cmd, re) }
     cli: true → counts only when typed (the mouse still works and shows the command, but does not count)
   A ticket criterion: { text, check(X, res) }  checked after every command, in any order.
     ticket.gui: true → the ticket is done with the mouse (no "keyboard only" mode)
   Questions: mc(q, options, answerIndex, why, terminalScreen) · bd(q, tokens, extraTokens, why) · ty(q, answers, why)
   Text may use `code`. A lesson opens when the previous lesson's theory test is passed (PASS). */
(function () {
  const H = "/home/student";
  const PASS = 50;
  const mc = (q, o, a, why, term) => ({ q, o, a, why, term });
  const bd = (q, build, extra, why) => ({ q, build, extra, why });
  const ty = (q, type, why) => ({ q, type, why });
  const ran = (r, c) => r.cmds.includes(c) && r.ok;
  const typed = (r, re) => re.test(r.line.trim().replace(/\s+/g, " "));
  const exam = qs => ({ id: "exam", title: "الاختبار النظري", count: 10, pass: PASS, exam: qs });
  const cert = { id: "cert", title: "الوسام والشهادة", cert: true };

  window.LESSON_PASS = PASS;

  /* Can the student open this lesson? scoreOf(lessonId) gives the best theory-test score of a lesson (0–100), or
     null/undefined when it has not been taken. Used by the lesson list (index.html) and by the lab (lab.js). */
  window.lessonOpen = (level, scoreOf) => {
    // TODO(human): decide which lessons are open
    return true;
  };
  window.LEVELS = [
    /* ===================================================================== Lesson 1 · Lecture 1 */
    {
      id: "l1", num: 1, lecture: 1, coach: true, title: "الدرس 1 · نظام التشغيل Linux",
      desc: "ما نظام التشغيل وكيف يعمل بين المستخدم والجهاز، وتاريخ Linux ومكوناته وتوزيعاته ومزاياه، وأنواع المستخدمين والأمر sudo.",
      intro: "<p>أهلاً بك في أول درس. أمامك جهاز Ubuntu حقيقي في المتصفح: طرفية في جانب، ومدير ملفات في الجانب الآخر. في كل جزء ستقرأ شرحاً قصيراً، ثم تنفذ بنفسك على الجهاز. وفي آخر الدرس اختبار عملي واختبار نظري.</p>",
      stages: [
        { id: "os", title: "ما هو نظام التشغيل؟",
          video: "l1-os",
          coach: [
            { say: "أهلاً بك في معمل Linux. سأكون مدربك في هذا الدرس: أشرح لك، وأطلب منك أن تنفّذ بنفسك، وأشرح لك ما يظهر على شاشتك." },
            { say: "ما أمامك جهاز كمبيوتر يعمل الآن. فيه <b>الطرفية (Terminal)</b> لكتابة الأوامر، و<b>مدير الملفات (Files)</b> للتعامل بالفأرة. وكلاهما يعمل على الجهاز نفسه.", hl: "#termPane" },
            { say: "هذا الجهاز يعمل بنظام تشغيل اسمه <b>Linux</b>. فما معنى «نظام تشغيل»؟" },
            { say: "<b>نظام التشغيل (Operating System)</b> هو البرنامج الأساسي الذي يدير موارد الجهاز: المكونات المادية (Hardware) والبرمجيات (Software)، ويعمل <b>وسيطاً</b> بينك وبين الجهاز." },
            { card: `<h4>من يتعامل مع من؟</h4><div class="rd-stack"><div style="background:#e95420"><b>👤 المستخدم (User)</b><small>يتعامل مع التطبيقات فقط</small></div><div style="background:#b8327a"><b>🧩 التطبيقات (Applications)</b><small>تتعامل مع المستخدم ومع نظام التشغيل</small></div><div style="background:#0e8f9d"><b>🐧 نظام التشغيل (OS)</b><small>يتعامل مع التطبيقات ومع المكونات المادية</small></div><div style="background:#5b6770"><b>🔩 المكونات المادية (Hardware)</b><small>المعالج والذاكرة والشاشة والساعة</small></div></div>` },
            { say: "لاحظ أنك لا تتعامل مع المكونات المادية مباشرة. أنت تطلب من <b>تطبيق</b>، والتطبيق يطلب من <b>نظام التشغيل</b>، والنظام هو الذي يخاطب <b>الجهاز</b>. لنجرّب هذا الآن." },
            { ask: "الطرفية تطبيق. اطلب منها التاريخ والوقت: اكتب الأمر ثم اضغط Enter.", show: "date", cli: true, check: r => ran(r, "date"), mark: /\d{2}:\d{2}:\d{2}/,
              ok: "ظهر الوقت المضيء الآن. إليك ما حدث في أقل من ثانية: الطرفية (تطبيق) طلبت الوقت من نظام التشغيل، والنظام قرأه من ساعة الجهاز (Hardware) ثم أعاده إليك. مررت بالطبقات الأربع دون أن تشعر." },
            { say: "شاهد الرحلة نفسها مع حرف تكتبه في برنامج Writer. اضغط الزر وتابع الطلب نازلاً ثم صاعداً:" },
            { flow: { w: "flow", title: "رحلة الطلب بين الطبقات", sub: "ضغطت حرف A في برنامج Writer.", button: "▶ أرسل الطلب",
                layers: [["👤 User", "#e95420", "المستخدم يضغط حرف A على لوحة المفاتيح"], ["🧩 Application · Writer", "#b8327a", "البرنامج يطلب من نظام التشغيل كتابة الحرف"], ["🐧 Operating System · Linux", "#0e8f9d", "النظام يقرأ الإشارة من لوحة المفاتيح ويخاطب كارت الشاشة"], ["🔩 Hardware", "#5b6770", "لوحة المفاتيح أرسلت الإشارة، وكارت الشاشة رسم الحرف"]],
                back: ["ظهر الحرف أمامك ✓ تعاملت مع التطبيق فقط", "البرنامج عرض الحرف في المستند", "النظام أعاد النتيجة إلى التطبيق", "الشاشة حدّثت الصورة"] } },
            { ask: "طلب آخر من التطبيق نفسه: اعرض تقويم الشهر الحالي.", show: "cal", cli: true, check: r => ran(r, "cal"),
              ok: "ظهر التقويم، واليوم الحالي مميز فيه. الرحلة نفسها: تطبيق ← نظام تشغيل ← ساعة الجهاز." },
            { say: "وكيف يبدأ نظام التشغيل أصلاً؟ عند تشغيل الكمبيوتر يعمل أولاً برنامج صغير اسمه <b>برنامج الإقلاع (Boot program)</b>، ووظيفته أن يحمّل نظام التشغيل. ولهذا رأيت رسائل الإقلاع السوداء عند فتح المعمل." },
            { say: "وأشهر أنظمة التشغيل: <b>Windows</b> من Microsoft، و<b>macOS</b> من Apple، و<b>Linux</b> المجاني مفتوح المصدر." },
            { card: `<b>📌 الخلاصة</b><ul class="sum"><li>نظام التشغيل يدير الـ Hardware والـ Software، ويعمل وسيطاً بين المستخدم والجهاز.</li><li>المستخدم ← التطبيقات ← نظام التشغيل ← المكونات المادية.</li><li>يحمّله برنامج الإقلاع (Boot program) عند تشغيل الجهاز.</li></ul>` }
          ],
          quiz: [
            mc("ما الطبقة التي يتعامل معها المستخدم مباشرة؟", ["التطبيقات", "النواة (Kernel)", "المكونات المادية", "برنامج الإقلاع"], 0),
            mc("نظام التشغيل يدير ……… في الحاسب.", ["البرمجيات والمكونات المادية", "القوائم والنوافذ فقط", "المعالج فقط", "الشبكة فقط"], 0),
            mc("ترتيب طبقات الحاسب من الأسفل إلى الأعلى:", ["Application ← System ← Hardware", "Hardware ← System Software ← Application Software", "System ← Hardware ← Application", "Hardware ← Application ← System"], 1),
            mc("……… تتعامل مع التطبيقات فقط.", ["User", "Applications", "Operating system", "Hardware"], 0, "المستخدم يتعامل مع التطبيقات فقط (سؤال Sheet 1).")
          ] },

        { id: "history", title: "قصة Linux: من Unix إلى اليوم",
          video: "l1-history",
          coach: [
            { say: "قلنا إن الجهاز يعمل بنظام Linux. لنسأل الجهاز نفسه عن نظامه أولاً، ثم أحكي لك القصة." },
            { ask: "اعرض معلومات النظام كاملة بالأمر <code>uname</code> مع الخيار <code>-a</code> (all):", show: "uname -a", cli: true, check: r => ran(r, "uname") && /-\w*a/.test(r.line), mark: /GNU\/Linux/,
              ok: "انظر إلى الكلمتين المضيئتين في آخر السطر: <b>GNU/Linux</b>. هذا الاسم من جزأين، ووراء كل جزء قصة. سأحكيها لك بالترتيب." },
            { card: `<ol class="rd-time"><li><b>السبعينيات · Unix</b>طوّرت معامل AT&amp;T Bell Labs نظام Unix.</li></ol>` },
            { say: "في السبعينيات ظهر نظام <b>Unix</b>: قوي ويدعم عدة مستخدمين، لكنه كان <b>تجارياً وغالياً ومغلق المصدر</b>، فلم يكن متاحاً للطلاب والهواة." },
            { card: `<ol class="rd-time"><li><b>1983 · مشروع GNU</b>بدأه Richard Stallman.</li></ol>` },
            { say: "في 1983 بدأ <b>Richard Stallman</b> مشروع <b>GNU</b> ليصنع نظاماً شبيهاً بـ Unix لكن <b>مجانياً ومفتوح المصدر</b>. كتبوا تقريباً كل الأدوات، وبقي ينقصهم أهم جزء: <b>النواة (Kernel)</b>، وهي المحرك الأساسي للنظام." },
            { card: `<ol class="rd-time"><li><b>1991 · ميلاد Linux</b>كتبه Linus Torvalds.</li></ol>` },
            { say: "في 1991 كتب <b>Linus Torvalds</b>، وهو طالب جامعي فنلندي، نواة نظام تشغيل كهواية، لأن نظام Minix التعليمي لم يكفه، ونشرها على الإنترنت باسم <b>Linux</b>." },
            { card: `<ol class="rd-time"><li><b>1992 · GNU/Linux</b>أدوات GNU + نواة Linux = نظام كامل مجاني.</li></ol>` },
            { say: "وفي 1992 جمع المطورون <b>نواة Linux</b> مع <b>أدوات GNU</b>، فاكتمل نظام تشغيل مجاني اسمه <b>GNU/Linux</b>، وهو الاسم الذي رأيته منذ قليل في الطرفية." },
            { ask: "إذن كلمة Linux وحدها هي اسم <b>النواة</b>. تأكد بنفسك: اكتب <code>uname</code> بدون أي خيار.", show: "uname", cli: true, check: r => ran(r, "uname") && !/-\w/.test(r.line), mark: /^Linux$/m,
              ok: "ردّ الجهاز بكلمة واحدة: <b>Linux</b>، وهي اسم النواة. وحتى اسم الأمر uname اختصار Unix name، أثر من نظام Unix." },
            { ask: "والنواة تتطور باستمرار، ولكل إصدار رقم. اعرض رقم إصدار النواة بالخيار <code>-r</code> (release):", show: "uname -r", cli: true, check: r => ran(r, "uname") && /-\w*r/.test(r.line), mark: /[\d.]+-\d+-generic/,
              ok: "هذا رقم إصدار نواة Linux على هذا الجهاز." },
            { say: "واليوم يصلك Linux في صورة <b>توزيعات (Distributions)</b> مثل Ubuntu وFedora، وهو آمن جداً، ويشغّل <b>أغلب خوادم الإنترنت</b> في العالم." },
            { card: `<b>📌 الخلاصة</b><ul class="sum"><li>Unix (السبعينيات): قوي لكنه تجاري ومغلق المصدر.</li><li>GNU (1983) بدأه Richard Stallman: أدوات مجانية بدون نواة.</li><li>Linux (1991) كتبه Linus Torvalds: النواة.</li><li>GNU + Linux (1992) = نظام كامل مجاني اسمه GNU/Linux.</li></ul>` }
          ],
          quiz: [
            mc("أول من كتب نواة Linux عام 1991:", ["Richard Stallman", "Linus Torvalds", "Bill Gates", "Dennis Ritchie"], 1),
            mc("بدأ Richard Stallman مشروع GNU عام 1983 ليصنع:", ["نظاماً تجارياً", "نظاماً شبيهاً بـ Unix مجانياً ومفتوح المصدر", "متصفح إنترنت", "كارت شاشة"], 1),
            mc("ما الذي كان ينقص مشروع GNU؟", ["الأدوات", "النواة (Kernel)", "المستخدمون", "الواجهة الرسومية"], 1),
            mc("كان نظام Unix في السبعينيات:", ["مجانياً ومفتوح المصدر", "تجارياً وغالياً ومغلق المصدر", "توزيعة من توزيعات Linux", "برنامج إقلاع"], 1),
            mc("ما ناتج هذا الأمر؟", ["Windows", "Linux", "Ubuntu", "GNU"], 1, "uname وحده يعرض اسم النواة.", "student@linux-lab:~$ uname\n????")
          ] },

        { id: "parts", title: "مكونات Linux",
          video: "l1-parts",
          coach: [
            { say: "نظام Linux مبني من أربع طبقات، وكل طبقة منها تعمل الآن على هذا الجهاز. سنمر عليها من الأسفل إلى الأعلى." },
            { card: `<div class="rd-stack"><div style="background:#5b6770"><b>4. Package Manager</b><small>تثبيت البرامج</small></div><div style="background:#0e8f9d"><b>3. Graphical Environment</b><small>القوائم والنوافذ</small></div><div style="background:#b8327a"><b>2. GNU &amp; Tool Chain</b><small>مكتبات لتشغيل التطبيقات</small></div><div style="background:#e95420"><b>1. Kernel</b><small>التعامل مع المكونات المادية</small></div></div>` },
            { say: "<b>1. النواة (Kernel):</b> قلب النظام، وتتعامل مباشرة مع المكونات المادية: الذاكرة (RAM)، والمعالج (Processor)، وكارت الشاشة (VGA). وقد رأيت اسمها بالأمر uname." },
            { say: "ولكل جهاز متصل برنامج يشغّله. في Windows نسميه «تعريف» (driver)، أما في Linux فاسمه <b>Module</b>، وهو جزء من النواة." },
            { ask: "اعرض الـ Modules المحمّلة في النواة الآن:", show: "lsmod", cli: true, check: r => ran(r, "lsmod"), mark: [/psmouse/, /snd_hda_intel/, /i915/, /uvcvideo/, /usblp/],
              ok: "كل سطر Module لجهاز. انظر إلى المضيء منها: <code>psmouse</code> للفأرة، و<code>snd_hda_intel</code> لكارت الصوت، و<code>i915</code> لكارت الشاشة، و<code>uvcvideo</code> للكاميرا، و<code>usblp</code> للطابعة." },
            { say: "<b>2. GNU &amp; Tool Chain:</b> مكتبات (libraries) وأدوات تحتاجها التطبيقات لتعمل. والأوامر التي كتبتها مثل <code>date</code> و<code>cal</code> من هذه الأدوات." },
            { say: "<b>3. الواجهة الرسومية (Graphical Environment):</b> هي التي توفر <b>القوائم والنوافذ</b>، مثل نافذة Files المضيئة الآن. في Ubuntu اسمها GNOME، ومن أمثلتها أيضاً KDE Plasma، وهي أسهل في التخصيص لكنها أعقد في الاستخدام.", hl: "#guiPane" },
            { ask: "جرّب الواجهة الرسومية: في نافذة Files انقر نقراً مزدوجاً على المجلد <b>Documents</b>.", show: "", cli: false, check: r => r.source === "gui" && /\/Documents$/.test(r.cwd), okHl: "#termPane",
              ok: "فتحت المجلد بالفأرة، وانظر إلى الطرفية: كُتب فيها الأمر <code>cd Documents</code> تلقائياً. الواجهة الرسومية في النهاية تطلب من النظام ما تطلبه الطرفية نفسه." },
            { ask: "ارجع إلى مجلدك الرئيسي من الطرفية هذه المرة: اكتب <code>cd</code> وحدها.", show: "cd", cli: true, check: r => r.cmds.includes("cd") && r.cwd === H,
              ok: "عدت إلى المجلد الرئيسي، ونافذة Files عادت معك. واجهتان مختلفتان، ونظام واحد." },
            { say: "<b>4. مدير الحزم (Package Manager):</b> الطبقة العليا، ويُستخدم <b>لتثبيت البرامج والتطبيقات</b>. وفي Ubuntu اسمه <code>apt</code>." },
            { card: `<b>📌 الخلاصة</b><ul class="sum"><li>Kernel: تتعامل مع الـ Hardware (RAM وProcessor وVGA).</li><li>GNU &amp; Tool Chain: مكتبات لتشغيل التطبيقات.</li><li>Graphical Environment: القوائم والنوافذ (GNOME وKDE Plasma).</li><li>Package Manager: الطبقة العليا لتثبيت البرامج.</li><li>تعريفات الأجهزة في Linux اسمها Modules، ويعرضها lsmod.</li></ul>` }
          ],
          quiz: [
            mc("المكوّن الذي يتعامل مع المعالج والذاكرة وكارت الشاشة هو:", ["Kernel", "Package Manager", "Graphical Environment", "GNU & Tool Chain"], 0),
            mc("يُستخدم ……… لتثبيت البرامج والتطبيقات.", ["Kernel", "Package Manager", "Modules", "Terminal"], 1),
            mc("تسمى تعريفات الأجهزة في Linux:", ["Packages", "Libraries", "Modules", "Commands"], 2),
            mc("«GNU» و«Tool Chain» هي ……… لتشغيل التطبيقات.", ["Programs", "libraries", "applications", "none"], 1),
            mc("أي واجهة رسومية أسهل في التخصيص لكنها أعقد في الاستخدام؟", ["GNOME", "KDE Plasma", "Terminal", "Ubuntu Software"], 1)
          ] },

        { id: "distro", title: "توزيعات Linux",
          video: "l1-distro",
          coach: [
            { say: "قلنا إن Linux يصلك في صورة <b>توزيعة (Distribution)</b>. التوزيعة نظام تشغيل كامل يُجمَّع من: نواة Linux + أدوات GNU + مدير حزم + واجهة رسومية + برامج." },
            { say: "فما اسم التوزيعة على هذا الجهاز؟ الاسم مكتوب في ملف داخل النظام اسمه <code>/etc/os-release</code>." },
            { ask: "اعرض محتوى هذا الملف بالأمر <code>cat</code>:", show: "cat /etc/os-release", cli: true, check: r => ran(r, "cat") && /os-release/.test(r.line), mark: [/PRETTY_NAME="[^"]+"/, /ID_LIKE=debian/],
              ok: "السطر المضيء <code>PRETTY_NAME</code> يخبرك أن التوزيعة <b>Ubuntu 24.04</b>. ولاحظ <code>ID_LIKE=debian</code>: أي أن Ubuntu مبنية على توزيعة أخرى اسمها Debian." },
            { say: "كل التوزيعات تشترك في النواة نفسها، وتختلف في <b>مدير الحزم</b> والبرامج والجمهور الذي تستهدفه:" },
            { card: `<div class="rd-wrap"><table class="rd-table"><thead><tr><th>التوزيعة</th><th>مدير الحزم</th><th>تُستخدم في</th></tr></thead><tbody><tr><td><b>Ubuntu</b></td><td>APT</td><td>الخوادم والتعليم</td></tr><tr><td>Debian</td><td>APT</td><td>الخوادم والأنظمة المستقرة</td></tr><tr><td>Linux Mint</td><td>APT</td><td>المبتدئون</td></tr><tr><td>Fedora</td><td>DNF</td><td>التطوير</td></tr><tr><td>RHEL</td><td>DNF</td><td>خوادم المؤسسات</td></tr><tr><td>CentOS Stream</td><td>DNF</td><td>الخوادم والتطوير</td></tr><tr><td>Arch Linux</td><td>Pacman</td><td>المستخدم المتقدم والتخصيص</td></tr><tr><td>openSUSE</td><td>Zypper</td><td>الخوادم</td></tr><tr><td>Kali Linux</td><td>APT</td><td>الأمن السيبراني واختبار الاختراق</td></tr></tbody></table></div>` },
            { say: "واختيرت <b>Ubuntu</b> لهذا المعمل لأنها أشهر توزيعة، ولها مجتمع (community) كبير، والدعم فيها سهل." },
            { ask: "ولكل جهاز اسم يُعرف به. اعرض اسم هذا الجهاز:", show: "hostname", cli: true, check: r => ran(r, "hostname"), mark: /^linux-lab$/m, okHl: "#tprompt",
              ok: "اسم الجهاز <b>linux-lab</b>، وهو نفسه الاسم المكتوب في سطر الأوامر بعد علامة @، انظر إليه الآن." },
            { card: `<b>📌 الخلاصة</b><ul class="sum"><li>التوزيعة = نواة Linux + أدوات + مدير حزم + واجهة رسومية + برامج.</li><li>APT: Ubuntu وDebian وMint وKali · DNF: Fedora وRHEL وCentOS · Pacman: Arch · Zypper: openSUSE.</li><li>Ubuntu الأشهر: مجتمع كبير ودعم سهل، واسمها مكتوب في /etc/os-release.</li></ul>` }
          ],
          quiz: [
            mc("أشهر توزيعة ولها مجتمع كبير ودعم سهل:", ["Arch", "Ubuntu", "Kali", "RHEL"], 1),
            mc("مدير الحزم في Fedora:", ["APT", "DNF", "Pacman", "Zypper"], 1),
            mc("التوزيعة المستخدمة في الأمن السيبراني واختبار الاختراق:", ["Linux Mint", "Kali Linux", "openSUSE", "Fedora"], 1),
            mc("ما ناتج هذا الأمر؟ وما اسم التوزيعة؟", ["Fedora", "Ubuntu", "Debian", "Kali"], 1, "السطر PRETTY_NAME يحدد اسم التوزيعة.", "$ cat /etc/os-release\nPRETTY_NAME=\"Ubuntu 24.04 LTS\"\nID=ubuntu\nID_LIKE=debian")
          ] },

        { id: "hw", title: "متطلبات التشغيل ومزايا Linux",
          video: "l1-hw",
          coach: [
            { say: "لتثبيت Linux يحتاج الجهاز إلى خمسة مكونات: <b>المعالج (CPU)</b>، و<b>الذاكرة الرئيسية (Main memory)</b>، و<b>كارت الشاشة (Graphic card)</b>، و<b>القرص الصلب (Hard drive)</b>، و<b>كارت الصوت (Sound card)</b>. لنفحص أهمها في هذا الجهاز." },
            { ask: "اعرض معلومات المعالج:", show: "lscpu", cli: true, check: r => ran(r, "lscpu"), mark: [/Intel\(R\) Core\(TM\) i5-10210U/, /CPU\(s\):\s+4/],
              ok: "معالج هذا الجهاز <b>Intel Core i5</b>، وفيه <b>4</b> وحدات معالجة (CPU(s)). المعالج هو الذي ينفذ كل أمر تكتبه." },
            { ask: "اعرض الذاكرة الرئيسية (RAM)، والخيار <code>-h</code> يجعل الأرقام سهلة القراءة:", show: "free -h", cli: true, check: r => ran(r, "free"), mark: /7\.7Gi/,
              ok: "حجم الذاكرة الكلي <b>7.7 جيجابايت</b> (total)، والمتاح منها في العمود available. الذاكرة تحفظ البرامج أثناء عملها." },
            { ask: "اعرض مساحة القرص الصلب:", show: "df -h", cli: true, check: r => ran(r, "df"), mark: /49G/,
              ok: "حجم القرص <b>49 جيجابايت</b> (Size)، والمتاح منه في العمود Avail. القرص يحفظ النظام وملفاتك بشكل دائم." },
            { say: "⚠️ انتبه: <b>الطابعة (Printer)</b> و<b>الماسح الضوئي (Scanner)</b> ليسا من متطلبات تثبيت Linux، فهما أجهزة إضافية. وهذا سؤال شائع في الامتحان." },
            { say: "ولماذا نستخدم Linux أصلاً؟ لأن له ست مزايا:" },
            { card: `<div class="grid2"><div class="tile"><b>💸 مجاني (Costless)</b></div><div class="tile"><b>📖 مفتوح المصدر (Open source)</b></div><div class="tile"><b>🧱 مستقر (Stable)</b></div><div class="tile"><b>✅ موثوق (Reliable)</b></div><div class="tile"><b>⚡ قوي جداً (Extremely powerful)</b></div><div class="tile"><b>🔒 آمن جداً (Highly secure)</b></div></div>` },
            { card: `<b>📌 الخلاصة</b><ul class="sum"><li>متطلبات التثبيت: CPU وMain memory وGraphic card وHard drive وSound card.</li><li>lscpu للمعالج، وfree -h للذاكرة، وdf -h للقرص.</li><li>مزايا Linux: مجاني، ومفتوح المصدر، ومستقر، وموثوق، وقوي، وآمن.</li></ul>` }
          ],
          quiz: [
            mc("من متطلبات تثبيت Linux:", ["Scanner", "CPU", "Printer", "Microphone"], 1, "سؤال Sheet 1."),
            mc("من مزايا Linux:", ["Open source", "Reliable", "Secure", "جميع ما سبق"], 3),
            mc("الأمر الذي يعرض حجم الذاكرة الرئيسية (RAM):", ["`free -h`", "`df -h`", "`lscpu`", "`uname`"], 0),
            mc("الأمر الذي يعرض مساحة القرص الصلب:", ["`free -h`", "`df -h`", "`lsmod`", "`date`"], 1)
          ] },

        { id: "users", title: "أنواع المستخدمين والأمر sudo",
          video: "l1-users",
          coach: [
            { say: "انظر إلى أول كلمة في سطر الأوامر: <b>student</b>. هذا اسمك على الجهاز. فـ Linux نظام <b>متعدد المستخدمين</b>، ولكل مستخدم صلاحيات مختلفة.", hl: "#tprompt" },
            { ask: "اسأل الجهاز: من أنا؟", show: "whoami", cli: true, check: r => ran(r, "whoami") && !/sudo/.test(r.line), mark: /^student$/m,
              ok: "أنت المستخدم <b>student</b>. واكتب الأوامر دائماً بحروف صغيرة، لأن Linux يفرّق بين الحروف الكبيرة والصغيرة." },
            { say: "في Linux ثلاثة أنواع من المستخدمين:" },
            { card: `<div class="rd-wrap"><table class="rd-table"><thead><tr><th>النوع</th><th>الصلاحيات</th></tr></thead><tbody><tr><td><b>👤 Normal</b> مستخدم عادي</td><td>لا يملك صلاحية إجراء تغييرات كبيرة في النظام.</td></tr><tr><td><b>🛡 Privileged</b> ذو صلاحيات</td><td>يكتب <code>sudo</code> قبل الأمر ليحصل على صلاحيات root.</td></tr><tr><td><b>👑 Root</b> المدير</td><td>Administrator، ويملك كل الصلاحيات.</td></tr></tbody></table></div>` },
            { ask: "أنت الآن مستخدم عادي. حاول أن تعرض محتويات مجلد المدير <code>/root</code>:", show: "ls /root", cli: true, check: r => r.cmds.includes("ls") && /\/root/.test(r.line) && r.errCode === "EACCES", mark: /Permission denied/,
              ok: "رفض النظام طلبك: <b>Permission denied</b>، أي ليس لديك صلاحية. هكذا يحمي Linux ملفات المدير من المستخدم العادي." },
            { say: "هنا يأتي دور الأمر <code>sudo</code>، واختصاره <b>SuperUser DO</b>، أي «نفّذ هذا الأمر بصلاحيات المدير». يكتبه المستخدم ذو الصلاحيات (Privileged) قبل الأمر، فيطلب منه النظام كلمة مروره." },
            { ask: "أعد المحاولة بـ sudo، ثم اكتب كلمة المرور <code>123</code> واضغط Enter. لن تظهر الحروف وأنت تكتب، وهذا طبيعي للأمان.", show: "sudo ls /root", cli: true, check: r => /^sudo\s/.test(r.line.trim()) && r.cmds.includes("ls") && r.ok, mark: /admin-notes\.txt/,
              ok: "نجحت! ظهر محتوى مجلد المدير: الملف <b>admin-notes.txt</b>. الأمر نفسه رُفض منذ قليل، وقُبل الآن لأنه نُفّذ بصلاحيات root." },
            { ask: "والآن اسأل الجهاز «من أنا؟» ولكن بـ sudo:", show: "sudo whoami", cli: true, check: r => /sudo\s+whoami/.test(r.line) && r.ok, mark: /^root$/m,
              ok: "الجواب الآن <b>root</b>، لأن الأمر عمل بصلاحيات المدير الذي يملك كل شيء. وبمجرد انتهاء الأمر تعود مستخدماً عادياً." },
            { card: `<b>📌 الخلاصة</b><ul class="sum"><li>Normal: لا يجري تغييرات كبيرة. Privileged: يستخدم sudo. Root: كل الصلاحيات.</li><li>sudo = SuperUser DO: تنفيذ أمر بصلاحيات root بعد كتابة كلمة المرور.</li><li>whoami يعرض اسم المستخدم الحالي.</li></ul>` },
            { say: "أنهيت كل نقاط الدرس الأول 👏. بقي اختبار الدرس: جزء عملي على الجهاز، ثم جزء نظري.", keep: true }
          ],
          quiz: [
            mc("ما نوع الحساب الافتراضي عند إضافة مستخدم في Ubuntu؟", ["Administrator", "Standard (Normal)", "Root", "Guest"], 1),
            mc("لماذا ظهرت هذه الرسالة؟", ["الأمر مكتوب خطأ", "المجلد غير موجود", "المستخدم العادي لا يملك صلاحية فتح مجلد root", "الطرفية معطلة"], 2, "استخدم sudo لتنفيذ الأمر بصلاحيات المدير.", "student@linux-lab:~$ ls /root\nls: cannot open directory '/root': Permission denied"),
            ty("اكتب الأمر الذي يعرض اسم المستخدم الحالي.", ["whoami"])
          ] },

        { id: "t1", title: "الاختبار العملي: تقرير جهاز جديد",
          ticket: { id: "#1024", title: "تقرير عن جهاز جديد", brief: "اجمع معلومات الجهاز الجديد قبل تسليمه للموظف.", priority: "أولوية عادية",
            story: "<p>وصل إلى القسم جهاز جديد، وقبل تسليمه أحتاج منك تقريراً سريعاً عنه من الطرفية: التوزيعة، وإصدار النواة، واسم الجهاز، والمستخدم الذي يعمل عليه. وفي مجلد المدير ملاحظة اقرأها، فهي تحتاج صلاحيات root.</p>",
            criteria: [
              { text: "اعرض اسم التوزيعة من الملف `/etc/os-release`", check: X => X.ran("cat", /os-release/) },
              { text: "اعرض إصدار النواة (`uname`)", check: X => X.ran("uname", /-\w*[ra]/) },
              { text: "اعرض اسم الجهاز (`hostname`)", check: X => X.ran("hostname") },
              { text: "اعرض حجم الذاكرة الرئيسية (`free -h`)", check: X => X.ran("free") },
              { text: "اعرض اسم المستخدم الحالي", check: X => X.ran("whoami") },
              { text: "اقرأ الملف `/root/admin-notes.txt` بصلاحيات المدير", check: X => X.ran("cat", /^sudo .*admin-notes/) }
            ],
            hints: ["cat /etc/os-release", "uname -r أو uname -a", "hostname", "free -h", "whoami", "sudo cat /root/admin-notes.txt"],
            solution: ["cat /etc/os-release", "uname -r", "hostname", "free -h", "whoami", "sudo cat /root/admin-notes.txt"],
            doneMsg: "تقرير كامل ودقيق. سُلّم الجهاز للموظف." } },

        exam([
          mc("البرنامج الذي يظهر بعد تحميله بواسطة برنامج الإقلاع هو:", ["CPU", "نظام التشغيل", "Kernel", "GNU"], 1),
          mc("أجزاء Linux هي:", ["Kernel", "GNU & Tool Chain", "Graphical Environment", "جميع ما سبق"], 3),
          mc("يتكون الحاسب من الأسفل إلى الأعلى من:", ["Application ← Hardware ← System", "Hardware ← Application ← System", "Hardware ← System Software ← Application Software", "System ← Application ← Hardware"], 2),
          mc("تتعامل النواة مع:", ["RAM", "Processor", "VGA", "جميع ما سبق"], 3),
          mc("يُستخدم ……… لتثبيت البرامج والتطبيقات.", ["GNU & Tool Chain", "Kernel", "Package Manager", "Graphical Environment"], 2),
          mc("«النواة والواجهة الرسومية مكتبات لتشغيل التطبيقات». هذه العبارة:", ["صحيحة", "خاطئة"], 1, "المكتبات هي GNU & Tool Chain."),
          mc("توفر الواجهة الرسومية القوائم و……….", ["البرامج", "التطبيقات", "المعالج", "النوافذ"], 3),
          mc("«التطبيقات تتعامل مع نظام التشغيل ومع المستخدمين». هذه العبارة:", ["صحيحة", "خاطئة"], 0),
          mc("تسمى تعريفات الأجهزة في Linux:", ["Packages", "Libraries", "Commands", "Modules"], 3),
          mc("ما مستوى صلاحية المستخدم العادي؟", ["وصول كامل للنظام", "لا يستطيع إجراء تغييرات كبيرة في النظام", "يستخدم sudo دائماً", "يضيف المستخدمين ويحذفهم"], 1),
          mc("أي مما يلي ليس من أنواع المستخدمين في المحاضرة؟", ["Normal", "Root", "Guest", "Privileged"], 2),
          mc("المستخدم الذي يستخدم sudo للحصول على صلاحيات root:", ["Normal", "Root", "Privileged", "لا أحد"], 2),
          mc("«حساب المدير هو الذي يكفي لأغلب الاستخدامات (limited account)». هذه العبارة:", ["صحيحة", "خاطئة"], 1, "الحساب القياسي (Standard) هو الذي يكفي لأغلب الاستخدامات."),
          mc("أشهر توزيعة ولها مجتمع كبير ودعم سهل:", ["Arch", "Ubuntu", "Kali", "RHEL"], 1),
          mc("مدير الحزم في Fedora:", ["APT", "DNF", "Pacman", "Zypper"], 1),
          mc("من متطلبات تثبيت Linux:", ["Scanner", "Printer", "Main Memory", "Microphone"], 2),
          mc("ما الأمر الذي أنتج هذا الخرج؟", ["`pwd`", "`whoami`", "`ls`", "`cd`"], 1, "", "student@linux-lab:~$ ????\nstudent"),
          mc("بعد تنفيذ الأمرين التاليين، ماذا يظهر في السطر الأخير؟", ["student", "root", "Permission denied", "لا شيء"], 1, "sudo ينفذ الأمر بصلاحيات root.", "student@linux-lab:~$ whoami\nstudent\nstudent@linux-lab:~$ sudo whoami\n[sudo] password for student:\n????"),
          ty("اكتب الأمر الذي يعرض محتوى ملف التوزيعة `/etc/os-release`.", ["cat /etc/os-release"]),
          bd("رتّب الأمر الذي يعرض محتويات مجلد المدير بصلاحيات root.", ["sudo", "ls", "/root"], ["cd", "-a"]),
          mc("أول من كتب نواة Linux عام 1991:", ["Richard Stallman", "Linus Torvalds", "Bill Gates", "Dennis Ritchie"], 1),
        ]),
        cert
      ]
    },

    /* ===================================================================== Lesson 2 · Lecture 2 */
    {
      id: "l2", num: 2, lecture: 2, title: "الدرس 2 · واجهة Ubuntu والطرفية",
      desc: "تطبيقات سطح مكتب Ubuntu، وإضافة المستخدمين وإدارتهم من الواجهة الرسومية، ومعنى الـ Shell والطرفية والفرق بين GUI وCLI.",
      intro: "<p>في هذا الدرس تتعرف على سطح مكتب Ubuntu وتطبيقاته، وتضيف مستخدمين بالفأرة من <b>⚙ Settings</b>، ثم تفهم ما هي الطرفية ولماذا نحتاجها.</p>",
      settings: true,
      stages: [
        { id: "desktop", title: "سطح مكتب Ubuntu",
          learn: { html: `<p>عندما تفتح جهاز Ubuntu تظهر لك <b>الواجهة الرسومية</b>: سطح المكتب وعلى جانبه شريط التطبيقات (Dock). أهم أيقوناته:</p>
              <div class="grid2"><div class="tile"><b>🦊 Firefox</b><small>متصفح الإنترنت (Web Browser).</small></div><div class="tile"><b>📁 Files</b><small>مدير الملفات (File Manager)، وهو الموجود في الجانب الآخر من المعمل.</small></div><div class="tile"><b>🛍 Ubuntu Software</b><small>تثبيت البرامج وإدارتها.</small></div><div class="tile"><b>❓ Help</b><small>دليل Ubuntu للمساعدة.</small></div><div class="tile"><b>⌨ Terminal</b><small>سطر الأوامر (Command-line interface).</small></div><div class="tile"><b>💿 CD/DVD</b><small>القرص الضوئي.</small></div><div class="tile"><b>📝 LibreOffice Writer</b><small>إنشاء المستندات وتحريرها.</small></div><div class="tile"><b>⋯ Show Applications</b><small>عرض كل التطبيقات المثبتة.</small></div></div>
              <p>في هذا المعمل يعمل تطبيقان معاً على الجهاز نفسه: <b>Terminal</b> و<b>Files</b>. افتح مجلداً في Files وستجد الأمر المقابل مكتوباً في الطرفية.</p>` },
          tasks: [
            { title: "افتح مجلداً بالفأرة", text: "في Files انقر نقراً مزدوجاً على المجلد <code>Pictures</code>، ولاحظ الأمر الذي ظهر في الطرفية.", hint: "على الهاتف: اضغط تبويب «الواجهة الرسومية» أولاً، ثم انقر على المجلد مرتين.",
              check: (r, X) => r.source === "gui" && r.cwd === H + "/Pictures" },
            { title: "ارجع إلى المجلد الرئيسي", text: "اضغط أيقونة البيت ⌂ في شريط أدوات Files (أو Home في الشريط الجانبي على الشاشة الكبيرة) لتعود إلى مجلدك الرئيسي.", hint: "أيقونة البيت هي الثالثة في شريط الأدوات. أي طريقة بالفأرة تعيدك إلى /home/student تكفي.",
              check: (r, X) => r.source === "gui" && r.cwd === H }
          ] },

        { id: "gui", title: "إضافة مستخدم من الواجهة الرسومية",
          learn: { html: `<p>في Ubuntu تُدار الحسابات من <b>Settings ← Users</b>:</p>
              <div class="grid2"><div class="tile"><b>1. Unlock</b><small>اكتب كلمة مرور المدير لفتح التعديل.</small></div><div class="tile"><b>2. Add User</b><small>اختر نوع الحساب: Standard (الافتراضي، ويكفي لأغلب الاستخدامات) أو Administrator.</small></div><div class="tile"><b>3. Password</b><small>تعيين كلمة المرور أو تغييرها.</small></div><div class="tile"><b>4. Remove User</b><small>حذف الحساب مع ملفاته أو مع الإبقاء عليها.</small></div></div>
              <p>ويمكن من خصائص المستخدم أيضاً تغيير الاسم ونوع الحساب واللغة، وتفعيل الدخول التلقائي، وعرض سجل نشاط الحساب. وكل إجراء ستنفذه في الواجهة سيُكتب أمراً في الطرفية لتتعلم المقابل.</p>` },
          tasks: [
            { title: "افتح Settings", text: "في الواجهة اختر التبويب <b>⚙ Settings</b>، ثم اضغط <b>Unlock</b> وأدخل كلمة المرور <code>123</code>، ثم <b>Add User</b> وأنشئ المستخدم <code>Ali</code> من نوع Standard.", hint: "لاحظ الأوامر التي تُكتب: sudo useradd -m -s /bin/bash Ali",
              check: (r, X) => r.source === "gui" && !!X.user("Ali") },
            { title: "كلمة مرور من الواجهة", text: "من بطاقة المستخدم Ali اضغط <b>Password</b> وعيّن له كلمة مرور.", hint: "يقابلها الأمر sudo passwd Ali",
              check: (r, X) => r.source === "gui" && X.user("Ali") && !!X.user("Ali").pass },
            { title: "احذف من الواجهة", text: "احذف المستخدم Ali من <b>Remove</b> واختر حذف ملفاته.", hint: "يقابلها الأمر sudo userdel -r Ali",
              check: (r, X) => r.source === "gui" && !X.user("Ali") && !X.has("/home/Ali") }
          ],
          quiz: [
            mc("ما نوع الحساب الافتراضي عند Add User؟", ["Administrator", "Standard", "Root", "Guest"], 1),
            mc("لماذا نضغط Unlock قبل إضافة مستخدم؟", ["لتغيير اللغة", "لأن إدارة المستخدمين تحتاج صلاحيات المدير", "لتشغيل الطرفية", "لحذف الملفات"], 1)
          ] },

        { id: "shell", title: "الـ Shell والطرفية وسطر الأوامر",
          learn: { html: `<div class="grid2">
              <div class="tile"><b>واجهة المستخدم (UI)</b><small>نقطة التفاعل والتواصل بين الإنسان والحاسب.</small></div>
              <div class="tile"><b>الـ Shell</b><small>برنامج يأخذ الأوامر من لوحة المفاتيح ويسلمها لنظام التشغيل لتنفيذها. ويوجد Shell رسومي (GUI) وShell نصي (CLI).</small></div>
              <div class="tile"><b>الواجهة الرسومية (GUI)</b><small>يتعامل فيها المستخدم مع أيقونات وأزرار وقوائم بالفأرة.</small></div>
              <div class="tile"><b>سطر الأوامر (CLI)</b><small>واجهة نصية تُكتب فيها الأوامر بلوحة المفاتيح. وتسمى أيضاً console user interface وcharacter user interface.</small></div>
              <div class="tile"><b>الطرفية (Terminal)</b><small>البرنامج الذي يفتح النافذة السوداء ويتيح التعامل مع الـ Shell.</small></div>
              <div class="tile"><b>لماذا سطر الأوامر؟</b><small>بعض المهام لا يمكن تنفيذها بالواجهة الرسومية، كما أنه يعرض تفاصيل أكثر عن البرامج والملفات التي تعمل في الخلفية.</small></div></div>
              <p>في هذا المعمل أمامك الواجهتان معاً: <b>الطرفية (CLI)</b> و<b>Files (GUI)</b>، وما تفعله في إحداهما يظهر في الأخرى.</p>`,
            widgets: [
              { w: "classify", title: "صنّف كل عنصر: GUI أم CLI؟", bins: ["GUI 🖱", "CLI ⌨"],
                items: [["أيقونات وأزرار وقوائم", 0], ["كتابة الأوامر بلوحة المفاتيح", 1], ["النقر المزدوج على مجلد", 0], ["`cd Documents`", 1], ["Files (File Manager)", 0], ["Terminal", 1], ["عرض تفاصيل البرامج التي تعمل في الخلفية", 1], ["فتح Firefox من شريط التطبيقات", 0]] },
              { w: "match", title: "تطبيقات سطح مكتب Ubuntu", pairs: [["Firefox", "متصفح الإنترنت"], ["Files", "مدير الملفات"], ["Ubuntu Software", "تثبيت البرامج وإدارتها"], ["Terminal", "سطر الأوامر"], ["LibreOffice Writer", "إنشاء المستندات وتحريرها"], ["Show Applications", "عرض كل البرامج المثبتة"]] }
            ] },
          tasks: [
            { title: "من الواجهة", text: "في Files انقر نقراً مزدوجاً على المجلد <code>Documents</code>، ولاحظ الأمر الذي يُكتب تلقائياً في الطرفية.", hint: "النقر المزدوج على مجلد يعادل الأمر cd ثم اسم المجلد.",
              check: (r, X) => r.source === "gui" && r.cwd === H + "/Documents" },
            { title: "والآن بالكتابة", text: "ارجع إلى المجلد الرئيسي بكتابة <code>cd</code> في الطرفية ثم Enter.", hint: "الأمر cd وحده يعيدك إلى المجلد الرئيسي.", show: "cd", cli: true,
              check: r => r.cmds.includes("cd") && r.cwd === H }
          ],
          quiz: [
            mc("البرنامج الذي يأخذ الأوامر من لوحة المفاتيح ويسلمها لنظام التشغيل هو:", ["الـ Shell", "الـ Kernel", "مدير الحزم", "المتصفح"], 0),
            mc("أي مما يلي ليس اسماً لسطر الأوامر؟", ["Console user interface", "Character user interface", "Command-line interface", "Graphical user interface"], 3),
            mc("من أسباب استخدام سطر الأوامر:", ["بعض المهام لا تُنفذ بالواجهة الرسومية", "إنه أجمل شكلاً", "لا يحتاج نظام تشغيل", "يعمل بالفأرة فقط"], 0)
          ] },

        { id: "t2", title: "الاختبار العملي: حسابات الموظفين",
          setup: V => { if (!V.user("trainee")) V.addUser("trainee", { home: true, shell: "/bin/bash" }); },
          ticket: { id: "#2050", title: "حسابات موظفين جدد من الواجهة", brief: "أضف حسابين جديدين من Settings واحذف حساب المتدرب القديم.", priority: "أولوية عادية", gui: true,
            story: "<p>انضمت إلى القسم موظفة اسمها <b>Mona</b> تحتاج حساباً عادياً، ومشرف اسمه <b>Karim</b> يحتاج حساب مدير. وانتهى تدريب المتدرب <b>trainee</b>. نفّذ كل ذلك من <b>⚙ Settings</b> في الواجهة الرسومية. كلمة مرور المدير هي <code>123</code>.</p>",
            criteria: [
              { text: "أضف المستخدمة `Mona` بنوع حساب Standard", check: X => !!X.user("Mona") && !X.inGroup("Mona", "sudo") },
              { text: "عيّن كلمة مرور للمستخدمة `Mona`", check: X => !!X.user("Mona") && !!X.user("Mona").pass },
              { text: "أضف المستخدم `Karim` بنوع حساب Administrator", check: X => !!X.user("Karim") && X.inGroup("Karim", "sudo") },
              { text: "احذف الحساب `trainee` مع ملفاته", check: X => !X.user("trainee") && !X.has("/home/trainee") }
            ],
            hints: ["Settings ← Unlock (123) ← Add User ← الاسم Mona والنوع Standard", "في بطاقة Mona اضغط Password", "Add User ← الاسم Karim والنوع Administrator", "في بطاقة trainee اضغط Remove واختر حذف الملفات"],
            solution: ["sudo useradd -m -s /bin/bash Mona", "sudo passwd Mona", "sudo useradd -m -s /bin/bash Karim && sudo usermod -aG sudo Karim", "sudo userdel -r trainee"],
            doneMsg: "الحسابات جاهزة. تعرف الآن كيف تدير المستخدمين من الواجهة الرسومية." } },

        exam([
          mc("واجهة نصية تُكتب فيها الأوامر بلوحة المفاتيح:", ["GUI", "CLI", "Desktop", "Dock"], 1),
          mc("التطبيق المستخدم لتصفح الإنترنت في Ubuntu:", ["Files", "Firefox", "Terminal", "LibreOffice Writer"], 1),
          mc("مدير الملفات في Ubuntu اسمه:", ["Files", "Ubuntu Software", "Help", "Show Applications"], 0),
          mc("لتثبيت البرامج وإدارتها من الواجهة الرسومية نستخدم:", ["Terminal", "Ubuntu Software", "Files", "Firefox"], 1),
          mc("أيقونة Show Applications تعرض:", ["الملفات المخفية", "المستخدمين", "كل التطبيقات المثبتة", "سجل الأوامر"], 2),
          mc("لإنشاء المستندات وتحريرها نستخدم:", ["Firefox", "LibreOffice Writer", "Files", "Help"], 1),
          mc("واجهة المستخدم (UI) هي:", ["نواة النظام", "مدير الحزم", "نقطة التفاعل والتواصل بين الإنسان والحاسب", "نوع من الملفات"], 2),
          mc("الطرفية (Terminal) هي:", ["برنامج يفتح نافذة تتيح التعامل مع الـ Shell", "مدير الملفات", "متصفح الإنترنت", "نوع حساب"], 0),
          mc("الواجهة التي تتعامل فيها مع أيقونات وأزرار وقوائم:", ["CLI", "GUI", "Kernel", "Terminal"], 1),
          mc("لإضافة مستخدم من الواجهة الرسومية نفتح:", ["Files ← Documents", "Settings ← Users ← Unlock ← Add User", "Terminal ← man", "Firefox ← Users"], 1),
          mc("من خصائص حساب المستخدم في Settings يمكن:", ["تغيير الاسم ونوع الحساب وكلمة المرور واللغة", "تغيير نواة النظام", "تثبيت توزيعة جديدة", "تهيئة القرص"], 0),
          mc("تفعيل Automatic Login يعني:", ["حذف الحساب", "الدخول دون طلب كلمة مرور", "تغيير اللغة", "قفل الجهاز"], 1),
          mc("لعرض أوقات دخول المستخدم وجلساته نفتح:", ["Account Activity", "Language", "Password", "Unlock"], 0),
          mc("«الحساب Standard يكفي لأغلب الاستخدامات ويسمى limited account». هذه العبارة:", ["صحيحة", "خاطئة"], 0),
        ]),
        cert
      ]
    },

    /* ===================================================================== Lesson 3 · Lecture 3 */
    {
      id: "l3", num: 3, lecture: 3, title: "الدرس 3 · التنقل في سطر الأوامر",
      desc: "أوامر الطرفية الأساسية: whoami وpwd وls وls -a، والتنقل بـ cd والمسارات، وإنشاء المجلدات وحذفها، وطلب المساعدة بـ man ومسح الشاشة بـ clear.",
      intro: "<p>من هذا الدرس تصبح الطرفية أداتك الأساسية. ستعرف من أنت وأين أنت، وتتنقل بين المجلدات، وتنشئ مجلداتك وتحذفها، وتطلب المساعدة عندما تنسى أمراً. بعض المهام عليها علامة ⌨، وهي تُحسب بالكتابة فقط.</p>",
      stages: [
        { id: "where", title: "من أنا وأين أنا؟ whoami وpwd وls",
          learn: { html: `<p>السطر الذي تكتب بعده الأوامر يسمى <b>Prompt</b>، ويخبرك بثلاثة أشياء:</p>
              <div class="qz-term" dir="ltr"><span style="color:#8ae234">student</span>@<span style="color:#8ae234">linux-lab</span>:<span style="color:#729fcf">~/Documents</span>$</div>
              <div class="grid2"><div class="tile"><b>student</b><small>اسم المستخدم</small></div><div class="tile"><b>linux-lab</b><small>اسم الجهاز (hostname)</small></div><div class="tile"><b>~/Documents</b><small>المجلد الحالي، والرمز ~ يعني المجلد الرئيسي /home/student</small></div><div class="tile"><b>$</b><small>مستخدم عادي، و# تعني root</small></div></div>
              <p><code>pwd</code> يعرض المسار الكامل للمجلد الحالي. و<code>ls</code> يعرض المحتويات: <b style="color:#3465a4">الأزرق مجلدات</b> والأبيض ملفات. و<code>ls -a</code> يعرض الملفات المخفية التي يبدأ اسمها بنقطة.</p>`,
            widgets: [{ w: "match", title: "صِل كل جزء من الـ Prompt بمعناه", pairs: [["student", "اسم المستخدم"], ["linux-lab", "اسم الجهاز"], ["~", "المجلد الرئيسي /home/student"], ["$", "مستخدم عادي"], ["#", "المستخدم root"]] }] },
          tasks: [
            { title: "من أنت؟", text: "أول أمر في الطرفية: اعرض اسم المستخدم الحالي بالأمر <code>whoami</code>، وقارنه بأول كلمة في الـ Prompt.", show: "whoami", cli: true, hint: "who am i = من أنا؟", check: r => ran(r, "whoami") },
            { title: "اعرض المسار الحالي", text: "نفّذ <code>pwd</code> وقارن الناتج بشريط المسار في Files.", show: "pwd", cli: true, hint: "pwd = Print Working Directory.", check: r => ran(r, "pwd") },
            { title: "اعرض المحتويات", text: "نفّذ <code>ls</code>. المجلدات باللون الأزرق والملفات باللون الأبيض، وتأكد أن المحتوى نفسه يظهر في الواجهة.", show: "ls", cli: true, hint: "ls = list.", check: r => ran(r, "ls") },
            { title: "الملفات المخفية", text: "نفّذ <code>ls -a</code> لعرض الملفات المخفية التي يبدأ اسمها بنقطة.", show: "ls -a", cli: true, hint: "-a = all.", check: r => ran(r, "ls") && /\s-\w*a/.test(r.line) },
            { title: "محتويات مجلد آخر", text: "اعرض محتويات المجلد <code>Documents</code> دون أن تدخله: <code>ls Documents</code>", show: "ls Documents", cli: true, hint: "اكتب اسم المجلد بعد ls.", check: r => ran(r, "ls") && /Documents/.test(r.line) }
          ],
          quiz: [
            mc("في الـ Prompt التالي، ما المجلد الحالي؟", ["student", "linux-lab", "/home/student/Downloads", "/Downloads"], 2, "~ تعني المجلد الرئيسي /home/student.", "student@linux-lab:~/Downloads$"),
            mc("يبدأ اسم الملف المخفي في Linux بالرمز:", ["#", "@", "_", "."], 3),
            mc("أي أمر يعرض الملفات المخفية؟", ["`ls -a`", "`ls -h`", "`pwd -a`", "`cd -a`"], 0)
          ] },

        { id: "nav", title: "التنقل: cd والمسارات",
          learn: { html: `<p>الملفات في Linux مرتبة في شجرة تبدأ من <b>الجذر /</b>. والمسار نوعان:</p>
              <div class="grid2"><div class="tile"><b>مسار مطلق (Absolute)</b><small>يبدأ بـ / ويصف المكان من الجذر، فيعمل من أي مكان. مثل <code>/home/student/Documents</code></small></div><div class="tile"><b>مسار نسبي (Relative)</b><small>يبدأ من المجلد الحالي. مثل <code>Documents</code> أو <code>../Pictures</code></small></div></div>
              <div class="grid2"><div class="tile"><b><code>cd اسم</code></b><small>الدخول إلى مجلد</small></div><div class="tile"><b><code>cd ..</code></b><small>الصعود إلى المجلد الأب</small></div><div class="tile"><b><code>cd</code> أو <code>cd ~</code></b><small>العودة إلى المجلد الرئيسي</small></div><div class="tile"><b><code>cd /</code></b><small>الانتقال إلى الجذر</small></div><div class="tile"><b><code>cd -</code></b><small>العودة إلى المجلد السابق</small></div></div>`,
            widgets: [{ w: "classify", title: "صنّف المسارات", bins: ["مطلق (Absolute)", "نسبي (Relative)"],
              items: [["`/home/student/Documents`", 0], ["`Documents`", 1], ["`/etc`", 0], ["`../Pictures`", 1], ["`/var/log`", 0], ["`college/schedule.txt`", 1]] }] },
          tasks: [
            { title: "ادخل مجلداً", text: "ادخل المجلد Documents بالأمر <code>cd Documents</code>، ولاحظ تغير الـ Prompt والواجهة.", show: "cd Documents", cli: true, hint: "cd = change directory، ثم مسافة واسم المجلد.", check: r => r.cmds.includes("cd") && r.cwd === H + "/Documents" },
            { title: "اصعد مستوى", text: "اصعد إلى المجلد الأب بالأمر <code>cd ..</code>", show: "cd ..", cli: true, hint: "النقطتان .. تعنيان المجلد الأب، ولا تنسَ المسافة بعد cd.", check: r => r.cmds.includes("cd") && r.cwdBefore !== r.cwd && r.cwd === r.cwdBefore.replace(/\/[^/]+$/, "") },
            { title: "مسار مطلق", text: "انتقل مباشرة بأمر واحد إلى <code>/home/student/Documents/college</code>", show: "cd /home/student/Documents/college", cli: true, hint: "المسار المطلق يبدأ بـ / ويعمل من أي مكان.", check: r => r.cmds.includes("cd") && r.cwd === H + "/Documents/college" && /\s\/home/.test(r.line) },
            { title: "إلى الجذر", text: "انتقل إلى الجذر بالأمر <code>cd /</code> ثم اعرض محتوياته.", show: "cd /", cli: true, hint: "/ وحدها هي الجذر.", check: r => r.cwd === "/" && (r.cmds.includes("ls") || r.cmds.includes("cd")) },
            { title: "العودة السريعة", text: "ارجع إلى المجلد الرئيسي بكتابة <code>cd</code> وحدها.", show: "cd", cli: true, hint: "cd دون معامل = cd ~", check: r => r.line.trim() === "cd" && r.cwd === H }
          ],
          quiz: [
            mc("أنت في `/home/student/docs`. أي أمر ينقلك مباشرة إلى `/home/student`؟", ["`cd /`", "`cd ..`", "`cd docs`", "`mkdir ..`"], 1),
            mc("ماذا يفعل `cd /`؟", ["ينتقل إلى المجلد الرئيسي", "يحذف المجلد الحالي", "ينتقل إلى الجذر", "يعرض اسم المستخدم"], 2),
            mc("ما المجلد الحالي بعد هذه الأوامر؟", ["/home/student", "/home/student/Documents", "/home", "/"], 0, "cd .. صعد من Documents إلى المجلد الرئيسي.", "student@linux-lab:~$ cd Documents\nstudent@linux-lab:~/Documents$ cd ..\nstudent@linux-lab:~$ pwd\n????"),
            bd("رتّب الأمر للانتقال بمسار مطلق إلى مجلد السجلات.", ["cd", "/var/log"], ["ls", "var"])
          ] },

        { id: "dirs", title: "المجلدات: mkdir وrmdir",
          learn: { html: `<div class="grid2"><div class="tile"><b><code>mkdir name</code></b><small>إنشاء مجلد. ويمكن إنشاء أكثر من مجلد: <code>mkdir a b c</code></small></div><div class="tile"><b><code>mkdir -p a/b/c</code></b><small>إنشاء مسار كامل مرة واحدة.</small></div><div class="tile"><b><code>rmdir name</code></b><small>حذف مجلد <b>فارغ</b> فقط، ويفشل إذا كان بداخله ملفات.</small></div><div class="tile"><b>اسم به مسافة</b><small>يُكتب بين علامتي تنصيص: <code>mkdir "My Files"</code></small></div></div>` },
          tasks: [
            { title: "أنشئ مجلداً", text: "أنشئ المجلد <code>projects</code>، ولاحظ ظهوره في الواجهة.", show: "mkdir projects", cli: true, hint: "mkdir = make directory.", check: (r, X) => r.cmds.includes("mkdir") && X.isDir(H + "/projects") },
            { title: "عدة مجلدات", text: "داخل projects أنشئ ثلاثة مجلدات بأمر واحد: <code>web</code> و<code>python</code> و<code>notes</code>", show: "mkdir projects/web projects/python projects/notes", cli: true, hint: "ادخل projects أولاً ثم mkdir web python notes، أو اكتب المسارات كاملة.", check: (r, X) => ["web", "python", "notes"].every(n => X.isDir(H + "/projects/" + n)) },
            { title: "مسار كامل", text: "أنشئ المسار <code>projects/web/css/img</code> بأمر واحد.", show: "mkdir -p ~/projects/web/css/img", cli: true, hint: "الخيار ‎-p ينشئ المجلدات الأب عند الحاجة.", check: (r, X) => X.isDir(H + "/projects/web/css/img") },
            { title: "احذف مجلداً فارغاً", text: "احذف المجلد الفارغ <code>notes</code> بالأمر <code>rmdir</code>", show: "rmdir ~/projects/notes", cli: true, hint: "rmdir يحذف المجلد الفارغ فقط.", check: (r, X) => r.cmds.includes("rmdir") && r.ok && !X.has(H + "/projects/notes") }
          ],
          quiz: [
            mc("ما نتيجة `rmdir test` إذا كان المجلد يحتوي ملفات؟", ["تُحذف الملفات تلقائياً", "تُنقل إلى المجلد الرئيسي", "يفشل الأمر لأن المجلد ليس فارغاً", "يصبح المجلد مخفياً"], 2, "", "student@linux-lab:~$ rmdir test\nrmdir: failed to remove 'test': Directory not empty"),
            ty("اكتب أمراً ينشئ المجلد `work`.", ["mkdir work"]),
            mc("أي أمر ينشئ المسار a/b/c كاملاً؟", ["`mkdir a/b/c`", "`mkdir -p a/b/c`", "`rmdir -p a/b/c`", "`touch a/b/c`"], 1)
          ] },

        { id: "help", title: "طلب المساعدة: man وhistory وclear",
          learn: { html: `<div class="grid2"><div class="tile"><b><code>man</code> اسم_الأمر</b><small>صفحة الدليل الرسمية: NAME وSYNOPSIS وDESCRIPTION وOPTIONS. للتنقل: Space للنزول، و<b>q للخروج</b>.</small></div><div class="tile"><b><code>history</code></b><small>يعرض الأوامر التي نُفذت سابقاً مرقمة. ويسترجعها السهم ↑.</small></div><div class="tile"><b><code>clear</code></b><small>يمسح الشاشة فقط دون حذف الملفات أو السجل. اختصاره Ctrl+L.</small></div><div class="tile"><b>مفتاح Tab</b><small>يكمل أسماء الأوامر والملفات تلقائياً، ويقلل الأخطاء الإملائية.</small></div></div>`,
            widgets: [{ w: "match", title: "صِل الاختصار بوظيفته", pairs: [["q", "الخروج من صفحة man"], ["Tab", "إكمال الاسم تلقائياً"], ["↑", "استرجاع الأمر السابق"], ["Ctrl+L", "مسح الشاشة"], ["Space", "النزول صفحة في man"]] }] },
          tasks: [
            { title: "دليل الأمر ls", text: "اعرض دليل الأمر بـ <code>man ls</code>، واقرأ قسم OPTIONS، ثم اضغط <code>q</code> للخروج.", show: "man ls", cli: true, hint: "man = manual.", check: r => r.cmds.includes("man") && r.ok },
            { title: "سجل الأوامر", text: "اعرض الأوامر التي نفذتها حتى الآن بالأمر <code>history</code>", show: "history", cli: true, hint: "", check: r => ran(r, "history") },
            { title: "شاشة نظيفة", text: "امسح الشاشة بالأمر <code>clear</code>", show: "clear", cli: true, hint: "يمسح الشاشة فقط.", check: r => r.cmds.includes("clear") }
          ],
          quiz: [
            mc("أي أمر يعرض صفحة الدليل للأمر mkdir؟", ["`echo mkdir`", "`clear mkdir`", "`man mkdir`", "`help mkdir`"], 2),
            mc("أي عبارة صحيحة عن clear؟", ["يحذف سجل الأوامر وكل الملفات", "يمسح الشاشة المرئية دون حذف الملفات", "يحذف المجلدات الفارغة", "يغير المجلد الحالي"], 1),
            mc("للخروج من صفحة man نضغط:", ["x", "q", "Esc ثم Enter", "Ctrl+O"], 1)
          ] },

        { id: "t3", title: "الاختبار العملي: جولة في نظام الملفات",
          ticket: { id: "#2041", title: "جولة استطلاعية في نظام الملفات", brief: "تحرّك في النظام واجمع معلومات من أماكن مختلفة.", priority: "أولوية عادية",
            story: "<p>أريد التأكد من أنك تعرف طريقك داخل النظام قبل أن أكلفك بمهام أكبر. نفّذ الجولة التالية من الطرفية.</p>",
            criteria: [
              { text: "انتقل إلى مجلد سجلات النظام `/var/log`", check: X => X.cwd === "/var/log" },
              { text: "اعرض محتويات المجلد `/etc` دون الانتقال إليه", check: X => X.ran("ls", /\s\/etc\/?(\s|$)/) },
              { text: "اقرأ الملف المخفي `.secret` في مجلدك الرئيسي", check: X => X.ran("cat", /\.secret/) },
              { text: "اعرض صفحة الدليل للأمر `pwd`", check: X => X.ran("man", /pwd/) },
              { text: "أنشئ المجلد `reports` داخل `Documents`", check: X => X.isDir(H + "/Documents/reports") },
              { text: "أنشئ المجلد `tmp1` في مجلدك الرئيسي ثم احذفه بـ `rmdir`", check: X => X.ran("rmdir", /tmp1/) && !X.has(H + "/tmp1") },
              { text: "عُد إلى مجلدك الرئيسي، واعرض مسارك الحالي للتأكيد", check: (X, r) => X.cwd === H && r.cmds.includes("pwd") }
            ],
            hints: ["cd /var/log", "ls /etc", "cat ~/.secret أو ls -a ثم cat .secret", "man pwd ثم q", "mkdir ~/Documents/reports", "mkdir ~/tmp1 ثم rmdir ~/tmp1", "cd ثم pwd"],
            solution: ["cd /var/log", "ls /etc", "cat ~/.secret", "man pwd", "mkdir ~/Documents/reports", "mkdir ~/tmp1 && rmdir ~/tmp1", "cd && pwd"],
            doneMsg: "تعرف طريقك جيداً داخل النظام. أنت جاهز للتعامل مع الملفات." } },

        exam([
          mc("ما وظيفة الأمر `ls`؟", ["إنشاء مجلد", "عرض الملفات والمجلدات", "حذف ملف", "عرض المستخدم"], 1),
          mc("أي أمر يعرض المجلد الحالي؟", ["`ls`", "`cd`", "`pwd`", "`mkdir`"], 2),
          mc("ما وظيفة الأمر `cd`؟", ["تغيير المجلد الحالي", "مسح الشاشة", "عرض محتوى ملف", "إنشاء ملف"], 0),
          mc("أي أمر يعرض صفحة الدليل للأمر ls؟", ["`help ls`", "`man ls`", "`cat ls`", "`pwd ls`"], 1),
          mc("ماذا يعرض `pwd`؟", ["التاريخ", "اسم المستخدم", "المسار المطلق للمجلد الحالي", "الملفات المخفية"], 2),
          mc("ماذا يفعل `cd ..`؟", ["ينتقل إلى الجذر", "ينتقل إلى المجلد الأب", "ينشئ مجلداً", "يعرض كل الملفات"], 1),
          mc("أنت في `/home/student`. أي أمر ينقلك إلى `/home/student/docs`؟", ["`pwd docs`", "`cd docs`", "`rmdir docs`", "`cat docs`"], 1),
          mc("تريد عرض كل محتويات المجلد backup بما فيها المخفية:", ["`pwd backup`", "`cd -a backup`", "`ls -a backup`", "`mkdir -a backup`"], 2),
          mc("ما الغرض من `man cd`؟", ["الانتقال إلى مجلد اسمه man", "إنشاء مجلد اسمه cd", "عرض المجلد الحالي", "طلب صفحة الدليل للأمر cd"], 3),
          mc("ما الأمر الذي أنتج هذا الخرج؟", ["`whoami`", "`pwd`", "`ls`", "`hostname`"], 1, "", "student@linux-lab:~/Documents$ ????\n/home/student/Documents"),
          mc("ما الأمر الذي أنتج هذا الخرج؟", ["`ls`", "`ls -a`", "`pwd`", "`cd -a`"], 1, "ظهور . و.. والملفات التي تبدأ بنقطة يعني الخيار ‎-a.", "student@linux-lab:~$ ????\n.  ..  .bashrc  .secret  Desktop  Documents"),
          mc("أين أنت بعد تنفيذ هذه الأوامر؟", ["/home/student", "/etc", "/", "/home"], 0, "cd - يعيدك إلى المجلد السابق.", "student@linux-lab:~$ cd /etc\nstudent@linux-lab:/etc$ cd -\n????"),
          mc("أي مسار مطلق؟", ["`Documents/college`", "`../Pictures`", "`/var/log`", "`college`"], 2),
          mc("الرمز ~ في الـ Prompt يعني:", ["الجذر", "المجلد الرئيسي للمستخدم", "مجلد المدير", "المجلد السابق"], 1),
          mc("الرمز # في نهاية الـ Prompt يعني أنك تعمل باسم:", ["مستخدم عادي", "root", "ضيف", "مستخدم بلا كلمة مرور"], 1),
          ty("اكتب الأمر الذي ينقلك إلى الجذر.", ["cd /"]),
          ty("اكتب الأمر الذي يعرض الملفات المخفية في المجلد الحالي.", ["ls -a", /^ls -a\w*$/]),
          bd("رتّب الأمر لعرض محتويات Documents مع الملفات المخفية.", ["ls", "-a", "Documents"], ["cd", "pwd"]),
          mc("أي عبارة صحيحة عن clear؟", ["يحذف الملفات", "يمسح الشاشة فقط", "يغلق الطرفية", "يحذف المجلدات الفارغة"], 1),
          mc("في Linux، هل يختلف `LS` عن `ls`؟", ["نعم، Linux يفرّق بين الحروف الكبيرة والصغيرة", "لا، هما الأمر نفسه", "LS أحدث", "ls للمدير فقط"], 0),
          mc("أي أمر ينشئ المجلد projects؟", ["`touch projects`", "`mkdir projects`", "`rmdir projects`", "`cat projects`"], 1),
          mc("أي أمر يحذف مجلداً فارغاً؟", ["`rm`", "`mv`", "`rmdir`", "`mkdir`"], 2),
          mc("ما الأمر الذي أنتج هذا الخرج؟", ["`pwd`", "`whoami`", "`ls`", "`cd`"], 1, "", "student@linux-lab:~$ ????\nstudent"),
        ]),
        cert
      ]
    },

    /* ===================================================================== Lesson 4 · Lecture 4 */
    {
      id: "l4", num: 4, lecture: 4, title: "الدرس 4 · التعامل مع الملفات والنصوص",
      desc: "إنشاء الملفات والكتابة فيها بـ touch وcat وecho، والنسخ والنقل والحذف بـ cp وmv وrm، والبحث بـ grep، والترتيب بـ sort، والمقارنة بـ diff. ومعها أجزاء إثراء: find وhead وtail وnano وtar.",
      intro: "<p>في هذا الدرس تتعامل مع الملفات نفسها: تنشئها وتكتب فيها وتنسخها وتنقلها وتحذفها، ثم تبحث داخلها وترتبها وتقارن بينها. الأجزاء التي عليها علامة <b>✦ إثراء</b> تتعلمها وتجربها، لكنها لا تدخل في الاختبار.</p>",
      seed: {
        "~/Pharmacy/Medicines/Capsules": "Amoxicillin 500mg\nPanadol Extra\nOmeprazole 20mg\npanadol cold\nVitamin D3\n",
        "~/Pharmacy/Medicines/Tablets": "Aspirin 81mg\nPanadol Advance\nBrufen 400mg\n",
        "~/Pharmacy/Medicines/Syrups": "Cough syrup\nPanadol Baby\n",
        "~/Pharmacy/animals": "zebra\ncat\nlion\ncat\nant\nzebra\n",
        "~/Pharmacy/prices_old.txt": "Panadol 30\nAspirin 15\nBrufen 40\n",
        "~/Pharmacy/prices_new.txt": "Panadol 35\nAspirin 15\nBrufen 40\nVitamin D3 60\n",
        "~/Pharmacy/app.log": "INFO start\nerror: disk full\nINFO user login\nerror: timeout\nINFO done\n",
        "~/Pharmacy/scripts/a.js": "", "~/Pharmacy/scripts/b.js": "", "~/Pharmacy/scripts/run.py": ""
      },
      stages: [
        { id: "text", title: "الملفات النصية: touch وcat وecho",
          learn: { html: `<div class="grid2"><div class="tile"><b><code>touch file.txt</code></b><small>إنشاء ملف فارغ، أو عدة ملفات: <code>touch main.js sum.py</code></small></div><div class="tile"><b><code>cat file.txt</code></b><small>عرض محتوى الملف. ويعرض عدة ملفات متتالية: <code>cat a b</code></small></div><div class="tile"><b><code>echo "text" &gt; file</code></b><small>الكتابة في ملف، و<b>يحذف المحتوى السابق</b> (overwrite).</small></div><div class="tile"><b><code>echo "text" &gt;&gt; file</code></b><small>الإضافة في نهاية الملف دون حذف ما فيه (append).</small></div></div>`,
            widgets: [{ w: "classify", title: "ماذا يحدث للمحتوى القديم؟", bins: ["يُحذف ويُستبدل (>)", "يبقى ويُضاف بعده (>>)"],
              items: [["`echo \"hi\" > a.txt`", 0], ["`echo \"hi\" >> a.txt`", 1], ["`ls > list.txt`", 0], ["`date >> log.txt`", 1]] }] },
          tasks: [
            { title: "ملفات فارغة", text: "أنشئ المجلد <code>projects</code> إن لم يكن موجوداً، ثم أنشئ بداخله ملفين بأمر واحد: <code>main.js</code> و<code>sum.py</code>", show: "mkdir -p ~/projects && touch ~/projects/main.js ~/projects/sum.py", cli: true, hint: "touch يقبل أكثر من اسم.", check: (r, X) => X.has(H + "/projects/main.js") && X.has(H + "/projects/sum.py") },
            { title: "اكتب في ملف", text: "اكتب الجملة <code>Hello Linux</code> في الملف <code>projects/readme.txt</code> ثم اعرض محتواه بـ <code>cat</code>", show: "echo \"Hello Linux\" > ~/projects/readme.txt", cli: true, hint: "echo \"Hello Linux\" > projects/readme.txt ثم cat projects/readme.txt", check: (r, X) => /Hello Linux/.test(X.read(H + "/projects/readme.txt")) && r.cmds.includes("cat") },
            { title: "الإضافة دون حذف", text: "أضف سطراً ثانياً إلى readme.txt <b>دون حذف</b> السطر الأول، ثم اعرض الملف وتأكد أن فيه سطرين.", show: "echo \"Second line\" >> ~/projects/readme.txt", cli: true, hint: "استخدم >> بدلاً من >.", check: (r, X) => /Hello Linux/.test(X.read(H + "/projects/readme.txt")) && X.read(H + "/projects/readme.txt").trim().split("\n").length >= 2 && r.cmds.includes("cat") }
          ],
          quiz: [
            mc("ما الذي يعرضه الأمر الأخير؟", ["one\ntwo", "two", "one", "لا شيء"], 1, "> يحذف المحتوى السابق.", "$ echo \"one\" > a.txt\n$ echo \"two\" > a.txt\n$ cat a.txt"),
            mc("أي رمز يضيف النص دون حذف المحتوى؟", ["`>`", "`>>`", "`<`", "`|`"], 1),
            ty("اكتب أمراً واحداً ينشئ الملفين a.txt وb.txt.", ["touch a.txt b.txt", "touch b.txt a.txt"])
          ] },

        { id: "cpmv", title: "النسخ والنقل والحذف: cp وmv وrm",
          learn: { html: `<div class="grid2"><div class="tile"><b><code>cp المصدر الهدف</code></b><small>نسخ ملف مع بقاء الأصل. والمجلد يحتاج <code>cp -r</code>.</small></div><div class="tile"><b><code>mv المصدر الهدف</code></b><small>نقل ملف أو مجلد. وإذا كان الهدف اسماً جديداً في المجلد نفسه فهو <b>إعادة تسمية</b>.</small></div><div class="tile"><b><code>rm file</code></b><small>حذف ملف نهائياً، فلا توجد سلة محذوفات.</small></div><div class="tile"><b><code>rm -r folder</code></b><small>حذف مجلد بكل محتوياته، فاستخدمه بحذر.</small></div></div>`,
            widgets: [{ w: "match", title: "صِل الإجراء في الواجهة بالأمر المقابل", pairs: [["Copy ثم Paste", "`cp`"], ["Cut ثم Paste", "`mv`"], ["Rename (F2)", "`mv`  في المجلد نفسه"], ["Delete لمجلد به ملفات", "`rm -r`"], ["Delete لمجلد فارغ", "`rmdir`"]] }] },
          tasks: [
            { title: "نسخة احتياطية", text: "انسخ <code>projects/readme.txt</code> إلى ملف جديد اسمه <code>projects/readme.bak</code>", show: "cp ~/projects/readme.txt ~/projects/readme.bak", cli: true, hint: "cp المصدر الهدف.", check: (r, X) => X.has(H + "/projects/readme.bak") && X.has(H + "/projects/readme.txt") },
            { title: "إعادة تسمية", text: "أعد تسمية <code>projects/sum.py</code> إلى <code>projects/calc.py</code>", show: "mv ~/projects/sum.py ~/projects/calc.py", cli: true, hint: "mv في المجلد نفسه = إعادة تسمية.", check: (r, X) => X.has(H + "/projects/calc.py") && !X.has(H + "/projects/sum.py") },
            { title: "نقل إلى مجلد", text: "أنشئ المجلد <code>projects/python</code>، ثم انقل إليه <code>projects/calc.py</code>", show: "mkdir -p ~/projects/python && mv ~/projects/calc.py ~/projects/python/", cli: true, hint: "mv الملف المجلد", check: (r, X) => X.has(H + "/projects/python/calc.py") },
            { title: "نسخ مجلد كامل", text: "انسخ المجلد <code>projects/python</code> بكل محتوياته إلى <code>projects/web-backup</code>", show: "cp -r ~/projects/python ~/projects/web-backup", cli: true, hint: "المجلد يحتاج الخيار ‎-r.", check: (r, X) => X.has(H + "/projects/web-backup/calc.py") },
            { title: "احذف", text: "احذف الملف <code>projects/readme.bak</code>، ثم احذف المجلد <code>projects/web-backup</code> بمحتوياته.", show: "rm ~/projects/readme.bak && rm -r ~/projects/web-backup", cli: true, hint: "rm للملف، وrm -r للمجلد.", check: (r, X) => !X.has(H + "/projects/readme.bak") && !X.has(H + "/projects/web-backup") }
          ],
          quiz: [
            mc("أي أمر ينسخ file.txt إلى backup.txt؟", ["`mv file.txt backup.txt`", "`rm file.txt backup.txt`", "`cp file.txt backup.txt`", "`cat file.txt backup.txt`"], 2),
            mc("ما ناتج الأمر التالي؟ ولماذا؟", ["نُسخ المجلد", "لم يُنسخ لأن المجلد يحتاج ‎-r", "حُذف المجلد", "نُقل المجلد"], 1, "", "student@linux-lab:~$ cp web backup\ncp: -r not specified; omitting directory 'web'"),
            bd("رتّب الأمر الذي يعيد تسمية names إلى New-Names.", ["mv", "names", "New-Names"], ["cp", "rm"])
          ] },

        { id: "grep", title: "البحث داخل الملفات: grep",
          learn: { html: `<p><code>grep</code> يبحث عن نص داخل ملف ويعرض السطور التي تحتويه فقط.</p>
              <div class="grid2"><div class="tile"><b><code>grep Panadol Capsules</code></b><small>السطور التي تحتوي Panadol</small></div><div class="tile"><b><code>grep -i panadol Capsules</code></b><small>تجاهل الفرق بين الحروف الكبيرة والصغيرة</small></div><div class="tile"><b><code>grep -n error app.log</code></b><small>مع أرقام السطور</small></div><div class="tile"><b><code>grep -c Panadol Capsules</code></b><small>عدد السطور المطابقة فقط</small></div></div>`,
            widgets: [{ w: "match", title: "خيارات grep", pairs: [["-i", "تجاهل حالة الحروف"], ["-n", "عرض رقم السطر"], ["-c", "عدد مرات الظهور"], ["-v", "السطور التي لا تحتوي الكلمة"]] }] },
          tasks: [
            { title: "ابحث عن دواء", text: "ادخل المجلد <code>~/Pharmacy</code>، ثم ابحث عن <code>Panadol</code> في الملف <code>Medicines/Capsules</code>", show: "cd ~/Pharmacy && grep Panadol Medicines/Capsules", cli: true, hint: "grep الكلمة الملف", check: r => ran(r, "grep") && /Panadol/.test(r.line) && /Capsules/.test(r.line) && !/-\w*i/.test(r.line) },
            { title: "دون حساسية الحروف", text: "كرر البحث مع تجاهل حالة الحروف لتظهر <code>panadol cold</code> أيضاً.", show: "grep -i panadol Medicines/Capsules", cli: true, hint: "الخيار ‎-i", check: r => ran(r, "grep") && /-\w*i/.test(r.line) },
            { title: "أرقام السطور", text: "اعرض سطور <code>error</code> في <code>app.log</code> مع أرقامها.", show: "grep -n error app.log", cli: true, hint: "الخيار ‎-n", check: r => ran(r, "grep") && /-\w*n/.test(r.line) && /app\.log/.test(r.line) },
            { title: "كم مرة؟", text: "اعرض <b>عدد</b> سطور error فقط في app.log.", show: "grep -c error app.log", cli: true, hint: "الخيار ‎-c", check: r => ran(r, "grep") && /-\w*c/.test(r.line) }
          ],
          quiz: [
            mc("ماذا يعرض هذا الأمر؟", ["2", "error", "1:error: disk full", "كل السطور"], 0, "-c يعرض العدد فقط.", "$ cat app.log\nINFO start\nerror: disk full\nerror: timeout\n$ grep -c error app.log"),
            mc("ماذا يفعل `grep -n 'error' app.log`؟", ["يحذف السطور المطابقة", "يرتب السطور", "يعرض السطور المطابقة مع أرقامها", "يعيد تسمية الملف"], 2),
            bd("رتّب الأمر الذي يبحث عن Nolan في New-Names دون حساسية للحروف.", ["grep", "-i", "Nolan", "New-Names"], ["-c", "find"])
          ] },

        { id: "sort", title: "الترتيب وحذف التكرار: sort وuniq",
          learn: { html: `<div class="grid2"><div class="tile"><b><code>sort animals</code></b><small>ترتيب أبجدي تصاعدي</small></div><div class="tile"><b><code>sort -r animals</code></b><small>ترتيب تنازلي (عكسي)</small></div><div class="tile"><b><code>sort -u animals</code></b><small>ترتيب مع حذف المكرر</small></div><div class="tile"><b><code>uniq file</code></b><small>حذف السطور المكررة <b>المتجاورة</b> فقط، لذلك يأتي غالباً بعد sort</small></div></div>
              <p>لا يغيّر sort وuniq الملف الأصلي، بل يعرضان الناتج. ولحفظه استخدم <code>&gt;</code>: <code>sort -u animals &gt; clean</code></p>` },
          tasks: [
            { title: "رتّب", text: "اعرض الملف <code>animals</code> مرتباً تصاعدياً.", show: "sort animals", cli: true, hint: "sort اسم_الملف", check: r => ran(r, "sort") && /animals/.test(r.line) && !/-\w*[ru]/.test(r.line) },
            { title: "تنازلياً", text: "اعرضه مرتباً تنازلياً.", show: "sort -r animals", cli: true, hint: "الخيار ‎-r", check: r => ran(r, "sort") && /-\w*r/.test(r.line) },
            { title: "دون تكرار", text: "احفظ الحيوانات مرتبة ودون تكرار في الملف <code>animals2</code>", show: "sort -u animals > animals2", cli: true, hint: "sort -u animals > animals2", check: (r, X) => X.read(H + "/Pharmacy/animals2").trim() === "ant\ncat\nlion\nzebra" }
          ],
          quiz: [
            mc("أي خيار يرتب تنازلياً؟", ["-n", "-r", "-c", "-d"], 1),
            ty("اكتب أمراً يعرض animals مرتباً دون تكرار.", ["sort -u animals"])
          ] },

        { id: "diff", title: "المقارنة بين ملفين: diff",
          learn: { html: `<p><code>diff</code> يقارن بين ملفين ويعرض الاختلافات بينهما. وإذا لم يظهر أي ناتج فالملفان متطابقان.</p>
              <pre class="qz-term" dir="ltr">$ diff prices_old.txt prices_new.txt
1c1
&lt; Panadol 30
---
&gt; Panadol 35
3a4
&gt; Vitamin D3 60</pre>
              <div class="grid2"><div class="tile"><b><code>&lt;</code></b><small>سطر من الملف الأول.</small></div><div class="tile"><b><code>&gt;</code></b><small>سطر من الملف الثاني.</small></div><div class="tile"><b><code>1c1</code></b><small>السطر 1 في الأول يتغير (change) ليطابق السطر 1 في الثاني.</small></div><div class="tile"><b><code>3a4</code></b><small>بعد السطر 3 يُضاف (add) السطر 4 من الملف الثاني. و<code>0a1</code> تعني الإضافة في بداية الملف.</small></div><div class="tile"><b><code>2,3c3</code></b><small>السطران 2 و3 في الأول يتغيران ليطابقا السطر 3 في الثاني.</small></div><div class="tile"><b><code>d</code></b><small>حذف (delete) سطر من الملف الأول.</small></div></div>` },
          tasks: [
            { title: "قارن الأسعار", text: "داخل <code>~/Pharmacy</code> قارن بين <code>prices_old.txt</code> و<code>prices_new.txt</code> بالأمر diff، واقرأ الناتج.", show: "diff prices_old.txt prices_new.txt", cli: true, hint: "diff الملف_الأول الملف_الثاني", check: r => r.cmds.includes("diff") && /prices_old/.test(r.line) },
            { title: "ملفان متطابقان", text: "انسخ <code>prices_new.txt</code> إلى <code>prices_copy.txt</code>، ثم قارن بينهما ولاحظ أن diff لا يعرض شيئاً.", show: "cp prices_new.txt prices_copy.txt && diff prices_new.txt prices_copy.txt", cli: true, hint: "cp ثم diff بين الملفين.", check: (r, X) => r.cmds.includes("diff") && /prices_copy/.test(r.line) && X.has(H + "/Pharmacy/prices_copy.txt") }
          ],
          quiz: [
          mc("ماذا يعني `1c1` في ناتج diff؟", ["السطر 1 حُذف", "السطر 1 تغيّر ليطابق السطر 1 في الملف الثاني", "أضيف سطر", "الملفان متطابقان"], 1, "", "$ diff prices_old.txt prices_new.txt\n1c1\n< Panadol 30\n---\n> Panadol 35"),
            mc("ماذا يعني عدم ظهور أي ناتج بعد `diff a b`؟", ["حدث خطأ", "الملفان متطابقان", "الملف a فارغ", "حُذف الملف b"], 1)
          ] },

        { id: "find", title: "البحث عن الملفات: find", extra: true,
          learn: { html: `<p><code>find</code> يبحث عن الملفات والمجلدات بالاسم داخل مسار وكل مجلداته الفرعية.</p>
              <div class="grid2"><div class="tile"><b><code>find . -name "Capsules"</code></b><small>البحث بالاسم داخل المجلد الحالي (.)</small></div><div class="tile"><b><code>find . -name "*.js"</code></b><small>* تعني أي حروف: كل الملفات التي تنتهي بـ ‎.js</small></div><div class="tile"><b><code>find . -type d</code></b><small>المجلدات فقط (f للملفات)</small></div><div class="tile"><b><code>find . -name "*.js" -delete</code></b><small>تنفيذ إجراء على النتائج: الحذف</small></div></div>` },
          tasks: [
            { title: "ابحث بالاسم", text: "من داخل <code>~/Pharmacy</code> ابحث عن الملف <code>Capsules</code> بالأمر find.", show: "cd ~/Pharmacy && find . -name \"Capsules\"", cli: true, hint: "find . -name \"Capsules\"", check: r => ran(r, "find") && /Capsules/.test(r.line) },
            { title: "ابحث بنمط", text: "اعرض كل ملفات <code>.js</code> داخل Pharmacy.", show: "find . -name \"*.js\"", cli: true, hint: "النمط \"*.js\" بين علامتي تنصيص.", check: r => ran(r, "find") && /\*\.js/.test(r.line) },
            { title: "ابحث واحذف", text: "احذف كل ملفات <code>.js</code> بأمر find واحد، ثم تأكد بـ ls.", show: "find . -name \"*.js\" -delete", cli: true, hint: "أضف ‎-delete في نهاية الأمر.", check: (r, X) => !X.has(H + "/Pharmacy/scripts/a.js") && !X.has(H + "/Pharmacy/scripts/b.js") && X.has(H + "/Pharmacy/scripts/run.py") }
          ],
          quiz: [
            ty("اكتب أمراً يبحث عن كل ملفات `.py` في المجلد الحالي.", [/^find \. -name ["']?\*\.py["']?$/, "find . -name \"*.py\""]),
            mc("ماذا يفعل الخيار `-delete` مع find؟", ["يعرض النتائج", "يحذف النتائج", "ينقل النتائج", "يعدّ النتائج"], 1),
            mc("ما الذي يعنيه النجم * في `\"*.js\"`؟", ["ملف اسمه نجمة", "أي حروف", "مجلد مخفي", "حرف واحد فقط"], 1)
          ] },

        { id: "headtail", title: "أول الملف وآخره: head وtail", extra: true,
          learn: { html: `<div class="grid2"><div class="tile"><b><code>head file</code></b><small>أول 10 سطور، و<code>head -n 5 file</code> أول 5</small></div><div class="tile"><b><code>tail file</code></b><small>آخر 10 سطور، و<code>tail -n 3 file</code> آخر 3</small></div><div class="tile"><b><code>tail -f file</code></b><small>متابعة الملف: كل سطر جديد يظهر لحظة إضافته، حتى Ctrl+C</small></div></div>`,
            widgets: [{ w: "match", title: "اقرأ ناتج diff", pairs: [["`< Panadol 30`", "سطر من الملف الأول"], ["`> Panadol 35`", "سطر من الملف الثاني"], ["`1c1`", "السطر 1 تغيّر"], ["`3a4`", "أضيف سطر بعد السطر 3"], ["لا يوجد ناتج", "الملفان متطابقان"]] }] },
          tasks: [
            { title: "أول السطور", text: "اعرض أول سطرين من <code>Medicines/Capsules</code>", show: "head -n 2 Medicines/Capsules", cli: true, hint: "head -n 2 الملف", check: r => ran(r, "head") && /2/.test(r.line) },
            { title: "تابع السجل", text: "تابع الملف <code>app.log</code> بـ <code>tail -f app.log</code>، ثم أضف إليه سطراً جديداً: <code>echo \"INFO new order\" &gt;&gt; app.log</code> وراقب ظهوره فوراً. أوقف المتابعة بـ Ctrl+C.", show: "tail -f app.log", cli: true, hint: "بعد tail -f تستطيع متابعة كتابة الأوامر كأنها طرفية ثانية.", check: (r, X) => X.S.state.follow && /app\.log/.test(X.S.state.follow.path) && /new order/i.test(X.read(H + "/Pharmacy/app.log")) }
          ],
          quiz: [
            mc("ماذا يعني `1c1` في ناتج diff؟", ["السطر 1 حُذف", "السطر 1 تغيّر ليطابق السطر 1 في الملف الثاني", "أضيف سطر", "الملفان متطابقان"], 1, "", "$ diff prices_old.txt prices_new.txt\n1c1\n< Panadol 30\n---\n> Panadol 35"),
            mc("الأمر `tail -n 5 file.txt` يعرض:", ["أول 5 سطور", "آخر 5 سطور", "السطر الخامس", "5 ملفات"], 1),
            mc("لمتابعة التغييرات على ملف سجلات لحظة بلحظة:", ["`head -f`", "`tail -f`", "`cat -f`", "`grep -f`"], 1)
          ] },

        { id: "nano", title: "التحرير بـ nano", extra: true,
          learn: { html: `<p><code>nano file</code> يفتح محرر نصوص داخل الطرفية. اكتب مباشرة، ثم استخدم الاختصارات المكتوبة أسفل الشاشة (الرمز ^ يعني Ctrl):</p>
              <div class="grid2"><div class="tile"><b>Ctrl+O</b><small>حفظ الملف (Write Out)</small></div><div class="tile"><b>Ctrl+X</b><small>الخروج من nano</small></div><div class="tile"><b>Ctrl+K</b><small>قص السطر الحالي</small></div><div class="tile"><b>Ctrl+U</b><small>لصق السطر</small></div></div>`,
            widgets: [{ w: "match", title: "اختصارات nano", pairs: [["Ctrl+O", "حفظ"], ["Ctrl+X", "خروج"], ["Ctrl+K", "قص سطر"], ["Ctrl+U", "لصق"]] }] },
          tasks: [
            { title: "حرّر ملفاً", text: "افتح <code>Documents/todo.txt</code> بـ nano، وأضف السطر <code>4. learn nano</code>، ثم احفظ بـ <b>Ctrl+O</b> واخرج بـ <b>Ctrl+X</b>.", show: "nano ~/Documents/todo.txt", cli: true, hint: "إذا خرجت قبل الحفظ سيسألك nano: اضغط Y للحفظ.", check: (r, X) => /learn nano/i.test(X.read(H + "/Documents/todo.txt")) }
          ],
          quiz: [
            mc("أي اختصار يحفظ الملف في nano؟", ["Ctrl+X", "Ctrl+U", "Ctrl+O", "Ctrl+C"], 2),
            mc("أي اختصار يلصق النص في nano؟", ["Ctrl+O", "Ctrl+U", "Ctrl+X", "Ctrl+S"], 1),
            mc("ما الغرض من `nano file.txt`؟", ["البحث عن الملف", "فتح الملف في محرر نصوص", "حذف الملف", "ترتيب محتواه"], 1)
          ] },

        { id: "tar", title: "الأرشفة: tar", extra: true,
          learn: { html: `<p><code>tar</code> يجمع عدة ملفات ومجلدات في ملف أرشيف واحد، ويستخرجها منه.</p>
              <div class="grid2"><div class="tile"><b><code>tar -cvf Books.tar A B</code></b><small>إنشاء أرشيف: c = create، وv = verbose (عرض الأسماء)، وf = اسم ملف الأرشيف.</small></div><div class="tile"><b><code>tar -xvf Books.tar</code></b><small>فك الأرشيف: x = extract. ويبقى ملف الأرشيف كما هو بعد الفك.</small></div><div class="tile"><b><code>tar -tf Books.tar</code></b><small>عرض محتويات الأرشيف دون فكه.</small></div></div>`,
            widgets: [{ w: "match", title: "معاني حروف tar", pairs: [["c", "إنشاء (create)"], ["x", "استخراج (extract)"], ["v", "عرض تفصيلي (verbose)"], ["f", "اسم ملف الأرشيف (file)"], ["t", "عرض المحتويات"]] }] },
          tasks: [
            { title: "أنشئ أرشيفاً", text: "أرشف المجلد <code>projects</code> في الملف <code>projects.tar</code>", show: "tar -cvf projects.tar projects", cli: true, hint: "tar -cvf اسم_الأرشيف المجلد", check: (r, X) => /^TARv1/.test(X.read(r.cwd + "/projects.tar") || X.read(H + "/projects.tar")) },
            { title: "فك الأرشيف", text: "أنشئ مجلداً اسمه <code>restore</code>، وادخله، ثم فك الأرشيف بداخله: <code>tar -xvf ../projects.tar</code>", show: "mkdir restore && cd restore && tar -xvf ../projects.tar", cli: true, hint: "بعد الفك يبقى ملف projects.tar كما هو.", check: (r, X) => X.isDir(H + "/restore/projects/python") }
          ],
          quiz: [
            mc("ماذا يعني الحرف c في `tar -cvf`؟", ["copy", "create", "clear", "compress"], 1),
            ty("اكتب أمر فك الأرشيف `Books.tar` مع عرض الأسماء.", ["tar -xvf Books.tar", "tar xvf Books.tar"]),
            mc("بعد فك الأرشيف، ماذا يحدث لملف الأرشيف نفسه؟", ["يُحذف تلقائياً", "يبقى كما هو", "يصبح فارغاً", "يُنقل إلى /tmp"], 1)
          ] },

        { id: "t4", title: "الاختبار العملي: المكتبة الرقمية",
          seed: { "~/Library/Books/python.pdf": "Python Programming\n", "~/Library/Books/OldPhysics.pdf": "Old Physics 1998\n", "~/Library/Books/football.pdf": "Football tactics\n", "~/Library/Books/egypt-history.pdf": "History of Egypt\n", "~/Library/Logs/books_list": "python.pdf\nOldPhysics.pdf\nfootball.pdf\negypt-history.pdf\n", "~/Library/Logs/borrow_logs": "Ahmed\nSara\n", "~/Library/Backup": null },
          ticket: { id: "#4107", title: "تنظيم المكتبة الرقمية", brief: "رتّب الكتب في مجلدات، واحذف القديم، وحدّث سجل الاستعارة، وخذ نسخة احتياطية.", priority: "أولوية عالية",
            story: "<p>تعمل مسؤولاً عن النظام في مكتبة رقمية. افتح <code>~/Library</code> وستجد فيه ثلاثة مجلدات: <code>Books</code> للكتب، و<code>Logs</code> للسجلات، و<code>Backup</code> للنسخ الاحتياطية. المطلوب ترتيب الكتب، وتسجيل استعارة جديدة، وحفظ قائمة مرتبة.</p>",
            criteria: [
              { text: "داخل `Library/Books` أنشئ أربعة مجلدات: `History` و`Science` و`Sport` و`Programming`", check: X => ["History", "Science", "Sport", "Programming"].every(n => X.isDir(H + "/Library/Books/" + n)) },
              { text: "انقل `python.pdf` إلى `Programming` و`football.pdf` إلى `Sport` و`egypt-history.pdf` إلى `History`", check: X => X.has(H + "/Library/Books/Programming/python.pdf") && X.has(H + "/Library/Books/Sport/football.pdf") && X.has(H + "/Library/Books/History/egypt-history.pdf") },
              { text: "احذف الكتاب القديم `OldPhysics.pdf`", check: X => !X.has(H + "/Library/Books/OldPhysics.pdf") },
              { text: "أضف `Youssef` إلى نهاية `Logs/borrow_logs` دون حذف الأسماء الموجودة", check: X => { const t = X.read(H + "/Library/Logs/borrow_logs"); return /Ahmed/.test(t) && /Sara/.test(t) && /Youssef/.test(t); } },
              { text: "ابحث بـ `grep` عن `Sara` في `borrow_logs`", check: X => X.ran("grep", /Sara/) },
              { text: "احفظ `books_list` مرتبة أبجدياً في الملف `Logs/books_sorted`", check: X => X.read(H + "/Library/Logs/books_sorted").trim() === "egypt-history.pdf\nfootball.pdf\nOldPhysics.pdf\npython.pdf" },
              { text: "انسخ `books_sorted` إلى مجلد `Backup`", check: X => X.has(H + "/Library/Backup/books_sorted") }
            ],
            hints: ["cd ~/Library/Books ثم mkdir History Science Sport Programming", "mv python.pdf Programming ثم mv football.pdf Sport ثم mv egypt-history.pdf History", "rm OldPhysics.pdf", "echo \"Youssef\" >> ~/Library/Logs/borrow_logs", "grep Sara ~/Library/Logs/borrow_logs", "sort ~/Library/Logs/books_list > ~/Library/Logs/books_sorted", "cp ~/Library/Logs/books_sorted ~/Library/Backup/"],
            solution: ["cd ~/Library/Books && mkdir History Science Sport Programming", "mv python.pdf Programming && mv football.pdf Sport && mv egypt-history.pdf History", "rm OldPhysics.pdf", "echo \"Youssef\" >> ~/Library/Logs/borrow_logs", "grep Sara ~/Library/Logs/borrow_logs", "sort ~/Library/Logs/books_list > ~/Library/Logs/books_sorted", "cp ~/Library/Logs/books_sorted ~/Library/Backup/"],
            doneMsg: "المكتبة منظمة، والسجل محدّث، والنسخة الاحتياطية جاهزة." } },

        exam([
          mc("أي أمر ينشئ الملف الفارغ notes.txt؟", ["`mkdir notes.txt`", "`touch notes.txt`", "`ls notes.txt`", "`diff notes.txt`"], 1),
          mc("أي أمر يعرض محتوى notes.txt؟", ["`cat notes.txt`", "`touch notes.txt`", "`mkdir notes.txt`", "`pwd notes.txt`"], 0),
          mc("أي أمر ينقل ملفاً إلى مجلد آخر؟", ["`grep`", "`mv`", "`sort`", "`man`"], 1),
          mc("أي أمر يحذف الملف old.txt؟", ["`rmdir old.txt`", "`touch old.txt`", "`rm old.txt`", "`cp old.txt`"], 2),
          mc("ماذا يفعل `echo \"Hello Linux\" > file.txt`؟", ["يضيف النص في النهاية", "يحذف الملف", "يكتب النص ويستبدل المحتوى السابق", "يعرض اسم الملف"], 2),
          mc("أي أمر يضيف `Second line` إلى notes.txt دون حذف ما فيه؟", ["`echo \"Second line\" > notes.txt`", "`echo \"Second line\" >> notes.txt`", "`rm \"Second line\" notes.txt`", "`touch \"Second line\" notes.txt`"], 1),
          mc("ما التسلسل الصحيح لإنشاء ملف والكتابة فيه وعرضه؟", ["`mkdir` ← `rm` ← `ls`", "`touch file.txt` ← `echo \"Hello\" > file.txt` ← `cat file.txt`", "`grep` ← `sort` ← `rmdir`", "`diff` ← `mv` ← `pwd`"], 1),
          mc("ما الذي يعرضه الأمر الأخير؟", ["Ali", "Ali\nMona", "Mona", "Mona\nAli"], 1, ">> يضيف دون حذف.", "$ echo \"Ali\" > names\n$ echo \"Mona\" >> names\n$ cat names"),
          mc("ماذا حدث هنا؟", ["نُسخ الملف", "أُعيدت تسمية الملف", "حُذف الملف", "أُنشئ مجلد"], 1, "mv في المجلد نفسه يعيد التسمية.", "$ ls\nnames\n$ mv names New-Names\n$ ls\nNew-Names"),
          mc("لحذف مجلد بكل ما فيه نستخدم:", ["`rmdir folder`", "`rm folder`", "`rm -r folder`", "`mv folder`"], 2),
          ty("اكتب أمراً ينسخ المجلد `src` بكل محتوياته إلى `backup`.", ["cp -r src backup", "cp -R src backup"]),
          bd("رتّب الأمر الذي ينقل python.pdf إلى المجلد Programming.", ["mv", "python.pdf", "Programming"], ["cp", "-r"]),
          bd("رتّب الأمر الذي يكتب Youssef في نهاية الملف borrow_logs.", ["echo", "\"Youssef\"", ">>", "borrow_logs"], [">"]),
          mc("نستخدم ……… لإنشاء عدة ملفات بخطوة واحدة.", ["`mkdir`", "`touch`", "`cat`", "`nano`"], 1),
          mc("ما الوظيفة الأساسية لـ grep؟", ["إنشاء مجلدات", "البحث عن نص أو نمط داخل الملفات", "نسخ الملفات", "تغيير المجلد"], 1),
          mc("ماذا يفعل `grep -n 'error' app.log`؟", ["يحذف السطور", "يرتب السطور", "يعرض السطور المطابقة مع أرقامها", "يعيد التسمية"], 2),
          mc("الغرض الأساسي من sort:", ["ترتيب السطور", "البحث عن اسم ملف", "حذف الملفات المكررة", "إنشاء ملف"], 0),
          mc("أي خيار يرتب عكسياً؟", ["-n", "-r", "-c", "-d"], 1),
          mc("أي أمر يقارن ملفين ويعرض الاختلافات؟", ["`diff old.txt new.txt`", "`touch old.txt new.txt`", "`mkdir old.txt new.txt`", "`grep old.txt new.txt`"], 0),
          mc("في ناتج diff، السطر الذي يبدأ بـ < يعني:", ["ينتمي للملف الثاني", "ينتمي للملف الأول", "أمر Linux", "الملفان متطابقان"], 1),
          mc("لترتيب النص تنازلياً في ملف نستخدم:", ["`sort animals`", "`sort -r animals`", "`sort -u animals`", "`uniq animals`"], 1),
          mc("ماذا يعرض الأمر؟", ["2", "Nolan\nNolan", "1", "0"], 0, "", "$ cat names\nNolan\nAli\nNolan\n$ grep -c Nolan names"),
          mc("ما الذي يعرضه الأمر؟", ["ant\ncat\nzebra", "zebra\ncat\nant", "cat\nzebra\nant", "ant\nzebra\ncat"], 1, "-r يعني ترتيباً تنازلياً.", "$ cat animals\ncat\nzebra\nant\n$ sort -r animals"),
          bd("رتّب الأمر الذي يعدّ ظهور Panadol في Capsules.", ["grep", "-c", "Panadol", "Capsules"], ["-n", "find"]),
        ]),
        cert
      ]
    },

    /* ===================================================================== Lesson 5 · Lecture 5 */
    {
      id: "l5", num: 5, lecture: 5, title: "الدرس 5 · المستخدمون والمجموعات",
      desc: "إنشاء المستخدمين بـ useradd وتعيين كلمة المرور بـ passwd وحذفهم بـ userdel، والملف /etc/passwd، والمجموعات: groupadd وusermod -aG وgroups وgpasswd -d و/etc/group.",
      intro: "<p>في هذا الدرس تصبح مسؤولاً عن حسابات الموظفين من الطرفية: تنشئ المستخدمين وتحذفهم، وتنظمهم في مجموعات للتحكم في صلاحياتهم. ما زال <b>⚙ Settings</b> متاحاً لترى كل حساب تنشئه.</p>",
      settings: true,
      stages: [
        { id: "cmd", title: "المستخدمون بالأوامر",
          learn: { html: `<div class="grid2"><div class="tile"><b><code>sudo useradd name</code></b><small>إنشاء مستخدم <b>دون</b> مجلد رئيسي في /home.</small></div><div class="tile"><b><code>sudo useradd -m -s /bin/bash name</code></b><small>مع مجلد رئيسي (‎-m) وBash كـ Shell (‎-s).</small></div><div class="tile"><b><code>sudo passwd name</code></b><small>تعيين كلمة المرور، وتُكتب مرتين.</small></div><div class="tile"><b><code>cat /etc/passwd</code></b><small>بيانات المستخدمين: الاسم وuid والمجلد والـ Shell.</small></div><div class="tile"><b><code>sudo userdel name</code></b><small>حذف المستخدم وبقاء ملفاته في /home.</small></div><div class="tile"><b><code>sudo userdel -r name</code></b><small>حذف المستخدم مع ملفاته.</small></div></div>`,
            widgets: [{ w: "match", title: "صِل الأمر بوظيفته", pairs: [["`useradd`", "إنشاء مستخدم"], ["`passwd`", "تعيين كلمة المرور"], ["`usermod`", "تعديل المستخدم (مثل إضافته لمجموعة)"], ["`userdel`", "حذف المستخدم"], ["`ls /home`", "التحقق من وجود المجلد الرئيسي"]] }] },
          tasks: [
            { title: "مستخدم بلا مجلد", text: "أنشئ المستخدم <code>Maged</code> دون مجلد رئيسي، ثم تأكد بـ <code>ls /home</code> أن مجلده غير موجود.", show: "sudo useradd Maged", cli: true, hint: "sudo useradd Maged", check: (r, X) => !!X.user("Maged") && !X.has("/home/Maged") && r.cmds.includes("ls") && /\/home/.test(r.line) },
            { title: "مستخدم كامل", text: "أنشئ المستخدم <code>Hossam</code> مع مجلد رئيسي وBash، وتأكد بـ <code>ls /home</code>", show: "sudo useradd -m -s /bin/bash Hossam", cli: true, hint: "‎-m ينشئ المجلد، و‎-s يحدد الـ Shell.", check: (r, X) => X.isDir("/home/Hossam") && r.cmds.includes("ls") },
            { title: "كلمة المرور", text: "عيّن كلمة مرور للمستخدم Hossam.", show: "sudo passwd Hossam", cli: true, hint: "تُكتب كلمة المرور مرتين ولا تظهر.", check: (r, X) => X.user("Hossam") && !!X.user("Hossam").pass },
            { title: "ملف المستخدمين", text: "اعرض بيانات المستخدمين من الملف <code>/etc/passwd</code> وابحث عن Hossam في آخره.", show: "cat /etc/passwd", cli: true, hint: "cat /etc/passwd أو tail /etc/passwd", check: r => (r.cmds.includes("cat") || r.cmds.includes("tail")) && /\/etc\/passwd/.test(r.line) && r.ok },
            { title: "حذف مع الملفات", text: "احذف المستخدم Maged، ثم سجّل الدخول بحساب Hossam بالأمر <code>su - Hossam</code>، ونفّذ <code>whoami</code>، ثم <code>exit</code>.", show: "sudo userdel Maged", cli: true, hint: "su يطلب كلمة مرور Hossam التي عينتها.", check: (r, X) => !X.user("Maged") && r.cmds.includes("exit") && X.S.state.user === "student" && X.S.state.history.some(h => /^su\s/.test(h)) }
          ],
          quiz: [
            mc("ماذا يفعل الخيار ‎-m في useradd؟", ["يحذف المستخدم", "ينشئ المجلد الرئيسي", "يضيف كلمة مرور", "يحذف مجموعة"], 1),
            mc("في `useradd -m -s /bin/bash username`، ماذا يحدد ‎-s؟", ["كلمة المرور", "الـ Shell الخاص بالمستخدم", "المجموعة", "محتوى المجلد"], 1),
            mc("ما الذي يحدث بعد `userdel username` دون ‎-r؟", ["تُحذف كل ملفاته", "يُحذف المستخدم وتبقى ملفاته في /home", "يُنشأ له مجلد", "يُضاف إلى مجموعة"], 1),
            ty("اكتب الأمر الكامل لإنشاء المستخدم sara مع مجلد رئيسي وBash.", [/^(sudo )?useradd -m -s \/bin\/bash sara$/, "sudo useradd -m -s /bin/bash sara"])
          ] },

        { id: "groups", title: "المجموعات",
          learn: { html: `<p>المجموعات تُستخدم <b>للتحكم في الصلاحيات</b>: عندما تضيف مستخدماً إلى مجموعة يكتسب صلاحياتها.</p>
              <div class="grid2"><div class="tile"><b><code>sudo groupadd name</code></b><small>إنشاء مجموعة</small></div><div class="tile"><b><code>sudo groupdel name</code></b><small>حذف مجموعة</small></div><div class="tile"><b><code>sudo usermod -aG group user</code></b><small>إضافة مستخدم إلى مجموعة (‎-a إضافة دون حذف مجموعاته الأخرى)</small></div><div class="tile"><b><code>groups user</code></b><small>مجموعات المستخدم</small></div><div class="tile"><b><code>sudo gpasswd -d user group</code></b><small>إخراج مستخدم من مجموعة</small></div><div class="tile"><b><code>sudo useradd -g group user</code></b><small>إنشاء مستخدم بمجموعة أساسية</small></div></div>
              <p>بيانات المجموعات في الملف <code>/etc/group</code>، ويعرضها أيضاً <code>getent group</code>.</p>` },
          tasks: [
            { title: "أنشئ مجموعتين", text: "أنشئ المجموعتين <code>Financial</code> و<code>Store</code>", show: "sudo groupadd Financial && sudo groupadd Store", cli: true, hint: "sudo groupadd Financial ثم sudo groupadd Store", check: (r, X) => X.group("Financial") && X.group("Store") },
            { title: "أضف عضواً", text: "أضف Hossam إلى المجموعة Financial، ثم اعرض مجموعاته بـ <code>groups Hossam</code>", show: "sudo usermod -aG Financial Hossam", cli: true, hint: "usermod -aG المجموعة المستخدم", check: (r, X) => X.inGroup("Hossam", "Financial") && r.cmds.includes("groups") },
            { title: "مستخدم بمجموعة أساسية", text: "أنشئ المستخدم <code>Omar</code> ومجموعته الأساسية Store: <code>sudo useradd -g Store Omar</code>، ثم اعرض <code>/etc/group</code>", show: "sudo useradd -g Store Omar", cli: true, hint: "", check: (r, X) => X.user("Omar") && X.group("Store") && X.user("Omar").gid === X.group("Store").gid && /\/etc\/group|getent/.test(r.line) },
            { title: "أخرج عضواً", text: "أخرج Hossam من المجموعة Financial دون حذف حسابه.", show: "sudo gpasswd -d Hossam Financial", cli: true, hint: "gpasswd -d المستخدم المجموعة", check: (r, X) => X.user("Hossam") && !X.inGroup("Hossam", "Financial") && r.cmds.includes("gpasswd") }
          ],
          quiz: [
            mc("ما الغرض من المجموعات؟", ["تهيئة الأقراص", "التحكم في الصلاحيات", "تشغيل الشبكة", "تثبيت الحزم"], 1),
            mc("أي أمر يخرج ali من المجموعة students؟", ["`gpasswd -d ali students`", "`usermod -aG students ali`", "`groupadd ali`", "`userdel -r students`"], 0),
            bd("رتّب الأمر الذي يضيف ali إلى المجموعة students.", ["sudo", "usermod", "-aG", "students", "ali"], ["groupdel", "-d"])
          ] },

        { id: "t5", title: "الاختبار العملي: شركة الأدوية",
          setup: V => { if (!V.user("ahmed")) V.addUser("ahmed", { home: true, shell: "/bin/bash" }); },
          ticket: { id: "#5302", title: "تعيينات شركة الأدوية", brief: "أنشئ حسابات الموظفين الجدد، واحذف القديم، ونظّم المجموعات.", priority: "أولوية عالية",
            story: "<p>عيّنت شركة أدوية مديراً مالياً جديداً اسمه <b>Hossam2</b>، ومدير مخزن اسمه <b>Maged2</b>، وأنت مسؤول النظام. المدير المالي السابق <b>ahmed</b> ترك العمل.</p>",
            criteria: [
              { text: "أنشئ `Hossam2` مع مجلد رئيسي وBash وكلمة مرور", check: X => X.isDir("/home/Hossam2") && X.user("Hossam2") && !!X.user("Hossam2").pass && X.user("Hossam2").shell === "/bin/bash" },
              { text: "أنشئ `Maged2` دون مجلد رئيسي", check: X => !!X.user("Maged2") && !X.has("/home/Maged2") },
              { text: "احذف المستخدم القديم `ahmed` مع ملفاته", check: X => !X.user("ahmed") && !X.has("/home/ahmed") },
              { text: "أنشئ المجموعتين `Finance` و`Stock`، وأضف Hossam2 إلى Finance وMaged2 إلى Stock", check: X => X.inGroup("Hossam2", "Finance") && X.inGroup("Maged2", "Stock") },
              { text: "اعرض مجموعات `Hossam2` للتأكد", check: X => X.ran("groups", /Hossam2/) }
            ],
            hints: ["sudo useradd -m -s /bin/bash Hossam2 ثم sudo passwd Hossam2", "sudo useradd Maged2", "sudo userdel -r ahmed", "sudo groupadd Finance ثم sudo groupadd Stock ثم sudo usermod -aG Finance Hossam2 ثم sudo usermod -aG Stock Maged2", "groups Hossam2"],
            solution: ["sudo useradd -m -s /bin/bash Hossam2 && sudo passwd Hossam2", "sudo useradd Maged2", "sudo userdel -r ahmed", "sudo groupadd Finance && sudo groupadd Stock && sudo usermod -aG Finance Hossam2 && sudo usermod -aG Stock Maged2", "groups Hossam2"],
            doneMsg: "الحسابات جاهزة والمجموعات منظمة. عمل مسؤول نظام حقيقي." } },

        exam([
          mc("أي أمر ينشئ مستخدماً جديداً؟", ["`userdel`", "`useradd`", "`groupadd`", "`passwd`"], 1),
          mc("أي أمر يعيّن كلمة مرور لمستخدم؟", ["`passwd username`", "`groups username`", "`groupdel username`", "`ls /home`"], 0),
          mc("أي أمر يضيف مستخدماً موجوداً إلى مجموعة إضافية؟", ["`userdel -r`", "`groupadd`", "`usermod -aG groupname username`", "`gpasswd -d`"], 2),
          mc("أي أمر ينشئ مستخدماً ومجلده الرئيسي؟", ["`useradd -m -s /bin/bash username`", "`userdel -r username`", "`groupdel groupname`", "`groups username`"], 0),
          mc("أي ملف يحتوي بيانات حسابات المستخدمين؟", ["`/etc/group`", "`/etc/shadow`", "`/etc/passwd`", "`/home/passwd`"], 2),
          mc("أي أمر يحذف المستخدم مع ملفات مجلده الرئيسي؟", ["`userdel username`", "`userdel -r username`", "`groupdel username`", "`usermod -aG`"], 1),
          mc("أي ملف يحتوي بيانات المجموعات؟", ["`/etc/passwd`", "`/etc/group`", "`/bin/bash`", "`/home/group`"], 1),
          mc("أي أمر يعرض المجموعات المرتبطة بمستخدم؟", ["`groups username`", "`groupadd username`", "`userdel username`", "`ls /home`"], 0),
          mc("ماذا يدل `sudo` في `sudo useradd`؟", ["التنفيذ بصلاحيات مرتفعة", "عرض المجموعات", "حذف الملفات", "تحديد الـ Shell"], 0),
          mc("ما الترتيب الصحيح لإنشاء مستخدم ثم تعيين كلمة مروره؟", ["`passwd` ثم `userdel`", "`useradd username` ثم `passwd username`", "`groupdel` ثم `passwd`", "`groups` ثم `useradd`"], 1),
          mc("ماذا يفعل الخيار ‎-g في `useradd -g usergroup username`؟", ["يحدد مجموعة للمستخدم الجديد", "يحذف مجموعة", "يعرض العضوية", "ينشئ كلمة مرور"], 0),
          mc("ماذا حدث هنا؟", ["حُذف Maged", "أُخرج Maged من المجموعة Store وبقي حسابه", "أُضيف Maged", "حُذفت المجموعة"], 1, "", "$ sudo gpasswd -d Maged Store\nRemoving user Maged from group Store"),
          ty("اكتب أمراً ينشئ المجموعة admins.", [/^(sudo )?groupadd admins$/, "sudo groupadd admins"]),
          bd("رتّب الأمر الذي يحذف المستخدم omar مع ملفاته.", ["sudo", "userdel", "-r", "omar"], ["groupdel", "-aG"]),
        ]),
        cert
      ]
    },

    /* ===================================================================== Lesson 6 · Lecture 6 */
    {
      id: "l6", num: 6, lecture: 6, title: "الدرس 6 · صلاحيات الملفات",
      desc: "قراءة الصلاحيات من ls -l ومن نافذة الخصائص، ومعنى r وw وx للملف وللمجلد، وتغييرها بـ chmod بالطريقة الرمزية (u g o + -) والطريقة الرقمية (Octal).",
      intro: "<p>في هذا الدرس تحمي الملفات: تقرأ من يملك كل ملف ومن يستطيع قراءته أو تعديله أو تشغيله، ثم تغيّر الصلاحيات بنفسك بالحروف وبالأرقام.</p>",
      seed: { "~/Downloads/cap1": "capture one\n", "~/Downloads/drop": "drop file\n", "~/Downloads/shell": "#!/bin/bash\necho \"shell script is running\"\n", "~/Downloads/hello.sh": "#!/bin/bash\necho \"Hello from my first script\"\n" },
      seedMeta: { "~/Downloads/cap1": { mode: "r--r--r--" }, "~/Downloads/drop": { mode: "rw-rw-r--" }, "~/Downloads/shell": { mode: "-w-------" } },
      stages: [
        { id: "read", title: "قراءة الصلاحيات: ls -l",
          learn: { html: `<p>نفّذ <code>ls -l</code> لترى تفاصيل كل ملف:</p>
              <pre class="qz-term" dir="ltr"><span style="color:#fcaf3e">-rwxr-xr-x</span> 1 <span style="color:#8ae234">root</span> <span style="color:#729fcf">root</span> 68524 Dec 19 07:18 top</pre>
              <div class="grid2"><div class="tile"><b>الحرف الأول</b><small>نوع الملف: <code>-</code> ملف عادي، و<code>d</code> مجلد.</small></div><div class="tile"><b>9 حروف بعده</b><small>3 للمالك (u)، ثم 3 للمجموعة (g)، ثم 3 للآخرين (o).</small></div><div class="tile"><b>بعدها</b><small>عدد الروابط، والمالك، والمجموعة، والحجم بالبايت، وتاريخ التعديل، والاسم.</small></div></div>
              <div class="grid2"><div class="tile"><b>للملف</b><small>r قراءة المحتوى · w التعديل أو الحذف · x التشغيل كبرنامج</small></div><div class="tile"><b>للمجلد</b><small>r عرض المحتويات (ls) · w الإضافة والحذف بداخله · x الدخول إليه (cd)</small></div></div>
              <p>وفي الواجهة: زر الفأرة الأيمن على أي ملف ← <b>الخصائص والصلاحيات</b>.</p>`,
            widgets: [{ w: "order", title: "رتّب أجزاء السطر من اليسار إلى اليمين", sub: "-rwxr-xr-x 1 root root 68524 Dec 19 07:18 top",
              items: [{ t: "نوع الملف والصلاحيات", d: "-rwxr-xr-x" }, { t: "عدد الروابط (link count)", d: "1" }, { t: "المالك (Owner)", d: "root" }, { t: "المجموعة (Group)", d: "root" }, { t: "الحجم بالبايت", d: "68524" }, { t: "تاريخ التعديل", d: "Dec 19 07:18" }, { t: "اسم الملف", d: "top" }] }] },
          tasks: [
            { title: "اقرأ الصلاحيات", text: "ادخل <code>Downloads</code> ونفّذ <code>ls -l</code>، ولاحظ صلاحيات الملفات cap1 وdrop وshell.", show: "cd ~/Downloads && ls -l", cli: true, hint: "", check: r => ran(r, "ls") && /-\w*l/.test(r.line) && /Downloads/.test(r.cwd) },
            { title: "من الواجهة", text: "في Files اضغط بزر الفأرة الأيمن على <code>cap1</code> واختر <b>الخصائص والصلاحيات</b>، ثم اضغط «عرض في الطرفية».", hint: "", check: r => r.source === "gui" && /ls -l/.test(r.line) && /cap1/.test(r.line) }
          ],
          quiz: [
            mc("في `drwxrwxr-x`، ما نوع العنصر وما صلاحيات الآخرين؟", ["ملف · rwx", "مجلد · r-x", "مجلد · rwx", "ملف · r-x"], 1),
            mc("صلاحية x على المجلد تعني:", ["حذف المجلد", "قراءة ملف بداخله", "الدخول إلى المجلد بـ cd", "تغيير المالك"], 2),
            mc("في الصلاحيات التالية، ماذا تستطيع المجموعة أن تفعل؟", ["القراءة فقط", "القراءة والكتابة", "كل شيء", "لا شيء"], 1, "الثلاثة الوسطى rw- للمجموعة.", "-rwxrw-r--  1 student student 120 Nov 6 10:00 report")
          ] },

        { id: "chmod", title: "تغيير الصلاحيات: chmod",
          learn: { html: `<p><b>1. الطريقة الرمزية:</b> u المالك، وg المجموعة، وo الآخرون، و+ إضافة، و- حذف.</p>
              <pre class="qz-term" dir="ltr">testfile: -r--r--r--
chmod g+x testfile   →  -r--r-xr--
chmod u+wx testfile  →  -rwxr-xr--
chmod ug-x testfile  →  -rw-r--r--</pre>
              <p><b>2. الطريقة الرقمية (Octal):</b> r=4، وw=2، وx=1، ونجمعها لكل فئة:</p>
              <div class="grid2"><div class="tile"><b>7 = rwx</b><small>4+2+1</small></div><div class="tile"><b>6 = rw-</b><small>4+2</small></div><div class="tile"><b>5 = r-x</b><small>4+1</small></div><div class="tile"><b>4 = r--</b><small>4</small></div><div class="tile"><b>3 = -wx</b><small>2+1</small></div><div class="tile"><b>0 = ---</b><small>لا شيء</small></div></div>
              <p><code>chmod 755 index.html</code> ← <code>-rwxr-xr-x</code> · و<code>chmod 644 index.html</code> ← <code>-rw-r--r--</code></p>`,
            widgets: [{ w: "match", title: "حوّل الأرقام إلى صلاحيات", pairs: [["7", "rwx"], ["6", "rw-"], ["5", "r-x"], ["4", "r--"], ["3", "-wx"], ["0", "---"]] }] },
          tasks: [
            { title: "إضافة التنفيذ للمالك", text: "في Downloads: أضف صلاحية التنفيذ للمالك على الملف <code>cap1</code>", show: "chmod u+x cap1", cli: true, hint: "chmod u+x cap1", check: (r, X) => (X.mode(H + "/Downloads/cap1") || "")[2] === "x" },
            { title: "حذف الكتابة من المجموعة", text: "احذف صلاحية الكتابة من المجموعة على الملف <code>drop</code>", show: "chmod g-w drop", cli: true, hint: "chmod g-w drop", check: (r, X) => (X.mode(H + "/Downloads/drop") || "")[4] === "-" },
            { title: "القراءة للجميع", text: "أضف صلاحية القراءة للمالك والمجموعة والآخرين على الملف <code>shell</code>", show: "chmod ugo+r shell", cli: true, hint: "chmod ugo+r shell", check: (r, X) => { const m = X.mode(H + "/Downloads/shell") || ""; return m[0] === "r" && m[3] === "r" && m[6] === "r"; } },
            { title: "شغّل سكربتاً", text: "حاول تشغيل <code>./hello.sh</code> ولاحظ الرفض، ثم أضف صلاحية التنفيذ للمالك وشغّله مرة أخرى.", show: "chmod u+x hello.sh", cli: true, hint: "Permission denied لأن الملف بلا x. أضفها بـ chmod u+x hello.sh ثم ./hello.sh", check: r => /\.\/hello\.sh/.test(r.line) && r.ok },
            { title: "الطريقة الرقمية", text: "اجعل صلاحيات <code>cap1</code> بالأرقام <code>546</code>، ثم تحقق بـ <code>ls -l cap1</code>", show: "chmod 546 cap1", cli: true, hint: "5=r-x للمالك، و4=r-- للمجموعة، و6=rw- للآخرين.", check: (r, X) => X.mode(H + "/Downloads/cap1") === "r-xr--rw-" && r.cmds.includes("ls") }
          ],
          quiz: [
            mc("ما ناتج `chmod 755 index.html`؟", ["`-rw-r--r--`", "`-rwxr-xr-x`", "`-rwx------`", "`-r--r--r--`"], 1),
            mc("أي أمر يضيف الكتابة والتنفيذ للمالك على testfile؟", ["`chmod u-rx testfile`", "`chmod u+wx testfile`", "`chmod g+wx testfile`", "`chmod o+wx testfile`"], 1),
            ty("اكتب أمراً يحذف صلاحية الكتابة من المجموعة على الملف drop.", ["chmod g-w drop"]),
            mc("الملف بعد الأمر سيصبح:", ["-r--r-xr--", "-r-xr--r--", "-rwxr--r--", "-r--r--r-x"], 0, "g+x تضيف التنفيذ للمجموعة فقط.", "$ ls -l testfile\n-r--r--r-- 1 student student 0 testfile\n$ chmod g+x testfile")
          ] },

        { id: "t6", title: "الاختبار العملي: حماية ملفات الشركة",
          seed: { "~/Company/Salary": "Employee,Salary\nKarim,9000\nNour,8500\nYasser,7000\n", "~/Company/backup.sh": "#!/bin/bash\necho \"Backup done\"\n", "~/Company/report.txt": "Monthly report\n", "~/Company/Reports": null },
          seedMeta: { "~/Company/Salary": { mode: "rw-rw-rw-" }, "~/Company/backup.sh": { mode: "rw-r--r--" }, "~/Company/report.txt": { mode: "r--r--r--" }, "~/Company/Reports": { mode: "rwxrwxrwx" } },
          ticket: { id: "#6120", title: "حماية ملفات الشركة", brief: "راجع صلاحيات ملفات الشركة وصحّحها.", priority: "أولوية عالية",
            story: "<p>اكتشف المدير أن ملفات الشركة في <code>~/Company</code> صلاحياتها غير مضبوطة: ملف الرواتب يستطيع أي أحد تعديله، وسكربت النسخ الاحتياطي لا يعمل، والتقرير لا يمكن تعديله، ومجلد التقارير مفتوح للجميع.</p>",
            criteria: [
              { text: "اعرض صلاحيات ملفات `~/Company` بالأمر `ls -l`", check: X => X.ran("ls", /-\w*l/) },
              { text: "اجعل صلاحيات `Salary` هي `640` (المالك rw، والمجموعة r، والآخرون لا شيء)", check: X => X.mode(H + "/Company/Salary") === "rw-r-----" },
              { text: "أضف صلاحية التنفيذ للمالك على `backup.sh` ثم شغّله", check: (X, r) => (X.mode(H + "/Company/backup.sh") || "")[2] === "x" && /backup\.sh/.test(r.line) && !/chmod/.test(r.line) && r.ok },
              { text: "أضف صلاحية الكتابة للمالك على `report.txt` بالطريقة الرمزية", check: X => (X.mode(H + "/Company/report.txt") || "")[1] === "w" && X.ran("chmod", /u\+\w*w/) },
              { text: "اجعل صلاحيات المجلد `Reports` هي `750`", check: X => X.mode(H + "/Company/Reports") === "rwxr-x---" }
            ],
            hints: ["cd ~/Company ثم ls -l", "chmod 640 Salary", "chmod u+x backup.sh ثم ./backup.sh", "chmod u+w report.txt", "chmod 750 Reports"],
            solution: ["cd ~/Company && ls -l", "chmod 640 Salary", "chmod u+x backup.sh && ./backup.sh", "chmod u+w report.txt", "chmod 750 Reports"],
            doneMsg: "ملفات الشركة محمية الآن، وكل ملف بالصلاحيات المناسبة له." } },

        exam([
          mc("أي أمر يغير صلاحيات الملفات والمجلدات؟", ["`ls`", "`chmod`", "`cd`", "`cat`"], 1),
          mc("كم فئة (actor) تملك صلاحيات على الملف؟", ["اثنتان", "ثلاث: المالك والمجموعة والآخرون", "أربع", "خمس"], 1),
          mc("صلاحية الكتابة على ملف تعني:", ["تعديله أو حذفه", "عرض محتواه فقط", "الدخول إلى مجلده", "تشغيله"], 0),
          mc("صلاحية القراءة على مجلد تعني:", ["عرض محتوياته (ls)", "تشغيل سكربت", "تعديل ملف", "تغيير المالك"], 0),
          mc("ماذا يعني الحرف الأول في سلسلة الصلاحيات؟", ["الحجم", "المالك", "نوع الملف", "التاريخ"], 2),
          mc("أي جزء يمثل صلاحيات المجموعة؟", ["الثلاثة الأولى", "الثلاثة الوسطى", "الثلاثة الأخيرة", "حرف النوع"], 1),
          mc("حجم الملف في ناتج ls -l يكون بوحدة:", ["الدقيقة", "الصلاحيات", "البايت", "الأرقام الثمانية"], 2),
          mc("ما الأساس العددي للطريقة الرقمية في chmod؟", ["2", "8 (Octal)", "10", "16"], 1),
          mc("القيمة الرقمية لصلاحية القراءة:", ["1", "2", "4", "7"], 2),
          mc("الرقم 6 يمثل:", ["rw-", "r-x", "-wx", "rwx"], 0),
          mc("الرقم 3 يمثل:", ["r--", "-wx", "r-x", "rw-"], 1),
          mc("في `chmod 755 index.html`، صلاحيات المجموعة:", ["rwx", "r-x", "rw-", "r--"], 1),
          mc("ما ناتج `chmod 644 index.html`؟", ["`-rwxr-xr-x`", "`-rw-r--r--`", "`-r--r--r--`", "`-rwx------`"], 1),
          mc("لماذا ظهر الخطأ؟", ["الملف غير موجود", "الملف بلا صلاحية تنفيذ x", "الأمر مكتوب خطأ", "تحتاج sudo"], 1, "أضف التنفيذ بـ chmod u+x run.sh", "$ ./run.sh\nbash: ./run.sh: Permission denied\n$ ls -l run.sh\n-rw-r--r-- 1 student student 40 run.sh"),
          ty("اكتب أمراً يضيف صلاحية التنفيذ للمالك على cap1.", ["chmod u+x cap1"]),
          ty("اكتب أمراً يجعل صلاحيات cap1 هي 546.", ["chmod 546 cap1"]),
          bd("رتّب الأمر الذي يضيف القراءة للجميع على الملف shell.", ["chmod", "ugo+r", "shell"], ["u-r", "755"]),
        ]),
        cert
      ]
    }
  ];

  /* The test comes at the end of each lesson, not after every part. Each part's short questions join its lesson's
     theory test (once each), except the enrichment parts, which are never tested. Only the animated widgets stay
     in the explanation. */
  window.LEVELS.forEach(level => {
    const test = level.stages.find(st => st.exam);
    level.stages.forEach(st => { if (st.learn && st.learn.widgets) st.learn.widgets = st.learn.widgets.filter(w => w.w === "flow"); });
    level.stages.forEach(st => {
      if (!st.quiz) return;
      if (test && !st.extra) st.quiz.forEach(q => { if (!test.exam.some(x => x.q === q.q)) test.exam.push(q); });
      delete st.quiz;
    });
  });
})();
