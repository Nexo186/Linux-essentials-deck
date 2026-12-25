/* Linux Lab · small interactive pieces for lesson cards. Each one draws itself into `el` and calls done()
   once the student has solved it. Levels pick them by name: { w: "order", ... } in a lesson task. */
(function () {
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const bad = b => { b.classList.remove("bad"); void b.offsetWidth; b.classList.add("bad"); };
  /* after two wrong tries in a widget, a small arrow shows where the right answer is (lab.js draws it) */
  const miss = (el, right) => { el.misses = (el.misses || 0) + 1; if (el.misses >= 2 && right && window.LabNudge) window.LabNudge(right, "الصحيح هنا"); };
  /* item text may hold <code> */
  const txt = s => String(s).replace(/`([^`]+)`/g, (m, c) => `<code>${esc(c)}</code>`);

  const W = {
    /* put items in the right order: cfg.items = [{t, d}] already in the correct order */
    order(el, cfg, done) {
      const items = cfg.items; let next = 0;
      el.innerHTML = `<b>${esc(cfg.title)}</b>${cfg.sub ? `<small>${esc(cfg.sub)}</small>` : ""}
        <small class="w-how">اضغط على البطاقات بالترتيب الصحيح، فتنزل كل بطاقة في مكانها.</small>
        <div class="w-stack">${items.map((it, i) => `<div class="w-slot" data-i="${i}"><i>${cfg.labels ? esc(cfg.labels[i]) : i + 1}</i><div class="s"></div></div>`).join("")}</div>
        <div class="w-bank">${shuffle(items.map((it, i) => [it, i])).map(([it, i]) => `<button class="w-chip" data-i="${i}" type="button">${txt(it.t)}</button>`).join("")}</div>`;
      el.querySelector(".w-bank").addEventListener("click", e => {
        const b = e.target.closest(".w-chip"); if (!b || b.disabled) return;
        if (+b.dataset.i !== next) { bad(b); miss(el, el.querySelector(`.w-chip[data-i="${next}"]`)); return; }
        const it = items[next], slot = el.querySelector(`.w-slot[data-i="${next}"]`);
        slot.classList.add("fill"); slot.querySelector(".s").innerHTML = `<b>${txt(it.t)}</b>${it.d ? `<small>${txt(it.d)}</small>` : ""}`;
        b.remove(); next++;
        if (next === items.length) { el.insertAdjacentHTML("beforeend", `<div class="w-done">✓ ${esc(cfg.win || "ممتاز. الترتيب صحيح")}</div>`); done(); }
      });
    },
    /* match, one card at a time: "what is X?" with its options (at most 4 cards, so it stays short and easy).
       cfg.pairs = [[item, meaning, why?]] */
    match(el, cfg, done) {
      const all = cfg.pairs, cards = shuffle(all.map((p, i) => i)).slice(0, 4);
      let n = 0;
      const show = () => {
        const i = cards[n], opts = shuffle([i, ...shuffle(all.map((p, k) => k).filter(k => k !== i)).slice(0, 2)]);
        el.innerHTML = `<b>${esc(cfg.title)}</b><div class="ck-card"><div class="ck-dots">${cards.map((c, k) => `<i class="${k < n ? "ok" : k === n ? "cur" : ""}"></i>`).join("")}</div>
          <span class="ck-q">اختر المعنى الصحيح لـ</span><span class="ck-item">${txt(all[i][0])}</span>
          <div class="ck-opts">${opts.map(k => `<button class="w-chip" data-k="${k}" type="button">${txt(all[k][1])}</button>`).join("")}</div><div class="w-why"></div></div>`;
        el.misses = 0;
        el.querySelector(".ck-opts").onclick = e => {
          const b = e.target.closest(".w-chip"); if (!b || b.disabled) return;
          if (+b.dataset.k !== i) { bad(b); miss(el, el.querySelector(`.w-chip[data-k="${i}"]`)); return; }
          b.classList.add("ok"); el.querySelectorAll(".ck-opts .w-chip").forEach(x => x.disabled = true);
          el.querySelector(".ck-card").classList.add("right");
          if (all[i][2]) el.querySelector(".w-why").innerHTML = `<small>💡 ${txt(all[i][2])}</small>`;
          setTimeout(() => { n++; if (n < cards.length) show(); else { el.innerHTML = `<b>${esc(cfg.title)}</b><div class="w-done">✓ ${esc(cfg.win || "أحسنت. كل الإجابات صحيحة")}</div>`; done(); } }, all[i][2] ? 1400 : 700);
        };
      };
      show();
    },
    /* sort, one card at a time: the card, and a button for each group (at most 6 cards).
       cfg.bins = ["GUI", "CLI"], cfg.items = [[text, binIndex]] */
    classify(el, cfg, done) {
      const items = shuffle(cfg.items).slice(0, 6);
      let n = 0;
      const show = () => {
        const it = items[n];
        el.innerHTML = `<b>${esc(cfg.title)}</b><div class="ck-card"><div class="ck-dots">${items.map((x, k) => `<i class="${k < n ? "ok" : k === n ? "cur" : ""}"></i>`).join("")}</div>
          <span class="ck-q">إلى أي مجموعة ينتمي؟</span><span class="ck-item">${txt(it[0])}</span>
          <div class="ck-opts ${cfg.bins.length === 2 ? "two" : ""}">${cfg.bins.map((b, k) => `<button class="w-chip" data-b="${k}" type="button">${esc(b)}</button>`).join("")}</div></div>`;
        el.misses = 0;
        el.querySelector(".ck-opts").onclick = e => {
          const b = e.target.closest(".w-chip"); if (!b || b.disabled) return;
          if (+b.dataset.b !== it[1]) { bad(b); miss(el, el.querySelector(`.w-chip[data-b="${it[1]}"]`)); return; }
          b.classList.add("ok"); el.querySelectorAll(".ck-opts .w-chip").forEach(x => x.disabled = true);
          el.querySelector(".ck-card").classList.add("right");
          setTimeout(() => { n++; if (n < items.length) show(); else { el.innerHTML = `<b>${esc(cfg.title)}</b><div class="w-done">✓ ${esc(cfg.win || "أحسنت. التصنيف صحيح")}</div>`; done(); } }, 650);
        };
      };
      show();
    },
    /* a message travels down the layers and back: cfg.layers = [[name, color, what]] top to bottom */
    flow(el, cfg, done) {
      el.innerHTML = `<b>${esc(cfg.title)}</b>${cfg.sub ? `<small>${esc(cfg.sub)}</small>` : ""}
        <div class="w-flow">${cfg.layers.map((l, i) => `${i ? '<div class="arr"></div>' : ""}<div class="lay" style="background:${l[1]}" data-i="${i}">${esc(l[0])}</div>`).join("")}</div>
        <div class="qz-why" id="flowSay">${esc(cfg.start || "اضغط الزر وتابع انتقال الطلب بين الطبقات")}</div>
        <button class="btn primary" type="button">${esc(cfg.button || "▶ أرسل الطلب")}</button>`;
      const say = el.querySelector("#flowSay"), lays = [...el.querySelectorAll(".lay")];
      el.querySelector("button").addEventListener("click", function () {
        this.disabled = true; this.dataset.ran = "1";
        const path = lays.map((l, i) => i).concat(lays.map((l, i) => i).reverse().slice(1));
        path.forEach((i, k) => setTimeout(() => {
          lays[i].classList.remove("hit"); void lays[i].offsetWidth; lays[i].classList.add("hit");
          say.textContent = (k < lays.length ? "⬇ " : "⬆ ") + (k < lays.length ? cfg.layers[i][2] : (cfg.back && cfg.back[i]) || cfg.layers[i][2]);
          if (k === path.length - 1) { this.disabled = false; this.textContent = "↻ مرة أخرى"; done(); }
        }, k * 1300));
      });
    }
  };
  W.txt = txt;
  window.WIDGETS = W;
})();
