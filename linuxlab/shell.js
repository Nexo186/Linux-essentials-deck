/* Linux Lab · the shell: reads a command line, runs it on the VFS, and describes every part of it for the explain panel.
   Error messages are bash's real English text; the explain panel explains them in Arabic (docs.js).
   Commands that ask for input (sudo, passwd, su) return res.interact: the lab collects the answers and calls done(). */
(function () {
  const V = window.VFS, DOCS = window.DOCS, ERR_AR = window.ERR_AR;
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const pad = (s, n, left) => { s = String(s); return left ? s.padStart(n) : s.padEnd(n); };
  const stamp = t => { const d = new Date(t); return `${MON[d.getMonth()]} ${pad(d.getDate(), 2, 1)} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };
  const human = b => b < 1024 ? b + "" : b < 1048576 ? (b / 1024).toFixed(1).replace(/\.0$/, "") + "K" : b < 1073741824 ? (b / 1048576).toFixed(1).replace(/\.0$/, "") + "M" : (b / 1073741824).toFixed(1).replace(/\.0$/, "") + "G";
  const lines = t => { t = String(t || ""); return t === "" ? [] : t.replace(/\n$/, "").split("\n"); };

  const state = { cwd: V.HOME, oldpwd: V.HOME, history: [], user: "student", stack: [], sudoOk: false, follow: null };
  const ENV = { SHELL: "/bin/bash", PATH: "/usr/bin:/bin", HOSTNAME: "linux-lab", LANG: "en_US.UTF-8" };
  Object.defineProperty(ENV, "PWD", { get: () => state.cwd, enumerable: true });
  Object.defineProperty(ENV, "USER", { get: () => state.user, enumerable: true });
  Object.defineProperty(ENV, "HOME", { get: () => (V.user(state.user) || {}).home || V.HOME, enumerable: true });

  /* ---------- tokenizer ---------- */
  function tokenize(line) {
    const out = []; let i = 0, cur = null;
    const push = () => { if (cur) { out.push(cur); cur = null; } };
    while (i < line.length) {
      const c = line[i];
      if (c === " " || c === "\t") { push(); i++; continue; }
      if (c === "#" && !cur) break;
      if (c === "|" && line[i + 1] === "|") { push(); out.push({ op: "||" }); i += 2; continue; }
      if (c === "&" && line[i + 1] === "&") { push(); out.push({ op: "&&" }); i += 2; continue; }
      if (c === ">" && line[i + 1] === ">") { push(); out.push({ op: ">>" }); i += 2; continue; }
      if (c === ">" || c === "|" || c === ";" || c === "<") { push(); out.push({ op: c }); i++; continue; }
      cur = cur || { v: "", raw: "", quoted: false };
      if (c === '"' || c === "'") {
        const end = line.indexOf(c, i + 1);
        if (end < 0) return { error: "unterminated" };
        let s = line.slice(i + 1, end);
        if (c === '"') s = s.replace(/\$(\w+)/g, (m, k) => ENV[k] ?? "");
        cur.v += s; cur.raw += line.slice(i, end + 1); cur.quoted = true; i = end + 1; continue;
      }
      if (c === "\\" && i + 1 < line.length) { cur.v += line[i + 1]; cur.raw += c + line[i + 1]; cur.quoted = true; i += 2; continue; }
      if (c === "$") {
        const m = /^\$(\w+)/.exec(line.slice(i));
        if (m) { cur.v += ENV[m[1]] ?? ""; cur.raw += m[0]; cur.var = m[1]; i += m[0].length; continue; }
      }
      if (c === "~" && !cur.v && (line[i + 1] === undefined || line[i + 1] === "/" || line[i + 1] === " ")) { cur.v += ENV.HOME; cur.raw += c; i++; continue; }
      cur.v += c; cur.raw += c; i++;
    }
    push();
    return out;
  }

  /* split -la into -l -a; options that take a value (-n 5, -s /bin/bash, -g grp, -G grp, -name x, -type f) keep it */
  const TAKES = { head: ["-n"], tail: ["-n"], useradd: ["-s", "-g", "-G"], usermod: ["-G", "-g", "-s"], tar: ["-f"], gpasswd: ["-d", "-a"] };
  function parseArgs(words, doc, name) {
    const flags = new Set(), args = [], vals = {}; let end = false;
    if (name === "find") {   /* find has its own word-style options */
      for (let i = 0; i < words.length; i++) {
        const w = words[i].v;
        if (w === "-name" || w === "-iname" || w === "-type") { vals[w.slice(1)] = words[i + 1] && words[i + 1].v; i++; }
        else if (w === "-delete") flags.add("-delete");
        else if (w.startsWith("-")) return { bad: w.slice(1) };
        else args.push(words[i]);
      }
      return { flags, args, vals };
    }
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      if (!end && w.v === "--") { end = true; continue; }
      if (name === "chmod" && /^[ugoa]*[+\-=][rwx]*$/.test(w.v) && !args.length) { args.push(w); continue; }
      if (!end && !w.quoted && w.v.length > 1 && w.v[0] === "-" && !(name === "cd" && w.v === "-") && !(name === "su" && w.v === "-")) {
        if (w.v.startsWith("--")) { flags.add(w.v); continue; }
        if (/^-\d+$/.test(w.v) && (name === "head" || name === "tail")) { vals.n = w.v.slice(1); continue; }
        const chars = w.v.slice(1).split("");
        for (let k = 0; k < chars.length; k++) {
          const f = "-" + chars[k];
          if (doc && doc.opts && !(f in doc.opts)) return { bad: chars[k] };
          flags.add(f);
          if ((TAKES[name] || []).includes(f) && k === chars.length - 1) { vals[f] = words[i + 1] && words[i + 1].v; i++; }
        }
        continue;
      }
      if (name === "su" && w.v === "-") { flags.add("-"); continue; }
      args.push(w);
    }
    return { flags, args, vals };
  }

  /* ---------- describing a command line for the explain panel ---------- */
  function describeArg(name, w, idx, total) {
    const v = w.v, doc = DOCS[name] || {};
    if (doc.args && w.raw in doc.args) return doc.args[w.raw];
    if (name === "echo") return w.var ? `المتغير $${w.var} وقيمته «${v}»` : "النص المطلوب طباعته";
    if (name === "man" || name === "which" || name === "sudo") return "اسم الأمر";
    if (name === "grep" && idx === 0) return "النص المطلوب البحث عنه (pattern)";
    if (name === "chmod" && idx === 0) return /^\d+$/.test(v) ? `الصلاحيات بالطريقة الرقمية: ${v.split("").map((d, i) => ["المالك", "المجموعة", "الآخرون"][i] + " " + V.fromNum(d)).join("، ")}` : "الصلاحيات بالطريقة الرمزية: u المالك، g المجموعة، o الآخرون، + إضافة، - حذف";
    if (["useradd", "userdel", "passwd", "groups", "id", "su"].includes(name)) return "اسم المستخدم";
    if (name === "usermod" || name === "gpasswd") return "اسم المستخدم";
    if (name === "groupadd" || name === "groupdel") return "اسم المجموعة";
    if (name === "getent") return idx === 0 ? "قاعدة البيانات: group أو passwd" : "الاسم";
    if (name === "chown" && idx === 0) return "المالك الجديد (والمجموعة بعد :)";
    if ((name === "head" || name === "tail") && /^\d+$/.test(v)) return "عدد السطور";
    const kind = w.raw.startsWith("/") ? "مسار مطلق (Absolute) يبدأ من الجذر /" : w.raw.startsWith("~") ? "مسار يبدأ من المجلد الرئيسي (~)" : v === ".." ? "المجلد الأب" : v === "." ? "المجلد الحالي" : v.includes("/") ? "مسار نسبي (Relative) يبدأ من المجلد الحالي" : "اسم نسبي إلى المجلد الحالي";
    let role = "";
    if ((name === "cp" || name === "mv" || name === "diff") && total > 1) role = name === "diff" ? (idx === 0 ? "الملف الأول (<)" : "الملف الثاني (>)") : idx === total - 1 ? "الهدف (الوجهة)" : "المصدر";
    if (name === "tar" && idx === 0) role = "الملفات والمجلدات";
    const full = V.abs(v, state.cwd);
    return (role ? role + " · " : "") + kind + (full !== v ? ` ← ${full}` : "");
  }
  const OPS = { "|": "Pipe: خرج الأمر السابق يصبح دخلاً للأمر التالي", ">": "تحويل الخرج إلى ملف (يستبدل المحتوى السابق)", ">>": "تحويل الخرج إلى نهاية الملف (إضافة)", "&&": "نفّذ الأمر التالي إذا نجح السابق", ";": "نفّذ الأمر التالي في كل الأحوال", "||": "نفّذ الأمر التالي إذا فشل السابق", "<": "أخذ الدخل من ملف" };
  function anatomy(line) {
    const toks = tokenize(line);
    if (toks.error) return [];
    const parts = []; let cmd = null, words = [], expectFile = false;
    const flush = () => {
      if (!cmd) return;
      const name = cmd.v, doc = DOCS[name];
      parts.push({ k: "cmd", t: cmd.raw, d: doc ? `${doc.full !== name ? doc.full + " · " : ""}${doc.ar}` : (/^\.?\//.test(name) ? "تشغيل ملف سكربت (يحتاج صلاحية x)" : "أمر غير معروف في المعمل") });
      const pa = parseArgs(words, null, name);
      const argWords = pa.args || [];
      for (let i = 0; i < words.length; i++) {
        const w = words[i];
        if (argWords.includes(w)) { parts.push({ k: "arg", t: w.raw, d: describeArg(name, w, argWords.indexOf(w), argWords.length) }); continue; }
        if (name === "find" && /^-(name|iname|type)$/.test(w.v)) { parts.push({ k: "opt", t: w.raw, d: w.v === "-type" ? "-type: النوع (f ملف، d مجلد)" : w.v + ": البحث بالاسم" }); if (words[i + 1]) { parts.push({ k: "arg", t: words[i + 1].raw, d: w.v === "-type" ? (words[i + 1].v === "d" ? "مجلدات" : "ملفات") : "الاسم أو النمط (* تعني أي حروف)" }); i++; } continue; }
        if (name === "find" && w.v === "-delete") { parts.push({ k: "opt", t: w.raw, d: "-delete: حذف كل النتائج" }); continue; }
        if (name === "su" && w.v === "-") { parts.push({ k: "opt", t: "-", d: "تسجيل دخول كامل والانتقال إلى المجلد الرئيسي للمستخدم" }); continue; }
        const fl = w.v.startsWith("--") ? [w.v] : w.v.slice(1).split("").map(c => "-" + c);
        parts.push({ k: "opt", t: w.raw, d: fl.map(f => (doc && doc.opts && doc.opts[f]) ? `${f}: ${doc.opts[f]}` : `${f}: option`).join(" · ") });
        const last = fl[fl.length - 1];
        if ((TAKES[name] || []).includes(last) && words[i + 1]) { parts.push({ k: "arg", t: words[i + 1].raw, d: { "-n": "عدد السطور", "-s": "مسار الـ Shell", "-g": "اسم المجموعة الأساسية", "-G": "اسم المجموعة", "-f": "اسم ملف الأرشيف", "-d": "اسم المستخدم", "-a": "اسم المستخدم" }[last] }); i++; }
      }
      cmd = null; words = [];
    };
    toks.forEach(t => {
      if (t.op) { flush(); parts.push({ k: "op", t: t.op, d: OPS[t.op] }); expectFile = t.op === ">" || t.op === ">>" || t.op === "<"; return; }
      if (expectFile) { parts.push({ k: "arg", t: t.raw, d: "اسم الملف ← " + V.abs(t.v, state.cwd) }); expectFile = false; return; }
      if (!cmd) cmd = t;
      else if (cmd.v === "sudo" && !words.length) { flush(); cmd = t; }
      else words.push(t);
    });
    flush();
    return parts;
  }

  /* ---------- helpers for commands ---------- */
  function pathMsg(name, code, path) {
    const q = `'${path}'`, m = V.MSG[code] || code;
    if (name === "ls" && code === "ENOENT") return `cannot access ${q}: ${m}`;
    if (name === "ls" && code === "EACCES") return `cannot open directory ${q}: ${m}`;
    if (name === "mkdir") return `cannot create directory ${q}: ${m}`;
    if (name === "touch") return `cannot touch ${q}: ${m}`;
    if (name === "rm" && code === "EISDIR") return `cannot remove ${q}: Is a directory`;
    if (name === "rm") return `cannot remove ${q}: ${m}`;
    if (name === "rmdir") return `failed to remove ${q}: ${m}`;
    if (name === "cp" && code === "EISDIR") return `-r not specified; omitting directory ${q}`;
    if (name === "cp" || name === "mv") return code === "ENOENT" ? `cannot stat ${q}: ${m}` : `cannot ${name === "cp" ? "copy" : "move"} ${q}: ${m}`;
    if (name === "chmod") return code === "EPERM" ? `changing permissions of ${q}: ${m}` : code === "EINVAL" ? `invalid mode: ${q}` : `cannot access ${q}: ${m}`;
    return `${path}: ${m}`;
  }
  const fail = (ctx, code, path) => { ctx.err(`${ctx.name}: ${pathMsg(ctx.name, code, path)}`); ctx.code = code; return 1; };
  const guard = (ctx, path, fn) => { try { return fn(); } catch (e) { if (e instanceof V.FsError) { fail(ctx, e.code, path); return null; } throw e; } };
  const missing = (ctx, what) => { ctx.err(`${ctx.name}: missing ${what}\nTry '${ctx.name} --help' for more information.`); ctx.code = "MISSING"; return 1; };
  const needRoot = (ctx, msg) => { if (V.USER === "root") return false; ctx.err(msg || `${ctx.name}: Permission denied.\n${ctx.name}: cannot lock /etc/passwd; try again later.`); ctx.code = "NEEDROOT"; return true; };
  const readArg = (ctx, a) => guard(ctx, a.v, () => V.read(a.v, state.cwd));
  const kindCls = n => n.type === "dir" ? "t-dir" : /x/.test(n.mode) ? "t-exe" : /\.(png|jpe?g|gif)$/i.test(n.name) ? "t-img" : /\.(iso|zip|tar|gz|rar)$/i.test(n.name) ? "t-arc" : "";
  function lsLong(n, h) {
    const sz = V.size(n);
    const kids = n.type === "dir" ? Object.values(n.kids || {}).filter(k => k.type === "dir").length + 2 : 1;
    return `${n.type === "dir" ? "d" : "-"}${n.mode} ${pad(kids, 2, 1)} ${pad(n.owner, 8)} ${pad(n.group || n.owner, 8)} ${pad(h ? human(sz) : sz, h ? 5 : 7, 1)} ${stamp(n.mtime)} `;
  }

  /* normal diff output: 0a1, 2,3c3, 4d3 with < and > lines */
  function diffLines(a, b) {
    const n = a.length, m = b.length, L = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const hunks = []; let i = 0, j = 0;
    while (i < n || j < m) {
      if (i < n && j < m && a[i] === b[j]) { i++; j++; continue; }
      const si = i, sj = j;
      while ((i < n || j < m) && !(i < n && j < m && a[i] === b[j])) { if (j >= m || (i < n && L[i + 1][j] >= L[i][j + 1])) i++; else j++; }
      hunks.push({ si, ei: i, sj, ej: j });
    }
    const r = (s, e) => e - s === 1 ? `${s + 1}` : `${s + 1},${e}`;
    return hunks.map(h => {
      const del = h.ei > h.si, add = h.ej > h.sj;
      const head = del && add ? `${r(h.si, h.ei)}c${r(h.sj, h.ej)}` : add ? `${h.si}a${r(h.sj, h.ej)}` : `${r(h.si, h.ei)}d${h.sj}`;
      return { head, del: a.slice(h.si, h.ei), add: b.slice(h.sj, h.ej) };
    });
  }

  /* ---------- the commands ---------- */
  const CMDS = {
    pwd(ctx) { ctx.out(state.cwd + "\n"); ctx.did(`موضعك الحالي هو ${state.cwd}`); ctx.fx("pwd"); },
    whoami(ctx) { ctx.out(V.USER + "\n"); ctx.did(V.USER === "root" ? "تعمل الآن بصلاحيات root لأنك استخدمت sudo" : "تعمل باسم المستخدم " + V.USER); },
    hostname(ctx) { ctx.out("linux-lab\n"); },
    date(ctx) {
      const d = new Date(), f = ctx.args[0] && ctx.args[0].v;
      if (f && f.startsWith("+")) {
        const z = n => String(n).padStart(2, "0");
        const map = { Y: d.getFullYear(), m: z(d.getMonth() + 1), d: z(d.getDate()), H: z(d.getHours()), M: z(d.getMinutes()), S: z(d.getSeconds()), F: `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`, T: d.toTimeString().slice(0, 8), "%": "%" };
        ctx.out(f.slice(1).replace(/%([YmdHMSFT%])/g, (m, k) => map[k]) + "\n"); return;
      }
      ctx.out(`${DAYS[d.getDay()]} ${MON[d.getMonth()]} ${pad(d.getDate(), 2, 1)} ${d.toTimeString().slice(0, 8)} EET ${d.getFullYear()}\n`);
    },
    /* the hardware of the lab machine (fixed values, like a small Ubuntu virtual machine) */
    lscpu(ctx) { ctx.out("Architecture:            x86_64\nCPU op-mode(s):          32-bit, 64-bit\nCPU(s):                  4\nModel name:              Intel(R) Core(TM) i5-10210U CPU @ 1.60GHz\nThread(s) per core:      2\nCore(s) per socket:      2\nCPU max MHz:             4200.0000\n"); ctx.did("ظهرت معلومات المعالج (CPU)"); },
    free(ctx) { ctx.out(ctx.flags.has("-h") ? "               total        used        free      shared  buff/cache   available\nMem:           7.7Gi       2.1Gi       3.9Gi       180Mi       1.7Gi       5.3Gi\nSwap:          2.0Gi          0B       2.0Gi\n" : "               total        used        free      shared  buff/cache   available\nMem:         8048216     2201640     4090212      184320     1756364     5552908\nSwap:        2097148           0     2097148\n"); ctx.did("ظهرت مساحة الذاكرة الرئيسية (RAM)"); },
    df(ctx) { ctx.out(ctx.flags.has("-h") ? "Filesystem      Size  Used Avail Use% Mounted on\n/dev/sda2        49G   14G   33G  30% /\ntmpfs           3.9G     0  3.9G   0% /dev/shm\n" : "Filesystem     1K-blocks     Used Available Use% Mounted on\n/dev/sda2       51290592 14680064  34000000  30% /\ntmpfs            4024108        0   4024108   0% /dev/shm\n"); ctx.did("ظهرت مساحة القرص الصلب (Hard drive)"); },
    lsmod(ctx) { ctx.out("Module                  Size  Used by\nsnd_hda_intel          61440  2\nusbhid                 77824  0\nhid_generic            12288  0\npsmouse                217088  0\ni915                  4214784  3\nuvcvideo              139264  0\nusblp                  28672  0\n"); ctx.did("ظهرت الـ Modules: تعريفات الأجهزة (الصوت والفأرة وكارت الشاشة والكاميرا والطابعة)"); },
    uname(ctx) { ctx.out(ctx.flags.has("-a") ? "Linux linux-lab 6.8.0-45-generic #45-Ubuntu SMP PREEMPT_DYNAMIC x86_64 x86_64 x86_64 GNU/Linux\n" : ctx.flags.has("-r") ? "6.8.0-45-generic\n" : "Linux\n"); ctx.did("ظهر اسم النواة (Kernel) وإصدارها"); },
    clear(ctx) { ctx.clear = true; },
    cal(ctx) {
      const d = new Date(), y = d.getFullYear(), m = d.getMonth();
      const title = `${["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][m]} ${y}`;
      let s = pad("", Math.floor((20 - title.length) / 2)) + title + "\nSu Mo Tu We Th Fr Sa\n";
      const first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate();
      let row = "   ".repeat(first);
      for (let i = 1; i <= days; i++) { row += pad(i, 2, 1) + " "; if ((first + i) % 7 === 0) { s += row.trimEnd() + "\n"; row = ""; } }
      if (row) s += row.trimEnd() + "\n";
      ctx.out(s);
    },
    history(ctx) { state.history.forEach((h, i) => ctx.out(pad(i + 1, 5, 1) + "  " + h + "\n")); },
    echo(ctx) { let t = ctx.args.map(a => a.v).join(" "); if (ctx.flags.has("-e")) t = t.replace(/\\n/g, "\n").replace(/\\t/g, "\t"); ctx.out(t + (ctx.flags.has("-n") ? "" : "\n")); },
    which(ctx) { ctx.args.forEach(a => { if (CMDS[a.v] && !["cd", "history", "exit", "help", "ll"].includes(a.v)) ctx.out("/usr/bin/" + a.v + "\n"); }); },
    help(ctx) {
      ctx.out("Linux Lab — available commands:\n\n", "t-head");
      Object.keys(DOCS).sort().forEach(k => { ctx.out(pad(k, 10), "t-cmd"); ctx.out(DOCS[k].ar + "\n"); });
      ctx.out("\nType 'man <command>' for details.\n", "t-dim");
    },
    man(ctx) {
      if (!ctx.args.length) { ctx.out("What manual page do you want?\nFor example, try 'man ls'.\n"); return 1; }
      const k = ctx.args[0].v, d = DOCS[k];
      if (!d) { ctx.err(`No manual entry for ${k}`); ctx.code = "NOTFOUND"; return 1; }
      ctx.out(`${k.toUpperCase()}(1)${pad("", 24)}User Commands\n\n`, "t-head");
      ctx.out("NAME\n", "t-head"); ctx.out(`       ${k} - ${d.full}\n       ${d.ar}\n\n`);
      ctx.out("SYNOPSIS\n", "t-head"); ctx.out(`       ${d.syntax}\n\n`);
      ctx.out("DESCRIPTION\n", "t-head"); ctx.out(`       ${d.what}\n\n`);
      if (d.opts) { ctx.out("OPTIONS\n", "t-head"); Object.entries(d.opts).forEach(([o, t]) => { ctx.out(`       ${o}`, "t-cmd"); ctx.out(`   ${t}\n`); }); ctx.out("\n"); }
      if (d.ex) { ctx.out("EXAMPLES\n", "t-head"); d.ex.forEach(([c, t]) => { ctx.out(`       $ ${c}`, "t-cmd"); ctx.out(t ? `   # ${t}\n` : "\n", "t-dim"); }); }
      if (!ctx.piped) ctx.pager = "man " + k;
    },
    cd(ctx) {
      let to = ctx.args[0] ? ctx.args[0].v : ENV.HOME;
      if (ctx.args.length > 1) { ctx.err("bash: cd: too many arguments"); return 1; }
      if (to === "-") { to = state.oldpwd; ctx.out(to + "\n"); }
      const n = V.get(to, state.cwd);
      if (!n) { ctx.err(`bash: cd: ${to}: No such file or directory`); ctx.code = "ENOENT"; return 1; }
      if (n.type !== "dir") { ctx.err(`bash: cd: ${to}: Not a directory`); ctx.code = "ENOTDIR"; return 1; }
      if (!V.canExec(n)) { ctx.err(`bash: cd: ${to}: Permission denied`); ctx.code = "EACCES"; return 1; }
      const from = state.cwd;
      state.oldpwd = from; state.cwd = V.abs(to, from);
      ctx.did(from === state.cwd ? "بقيت في المجلد نفسه" : `انتقلت من ${from} إلى ${state.cwd}`);
      ctx.fx("cd", state.cwd, from);
    },
    ls(ctx) {
      const all = ctx.flags.has("-a"), long = ctx.flags.has("-l"), h = ctx.flags.has("-h"), one = ctx.flags.has("-1") || ctx.piped;
      const targets = ctx.args.length ? ctx.args.map(a => a.v) : ["."];
      let rc = 0; const shown = [];
      const sortList = l => { if (ctx.flags.has("-t")) l = l.slice().sort((a, b) => b.mtime - a.mtime); return ctx.flags.has("-r") ? l.slice().reverse() : l; };
      const one1 = (t, header) => {
        const n = V.get(t, state.cwd);
        if (!n) { rc = fail(ctx, "ENOENT", t); return; }
        const asDir = n.type === "dir" && !ctx.flags.has("-d");
        if (asDir && !V.canRead(n)) { rc = fail(ctx, "EACCES", t); return; }
        let items = asDir ? sortList(V.list(t, state.cwd, all)) : [Object.assign({}, n, { name: t })];
        if (header) ctx.out(`${header}:\n`);
        if (all && asDir) items = [Object.assign({}, n, { name: "." }), Object.assign({}, V.get(t + "/..", state.cwd) || n, { name: ".." })].concat(items);
        if (long) {
          if (asDir) ctx.out(`total ${items.length * 4}\n`);
          items.forEach(k => { ctx.out(lsLong(k, h)); ctx.out(k.name, kindCls(k)); ctx.out("\n"); });
        } else if (items.length) items.forEach((k, i) => { ctx.out(k.name, kindCls(k)); ctx.out(one ? "\n" : i < items.length - 1 ? "  " : "\n"); });
        if (asDir) shown.push(V.abs(t, state.cwd)); else shown.push(V.abs(t, state.cwd));
        if (ctx.flags.has("-R") && asDir) items.filter(k => k.type === "dir" && k.name !== "." && k.name !== "..").forEach(k => { ctx.out("\n"); one1(t.replace(/\/$/, "") + "/" + k.name, t.replace(/\/$/, "") + "/" + k.name); });
      };
      targets.forEach((t, i) => { if (i) ctx.out("\n"); one1(t, targets.length > 1 || ctx.flags.has("-R") ? t : null); });
      if (!rc) ctx.did(long ? "ظهرت تفاصيل كل عنصر: النوع والصلاحيات، وعدد الروابط، والمالك، والمجموعة، والحجم، والتاريخ، والاسم" : "ظهرت أسماء المحتويات" + (all ? " بما فيها المخفية" : ""));
      ctx.fx("ls", shown, all);
      return rc;
    },
    ll(ctx) { ctx.flags.add("-l"); return CMDS.ls(ctx); },
    tree(ctx) {
      const root = ctx.args[0] ? ctx.args[0].v : ".";
      const n = V.get(root, state.cwd);
      if (!n || n.type !== "dir") { ctx.out(`${root}  [error opening dir]\n`); return 1; }
      let dirs = 0, files = 0;
      ctx.out(root + "\n", "t-dir");
      const go = (path, pre) => {
        const kids = V.list(path, state.cwd, ctx.flags.has("-a")).filter(k => !ctx.flags.has("-d") || k.type === "dir");
        kids.forEach((k, i) => {
          const last = i === kids.length - 1;
          ctx.out(pre + (last ? "└── " : "├── ")); ctx.out(k.name + "\n", kindCls(k));
          if (k.type === "dir") { dirs++; if (V.canRead(k)) go(path + "/" + k.name, pre + (last ? "    " : "│   ")); } else files++;
        });
      };
      go(root, "");
      ctx.out(`\n${dirs} directories${ctx.flags.has("-d") ? "" : `, ${files} files`}\n`);
    },
    mkdir(ctx) {
      if (!ctx.args.length) return missing(ctx, "operand");
      let rc = 0;
      ctx.args.forEach(a => {
        const made = guard(ctx, a.v, () => V.mkdir(a.v, state.cwd, { p: ctx.flags.has("-p") }));
        if (!made) { rc = 1; return; }
        if (ctx.flags.has("-v")) made.forEach(m => ctx.out(`mkdir: created directory '${m}'\n`));
        ctx.did(`أُنشئ المجلد «${a.v}»`);
      });
      return rc;
    },
    rmdir(ctx) {
      if (!ctx.args.length) return missing(ctx, "operand");
      let rc = 0;
      ctx.args.forEach(a => { if (guard(ctx, a.v, () => (V.remove(a.v, state.cwd, { r: true, dirOnly: true }), 1)) == null) rc = 1; else ctx.did(`حُذف المجلد الفارغ «${a.v}»`); });
      return rc;
    },
    touch(ctx) {
      if (!ctx.args.length) return missing(ctx, "file operand");
      let rc = 0;
      ctx.args.forEach(a => { const r = guard(ctx, a.v, () => V.touch(a.v, state.cwd)); if (r == null) rc = 1; else ctx.did(r ? `أُنشئ الملف الفارغ «${a.v}»` : `الملف «${a.v}» موجود، فتحدّث وقت تعديله فقط`); });
      return rc;
    },
    rm(ctx) {
      if (!ctx.args.length) return missing(ctx, "operand");
      const r = ctx.flags.has("-r") || ctx.flags.has("-R"), f = ctx.flags.has("-f");
      let rc = 0;
      ctx.args.forEach(a => {
        if (V.abs(a.v, state.cwd) === "/") { ctx.err("rm: it is dangerous to operate recursively on '/'\nrm: use --no-preserve-root to override this failsafe"); rc = 1; return; }
        if (f && !V.exists(a.v, state.cwd)) return;
        if (guard(ctx, a.v, () => (V.remove(a.v, state.cwd, { r }), 1)) == null) rc = 1;
        else { if (ctx.flags.has("-v")) ctx.out(`removed '${a.v}'\n`); ctx.did(`حُذف «${a.v}» نهائياً`); }
      });
      return rc;
    },
    cp(ctx) {
      if (ctx.args.length < 2) return missing(ctx, ctx.args.length ? `destination file operand after '${ctx.args[0].v}'` : "file operand");
      const dst = ctx.args[ctx.args.length - 1].v, srcs = ctx.args.slice(0, -1);
      if (srcs.length > 1 && !V.isDir(dst, state.cwd)) { ctx.err(`cp: target '${dst}': Not a directory`); ctx.code = "ENOTDIR"; return 1; }
      let rc = 0;
      srcs.forEach(s => {
        const to = guard(ctx, s.v, () => V.copy(s.v, dst, state.cwd, { r: ctx.flags.has("-r") || ctx.flags.has("-R") }));
        if (!to) { rc = 1; return; }
        if (ctx.flags.has("-v")) ctx.out(`'${s.v}' -> '${to}'\n`);
        ctx.did(`نُسخ «${s.v}» إلى ${to}`);
      });
      return rc;
    },
    mv(ctx) {
      if (ctx.args.length < 2) return missing(ctx, ctx.args.length ? `destination file operand after '${ctx.args[0].v}'` : "file operand");
      const dst = ctx.args[ctx.args.length - 1].v, srcs = ctx.args.slice(0, -1);
      if (srcs.length > 1 && !V.isDir(dst, state.cwd)) { ctx.err(`mv: target '${dst}': Not a directory`); ctx.code = "ENOTDIR"; return 1; }
      let rc = 0;
      srcs.forEach(s => {
        const rename = !V.isDir(dst, state.cwd) && V.abs(dst, state.cwd).replace(/\/[^/]*$/, "") === V.abs(s.v, state.cwd).replace(/\/[^/]*$/, "");
        const to = guard(ctx, s.v, () => V.move(s.v, dst, state.cwd));
        if (!to) { rc = 1; return; }
        if (ctx.flags.has("-v")) ctx.out(`renamed '${s.v}' -> '${to}'\n`);
        ctx.did(rename ? `أُعيدت تسمية «${s.v}» إلى «${to.split("/").pop()}»` : `نُقل «${s.v}» إلى ${to}`);
      });
      return rc;
    },
    cat(ctx) {
      if (!ctx.args.length) { ctx.out(ctx.stdin || ""); return; }
      let rc = 0, n = 1;
      ctx.args.forEach(a => {
        const t = readArg(ctx, a);
        if (t == null) { rc = 1; return; }
        ctx.out(ctx.flags.has("-n") ? lines(t).map(l => pad(n++, 6, 1) + "\t" + l).join("\n") + "\n" : t);
        ctx.fx("open", V.abs(a.v, state.cwd));
      });
      if (!rc) ctx.did("ظهر محتوى الملف");
      return rc;
    },
    open(ctx) {
      if (!ctx.args.length) return missing(ctx, "file operand");
      const a = ctx.args[0], n = V.get(a.v, state.cwd);
      if (!n) { ctx.err(`open: ${a.v}: No such file or directory`); ctx.code = "ENOENT"; return 1; }
      if (n.type === "dir") { ctx.fx("browse", V.abs(a.v, state.cwd)); ctx.did("فُتح المجلد في مدير الملفات"); return; }
      ctx.fx("open", V.abs(a.v, state.cwd)); ctx.did("فُتح الملف في محرر النصوص الرسومي");
    },
    head(ctx) { return headTail(ctx, true); },
    tail(ctx) {
      if (ctx.flags.has("-f")) {
        const a = ctx.args[0]; if (!a) return missing(ctx, "file operand");
        const t = readArg(ctx, a); if (t == null) return 1;
        const n = parseInt(ctx.vals["-n"] ?? 10, 10);
        ctx.out(lines(t).slice(-n).join("\n") + (t ? "\n" : ""));
        state.follow = { path: V.abs(a.v, state.cwd), len: t.length };
        ctx.follow = state.follow.path;
        ctx.did("الملف تحت المتابعة: أي سطر يُضاف إليه سيظهر هنا فوراً. أوقف المتابعة بـ Ctrl+C");
        return;
      }
      return headTail(ctx, false);
    },
    wc(ctx) {
      const one = (t, name) => {
        const l = (t.match(/\n/g) || []).length, w = (t.match(/\S+/g) || []).length, c = new TextEncoder().encode(t).length;
        const f = ctx.flags; const sel = f.size ? [f.has("-l") && l, f.has("-w") && w, f.has("-c") && c].filter(x => x !== false) : [l, w, c];
        ctx.out(sel.map(x => pad(x, sel.length > 1 ? 3 : 1, 1)).join(" ") + (name ? " " + name : "") + "\n");
      };
      if (!ctx.args.length) { one(ctx.stdin || "", ""); return; }
      let rc = 0;
      ctx.args.forEach(a => { const t = readArg(ctx, a); if (t == null) rc = 1; else one(t, a.v); });
      return rc;
    },
    grep(ctx) {
      if (!ctx.args.length) { ctx.err("Usage: grep [OPTION]... PATTERNS [FILE]..."); ctx.code = "MISSING"; return 2; }
      const pat = ctx.args[0].v, files = ctx.args.slice(1), quiet = ctx.flags.has("-q");
      const esc = t => t.replace(/[.+^${}()|[\]\\?*]/g, "\\$&");
      let src;
      if (ctx.flags.has("-E")) src = pat;
      else { const a0 = pat.startsWith("^"), a1 = pat.length > 1 && pat.endsWith("$") && !pat.endsWith("\\$"); src = (a0 ? "^" : "") + esc(pat.slice(a0 ? 1 : 0, a1 ? -1 : undefined)) + (a1 ? "$" : ""); }
      let re;
      try { re = new RegExp(src, ctx.flags.has("-i") ? "i" : ""); } catch (e) { ctx.err("grep: Unmatched ( or \\("); ctx.code = "BADOPT"; return 2; }
      const hl = new RegExp(src.replace(/^\^/, "").replace(/\$$/, "").replace(/(^|[^\\])\((?!\?)/g, "$1(?:") || "(?!)", re.flags);
      let found = 0;
      const scan = (t, name) => {
        let c = 0;
        lines(t).forEach((line, i) => {
          if (re.test(line) === ctx.flags.has("-v")) return;
          c++; found++;
          if (ctx.flags.has("-c") || quiet) return;
          if (name) ctx.out(name + ":", "t-arc");
          if (ctx.flags.has("-n")) ctx.out((i + 1) + ":", "t-exe");
          if (ctx.flags.has("-v")) { ctx.out(line + "\n"); return; }
          line.split(new RegExp("(" + hl.source + ")", hl.flags + "g")).forEach((p, j) => ctx.out(p, j % 2 && p ? "t-hit" : ""));
          ctx.out("\n");
        });
        if (ctx.flags.has("-c") && !quiet) ctx.out((name ? name + ":" : "") + c + "\n");
      };
      if (!files.length) scan(ctx.stdin || "", "");
      files.forEach(f => { const t = readArg(ctx, f); if (t != null) scan(t, files.length > 1 ? f.v : ""); });
      ctx.did(found ? `عدد السطور المطابقة لـ «${pat}»: ${found}` : `لا توجد سطور تحتوي «${pat}»`);
      return found ? 0 : 1;
    },
    sort(ctx) {
      let t = ctx.stdin || "";
      if (ctx.args.length) { const parts = []; for (const a of ctx.args) { const x = readArg(ctx, a); if (x == null) return 1; parts.push(x); } t = parts.join(""); }
      let l = lines(t);
      l = ctx.flags.has("-n") ? l.sort((a, b) => parseFloat(a) - parseFloat(b) || a.localeCompare(b)) : l.sort((a, b) => a.localeCompare(b, "en", { sensitivity: "variant" }));
      if (ctx.flags.has("-r")) l.reverse();
      if (ctx.flags.has("-u")) l = l.filter((x, i) => i === 0 || x !== l[i - 1]);
      ctx.out(l.length ? l.join("\n") + "\n" : "");
      ctx.did(`رُتبت السطور ${ctx.flags.has("-r") ? "تنازلياً" : "تصاعدياً"}${ctx.flags.has("-u") ? " مع حذف المكرر" : ""}. الملف نفسه لم يتغير`);
    },
    uniq(ctx) {
      let t = ctx.stdin || "";
      if (ctx.args.length) { t = readArg(ctx, ctx.args[0]); if (t == null) return 1; }
      const out = [];
      lines(t).forEach(x => { if (out.length && out[out.length - 1][0] === x) out[out.length - 1][1]++; else out.push([x, 1]); });
      const sel = ctx.flags.has("-d") ? out.filter(o => o[1] > 1) : out;
      ctx.out(sel.map(([x, c]) => ctx.flags.has("-c") ? pad(c, 7, 1) + " " + x : x).join("\n") + (sel.length ? "\n" : ""));
      ctx.did("حُذفت السطور المتكررة المتجاورة فقط");
      if (ctx.args[1]) { try { V.write(ctx.args[1].v, state.cwd, sel.map(o => o[0]).join("\n") + "\n"); } catch (e) {} }
    },
    diff(ctx) {
      if (ctx.args.length < 2) return missing(ctx, `operand after '${ctx.args[0] ? ctx.args[0].v : "diff"}'`);
      const a = readArg(ctx, ctx.args[0]), b = readArg(ctx, ctx.args[1]);
      if (a == null || b == null) return 2;
      const hs = diffLines(lines(a), lines(b));
      hs.forEach(h => {
        ctx.out(h.head + "\n", "t-cmd");
        h.del.forEach(x => ctx.out("< " + x + "\n", "t-err"));
        if (h.del.length && h.add.length) ctx.out("---\n");
        h.add.forEach(x => ctx.out("> " + x + "\n", "t-exe"));
      });
      ctx.did(hs.length ? `عدد مواضع الاختلاف: ${hs.length}. السطر الذي يبدأ بـ < من الملف الأول، والذي يبدأ بـ > من الملف الثاني` : "الملفان متطابقان، لذلك لم يظهر أي ناتج");
      return hs.length ? 1 : 0;
    },
    find(ctx) {
      const start = ctx.args[0] ? ctx.args[0].v : ".";
      const n0 = V.get(start, state.cwd);
      if (!n0) { ctx.err(`find: '${start}': No such file or directory`); ctx.code = "ENOENT"; return 1; }
      const pat = ctx.vals.name || ctx.vals.iname, type = ctx.vals.type;
      const re = pat ? new RegExp("^" + pat.replace(/[.+^${}()|\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".") + "$", ctx.vals.iname ? "i" : "") : null;
      const hits = [];
      const walk = (n, shownPath, absPath) => {
        const okName = !re || re.test(n.name || "/"), okType = !type || (type === "d" ? n.type === "dir" : n.type === "file");
        if (okName && okType) hits.push([shownPath, absPath, n]);
        if (n.type === "dir" && V.canRead(n)) Object.values(n.kids).sort((x, y) => x.name.localeCompare(y.name)).forEach(k => walk(k, shownPath.replace(/\/$/, "") + "/" + k.name, absPath.replace(/\/$/, "") + "/" + k.name));
        else if (n.type === "dir") ctx.err(`find: '${shownPath}': Permission denied`);
      };
      walk(Object.assign({}, n0, { name: start === "." ? "." : n0.name }), start, V.abs(start, state.cwd));
      if (ctx.flags.has("-delete")) {
        hits.slice().reverse().forEach(([s, p]) => { try { V.remove(p, "/", { r: true }); } catch (e) {} });
        ctx.did(`حُذفت النتائج (${hits.length})`);
      } else hits.forEach(([s, , n]) => { ctx.out(s + "\n", n.type === "dir" ? "t-dir" : ""); });
      if (!ctx.flags.has("-delete")) ctx.did(hits.length ? `عدد النتائج: ${hits.length}` : "لا توجد نتائج");
      ctx.fx("found", hits.map(h => h[1]));
    },
    tar(ctx) {
      const f = ctx.vals["-f"], c = ctx.flags.has("-c"), x = ctx.flags.has("-x"), t = ctx.flags.has("-t"), v = ctx.flags.has("-v");
      if (!f) { ctx.err("tar: Refusing to read archive contents from terminal (missing -f option?)"); ctx.code = "MISSING"; return 2; }
      if (c) {
        if (!ctx.args.length) { ctx.err("tar: Cowardly refusing to create an empty archive"); ctx.code = "MISSING"; return 2; }
        const items = []; const names = [];
        for (const a of ctx.args) {
          const n = V.get(a.v, state.cwd);
          if (!n) { ctx.err(`tar: ${a.v}: Cannot stat: No such file or directory`); ctx.code = "ENOENT"; continue; }
          items.push(Object.assign(JSON.parse(JSON.stringify(n)), { name: a.v }));
          const walk = (k, p) => { names.push(p + (k.type === "dir" ? "/" : "")); if (k.type === "dir") Object.values(k.kids).forEach(z => walk(z, p + "/" + z.name)); };
          walk(n, a.v);
        }
        try { V.write(f, state.cwd, "TARv1" + JSON.stringify(items)); } catch (e) { return fail(ctx, e.code, f); }
        if (v) ctx.out(names.join("\n") + "\n");
        ctx.did(`أُنشئ الأرشيف «${f}» ، وعدد عناصره ${names.length}`);
        return;
      }
      const raw = guard(ctx, f, () => V.read(f, state.cwd));
      if (raw == null) return 2;
      if (!raw.startsWith("TARv1")) { ctx.err("tar: This does not look like a tar archive"); return 2; }
      const items = JSON.parse(raw.slice(5)), names = [];
      const walk = (k, p) => { names.push(p + (k.type === "dir" ? "/" : "")); if (k.type === "dir") Object.values(k.kids).forEach(z => walk(z, p + "/" + z.name)); };
      items.forEach(it => walk(it, it.name));
      if (t) { ctx.out(names.join("\n") + "\n"); return; }
      if (x) {
        const plant = (k, p) => { if (k.type === "dir") { try { V.mkdir(p, state.cwd, { p: true }); } catch (e) {} Object.values(k.kids).forEach(z => plant(z, p + "/" + z.name)); } else { try { V.write(p, state.cwd, k.content || ""); } catch (e) {} } };
        items.forEach(it => plant(it, it.name));
        if (v) ctx.out(names.join("\n") + "\n");
        ctx.did(`استُخرجت محتويات «${f}» (${names.length} عنصر)، وبقي ملف الأرشيف كما هو`);
        return;
      }
      ctx.err("tar: You must specify one of the '-Acdtrux' options"); return 2;
    },
    file(ctx) {
      ctx.args.forEach(a => {
        const n = V.get(a.v, state.cwd), c = n && (n.content || "");
        ctx.out(`${a.v}: ${!n ? "cannot open (No such file or directory)" : n.type === "dir" ? "directory" : n.exec ? "ELF 64-bit LSB executable, x86-64" : /^TARv1/.test(c) ? "POSIX tar archive" : /\.png$/.test(n.name) ? "PNG image data, 256 x 256, 8-bit/color RGBA" : /\.pdf$/.test(n.name) ? "PDF document, version 1.7" : /\.iso$/.test(n.name) ? "ISO 9660 CD-ROM filesystem data" : /^#!/.test(c) ? "Bourne-Again shell script, ASCII text executable" : !c.length ? "empty" : /[^\x00-\x7f]/.test(c) ? "Unicode text, UTF-8 text" : "ASCII text"}\n`);
      });
    },
    stat(ctx) {
      if (!ctx.args.length) return missing(ctx, "operand");
      ctx.args.forEach(a => {
        const n = V.get(a.v, state.cwd);
        if (!n) { ctx.err(`stat: cannot statx '${a.v}': No such file or directory`); ctx.code = "ENOENT"; return; }
        const d = new Date(n.mtime).toISOString().replace("T", " ").slice(0, 19);
        const uid = (V.user(n.owner) || { uid: 0 }).uid, gid = (V.group(n.group) || { gid: 0 }).gid;
        ctx.out(`  File: ${a.v}\n  Size: ${V.size(n)}\t\tBlocks: 8          IO Block: 4096   ${n.type === "dir" ? "directory" : "regular file"}\nAccess: (0${V.toNum(n.mode)}/${n.type === "dir" ? "d" : "-"}${n.mode})  Uid: (${pad(uid, 4, 1)}/${pad(n.owner, 8, 1)})   Gid: (${pad(gid, 4, 1)}/${pad(n.group, 8, 1)})\nModify: ${d}\n`);
        ctx.fx("select", V.abs(a.v, state.cwd));
      });
    },
    nano(ctx) {
      if (!ctx.args.length) return missing(ctx, "file name");
      const p = V.abs(ctx.args[0].v, state.cwd), n = V.get(p);
      if (n && n.type === "dir") { ctx.err(`nano: ${ctx.args[0].v}: Is a directory`); ctx.code = "EISDIR"; return 1; }
      if (n && !V.canRead(n)) { ctx.err(`nano: ${ctx.args[0].v}: Permission denied`); ctx.code = "EACCES"; return 1; }
      ctx.editor = { path: p, readonly: !!n && !V.canWrite(n) };
    },
    sudo(ctx) {
      if (!ctx.args.length) { ctx.err("usage: sudo command"); ctx.code = "MISSING"; return 1; }
      const u = V.user(state.user);
      if (state.user !== "root" && !(u && (u.admin || V.groupsOf(state.user).includes("sudo")))) { ctx.err(`${state.user} is not in the sudoers file.`); ctx.code = "EPERM"; return 1; }
      const inner = ctx.rawArgs.join(" ");
      if (!state.sudoOk && state.user !== "root") {
        let tries = 0;
        ctx.interact = { kind: "sudo", steps: [{ label: `[sudo] password for ${state.user}: `, secret: true }],
          done: ([pw]) => {
            if (pw === (u && u.pass)) { state.sudoOk = true; return run("sudo " + inner, "cli", { noHist: true }); }
            if (++tries >= 3) return { end: "sudo: 3 incorrect password attempts" };
            return { retry: "Sorry, try again." };
          } };
        return 1;
      }
      V.setUser("root");
      try { return runPipeline(tokenize(inner), ctx.res); } finally { V.setUser(state.user); ctx.did("نُفذ الأمر بصلاحيات root"); }
    },
    su(ctx) {
      const name = ctx.args[0] ? ctx.args[0].v : "root";
      const u = V.user(name);
      if (!u) { ctx.err(`su: user ${name} does not exist or the user entry does not contain all the required fields`); ctx.code = "NOUSER"; return 1; }
      const login = ctx.flags.has("-") || ctx.flags.has("-l");
      const enter = () => {
        state.stack.push({ user: state.user, cwd: state.cwd, sudoOk: state.sudoOk });
        state.user = name; V.setUser(name); state.sudoOk = false;
        if (login) { state.oldpwd = state.cwd; state.cwd = V.isDir(u.home) ? u.home : "/"; }
        return makeRes("su " + name, { did: [`سُجّل الدخول باسم ${name}. اكتب exit للعودة`], cmds: ["su"], login: name });
      };
      if (V.USER === "root") { ctx.res.after = enter; return; }
      ctx.interact = { kind: "su", steps: [{ label: "Password: ", secret: true }],
        done: ([pw]) => (u.pass && pw === u.pass) ? enter() : { end: "su: Authentication failure", code: "AUTH" } };
      return 1;
    },
    exit(ctx) {
      const prev = state.stack.pop();
      if (!prev) { ctx.clear = true; ctx.did("أُغلقت الجلسة وفُتحت جلسة جديدة"); return; }
      ctx.out("logout\n");
      state.user = prev.user; state.cwd = prev.cwd; state.sudoOk = prev.sudoOk; V.setUser(prev.user);
      ctx.did(`عدت إلى المستخدم ${prev.user}`); ctx.fx("cd", state.cwd);
    },
    useradd(ctx) {
      if (!ctx.args.length) { ctx.err("Usage: useradd [options] LOGIN"); ctx.code = "MISSING"; return 2; }
      if (needRoot(ctx)) return 1;
      const name = ctx.args[0].v;
      if (V.user(name)) { ctx.err(`useradd: user '${name}' already exists`); ctx.code = "EEXIST"; return 9; }
      const g = ctx.vals["-g"];
      if (g && !V.group(g)) { ctx.err(`useradd: group '${g}' does not exist`); ctx.code = "NOGROUP"; return 6; }
      V.addUser(name, { home: ctx.flags.has("-m"), shell: ctx.vals["-s"], group: g });
      ctx.did(`أُنشئ المستخدم ${name}` + (ctx.flags.has("-m") ? ` مع مجلده الرئيسي /home/${name}` : " دون مجلد رئيسي (تأكد بـ ls /home)") + (g ? ` ومجموعته الأساسية ${g}` : ""));
      ctx.fx("accounts");
    },
    userdel(ctx) {
      if (!ctx.args.length) { ctx.err("Usage: userdel [options] LOGIN"); ctx.code = "MISSING"; return 2; }
      if (needRoot(ctx)) return 1;
      const name = ctx.args[0].v;
      if (!V.user(name)) { ctx.err(`userdel: user '${name}' does not exist`); ctx.code = "NOUSER"; return 6; }
      if (name === "student" || name === "root") { ctx.err(`userdel: user ${name} is currently used by process 1`); return 8; }
      V.delUser(name, ctx.flags.has("-r"));
      ctx.did(`حُذف المستخدم ${name}` + (ctx.flags.has("-r") ? " ومجلده الرئيسي" : "، وبقي مجلده في /home"));
      ctx.fx("accounts");
    },
    usermod(ctx) {
      if (!ctx.args.length) { ctx.err("Usage: usermod [options] LOGIN"); ctx.code = "MISSING"; return 2; }
      if (needRoot(ctx)) return 1;
      const name = ctx.args[0].v, g = ctx.vals["-G"] || ctx.vals["-g"], sh = ctx.vals["-s"];
      if (!V.user(name)) { ctx.err(`usermod: user '${name}' does not exist`); ctx.code = "NOUSER"; return 6; }
      if (!g && !sh) { ctx.err("usermod: no options"); ctx.code = "MISSING"; return 2; }
      if (sh) { V.user(name).shell = sh; ctx.did(`الـ Shell بتاع ${name} بقى ${sh} (شوفه في آخر سطره في /etc/passwd)`); ctx.fx("accounts"); if (!g) return; }
      for (const one of g.split(",")) if (!V.group(one)) { ctx.err(`usermod: group '${one}' does not exist`); ctx.code = "NOGROUP"; return 6; }
      if (ctx.vals["-G"] && !ctx.flags.has("-a")) V.groupsOf(name).slice(1).forEach(x => V.leaveGroup(name, x));
      g.split(",").forEach(one => V.joinGroup(name, one));
      ctx.did(`أُضيف ${name} إلى المجموعة ${g}` + (ctx.vals["-G"] && !ctx.flags.has("-a") ? " (وبدون ‎-a حُذف من مجموعاته الإضافية الأخرى!)" : ""));
      ctx.fx("accounts");
    },
    passwd(ctx) {
      const name = ctx.args[0] ? ctx.args[0].v : state.user;
      if (name !== state.user && needRoot(ctx, "passwd: You may not view or modify password information for " + name + ".")) return 1;
      if (!V.user(name)) { ctx.err(`passwd: user '${name}' does not exist`); ctx.code = "NOUSER"; return 1; }
      ctx.interact = { kind: "passwd", steps: [{ label: "New password: ", secret: true }, { label: "Retype new password: ", secret: true }],
        done: ([a, b]) => {
          if (!a) return { end: "No password has been supplied.\npasswd: Authentication token manipulation error\npasswd: password unchanged" };
          if (a !== b) return { end: "Sorry, passwords do not match.\npasswd: Authentication token manipulation error\npasswd: password unchanged" };
          V.setPass(name, a);
          return makeRes("passwd " + name, { segs: [{ t: "passwd: password updated successfully\n", c: "" }], did: [`عُيّنت كلمة مرور للمستخدم ${name}`], cmds: ["passwd"] });
        } };
      return 1;
    },
    groupadd(ctx) {
      if (!ctx.args.length) { ctx.err("Usage: groupadd [options] GROUP"); ctx.code = "MISSING"; return 2; }
      if (needRoot(ctx, "groupadd: Permission denied.\ngroupadd: cannot lock /etc/group; try again later.")) return 1;
      const g = ctx.args[0].v;
      if (V.group(g)) { ctx.err(`groupadd: group '${g}' already exists`); ctx.code = "EEXIST"; return 9; }
      V.addGroup(g); ctx.did(`أُنشئت المجموعة ${g} (تأكد بـ cat /etc/group)`); ctx.fx("accounts");
    },
    groupdel(ctx) {
      if (!ctx.args.length) { ctx.err("Usage: groupdel [options] GROUP"); ctx.code = "MISSING"; return 2; }
      if (needRoot(ctx, "groupdel: Permission denied.\ngroupdel: cannot lock /etc/group; try again later.")) return 1;
      const g = ctx.args[0].v;
      if (!V.group(g)) { ctx.err(`groupdel: group '${g}' does not exist`); ctx.code = "NOGROUP"; return 6; }
      V.delGroup(g); ctx.did(`حُذفت المجموعة ${g}`); ctx.fx("accounts");
    },
    groups(ctx) {
      const names = ctx.args.length ? ctx.args.map(a => a.v) : [state.user];
      let rc = 0;
      names.forEach(n => { if (!V.user(n)) { ctx.err(`groups: '${n}': no such user`); ctx.code = "NOUSER"; rc = 1; return; } ctx.out((ctx.args.length ? n + " : " : "") + V.groupsOf(n).join(" ") + "\n"); });
      return rc;
    },
    id(ctx) {
      const n = ctx.args[0] ? ctx.args[0].v : state.user, u = V.user(n);
      if (!u) { ctx.err(`id: '${n}': no such user`); ctx.code = "NOUSER"; return 1; }
      const gs = V.groupsOf(n).map(g => `${(V.group(g) || { gid: "?" }).gid}(${g})`);
      ctx.out(`uid=${u.uid}(${n}) gid=${gs[0]} groups=${gs.join(",")}\n`);
    },
    gpasswd(ctx) {
      if (needRoot(ctx, "gpasswd: Permission denied.")) return 1;
      const d = ctx.vals["-d"], a = ctx.vals["-a"], g = ctx.args[0] && ctx.args[0].v;
      if (!(d || a) || !g) { ctx.err("Usage: gpasswd [option] GROUP"); ctx.code = "MISSING"; return 2; }
      if (!V.group(g)) { ctx.err(`gpasswd: group '${g}' does not exist in /etc/group`); ctx.code = "NOGROUP"; return 3; }
      const user = d || a;
      if (!V.user(user)) { ctx.err(`gpasswd: user '${user}' does not exist`); ctx.code = "NOUSER"; return 3; }
      if (d) { if (!V.group(g).members.includes(user)) { ctx.err(`gpasswd: user '${user}' is not a member of '${g}'`); return 3; } V.leaveGroup(user, g); ctx.out(`Removing user ${user} from group ${g}\n`); ctx.did(`حُذف ${user} من المجموعة ${g}، والحساب نفسه باقٍ`); }
      else { V.joinGroup(user, g); ctx.out(`Adding user ${user} to group ${g}\n`); }
      ctx.fx("accounts");
    },
    chpasswd(ctx) {
      if (needRoot(ctx, "chpasswd: Permission denied.")) return 1;
      let rc = 0;
      lines(ctx.stdin || "").forEach((l, i) => {
        const k = l.indexOf(":"), name = k > 0 ? l.slice(0, k) : "";
        if (!name) { ctx.err(`chpasswd: line ${i + 1}: missing new password`); rc = 1; return; }
        if (!V.user(name)) { ctx.err(`chpasswd: line ${i + 1}: user '${name}' does not exist`); rc = 1; return; }
        V.setPass(name, l.slice(k + 1)); ctx.did(`عُيّنت كلمة مرور للمستخدم ${name}`);
      });
      ctx.fx("accounts");
      return rc;
    },
    getent(ctx) {
      const db = ctx.args[0] && ctx.args[0].v, key = ctx.args[1] && ctx.args[1].v;
      if (db !== "group" && db !== "passwd") { ctx.err(`Unknown database: ${db || ""}`); ctx.code = "EINVAL"; return 1; }
      const l = lines(V.genText(db)).filter(x => !key || x.split(":")[0] === key);
      if (!l.length) return 2;
      ctx.out(l.join("\n") + "\n");
    },
    chmod(ctx) {
      if (ctx.args.length < 2) return missing(ctx, ctx.args.length ? `operand after '${ctx.args[0].v}'` : "operand");
      const spec = ctx.args[0].v; let rc = 0;
      ctx.args.slice(1).forEach(a => {
        let r = null;
        try { r = V.chmod(a.v, state.cwd, spec); } catch (e) { if (!(e instanceof V.FsError)) throw e; fail(ctx, e.code, e.code === "EINVAL" ? spec : a.v); }
        if (!r) { rc = 1; return; }
        ctx.did(`صلاحيات «${a.v}»: ${r.before} ← ${r.after} (بالأرقام ${V.toNum(r.before)} ← ${V.toNum(r.after)})`);
        ctx.fx("select", V.abs(a.v, state.cwd));
      });
      return rc;
    },
    chown(ctx) {
      if (ctx.args.length < 2) return missing(ctx, "operand");
      const [o, g] = ctx.args[0].v.split(":");
      if (o && !V.user(o)) { ctx.err(`chown: invalid user: '${ctx.args[0].v}'`); ctx.code = "NOUSER"; return 1; }
      if (g && !V.group(g)) { ctx.err(`chown: invalid group: '${ctx.args[0].v}'`); ctx.code = "NOGROUP"; return 1; }
      let rc = 0;
      const deep = ctx.flags.has("-R");
      const walk = p => { V.chown(p, state.cwd, o, g); const n = V.get(p, state.cwd); if (deep && n && n.type === "dir") Object.keys(n.kids).forEach(k => walk(V.abs(p, state.cwd).replace(/\/$/, "") + "/" + k)); };
      ctx.args.slice(1).forEach(a => { if (guard(ctx, a.v, () => (walk(a.v), 1)) == null) rc = 1; else ctx.did(`المالك الجديد لـ «${a.v}»: ${o || "(كما هو)"}${g ? "، والمجموعة: " + g : ""}`); });
      return rc;
    },
    bash(ctx) {
      if (!ctx.args.length) { ctx.err("bash: interactive shell is already running"); return 1; }
      const t = readArg(ctx, ctx.args[0]); if (t == null) return 127;
      return runScript(t, ctx.res);
    }
  };
  CMDS.sh = CMDS.bash;

  function headTail(ctx, head) {
    const n = parseInt(ctx.vals["-n"] ?? ctx.vals.n ?? 10, 10);
    const pick = t => { const l = lines(t); const s = head ? l.slice(0, n) : l.slice(-n); return s.length ? s.join("\n") + "\n" : ""; };
    if (!ctx.args.length) { ctx.out(pick(ctx.stdin || "")); return; }
    let rc = 0;
    ctx.args.forEach((a, i) => {
      const t = readArg(ctx, a);
      if (t == null) { rc = 1; return; }
      if (ctx.args.length > 1) ctx.out(`${i ? "\n" : ""}==> ${a.v} <==\n`);
      ctx.out(pick(t));
    });
    ctx.did(`ظهرت ${head ? "أول" : "آخر"} ${n} سطور`);
    return rc;
  }

  /* a script runs line by line, as if typed */
  function runScript(text, res) {
    let rc = 0;
    lines(text).forEach(l => { if (!l.trim() || l.trim().startsWith("#")) return; rc = runChain(tokenize(l), res); });
    return rc;
  }

  /* ---------- running a line ---------- */
  function makeRes(line, extra) { return Object.assign({ line, source: "cli", segs: [], ok: true, did: [], fx: [], cwdBefore: state.cwd, cwd: state.cwd, cmds: [], errCode: null }, extra || {}); }
  function run(line, source, opt) {
    const res = makeRes(line, { source: source || "cli" });
    const trimmed = line.trim();
    if (!trimmed) return res;
    if (!(opt && opt.noHist)) state.history.push(trimmed);
    const toks = tokenize(trimmed);
    if (toks.error) { res.segs.push({ t: "bash: unexpected EOF while looking for matching quote\n", c: "t-err" }); res.ok = false; res.errCode = "QUOTE"; return res; }
    const last = runChain(toks, res);
    res.ok = last === 0;
    res.cwd = state.cwd;
    if (res.after) { const r2 = res.after(); delete res.after; Object.assign(res, { did: res.did.concat(r2.did || []), login: r2.login, cwd: state.cwd }); }
    return res;
  }
  function runChain(toks, res) {
    const chains = []; let cur = [], join = null;
    toks.forEach(t => { if (t.op === ";" || t.op === "&&" || t.op === "||") { chains.push({ toks: cur, join }); cur = []; join = t.op; } else cur.push(t); });
    chains.push({ toks: cur, join });
    let last = 0;
    for (const ch of chains) {
      if (ch.join === "&&" && last !== 0) continue;
      if (ch.join === "||" && last === 0) continue;
      if (!ch.toks.length) continue;
      last = runPipeline(ch.toks, res);
      if (res.clear || res.interact) break;
    }
    return last;
  }

  function runPipeline(toks, res) {
    const stages = [[]];
    toks.forEach(t => { if (t.op === "|") stages.push([]); else stages[stages.length - 1].push(t); });
    let stdin = "", rc = 0;
    for (let si = 0; si < stages.length; si++) {
      const st = stages[si];
      let redir = null, inFile = null; const words = [];
      for (let i = 0; i < st.length; i++) {
        const t = st[i];
        if (t.op === ">" || t.op === ">>") { redir = { append: t.op === ">>", path: st[i + 1] && st[i + 1].v }; i++; continue; }
        if (t.op === "<") { inFile = st[i + 1] && st[i + 1].v; i++; continue; }
        words.push(t);
      }
      if (!words.length) { res.segs.push({ t: "bash: syntax error near unexpected token\n", c: "t-err" }); return 2; }
      const expanded = [words[0]];
      words.slice(1).forEach(w => { if (w.quoted) expanded.push(w); else V.glob(w.v, state.cwd).forEach(v => expanded.push(Object.assign({}, w, { v, raw: w.raw === w.v ? v : w.raw }))); });
      const name = expanded[0].v;
      res.cmds.push(name);
      /* ./script.sh or /path/script: run it if it has the x permission */
      if (/^\.{0,2}\//.test(name)) {
        const n = V.get(name, state.cwd);
        if (!n) { res.segs.push({ t: `bash: ${name}: No such file or directory\n`, c: "t-err" }); res.errCode = res.errCode || "ENOENT"; return 127; }
        if (n.type === "dir") { res.segs.push({ t: `bash: ${name}: Is a directory\n`, c: "t-err" }); res.errCode = res.errCode || "EISDIR"; return 126; }
        if (!V.canExec(n) || !V.canRead(n)) { res.segs.push({ t: `bash: ${name}: Permission denied\n`, c: "t-err" }); res.errCode = res.errCode || "EACCES"; res.did.push("الملف ليس عليه صلاحية التنفيذ (x). أضفها بـ chmod u+x"); return 126; }
        res.did.push(`شُغّل السكربت ${name}`);
        rc = runScript(n.content || "", res); continue;
      }
      const fn = CMDS[name];
      if (!fn) { res.segs.push({ t: `${name}: command not found\n`, c: "t-err" }); res.errCode = res.errCode || "NOTFOUND"; return 127; }
      const doc = DOCS[name];
      const pa = name === "sudo" ? { flags: new Set(), args: expanded.slice(1), vals: {} } : parseArgs(expanded.slice(1), name === "echo" ? { opts: { "-n": 1, "-e": 1 } } : doc, name);
      if (pa.bad) { res.segs.push({ t: `${name}: invalid option -- '${pa.bad}'\nTry '${name} --help' for more information.\n`, c: "t-err" }); res.errCode = res.errCode || "BADOPT"; return 2; }
      if (inFile) { try { stdin = V.read(inFile, state.cwd); } catch (e) { res.segs.push({ t: `bash: ${inFile}: No such file or directory\n`, c: "t-err" }); return 1; } }
      const buf = [];
      const ctx = {
        name, args: pa.args, flags: pa.flags, vals: pa.vals, stdin, piped: si < stages.length - 1 || !!redir, res,
        rawArgs: words.slice(1).map(w => w.raw),
        out(t, c) { buf.push({ t: String(t), c: c || "" }); },
        err(t) { res.segs.push({ t: t + "\n", c: "t-err" }); },
        did(t) { res.did.push(t); },
        fx(kind, a, b) { res.fx.push({ kind, a, b }); },
        code: null
      };
      rc = fn(ctx) || 0;
      if (ctx.code && !res.errCode) res.errCode = ctx.code;
      if (ctx.clear) res.clear = true;
      if (ctx.editor) res.editor = ctx.editor;
      if (ctx.follow) res.follow = ctx.follow;
      if (ctx.interact) { res.interact = ctx.interact; res.segs.push(...buf); return 1; }
      if (ctx.pager) { res.pager = { title: ctx.pager, segs: buf.slice() }; buf.length = 0; }
      const text = buf.map(b => b.t).join("");
      if (si < stages.length - 1) { stdin = text; continue; }
      if (redir) {
        if (!redir.path) { res.segs.push({ t: "bash: syntax error near unexpected token `newline'\n", c: "t-err" }); return 2; }
        try { V.write(redir.path, state.cwd, text, redir.append); res.did.push(redir.append ? `أُضيف الناتج في نهاية «${redir.path}»` : `كُتب الناتج في «${redir.path}» واستُبدل المحتوى السابق`); }
        catch (e) { res.segs.push({ t: `bash: ${redir.path}: ${V.MSG[e.code] || e.message}\n`, c: "t-err" }); res.errCode = res.errCode || e.code; return 1; }
      } else res.segs.push(...buf);
    }
    return rc;
  }

  /* Tab: the first word completes to a command, the rest to paths */
  function complete(line) {
    const m = /(\S*)$/.exec(line), word = m[1], before = line.slice(0, line.length - word.length);
    const first = !before.trim() || /^sudo\s+$/.test(before);
    let opts;
    if (first && !word.includes("/")) opts = Object.keys(CMDS).filter(c => c.startsWith(word)).map(c => c + " ");
    else {
      const slash = word.lastIndexOf("/"), dirPart = slash >= 0 ? word.slice(0, slash + 1) : "", stem = word.slice(slash + 1);
      const d = V.get(dirPart.replace(/^~/, ENV.HOME) || ".", state.cwd);
      opts = d && d.type === "dir" ? Object.values(d.kids).filter(k => k.name.startsWith(stem) && (stem.startsWith(".") || !k.name.startsWith(".")))
        .map(k => dirPart + k.name.replace(/ /g, "\\ ") + (k.type === "dir" ? "/" : " ")) : [];
    }
    if (!opts.length) return { line, opts: [] };
    if (opts.length === 1) return { line: before + opts[0], opts };
    let common = opts[0];
    opts.forEach(o => { while (!o.startsWith(common)) common = common.slice(0, -1); });
    return { line: before + common, opts };
  }

  /* how a GUI path is typed in the terminal: relative inside the current folder, quoted when it has spaces */
  function q(name) { return /[\s'"$*?&|;<>()\\]/.test(name) ? `"${name.replace(/(["\\$])/g, "\\$1")}"` : name; }
  function rel(path) {
    if (path === state.cwd) return ".";
    if (path.startsWith(state.cwd === "/" ? "/" : state.cwd + "/")) return path.slice(state.cwd === "/" ? 1 : state.cwd.length + 1).split("/").map(q).join("/");
    const parent = state.cwd.replace(/\/[^/]*$/, "") || "/";
    if (path === parent) return "..";
    if (path === ENV.HOME) return "~";
    if (path.startsWith(ENV.HOME + "/")) return "~/" + path.slice(ENV.HOME.length + 1).split("/").map(q).join("/");
    return path.split("/").map(q).join("/");
  }
  const prompt = () => { const h = ENV.HOME; return state.cwd === h ? "~" : state.cwd.startsWith(h + "/") ? "~" + state.cwd.slice(h.length) : state.cwd; };

  window.Shell = { run, anatomy, complete, DOCS, ERR_AR, state, ENV, prompt, rel, q, commands: () => Object.keys(CMDS), stopFollow: () => { state.follow = null; } };
})();
