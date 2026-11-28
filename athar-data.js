/* وحدة أمان البيانات — أثر v1
   الاستخدام: import { mount } from './athar-data.js'; const cleanup = mount(el, api);
   api = { getState(), setState(fn), toast(msg,type), confirm(msg)->Promise<bool> } */

const STORAGE_KEY = 'athar.v1';

const PRIORITIES = { high: 'عالية', med: 'متوسطة', low: 'منخفضة' };
const TASK_STATUS = { new: 'جديدة', doing: 'قيد التنفيذ', done: 'مكتملة', postponed: 'مؤجلة' };
const VIDEO_STATUS = { idea: 'فكرة', preparing: 'قيد التجهيز', ready: 'جاهز', scheduled: 'مجدول', publishing: 'قيد النشر', published: 'منشور', failed: 'فشل النشر' };

const CSS = `
.athar-data{
  --ad-bg:#f6f7fb; --ad-surface:#ffffff; --ad-surface-2:#eef1f8; --ad-text:#12161f;
  --ad-muted:#5b6474; --ad-border:#dfe3ec; --ad-accent:#2f6df6; --ad-accent-ink:#ffffff;
  --ad-danger:#c0392b; --ad-danger-soft:#fdecea; --ad-ok:#1f8a5b; --ad-ok-soft:#e7f6ee;
  --ad-radius:14px; --ad-shadow:0 1px 2px rgba(16,24,40,.06),0 8px 24px rgba(16,24,40,.06);
  color-scheme:light;
  direction:rtl; text-align:right; color:var(--ad-text); background:var(--ad-bg);
  font-family:"Segoe UI","Noto Naskh Arabic","Noto Sans Arabic",Tahoma,Arial,sans-serif;
  font-size:15px; line-height:1.7; padding:16px; border-radius:var(--ad-radius);
  box-sizing:border-box;
}
.athar-data *,.athar-data *::before,.athar-data *::after{box-sizing:border-box}
.athar-data.dark{
  --ad-bg:#0f1420; --ad-surface:#161d2b; --ad-surface-2:#1d2636; --ad-text:#e8ecf5;
  --ad-muted:#9aa5b8; --ad-border:#2a3446; --ad-accent:#6f9bff; --ad-accent-ink:#08101f;
  --ad-danger:#ff7b6b; --ad-danger-soft:#2c1a18; --ad-ok:#5ad2a0; --ad-ok-soft:#12291f;
  --ad-shadow:0 1px 2px rgba(0,0,0,.4),0 8px 24px rgba(0,0,0,.35);
  color-scheme:dark;
}
@media (prefers-color-scheme:dark){
  .athar-data:not(.light){
    --ad-bg:#0f1420; --ad-surface:#161d2b; --ad-surface-2:#1d2636; --ad-text:#e8ecf5;
    --ad-muted:#9aa5b8; --ad-border:#2a3446; --ad-accent:#6f9bff; --ad-accent-ink:#08101f;
    --ad-danger:#ff7b6b; --ad-danger-soft:#2c1a18; --ad-ok:#5ad2a0; --ad-ok-soft:#12291f;
    --ad-shadow:0 1px 2px rgba(0,0,0,.4),0 8px 24px rgba(0,0,0,.35);
    color-scheme:dark;
  }
}
.athar-data .ad-head{display:flex;flex-direction:column;gap:2px;margin:0 0 14px}
.athar-data h2{margin:0;font-size:1.15rem;font-weight:700;letter-spacing:0}
.athar-data .ad-sub{margin:0;color:var(--ad-muted);font-size:.86rem}
.athar-data .ad-grid{display:grid;gap:12px;grid-template-columns:1fr}
@media (min-width:900px){ .athar-data .ad-grid{grid-template-columns:1fr 1fr} .athar-data .ad-card.ad-wide{grid-column:1 / -1} }
.athar-data .ad-card{background:var(--ad-surface);border:1px solid var(--ad-border);border-radius:var(--ad-radius);box-shadow:var(--ad-shadow);padding:14px;display:flex;flex-direction:column;gap:10px;min-width:0}
.athar-data .ad-card h3{margin:0;font-size:1rem;display:flex;align-items:center;gap:8px;font-weight:700}
.athar-data .ad-card p{margin:0;color:var(--ad-muted);font-size:.86rem}
.athar-data .ad-icon{width:26px;height:26px;border-radius:8px;display:grid;place-items:center;background:var(--ad-surface-2);color:var(--ad-accent);flex:0 0 auto;font-size:.95rem}
.athar-data .ad-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:auto}
.athar-data button{font:inherit;cursor:pointer;border-radius:10px;border:1px solid transparent;padding:9px 14px;min-height:44px;display:inline-flex;align-items:center;gap:8px;transition:filter .15s ease,background .15s ease}
.athar-data button:focus-visible{outline:2px solid var(--ad-accent);outline-offset:2px}
.athar-data .ad-btn-primary{background:var(--ad-accent);color:var(--ad-accent-ink);font-weight:600}
.athar-data .ad-btn-ghost{background:var(--ad-surface-2);color:var(--ad-text);border-color:var(--ad-border)}
.athar-data .ad-btn-danger{background:var(--ad-danger-soft);color:var(--ad-danger);border-color:var(--ad-danger);font-weight:600}
.athar-data button:hover{filter:brightness(1.04)}
.athar-data button[disabled]{opacity:.55;cursor:not-allowed}
.athar-data .ad-note{font-size:.8rem;color:var(--ad-muted)}
.athar-data .ad-msg{border-radius:10px;padding:10px 12px;font-size:.86rem;border:1px solid var(--ad-border);background:var(--ad-surface-2);display:none}
.athar-data .ad-msg.show{display:block}
.athar-data .ad-msg.err{background:var(--ad-danger-soft);border-color:var(--ad-danger);color:var(--ad-danger)}
.athar-data .ad-msg.ok{background:var(--ad-ok-soft);border-color:var(--ad-ok);color:var(--ad-ok)}
.athar-data .ad-msg ul{margin:6px 0 0;padding-inline-start:18px;display:flex;flex-direction:column;gap:2px;max-height:170px;overflow:auto}
.athar-data .ad-msg li{overflow-wrap:anywhere}
.athar-data .ad-log-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;max-height:340px;overflow:auto;border:1px solid var(--ad-border);border-radius:10px;background:var(--ad-surface-2)}
.athar-data .ad-log-list li{display:flex;gap:10px;align-items:flex-start;padding:9px 12px;border-bottom:1px solid var(--ad-border);font-size:.86rem}
.athar-data .ad-log-list li:last-child{border-bottom:0}

.athar-data .ad-log-time>span{white-space:nowrap}
.athar-data .ad-log-text{min-width:0}
.athar-data .ad-log-time{display:flex;flex-direction:column;min-width:64px;line-height:1.35;unicode-bidi:isolate;color:var(--ad-muted);font-variant-numeric:tabular-nums;white-space:nowrap;font-size:.78rem;padding-top:2px;flex:0 0 auto}
.athar-data .ad-log-text{overflow-wrap:anywhere}
.athar-data .ad-empty{color:var(--ad-muted);font-size:.86rem;padding:14px;text-align:center;display:block}
.athar-data .ad-count{color:var(--ad-muted);font-size:.78rem;font-weight:400;margin-inline-start:auto}
.athar-data .ad-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
@media (max-width:420px){
  .athar-data{padding:12px}
  .athar-data .ad-actions button{flex:1 1 100%;justify-content:center}
}
@media (prefers-reduced-motion:reduce){ .athar-data *{transition:none!important} }
`;

