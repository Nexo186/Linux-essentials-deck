/* Deep instructor teach-kits — deck pages 17 (I/O redirection) & 18 (pipes & chaining).
   Load after teach-kits/_schema.js. Pair with seed-redir-pipes.js + ?kit=17|18 in free lab. */
(function () {
  window.TEACH_KITS = window.TEACH_KITS || {};
  Object.assign(window.TEACH_KITS, {
    17: {
      page: 17,
      topic: {
        en: "Input, output & redirection",
        ar: "المدخلات والمخرجات وإعادة التوجيه"
      },
      blend: {
        en: "Every command speaks on three streams (stdin, stdout, stderr); redirection operators (> >> < 2> 2>&1) route those streams to the screen or to files so one script can build a report without changing the command itself.",
        ar: "كل أمر يتعامل مع ثلاثة مسارات (stdin وstdout وstderr)، ومعاملات إعادة التوجيه توجّه هذه المسارات إلى الشاشة أو إلى ملفات لتكوين تقرير دون تغيير جوهر الأمر."
      },
      lab: { free: true },
      student: {
        headline_ar: "التحكم في مسارات البيانات: من الشاشة إلى الملف",
        headline_en: "Controlling data flow: from the screen to files",
        summary_ar: "يُميّز الطالب بين stdin وstdout وstderr، ويستخدم > و>> و< لبناء ملف تقرير، ويعرف أن > لا يوجّه stderr تلقائياً.",
        summary_en: "Students distinguish stdin, stdout, and stderr; use >, >>, and < to build a report file; and know that > does not redirect stderr by default.",
        vocab: [
          { term: "stdin", ar: "المسار القياسي للإدخال (رقم 0)" },
          { term: "stdout", ar: "المسار القياسي للخرج العادي (رقم 1)" },
          { term: "stderr", ar: "مسار رسائل الخطأ (رقم 2)" },
          { term: ">", ar: "إعادة توجيه stdout إلى ملف (استبدال)" },
          { term: ">>", ar: "إضافة stdout إلى نهاية ملف" },
          { term: "<", ar: "قراءة stdin من ملف" }
        ]
      },
      ready: [
        {
          cmd: "mkdir -p ~/teach-p17/reports",
          why_ar: "تجهيز مساحة التدريب نفس هيكل مشروع الشرائح (reports/).",
          why_en: "Seed the same reports/ layout as the slide lab.",
          expect: "يُنشأ المجلد ~/teach-p17/reports دون رسالة خطأ."
        },
        {
          cmd: 'echo "SYSTEM REPORT" > ~/teach-p17/reports/system-report.txt',
          why_ar: "أول لبنة: > يخلّي stdout يروح للملف بدل الشاشة.",
          why_en: "Core demo: > sends stdout to a file instead of the terminal.",
          expect: "لا يظهر نص على الشاشة؛ الملف يحتوي سطر SYSTEM REPORT."
        },
        {
          cmd: "whoami >> ~/teach-p17/reports/system-report.txt",
          why_ar: ">> يضيف سطراً جديداً من دون مسح اللي قبله — بناء التقرير طبقة طبقة.",
          why_en: ">> appends another line — building the report layer by layer.",
          expect: "يُضاف اسم المستخدم (student) كسطر ثانٍ في الملف."
        },
        {
          cmd: "pwd >> ~/teach-p17/reports/system-report.txt",
          why_ar: "نفس الفكرة: أوامر مختلفة، نفس قناة الإخراج، ملف واحد.",
          why_en: "Same channel, different commands, one accumulating file.",
          expect: "يُضاف المسار الحالي (مثل /home/student) كسطر ثالث."
        },
        {
          cmd: "date >> ~/teach-p17/reports/system-report.txt",
          why_ar: "يثبت إن التقرير «على قيد التحديث» مش لقطة لحظية على الشاشة.",
          why_en: "Shows a report is persistent, not a fleeting screen snapshot.",
          expect: "يُضاف طابع زمني كسطر رابع."
        },
        {
          cmd: "ls ~/teach-p17/reports/nope",
          why_ar: "تعمّد الخطأ: stderr يطلع على الشاشة — مش مع > العادي.",
          why_en: "Deliberate failure: stderr stays on screen unless you use 2>.",
          expect: "رسالة No such file or directory على الشاشة؛ الملف لم يُمس."
        },
        {
          cmd: "cat ~/teach-p17/reports/system-report.txt",
          why_ar: "التحقق البصري: الطلاب يشوفوا «التقرير المتراكم».",
          why_en: "Visual proof of the assembled report.",
          expect: "أربعة أسطر على الأقل: العنوان، whoami، pwd، date."
        },
        {
          cmd: 'printf "alpha\\nbeta\\nalpha\\n" > ~/teach-p17/lines.txt',
          why_ar: "ملف صغير للإدخال — نجهز لـ <.",
          why_en: "Small input file for the < demo.",
          expect: "يُنشأ ~/teach-p17/lines.txt بثلاثة أسطر."
        },
        {
          cmd: "wc -l < ~/teach-p17/lines.txt",
          why_ar: "< يغذّي stdin من ملف؛ wc ما يحتاج اسم ملف كوسيط.",
          why_en: "< feeds stdin from a file; wc reads counts from stdin.",
          expect: "يظهر 3 (عدد الأسطر) على الشاشة."
        },
        {
          cmd: "cat ~/teach-p17/reports/system-report.txt | wc -l",
          why_ar: "جسر خفيف لصفحة 18: stdout يمر في pipe قبل ما نغوص في grep — ولسه بنستخدم ملف التقرير من > و>>.",
          why_en: "Light bridge to page 18: stdout through a pipe while the report file still came from > and >>.",
          expect: "رقم ≥ 4 (عدد أسطر التقرير)."
        }
      ],
      sequence: [
        "افتح المعمل الحر وقول: «مش هنكتب أوامر عشوائية — هنبني تقرير زي الشرائح.»",
        "ارسم بإيدك ثلاث أسهم: stdin أزرق، stdout أخضر، stderr أحمر — قبل أي أمر.",
        "نفّذ mkdir ثم echo > — وقف: «ليه الشاشة فضية؟ لأن stdout راح للملف.»",
        "whoami >> و pwd >> و date >> — «كل أمر بيضيف طبقة؛ مش بينسخ فوق بعض.»",
        "ls nope — «ده stderr؛ لو عملنا > بس الأخطاء لسه هتفضحنا على الشاشة.»",
        "cat التقرير — خلي طالب يقرأ بصوت عالٍ.",
        "wc -l < — «الملف بقى دخل للأمر، مش ملف كوسيط لـ wc.»",
        "اختم: اربط بمسار الشرائح DEV-017 (تقرير + سجل أخطاء).",
        "سؤال سريع: إيه الفرق بين > و >>؟"
      ],
      methods: [
        {
          name_ar: "تشبيه القنوات الثلاث",
          name_en: "Three-channel analogy",
          how_ar: "قارن الأمر بمايكروفون (stdin)، شاشة نجاح (stdout)، وجرس إنذار (stderr). إعادة التوجيه = توصيل كل قناة بكابل مختلف.",
          how_en: "Command = microphone (stdin), success screen (stdout), alarm (stderr). Redirection = plugging each cable elsewhere."
        },
        {
          name_ar: "التباين المتعمّد",
          name_en: "Deliberate contrast",
          how_ar: "نفّذ نفس ls مرتين: بدون إعادة توجيه ثم مع > — الطالب يشوف الفرق في مكان الظهور فقط.",
          how_en: "Run the same ls twice: plain then with > — only the destination changes."
        },
        {
          name_ar: "خطأ مُرتب",
          name_en: "Staged mistake",
          how_ar: "اعمل echo خطأ داخل ملف التقرير بـ > بدل 2> — اشرح ليه ملف التقرير «اتوسخ» بالأحمر.",
          how_en: "Redirect a failing command with > only — show how the report file gets polluted because stderr wasn’t separated."
        },
        {
          name_ar: "يعلّم زميله",
          name_en: "Student teach-back",
          how_ar: "اطلب من طالب يشرح لزميله: «لو عايز أضيف سطر للتقرير من غير ما امسحه؟» — لازم يقول >>.",
          how_en: "Ask a student to explain >> to a peer without notes."
        }
      ],
      traps: [
        {
          wrong: 'echo "title" > report.txt then echo "line2" > report.txt',
          right: 'echo "line2" >> report.txt',
          fix_ar: "الرمز > يستبدل محتوى الملف؛ استخدم >> للإضافة."
        },
        {
          wrong: "ls missing > report.txt  (expecting errors inside file)",
          right: "ls missing 2> errors.log  (on real Bash)",
          fix_ar: "> يوجّه stdout فقط؛ رسائل الخطأ تحتاج 2> أو 2>&1."
        },
        {
          wrong: "wc -l < missing.txt  (file absent)",
          right: "test -f file && wc -l < file",
          fix_ar: "تحقق من وجود ملف الإدخال قبل <."
        },
        {
          wrong: "cat report.txt > report.txt",
          right: "cat report.txt > report.tmp && mv report.tmp report.txt",
          fix_ar: "لا تعيد توجيه ملف إلى نفسه؛ قد تُفرغ الملف."
        }
      ],
      assignment: [
        {
          ar: "أنشئ مجلد ~/reports وأنشئ ملف system-report.txt يحتوي عنواناً واسم المستخدم والمسار الحالي باستخدام > و>>.",
          en: "Create ~/reports and a system-report.txt with a title, whoami, and pwd using > and >>."
        },
        {
          ar: "أضف طابعاً زمنياً بأمر date باستخدام >> دون مسح المحتوى السابق.",
          en: "Append a timestamp with date using >> without erasing prior content."
        },
        {
          ar: "أنشئ ملف notes-input.txt من ثلاثة أسطر، ثم احسب عدد الأسطر بـ wc -l مع إعادة توجيه الإدخال <.",
          en: "Create notes-input.txt with three lines, then count lines with wc -l and input redirection <."
        },
        {
          ar: "نفّذ أمراً يفشل (مسار غير موجود) واشرح كتابياً أين يظهر stderr ولِمَ لم يُحفظ في ملف التقرير عند استخدام > فقط.",
          en: "Run a failing command and explain in writing where stderr goes and why > alone does not capture it."
        },
        {
          ar: "(إثراء) على Bash الحقيقي: وجّه stderr لملف errors.log بـ 2> بينما تبني التقرير في stdout.",
          en: "(Bonus) On real Bash: send stderr to errors.log with 2> while building the report on stdout."
        }
      ]
    },
    18: {
      page: 18,
      topic: {
        en: "Pipes & command chaining",
        ar: "الأنابيب وربط الأوامر"
      },
      blend: {
        en: "The pipe | hands stdout of one command to stdin of the next; && and || chain commands by success or failure — together they turn raw logs into ranked, storable intelligence.",
        ar: "الرمز | ينقل stdout للأمر التالي كـ stdin، و&& و|| يربطان الأوامر بنجاح أو فشل التنفيذ — معاً يحوّلان السجلات الخام إلى تقرير مرتب قابل للحفظ."
      },
      lab: { free: true },
      student: {
        headline_ar: "من السجل الخام إلى التقرير: سلسلة أوامر واحدة",
        headline_en: "From raw log to report: one command chain",
        summary_ar: "يُطبّق الطالب | لربط الفلاتر (grep، sort، uniq -c)، ويفهم أن && يشترط النجاح و|| يعمل عند الفشل.",
        summary_en: "Students pipe filters (grep, sort, uniq -c); understand && requires success and || runs on failure.",
        vocab: [
          { term: "|", ar: "نقل stdout للأمر التالي كـ stdin" },
          { term: "&&", ar: "تنفيذ الأمر التالي عند نجاح السابق" },
          { term: "||", ar: "تنفيذ الأمر التالي عند فشل السابق" },
          { term: "pipeline", ar: "سلسلة أوامر متصلة بالأنابيب" }
        ]
      },
      ready: [
        {
          cmd: "cd ~/teach-p18",
          why_ar: "الدخول لمجلد البذرة (app.log جاهز) — شغّل seed-redir-pipes.js أو ?kit=18.",
          why_en: "Enter seeded demo folder with app.log (use seed file or ?kit=18).",
          expect: "موضع العمل ~/teach-p18."
        },
        {
          cmd: "ls | wc -l",
          why_ar: "أبسط pipe: عدّ عناصر المجلد من غير عدّ يدوي.",
          why_en: "Minimal pipe: count entries without manual counting.",
          expect: "رقم صحيح (عدد الملفات/المجلدات المرئية)."
        },
        {
          cmd: "grep ERROR app.log",
          why_ar: "مرحلة 1 من مهمة الشرائح: عزل سطور الخطأ.",
          why_en: "Slide mission step 1: isolate ERROR lines.",
          expect: "سبعة أسطر تحتوي ERROR (محتوى البذرة)."
        },
        {
          cmd: "grep ERROR app.log | sort",
          why_ar: "sort يُجهّز uniq — التكرار لازم يكون متجاوراً.",
          why_en: "sort prepares for uniq — duplicates must be adjacent.",
          expect: "أسطر ERROR مرتبة أبجدياً."
        },
        {
          cmd: "grep ERROR app.log | sort | uniq -c",
          why_ar: "عدّ التكرارات — قلب المشكلة من «سطور» إلى «تكرار».",
          why_en: "Count repeats — shift from lines to frequencies.",
          expect: "ثلاث مجموعات مع أعداد (3، 2، 2 تقريباً)."
        },
        {
          cmd: "grep ERROR app.log | sort | uniq -c | sort -nr",
          why_ar: "ترتيب تنازلي رقمي — أعلى خطأ يظهر أولاً.",
          why_en: "Numeric descending sort — top error first.",
          expect: "Database timeout في الأعلى بعدد 3."
        },
        {
          cmd: 'grep ERROR app.log | sort | uniq -c | sort -nr > error-report.txt',
          why_ar: "نفس السلسلة + حفظ — يربط الصفحة 17 بـ 18.",
          why_en: "Same pipeline persisted — bridges page 17 redirect with page 18.",
          expect: "يُنشأ error-report.txt؛ الشاشة هادئة."
        },
        {
          cmd: "cat error-report.txt",
          why_ar: "التحقق من التقرير — ربط بمهمة DEV-018.",
          why_en: "Verify deliverable matches slide ticket.",
          expect: "ثلاثة أسطر مرتبة؛ الأكثر تكراراً Database timeout."
        },
        {
          cmd: "mkdir -p release && cd release && pwd",
          why_ar: "&& = «كمل بس لو اللي قبلك نجح».",
          why_en: "&& = continue only if the previous command succeeded.",
          expect: "المسار ينتهي بـ .../teach-p18/release."
        },
        {
          cmd: 'cd ~/no-such-dir || echo "المجلد غير موجود"',
          why_ar: "|| = «جرب البديل لو فشل» — مسار آمن بدل رسالة مخيفة.",
          why_en: "|| = fallback when cd fails — friendly recovery.",
          expect: "رسالة bash error ثم سطر المجلد غير موجود."
        }
      ],
      sequence: [
        "قول: «الصفحة 17 كانت بتوجّه المخرج؛ دلوقتي بنوصّل المخرج بمدخل الأمر اللي بعده.»",
        "ls | wc -l — خليهم يتوقعوا الرقم قبل التنفيذ.",
        "افتح app.log بـ cat سطرين بس — «مين هيقرا 12 سطر بإيده؟»",
        "ابنِ الـ pipeline خطوة خطوة: grep، زود sort، زود uniq -c — متستعجلش السلسلة الكاملة.",
        "sort -nr — «بقينا بنرتّب بالأرقام مش بالحروف.»",
        "وجّه لملف بـ > — «ده تقرير تسلّمه، مش نص على الشاشة.»",
        "&&: mkdir && cd — لو mkdir فشل cd ميتنفذش.",
        "||: cd فاشل ثم echo — «خطة بديلة منطقية.»",
        "اختتم بسؤال: ليه uniq بعد sort؟"
      ],
      methods: [
        {
          name_ar: "محطة حافلة البيانات",
          name_en: "Data bus stops",
          how_ar: "ارسم دوائر: cat → grep → sort → uniq؛ كل محطة «بتعدّل» البيانات والـ pipe هو الطريق.",
          how_en: "Draw stations along a bus route; each command transforms data; | is the road."
        },
        {
          name_ar: "بناء تدريجي",
          name_en: "Incremental build",
          how_ar: "لا تعرض السلسلة الكاملة أولاً؛ أضف قطعة واحدة كل مرة وشغّل — الطالب يشوف تأثير كل مرحلة.",
          how_en: "Add one pipe segment at a time and run — students see each stage’s effect."
        },
        {
          name_ar: "&& مقابل ||",
          name_en: "&& vs ||",
          how_ar: "مثال mkdir فاشل: شغّل && و|| جنب بعض وقارن هل cd اتنفّذ ولا لأ.",
          how_en: "Side-by-side failing mkdir: compare whether cd runs under && vs ||."
        },
        {
          name_ar: "تسليم التقرير",
          name_en: "Report handoff",
          how_ar: "اطلب من طالب يحدد «أخطر خطأ» من error-report.txt ويقول إيه الأمر في السلسلة اللي قرر الترتيب.",
          how_en: "Student names the top error and which sort stage ranked it."
        }
      ],
      traps: [
        {
          wrong: "grep ERROR app.log | uniq -c  (no sort)",
          right: "grep ERROR app.log | sort | uniq -c",
          fix_ar: "uniq يحذف التكرار المتجاور فقط؛ رتّب قبل uniq."
        },
        {
          wrong: "grep ERROR app.log > error-report.txt | sort",
          right: "grep ERROR app.log | sort | uniq -c | sort -nr > error-report.txt",
          fix_ar: "إعادة التوجيه > تُطبَّق على نهاية السلسلة، ليس في منتصف الـ pipe."
        },
        {
          wrong: "cd nowhere && echo ok",
          right: 'cd nowhere || echo "fallback"',
          fix_ar: "&& يتوقف عند الفشل؛ استخدم || للمسار البديل."
        },
        {
          wrong: "cat app.log grep ERROR",
          right: 'grep ERROR app.log',
          fix_ar: "لا تضع أوامر متتالية بدون | أو && أو ; — shell لا «يمرّر» الملف تلقائياً."
        }
      ],
      assignment: [
        {
          ar: "من مجلد ~/teach-p18 (أو مجلد أنشأته)، ابنِ سلسلة grep → sort → uniq -c → sort -nr وتعرض أعلى ثلاث رسائل خطأ.",
          en: "From ~/teach-p18 (or your own folder), build grep → sort → uniq -c → sort -nr and show the top three errors."
        },
        {
          ar: "احفظ ناتج السلسلة في error-report.txt ثم اعرضه بـ cat.",
          en: "Save the pipeline output to error-report.txt and display it with cat."
        },
        {
          ar: "اكتب سطراً واحداً يستخدم ls وwc -l لعدّ ملفات مجلد تعمل فيه.",
          en: "Write one line using ls piped to wc -l to count files in a working directory."
        },
        {
          ar: "نفّذ mkdir ثم cd بـ &&، ثم كرر بمجلد غير موجود واشرح لماذا لم يُنفَّذ cd.",
          en: "Use mkdir && cd successfully, then repeat with a bad name and explain why cd was skipped."
        },
        {
          ar: "استخدم || لطباعة رسالة ودية عند فشل cd إلى مسار غير موجود.",
          en: "Use || to print a friendly message when cd to a missing path fails."
        }
      ]
    }
  });
})();