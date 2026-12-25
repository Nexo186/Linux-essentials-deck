/* Linux Lab · Motion: animated explainer videos drawn with code (no video files).
   A video is a list of scenes on a 1280×720 stage. A scene is a function that builds its elements and schedules
   tweens on a timeline; the player computes the whole picture for any moment, so play, pause, seek and speed all
   work like a real video. The full explanation runs as captions under the picture, so it stays readable on a phone.

     Motion.player(container, video, { onEnd })     video = { id, title, scenes: [ { dur, build(b) } ] }

   The builder b (times are seconds from the start of the scene):
     b.box(html, { x, y, w, h, cls, style, parent })   an element on the stage, hidden until it comes in
     b.in(el, at, kind, dur)   kinds: fade up down left right pop zoom      b.out(el, at, dur, kind)
     b.to(el, at, dur, { x, y, s, r, o }, ease)        move / scale / rotate / fade
     b.fn(at, dur, f(p))       any custom change (p goes 0 → 1, and is 0 before `at`)
     b.type(el, at, text, cps) typewriter                 b.cap(at, text) the caption from `at` on
     b.arrow(x1, y1, x2, y2, at, dur, color)              b.cls(el, at, name, until)
     and ready parts: b.bg(), b.title(), b.term(), b.chip(), b.bullets(), b.stack(), b.monitor(), b.glow() */