/* ---------- helpers ---------- */
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isStr = (v) => typeof v === 'string';
const nonEmpty = (v) => isStr(v) && v.trim().length > 0;
const isoDate = /^\d{4}-\d{2}-\d{2}$/;

function pad(n) { return String(n).padStart(2, '0'); }
function todayKey(d) {
  const x = d || new Date();
  return x.getFullYear() + '-' + pad(x.getMonth() + 1) + '-' + pad(x.getDate());
}
function fmtTime(iso) {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return ['', ''];
  try {
    return [
      d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' }),
      d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
    ];
  } catch (e) {
    return [d.toISOString().slice(0, 10), d.toISOString().slice(11, 16)];
  }
}

/* ---------- معرّفات وسجل ---------- */
function newId(prefix) {
  const S = window.AtharStore;
  if (S && typeof S.uid === 'function') return S.uid(prefix);
  return (prefix || 'id') + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
}
function activityCap() {
  const S = window.AtharStore;
  return (S && Number(S.MAX_ACTIVITY)) || 150;
}
/* دمج سجل الاستيراد مع الحالي: لا يمسح شيئاً، بلا تكرار، الأحدث أولاً. */
function mergeActivity(current, incoming) {
  const out = [];
  const seen = Object.create(null);
  const add = function (e) {
    if (!isObj(e) || !isStr(e.text)) return;
    const key = nonEmpty(e.id) ? 'i:' + e.id : 't:' + (e.at || '') + '|' + e.text;
    if (seen[key]) return;
    seen[key] = 1;
    out.push({ id: nonEmpty(e.id) ? e.id : newId('act'), at: nonEmpty(e.at) ? e.at : new Date().toISOString(), text: String(e.text).slice(0, 300) });
  };
  (Array.isArray(incoming) ? incoming : []).forEach(add);
  (Array.isArray(current) ? current : []).forEach(add);
  out.sort(function (x, y) { return new Date(y.at) - new Date(x.at); });
  return out.slice(0, activityCap());
}

