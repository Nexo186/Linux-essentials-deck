/* Instructor teach-kits · deck pages 9–16, 19–20 (pages 17–18 → pages-17-18.js) */
(function () {
  window.TEACH_KITS = window.TEACH_KITS || {};

  const kit = (page, body) => {
    window.TEACH_KITS[page] = body;
  };

  /* ── Page 9 · Linux filesystem hierarchy ───────────────────────────── */
  kit(9, {
    topic: { en: "File system layout", ar: "هيكل نظام الملفات" },
    blend: {
      en: "One tree from / — map purpose (home, etc, var, usr) then read-only ls on absolute paths; tie tickets to “where would you look?” before any edit.",
      ar: "شجرة واحدة من / — اربط home وetc وvar وusr بالوظيفة، بعدين ls بمسارات مطلقة للاستكشاف بس (من غير تعديل)، واربط التذاكر بسؤال «هتدور فين؟» قبل أي تغيير."
    },
    lab: { l: "l3", s: "where" },
    ready: [
      { cmd: "pwd", why_en: "Anchor: current folder before jumping to system paths.", why_ar: "ثبت المكان الحالي قبل ما تقفز لمسارات النظام." },
      { cmd: "whoami", why_en: "Links prompt user to identity; home lives under /home/NAME.", why_ar: "يربط اسم المستخدم في الـ Prompt بمجلد home تحت /home." },
      { cmd: "ls /", why_en: "Show the single root — no drive letters.", why_ar: "يعرض الجذر الواحد — مفيش أقراص C: و D:." },
      { cmd: "ls /home", why_en: "User home directories; student work lives here.", why_ar: "مجلدات المستخدمين؛ شغلك كطالب هنا." },
      { cmd: "ls /etc", why_en: "System configuration — first stop for “how is it configured?”", why_ar: "إعدادات النظام — أول مكان لسؤال «متضبط إزاي؟»" },
      { cmd: "ls /var/log", why_en: "Logs — first stop when something breaks.", why_ar: "السجلات — أول مكان لما حاجة تبوظ." },
      { cmd: "cd /var/log && pwd", why_en: "Navigate by absolute path; pwd confirms you arrived.", why_ar: "تنقل بمسار مطلق؛ pwd يأكد إنك وصلت." },
      { cmd: "cd", why_en: "Return home safely after exploring.", why_ar: "ارجع للـ home بعد الاستكشاف." },
      { cmd: "command -v python3", why_en: "Shows which binary PATH would run — links /usr/bin to commands.", why_ar: "يعرض أي ملف تنفيذي الـ PATH هيشغّل — يربط /usr/bin بالأوامر." }
    ],
    sequence: [
      { ar: "ارسم / في النص واقلب ويندوز: قرص واحد مقابل شجرة واحدة.", en: "Draw / on the board; contrast Windows drives vs one tree." },
      { ar: "اقرأ التذكرة بصوت عالي: «المشروع فين؟» — الطالب يختار /home قبل الأمر.", en: "Read a ticket aloud; student picks /home before typing." },
      { ar: "نفّذ ls / ثم ls /etc من غير cd — المسار المطلق يشتغل من أي مكان.", en: "Run ls / then ls /etc without cd — absolute paths work anywhere." },
      { ar: "اختم: Look first, understand first — مفيش touch ولا rm على السلايد دي.", en: "Close with: look first, understand first — no mutating commands on this page." }
    ],
    methods: [
      { name_en: "Ticket → directory", name_ar: "تذكرة → مجلد", how_en: "Flash a scenario (lost logs, missing config); student calls the FHS folder before the command.", how_ar: "اعرض سيناريو؛ الطالب يقول اسم المجلد في FHS قبل ما يكتب الأمر." },
      { name_en: "Prompt ↔ pwd", name_ar: "الـ Prompt و pwd", how_en: "After every cd, student explains what ~ in the prompt means vs output of pwd.", how_ar: "بعد كل cd الطالب يشرح معنى ~ في الـ Prompt مقابل ناتج pwd." },
      { name_en: "Read-only oath", name_ar: "قسم القراءة فقط", how_en: "Class repeats: on page 9 we only list and locate — never delete.", how_ar: "الكل يكرر: في صفحة 9 بنعرض ونحدد المكان بس — مفيش حذف." },
      { name_en: "Windows exorcism", name_ar: "طرد C:\\", how_en: "One student states where the same data would live on Linux instead of C:\\Users.", how_ar: "طالب يترجم مكان البيانات من C:\\Users إلى مسار Linux." }
    ],
    traps: [
      { wrong: "C:\\Users\\...", right: "/home/student", fix_en: "Linux has one hierarchy; homes are under /home.", fix_ar: "لينكس شجرة واحدة؛ مجلدات المستخدمين تحت /home." },
      { wrong: "ls C:", right: "ls /", fix_en: "No drive letters — root is /.", fix_ar: "مفيش أقراص — الجذر هو /." },
      { wrong: "cd etc", right: "cd /etc or ls /etc", fix_en: "etc at repo root ≠ /etc without leading slash.", fix_ar: "etc النسبي مش /etc — لازم / في الأول للمسار المطلق." }
    ],
    assignment: {
      en: [
        "From your home directory, print your working path, then list only the top-level names under /.",
        "Without changing into /etc, list its entries and name one file you would open to learn the hostname.",
        "Return to your home directory and confirm with pwd."
      ],
      ar: [
        "من مجلدك الرئيسي: اعرض مسار العمل الحالي، ثم اعرض أسماء المستوى الأعلى تحت / فقط.",
        "دون الدخول إلى /etc: اعرض محتوياته واذكر ملفاً واحداً تفتحه لمعرفة اسم الجهاز.",
        "ارجع إلى مجلدك الرئيسي وتحقق باستخدام pwd."
      ]
    }
  });

  /* ── Page 10 · Command anatomy + discovery ─────────────────────────── */
  kit(10, {
    topic: { en: "Command anatomy / man", ar: "تشريح الأمر و man" },
    blend: {
      en: "Command + options + arguments (ls -lah PATH); discover flags via staged ls, --help, then man (q to exit); ticket = build ls -lah for a path.",
      ar: "أمر + خيارات + وسائط (ls -lah مسار)； اكتشف الخيارات بـ ls المتدرج و --help ثم man (q للخروج)； التذكرة = تبني ls -lah لمسار."
    },
    lab: { l: "l3", s: "help" },
    ready: [
      { cmd: "ls", why_en: "Baseline listing — names only.", why_ar: "عرض عادي — الأسماء بس." },
      { cmd: "ls -a", why_en: "Reveals dotfiles — links slide hidden entries.", why_ar: "يظهر الملفات المخفية — يربط بـ . على السلايد." },
      { cmd: "ls -l", why_en: "Long format — permissions column preview (details later).", why_ar: "تنسيق طويل — مقدمة أعمدة الصلاحيات." },
      { cmd: "ls -lah", why_en: "Combined short options + human sizes — anatomy payoff.", why_ar: "دمج الخيارات القصيرة + أحجام مقروءة — ثمرة التشريح." },
      { cmd: "ls --help", why_en: "Quick built-in summary without full manual.", why_ar: "ملخص سريع من البرنامج نفسه." },
      { cmd: "man ls", why_en: "Official manual; Space scroll, q quit.", why_ar: "الدليل الرسمي؛ Space للنزول، q للخروج." },
      { cmd: "history", why_en: "Shows typed commands — matches help stage habit.", why_ar: "يعرض أوامرك — عادة من جزء help في الدرس." },
      { cmd: "clear", why_en: "Cleans screen only — not delete files.", why_ar: "ينظف الشاشة فقط — مش حذف ملفات." }
    ],
    sequence: [
      { ar: "اسأل: ls لوحدها بتعمل إيه؟ — أمر من غير خيارات ولا وسائط.", en: "Ask what ls alone does — command with no options/args." },
      { ar: "زوّد -a: «مين اللي كان مختفي؟» — نقطة في أول الاسم.", en: "Add -a: what was hidden? Leading dot." },
      { ar: "لحّد -lah واقرأها جملة: list all, long, human under this path.", en: "Stack -lah and read it as one sentence." },
      { ar: "ورّي man ls و --help: متى نستخدم أيهم؟", en: "Show man vs --help — when to use which." },
      { ar: "تحدي التذكرة: ls -lah على مجلد المشروع — يبني من القطع مش حفظ.", en: "Ticket: construct ls -lah on project dir from parts." }
    ],
    methods: [
      { name_en: "Three questions", name_ar: "ثلاث أسئلة", how_en: "For any command: What program? How (options)? On what (arguments)?", how_ar: "أي أمر: أي برنامج؟ إزاي (خيارات)؟ على إيه (وسائط)؟" },
      { name_en: "Option ladder", name_ar: "سلم الخيارات", how_en: "Run ls → ls -a → ls -l → ls -lah without skipping — memory is sequence.", how_ar: "نفّذ السلم كامل من غير قفز — الذاكرة بالترتيب." },
      { name_en: "man ritual", name_ar: "طقس man", how_en: "Open man, find SYNOPSIS, exit with q every time until automatic.", how_ar: "افتح man، اقرأ SYNOPSIS، اخرج بـ q لحد ما يبقى تلقائي." },
      { name_en: "Fix the mistake", name_ar: "صلّح الغلطة", how_en: "Use slide fix tabs (space, case, path) — student patches one character.", how_ar: "استخدم تبويبات الأخطاء — الطالب يصلح حرفاً واحداً." }
    ],
    traps: [
      { wrong: "LS", right: "ls", fix_en: "Linux is case-sensitive.", fix_ar: "لينكس يفرّق بين الحروف الكبيرة والصغيرة." },
      { wrong: "ls-lah", right: "ls -lah", fix_en: "Options need a space after the command.", fix_ar: "الخيارات تحتاج مسافة بعد اسم الأمر." },
      { wrong: "manls", right: "man ls", fix_en: "man is a separate command taking the topic as argument.", fix_ar: "man أمر لوحده والاسم وسيطة." }
    ],
    assignment: {
      en: [
        "Run ls, ls -a, and ls -lah on your home directory and describe one difference you see in each output.",
        "Open man for ls, locate SYNOPSIS, then quit with q.",
        "Construct and run a single ls command that lists all entries with details and human-readable sizes for ~/Documents (or your projects folder)."
      ],
      ar: [
        "نفّذ ls و ls -a و ls -lah على مجلدك الرئيسي وصف فرقاً واحداً في كل مخرج.",
        "افتح man لـ ls، اعثر على SYNOPSIS، ثم اخرج بـ q.",
        "ابنِ ونفّذ أمر ls واحداً يعرض كل المدخلات بتفاصيل وأحجام مقروءة لمجلد ~/Documents (أو مجلد مشروعاتك)."
      ]
    }
  });

  /* ── Page 11 · cd navigation basics ───────────────────────────────── */
  kit(11, {
    topic: { en: "Navigate with cd", ar: "التنقل بـ cd" },
    blend: {
      en: "pwd → ls → relative cd into folders → cd .. → shortcuts (cd, cd ~, cd /); silent success on cd; GUI and prompt stay in sync.",
      ar: "pwd → ls → cd نسبي للمجلدات → cd .. → اختصارات (cd، cd ~، cd /)； نجاح cd ساكت؛ الواجهة والـ Prompt يتحركوا معاك."
    },
    lab: { l: "l3", s: "nav" },
    ready: [
      { cmd: "pwd", why_en: "Know location before cd.", why_ar: "اعرف مكانك قبل cd." },
      { cmd: "ls", why_en: "See targets for relative cd.", why_ar: "شوف المجلدات اللي هتدخلها نسبياً." },
      { cmd: "cd Documents", why_ar: "ادخل مجلداً نسبياً (أو company-project على السلايد).", why_en: "Enter a folder by relative name (Documents in lab; company-project on slide)." },
      { cmd: "pwd", why_en: "Prove prompt path changed.", why_ar: "أثبت إن مسار الـ Prompt اتغيّر." },
      { cmd: "ls", why_en: "Inventory the new directory.", why_ar: "اعرض محتوى المجلد الجديد." },
      { cmd: "cd ..", why_en: "Parent directory — one level up.", why_ar: "المجلد الأب — مستوى لفوق." },
      { cmd: "cd", why_en: "Bare cd → home (same as cd ~ in Bash).", why_ar: "cd لوحدها → الـ home (زي cd ~)." },
      { cmd: "cd /", why_en: "Jump to filesystem root.", why_ar: "قفزة للجذر /." },
      { cmd: "cd ~", why_en: "Explicit home — pairs with slide shortcuts.", why_ar: "home صريح — مع اختصارات السلايد." }
    ],
    sequence: [
      { ar: "قاعدة: من غير pwd مفيش cd واثق.", en: "Rule: no confident cd without pwd." },
      { ar: "ls وحدد المجلد — cd بالاسم النسبي، مفيش output معناه نجاح.", en: "ls, pick folder — relative cd; no output means success." },
      { ar: "نزّل لـ src ثم اطلع بـ cd .. مرتين لو محتاج.", en: "Go into src, climb with cd .. as needed." },
      { ar: "اختصارات: cd، cd ~، cd / — اسأل مين بيرجع فين.", en: "Drill shortcuts — where does each land?" }
    ],
    methods: [
      { name_en: "Prompt tracking", name_ar: "تتبع الـ Prompt", how_en: "After each cd, student reads the path segment in the prompt aloud.", how_ar: "بعد كل cd الطالب يقرأ جزء المسار في الـ Prompt بصوت عالي." },
      { name_en: "No-output success", name_ar: "نجاح بصمت", how_en: "Clap only when pwd confirms — not when cd prints nothing.", how_ar: "التصفيق لما pwd يأكد — مش لما cd ما يطبعش حاجة." },
      { name_en: "Mouse ban minute", name_ar: "دقيقة من غير فأرة", how_en: "Replicate slide mission: reach a target folder without GUI.", how_ar: "كرر مهمة السلايد: وصول لمجلد من غير فأرة." },
      { name_en: ".. vs -", name_ar: "فرق .. و -", how_en: "Two students: one uses cd .., one cd -; compare semantics.", how_ar: "طالبين: cd .. مقابل cd -؛ قارنوا المعنى." }
    ],
    traps: [
      { wrong: "cd..", right: "cd ..", fix_en: "Space required: cd then ..", fix_ar: "لازم مسافة: cd ثم .." },
      { wrong: "cd /home", right: "cd /home/student", fix_en: "Absolute path must be complete.", fix_ar: "المسار المطلق لازم يكون كامل." },
      { wrong: "expecting cd output", right: "check pwd", fix_en: "cd success is silent.", fix_ar: "نجاح cd ما بيطبعش — اتأكد بـ pwd." }
    ],
    assignment: {
      en: [
        "From home, print pwd, list contents, enter Documents (or lab project folder), list again, then return home with cd.",
        "From home, reach / with one cd command and list one directory name you recognize from page 9.",
        "Return home and explain in one sentence why cd gave no message but pwd changed."
      ],
      ar: [
        "من الـ home: pwd، ثم ls، ثم ادخل Documents (أو مجلد المعمل)، ls مرة أخرى، ثم ارجع home بـ cd.",
        "من home: اوصل لـ / بأمر cd واحد واذكر مجلداً واحداً تعرفه من صفحة 9.",
        "ارجع home واشرح في جملة ليه cd ما طبعش رسالة لكن pwd اتغيّر."
      ]
    }
  });

  /* ── Page 12 · Absolute vs relative paths ─────────────────────────── */
  kit(12, {
    topic: { en: "Absolute vs relative paths", ar: "مسار مطلق ونسبي" },
    blend: {
      en: "Classify paths (starts with / vs cwd-relative); cat/ls with .. and $lab; absolute works from anywhere; realpath confirms resolution.",
      ar: "صنّف المسار (يبدأ بـ / ولا من المجلد الحالي)； cat/ls بـ .. و $lab؛ المطلق يشتغل من أي مكان؛ realpath يأكد الحل."
    },
    lab: { l: "l3", s: "nav" },
    ready: [
      { cmd: "pwd", why_en: "Relative paths start here — anchor.", why_ar: "المسارات النسبية تبدأ من هنا." },
      { cmd: "ls ..", why_en: "Parent listing without moving — relative ..", why_ar: "عرض الأب من غير ما تتحرك — .. نسبي." },
      { cmd: "cat ../logs/app.log", why_en: "Reach sibling folder via ..", why_ar: "توصل لمجلد جنبك عبر .." },
      { cmd: "cat /home/student/Documents/college/schedule.txt", why_en: "Absolute — works even if cwd changes (lab path).", why_ar: "مطلق — يشتغل حتى لو cwd اتغيّر (مسار المعمل)." },
      { cmd: "cd ..", why_en: "Move up so relative cat changes meaning.", why_ar: "اطلع مستوى عشان cat النسبي يغيّر معناه." },
      { cmd: "cat logs/app.log", why_en: "Same file, relative from new cwd.", why_ar: "نفس الملف نسبياً من cwd جديد." },
      { cmd: "realpath logs/app.log", why_en: "Shows resolved absolute path.", why_ar: "يعرض المسار المطلق بعد الحل." },
      { cmd: "cd", why_en: "Reset home for next demo.", why_ar: "ارجع home للتجربة الجاية." }
    ],
    sequence: [
      { ar: "اسأل: المسار ده مطلق ولا نسبي؟ — / في أول السطر؟", en: "Ask: absolute or relative? Leading /?" },
      { ar: "وأنت جوه src: cat ../logs — اشرح ليه ..", en: "Inside src: cat ../logs — explain .." },
      { ar: "اقفز home واكتب نفس الملف بمسار مطلق — لازم يشتغل.", en: "Jump home; same file with absolute path — must work." },
      { ar: "realpath يثبت إن الاتنين واصلين لنفس inode المنطقي.", en: "realpath proves both routes resolve." }
    ],
    methods: [
      { name_en: "Slash test", name_ar: "اختبار الشرطة", how_en: "Thumb up if path starts with /, down if not — instant classify.", how_ar: "إبهام لفوق لو يبدأ بـ /، لتحت لو لا." },
      { name_en: "Two routes one file", name_ar: "طريقين لملف واحد", how_en: "Open one file relative and absolute; compare pwd each time.", how_ar: "افتح ملف نسبي ومطلق؛ قارن pwd." },
      { name_en: "cd breaks relatives", name_ar: "cd يكسر النسبي", how_en: "Change directory once; repeat relative path — show it broke or changed.", how_ar: "غيّر cwd مرة؛ كرر المسار النسبي — ورّي التغيير." },
      { name_en: "Engineer quote", name_ar: "جملة المهندس", how_en: "Student completes: “Absolute from anywhere; relative from pwd.”", how_ar: "يكمل: «المطلق من أي مكان؛ النسبي من pwd.»" }
    ],
    traps: [
      { wrong: "cat logs when cwd is src", right: "cat ../logs/...", fix_en: "Relative path depends on cwd.", fix_ar: "المسار النسبي يعتمد على cwd." },
      { wrong: "home/student", right: "/home/student", fix_en: "Absolute paths must start with /.", fix_ar: "المطلق يبدأ بـ /." },
      { wrong: "cd .. vs cd -", right: "cd .. parent; cd - swap", fix_en: "Do not confuse parent with previous.", fix_ar: "ما تخلطش الأب مع المجلد السابق." }
    ],
    assignment: {
      en: [
        "Classify five paths from the slide as absolute or relative.",
        "From a subdirectory, display a file in a sibling folder using only .. in the path.",
        "Use one absolute path to read the same file from home without cd into the project tree."
      ],
      ar: [
        "صنّف خمسة مسارات من السلايد مطلق أو نسبي.",
        "من مجلد فرعي: اعرض ملفاً في مجلد مجاور باستخدام .. فقط.",
        "بمسار مطلق واحد اقرأ نفس الملف من home من غير cd داخل شجرة المشروع."
      ]
    }
  });

  /* ── Page 13 · Hidden files & ls inspection ───────────────────────── */
  kit(13, {
    topic: { en: "Hidden files (ls -a)", ar: "الملفات المخفية" },
    blend: {
      en: "Dotfiles via ls -a; long listing ls -l / -lah; file & stat for type/metadata; hidden ≠ secret permission (preview).",
      ar: "ملفات النقطة بـ ls -a؛ التفاصيل بـ ls -l و -lah؛ file و stat للنوع والبيانات؛ مخفي مش معناه محمي (مقدمة)."
    },
    lab: { l: "l3", s: "where" },
    dual: { l: "l3", s: "nav", note_en: "Optional: ls path without cd for distant folders.", note_ar: "اختياري: ls على مسار من غير cd." },
    ready: [
      { cmd: "ls", why_en: "Default hides dot entries.", why_ar: "الافتراضي يخفي اللي يبدأ بنقطة." },
      { cmd: "ls -a", why_en: "Shows . and .. and dotfiles.", why_ar: "يعرض . و .. والملفات المخفية." },
      { cmd: "ls -l", why_en: "Columns: perms, owner, size, name.", why_ar: "أعمدة: صلاحيات، مالك، حجم، اسم." },
      { cmd: "ls -lah", why_en: "Hidden + long + human — slide capstone.", why_ar: "مخفي + طويل + أحجام — خلاصة السلايد." },
      { cmd: "cat .bashrc", why_en: "Read one dotfile (if present in home).", why_ar: "اقرأ ملف نقطة (لو موجود في home)." },
      { cmd: "file README.md", why_en: "Guess-less file type.", why_ar: "نوع الملف من غير تخمين." },
      { cmd: "stat README.md", why_en: "Inode metadata deep dive.", why_ar: "بيانات وصفية أعمق." },
      { cmd: "ls -a ~", why_en: "Hidden config in home — engineering habit.", why_ar: "إعدادات مخفية في home — عادة مهندس." }
    ],
    sequence: [
      { ar: "ls عادي — فين اختفى .bashrc؟", en: "Plain ls — where did .bashrc go?" },
      { ar: "ls -a — النقطة في أول الاسم = مخفي بالاتفاق.", en: "ls -a — leading dot = hidden by convention." },
      { ar: "ls -l: اقرأ العمود التالت والرابع بصوت عالي.", en: "ls -l: read permission columns aloud." },
      { ar: "file و stat: من «اسم» لـ «نوع حقيقي».", en: "file & stat: from name to real type." }
    ],
    methods: [
      { name_en: "Before/after -a", name_ar: "قبل وبعد -a", how_en: "Screenshot mental diff: count entries plain vs -a.", how_ar: "قارن عدد المدخلات عادي مقابل -a." },
      { name_en: "Dot pledge", name_ar: "قسم النقطة", how_en: "Students state: hidden means ls default, not encryption.", how_ar: "يوضحوا: مخفي = ls الافتراضي، مش تشفير." },
      { name_en: "Column map", name_ar: "خريطة الأعمدة", how_en: "Point at ls -l line: name, size, owner — three fingers.", how_ar: "أشر على سطر ls -l: اسم، حجم، مالك." },
      { name_en: "Ticket ls -lah", name_ar: "تذكرة ls -lah", how_en: "Rebuild page 10 ticket on project dir including hidden.", how_ar: "أعد بناء تذكرة ls -lah على مجلد المشروع شامل المخفي." }
    ],
    traps: [
      { wrong: "ls -h alone", right: "ls -lh or -lah", fix_en: "-h human sizes need -l context on many systems.", fix_ar: "-h للأحجام المقروءة غالباً مع -l." },
      { wrong: "hidden = root only", right: "often user dotfiles", fix_en: "Most dotfiles in $HOME are yours.", fix_ar: "أغلب ملفات النقطة في home ملكك." },
      { wrong: "forgetting quotes", right: 'ls -lah "My Files"', fix_en: "Spaces in names need quotes.", fix_ar: "المسافات في الأسماء تحتاج تنصيص." }
    ],
    assignment: {
      en: [
        "List your home with and without -a; name two entries that appear only with -a.",
        "Run ls -lah on your home and identify which column shows file size.",
        "Use file on one directory and one regular file and record the types reported."
      ],
      ar: [
        "اعرض مجلدك الرئيسي مع ومن غير -a؛ اذكر مدخلين يظهران فقط مع -a.",
        "نفّذ ls -lah على home وحدد العمود الذي يعرض حجم الملف.",
        "استخدم file على مجلد وعلى ملف عادي وسجّل النوعين المُبلّغ عنهما."
      ]
    }
  });

  /* ── Page 14 · Create files & tree ────────────────────────────────── */
  kit(14, {
    topic: { en: "Creating files & directories", ar: "إنشاء الملفات والمجلدات" },
    blend: {
      en: "mkdir (incl. -p), touch, nested layout; verify with ls -lah, tree, find . -maxdepth — structure before content editing.",
      ar: "mkdir (ومعه -p)، touch، هيكل متداخل؛ تحقق بـ ls -lah و tree و find . -maxdepth — البنية قبل التحرير."
    },
    lab: { l: "l4", s: "text" },
    dual: { l: "l3", s: "dirs", note_en: "mkdir -p depth matches dirs stage.", note_ar: "mkdir -p نفس فكرة جزء dirs." },
    ready: [
      { cmd: "mkdir my-project", why_en: "Top-level project folder.", why_ar: "مجلد المشروع الرئيسي." },
      { cmd: "cd my-project", why_en: "Work inside the tree you build.", why_ar: "اشتغل جوه الشجرة اللي بتبنيها." },
      { cmd: "mkdir src docs logs tests", why_en: "Multiple dirs one command.", why_ar: "عدة مجلدات في أمر واحد." },
      { cmd: "mkdir -p src/config", why_en: "Parents created automatically.", why_ar: "الأباء يتنشأوا تلقائياً." },
      { cmd: "touch README.md requirements.txt", why_en: "Empty files to be filled later.", why_ar: "ملفات فارغة تتملى بعدين." },
      { cmd: "touch src/app.py", why_en: "Place file inside subtree.", why_ar: "ملف داخل فرع." },
      { cmd: "touch src/config/settings.json", why_en: "Nested path — needs -p first.", why_ar: "مسار متداخل — محتاج mkdir -p قبلها." },
      { cmd: "ls -lah", why_en: "Verify layout including dot entries.", why_ar: "تحقق من الشكل شامل المخفي." },
      { cmd: "find . -maxdepth 3", why_en: "Machine-readable tree walk.", why_ar: "جولة شجرة للتحقق." }
    ],
    sequence: [
      { ar: "ارسم الشجرة على السبورة قبل أول mkdir.", en: "Draw tree on board before first mkdir." },
      { ar: "mkdir -p لما المسار فيه أكتر من مستوى — مرة واحدة.", en: "mkdir -p when path is deep — one shot." },
      { ar: "touch لملفات؛ mkdir للمجلدات — ما تخلطش.", en: "touch files; mkdir dirs — don't swap." },
      { ar: "find أو tree يأكدوا إنك بنيت اللي رسمت.", en: "tree/find confirm you built what you drew." }
    ],
    methods: [
      { name_en: "Blueprint first", name_ar: "مخطط أولاً", how_en: "30s sketch of dirs before typing.", how_ar: "رسم 30 ثانية للمجلدات قبل الكتابة." },
      { name_en: "-p mantra", name_ar: "تكرار -p", how_en: "Chant: deep path → mkdir -p.", how_ar: "مسار عميق → mkdir -p." },
      { name_en: "Pair check", name_ar: "مراجعة ثنائية", how_en: "Partner runs find while builder stays silent.", how_ar: "زميل ينفّذ find والباني يسكت." },
      { name_en: "No editor yet", name_ar: "من غير محرر", how_en: "Defer nano — structure only this page.", how_ar: "أجّل nano — البنية بس في الصفحة دي." }
    ],
    traps: [
      { wrong: "touch my-project", right: "mkdir my-project", fix_en: "Directories need mkdir.", fix_ar: "المجلدات بـ mkdir مش touch." },
      { wrong: "mkdir src/config without -p", right: "mkdir -p src/config", fix_en: "Missing parent fails without -p.", fix_ar: "الأب الناقص يفشل من غير -p." },
      { wrong: "spaces unquoted", right: 'mkdir "My Files"', fix_en: "Quote names with spaces.", fix_ar: "ضع الاسم بين تنصيص لو فيه مسافة." }
    ],
    assignment: {
      en: [
        "Create a project directory with at least three subfolders and two empty files in distinct paths.",
        "Use mkdir -p once to create a nested path at least three levels deep.",
        "Prove the layout with ls -lah and find . -maxdepth 3."
      ],
      ar: [
        "أنشئ مجلد مشروع وفيه ثلاثة مجلدات فرعية على الأقل وملفين فارغين في مسارات مختلفة.",
        "استخدم mkdir -p مرة واحدة لمسار متداخل بعمق ثلاث مستويات على الأقل.",
        "أثبت الشكل بـ ls -lah و find . -maxdepth 3."
      ]
    }
  });

  /* ── Page 15 · cp mv rm ───────────────────────────────────────────── */
  kit(15, {
    topic: { en: "Copy, move, delete", ar: "نسخ ونقل وحذف" },
    blend: {
      en: "cp file/ cp -r dir; mv move vs rename; rm vs rm -i; verify with ls and tree — no Trash on Linux.",
      ar: "cp للملف و cp -r للمجلد؛ mv نقل أو إعادة تسمية؛ rm و rm -i؛ تحقق بـ ls و tree — مفيش سلة محذوفات."
    },
    lab: { l: "l4", s: "cpmv" },
    ready: [
      { cmd: "pwd", why_en: "Ops are cwd-sensitive.", why_ar: "العمليات تعتمد على cwd." },
      { cmd: "cp config/settings.conf backup/", why_en: "File copy — source and destination.", why_ar: "نسخ ملف — مصدر وهدف." },
      { cmd: "cp -r src backup/", why_en: "Directory copy needs -r.", why_ar: "نسخ مجلد يحتاج -r." },
      { cmd: "mv debug.log logs/", why_en: "Move into another folder.", why_ar: "نقل لمجلد تاني." },
      { cmd: "mv old_report.txt daily_report.txt", why_en: "Rename = mv within same directory.", why_ar: "إعادة التسمية = mv في نفس المجلد." },
      { cmd: "ls -l temporary.txt", why_en: "Inspect before destructive rm.", why_ar: "افحص قبل rm." },
      { cmd: "rm -i temporary.txt", why_en: "Interactive delete — slide habit.", why_ar: "حذف تفاعلي — عادة السلايد." },
      { cmd: "ls backup && ls logs", why_en: "Prove copy/move results.", why_ar: "أثبت نتيجة النسخ والنقل." },
      { cmd: "tree", why_en: "Whole-project snapshot after ops.", why_ar: "لقطة للمشروع بعد العمليات." }
    ],
    sequence: [
      { ar: "cp: المصدر باقي — نسخة في الهدف.", en: "cp: source remains — copy at dest." },
      { ar: "mv: اختفى من هنا وظهر هناك — أو اسمه اتغيّر.", en: "mv: gone here, appears there — or renamed." },
      { ar: "cp -r قبل ما تجرب مجلد — وإلا رسالة خطأ مألوفة.", en: "cp -r before folder copy — or familiar error." },
      { ar: "rm -i: اقرأ السؤال — مفيش استرجاع من سلة.", en: "rm -i: read prompt — no recycle bin." }
    ],
    methods: [
      { name_en: "GUI mapping", name_ar: "ربط بالواجهة", how_en: "Say Copy→cp, Cut→mv, F2→mv same dir.", how_ar: "قول نسخ→cp، قص→mv، F2→mv نفس المجلد." },
      { name_en: "Backup reflex", name_ar: "منعوخ النسخ", how_en: "Before rm, student must ls target path.", how_ar: "قبل rm لازم ls على الهدف." },
      { name_en: "-r checkpoint", name_ar: "بوابة -r", how_en: "Class response when copying folders: yell -r.", how_ar: "لما ننسخ مجلد الكل يقول -r." },
      { name_en: "Ticket replay", name_ar: "إعادة التذكرة", how_en: "Redo page 15 release ticket in lab stage tasks.", how_ar: "أعد تذكرة الإصدار في مهام المعمل." }
    ],
    traps: [
      { wrong: "cp folder dest", right: "cp -r folder dest", fix_en: "Omitting directory flag.", fix_ar: "نسيان -r للمجلد." },
      { wrong: "cp then expect move", right: "use mv", fix_en: "cp leaves original.", fix_ar: "cp يُبقي الأصل." },
      { wrong: "rm folder", right: "rm -r or rmdir empty", fix_en: "Directories need rm -r if non-empty.", fix_ar: "المجلد غير الفارغ يحتاج rm -r." }
    ],
    assignment: {
      en: [
        "Copy one file into a backup folder and confirm both copies exist.",
        "Rename one file with mv in the same directory.",
        "Move one file into another folder and remove one disposable file with rm -i."
      ],
      ar: [
        "انسخ ملفاً إلى مجلد نسخ احتياطي وتأكد من وجود النسختين.",
        "أعد تسمية ملف بـ mv داخل المجلد نفسه.",
        "انقل ملفاً إلى مجلد آخر واحذف ملفاً مؤقتاً بـ rm -i."
      ]
    }
  });

  /* ── Page 16 · read / head / tail / nano ──────────────────────────── */
  kit(16, {
    topic: { en: "Reading & editing files", ar: "قراءة وتحرير الملفات" },
    blend: {
      en: "cat whole file; head/tail slices; less for paging; nano save (^O) exit (^X); backup before edit; tail -f + append for live logs (slide mission).",
      ar: "cat للكل؛ head/tail لقطاع؛ less للتصفح؛ nano حفظ ^O وخروج ^X؛ نسخ احتياطي قبل التعديل؛ tail -f مع إلحاق للسجلات الحية."
    },
    lab: { l: "l4", s: "nano" },
    dual: { l: "l4", s: "headtail", note_en: "Demonstrate head/tail before nano in the same session.", note_ar: "اعرض head/tail قبل nano في نفس الحصة." },
    ready: [
      {
        cmd: 'lab=$(mktemp -d "$HOME/linux-reading-XXXXXX") && cd "$lab" && mkdir -p config logs backup && printf "%s\\n" "APP_ENV=development" "APP_PORT=3000" > config/settings.conf && printf "%s\\n" "[INFO] Application initialized" "[INFO] Configuration loaded" "[ERROR] Expected port 8000" > logs/app.log',
        why_en: "Isolated slide setup — safe fictional data.",
        why_ar: "إعداد السلايد المعزول — بيانات تعليمية آمنة."
      },
      { cmd: "cat config/settings.conf", why_en: "Full read before edit.", why_ar: "قراءة كاملة قبل التعديل." },
      { cmd: "head -n 2 logs/app.log", why_en: "Top of log — orientation.", why_ar: "أول السجل — توجيه." },
      { cmd: "tail -n 2 logs/app.log", why_en: "Recent lines — error near bottom.", why_ar: "آخر السطور — الخطأ قرب النهاية." },
      { cmd: "less logs/app.log", why_en: "Pager: q to quit (if less installed).", why_ar: "عارض صفحات: q للخروج." },
      { cmd: "cp config/settings.conf backup/", why_en: "Backup before nano — ticket step.", why_ar: "نسخ احتياطي قبل nano — خطوة التذكرة." },
      { cmd: "nano config/settings.conf", why_en: "Fix APP_PORT to match log expectation; ^O ^X.", why_ar: "صحّح APP_PORT؛ ^O للحفظ و ^X للخروج." },
      { cmd: "cat config/settings.conf", why_en: "Verify save on disk.", why_ar: "تحقق من الحفظ على القرص." },
      { cmd: 'echo "[INFO] New request received" >> logs/app.log', why_en: "Append simulates runtime log line.", why_ar: "إلحاق يحاكي سطر سجل جديد." },
      { cmd: "tail -n 3 logs/app.log", why_en: "Confirm append without re-cat entire file.", why_ar: "تأكد من الإلحاق من غير cat للملف كله." }
    ],
    sequence: [
      { ar: "اقرأ السجل من الأول والآخر — فين الخطأ؟", en: "Read log top and bottom — where's the error?" },
      { ar: "انسخ الاحتياطي قبل ما تفتح nano — قاعدة شركات.", en: "Backup before nano — company rule." },
      { ar: "عدّل قيمة واحدة بس؛ احفظ واخرج — cat يثبت.", en: "Change one value; save; cat proves." },
      { ar: "لو عندك وقت: tail -f في طرفية و echo في تانية.", en: "If time: tail -f in one terminal, echo in another." }
    ],
    methods: [
      { name_en: "Head/tail anchors", name_ar: "مرساة head/tail", how_en: "Memorize: head=start, tail=end, -n count.", how_ar: "احفظ: head بداية، tail نهاية، -n عدد." },
      { name_en: "nano muscle", name_ar: "عضلة nano", how_en: "Drill ^O Enter ^X until no looking at footer.", how_ar: "كرر ^O Enter ^X لحد ما من غير ما تبص على الشريط." },
      { name_en: "Cat last", name_ar: "cat في الآخر", how_en: "Never trust editor until cat confirms.", how_ar: "ما تصدقش المحرر لحد ما cat يأكد." },
      { name_en: "Two-terminal story", name_ar: "قصة طرفيتين", how_en: "Narrate producer (echo >>) and watcher (tail -f).", how_ar: "احكي منتج (echo >>) وراقب (tail -f)." }
    ],
    traps: [
      { wrong: "cat huge logs", right: "less or tail", fix_en: "Large files need paging.", fix_ar: "الملفات الكبيرة تحتاج less أو tail." },
      { wrong: "nano Ctrl+S", right: "^O Write Out", fix_en: "nano uses ^O not generic save.", fix_ar: "nano يحفظ بـ ^O مش Ctrl+S." },
      { wrong: "edit without backup", right: "cp to backup/", fix_en: "Slide ticket requires backup first.", fix_ar: "تذكرة السلايد تتطلب نسخاً احتياطياً أولاً." }
    ],
    assignment: {
      en: [
        "Create the slide reading lab (or use ~/projects) and display the first and last two lines of a log file.",
        "Back up a configuration file, edit one value in nano, and verify with cat.",
        "Append one log line with echo >> and show it with tail."
      ],
      ar: [
        "أنشئ معمل القراءة (أو استخدم ~/projects) واعرض أول سطرين وآخر سطرين من ملف سجل.",
        "احفظ نسخة احتياطية من ملف إعداد، عدّل قيمة واحدة في nano، وتحقق بـ cat.",
        "ألحق سطراً واحداً في السجل بـ echo >> واعرضه بـ tail."
      ]
    }
  });

  /* ── Page 19 · find + grep (+ which) ──────────────────────────────── */
  kit(19, {
    topic: { en: "Search with grep / find", ar: "البحث بـ grep و find" },
    blend: {
      en: "find = locate entries by name/type; grep = search text inside files; quote globs; grep -rn for project sweep; which/command -v for PATH binaries (not content).",
      ar: "find = أسماء وأنواع في الشجرة؛ grep = نص داخل الملفات؛ لفّ الـ globs بين تنصيص؛ grep -rn لمسح المشروع؛ which/command -v لأوامر الـ PATH مش المحتوى."
    },
    lab: { l: "l4", s: "grep" },
    dual: { l: "l4", s: "find", note_en: "Run find exercises in the same teach session.", note_ar: "نفّذ find في نفس حصة الشرح." },
    ready: [
      {
        cmd: 'lab=$(mktemp -d "$HOME/linux-search-XXXXXX") && cd "$lab" && mkdir -p src config logs data backup/logs && printf "%s\\n" "APP_PORT=8000" "def connect():" "    return True" > src/app.py && printf "%s\\n" "DB_HOST=localhost" "APP_PORT=8000" > config/settings.conf && printf "%s\\n" "[INFO] ready" "[ERROR] Database connection failed" > logs/app.log',
        why_en: "Slide search sandbox — matches practice block.",
        why_ar: "بيئة بحث السلايد — نفس كتلة التدريب."
      },
      { cmd: 'find . -type f -name "settings.conf"', why_en: "find file by exact name from ..", why_ar: "ابحث عن ملف بالاسم من ." },
      { cmd: 'find . -type f -name "*.py"', why_en: "Category search — quote the glob.", why_ar: "بحث فئة — التزم بتنصيص النمط." },
      { cmd: 'find . -type d -name "logs"', why_en: "Directories named logs (not *.log).", why_ar: "مجلدات اسمها logs." },
      { cmd: "grep -n ERROR logs/app.log", why_en: "Line numbers for errors in one file.", why_ar: "أرقام أسطر للأخطاء في ملف واحد." },
      { cmd: "grep -rn APP_PORT .", why_en: "Recurse tree for string.", why_ar: "ابحث نصاً في الشجرة كلها." },
      { cmd: 'grep -rn --include="*.py" "connect" .', why_en: "Limit grep to Python files.", why_ar: "قيّد grep على ملفات Python." },
      { cmd: "command -v python3", why_en: "Resolve executable on PATH.", why_ar: "اعثر على التنفيذي على PATH." },
      { cmd: "which git", why_en: "Classic which — may differ if missing.", why_ar: "which التقليدي — قد يختلف لو غير موجود." }
    ],
    sequence: [
      { ar: "سؤالين: الملف فين؟ (find) — النص فين؟ (grep)", en: "Two questions: where file? (find) — where text? (grep)" },
      { ar: "لازم تنصيص \"*.py\" — وإلا الشيل يفسر قبل find.", en: "Quote \"*.py\" or shell expands early." },
      { ar: "grep -rn على المشروع — زي تذكرة الشركة.", en: "grep -rn on project — company ticket." },
      { ar: "which مش بديل grep — بيدور على أمر مش محتوى.", en: "which is not grep — hunts commands not content." }
    ],
    methods: [
      { name_en: "Two-question drill", name_ar: "تدريب سؤالين", how_en: "Instructor says location vs content; students shout find or grep.", how_ar: "المحاضر يقول مكان ولا محتوى؛ الطلاب يقولوا find أو grep." },
      { name_en: "Quote the star", name_ar: "لفّ النجمة", how_en: "Physical air-quotes when typing globs.", how_ar: "إيماءة تنصيص لما تكتب globs." },
      { name_en: "Pipeline preview", name_ar: "مقدمة الأنابيب", how_en: "Tease: find … -exec grep (optional) — full pipes page 18.", how_ar: "لمح: find مع grep — الأنابيب في 18." },
      { name_en: "Pharmacy seed", name_ar: "بذرة الصيدلية", how_en: "In lab, ~/Pharmacy matches grep stage tasks.", how_ar: "في المعمل ~/Pharmacy يطابق مهام grep." }
    ],
    traps: [
      { wrong: "grep settings.conf", right: "find -name settings.conf", fix_en: "grep searches inside files not filenames on disk tree.", fix_ar: "grep داخل المحتوى مش أسماء الملفات في الشجرة." },
      { wrong: "find *.py unquoted", right: 'find . -name "*.py"', fix_en: "Shell glob expansion breaks find.", fix_ar: "توسعة الشيل تكسر find." },
      { wrong: "locate without updatedb", right: "find from .", fix_en: "Training machines use find from known root.", fix_ar: "في التدريب نستخدم find من جذر معروف." }
    ],
    assignment: {
      en: [
        "In your search lab directory, find all .py files and all directories named logs.",
        "Locate every line containing APP_PORT in the tree with line numbers.",
        "Explain one scenario for find and one for grep in a workplace ticket."
      ],
      ar: [
        "في مجلد معمل البحث: اعثر على كل ملفات .py وكل المجلدات المسماة logs.",
        "اعثر على كل سطر يحتوي APP_PORT في الشجرة مع أرقام الأسطر.",
        "اشرح سيناريواً واحداً لـ find وآخر لـ grep في تذكرة عمل."
      ]
    }
  });

  /* ── Page 20 · tar archives ───────────────────────────────────────── */
  kit(20, {
    topic: { en: "Archives & compression", ar: "الأرشفة والضغط" },
    blend: {
      en: "tar bundle (-c/-x/-t); -z gzip; -f archive name; -C extract dir; verify with -tzf and diff -r; optional zip parallel; never extract untrusted archives.",
      ar: "tar يجمّع (-c/-x/-t)； -z لـ gzip؛ -f اسم الأرشيف؛ -C مجلد الاستخراج؛ تحقق بـ -tzf و diff -r؛ zip اختياري؛ لا تفك أرشيفات غير موثوقة."
    },
    lab: { l: "l4", s: "tar" },
    ready: [
      {
        cmd: 'lab=$(mktemp -d "$HOME/linux-archive-XXXXXX") && cd "$lab" && mkdir -p company-project/{src,config,logs} && printf "%s\\n" \'print("Hello Linux")\' > company-project/src/app.py && printf "%s\\n" "APP_PORT=8000" > company-project/config/settings.conf && printf "%s\\n" "Application started" > company-project/logs/app.log',
        why_en: "Slide archive workspace — fictional project only.",
        why_ar: "مساحة أرشيف السلايد — مشروع تعليمي فقط."
      },
      { cmd: "tar -cf project.tar company-project/", why_en: "Create uncompressed archive.", why_ar: "أنشئ أرشيفاً من غير ضغط." },
      { cmd: "tar -czf project.tar.gz company-project/", why_en: "Create gzip-compressed archive.", why_ar: "أنشئ أرشيفاً مضغوطاً بـ gzip." },
      { cmd: "ls -lh project.tar project.tar.gz", why_en: "Compare sizes — why -z matters.", why_ar: "قارن الأحجام — ليه -z مهم." },
      { cmd: "tar -tzf project.tar.gz", why_en: "List contents without extracting.", why_ar: "اعرض المحتوى من غير فك." },
      { cmd: "mkdir restored", why_en: "Clean extract target.", why_ar: "مجلد نظيف للاستخراج." },
      { cmd: "tar -xzf project.tar.gz -C restored/", why_en: "Extract into restored/, not cwd clutter.", why_ar: "فك داخل restored/ مش في cwd." },
      { cmd: "diff -r company-project restored/company-project", why_en: "No output ≈ identical trees.", why_ar: "مفيش مخرج ≈ الشجرتين متطابقتين." },
      { cmd: "echo $?", why_en: "Exit 0 confirms diff success.", why_ar: "خروج 0 يؤكد نجاح diff." }
    ],
    sequence: [
      { ar: "ليه tar؟ — ملف واحد ينقل آلاف الملفات.", en: "Why tar? One file moves thousands." },
      { ar: "اقرأ الأحرف: c/create, z/gzip, f/file, t/list, x/extract.", en: "Read letters: c, z, f, t, x." },
      { ar: "-C restored/ — متحطّطش الملفات في cwd بالغلط.", en: "-C restored/ — don't litter cwd." },
      { ar: "diff -r و $? — دليل الاستعادة نجحت.", en: "diff -r and $? — proof restore worked." }
    ],
    methods: [
      { name_en: "Letter chant", name_ar: "هديل الحروف", how_en: "Class recites tar -czvf meaning before typing.", how_ar: "الكل يردد معنى tar -czvf قبل الكتابة." },
      { name_en: "Inspect before extract", name_ar: "اعرض قبل الفك", how_en: "Always -tzf before -xzf on unknown archives.", how_ar: "دائماً -tzf قبل -xzf لأرشيف مجهول." },
      { name_en: "Size compare", name_ar: "مقارنة الحجم", how_en: "ls -lh .tar vs .tar.gz side by side.", how_ar: "قارن .tar و .tar.gz بـ ls -lh." },
      { name_en: "Safety line", name_ar: "خط الأمان", how_en: "Repeat slide rule: no untrusted tarballs.", how_ar: "كرر قاعدة السلايد: مفيش فك لأرشيفات غير موثوقة." }
    ],
    traps: [
      { wrong: "tar -czf archive", right: "tar -czf archive.tar.gz dir/", fix_en: "-f needs filename; include target dir.", fix_ar: "-f يحتاج اسم ملف؛ ضف المجلد الهدف." },
      { wrong: "tar -xzf without -C", right: "tar -xzf a.tgz -C dir/", fix_en: "Extract can pollute cwd.", fix_ar: "الفك ممكن يلوّث cwd." },
      { wrong: "gzip alone for tree", right: "tar -czf", fix_en: "gzip compresses one file; tar bundles tree.", fix_ar: "gzip لملف واحد؛ tar يجمّع الشجرة." }
    ],
    assignment: {
      en: [
        "Create project.tar.gz from a small directory tree you built.",
        "List archive contents without extracting, then extract into a new empty folder.",
        "Verify restore with diff -r and report the exit status with echo $?."
      ],
      ar: [
        "أنشئ project.tar.gz من شجرة مجلدات صغيرة بناها الطالب.",
        "اعرض محتوى الأرشيف من غير فك، ثم فكّه في مجلد فارغ جديد.",
        "تحقق من الاستعادة بـ diff -r واذكر حالة الخروج بـ echo $?."
      ]
    }
  });
})();