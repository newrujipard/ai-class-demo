/* ตัวช่วยกลางของ dashboard ตัวอย่าง: โหลดข้อมูลจาก Google Sheet (สด) ถ้าไม่ได้ใช้ข้อมูลสำรองที่ฝังไว้ */
const SHEET_ID = "1MLNmx_FSUr0hqhx3-45rQEw94OF4ZbWYEJFE1NDXSCU";
const SHEET_URL = "https://docs.google.com/spreadsheets/d/" + SHEET_ID + "/edit";
const THEMES = {
  lime:   {bg:"#f6f6f4",panel:"#ffffff",ink:"#111111",mute:"#666666",a1:"#111111",a2:"#2e2e2e",on:"#ffffff",hl:"#C6F432",onhl:"#111111"},
  navy:   {bg:"#F6F0E6",panel:"#fffaf2",ink:"#1F2A44",mute:"#6b6f7c",a1:"#1F2A44",a2:"#34456b",on:"#F6F0E6",hl:"#FF6B5B",onhl:"#1F2A44"},
  forest: {bg:"#EFE8DA",panel:"#faf6ee",ink:"#1F3A2E",mute:"#6a7469",a1:"#1F4D3A",a2:"#2f6b52",on:"#EFE8DA",hl:"#7B2FF7",onhl:"#ffffff"},
  wine:   {bg:"#f7eef0",panel:"#ffffff",ink:"#2a1a20",mute:"#7d6870",a1:"#7A1D34",a2:"#C4566F",on:"#ffffff",hl:"#7A1D34",onhl:"#ffffff"},
  sea:    {bg:"#0b1a20",panel:"#13272f",ink:"#e6f4f6",mute:"#8fb0b8",a1:"#22b5c8",a2:"#7fe3ee",on:"#062026",hl:"#7fe3ee",onhl:"#062026"},
  emerald:{bg:"#f2f7f5",panel:"#ffffff",ink:"#0f2a22",mute:"#5e7a71",a1:"#0f7a5a",a2:"#33b88e",on:"#ffffff",hl:"#0f7a5a",onhl:"#ffffff"}
};
const ICONS = {
  home:'<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-4 3-6 6.5-6s6 2 6.5 6"/><path d="M16 5a3.5 3.5 0 0 1 0 7M18 14c2 .6 3.3 2.4 3.5 6"/>',
  list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  tag:'<path d="M20 12l-8 8-9-9V3h8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  plane:'<path d="M21 3L3 11l7 2 2 7z"/>',
  wallet:'<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18M16 15h2"/>',
  map:'<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  check:'<path d="M5 12l5 5 9-10"/>',
  seat:'<rect x="5" y="3" width="14" height="10" rx="3"/><path d="M4 17h16M7 13v8M17 13v8"/>',
  bed:'<path d="M3 18v-8M3 14h18v4M21 14v-3a3 3 0 0 0-3-3h-8v6"/>',
  car:'<path d="M4 16l2-6h12l2 6v3h-3v-2H7v2H4z"/><circle cx="8" cy="14" r=".8"/><circle cx="16" cy="14" r=".8"/>'
};
const MTH = ["ม.ค.","ก.พ.","มี.ค.","เม.ย.","พ.ค.","มิ.ย.","ก.ค.","ส.ค.","ก.ย.","ต.ค.","พ.ย.","ธ.ค."];
const fmt = n => Math.round(n).toLocaleString("th-TH");
const baht = n => "฿" + fmt(n);
const TODAY = new Date(2026, 11, 11);   // วันตัวอย่างคงที่ ให้ข้อมูลตัวอย่างดูเป็นปัจจุบันเสมอ
const iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
function parseDate(s) {
  if (s instanceof Date) return s;
  s = String(s || "").trim(); let m;
  if ((m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))) return new Date(+m[1], m[2] - 1, +m[3]);
  if ((m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/))) { // ชีตภาษาอังกฤษ = เดือน/วัน/ปี
    let a = +m[1], b = +m[2]; return a > 12 ? new Date(+m[3], b - 1, a) : new Date(+m[3], a - 1, b);
  }
  return null;
}
function csvParse(t) {
  const rows = []; let r = [], f = "", q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ",") { r.push(f); f = ""; }
    else if (c === "\n") { r.push(f); rows.push(r); r = []; f = ""; }
    else if (c !== "\r") f += c;
  }
  if (f || r.length) { r.push(f); rows.push(r); }
  const h = rows.shift() || [];
  return rows.filter(x => x.some(v => v !== "")).map(x => Object.fromEntries(h.map((k, i) => [k, x[i]])));
}
const NUM = new Set(["amount","price","paid","seat"]);
function clean(rows) {
  return rows.map(o => { for (const k in o) if (NUM.has(k)) o[k] = Number(String(o[k]).replace(/,/g, "")) || 0; return o; });
}
async function loadSheet(name) {
  try {
    const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 6000);
    const r = await fetch("https://docs.google.com/spreadsheets/d/" + SHEET_ID + "/gviz/tq?tqx=out:csv&sheet=" + encodeURIComponent(name), {signal: ctl.signal, cache: "no-store"});
    clearTimeout(to);
    if (!r.ok) throw 0;
    const rows = clean(csvParse(await r.text()));
    if (!rows.length) throw 0;
    return {rows, live: true};
  } catch (e) { return {rows: clean(JSON.parse(JSON.stringify((window.DEMO_DATA || {})[name] || []))), live: false}; }
}
const $ = (s, el = document) => el.querySelector(s);
const sum = (a, f) => a.reduce((x, y) => x + (f ? f(y) : y), 0);
function groupSum(rows, key, val) { const m = {}; rows.forEach(r => { const k = typeof key === "function" ? key(r) : r[key]; m[k] = (m[k] || 0) + (val ? val(r) : 1); }); return m; }

