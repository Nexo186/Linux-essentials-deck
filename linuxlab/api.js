/* Linux Lab · the services-site backend (mwk3khadamat.com/Linuxlab).
   config.js (served by the site) sets window.LAB_CONFIG; without it the lab runs on its own, with progress kept in
   this browser. On the site the lab session cookie is the login, progress and the machine of each level are saved
   on the server, and a student on the free trial sends a heartbeat while the page is open in front of them.
   Load after config.js and before the page's script. */
(function () {
  const CFG = window.LAB_CONFIG || {};
  const SERVER = !!CFG.server;
  const xsrf = () => decodeURIComponent((document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/) || [])[1] || "");

  async function call(method, path, body, opts) {
    let r;
    try {
      r = await fetch("api/" + path, { method, credentials: "same-origin", keepalive: !!(opts && opts.keepalive),
        headers: { Accept: "application/json", "Content-Type": "application/json", "X-XSRF-TOKEN": xsrf() },
        body: body ? JSON.stringify(body) : undefined });
    } catch (e) { throw Object.assign(new Error("network"), { code: "network" }); }
    if (r.status === 401 || r.status === 419) { gone(); throw Object.assign(new Error("session"), { code: "session" }); }
    if (r.status === 402) { expired(); throw Object.assign(new Error("expired"), { code: "expired" }); }
    if (!r.ok) throw Object.assign(new Error("HTTP " + r.status), { code: "server", status: r.status });
    return r.json();
  }

  /* ---------- the session is gone (logged out, closed lab, another device): back to the services site ---------- */
  function gone() {
    if (document.getElementById("lxGone")) return;
    sheet();
    const d = document.createElement("div"); d.id = "lxGone"; d.className = "lx-over";
    d.innerHTML = `<div class="lx-card"><div class="lx-ic">🔒</div><h2>انتهت جلسة المعمل</h2><p>ادخل المعمل مرة أخرى من بطاقة كراسة Linux على موقع الخدمات.</p><a class="lx-btn" href="${CFG.servicesUrl || "/"}">العودة إلى موقع الخدمات</a></div>`;
    document.body.appendChild(d);
  }

  /* ---------- the free trial ran out: the join message ---------- */
  function expired() {
    stopBeat();
    if (badge) { badge.remove(); badge = null; }
    if (document.getElementById("lxExpired")) return;
    sheet();
    const d = document.createElement("div"); d.id = "lxExpired"; d.className = "lx-over";
    d.innerHTML = `<div class="lx-card"><div class="lx-ic">🐧</div><h2>انضم إلى مجتمع Linux</h2>
      <p>انتهى وقت التجربة المجانية لمعمل نظم تشغيل Linux. احجز كراسة العملي لمادة Linux، ويصبح المعمل مفتوحاً لك مجاناً طوال العام، ويُحفظ كل ما أنجزته.</p>
      <a class="lx-btn" href="${CFG.joinUrl || CFG.servicesUrl || "/"}">احجز كراسة العملي</a>
      <small>كل تقدّمك في المعمل محفوظ، وستكمل من حيث توقفت.</small></div>`;
    document.body.appendChild(d);
  }

  /* ---------- trial heartbeat: counts only while the page is visible ---------- */
  let beatT = 0, access = null, badge = null;
  function paintBadge() {
    if (!access || access.kind !== "trial") { if (badge) badge.remove(); badge = null; return; }
    sheet();
    if (!badge) { badge = document.createElement("div"); badge.className = "lx-badge"; badge.title = "وقت التجربة المجانية المتبقي"; document.body.appendChild(badge); }
    const m = Math.ceil((access.seconds_left || 0) / 60);
    badge.innerHTML = `⏱ تجربة مجانية: <b>${m}</b> دقيقة متبقية`;
    badge.classList.toggle("low", m <= 5);
  }
  async function beat(away) {
    try {
      access = await call("POST", "heartbeat", away ? { away: true } : {}, { keepalive: !!away });
      if (!away) { paintBadge(); if (access.kind === null) expired(); }
    } catch (e) {}
  }
  function startBeat() {
    stopBeat();
    beat();
    beatT = setInterval(() => { if (document.visibilityState === "visible") beat(); }, 30000);
  }
  function stopBeat() { clearInterval(beatT); beatT = 0; }
  function watchVisibility() {
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") startBeat(); else { stopBeat(); beat(true); } });
    addEventListener("pagehide", () => beat(true));
  }

  let css = false;
  function sheet() {
    if (css) return; css = true;
    const s = document.createElement("style");
    s.textContent = `.lx-over{position:fixed;inset:0;z-index:200;display:grid;place-items:center;padding:16px;background:rgba(20,4,16,.72);backdrop-filter:blur(6px);font-family:"Readex Pro",Tahoma,sans-serif}
.lx-card{width:min(460px,100%);background:#fff;color:#0b1d24;border-radius:22px;padding:28px 26px;text-align:center;display:grid;gap:12px;justify-items:center;box-shadow:0 30px 70px rgba(0,0,0,.4)}
.lx-ic{font-size:3rem}.lx-card h2{margin:0;font-size:1.4rem}.lx-card p{margin:0;line-height:1.9;color:#4a5e68}.lx-card small{color:#7a8a92}
.lx-btn{display:inline-block;padding:12px 22px;border-radius:14px;background:linear-gradient(135deg,#e95420,#77216f);color:#fff;text-decoration:none;font-weight:700}
.lx-badge{position:fixed;z-index:90;bottom:14px;inset-inline-end:14px;padding:7px 14px;border-radius:99px;background:#300a24;color:#fff;font:600 .8rem "Readex Pro",Tahoma,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.25)}
.lx-badge b{color:#fcaf3e}.lx-badge.low{background:#b3261e;animation:lxp 1.2s infinite}@keyframes lxp{50%{transform:scale(1.05)}}`;
    document.head.appendChild(s);
  }

  /* machine saves are debounced: the last one wins */
  const pending = {};
  function saveMachine(lesson, data) {
    clearTimeout(pending[lesson]);
    pending[lesson] = setTimeout(() => { call("PUT", "machine?lesson=" + encodeURIComponent(lesson), { data }).catch(() => {}); }, 2500);
  }

  window.LabApi = {
    server: SERVER, test: !!CFG.test, servicesUrl: CFG.servicesUrl || "", joinUrl: CFG.joinUrl || "",
    lockedLevels: CFG.lockedLevels || [],
    state: () => call("GET", "state"),
    progress: (lesson, stage, done, score) => call("POST", "progress", { lesson, stage, done: !!done, score: score ?? null }).catch(() => {}),
    attempt: (lesson, kind, score, total, details) => call("POST", "attempts", { lesson, kind, score, total, details: details || null }),
    certificate: (lesson, name) => call("POST", "certificate", { lesson, name }),
    photo: photo => call("POST", "photo", { photo }),
    ranks: lesson => call("GET", "ranks?lesson=" + encodeURIComponent(lesson)),
    machine: async lesson => (await call("GET", "machine?lesson=" + encodeURIComponent(lesson))).machine,
    saveMachine,
    logout: () => call("POST", "logout").catch(() => {}),
    /* start the heartbeat (trial time) on every lab page */
    start() { if (!SERVER) return; watchVisibility(); startBeat(); },
    access: () => access
  };
})();
