/* لوحة أثر — وحدة «اشتراكات التذكير» (ES module).
   عرض فقط لمشتركي التذكير (نفس جدول البوت reminder_subs): الأعداد، الأنماط، آخر إرسال.
   التفعيل والإيقاف من داخل البوت نفسه، فالوحدة هنا للعرض والمراقبة.

   البيانات: Supabase عبر window.AtharRemote.
   جدول: public.reminder_subs — (user_id bigint, mode text, hour int, last_key text, last_idx int, updated_at timestamptz)
   أنماط: hourly | daily | friday | every:N (دقايق) | at:HH:MM

   الاستخدام: import { mount } from './reminders.js'; mount(el, api); */

import {
  esc, icon, remote, connectionIssue, stateHTML, errorHTML, loadingHTML,
  injectStyles, fmtStamp, fmtAgo, dayKey, toastOf, MONTHS, arCount
} from './bot-common.js';

import { parseMinutes } from './parse-interval.js';

const TABLE = 'reminder_subs';
const OWNER_NAMES = { '7264874455': 'المشرف' };

const MODE_LABEL = {
  hourly: 'كل ساعة',
  daily: 'يوميًا',
  friday: 'الجمعة بس'
};

const ONCE_BASE = 10000000000000;
function isOnce(row) { return String((row && row.mode) || '').startsWith('once:'); }
function realUserId(row) {
  const n = Number(row && row.user_id);
  return isOnce(row) && Number.isFinite(n) && n >= ONCE_BASE ? String(n % ONCE_BASE) : (row ? row.user_id : '');
}
function onceParts(mode) {
  const m = /^once:(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(String(mode || '')) ||
    /^once:(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})$/.exec(String(mode || ''));
  return m ? `${m[3]}/${m[2]}/${m[1]} ${m[4]}:${m[5]}` : '';
}

function everyLabel(n) {
  n = Number(n);
  const plural = (k, one, two, few, many) => k === 1 ? one : k === 2 ? two : k <= 10 ? `${k} ${few}` : `${k} ${many}`;
  if (n >= 60 && n % 30 === 0 && n <= 720) {
    const h = Math.floor(n / 60), half = n % 60 === 30;
    if (!half) return 'كل ' + plural(h, 'ساعة', 'ساعتين', 'ساعات', 'ساعة');
    return 'كل ' + plural(h, 'ساعة', 'ساعتين', 'ساعات', 'ساعة') + ' ونص';
  }
  return 'كل ' + plural(n, 'دقيقة', 'دقيقتين', 'دقايق', 'دقيقة');
}

function modeLabel(mode) {
  const m = String(mode || '').trim();
  if (MODE_LABEL[m]) return MODE_LABEL[m];
  if (m.startsWith('once:')) { const t = onceParts(m); return t ? `مرة واحدة: ${t}` : 'مرة واحدة'; }
  const every = /^every:(\d+)$/.exec(m);
  if (every) return everyLabel(every[1]);
  const at = /^at:(\d{1,2}):(\d{2})$/.exec(m);
  if (at) return `يوميًا ${at[1]}:${at[2]}`;
  const ev = /^ev:(\d{3,5}):(\d{2}):(\d{2})$/.exec(m);
  if (ev) {
    const mins = Number(ev[1]) * 60 + Number(ev[2]);
    return mins >= 1440 ? `كل ${Math.round(mins / 1440)} يوم` : `كل ${Math.round(mins / 60)} ساعة`;
  }
  return m || 'غير معروف';
}

function modeBucket(mode) {
  const m = String(mode || '');
  if (m === 'hourly') return 'hourly';
  if (m === 'daily' || m.startsWith('at:')) return 'daily';
  if (m === 'friday') return 'friday';
  if (m.startsWith('once:')) return 'once';
  if (m.startsWith('every:')) return 'interval';
  return 'other';
}