(function () {
  const SW = 1280, SH = 720;
  const EASE = {
    lin: t => t,
    out: t => 1 - Math.pow(1 - t, 3),
    in: t => t * t * t,
    inout: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
    back: t => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const NS = "http://www.w3.org/2000/svg";
  const FROM = { fade: { o: 0 }, up: { o: 0, y: 40 }, down: { o: 0, y: -40 }, left: { o: 0, x: 60 }, right: { o: 0, x: -60 }, pop: { o: 0, s: .55 }, zoom: { o: 0, s: 1.25 } };

  /* ---------- one scene: its elements, tweens and captions ---------- */
  function build(scene, root, t0) {
    const layer = document.createElement("div"); layer.className = "mv-scene"; root.appendChild(layer);
    const svg = document.createElementNS(NS, "svg"); svg.setAttribute("viewBox", `0 0 ${SW} ${SH}`); svg.setAttribute("class", "mv-svg");
    const els = [], fns = [], caps = [];
    const reg = el => { if (!el._init) { el._init = { o: 0, x: 0, y: 0, s: 1, r: 0 }; el._tw = []; els.push(el); } return el; };
    const b = {
      W: SW, H: SH, layer, svg,
      box(html, o) {
        o = o || {};
        const el = document.createElement(o.tag || "div");
        el.className = "mv-el " + (o.cls || "");
        if (html != null) el.innerHTML = html;
        const st = el.style;
        if (o.x != null) st.left = o.x + "px"; if (o.y != null) st.top = o.y + "px";
        if (o.w != null) st.width = o.w + "px"; if (o.h != null) st.height = o.h + "px";
        if (o.style) st.cssText += ";" + o.style;
        (o.parent || layer).appendChild(el);
        reg(el); if (o.show) el._init.o = 1;
        return el;
      },
      set(el, props) { reg(el); Object.assign(el._init, props); return el; },
      to(el, at, dur, to, ease) { reg(el); el._tw.push({ at, dur: Math.max(dur, .001), to, ease: EASE[ease || "out"] }); return el; },
      in(el, at, kind, dur) {
        kind = kind || "up"; reg(el);
        const f = FROM[kind] || FROM.fade;
        Object.assign(el._init, f);
        return b.to(el, at, dur || .7, { o: 1, x: 0, y: 0, s: 1 }, kind === "pop" ? "back" : "out");
      },
      out(el, at, dur, kind) { const t = kind === "down" ? { o: 0, y: 30 } : kind === "zoom" ? { o: 0, s: .8 } : { o: 0 }; return b.to(el, at, dur || .45, t, "in"); },
      fn(at, dur, f) { fns.push({ at, dur: Math.max(dur, .001), f }); },
      cls(el, at, name, until) { b.fn(at, (until || 1e4) - at, p => el.classList.toggle(name, p > 0 && p < 1 || (p >= 1 && !until))); },
      type(el, at, text, cps) {
        const n = text.length, d = n / (cps || 18);
        b.fn(at, d, p => { const k = Math.round(p * n); el.textContent = text.slice(0, k); el.classList.toggle("mv-caret", p > 0 && p < 1); });
        return at + d;
      },
      count(el, at, dur, from, to, fmt) { b.fn(at, dur, p => { el.textContent = (fmt || (v => Math.round(v)))(from + (to - from) * EASE.out(p)); }); },
      cap(at, text) { caps.push({ at: t0 + at, text }); },
      /* an arrow drawn from (x1,y1) to (x2,y2) */
      arrow(x1, y1, x2, y2, at, dur, color, o) {
        o = o || {};
        const g = document.createElementNS(NS, "g"); g.setAttribute("class", "mv-arrow");
        const p = document.createElementNS(NS, "path");
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - (o.bend || 0);
        p.setAttribute("d", `M${x1},${y1} Q${mx},${my} ${x2},${y2}`);
        p.setAttribute("stroke", color || "#f6a03d"); p.setAttribute("stroke-width", o.width || 5); p.setAttribute("fill", "none"); p.setAttribute("stroke-linecap", "round");
        if (o.dash) p.setAttribute("stroke-dasharray", o.dash);
        g.appendChild(p);
        const head = document.createElementNS(NS, "path");
        const ang = Math.atan2(y2 - my, x2 - mx), L = 18;
        head.setAttribute("d", `M${x2},${y2} L${x2 - L * Math.cos(ang - .45)},${y2 - L * Math.sin(ang - .45)} M${x2},${y2} L${x2 - L * Math.cos(ang + .45)},${y2 - L * Math.sin(ang + .45)}`);
        head.setAttribute("stroke", color || "#f6a03d"); head.setAttribute("stroke-width", o.width || 5); head.setAttribute("stroke-linecap", "round"); head.setAttribute("fill", "none");
        if (!o.noHead) g.appendChild(head);
        svg.appendChild(g);
        b.fn(at, dur || .6, q => {
          const l = p.getTotalLength();
          if (!o.dash) { p.style.strokeDasharray = l; p.style.strokeDashoffset = l * (1 - EASE.out(q)); }
          g.style.opacity = q > 0 ? 1 : 0; head.style.opacity = q >= .95 ? 1 : 0;
        });
        return g;
      },
      hideSvg(g, at, dur) { b.fn(at, dur || .4, q => { if (q > 0) g.style.opacity = 1 - q; }); },

      /* ---------- ready parts ---------- */
      bg(kind) {
        const el = b.box('<i class="mv-o1"></i><i class="mv-o2"></i><i class="mv-gl"></i>', { cls: "mv-bg " + (kind || ""), show: true });
        layer.insertBefore(svg, el.nextSibling);   /* arrows above the background, under the shapes */
        b.fn(0, scene.dur, p => { el.style.setProperty("--p", p); });
        return el;
      },
      title(kicker, text, at, o) {
        o = o || {};
        const k = b.box(esc(kicker), { cls: "mv-kicker", x: 0, y: o.y || 250, w: SW });
        const t = b.box(text, { cls: "mv-title", x: 80, y: (o.y || 250) + 50, w: SW - 160 });
        const u = b.box("", { cls: "mv-underline", x: SW / 2 - 90, y: (o.y || 250) + 190, w: 180 });
        b.in(k, at, "down", .6); b.in(t, at + .25, "up", .8);
        b.set(u, { o: 1 }); b.fn(at + .7, .7, p => { u.style.transform = `scaleX(${EASE.out(p)})`; });
        return { k, t, u };
      },
      chip(icon, label, o) {
        o = o || {};
        return b.box(`<span class="mv-ic">${icon}</span><b>${label}</b>${o.sub ? `<small>${o.sub}</small>` : ""}`, { cls: "mv-chip " + (o.cls || ""), x: o.x, y: o.y, w: o.w, h: o.h, style: o.color ? `--c:${o.color}` : "" });
      },
      bullets(items, o) {
        const box = b.box(`<b class="mv-hh">${o.head || "الخلاصة"}</b>`, { cls: "mv-bullets", x: o.x, y: o.y, w: o.w });
        b.in(box, o.at, "up", .6);
        const li = items.map((t, i) => { const d = b.box(`<i>${i + 1}</i><span>${t}</span>`, { cls: "mv-li", parent: box }); d.style.position = "relative"; b.in(d, o.at + .6 + i * (o.gap || 1.4), "left", .6); return d; });
        return { box, li };
      },
      stack(items, o) {
        return items.map((it, i) => {
          const y = o.y + (items.length - 1 - i) * (o.h + (o.gap || 14));
          const el = b.box(`<span class="mv-ic">${it.icon || ""}</span><b>${it.t}</b>${it.d ? `<small>${it.d}</small>` : ""}`, { cls: "mv-layer", x: o.x, y, w: o.w, h: o.h, style: `--c:${it.c}` });
          if (o.at != null) b.in(el, o.at + i * (o.step || .7), "up", .7);
          return el;
        });
      },
      /* a terminal window: line(at, cmd, outLines) types the command, then prints the output */
      term(o) {
        const el = b.box(`<div class="mvt-bar"><i></i><i></i><i></i><span>student@linux-lab: ~</span></div><div class="mvt-tx"></div>`, { cls: "mv-term", x: o.x, y: o.y, w: o.w, h: o.h });
        const tx = el.querySelector(".mvt-tx");
        const api = {
          el,
          line(at, cmd, out, opt) {
            opt = opt || {};
            const row = document.createElement("div"); row.className = "mvt-ln";
            row.innerHTML = `<span class="mvt-pr">student@linux-lab</span>:<span class="mvt-pd">~</span>$ <span class="mvt-cm"></span>`;
            tx.appendChild(row);
            const cm = row.querySelector(".mvt-cm");
            b.fn(at, .01, p => { row.style.display = p > 0 ? "" : "none"; });
            const end = b.type(cm, at + .3, cmd, opt.cps || 14);
            const outs = (out || []).map((ln, i) => {
              const d = document.createElement("div"); d.className = "mvt-out"; d.innerHTML = ln; tx.appendChild(d);
              b.fn(end + .25 + i * (opt.gap || .12), .01, p => { d.style.display = p > 0 ? "" : "none"; });
              return d;
            });
            return { row, outs, end: end + .25 + outs.length * (opt.gap || .12) };
          },
          mark(at, outEl, until) { b.cls(outEl.querySelector("mark") || outEl, at, "on", until); }
        };
        return api;
      },
      monitor(o) {
        const el = b.box(`<div class="mvm-scr"><div class="mvm-in"></div></div><div class="mvm-neck"></div><div class="mvm-foot"></div>`, { cls: "mv-monitor", x: o.x, y: o.y, w: o.w, h: o.w * .78 });
        return { el, screen: el.querySelector(".mvm-in") };
      },
      glow(el, at, dur) { b.cls(el, at, "mv-glow", at + (dur || 2)); }
    };
    scene.build(b);
    if (!svg.parentNode) layer.appendChild(svg);
    return {
      t0, dur: scene.dur, layer, caps,
      render(t) {   /* t: seconds inside this scene */
        const on = t >= 0 && t <= scene.dur;
        layer.style.display = on ? "" : "none";
        if (!on) return;
        layer.style.opacity = clamp(Math.min(t / .35, (scene.dur - t) / .35), 0, 1);
        for (const el of els) {
          const s = Object.assign({}, el._init);
          for (const tw of el._tw) {
            if (t < tw.at) continue;
            const e = tw.ease(clamp((t - tw.at) / tw.dur, 0, 1));
            for (const k in tw.to) { const from = tw._from && tw._from[k] != null ? tw._from[k] : s[k]; s[k] = from + (tw.to[k] - from) * e; }
          }
          el.style.opacity = s.o; el.style.visibility = s.o < .01 ? "hidden" : "";
          el.style.transform = `translate(${s.x}px,${s.y}px) scale(${s.s}) rotate(${s.r}deg)`;
        }
        for (const f of fns) f.f(clamp((t - f.at) / f.dur, 0, 1));
      }
    };
  }

  /* ---------- the player ---------- */
  function player(box, video, opts) {
    opts = opts || {};
    box.innerHTML = `<div class="mv" dir="rtl">
      <div class="mv-screen"><div class="mv-stage" dir="rtl"></div><button class="mv-big" type="button" aria-label="تشغيل">▶</button><div class="mv-end" hidden></div></div>
      <div class="mv-cap" aria-live="polite"></div>
      <div class="mv-bar" dir="ltr">
        <button class="mv-b" data-a="play" type="button" aria-label="تشغيل / إيقاف">▶</button>
        <button class="mv-b" data-a="back" type="button" aria-label="رجوع 5 ثوانٍ">↺5</button>
        <div class="mv-track"><div class="mv-fill"></div><div class="mv-ticks"></div><input type="range" min="0" max="1000" value="0" aria-label="الوقت"></div>
        <span class="mv-time">0:00</span>
        <button class="mv-b" data-a="speed" type="button" aria-label="السرعة">1×</button>
        <button class="mv-b" data-a="full" type="button" aria-label="ملء الشاشة">⛶</button>
      </div></div>`;
    const root = box.querySelector(".mv"), stage = root.querySelector(".mv-stage"), screen = root.querySelector(".mv-screen");
    let t0 = 0;
    const scenes = video.scenes.map(sc => { const s = build(sc, stage, t0); t0 += sc.dur; return s; });
    const total = t0, caps = scenes.flatMap(s => s.caps).sort((a, b) => a.at - b.at);
    const capEl = root.querySelector(".mv-cap"), fill = root.querySelector(".mv-fill"), range = root.querySelector("input"), timeEl = root.querySelector(".mv-time");
    root.querySelector(".mv-ticks").innerHTML = scenes.slice(1).map(s => `<i style="left:${s.t0 / total * 100}%"></i>`).join("");
    let t = 0, playing = false, last = 0, raf = 0, speed = 1, ended = false;
    const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
    function fit() { const k = screen.clientWidth / SW; stage.style.transform = `scale(${k})`; screen.style.height = SH * k + "px"; }
    function paint() {
      for (const s of scenes) s.render(t - s.t0);
      let c = ""; for (const x of caps) { if (x.at <= t) c = x.text; else break; }
      if (capEl._c !== c) { capEl._c = c; capEl.innerHTML = c ? `<span>${c}</span>` : ""; }
      fill.style.width = (t / total * 100) + "%"; if (!range._drag) range.value = Math.round(t / total * 1000);
      timeEl.textContent = `${fmt(t)} / ${fmt(total)}`;
    }
    function frame(now) {
      if (!playing) return;
      t = Math.min(total, t + (now - last) / 1000 * speed); last = now; paint();
      if (t >= total) { pause(); finish(); return; }
      raf = requestAnimationFrame(frame);
    }
    function play() { if (t >= total) t = 0; ended = false; root.querySelector(".mv-end").hidden = true; playing = true; last = performance.now(); root.classList.add("playing"); root.querySelector('[data-a="play"]').textContent = "⏸"; raf = requestAnimationFrame(frame); }
    function pause() { playing = false; cancelAnimationFrame(raf); root.classList.remove("playing"); root.querySelector('[data-a="play"]').textContent = "▶"; }
    function finish() {
      if (ended) return; ended = true;
      const end = root.querySelector(".mv-end");
      if (opts.onEnd) {
        let n = opts.countdown ?? 4;
        end.hidden = false;
        end.innerHTML = `<div><b>${esc(opts.endText || "ننتقل الآن إلى التطبيق العملي")}</b><span class="mv-cd">${n}</span><button type="button" class="mv-again">↻ شاهد مرة أخرى</button></div>`;
        const cd = end.querySelector(".mv-cd");
        const timer = setInterval(() => { if (!ended) { clearInterval(timer); return; } n--; cd.textContent = n; if (n <= 0) { clearInterval(timer); opts.onEnd(); } }, 1000);
        end.querySelector(".mv-again").onclick = () => { clearInterval(timer); t = 0; play(); };
      }
    }
    root.addEventListener("click", e => {
      const a = e.target.closest("[data-a]"), big = e.target.closest(".mv-big");
      if (big || (e.target.closest(".mv-stage") && !a)) { playing ? pause() : play(); return; }
      if (!a) return;
      const k = a.dataset.a;
      if (k === "play") playing ? pause() : play();
      if (k === "back") { t = Math.max(0, t - 5); paint(); }
      if (k === "speed") { speed = speed === 1 ? 1.25 : speed === 1.25 ? 1.5 : speed === 1.5 ? .75 : 1; a.textContent = speed + "×"; }
      if (k === "full") { const f = box.closest(".theater") || root; if (document.fullscreenElement) document.exitFullscreen(); else if (f.requestFullscreen) f.requestFullscreen().catch(() => {}); }
    });
    range.addEventListener("input", () => { range._drag = true; t = range.value / 1000 * total; ended = false; root.querySelector(".mv-end").hidden = true; paint(); });
    range.addEventListener("change", () => { range._drag = false; });
    const ro = new ResizeObserver(fit); ro.observe(screen);
    addEventListener("keydown", function key(e) {
      if (!document.body.contains(root)) { removeEventListener("keydown", key); return; }
      if (e.target.closest && e.target.closest("input:not([type=range]),textarea")) return;
      if (e.key === " ") { e.preventDefault(); playing ? pause() : play(); }
      if (e.key === "ArrowLeft") { t = Math.min(total, t + 5); paint(); }
      if (e.key === "ArrowRight") { t = Math.max(0, t - 5); paint(); }
    });
    fit(); paint();
    if (opts.autoplay !== false) setTimeout(play, 300);
    return { play, pause, destroy() { pause(); ro.disconnect(); box.innerHTML = ""; }, get time() { return t; }, total };
  }

  window.Motion = { player, EASE };
})();
