/* Linux Lab · desktop mode. When config.js sets LAB_CONFIG.os (the revision quiz's "try the commands yourself"),
   the lab becomes an Ubuntu session: a power-on screen, the GNOME top bar with the clock and the system menu, the
   dock with Terminal · Files · Settings · the commands guide · the explain panel, and Activities' app grid.
   Wide screens keep both windows side by side (a dock click minimises or restores one); phones show one at a time.
   Load at the end of linux.html, after the phones script (it uses window.LabShow). */
(function () {
  var CFG = window.LAB_CONFIG || {};
  if (!CFG.os) return;
  var body = document.body, $ = function (s) { return document.querySelector(s); };
  body.classList.add("os");
  var narrow = matchMedia("(max-width:900px),(max-height:560px)");

  /* ---------- power on ---------- */
  var boot = document.createElement("div");
  boot.className = "os-boot";
  boot.innerHTML = '<div><div class="os-logo"><b></b></div><p>Ubuntu 24.04 LTS</p></div>';
  body.appendChild(boot);
  setTimeout(function () { boot.classList.add("out"); setTimeout(function () { boot.remove(); }, 500); }, 1300);

  /* ---------- the top bar ---------- */
  var ic = {
    net: '<svg viewBox="0 0 24 24"><path d="M2 8.5a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0"/><circle cx="12" cy="19" r="1"/></svg>',
    vol: '<svg viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
    bat: '<svg viewBox="0 0 24 24"><rect x="2" y="7" width="18" height="10" rx="2"/><path d="M22 11v2M5 10h9v4H5z"/></svg>',
    pow: '<svg viewBox="0 0 24 24"><path d="M12 3v9M6.3 6.3a8 8 0 1 0 11.4 0"/></svg>'
  };
  var bar = document.createElement("header");
  bar.className = "os-bar";
  bar.innerHTML = '<button type="button" class="os-acts" title="Activities"><i></i><i></i><span>Activities</span></button>'
    + '<span class="os-clock" id="osClock"></span>'
    + '<button type="button" class="os-sys" title="System">' + ic.net + ic.vol + ic.bat + ic.pow + '</button>';
  body.insertBefore(bar, body.firstChild);
  var DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function tick() {
    var d = new Date();
    $("#osClock").textContent = DAYS[d.getDay()] + " " + MON[d.getMonth()] + " " + d.getDate() + "  " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  }
  tick(); setInterval(tick, 15000);

  /* ---------- the system menu ---------- */
  var menu = document.createElement("div");
  menu.className = "os-menu"; menu.hidden = true;
  menu.innerHTML = '<div class="os-tiles"><span class="os-tile">' + ic.net + ' Wired</span><span class="os-tile off">ᛒ Bluetooth</span><span class="os-tile off">☾ Dark Style</span><span class="os-tile off">✈ Airplane</span></div>'
    + '<div class="os-sl">' + ic.vol + '<span></span></div><hr>'
    + '<div class="os-user">👤 student@linux-lab</div>'
    + '<button type="button" class="os-item" data-do="settings">⚙  Settings</button>'
    + '<button type="button" class="os-item" data-do="dict">📖  دليل الأوامر</button>'
    + '<button type="button" class="os-item" data-do="reset">↺  إعادة الجهاز لحالته الأولى</button><hr>'
    + '<button type="button" class="os-item" data-do="off">⏻  Power Off / رجوع للمراجعة</button>';
  body.appendChild(menu);
  function closeMenus() { menu.hidden = true; grid.hidden = true; bar.querySelectorAll("button").forEach(function (b) { b.classList.remove("on"); }); }
  bar.querySelector(".os-sys").addEventListener("click", function (e) {
    e.stopPropagation(); var open = menu.hidden; closeMenus(); menu.hidden = !open; this.classList.toggle("on", open);
  });
  menu.addEventListener("click", function (e) {
    var b = e.target.closest("[data-do]"); if (!b) return;
    closeMenus(); act(b.dataset.do);
  });

  /* ---------- Activities: the app grid ---------- */
  var APPS = [
    { id: "term", name: "Terminal", cls: "ic-term", icon: "&gt;_" },
    { id: "files", name: "Files", cls: "ic-files", icon: "📁" },
    { id: "settings", name: "Settings", cls: "ic-settings", icon: "⚙" },
    { id: "dict", name: "Commands Guide", cls: "ic-help", icon: "📖" },
    { id: "explain", name: "Explain", cls: "ic-explain", icon: "💡" },
    { id: "reset", name: "Reset", cls: "ic-settings", icon: "↺" },
    { id: "off", name: "Power Off", cls: "ic-settings", icon: "⏻" }
  ];
  var grid = document.createElement("div");
  grid.className = "os-grid"; grid.hidden = true;
  grid.innerHTML = '<input type="search" placeholder="Type to search" aria-label="search"><div class="os-apps">'
    + APPS.map(function (a) { return '<button type="button" class="os-app" data-do="' + a.id + '"><span class="os-ic ' + a.cls + '">' + a.icon + '</span>' + a.name + '</button>'; }).join("") + '</div>';
  body.appendChild(grid);
  grid.querySelector("input").addEventListener("input", function () {
    var q = this.value.trim().toLowerCase();
    grid.querySelectorAll(".os-app").forEach(function (b) { b.hidden = q && b.textContent.toLowerCase().indexOf(q) < 0; });
  });
  grid.addEventListener("click", function (e) {
    var b = e.target.closest("[data-do]");
    if (b) { closeMenus(); act(b.dataset.do); } else if (e.target === grid) closeMenus();
  });
  bar.querySelector(".os-acts").addEventListener("click", function (e) {
    e.stopPropagation(); var open = grid.hidden; closeMenus(); grid.hidden = !open; this.classList.toggle("on", open);
    if (open) grid.querySelector("input").focus();
  });
  document.addEventListener("click", function (e) { if (!menu.contains(e.target)) { menu.hidden = true; bar.querySelector(".os-sys").classList.remove("on"); } });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenus(); });

  /* ---------- the dock ---------- */
  var dock = document.createElement("nav");
  dock.className = "os-dock"; dock.setAttribute("aria-label", "Dock");
  dock.innerHTML = '<button type="button" data-do="term" data-tip="Terminal"><span class="os-ic ic-term">&gt;_</span></button>'
    + '<button type="button" data-do="files" data-tip="Files"><span class="os-ic ic-files">📁</span></button>'
    + '<button type="button" data-do="settings" data-tip="Settings"><span class="os-ic ic-settings">⚙</span></button>'
    + '<span class="os-sep"></span>'
    + '<button type="button" data-do="dict" data-tip="دليل الأوامر"><span class="os-ic ic-help">📖</span></button>'
    + '<button type="button" data-do="explain" data-tip="شرح الأمر"><span class="os-ic ic-explain">💡</span></button>'
    + '<span class="os-grow"></span>'
    + '<button type="button" data-do="apps" data-tip="Show Apps"><span class="os-ic ic-apps">⋮⋮⋮</span></button>';
  body.appendChild(dock);
  dock.addEventListener("click", function (e) {
    var b = e.target.closest("[data-do]"); if (!b) return;
    if (b.dataset.do === "apps") { e.stopPropagation(); bar.querySelector(".os-acts").click(); return; }
    act(b.dataset.do);
  });

  /* ---------- windows ---------- */
  function app(name) { var b = document.querySelector('#apps [data-app="' + name + '"]'); if (b && !b.classList.contains("on")) b.click(); }
  function showWindow(which) {
    if (narrow.matches) { if (window.LabShow) window.LabShow(which); }
    else if (body.dataset.hide === which) delete body.dataset.hide;
    else if (!body.dataset.hide) body.dataset.hide = which === "term" ? "gui" : "term";
    else delete body.dataset.hide;
    if (which === "term" && body.dataset.hide !== "term") setTimeout(function () { var t = $("#tin"); if (t) t.focus(); }, 50);
    paint();
  }
  /* Wide screens: the first click on an app brings it forward alone; the next click puts both windows back. */
  function act(what) {
    if (what === "term") showWindow("term");
    else if (what === "files") { app("files"); showWindow("gui"); }
    else if (what === "settings") { app("settings"); if (narrow.matches) showWindow("gui"); else { if (body.dataset.hide === "gui") delete body.dataset.hide; paint(); } }
    else if (what === "dict") $("#dictBtn").click();
    else if (what === "explain") { var t = $("#xToggle"); if (t) t.click(); }
    else if (what === "reset") $("#resetBtn").click();
    else if (what === "off") {
      if (window.parent !== window) window.parent.postMessage({ lab: "close" }, location.origin);
      else if (CFG.exitUrl) location.href = CFG.exitUrl;
    }
  }
  function paint() {
    var mv = body.dataset.mv, hide = body.dataset.hide;
    var term = narrow.matches ? mv === "term" : hide !== "term", gui = narrow.matches ? mv === "gui" : hide !== "gui";
    var setOn = !!document.querySelector('#apps [data-app="settings"].on');
    dock.querySelector('[data-do="term"]').classList.toggle("on", term);
    dock.querySelector('[data-do="files"]').classList.toggle("on", gui && !setOn);
    dock.querySelector('[data-do="settings"]').classList.toggle("on", gui && setOn);
  }
  document.addEventListener("labview", paint);
  document.getElementById("apps").addEventListener("click", function () { setTimeout(paint, 0); });
  narrow.addEventListener ? narrow.addEventListener("change", paint) : narrow.addListener(paint);
  /* the explain panel starts folded so the desktop looks like a desktop; the 💡 in the dock opens it */
  var ex = $("#explain");
  if (ex && !ex.classList.contains("min")) { ex.classList.add("min"); var xt = $("#xToggle"); if (xt) xt.textContent = "▴"; }
  paint();
})();
