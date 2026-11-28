/* لوحة أثر — مساعدات مشتركة لوحدات البوت (ES module).
   كل وحدة من وحدات البوت بتستورد من هنا: الأنماط، تنسيق التواريخ، والوصول لـ AtharRemote.
   لا تحتوي أي سر ولا أي بيانات ثابتة. */

const STYLE_ID = 'athar-bot-modules-styles';

export const CSS = `
/* ═══ وحدات البوت — أنماط مشتركة فوق نظام تصميم اللوحة ═══ */
.bb-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.bb-tools{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-inline-start:auto}
.bb-tools .btn{flex:0 0 auto}

/* شريط إحصائيات صغير */
.bb-stats{display:grid;gap:10px;grid-template-columns:repeat(2,minmax(0,1fr));margin-block-end:14px}
@media (min-width:720px){.bb-stats{grid-template-columns:repeat(4,minmax(0,1fr))}}
.bb-stat{background:var(--surface-2);border:1px solid var(--border);border-radius:var(--r-md);padding:10px 12px;min-inline-size:0;text-align:start}
.bb-stat__label{display:block;font-size:var(--fs-2xs);color:var(--muted);margin-block-end:2px}
.bb-stat__value{display:block;font-size:var(--fs-lg);font-weight:700;font-variant-numeric:tabular-nums;color:var(--text);text-align:start}
.bb-stat--gold{background:var(--gold-soft);border-color:var(--gold-line)}
.bb-stat--gold .bb-stat__value{color:var(--gold)}

/* صفوف القوائم */
.bb-row{display:flex;align-items:flex-start;gap:12px;padding:12px 14px;border-block-end:1px solid var(--border);min-inline-size:0}
.bb-row:last-child{border-block-end:0}
.bb-row:hover{background:var(--surface-2)}
.bb-row__main{min-inline-size:0;flex:1 1 auto}
.bb-row__title{margin:0;font-size:var(--fs-base);font-weight:600;color:var(--text);overflow-wrap:anywhere}
.bb-row__meta{margin:3px 0 0;display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:var(--fs-xs);color:var(--muted)}
.bb-row__actions{display:flex;align-items:center;gap:4px;flex:0 0 auto}
.bb-row__actions .icon-btn{opacity:.75}
.bb-row:hover .bb-row__actions .icon-btn{opacity:1}

/* بطاقة تاريخ */
.bb-when{flex:0 0 auto;inline-size:52px;text-align:center;background:var(--surface-2);border:1px solid var(--border);border-radius:var(--r-sm);padding:6px 4px}
.bb-when b{display:block;font-size:var(--fs-md);font-weight:700;line-height:1.1;font-variant-numeric:tabular-nums}
.bb-when span{display:block;font-size:var(--fs-2xs);color:var(--muted);line-height:1.35}
.bb-when.is-friday{background:var(--gold-soft);border-color:var(--gold-line)}
.bb-when.is-friday b{color:var(--gold)}

/* حالات */
.bb-state{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;padding:28px 16px;color:var(--muted)}
.bb-state .icon{inline-size:34px;block-size:34px;color:var(--border-strong)}
.bb-state p{margin:0;font-size:var(--fs-sm);max-inline-size:44ch}
.bb-state strong{color:var(--text);font-size:var(--fs-base)}
.bb-err{border:1px solid var(--danger);background:var(--danger-soft);color:var(--danger);border-radius:var(--r-sm);padding:10px 12px;font-size:var(--fs-sm);margin:0 0 10px}

/* ملاحظات صغيرة */
.bb-note{margin:10px 14px 12px;font-size:var(--fs-xs);color:var(--muted)}
.bb-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 14px;border-block-end:1px solid var(--border);background:var(--surface-2)}
.bb-bar .search{flex:1 1 200px;min-inline-size:0}

/* بحث */
.bb-search{position:relative;display:flex;align-items:center;gap:8px}
.bb-search .icon{position:absolute;inset-inline-start:12px;inline-size:16px;block-size:16px;color:var(--muted);pointer-events:none}
.bb-search .input{padding-inline-start:36px}

/* جدول */
.bb-table{inline-size:100%;border-collapse:collapse;font-size:var(--fs-sm)}
.bb-table th{text-align:start;font-size:var(--fs-2xs);font-weight:600;color:var(--muted);padding:8px 10px;background:var(--surface-2);white-space:nowrap}
.bb-table td{padding:10px;border-block-start:1px solid var(--border);vertical-align:middle;white-space:nowrap}
/* خلية وقت/تاريخ: سطرين مرتبين بدل نص خام طويل */
.bb-stamp{display:block;font-size:var(--fs-xs);color:var(--text-2);line-height:1.55;font-variant-numeric:tabular-nums}
.bb-stamp--fri{color:var(--gold)}
.bb-stamp--muted{color:var(--muted);font-size:var(--fs-2xs)}
.bb-table td.num-ltr{font-variant-numeric:tabular-nums;color:var(--text-2);white-space:nowrap}

/* مفتاح تشغيل */
.bb-switch{inline-size:42px;block-size:24px;border-radius:var(--r-full);border:1px solid var(--border-strong);background:var(--surface-3);position:relative;cursor:pointer;flex:0 0 auto;padding:0;transition:background var(--dur) var(--ease)}
.bb-switch::after{content:"";position:absolute;inset-block-start:2px;inset-inline-start:2px;inline-size:18px;block-size:18px;border-radius:50%;background:var(--surface);box-shadow:var(--sh-1);transition:transform var(--dur) var(--ease)}
.bb-switch[aria-pressed="true"]{background:var(--brand);border-color:var(--brand)}
.bb-switch[aria-pressed="true"]::after{transform:translateX(-18px)}
[dir="ltr"] .bb-switch[aria-pressed="true"]::after{transform:translateX(18px)}
.bb-switch:focus-visible{outline:2px solid var(--ring);outline-offset:2px}

/* شرائح معلومات صغيرة */
.bb-tag{display:inline-flex;align-items:center;gap:4px;font-size:var(--fs-2xs);color:var(--text-2);background:var(--surface-3);border:1px solid var(--border);border-radius:var(--r-full);padding:1px 8px;white-space:nowrap}
.bb-tag--brand{background:var(--brand-soft);border-color:var(--brand-soft-2);color:var(--brand-strong)}
.bb-tag--gold{background:var(--gold-soft);border-color:var(--gold-line);color:var(--gold)}

/* نص مقصوص */
.bb-clamp{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}

/* عناصر الرسائل التلقائية */
.bb-card{background:var(--surface-2);border:1px solid var(--border);border-radius:var(--r-md);padding:12px 14px;display:flex;gap:12px;align-items:flex-start}
.bb-card + .bb-card{margin-block-start:10px}
.bb-card.is-off{opacity:.62}
.bb-card__main{flex:1 1 auto;min-inline-size:0}
.bb-card__title{margin:0;font-size:var(--fs-base);font-weight:600}
.bb-card__text{margin:6px 0 0;font-size:var(--fs-sm);color:var(--text-2);white-space:pre-wrap;overflow-wrap:anywhere}

/* تفاصيل المسجد */
.bb-mosque{display:flex;align-items:center;gap:10px;padding:12px 14px;border-block-end:1px solid var(--border);cursor:pointer;background:none;inline-size:100%;text-align:start;font:inherit;color:inherit;border-inline:0;border-block-start:0}
.bb-mosque:hover{background:var(--surface-2)}
.bb-mosque__name{font-weight:600;font-size:var(--fs-base)}
.bb-mosque__count{font-size:var(--fs-xs);color:var(--muted)}
.bb-mosque .icon{transition:transform var(--dur) var(--ease)}
.bb-mosque[aria-expanded="true"] .bb-chev{transform:rotate(180deg)}
.bb-sub{background:var(--surface-2);border-block-end:1px solid var(--border)}
.bb-sub .bb-row{background:none}
.bb-sub .bb-row:hover{background:var(--surface-3)}

/* سجل المزامنة */
.bb-sync{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:var(--fs-xs);color:var(--muted)}

@media (max-width:640px){
  .bb-row{padding:10px 12px;gap:10px}
  .bb-when{inline-size:46px}
  .bb-table th:nth-child(5),.bb-table td:nth-child(5){display:none}

  /* رأس البطاقة على الموبايل: العنوان سطر، والأدوات سطر تحته */
  .bb-module .card__head{flex-wrap:wrap;gap:8px;align-items:flex-start}
  .bb-module .card__title{flex:1 1 100%;font-size:var(--fs-lg)}
  .bb-module .card__title .card__sub{display:block;margin-block-start:2px;font-size:var(--fs-2xs);line-height:1.5}
  .bb-module .card__tools{inline-size:100%;margin-inline-start:0;justify-content:flex-start}
  .bb-module .card__tools .btn--sm{flex:0 1 auto}
  .bb-row__actions .icon-btn{inline-size:34px;block-size:34px}
  .bb-mosque{padding:10px 12px;gap:8px}
  .bb-mosque__name{font-size:var(--fs-sm)}
  .bb-card{padding:10px 12px;gap:10px;flex-wrap:wrap}
  .bb-card__main{flex:1 1 100%}
  .bb-card > .bb-row__actions{flex-direction:row !important;flex:1 1 100%;justify-content:flex-start}
  .bb-table{font-size:var(--fs-xs)}
  .bb-table td,.bb-table th{padding:8px 4px}
  .bb-table .chip{font-size:var(--fs-2xs);padding:2px 8px}
  .bb-stamp{font-size:var(--fs-2xs);line-height:1.5}
  .bb-table td.num-ltr{font-size:var(--fs-2xs)}
  .bb-table td:nth-child(3),.bb-table th:nth-child(3){white-space:nowrap}
  .bb-stats{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
  .bb-stat{padding:8px 10px}
  .bb-stat__value{font-size:var(--fs-md)}
}
`;

