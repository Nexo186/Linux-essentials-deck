/* Instructor teach-kits · pages 1–8 (deck P-key scope + teach panel) */
window.TEACH_KITS = window.TEACH_KITS || {};
Object.assign(window.TEACH_KITS, {
  1: {
    page: 1,
    topic: {
      en: "Linux Essentials · your first CLI touch",
      ar: "Linux عملياً · أول لمسة للطرفية"
    },
    blend: {
      en: "Session 01 opener: boot → Linux identity (uname) → who you are on the machine (whoami) — then tie to «the OS is the manager between apps and hardware».",
      ar: "افتتاحية المحاضرة 1: إقلاع → هوية Linux (uname) → من أنت على الجهاز (whoami) — ثم ربطها بـ«نظام التشغيل وسيط بين التطبيقات والعتاد»."
    },
    lab: { l: "l1", s: "os" },
    ready: [
      { cmd: "uname -s", why_en: "Slide boot beat — proves the kernel family is Linux.", why_ar: "مع مشهد الإقلاع — يثبت أن النواة Linux." },
      { cmd: "uname -a", why_en: "Full identity line (GNU/Linux, hostname, arch).", why_ar: "سطر الهوية الكامل (GNU/Linux والجهاز والمعمارية)." },
      { cmd: "whoami", why_en: "Matches slide window beat «student».", why_ar: "يوافق مشهد النافذة «student»." },
      { cmd: "date", why_en: "Classic «app asks OS, OS asks hardware clock» demo.", why_ar: "تجربة «التطبيق يطلب من النظام، والنظام يقرأ الساعة»." },
      { cmd: "cal", why_en: "Second app→OS path; same layer story.", why_ar: "مسار تطبيق→نظام ثانٍ؛ نفس قصة الطبقات." },
      { cmd: "echo \"Future Software Engineer\"", why_en: "Mirrors scripted slide line; Terminal is an app.", why_ar: "يعكس السطر المعروض على الشريحة؛ الطرفية تطبيق." }
    ],
    sequence: [
      { ar: "اقف على شريحة العنوان وقول: «اليوم هنتعامل مع Linux زي مهندس برمجيات حقيقي — مش زيارة سياحية للطرفية.»" },
      { ar: "شغّل مشهد الإقلاع على الشريحة، وبعدها في المعمل: uname -s — قول «الجهاز نفسه بيقول Linux من غير ما نصدّق الشريحة.»" },
      { ar: "uname -a واطلب من طالب يقرأ آخر السطر: GNU/Linux — ده اسم النظام الكامل مش بس الشعار." },
      { ar: "whoami — اربطها بالبرومبت student@… على الشريحة: «ده المستخدم اللي النظام شايفه دلوقتي.»" },
      { ar: "date ثم cal — ارسم بإيدك User→Terminal(app)→OS→Hardware وقول «إنت ما وصلتش للساعة مباشرة.»" },
      { ar: "اختم: اضغط P على الشريحة دي تاني لو عايز تثبت السكوب في الأسيمنت قبل ما تكمل للصفحة 2." }
    ],
    methods: [
      {
        name_ar: "تشبيه المطار",
        name_en: "Airport analogy",
        how_ar: "إنت الراكب، الطرفية تطبيق، نظام التشغيل الجمارك/البرج، العتاد المدرّج. كل أمر = طلب رسمي مش دخول للمطبخ.",
        how_en: "You are the passenger, Terminal is the app, OS is control tower, hardware is the runway."
      },
      {
        name_ar: "مقارنة مع ويندوز",
        name_en: "Windows contrast",
        how_ar: "اسأل: «مين بيشغّل الكمبيوتر لو مفيش Windows ولا Linux؟» — الإجابة: بس العتاد خام. النظام هو اللي يحوّل خام لخدمة.",
        how_en: "Ask what runs the PC without an OS — only raw hardware until the OS mediates."
      },
      {
        name_ar: "إعادة الشرح (teach-back)",
        name_en: "Student teach-back",
        how_ar: "اطلب من طالب يشرح لزميله في جملتين: إيه اللي حصل لما كتبت date من غير ما يذكر كلمة kernel.",
        how_en: "One student explains the date command journey in two sentences."
      }
    ],
    traps: [
      {
        wrong: "Linux = الطرفية فقط",
        right: "Linux = نظام تشغيل (نواة + أدوات)",
        fix_ar: "الطرفية تطبيق؛ Linux نظام كامل يدير العتاد والبرامج.",
        fix_en: "Terminal is an application; Linux is the full operating environment."
      },
      {
        wrong: "المستخدم يكلم الهاردوير مباشرة",
        right: "المستخدم يكلم التطبيقات",
        fix_ar: "سلسلة Sheet: User → Applications → OS → Hardware.",
        fix_en: "Use the four-layer chain from the lab."
      }
    ],
    assignment: {
      en: "On the lab machine, run uname -a and whoami. In one formal paragraph, state what each command reveals and which computer layer (user, application, or operating system) you interacted with directly.",
      ar: "على جهاز المعمل، نفّذ الأمرين uname -a وwhoami. اكتب فقرة واحدة رسمية تذكر فيها ماذا يكشف كل أمر، وأي طبقة من طبقات الحاسب (المستخدم، التطبيق، نظام التشغيل) تعاملت معها مباشرةً."
    }
  },

  2: {
    page: 2,
    topic: {
      en: "Why Linux · ecosystem and engineering context",
      ar: "لماذا Linux · المنظومة وسياق الهندسة"
    },
    blend: {
      en: "Motivation deck: Linux under phones, clouds, and servers → real stacks (Android, nginx) → careers → code-to-customer — backed by lab «why Linux» hardware/adoption proof.",
      ar: "شريحة تحفيز: Linux تحت الموبايل والسحابة والخوادم → تقنيات حقيقية → مسارات مهنية → من الكود للمستخدم — مع إثبات عملي من معمل المزايا ومتطلبات التشغيل."
    },
    lab: { l: "l1", s: "hw" },
    ready: [
      { cmd: "uname -a", why_en: "GNU/Linux line = same kernel story as Android/cloud.", why_ar: "سطر GNU/Linux = نفس قصة النواة في أندرويد والسحابة." },
      { cmd: "lscpu", why_en: "CPU is a real install requirement (slide + sheet trap).", why_ar: "المعالج متطلب حقيقي للتثبيت (شائع في الامتحان)." },
      { cmd: "free -h", why_en: "RAM — main memory the OS manages.", why_ar: "الذاكرة الرئيسية التي يديرها النظام." },
      { cmd: "df -h", why_en: "Disk space — persistent storage layer.", why_ar: "مساحة القرص — تخزين دائم." },
      { cmd: "cat /etc/os-release", why_en: "Shows the distribution shipping this Linux environment.", why_ar: "يظهر التوزيعة التي تقدّم بيئة Linux هذه." },
      { cmd: "lsmod | head", why_en: "Optional: kernel modules = drivers on Linux.", why_ar: "اختياري: وحدات النواة = تعريفات الأجهزة في Linux." }
    ],
    sequence: [
      { ar: "ابدأ بسؤال الشريحة: «إيه اللي بيشغّل اللي ورا الشاشة؟» — خلّي الإجابات تتطاير قبل ما تقول Linux." },
      { ar: "وصل تليفون/سحابة/ويب بالرسم على الشريحة، وبعدها في المعمل: uname -a — «نفس عائلة النواة في أماكن كتير.»" },
      { ar: "lscpu و free -h و df -h — قول «ده ليه Linux قوي: بيشوف العتاد الحقيقي اللي بيخدم ملايين المستخدمين.»" },
      { ar: "cat /etc/os-release — «إحنا مش بنتعلم نواة مجردة؛ بنتعلم توزيعة جاهزة للعمل.»" },
      { ar: "اربط مشهد Code→Customer: «لو السيرفر مش Linux-friendly، الـ deploy بيتعطّل قبل ما العميل يشوف حاجة.»" },
      { ar: "اختتم بجملة الشريحة: «هنتعلم Linux عشان الباب الحقيقي للبنية التحتية — مش عشان مودة.»" }
    ],
    methods: [
      {
        name_ar: "ثلاث لقطات يومية",
        name_en: "Three daily touchpoints",
        how_ar: "اطلب من كل طالب يكتب ثلاث خدمات استخدمها النهاردة — غالباً واحدة على الأقل Linux في الخلفية.",
        how_en: "Each student lists three services they used today; at least one is likely Linux-backed."
      },
      {
        name_ar: "خطأ الامتحان (Scanner)",
        name_en: "Exam trap (Scanner)",
        how_ar: "قارن: Scanner/Printer مش متطلبات تثبيت — CPU/RAM/قرص/كارت شاشة/صوت هم الخمسة.",
        how_en: "Contrast peripherals vs the five real install requirements."
      },
      {
        name_ar: "رسم طبقة السحابة",
        name_en: "Draw-the-cloud-layer",
        how_ar: "ارسم على السبورة: User → Phone app → Internet → Linux server → DB. نفس المسار هنفصّله في صفحة 3.",
        how_en: "Whiteboard the path that page 3 will unpack."
      }
    ],
    traps: [
      {
        wrong: "Linux = للخوادم بس",
        right: "Linux = نواة في خوادم وأندرويد وأجهزة متعددة",
        fix_ar: "الشريحة تعرض تنوع الاستخدامات؛ لا تحصر Linux في سيرفر فقط.",
        fix_en: "The slide shows multiple ecosystems; do not narrow Linux to servers only."
      },
      {
        wrong: "الطابعة متطلب تثبيت",
        right: "CPU و RAM و Graphic card و Hard drive و Sound card",
        fix_ar: "الطابعة والماسح أجهزة إضافية — تذكّرها في l1/hw quiz.",
        fix_en: "Printer/scanner are peripherals, not core install requirements."
      }
    ],
    assignment: {
      en: "Collect lscpu, free -h, and df -h output from the lab. Write a formal short report (maximum eight lines) listing three Linux advantages from the course material and one hardware fact from your commands.",
      ar: "اجمع مخرجات lscpu وfree -h وdf -h من المعمل. اكتب تقريراً رسمياً موجزاً (ثمانية أسطر كحدٍّ أقصى) يذكر ثلاث مزايا لـ Linux من المادة وحقيقة واحدة عن العتاد من أوامرك."
    }
  },

  3: {
    page: 3,
    topic: {
      en: "Behind the button · request layers on a Linux server",
      ar: "خلف الزر · طبقات الطلب على خادم Linux"
    },
    blend: {
      en: "Concept + ops blend: Browser (client) → HTTP → Nginx → app → DB → Linux OS — mirror slide packet animation, then prove services and failures with systemctl/ps on the same stack.",
      ar: "خلطة مفاهيم + تشغيل: متصفح → HTTP → Nginx → تطبيق → قاعدة بيانات → Linux — كرّر حركة الحزمة على الشريحة، ثم أثبت الخدمات والأعطال بـ systemctl/ps على نفس الهرم."
    },
    lab: { l: "l1", s: "os" },
    ready: [
      { cmd: "whoami", why_en: "OS knows the subject before any web layer.", why_ar: "النظام يعرف «من يطلب» قبل أي طبقة ويب." },
      { cmd: "cat /etc/os-release", why_en: "Bottom band «Linux operating environment».", why_ar: "شريحة الطبقة السفلى «بيئة Linux»." },
      { cmd: "ps aux | head -15", why_en: "Many processes — who schedules them? The OS.", why_ar: "عمليات كثيرة — من ينسّقها؟ نظام التشغيل." },
      { cmd: "ps -e | head", why_en: "Lighter process list for large classes.", why_ar: "قائمة أخف للعمليات في الفصول الكبيرة." },
      { cmd: "[GUI] Slide: View My Result → trace packet beats 3–8", why_en: "Oral layer demo tied to deck animation.", why_ar: "عرض شفهي للطبقات مع حركة الشريحة." },
      { cmd: "[ORAL] Slide: Simulate Backend Failure → 502 path", why_en: "Nginx up, app down — same as systemctl story.", why_ar: "Nginx يعمل والتطبيق متوقف — مثل قصة systemctl." },
      { cmd: "systemctl --version", why_en: "Bridge to slide terminal (service manager on Linux).", why_ar: "جسر لطرفية الشريحة (مدير الخدمات على Linux)." }
    ],
    sequence: [
      { ar: "اقرا السؤال على الشريحة: «إيه اللي ورا الزر؟» — متبدأش بالكود؛ ابدأ بالزر نفسه." },
      { ar: "اضغط View My Result وتابع الحزمة: Browser → Nginx → App → DB — كل طبقة اسمها بصوت عالٍ." },
      { ar: "نزّل لشركة Linux OS في الأسفل وقول: «من غير الطبقة دي مفيش عملية ولا شبكة ولا صلاحيات.»" },
      { ar: "في المعمل: whoami و cat /etc/os-release — «ده الأساس اللي كل الخدمات فوقه.»" },
      { ar: "ps aux | head — «كل سطر عملية؛ النظام بيقسم CPU و RAM بين Nginx وتطبيقك وغيرهم.»" },
      { ar: "ارجع للشريحة: Simulate Failure — اشرح 502: «الطلب وصل لـ Nginx بس الـ backend مقفول — مش غلط في الزر.»" },
      { ar: "اقرأ سطور systemctl على الشريحة كقصة، حتى لو مفيش الخدمة على المعمل: «كده المهندس بيشخّص من تحت لفوق.»" },
      { ar: "اختم بالسؤال الأخير: «تقدر تبني/تدير جزء من المنظومة دي؟» — نعم، ببداية Linux اللي بندربها دلوقتي." }
    ],
    methods: [
      {
        name_ar: "رسم الهرم (draw-the-layers)",
        name_en: "Draw-the-layers",
        how_ar: "ارسم خمس مستطيلات من فوق لتحت: زر المستخدم → Nginx → API → DB → Linux. ارجع لهم في كل أمر CLI.",
        how_en: "Five rectangles top-to-bottom; point to each during CLI demos."
      },
      {
        name_ar: "تبادل الأدوار",
        name_en: "Role swap",
        how_ar: "ثلاثة طلاب: «متصفح»، «Nginx»، «قاعدة بيانات» — الرابع يرسل طلب HTTP شفهياً ويتوقف عند من يرفض.",
        how_en: "Students role-play browser, proxy, and database with a spoken HTTP request."
      },
      {
        name_ar: "خطأ شائع (mistake)",
        name_en: "Deliberate mistake",
        how_ar: "قول عمداً: «الزر بيكلم قاعدة البيانات مباشرة» — خلّي الطلاب يصححوا بالطبقات.",
        how_en: "Say the button hits the DB directly; let the class correct using layers."
      }
    ],
    traps: [
      {
        wrong: "الزر ينفّذ Python في المتصفح",
        right: "الزر يرسل HTTP للخادم",
        fix_ar: "الكود على الشريحة يعمل على الخادم (Linux)، وليس داخل المتصفح.",
        fix_en: "Backend code runs on the server OS, not in the browser."
      },
      {
        wrong: "502 = خطأ في زر الواجهة",
        right: "502 = البروكسي لم يجد استجابة من التطبيق",
        fix_ar: "اربطها بمشهد Simulate Backend Failure وبحالة inactive للخدمة.",
        fix_en: "Link to the slide failure beat and inactive service state."
      }
    ],
    assignment: {
      en: "Draw a formal layered diagram (client, web server, application, database, operating system) for the student portal button. Add two sentences in formal English explaining where Linux fits and which command you would run first to confirm the server OS identity.",
      ar: "ارسم مخططاً رسمياً بالطبقات (العميل، خادم الويب، التطبيق، قاعدة البيانات، نظام التشغيل) لزر بوابة الطالب. أضف جملتين بالفصحى يوضحان دور Linux وأول أمر تستخدمه للتحقق من هوية نظام الخادم."
    }
  },

  5: {
    page: 5,
    topic: {
      en: "Linux vs Windows · choose the right environment",
      ar: "Linux مقابل Windows · اختيار البيئة المناسبة"
    },
    blend: {
      en: "Compare GUIs and philosophies, then mirror slide beats: package install (apt vs winget story), log grep task, scenario cards, WSL bridge — lab proves open tooling on Ubuntu.",
      ar: "مقارنة الواجهات والفلسفات، ثم محاكاة الشريحة: تثبيت حزم، بحث في سجل، سيناريوهات، WSL — والمعمل يثبت أدوات Linux المفتوحة على Ubuntu."
    },
    lab: { l: "l1", s: "hw" },
    ready: [
      { cmd: "cat /etc/os-release", why_en: "Anchor the Linux side to a real distribution.", why_ar: "يثبّت جانب Linux على توزيعة حقيقية." },
      { cmd: "grep ERROR /var/log/syslog 2>/dev/null | head", why_en: "Same problem-solving idea as slide log grep (path may vary).", why_ar: "نفس فكرة البحث في الشريحة (المسار قد يختلف)." },
      { cmd: "grep -i error ~/Documents/*.log 2>/dev/null | head", why_en: "Fallback fictional log search in home tree.", why_ar: "بديل للبحث في سجلات داخل المجلد الرئيسي." },
      { cmd: "apt --version", why_en: "Package manager beat (Debian/Ubuntu family).", why_ar: "مشهد مدير الحزم (عائلة Debian/Ubuntu)." },
      { cmd: "free -h", why_en: "Resource view engineers use on either OS.", why_ar: "عرض موارد يستخدمه المهندس على أي نظام." },
      { cmd: "uname -s", why_en: "Quick kernel family check (Linux vs non-Linux).", why_ar: "فحص سريع لعائلة النواة." },
      { cmd: "whoami", why_en: "Identity before sudo scenarios on Windows/Linux.", why_ar: "الهوية قبل سيناريوهات الصلاحيات." }
    ],
    sequence: [
      { ar: "اسأل الشريحة: «مين بيستخدم Windows؟ Linux؟» — بدون حكم؛ الهدف اختيار الأداة." },
      { ar: "مرّ على جدول المقارنة: مفتوح المصدر مقابل proprietary — في المعمل cat /etc/os-release للجانب Linux." },
      { ar: "قصة تثبيت Git على الشريحة: اعرض apt --version — «نفس الهدف، أدوات مختلفة.»" },
      { ar: "مشهد السجل: grep ERROR — «المهندس يحل المشكلة مش يحفظ أوامر.»" },
      { ar: "سيناريو الخادم السحابي: خلي الطلاب يختاروا — صح Linux؛ سيناريو الألعاب: Windows غالباً." },
      { ar: "WSL كجسر: «تقدر تتعلم أدوات Linux وإنت على Windows — بس المحاضرة دي عميقة في Linux نفسه.»" },
      { ar: "اختتم: «المحترف يختار البيئة المناسبة للمهمة.»" }
    ],
    methods: [
      {
        name_ar: "بطاقة سيناريو",
        name_en: "Scenario cards",
        how_ar: "كرر SCENARIO A–D شفهياً مع تصويت سريع، ثم اربط كل اختيار بأمر من ready.",
        how_en: "Voice the slide scenarios and tie votes to a ready command."
      },
      {
        name_ar: "مقارنة grep",
        name_en: "Grep contrast",
        how_ar: "اكتب Select-String (ويندوز) و grep (لينكس) جنب بعض — نفس المنطق، صيغة مختلفة.",
        how_en: "Show PowerShell Select-String vs grep side by side."
      },
      {
        name_ar: "إعادة شرح (teach-back)",
        name_en: "Teach-back",
        how_ar: "طالب يشرح لزميل لماذا Linux شائع على الخوادم باستخدام مخرج uname و os-release فقط.",
        how_en: "Student explains server Linux prevalence using uname and os-release only."
      }
    ],
    traps: [
      {
        wrong: "Linux بدون واجهة رسومية دائماً",
        right: "Linux يدعم GUI و CLI",
        fix_ar: "الشريحة توضح Ubuntu Desktop و PowerShell/Windows Terminal معاً.",
        fix_en: "Both systems offer GUI and shells; the slide shows both."
      },
      {
        wrong: "apt على كل توزيعة",
        right: "apt على Debian/Ubuntu؛ DNF على Fedora…",
        fix_ar: "اربط بصفحة 7؛ هنا فقط أمثلة Ubuntu في المعمل.",
        fix_en: "Package managers differ by distribution (see page 7)."
      }
    ],
    assignment: {
      en: "Pick one slide scenario (A–D). Write a formal bilingual paragraph (English and Arabic) stating your chosen operating environment and one Linux command from this kit that supports your decision.",
      ar: "اختر أحد سيناريوهات الشريحة (A–D). اكتب فقرة رسمية ثنائية اللغة (الإنجليزية والعربية) توضّح نظام التشغيل الذي تختاره وأمر Linux واحد من هذه المجموعة يدعم قرارك."
    }
  },

  6: {
    page: 6,
    topic: {
      en: "Inside the machine · kernel vs Linux OS",
      ar: "داخل الجهاز · النواة مقابل نظام Linux"
    },
    blend: {
      en: "Layer stack from slide (apps → user-space → syscalls → kernel → hardware) plus «kernel ≠ full OS» — prove with uname, modules, processes, and procfs.",
      ar: "هرم الطبقات من الشريحة (تطبيقات → user-space → system calls → نواة → عتاد) مع «النواة ≠ نظام كامل» — إثبات بـ uname وmodules والعمليات و/proc."
    },
    lab: { l: "l1", s: "parts" },
    ready: [
      { cmd: "uname", why_en: "Kernel name only — matches «Linux Kernel ≠ complete OS».", why_ar: "اسم النواة فقط — يطابق «النواة ≠ نظام كامل»." },
      { cmd: "uname -r", why_en: "Kernel release line on architecture diagram.", why_ar: "رقم إصدار النواة على مخطط المعمارية." },
      { cmd: "lsmod | head", why_en: "Drivers/modules touching hardware (mouse, GPU…).", why_ar: "وحدات/تعريفات تلمس العتاد (فأرة، شاشة…)." },
      { cmd: "ps aux --sort=-%cpu | head -5", why_en: "Kernel schedules competing apps (stage 2 story).", why_ar: "النواة تنظّم تنافس التطبيقات (مشهد 2)." },
      { cmd: "free -h", why_en: "Memory management — kernel responsibility.", why_ar: "إدارة الذاكرة — مسؤولية النواة." },
      { cmd: "ls /proc", why_en: "Kernel exposes hardware/process state as files.", why_ar: "النواة تعرض حالة العتاد/العمليات كملفات." },
      { cmd: "[ORAL] Slide arch: point Layers 01→05 top to bottom", why_en: "Primary demo when CLI time is short.", why_ar: "العرض الأساسي عند ضيق وقت CLI." },
      { cmd: "cat /etc/os-release", why_en: "Distribution = kernel + tools (Ubuntu example on slide).", why_ar: "التوزيعة = نواة + أدوات (مثال Ubuntu على الشريحة)." }
    ],
    sequence: [
      { ar: "اسأل مشهد اللابتوب: «إيه اللي بيحصل لما تفتح برنامج؟» — CPU/RAM/SSD على الشريحة مش مجرد صور." },
      { ar: "مشهد Many programs: أربع تطبيقات تطلب نفس العتاد — «مين المدير؟» انتظر إجابات." },
      { ar: "اعرض شريحة Kernel band — ثم في المعمل uname و uname -r: «Linux هنا = اسم النواة.»" },
      { ar: "lsmod | head — «كل Module جهاز؛ دي طبقة النواة بتلمس الهاردوير.»" },
      { ar: "ps و free -h — «إدارة عمليات وذاكرة — لسه تحت النواة.»" },
      { ar: "ls /proc — «النواة بتحكي بحالة الجهاز كملفات — دي system calls من فوق.»" },
      { ar: "ارجع لمخطط الطبقات الخمس: اقرأ Apps → Tools → Syscalls → Kernel → HW بصوت واحد متدرج." },
      { ar: "بطاقة Ubuntu: cat /etc/os-release — «النواة لوحدها مش Ubuntu كاملة.»" },
      { ar: "اختم بتشبيه مدير العمليات على الشريحة — بدون خلطه مع موظف (تطبيق)." }
    ],
    methods: [
      {
        name_ar: "رسم الطبقات الخمس",
        name_en: "Five-layer draw",
        how_ar: "أعد رسم SVG الشريحة على السبورة وأشر بإصبعك أثناء كل أمر — لا تقفز من التطبيق للنواة.",
        how_en: "Redraw the slide stack and point while each command runs."
      },
      {
        name_ar: "تشبيه الشركة",
        name_en: "Company analogy (slide stage 4)",
        how_ar: "Employee=app، System call=طلب رسمي، Operations manager=kernel، Equipment=hardware.",
        how_en: "Use the slide’s employee → manager → equipment mapping."
      },
      {
        name_ar: "خطأ Kernel = OS",
        name_en: "Kernel vs OS mistake",
        how_ar: "اسأل: «لو عندي نواة بس، أقدر أفتح Files؟» — لا، تحتاج GNU/tools/مدير حزم/واجهة.",
        how_en: "Ask if kernel alone gives a desktop file manager — need the full distro stack."
      }
    ],
    traps: [
      {
        wrong: "Linux = النواة فقط",
        right: "Linux kernel + user-space = GNU/Linux أو توزيعة",
        fix_ar: "الشريحة تنص: Linux kernel ≠ complete operating system.",
        fix_en: "Slide note: kernel alone is not a complete OS."
      },
      {
        wrong: "التطبيق يتكلم مع SSD مباشرة",
        right: "التطبيق يمر عبر system calls للنواة",
        fix_ar: "طبقة System Call Interface هي الحاجز المتحكم.",
        fix_en: "Controlled requests go through the syscall interface."
      }
    ],
    assignment: {
      en: "List the five architecture layers from page 06 in order. In formal English, explain the difference between the Linux kernel and a Linux distribution, citing output from uname and /etc/os-release.",
      ar: "اذكر طبقات المعمارية الخمس من الصفحة 06 بالترتيب. بالفصحى، اشرح الفرق بين نواة Linux وتوزيعة Linux مع الاستشهاد بمخرجات uname و/etc/os-release."
    }
  },

  7: {
    page: 7,
    topic: {
      en: "Linux distributions · one kernel, many flavors",
      ar: "توزيعات Linux · نواة واحدة ونكهات متعددة"
    },
    blend: {
      en: "Orbit/family/explorer slides + stack assembly — lab reads distro identity, hostname, and package family (APT) while keeping kernel name separate.",
      ar: "مدارات الشريحة وعائلات التوزيعات وبناء الهرم — المعمل يقرأ هوية التوزيعة وhostname وعائلة APT مع إبقاء اسم النواة منفصلاً."
    },
    lab: { l: "l1", s: "distro" },
    ready: [
      { cmd: "cat /etc/os-release", why_en: "PRETTY_NAME + ID_LIKE=debian (slide Ubuntu example).", why_ar: "PRETTY_NAME وID_LIKE=debian (مثال Ubuntu)." },
      { cmd: "hostname", why_en: "Machine identity in prompt — slide beat.", why_ar: "هوية الجهاز في البرومبت — مشهد الشريحة." },
      { cmd: "uname", why_en: "Kernel name stays Linux across distros.", why_ar: "اسم النواة يبقى Linux في كل التوزيعات." },
      { cmd: "uname -r", why_en: "Kernel release ≠ distro version (stage cap).", why_ar: "إصدار النواة ≠ إصدار التوزيعة." },
      { cmd: "apt --version", why_en: "Debian-family package manager (orbit families).", why_ar: "مدير حزم عائلة Debian (شجرة الشريحة)." },
      { cmd: "lsb_release -a 2>/dev/null || true", why_en: "Optional extra distro fields if installed.", why_ar: "حقول إضافية اختيارية إن وُجد الأمر." },
      { cmd: "[GUI] Files: open /etc and highlight os-release", why_en: "GUI path for students who fear paths.", why_ar: "مسار رسومي لمن يخاف المسارات." }
    ],
    sequence: [
      { ar: "اسأل السؤال الكبير: «لو النواة واحدة، ليه أنظمة كتير؟» — استنى قبل ما تبين المدار." },
      { ar: "اشرح المدار: نفس النواة — حلقات Ubuntu/Debian/Fedora… أدوات ومدير حزم مختلف." },
      { ar: "مشهد التجميع layer by layer — اقرأ كل طبقة بصوت واضح لحد «Linux Distribution»." },
      { ar: "في المعمل: cat /etc/os-release — خلي طالب يقرأ PRETTY_NAME بصوت." },
      { ar: "uname مقابل uname -r — «ده إصدار النواة، مش رقم Ubuntu التسويقي.»" },
      { ar: "hostname — اربطه بـ @linux-lab في البرومبت." },
      { ar: "apt --version — «عائلة Debian تستخدم APT — Fedora DNF — Arch pacman.»" },
      { ar: "اختم: «مفيش أفضل توزيعة مطلقاً — فيه مناسب للمهمة» زي الشريحة." }
    ],
    methods: [
      {
        name_ar: "جدول مدير الحزم",
        name_en: "Package-manager table",
        how_ar: "اكتب APT / DNF / Pacman / Zypper من شجرة الشريحة — طالب يربط كل توزيعة بمديرها.",
        how_en: "Recreate the slide table from memory."
      },
      {
        name_ar: "مقارنة حقلين",
        name_en: "Two-field contrast",
        how_ar: "PRETTY_NAME من os-release مقابل uname -r — تمييز هوية التوزيعة عن إصدار النواة.",
        how_en: "Contrast PRETTY_NAME with kernel release."
      },
      {
        name_ar: "اختيار للمهمة",
        name_en: "Job-based choice",
        how_ar: "اعرض Kali/RHEL/Ubuntu من Explorer — كل طالب يختار توزيعة لسيناريو (تعليم/مؤسسة/أمن).",
        how_en: "Use the slide explorer tabs for scenario-based picks."
      }
    ],
    traps: [
      {
        wrong: "Ubuntu = اسم النواة",
        right: "Ubuntu = توزيعة؛ Linux = النواة",
        fix_ar: "uname وحده يعيد Linux؛ PRETTY_NAME يحدد Ubuntu.",
        fix_en: "uname shows the kernel; PRETTY_NAME shows the distribution."
      },
      {
        wrong: "كل توزيعة kernel مختلف تماماً",
        right: "نفس عائلة النواة، اختلاف في الحزم والسياسات",
        fix_ar: "الشريحة: Same foundation, different purposes.",
        fix_en: "Shared kernel lineage with different packaging and policies."
      }
    ],
    assignment: {
      en: "From the lab, capture PRETTY_NAME, ID_LIKE, kernel release, and hostname. Write a formal comparison (four sentences) between what uname reports and what /etc/os-release reports.",
      ar: "من المعمل، سجّل PRETTY_NAME وID_LIKE وإصدار النواة وhostname. اكتب مقارنة رسمية (أربع جمل) بين ما يعرضه uname وما يعرضه /etc/os-release."
    }
  },

  8: {
    page: 8,
    topic: {
      en: "Terminal · Shell · Bash · command journey",
      ar: "الطرفية · Shell · Bash · مسار الأمر"
    },
    blend: {
      en: "Slide quiz (who executes?) → Terminal UI → Shell interpreter → Bash implementation → restaurant & command-journey layers — lab separates echo $SHELL, type, and builtins vs PATH.",
      ar: "اختبار الشريحة (مين ينفّذ؟) → واجهة الطرفية → مفسّر Shell → Bash → تشبيه المطعم ومسار الأمر — المعمل يفصل echo $SHELL وtype والمدمج مقابل PATH."
    },
    lab: { l: "l2", s: "shell" },
    ready: [
      { cmd: "echo $SHELL", why_en: "Discover default shell (discover stage).", why_ar: "اكتشاف الـ Shell الافتراضي (مشهد الاكتشاف)." },
      { cmd: "pwd", why_en: "Builtin / external demo in command journey.", why_ar: "عرض في مسار تنفيذ الأمر." },
      { cmd: "whoami", why_en: "Short external command through shell.", why_ar: "أمر خارجي قصير عبر الـ Shell." },
      { cmd: "type cd", why_en: "Builtin beat — shell handles cd internally.", why_ar: "مشهد المدمج — cd داخل الـ Shell." },
      { cmd: "type ls", why_en: "Alias/function illustration from slide.", why_ar: "توضيح alias من الشريحة." },
      { cmd: "type -P ls", why_en: "PATH resolves /usr/bin/ls.", why_ar: "PATH يحل إلى /usr/bin/ls." },
      { cmd: "cd", why_en: "Lab task: home directory via shell.", why_ar: "مهمة المعمل: العودة للمجلد الرئيسي." },
      { cmd: "[GUI] Files: double-click Documents — watch terminal cd", why_en: "GUI+CLI same shell stack (slide + l2).", why_ar: "واجهة+CLI نفس الـ Shell (الشريحة والدرس 2)." }
    ],
    sequence: [
      { ar: "قبل ما تحل: اسأل Big Question — خلّي الطلاب يختاروا Terminal/Shell/Kernel بالأغلبية." },
      { ar: "صحّح: الطرفية واجهة؛ اللي بيفسّر وينفّذ هو الـ Shell — مش كل حرف في النافذة." },
      { ar: "اعرض callouts على نافذة Terminal — اربطها بـ GNOME Terminal/Konsole من الشريحة." },
      { ar: "في المعمل: echo $SHELL — «ده المفسّر الحالي، غالباً /bin/bash.»" },
      { ar: "type cd ثم type -P ls — «مدمج داخل bash مقابل ملف في PATH.»" },
      { ar: "شغّل Command Journey على الشريحة أو نفّذ pwd/whoami وامشِ User→Terminal→Bash→Command→Kernel شفهياً." },
      { ar: "تشبيه المطعم: Customer→Terminal→Waiter(shell)→Kitchen — بدون ادّعاء اكتمال تقني." },
      { ar: "GUI: افتح Documents بالفأرة وورّي cd في الطرفية — «واجهتين، Shell واحد.»" }
    ],
    methods: [
      {
        name_ar: "تشبيه المطعم",
        name_en: "Restaurant analogy (slide)",
        how_ar: "ثبّت الأدوار قبل الأوامر: الويتر يفسّر الطلب مش يطبخ — زي bash مع ls.",
        how_en: "Waiter interprets; kitchen executes — maps to shell vs command binary."
      },
      {
        name_ar: "صنّف builtin/external",
        name_en: "Builtin vs external",
        how_ar: "قسّم ready إلى عمودين بعد type — طالب يضيف echo وcat بنفسه.",
        how_en: "Two columns after running type on each ready command."
      },
      {
        name_ar: "خطأ Terminal = Shell",
        name_en: "Terminal ≠ Shell mistake",
        how_ar: "اقفل الطرفية في الشرح وقول «لو فتحت Konsole نفس bash يشتغل؟» — نعم، واجهة مختلفة.",
        how_en: "Different terminal emulators can host the same shell."
      }
    ],
    traps: [
      {
        wrong: "الطرفية تنفّذ ls بنفسها",
        right: "الطرفية تعرض؛ Bash يفسّر ويشغّل",
        fix_ar: "إجابة اختبار الشريحة: Shell (مع دعم النواة للعملية).",
        fix_en: "Terminal renders UI; the shell interprets syntax."
      },
      {
        wrong: "Bash = Linux",
        right: "Bash = نوع Shell؛ Linux = نظام التشغيل",
        fix_ar: "Bash واحد من عدة shells (zsh, fish…).",
        fix_en: "Bash is one shell implementation among several."
      }
    ],
    assignment: {
      en: "Run echo $SHELL, type cd, and type -P ls. Submit a formal English paragraph defining Terminal, Shell, and Bash using your real output. Repeat the definitions in formal Arabic.",
      ar: "نفّذ echo $SHELL وtype cd وtype -P ls. قدّم فقرة رسمية بالإنجليزية تعرّف Terminal وShell وBash اعتماداً على المخرجات الفعلية، ثم أعد التعريفات بالفصحى."
    }
  }
});