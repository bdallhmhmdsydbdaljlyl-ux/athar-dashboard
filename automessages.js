/* لوحة أثر — وحدة «الرسائل التلقائية» (ES module).
   تدير نفس ما يديره /auto في بوت الأدمن: الرسائل الجاهزة (تشغيل/إيقاف) والرسائل المخصصة
   (نص + نوع + وقت + وجهة)، وتُخزَّن في صف khutba_config رقم 3 — نفس صف البوت.

   البيانات: Supabase عبر window.AtharRemote.
   جدول: public.khutba_config — صف id=3 — data = {items:[...], paused:[...], seq:N}
   شكل الرسالة: {id, text, type: daily|weekly|once, time:"HH:MM", day:0-6 (الإثنين=0),
                date:"YYYY-MM-DD" للمرة الواحدة, dest: channel|bot|both, active:bool, last, done}

   الاستخدام: import { mount } from './automessages.js'; mount(el, api); */

import {
  BOT_DAYS, esc, icon, remote, connectionIssue, stateHTML, errorHTML, loadingHTML,
  injectStyles, fmtStamp, toastOf, confirmOf, openDialog, closeDialog
} from './bot-common.js';

const TABLE = 'khutba_config';
const ROW_ID = 3;

const TYPE_LABEL = { daily: 'يوميًا', weekly: 'أسبوعي', once: 'مرة واحدة' };
const DEST_LABEL = { channel: 'القناة', bot: 'المستخدمين في البوت', both: 'القناة والمستخدمين' };

// الرسائل الجاهزة داخل البوت (auto_messages.py) — نص ثابت، والتشغيل/الإيقاف من هنا.
const BUILTINS = [
  {
    id: 'khutba_channel',
    title: 'منشور الخطبة في القناة',
    when: 'كل خميس 5 م',
    note: 'بينزل في القناة. نصه بيتجهّز لوحده من جدول الخطب (المسجد والتاريخ).'
  },
  {
    id: 'khutba_users',
    title: 'رسالة الخطبة للمستخدمين',
    when: 'كل جمعة 8 ص',
    note: 'بتوصل للمستخدمين اللي مش مشتركين في التذكيرات. نصها بيتجهّز لوحده.'
  },
  {
    id: 'friday_sunan',
    title: 'سنن الجمعة',
    when: 'كل خميس 7 م',
    note: 'بتنزل في القناة وبتتبعت للمستخدمين. نصها وصورتها ثابتين.'
  }
];

function hourLabel(hhmm) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || ''));
  if (!m) return String(hhmm || '—');
  const h = Number(m[1]);
  const suffix = h < 12 ? 'ص' : 'م';
  return `${h % 12 || 12}:${m[2]} ${suffix}`;
}

function whenLabel(item) {
  if (item.type === 'weekly') return `${BOT_DAYS[Number(item.day) || 0]} · ${hourLabel(item.time)}`;
  if (item.type === 'once') return `${item.date || '—'} · ${hourLabel(item.time)}`;
  return `كل يوم · ${hourLabel(item.time)}`;
}

