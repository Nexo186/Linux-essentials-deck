/* Linux Lab · the simulator screen.
   The terminal and the GUI (Files, Settings) are two views of one machine (VFS + Shell): every mouse action is typed
   into the terminal as the command it equals, and every command shows in the GUI. The explain panel takes each command
   apart. A level is a row of stages (lesson → practice → stage quiz), an operations ticket, the final exam and the medal. */
(function () {
  const V = window.VFS, S = window.Shell, D = S.DOCS, W = window.WIDGETS;
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem("linuxlab." + k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem("linuxlab." + k, JSON.stringify(v)); } catch (e) {} }
  };
  /* the lab's system administrator: a role, shown with an icon (no person's name or photo) */
  const ADMIN = { name: "مدير النظام", role: "معمل نظم تشغيل Linux" };
  const ADMIN_AV = '<span class="adm-av" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M7 9l3 2-3 2M12 13h4M8 20h8M12 16v4"/></svg></span>';
  /* on the services site (api.js): progress, exams and the machine are saved on the server too */
  const API = window.LabApi && window.LabApi.server ? window.LabApi : null;
  let lastExam = Promise.resolve();
  const QS = new URLSearchParams(location.search);
  const LEVEL = (window.LEVELS || []).find(l => l.id === QS.get("l")) || null;
  const KEY = LEVEL ? LEVEL.id : "free";
  const LM = !!LEVEL;   /* lesson mode: the lesson column replaces the mission bar and the floating windows */
  /* Instructor deep-link from the deck (P key): ?l=l3&s=nav&teach=1 jumps to that stage only */
  const JUMP_STAGE = QS.get("s") || QS.get("stage") || "";
  const TEACH = QS.get("teach") === "1" || !!JUMP_STAGE;

  /* a closed lesson sends the student back to the lesson list (on the services site the server decides the order) */
  if (LEVEL && !TEACH && !API && !(window.LabApi && window.LabApi.test) && !window.lessonOpen(LEVEL, id => ((store.get("prog") || {}).scores || {})[id])) { location.replace("index.html"); return; }

  /* ---------- saved state ---------- */
  const saved = store.get("m." + KEY);
  const fresh = !(saved && saved.vfs && V.load(saved.vfs));
  if (fresh && LEVEL && LEVEL.seed) V.plant(LEVEL.seed, LEVEL.seedMeta);
  if (saved && saved.sh && V.isDir(saved.sh.cwd)) { Object.assign(S.state, saved.sh); V.setUser(S.state.user || "student"); }
  const prog = Object.assign({ xp: 0, learned: [], scores: {}, medals: {} }, store.get("prog") || {});
  const P = Object.assign({ si: 0, phase: null, ti: 0, done: [], scores: {}, stars: {}, crit: {}, seeded: [], intro: false }, (saved && saved.p) || {});
  if (LEVEL && JUMP_STAGE) {
    const ji = LEVEL.stages.findIndex(s => s.id === JUMP_STAGE);
    if (ji >= 0) {
      P.intro = true;
      for (let i = 0; i < ji; i++) {
        const id = LEVEL.stages[i].id;
        if (!P.done.includes(id)) P.done.push(id);
      }
      P.si = ji;
      P.phase = null; /* start() / enterStage will set the first phase of this stage */
      P.ti = 0;
    }
  }
  let saveT = 0;
  function save() {
    clearTimeout(saveT);
    saveT = setTimeout(() => {
      const sh = { cwd: S.state.cwd, oldpwd: S.state.oldpwd, history: S.state.history.slice(-200), user: S.state.user, stack: S.state.stack };
      const machine = { vfs: V.save(), sh, p: P };
      store.set("m." + KEY, machine);
      store.set("prog", prog);
      if (API) { API.saveMachine(KEY, machine); API.saveMachine("prog", prog); }
    }, 250);
  }

  /* ================= terminal ================= */
  const tout = $("#tout"), tin = $("#tin"), tbody = $("#tbody");
  /* ---------- phones: the on-screen keyboard ----------
     The page is sized to the part of the screen the keyboard leaves (visualViewport), so the terminal input and the
     key bar sit right above the keyboard. While it is open (html.kb) the page keeps only the task and the terminal. */
  const TOUCH = matchMedia("(pointer:coarse)").matches;
  (function keyboard() {
    const vv = window.visualViewport, root = document.documentElement;
    if (!vv) return;
    let full = Math.max(window.innerHeight, vv.height);
    const fit = () => {
      if (!TOUCH) return;
      const h = Math.round(vv.height);
      if (document.activeElement !== tin && h > full) full = h;
      const open = document.activeElement && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName) && h < full * 0.8;
      root.style.setProperty("--app-h", h + "px");
      if (open !== root.classList.contains("kb")) {
        root.classList.toggle("kb", open);
        if (open && document.activeElement === tin) { if (document.body.dataset.mv === "gui" && window.LabShow) window.LabShow("term"); }
      }
      if (vv.offsetTop) window.scrollTo(0, 0);       /* iOS pans the page under the keyboard instead of resizing it */
      if (open) tbody.scrollTop = tbody.scrollHeight;
    };
    vv.addEventListener("resize", fit); vv.addEventListener("scroll", fit);
    addEventListener("orientationchange", () => { full = 0; setTimeout(() => { full = Math.max(window.innerHeight, vv.height); fit(); }, 350); });
    document.addEventListener("focusin", () => setTimeout(fit, 60));
    document.addEventListener("focusout", () => setTimeout(fit, 120));
    fit();
  })();
  /* a tap anywhere in the terminal opens the keyboard on the input (not when selecting text to copy) */
  tbody.addEventListener("click", () => { if (!getSelection().toString()) tin.focus({ preventScroll: true }); });
  const promptHtml = () => `<span class="p-user${S.state.user === "root" ? " root" : ""}">${esc(S.state.user)}@linux-lab</span>:<span class="p-path">${esc(S.prompt())}</span>${S.state.user === "root" ? "#" : "$"}&nbsp;`;
  function paintPrompt() { if (asking) return; $("#tprompt").innerHTML = promptHtml(); $("#termTitle").textContent = `${S.state.user}@linux-lab: ${S.prompt()}`; }
  function print(html, cls) { const d = document.createElement("div"); d.innerHTML = html; if (cls) d.className = cls; tout.appendChild(d); tbody.scrollTop = tbody.scrollHeight; return d; }
  const segsHtml = segs => segs.map(s => s.c ? `<span class="${s.c}">${esc(s.t)}</span>` : esc(s.t)).join("");
  const outHtml = segs => segs.length ? "\n" + segsHtml(segs).replace(/\n$/, "") : "";

  let hIdx = -1, draft = "", asking = null;
  function execute(line, source, meta) {
    meta = meta || {};
    if (asking) return answer(line);
    const head = promptHtml() + esc(line) + (source === "gui" ? `<span class="t-src">🖱 ${esc(meta.label || "من الواجهة")}</span>` : "");
    const res = S.run(line, source);
    if (res.clear) tout.innerHTML = "";
    else print(head + outHtml(res.segs));
    tin.value = ""; hIdx = -1; draft = "";
    paintPrompt();
    if (res.interact) { startAsk(res, source, meta); explain(res, meta); return res; }
    after(res, meta);
    return res;
  }

  /* questions a command asks (sudo password, passwd, su). The input hides what is typed, like the real terminal. */
  function startAsk(res, source, meta) {
    asking = { spec: res.interact, step: 0, vals: [], source, meta, first: res };
    showAsk();
    if (res.interact.kind === "sudo" && !meta.answers) toast("🔑 اكتب كلمة المرور ثم Enter. لا تظهر الحروف أثناء الكتابة في Linux، وهذا طبيعي. كلمة المرور في المعمل: 123");
    if (meta.answers) autoAnswer(meta.answers.slice());
  }
  function showAsk() { const st = asking.spec.steps[asking.step]; $("#tprompt").innerHTML = `<span class="t-pass">${esc(st.label)}</span>`; tin.classList.toggle("secret", !!st.secret); tin.value = ""; }
  function autoAnswer(list) {
    const v = list.shift(); if (v == null) return;
    let i = 0; busy = true;
    (function step() { tin.value = "•".repeat(++i); if (i < v.length) return setTimeout(step, 60); setTimeout(() => { busy = false; answer(v); if (asking) autoAnswer(list); }, 200); })();
  }
  function answer(v) {
    const a = asking, st = a.spec.steps[a.step];
    print(`<span class="t-pass">${esc(st.label)}</span>`);
    a.vals.push(v); a.step++;
    if (a.step < a.spec.steps.length) { showAsk(); return null; }
    asking = null; tin.classList.remove("secret"); tin.value = "";
    const r = a.spec.done(a.vals);
    if (r && r.retry) { print(`<span class="t-err">${esc(r.retry)}</span>`); asking = { spec: a.spec, step: 0, vals: [], source: a.source, meta: a.meta, first: a.first }; showAsk(); return null; }
    paintPrompt();
    if (r && r.end) {
      print(`<span class="t-err">${esc(r.end)}</span>`);
      const res = Object.assign({}, a.first, { ok: false, errCode: r.code || "AUTH", did: [], interact: null });
      after(res, a.meta); return res;
    }
    if (r && r.segs) {
      if (r.segs.length) print(segsHtml(r.segs).replace(/\n$/, ""));
      r.source = a.source; r.line = a.first.line; r.cmds = a.first.cmds.concat(r.cmds || []);
      if (r.interact) { startAsk(r, a.source, a.meta); return r; }
      paintPrompt(); after(r, a.meta); return r;
    }
    return null;
  }

  /* GUI actions type their command into the terminal letter by letter, then press Enter */
  let queue = Promise.resolve(), busy = false;
  function typeRun(cmd, meta) {
    meta = meta || {};
    if (P.pro && P.phase === "ticket") { toast("وضع «بدون فأرة» مفعّل: نفّذ الأمر بالكتابة"); return queue; }
    queue = queue.then(() => new Promise(resolve => {
      if (asking) { toast("الطرفية تنتظر إدخال كلمة المرور. أكملها، أو اضغط Ctrl+C للإلغاء"); tin.focus(); resolve(null); return; }
      busy = true;
      if (meta.from) fly(meta.from, cmd);
      tin.classList.add("typing"); tin.value = "";
      let i = 0;
      const speed = Math.max(12, Math.min(38, 700 / cmd.length));
      setTimeout(function step() {
        tin.value = cmd.slice(0, ++i); liveExplain();
        if (i < cmd.length) return setTimeout(step, speed);
        setTimeout(() => { tin.classList.remove("typing"); busy = false; const r = execute(cmd, "gui", meta); if (asking && meta.answers) { const wait = () => asking ? setTimeout(wait, 120) : resolve(r); wait(); } else resolve(r); }, 260);
      }, meta.from ? 420 : 60);
    }));
    return queue;
  }
  function fly(fromEl, text) {
    const f = $("#fly"), a = fromEl.getBoundingClientRect(), b = tin.getBoundingClientRect();
    f.textContent = text; f.hidden = false; f.style.transition = "none";
    f.style.left = a.left + a.width / 2 - 30 + "px"; f.style.top = a.top + a.height / 2 - 16 + "px"; f.style.opacity = "1"; f.style.transform = "scale(.7)";
    requestAnimationFrame(() => requestAnimationFrame(() => {
      f.style.transition = ""; f.style.left = b.left + "px"; f.style.top = b.top - 6 + "px"; f.style.transform = "scale(1)";
      setTimeout(() => { f.style.opacity = "0"; setTimeout(() => { f.hidden = true; }, 300); }, 520);
    }));
  }

  tin.addEventListener("keydown", e => {
    if (busy) { e.preventDefault(); return; }
    if (e.key === "Enter") { e.preventDefault(); execute(tin.value, "cli"); return; }
    if (e.ctrlKey && (e.key === "c" || e.key === "C") && !tin.value.slice(tin.selectionStart, tin.selectionEnd)) { e.preventDefault(); ctrlC(); return; }
    if (asking) return;
    if (e.key === "Tab") { e.preventDefault(); tab(); return; }
    if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); histMove(e.key === "ArrowUp" ? -1 : 1); return; }
    if (e.ctrlKey && (e.key === "l" || e.key === "L")) { e.preventDefault(); tout.innerHTML = ""; return; }
    if (e.ctrlKey && (e.key === "u" || e.key === "U")) { e.preventDefault(); tin.value = ""; liveExplain(); }
  });
  function ctrlC() {
    if (asking) { print(`<span class="t-pass">${esc(asking.spec.steps[asking.step].label)}</span>^C`); asking = null; tin.classList.remove("secret"); tin.value = ""; paintPrompt(); return; }
    if (S.state.follow && !tin.value) { stopFollow(); return; }
    print(promptHtml() + esc(tin.value) + "^C"); tin.value = ""; liveExplain();
  }
  tin.addEventListener("input", () => { if (!asking) liveExplain(); });
  tbody.addEventListener("mouseup", () => { if (!getSelection().toString()) tin.focus({ preventScroll: true }); });
  function tab() {
    const r = S.complete(tin.value);
    if (r.opts.length > 1 && r.line === tin.value) print(promptHtml() + esc(tin.value) + "\n" + r.opts.map(o => esc(o.trim())).join("  "));
    tin.value = r.line; liveExplain();
  }
  function histMove(d) {
    const h = S.state.history; if (!h.length) return;
    if (hIdx === -1) { draft = tin.value; hIdx = h.length; }
    hIdx = Math.max(0, Math.min(h.length, hIdx + d));
    tin.value = hIdx === h.length ? draft : h[hIdx]; liveExplain();
  }
  /* the key bar above the phone keyboard: pressing a key must not take the focus from the input, or the keyboard
     closes and opens again on every press */
  $("#tkeys").addEventListener("pointerdown", e => { if (e.target.closest("button")) e.preventDefault(); });
  $("#tkeys").addEventListener("click", e => {
    const k = e.target.closest("button"); if (!k) return;
    const v = k.dataset.k;
    if (v === "Tab") tab(); else if (v === "Up") histMove(-1); else if (v === "Down") histMove(1);
    else if (v === "ctrlC") ctrlC(); else if (v === "clear") tout.innerHTML = "";
    else {
      const a = tin.selectionStart ?? tin.value.length, b = tin.selectionEnd ?? a;
      tin.value = tin.value.slice(0, a) + v + tin.value.slice(b); tin.setSelectionRange(a + v.length, a + v.length); liveExplain();
    }
    tin.focus();
  });

  /* tail -f: lines added to the followed file appear in the terminal as they arrive */
  function startFollow(path) { $("#tFollow").hidden = false; $("#tfName").textContent = path; }
  function stopFollow() { S.stopFollow(); $("#tFollow").hidden = true; print('<span class="t-dim">^C  (توقفت متابعة الملف)</span>'); paintPrompt(); }
  V.onChange(ev => {
    const f = S.state.follow;
    if (!f || ev.path !== f.path || (ev.op !== "write" && ev.op !== "add")) return;
    let t = ""; try { V.setUser("root"); t = V.read(f.path); } catch (e) {} finally { V.setUser(S.state.user); }
    const added = t.length >= f.len ? t.slice(f.len) : t; f.len = t.length;
    if (added) print(`<span class="t-fl">tail -f ▸</span> ${esc(added.replace(/\n$/, ""))}`, "follow-line");
  });

  /* ================= explain panel ================= */
  const KIND = { cmd: "الأمر", opt: "خيار", arg: "معامل", op: "رمز" };
  const ltrPaths = h => h.replace(/((?:~|\.{1,2})?\/[^\s،:)]*)/g, '<bdi dir="ltr">$1</bdi>');
  function anatomyHtml(line) {
    const parts = S.anatomy(line);
    if (!parts.length) return null;
    return {
      line: parts.map((p, i) => `<span class="tok k-${p.k}" style="animation-delay:${i * 50}ms">${esc(p.t)}<i>${KIND[p.k]}</i></span>`).join(""),
      rows: parts.map(p => `<div class="xp-row k-${p.k}"><code>${esc(p.t)}</code><span>${ltrPaths(esc(p.d))}</span></div>`).join("")
    };
  }
  let liveT = 0;
  function liveExplain() {
    clearTimeout(liveT);
    liveT = setTimeout(() => {
      const v = tin.value.trim(); if (!v || asking) return;
      const a = anatomyHtml(v); if (!a) return;
      $("#xTitle").textContent = "معاينة قبل التنفيذ"; $("#xSub").innerHTML = '<span class="live">● اضغط Enter للتنفيذ</span>';
      $("#xLine").innerHTML = a.line; $("#xParts").innerHTML = a.rows;
      const w = v.split(/\s+/), name = w[0] === "sudo" ? w[1] : w[0], d = D[name];
      $("#xSide").innerHTML = d ? `<div class="x-box"><b>${esc(name)} · ${esc(d.full)}</b>${esc(d.what)}</div>` : "";
    }, 90);
  }
  function explain(res, meta) {
    /* a mistake is worth reading: unfold the analysis on a phone */
    if (!res.ok && phonePortrait()) { $("#explain").classList.remove("min"); $("#xToggle").textContent = "▾"; }
    const a = anatomyHtml(res.line);
    $("#xTitle").textContent = "تحليل الأمر"; $("#xSub").textContent = res.interact ? "الأمر ينتظر إدخالك في الطرفية" : res.ok ? "نُفذ بنجاح ✓" : "ظهر خطأ: اقرأ التفسير";
    $("#xLine").innerHTML = a ? a.line : '<span class="x-empty">' + esc(res.line) + "</span>";
    $("#xParts").innerHTML = a ? a.rows : "";
    let side = "";
    if (res.source === "gui" && meta.label) side += `<div class="x-box gui"><b>🖱 تم بالفأرة</b>«${esc(meta.label)}» في الواجهة يساوي <code>${esc(res.line)}</code> في الطرفية. جرّب كتابته بنفسك في المرة القادمة.</div>`;
    if (res.did.length) side += `<div class="x-box"><b>ماذا حدث؟</b><ul>${res.did.map(t => `<li>${ltrPaths(esc(t))}</li>`).join("")}</ul></div>`;
    if (!res.ok && res.errCode && S.ERR_AR[res.errCode]) { const [what, fix] = S.ERR_AR[res.errCode]; side += `<div class="x-box err"><b>⚠ ${esc(what)}</b>${esc(fix)}</div>`; }
    const name = res.cmds.find(c => c !== "sudo"), d = D[name];
    if (d && d.gui && res.source === "cli") side += `<div class="x-box"><b>المقابل في الواجهة الرسومية</b>${esc(d.gui)}</div>`;
    $("#xSide").innerHTML = side;
  }
  $("#xToggle").addEventListener("click", () => { $("#explain").classList.toggle("min"); $("#xToggle").textContent = $("#explain").classList.contains("min") ? "▴" : "▾"; });

  /* ================= after each command ================= */
  function after(res, meta) {
    explain(res, meta);
    res.fx.forEach(fx => {
      if (fx.kind === "pwd") { $("#crumbs").classList.remove("glow"); void $("#crumbs").offsetWidth; $("#crumbs").classList.add("glow"); }
      if (fx.kind === "ls") (fx.a || []).forEach(p => { if (p === S.state.cwd) pulseAll(); else pulse(p); });
      if (fx.kind === "open") openViewer(fx.a);
      if (fx.kind === "select") { select(fx.a.split("/").pop()); pulse(fx.a); if (!$("#props").hidden) openProps(fx.a); }
      if (fx.kind === "found") fx.a.forEach(pulse);
    });
    if (res.login || res.fx.some(f => f.kind === "accounts")) paintSettings();
    if (res.cwd !== shown || res.clear || res.login) render(res.cwd !== res.cwdBefore ? (res.cwd.length < res.cwdBefore.length ? "out" : "in") : null);
    if (res.editor) openNano(res.editor);
    if (res.pager) openPager(res.pager);
    if (res.follow) startFollow(res.follow);
    if (!res.fx.some(f => f.kind === "open")) closeViewer();
    paintPrompt();
    learn(res);
    onCommand(res);
    save();
  }

  /* ================= Files ================= */
  const grid = $("#grid");
  let shown = null, showHidden = false, listView = false, sel = null, clip = null;
  const ICON = {
    folder: c => `<svg viewBox="0 0 64 64"><path d="M6 14a4 4 0 0 1 4-4h14l6 6h24a4 4 0 0 1 4 4v4H6z" fill="${c || "#c45e1b"}"/><rect x="6" y="20" width="52" height="34" rx="4" fill="${c || "#f08a3c"}" opacity="${c ? .85 : 1}"/></svg>`,
    file: (ext, hid) => `<svg viewBox="0 0 64 64"><path d="M14 6h26l12 12v40H14z" fill="${hid ? "#d7d7d7" : "#fafafa"}" stroke="#bdbdbd" stroke-width="2"/><path d="M40 6v12h12" fill="#e0e0e0" stroke="#bdbdbd" stroke-width="2"/>${ext ? `<rect x="14" y="38" width="38" height="13" fill="${{ txt: "#7d8b99", png: "#a259c4", jpg: "#a259c4", iso: "#d8452f", sh: "#3f9e3a", py: "#3572a5", js: "#c9a400", pdf: "#d8452f", tar: "#8d6e63", rar: "#8d6e63", log: "#5b6770" }[ext] || "#7d8b99"}"/><text x="33" y="48.5" font-size="10" font-family="Ubuntu,sans-serif" font-weight="700" fill="#fff" text-anchor="middle">${ext.toUpperCase().slice(0, 4)}</text>` : '<path d="M20 26h24M20 32h24M20 38h18" stroke="#c4c4c4" stroke-width="2.5"/>'}</svg>`,
    exe: () => `<svg viewBox="0 0 64 64"><rect x="8" y="12" width="48" height="40" rx="5" fill="#2e3436"/><path d="M16 24l8 6-8 6M28 38h12" stroke="#8ae234" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`,
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>'
  };
  const SPECIAL = { Desktop: "#3d8fd1", Documents: "#5b6770", Downloads: "#2a9d8f", Music: "#c2185b", Pictures: "#8e44ad", Videos: "#d35400" };
  function iconFor(n, path) {
    if (n.type === "dir") return ICON.folder(path === V.HOME ? SPECIAL[n.name] : null);
    if (/x/.test(n.mode) && (!/\.\w+$/.test(n.name) || /\.sh$/.test(n.name))) return ICON.exe();
    const m = /\.(\w+)$/.exec(n.name);
    return ICON.file(m ? m[1].toLowerCase() : "", n.name.startsWith("."));
  }
  function render(dir) {
    const path = S.state.cwd, changed = path !== shown;
    shown = path;
    paintCrumbs(); paintPlaces();
    let items;
    try { items = V.list(path, "/", showHidden); }
    catch (e) { grid.innerHTML = `<div class="empty">${ICON.lock}<b>لا تملك صلاحية فتح هذا المجلد</b><small dir="ltr">Permission denied</small></div>`; $("#gstatus").textContent = path; return; }
    const old = new Map([...grid.querySelectorAll(".fi")].map(el => [el.dataset.name, el]));
    if (changed) { grid.innerHTML = ""; old.clear(); sel = null; }
    grid.classList.toggle("list", listView);
    if (listView && !grid.querySelector(".lh")) { grid.innerHTML = '<div class="lh"><span></span><span>Name</span><span>Permissions</span><span>Owner</span><span>Group</span><span>Size</span></div>'; old.clear(); }
    if (!listView) grid.querySelector(".lh")?.remove();
    const keep = new Set();
    items.forEach(n => {
      keep.add(n.name);
      let el = old.get(n.name);
      const html = itemHtml(n, path);
      if (!el) { el = document.createElement("div"); el.className = "fi"; el.dataset.name = n.name; el.tabIndex = 0; el.draggable = true; el.innerHTML = html; if (!changed) el.classList.add("pop"); }
      else if (el.dataset.sig !== html) el.innerHTML = html;
      el.dataset.sig = html; el.dataset.kind = n.type;
      el.classList.toggle("hid", n.name.startsWith("."));
      el.classList.toggle("sel", sel === n.name);
      el.classList.toggle("cut", !!(clip && clip.cut && clip.path === path + "/" + n.name));
      grid.appendChild(el);
    });
    old.forEach((el, name) => { if (!keep.has(name)) { el.classList.add("out"); el.classList.remove("pop"); grid.appendChild(el); setTimeout(() => el.remove(), 380); } });
    grid.querySelector(".empty")?.remove();
    if (!items.length) grid.insertAdjacentHTML("beforeend", `<div class="empty">${ICON.folder("#bbb")}<b>المجلد فارغ</b><small dir="ltr">ls → (no output)</small></div>`);
    if (changed && dir) { grid.classList.remove("slide-in", "slide-out"); void grid.offsetWidth; grid.classList.add(dir === "out" ? "slide-out" : "slide-in"); }
    const dirs = items.filter(n => n.type === "dir").length;
    $("#gstatus").textContent = `${items.length} items · ${dirs} folders · ${items.length - dirs} files${showHidden ? " · hidden shown" : ""}   ${path}`;
    $("#hidBtn").classList.toggle("on", showHidden); $("#viewBtn").classList.toggle("on", listView);
  }
  function itemHtml(n, path) {
    if (listView) return `${iconFor(n, path)}<span>${esc(n.name)}</span><i>${n.type === "dir" ? "d" : "-"}${n.mode}</i><i>${esc(n.owner)}</i><i>${esc(n.group || n.owner)}</i><i>${n.type === "dir" ? "—" : V.size(n) + " B"}</i>`;
    return `${iconFor(n, path)}<span>${esc(n.name)}</span>`;
  }
  function paintCrumbs() {
    const p = shown, home = S.ENV.HOME;
    let html = "", acc = "";
    if (p === home || p.startsWith(home + "/")) {
      html += crumb(home, "🏠 Home", p === home);
      V.split(p.slice(home.length)).forEach(s => { acc += "/" + s; html += '<span class="sep">›</span>' + crumb(home + acc, s, home + acc === p); });
    } else {
      html += crumb("/", "🖥 /", p === "/");
      V.split(p).forEach(s => { acc += "/" + s; html += '<span class="sep">›</span>' + crumb(acc, s, acc === p); });
    }
    $("#crumbs").innerHTML = html; $("#crumbs").scrollLeft = 9999;
  }
  const crumb = (path, label, cur) => `<button data-path="${esc(path)}" class="${cur ? "cur" : ""}" dir="ltr">${esc(label)}</button>`;
  function paintPlaces() {
    const h = S.ENV.HOME;
    const PL = [["Home", h, "M4 11l8-7 8 7v9h-5v-6H9v6H4z"], ["Desktop", h + "/Desktop", "M3 4h18v12H3zM8 20h8M12 16v4"], ["Documents", h + "/Documents", "M6 3h8l4 4v14H6z"], ["Downloads", h + "/Downloads", "M12 4v12M6 11l6 6 6-6M5 20h14"], ["Pictures", h + "/Pictures", "M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6"], null, ["Computer", "/", "M4 5h16v11H4zM2 19h20"]];
    $("#places").innerHTML = PL.map(p => p ? (V.isDir(p[1]) ? `<button data-path="${esc(p[1])}" class="${shown === p[1] ? "cur" : ""}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${p[2]}"/></svg>${p[0]}</button>` : "") : "<hr>").join("");
  }
  const elFor = name => [...grid.querySelectorAll(".fi")].find(e => e.dataset.name === name && !e.classList.contains("out"));
  function select(name) { sel = name; grid.querySelectorAll(".fi").forEach(e => e.classList.toggle("sel", e.dataset.name === name)); }
  function pulse(path) {
    if ((path.replace(/\/[^/]*$/, "") || "/") !== shown) return;
    const el = elFor(path.split("/").pop());
    if (el) { el.classList.remove("focus"); void el.offsetWidth; el.classList.add("focus"); }
  }
  function pulseAll() { [...grid.querySelectorAll(".fi")].forEach((el, i) => setTimeout(() => { el.classList.remove("pulse"); void el.offsetWidth; el.classList.add("pulse"); }, i * 55)); }
  let rT = 0;
  V.onChange(ev => { cancelAnimationFrame(rT); rT = requestAnimationFrame(() => { render(null); if (ev.op === "accounts" || ev.op === "reset") paintSettings(); }); });

  /* --- mouse → command --- */
  const nameArg = name => S.q(name);
  const cdTo = (path, from, label) => typeRun(path === S.ENV.HOME ? "cd" : "cd " + S.rel(path), { from, label });
  function open(name, el) {
    const n = V.get(shown + "/" + name); if (!n) return;
    if (n.type === "dir") typeRun("cd " + nameArg(name), { from: el, label: `النقر المزدوج على المجلد ${name}` });
    else typeRun("cat " + nameArg(name), { from: el, label: `فتح الملف ${name}` });
  }
  grid.addEventListener("click", e => { const el = e.target.closest(".fi"); select(el ? el.dataset.name : null); });
  grid.addEventListener("dblclick", e => { const el = e.target.closest(".fi"); if (el) open(el.dataset.name, el); });
  grid.addEventListener("keydown", e => {
    const el = e.target.closest(".fi") || (sel && elFor(sel));
    if (e.ctrlKey && (e.key === "h" || e.key === "H")) { e.preventDefault(); toggleHidden(); return; }
    if (!el) return;
    if (e.key === "Enter") open(el.dataset.name, el);
    if (e.key === "F2") rename(el.dataset.name, el);
    if (e.key === "Delete") del(el.dataset.name, el);
    if (e.ctrlKey && e.key === "c") copy(el.dataset.name, false);
    if (e.ctrlKey && e.key === "x") copy(el.dataset.name, true);
    if (e.ctrlKey && e.key === "v") paste(grid);
  });
  $("#crumbs").addEventListener("click", e => { const b = e.target.closest("button"); if (b && b.dataset.path !== shown) cdTo(b.dataset.path, b, `النقر على ${b.textContent.trim()} في شريط المسار`); });
  $("#places").addEventListener("click", e => { const b = e.target.closest("button"); if (b && b.dataset.path !== shown) cdTo(b.dataset.path, b, `النقر على ${b.textContent.trim()} في الشريط الجانبي`); });
  $("#guiPane .g-chrome").addEventListener("click", e => {
    const b = e.target.closest("[data-act]"); if (!b) return;
    const a = b.dataset.act;
    if (a === "back") typeRun("cd -", { from: b, label: "زر الرجوع" });
    if (a === "up" && shown !== "/") typeRun("cd ..", { from: b, label: "زر المجلد الأب" });
    if (a === "home") typeRun("cd", { from: b, label: "زر المجلد الرئيسي" });
    if (a === "newdir") newItem(true, b);
    if (a === "newfile") newItem(false, b);
    if (a === "hidden") toggleHidden(b);
    if (a === "view") { listView = !listView; render(null); typeRun(listView ? "ls -l" : "ls", { from: b, label: listView ? "العرض المطوّل" : "العرض بالأيقونات" }); }
  });
  function toggleHidden(b) { showHidden = !showHidden; render(null); typeRun(showHidden ? "ls -a" : "ls", { from: b || $("#hidBtn"), label: showHidden ? "إظهار الملفات المخفية (Ctrl+H)" : "إخفاء الملفات المخفية" }); }
  async function newItem(isDir, from) {
    const base = isDir ? "New Folder" : "new-file.txt";
    let name = base, i = 2; while (V.exists(shown + "/" + name)) name = isDir ? `${base} ${i++}` : `new-file-${i++}.txt`;
    const v = await ask(isDir ? "مجلد جديد" : "ملف جديد", "اكتب الاسم، ولاحظ الأمر الذي سيُكتب في الطرفية:", name, n => (isDir ? "mkdir " : "touch ") + nameArg(n));
    if (v) typeRun((isDir ? "mkdir " : "touch ") + nameArg(v), { from, label: isDir ? "New Folder" : "New File" });
  }
  async function rename(name, el) {
    const v = await ask("إعادة التسمية (F2)", "لا يوجد في Linux أمر منفصل لإعادة التسمية: الأمر mv يعيد التسمية عندما يكون الهدف في المجلد نفسه.", name, n => `mv ${nameArg(name)} ${nameArg(n)}`);
    if (v && v !== name) typeRun(`mv ${nameArg(name)} ${nameArg(v)}`, { from: el, label: "Rename" });
  }
  async function del(name, el) {
    const n = V.get(shown + "/" + name); if (!n) return;
    const cmd = n.type === "dir" ? (Object.keys(n.kids).length ? "rm -r " : "rmdir ") + nameArg(name) : "rm " + nameArg(name);
    const ok = await ask("حذف نهائي", "⚠ لا توجد سلة محذوفات في سطر الأوامر: سيُحذف العنصر نهائياً.", null, () => cmd);
    if (ok) typeRun(cmd, { from: el, label: "Delete" });
  }
  function copy(name, cut) { clip = { path: shown + "/" + name, name, cut }; toast(cut ? `✂ قُص ${name}. انتقل إلى المكان الجديد ثم Paste (يعادل mv)` : `📋 نُسخ ${name}. انتقل إلى المكان الجديد ثم Paste (يعادل cp)`); render(null); }
  function paste(from) {
    if (!clip) return;
    const n = V.get(clip.path); if (!n) { clip = null; return; }
    const src = S.rel(clip.path);
    const cmd = clip.cut ? `mv ${src} .` : `cp ${n.type === "dir" ? "-r " : ""}${src} .`;
    if (clip.cut) clip = null;
    typeRun(cmd, { from, label: "Paste" });
  }
  let drag = null;
  grid.addEventListener("dragstart", e => { const el = e.target.closest(".fi"); if (!el) return; drag = el.dataset.name; e.dataTransfer.setData("text/plain", drag); e.dataTransfer.effectAllowed = "move"; });
  const dropTarget = e => { const fi = e.target.closest(".fi"); if (fi && fi.dataset.kind === "dir" && fi.dataset.name !== drag) return { el: fi, path: shown + "/" + fi.dataset.name }; const c = e.target.closest(".crumbs button"); if (c && c.dataset.path !== shown) return { el: c, path: c.dataset.path }; return null; };
  [grid, $("#crumbs")].forEach(z => {
    z.addEventListener("dragover", e => { if (!drag) return; const t = dropTarget(e); document.querySelectorAll(".drop").forEach(x => x !== (t && t.el) && x.classList.remove("drop")); if (t) { e.preventDefault(); t.el.classList.add("drop"); } });
    z.addEventListener("drop", e => {
      const t = dropTarget(e); document.querySelectorAll(".drop").forEach(x => x.classList.remove("drop"));
      if (!t || !drag) return; e.preventDefault();
      typeRun(`mv ${nameArg(drag)} ${S.rel(t.path)}/`, { from: t.el, label: "السحب والإفلات" }); drag = null;
    });
  });
  grid.addEventListener("dragend", () => { drag = null; document.querySelectorAll(".drop").forEach(x => x.classList.remove("drop")); });

  /* right-click menus show the equivalent command next to every action */
  const ctx = $("#ctx");
  grid.addEventListener("contextmenu", e => {
    e.preventDefault();
    const el = e.target.closest(".fi");
    let items;
    if (el) {
      const name = el.dataset.name, isDir = el.dataset.kind === "dir"; select(name);
      items = [
        ["فتح", isDir ? "cd" : "cat", () => open(name, el)],
        !isDir && ["تحرير في nano", "nano", () => typeRun("nano " + nameArg(name), { from: el, label: "Edit" })],
        null,
        ["نسخ (Copy)", "cp", () => copy(name, false)], ["قص (Cut)", "mv", () => copy(name, true)],
        ["إعادة التسمية (F2)", "mv", () => rename(name, el)],
        ["حذف (Delete)", isDir ? "rm -r" : "rm", () => del(name, el)],
        null,
        ["الخصائص والصلاحيات", "chmod", () => openProps(shown + "/" + name)]
      ];
    } else {
      items = [
        ["مجلد جديد", "mkdir", () => newItem(true, grid)], ["ملف جديد", "touch", () => newItem(false, grid)],
        clip && [clip.cut ? "لصق (نقل)" : "لصق", clip.cut ? "mv" : "cp", () => paste(grid)],
        null,
        [showHidden ? "إخفاء الملفات المخفية" : "إظهار الملفات المخفية (Ctrl+H)", showHidden ? "ls" : "ls -a", () => toggleHidden()],
        ["المسار الحالي", "pwd", () => typeRun("pwd", { from: grid, label: "المسار الحالي" })],
        ["شجرة المجلد", "tree", () => typeRun("tree", { from: grid, label: "شجرة المجلد" })]
      ];
    }
    const list = items.filter(x => x !== false && x !== undefined);
    ctx.innerHTML = list.map((it, i) => it ? `<button data-i="${i}"><span>${esc(it[0])}</span><code>${esc(it[1])}</code></button>` : "<hr>").join("");
    ctx.onclick = ev => { const b = ev.target.closest("button"); if (!b) return; ctx.hidden = true; list[+b.dataset.i][2](); };
    ctx.hidden = false;
    ctx.style.left = Math.min(e.clientX, innerWidth - ctx.offsetWidth - 8) + "px"; ctx.style.top = Math.min(e.clientY, innerHeight - ctx.offsetHeight - 8) + "px";
  });
  document.addEventListener("click", e => { if (!e.target.closest("#ctx")) ctx.hidden = true; });
  document.addEventListener("keydown", e => { if (e.key === "Escape") { ctx.hidden = true; $("#props").hidden = true; } });

  function openViewer(path) {
    const n = V.get(path); if (!n || n.type !== "file") return;
    let t = ""; try { t = V.read(path); } catch (e) { return; }
    $("#vName").textContent = n.name; $("#vText").textContent = t || "(الملف فارغ)";
    $("#viewer").hidden = false; pulse(path);
  }
  function closeViewer() { $("#viewer").hidden = true; }
  $("#vClose").addEventListener("click", closeViewer);

  /* ---- Properties: Basic + Permissions. Every checkbox is a chmod command. ---- */
  function openProps(path) {
    const n = V.get(path); if (!n) return;
    const name = path.split("/").pop(), WHO = [["u", "المالك (Owner)", n.owner], ["g", "المجموعة (Group)", n.group], ["o", "الآخرون (Others)", ""]];
    const target = () => { const r = S.rel(path); return r === "." ? S.q(name) : r; };
    const box = $("#props");
    box.innerHTML = `<div class="pr-card card" dir="rtl"><div class="pr-head"><b>خصائص «${esc(name)}»</b><button class="ic" data-x>✕</button></div>
      <div class="pr-basic"><div><small>النوع</small><b>${n.type === "dir" ? "مجلد (d)" : "ملف عادي (-)"}</b></div><div><small>الحجم</small><b dir="ltr">${V.size(n)} bytes</b></div><div><small>المكان</small><b dir="ltr">${esc(path.replace(/\/[^/]*$/, "") || "/")}</b></div></div>
      <div class="pr-perm"><b>الصلاحيات (Permissions)</b>
        <table><tr><th></th><th>قراءة r</th><th>كتابة w</th><th>تنفيذ x</th></tr>
        ${WHO.map(([k, label, who], wi) => `<tr><td>${label}${who ? ` <code>${esc(who)}</code>` : ""}</td>${[0, 1, 2].map(b => `<td><input type="checkbox" data-w="${k}" data-b="${"rwx"[b]}" ${n.mode[wi * 3 + b] !== "-" ? "checked" : ""}></td>`).join("")}</tr>`).join("")}</table>
        <div class="pr-str" dir="ltr"><span>${n.type === "dir" ? "d" : "-"}<b class="u">${n.mode.slice(0, 3)}</b><b class="g">${n.mode.slice(3, 6)}</b><b class="o">${n.mode.slice(6)}</b></span><span>= ${V.toNum(n.mode)}</span></div>
        <small>${n.type === "dir" ? "للمجلد: r عرض المحتويات (ls)، وw إضافة العناصر وحذفها، وx الدخول إليه (cd)." : "للملف: r قراءة المحتوى، وw تعديله، وx تشغيله كبرنامج."}</small></div>
      <div class="md-btns"><button class="btn sm" data-ls>عرض في الطرفية (ls -l)</button></div></div>`;
    box.hidden = false;
    box.querySelector("[data-x]").onclick = () => { box.hidden = true; };
    box.onclick = e => { if (e.target === box) box.hidden = true; };
    box.querySelector("[data-ls]").onclick = () => typeRun("ls -l " + target(), { from: box.querySelector("[data-ls]"), label: "Properties" });
    box.querySelectorAll("input[type=checkbox]").forEach(cb => cb.addEventListener("change", () => {
      const spec = `${cb.dataset.w}${cb.checked ? "+" : "-"}${cb.dataset.b}`;
      typeRun(`chmod ${spec} ${target()}`, { from: cb, label: `تبويب Permissions: ${cb.checked ? "إضافة" : "إزالة"} ${cb.dataset.b} لـ ${cb.dataset.w}` });
    }));
  }

  /* ================= Settings → Users ================= */
  let unlocked = false;
  function paintSettings() {
    const box = $("#settingsApp"); if (box.hidden) return;
    const users = V.accounts().users.filter(u => u.uid >= 1000);
    const isAdmin = u => u.admin || V.groupsOf(u.name).includes("sudo");
    box.innerHTML = `<div class="st-head"><div><b>Users</b><small>إدارة حسابات المستخدمين</small></div>
        <button class="btn sm ${unlocked ? "" : "primary"}" data-s="unlock">${unlocked ? "🔓 Unlocked" : "🔒 Unlock…"}</button></div>
      <p class="st-note">${unlocked ? "يمكنك الآن إضافة المستخدمين وتعديلهم. كل إجراء هنا يُكتب أمراً في الطرفية." : "تعديل المستخدمين يحتاج كلمة مرور المدير، كما في Ubuntu. اضغط Unlock."}</p>
      <div class="st-users">${users.map(u => `<div class="st-user"><span class="av">${esc(u.name[0].toUpperCase())}</span><div><b>${esc(u.name)}</b><small>${isAdmin(u) ? "Administrator" : "Standard"} · <span dir="ltr">${esc(u.home)}</span>${V.isDir(u.home) ? "" : " (لا يوجد مجلد)"}</small><div class="st-groups">${V.groupsOf(u.name).map(g => `<code>${esc(g)}</code>`).join("")}</div></div>
        ${u.name === "student" ? '<small class="me">أنت</small>' : `<div class="st-btns"><button class="btn sm" data-s="pass" data-u="${esc(u.name)}" ${unlocked ? "" : "disabled"}>Password</button><button class="btn sm danger" data-s="del" data-u="${esc(u.name)}" ${unlocked ? "" : "disabled"}>Remove</button></div>`}</div>`).join("")}</div>
      <button class="btn primary" data-s="add" ${unlocked ? "" : "disabled"}>＋ Add User…</button>`;
  }
  $("#settingsApp").addEventListener("click", async e => {
    const b = e.target.closest("[data-s]"); if (!b) return;
    const k = b.dataset.s, u = b.dataset.u;
    if (k === "unlock" && !unlocked) {
      const pw = await ask("Authentication Required", "تعديل المستخدمين يحتاج كلمة مرور المدير. كلمة المرور في المعمل: 123", "", () => "", true);
      if (pw === "123") { unlocked = true; S.state.sudoOk = true; paintSettings(); toast("🔓 فُتح القفل. ستُنفذ الإجراءات بـ sudo"); } else if (pw != null) toast("كلمة المرور غير صحيحة");
    }
    if (k === "add") {
      const f = await form("Add User", [["name", "اسم المستخدم (Username)", ""], ["type", "نوع الحساب", "Standard", ["Standard", "Administrator"]], ["pw", "كلمة المرور (اختياري)", ""]],
        v => [`sudo useradd -m -s /bin/bash ${v.name || "NAME"}`, v.type === "Administrator" ? `sudo usermod -aG sudo ${v.name || "NAME"}` : "", v.pw ? `sudo passwd ${v.name || "NAME"}` : ""].filter(Boolean).join("\n"));
      if (!f) return;
      if (!/^[a-zA-Z_][\w-]*$/.test(f.name)) { toast("اسم المستخدم يبدأ بحرف إنجليزي ولا يحتوي مسافات"); return; }
      await typeRun(`sudo useradd -m -s /bin/bash ${f.name}`, { from: b, label: "Settings ← Add User" });
      if (f.type === "Administrator") await typeRun(`sudo usermod -aG sudo ${f.name}`, { from: b, label: "Account Type: Administrator" });
      if (f.pw) await typeRun(`sudo passwd ${f.name}`, { from: b, label: "Set Password", answers: [f.pw, f.pw] });
    }
    if (k === "pass") {
      const pw = await ask("Change Password", `كلمة المرور الجديدة للمستخدم ${u}:`, "", () => "", true);
      if (pw) typeRun(`sudo passwd ${u}`, { from: b, label: "Settings ← Password", answers: [pw, pw] });
    }
    if (k === "del") {
      const r = await choose(`حذف المستخدم ${u}`, "هل تريد حذف ملفات المستخدم أيضاً؟", [["delete", "حذف الملفات", `sudo userdel -r ${u}`], ["keep", "الإبقاء على الملفات", `sudo userdel ${u}`]]);
      if (r) typeRun(r === "delete" ? `sudo userdel -r ${u}` : `sudo userdel ${u}`, { from: b, label: "Settings ← Remove User" });
    }
  });
  $("#apps").addEventListener("click", e => {
    const b = e.target.closest("[data-app]"); if (!b) return;
    const app = b.dataset.app;
    document.querySelectorAll("#apps button").forEach(x => x.classList.toggle("on", x === b));
    $("#filesApp").hidden = app !== "files"; $("#settingsApp").hidden = app !== "settings";
    document.querySelectorAll("[data-for=files]").forEach(x => { x.style.visibility = app === "files" ? "" : "hidden"; });
    $("#gstatus").hidden = app !== "files";
    paintSettings();
  });

  /* ================= man pager / nano ================= */
  let pagerOn = false;
  function openPager(pg) {
    $("#pgText").innerHTML = segsHtml(pg.segs);
    $("#pgFoot").innerHTML = ` Manual page ${esc(pg.title.replace("man ", ""))}(1) line 1 (press h for help or q to quit)<b>اضغط q للخروج</b>`;
    $("#pager").hidden = false; $("#pgText").scrollTop = 0; pagerOn = true; $("#pager").tabIndex = -1; $("#pager").focus();
  }
  function closePager() { if (!pagerOn) return; pagerOn = false; $("#pager").hidden = true; tin.focus(); toast("q = quit: خرجت من صفحة الدليل"); }
  $("#pager").addEventListener("keydown", e => {
    const t = $("#pgText");
    if (e.key === "q" || e.key === "Q" || e.key === "Escape") { e.preventDefault(); closePager(); }
    else if (e.key === " " || e.key === "PageDown" || e.key === "f") { e.preventDefault(); t.scrollTop += t.clientHeight - 30; }
    else if (e.key === "b" || e.key === "PageUp") { e.preventDefault(); t.scrollTop -= t.clientHeight - 30; }
    else if (e.key === "ArrowDown" || e.key === "j" || e.key === "Enter") { e.preventDefault(); t.scrollTop += 22; }
    else if (e.key === "ArrowUp" || e.key === "k") { e.preventDefault(); t.scrollTop -= 22; }
  });
  $("#pgFoot").addEventListener("click", closePager);
  $("#pager").addEventListener("mousedown", () => setTimeout(() => $("#pager").focus()));

  let nanoPath = null, nanoOrig = "", nanoAsk = false, nanoRO = false, nanoClip = "";
  function openNano(ed) {
    const path = ed.path, n = V.get(path);
    nanoPath = path; nanoRO = ed.readonly; nanoAsk = false;
    try { nanoOrig = n ? V.read(path) : ""; } catch (e) { nanoOrig = ""; }
    $("#nFile").textContent = path.split("/").pop(); $("#nMod").textContent = n ? (nanoRO ? "[ Read Only ]" : "") : "[ New File ]";
    $("#nText").value = nanoOrig; $("#nMsg").innerHTML = n ? `<b>[ Read ${nanoOrig.split("\n").length - (nanoOrig.endsWith("\n") ? 1 : 0)} lines ]</b>` : "";
    $("#nano").hidden = false; $("#nText").focus();
  }
  function nanoSave() {
    if (nanoRO) { $("#nMsg").innerHTML = "<b>[ Error writing: Permission denied ]</b>"; return false; }
    try { V.write(nanoPath, "/", $("#nText").value, false); } catch (e) { $("#nMsg").innerHTML = "<b>[ Error writing: Permission denied ]</b>"; return false; }
    nanoOrig = $("#nText").value; $("#nMod").textContent = "";
    $("#nMsg").innerHTML = `<b>[ Wrote ${nanoOrig.split("\n").length - (nanoOrig.endsWith("\n") ? 1 : 0)} lines ]</b>`;
    toast("💾 Ctrl+O حفظ الملف، ويظهر التعديل في الواجهة");
    onCommand({ line: "nano", source: "cli", cmds: ["nano"], ok: true, segs: [], did: [], fx: [], cwd: S.state.cwd, cwdBefore: S.state.cwd, nanoSaved: nanoPath });
    save(); return true;
  }
  function nanoExit(force) {
    if (!force && $("#nText").value !== nanoOrig) { nanoAsk = true; $("#nMsg").innerHTML = "<b>Save modified buffer?  Y Yes   N No   ^C Cancel</b>"; return; }
    $("#nano").hidden = true; nanoPath = null; tin.focus();
    print('<span class="t-dim">[nano closed]</span>');
  }
  $("#nText").addEventListener("keydown", e => {
    if (nanoAsk) {
      e.preventDefault();
      const k = e.key.toLowerCase();
      if (k === "y") { if (nanoSave()) nanoExit(true); } else if (k === "n") nanoExit(true); else if (e.ctrlKey && k === "c") { nanoAsk = false; $("#nMsg").innerHTML = "<b>[ Cancelled ]</b>"; }
      return;
    }
    if (!e.ctrlKey) { setTimeout(() => { $("#nMod").textContent = $("#nText").value !== nanoOrig ? "Modified" : (nanoRO ? "[ Read Only ]" : ""); }); return; }
    const k = e.key.toLowerCase();
    if (k === "o" || k === "s") { e.preventDefault(); nanoSave(); }
    if (k === "x") { e.preventDefault(); nanoExit(false); }
    if (k === "g") { e.preventDefault(); $("#nMsg").innerHTML = "<b>^O حفظ · ^X خروج · ^K قص سطر · ^U لصق</b>"; }
    if (k === "k") { e.preventDefault(); cutLine(); }
    if (k === "u") { e.preventDefault(); pasteLine(); }
  });
  function cutLine() { const t = $("#nText"), v = t.value, s = v.lastIndexOf("\n", t.selectionStart - 1) + 1; let en = v.indexOf("\n", t.selectionStart); en = en < 0 ? v.length : en + 1; nanoClip = v.slice(s, en); t.value = v.slice(0, s) + v.slice(en); t.selectionStart = t.selectionEnd = s; $("#nMod").textContent = "Modified"; }
  function pasteLine() { const t = $("#nText"), v = t.value, s = v.lastIndexOf("\n", t.selectionStart - 1) + 1; t.value = v.slice(0, s) + nanoClip + v.slice(s); t.selectionStart = t.selectionEnd = s + nanoClip.length; $("#nMod").textContent = "Modified"; }
  $("#nano .n-foot").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    ({ save: nanoSave, exit: () => nanoExit(false), cut: cutLine, paste: pasteLine, help: () => { $("#nMsg").innerHTML = "<b>^O حفظ · ^X خروج · ^K قص سطر · ^U لصق</b>"; } })[b.dataset.n]();
    if (!$("#nano").hidden) $("#nText").focus();
  });

  /* ================= dialogs ================= */
  function ask(title, text, value, preview, secret) {
    return new Promise(resolve => {
      const m = $("#modal"), inp = $("#mdInput");
      $("#mdTitle").textContent = title; $("#mdText").textContent = text; $("#mdBody").innerHTML = "";
      inp.hidden = value == null; inp.value = value || ""; inp.type = "text"; inp.classList.toggle("secret", !!secret); inp.autocomplete = "off";
      const upd = () => { const t = preview(inp.value.trim()); $("#mdPrev").hidden = !t; $("#mdPrev").textContent = t; };
      upd(); inp.oninput = upd;
      m.hidden = false;
      if (value != null) { inp.focus(); const dot = inp.value.lastIndexOf("."); inp.setSelectionRange(0, dot > 0 ? dot : inp.value.length); } else $("#mdOk").focus();
      const close = v => { m.hidden = true; inp.onkeydown = null; inp.classList.remove("secret"); resolve(v); };
      $("#mdOk").onclick = () => close(value == null ? true : inp.value.trim() || null);
      $("#mdNo").onclick = () => close(null);
      inp.onkeydown = e => { if (e.key === "Enter") $("#mdOk").click(); if (e.key === "Escape") close(null); };
      m.onclick = e => { if (e.target === m) close(null); };
    });
  }
  function form(title, fields, preview) {
    return new Promise(resolve => {
      const m = $("#modal");
      $("#mdTitle").textContent = title; $("#mdText").textContent = "ستُكتب الأوامر التالية في الطرفية:"; $("#mdInput").hidden = true;
      $("#mdBody").innerHTML = fields.map(([k, label, v, opts]) => `<div class="field"><label>${esc(label)}</label>${opts ? `<select class="input" data-f="${k}">${opts.map(o => `<option ${o === v ? "selected" : ""}>${esc(o)}</option>`).join("")}</select>` : `<input class="input mono" dir="ltr" data-f="${k}" value="${esc(v)}" ${k === "pw" ? 'class="input mono secret" autocomplete="off"' : ""}>`}</div>`).join("");
      const vals = () => Object.fromEntries([...m.querySelectorAll("[data-f]")].map(x => [x.dataset.f, x.value.trim()]));
      const upd = () => { $("#mdPrev").hidden = false; $("#mdPrev").textContent = preview(vals()); };
      m.querySelectorAll("[data-f]").forEach(x => x.addEventListener("input", upd)); upd();
      m.hidden = false; m.querySelector("[data-f]").focus();
      const close = v => { m.hidden = true; $("#mdBody").innerHTML = ""; resolve(v); };
      $("#mdOk").onclick = () => close(vals()); $("#mdNo").onclick = () => close(null);
    });
  }
  function choose(title, text, opts) {
    return new Promise(resolve => {
      const m = $("#modal");
      $("#mdTitle").textContent = title; $("#mdText").textContent = text; $("#mdInput").hidden = true; $("#mdPrev").hidden = true;
      $("#mdBody").innerHTML = `<div class="md-choose">${opts.map(([k, label, cmd]) => `<button class="btn" data-c="${k}"><span>${esc(label)}</span><code dir="ltr">${esc(cmd)}</code></button>`).join("")}</div>`;
      m.hidden = false;
      const close = v => { m.hidden = true; $("#mdBody").innerHTML = ""; resolve(v); };
      $("#mdBody").onclick = e => { const b = e.target.closest("[data-c]"); if (b) close(b.dataset.c); };
      $("#mdOk").onclick = () => close(null); $("#mdNo").onclick = () => close(null);
    });
  }

  /* ================= points, ranks, dictionary ================= */
  const RANKS = [[0, "متدرب"], [120, "فني"], [320, "فني أول"], [650, "مسؤول نظام"], [1100, "root 👑"]];
  const rankOf = xp => RANKS.filter(x => xp >= x[0]).pop()[1];
  function paintXP(bump) {
    let r = RANKS[0], next = null;
    RANKS.forEach((x, i) => { if (prog.xp >= x[0]) { r = x; next = RANKS[i + 1]; } });
    $("#xp").textContent = prog.xp; $("#rank").textContent = r[1];
    $("#xpBar").style.width = next ? ((prog.xp - r[0]) / (next[0] - r[0]) * 100) + "%" : "100%";
    if (bump) { const x = $(".xp"); x.classList.remove("bump"); void x.offsetWidth; x.classList.add("bump"); }
    $("#dictCount").textContent = prog.learned.length;
  }
  function addXP(n) { const before = rankOf(prog.xp); prog.xp += n; paintXP(true); const now = rankOf(prog.xp); if (now !== before) { toast(`🏅 ترقية: ${now}`, "win"); confetti(); } }
  function learn(res) {
    if (!res.ok && res.errCode === "NOTFOUND") return;
    res.cmds.forEach(c => {
      if (!D[c] || prog.learned.includes(c)) return;
      prog.learned.push(c);
      toast(`✨ أُضيف إلى دليلك: <code>${esc(c)}</code> · ${esc(D[c].ar)}`, "cmd");
      addXP(5);
    });
    if (!$("#dict").hidden) paintDict();
  }
  let dictCur = null;
  function paintDict() {
    const all = Object.keys(D).sort();
    $("#dList").innerHTML = all.map(k => `<button class="${prog.learned.includes(k) ? "got" : "lock"} ${dictCur === k ? "cur" : ""}" data-k="${k}">${k}</button>`).join("");
    const k = dictCur, d = D[k];
    if (!d) { $("#dDetail").innerHTML = `<p>الأوامر التي استخدمتها تظهر باللون البرتقالي. اختر أي أمر لعرض شرحه، أو اكتب <code>man</code> ثم اسم الأمر في الطرفية.</p>`; return; }
    $("#dDetail").innerHTML = `<h3>${esc(k)} <small>${esc(d.full)} · ${esc(d.ar)}</small></h3><p>${esc(d.what)}</p><div class="syn">${esc(d.syntax)}</div>` +
      (d.opts ? `<b>الخيارات (Options)</b><table>${Object.entries(d.opts).map(([o, t]) => `<tr><td>${esc(o)}</td><td>${esc(t)}</td></tr>`).join("")}</table>` : "") +
      (d.gui ? `<p>🖱 <b>في الواجهة الرسومية:</b> ${esc(d.gui)}</p>` : "") +
      (d.ex ? `<b>أمثلة</b>${d.ex.map(([c, t]) => `<div class="try"><code>${esc(c)}</code><small>${esc(t)}</small><button class="btn sm" data-try="${esc(c)}">جرّب</button></div>`).join("")}` : "");
  }
  $("#dictBtn").addEventListener("click", () => { $("#dict").hidden = !$("#dict").hidden; paintDict(); });
  $("#dictClose").addEventListener("click", () => { $("#dict").hidden = true; });
  $("#dict").addEventListener("click", e => {
    const b = e.target.closest("[data-k]"); if (b) { dictCur = b.dataset.k; paintDict(); }
    const t = e.target.closest("[data-try]"); if (t) { $("#dict").hidden = true; tin.value = t.dataset.try; tin.focus(); liveExplain(); }
  });

  /* ================= the level: stages ================= */
  const ST = () => LEVEL && LEVEL.stages[P.si];
  /* a stage: try it in the lab first, then the explanation (with its animations), then a few easy checks */
  const flowsOf = st => ((st.learn && st.learn.widgets) || []).filter(w => w.w === "flow");
  const checksOf = st => ((st.learn && st.learn.widgets) || []).filter(w => w.w !== "flow");
  /* a part of the lesson: the explanation opens first, then the student does it on the machine; the only questions
     are the lesson's test at the end (practical ticket, then theory exam) */
  const PHASES = st => LM ? [(st.learn || st.coach || (st.tasks && st.tasks.length)) && "tasks", st.ticket && "ticket", st.exam && "exam", st.cert && "cert"].filter(Boolean)
    : ["learn", "tasks", "ticket", "exam", "cert"].filter(k => st[k] && (k !== "tasks" || st.tasks.length));
  let tlog = [], fails = 0, hintOn = false;
  const X = () => ({ V, S, home: V.HOME, cwd: S.state.cwd, has: p => V.exists(p), isDir: p => V.isDir(p), user: n => V.user(n), group: n => V.group(n),
    inGroup: (u, g) => V.groupsOf(u).includes(g), mode: p => (V.get(p) || {}).mode, owner: p => (V.get(p) || {}).owner,
    read: p => { if (!V.get(p)) return ""; try { V.setUser("root"); return V.read(p); } catch (e) { return ""; } finally { V.setUser(S.state.user); } },
    ran: (c, re) => tlog.some(r => r.cmds.includes(c) && r.ok !== false && (!re || re.test(r.line))) });

  function paintStages() {
    if (!LEVEL) return;
    $("#stages").innerHTML = LEVEL.stages.map((s, i) => {
      const done = P.done.includes(s.id), cur = i === P.si;
      const icon = s.ticket ? "🛠" : s.exam ? "📝" : s.cert ? "🏅" : i + 1;
      const open = TEACH || done || cur || i < P.si;
      return `<button class="${done ? "done" : ""} ${cur ? "cur" : ""} ${s.extra ? "extra" : ""}" data-i="${i}" ${open ? "" : "disabled"} title="${esc(s.title)}"><i>${done && !s.cert ? "✓" : icon}</i><span>${esc(s.title)}</span></button>`;
    }).join("");
  }
  $("#stages").addEventListener("click", e => {
    const b = e.target.closest("button[data-i]"); if (!b) return;
    const i = +b.dataset.i, st = LEVEL.stages[i];
    if (TEACH) { enterStage(i); return; }
    if (i === P.si) { if (P.phase === "tasks") showLesson(st, true); else openPhase(); return; }
    if (st.learn) { showLesson(st, true); return; }
  });
  function resetStageState() { P.beat = 0; P.ti = 0; tlog = []; fails = 0; hintOn = false; P.hintUsed = false; P.mouseUsed = false; }
  function enterStage(i) {
    P.si = i; const st = ST(); if (!st) return;
    P.phase = PHASES(st)[0]; resetStageState();
    if ((st.seed || st.setup) && !P.seeded.includes(st.id)) { if (st.seed) V.plant(st.seed, st.seedMeta); if (st.setup) st.setup(V); P.seeded.push(st.id); }
    viewSi = null; save(); paintMission(); openPhase();
    if (LM && LEVEL.coach) { coachEnter(false); return; }
    if (LM) { showView("learn"); $("#readPane").scrollTop = 0; return; }
    if (P.phase === "learn" || P.phase === "tasks") adminSays(`الجزء ${P.si + 1}: ${st.title}`);
  }
  function nextPhase() {
    const st = ST(), list = PHASES(st), k = list.indexOf(P.phase);
    if (k < list.length - 1) { P.phase = list[k + 1]; resetStageState(); save(); paintMission(); openPhase(); return; }
    if (!P.done.includes(st.id)) P.done.push(st.id);
    if (API && LEVEL) API.progress(LEVEL.id, st.id, true, P.scores[st.id] ?? null);
    if (!LM) adminSays(st.doneMsg || "أحسنت، أنهيت هذا الجزء. ننتقل إلى الجزء التالي.");
    if (P.si < LEVEL.stages.length - 1) enterStage(P.si + 1); else { save(); paintMission(); }
  }
  function openPhase() {
    try { openPhaseNow(); } catch (e) { console.error(e); P.phase = PHASES(ST())[0]; P.ti = 0; save(); paintMission(); }
  }
  function openPhaseNow() {
    const st = ST(); if (!st) return;
    if (LM) { $("#lesson").hidden = true; paintRead(); return; }
    if (P.phase === "learn") showLesson(st);
    else if (P.phase === "check") showCheck(st);
    else if (P.phase === "quiz") showQuiz(st.quiz, { title: "اختبار المرحلة: " + st.title, pass: st.pass || 60, onPass: pct => { P.scores[st.id] = Math.max(P.scores[st.id] || 0, pct); addXP(15); nextPhase(); } });
    else if (P.phase === "ticket") showTicket(st);
    else if (P.phase === "exam") showQuiz(st.exam, { title: st.title, pass: st.pass || 70, count: st.count, exam: true, onPass: pct => { prog.scores[LEVEL.id] = Math.max(prog.scores[LEVEL.id] || 0, pct); addXP(Math.round(pct / 2)); nextPhase(); } });
    else if (P.phase === "cert") showCert();
    else $("#lesson").hidden = true;
    if (P.phase === "tasks" || P.phase === "ticket") showView("term");
  }

  function paintMission() {
    if (!LEVEL) return;
    if (LM) { paintRead(); return; }
    $("#mission").hidden = false; paintStages();
    const st = ST(), ph = P.phase;
    $("#mCrit").hidden = true; $("#proWrap").hidden = true; $("#showBtn").hidden = true; $("#hintBtn").hidden = true; $("#mHint").hidden = true;
    const tags = { learn: "📘 الشرح", check: "🧩 تمرين سريع", tasks: "⌨ نفّذ بنفسك", quiz: "✔ أسئلة", ticket: "🛠 الاختبار العملي", exam: "📝 الاختبار النظري", cert: "🏅 الوسام" };
    $("#mTag").textContent = tags[ph] || ""; $("#mStep").textContent = "";
    if (ph === "learn") { $("#mTitle").textContent = st.title; $("#mText").innerHTML = `${st.extra ? '<span class="kb">✦ إثراء · لا يدخل في الاختبار</span> ' : ""}اقرأ الشرح أولاً، ثم تنفّذ بنفسك على الجهاز. <button class="btn sm" data-open>افتح الشرح</button>`; }
    if (ph === "check") { $("#mTitle").textContent = st.title; $("#mText").innerHTML = `تمرين سريع وسهل قبل الجزء التالي. <button class="btn sm" data-open>ابدأ التمرين</button>`; }
    if (ph === "quiz") { $("#mTitle").textContent = st.title; $("#mText").innerHTML = `أسئلة قصيرة للتأكد من فهم الجزء. <button class="btn sm" data-open>ابدأ</button>`; }
    if (ph === "exam") { $("#mTitle").textContent = st.title; $("#mText").innerHTML = `أسئلة على كل أجزاء الدرس (ما عدا الإثراء). النجاح من ${st.pass || 50}%، ويمكنك الإعادة. <button class="btn sm" data-open>ابدأ</button>`; }
    if (ph === "cert") { $("#mTitle").textContent = "أنهيت الدرس 🎉"; $("#mText").innerHTML = `درجتك في الاختبار النظري ${prog.scores[LEVEL.id] || 0}%، وفُتح الدرس التالي. <button class="btn sm" data-open>عرض الوسام والشهادة</button> <a class="btn sm" href="index.html">قائمة الدروس</a>`; }
    if (ph === "tasks") {
      const t = st.tasks[P.ti];
      $("#mTitle").textContent = t.title;
      $("#mText").innerHTML = (t.cli ? '<span class="kb">⌨ تُحسب بالكتابة</span> ' : "") + t.text;
      $("#mStep").textContent = `${P.ti + 1}/${st.tasks.length}`;
      if (st.learn) $("#mText").insertAdjacentHTML("beforeend", ' <button class="btn sm" data-learn type="button">📘 الشرح</button>');
      $("#hintBtn").hidden = !t.hint; $("#mHint").innerHTML = "💡 " + W.txt(t.hint || ""); $("#mHint").hidden = !hintOn;
      $("#showBtn").hidden = !(t.show && fails >= 3);
    }
    if (ph === "ticket") {
      const tk = st.ticket, got = P.crit[st.id] || [];
      $("#mTitle").textContent = tk.title;
      $("#mText").innerHTML = `${tk.brief} <button class="btn sm" data-brief>نص المهمة</button>`;
      $("#mCrit").hidden = false;
      $("#mCrit").innerHTML = tk.criteria.map((c, i) => `<li class="${got.includes(i) ? "ok" : ""}">${got.includes(i) ? "✓" : "○"} ${W.txt(c.text)}</li>`).join("");
      $("#proWrap").hidden = !!tk.gui; $("#proMode").checked = !!P.pro;
      $("#hintBtn").hidden = !tk.hints; $("#mHint").hidden = !hintOn;
      if (tk.hints) { const next = tk.criteria.findIndex((c, i) => !got.includes(i)); $("#mHint").innerHTML = "💡 " + W.txt(tk.hints[Math.max(0, next)] || tk.hints[0]); }
      $("#showBtn").hidden = !(fails >= 3 && tk.solution);
    }
    const mt = $("#mText");
    mt.querySelector("[data-open]")?.addEventListener("click", openPhase);
    mt.querySelector("[data-learn]")?.addEventListener("click", () => showLesson(st, true));
    mt.querySelector("[data-brief]")?.addEventListener("click", () => showTicket(st, true));
    lockGui(ph === "ticket" && P.pro && !st.ticket.gui);
  }

  /* every command (typed or from the mouse) is checked against the current task or the ticket */
  function onCommand(res) {
    if (!LEVEL) return;
    const st = ST(); if (!st) return;
    if (LEVEL.coach && P.phase === "tasks") { coachCommand(res); return; }
    if (P.phase === "tasks") {
      const t = st.tasks[P.ti]; if (!t) return;
      if (t.cli && res.source !== "cli") { if (res.source === "gui") toast("هذه المهمة تُحسب بالكتابة فقط ⌨. اكتب الأمر نفسه في الطرفية"); return; }
      let ok = false; try { ok = !!t.check(res, X()); } catch (e) { ok = false; }
      if (ok) {
        addXP(10); fails = 0; hintOn = false;
        toast(`✅ ${esc(t.title)}`, "win"); flashMission();
        if (P.ti < st.tasks.length - 1) { P.ti++; save(); setTimeout(() => { paintMission(); if (LM) focusStep(); }, 450); }
        else if (LM) { P.ti = st.tasks.length; save(); setTimeout(() => { paintRead(); showView("learn"); focusStep(true); toast("🎉 أنهيت خطوات هذه النقطة", "win"); }, 600); }
        else setTimeout(nextPhase, 600);
      } else if (!res.nanoSaved) { fails++; if (fails === 3 && t.show) { $("#showBtn").hidden = false; if (LM) paintRead(); toast("يمكنك الآن عرض الحل من زر «اعرض الحل»"); } }
      return;
    }
    if (P.phase === "ticket") {
      tlog.push(res);
      if (res.source === "gui") P.mouseUsed = true;
      if (!res.ok) fails++;
      const tk = st.ticket, got = P.crit[st.id] = P.crit[st.id] || [];
      let changed = false;
      tk.criteria.forEach((c, i) => { if (got.includes(i)) return; let ok = false; try { ok = !!c.check(X(), res); } catch (e) {} if (ok) { got.push(i); changed = true; addXP(10); } });
      if (changed) { flashMission(); toast("✓ تحقق شرط من شروط المهمة", "win"); }
      if (got.length === tk.criteria.length) {
        const stars = 1 + (P.hintUsed ? 0 : 1) + (!P.hintUsed && (tk.gui || (P.pro && !P.mouseUsed)) ? 1 : 0);
        P.stars[st.id] = Math.max(P.stars[st.id] || 0, stars); addXP(stars * 20); confetti();
        paintMission(); if (LM && LEVEL.coach) coachTicketDone(st, stars); else if (LM) { showView("learn"); focusStep(true); } else showTicketDone(st, stars);
      } else paintMission();
      save();
    }
  }
  function flashMission() { const m = $("#mission"); m.classList.remove("done"); void m.offsetWidth; m.classList.add("done"); }
  $("#hintBtn").addEventListener("click", () => { hintOn = !hintOn; P.hintUsed = true; $("#mHint").hidden = !hintOn; });
  $("#showBtn").addEventListener("click", () => {
    const st = ST(), got = P.crit[st.id] || [];
    const show = P.phase === "tasks" ? st.tasks[P.ti].show : P.phase === "ticket" ? (st.ticket.solution || [])[st.ticket.criteria.findIndex((c, i) => !got.includes(i))] : null;
    if (!show) return;
    P.hintUsed = true;
    tin.value = show; tin.focus(); liveExplain(); toast("كُتب الحل في الطرفية. اقرأ التحليل في الأسفل ثم اضغط Enter");
  });
  $("#proMode").addEventListener("change", () => { P.pro = $("#proMode").checked; if (P.pro) P.mouseUsed = false; lockGui(P.pro); save(); toast(P.pro ? "⌨ وضع «بدون فأرة»: الواجهة للعرض فقط، والنجمة الثالثة متاحة" : "عادت الفأرة للعمل"); });
  function lockGui(on) { $("#guiPane").classList.toggle("locked", !!on); $("#gLock").hidden = !on; }


  /* ================= the lesson column (lesson mode) =================
     The student reads the lesson from top to bottom: the map of the lesson (numbered points), then the current point:
     🎯 what you will learn → 📘 the explanation → 🛠 apply it on the machine, step by step → 📌 the summary → next.
     The terminal shows the current step in its own bar, so on a phone the student always knows what to type. */
  let viewSi = null, mapOpen = !matchMedia("(max-width:999px)").matches;
  const kindOf = s => s.ticket ? "ticket" : s.exam ? "exam" : s.cert ? "cert" : "part";
  const list = a => `<ul>${a.map(x => `<li>${W.txt(x)}</li>`).join("")}</ul>`;
  function paintRead() {
    if (!LM) return;
    if (LEVEL.coach) { paintCoach(); return; }
    const all = LEVEL.stages, cur = P.si, si = viewSi ?? cur, st = all[si], review = si !== cur;
    const doneN = all.filter(s => P.done.includes(s.id)).length;
    const map = all.map((s, i) => {
      const done = P.done.includes(s.id), on = i === cur, k = kindOf(s), open = done || on;
      const ic = done && k !== "cert" ? "✓" : k === "ticket" ? "🛠" : k === "exam" ? "📝" : k === "cert" ? "🏅" : i + 1;
      return `<li class="${done ? "done" : ""} ${on ? "cur" : ""} ${i === si ? "view" : ""}"><button type="button" data-si="${i}" ${open ? "" : "disabled"}><i>${ic}</i><span>${esc(s.title)}${s.extra ? ' <em class="xtra">✦ إثراء</em>' : ""}</span>${on ? "<small>أنت هنا</small>" : ""}</button></li>`;
    }).join("");
    const pane = $("#readPane"), keep = pane.scrollTop;
    pane.innerHTML = `<header class="rd-head"><div class="rd-eyebrow">المحاضرة ${LEVEL.lecture || LEVEL.num} · ${all.length} خطوات</div><h1>${esc(LEVEL.title.replace(/^الدرس \d+ · /, ""))}</h1>
        <div class="rd-prog"><span class="pbar"><i style="width:${Math.round(doneN / all.length * 100)}%"></i></span><small>${doneN} من ${all.length}</small></div></header>
      <details class="rd-map" ${mapOpen ? "open" : ""}><summary><b>🗺 خريطة الدرس</b><small>أنت في الخطوة ${cur + 1} من ${all.length}</small></summary><ol>${map}</ol></details>
      <article class="rd-point">${review ? `<div class="rd-review">👀 تراجع خطوة أنهيتها. <button class="btn sm" type="button" data-back>ارجع إلى خطوتك الحالية ←</button></div>` : ""}${pointHtml(st, si, review)}</article>`;
    pane.scrollTop = keep;
    pane.querySelectorAll(".rd-flow").forEach(el => { const w = flowsOf(st)[+el.dataset.w]; if (w) W.flow(el, w, () => {}); });
    paintStepbar();
  }
  function pointHtml(st, si, review) {
    const k = kindOf(st), L = st.learn || {};
    if (k === "part") {
      const n = LEVEL.stages.filter((s, i) => i <= si && kindOf(s) === "part").length;
      const tasks = st.tasks || [], ti = review ? tasks.length : P.ti, done = ti >= tasks.length;
      const steps = tasks.map((t, j) => {
        if (j < ti) return `<li class="done"><b><i>✓</i>${esc(t.title)}</b>${t.show ? `<code dir="ltr">${esc(t.show)}</code>` : ""}</li>`;
        if (j > ti) return `<li class="todo"><b><i>${j + 1}</i>${esc(t.title)}</b></li>`;
        return `<li class="cur"><b><i>${j + 1}</i>${esc(t.title)}</b><p>${t.text}</p>${t.cli ? '<span class="kb">⌨ تُحسب بالكتابة في الطرفية</span>' : '<span class="kb gui">🖱 بالفأرة في Files</span>'}
          <div class="rd-btns"><button class="btn sm primary rd-go" type="button" data-go="${t.cli ? "term" : "gui"}">${t.cli ? "⌨ افتح الطرفية" : "📁 افتح Files"}</button>${t.hint ? '<button class="btn sm" type="button" data-hint>💡 تلميح</button>' : ""}${t.show && fails >= 3 ? '<button class="btn sm" type="button" data-show>▶ اعرض الحل</button>' : ""}</div>
          ${t.hint ? `<p class="rd-hint" ${hintOn ? "" : "hidden"}>💡 ${W.txt(t.hint)}</p>` : ""}</li>`;
      }).join("");
      return `<div class="rd-kicker">النقطة ${n}${st.extra ? ' · <span class="xtra">✦ إثراء: لا تدخل في الاختبار</span>' : ""}</div><h2>${esc(st.title)}</h2>
        ${L.goals ? `<section class="rd-goals"><b>🎯 في هذه النقطة ستتعلم</b>${list(L.goals)}</section>` : ""}
        <section class="rd-learn"><h3>📘 الشرح</h3><div class="prose">${L.html || ""}</div>${flowsOf(st).map((w, i) => `<div class="wdg rd-flow" data-w="${i}"></div>`).join("")}</section>
        ${tasks.length ? `<section class="rd-do" id="rdDo"><h3>🛠 طبّق الآن على الجهاز</h3><p class="rd-sub">نفّذ الخطوات بالترتيب. كل خطوة تتحقق تلقائياً بمجرد تنفيذها${matchMedia("(max-width:999px)").matches ? "، والطرفية في التبويب ⌨ أعلى الشاشة" : "، والطرفية بجانبك على اليسار"}.</p><ol class="rd-steps">${steps}</ol></section>` : ""}
        ${L.summary ? `<section class="rd-sum"><b>📌 الخلاصة</b>${list(L.summary)}</section>` : ""}
        ${review ? "" : `<footer class="rd-foot" id="rdFoot">${done ? `<p class="ok">🎉 أحسنت، أنهيت هذه النقطة.</p><button class="btn primary big" type="button" data-next>${nextLabel(si)} ←</button>` : `<p>أكمل خطوات التطبيق (${ti} من ${tasks.length}) لتنتقل إلى الخطوة التالية.</p>`}</footer>`}`;
    }
    if (k === "ticket") {
      const tk = st.ticket, got = review ? tk.criteria.map((c, i) => i) : (P.crit[st.id] || []), done = got.length === tk.criteria.length, stars = P.stars[st.id] || 0;
      const next = tk.criteria.findIndex((c, i) => !got.includes(i));
      return `<div class="rd-kicker">اختبار الدرس · الجزء الأول</div><h2>🛠 الاختبار العملي: ${esc(tk.title)}</h2>
        <div class="tk-from">${ADMIN_AV}<div><b>${ADMIN.name}</b><small>تذكرة ${esc(tk.id || "")} · ${esc(tk.priority || "")}</small></div></div>
        <div class="prose">${tk.story}</div>
        <section class="rd-do"><h3>المطلوب منك</h3><p class="rd-sub">نفّذ الشروط بأي ترتيب${tk.gui ? " من الواجهة الرسومية (Files و⚙ Settings)" : " في الطرفية"}. كل شرط يُعلَّم تلقائياً عند تحققه.</p>
          <ol class="rd-steps">${tk.criteria.map((c, i) => `<li class="${got.includes(i) ? "done" : i === next ? "cur" : "todo"}"><b><i>${got.includes(i) ? "✓" : i + 1}</i>${W.txt(c.text)}</b></li>`).join("")}</ol>
          ${done || review ? "" : `<div class="rd-btns"><button class="btn sm primary rd-go" type="button" data-go="${tk.gui ? "gui" : "term"}">${tk.gui ? "📁 افتح الواجهة" : "⌨ افتح الطرفية"}</button>${tk.hints ? '<button class="btn sm" type="button" data-hint>💡 تلميح للشرط التالي</button>' : ""}${fails >= 3 && tk.solution ? '<button class="btn sm" type="button" data-show>▶ اعرض الحل</button>' : ""}${tk.gui ? "" : `<label class="pro"><input type="checkbox" data-pro ${P.pro ? "checked" : ""}><span>⌨ بدون فأرة</span></label>`}</div>
          ${tk.hints ? `<p class="rd-hint" ${hintOn ? "" : "hidden"}>💡 ${W.txt(tk.hints[Math.max(0, next)] || "")}</p>` : ""}
          <p class="rd-rule">${tk.gui ? "⭐ عند إنجاز كل الشروط · ⭐⭐⭐ دون استخدام التلميح" : "⭐ عند إنجاز كل الشروط · ⭐⭐ دون تلميح · ⭐⭐⭐ دون تلميح ومع «بدون فأرة»"}</p>`}</section>
        ${review ? "" : `<footer class="rd-foot" id="rdFoot">${done ? `<p class="ok">🎉 نجحت في الاختبار العملي <span class="stars">${"★".repeat(stars)}<i>${"★".repeat(3 - stars)}</i></span></p><p>${esc(tk.doneMsg || "")}</p><button class="btn primary big" type="button" data-next>إلى الاختبار النظري ←</button>${stars < 3 ? ' <button class="btn" type="button" data-again>↻ أعد الاختبار العملي</button>' : ""}` : `<p>أنجزت ${got.length} من ${tk.criteria.length} شروط.</p>`}</footer>`}`;
    }
    if (k === "exam") {
      const best = prog.scores[LEVEL.id];
      return `<div class="rd-kicker">اختبار الدرس · الجزء الثاني</div><h2>📝 الاختبار النظري</h2>
        <div class="prose"><p>أسئلة على كل نقاط الدرس (ما عدا نقاط الإثراء): اختيار من متعدد، وقراءة شاشة الطرفية، وكتابة الأمر، وترتيب أجزائه.</p></div>
        <section class="rd-goals"><b>قبل أن تبدأ</b><ul><li>عدد الأسئلة: ${st.count || st.exam.length}، تُختار عشوائياً في كل محاولة.</li><li>تظهر الإجابة الصحيحة وسببها بعد كل سؤال.</li><li>النجاح من <b>${st.pass}%</b>، والنجاح يفتح الدرس التالي.</li><li>تستطيع إعادة الاختبار، وتُحسب أعلى درجة.</li></ul></section>
        ${review ? "" : `<footer class="rd-foot">${best != null ? `<p>أعلى درجة لك حتى الآن: <b>${best}%</b></p>` : ""}<button class="btn primary big" type="button" data-exam>ابدأ الاختبار النظري ←</button></footer>`}`;
    }
    const pct = prog.scores[LEVEL.id] || 0, nextL = (window.LEVELS || [])[(window.LEVELS || []).indexOf(LEVEL) + 1];
    return `<div class="rd-kicker">نهاية الدرس</div><h2>🏅 أنهيت ${esc(LEVEL.title)}</h2>
      <div class="prose"><p>درجتك في الاختبار النظري <b>${pct}%</b>. أحسنت!</p></div>
      <footer class="rd-foot"><button class="btn primary big" type="button" data-cert>عرض الوسام والشهادة</button>${nextL ? ` <a class="btn big" href="linux.html?l=${nextL.id}">الدرس ${nextL.num}: ${esc(nextL.title.replace(/^الدرس \d+ · /, ""))} ←</a>` : ""} <a class="btn" href="index.html">قائمة الدروس</a></footer>`;
  }
  function nextLabel(si) { const n = LEVEL.stages[si + 1]; return !n ? "إنهاء" : kindOf(n) === "ticket" ? "إلى اختبار الدرس" : "الخطوة التالية: " + n.title; }
  /* the bar on top of the terminal: the step to do now */
  function paintStepbar() {
    const bar = $("#stepbar"); if (!LM) return;
    const st = ST(), k = st && kindOf(st);
    let html = "";
    if (k === "part" && st.tasks && st.tasks.length) {
      const t = st.tasks[P.ti];
      html = t ? `<span class="sb-n">${P.ti + 1}/${st.tasks.length}</span><div><b>${esc(t.title)}</b><small>${t.show && t.cli ? "اكتب: " : ""}${t.show && t.cli ? `<code dir="ltr">${esc(t.show)}</code>` : W.txt(t.text.replace(/<[^>]+>/g, "")).slice(0, 140)}</small></div>`
        : `<span class="sb-n">✓</span><div><b>أنهيت خطوات هذه النقطة</b><small>ارجع إلى الدرس للخلاصة والخطوة التالية.</small></div>`;
    } else if (k === "ticket") {
      const got = P.crit[st.id] || [], n = st.ticket.criteria.length, nx = st.ticket.criteria.findIndex((c, i) => !got.includes(i));
      html = `<span class="sb-n">${got.length}/${n}</span><div><b>🛠 الاختبار العملي</b><small>${nx < 0 ? "أنجزت كل الشروط ✓" : "الشرط التالي: " + W.txt(st.ticket.criteria[nx].text)}</small></div>`;
    }
    bar.hidden = !html;
    bar.innerHTML = html ? html + '<button class="btn sm" type="button" data-learn>📘 الدرس</button>' : "";
    const g = $("#gstep"); if (g) { g.hidden = !html; g.innerHTML = bar.innerHTML; }
  }
  /* bring the current step (or the footer) into view in the lesson column */
  function focusStep(foot) {
    const pane = $("#readPane"), el = pane.querySelector(foot ? "#rdFoot" : ".rd-steps .cur") || pane.querySelector("#rdDo");
    if (el) el.scrollIntoView({ block: foot ? "end" : "center", behavior: "smooth" });
  }
  if (LM) {
    document.body.classList.add("lm");
    if (LEVEL.coach) { document.body.classList.add("coach"); document.querySelector('#mtabs [data-mv="learn"]').remove(); }
    $("#readPane").hidden = false;
    if (!LEVEL.coach) document.querySelector('#mtabs [data-mv="learn"]').hidden = false;
    $("#guiPane").insertAdjacentHTML("afterbegin", '<div class="stepbar" id="gstep" dir="rtl" hidden></div>');
    $("#readPane").addEventListener("toggle", e => { if (e.target.matches(".rd-map")) mapOpen = e.target.open; }, true);
    $("#readPane").addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      const st = ST();
      if (b.dataset.si != null) { const i = +b.dataset.si; viewSi = i === P.si ? null : i; paintRead(); $("#readPane").querySelector(".rd-point").scrollIntoView({ block: "start" }); return; }
      if (b.hasAttribute("data-back")) { viewSi = null; paintRead(); focusStep(); return; }
      if (b.dataset.go) { showView(b.dataset.go); if (b.dataset.go === "term") tin.focus(); return; }
      if (b.hasAttribute("data-hint")) { hintOn = !hintOn; P.hintUsed = true; paintRead(); return; }
      if (b.hasAttribute("data-show")) { $("#showBtn").click(); showView("term"); return; }
      if (b.hasAttribute("data-next")) { nextPhase(); return; }
      if (b.hasAttribute("data-again")) { P.crit[st.id] = []; resetStageState(); if (st.seed) V.plant(st.seed, st.seedMeta); if (st.setup) st.setup(V); save(); paintRead(); return; }
      if (b.hasAttribute("data-exam")) { showQuiz(st.exam, { title: st.title, pass: st.pass || 50, count: st.count, exam: true, onPass: pct => { prog.scores[LEVEL.id] = Math.max(prog.scores[LEVEL.id] || 0, pct); addXP(Math.round(pct / 2)); nextPhase(); } }); return; }
      if (b.hasAttribute("data-cert")) { showCert(); return; }
    });
    $("#readPane").addEventListener("change", e => { if (e.target.matches("[data-pro]")) { $("#proMode").checked = e.target.checked; $("#proMode").dispatchEvent(new Event("change")); } });
    document.addEventListener("click", e => { if (e.target.closest(".stepbar [data-learn]")) { showView("learn"); focusStep(); } });
  }


  /* ================= the coach (lessons with LEVEL.coach) =================
     The lesson is a conversation next to the machine. A part is a list of beats:
       { say, hl }            the coach says something (and lights up a place on the screen: a CSS selector)
       { card }               a picture, table or summary in the conversation
       { flow }               an animated widget
       { ask, show, check, ok, mark, cli }  the coach asks for a command and waits; when the student does it, the
                              words matching mark (a RegExp or a list) light up in the real output and the coach explains
                              them (ok: html, or a function of the result).
     Nothing waits for a "next" button: the coach goes on by itself, and stops only when it needs the student. */
  let cmT = 0, cmWait = null, cmFails = 0, cmGo = null;
  const ME = '<span class="cm-av" aria-hidden="true">🧑‍🏫</span>';
  const cmFeed = () => $("#cmFeed");
  const beatsOf = st => st.video && window.VIDEOS && VIDEOS[st.video] ? st.coach.filter(b => b.ask || b.keep) : st.coach;
  const readTime = h => Math.min(5500, 900 + String(h).replace(/<[^>]+>/g, "").length * 24);
  function paintCoach() {
    const pane = $("#readPane"), all = LEVEL.stages;
    if (!pane.querySelector("#cmFeed")) {
      pane.innerHTML = `<header class="cm-head"><div><small>المحاضرة ${LEVEL.lecture || LEVEL.num}</small><b>${esc(LEVEL.title)}</b></div><ol class="cm-chips" id="cmChips"></ol></header><div class="cm-feed" id="cmFeed" aria-live="polite"></div>`;
      cmFeed().addEventListener("click", e => {
        const b = e.target.closest("button");
        if (!b) { if (cmGo) { clearTimeout(cmT); const f = cmGo; cmGo = null; f(); } return; }   /* a tap speeds the coach up */
        if (b.dataset.type != null) { const a = cmWait; if (a && a.show) { tin.value = a.show; showView("term"); tin.focus(); liveExplain(); } return; }
        if (b.hasAttribute("data-exam")) { const st = ST(); showQuiz(st.exam, { title: st.title, pass: st.pass || 50, count: st.count, exam: true, onPass: pct => { prog.scores[LEVEL.id] = Math.max(prog.scores[LEVEL.id] || 0, pct); addXP(Math.round(pct / 2)); nextPhase(); } }); return; }
        if (b.hasAttribute("data-cert")) { showCert(); return; }
        if (b.hasAttribute("data-again")) { const st = ST(); P.crit[st.id] = []; resetStageState(); if (st.seed) V.plant(st.seed, st.seedMeta); if (st.setup) st.setup(V); save(); coachEnter(false); return; }
        if (b.hasAttribute("data-hint")) { const st = ST(), got = P.crit[st.id] || [], i = st.ticket.criteria.findIndex((c, k) => !got.includes(k)); P.hintUsed = true; if (i >= 0) say(`💡 ${W.txt(st.ticket.hints[i] || "")}`); return; }
      });
      $("#cmChips").addEventListener("click", e => { const b = e.target.closest("button[data-si]"); if (!b) return; const d = cmFeed().querySelector(`[data-div="${b.dataset.si}"]`); if (d) d.scrollIntoView({ block: "start", behavior: "smooth" }); });
    }
    $("#cmChips").innerHTML = all.map((s, i) => { const done = P.done.includes(s.id), on = i === P.si, k = kindOf(s);
      return `<li class="${done ? "done" : ""} ${on ? "cur" : ""}"><button type="button" data-si="${i}" title="${esc(s.title)}"><i>${done && k !== "cert" ? "✓" : k === "ticket" ? "🛠" : k === "exam" ? "📝" : k === "cert" ? "🏅" : i + 1}</i>${on ? `<span>${esc(s.title)}</span>` : ""}</button></li>`; }).join("");
    const cur = $("#cmChips .cur"); if (cur) cur.scrollIntoView({ inline: "center", block: "nearest" });
    if (ST() && kindOf(ST()) === "ticket") paintTicketCard();
  }
  function bubble(html, cls) {
    const d = document.createElement("div"); d.className = "cm-msg " + (cls || ""); d.innerHTML = html;
    cmFeed().appendChild(d); cmFeed().scrollTop = cmFeed().scrollHeight; return d;
  }
  function say(html, cls) { return bubble(`${ME}<div class="cm-b">${html}</div>`, cls); }
  function lightUp(sel) {
    document.querySelectorAll(".cm-hl").forEach(e => e.classList.remove("cm-hl"));
    if (!sel) return;
    const el = document.querySelector(sel); if (!el) return;
    if (el.closest("#guiPane")) showView("gui"); else if (el.closest("#termPane")) showView("term");
    el.classList.add("cm-hl"); setTimeout(() => el.classList.remove("cm-hl"), 5200);
  }
  /* light up words in the last lines the terminal printed */
  function markOut(res) {
    if (!res) return;
    const list = [].concat(res);
    const blocks = [...tout.children].slice(-4);
    list.forEach(re => {
      for (const b of blocks.reverse()) {
        const walker = document.createTreeWalker(b, NodeFilter.SHOW_TEXT); let n, hit = false;
        while ((n = walker.nextNode())) {
          const m = n.nodeValue.match(re); if (!m) continue;
          const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
          const mk = document.createElement("mark"); mk.className = "cm-mark"; r.surroundContents(mk); hit = true; break;
        }
        blocks.reverse(); if (hit) break;
      }
    });
    const first = tout.querySelector(".cm-mark:last-of-type"); if (first) first.scrollIntoView({ block: "nearest" });
  }
  /* show a beat; instant = rebuilding the conversation after a reload */
  function showBeat(b, instant, done) {
    if (b.say) { say(b.say); if (!instant) lightUp(b.hl); }
    else if (b.card) bubble(`<div class="cm-card">${b.card}</div>`, "card");
    else if (b.flow) { const d = bubble('<div class="cm-card"><div class="wdg"></div></div>', "card"); W.flow(d.querySelector(".wdg"), b.flow, () => {}); }
    else if (b.ask) {
      const d = say(`${b.ask}${b.show ? `<div class="cm-cmd"><code dir="ltr">${esc(b.show)}</code><span class="kb">${b.cli === false ? "🖱 بالفأرة" : "⌨ في الطرفية"}</span></div>` : ""}`, "ask " + (done ? "done" : "wait"));
      d.dataset.ask = "1";
      if (!instant && !done) lightUp(b.hl || (b.cli === false ? "#guiPane" : ".t-line"));
    }
  }
  function coachRun() {
    clearTimeout(cmT); cmGo = null;
    const st = ST(); if (!st || !st.coach) return;
    const beats = beatsOf(st);
    if (P.beat >= beats.length) { cmGo = null; cmT = setTimeout(() => nextPhase(), 900); return; }
    const b = beats[P.beat];
    if (b.ask) { showBeat(b, false, false); cmWait = b; cmFails = 0; if (b.cli !== false && !TOUCH) tin.focus(); return; }
    const dots = bubble(`${ME}<div class="cm-b cm-dots"><i></i><i></i><i></i></div>`);
    cmT = setTimeout(() => {
      dots.remove(); showBeat(b, false); P.beat++; save();
      const go = () => coachRun();
      cmGo = go; cmT = setTimeout(() => { cmGo = null; go(); }, b.card || b.flow ? 2600 : readTime(b.say));
    }, 550);
  }
  function coachCommand(res) {
    const b = cmWait; if (!b) return;
    if (b.cli !== false && res.source !== "cli" && b.cli) { if (res.source === "gui") say("هذه الخطوة بالكتابة في الطرفية ⌨. اكتب الأمر نفسه هناك.", "warn"); return; }
    let ok = false; try { ok = !!b.check(res, X()); } catch (e) {}
    if (!ok) {
      if (res.nanoSaved) return;
      cmFails++;
      const typed = (res.line || "").trim();
      const msg = res.errCode === "NOTFOUND" || /command not found/i.test(tout.lastElementChild ? tout.lastElementChild.textContent : "") ? `الأمر <code dir="ltr">${esc(typed.split(/\s+/)[0])}</code> غير معروف. تأكد من الحروف، وأن الأوامر تُكتب بحروف صغيرة.`
        : `كتبت <code dir="ltr">${esc(typed)}</code>، وليس هذا المطلوب الآن.`;
      say(`${msg}${b.show && cmFails >= 2 ? ` اكتب بالضبط: <code dir="ltr">${esc(b.show)}</code> <button class="btn sm" type="button" data-type>اكتبه لي</button>` : b.hint ? ` 💡 ${W.txt(b.hint)}` : ""}`, "warn");
      return;
    }
    cmWait = null; addXP(10);
    const ask = [...cmFeed().querySelectorAll('[data-ask="1"].wait')].pop(); if (ask) { ask.classList.remove("wait"); ask.classList.add("done"); }
    markOut(b.mark);
    P.beat++; save();
    const react = typeof b.ok === "function" ? b.ok(res, X()) : b.ok;
    cmT = setTimeout(() => {
      if (react) say(react, "good");
      lightUp(b.okHl);
      const go = () => coachRun();
      cmGo = go; cmT = setTimeout(() => { cmGo = null; go(); }, react ? readTime(react) : 600);
    }, 500);
  }
  function paintTicketCard() {
    const st = ST(), tk = st.ticket, got = P.crit[st.id] || [], el = cmFeed() && cmFeed().querySelector("#cmTicket"); if (!el) return;
    const nx = tk.criteria.findIndex((c, i) => !got.includes(i));
    el.innerHTML = `<b>المطلوب (${got.length} من ${tk.criteria.length})</b><ol>${tk.criteria.map((c, i) => `<li class="${got.includes(i) ? "done" : i === nx ? "cur" : ""}"><i>${got.includes(i) ? "✓" : i + 1}</i><span>${W.txt(c.text)}</span></li>`).join("")}</ol>
      ${got.length < tk.criteria.length ? `<div class="cm-row">${tk.hints ? '<button class="btn sm" type="button" data-hint>💡 تلميح للشرط التالي</button>' : ""}</div>` : ""}`;
  }
  function coachTicketDone(st, stars) {
    const el = cmFeed().querySelector("#cmTicket"); if (el) paintTicketCard();
    say(`🎉 أحسنت! أنجزت كل شروط الاختبار العملي. <span class="stars">${"★".repeat(stars)}<i>${"★".repeat(3 - stars)}</i></span><br>${esc(st.ticket.doneMsg || "")}${stars < 3 ? ' <button class="btn sm" type="button" data-again>↻ أعد المحاولة لنجوم أكثر</button>' : ""}`, "good");
    cmT = setTimeout(() => nextPhase(), 3200);
  }
  /* entering a part, the practical test, the theory test or the end; replay = rebuild after a reload */
  function coachEnter(replay) {
    clearTimeout(cmT); cmWait = null; cmGo = null;
    paintCoach();
    const st = ST(), k = kindOf(st), feed = cmFeed();
    if (replay) {
      feed.innerHTML = "";
      LEVEL.stages.slice(0, P.si).forEach((s, i) => bubble(`<span>✓ ${esc(s.title)}</span>`, "past"));
    }
    const n = LEVEL.stages.filter((s, i) => i <= P.si && kindOf(s) === "part").length;
    bubble(`<span>${k === "part" ? `النقطة ${n}` : k === "ticket" ? "اختبار الدرس · عملي" : k === "exam" ? "اختبار الدرس · نظري" : "نهاية الدرس"}</span><b>${esc(st.title)}</b>`, "div").dataset.div = P.si;
    if (k === "part") {
      const seen = (P.vids || []).includes(st.id), hasV = st.video && window.VIDEOS && VIDEOS[st.video];
      if (hasV && (seen || !replay)) videoNote(st);
      if (replay) { beatsOf(st).slice(0, P.beat).forEach(b => showBeat(b, true, true)); }
      if (hasV && !seen) { playVideo(st.video, () => { P.vids = (P.vids || []).concat(st.id); save(); if (P.beat === 0) say("شاهدت الشرح، والآن دورك: طبّق ما رأيته على الجهاز خطوة بخطوة."); coachRun(); }); return; }
      coachRun(); return;
    }
    if (k === "ticket") {
      const tk = st.ticket;
      say(`وصلتك تذكرة من <b>مدير النظام</b>. هذا اختبار عملي على كل ما تعلمته في الدرس، نفّذ شروطه بأي ترتيب، وسأعلّم كل شرط بمجرد أن يتحقق.`);
      bubble(`<div class="cm-card tk"><div class="tk-from">${ADMIN_AV}<div><b>${ADMIN.name}</b><small>تذكرة ${esc(tk.id || "")} · ${esc(tk.priority || "")}</small></div></div><h4>🛠 ${esc(tk.title)}</h4><div class="prose">${tk.story}</div><div class="cm-ticket" id="cmTicket"></div></div>`, "card");
      paintTicketCard();
      const got = P.crit[st.id] || [];
      if (got.length === tk.criteria.length) coachTicketDone(st, P.stars[st.id] || 1);
      return;
    }
    if (k === "exam") {
      const best = prog.scores[LEVEL.id];
      say(`بقي الاختبار النظري: ${st.count || st.exam.length} أسئلة عشوائية على كل نقاط الدرس. بعد كل سؤال سترى الإجابة الصحيحة وسببها، والنجاح من <b>${st.pass}%</b>، ويمكنك الإعادة.${best != null ? ` أعلى درجة لك حتى الآن ${best}%.` : ""}<div class="cm-row"><button class="btn primary" type="button" data-exam>ابدأ الاختبار النظري</button></div>`);
      return;
    }
    const pct = prog.scores[LEVEL.id] || 0, nextL = (window.LEVELS || [])[(window.LEVELS || []).indexOf(LEVEL) + 1];
    confetti();
    say(`🏅 مبروك! أنهيت ${esc(LEVEL.title)} بدرجة <b>${pct}%</b> في الاختبار النظري.<div class="cm-row"><button class="btn primary" type="button" data-cert>الوسام والشهادة</button>${nextL ? `<a class="btn" href="linux.html?l=${nextL.id}">الدرس ${nextL.num} ←</a>` : ""}<a class="btn" href="index.html">قائمة الدروس</a></div>`, "good");
  }


  /* ---- the animated explainer video of a point (videos-*.js, motion.js), in a theater over the lab ---- */
  function playVideo(id, after) {
    const v = window.VIDEOS && VIDEOS[id];
    if (!v || !window.Motion) { if (after) after(); return; }
    tin.blur();
    const th = document.createElement("div"); th.className = "theater";
    th.innerHTML = `<div class="th-in"><div class="th-top"><div><small>${esc(LEVEL.title)}</small><b>🎬 ${esc(v.title)}</b></div><button class="th-skip" type="button">${after ? "تخطَّ إلى التطبيق ←" : "إغلاق ✕"}</button></div><div class="th-v"></div></div>`;
    document.body.appendChild(th);
    let done = false;
    const close = () => { if (done) return; done = true; pl.destroy(); th.remove(); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); if (after) after(); };
    const pl = Motion.player(th.querySelector(".th-v"), v, { onEnd: after ? close : null, endText: "ننتقل الآن إلى التطبيق العملي على الجهاز", countdown: 4 });
    th.querySelector(".th-skip").onclick = close;
  }
  function videoNote(st) {
    const v = VIDEOS[st.video];
    const d = bubble(`<div class="cm-video"><span>🎬</span><div><small>فيديو الشرح</small><b>${esc(v.title)}</b></div><button class="btn sm" type="button" data-video="${esc(st.video)}">▶ شاهد مرة أخرى</button></div>`, "card");
    d.querySelector("[data-video]").onclick = e => { e.stopPropagation(); playVideo(st.video, null); };
  }

  /* ---- the guide window: a window of the simulated desktop, over the GUI side, so the terminal stays in view ---- */
  function guide(title, html) {
    showView("gui");
    /* the GUI toolbar wraps to a second row on phones, so the window starts under whatever height it has */
    if (matchMedia("(max-width:900px) and (orientation:portrait)").matches) $("#guide").style.top = ($(".g-chrome").offsetHeight + 6) + "px";
    $("#gdTitle").textContent = title;
    $("#gdBody").innerHTML = html;
    $("#guide").hidden = false; $("#gdBody").scrollTop = 0;
    $("#guide").classList.remove("open"); void $("#guide").offsetWidth; $("#guide").classList.add("open");
    return $("#gdBody");
  }
  function closeGuide() { $("#guide").hidden = true; }
  $("#gdClose").addEventListener("click", closeGuide);

  /* ---- the explanation of what the student just tried ---- */
  function showLesson(st, review) {
    const L = st.learn || {}, flows = flowsOf(st), checks = checksOf(st);
    const body = guide("📘 الشرح · " + st.title, `<div class="gd-eyebrow">${esc(LEVEL.title)} · الجزء ${LEVEL.stages.indexOf(st) + 1}${st.extra ? ' · <span class="xtra">✦ إثراء: لا يدخل في الاختبار</span>' : ""}</div><h2>${esc(st.title)}</h2>

      <div class="prose">${L.html || ""}</div>${flows.map((w, i) => `<div class="wdg" data-w="${i}"></div>`).join("")}
      <div class="ls-foot"><small id="lsNeed"></small><button class="btn primary" id="lsNext" type="button">${review ? "رجوع إلى المعمل" : st.tasks && st.tasks.length ? "فهمت، أنفّذ بنفسي ←" : "متابعة ←"}</button></div>`);
    const need = new Set(review ? [] : flows.map((w, i) => i));
    const upd = () => { $("#lsNext").disabled = need.size > 0; $("#lsNeed").textContent = need.size ? "شاهد الرسم المتحرك أولاً" : ""; };
    flows.forEach((w, i) => W.flow(body.querySelector(`[data-w="${i}"]`), w, () => { need.delete(i); upd(); }));
    upd();
    $("#lsNext").onclick = () => { closeGuide(); if (!review) { addXP(10); nextPhase(); } };
  }

  /* ---- a few easy checks: one card at a time, inside the lab ---- */
  function showCheck(st) {
    const checks = checksOf(st);
    let i = 0;
    const one = () => {
      const body = guide("🧩 تمرين سريع · " + st.title, `<div class="gd-eyebrow">تمرين ${i + 1} من ${checks.length}</div><div class="wdg" id="ckW"></div><div class="ls-foot"><small id="lsNeed">حلّ التمرين للمتابعة</small><button class="btn primary" id="lsNext" type="button" disabled>${i < checks.length - 1 ? "التمرين التالي ←" : "تم ✓"}</button></div>`);
      W[checks[i].w](body.querySelector("#ckW"), checks[i], () => { $("#lsNext").disabled = false; $("#lsNeed").textContent = "أحسنت 👏"; addXP(5); });
      $("#lsNext").onclick = () => { i++; if (i < checks.length) one(); else { closeGuide(); nextPhase(); } };
    };
    one();
  }

  /* ---- questions: multiple choice (optionally with a terminal screen), "build the command", "type the command" ---- */
  function showQuiz(Q, o) {
    const card = $("#lsCard"), L = ["A", "B", "C", "D", "E"];
    const pool = Q.slice().sort(() => Math.random() - .5).slice(0, o.count || Q.length);
    let i = 0, right = 0;
    function next(ok, x, shown) {
      if (ok) right++;
      $("#qzWhy").innerHTML = `<div class="qz-why ${ok ? "good" : "bad"}">${ok ? "✅ إجابة صحيحة." : "❌ إجابة غير صحيحة." + (shown ? ` الإجابة: <code>${esc(shown)}</code>` : "")}${x.why ? " " + W.txt(x.why) : ""}</div><div class="ls-foot" style="margin-top:10px"><span></span><button class="btn primary" id="qzNext" type="button">${i < pool.length - 1 ? "السؤال التالي ←" : "النتيجة"}</button></div>`;
      $("#qzNext").onclick = () => { i++; if (i < pool.length) q(); else end(); };
      $("#qzNext").focus();
    }
    function q() {
      const x = pool[i];
      let body;
      if (x.build) body = `<div class="qz-build"><div class="qz-slots" id="qzSlots" dir="ltr"></div><div class="w-bank" id="qzBank" dir="ltr">${x.build.concat(x.extra || []).map((t, k) => [t, k]).sort(() => Math.random() - .5).map(([t, k]) => `<button class="w-chip" data-k="${k}" type="button"><code>${esc(t)}</code></button>`).join("")}</div><div class="md-btns"><button class="btn sm" id="qzClear" type="button">مسح</button><button class="btn primary sm" id="qzCheck" type="button">تحقق</button></div></div>`;
      else if (x.type) body = `<div class="qz-type" dir="ltr"><span>student@linux-lab:~$</span><input id="qzIn" autocomplete="off" spellcheck="false"></div><div class="md-btns"><button class="btn primary sm" id="qzCheck" type="button">تحقق</button></div>`;
      else body = `<div class="qz-opts">${x.o.map((op, k) => `<button class="qz-o" data-k="${k}" type="button" dir="auto"><b>${L[k]}</b><span>${W.txt(op)}</span></button>`).join("")}</div>`;
      card.innerHTML = `<div class="qz"><div class="qz-top"><b>${esc(o.title)}</b><span class="qz-bar"><i style="width:${i / pool.length * 100}%"></i></span><small class="mono">${i + 1}/${pool.length}</small></div>
        <div class="qz-kind">${x.build ? "🧩 رتّب أجزاء الأمر" : x.type ? "⌨ اكتب الأمر" : x.term ? "🖥 اقرأ الطرفية ثم أجب" : "اختر الإجابة الصحيحة"}</div>
        ${x.term ? `<pre class="qz-term" dir="ltr">${esc(x.term)}</pre>` : ""}<div class="qz-q">${W.txt(x.q)}</div>${body}<div id="qzWhy"></div></div>`;
      if (x.build) {
        const all = x.build.concat(x.extra || []), picked = [];
        const paint = () => { $("#qzSlots").innerHTML = picked.length ? picked.map(k => `<code>${esc(all[k])}</code>`).join(" ") : '<span class="ph">اضغط على القطع بالترتيب</span>'; };
        paint();
        $("#qzBank").onclick = e => { const b = e.target.closest(".w-chip"); if (!b || b.disabled) return; picked.push(+b.dataset.k); b.disabled = true; b.classList.add("on"); paint(); };
        $("#qzClear").onclick = () => { picked.length = 0; card.querySelectorAll("#qzBank .w-chip").forEach(b => { b.disabled = false; b.classList.remove("on"); }); paint(); };
        $("#qzCheck").onclick = () => { const ok = picked.map(k => all[k]).join(" ") === x.build.join(" "); card.querySelectorAll(".qz-build button").forEach(b => b.disabled = true); next(ok, x, x.build.join(" ")); };
      } else if (x.type) {
        const inp = $("#qzIn"); inp.focus();
        const check = () => { const v = inp.value.trim().replace(/\s+/g, " "); const ok = x.type.some(a => a instanceof RegExp ? a.test(v) : a === v); inp.disabled = true; $("#qzCheck").disabled = true; inp.classList.add(ok ? "good" : "bad"); next(ok, x, x.type.find(a => typeof a === "string")); };
        inp.onkeydown = e => { if (e.key === "Enter") check(); };
        $("#qzCheck").onclick = check;
      } else {
        card.querySelector(".qz-opts").onclick = e => {
          const b = e.target.closest(".qz-o"); if (!b) return;
          const ok = +b.dataset.k === x.a;
          card.querySelectorAll(".qz-o").forEach(z => { z.disabled = true; if (+z.dataset.k === x.a) z.classList.add("ok"); });
          if (!ok) b.classList.add("no");
          next(ok, x);
        };
      }
    }
    function end() {
      const pct = Math.round(right / pool.length * 100), ok = pct >= o.pass;
      if (API && o.exam && LEVEL) lastExam = API.attempt(LEVEL.id, "final", right, pool.length).catch(() => {});
      const medal = o.exam && window.UI ? UI.medal(pct) : null;
      card.innerHTML = `<div class="qz-score"><span>${ok ? "🎉 نجحت" : "لم تصل إلى درجة النجاح بعد"}</span><span class="big">${pct}%</span><small>${right} من ${pool.length} إجابة صحيحة · النجاح من ${o.pass}%</small>
        ${medal ? `<div class="medal-line">🏅 ${esc(medal.name)} · لقب ${esc(medal.title)}</div>` : ""}
        <div class="md-btns" style="justify-content:center">${ok ? '<button class="btn primary" id="qzDone" type="button">متابعة ✓</button>' : ""}<button class="btn" id="qzAgain" type="button">↻ محاولة جديدة</button></div></div>`;
      $("#qzAgain").onclick = () => showQuiz(Q, o);
      if (ok) $("#qzDone").onclick = () => { $("#lesson").hidden = true; o.onPass(pct); };
    }
    $("#lesson").hidden = false;
    card.innerHTML = `<div class="ls-top"><div><div class="eyebrow">${o.exam ? "📝 الاختبار النظري" : "✔ أسئلة"}</div><h2>${esc(o.title)}</h2></div><button class="ic" data-x title="إغلاق">✕</button></div><p>عدد الأسئلة ${pool.length}. تظهر الإجابة الصحيحة وسببها بعد كل سؤال. النجاح من ${o.pass}%.</p><div class="ls-foot"><span></span><button class="btn primary" id="qzGo" type="button">ابدأ ←</button></div>`;
    card.querySelector("[data-x]").onclick = () => { $("#lesson").hidden = true; };
    $("#qzGo").onclick = q;
  }

  /* ---- operations ticket from the system administrator ---- */
  function showTicket(st, again) {
    const tk = st.ticket, card = guide("🛠 الاختبار العملي", "");
    card.innerHTML = `<div class="tk"><div class="tk-from">${ADMIN_AV}<div><b>${ADMIN.name}</b><small>${ADMIN.role} · تذكرة ${esc(tk.id || "")}</small></div><span class="tk-pri">${esc(tk.priority || "أولوية عادية")}</span></div>
      <h2>🛠 ${esc(tk.title)}</h2><div class="prose">${tk.story}</div>
      <b>المطلوب:</b><ul class="tk-crit">${tk.criteria.map(c => `<li>${W.txt(c.text)}</li>`).join("")}</ul>
      <div class="tk-rule">${tk.gui ? "⭐ نجمة عند إنجاز كل الشروط · ⭐⭐⭐ دون استخدام التلميح" : "⭐ نجمة عند إنجاز كل الشروط · ⭐⭐ دون استخدام التلميح · ⭐⭐⭐ دون تلميح ومع تفعيل وضع «بدون فأرة»"}</div>
      <div class="ls-foot"><small>يمكنك تنفيذ الشروط بأي ترتيب.</small><button class="btn primary" id="tkGo" type="button">${again ? "إغلاق" : "ابدأ الاختبار العملي ←"}</button></div></div>`;
    $("#tkGo").onclick = () => { closeGuide(); tin.focus(); };
  }
  function showTicketDone(st, stars) {
    const card = guide("🛠 الاختبار العملي", "");
    card.innerHTML = `<div class="tk"><div class="tk-from">${ADMIN_AV}<div><b>${ADMIN.name}</b><small>${ADMIN.role}</small></div></div>
      <div class="qz-score"><span>نجحت في الاختبار العملي</span><span class="stars">${"★".repeat(stars)}<i>${"★".repeat(3 - stars)}</i></span><p>${esc(st.ticket.doneMsg || "عمل دقيق. أُغلقت التذكرة.")}</p>
      ${stars < 3 ? `<small>${st.ticket.gui ? "للنجوم الثلاث: أعد الاختبار دون تلميح." : stars === 1 ? "للحصول على نجوم أكثر: أعد الاختبار دون تلميح، ومع وضع «بدون فأرة»." : "للنجمة الثالثة: فعّل وضع «بدون فأرة» قبل البدء."}</small>` : ""}
      <div class="md-btns" style="justify-content:center"><button class="btn primary" id="tkNext" type="button">إلى الاختبار النظري ←</button>${stars < 3 ? '<button class="btn" id="tkAgain" type="button">↻ إعادة الاختبار العملي</button>' : ""}</div></div></div>`;
    $("#tkNext").onclick = () => { closeGuide(); nextPhase(); };
    const again = $("#tkAgain");
    if (again) again.onclick = () => { P.crit[st.id] = []; resetStageState(); if (st.seed) V.plant(st.seed, st.seedMeta); if (st.setup) st.setup(V); closeGuide(); paintMission(); showTicket(st); };
  }

  /* ---- medal and certificate ---- */
  async function showCert() {
    const pct = prog.scores[LEVEL.id] || 0, m = UI.medal(pct) || { id: "pass", name: "وسام الاجتياز", title: "مجتهد" };
    if (API && window.LAB_STATE && window.LAB_STATE.name) prog.name = window.LAB_STATE.name;
    if (!prog.name) { const n = await ask("الاسم على الشهادة", "اكتب اسمك كما تريده أن يظهر على الشهادة:", "", () => ""); if (!n) return; prog.name = n; save(); }
    let certNo = "";
    if (API) { try { await lastExam; const c = await API.certificate(LEVEL.id, prog.name); if (c && c.ok) certNo = c.no; } catch (e) {} }
    const card = $("#lsCard"), date = new Date().toLocaleDateString("ar-EG", { year: "numeric", month: "long", day: "numeric" });
    card.innerHTML = `<div class="cert" id="certSheet"><div class="c-top"><img src="assets/it-logo.png" alt=""><div><b>معمل نظم تشغيل Linux</b><small>شهادة إتمام درس</small></div></div>
      <div class="c-medal m-${esc(m.id)}">🏅<b>${esc(m.name)}</b><small>لقب: ${esc(m.title)}</small></div>
      <p>يشهد مدير النظام بأن</p><h2>${esc(prog.name)}</h2>
      <p>قد أتمّ <b>${esc(LEVEL.title)}</b> بنجاح، وحصل في الاختبار النظري على <b>${pct}%</b>.</p>
      <div class="c-foot"><div><small>التاريخ</small><b>${date}</b>${certNo ? `<small>رقم الشهادة</small><b dir="ltr">${esc(certNo)}</b>` : ""}</div><div class="c-sign">${ADMIN_AV}<div><b>${ADMIN.name}</b><small>${ADMIN.role}</small></div></div></div></div>
      <div class="md-btns no-print"><button class="btn" id="cPrint" type="button">🖨 طباعة</button><button class="btn primary" id="cClose" type="button">إغلاق</button></div>`;
    prog.medals[LEVEL.id] = m.id; save();
    $("#lesson").hidden = false;
    $("#cClose").onclick = () => { $("#lesson").hidden = true; if (!P.done.includes(ST().id)) { P.done.push(ST().id); save(); paintStages(); } };
    $("#cPrint").onclick = () => window.print();
  }

  /* ---- the system administrator speaks ---- */
  function adminSays(text) {
    const t = document.createElement("div"); t.className = "toast admin";
    t.innerHTML = `${ADMIN_AV}<div><b>${ADMIN.name}</b><span>${esc(text)}</span></div>`;
    $("#toasts").appendChild(t); setTimeout(() => t.remove(), 5200);
  }
  function showIntro() {
    const card = $("#lsCard");
    card.innerHTML = `<div class="tk"><div class="tk-from">${ADMIN_AV}<div><b>${ADMIN.name}</b><small>${ADMIN.role}</small></div></div>
      <h2>${esc(LEVEL.title)}</h2><div class="prose">${LEVEL.intro || `<p>${esc(LEVEL.desc)}</p>`}</div>
      <b>خطوات الدرس:</b><ol class="intro-stages">${LEVEL.stages.map(s => `<li>${s.ticket ? "🛠 " : s.exam ? "📝 " : s.cert ? "🏅 " : ""}${esc(s.title)}${s.extra ? ' <span class="xtra">✦ إثراء</span>' : ""}</li>`).join("")}</ol>
      <div class="tk-rule">كل جزء: 📘 شرح قصير ← ⌨ تنفّذ بنفسك على الجهاز. وفي آخر الدرس: 🛠 اختبار عملي ثم 📝 اختبار نظري، والنجاح فيه من ${window.LESSON_PASS || 50}% يفتح الدرس التالي.</div>
      <div class="tk-rule">طريقة العمل: الطرفية (CLI) في جانب، والواجهة الرسومية (GUI) في الجانب الآخر، وكلاهما الجهاز نفسه. كل إجراء بالفأرة يُكتب أمراً في الطرفية، وكل أمر يظهر أثره في الواجهة.</div>
      <div class="ls-foot"><span></span><button class="btn primary" id="inGo" type="button">ابدأ الدرس ←</button></div></div>`;
    $("#lesson").hidden = false;
    $("#inGo").onclick = () => { P.intro = true; save(); $("#lesson").hidden = true; if (P.phase == null) enterStage(0); else { paintMission(); openPhase(); } };
  }

  /* ---- boot (GRUB, then the kernel log), once per browser session; no login screen ---- */
  function boot(done) {
    let skip = false;
    try { if (sessionStorage.getItem("linuxlab.booted")) { $("#boot").hidden = true; return done(); } sessionStorage.setItem("linuxlab.booted", "1"); } catch (e) {}
    const b = $("#boot"); b.hidden = false;
    const finish = () => { if (skip) return; skip = true; b.hidden = true; done(); };
    const skipBtn = () => { const s = b.querySelector(".b-skip"); if (s) s.onclick = finish; };
    b.innerHTML = `<div class="grub" dir="ltr"><div class="g-title">GNU GRUB  version 2.12</div><div class="g-box"><div class="g-sel">*Ubuntu</div><div>Advanced options for Ubuntu</div><div>Memory test (memtest86+x64.efi)</div><div>UEFI Firmware Settings</div></div><div class="g-foot">The highlighted entry will be executed automatically in <span id="gT">2</span>s.</div></div><button class="btn sm b-skip" type="button">تخطي ⏭</button>`;
    skipBtn();
    const LOG = ["[    0.000000] Linux version 6.8.0-45-generic (buildd@lcy02) x86_64", "[    0.112233] Command line: BOOT_IMAGE=/boot/vmlinuz-6.8.0-45-generic root=/dev/sda2 ro quiet", "[    0.423100] Memory: 8072340K/8388608K available", "[    1.020311] systemd[1]: Detected architecture x86-64.", "[  OK  ] Started Journal Service.", "[  OK  ] Mounted /home.", "[  OK  ] Reached target Network.", "[  OK  ] Started GNOME Display Manager.", "Ubuntu 24.04 LTS linux-lab tty1"];
    setTimeout(() => { if (skip) return; const t = b.querySelector("#gT"); if (t) t.textContent = "1"; }, 400);
    setTimeout(() => {
      if (skip) return;
      b.innerHTML = `<pre class="blog" dir="ltr"></pre><button class="btn sm b-skip" type="button">تخطي ⏭</button>`; skipBtn();
      const pre = b.querySelector(".blog"); let i = 0;
      (function line() { if (skip) return; if (i < LOG.length) { pre.innerHTML += esc(LOG[i]).replace("[  OK  ]", "[  <b>OK</b>  ]") + "\n"; i++; return setTimeout(line, 90); } setTimeout(finish, 300); })();
    }, 800);
  }

  /* ================= small things ================= */
  function toast(html, kind) { const t = document.createElement("div"); t.className = "toast " + (kind || ""); t.innerHTML = html; $("#toasts").appendChild(t); setTimeout(() => t.remove(), 3300); }
  function confetti() {
    const colors = ["#e95420", "#f6a03d", "#24a35f", "#0e8f9d", "#ad7fa8", "#fce94f"], cx = innerWidth / 2, cy = 90;
    for (let i = 0; i < 36; i++) {
      const c = document.createElement("i"); c.className = "confetti";
      c.style.left = cx + "px"; c.style.top = cy + "px"; c.style.background = colors[i % colors.length];
      c.style.setProperty("--x", (Math.random() * 600 - 300) + "px"); c.style.setProperty("--y", (Math.random() * 400 + 80) + "px"); c.style.setProperty("--r", (Math.random() * 720) + "deg");
      document.body.appendChild(c); setTimeout(() => c.remove(), 1500);
    }
  }
  $("#swapBtn").addEventListener("click", () => { $("#split").classList.toggle("swap"); store.set("swap", $("#split").classList.contains("swap")); });
  if (store.get("swap")) $("#split").classList.add("swap");
  $("#resetBtn").addEventListener("click", async () => {
    if (!await ask("إعادة ضبط الجهاز", "ستعود الملفات والمستخدمون إلى الحالة الأولى، وتُمسح الطرفية. المراحل التي أنهيتها ونقاطك لن تتأثر.", null, () => "")) return;
    V.reset(); if (LEVEL && LEVEL.seed) V.plant(LEVEL.seed, LEVEL.seedMeta);
    if (LEVEL) LEVEL.stages.forEach(s => { if (P.seeded.includes(s.id)) { if (s.seed) V.plant(s.seed, s.seedMeta); if (s.setup) s.setup(V); } });
    Object.assign(S.state, { cwd: V.HOME, oldpwd: V.HOME, user: "student", stack: [], sudoOk: false, follow: null }); V.setUser("student");
    unlocked = false; $("#tFollow").hidden = true;
    tout.innerHTML = ""; shown = null; render(null); paintSettings(); paintPrompt(); save(); welcome();
  });
  (function () {
    const sp = $("#splitter"), split = $("#split"); let on = false;
    sp.addEventListener("pointerdown", e => { on = true; sp.setPointerCapture(e.pointerId); });
    sp.addEventListener("pointermove", e => { if (!on) return; const r = split.getBoundingClientRect(); const f = Math.max(.25, Math.min(.75, (e.clientX - r.left) / r.width)); split.style.setProperty("--left", f + "fr"); split.style.setProperty("--right", (1 - f) + "fr"); });
    sp.addEventListener("pointerup", () => { on = false; });
  })();
  function welcome() {
    print('<span class="t-head">Welcome to Ubuntu 24.04 LTS (GNU/Linux 6.8.0-45-generic x86_64)</span>');
    if (innerHeight < 560) return;   /* phones: the terminal space is small, the task above says what to type */
    print('<span class="t-dim">• الطرفية هنا، والواجهة الرسومية بجانبها، وكلاهما الجهاز نفسه.\n• نفّذ أي أمر، أو انقر نقراً مزدوجاً على مجلد لترى الأمر يُكتب تلقائياً.\n• <bdi>Tab</bdi> يكمل الأسماء، والسهم ↑ يسترجع الأوامر السابقة، و<bdi>help</bdi> يعرض الأوامر المتاحة.</span>');
    tout.lastChild.dir = "rtl";
  }

  /* ---------- guide arrows: when the student pauses, a small glowing arrow points at what to press next ---------- */
  const arrow = document.createElement("div");
  arrow.className = "nudge"; arrow.hidden = true; arrow.innerHTML = "<b></b><span>▼</span>";
  document.body.appendChild(arrow);
  let nudgeEl = null, idleT = 0, placeT = 0;
  function nudge(el, text) {
    clearNudge();
    if (!el || !el.isConnected) return;
    if (el.closest && el.closest("#guiPane")) showView("gui");
    else if (el.closest && el.closest("#termPane")) showView("term");
    const pane = el.closest && el.closest("#termPane,#guiPane");
    if (pane && !pane.offsetParent) return;
    nudgeEl = el; el.classList.add("nudge-ring");
    arrow.querySelector("b").textContent = text || "";
    arrow.hidden = false; placeArrow();
    placeT = setInterval(placeArrow, 250);
  }
  function placeArrow() {
    if (!nudgeEl || !nudgeEl.isConnected) { clearNudge(); return; }
    const r = nudgeEl.getBoundingClientRect();
    if (!r.width || r.bottom < 0 || r.top > innerHeight) { arrow.style.opacity = "0"; return; }
    arrow.style.opacity = "1";
    arrow.style.left = Math.min(innerWidth - 20, Math.max(20, r.left + r.width / 2)) + "px";
    arrow.style.top = Math.max(34, r.top - 6) + "px";
  }
  function clearNudge() { clearInterval(placeT); if (nudgeEl) nudgeEl.classList.remove("nudge-ring"); nudgeEl = null; arrow.hidden = true; }
  /* a nudge belongs to the window that is on screen; switching tabs drops it */
  document.addEventListener("labview", () => { clearNudge(); armIdle(); });
  window.LabNudge = (el, text) => { nudge(el, text); el.scrollIntoView({ block: "nearest", behavior: "smooth" }); };
  const isShown = el => !!el && el.isConnected && !el.disabled && el.getBoundingClientRect().width > 0;
  /* what to press next, in the order a student meets them */
  function nextTarget(long) {
    if (!$("#boot").hidden || !$("#modal").hidden) return null;
    if (!$("#lesson").hidden || !$("#guide").hidden) {
      for (const [id, t] of [["inGo", "ابدأ من هنا"], ["tkGo", "استلم المهمة"], ["tkNext", "تابع"], ["qzGo", "ابدأ"], ["qzNext", "التالي"], ["qzDone", "تابع"], ["cClose", "إغلاق"]]) { const e = document.getElementById(id); if (isShown(e)) return [e, t]; }
      const flow = [...document.querySelectorAll("#lsCard .w-flow, #gdBody .w-flow")].map(f => f.parentElement.querySelector("button.btn")).find(b => isShown(b) && !b.dataset.ran);
      if (flow) return [flow, "اضغط هنا"];
      const next = document.getElementById("lsNext"); if (isShown(next)) return [next, "تابع"];
      const w = [...document.querySelectorAll("#lsCard .wdg, #gdBody .wdg")].find(x => !x.querySelector(".w-done") && !x.querySelector(".w-flow"));
      if (w) { const c = w.querySelector(".w-chip:not(.ok)"); if (isShown(c)) return [c, "ابدأ من هنا"]; }
      return null;
    }
    if (!$("#pager").hidden) return [$("#pgFoot"), "اضغط q للخروج"];
    if (!$("#nano").hidden) return null;
    const open = $("#mText [data-open]"); if (isShown(open)) return [open, "اضغط هنا"];
    if (asking) return [tin, asking.spec.kind === "sudo" ? "اكتب كلمة المرور 123 ثم Enter" : "اكتب هنا ثم Enter"];
    if (P.phase === "tasks" || P.phase === "ticket") {
      if (long && isShown($("#hintBtn"))) return [$("#hintBtn"), "محتاج مساعدة؟"];
      const t = P.phase === "tasks" && ST() && ST().tasks[P.ti];
      if ((!t || t.cli) && !tin.value) return [tin, "اكتب الأمر هنا"];
    }
    return null;
  }
  function armIdle() {
    clearTimeout(idleT); clearNudge();
    if (!LEVEL) return;
    /* the student reading the lesson on a narrow screen is not idle: never pull them away to the terminal */
    if (LM && (LEVEL.coach || (document.body.dataset.mv === "learn" && matchMedia("(max-width:999px)").matches))) return;
    idleT = setTimeout(() => {
      const t = nextTarget(false); if (t) nudge(t[0], t[1]);
      idleT = setTimeout(() => { const l = nextTarget(true); if (l) nudge(l[0], l[1]); }, 12000);
    }, 4000);
  }
  ["pointerdown", "keydown"].forEach(ev => document.addEventListener(ev, e => { if (nudgeEl && e.type === "pointerdown" && e.target.closest && e.target.closest(".nudge-ring")) clearNudge(); armIdle(); }, true));

  /* phones: the explain panel starts folded so the terminal has room */
  const phonePortrait = () => matchMedia("(max-width:900px) and (orientation:portrait)").matches;
  if (matchMedia("(orientation:landscape) and (max-height:560px)").matches || phonePortrait()) { $("#explain").classList.add("min"); $("#xToggle").textContent = "▴"; }
  /* on a phone the guide is a window of the GUI, so bring that tab forward when it opens */
  function showView(v) { if (v === "learn" && (!LM || LEVEL.coach)) return; if (window.LabShow) window.LabShow(v); }

  /* a position saved by an older version of the lab (a step that no longer exists, a stage or task out of
     range) moves to the right place, keeping the stages already done */
  function fixPosition() {
    if (!LEVEL) return;
    if (!(P.si >= 0 && P.si < LEVEL.stages.length)) P.si = 0;
    if (P.phase != null && !PHASES(ST()).includes(P.phase)) {
      if (P.done.includes(ST().id) && P.si < LEVEL.stages.length - 1) { P.si++; P.ti = 0; }
      P.phase = PHASES(ST())[0];
    }
    if (P.phase === "tasks" && !(P.ti >= 0 && P.ti < (ST().tasks || []).length + (LM ? 1 : 0))) P.ti = 0;
    save();
  }
  fixPosition();

  /* ---------- start ---------- */
  if (LEVEL) { $("#lvlName").textContent = LEVEL.title; $("#setApp").hidden = !LEVEL.settings; }
  else $("#setApp").hidden = false;
  paintPrompt(); render(null); paintXP(); welcome();
  if (LEVEL) boot(() => { try { start(); } catch (e) { console.error(e); } });
  function start() {
    if (LEVEL && JUMP_STAGE) {
      const ji = LEVEL.stages.findIndex(s => s.id === JUMP_STAGE);
      if (ji >= 0) {
        $("#mission").hidden = !!LM;
        P.intro = true;
        for (let i = 0; i < ji; i++) {
          const id = LEVEL.stages[i].id;
          if (!P.done.includes(id)) P.done.push(id);
        }
        enterStage(ji);
        if (TEACH) {
          const topic = QS.get("topic");
          const label = (() => { try { return topic ? decodeURIComponent(topic) : ST().title; } catch (e) { return topic || ST().title; } })();
          document.title = "سكوب: " + label + " · معمل Linux";
          if (!LM) adminSays("🎯 سكوب الشرح: " + label);
          else {
            const ban = document.createElement("div");
            ban.id = "teachScope";
            ban.setAttribute("dir", "rtl");
            ban.style.cssText = "position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:80;background:#e95420;color:#fff;padding:8px 16px;border-radius:999px;font:600 14px Readex Pro,Tahoma,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.25)";
            ban.textContent = "🎯 سكوب الشرح: " + label;
            document.getElementById("teachScope")?.remove();
            document.body.appendChild(ban);
          }
        }
        return;
      }
    }
    if (LM && LEVEL.coach) { $("#mission").hidden = true; P.intro = true; if (P.phase == null) enterStage(0); else coachEnter(true); return; }
    if (LM) { $("#mission").hidden = true; P.intro = true; if (P.phase == null) enterStage(0); else { paintRead(); showView("learn"); } return; }
    if (!P.intro) { showIntro(); return; }
    paintMission();
    if (P.phase !== "tasks" && !(P.phase === "ticket" && (P.crit[ST().id] || []).length)) openPhase();
    else if (P.phase === "tasks") adminSays(`الجزء ${P.si + 1}: ${ST().title}`);
  }
  if (!TOUCH) tin.focus();
  armIdle();
  window.LAB = { typeRun, execute, render, P };
})();