/* ---------- validation ---------- */
function validateTask(t, i) {
  const e = [];
  const row = 'المهمة رقم ' + (i + 1);
  if (!isObj(t)) return [row + ': صيغة غير صحيحة، يجب أن تكون كائناً'];
  if (!nonEmpty(t.id)) e.push(row + ': الحقل ' + L('id') + ' مفقود أو فارغ');
  if (!nonEmpty(t.title)) e.push(row + ': العنوان ' + L('title') + ' مفقود أو فارغ');
  if (t.details != null && !isStr(t.details)) e.push(row + ': التفاصيل ' + L('details') + ' يجب أن تكون نصاً');
  if (!isStr(t.priority) || !(t.priority in PRIORITIES)) e.push(row + ': الأولوية ' + L('priority') + ' يجب أن تكون ' + L('high') + ' أو ' + L('med') + ' أو ' + L('low') + '، والقيمة الحالية: ' + L(show(t.priority)));
  if (!isStr(t.status) || !(t.status in TASK_STATUS)) e.push(row + ': الحالة ' + L('status') + ' يجب أن تكون ' + L('new') + ' أو ' + L('doing') + ' أو ' + L('done') + ' أو ' + L('postponed') + '، والقيمة الحالية: ' + L(show(t.status)));
  if (!nonEmpty(t.createdAt)) e.push(row + ': تاريخ الإنشاء ' + L('createdAt') + ' مفقود');
  if (!nonEmpty(t.updatedAt)) e.push(row + ': تاريخ التحديث ' + L('updatedAt') + ' مفقود');
  return e;
}
function validateVideo(v, i) {
  const e = [];
  const row = 'الفيديو رقم ' + (i + 1);
  if (!isObj(v)) return [row + ': صيغة غير صحيحة، يجب أن يكون كائناً'];
  if (!nonEmpty(v.id)) e.push(row + ': الحقل ' + L('id') + ' مفقود أو فارغ');
  if (!nonEmpty(v.title)) e.push(row + ': العنوان ' + L('title') + ' مفقود أو فارغ');
  if (v.idea != null && !isStr(v.idea)) e.push(row + ': الفكرة ' + L('idea') + ' يجب أن تكون نصاً');
  if (v.platform != null && !isStr(v.platform)) e.push(row + ': المنصة ' + L('platform') + ' يجب أن تكون نصاً');
  if (v.caption != null && !isStr(v.caption)) e.push(row + ': الوصف ' + L('caption') + ' يجب أن تكون نصاً');
  if (v.hashtags != null && !isStr(v.hashtags)) e.push(row + ': الهاشتاجات ' + L('hashtags') + ' يجب أن تكون نصاً');
  if (!isStr(v.publishDate) || !isoDate.test(v.publishDate)) e.push(row + ': تاريخ النشر ' + L('publishDate') + ' يجب أن يكون بصيغة ' + L('YYYY-MM-DD') + '، والقيمة الحالية: ' + L(show(v.publishDate)));
  else if (isNaN(new Date(v.publishDate + 'T00:00:00').getTime())) e.push(row + ': تاريخ النشر غير موجود في التقويم: ' + L(v.publishDate));
  if (!isStr(v.status) || !(v.status in VIDEO_STATUS)) e.push(row + ': الحالة ' + L('status') + ' يجب أن تكون ' + L('idea') + ' أو ' + L('preparing') + ' أو ' + L('ready') + ' أو ' + L('published') + '، والقيمة الحالية: ' + L(show(v.status)));
  return e;
}
function show(v) {
  if (v === undefined) return '(غير موجود)';
  try { const s = JSON.stringify(v); return s.length > 40 ? s.slice(0, 40) + '…' : s; } catch (e) { return String(v); }
}
const L = (v) => '\u2068' + v + '\u2069';
function errCount(n) {
  if (n === 1) return 'خطأ واحد';
  if (n === 2) return 'خطأان';
  if (n <= 10) return n + ' أخطاء';
  return n + ' خطأ';
}
function validateBackup(raw) {
  const errors = [];
  let data;
  try { data = JSON.parse(raw); }
  catch (err) { return { ok: false, errors: ['الملف ليس نسخة احتياطية صالحة: ' + (err && err.message ? err.message : 'خطأ في الصياغة')] }; }

  if (!isObj(data)) return { ok: false, errors: ['جذر الملف يجب أن يكون كائناً { } وليس مصفوفة أو قيمة مفردة'] };
  if (!('tasks' in data)) errors.push('الحقل ' + L('"tasks"') + ' مفقود من الملف');
  else if (!Array.isArray(data.tasks)) errors.push('الحقل ' + L('"tasks"') + ' يجب أن يكون قائمة [ ]');
  if (!('videos' in data)) errors.push('الحقل ' + L('"videos"') + ' مفقود من الملف');
  else if (!Array.isArray(data.videos)) errors.push('الحقل ' + L('"videos"') + ' يجب أن يكون قائمة [ ]');
  if ('activity' in data && !Array.isArray(data.activity)) errors.push('الحقل ' + L('"activity"') + ' يجب أن يكون قائمة [ ]');

  const tasks = Array.isArray(data.tasks) ? data.tasks : [];
  const videos = Array.isArray(data.videos) ? data.videos : [];
  if (tasks.length > 5000) errors.push('عدد المهام كبير جداً (' + tasks.length + ')، الحد الأقصى 5000');
  if (videos.length > 5000) errors.push('عدد الفيديوهات كبير جداً (' + videos.length + ')، الحد الأقصى 5000');
  if (tasks.length > 5000) tasks.length = 0;
  if (videos.length > 5000) videos.length = 0;

  tasks.forEach((t, i) => { errors.push.apply(errors, validateTask(t, i)); });
  videos.forEach((v, i) => { errors.push.apply(errors, validateVideo(v, i)); });

  const ids = new Set();
  tasks.concat(videos).forEach((x, i) => {
    if (isObj(x) && nonEmpty(x.id)) {
      const k = (tasks.indexOf(x) > -1 ? 't:' : 'v:') + x.id;
      if (ids.has(k)) errors.push('معرّف مكرر (id) في العنصر رقم ' + (i + 1) + ': ' + x.id);
      ids.add(k);
    }
  });

  if (errors.length) return { ok: false, errors };

  /* التحويل النهائي عبر store.sanitize عشان كل الحقول (type, sourceKind, sourceRef,
     sheikh, mosque, createdAt/updatedAt) تفضل زي ما هي، بدل ما الوحدة تفقدها. */
  const rawTasks = {}, rawVideos = {};
  tasks.forEach(function (t) { if (isObj(t) && nonEmpty(t.id)) rawTasks[t.id] = t; });
  videos.forEach(function (v) { if (isObj(v) && nonEmpty(v.id)) rawVideos[v.id] = v; });

  const S = window.AtharStore;
  let normalized;
  if (S && typeof S.sanitize === 'function') {
    try {
      normalized = S.sanitize({
        tasks: tasks,
        videos: videos,
        activity: Array.isArray(data.activity) ? data.activity : []
      });
    } catch (err) {
      return { ok: false, errors: [err && err.message ? err.message : 'تعذّر تجهيز البيانات.'] };
    }
  }

  function keepExtras(list, raw, fields) {
    return (list || []).map(function (item) {
      const source = raw[item.id] || {};
      fields.forEach(function (f) {
        if (nonEmpty(source[f])) item[f] = source[f];
      });
      return item;
    });
  }

  let clean;
  if (normalized) {
    clean = {
      tasks: keepExtras(normalized.tasks, rawTasks, ['dueAt', 'videoId']),
      videos: keepExtras(normalized.videos, rawVideos, ['captionId']),
      activity: normalized.activity || []
    };
  } else {
    /* بديل لو الوحدة اشتغلت لوحدها بدون store.js */
    clean = {
      tasks: tasks.map(function (t) {
        return {
          id: String(t.id).slice(0, 80), title: String(t.title).slice(0, 300),
          type: isStr(t.type) ? t.type : 'update',
          details: isStr(t.details) ? t.details.slice(0, 4000) : '',
          priority: t.priority, status: t.status,
          createdAt: t.createdAt, updatedAt: t.updatedAt,
          dueAt: isStr(t.dueAt) ? t.dueAt : '', videoId: isStr(t.videoId) ? t.videoId : ''
        };
      }),
      videos: videos.map(function (v) {
        return {
          id: String(v.id).slice(0, 80), title: String(v.title).slice(0, 300),
          idea: isStr(v.idea) ? v.idea.slice(0, 4000) : '', platform: isStr(v.platform) ? v.platform.slice(0, 80) : '',
          caption: isStr(v.caption) ? v.caption.slice(0, 4000) : '', hashtags: isStr(v.hashtags) ? v.hashtags.slice(0, 600) : '',
          publishDate: v.publishDate, status: v.status,
          sourceKind: isStr(v.sourceKind) ? v.sourceKind : 'url',
          sourceRef: isStr(v.sourceRef) ? v.sourceRef.slice(0, 500) : '',
          sheikh: isStr(v.sheikh) ? v.sheikh.slice(0, 120) : '',
          mosque: isStr(v.mosque) ? v.mosque.slice(0, 120) : '',
          captionId: isStr(v.captionId) ? v.captionId : '',
          createdAt: v.createdAt, updatedAt: v.updatedAt
        };
      }),
      activity: (Array.isArray(data.activity) ? data.activity : [])
        .filter(function (a) { return isObj(a) && nonEmpty(a.at) && isStr(a.text); })
        .map(function (a) { return { id: nonEmpty(a.id) ? a.id : newId('act'), at: a.at, text: a.text.slice(0, 300) }; })
    };
  }
  return { ok: true, data: clean, errors: [] };
}