export function injectStyles() {
  if (typeof document === 'undefined') return;
  if (document.getElementById(STYLE_ID)) return;
  const tag = document.createElement('style');
  tag.id = STYLE_ID;
  tag.textContent = CSS;
  (document.head || document.documentElement).appendChild(tag);
}

export const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

// ترتيب البوت: الإثنين = 0 ... الأحد = 6
export const BOT_DAYS = ['الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد'];

// getDay(): الأحد=0 ... السبت=6
const WD = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

export const SERIES = {
  KH: 'الخطب', TF: 'دروس التفسير', FR: 'دروس الجمعة', TU: 'دروس الثلاثاء',
  AK: 'بعد الخطبة', TL: 'التلاوات', MQ: 'المقتطفات', UN: 'تحتاج تصنيف'
};

export function esc(v) {
  return String(v == null ? '' : v).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

/** تطبيع عربي بسيط للبحث: يشيل التشكيل والتطويل ويوحّد الألف والياء والتاء المربوطة. */
export function norm(v) {
  return String(v == null ? '' : v)
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function plural(n, one, two, many) {
  if (n === 1) return one;
  if (n === 2) return two;
  if (n >= 3 && n <= 10) return `${n} ${many}`;
  return `${n} ${one.replace(/^واحد\s*/, '')}`;
}

export function parseDay(iso) {
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(String(iso || ''));
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(d.getTime()) ? null : d;
}

export function dayKey(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function fmtDay(iso) {
  const d = parseDay(iso);
  if (!d) return String(iso || '—');
  return `${WD[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function fmtDayShort(iso) {
  const d = parseDay(iso);
  if (!d) return String(iso || '—');
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

export function fmtStamp(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  const date = `${d.getDate()} ${MONTHS[d.getMonth()]}`;
  const time = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  return `${date} · ${time}`;
}

/** جمع عربي مبسّط: 1 / 2 / 3-10 / 11+ */
export function arCount(n, one, two, few) {
  const v = Math.abs(Number(n) || 0);
  if (v === 1) return one;
  if (v === 2) return two;
  if (v >= 3 && v <= 10) return `${v} ${few}`;
  return `${v} ${one}`;
}

export function fmtAgo(iso) {
  if (!iso) return '';
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return '';
  const mins = Math.round((Date.now() - t) / 60000);
  if (mins < 1) return 'الآن';
  const ago = (n, one, two, few) => (n === 2 ? `منذ ${two}` : `منذ ${n} ${arCount(n, one, two, few)}`);
  if (mins < 60) return ago(mins, 'دقيقة', 'دقيقتين', 'دقائق');
  const hours = Math.round(mins / 60);
  if (hours < 24) return ago(hours, 'ساعة', 'ساعتين', 'ساعات');
  const days = Math.round(hours / 24);
  if (days < 30) return ago(days, 'يوم', 'يومين', 'أيام');
  return fmtStamp(iso);
}

/** 27/11 أو 27/11/2026 أو 2026-11-27 → 'YYYY-MM-DD' أو null */
export function parseFlexibleDate(raw, fallbackYear) {
  const text = String(raw || '').trim();
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(text);
  if (m) return check(Number(m[1]), Number(m[2]), Number(m[3]));
  m = /^(\d{1,2})[/\-.](\d{1,2})(?:[/\-.](\d{2,4}))?$/.exec(text);
  if (m) {
    let year = m[3] ? Number(m[3]) : fallbackYear;
    if (year < 100) year += 2000;
    return check(year, Number(m[2]), Number(m[1]));
  }
  return null;

  function check(y, mo, d) {
    const date = new Date(y, mo - 1, d);
    if (date.getFullYear() !== y || date.getMonth() !== mo - 1 || date.getDate() !== d) return null;
    return dayKey(date);
  }
}

export function icon(name, cls) {
  return `<svg class="${cls || 'icon'}" aria-hidden="true" focusable="false"><use href="#i-${name}"></use></svg>`;
}

export function uuid() {
  if (window.crypto && window.crypto.randomUUID) return window.crypto.randomUUID();
  return 'k' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}

/** AtharRemote أو null */
export function remote() {
  return (typeof window !== 'undefined' && window.AtharRemote) || null;
}

/** رسالة سبب تعذّر الوصول للبيانات، أو '' لو كل شيء جاهز. */
export function connectionIssue() {
  const R = remote();
  if (!R) return 'طبقة الاتصال (AtharRemote) غير محمّلة في الصفحة.';
  if (typeof R.configured === 'function' && !R.configured()) {
    return 'اللوحة في الوضع المحلي: لا يوجد اتصال بقاعدة البيانات.';
  }
  if (typeof R.signedIn === 'function' && !R.signedIn()) {
    return 'سجّل الدخول بحساب المالك لعرض البيانات الحقيقية.';
  }
  return '';
}

export function stateHTML(opts) {
  const o = opts || {};
  return `<div class="bb-state">${icon(o.icon || 'database', 'icon')}` +
    `<strong>${esc(o.title || 'لا بيانات')}</strong>` +
    (o.text ? `<p>${esc(o.text)}</p>` : '') +
    (o.action ? `<button class="btn btn--ghost btn--sm" type="button" data-act="${esc(o.action)}">${esc(o.actionLabel || 'إعادة المحاولة')}</button>` : '') +
    '</div>';
}

export function errorHTML(message, action) {
  return `<div class="bb-err" role="alert">${esc(message)}</div>` +
    (action ? `<div style="padding:0 14px 14px"><button class="btn btn--ghost btn--sm" type="button" data-act="${esc(action)}">إعادة المحاولة</button></div>` : '');
}

export function loadingHTML(label) {
  return `<div class="bb-state"><p>${esc(label || 'جارٍ التحميل…')}</p></div>`;
}

export function toastOf(api) {
  return (msg, type) => {
    if (api && typeof api.toast === 'function') api.toast(msg, type);
  };
}

export function confirmOf(api) {
  return (msg) => {
    if (api && typeof api.confirm === 'function') return api.confirm(msg);
    return Promise.resolve(window.confirm ? window.confirm(msg) : true);
  };
}

/** حوار بسيط (dialog.modal) بنفس أنماط اللوحة. */
export function openDialog(host, html) {
  const dlg = document.createElement('dialog');
  dlg.className = 'modal';
  dlg.innerHTML = html;
  host.appendChild(dlg);
  if (typeof dlg.showModal === 'function') {
    if (!dlg.open) dlg.showModal();
  } else {
    dlg.setAttribute('open', '');
  }
  return dlg;
}

export function closeDialog(dlg) {
  if (!dlg) return;
  if (typeof dlg.close === 'function' && dlg.open) dlg.close();
  else dlg.removeAttribute('open');
  if (dlg.parentNode) dlg.parentNode.removeChild(dlg);
}
