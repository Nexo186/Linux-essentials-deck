/* IT Lab · small UI helpers for the login, lessons and admin pages. */
window.UI = {
  esc(s) { return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); },
  date(iso, withTime) {
    if (!iso) return "—";
    const d = new Date(iso);
    return withTime ? d.toLocaleString(document.documentElement.lang === "en" ? "en-GB" : "ar-EG", { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })
                    : d.toLocaleDateString(document.documentElement.lang === "en" ? "en-GB" : "ar-EG", { year: "numeric", month: "long", day: "numeric" });
  },
  /* "تكنولوجيا المعلومات" → "قسم تكنولوجيا المعلومات"; names that already say كلية/قسم/معهد stay as they are */
  dept(d) { d = String(d || "").trim(); return /^(قسم|كلية|معهد|شعبة)/.test(d) ? d : "قسم " + d; },
  initial(name) { return (String(name || "؟").trim()[0] || "؟"); },
  /* Passing is 70. Each step up is a different medal and a stronger title. */
  MEDALS: [
    { id: "pass", min: 70, name: "وسام الاجتياز", title: "مجتهد" },
    { id: "mark", min: 80, name: "وسام التميز", title: "متميز" },
    { id: "high", min: 90, name: "وسام الامتياز", title: "متفوق" },
    { id: "honor", min: 97, name: "وسام الشرف", title: "نخبة المعمل" }
  ],
  medal(percent) {
    const p = Math.round(Number(percent));
    if (!(p >= 70)) return null;
    let hit = this.MEDALS[0];
    this.MEDALS.forEach(m => { if (p >= m.min) hit = m; });
    return { ...hit, percent: p };
  },
  medalLine(percent) {
    const m = this.medal(percent);
    return m ? `${m.name} · لقب ${m.title} · ${m.percent}%` : "وسام اجتياز المستوى";
  },
  _medalN: 0,
  medalSvg(id) {
    const tier = this.MEDALS.some(m => m.id === id) ? id : "pass";
    const n = "md" + (++this._medalN);
    const star = (cx, cy, r, fill) => {
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.4 : r;
        pts.push((cx + Math.cos(a) * rad).toFixed(1), (cy + Math.sin(a) * rad).toFixed(1));
      }
      return `<polygon points="${pts.join(" ")}" fill="${fill}"/>`;
    };
    const leaves = (radius, color, count, from, to) => {
      let out = "";
      for (let i = 0; i < count; i++) {
        const a = from + (to - from) * (count === 1 ? 0 : i / (count - 1));
        const x = 100 + Math.cos(a) * radius, y = 156 + Math.sin(a) * radius;
        out += `<path d="M0 0 C3.2 -6 8.4 -6 11 0 C8.2 2 3.2 2 0 0Z" fill="${color}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(a * 180 / Math.PI + 90).toFixed(1)})"/>`;
      }
      return out;
    };
    const ticks = color => {
      let out = "";
      for (let i = 0; i < 28; i++) {
        const a = i / 28 * Math.PI * 2, r1 = i % 2 ? 58 : 56;
        out += `<line x1="${(100 + Math.cos(a) * r1).toFixed(1)}" y1="${(156 + Math.sin(a) * r1).toFixed(1)}" x2="${(100 + Math.cos(a) * 64).toFixed(1)}" y2="${(156 + Math.sin(a) * 64).toFixed(1)}" stroke="${color}" stroke-width="${i % 7 ? 1.2 : 2.2}" stroke-linecap="round"/>`;
      }
      return out;
    };
    const metal = {
      pass: ["#ffe7c4", "#c4843a", "#6b3d12", "#f3d2a4", "#c4843a", "#6b3d12"],
      mark: ["#ffffff", "#c5ced6", "#5c6b78", "#f7f9fb", "#b7c3ce", "#4d5c6a"],
      high: ["#fff6d2", "#e2b04a", "#8a5a10", "#fff1c2", "#e2b04a", "#8a5a10"],
      honor: ["#fff1b0", "#e2b04a", "#f6d36b", "#0c3e48", "#1493a0", "#06262c"]
    }[tier];
    const ribbons = {
      pass: `<polygon points="62,10 90,10 98,96 52,96" fill="#8d241c"/><polygon points="74,10 92,10 96,96 70,96" fill="#e24b3a"/><polygon points="110,10 138,10 148,96 100,96" fill="#0a5560"/><polygon points="116,10 132,10 136,96 112,96" fill="#1493a0"/>`,
      mark: `<polygon points="50,10 78,10 88,102 40,102" fill="#8d241c"/><polygon points="62,10 80,10 86,102 56,102" fill="#e24b3a"/><polygon points="84,6 116,6 116,102 84,102" fill="#d9e1e8"/><polygon points="94,6 106,6 106,102 94,102" fill="#8ea0b0"/><polygon points="122,10 150,10 160,102 112,102" fill="#0a5560"/><polygon points="128,10 144,10 148,102 124,102" fill="#1493a0"/>`,
      high: `<polygon points="42,12 72,12 84,106 32,106" fill="#8d241c"/><polygon points="54,12 74,12 80,106 48,106" fill="#e24b3a"/><polygon points="76,4 124,4 118,106 82,106" fill="#f2c14e"/><polygon points="92,4 108,4 108,106 92,106" fill="#fff6d0"/><polygon points="128,12 158,12 168,106 118,106" fill="#0a5560"/><polygon points="134,12 152,12 156,106 130,106" fill="#1493a0"/>`,
      honor: `<polygon points="36,30 66,30 78,110 26,110" fill="#8d241c"/><polygon points="48,30 68,30 74,110 42,110" fill="#e24b3a"/><polygon points="70,18 130,18 122,110 78,110" fill="#f2c14e"/><polygon points="90,18 110,18 110,110 90,110" fill="#fff6d0"/><polygon points="134,30 164,30 174,110 124,110" fill="#0a5560"/><polygon points="140,30 158,30 162,110 136,110" fill="#1493a0"/>`
    }[tier];
    const crown = tier === "honor" ? `<path d="M44 82 l16 18 16-22 24 22 16-22 16 22 18-18 -6 34 H50z" fill="#f6d36b" stroke="#a87b22" stroke-width="1.6" stroke-linejoin="round"/><circle cx="60" cy="80" r="4.5" fill="#fff6d0"/><circle cx="100" cy="70" r="5.5" fill="#bff4f8" stroke="#f6d36b"/><circle cx="140" cy="80" r="4.5" fill="#fff6d0"/>` : "";
    const rays = tier === "honor" ? Array.from({ length: 18 }, (_, i) => {
      const a = -Math.PI / 2 + i / 18 * Math.PI * 2;
      return `<line x1="${(100 + Math.cos(a) * 78).toFixed(1)}" y1="${(156 + Math.sin(a) * 78).toFixed(1)}" x2="${(100 + Math.cos(a) * 98).toFixed(1)}" y2="${(156 + Math.sin(a) * 98).toFixed(1)}" stroke="#f6d36b" stroke-width="3.2" stroke-linecap="round"/>`;
    }).join("") : "";
    const ornament = tier === "pass" ? star(100, 156, 24, "#fff8ea")
      : tier === "mark" ? leaves(64, "#f4f7f9", 8, Math.PI * .62, Math.PI * 1.38) + leaves(64, "#d5dde4", 8, -Math.PI * .38, Math.PI * .38) + star(100, 150, 20, "#fff") + `<polygon points="100,172 107,184 100,180 93,184" fill="#7ec8e0" stroke="#fff" stroke-width="1"/>`
      : tier === "high" ? ticks("#a87b22") + leaves(72, "#ffe08a", 9, Math.PI * .58, Math.PI * 1.42) + leaves(72, "#e2b04a", 9, -Math.PI * .42, Math.PI * .42) + star(100, 146, 22, "#fff8e4") + star(66, 176, 9, "#fff") + star(134, 176, 9, "#fff")
      : ticks("#f6d36b") + leaves(74, "#f6d36b", 10, Math.PI * .52, Math.PI * 1.48) + leaves(74, "#f6d36b", 10, -Math.PI * .48, Math.PI * .48) + `<polygon points="100,124 120,156 100,188 80,156" fill="#e9fbff" stroke="#f6d36b" stroke-width="2.4"/>`;
    return `<svg class="msvg" viewBox="0 0 200 250" aria-hidden="true"><defs>
      <linearGradient id="${n}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${metal[0]}"/><stop offset=".5" stop-color="${metal[1]}"/><stop offset="1" stop-color="${metal[2]}"/></linearGradient>
      <radialGradient id="${n}f" cx=".32" cy=".28" r=".8"><stop offset="0" stop-color="${metal[3]}"/><stop offset=".5" stop-color="${metal[4]}"/><stop offset="1" stop-color="${metal[5]}"/></radialGradient>
      <filter id="${n}s" x="-40%" y="-40%" width="180%" height="180%"><feDropShadow dx="0" dy="2" stdDeviation="2.2" flood-color="#000" flood-opacity=".4"/></filter>
    </defs>${ribbons}${rays}<g filter="url(#${n}s)"><circle cx="100" cy="156" r="78" fill="url(#${n}r)"/><circle cx="100" cy="156" r="67" fill="url(#${n}f)"/><ellipse cx="76" cy="130" rx="28" ry="14" fill="#fff" opacity=".38"/><circle cx="100" cy="156" r="58" fill="none" stroke="#fff" stroke-width="1.6" opacity=".5"/>${ornament}</g>${crown}</svg>`;
  },
  demoBanner() {
    if (window.LabAPI && !window.LabAPI.live) {
      const b = document.createElement("div"); b.className = "demo-banner";
      b.textContent = window.LabAPI.adminKit ? "رابط اختبار الأدمن: كل المستويات مفتوحة، وCtrl+Shift+S يتخطى المرحلة الحالية بنسبة 100% ويفتح التالية. البيانات في هذا المتصفح فقط." : window.LabAPI.test ? "رابط الاختبار: كل المستويات والمراحل مفتوحة، والبيانات تُحفظ في هذا المتصفح فقط ولا تُحسب للطلاب." : "وضع تجريبي: قاعدة البيانات غير متصلة، لذا تُحفظ البيانات في هذا المتصفح فقط. اربط Supabase من ملف config.js.";
      document.body.prepend(b);
    }
  }
};
document.addEventListener("pointerdown", e => {
  const b = e.target.closest(".btn"); if (!b || b.disabled) return;
  const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2, sp = document.createElement("span");
  sp.className = "ripple"; sp.style.width = sp.style.height = d + "px";
  sp.style.left = (e.clientX - r.left - d / 2) + "px"; sp.style.top = (e.clientY - r.top - d / 2) + "px";
  b.appendChild(sp); setTimeout(() => sp.remove(), 600);
});
