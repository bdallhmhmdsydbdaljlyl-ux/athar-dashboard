/*!
 * أثـر — وحدة التقويم (Calendar module)
 * mount(container, api) → { refresh(), unmount() }
 * api = { getState(), setState(fn), toast(msg, type), confirm(msg) → Promise<boolean> }
 * Shared data (localStorage "athar.v1"):
 *   { tasks:[], videos:[{id,title,idea,platform,caption,hashtags,publishDate,status}], activity:[] }
 * Vanilla ES module. No imports, no network, no dependencies.
 */

const STYLE_ID = 'athar-calendar-styles';

const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

// الأسبوع يبدأ بالسبت
const WEEKDAYS = ['السبت', 'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];

const STATUS_META = {
  idea: { label: 'فكرة', cls: 'st-idea' },
  preparing: { label: 'قيد التجهيز', cls: 'st-preparing' },
  ready: { label: 'جاهز', cls: 'st-ready' },
  scheduled: { label: 'مجدول', cls: 'st-ready' },
  publishing: { label: 'قيد النشر', cls: 'st-preparing' },
  published: { label: 'منشور', cls: 'st-published' },
  failed: { label: 'فشل النشر', cls: 'st-idea' },
};

/* المنصات: نفس قاموس store.js (قيم عربية) حتى لا يفقدها الحفظ أو المزامنة،
   مع توافق مع الفيديوهات القديمة المخزّنة بمفاتيح إنجليزية. */
const STORE_PLATFORMS = (window.AtharStore && Array.isArray(window.AtharStore.PLATFORMS))
  ? window.AtharStore.PLATFORMS.slice()
  : ['تيليجرام', 'يوتيوب', 'إنستجرام', 'إكس', 'تيك توك', 'أخرى'];

const PLATFORM_LABEL = {
  youtube: 'يوتيوب', tiktok: 'تيك توك', instagram: 'إنستجرام', facebook: 'فيسبوك',
  x: 'إكس', twitter: 'إكس', snapchat: 'سناب شات', telegram: 'تيليجرام', other: 'أخرى',
};

const PLATFORM_ORDER = STORE_PLATFORMS;

const normPlatform = (p) => {
  const raw = String(p == null ? '' : p).trim();
  if (!raw) return 'تيليجرام';
  if (STORE_PLATFORMS.indexOf(raw) >= 0) return raw;
  const mapped = PLATFORM_LABEL[raw.toLowerCase()];
  return mapped && STORE_PLATFORMS.indexOf(mapped) >= 0 ? mapped : 'أخرى';
};

const pad2 = (n) => String(n).padStart(2, '0');
const keyOf = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const parseKey = (k) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(k || ''));
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(d.getTime()) ? null : d;
};
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));
const uid = (prefix) => prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const statusMeta = (s) => STATUS_META[s] || STATUS_META.idea;
const platformLabel = (p) => normPlatform(p);
const weekdayOf = (d) => WEEKDAYS[(d.getDay() + 1) % 7];
const longDate = (d) => `${weekdayOf(d)} ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;

function shortCount(n) {
  if (n === 0) return 'لا فيديوهات';
  if (n === 1) return 'فيديو واحد';
  if (n === 2) return 'فيديوهان';
  if (n <= 10) return `${n} فيديوهات`;
  return `${n} فيديو`;
}

function countLabel(n, st) {
  if (st && st !== 'scheduled') {
    const lb = (STATUS_META[st] || {}).label || st;
    return n === 0 ? `لا فيديوهات بحالة «${lb}» هذا الشهر` : `${shortCount(n)} بحالة «${lb}»`;
  }
  if (n === 0) return 'لا فيديوهات مجدولة هذا الشهر';
  if (n === 1) return 'فيديو واحد مجدول';
  if (n === 2) return 'فيديوهان مجدولان';
  if (n <= 10) return `${n} فيديوهات مجدولة`;
  return `${n} فيديو مجدولاً`;
}

const CSS = `
.athar-cal{
  --cal-bg: var(--surface, #ffffff);
  --cal-soft: var(--surface-2, #f5f6f8);
  --cal-text: var(--text, #14171c);
  --cal-muted: var(--muted, #667085);
  --cal-border: var(--border, #e3e6eb);
  --cal-accent: var(--accent, #0f766e);
  --cal-accent-ink: #ffffff;
  --cal-tint: var(--accent-soft, #e7f4f1);
  --cal-danger: var(--danger, #b42318);
  --cal-radius: 14px;
  --chip-idea: #94a3b8;
  --chip-preparing: #f59e0b;
  --chip-ready: #14b8a6;
  --chip-published: #8b5cf6;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  align-items: start;
  color: var(--cal-text);
  font-family: "Segoe UI", "Noto Kufi Arabic", "Cairo", "Tahoma", system-ui, -apple-system, sans-serif;
  font-size: 15px;
  line-height: 1.5;
  text-align: start;
}
.athar-cal *{ box-sizing: border-box; }
.athar-cal.has-panel{ grid-template-columns: minmax(0, 1fr); }

/* ---------- main card ---------- */
.cal-main{
  background: var(--cal-bg);
  border: 1px solid var(--cal-border);
  border-radius: var(--cal-radius);
  padding: 14px;
  min-width: 0;
}
.cal-head{
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}
.cal-heading{ min-width: 0; }
.cal-title{
  margin: 0;
  font-size: 19px;
  font-weight: 700;
  letter-spacing: 0;
  color: var(--cal-text);
}
.cal-sub{
  margin: 2px 0 0;
  font-size: 12.5px;
  color: var(--cal-muted);
}
.cal-nav{ display: flex; align-items: center; gap: 6px; flex: 0 0 auto; }
.cal-btn{
  appearance: none;
  border: 1px solid var(--cal-border);
  background: var(--cal-bg);
  color: var(--cal-text);
  border-radius: 10px;
  padding: 7px 12px;
  font: inherit;
  font-size: 13.5px;
  line-height: 1.2;
  cursor: pointer;
  transition: background .15s ease, border-color .15s ease, transform .06s ease;
  min-height: 38px;
}
.cal-btn:hover{ border-color: var(--cal-accent); }
.cal-btn:active{ transform: translateY(1px); }
.cal-btn:focus-visible{ outline: 2px solid var(--cal-accent); outline-offset: 2px; }
.cal-btn.icon{
  min-width: 38px;
  padding: 6px 0;
  font-size: 20px;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.cal-btn.ghost{ background: var(--cal-soft); }
.cal-btn.primary{
  background: var(--cal-accent);
  border-color: var(--cal-accent);
  color: var(--cal-accent-ink);
  font-weight: 600;
}
.cal-btn.primary:hover{ filter: brightness(1.05); }
.cal-btn.danger{ color: var(--cal-danger); border-color: var(--cal-border); background: transparent; }

/* ---------- weekdays ---------- */
.cal-weekdays{
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 6px;
  margin-bottom: 6px;
}
.cal-weekday{
  text-align: center;
  font-size: 12px;
  font-weight: 600;
  color: var(--cal-muted);
  padding: 4px 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* ---------- grid ---------- */
.cal-grid{
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 6px;
}
.cal-day{
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-height: 96px;
  padding: 6px;
  border: 1px solid var(--cal-border);
  border-radius: 10px;
  background: var(--cal-bg);
  cursor: pointer;
  overflow: hidden;
  transition: border-color .15s ease, background .15s ease;
}
.cal-day:hover{ border-color: var(--cal-accent); }
.cal-day:focus-visible{ outline: 2px solid var(--cal-accent); outline-offset: 1px; }
.cal-day.is-out{ opacity: .42; }
.cal-day.is-selected{ background: var(--cal-tint); border-color: var(--cal-accent); }
.cal-day.is-today{ box-shadow: inset 0 0 0 2px var(--cal-accent); }
.cal-day.is-today .day-num{ background: var(--cal-accent); color: var(--cal-accent-ink); font-weight: 700; }
.day-top{ display: flex; align-items: center; justify-content: space-between; gap: 4px; }
.day-num{
  width: 24px; height: 24px;
  display: inline-flex; align-items: center; justify-content: center;
  border-radius: 999px;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  color: var(--cal-text);
  flex: 0 0 auto;
}
.day-count{
  font-size: 11px;
  font-weight: 700;
  color: var(--cal-accent);
  background: var(--cal-tint);
  border-radius: 999px;
  padding: 1px 6px;
  line-height: 1.5;
}
.chips{ display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.cal-chip{
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  font-size: 11px;
  line-height: 1.4;
  padding: 2px 6px;
  border-radius: 6px;
  background: var(--cal-soft);
  color: var(--cal-text);
  border-inline-start: 3px solid var(--chip-c, var(--cal-muted));
  overflow: hidden;
  overflow-wrap: anywhere;
  max-width: 100%;
}
.badge{
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  line-height: 1.5;
  padding: 1px 7px;
  border-radius: 999px;
  background: var(--cal-soft);
  color: var(--cal-text);
  white-space: nowrap;
  border-inline-start: 3px solid var(--chip-c, var(--cal-muted));
}
.dots{ display: flex; flex-wrap: wrap; gap: 3px; margin-top: 3px; }
.dot{
  width: 7px; height: 7px;
  border-radius: 50%;
  background: var(--chip-c, var(--cal-muted));
}
.st-idea{ --chip-c: var(--chip-idea); }
.st-preparing{ --chip-c: var(--chip-preparing); }
.st-ready{ --chip-c: var(--chip-ready); }
.st-published{ --chip-c: var(--chip-published); }

/* ---------- panel ---------- */
.cal-backdrop{
  position: fixed;
  inset: 0;
  background: rgba(12, 16, 22, .45);
  z-index: 40;
  display: none;
}
.cal-panel{
  display: none;
  background: var(--cal-bg);
  border: 1px solid var(--cal-border);
  border-radius: var(--cal-radius);
  padding: 14px;
  min-width: 0;
  max-height: calc(100vh - 32px);
  overflow: auto;
}
.cal-panel.is-open{ display: block; }
.panel-head{
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}
.panel-title{ margin: 0; font-size: 16px; font-weight: 700; }
.panel-sub{ margin: 2px 0 0; font-size: 12.5px; color: var(--cal-muted); }
.panel-close{
  border: 1px solid var(--cal-border);
  background: var(--cal-soft);
  color: var(--cal-text);
  width: 32px; height: 32px;
  border-radius: 9px;
  cursor: pointer;
  font-size: 15px;
  line-height: 1;
  display: inline-flex; align-items: center; justify-content: center;
  flex: 0 0 auto;
}
.panel-close:hover{ border-color: var(--cal-accent); }
.panel-list{ display: flex; flex-direction: column; gap: 8px; }
.panel-empty{
  color: var(--cal-muted);
  font-size: 13px;
  background: var(--cal-soft);
  border-radius: 10px;
  padding: 12px;
  text-align: center;
  margin: 0 0 10px;
}
.vid{
  border: 1px solid var(--cal-border);
  border-radius: 11px;
  padding: 9px 10px;
  background: var(--cal-bg);
}
.vid-top{ display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.vid-title{ font-size: 14px; font-weight: 600; }
.vid-meta{ font-size: 11.5px; color: var(--cal-muted); margin-top: 3px; }
.vid-cap{
  margin: 6px 0 0;
  font-size: 12.5px;
  color: var(--cal-muted);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.vid-actions{ display: flex; gap: 6px; margin-top: 8px; flex-wrap: wrap; }
.vid-actions .cal-btn{ padding: 5px 9px; min-height: 32px; font-size: 12.5px; }
.panel-add{ width: 100%; margin-top: 10px; }

/* ---------- form ---------- */
.cal-form{ display: flex; flex-direction: column; gap: 10px; margin-top: 12px; }
.cal-form .row{ display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.field{ display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.field label{ font-size: 12px; font-weight: 600; color: var(--cal-muted); }
.field input, .field select, .field textarea{
  font: inherit;
  font-size: 14px;
  color: var(--cal-text);
  background: var(--cal-bg);
  border: 1px solid var(--cal-border);
  border-radius: 9px;
  padding: 8px 10px;
  width: 100%;
  min-height: 40px;
  text-align: start;
}
.field textarea{ resize: vertical; min-height: 64px; }
.field input:focus, .field select:focus, .field textarea:focus{
  outline: 2px solid var(--cal-accent);
  outline-offset: 1px;
  border-color: var(--cal-accent);
}
.field input::placeholder, .field textarea::placeholder{ color: var(--cal-muted); opacity: .8; }
.form-actions{ display: flex; gap: 8px; }
.form-actions .cal-btn{ flex: 1 1 auto; }
.form-err{ margin: 0; font-size: 12.5px; color: var(--cal-danger); }

/* ---------- mobile ---------- */
@media (max-width: 919px){
  .cal-panel{
    position: fixed;
    inset-inline: 8px;
    bottom: 8px;
    top: auto;
    z-index: 50;
    max-height: 82vh;
    box-shadow: 0 -8px 30px rgba(12, 16, 22, .22);
  }
  .cal-panel.is-open + .cal-backdrop,
  .cal-backdrop.is-shown{ display: block; }
}
@media (max-width: 640px){
  .athar-cal{ font-size: 14px; gap: 10px; }
  .cal-main{ padding: 10px; border-radius: 12px; }
  .cal-title{ font-size: 17px; }
  .cal-btn{ padding: 6px 9px; font-size: 13px; min-height: 36px; }
  .cal-grid, .cal-weekdays{ gap: 4px; }
  .cal-day{ min-height: 66px; padding: 4px; gap: 2px; border-radius: 8px; }
  .day-num{ width: 21px; height: 21px; font-size: 12px; }
  .dot{ width: 6px; height: 6px; }
  .cal-weekday{ font-size: 10.5px; }
  .cal-form .row{ grid-template-columns: 1fr; }
}

/* ---------- desktop with panel ---------- */
@media (min-width: 920px){
  .athar-cal.has-panel{ grid-template-columns: minmax(0, 1fr) 340px; }
  .cal-backdrop{ display: none !important; }
}

/* ---------- dark ---------- */
@media (prefers-color-scheme: dark){
  .athar-cal:not([data-theme="light"]){
    --cal-bg: var(--surface, #16181d);
    --cal-soft: var(--surface-2, #1f232b);
    --cal-text: var(--text, #e8eaee);
    --cal-muted: var(--muted, #98a2b3);
    --cal-border: var(--border, #2b313c);
    --cal-accent: var(--accent, #3ddc97);
    --cal-accent-ink: #06231a;
    --cal-tint: rgba(61, 220, 151, .13);
    --cal-danger: #f97066;
  }
}
[data-theme="dark"] .athar-cal, .athar-cal[data-theme="dark"]{
  --cal-bg: var(--surface, #16181d);
  --cal-soft: var(--surface-2, #1f232b);
  --cal-text: var(--text, #e8eaee);
  --cal-muted: var(--muted, #98a2b3);
  --cal-border: var(--border, #2b313c);
  --cal-accent: var(--accent, #3ddc97);
  --cal-accent-ink: #06231a;
  --cal-tint: rgba(61, 220, 151, .13);
  --cal-danger: #f97066;
}
[data-theme="light"] .athar-cal, .athar-cal[data-theme="light"]{
  --cal-bg: var(--surface, #ffffff);
  --cal-soft: var(--surface-2, #f5f6f8);
  --cal-text: var(--text, #14171c);
  --cal-muted: var(--muted, #667085);
  --cal-border: var(--border, #e3e6eb);
  --cal-accent: var(--accent, #0f766e);
  --cal-accent-ink: #ffffff;
  --cal-tint: var(--accent-soft, #e7f4f1);
  --cal-danger: #b42318;
}

@media (prefers-reduced-motion: reduce){
  .athar-cal *, .athar-cal *::before, .athar-cal *::after{
    transition: none !important;
    animation: none !important;
  }
}
`;

function injectStyles() {
  if (typeof document === 'undefined') return;
  if (document.getElementById(STYLE_ID)) return;
  const tag = document.createElement('style');
  tag.id = STYLE_ID;
  tag.textContent = CSS;
  (document.head || document.documentElement).appendChild(tag);
}

export function mount(container, api = {}) {
  if (!container || typeof container.appendChild !== 'function') {
    throw new Error('calendar.mount: container element required');
  }

  const getState = typeof api.getState === 'function' ? api.getState : () => ({});
  const setState = typeof api.setState === 'function' ? api.setState : (fn) => fn(getState());
  const toast = typeof api.toast === 'function' ? api.toast : () => {};
  const askConfirm = typeof api.confirm === 'function' ? api.confirm : async () => true;

  const today = new Date();
  const todayKey = keyOf(today);
  let viewYear = today.getFullYear();
  let viewMonth = today.getMonth();
  let selectedKey = null;
  let formOpen = false;
  let editingId = null;
  const uidp = uid('ac');

  injectStyles();

  const root = document.createElement('section');
  root.className = 'athar-cal';
  root.dir = 'rtl';
  root.setAttribute('aria-label', 'تقويم الفيديوهات');
  root.innerHTML = `
    <div class="cal-main">
      <header class="cal-head">
        <div class="cal-heading">
          <h2 class="cal-title"></h2>
          <p class="cal-sub"></p>
        </div>
        <div class="cal-nav">
          <button type="button" class="cal-btn ghost" data-act="today">اليوم</button>
          <button type="button" class="cal-btn icon" data-act="prev" aria-label="الشهر السابق" title="الشهر السابق">›</button>
          <button type="button" class="cal-btn icon" data-act="next" aria-label="الشهر التالي" title="الشهر التالي">‹</button>
        </div>
      </header>
      <div class="cal-weekdays"></div>
      <div class="cal-grid" role="grid"></div>
    </div>
    <div class="cal-backdrop"></div>
    <aside class="cal-panel" role="dialog" aria-modal="false" aria-label="فيديوهات اليوم"></aside>
  `;

  const titleEl = root.querySelector('.cal-title');
  const subEl = root.querySelector('.cal-sub');
  const weekdaysEl = root.querySelector('.cal-weekdays');
  const gridEl = root.querySelector('.cal-grid');
  const panelEl = root.querySelector('.cal-panel');
  const backdropEl = root.querySelector('.cal-backdrop');

  // ---------- data helpers ----------
  function state() {
    const s = getState();
    return s && typeof s === 'object' ? s : {};
  }
  function videos() {
    const list = state().videos;
    return Array.isArray(list) ? list.filter((v) => v && typeof v === 'object') : [];
  }
  function videosOn(key) {
    return videos()
      .filter((v) => v.publishDate === key)
      .sort((a, b) => String(a.title || '').localeCompare(String(b.title || ''), 'ar'));
  }
  function videosInView() {
    const prefix = `${viewYear}-${pad2(viewMonth + 1)}-`;
    return videos().filter((v) => String(v.publishDate || '').startsWith(prefix));
  }
  function update(mutator) {
    setState((prev) => {
      const next = prev && typeof prev === 'object' ? prev : (getState() || {});
      if (!Array.isArray(next.videos)) next.videos = [];
      if (!Array.isArray(next.activity)) next.activity = [];
      mutator(next);
      return next;
    });
  }
  const MAX_ACTIVITY = (window.AtharStore && Number(window.AtharStore.MAX_ACTIVITY)) || 150;
  /* السجل يحتاج id (التطبيق والمزامنة يعتمدون عليه) والأحدث أولاً. */
  function pushActivity(st, text) {
    st.activity.unshift({ id: uid('act_'), at: new Date().toISOString(), text: text });
    if (st.activity.length > MAX_ACTIVITY) st.activity.length = MAX_ACTIVITY;
  }

  // ---------- render ----------
  function renderHead() {
    titleEl.textContent = `${MONTHS[viewMonth]} ${viewYear}`;
    const f = window.AtharVideoStatus || 'all';
    const st = f === 'all' ? 'scheduled' : f;
    subEl.textContent = countLabel(videosInView().filter((v) => v.status === st).length, st);
  }

  function renderWeekdays() {
    if (weekdaysEl.childElementCount === WEEKDAYS.length) return;
    weekdaysEl.innerHTML = WEEKDAYS
      .map((w) => `<div class="cal-weekday">${esc(w)}</div>`)
      .join('');
  }

  function renderGrid() {
    const first = new Date(viewYear, viewMonth, 1);
    const offset = (first.getDay() + 1) % 7; // السبت = 0
    const start = new Date(viewYear, viewMonth, 1 - offset);
    const compact = window.matchMedia('(max-width: 640px)').matches;
    const maxMarks = compact ? 3 : 2;
    let html = '';

    for (let i = 0; i < 42; i += 1) {
      const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      const key = keyOf(d);
      const list = videosOn(key);
      const classes = ['cal-day'];
      if (d.getMonth() !== viewMonth) classes.push('is-out');
      if (key === todayKey) classes.push('is-today');
      if (key === selectedKey) classes.push('is-selected');
      const shown = list.slice(0, maxMarks);
      const label = `${weekdayOf(d)} ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}` +
        (list.length ? ` — ${shortCount(list.length)}` : '');
      const marks = compact
        ? `<div class="dots">${shown.map((v) => `<span class="dot ${statusMeta(v.status).cls}" title="${esc(v.title || '')}"></span>`).join('')}</div>`
        : `<div class="chips">${shown.map((v) => {
          const meta = statusMeta(v.status);
          return `<span class="cal-chip ${meta.cls}" title="${esc(v.title || '')}">${esc(v.title || 'بدون عنوان')}</span>`;
        }).join('')}</div>`;
      const showCount = list.length > maxMarks;
      html += `<div class="${classes.join(' ')}" role="button" tabindex="0" data-date="${key}" aria-label="${esc(label)}" aria-pressed="${key === selectedKey}">
        <div class="day-top">
          <span class="day-num">${d.getDate()}</span>
          ${showCount ? `<span class="day-count">${list.length}</span>` : ''}
        </div>
        ${list.length ? marks : ''}
      </div>`;
    }
    gridEl.innerHTML = html;
  }

  function renderPanel() {
    if (!selectedKey) {
      root.classList.remove('has-panel');
      panelEl.classList.remove('is-open');
      panelEl.innerHTML = '';
      backdropEl.classList.remove('is-shown');
      return;
    }
    root.classList.add('has-panel');
    panelEl.classList.add('is-open');
    backdropEl.classList.add('is-shown');

    const d = parseKey(selectedKey) || new Date();
    const list = videosOn(selectedKey);
    const editing = editingId ? list.find((v) => v.id === editingId) : null;

    panelEl.innerHTML = `
      <div class="panel-head">
        <div>
          <h3 class="panel-title">${esc(longDate(d))}</h3>
          <p class="panel-sub">${list.length === 0 ? 'لا فيديوهات في هذا اليوم' : shortCount(list.length)}</p>
        </div>
        <button type="button" class="panel-close" data-act="close-panel" aria-label="إغلاق">×</button>
      </div>
      ${list.length === 0
        ? '<p class="panel-empty">لا شيء مجدول هنا بعد. أضف فيديو لهذا اليوم.</p>'
        : `<div class="panel-list">${list.map(videoRow).join('')}</div>`}
      ${formOpen
        ? formHtml(editing)
        : '<button type="button" class="cal-btn primary panel-add" data-act="open-form">+ إضافة فيديو لهذا اليوم</button>'}
    `;
  }

  function videoRow(v) {
    const meta = statusMeta(v.status);
    return `<div class="vid" data-id="${esc(v.id)}">
      <div class="vid-top">
        <span class="badge ${meta.cls}">${esc(meta.label)}</span>
        <strong class="vid-title">${esc(v.title || 'بدون عنوان')}</strong>
      </div>
      <div class="vid-meta">${esc(platformLabel(v.platform))}${v.hashtags ? ' · ' + esc(String(v.hashtags).slice(0, 40)) : ''}</div>
      ${v.caption ? `<p class="vid-cap">${esc(v.caption)}</p>` : ''}
      <div class="vid-actions">
        <button type="button" class="cal-btn ghost" data-act="edit" data-id="${esc(v.id)}">تعديل</button>
        ${v.caption ? `<button type="button" class="cal-btn ghost" data-act="copy" data-id="${esc(v.id)}">نسخ الكابشن</button>` : ''}
        <button type="button" class="cal-btn danger" data-act="delete" data-id="${esc(v.id)}">حذف</button>
      </div>
    </div>`;
  }

  function formHtml(v) {
    const p = uidp;
    const statusOptions = Object.keys(STATUS_META).filter((k) => ['idea', 'preparing', 'ready', 'published'].indexOf(k) >= 0 || (v && v.status === k))
      .map((k) => `<option value="${k}"${(v ? v.status : 'idea') === k ? ' selected' : ''}>${esc(STATUS_META[k].label)}</option>`)
      .join('');
    const currentPlatform = normPlatform(v ? v.platform : 'تيليجرام');
    const platformOptions = PLATFORM_ORDER
      .map((k) => `<option value="${esc(k)}"${currentPlatform === k ? ' selected' : ''}>${esc(k)}</option>`)
      .join('');
    const dateValue = (v && v.publishDate) || selectedKey || todayKey;
    return `<form class="cal-form" novalidate>
      <div class="field">
        <label for="${p}-title">عنوان الفيديو</label>
        <input id="${p}-title" name="title" type="text" maxlength="140" autocomplete="off" required
          value="${esc(v ? v.title : '')}" placeholder="مثال: خطبة الجمعة — الصبر">
      </div>
      <div class="row">
        <div class="field">
          <label for="${p}-platform">المنصة</label>
          <select id="${p}-platform" name="platform">${platformOptions}</select>
        </div>
        <div class="field">
          <label for="${p}-status">الحالة</label>
          <select id="${p}-status" name="status">${statusOptions}</select>
        </div>
      </div>
      <div class="field">
        <label for="${p}-date">تاريخ النشر</label>
        <input id="${p}-date" name="publishDate" type="date" value="${esc(dateValue)}">
      </div>
      <div class="field">
        <label for="${p}-caption">الكابشن (Caption)</label>
        <textarea id="${p}-caption" name="caption" rows="3" placeholder="النص الذي سيُنشر مع الفيديو">${esc(v ? v.caption : '')}</textarea>
      </div>
      <div class="field">
        <label for="${p}-tags">الهاشتاجات</label>
        <input id="${p}-tags" name="hashtags" type="text" autocomplete="off"
          value="${esc(v ? v.hashtags : '')}" placeholder="#أثر #خطبة">
      </div>
      <div class="field">
        <label for="${p}-idea">الفكرة / ملاحظات</label>
        <textarea id="${p}-idea" name="idea" rows="2" placeholder="ملاحظات التحضير">${esc(v ? v.idea : '')}</textarea>
      </div>
      <p class="form-err" hidden></p>
      <div class="form-actions">
        <button type="submit" class="cal-btn primary">${v ? 'حفظ التعديل' : 'حفظ الفيديو'}</button>
        <button type="button" class="cal-btn ghost" data-act="cancel-form">إلغاء</button>
      </div>
    </form>`;
  }

  function render() {
    const active = document.activeElement;
    const keepFocus = !!(active && gridEl.contains(active));
    const prevDate = keepFocus && active.dataset ? active.dataset.date : null;
    renderHead();
    renderWeekdays();
    renderGrid();
    renderPanel();
    if (keepFocus) {
      const target = (selectedKey && gridEl.querySelector(`[data-date="${selectedKey}"]`))
        || (prevDate && gridEl.querySelector(`[data-date="${prevDate}"]`));
      if (target) target.focus({ preventScroll: true });
    }
  }

  // ---------- actions ----------
  function openDay(key) {
    selectedKey = key;
    formOpen = false;
    editingId = null;
    const d = parseKey(key);
    if (d && (d.getMonth() !== viewMonth || d.getFullYear() !== viewYear)) {
      viewYear = d.getFullYear();
      viewMonth = d.getMonth();
    }
    render();
    if (window.matchMedia('(max-width: 919px)').matches) {
      panelEl.scrollTop = 0;
    }
  }

  function closePanel() {
    selectedKey = null;
    formOpen = false;
    editingId = null;
    render();
  }

  function shiftMonth(delta) {
    const d = new Date(viewYear, viewMonth + delta, 1);
    viewYear = d.getFullYear();
    viewMonth = d.getMonth();
    if (selectedKey) {
      const s = parseKey(selectedKey);
      selectedKey = keyOf(new Date(viewYear, viewMonth, Math.min(s ? s.getDate() : 1, 28)));
    }
    render();
  }

  function goToday() {
    viewYear = today.getFullYear();
    viewMonth = today.getMonth();
    selectedKey = todayKey;
    formOpen = false;
    editingId = null;
    render();
  }

  function saveForm(form) {
    const data = new FormData(form);
    const title = String(data.get('title') || '').trim();
    const errEl = form.querySelector('.form-err');
    if (!title) {
      if (errEl) {
        errEl.textContent = 'اكتب عنوان الفيديو أولاً.';
        errEl.hidden = false;
      }
      const input = form.querySelector('input[name="title"]');
      if (input) input.focus();
      return;
    }
    let publishDate = String(data.get('publishDate') || '').trim();
    if (!parseKey(publishDate)) publishDate = selectedKey || todayKey;

    const payload = {
      title,
      idea: String(data.get('idea') || '').trim(),
      platform: normPlatform(data.get('platform') || 'تيليجرام'),
      caption: String(data.get('caption') || '').trim(),
      hashtags: String(data.get('hashtags') || '').trim(),
      publishDate,
      status: String(data.get('status') || 'idea'),
    };

    const isEdit = Boolean(editingId);
    if (isEdit) {
      update((st) => {
        const v = st.videos.find((x) => x && x.id === editingId);
        if (v) Object.assign(v, payload);
        pushActivity(st, `عدّل فيديو «${title}» — ${longDate(parseKey(publishDate))}`);
      });
    } else {
      update((st) => {
        st.videos.push(Object.assign({ id: uid('vid_') }, payload));
        pushActivity(st, `أضاف فيديو «${title}» — ${longDate(parseKey(publishDate))}`);
      });
    }

    selectedKey = publishDate;
    const d = parseKey(publishDate);
    if (d) {
      viewYear = d.getFullYear();
      viewMonth = d.getMonth();
    }
    formOpen = false;
    editingId = null;
    render();
    toast(isEdit ? 'تم حفظ التعديل' : 'تم حفظ الفيديو', 'success');
  }

  async function removeVideo(id) {
    const v = videos().find((x) => x && x.id === id);
    if (!v) return;
    const ok = await askConfirm(`حذف الفيديو «${v.title || 'بدون عنوان'}»؟`);
    if (!ok) return;
    update((st) => {
      st.videos = st.videos.filter((x) => x && x.id !== id);
      pushActivity(st, `حذف فيديو «${v.title || 'بدون عنوان'}»`);
    });
    if (editingId === id) {
      editingId = null;
      formOpen = false;
    }
    render();
    toast('تم حذف الفيديو', 'success');
  }

  async function copyCaption(id) {
    const v = videos().find((x) => x && x.id === id);
    if (!v) return;
    const text = [v.caption || '', v.hashtags || ''].filter(Boolean).join('\n');
    if (!text) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      toast('تم نسخ الكابشن', 'success');
    } catch (e) {
      toast('تعذر النسخ، انسخ النص يدوياً', 'error');
    }
  }

  // ---------- events ----------
  function onRootClick(e) {
    const actBtn = e.target.closest('[data-act]');
    if (actBtn && root.contains(actBtn)) {
      const act = actBtn.dataset.act;
      if (act === 'prev') { shiftMonth(-1); return; }
      if (act === 'next') { shiftMonth(1); return; }
      if (act === 'today') { goToday(); return; }
      if (act === 'close-panel') { closePanel(); return; }
      if (act === 'open-form') { formOpen = true; editingId = null; renderPanel(); revealForm(); return; }
      if (act === 'cancel-form') { formOpen = false; editingId = null; renderPanel(); return; }
      if (act === 'edit') {
        editingId = actBtn.dataset.id;
        formOpen = true;
        renderPanel();
        revealForm();
        return;
      }
      if (act === 'delete') { removeVideo(actBtn.dataset.id); return; }
      if (act === 'copy') { copyCaption(actBtn.dataset.id); return; }
    }

    const day = e.target.closest('.cal-day');
    if (day && root.contains(day)) {
      openDay(day.dataset.date);
      return;
    }

    if (e.target === backdropEl) closePanel();
  }

  function onDocKeydown(e) {
    if (e.key !== 'Escape') return;
    if (formOpen) {
      formOpen = false;
      editingId = null;
      renderPanel();
      return;
    }
    if (selectedKey) closePanel();
  }

  function revealForm() {
    const form = panelEl.querySelector('.cal-form');
    if (!form) return;
    form.scrollIntoView({ block: 'nearest' });
    const title = form.querySelector('input[name="title"]');
    if (title) {
      try { title.focus({ preventScroll: true }); } catch (err) { title.focus(); }
    }
  }

  function onRootKeydown(e) {
    const day = e.target.closest && e.target.closest('.cal-day');
    if (!day) return;
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
      e.preventDefault();
      openDay(day.dataset.date);
      return;
    }
    const map = { ArrowRight: -1, ArrowLeft: 1, ArrowDown: 7, ArrowUp: -7 };
    if (Object.prototype.hasOwnProperty.call(map, e.key)) {
      e.preventDefault();
      const cells = Array.from(gridEl.querySelectorAll('.cal-day'));
      const idx = cells.indexOf(day);
      const next = cells[idx + map[e.key]];
      if (next) {
        next.focus();
      } else {
        shiftMonth(map[e.key] > 0 ? 1 : -1);
        const again = Array.from(gridEl.querySelectorAll('.cal-day'));
        const pick = map[e.key] > 0 ? again[0] : again[again.length - 1];
        if (pick) pick.focus();
      }
    }
  }

  function onSubmit(e) {
    if (e.target && e.target.classList && e.target.classList.contains('cal-form')) {
      e.preventDefault();
      saveForm(e.target);
    }
  }

  function onStorage(e) {
    if (!e || e.key === null || e.key === 'athar.v1') render();
  }

  let mediaQuery = null;
  function onMediaChange() { renderGrid(); }

  root.addEventListener('click', onRootClick);
  root.addEventListener('keydown', onRootKeydown);
  document.addEventListener('keydown', onDocKeydown);
  root.addEventListener('submit', onSubmit);
  window.addEventListener('storage', onStorage);
  if (typeof window.matchMedia === 'function') {
    mediaQuery = window.matchMedia('(max-width: 640px)');
    if (mediaQuery.addEventListener) mediaQuery.addEventListener('change', onMediaChange);
    else if (mediaQuery.addListener) mediaQuery.addListener(onMediaChange);
  }

  container.appendChild(root);
  render();

  return {
    refresh() { render(); },
    unmount() {
      root.removeEventListener('click', onRootClick);
      root.removeEventListener('keydown', onRootKeydown);
      document.removeEventListener('keydown', onDocKeydown);
      root.removeEventListener('submit', onSubmit);
      window.removeEventListener('storage', onStorage);
      if (mediaQuery) {
        if (mediaQuery.removeEventListener) mediaQuery.removeEventListener('change', onMediaChange);
        else if (mediaQuery.removeListener) mediaQuery.removeListener(onMediaChange);
      }
      if (root.parentNode) root.parentNode.removeChild(root);
    },
  };
}

export default mount;