/* ---------- mount ---------- */
export function mount(container, api) {
  if (!container) throw new Error('mount: container مطلوب');
  const a = {
    getState: (api && api.getState) || (() => ({ tasks: [], videos: [], activity: [] })),
    setState: (api && api.setState) || (() => {}),
    toast: (api && api.toast) || (() => {}),
    confirm: (api && api.confirm) || (() => Promise.resolve(true))
  };

  const styleId = 'athar-data-style';
  if (!document.getElementById(styleId)) {
    const s = document.createElement('style');
    s.id = styleId; s.textContent = CSS;
    document.head.appendChild(s);
  }

  container.innerHTML = '';
  const root = document.createElement('section');
  root.className = 'athar-data';
  root.dir = 'rtl';
  root.lang = 'ar';
  root.innerHTML = [
    '<div class="ad-head">',
    '  <h2>أمان البيانات</h2>',
    '  <p class="ad-sub">نسخة احتياطية كاملة، استيراد مُتحقَّق منه، وإعادة ضبط. بياناتك محفوظة في قاعدة البيانات المشتركة مع البوت، ومن هنا تنزّل نسخة احتياطية تحتفظ بيها على جهازك أو ترجّعها في أي وقت.</p>',
    '</div>',
    '<div class="ad-grid">',
    '  <article class="ad-card">',
    '    <h3><span class="ad-icon" aria-hidden="true">⬇</span> تصدير نسخة احتياطية</h3>',
    '    <p>ملف نسخة احتياطية واحد (بصيغة .json) يحتوي كل المهام والفيديوهات وسجل النشاط.</p>',
    '    <p class="ad-note" id="ad-export-note"></p>',
    '    <div class="ad-actions"><button type="button" class="ad-btn-primary" id="ad-export">تنزيل الملف</button></div>',
    '  </article>',
    '  <article class="ad-card">',
    '    <h3><span class="ad-icon" aria-hidden="true">⬆</span> استيراد من ملف</h3>',
    '    <p>يُفحص الملف أولاً. لا تُستبدل بياناتك إلا إذا كان الملف سليماً وبعد تأكيدك.</p>',
    '    <input type="file" id="ad-file" class="ad-sr" accept="application/json,.json" />',
    '    <div class="ad-actions">',
    '      <button type="button" class="ad-btn-ghost" id="ad-pick">اختيار ملف النسخة الاحتياطية</button>',
    '    </div>',
    '    <div class="ad-msg" id="ad-import-msg" role="status" aria-live="polite"></div>',
    '  </article>',
    '  <article class="ad-card ad-danger ad-wide">',
    '    <h3><span class="ad-icon" aria-hidden="true">⟲</span> إعادة ضبط كل البيانات</h3>',
    '    <p>يحذف كل المهام والفيديوهات وسجل النشاط من اللوحة ومن قاعدة البيانات المشتركة مع البوت (الكابشنات المحفوظة مش بتتمسح). لا يمكن التراجع، صدّر نسخة احتياطية أولاً.</p>',
    '    <div class="ad-actions"><button type="button" class="ad-btn-danger" id="ad-reset">حذف كل البيانات</button></div>',
    '  </article>',
    '  <article class="ad-card ad-wide">',
    '    <h3><span class="ad-icon" aria-hidden="true">≡</span> سجل النشاط <span class="ad-count" id="ad-count"></span></h3>',
    '    <ol class="ad-log-list" id="ad-log"></ol>',
    '  </article>',
    '</div>'
  ].join('\n');
  container.appendChild(root);

  const $ = (id) => root.querySelector('#' + id);
  const fileInput = $('ad-file');
  const importMsg = $('ad-import-msg');
  const logList = $('ad-log');
  const countEl = $('ad-count');
  const exportNote = $('ad-export-note');

  function state() {
    const s = a.getState();
    return isObj(s) ? s : {};
  }
  function addActivity(text) {
    const entry = { id: newId('act'), at: new Date().toISOString(), text: String(text).slice(0, 300) };
    a.setState(function (prev) {
      const base = isObj(prev) ? prev : {};
      if (!Array.isArray(base.activity)) base.activity = [];
      base.activity.unshift(entry);
      if (base.activity.length > activityCap()) base.activity.length = activityCap();
      return base;
    });
  }
  function showMsg(kind, title, list) {
    importMsg.className = 'ad-msg show ' + kind;
    importMsg.textContent = '';
    const head = document.createElement('div');
    head.textContent = title;
    importMsg.appendChild(head);
    if (list && list.length) {
      const ul = document.createElement('ul');
      list.slice(0, 12).forEach(function (t) {
        const li = document.createElement('li');
        li.textContent = t;
        ul.appendChild(li);
      });
      importMsg.appendChild(ul);
      if (list.length > 12) {
        const more = document.createElement('div');
        more.className = 'ad-note';
        more.textContent = 'و' + (list.length - 12) + ' خطأ آخر…';
        importMsg.appendChild(more);
      }
    }
  }
  function clearMsg() { importMsg.className = 'ad-msg'; importMsg.textContent = ''; }

  function renderLog() {
    const s = state();
    const all = Array.isArray(s.activity) ? s.activity : [];
    const items = all.slice()
      .map(function (it, i) {
        const t = it && !isNaN(new Date(it.at).getTime()) ? new Date(it.at).getTime() : 0;
        return { it: it, i: i, t: t };
      })
      .sort(function (x, y) { return x.t === y.t ? y.i - x.i : y.t - x.t; })
      .slice(0, 50)
      .map(function (x) { return x.it; });
    countEl.textContent = all.length ? 'آخر ' + items.length + ' من ' + all.length : '';
    logList.textContent = '';
    if (!items.length) {
      const li = document.createElement('li');
      li.className = 'ad-empty';
      li.textContent = 'لا يوجد نشاط بعد. ستظهر هنا آخر 50 عملية.';
      logList.appendChild(li);
      return;
    }
    items.forEach(function (it) {
      const li = document.createElement('li');
      const time = document.createElement('span');
      time.className = 'ad-log-time';
      const parts = fmtTime(it && it.at);
      const d1 = document.createElement('span');
      d1.textContent = parts[0];
      const d2 = document.createElement('span');
      d2.textContent = parts[1];
      time.appendChild(d1); time.appendChild(d2);
      const txt = document.createElement('span');
      txt.className = 'ad-log-text';
      txt.textContent = (it && isStr(it.text)) ? it.text : '';
      li.appendChild(time); li.appendChild(txt);
      logList.appendChild(li);
    });
  }
  function renderExportNote() {
    const s = state();
    const t = Array.isArray(s.tasks) ? s.tasks.length : 0;
    const v = Array.isArray(s.videos) ? s.videos.length : 0;
    const act = Array.isArray(s.activity) ? s.activity.length : 0;
    exportNote.textContent = t + ' مهمة · ' + v + ' فيديو · ' + act + ' سجل';
  }
  function renderAll() { renderLog(); renderExportNote(); }

  /* export */
  async function doExport() {
    const s = state();
    const payload = {
      tasks: Array.isArray(s.tasks) ? s.tasks : [],
      videos: Array.isArray(s.videos) ? s.videos : [],
      activity: Array.isArray(s.activity) ? s.activity : []
    };
    try {
      if (window.AtharOps && window.AtharRemote && window.AtharRemote.signedIn()) {
        payload.captions = await window.AtharOps.exportCaptions();
      }
    } catch (err) { a.toast('تعذّر قراءة الكابشنات، النسخة هتتصدّر من غيرها', 'warn'); }
    const text = JSON.stringify(payload, null, 2);
    const name = 'athar-backup-' + todayKey() + '.json';
    const blob = new Blob([text], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = name; link.rel = 'noopener';
    link.style.display = 'none';
    root.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    addActivity('تصدير نسخة احتياطية (' + payload.tasks.length + ' مهمة، ' + payload.videos.length + ' فيديو) إلى ' + name);
    renderAll();
    showMsg('ok', 'تم تنزيل النسخة الاحتياطية: ' + name);
    a.toast('تم تصدير النسخة الاحتياطية', 'success');
  }

  /* import */
  async function handleFile(file) {
    if (!file) return;
    clearMsg();
    if (file.size > 8 * 1024 * 1024) {
      showMsg('err', 'الملف كبير جداً (الحد 8 ميجابايت).');
      a.toast('الملف كبير جداً', 'error');
      return;
    }
    let raw;
    try { raw = await file.text(); }
    catch (err) {
      showMsg('err', 'تعذّر قراءة الملف. جرّب ملفاً آخر.');
      a.toast('تعذّر قراءة الملف', 'error');
      return;
    }
    if (!raw || !raw.trim()) {
      showMsg('err', 'الملف فارغ.');
      a.toast('الملف فارغ', 'error');
      return;
    }
    const result = validateBackup(raw);
    if (!result.ok) {
      showMsg('err', 'لم يتم استيراد الملف، وبياناتك الحالية كما هي. ' + (result.errors.length === 1 ? 'الخطأ:' : 'الأخطاء (' + result.errors.length + '):'), result.errors);
      a.toast('الملف غير صالح، لم يتغير شيء', 'error');
      addActivity('محاولة استيراد مرفوضة: ملف غير صالح (' + errCount(result.errors.length) + ')');
      renderAll();
      return;
    }
    const cur = state();
    const curT = Array.isArray(cur.tasks) ? cur.tasks.length : 0;
    const curV = Array.isArray(cur.videos) ? cur.videos.length : 0;
    const ok = await a.confirm(
      'سيتم استبدال بياناتك الحالية (' + curT + ' مهمة، ' + curV + ' فيديو) بمحتوى الملف (' +
      result.data.tasks.length + ' مهمة، ' + result.data.videos.length + ' فيديو).\nهل تريد المتابعة؟'
    );
    if (!ok) {
      showMsg('ok', 'أُلغي الاستيراد، ولم تتغير بياناتك.');
      return;
    }
    a.setState(function (prev) {
      const base = isObj(prev) ? prev : {};
      base.tasks = result.data.tasks;
      base.videos = result.data.videos;
      /* سجل النشاط الحالي يبقى، ويُضاف إليه سجل الملف بلا تكرار. */
      base.activity = mergeActivity(base.activity, result.data.activity);
      return base;
    });
    try {
      if (window.AtharOps && window.AtharStore && window.AtharRemote && window.AtharRemote.signedIn()) {
        const parsed = await window.AtharStore.readImportFile(file);
        const n = await window.AtharOps.importCaptions(parsed.captions || []);
        if (n) a.toast('اتضاف ' + n + ' كابشن ناقص من النسخة', 'info');
      }
    } catch (err) { a.toast('تعذّر استيراد الكابشنات', 'error'); }
    addActivity('استيراد نسخة احتياطية (' + result.data.tasks.length + ' مهمة، ' + result.data.videos.length + ' فيديو) من ' + (file.name || 'ملف'));
    renderAll();
    showMsg('ok', 'تم الاستيراد بنجاح: ' + result.data.tasks.length + ' مهمة و' + result.data.videos.length + ' فيديو.');
    a.toast('تم استيراد النسخة الاحتياطية', 'success');
  }

  /* reset */
  async function doReset() {
    const s = state();
    const t = Array.isArray(s.tasks) ? s.tasks.length : 0;
    const v = Array.isArray(s.videos) ? s.videos.length : 0;
    const ok = await a.confirm(
      'سيتم حذف كل البيانات نهائياً: ' + t + ' مهمة، ' + v + ' فيديو، وسجل النشاط كله.\nلا يمكن التراجع. هل تريد المتابعة؟'
    );
    if (!ok) { a.toast('أُلغيت إعادة الضبط', 'info'); return; }
    a.setState(function (prev) {
      const base = isObj(prev) ? prev : {};
      base.tasks = []; base.videos = []; base.activity = [];
      return base;
    });
    addActivity('إعادة ضبط كل البيانات (حُذفت ' + t + ' مهمة و' + v + ' فيديو)');
    clearMsg();
    renderAll();
    a.toast('تم حذف كل البيانات', 'success');
  }

  /* wiring */
  const onExport = function () { doExport(); };
  const onPick = function () { fileInput.value = ''; fileInput.click(); };
  const onChange = function () {
    const f = fileInput.files && fileInput.files[0];
    handleFile(f);
  };
  const onReset = function () { doReset(); };
  const onLog = function (ev) { ev.preventDefault(); };

  root.querySelector('#ad-export').addEventListener('click', onExport);
  root.querySelector('#ad-pick').addEventListener('click', onPick);
  fileInput.addEventListener('change', onChange);
  root.querySelector('#ad-reset').addEventListener('click', onReset);
  logList.addEventListener('click', onLog);

  renderAll();

  return function cleanup() {
    root.querySelector('#ad-export').removeEventListener('click', onExport);
    root.querySelector('#ad-pick').removeEventListener('click', onPick);
    fileInput.removeEventListener('change', onChange);
    root.querySelector('#ad-reset').removeEventListener('click', onReset);
    logList.removeEventListener('click', onLog);
    if (root.parentNode) root.parentNode.removeChild(root);
  };
}

export { validateBackup, STORAGE_KEY };
export default mount;