export function mount(container, api = {}) {
  if (!container || typeof container.appendChild !== 'function') {
    throw new Error('automessages.mount: container element required');
  }
  injectStyles();
  const toast = toastOf(api);
  const askConfirm = confirmOf(api);

  const host = document.createElement('div');
  host.className = 'bb-automessages bb-module';
  host.dir = 'rtl';
  container.appendChild(host);

  const st = {
    loading: true,
    error: '',
    data: { items: [], paused: [], seq: 0 },
    exists: false,
    busy: false,
    dialog: null,
    loadedAt: ''
  };

  async function load() {
    st.loading = true;
    st.error = '';
    render();
    const issue = connectionIssue();
    if (issue) {
      st.loading = false;
      st.error = issue;
      render();
      return;
    }
    try {
      const rows = await remote().select(TABLE, `select=*&id=eq.${ROW_ID}`);
      const row = Array.isArray(rows) ? rows[0] : rows;
      st.exists = Boolean(row);
      const data = row && row.data && typeof row.data === 'object' ? row.data : {};
      st.data = {
        items: Array.isArray(data.items) ? data.items.filter((i) => i && i.id) : [],
        paused: Array.isArray(data.paused) ? data.paused.map(String) : [],
        seq: Number(data.seq) || 0
      };
      st.rawData = data;
      st.updatedAt = (row && row.updated_at) || '';
      st.loadedAt = new Date().toISOString();
      st.loading = false;
    } catch (err) {
      st.loading = false;
      const status = err && err.status;
      st.error = (status === 404 || /relation|does not exist/i.test(String(err.message)))
        ? `جدول ${TABLE} غير متاح للوحة. محتاج صلاحية select/update للمستخدم المسجّل على الصف id=3.`
        : ((err && err.message) || 'تعذّر تحميل الرسائل التلقائية.');
    }
    render();
  }

  async function persist(nextData) {
    /* نحافظ على أي مفاتيح تانية كتبها البوت في data (مش بنمسحها)، ونرفض الكتابة لو الصف اتغيّر بعد التحميل. */
    const merged = Object.assign({}, st.rawData || {}, nextData);
    const payload = { data: merged, updated_at: new Date().toISOString() };
    const guard = st.updatedAt ? `&updated_at=eq.${encodeURIComponent(st.updatedAt)}` : '';
    const updated = await remote().update(TABLE, `id=eq.${ROW_ID}${guard}`, payload);
    if (!Array.isArray(updated) || updated.length === 0) {
      const exists = await remote().select(TABLE, `select=id&id=eq.${ROW_ID}`).catch(() => []);
      if (Array.isArray(exists) && exists.length) {
        throw new Error('الرسائل اتعدّلت من مكان تاني بعد ما فتحت الصفحة. حدّث الصفحة وجرّب تاني.');
      }
      await remote().insert(TABLE, Object.assign({ id: ROW_ID }, payload));
    }
    st.rawData = merged;
    st.updatedAt = payload.updated_at;
    st.data = nextData;
    st.exists = true;
  }

  function snapshot() {
    return {
      items: st.data.items.map((i) => Object.assign({}, i)),
      paused: st.data.paused.slice(),
      seq: st.data.seq
    };
  }

  async function toggleBuiltin(id) {
    if (st.busy) return;
    const next = snapshot();
    const paused = next.paused.includes(id);
    next.paused = paused ? next.paused.filter((x) => x !== id) : next.paused.concat(id);
    st.busy = true;
    try {
      await persist(next);
      render();
      toast(paused ? 'تم تشغيل الرسالة الجاهزة' : 'تم إيقاف الرسالة الجاهزة', 'ok');
    } catch (err) {
      toast((err && err.message) || 'تعذّر الحفظ.', 'err');
    } finally {
      st.busy = false;
    }
  }

  async function toggleItem(id) {
    if (st.busy) return;
    const next = snapshot();
    const item = next.items.find((i) => i.id === id);
    if (!item) return;
    item.active = !item.active;
    st.busy = true;
    try {
      await persist(next);
      render();
      toast(item.active ? 'تم تشغيل الرسالة' : 'تم إيقاف الرسالة', 'ok');
    } catch (err) {
      toast((err && err.message) || 'تعذّر الحفظ.', 'err');
    } finally {
      st.busy = false;
    }
  }

  async function removeItem(id) {
    const item = st.data.items.find((i) => i.id === id);
    if (!item) return;
    const ok = await askConfirm(`حذف الرسالة «${String(item.text || '').slice(0, 40)}…»؟`);
    if (!ok) return;
    const next = snapshot();
    next.items = next.items.filter((i) => i.id !== id);
    try {
      await persist(next);
      render();
      toast('تم حذف الرسالة', 'ok');
    } catch (err) {
      toast((err && err.message) || 'تعذّر الحذف.', 'err');
    }
  }

  /* ─── حوار الرسالة ─── */

  function openItemDialog(item) {
    const editing = Boolean(item);
    const dlg = openDialog(host, `<form method="dialog" novalidate>
      <div class="modal__head">
        <div>
          <h2 class="modal__title">${editing ? 'تعديل رسالة' : 'رسالة مخصصة جديدة'}</h2>
          <p class="modal__sub">البوت بيبعتها في الوقت المحدد بالضبط.</p>
        </div>
        <button class="icon-btn icon-btn--ghost modal__close" type="button" data-act="close" aria-label="إغلاق">${icon('close')}</button>
      </div>
      <div class="modal__body">
        <div class="field">
          <label class="field__label" for="am-text">نص الرسالة <span class="req">*</span></label>
          <textarea class="textarea" id="am-text" name="text" rows="4" maxlength="3500" required placeholder="اكتب نص الرسالة…">${esc(item ? item.text : '')}</textarea>
        </div>
        <div class="form-grid">
          <div class="field">
            <label class="field__label" for="am-type">النوع</label>
            <select class="select" id="am-type" name="type">
              <option value="daily"${!item || item.type === 'daily' ? ' selected' : ''}>يوميًا</option>
              <option value="weekly"${item && item.type === 'weekly' ? ' selected' : ''}>أسبوعي</option>
              <option value="once"${item && item.type === 'once' ? ' selected' : ''}>مرة واحدة</option>
            </select>
          </div>
          <div class="field">
            <label class="field__label" for="am-time">الوقت</label>
            <input class="input" id="am-time" name="time" type="time" value="${esc(item && item.time ? item.time : '09:00')}">
          </div>
        </div>
        <div class="form-grid" data-el="weekly-row"${item && item.type === 'weekly' ? '' : ' hidden'}>
          <div class="field">
            <label class="field__label" for="am-day">اليوم</label>
            <select class="select" id="am-day" name="day">
              ${BOT_DAYS.map((d, i) => `<option value="${i}"${item && Number(item.day) === i ? ' selected' : ''}>${d}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="form-grid" data-el="once-row"${item && item.type === 'once' ? '' : ' hidden'}>
          <div class="field">
            <label class="field__label" for="am-date">التاريخ</label>
            <input class="input" id="am-date" name="date" type="date" value="${esc(item && item.date ? item.date : '')}">
          </div>
        </div>
        <div class="field">
          <label class="field__label" for="am-dest">الوجهة</label>
          <select class="select" id="am-dest" name="dest">
            <option value="channel"${item && item.dest === 'channel' ? ' selected' : ''}>القناة</option>
            <option value="bot"${item && item.dest === 'bot' ? ' selected' : ''}>المستخدمين في البوت</option>
            <option value="both"${!item || item.dest === 'both' ? ' selected' : ''}>القناة والمستخدمين</option>
          </select>
        </div>
        <p class="error-text" data-el="err" hidden></p>
      </div>
      <div class="modal__foot">
        <span class="spacer"></span>
        <button class="btn btn--ghost" type="button" data-act="close">إلغاء</button>
        <button class="btn btn--primary" type="submit">${editing ? 'حفظ التعديل' : 'إضافة الرسالة'}</button>
      </div>
    </form>`);
    st.dialog = dlg;

    const form = dlg.querySelector('form');
    const err = dlg.querySelector('[data-el="err"]');
    const typeSel = form.querySelector('[name="type"]');
    const syncRows = () => {
      form.querySelector('[data-el="weekly-row"]').hidden = typeSel.value !== 'weekly';
      form.querySelector('[data-el="once-row"]').hidden = typeSel.value !== 'once';
    };
    typeSel.addEventListener('change', syncRows);
    syncRows();

    dlg.addEventListener('click', (ev) => {
      if (ev.target.closest('[data-act="close"]')) closeDialog(dlg);
    });

    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const fd = new FormData(form);
      const text = String(fd.get('text') || '').trim();
      if (!text) {
        err.textContent = 'اكتب نص الرسالة.';
        err.hidden = false;
        return;
      }
      const type = String(fd.get('type') || 'daily');
      const time = String(fd.get('time') || '09:00');
      if (!/^\d{2}:\d{2}$/.test(time)) {
        err.textContent = 'اكتب الوقت بصيغة 24 ساعة (مثال 09:00).';
        err.hidden = false;
        return;
      }
      const next = snapshot();
      const base = editing
        ? Object.assign({}, item)
        : { id: 'a' + (next.seq + 1), active: true, last: '', done: false };
      if (!editing) next.seq += 1;
      base.text = text;
      base.type = type;
      base.time = time;
      base.dest = String(fd.get('dest') || 'both');
      if (type === 'weekly') base.day = Number(fd.get('day') || 0);
      if (type === 'once') {
        const date = String(fd.get('date') || '');
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
          err.textContent = 'اختر تاريخ الإرسال.';
          err.hidden = false;
          return;
        }
        base.date = date;
      }
      if (editing) {
        const idx = next.items.findIndex((i) => i.id === item.id);
        if (idx >= 0) next.items[idx] = base;
        else next.items.push(base);
      } else {
        next.items.push(base);
      }
      try {
        await persist(next);
        closeDialog(dlg);
        st.dialog = null;
        render();
        toast(editing ? 'تم حفظ الرسالة' : 'تمت إضافة الرسالة', 'ok');
      } catch (error) {
        err.textContent = (error && error.message) || 'تعذّر الحفظ.';
        err.hidden = false;
      }
    });
  }

  /* ─── عرض ─── */

  function builtinHTML(b) {
    const paused = st.data.paused.includes(b.id);
    return `<div class="bb-card${paused ? ' is-off' : ''}">
      <div class="bb-card__main">
        <p class="bb-card__title">${esc(b.title)}</p>
        <p class="bb-row__meta" style="margin-block-start:4px">
          <span class="bb-tag bb-tag--gold">${esc(b.when)}</span>
          <span class="bb-tag">${paused ? 'موقوفة' : 'شغّالة'}</span>
        </p>
        <p class="bb-card__text">${esc(b.note)}</p>
      </div>
      <button class="bb-switch" type="button" role="switch" aria-checked="${!paused}" aria-pressed="${!paused}"
        data-act="toggle-builtin" data-id="${esc(b.id)}" aria-label="${paused ? 'تشغيل' : 'إيقاف'} ${esc(b.title)}" title="${paused ? 'تشغيل' : 'إيقاف'}"></button>
    </div>`;
  }

  function itemHTML(item) {
    const on = item.active !== false;
    return `<div class="bb-card${on ? '' : ' is-off'}">
      <div class="bb-card__main">
        <p class="bb-row__meta" style="margin:0 0 4px">
          <span class="chip chip--brand">${esc(TYPE_LABEL[item.type] || item.type)}</span>
          <span class="bb-tag">${esc(whenLabel(item))}</span>
          <span class="bb-tag">${esc(DEST_LABEL[item.dest] || item.dest || '—')}</span>
          ${on ? '' : '<span class="bb-tag">موقوفة</span>'}
        </p>
        <p class="bb-card__text bb-clamp">${esc(item.text)}</p>
        <p class="bb-row__meta" style="margin-block-start:6px">
          ${item.last ? `<span>آخر إرسال: ${esc(fmtStamp(item.last))}</span>` : '<span>لم تُرسل بعد</span>'}
          ${item.done ? '<span class="bb-tag">تم إرسالها (مرة واحدة)</span>' : ''}
        </p>
      </div>
      <div class="bb-row__actions" style="flex-direction:column;gap:6px">
        <button class="bb-switch" type="button" role="switch" aria-checked="${on}" aria-pressed="${on}"
          data-act="toggle-item" data-id="${esc(item.id)}" aria-label="${on ? 'إيقاف' : 'تشغيل'} الرسالة"></button>
        <div style="display:flex;gap:2px">
          <button class="icon-btn icon-btn--ghost" type="button" data-act="edit" data-id="${esc(item.id)}" aria-label="تعديل" title="تعديل">${icon('pencil')}</button>
          <button class="icon-btn icon-btn--ghost" type="button" data-act="del" data-id="${esc(item.id)}" aria-label="حذف" title="حذف">${icon('trash')}</button>
        </div>
      </div>
    </div>`;
  }

  function bodyHTML() {
    if (st.error) return errorHTML(st.error, 'reload');
    if (st.loading) return loadingHTML('جارٍ تحميل الرسائل التلقائية…');
    const items = st.data.items.slice().sort((a, b) => String(a.time || '').localeCompare(String(b.time || '')));
    const active = items.filter((i) => i.active !== false).length;
    const pausedBuiltins = BUILTINS.filter((b) => st.data.paused.includes(b.id)).length;
    return `<div class="bb-stats">
        <div class="bb-stat"><span class="bb-stat__label">رسائل مخصصة</span><span class="bb-stat__value">${items.length}</span></div>
        <div class="bb-stat"><span class="bb-stat__label">مفعّلة</span><span class="bb-stat__value">${active}</span></div>
        <div class="bb-stat"><span class="bb-stat__label">جاهزة موقوفة</span><span class="bb-stat__value">${pausedBuiltins}</span></div>
        <div class="bb-stat bb-stat--gold"><span class="bb-stat__label">آخر تحديث</span><span class="bb-stat__value" style="font-size:var(--fs-sm)">${esc(st.exists && st.loadedAt ? fmtStamp(st.loadedAt) : '—')}</span></div>
      </div>
      ${st.exists ? '' : `<p class="bb-note" style="padding:12px 14px 0;color:var(--text-2)">الصف لسه مش موجود في القاعدة (id=3). ده طبيعي أول مرة: البوت بيقرأ من الصف ده، وأول ما تحفظ أي تغيير هنا هيتكوّن تلقائيًا.</p>`}
      <div style="padding:14px 14px 0">
        <h3 style="margin:0 0 10px;font-size:var(--fs-base)">رسائل جاهزة من البوت</h3>
        ${BUILTINS.map(builtinHTML).join('')}
        <h3 style="margin:18px 0 10px;font-size:var(--fs-base)">رسائل مخصصة</h3>
        ${items.length
          ? items.map(itemHTML).join('')
          : stateHTML({
            icon: 'bell',
            title: 'لا رسائل مخصصة',
            text: 'أضف رسالة يبعتها البوت في وقت محدد، للقناة أو للمستخدمين.',
            action: 'new',
            actionLabel: 'رسالة جديدة'
          })}
      </div>
      <p class="bb-note" style="padding-inline:14px">البوت هو اللي بيبعت الرسائل (هو الأدمن في القناة). التوقيت بتوقيت القاهرة، ونفس الصف اللي بيقرأه /auto.</p>`;
  }

  function render() {
    const count = st.loading ? '' : `${st.data.items.length} رسالة مخصصة`;
    host.innerHTML = `<section class="card">
      <div class="card__head">
        <h2 class="card__title">${icon('bell')} الرسائل التلقائية <span class="card__sub">${esc(count)}</span></h2>
        <div class="card__tools">
          <button class="btn btn--sm btn--ghost" type="button" data-act="reload">${icon('pulse')} تحديث</button>
          <button class="btn btn--sm btn--primary" type="button" data-act="new">${icon('plus')} رسالة جديدة</button>
        </div>
      </div>
      <div class="card__body card__body--flush" data-el="body">${bodyHTML()}</div>
    </section>`;
  }

  host.addEventListener('click', (ev) => {
    const act = ev.target.closest('[data-act]');
    if (!act) return;
    const name = act.getAttribute('data-act');
    const id = act.getAttribute('data-id');
    if (name === 'reload') { load(); return; }
    if (name === 'new') { openItemDialog(null); return; }
    if (name === 'toggle-builtin') { toggleBuiltin(id); return; }
    if (name === 'toggle-item') { toggleItem(id); return; }
    if (name === 'edit') { openItemDialog(st.data.items.find((i) => i.id === id) || null); return; }
    if (name === 'del') { removeItem(id); }
  });

  const onSession = (session) => { if (!session) render(); };
  if (remote() && typeof remote().onSession === 'function') remote().onSession(onSession);

  load();

  return {
    refresh() { load(); },
    unmount() {
      if (st.dialog) closeDialog(st.dialog);
      if (host.parentNode) host.parentNode.removeChild(host);
    }
  };
}

export default mount;