const Dash = {
  charts: [],
  init(o) {
    const t = THEMES[o.theme || "lime"];
    Object.entries(t).forEach(([k, v]) => document.documentElement.style.setProperty("--" + k, v));
    document.title = o.title + " (ตัวอย่าง)";
    $("#app").innerHTML = `
    <div class="layout">
      <nav class="side glass" role="tablist">
        <a class="homebtn" href="./index.html">← กลับหน้าแรก</a>
        <div class="brand"><div class="logo">${o.logo}</div><div>${o.brand}</div></div>
        ${o.tabs.map(x => `<button class="tab" role="tab" data-tab="${x.id}"><svg viewBox="0 0 24 24">${ICONS[x.icon] || ICONS.list}</svg>${x.label}</button>`).join("")}
        <div class="sidefoot">ตัวอย่างงานจาก NEW TR Systems<br>ข้อมูลทั้งหมดเป็นข้อมูลสมมติ<br></div>
      </nav>
      <main>
        <a class="homefab" href="./index.html">← หน้าแรก</a>
        <header class="hero"><span class="demo-tag">DEMO · ข้อมูลสมมติ</span>
          <span class="live"><span class="dot" id="dot"></span><span id="livetxt">ตัวอย่างระบบ · ข้อมูลสมมติ</span></span>
          <h1>${o.title}</h1><p>${o.desc}</p></header>
        ${o.filters ? `<div class="filters glass" id="filters">
          <button class="chip" data-r="m">เดือนนี้</button><button class="chip" data-r="30">30 วัน</button><button class="chip" data-r="y">ปีนี้</button><button class="chip" data-r="all">ทั้งหมด</button>
          <span style="color:var(--mute);font-size:13px;margin-left:6px">ช่วง</span><input type="date" id="d1"> – <input type="date" id="d2">
        </div>` : ""}
        <div id="panes"></div>
      </main>
    </div>`;
    this.o = o; this.range = ["2025-12-12", iso(TODAY)];
    $(".side").addEventListener("click", e => { const b = e.target.closest(".tab"); if (b) this.tab(b.dataset.tab); });
    if (o.filters) {
      const pick = r => {
        const y = TODAY.getFullYear(), m = TODAY.getMonth();
        const s = r === "m" ? new Date(y, m, 1) : r === "30" ? new Date(y, m, TODAY.getDate() - 29) : r === "y" ? new Date(y, 0, 1) : new Date(2025, 11, 12);
        this.range = [iso(s), iso(TODAY)]; $("#d1").value = this.range[0]; $("#d2").value = this.range[1];
        document.querySelectorAll("#filters .chip").forEach(c => c.setAttribute("aria-pressed", c.dataset.r === r));
        this.render();
      };
      $("#filters").addEventListener("click", e => { const c = e.target.closest(".chip"); if (c) pick(c.dataset.r); });
      ["d1", "d2"].forEach(id => $("#" + id).addEventListener("change", () => { this.range = [$("#d1").value, $("#d2").value]; document.querySelectorAll("#filters .chip").forEach(c => c.setAttribute("aria-pressed", false)); this.render(); }));
      pick("30");
    }
    window.addEventListener("hashchange", () => this.tab(location.hash.slice(1), true));
    this.tab(location.hash.slice(1) || o.tabs[0].id, true);
  },
  status(live) { return; /* ซ่อนสถานะข้อมูล */ $("#dot").className = "dot" + (live ? "" : " off"); $("#livetxt").innerHTML = live ? "ข้อมูลสดจาก Google Sheet · <a href='" + SHEET_URL + "' target='_blank' rel='noopener' style='color:inherit'>เปิดชีตตัวอย่าง</a>" : "ข้อมูลตัวอย่าง (โหลดชีตไม่ได้ ใช้ข้อมูลสำรอง)"; },
  tab(id, quiet) {
    if (!this.o.tabs.find(t => t.id === id)) id = this.o.tabs[0].id;
    this.cur = id; if (!quiet) history.replaceState(null, "", "#" + id);
    document.querySelectorAll(".tab").forEach(b => b.setAttribute("aria-selected", b.dataset.tab === id));
    this.render();
  },
  inRange(d) { const x = parseDate(d); return x && iso(x) >= this.range[0] && iso(x) <= this.range[1]; },
  render() { this.charts.forEach(c => c.destroy()); this.charts = []; $("#panes").innerHTML = ""; if (this.o.render) this.o.render(this.cur, $("#panes")); },
  chart(canvas, cfg) {
    const s = getComputedStyle(document.documentElement);
    Chart.defaults.font.family = "IBM Plex Sans Thai"; Chart.defaults.color = s.getPropertyValue("--mute").trim();
    const c = new Chart(canvas, cfg); this.charts.push(c); return c;
  },
  col(i) { const s = getComputedStyle(document.documentElement); const a = [s.getPropertyValue("--a1"), s.getPropertyValue("--hl"), s.getPropertyValue("--a2"), "#8E8E9E", "#C49A6C", "#D07F93"].map(x => x.trim()); return a[i % a.length]; }
};