function hourText(row) {
  const mode = String(row.mode || '');
  const h = row.hour === null || row.hour === undefined || row.hour === '' ? NaN : Number(row.hour);
  const clock = (value) => {
    const v = Number(value);
    if (!Number.isFinite(v)) return '';
    return `${v % 12 || 12}${v < 12 ? 'ص' : 'م'}`;
  };
  if (mode.startsWith('once:')) return (onceParts(mode).split(' ')[1]) || '—';
  if (mode === 'hourly') return 'كل ساعة';
  if (mode === 'friday') return 'الجمعة ' + (clock(h) || '8ص');
  if (mode.startsWith('every:')) return 'كل ' + Number(mode.slice(6)) + ' د';
  if (mode.startsWith('at:')) return mode.slice(3);
  return clock(h) || '—';
}

export function mount(container, api = {}) {
  if (!container || typeof container.appendChild !== 'function') {
    throw new Error('reminders.mount: container element required');
  }
  injectStyles();
  const toast = toastOf(api);

  const host = document.createElement('div');
  host.className = 'bb-reminders bb-module';
  host.dir = 'rtl';
  container.appendChild(host);

  const st = { loading: true, error: '', rows: [], query: '', loadedAt: '', sort: 'updated', beat: '', names: new Map(), beatSource: '' };

  async function load(silent) {
    if (!silent) { st.loading = true; st.error = ''; render(); }
    const issue = connectionIssue();
    if (issue) {
      st.loading = false;
      st.error = issue;
      render();
      return;
    }
    try {
      const rows = await remote().select(TABLE, 'select=*&order=updated_at.desc&limit=1000');
      st.rows = (Array.isArray(rows) ? rows : []).filter(Boolean);
      const [hb, bu, ue] = await Promise.all([
        remote().select('bot_heartbeat', 'select=beat_at&id=eq.1').catch(() => null),
        remote().select('bot_users', 'select=user_id,username,first_name&limit=1000').catch(() => null),
        remote().select('usage_events', 'select=user_id,name&name=not.is.null&order=at.desc&limit=1000').catch(() => [])
      ]);
      st.beat = hb && hb[0] ? hb[0].beat_at : '';
      st.names = new Map();
      (Array.isArray(ue) ? ue : []).forEach((u) => { if (u.name && !st.names.has(String(u.user_id))) st.names.set(String(u.user_id), u.name); });
      (Array.isArray(bu) ? bu : []).forEach((u) => { const n = u.username ? '@' + u.username : u.first_name; if (n) st.names.set(String(u.user_id), n); });
      st.loadedAt = new Date().toISOString();
      st.loading = false;
    } catch (err) {
      st.loading = false;
      const status = err && err.status;
      st.error = (status === 404 || /relation|does not exist/i.test(String(err.message)))
        ? `جدول ${TABLE} غير متاح للوحة بعد. محتاج صلاحية select للمستخدم المسجّل (authenticated) على الجدول.`
        : ((err && err.message) || 'تعذّر تحميل اشتراكات التذكير.');
    }
    render();
  }

  function stats() {
    const out = { total: 0, once: 0, hourly: 0, daily: 0, friday: 0, interval: 0, today: 0 };
    const today = dayKey(new Date());
    st.rows.forEach((r) => {
      const b = modeBucket(r.mode);
      if (b === 'once') { out.once += 1; return; }
      out.total += 1;
      if (b === 'hourly') out.hourly += 1;
      else if (b === 'daily') out.daily += 1;
      else if (b === 'friday') out.friday += 1;
      else if (b === 'interval') out.interval += 1;
      const key = String(r.last_key || '');
      if (key.slice(0, 10) === today) out.today += 1;
    });
    return out;
  }

  function visible() {
    const q = String(st.query || '').trim();
    const rows = st.rows.slice();
    if (st.sort === 'mode') rows.sort((a, b) => String(a.mode).localeCompare(String(b.mode)));
    else rows.sort((a, b) => String(b.updated_at || '').localeCompare(String(a.updated_at || '')));
    if (!q) return rows;
    return rows.filter((r) => String(realUserId(r) || '').includes(q) || String(OWNER_NAMES[String(realUserId(r))] || st.names.get(String(realUserId(r))) || '').includes(q) || String(r.mode || '').includes(q));
  }

  /* last_key الحقيقي من البوت مركّب: «موعد عادي» أو «موعد عادي_Fتاريخ الجمعة».
     مثال: 2026-11-28T09_F2026-11-27 — بنفكّه لعرض مقروء بدل ما يطلع خام. */
  function splitLastKey(raw) {
    const text = String(raw == null ? '' : raw).trim();
    if (!text) return { reg: '', fri: '', raw: '' };
    const cut = text.indexOf('_');
    if (cut < 0) return { reg: text, fri: '', raw: text };
    return { reg: text.slice(0, cut), fri: text.slice(cut + 1), raw: text };
  }

  function stampFromParts(year, month, day) {
    const y = Number(year);
    const m = Number(month);
    const d = Number(day);
    if (!(y >= 2000 && y <= 2100 && m >= 1 && m <= 12 && d >= 1 && d <= 31)) return '';
    return `${d} ${MONTHS[m - 1]}`;
  }

  function clockText(hour, minute) {
    const h = Number(hour);
    if (!Number.isFinite(h) || h < 0 || h > 23) return '';
    const m = Number(minute);
    const mm = Number.isFinite(m) && m > 0 ? ':' + String(m).padStart(2, '0') : '';
    return `${h % 12 || 12}${mm}${h < 12 ? 'ص' : 'م'}`;
  }

  function slotText(reg) {
    const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2})(?::(\d{2}))?$/.exec(String(reg || ''));
    if (!m) return '';
    const date = stampFromParts(m[1], m[2], m[3]);
    if (!date) return '';
    const clock = clockText(m[4], m[5]);
    return clock ? `${date} · ${clock}` : date;
  }

  function fridayText(fri) {
    const m = /^F(\d{4})-(\d{2})-(\d{2})$/.exec(String(fri || ''));
    if (!m) return '';
    const date = stampFromParts(m[1], m[2], m[3]);
    return date ? `جمعة ${date}` : '';
  }

  function lastSentHTML(r) {
    const parts = splitLastKey(r.last_key);
    if (!parts.raw) return '<span class="bb-stamp bb-stamp--muted">—</span>';
    const reg = slotText(parts.reg);
    const fri = fridayText(parts.fri);
    if (!reg && !fri) {
      // شكل مش معروف: نعرضه زي ما هو بدل ما نخمّن
      return `<span class="bb-stamp bb-stamp--muted" dir="ltr" title="${esc(parts.raw)}">${esc(parts.raw)}</span>`;
    }
    return (reg ? `<span class="bb-stamp">${esc(reg)}</span>` : '') +
      (fri ? `<span class="bb-stamp bb-stamp--fri">${esc(fri)}</span>` : '');
  }

  const agoMin = (iso) => { const m = Math.floor((Date.now() - new Date(iso)) / 60000); return m < 1 ? 'الآن' : m < 60 ? `منذ ${m} دقيقة` : m < 1440 ? `منذ ${Math.floor(m / 60)} ساعة` : `منذ ${Math.floor(m / 1440)} يوم`; };
  const exactT = (iso) => new Intl.DateTimeFormat('ar-EG', { timeZone: 'Africa/Cairo', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date(iso));
  function ownerHTML(r) {
    const id = String(realUserId(r));
    const n = OWNER_NAMES[id] || st.names.get(id);
    return n ? `<b>${esc(n)}</b><span class="bb-stamp bb-stamp--muted num-ltr">${esc(id)}</span>` : `<span class="num-ltr">${esc(id)}</span>`;
  }
  function pulseHTML() {
    if (!st.beat) return '<span class="bot-pulse" role="status" title="جدول نبض البوت لسه ما اتفعّلش">نبض البوت غير متاح بعد</span>';
    const live = Date.now() - new Date(st.beat) < 120000;
    return `<span class="bot-pulse ${live ? 'is-live' : 'is-stale'}" role="status">${live ? 'البوت شغال' : 'البوت متوقف · ' + esc(agoMin(st.beat))}</span>`;
  }

  function updatedHTML(r) {
    if (!r.updated_at) return '<span class="bb-stamp bb-stamp--muted">—</span>';
    return `<span class="bb-stamp" title="${esc(r.updated_at)}">${esc(exactT(r.updated_at))}</span><span class="bb-stamp bb-stamp--muted">${esc(agoMin(r.updated_at))}</span>`;
  }

  function rowHTML(r) {
    return `<tr>
      <td>${ownerHTML(r)}</td>
      <td><span class="chip chip--brand">${esc(modeLabel(r.mode))}</span></td>
      <td>${esc(hourText(r))}</td>
      <td>${r.last_sent_at ? `<span class="bb-stamp">${esc(exactT(r.last_sent_at))}</span><span class="bb-stamp bb-stamp--muted">${esc(agoMin(r.last_sent_at))}</span>` : lastSentHTML(r)}</td>
      <td>${updatedHTML(r)}</td>
    </tr>`;
  }

  function bodyHTML() {
    if (st.error) return errorHTML(st.error, 'reload');
    if (st.loading) return loadingHTML('جارٍ تحميل الاشتراكات…');
    const s = stats();
    const list = visible();
    if (!st.rows.length) {
      return stateHTML({
        icon: 'bell',
        title: 'لا مشتركين في التذكير',
        text: 'مفيش أي مستخدم فعّل التذكير من البوت لحد الآن. لو فيه مشتركين في البوت والجدول فاضي، دي صلاحية قراءة ناقصة على reminder_subs.',
        action: 'reload',
        actionLabel: 'إعادة المحاولة'
      });
    }
    return `<div class="bb-stats">
        <div class="bb-stat"><span class="bb-stat__label">إجمالي المشتركين</span><span class="bb-stat__value">${s.total}</span></div>
        ${s.once ? `<div class="bb-stat"><span class="bb-stat__label">تذكير لمرة واحدة (منتظر)</span><span class="bb-stat__value">${s.once}</span></div>` : ''}
        <div class="bb-stat"><span class="bb-stat__label">كل ساعة / كل فترة</span><span class="bb-stat__value">${s.hourly + s.interval}</span></div>
        <div class="bb-stat"><span class="bb-stat__label">يوميًا</span><span class="bb-stat__value">${s.daily}</span></div>
        <div class="bb-stat bb-stat--gold"><span class="bb-stat__label">وصله تذكير النهارده</span><span class="bb-stat__value">${s.today}</span></div>
      </div>
      <div class="bb-bar">
        <div class="bb-search">${icon('search')}<input class="input" type="search" data-el="q" value="${esc(st.query)}" placeholder="ابحث بالاسم أو الرقم…" aria-label="بحث في المشتركين"></div>
        <span class="bb-tag">${s.friday} على وضع «الجمعة بس»</span>
      </div>
      <div class="table-wrap">
        <table class="bb-table">
          <thead><tr>
            <th>المستخدم</th><th>النمط</th><th>الوقت</th><th>آخر إرسال</th><th>آخر تحديث</th>
          </tr></thead>
          <tbody>${list.map(rowHTML).join('')}</tbody>
        </table>
      </div>
      <p class="bb-note">العرض فقط: المستخدم بيفعّل ويوقف التذكير من البوت نفسه. «آخر إرسال» هو آخر موعد اتحجز له في جدول التذكيرات.</p>`;
  }

  function openCreate() {
    const dlg = document.createElement('dialog');
    dlg.className = 'modal modal--sm';
    dlg.innerHTML = `<form method="dialog"><div class="modal__head"><div><h2 class="modal__title">تذكير جديد</h2>
      <p class="modal__sub">مرة واحدة أو متكرر. بيتحفظ في نفس جدول البوت.</p></div></div>
      <div class="modal__body"><div class="form-grid">
        <div class="field"><label class="field__label" for="rm-kind">النوع</label>
          <select class="select" id="rm-kind"><option value="once">مرة واحدة</option><option value="every">كل فترة (دقايق/ساعات)</option>
          <option value="at">يوميًا الساعة</option><option value="hourly">كل ساعة</option><option value="friday">الجمعة بس</option></select></div>
        <div class="field" data-f="once"><label class="field__label" for="rm-when">الموعد (توقيت القاهرة)</label><input class="input" id="rm-when" type="datetime-local" dir="ltr"></div>
        <div class="field" data-f="every" hidden><label class="field__label" for="rm-every">كل كام؟ (بالأرقام أو بالكلام)</label><input class="input" id="rm-every" placeholder="مثال: 5 دقايق، كل ساعتين، خمس دقائق"><p class="field__hint" id="rm-every-hint">أقل فترة 5 دقايق.</p></div>
        <div class="field" data-f="at" hidden><label class="field__label" for="rm-at">الساعة</label><input class="input" id="rm-at" type="time" dir="ltr"></div>
      </div><div class="rm-warn" id="rm-warn" role="alert" hidden style="margin-top:12px;padding:12px;border:1px solid var(--gold,#c9a227);border-radius:12px;background:rgba(201,162,39,.12)"><p id="rm-warn-t" style="margin:0 0 10px;font-weight:700"></p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn--gold btn--sm" type="button" id="rm-replace">استبدل</button><button class="btn btn--ghost btn--sm" type="button" id="rm-keep">إلغاء</button></div></div><p class="error-text" id="rm-err" role="alert" hidden></p></div>
      <div class="modal__foot"><button class="btn btn--ghost" type="button" data-x>إلغاء</button><span class="spacer"></span><button class="btn btn--primary" type="submit" id="rm-save">حفظ التذكير</button></div></form>`;
    document.body.appendChild(dlg); dlg.showModal();
    const $ = (s) => dlg.querySelector(s);
    const sync = () => dlg.querySelectorAll('[data-f]').forEach(f => f.hidden = f.dataset.f !== $('#rm-kind').value);
    $('#rm-kind').addEventListener('change', sync); sync();
    $('#rm-every').addEventListener('input', () => { const n = parseMinutes($('#rm-every').value); $('#rm-every-hint').textContent = !n ? 'أقل فترة 5 دقايق.' : n > 720 ? 'أقصى فترة 12 ساعة. لأطول استخدم "يوميًا الساعة".' : 'هيتكرر ' + everyLabel(n); });
    dlg.querySelector('[data-x]').addEventListener('click', () => dlg.close());
    dlg.addEventListener('close', () => dlg.remove());
    dlg.querySelector('form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const err = (m) => { const b = $('#rm-err'); b.textContent = m; b.hidden = false; };
      const kind = $('#rm-kind').value; let mode, hour = null;
      if (kind === 'once') { const v = $('#rm-when').value; if (!v) return err('اختار الموعد.'); mode = 'once:' + v.slice(0, 16); }
      else if (kind === 'every') { const n = parseMinutes($('#rm-every').value); if (!n) return err('مفهمتش الفترة. اكتب مثلا: 5 دقايق أو ساعتين (أقل شيء 5 دقايق).'); if (n > 720) return err('أقصى فترة 12 ساعة. لأطول استخدم "يوميًا الساعة".'); mode = 'every:' + String(n).padStart(2, '0'); }
      else if (kind === 'at') { const v = $('#rm-at').value; if (!v) return err('اختار الساعة.'); mode = 'at:' + v; hour = Number(v.slice(0, 2)); }
      else { mode = kind; hour = kind === 'friday' ? 8 : null; }
      // الطريق الآمن: الموقع يكتب أمر في dashboard_commands (سياسة المالك موجودة)، والبوت ينفّذه ويكتب
      // reminder_subs بـ service_role ويطبّق ترميز once (user_id + 10000000000000) بنفسه. مفيش كتابة على reminder_subs من المتصفح.
      if (kind !== 'once' && !dlg._ok) {
        const cur = st.rows.find((r) => !isOnce(r) && String(r.user_id) === '7264874455');
        if (cur) {
          $('#rm-warn-t').textContent = 'هيستبدل التذكير المتكرر الحالي: ' + modeLabel(cur.mode);
          $('#rm-warn').hidden = false; $('#rm-err').hidden = true;
          $('#rm-replace').onclick = () => { dlg._ok = true; $('#rm-warn').hidden = true; dlg.querySelector('form').requestSubmit(); };
          $('#rm-keep').onclick = () => dlg.close();
          return;
        }
      }
      const payload = { mode, hour, text: kind === 'every' ? $('#rm-every').value.trim() : '', source: 'dashboard' };
      $('#rm-save').disabled = true;
      try {
        await remote().insert('dashboard_commands', { kind: 'reminder_create', payload, run_at: new Date().toISOString(), dedupe_key: crypto.randomUUID() });
        dlg.close(); toast('اتضاف: ' + modeLabel(mode)); setTimeout(load, 35000);
      } catch (x) { $('#rm-save').disabled = false; err((x && x.message) || 'تعذّر الحفظ.'); }
    });
  }

  function render() {
    const s = st.loading ? null : stats();
    const sub = st.loading ? 'جارٍ التحميل…' : `${arCount(s.total, 'مشترك', 'مشتركان', 'مشتركين')}`;
    host.innerHTML = `<section class="card">
      <div class="card__head">
        <h2 class="card__title">${icon('bell')} اشتراكات التذكير <span class="card__sub">${esc(sub)}</span></h2>
        <div class="card__tools">
          ${pulseHTML()}
          ${st.loadedAt ? `<span class="tiny muted">تحديث ${esc(fmtAgo(st.loadedAt))}</span>` : ''}
          <button class="btn btn--sm btn--primary" type="button" data-act="new">+ تذكير جديد</button>
          <button class="btn btn--sm btn--ghost" type="button" data-act="reload">${icon('pulse')} تحديث</button>
        </div>
      </div>
      <div class="card__body card__body--flush" data-el="body">${bodyHTML()}</div>
    </section>`;
    const q = host.querySelector('[data-el="q"]');
    if (q && st.query) {
      q.focus();
      q.setSelectionRange(q.value.length, q.value.length);
    }
  }

  function refreshBody() {
    const body = host.querySelector('[data-el="body"]');
    if (body) body.innerHTML = bodyHTML();
  }

  host.addEventListener('click', (ev) => {
    const act = ev.target.closest('[data-act]');
    if (!act) return;
    if (act.getAttribute('data-act') === 'reload') load();
    if (act.getAttribute('data-act') === 'new') openCreate();
  });

  host.addEventListener('input', (ev) => {
    const el = ev.target;
    if (el && el.getAttribute('data-el') === 'q') {
      st.query = el.value;
      refreshBody();
      const q = host.querySelector('[data-el="q"]');
      if (q) {
        q.focus();
        q.setSelectionRange(q.value.length, q.value.length);
      }
    }
  });

  const onSession = (session) => { if (!session) render(); };
  if (remote() && typeof remote().onSession === 'function') remote().onSession(onSession);

  const pulseTimer = setInterval(() => { if (!st.loading && !st.error && host.isConnected) { const p = host.querySelector('.bot-pulse'); if (p) p.outerHTML = pulseHTML(); refreshBody(); } }, 30000);
  const fetchTimer = setInterval(() => { if (!document.hidden && host.isConnected) load(true); }, 300000);
  load();

  return {
    refresh() { load(); },
    unmount() { clearInterval(pulseTimer); clearInterval(fetchTimer); if (host.parentNode) host.parentNode.removeChild(host); }
  };
}

export default mount;
