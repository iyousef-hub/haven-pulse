/* Haven Pulse — app shell, views and charts (vanilla JS, no build step). */
(() => {
'use strict';
const { BRANDS, DATES, DECISIONS, CAT, STOCK, WASTE, WHY, MENU, RIV, REVIEWS, ANS, PLANS, CONNECT, VERSION, SANAD_URL, OWNER } = window.HP;
const BK = Object.fromEntries(BRANDS.map((b) => [b.k, b]));
const $ = (s, r = document) => r.querySelector(s);
const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const nf = new Intl.NumberFormat('ar-SA', { maximumFractionDigits: 1 });
const n = (x) => nf.format(x);
const n0 = (x) => new Intl.NumberFormat('ar-SA', { maximumFractionDigits: 0 }).format(Math.round(x));
const sar = (x) => `${n0(x)} <small>ر.س</small>`;
const pct = (a, b) => (a - b) / b * 100;
const dshort = (d) => d.toLocaleDateString('ar-SA', { day: 'numeric', month: 'numeric' });

/* ---------- persisted state ---------- */
const LS = {
  get(k, d) { try { const v = localStorage.getItem('hp.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('hp.' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } }
};
const S = {
  brand: LS.get('brand', 'all'),
  dec: LS.get('dec', {}),             // id -> 'ok' | 'no' | 'later'
  set: Object.assign({ fcTarget: 32, wasteLimit: 5, brief: '06:00', rules: { orders: true, prices: true, staff: true, guests: true }, people: 3 }, LS.get('set', {})),
  chat: LS.get('chat', []),
  po: LS.get('po', false)
};
if (!BK[S.brand] && S.brand !== 'all') S.brand = 'all';            // old saved brand (e.g. removed restaurants)
S.dec = Object.fromEntries(Object.entries(S.dec || {}).filter(([k]) => DECISIONS.some((d) => d.id === k)));
const save = () => { LS.set('brand', S.brand); LS.set('dec', S.dec); LS.set('set', S.set); LS.set('chat', S.chat.slice(-40)); LS.set('po', S.po); };
const pending = () => DECISIONS.filter((d) => !S.dec[d.id]);

/* ---------- icons ---------- */
const P = {
  home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
  sun: 'M12 4V2m0 20v-2m8-8h2M2 12h2m13.66-5.66 1.41-1.41M4.93 19.07l1.41-1.41m0-11.32L4.93 4.93m14.14 14.14-1.41-1.41M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z',
  store: 'M4 9h16l-1.5-5h-13zM5 9v11h14V9M9 20v-6h6v6',
  trash: 'M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3',
  grid: 'M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z',
  target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zm0-4a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0-4a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
  star: 'm12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z',
  chat: 'M4 5h16v11H9l-5 4z',
  doc: 'M6 3h9l4 4v14H6zm8 0v5h5M9 13h7m-7 4h7',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm7.4-3a7.4 7.4 0 0 0-.1-1.3l2-1.6-2-3.4-2.4 1a7.3 7.3 0 0 0-2.2-1.3L14.4 3h-4l-.4 2.4a7.3 7.3 0 0 0-2.2 1.3l-2.4-1-2 3.4 2 1.6a7.4 7.4 0 0 0 0 2.6l-2 1.6 2 3.4 2.4-1a7.3 7.3 0 0 0 2.2 1.3l.4 2.4h4l.4-2.4a7.3 7.3 0 0 0 2.2-1.3l2.4 1 2-3.4-2-1.6c.1-.4.1-.9.1-1.3z',
  layers: 'm12 3 9 5-9 5-9-5zm-9 9 9 5 9-5M3 16l9 5 9-5',
  bell: 'M6 16V11a6 6 0 1 1 12 0v5l2 2H4zm4 4h4',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  check: 'm5 12 5 5L20 7',
  x: 'M6 6l12 12M18 6 6 18',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zm0-13v5l3 2',
  send: 'M4 12 20 4l-6 16-3-7z',
  print: 'M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z',
  cart: 'M3 4h2l2.5 11h11L21 7H6.2M9 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm9 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
  map: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zm0 0v14m6-12v14',
  list: 'M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2',
  box: 'M3 8l9-5 9 5v8l-9 5-9-5zm0 0 9 5 9-5M12 13v8',
  ext: 'M14 4h6v6m0-6-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5',
  key: 'M15 7a4 4 0 1 1-3.9 4.9L4 19v-3h3v-3h3l1.1-1.1A4 4 0 0 1 15 7zm1.5 1.5h.01',
  server: 'M4 4h16v6H4zm0 10h16v6H4zM8 7h.01M8 17h.01',
  wa: 'M4 20l1.3-3.9A8 8 0 1 1 8 19zM9 9c0 3 3 6 6 6l1.5-1.5-2-1-1 1c-1 0-2.5-1.5-2.5-2.5l1-1-1-2z',
  bolt: 'M13 3 4 14h7l-1 7 9-11h-7z',
  lock: 'M6 11h12v10H6zm2 0V8a4 4 0 0 1 8 0v3',
  users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-6 10v-1a6 6 0 0 1 12 0v1m2-10a3 3 0 1 0 0-6m3 16v-1a5 5 0 0 0-3-4.6'
};
const I = (k, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}><path d="${P[k]}"/></svg>`;

/* ---------- routes ---------- */
const R = [
  ['setup', 'وش نحتاج للتشغيل', 'list', 'البداية'],
  ['home', 'لوحة اليوم', 'home', 'اليوم'],
  ['brief', 'الموجز الصباحي', 'sun', 'اليوم'],
  ['branches', 'الفروع', 'store', 'التشغيل'],
  ['waste', 'الهدر والمخزون', 'trash', 'التشغيل'],
  ['menu', 'هندسة المنيو', 'grid', 'التشغيل'],
  ['rivals', 'المنافسون', 'map', 'السوق'],
  ['reviews', 'صوت الزبون', 'star', 'السوق'],
  ['ask', 'اسأل الوكيل', 'chat', 'الوكيل'],
  ['report', 'التقرير الأسبوعي', 'doc', 'الوكيل'],
  ['access', 'الصلاحيات والمستودع', 'lock', 'النظام'],
  ['settings', 'الإعدادات والربط', 'gear', 'النظام'],
  ['how', 'كيف يشتغل والتكلفة', 'layers', 'النظام']
];
const RK = Object.fromEntries([...R, ['sanad', 'مستودع سند', 'box', '']].map((r) => [r[0], r]));
const BOTTOM = ['home', 'brief', 'sanad', 'ask'];

/* ---------- small UI helpers ---------- */
let toastT;
function toast(msg) {
  document.querySelectorAll('.toast').forEach((t) => t.remove());
  const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status');
  t.innerHTML = I('check', 'width="18" height="18"') + `<span>${msg}</span>`;
  document.body.append(t); clearTimeout(toastT); toastT = setTimeout(() => t.remove(), 2600);
}
function overlay(html, kind = 'modal') {
  closeOverlay();
  const sc = document.createElement('div'); sc.className = 'scrim'; sc.id = 'ov';
  if (kind === 'modal') { sc.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${html}</div>`; }
  else { sc.style.background = 'rgba(20,14,10,.35)'; const p = document.createElement('div'); p.className = kind; p.setAttribute('role', 'dialog'); p.innerHTML = html; sc.append(p); }
  sc.addEventListener('click', (e) => { if (e.target === sc || e.target.closest('[data-close]')) closeOverlay(); });
  document.body.append(sc);
  const f = sc.querySelector('button,a,input'); if (f) f.focus();
}
function closeOverlay() { const o = $('#ov'); if (o) o.remove(); }
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeOverlay(); });

const tip = $('#tip');
document.addEventListener('pointermove', (e) => {
  const t = e.target.closest('[data-tip]');
  if (!t) { tip.style.opacity = 0; return; }
  tip.innerHTML = t.dataset.tip; tip.style.opacity = 1;
  const w = tip.offsetWidth, h = tip.offsetHeight;
  tip.style.left = Math.min(innerWidth - w - 8, Math.max(8, e.clientX - w / 2)) + 'px';
  tip.style.top = Math.max(8, e.clientY - h - 14) + 'px';
});

const selBrands = () => (S.brand === 'all' ? BRANDS : [BK[S.brand]]);
const brandPick = (cur, attr, withAll = true) => `<div class="seg" role="group">${withAll ? `<button data-${attr}="all" aria-pressed="${cur === 'all'}">الكل</button>` : ''}${BRANDS.map((b) => `<button data-${attr}="${b.k}" aria-pressed="${cur === b.k}"><i class="sw" style="background:${b.c}"></i>${b.n}</button>`).join('')}</div>`;
const lg = (b, size = 40) => `<span class="lg" style="width:${size}px;height:${size}px;border-radius:${size * .28}px;background:${b.c};color:#fff;display:inline-grid;place-items:center;font-weight:700;flex:none">${b.n[0]}</span>`;
const stars = (r) => `<span class="stars" aria-label="${n(r)} من ٥">${'★'.repeat(Math.round(r))}<span style="opacity:.25">${'★'.repeat(5 - Math.round(r))}</span></span>`;

/* ---------- charts ---------- */
function spark(vals, color, w = 110, h = 34) {
  const mn = Math.min(...vals), mx = Math.max(...vals), sx = w / (vals.length - 1);
  const pts = vals.map((v, i) => `${(w - i * sx).toFixed(1)},${(h - 3 - (v - mn) / (mx - mn || 1) * (h - 6)).toFixed(1)}`).join(' ');
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
// RTL line/area chart: x runs right→left (oldest on the right)
function lineChart(series, labels, { stacked = false, h = 240, yfmt = n0, unit = 'ر.س' } = {}) {
  const W = 680, H = h, pl = 14, pr = 52, pt = 12, pb = 28;
  const L = labels.length;
  const tops = labels.map((_, i) => stacked ? series.reduce((a, s) => a + s.values[i], 0) : Math.max(...series.map((s) => s.values[i])));
  let mx = Math.max(...tops) * 1.08; const step = niceStep(mx / 4); mx = Math.ceil(mx / step) * step;
  const x = (i) => W - pr - i * (W - pl - pr) / (L - 1);
  const y = (v) => pt + (1 - v / mx) * (H - pt - pb);
  let s = '<g class="grid">';
  for (let v = 0; v <= mx; v += step) s += `<line x1="${pl}" x2="${W - pr}" y1="${y(v)}" y2="${y(v)}"/><text x="${W - pr + 8}" y="${y(v) + 4}">${mx > 9999 ? (v ? n0(v / 1000) + ' ألف' : '٠') : yfmt(v)}</text>`;
  s += '</g>';
  labels.forEach((l, i) => { if (i % 2 === 1 || L < 8) s += `<text x="${x(i)}" y="${H - 8}" text-anchor="middle">${l}</text>`; });
  const base = labels.map(() => 0);
  series.forEach((se) => {
    const ys = se.values.map((v, i) => stacked ? base[i] + v : v);
    const line = ys.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
    if (stacked) {
      const low = base.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).reverse().join(' ');
      s += `<polygon points="${line} ${low}" fill="${se.color}" opacity=".85"/>`;
      ys.forEach((v, i) => { base[i] = v; });
    } else {
      s += `<polyline points="${line}" fill="none" stroke="${se.color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" ${se.dash ? 'stroke-dasharray="6 5"' : ''}/>`;
      ys.forEach((v, i) => { if (i === L - 1) s += `<circle cx="${x(i)}" cy="${y(v)}" r="4" fill="${se.color}"/>`; });
    }
  });
  const cw = (W - pl - pr) / (L - 1);
  labels.forEach((l, i) => {
    const t = `<b>${l}</b><br>` + series.map((se) => `<i class="sw" style="background:${se.color}"></i> ${esc(se.name)}: ${n0(se.values[i])} ${unit}`).join('<br>');
    s += `<rect x="${x(i) - cw / 2}" y="${pt}" width="${cw}" height="${H - pt - pb}" fill="transparent" data-tip="${esc(t)}"/>`;
  });
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="رسم بياني">${s}</svg>`;
}
function niceStep(v) { const p = 10 ** Math.floor(Math.log10(v || 1)); const m = v / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p; }
function donut(parts, size = 132) {
  const tot = parts.reduce((a, p) => a + p.v, 0); let a0 = -Math.PI / 2; const r = 52, c = 66;
  let s = '';
  parts.forEach((p) => {
    const a1 = a0 + p.v / tot * Math.PI * 2, lg = a1 - a0 > Math.PI ? 1 : 0;
    s += `<path d="M${c + r * Math.cos(a0)} ${c + r * Math.sin(a0)} A${r} ${r} 0 ${lg} 1 ${c + r * Math.cos(a1)} ${c + r * Math.sin(a1)}" stroke="${p.color}" stroke-width="20" fill="none" data-tip="${esc(p.label)}: ${n0(p.v / tot * 100)}٪"/>`;
    a0 = a1;
  });
  return `<svg viewBox="0 0 132 132" width="${size}" height="${size}" role="img" aria-label="رسم دائري">${s}</svg>`;
}
function hbars(items, { max, fmt = (v) => sar(v), limit } = {}) {
  max = max || Math.max(...items.map((i) => i.v)) * 1.05;
  return items.map((it) => `<div style="margin-bottom:12px"><div class="row between sm"><span class="row" style="gap:8px">${it.sw ? `<i class="sw" style="background:${it.c}"></i>` : ''}${esc(it.l)}${it.sub ? `<span class="mute xs">· ${esc(it.sub)}</span>` : ''}</span><b class="num">${fmt(it.v)}</b></div>
    <div class="bar" style="margin-top:6px;position:relative"><i style="width:${Math.min(100, it.v / max * 100)}%;background:${it.c}"></i>${limit != null ? `<span style="position:absolute;top:-3px;bottom:-3px;inset-inline-start:${limit / max * 100}%;width:2px;background:var(--ink);opacity:.5"></span>` : ''}</div></div>`).join('');
}

/* ---------- derived numbers ---------- */
const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);
const daysLeft = (st) => st.l / st.use;
const stockState = (st) => { const d = daysLeft(st); return d <= st.lead + 1 ? 'r' : d <= st.lead + 3 ? 'y' : 'g'; };
const fmtDays = (d) => d < 1 ? 'أقل من يوم' : d < 2 ? 'يوم' : d < 3 ? 'يومين' : d < 11 ? `${n0(d)} أيام` : `${n0(d)} يوم`;

const letter = (html, closable) => `<div class="letter"><div class="lav">ي</div><div class="grow"><div class="lh"><b>من يوسف</b><span class="xs mute">إلى ${OWNER.kunya}</span></div><p class="sm">${html}</p></div>${closable ? `<button class="ibtn" data-letterclose aria-label="إخفاء">${I('x')}</button>` : ''}</div>`;
const TEAM = [
  { n: 'أبو تميم', r: 'المالك · Owner', c: '#3B2A20', i: 'س' },
  { n: 'أبو داحم · عبدالرحمن سالم الغامدي', r: 'المدير التشغيلي لقاف · Qaf Operations Manager', c: '#8A5A34', i: 'د' },
  { n: 'مشرف كينزو', r: 'Kenzo supervisor', c: '#C0392B', i: 'ك' },
  { n: 'محمد سلمان', r: 'أمين المستودع · Storekeeper (مستودع سند)', c: '#1C2333', i: 'م' },
  { n: 'يوسف الغامدي', r: 'بناء الوكيل وتشغيله · Builder', c: '#C07A2C', i: 'ي' }
];
/* =================================================================== VIEWS */
const V = {};

V.home = () => {
  const bs = selBrands();
  const s = sum(bs, (b) => b.s), p = sum(bs, (b) => b.p), o = sum(bs, (b) => b.o), w = sum(bs, (b) => b.w);
  const fc = sum(bs, (b) => b.fc * b.s) / s, wp = w / s * 100;
  const rate = sum(bs, (b) => RIV[b.k].r * RIV[b.k].c) / sum(bs, (b) => RIV[b.k].c);
  const tot14 = DATES.map((_, i) => sum(bs, (b) => b.series[i]));
  const pend = pending().filter((d) => S.brand === 'all' || d.b === S.brand);
  const saveSum = sum(pend, (d) => d.save);
  const hr = new Date().getHours(); const hi = hr < 12 ? 'صباح الخير' : 'مساء الخير';
  const labels = DATES.map(dshort);
  const kpi = (l, v, d, spk, cls = '') => `<div class="card kpi"><div class="l">${l}</div><div class="v num">${v}</div><div class="row between"><div class="d ${cls}">${d}</div>${spk || ''}</div></div>`;
  const ch = [0, 1, 2].map((i) => sum(bs, (b) => b.channels[i] * b.s) / s);
  return `
  <div class="hello"><div><p class="mute">${hi} أبوتميم 👋</p><h1>${S.brand === 'all' ? 'الوضع كالتالي' : `وضع ${BK[S.brand].n} أمس`}</h1></div>
    <a class="btn cu" href="#brief">${I('sun')} افتح الموجز (${n0(pend.length)} قرارات)</a></div>
  ${LS.get('letterSeen', false) ? '' : letter(`الوضع كالتالي يبوتميم: هذه نسخة تجريبية من «نبض هافن» (Haven Pulse) سويتها لقاف وكينزو. <b>كل الأرقام اللي تشوفها هنا تجريبية</b> للعرض بس، ما عدا تقييمات المنافسين فهي حقيقية من قوقل ماب. عشان تصير أرقامكم الحقيقية، شوف صفحة <a href="#setup"><b>وش نحتاج للتشغيل</b></a>.`, true)}
  <div class="grid g5">
    ${kpi('المبيعات', sar(s), `${pct(s, p) >= 0 ? '▲' : '▼'} ${n(Math.abs(pct(s, p)))}٪ عن نفس اليوم الأسبوع الماضي`, spark(tot14, 'var(--cu)'), pct(s, p) >= 0 ? 'up' : 'down')}
    ${kpi('الطلبات', n0(o), `متوسط الفاتورة ${n0(s / o)} ر.س`, '')}
    ${kpi('تكلفة الطعام', `${n(fc)}<small>٪</small>`, fc > S.set.fcTarget ? `فوق هدفك (${n0(S.set.fcTarget)}٪)` : `ضمن هدفك (${n0(S.set.fcTarget)}٪)`, '', fc > S.set.fcTarget ? 'down' : 'up')}
    ${kpi('الهدر', sar(w), `${n(wp)}٪ من المبيعات · الحد ${n0(S.set.wasteLimit)}٪`, '', wp > S.set.wasteLimit ? 'down' : 'up')}
    ${kpi('تقييم قوقل', `${n(rate)}<small> / ٥</small>`, `${n0(sum(bs, (b) => RIV[b.k].c))} مراجعة`, '', '')}
  </div>
  <div style="margin-top:16px">${sanadCard(false)}</div>
  <div class="grid g3" style="margin-top:16px">
    <div class="card span2"><div class="hd"><div><h3>المبيعات آخر ١٤ يوم</h3><p class="mute sm">${S.brand === 'all' ? 'كل المطاعم، مكدّسة حسب المطعم' : BK[S.brand].n}</p></div>
      <div class="legend">${bs.map((b) => `<span><i class="sw" style="background:${b.c}"></i>${b.n}</span>`).join('')}</div></div>
      ${lineChart(bs.map((b) => ({ name: b.n, color: b.c, values: b.series })), labels, { stacked: true })}</div>
    <div class="card"><div class="hd"><h3>أهم القرارات اليوم</h3><span class="pill g">توفير ≈ ${n0(saveSum)} ر.س/شهر</span></div>
      ${pend.slice(0, 3).map((d) => `<a href="#brief" class="note" style="text-decoration:none;background:var(--card2)"><i class="dt" style="background:${BK[d.b].c}"></i><div><b class="sm">${esc(d.h)}</b><div class="xs mute">${BK[d.b].n} · ${CAT[d.cat]}</div></div></a>`).join('') || '<div class="empty">اعتمدت كل قرارات اليوم ✓</div>'}
      <hr><div class="hd" style="margin:0 0 8px"><h3>طريقة الطلب</h3></div>
      <div class="donut">${donut([{ label: 'داخل المطعم', v: ch[0], color: '#8A5A34' }, { label: 'توصيل', v: ch[1], color: '#C07A2C' }, { label: 'استلام', v: ch[2], color: '#D9B48A' }], 110)}
        <div class="legend" style="flex-direction:column;gap:6px"><span><i class="sw" style="background:#8A5A34"></i>داخل المطعم ${n0(ch[0])}٪</span><span><i class="sw" style="background:#C07A2C"></i>توصيل ${n0(ch[1])}٪</span><span><i class="sw" style="background:#D9B48A"></i>استلام ${n0(ch[2])}٪</span></div></div>
    </div>
  </div>
  <h2 style="margin:22px 0 12px">المطاعم</h2>
  <div class="grid g2 bgrid">${BRANDS.map((b) => { const d = pct(b.s, b.p), wpp = b.w / b.s * 100; return `
    <a class="card bcard" href="#branches/${b.k}" style="--bc:${b.c}"><div class="t">${lg(b)}<div class="grow"><h3>${b.n}</h3><p class="xs mute">${b.t} · ${b.area}${b.k === 'qaf' ? ' · المدير التشغيلي: أبو داحم' : ''}</p></div>${spark(b.series, b.c, 70, 28)}</div>
      <dl><div><dt>المبيعات</dt><dd class="num">${n0(b.s)} ر.س</dd></div><div><dt>عن الأسبوع الماضي</dt><dd class="${d >= 0 ? 'up' : 'down'}">${d >= 0 ? '▲' : '▼'} ${n(Math.abs(d))}٪</dd></div>
      <div><dt>تكلفة الطعام</dt><dd class="${b.fc > S.set.fcTarget ? 'down' : ''}">${n0(b.fc)}٪</dd></div><div><dt>الهدر</dt><dd class="${wpp > S.set.wasteLimit ? 'down' : ''}">${n(wpp)}٪</dd></div></dl></a>`; }).join('')}</div>`;
};

V.brief = () => {
  const list = DECISIONS.filter((d) => S.brand === 'all' || d.b === S.brand);
  const pend = list.filter((d) => !S.dec[d.id]);
  const saved = sum(list.filter((d) => S.dec[d.id] === 'ok'), (d) => d.save);
  const card = (d) => { const st = S.dec[d.id]; const b = BK[d.b]; return `
    <div class="dec ${st ? 'done' : ''}" id="${d.id}"><div class="ic" style="background:${b.c}">${b.n[0]}</div>
      <div><h3>${esc(d.h)}</h3><p>${esc(d.d)}</p>
        <div class="meta"><span class="pill">${b.n}</span><span class="pill">${CAT[d.cat]}</span>${d.save ? `<span class="pill g">≈ ${n0(d.save)} ر.س/${d.unit}</span>` : ''}<span class="xs mute">الإجراء: ${esc(d.act)}</span></div>
        ${st ? `<div class="sm" style="margin-top:8px"><b class="${st === 'ok' ? 'up' : st === 'no' ? 'down' : 'warnc'}">${st === 'ok' ? '✓ اعتمدته، الوكيل يجهّز الإجراء' : st === 'no' ? '✗ رفضته' : '⏱ أجلته لبكرة'}</b> · <button class="sm" style="text-decoration:underline" data-undo="${d.id}">تراجع</button></div>` : ''}</div>
      ${st ? '<div></div>' : `<div class="acts"><button class="btn ok sm" data-ok="${d.id}">${I('check')}اعتمد</button><button class="btn ghost sm" data-later="${d.id}">${I('clock')}أجّل</button><button class="btn ghost sm" data-no="${d.id}">${I('x')}ارفض</button></div>`}
    </div>`; };
  const t = S.set.brief.replace(/^0/, '');
  return `
  <div class="hello"><div><p class="mute">وصل الساعة ${t} الصبح · ${new Date(2026, 11, 18).toLocaleDateString('ar-SA', { weekday: 'long', day: 'numeric', month: 'long' })}</p><h1>الموجز الصباحي</h1></div>
    <div class="row"><span class="pill y">${n0(pend.length)} بانتظارك</span><span class="pill g">اعتمدت توفير ${n0(saved)} ر.س/شهر</span></div></div>
  <div class="grid g3"><div class="span2">
    <div class="card"><div class="hd"><div><h3>قرارات اليوم مرتبة حسب الأثر</h3><p class="mute sm">ما يصير أي شيء إلا بموافقتك. الوكيل يجهّز، وأنت تقرر.</p></div>
      ${pend.length > 1 ? `<button class="btn sm" data-okall>${I('check')}اعتمد الكل</button>` : ''}</div>
      ${list.slice().sort((a, b) => (!!S.dec[a.id]) - (!!S.dec[b.id]) || b.save - a.save).map(card).join('')}</div>
  </div>
  <div><div class="card"><div class="hd"><h3>نفس الموجز على واتساب</h3><span class="pill">معاينة</span></div>
    <div class="phone"><div class="scr"><div class="wh"><img src="assets/icons/icon-192.png" alt=""><div>نبض هافن<small>حساب أعمال</small></div></div>
      <div class="msgs"><div class="m">صباح الخير أبوتميم ☕
الوضع كالتالي:
أمس: ${n0(sum(BRANDS, (b) => b.s))} ر.س مبيعات (${n(pct(sum(BRANDS, (b) => b.s), sum(BRANDS, (b) => b.p)))}٪)
الهدر: ${n0(sum(BRANDS, (b) => b.w))} ر.س

عندك ${n0(pending().length)} قرارات:
${pending().slice(0, 4).map((d, i) => `${n0(i + 1)}) ${d.h}`).join('\n')}<time>${t} ص</time></div>
      <div class="qr"><span>اعتمد ١</span><span>التفاصيل</span><span>بكرة</span></div>
      ${Object.values(S.dec).includes('ok') ? `<div class="m me">اعتمد ١<time>${t.replace(':00', ':04')} ص ✓✓</time></div><div class="m">تمام ✓ جهزت الإجراء وأرسلته لمشرف الفرع.<time>${t.replace(':00', ':04')} ص</time></div>` : ''}
      </div></div></div>
    <button class="btn ghost" style="width:100%;margin-top:14px" data-sendtest>${I('send')}أرسل نسخة تجريبية لجوالي</button></div></div>
  </div>`;
};

V.branches = (arg) => {
  const k = BK[arg] ? arg : (S.brand !== 'all' ? S.brand : null);
  if (!k) {
    const rows = BRANDS.map((b) => ({ b, d: pct(b.s, b.p), wp: b.w / b.s * 100, avg: b.s / b.o }));
    return `<div class="hello"><div><p class="mute">قارن فروعك جنب بعض، واضغط على أي مطعم لتفاصيله</p><h1>الفروع</h1></div></div>
    <div class="card"><div class="scroll"><table><thead><tr><th>المطعم</th><th>المبيعات</th><th>التغير</th><th>الطلبات</th><th>متوسط الفاتورة</th><th>تكلفة الطعام</th><th>الهدر</th><th>قوقل</th><th></th></tr></thead><tbody>
      ${rows.map(({ b, d, wp, avg }) => `<tr><td><div class="row">${lg(b, 32)}<div><b>${b.n}</b><div class="xs mute">${b.t}</div></div></div></td><td class="num">${n0(b.s)}</td><td class="${d >= 0 ? 'up' : 'down'}">${d >= 0 ? '▲' : '▼'} ${n(Math.abs(d))}٪</td><td class="num">${n0(b.o)}</td><td class="num">${n0(avg)} ر.س</td>
        <td><span class="pill ${b.fc > S.set.fcTarget ? 'r' : 'g'}">${n0(b.fc)}٪</span></td><td><span class="pill ${wp > S.set.wasteLimit ? 'r' : wp > S.set.wasteLimit * .7 ? 'y' : 'g'}">${n(wp)}٪</span></td><td>${n(RIV[b.k].r)} ★</td><td><a class="btn ghost sm" href="#branches/${b.k}">التفاصيل</a></td></tr>`).join('')}
    </tbody></table></div></div>
    <div class="grid g2" style="margin-top:16px"><div class="card"><h3>مبيعات أمس</h3><p class="mute sm" style="margin-bottom:12px">الخط الأسود = نفس اليوم الأسبوع الماضي</p>
      ${hbars(BRANDS.map((b) => ({ l: b.n, v: b.s, c: b.c, sw: 1 })), { max: 34000 })}</div>
      <div class="card"><h3>المقارنة اليومية</h3>${lineChart(BRANDS.map((b) => ({ name: b.n, color: b.c, values: b.series })), DATES.map(dshort), { h: 220 })}</div></div>`;
  }
  const b = BK[k], d = pct(b.s, b.p), wp = b.w / b.s * 100;
  const days = ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
  const items = MENU[k].slice().sort((a, c) => c[1] * c[3] - a[1] * a[3]);
  const heatC = (v) => `color-mix(in srgb, ${b.c} ${Math.round(v * 100)}%, var(--card2))`;
  const hrs = [...Array(16)].map((_, i) => 8 + i);
  return `<div class="hello"><div class="row">${lg(b, 52)}<div><p class="mute">${b.t} · ${b.area} · الطائف${b.k === 'qaf' ? ' · المدير التشغيلي: أبو داحم (عبدالرحمن سالم الغامدي)' : ''}</p><h1>${b.n}</h1></div></div>
    ${brandPick(k, 'bpick', false)}</div>
  <div class="grid g4">
    <div class="card kpi"><div class="l">المبيعات أمس</div><div class="v num">${sar(b.s)}</div><div class="d ${d >= 0 ? 'up' : 'down'}">${d >= 0 ? '▲' : '▼'} ${n(Math.abs(d))}٪ عن الأسبوع الماضي</div></div>
    <div class="card kpi"><div class="l">الطلبات</div><div class="v num">${n0(b.o)}</div><div class="d mute">متوسط ${n0(b.s / b.o)} ر.س</div></div>
    <div class="card kpi"><div class="l">تكلفة الطعام</div><div class="v num">${n0(b.fc)}<small>٪</small></div><div class="d ${b.fc > S.set.fcTarget ? 'down' : 'up'}">الهدف ${n0(S.set.fcTarget)}٪</div></div>
    <div class="card kpi"><div class="l">الهدر</div><div class="v num">${sar(b.w)}</div><div class="d ${wp > S.set.wasteLimit ? 'down' : 'up'}">${n(wp)}٪ من المبيعات</div></div>
  </div>
  <div class="grid g3" style="margin-top:16px">
    <div class="card span2"><h3>المبيعات آخر ١٤ يوم</h3><p class="mute sm">الخط المتقطع = متوسط الأسبوعين</p>
      ${lineChart([{ name: b.n, color: b.c, values: b.series }, { name: 'المتوسط', color: 'var(--mute)', dash: 1, values: b.series.map(() => sum(b.series, (x) => x) / b.series.length) }], DATES.map(dshort), { h: 220 })}</div>
    <div class="card"><h3>طريقة الطلب</h3><div class="donut" style="margin-top:10px">${donut([{ label: 'داخل المطعم', v: b.channels[0], color: b.c }, { label: 'توصيل', v: b.channels[1], color: '#C07A2C' }, { label: 'استلام', v: b.channels[2], color: '#D9B48A' }], 120)}
      <div class="legend" style="flex-direction:column;gap:6px"><span><i class="sw" style="background:${b.c}"></i>داخل ${n0(b.channels[0])}٪</span><span><i class="sw" style="background:#C07A2C"></i>توصيل ${n0(b.channels[1])}٪</span><span><i class="sw" style="background:#D9B48A"></i>استلام ${n0(b.channels[2])}٪</span></div></div>
      <hr><h3>قوقل ماب</h3><p style="margin-top:6px"><b style="font-size:22px">${n(RIV[k].r)}</b> ${stars(RIV[k].r)} <span class="mute sm">(${n0(RIV[k].c)} مراجعة)</span></p>
      <a class="btn ghost sm" style="margin-top:10px" href="#rivals/${k}">${I('map')}قارن بالمنافسين</a></div>
  </div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card"><h3>أوقات الضغط</h3><p class="mute sm" style="margin-bottom:12px">كل مربع ساعة. الأغمق = طلبات أكثر (آخر ٤ أسابيع)</p>
      <div class="scroll"><div class="heat" style="min-width:520px"><span></span>${hrs.map((h) => `<span style="justify-content:center">${h % 2 ? '' : (h > 12 ? h - 12 : h)}</span>`).join('')}
      ${b.heat.map((row, di) => `<span>${days[di]}</span>${row.map((v, hi) => `<i style="background:${heatC(v)}" data-tip="${days[di]} ${hrs[hi]}:00 · ضغط ${n0(v * 100)}٪"></i>`).join('')}`).join('')}</div></div></div>
    <div class="card"><h3>أعلى الأصناف دخلًا هذا الأسبوع</h3><div class="scroll"><table style="margin-top:8px"><thead><tr><th>الصنف</th><th>المبيع</th><th>السعر</th><th>الهامش</th></tr></thead><tbody>
      ${items.slice(0, 6).map(([nm, pop, m, pr]) => `<tr><td>${esc(nm)}</td><td class="num">${n0(pop)}</td><td class="num">${n0(pr)} ر.س</td><td><span class="pill ${m >= 60 ? 'g' : m >= 50 ? 'y' : 'r'}">${n0(m)}٪</span></td></tr>`).join('')}</tbody></table></div></div>
  </div>`;
};

V.waste = () => {
  const bs = selBrands();
  const W = WASTE.filter((w) => bs.includes(BK[w.b])).sort((a, b) => b.v - a.v);
  const ST = STOCK.filter((s) => bs.includes(BK[s.b])).sort((a, b) => daysLeft(a) - daysLeft(b));
  const byWhy = Object.keys(WHY).map((r) => ({ l: WHY[r], v: sum(W.filter((w) => w.r === r), (w) => w.v), c: { over: '#C0392B', prep: '#C07A2C', store: '#2F78C4', expire: '#7A6A5C' }[r] })).filter((x) => x.v);
  const red = ST.filter((s) => stockState(s) === 'r').length;
  return `<div class="hello"><div><p class="mute">الوكيل يحسب الهدر كل ليلة، ويتوقع متى يخلص كل صنف</p><h1>الهدر والمخزون</h1></div>
    <button class="btn cu" data-po>${I('cart')}جهّز طلب شراء${red ? ` (${n0(red)} عاجل)` : ''}</button></div>
  <div class="grid g3">
    <div class="card"><h3>الهدر أمس حسب المطعم</h3><p class="mute sm" style="margin-bottom:14px">كنسبة من المبيعات. الخط = حدك (${n0(S.set.wasteLimit)}٪)</p>
      ${hbars(bs.map((b) => ({ l: b.n, v: +(b.w / b.s * 100).toFixed(1), c: b.c, sw: 1, sub: `${n0(b.w)} ر.س` })), { max: 8, limit: S.set.wasteLimit, fmt: (v) => `${n(v)}٪` })}</div>
    <div class="card"><h3>ليش انهدر؟</h3><p class="mute sm" style="margin-bottom:14px">أسباب الهدر أمس</p>
      <div class="donut">${donut(byWhy.map((x) => ({ label: x.l, v: x.v, color: x.c })), 120)}<div class="legend" style="flex-direction:column;gap:6px">${byWhy.map((x) => `<span><i class="sw" style="background:${x.c}"></i>${x.l} · ${n0(x.v)} ر.س</span>`).join('')}</div></div></div>
    <div class="card"><h3>اتجاه الهدر آخر ٧ أيام</h3>${lineChart(bs.map((b) => ({ name: b.n, color: b.c, values: b.wasteTrend })), [...Array(7)].map((_, i) => dshort(DATES[7 + i])), { h: 200, yfmt: (v) => n(v), unit: '٪' })}</div>
  </div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card"><h3>أكبر بنود الهدر</h3><div class="scroll"><table style="margin-top:8px"><thead><tr><th>الصنف</th><th>المطعم</th><th>القيمة</th><th>السبب</th></tr></thead><tbody>
      ${W.slice(0, 8).map((w) => `<tr><td><b>${esc(w.i)}</b></td><td><span class="row" style="gap:6px"><i class="sw" style="background:${BK[w.b].c}"></i>${BK[w.b].n}</span></td><td class="num">${n0(w.v)} ر.س</td><td class="sm mute">${esc(w.why)}</td></tr>`).join('')}</tbody></table></div></div>
    <div class="card"><h3>المخزون: متى يخلص؟</h3><p class="mute sm">حسب استهلاك آخر ١٤ يوم ومدة توصيل المورد</p><div class="scroll"><table style="margin-top:8px"><thead><tr><th>الصنف</th><th>الموجود</th><th>يكفي</th><th style="width:30%"></th></tr></thead><tbody>
      ${ST.map((s) => { const d = daysLeft(s), stt = stockState(s); return `<tr><td><b>${esc(s.i)}</b><div class="xs mute">${BK[s.b].n} · ${esc(s.sup)}</div></td><td class="num">${n(s.l)} ${s.u}</td><td><span class="pill ${stt}">${fmtDays(d)}</span></td><td><div class="bar"><i style="width:${Math.min(100, d / 10 * 100)}%;background:var(--${stt === 'r' ? 'bad' : stt === 'y' ? 'warn' : 'good'})"></i></div></td></tr>`; }).join('')}</tbody></table></div></div>
  </div>`;
};

let mb = 'qaf';
V.menu = () => {
  if (S.brand !== 'all') mb = S.brand;
  const items = MENU[mb];
  const avgP = sum(items, (i) => i[1]) / items.length, avgM = sum(items, (i) => i[2]) / items.length;
  const q = (p, m) => (p >= avgP ? (m >= avgM ? 'star' : 'horse') : (m >= avgM ? 'puzzle' : 'dog'));
  const Q = { star: ['نجم', 'g', 'خلّه بارز في المنيو والتطبيقات'], horse: ['خيل عمل', 'y', 'يبيع زين بس هامشه قليل: راجع الوصفة أو السعر'], puzzle: ['لغز', 'y', 'ربحه عالي ومبيعه قليل: صوّره وروّج له'], dog: ['ضعيف', 'r', 'قليل البيع والربح: مرشح للإزالة'] };
  const cnt = { star: 0, horse: 0, puzzle: 0, dog: 0 }; items.forEach(([, p, m]) => cnt[q(p, m)]++);
  const c = BK[mb].c;
  // scatter (RTL: popularity grows to the left)
  const Wd = 620, H = 380, pad = 44, xmin = 0, xmax = 105, ymin = 30, ymax = 85;
  const x = (v) => Wd - pad - (v - xmin) / (xmax - xmin) * (Wd - 2 * pad), y = (v) => H - pad - (v - ymin) / (ymax - ymin) * (H - 2 * pad);
  let s = `<rect x="${pad}" y="${pad}" width="${x(avgP) - pad}" height="${y(avgM) - pad}" fill="var(--good2)" opacity=".7"/>`;
  s += `<line x1="${x(avgP)}" y1="${pad}" x2="${x(avgP)}" y2="${H - pad}" stroke="var(--line)" stroke-width="2"/><line x1="${pad}" y1="${y(avgM)}" x2="${Wd - pad}" y2="${y(avgM)}" stroke="var(--line)" stroke-width="2"/>`;
  s += `<text x="${pad + 8}" y="${pad + 18}" font-weight="600">⭐ نجوم</text><text x="${Wd - pad - 8}" y="${pad + 18}" text-anchor="end" font-weight="600">🧩 ألغاز</text><text x="${pad + 8}" y="${H - pad - 10}" font-weight="600">🐎 خيول عمل</text><text x="${Wd - pad - 8}" y="${H - pad - 10}" text-anchor="end" font-weight="600">ضعيفة</text>`;
  s += `<text x="${Wd / 2}" y="${H - 12}" text-anchor="middle">← الشعبية (المبيع بالأسبوع)</text><text x="${Wd - 14}" y="${H / 2}" text-anchor="middle" transform="rotate(90 ${Wd - 14} ${H / 2})">الهامش ٪ →</text>`;
  items.forEach(([nm, p, m, pr]) => { s += `<circle cx="${x(p)}" cy="${y(m)}" r="9" fill="${c}" stroke="var(--card)" stroke-width="2" data-tip="<b>${esc(nm)}</b><br>المبيع ${n0(p)} · الهامش ${n0(m)}٪ · ${n0(pr)} ر.س"/><text x="${x(p) - 13}" y="${y(m) + 4}" text-anchor="end" style="fill:var(--ink)">${esc(nm)}</text>`; });
  return `<div class="hello"><div><p class="mute">طريقة Kasavana و Smith: كل صنف حسب شعبيته وربحه. يتحدث كل أسبوع.</p><h1>هندسة المنيو</h1></div>${brandPick(mb, 'mb', false)}</div>
  <div class="grid g4" style="margin-bottom:16px">${Object.entries(Q).map(([k, [nm, cl, tp]]) => `<div class="card kpi"><div class="l"><span class="pill ${cl}">${nm}</span></div><div class="v num">${n0(cnt[k])} <small>أصناف</small></div><div class="d mute xs">${tp}</div></div>`).join('')}</div>
  <div class="grid g3"><div class="card span2"><h3>مصفوفة المنيو · ${BK[mb].n}</h3><svg class="chart" viewBox="0 0 ${Wd} ${H}" role="img" aria-label="مصفوفة المنيو">${s}</svg></div>
    <div class="card"><h3>وش أسوي بكل صنف؟</h3><div class="scroll"><table style="margin-top:8px"><tbody>
    ${items.slice().sort((a, b) => b[1] - a[1]).map(([nm, p, m, pr]) => { const k = q(p, m); return `<tr><td><b>${esc(nm)}</b><div class="xs mute">${Q[k][2]}</div></td><td><span class="pill ${Q[k][1]}">${Q[k][0]}</span><div class="xs mute num" style="margin-top:4px">${n0(m)}٪ · ${n0(pr)} ر.س</div></td></tr>`; }).join('')}</tbody></table></div></div></div>`;
};

let rb = 'qaf', map;
V.rivals = (arg) => {
  if (BK[arg]) rb = arg; else if (S.brand !== 'all') rb = S.brand;
  const R0 = RIV[rb], b = BK[rb];
  const all = [[b.n + ' (أنتم)', ...R0.at, R0.r, R0.c, 'مطعمكم', true], ...R0.L].sort((a, c) => c[3] - a[3] || c[4] - a[4]);
  const better = R0.L.filter((r) => r[3] > R0.r).length;
  setTimeout(() => drawMap(rb), 0);
  return `<div class="hello"><div><p class="mute">لقطة حقيقية من قوقل ماب · ١٦ ديسمبر ٢٠٢٦ · ${n0(sum(Object.values(RIV), (r) => r.L.length))} منافس</p><h1>المنافسون</h1></div>${brandPick(rb, 'rb', false)}</div>
  <div class="grid g4" style="margin-bottom:16px">
    <div class="card kpi"><div class="l">تقييمكم</div><div class="v num">${n(R0.r)} <small>/ ٥</small></div><div class="d">${stars(R0.r)}</div></div>
    <div class="card kpi"><div class="l">ترتيبكم</div><div class="v num">${n0(all.findIndex((x) => x[6]) + 1)} <small>من ${n0(all.length)}</small></div><div class="d mute">${n0(better)} منافس تقييمه أعلى</div></div>
    <div class="card kpi"><div class="l">مراجعاتكم</div><div class="v num">${n0(R0.c)}</div><div class="d mute">أكثر منافس: ${n0(Math.max(...R0.L.map((r) => r[4])))}</div></div>
    <div class="card kpi"><div class="l">آخر تحديث</div><div class="v" style="font-size:19px">١٦ ديسمبر</div><div class="d mute">التحديث التلقائي في المرحلة ٣</div></div>
  </div>
  <div class="grid g3"><div class="card span2"><div class="hd"><h3>الخريطة</h3><div class="legend"><span><i class="sw" style="background:${b.c}"></i>${b.n}</span><span><i class="sw" style="background:#7A6A5C"></i>منافس</span></div></div><div id="map" role="region" aria-label="خريطة المنافسين"></div></div>
    <div class="card"><h3>وش يقول الزبائن عنكم</h3><p class="sm" style="margin-top:10px"><b class="up">يمدحون:</b> ${R0.good.join('، ')}</p><p class="sm" style="margin-top:6px"><b class="down">يشتكون من:</b> ${R0.bad.join('، ')}</p>
      <hr><h3>نصيحة الوكيل</h3><p class="sm" style="margin-top:6px">${esc(R0.tip)}</p>
      <button class="btn ghost sm" style="margin-top:12px" data-q="قارن ${b.n} بالمنافسين" data-go="1">${I('chat')}اسأل الوكيل عن ${b.n}</button></div></div>
  <div class="card" style="margin-top:16px"><h3>الترتيب</h3><div class="scroll"><table style="margin-top:8px"><thead><tr><th>#</th><th>المكان</th><th>التقييم</th><th>المراجعات</th><th class="hide-s">ملاحظة</th></tr></thead><tbody>
    ${all.map((r, i) => `<tr style="${r[6] ? 'background:var(--cu2)' : ''}"><td class="num">${n0(i + 1)}</td><td><b>${esc(r[0])}</b></td><td><span class="row" style="gap:6px"><b class="num">${n(r[3])}</b>${stars(r[3])}</span></td><td class="num">${n0(r[4])}</td><td class="sm mute hide-s">${esc(r[5])}</td></tr>`).join('')}</tbody></table></div></div>`;
};
function drawMap(k) {
  const el = $('#map'); if (!el) return;
  if (!window.L) { el.innerHTML = '<div class="empty">الخريطة تحتاج إنترنت. الترتيب تحت يعرض نفس البيانات.</div>'; if (document.readyState !== 'complete') addEventListener('load', () => drawMap(k), { once: true }); return; }
  if (map) { map.remove(); map = null; }
  const R0 = RIV[k], b = BK[k];
  map = L.map(el, { zoomControl: true, attributionControl: true, scrollWheelZoom: false });
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(map);
  const icon = (c, t) => L.divIcon({ className: '', html: `<div class="mk" style="background:${c}"><b>${t}</b></div>`, iconSize: [30, 30], iconAnchor: [15, 30] });
  const pts = [R0.at];
  L.marker(R0.at, { icon: icon(b.c, n(R0.r)), zIndexOffset: 1000 }).addTo(map).bindPopup(`<b>${b.n}</b><br>${n(R0.r)} ★ · ${n0(R0.c)} مراجعة`);
  R0.L.forEach(([nm, la, ln, r, c, note]) => { pts.push([la, ln]); L.marker([la, ln], { icon: icon('#7A6A5C', n(r)) }).addTo(map).bindPopup(`<b>${esc(nm)}</b><br>${n(r)} ★ · ${n0(c)} مراجعة<br><small>${esc(note)}</small>`); });
  map.fitBounds(pts, { padding: [30, 30] });
}

V.reviews = () => {
  const bs = selBrands();
  const asp = ['الأكل', 'الخدمة', 'السعر', 'المكان'];
  const rv = REVIEWS.filter((r) => bs.includes(BK[r.b]));
  return `<div class="hello"><div><p class="mute">الوكيل يقرأ كل مراجعة ويقسمها على مواضيع (تحليل المشاعر حسب الجانب)</p><h1>صوت الزبون</h1></div></div>
  <div class="grid g2"><div class="card"><h3>نسبة الكلام الإيجابي حسب الموضوع</h3><p class="mute sm" style="margin-bottom:12px">عينة تجريبية · تتحدث مع كل مراجعة جديدة</p>
    <div class="scroll"><table><thead><tr><th>المطعم</th>${asp.map((a) => `<th>${a}</th>`).join('')}</tr></thead><tbody>
    ${bs.map((b) => `<tr><td><span class="row" style="gap:8px"><i class="sw" style="background:${b.c}"></i><b>${b.n}</b></span></td>${b.aspects.map((v) => `<td><span class="pill ${v >= 80 ? 'g' : v >= 65 ? 'y' : 'r'}">${n0(v)}٪</span></td>`).join('')}</tr>`).join('')}</tbody></table></div>
    <p class="sm" style="margin-top:12px">أضعف نقطة: <b>${(() => { let lo = [101]; bs.forEach((b) => b.aspects.forEach((v, i) => { if (v < lo[0]) lo = [v, b.n, asp[i]]; })); return `${lo[2]} في ${lo[1]} (${n0(lo[0])}٪)`; })()}</b></p></div>
    <div class="card"><h3>آخر المراجعات</h3><p class="mute sm">أمثلة توضيحية بصياغتنا للعرض</p>
    ${rv.map((r) => `<div class="rv"><div><div class="row" style="gap:8px"><i class="sw" style="background:${BK[r.b].c}"></i><b class="sm">${BK[r.b].n}</b>${stars(r.s)}</div><p class="sm" style="margin-top:4px">${esc(r.t)}</p>
      <div class="row wrap" style="gap:6px;margin-top:6px">${r.a.map((t) => `<span class="pill ${t.endsWith('+') ? 'g' : 'r'}">${({ food: 'الأكل', service: 'الخدمة', price: 'السعر', place: 'المكان' })[t.slice(0, -1)]} ${t.endsWith('+') ? '👍' : '👎'}</span>`).join('')}</div></div><span class="xs mute">${r.d}</span></div>`).join('')}</div></div>`;
};

V.ask = () => `<div class="hello"><div><p class="mute">اسأل بالعامية عن أي مطعم، والوكيل يرد من بياناتكم</p><h1>اسأل الوكيل</h1></div>${S.chat.length ? '<button class="btn ghost sm" data-clearchat>محادثة جديدة</button>' : ''}</div>
  <div class="card chat"><div class="chips">${['وش نحتاج عشان نبدأ؟', 'وش طلع في جرد سند؟', 'وش أكثر صنف يخسرني؟', 'جهز طلبات الشراء', 'قارن قاف بالمنافسين', 'كيف نوفر في هدر كينزو؟', 'كم يكلف الوكيل؟'].map((q) => `<button class="chip" data-q="${q}">${q}</button>`).join('')}</div>
    <div class="log" id="log" aria-live="polite"></div>
    <form class="composer" id="askf"><input id="qin" placeholder="اكتب سؤالك… مثلًا: كم بعنا أمس في كينزو؟" autocomplete="off" aria-label="سؤالك"><button class="btn cu" aria-label="أرسل">${I('send')}</button></form></div>`;
function drawMsgs() {
  const log = $('#log'); if (!log) return;
  const ai = (t) => `<div class="bub ai"><div class="who"><img src="assets/icons/logo.svg" alt="">نبض هافن</div>${esc(t)}</div>`;
  log.innerHTML = (S.chat.length ? '' : ai(`${new Date().getHours() < 12 ? 'صباح الخير' : 'مساء الخير'} أبوتميم. أنا وكيل هافن.`+' أقدر أشرح لك أرقام أمس، ليش صنف يخسر، وش يسوون المنافسين، وأجهّز لك طلبات الشراء من جرد سند. وش تبي تعرف؟')) +
    S.chat.map(([w, t]) => w === 'me' ? `<div class="bub me">${esc(t)}</div>` : ai(t)).join('');
  log.scrollTop = log.scrollHeight;
}
function answer(q) {
  const hit = ANS.find(([re]) => re.test(q)); if (hit) return hit[1];
  const b = BRANDS.find((x) => q.includes(x.n) || q.includes(x.n.split(' ')[0]));
  if (b) return `${b.n} أمس: ${n0(b.s)} ر.س مبيعات من ${n0(b.o)} طلب (${n(pct(b.s, b.p))}٪ عن الأسبوع الماضي).\nتكلفة الطعام ${n0(b.fc)}٪، والهدر ${n0(b.w)} ر.س (${n(b.w / b.s * 100)}٪).\nتقييم قوقل ${n(RIV[b.k].r)} من ${n0(RIV[b.k].c)} مراجعة.`;
  return 'في النسخة التجريبية أجاوب من أسئلة جاهزة. جرّب: «وش طلع في جرد سند؟» أو «جهز طلبات الشراء».\nبعد ربط Claude وفودكس أجاوب أي سؤال من أرقامكم الحقيقية، وأوضح من وين جبت كل رقم.';
}
function ask(q) {
  q = (q || '').trim(); if (!q) return;
  S.chat.push(['me', q]); save(); drawMsgs();
  const log = $('#log'); log.insertAdjacentHTML('beforeend', '<div class="bub ai typing" id="typing"><i></i><i></i><i></i></div>'); log.scrollTop = log.scrollHeight;
  setTimeout(() => { S.chat.push(['ai', answer(q)]); save(); drawMsgs(); }, 650);
}

V.report = () => {
  const s = sum(BRANDS, (b) => sum(b.series.slice(7), (x) => x)), p = sum(BRANDS, (b) => sum(b.series.slice(0, 7), (x) => x));
  const w = sum(BRANDS, (b) => b.w) * 7;
  const ok = DECISIONS.filter((d) => S.dec[d.id] === 'ok');
  return `<div class="report"><div class="row between noprint" style="margin-bottom:14px"><p class="mute">يوصلك كل أحد الساعة ٨ الصبح على واتساب والإيميل</p><button class="btn" data-print>${I('print')}اطبع أو احفظ PDF</button></div>
  <div class="card"><div class="rh"><img src="assets/icons/logo.svg" alt=""><div class="grow"><h1>التقرير الأسبوعي</h1><p class="mute">هافن للضيافة · الأسبوع المنتهي ${DATES[13].toLocaleDateString('ar-SA', { day: 'numeric', month: 'long', year: 'numeric' })}</p></div><span class="pill y">بيانات تجريبية</span></div>
    <div class="grid g4"><div><div class="mute sm">المبيعات</div><b style="font-size:22px" class="num">${n0(s)} ر.س</b><div class="sm ${s >= p ? 'up' : 'down'}">${s >= p ? '▲' : '▼'} ${n(Math.abs(pct(s, p)))}٪</div></div>
      <div><div class="mute sm">الهدر التقديري</div><b style="font-size:22px" class="num">${n0(w)} ر.س</b><div class="sm mute">${n(w / s * 100)}٪ من المبيعات</div></div>
      <div><div class="mute sm">قرارات اعتمدتها</div><b style="font-size:22px" class="num">${n0(ok.length)} من ${n0(DECISIONS.length)}</b><div class="sm up">توفير ${n0(sum(ok, (d) => d.save))} ر.س/شهر</div></div>
      <div><div class="mute sm">متوسط التقييم</div><b style="font-size:22px" class="num">${n(sum(BRANDS, (b) => RIV[b.k].r * RIV[b.k].c) / sum(BRANDS, (b) => RIV[b.k].c))} ★</b><div class="sm mute">قاف وكينزو</div></div></div>
    <hr><h3>المبيعات حسب المطعم</h3>${lineChart(BRANDS.map((b) => ({ name: b.n, color: b.c, values: b.series })), DATES.map(dshort), { h: 200 })}
    <div class="legend" style="margin-top:6px">${BRANDS.map((b) => `<span><i class="sw" style="background:${b.c}"></i>${b.n}</span>`).join('')}</div>
    <hr><div class="grid g2"><div><h3>أهم ٣ أشياء صارت</h3><ol class="sm" style="padding-inline-start:20px;margin:8px 0 0">
      <li>كينزو تجاوز حد الهدر ٥ أيام متتالية، وسببه الأرز المطبوخ آخر الليل.</li><li>جرد سند طلع فرق في مستودع كينزو (أرز وصويا)، غالبًا صرف ما انسجل.</li><li>قاف عليه ٣ مراجعات جديدة عن طول الطابور مساء الجمعة.</li></ol></div>
      <div><h3>أولويات الأسبوع الجاي</h3><ol class="sm" style="padding-inline-start:20px;margin:8px 0 0"><li>تطبيق جدول الطبخ الجديد في كينزو وقياس الهدر يوميًا.</li><li>تسجيل كل صرف للمطبخ في سند لحظتها.</li><li>تسعير «سبانش لاتيه بارد» في قاف.</li></ol></div></div>
    <hr><h3>المنافسون</h3><p class="sm" style="margin-top:6px">${BRANDS.map((b) => `${b.n}: ${n(RIV[b.k].r)} مقابل أعلى منافس ${n(Math.max(...RIV[b.k].L.map((r) => r[3])))}`).join(' · ')}</p>
    <p class="xs mute" style="margin-top:16px">أُعد هذا التقرير آليًا بواسطة نبض هافن. أرقام التشغيل تجريبية، وبيانات المنافسين من قوقل ماب.</p></div></div>`;
};

V.settings = () => {
  const st = { on: ['g', 'متصل'], files: ['y', 'ملفات'], demo: ['y', 'لقطة'], off: ['r', 'غير متصل'] };
  const rules = [['orders', 'طلبات الشراء تحتاج موافقتي'], ['prices', 'تغيير الأسعار يحتاج موافقتي'], ['staff', 'الرسائل للمشرفين تحتاج موافقتي'], ['guests', 'الرسائل التسويقية للزبائن تحتاج موافقتي']];
  return `<div class="hello"><div><p class="mute">كل شيء هنا يتغير فورًا في التطبيق</p><h1>الإعدادات والربط</h1></div></div>
  <div class="grid g2"><div class="stack">
    <div class="card"><h3>أهدافك</h3><p class="mute sm">الألوان الحمراء والخضراء في كل الصفحات تتبع هذي الأرقام</p>
      <div class="field" style="margin-top:14px"><label for="fc">هدف تكلفة الطعام: <b id="fcv">${n0(S.set.fcTarget)}٪</b></label><input id="fc" type="range" min="20" max="40" value="${S.set.fcTarget}" data-set="fcTarget"></div>
      <div class="field" style="margin-top:14px"><label for="wl">حد الهدر المقبول: <b id="wlv">${n0(S.set.wasteLimit)}٪</b></label><input id="wl" type="range" min="2" max="8" step="0.5" value="${S.set.wasteLimit}" data-set="wasteLimit"></div></div>
    <div class="card"><h3>الفريق</h3><p class="mute sm">مين يوصله الموجز ومين يعتمد</p>
      ${TEAM.map((m) => `<div class="setrow"><span class="lav" style="background:${m.c}">${m.i}</span><div class="grow"><b class="sm">${m.n}</b><div class="xs mute">${m.r}</div></div></div>`).join('')}</div>
    <div class="card"><h3>الموجز الصباحي</h3>
      <div class="setrow"><div class="grow"><b class="sm">وقت الإرسال</b><div class="xs mute">على واتساب</div></div><select id="bt" data-set="brief" style="padding:8px 10px;border-radius:10px;border:1px solid var(--line);background:var(--card)">${['05:30', '06:00', '06:30', '07:00', '08:00'].map((t) => `<option ${t === S.set.brief ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
      <div class="setrow"><div class="grow"><b class="sm">يوصل لكم</b><div class="xs mute">سند + أبو داحم (قاف) + مشرف كينزو</div></div><select data-set="people" style="padding:8px 10px;border-radius:10px;border:1px solid var(--line);background:var(--card)">${[1, 3, 6, 8].map((p) => `<option value="${p}" ${p == S.set.people ? 'selected' : ''}>${n0(p)} أشخاص</option>`).join('')}</select></div></div>
    <div class="card"><h3>حدود الوكيل</h3><p class="mute sm">في البداية كل شيء يحتاج موافقتك. الوكيل ما يدفع ولا يطلب ولا ينشر بنفسه.</p>
      ${rules.map(([k, t]) => `<div class="setrow"><span class="grow sm">${t}</span><label class="toggle"><input type="checkbox" data-rule="${k}" ${S.set.rules[k] ? 'checked' : ''} aria-label="${t}"></label></div>`).join('')}</div>
  </div><div class="stack">
    <div class="card"><h3>الربط</h3><p class="mute sm" style="margin-bottom:6px">المفاتيح تكتبها أنت في إعدادات السيرفر. ما تنرسل في المحادثة أبدًا.</p>
      ${CONNECT.map((c) => `<div class="setrow conn"><span class="lg">${c.n[0]}</span><div class="grow"><b class="sm">${c.n}</b><div class="xs mute">${c.d} · ${c.note}</div></div><span class="pill ${st[c.st][0]}">${st[c.st][1]}</span></div>`).join('')}</div>
    <div class="card"><h3>المظهر</h3><div class="setrow"><span class="grow sm">الوضع</span><div class="seg">${[['light', 'فاتح'], ['dark', 'ليلي']].map(([k, t]) => `<button data-theme-set="${k}" aria-pressed="${(document.documentElement.dataset.theme || 'light') === k}">${t}</button>`).join('')}</div></div>
      <div class="setrow"><div class="grow"><b class="sm">ثبّت التطبيق</b><div class="xs mute">في الآيفون والآيباد: زر المشاركة ← «إضافة إلى الشاشة الرئيسية»</div></div><button class="btn ghost sm" data-install>${I('check')}ثبّت</button></div>
      <div class="setrow"><span class="grow sm">إعادة بيانات التجربة من البداية</span><button class="btn ghost sm" data-reset>إعادة</button></div></div>
    <p class="xs mute">Haven Pulse ${VERSION} · نسخة تجريبية للعرض · هافن للضيافة، الطائف</p>
  </div></div>`;
};

V.how = () => {
  const cols = ['#C07A2C', '#4285F4', '#25D366', '#7A6A5C'];
  const mx = Math.max(...PLANS.map((p) => sum(p.v, (x) => x)));
  return `<div class="hello"><div><p class="mute">خمس طبقات بسيطة، والتكلفة من قوائم الأسعار الرسمية (ديسمبر ٢٠٢٦)</p><h1>كيف يشتغل الوكيل</h1></div></div>
  <div class="card"><img src="assets/framework.png" alt="مخطط طبقات نبض هافن الخمس" style="width:100%;border-radius:12px;display:block"></div>
  <div class="grid g2" style="margin-top:16px"><div class="card"><h3>الطبقات الخمس</h3><ol class="layers sm" style="padding-inline-start:20px;margin:10px 0 0">
    <li><b>يجمع:</b> فودكس (مبيعات ووصفات)، مستودع سند (الاستلام والجرد والصرف)، قوقل ماب (تقييمات)، شيت أسعار المنافسين، نماذج الموارد البشرية، وخبرة سند.</li>
    <li><b>ينظف ويخزن:</b> يوحد أسماء الأصناف، يربط كل صنف بتكلفة وصفته، ويحفظ التاريخ.</li>
    <li><b>يفكر:</b> Claude بثلاث أحجام: Haiku للمهام البسيطة، Sonnet للموجز والأسئلة، Opus للتقرير الأسبوعي. والحسابات البسيطة كود عادي.</li>
    <li><b>يقرر:</b> كل ملاحظة تصير بطاقة قرار مرتبة حسب الفلوس اللي توفرها، وسند يعتمد أو يرفض.</li>
    <li><b>يبلّغ وينفذ:</b> موجز ٦ الصبح، تنبيهات عاجلة، تقرير كل أحد، ولوحة على الجوال والآيباد.</li></ol></div>
    <div class="card"><h3>المراحل</h3><div class="tl" style="margin-top:12px">
      <div class="st now"><b class="sm">١ · الأسبوع ١–٢</b><p class="xs mute">أول تقارير حقيقية من ملفات فودكس: الهدر وتكلفة الأصناف ومقارنة الفروع</p></div>
      <div class="st"><b class="sm">٢ · الأسبوع ٣–٤</b><p class="xs mute">السيرفر، والموجز على واتساب، والاعتماد بالرد</p></div>
      <div class="st"><b class="sm">٣ · الشهر ٢</b><p class="xs mute">رصد المنافسين التلقائي وشيت أسعار المنافسين</p></div>
      <div class="st"><b class="sm">٤ · الشهر ٣</b><p class="xs mute">ربط فودكس المباشر، مزامنة سند، طلبات الشراء، الحجوزات والكاميرات</p></div></div></div></div>
  <a class="card row" href="#setup" style="margin-top:16px;text-decoration:none;gap:14px"><span class="itile" style="background:var(--cu)">${I('list')}</span><div class="grow"><h3>وش نحتاج للتشغيل، والتكلفة</h3><p class="sm mute">الربط بفودكس وClaude وسند وواتساب، وكم بتكلف (≈ ١١٤–١٩٥ ريال بالشهر لقاف وكينزو)</p></div><span class="btn ghost sm">افتح</span></a>`;
};


/* ---------- setup: what we need to go live ---------- */
const INTEG = [
  { k: 'foodics', ic: 'store', c: '#5B3FD6', t: 'فودكس', en: 'Foodics POS', why: 'منه نجيب المبيعات والأصناف والوصفات والتكاليف. بدونه تبقى كل الأرقام تجريبية.', enWhy: 'Sales, items, recipes and costs come from here.',
    now: ['files', 'نبدأ بملفات تصدير'],
    how: ['<b>الآن، بدون API:</b> يُصدَّر من console.foodics.com آخر ٣ شهور لقاف وكينزو (sales by item, inventory, transactions, counts, recipes). نرفعها ويطلع أول تقرير حقيقي.',
      '<b>الربط المباشر (API):</b> نطلب من فودكس تفعيل الوصول للـ API لحسابكم، ونسأل عن السعر.',
      'نسجّل تطبيق في بوابة المطورين (Foodics Developer Portal)، ونستلم <b>Client ID</b> و<b>Client Secret</b>.',
      'نجرّب أول على حساب تجريبي <b>Sandbox</b>، عشان ما نلمس بياناتكم الحقيقية.',
      'سند بإيميل <b>مالك الحساب (Owner)</b> يفتح رابط الموافقة ويضغط <b>Authorize</b>. لازم المالك نفسه، غيره ما يقدر.',
      'السيرفر يأخذ رمز الدخول (access token) ويقرأ من <b>Foodics API v5</b>: orders، products، inventory، كل ساعة.'],
    need: ['ملفات التصدير لآخر ٣ شهور · Foodics exports', 'التأكد إن الوصفات مدخلة في فودكس · Recipes', 'إيميل مالك حساب فودكس · Owner email', 'سؤال فودكس عن سعر الـ API · API pricing'],
    cost: 'يحدده فودكس · set by Foodics', time: 'الملفات يوم · API ١–٣ أسابيع', who: 'سند + أبو داحم' },
  { k: 'claude', ic: 'key', c: '#C07A2C', t: 'Claude API', en: 'The agent\'s brain', why: 'هو العقل: يقرأ الأرقام، يكتب الموجز، ويجاوب أسئلتك.', enWhy: 'Reads the numbers, writes the brief, answers questions.',
    now: ['off', 'غير متصل'],
    how: ['سند يسجّل حساب للمؤسسة في <b>console.anthropic.com</b> بإيميل admin@havensat.com.',
      'يشحن رصيد مسبق <b>(prepaid credits)</b>؛ يكفي نبدأ بـ ٢٠ دولار ≈ ٧٥ ريال.',
      'يحدد <b>سقف صرف شهري (monthly spend limit)</b>، عشان ما تتعدى الميزانية أبدًا.',
      'ينشئ <b>API key</b> ويكتبه <b>سند بنفسه</b> في إعدادات السيرفر. المفتاح ما ينرسل في أي محادثة، أبدًا.',
      'الوكيل يستخدم <b>Haiku</b> للمهام البسيطة، و<b>Sonnet</b> للموجز والأسئلة، و<b>Opus</b> للتقرير الأسبوعي فقط.'],
    need: ['حساب Anthropic للمؤسسة · Org account', 'رصيد مبدئي · Credits', 'سقف صرف شهري · Spend limit'],
    cost: '≈ ٤٩–١٣٠ ر.س/شهر', time: '٣٠ دقيقة', who: 'سند' },
  { k: 'sanad', ic: 'box', c: '#1C2333', t: 'مستودع سند', en: 'Sanad warehouse app', why: 'سند يعرف الموجود فعلًا في مستودع قاف ومستودع كينزو ومطبخ كينزو. الوكيل يحتاجه للمخزون وطلبات الشراء والفروقات.', enWhy: 'Real stock: receiving, counts and issues.',
    now: ['files', 'التطبيق جاهز'], sanad: true,
    how: ['<b>تم:</b> مستودع كينزو فيه الحين <b>٢٨١ صنف مؤكد برموز فودكس</b> (sk-xxxx)، ولأمين المستودع محمد سلمان واجهة خاصة فيه.',
      'سند الحين يحفظ بياناته في الجوال نفسه <b>(local storage)</b>، فالوكيل لا يراها.',
      'نضيف في السيرفر قاعدة بيانات صغيرة ونقطة استقبال <b>(sync API)</b> لسند.',
      'نحدّث سند: كل استلام وجرد وصرف يُرسل للسيرفر تلقائيًا إذا فيه نت، وينحفظ في الجوال إذا ما فيه (<b>offline-first</b>).',
      'كل جوال يُدخل <b>رمز ربط (pairing code)</b> مرة وحدة، فما يرسل لسيرفركم إلا أجهزتكم.',
      'نطابق أسماء أصناف سند مع أصناف فودكس <b>(item mapping)</b>، مرة وحدة، والوكيل يقترح المطابقة.',
      'بعدها الوكيل يحسب كم يكفي كل صنف، ويطلّع الفروقات بين سند وفودكس، ويجهز طلبات الشراء من جرد سند.'],
    need: ['تفعيل رابط سند في قيت هب · GitHub Pages', 'قائمة أصناف كينزو المؤكدة برموزها · Item codes', 'قائمة الأجهزة اللي تستخدم سند · Devices', 'جرد أول كامل لمستودع كينزو (محمد سلمان) · First full count'],
    cost: 'بدون تكلفة إضافية · same server', time: '٢–٣ أيام شغل', who: 'يوسف يبرمجه + محمد سلمان يجرد + سند وأبو داحم يجربون' },
  { k: 'whatsapp', ic: 'wa', c: '#25D366', t: 'واتساب للأعمال', en: 'WhatsApp Business Platform', why: 'يوصلك الموجز ٦ الصبح، وتعتمد أو ترفض بالرد، من غير ما تفتح أي تطبيق.', enWhy: 'Morning brief, alerts, approve by reply.',
    now: ['off', 'غير متصل'],
    how: ['رقم جوال <b>جديد</b> ما عليه واتساب؛ ما نقدر نستخدم الرقم الشخصي.',
      'توثيق النشاط في <b>Meta Business Manager</b> بالسجل التجاري. قد يستغرق أيامًا، فنبدأ فيه من أول يوم.',
      'تفعيل <b>WhatsApp Cloud API</b> وربط الرقم الجديد فيه.',
      'نرسل <b>قوالب الرسائل (message templates)</b> لميتا تعتمدها. الموجز والتنبيهات تُصنّف <b>Utility</b>.',
      'السيرفر يستقبل ردود سند عبر <b>webhook</b> (اعتمد ١، التفاصيل، بكرة) ولا ينفذ شيء إلا بعد موافقته.'],
    need: ['رقم جوال جديد · New number', 'السجل التجاري لمؤسسة هافن · CR', 'حساب Meta Business'],
    cost: '≈ ٧–١١ ر.س/شهر', time: 'التوثيق ٢–٧ أيام', who: 'سند' },
  { k: 'server', ic: 'server', c: '#0069FF', t: 'السيرفر', en: 'Cloud server', why: 'المكان اللي يشتغل فيه الوكيل ٢٤ ساعة، وفيه قاعدة البيانات ومفاتيح الربط.', enWhy: 'Runs the agent 24/7 and keeps the keys.',
    now: ['off', 'ما انحجز'],
    how: ['حساب <b>DigitalOcean</b> باسم المؤسسة.', 'سيرفر <b>2 GB</b> مع نسخ احتياطي تلقائي <b>(backups)</b>.', 'يوسف يجهز عليه الوكيل وقاعدة البيانات ونقطة استقبال سند وواتساب.', 'المفاتيح كلها تُكتب في إعدادات السيرفر <b>(environment variables)</b>، وسند وحده يشوفها.'],
    need: ['حساب DigitalOcean', 'بطاقة الدفع، يدخلها سند بنفسه · Payment card'],
    cost: '≈ ٢٧–٥٤ ر.س/شهر', time: 'ساعة', who: 'سند يفتح الحساب + يوسف يجهزه' },
  { k: 'google', ic: 'map', c: '#4285F4', t: 'قوقل ماب', en: 'Google Places API', why: 'نحدّث تقييمات قاف وكينزو ومنافسيهم تلقائيًا بدل اللقطة الثابتة.', enWhy: 'Live ratings and reviews for us and rivals.',
    now: ['demo', 'لقطة ١٦ ديسمبر'],
    how: ['مشروع في <b>Google Cloud</b> وتفعيل <b>Places API (New)</b>.', 'مفتاح API محصور على السيرفر فقط <b>(restricted key)</b>.', 'نقرأ قاف وكينزو كل ٣ ساعات، و١١ منافس مرة باليوم.'],
    need: ['حساب Google Cloud للمؤسسة'],
    cost: '٠ ر.س · free tier (١٬٠٠٠ طلب)', time: '٢٠ دقيقة', who: 'سند + يوسف' }
];
const ST = { on: ['g', 'شغال'], files: ['y', 'نصف جاهز'], demo: ['y', 'لقطة'], off: ['r', 'ما بدأ'] };
const done = () => Object.assign({ sanad0: 1, sanad1: 1 }, LS.get('need', {}));
V.setup = () => {
  const d = done();
  const all = INTEG.flatMap((x) => x.need.map((t, i) => x.k + i));
  const ok = all.filter((id) => d[id]).length;
  const P0 = PLANS;
  const cols = ['#C07A2C', '#4285F4', '#25D366', '#7A6A5C'];
  const mx = Math.max(...P0.filter((p) => p.n !== 'ضغط عالي').map((p) => p.was));
  return `<div class="hello"><div><p class="mute">من يوسف إلى سند</p><h1>وش نحتاج للتشغيل</h1><p class="mute sm en">What we need to go live</p></div>
    <span class="pill y">كل الأرقام في التطبيق الحين تجريبية</span></div>
  ${letter('الوضع كالتالي يبوتميم: هذا كل ما نحتاجه حتى يصبح الوكيل حقيقيًا ويشتغل على أرقام قاف وكينزو الفعلية. رتّبتها بالترتيب اللي نبدأ فيه، وتحت كل وحدة: كيف نربطها، ووش أحتاج منك. علّم على كل شي تخلصه. <br><span class="en mute xs">Everything we need to make the agent real, in the order we will do it.</span>')}
  <div class="card start"><div class="row between wrap"><div><h3>جاهزيتنا · <span class="en mute xs">Readiness</span></h3><p class="mute sm">علّم على كل شي تخلصه، وينحفظ في جهازك</p></div><b class="num" style="font-size:22px">${n0(ok)} / ${n0(all.length)}</b></div>
    <div class="bar" style="height:10px;margin-top:10px"><i style="width:${ok / all.length * 100}%;background:var(--good)"></i></div>
    <div class="row wrap" style="gap:8px;margin-top:12px"><span class="pill g">✓ النموذج التجريبي</span><span class="pill g">✓ الرابط على قيت هب</span><span class="pill g">✓ نماذج الموارد البشرية</span><span class="pill g">✓ تطبيق سند</span>${INTEG.map((x) => `<span class="pill ${ST[x.now[0]][0]}">${x.t}: ${x.now[1]}</span>`).join('')}</div></div>
  <div class="grid g2" style="margin-top:16px">${INTEG.map((x, xi) => `
    <div class="card integ"><div class="row" style="align-items:flex-start"><span class="itile" style="background:${x.c}">${x.k === 'sanad' ? '<img src="assets/brands/sanad-icon-192.png" alt="">' : I(x.ic)}</span>
      <div class="grow"><div class="row between wrap"><div><h3>${n0(xi + 1)}) ${x.t}</h3><div class="xs mute en">${x.en}</div></div><span class="pill ${ST[x.now[0]][0]}">${x.now[1]}</span></div><p class="sm" style="margin-top:6px">${x.why}</p><p class="xs mute en">${x.enWhy}</p></div></div>
      <details ${xi < 3 ? 'open' : ''}><summary>كيف نربطه · <span class="en mute xs">How to connect</span></summary><ol class="sm steps">${x.how.map((h) => `<li>${h}</li>`).join('')}</ol></details>
      <div class="need"><b class="xs mute">نحتاج منك · What we need</b>${x.need.map((t, i) => `<label class="chk"><input type="checkbox" data-need="${x.k + i}" ${d[x.k + i] ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div>
      <div class="meta3"><span>${I('bolt')}<b>Cost</b> ${x.cost}</span><span>${I('clock')}<b>Time</b> ${x.time}</span><span>${I('check')}<b>Who</b> ${x.who}</span></div>
      ${x.sanad ? `<a class="btn sanadbtn" href="#sanad"><img src="assets/brands/sanad-icon-192.png" alt="">ادخل على مستودع سند</a>` : ''}
    </div>`).join('')}</div>

  <div class="card" style="margin-top:16px"><div class="hd"><div><h3>التكلفة: كم كانت، وكم بتصير · <span class="en mute xs">Cost, before and now</span></h3><p class="mute sm">ريال بالشهر · أسعار ديسمبر ٢٠٢٦ الرسمية · 1 دولار = 3.75 ريال</p></div><span class="pill g">نزلت ≈ ٤٠٪ بعد ما صارت قاف وكينزو بس</span></div>
    <div class="scroll"><table><thead><tr><th>الخطة · Plan</th><th>قبل · Before<br><span class="xs">٤ مطاعم</span></th><th>الحين · Now<br><span class="xs">قاف وكينزو</span></th><th>الفرق</th><th style="width:34%"></th></tr></thead><tbody>
    ${P0.map((p) => { const t = sum(p.v, (x) => x); return `<tr><td><b>${p.n}</b> ${p.rec ? '<span class="pill g">ننصح فيها</span>' : ''}<div class="xs mute">${p.s}</div></td><td class="num mute" style="text-decoration:line-through">${n0(p.was)}</td><td class="num"><b>${n0(t)}</b></td><td class="up num">−${n0(p.was - t)}</td>
      <td>${p.n === 'ضغط عالي' ? '<span class="xs mute">حالة نادرة</span>' : `<div class="bar" style="height:12px;display:flex;background:var(--card2)">${p.v.map((v, i) => `<i style="width:${v / mx * 100}%;background:${cols[i]};border-radius:0" data-tip="${['Claude', 'قوقل', 'واتساب', 'السيرفر'][i]}: ${n0(v)} ر.س"></i>`).join('')}</div>`}</td></tr>`; }).join('')}</tbody></table></div>
    <div class="legend" style="margin-top:10px">${['Claude', 'قوقل', 'واتساب', 'السيرفر'].map((t, i) => `<span><i class="sw" style="background:${cols[i]}"></i>${t}</span>`).join('')}</div>
    <p class="sm" style="margin-top:12px"><b>ليش نزلت؟</b> صرنا نتابع ١٣ مكان بدل ٢٨ (قاف وكينزو و١١ منافس)، فطلبات قوقل صارت داخل الـ ١٬٠٠٠ المجانية، وبيانات كل موجز صارت أصغر فصار Claude أرخص، والموجز يروح لناس أقل.</p></div>

  <div class="grid g2" style="margin-top:16px">
    <div class="card"><h3 class="down">متى ترتفع التكلفة · <span class="en xs">When it goes up</span></h3><ul class="sm lst">
      <li><b>أسئلة كثيرة للوكيل</b> أو استخدام النموذج الكبير لكل شي. المحادثة أكبر بند في Claude.</li>
      <li><b>فحص المنافسين كل ساعة</b>: نطلع فوق الـ ١٬٠٠٠ طلب المجاني، وكل ١٬٠٠٠ بعدها بـ ٢٥ دولار (≈ ٩٤ ريال).</li>
      <li><b>رسائل تسويق للزبائن</b> على واتساب: الرسالة ≈ ٢٢ هللة، أغلى ٥ مرات من الرسالة الخدمية. وميتا رفعت أسعار السعودية ≈ ١٥٪ في أكتوبر ٢٠٢٦.</li>
      <li><b>رجوع مطاعم أو فروع جديدة</b>: كل مطعم يزيد تقريبًا ٤٠–٧٠ ريال بالشهر.</li>
      <li><b>الكاميرات</b>: تحتاج سيرفر أكبر (٤ جيجا ≈ ١٠٨ ريال).</li>
      <li><b>رفع الأسعار من المزودين</b>: نراجعها قبل كل مرحلة.</li></ul></div>
    <div class="card"><h3 class="up">متى تقل التكلفة · <span class="en xs">When it goes down</span></h3><ul class="sm lst">
      <li><b>التخزين المؤقت (prompt caching)</b>: المنيو والوصفات تُحسب بجزء بسيط من السعر لما تتكرر.</li>
      <li><b>التقارير الليلية والأسبوعية كدفعات (Batch)</b> بنص السعر.</li>
      <li><b>النموذج الصغير (Haiku)</b> للمهام البسيطة، والحسابات العادية كود بدون ذكاء اصطناعي.</li>
      <li><b>البقاء داخل المجاني (free tier)</b>: ١٬٠٠٠ طلب قوقل بالشهر، وردودك على الموجز خلال ٢٤ ساعة مجانية.</li>
      <li><b>الموجز لعدد أقل</b>: سند وأبو داحم بس بدل كل المشرفين (fewer recipients).</li>
      <li><b>الخطة ب</b> في أول شهرين (٥١ ريال)، ثم الخطة أ (١١٤ ريال) لما يثبت الموجز فايدته.</li></ul></div></div>
  <div class="card flat" style="margin-top:16px"><h3>تكاليف مرة وحدة · <span class="en mute xs">One-time costs</span></h3><p class="sm" style="margin-top:6px">ربط فودكس بالـ API: يحدده فودكس · رقم جوال جديد لواتساب · توثيق ميتا: مجاني · بناء الربط مع سند: من شغلنا بدون رسوم</p>
    <p class="xs mute" style="margin-top:8px">ملاحظة: الأسعار تتغير. نراجعها قبل كل مرحلة.</p></div>`;
};

V.sanad = () => {
  setTimeout(checkSanad, 0);
  return `<div class="sanadhead"><img src="assets/brands/sanad-icon-192.png" alt=""><div class="grow"><h2>مستودع سند</h2><p class="xs mute">مستودع قاف · مستودع كينزو · مطبخ كينزو</p></div>
    <a class="btn ghost sm" href="${SANAD_URL}" target="_blank" rel="noopener">${I('ext')}<span class="hide-s">افتحه في صفحة لحاله</span></a></div>
  <div id="sanadbox" class="sanadbox"><iframe src="${SANAD_URL}?owner=1#home" title="مستودع سند" allow="camera; clipboard-write" loading="eager"></iframe></div>`;
};
async function checkSanad() {
  const box = $('#sanadbox'); if (!box) return;
  try {
    const r = await fetch(SANAD_URL, { method: 'HEAD', cache: 'no-store' });
    if (r.ok) return;
  } catch (e) { if (location.protocol !== 'https:') return; }
  box.innerHTML = `<div class="card" style="text-align:center;padding:36px 20px"><img src="assets/brands/sanad-icon-192.png" alt="" style="width:72px;height:72px;border-radius:18px"><h2 style="margin-top:14px">رابط سند مطفي الحين</h2>
    <p class="sm mute" style="max-width:460px;margin:8px auto 0">التطبيق موجود في قيت هب، بس النشر (Pages) مطفي في مستودع sanad-warehouse. فعّله من Settings ← Pages ← Deploy from a branch ← main / root، وترجع هذي الصفحة تفتح سند هنا مباشرة.</p>
    <a class="btn" style="margin-top:16px" href="https://github.com/iyousef-hub/sanad-warehouse/settings/pages" target="_blank" rel="noopener">${I('ext')}إعدادات Pages لسند</a></div>`;
}


/* ---------- access control + warehouse (Sanad) settings ----------
   Stored in this browser (same site as Sanad, so Sanad reads the same settings).
   Until the server is set up this is a device lock, not server security. */
const ACC_DEF = { lock: false, users: [
  { id: 'owner', name: 'أبوتميم', role: 'المالك', brands: 'all', dash: true, approve: true, pinHash: '' },
  { id: 'abudaham', name: 'أبو داحم', role: 'المدير التشغيلي لقاف', brands: 'qaf', dash: true, approve: true, pinHash: '' },
  { id: 'kenzo', name: 'مشرف كينزو', role: 'كينزو', brands: 'kenzo', dash: true, approve: true, pinHash: '' },
  { id: 'yousef', name: 'يوسف', role: 'بناء الوكيل وتشغيله', brands: 'all', dash: true, approve: false, pinHash: '' },
  { id: 'keeper', name: 'محمد سلمان', role: 'أمين المستودع', brands: 'kenzo', dash: false, approve: false, pinHash: '' }
] };
const rawGet = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
const rawSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } };
const ACC = () => { const a = rawGet('haven-access', null); const r = a && a.users ? a : JSON.parse(JSON.stringify(ACC_DEF));
  r.users.forEach((u) => { if (u.approve === undefined) u.approve = ['owner', 'abudaham', 'kenzo'].includes(u.id); if (u.id === 'owner') u.approve = true; }); return r; };
// approval: owner approves all; others only the warehouses of their restaurant (qaf -> qaf; kenzo -> kenzo + kitchen)
const whBrand = (wh) => (wh === 'qaf' ? 'qaf' : 'kenzo');
const canApprove = (u, wh) => !!u && !!u.approve && (u.brands === 'all' || u.brands === whBrand(wh));
const approversOf = (wh) => ACC().users.filter((u) => canApprove(u, wh)).map((u) => u.name);
const KP_DEF = { name: 'محمد سلمان', role: 'أمين المستودع', wh: 'kenzo',
  perms: { receive: 1, issue: 1, waste: 1, count: 1, transfer: 1, adjust: 0, edit: 0, costs: 0, approve: 0 }, whs: { qaf: 1, kenzo: 1, kitchen: 1 } };
const KP = () => { const c = rawGet('sanad-keeper', {}) || {}; const k = { ...KP_DEF, ...c, perms: { ...KP_DEF.perms, ...(c.perms || {}) }, whs: { ...KP_DEF.whs, ...(c.whs || {}) } }; k.mine = Array.isArray(c.mine) && c.mine.length ? c.mine : [k.wh]; return k; };
const PERMS = [['receive', 'استلام بضاعة', 'Receive'], ['issue', 'صرف للمطبخ', 'Issue'], ['waste', 'تسجيل هدر', 'Waste'], ['count', 'الجرد', 'Count'], ['transfer', 'تحويل بين المستودعات', 'Transfer'], ['adjust', 'تصحيح الكمية يدويًا', 'Adjust'], ['edit', 'إضافة وتعديل الأصناف', 'Edit items'], ['costs', 'يشوف التكاليف والأسعار', 'See costs'], ['approve', 'يعتمد الجرد بنفسه', 'Approve counts']];
const SWH = { qaf: ['مستودع قاف', '#A0602E'], kenzo: ['مستودع كينزو', '#1E9A8A'], kitchen: ['مطبخ كينزو', '#B3261E'] };
async function pinHash(pin) {
  const d = new TextEncoder().encode('haven-pulse:' + pin);
  if (window.crypto && crypto.subtle) { const h = await crypto.subtle.digest('SHA-256', d); return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join(''); }
  let x = 5381; for (const b of d) x = ((x * 33) ^ b) >>> 0; return 'djb2-' + x.toString(16);
}
const SESSION = () => { try { return sessionStorage.getItem('hp.user') || ''; } catch (e) { return ''; } };
const me = () => ACC().users.find((u) => u.id === SESSION()) || null;

/* Sanad data on this device (Sanad keeps it in this browser until the server sync is built) */
function sanadData() {
  const st = rawGet('sanad-db-v1', null); if (!st) return null;
  const items = [], moves = [], counts = [];
  for (const [k, v] of Object.entries(st)) {
    if (k.startsWith('items/')) items.push({ ...v, id: k.slice(6) });
    else if (k.startsWith('moves/')) moves.push(v);
    else if (k.startsWith('counts/')) counts.push({ ...v, id: k.slice(7) });
  }
  moves.sort((a, b) => (b.at || 0) - (a.at || 0)); counts.sort((a, b) => (b.startedAt || 0) - (a.startedAt || 0));
  return { items, moves, counts };
}
const MVT = { receive: ['استلام', 'g'], issue: ['صرف', 'y'], waste: ['هدر', 'r'], count: ['فرق جرد', 'y'], adjust: ['تصحيح', 'y'], transfer_in: ['تحويل وارد', 'g'], transfer_out: ['تحويل صادر', 'y'] };
const ago = (t) => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'الحين' : m < 60 ? `قبل ${n0(m)} دقيقة` : m < 1440 ? `قبل ${n0(m / 60)} ساعة` : new Date(t).toLocaleDateString('ar-SA', { day: 'numeric', month: 'short' }); };
function sanadCard(full) {
  const d = sanadData(), kp = KP();
  const head = `<div class="hd"><div class="row" style="gap:10px"><img src="assets/brands/sanad-icon-192.png" alt="" style="width:36px;height:36px;border-radius:10px"><div><h3>مستجدات المستودع</h3><p class="mute xs">من مستودع سند · أمين المستودع: ${esc(kp.name)}</p></div></div><a class="btn ghost sm" href="#sanad">ادخل سند</a></div>`;
  if (!d || !d.items.length) return `<div class="card">${head}<div class="empty sm">ما فيه بيانات من سند على هذا الجهاز بعد. افتح سند مرة من هنا، وبعد ربط السيرفر توصل تحديثات جوال ${esc(kp.name)} هنا مباشرة.</div></div>`;
  const on = d.items.filter((i) => kp.whs[i.wh] !== 0 && kp.whs[i.wh] !== false);
  const ken = on.filter((i) => i.wh === 'kenzo'), unc = ken.filter((i) => i.uncounted).length;
  const low = on.filter((i) => !i.uncounted && i.kind !== 'asset' && (+i.qty || 0) < (+i.min || 0)).length;
  const t0 = new Date(); t0.setHours(0, 0, 0, 0);
  const today = d.moves.filter((m) => m.at >= t0.getTime());
  const review = d.counts.filter((c) => c.status === 'review');
  const openC = d.counts.filter((c) => c.status === 'open');
  const list = d.moves.slice(0, full ? 20 : 6);
  return `<div class="card">${head}
    <div class="grid g4" style="gap:10px;margin-bottom:12px">
      <div class="mini"><span class="mute xs">أول جرد كينزو</span><b class="num">${n0(ken.length - unc)} <small class="mute" style="font-size:13px;font-weight:500">من ${n0(ken.length)}</small></b><div class="bar" style="height:6px;margin-top:6px"><i style="width:${ken.length ? (ken.length - unc) / ken.length * 100 : 0}%;background:var(--good)"></i></div></div>
      <div class="mini"><span class="mute xs">حركات اليوم</span><b class="num">${n0(today.length)}</b></div>
      <div class="mini"><span class="mute xs">تحت الحد</span><b class="num ${low ? 'down' : ''}">${n0(low)}</b></div>
      <div class="mini"><span class="mute xs">جرد بانتظار الاعتماد</span><b class="num ${review.length ? 'warnc' : ''}">${n0(review.length)}</b></div>
    </div>
    ${review.map((c) => { const mine = canApprove(me() || ACC().users[0], c.wh); return `<a class="note" href="#sanad" style="text-decoration:none;background:var(--warn2)"><i class="dt" style="background:var(--warn)"></i><div><b class="sm">${esc(c.byName || 'أمين المستودع')} رفع جرد ${esc((SWH[c.wh] || [c.wh])[0])} ${mine ? 'لاعتمادك' : 'للاعتماد'}</b><div class="xs mute">${ago(c.sentAt || c.startedAt)} · ${mine ? 'ادخل سند واعتمده' : 'يعتمده: ' + esc(approversOf(c.wh).join('، '))}</div></div></a>`; }).join('')}
    ${openC.length ? `<p class="xs mute" style="margin:6px 0">فيه ${n0(openC.length)} جرد مفتوح الحين.</p>` : ''}
    ${list.length ? list.map((m) => { const t = MVT[m.type] || [m.type, 'y']; return `<div class="mvl"><span class="pill ${t[1]}">${t[0]}</span><div class="grow"><b class="sm">${esc(m.name || '')}</b> <span class="sm num">${m.qty > 0 ? '+' : ''}${n(m.qty)} ${esc(m.unit || '')}</span><div class="xs mute">${esc((SWH[m.wh] || [m.wh])[0])}${m.byName ? ' · ' + esc(m.byName) : ''}${m.note ? ' · ' + esc(m.note) : ''}</div></div><span class="xs mute">${ago(m.at)}</span></div>`; }).join('') : '<div class="empty sm">ما فيه حركات بعد.</div>'}
    <p class="xs mute" style="margin-top:10px">المستجدات تقرأ من سند على هذا الجهاز. بعد ربط السيرفر تجيك من كل الأجهزة.</p></div>`;
}

V.access = () => {
  const a = ACC(), kp = KP(), cur = me();
  if (a.lock && cur && cur.id !== 'owner') return `<div class="card" style="text-align:center;padding:36px"><h2>هذي الصفحة للمالك بس</h2><p class="mute sm" style="margin-top:8px">أبوتميم هو اللي يحدد الصلاحيات.</p></div>`;
  const scope = { all: 'قاف وكينزو', qaf: 'قاف فقط', kenzo: 'كينزو فقط' };
  return `<div class="hello"><div><p class="mute">أبوتميم يحدد مين يدخل، ومين أمين المستودع، ووش يقدر يسوي</p><h1>الصلاحيات والمستودع</h1><p class="mute sm en">Access, storekeeper and warehouses</p></div></div>
  <div class="grid g2"><div class="stack">
    <div class="card"><div class="hd"><div><h3>مين يشوف الداشبورد · <span class="en mute xs">Dashboard access</span></h3><p class="mute sm">كل شخص يدخل باسمه ورمز (PIN)، ويشوف المطعم اللي تحدده له</p></div></div>
      <div class="setrow"><div class="grow"><b class="sm">قفل الداشبورد بالرمز</b><div class="xs mute">${a.lock ? 'مفعّل: ما يدخل إلا اللي تسمح له' : 'مطفي: أي أحد معه الرابط يشوف'}</div></div><label class="toggle"><input type="checkbox" data-acc-lock ${a.lock ? 'checked' : ''} aria-label="قفل الداشبورد"></label></div>
      ${a.users.map((u) => `<div class="urow"><span class="lav" style="background:${u.id === 'owner' ? 'var(--brown)' : u.id === 'keeper' ? '#1C2333' : 'var(--cu)'}">${esc(u.name[0])}</span>
        <div class="grow"><b class="sm">${esc(u.name)}</b><div class="xs mute">${esc(u.role)}${u.pinHash ? ' · عنده رمز ✓' : ' · <span class="down">ما عنده رمز</span>'}</div>
          <div class="row wrap" style="gap:6px;margin-top:8px">
            <select data-u-brands="${u.id}" ${u.id === 'owner' ? 'disabled' : ''} aria-label="المطاعم">${Object.entries(scope).map(([k, t]) => `<option value="${k}" ${u.brands === k ? 'selected' : ''}>${t}</option>`).join('')}</select>
            <button class="btn ghost sm" data-u-pin="${u.id}">${u.pinHash ? 'غيّر الرمز' : 'حط رمز'}</button>
            ${['owner', 'keeper'].includes(u.id) ? '' : `<button class="btn ghost sm" data-u-del="${u.id}" aria-label="حذف">${I('x')}</button>`}</div>
          ${u.id === 'keeper' ? '' : `<label class="chk appr xs" style="margin-top:6px"><input type="checkbox" data-u-appr="${u.id}" ${u.approve ? 'checked' : ''} ${u.id === 'owner' ? 'disabled' : ''}><span>يعتمد الجرد${u.brands === 'all' ? ' (كل المستودعات)' : u.brands === 'qaf' ? ' (مستودع قاف)' : ' (مستودع كينزو ومطبخه)'}</span></label>`}</div>
        ${u.id === 'owner' ? '<span class="pill g" style="white-space:nowrap">دايم والدايم الله</span>' : `<label class="toggle" title="يشوف الداشبورد"><input type="checkbox" data-u-dash="${u.id}" ${u.dash ? 'checked' : ''} aria-label="يشوف الداشبورد"></label>`}</div>`).join('')}
      <form class="row" id="addUser" style="margin-top:12px;gap:8px"><input name="name" placeholder="اسم شخص جديد" required style="flex:1;padding:9px 12px;border-radius:10px;border:1px solid var(--line);background:var(--card)"><input name="role" placeholder="وظيفته" style="flex:1;padding:9px 12px;border-radius:10px;border:1px solid var(--line);background:var(--card)"><button class="btn sm">إضافة</button></form>
      ${a.lock && !a.users.find((u) => u.id === 'owner').pinHash ? '<p class="sm down" style="margin-top:10px">حط رمز لأبوتميم أول، عشان ما تنقفل برا.</p>' : ''}
    </div>
    <div class="card flat"><p class="xs mute">الحين القفل والصلاحيات محفوظة في هذا المتصفح، وسند يقرأها مباشرة لأنه على نفس الموقع. بعد تجهيز السيرفر تصير الصلاحيات على كل الأجهزة وبتسجيل دخول حقيقي.</p></div>
  </div><div class="stack">
    <div class="card"><div class="hd"><div><h3>أمين المستودع · <span class="en mute xs">Storekeeper</span></h3><p class="mute sm">اسمه يطلع في سند وفي كل حركة يسجلها</p></div><img src="assets/brands/sanad-icon-192.png" alt="" style="width:40px;height:40px;border-radius:11px"></div>
      <div class="row wrap" style="gap:8px"><input id="kpName" value="${esc(kp.name)}" aria-label="اسم أمين المستودع" style="flex:2;min-width:160px;padding:10px 12px;border-radius:10px;border:1px solid var(--line);background:var(--card)">
        <button class="btn sm" data-kp-save>حفظ الاسم</button></div>
      <p class="sm" style="margin:12px 0 4px"><b>مستودعاته</b> <span class="mute xs">(تقدر تختار أكثر من واحد)</span></p>
      <div class="row wrap" style="gap:8px">${Object.entries(SWH).map(([k, [t, c]]) => `<label class="whchk"><input type="checkbox" data-kp-mine="${k}" ${kp.mine.includes(k) ? 'checked' : ''}><i class="sw" style="background:${c}"></i>${t}</label>`).join('')}</div>
      <p class="xs mute" style="margin-top:8px">رابطه في جواله: <span class="en">iyousef-hub.github.io/sanad-warehouse/#keeper</span> <button class="btn ghost sm" data-copy-keeper>نسخ</button></p>
      <h3 style="margin-top:16px">وش يقدر يسوي · <span class="en mute xs">Permissions</span></h3>
      ${PERMS.map(([k, t, en]) => `<div class="setrow"><span class="grow sm">${t} <span class="en mute xs">${en}</span></span><label class="toggle"><input type="checkbox" data-kp-perm="${k}" ${kp.perms[k] ? 'checked' : ''} aria-label="${t}"></label></div>`).join('')}
      <p class="xs mute" style="margin-top:6px">إذا طفيت «يعتمد الجرد بنفسه»، يرفع الجرد للاعتماد، وما تتغير الكميات إلا بعد ما يعتمده واحد من: ${esc([...new Set([...approversOf('kenzo'), ...approversOf('qaf')])].join('، '))}. كل واحد يعتمد مستودعات مطعمه، وأبوتميم يعتمد الكل.</p></div>
    <div class="card"><h3>لوحة المستودعات · <span class="en mute xs">Warehouses</span></h3><p class="mute sm" style="margin-bottom:6px">المستودعات اللي تطلع في سند</p>
      ${Object.entries(SWH).map(([k, [t, c]]) => `<div class="setrow"><i class="sw" style="background:${c};width:12px;height:12px"></i><span class="grow sm">${t}</span><label class="toggle"><input type="checkbox" data-kp-wh="${k}" ${kp.whs[k] ? 'checked' : ''} aria-label="${t}"></label></div>`).join('')}</div>
  </div></div>
  <div style="margin-top:16px">${sanadCard(true)}</div>`;
};

function lockScreen() {
  const a = ACC(), users = a.users.filter((u) => u.dash && u.pinHash);
  document.body.insertAdjacentHTML('beforeend', `<div class="lockscr" id="lock"><div class="lockbox"><img src="assets/icons/logo.svg" alt="" style="width:64px;height:64px;border-radius:16px"><h2 style="margin-top:12px">نبض هافن</h2><p class="mute sm">ادخل باسمك ورمزك</p>
    <form id="lockf" style="display:grid;gap:10px;margin-top:16px;text-align:start"><select name="u" required>${users.map((u) => `<option value="${u.id}">${esc(u.name)} · ${esc(u.role)}</option>`).join('')}</select>
    <input name="pin" type="password" inputmode="numeric" autocomplete="current-password" placeholder="الرمز (PIN)" required><button class="btn cu">دخول</button><p class="sm down" id="lockerr" style="min-height:1.4em;margin:0"></p></form></div></div>`);
  $('#lockf').onsubmit = async (e) => {
    e.preventDefault(); const f = e.target, u = a.users.find((x) => x.id === f.u.value);
    if (u && u.pinHash && (await pinHash(f.pin.value)) === u.pinHash) { try { sessionStorage.setItem('hp.user', u.id); } catch (er) { /* ignore */ } $('#lock').remove(); applyScope(); route(); }
    else { $('#lockerr').textContent = 'الرمز غير صحيح'; f.pin.value = ''; f.pin.focus(); }
  };
  $('#lockf').pin.focus();
}
function applyScope() { const u = me(); if (u && u.brands !== 'all') { S.brand = u.brands; } }
const scopeLocked = () => { const u = me(); return ACC().lock && u && u.brands !== 'all'; };

/* =================================================================== router */
const view = $('#view');
let cur = '';
function navHTML() {
  const pc = pending().length;
  const groups = {}; R.forEach((r) => (groups[r[3]] = groups[r[3]] || []).push(r));
  const sanadA = `<a href="#sanad" class="sanadlink" ${cur === 'sanad' ? 'aria-current="page"' : ''}><img src="assets/brands/sanad-icon-192.png" alt=""><span>مستودع سند</span><span class="xs" style="margin-inline-start:auto;opacity:.6">المستودعات</span></a>`;
  $('#sidenav').innerHTML = Object.entries(groups).map(([g, rs]) => `<div class="grp">${g}</div>` + rs.map(([k, t, ic]) => `<a href="#${k}" ${k === cur ? 'aria-current="page"' : ''}>${I(ic)}<span>${t}</span>${k === 'brief' && pc ? `<span class="badge">${n0(pc)}</span>` : ''}</a>`).join('') + (g === 'البداية' ? sanadA : '')).join('');
  $('#bottomnav').innerHTML = BOTTOM.map((k) => `<a href="#${k}" ${k === cur ? 'aria-current="page"' : ''}>${k === 'sanad' ? '<img src="assets/brands/sanad-icon-192.png" alt="" style="width:24px;height:24px;border-radius:7px">' : I(RK[k][2])}<span>${{ home: 'اليوم', brief: 'الموجز', sanad: 'سند', ask: 'الوكيل' }[k]}</span>${k === 'brief' && pc ? `<span class="badge">${n0(pc)}</span>` : ''}</a>`).join('') +
    `<button data-more ${BOTTOM.includes(cur) ? '' : 'aria-current="page"'}>${I('more')}<span>المزيد</span></button>`;
  $('#brandseg').innerHTML = BRANDS.length ? `<button data-brand="all" aria-pressed="${S.brand === 'all'}">كل المطاعم</button>` + BRANDS.map((b) => `<button data-brand="${b.k}" aria-pressed="${S.brand === b.k}"><i class="sw" style="background:${b.c}"></i>${b.n}</button>`).join('') : '';
  { const w = $('.who'); const u = me(); if (w) { w.innerHTML = `<span class="lav" style="width:34px;height:34px;background:var(--brown)">${esc((u ? u.name : 'أبوتميم')[0])}</span><div><b>${esc(u ? u.name : 'أبوتميم')}</b><small>${esc(u ? u.role : 'المالك')}${ACC().lock ? ' · خروج' : ''}</small></div>`; w.onclick = () => { if (!ACC().lock) return; try { sessionStorage.removeItem('hp.user'); } catch (e) { /* ignore */ } location.reload(); }; w.style.cursor = ACC().lock ? 'pointer' : 'default'; } }
  $('#bellBtn').innerHTML = I('bell') + (pc ? `<span class="badge">${n0(pc)}</span>` : '');
  $('#themeBtn').innerHTML = I(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon');
}
function route() {
  if (ACC().lock && !me()) { if (!$('#lock')) lockScreen(); return; }
  const [k, arg] = location.hash.slice(1).split('/');
  cur = RK[k] ? k : 'home';
  const r = RK[cur];
  $('#ttl').innerHTML = `${r[1]}<small>${S.brand === 'all' ? 'كل المطاعم' : BK[S.brand].n} · أمس ${DATES[13].toLocaleDateString('ar-SA', { day: 'numeric', month: 'long' })}</small>`;
  document.title = `${r[1]} · Haven Pulse`;
  navHTML();
  if (map && cur !== 'rivals') { map.remove(); map = null; }
  try { view.innerHTML = V[cur](arg); }
  catch (err) {
    console.error(err);
    view.innerHTML = `<div class="card" style="text-align:center;padding:36px 20px"><h2>صار خطأ بسيط في هذي الصفحة</h2><p class="sm mute" style="margin-top:8px">نرجّع التطبيق لوضعه الأول ونكمل.</p><button class="btn" style="margin-top:16px" data-reset>إعادة تشغيل التطبيق</button></div>`;
  }
  view.style.animation = 'none'; void view.offsetWidth; view.style.animation = '';
  if (cur === 'ask') drawMsgs();
  scrollTo({ top: 0 });
}
const rerender = () => { const y = scrollY; route(); scrollTo({ top: y }); };

/* =================================================================== events */
document.addEventListener('click', (e) => {
  const t = e.target.closest('button,[data-more]'); if (!t) return;
  const d = t.dataset;
  if (d.brand) { if (scopeLocked()) return toast('صلاحيتك على ' + BK[S.brand].n + ' بس'); S.brand = d.brand; save(); rerender(); return; }
  if (d.bpick) { location.hash = 'branches/' + d.bpick; return; }
  if (d.mb) { mb = d.mb; rerender(); return; }
  if (d.rb) { location.hash = 'rivals/' + d.rb; return; }
  if (d.ok || d.no || d.later) { const id = d.ok || d.no || d.later; S.dec[id] = d.ok ? 'ok' : d.no ? 'no' : 'later'; save(); rerender(); toast(d.ok ? 'اعتمدته. الوكيل يجهّز الإجراء ويرسله للمشرف (تجريبي)' : d.no ? 'تم الرفض. الوكيل يتعلم من قرارك' : 'أجلته لموجز بكرة'); return; }
  if (d.okall !== undefined) { pending().filter((x) => S.brand === 'all' || x.b === S.brand).forEach((x) => (S.dec[x.id] = 'ok')); save(); rerender(); toast('اعتمدت كل القرارات'); return; }
  if (d.undo) { delete S.dec[d.undo]; save(); rerender(); return; }
  if (d.uPin) { const pin = prompt('اكتب رمز من ٤ أرقام أو أكثر'); if (!pin) return; if (!/^\d{4,8}$/.test(pin)) return toast('الرمز لازم ٤ إلى ٨ أرقام'); pinHash(pin).then((h) => { const a = ACC(); a.users.find((u) => u.id === d.uPin).pinHash = h; rawSet('haven-access', a); rerender(); toast('انحفظ الرمز'); }); return; }
  if (d.uDel) { const a = ACC(); a.users = a.users.filter((u) => u.id !== d.uDel); rawSet('haven-access', a); rerender(); return; }
  if (d.kpSave !== undefined) { const k = KP(); k.name = ($('#kpName').value || '').trim() || KP_DEF.name; rawSet('sanad-keeper', k); const a = ACC(); const ku = a.users.find((u) => u.id === 'keeper'); if (ku) ku.name = k.name; rawSet('haven-access', a); rerender(); toast('انحفظ. سند يطلع اسم ' + k.name); return; }
  if (d.copyKeeper !== undefined) { navigator.clipboard?.writeText(SANAD_URL + '#keeper').then(() => toast('انسخ الرابط')).catch(() => toast(SANAD_URL + '#keeper')); return; }
  if (d.letterclose !== undefined) { LS.set('letterSeen', true); rerender(); return; }
  if (d.sendtest !== undefined) { toast('في النسخة الحقيقية توصلك على واتساب خلال ثواني'); return; }
  if (d.q) { if (d.go) { location.hash = 'ask'; setTimeout(() => ask(d.q), 50); } else ask(d.q); return; }
  if (d.clearchat !== undefined) { S.chat = []; save(); rerender(); return; }
  if (d.print !== undefined) { print(); return; }
  if (d.po !== undefined) { openPO(); return; }
  if (d.poSend !== undefined) { S.po = true; save(); closeOverlay(); toast('انرسلت المسودات للمشرفين يعتمدونها (تجريبي)'); return; }
  if (d.more !== undefined) { openMore(); return; }
  if (d.themeSet) { setTheme(d.themeSet); rerender(); return; }
  if (d.install !== undefined) { if (deferredPrompt) { deferredPrompt.prompt(); deferredPrompt = null; } else toast('في الآيفون: زر المشاركة ← إضافة إلى الشاشة الرئيسية'); return; }
  if (d.reset !== undefined) { ['dec', 'chat', 'set', 'po', 'brand', 'need'].forEach((k) => { try { localStorage.removeItem('hp.' + k); } catch (er) { /* ignore */ } }); location.hash = 'home'; location.reload(); return; }
});
$('#themeBtn').addEventListener('click', () => { setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); rerender(); });
$('#bellBtn').addEventListener('click', openBell);
view.addEventListener('submit', (e) => { e.preventDefault(); if (e.target.id === 'addUser') { const f = e.target, a = ACC(); a.users.push({ id: 'u' + Date.now().toString(36), name: f.name.value.trim(), role: f.role.value.trim() || 'موظف', brands: 'all', dash: false, pinHash: '' }); rawSet('haven-access', a); rerender(); return; } const i = $('#qin'); ask(i.value); i.value = ''; i.focus(); });
view.addEventListener('input', (e) => {
  const t = e.target;
  if (t.dataset.set === 'fcTarget') { S.set.fcTarget = +t.value; $('#fcv').textContent = n0(t.value) + '٪'; save(); }
  if (t.dataset.set === 'wasteLimit') { S.set.wasteLimit = +t.value; $('#wlv').textContent = n(t.value) + '٪'; save(); }
});
view.addEventListener('change', (e) => {
  const t = e.target;
  if (t.dataset.set === 'brief') { S.set.brief = t.value; save(); toast('الموجز يوصلك الساعة ' + t.value); }
  if (t.dataset.set === 'people') { S.set.people = +t.value; save(); }
  if (t.dataset.accLock !== undefined) { const a = ACC(); const own = a.users.find((u) => u.id === 'owner'); if (t.checked && !own.pinHash) { t.checked = false; return toast('حط رمز لأبوتميم أول'); } a.lock = t.checked; rawSet('haven-access', a); if (a.lock) { try { sessionStorage.setItem('hp.user', 'owner'); } catch (er) { /* ignore */ } } rerender(); toast(a.lock ? 'انقفل الداشبورد بالرمز' : 'انفتح القفل'); return; }
  if (t.dataset.uAppr) { const a = ACC(); a.users.find((u) => u.id === t.dataset.uAppr).approve = t.checked; rawSet('haven-access', a); rerender(); toast(t.checked ? 'صار يعتمد الجرد' : 'ما عاد يعتمد الجرد'); return; }
  if (t.dataset.uDash) { const a = ACC(); a.users.find((u) => u.id === t.dataset.uDash).dash = t.checked; rawSet('haven-access', a); rerender(); return; }
  if (t.dataset.uBrands) { const a = ACC(); a.users.find((u) => u.id === t.dataset.uBrands).brands = t.value; rawSet('haven-access', a); return; }
  if (t.dataset.kpMine) { const k = KP(); const set = new Set(k.mine); if (t.checked) set.add(t.dataset.kpMine); else set.delete(t.dataset.kpMine);
    if (!set.size) { t.checked = true; return toast('لازم مستودع واحد على الأقل'); }
    k.mine = Object.keys(SWH).filter((w) => set.has(w)); k.wh = k.mine[0]; rawSet('sanad-keeper', k); const a = ACC(); const ku = a.users.find((u) => u.id === 'keeper');
    if (ku) { ku.brands = k.mine.every((w) => w === 'qaf') ? 'qaf' : k.mine.includes('qaf') ? 'all' : 'kenzo'; rawSet('haven-access', a); }
    toast('مستودعاته: ' + k.mine.map((w) => SWH[w][0]).join('، ')); return; }
  if (t.dataset.kpPerm) { const k = KP(); k.perms[t.dataset.kpPerm] = t.checked ? 1 : 0; rawSet('sanad-keeper', k); toast('انحفظ في سند'); return; }
  if (t.dataset.kpWh) { const k = KP(); k.whs[t.dataset.kpWh] = t.checked ? 1 : 0; if (!Object.values(k.whs).some(Boolean)) { t.checked = true; return toast('لازم مستودع واحد على الأقل'); } rawSet('sanad-keeper', k); toast('انحفظ في سند'); return; }
  if (t.dataset.need) { const d = done(); d[t.dataset.need] = t.checked ? 1 : 0; LS.set('need', d); rerender(); return; }
  if (t.dataset.rule) { S.set.rules[t.dataset.rule] = t.checked; save(); toast(t.checked ? 'صار يحتاج موافقتك' : 'تنبيه: الوكيل بيسوي هذا بدون ما يسألك (تجريبي)'); }
});
function setTheme(t) { document.documentElement.dataset.theme = t; LS.set('theme', t); try { localStorage.setItem('hp.theme', t); } catch (e) { /* ignore */ } document.querySelector('meta[name=theme-color]').content = t === 'dark' ? '#100C09' : '#3B2A20'; }

function openPO() {
  const need = STOCK.filter((s) => stockState(s) !== 'g').map((s) => ({ ...s, q: Math.ceil(s.use * 7 - s.l + s.use * s.lead) }));
  const bySup = {}; need.forEach((x) => (bySup[x.sup] = bySup[x.sup] || []).push(x));
  overlay(`<div class="row between"><h2>مسودات طلبات الشراء</h2><button class="ibtn" data-close aria-label="إغلاق">${I('x')}</button></div>
    <p class="mute sm" style="margin:6px 0 14px">الكمية = تكفي أسبوع + مدة التوصيل. ما ينرسل شيء للموردين إلا بموافقة المشرف.</p>
    ${Object.entries(bySup).map(([sup, xs]) => `<div class="card flat" style="margin-bottom:10px;padding:14px"><b>${esc(sup)}</b><table style="margin-top:6px"><tbody>${xs.map((x) => `<tr><td>${esc(x.i)}<div class="xs mute">${BK[x.b].n} · يكفي ${fmtDays(daysLeft(x))}</div></td><td class="num" style="text-align:end"><b>${n0(x.q)} ${x.u}</b></td><td><span class="pill ${stockState(x)}">${stockState(x) === 'r' ? 'عاجل' : 'قريب'}</span></td></tr>`).join('')}</tbody></table></div>`).join('')}
    <div class="row" style="margin-top:14px"><button class="btn ok grow" data-po-send>${I('send')}أرسلها للمشرفين يعتمدونها</button><button class="btn ghost" data-close>لاحقًا</button></div>`);
}
function openBell() {
  const st = STOCK.filter((s) => stockState(s) === 'r');
  const items = [...pending().map((d) => ({ c: BK[d.b].c, t: d.h, s: `${BK[d.b].n} · ${CAT[d.cat]}`, h: '#brief' })), ...st.map((s) => ({ c: 'var(--bad)', t: `${s.i} يخلص خلال ${fmtDays(daysLeft(s))}`, s: BK[s.b].n + ' · مخزون', h: '#waste' }))];
  overlay(`<div class="row between" style="margin-bottom:12px"><h2>التنبيهات</h2><button class="ibtn" data-close aria-label="إغلاق">${I('x')}</button></div>
    ${items.map((x) => `<a class="note" href="${x.h}" data-close style="text-decoration:none;background:var(--card2)"><i class="dt" style="background:${x.c}"></i><div><b class="sm">${esc(x.t)}</b><div class="xs mute">${x.s}</div></div></a>`).join('') || '<div class="empty">ما فيه تنبيهات ✓</div>'}`, 'drawer');
}
function openMore() {
  overlay(`<div class="grab"></div><div class="seg" style="margin-bottom:10px">${`<button data-brand="all" aria-pressed="${S.brand === 'all'}">الكل</button>` + BRANDS.map((b) => `<button data-brand="${b.k}" aria-pressed="${S.brand === b.k}"><i class="sw" style="background:${b.c}"></i>${b.n}</button>`).join('')}</div>
    <a href="#sanad" data-close><img src="assets/brands/sanad-icon-192.png" alt="" style="width:24px;height:24px;border-radius:7px">مستودع سند · المستودعات</a>
    ${R.filter((r) => !BOTTOM.includes(r[0])).map(([k, t, ic]) => `<a href="#${k}" data-close>${I(ic)}${t}</a>`).join('')}`, 'sheet');
}

let deferredPrompt = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredPrompt = e; });
addEventListener('hashchange', () => { closeOverlay(); route(); });
document.addEventListener('click', (e) => { if (e.target.closest('#ov [data-brand]')) closeOverlay(); });
$('#ver').textContent = 'الإصدار ' + VERSION + ' · تجريبي';
if (ACC().lock && !me()) { lockScreen(); } else { applyScope(); route(); }
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
