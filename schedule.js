/* لوحة أثر — وحدة «جدول الشيخ» (ES module).
   تعرض جدول الخطب والدروس كما يخدمه البوت من صف schedule (id=1)، وتسمح بالإضافة والتعديل
   والحذف وتحرير النص الخام بصيغة البوت نفسها: النوع | DD/MM | المسجد | العنوان.

   البيانات: Supabase عبر window.AtharRemote (نفس طبقة Ahmed).
   جدول: public.schedule — صف واحد id=1 — {month, raw, entries:[{date,kind,mosque,title}], updated_at}

   الاستخدام: import { mount } from './schedule.js'; mount(el, api);
   api = { getState(), setState(fn), toast(msg,type), confirm(msg)->Promise<bool> } (نستخدم toast/confirm فقط). */

import {
  MONTHS, esc, norm, icon, remote, connectionIssue, stateHTML, errorHTML, loadingHTML,
  injectStyles, fmtDay, parseDay, dayKey, parseFlexibleDate, toastOf, confirmOf,
  openDialog, closeDialog, arCount
} from './bot-common.js';

const TABLE = 'schedule';
const ROW_ID = 1;
const KINDS = ['خطبة', 'درس', 'محاضرة', 'لقاء'];
const WD = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

export function mount(container, api = {}) {
  if (!container || typeof container.appendChild !== 'function') {
    throw new Error('schedule.mount: container element required');
  }
  injectStyles();

  const toast = toastOf(api);
  const askConfirm = confirmOf(api);

  const host = document.createElement('div');
  host.className = 'bb-schedule bb-module';
  host.dir = 'rtl';
  container.appendChild(host);

  const st = {
    loading: true,
    error: '',
    entries: [],
    raw: '',
    month: '',
    updatedAt: '',
    view: null,       // {y, m}
    query: '',
    dialog: null
  };

  /* ─────────────── تحميل ─────────────── */

  function monthOfToday() {
    const d = new Date();
    return { y: d.getFullYear(), m: d.getMonth() };
  }

  function pickInitialMonth(entries) {
    const current = monthOfToday();
    const hasCurrent = entries.some((e) => {
      const d = parseDay(e.date);
      return d && d.getFullYear() === current.y && d.getMonth() === current.m;
    });
    if (!entries.length) return current;
    const todayKey = dayKey(new Date());
    const upcoming = entries.map((e) => String(e.date || '')).filter((d) => d >= todayKey).sort()[0];
    // يفتح على شهر أقرب موعد جاي (مش شهر فات كل مواعيده)؛ لو مفيش جاي: الشهر الحالي لو فيه مواعيد.
    if (upcoming) {
      const u = parseDay(upcoming);
      if (u) return { y: u.getFullYear(), m: u.getMonth() };
    }
    if (hasCurrent) return current;
    const anyDate = upcoming || entries.map((e) => String(e.date || '')).sort().pop();
    const d = parseDay(anyDate);
    return d ? { y: d.getFullYear(), m: d.getMonth() } : current;
  }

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
      const entries = row && Array.isArray(row.entries) ? row.entries.filter((e) => e && e.date) : [];
      st.entries = entries.map((e) => ({
        date: String(e.date),
        kind: String(e.kind || 'خطبة'),
        mosque: String(e.mosque || ''),
        title: String(e.title || '')
      }));
      st.raw = row && typeof row.raw === 'string' ? row.raw : '';
      st.month = row && typeof row.month === 'string' ? row.month : '';
      st.updatedAt = (row && (row.updated_at || row.updatedAt)) || '';
      if (!st.view) st.view = pickInitialMonth(st.entries);
      st.loading = false;
    } catch (err) {
      st.loading = false;
      st.error = err && err.message ? err.message : 'تعذّر تحميل جدول الشيخ.';
    }
    render();
  }

  async function persist(entries, rawText) {
    const R = remote();
    const sorted = entries.slice().sort((a, b) => String(a.date).localeCompare(String(b.date)));
    const last = sorted.length ? parseDay(sorted[sorted.length - 1].date) : null;
    const payload = {
      month: last ? `${MONTHS[last.getMonth()]} ${last.getFullYear()}` : st.month,
      raw: typeof rawText === 'string' ? rawText : st.raw,
      entries: sorted,
      updated_at: new Date().toISOString()
    };
    const guard = st.updatedAt ? `&updated_at=eq.${encodeURIComponent(st.updatedAt)}` : '';
    const updated = await R.update(TABLE, `id=eq.${ROW_ID}${guard}`, payload);
    if (!Array.isArray(updated) || updated.length === 0) {
      const exists = await R.select(TABLE, `select=id&id=eq.${ROW_ID}`).catch(() => []);
      if (Array.isArray(exists) && exists.length) {
        throw new Error('الجدول اتعدّل من مكان تاني (البوت أو جهاز آخر) بعد ما فتحته. حدّث الصفحة وراجع التعديلات قبل ما تحفظ.');
      }
      await R.insert(TABLE, Object.assign({ id: ROW_ID }, payload));
    }
    st.entries = sorted;
    st.raw = payload.raw;
    st.month = payload.month;
    st.updatedAt = payload.updated_at;
  }

  /* ─────────────── عرض ─────────────── */

  function visibleEntries() {
    if (!st.view) return [];
    const prefix = `${st.view.y}-${String(st.view.m + 1).padStart(2, '0')}-`;
    const q = norm(st.query);
    return st.entries
      .filter((e) => String(e.date).startsWith(prefix))
      .filter((e) => !q || norm(`${e.mosque} ${e.title} ${e.kind}`).includes(q))
      .sort((a, b) => String(a.date).localeCompare(String(b.date)));
  }

  function monthCounts(list) {
    let khutba = 0;
    let lesson = 0;
    list.forEach((e) => {
      if (norm(e.kind).includes('خطب')) khutba += 1;
      else lesson += 1;
    });
    return { khutba, lesson };
  }

  function nextEntry() {
    const todayKey = dayKey(new Date());
    return st.entries
      .filter((e) => String(e.date) >= todayKey)
      .sort((a, b) => String(a.date).localeCompare(String(b.date)))[0] || null;
  }

  function rowHTML(e) {
    const d = parseDay(e.date);
    const friday = d && d.getDay() === 5;
    const past = String(e.date) < dayKey(new Date());
    const isKhutba = norm(e.kind).includes('خطب');
    return `<li class="bb-row" data-date="${esc(e.date)}" data-kind="${esc(e.kind)}" data-mosque="${esc(e.mosque)}" data-title="${esc(e.title)}">
      <div class="bb-when${friday ? ' is-friday' : ''}">
        <b>${d ? d.getDate() : '—'}</b><span>${d ? MONTHS[d.getMonth()] : ''}</span><span>${d ? WD[d.getDay()] : ''}</span>
      </div>
      <div class="bb-row__main">
        <p class="bb-row__title">${esc(e.mosque || 'بدون مسجد')}</p>
        <p class="bb-row__meta">
          <span class="chip ${isKhutba ? 'chip--gold' : 'chip--brand'}">${esc(e.kind)}</span>
          ${e.title ? `<span>«${esc(e.title)}»</span>` : ''}
          ${past ? '<span class="bb-tag">مضى</span>' : ''}
        </p>
      </div>
      <div class="bb-row__actions">
        <button class="icon-btn icon-btn--ghost" type="button" data-act="edit" aria-label="تعديل الموعد" title="تعديل">${icon('pencil')}</button>
        <button class="icon-btn icon-btn--ghost" type="button" data-act="del" aria-label="حذف الموعد" title="حذف">${icon('trash')}</button>
      </div>
    </li>`;
  }

  function bodyHTML() {
    if (st.error) return errorHTML(st.error, 'reload');
    if (st.loading) return loadingHTML('جارٍ تحميل جدول الشيخ…');
    const list = visibleEntries();
    const counts = monthCounts(list);
    const monthName = st.view ? `${MONTHS[st.view.m]} ${st.view.y}` : '';
    const empty = st.entries.length === 0;

    return `<div class="bb-bar">
        <div class="bb-search">${icon('search')}<input class="input" type="search" data-el="q" value="${esc(st.query)}" placeholder="ابحث في مواعيد الشهر…" aria-label="بحث في المواعيد"></div>
        <span class="bb-tag">${esc(monthName)}</span>
        <span class="bb-tag bb-tag--brand">${arCount(counts.khutba, 'خطبة', 'خطبتان', 'خطب')}</span>
        <span class="bb-tag">${arCount(counts.lesson, 'درس', 'درسان', 'دروس')}</span>
      </div>
      ${empty
        ? stateHTML({
          icon: 'calendar',
          title: 'الجدول فاضي',
          text: 'مفيش مواعيد مسجّلة. ابدأ بإضافة أول موعد أو الصق الجدول من «تحرير النص». لو البوت بيرد بجدول والشاشة فاضية، فالصف id=1 مش مقروء (صلاحية).',
          action: 'new',
          actionLabel: 'إضافة موعد'
        })
        : (list.length
          ? `<ul class="list" style="margin:0;padding:0;list-style:none">${list.map(rowHTML).join('')}</ul>`
          : stateHTML({ icon: 'search', title: 'لا مواعيد مطابقة', text: 'جرّب كلمة أخرى أو شهرًا مختلفًا.', action: 'clear', actionLabel: 'مسح البحث' }))}
      <p class="bb-note">${st.updatedAt ? `آخر تحديث: ${esc(fmtDay(st.updatedAt.slice(0, 10)))} · ` : ''}التعديل هنا يظهر في ردود البوت لما حد يسأل عن الجدول خلال ثواني.</p>`;
  }

  function render() {
    const next = nextEntry();
    const sub = next
      ? `الموعد الجاي: ${fmtDay(next.date)} — ${next.mosque}`
      : 'خطب ودروس الشيخ';
    const viewName = st.view ? `${MONTHS[st.view.m]} ${st.view.y}` : '';

    host.innerHTML = `<section class="card">
      <div class="card__head">
        <h2 class="card__title">${icon('calendar')} جدول الشيخ <span class="card__sub">${esc(sub)}</span></h2>
        <div class="card__tools">
          <button class="btn btn--sm btn--ghost" type="button" data-act="prev" aria-label="الشهر السابق" title="الشهر السابق"><span style="display:inline-block;transform:rotate(180deg)">${icon('chevron-start')}</span></button>
          <span class="bb-tag" aria-live="polite">${esc(viewName)}</span>
          <button class="btn btn--sm btn--ghost" type="button" data-act="next" aria-label="الشهر التالي" title="الشهر التالي">${icon('chevron-start')}</button>
          <button class="btn btn--sm btn--ghost" type="button" data-act="raw">${icon('pencil')} تحرير النص</button>
          <button class="btn btn--sm btn--primary" type="button" data-act="new">${icon('plus')} موعد</button>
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

  /* ─────────────── حوارات ─────────────── */

  function knownMosques() {
    const seen = new Map();
    st.entries.forEach((e) => {
      if (e.mosque && !seen.has(e.mosque)) seen.set(e.mosque, true);
    });
    return Array.from(seen.keys());
  }

  function openEntryDialog(entry) {
    const editing = Boolean(entry);
    const listId = 'sch-mosques';
    const dlg = openDialog(host, `<form method="dialog" novalidate>
      <div class="modal__head">
        <div>
          <h2 class="modal__title">${editing ? 'تعديل الموعد' : 'موعد جديد'}</h2>
          <p class="modal__sub">خطبة أو درس أو محاضرة للشيخ.</p>
        </div>
        <button class="icon-btn icon-btn--ghost modal__close" type="button" data-act="close" aria-label="إغلاق">${icon('close')}</button>
      </div>
      <div class="modal__body">
        <div class="form-grid">
          <div class="field">
            <label class="field__label" for="sch-kind">النوع</label>
            <select class="select" id="sch-kind" name="kind">
              ${KINDS.map((k) => `<option value="${k}"${entry && entry.kind === k ? ' selected' : ''}>${k}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label class="field__label" for="sch-date">التاريخ <span class="req">*</span></label>
            <input class="input" id="sch-date" name="date" type="date" required value="${entry ? esc(entry.date) : ''}">
          </div>
        </div>
        <div class="field">
          <label class="field__label" for="sch-mosque">المسجد <span class="req">*</span></label>
          <input class="input" id="sch-mosque" name="mosque" type="text" required list="${listId}" autocomplete="off"
            value="${entry ? esc(entry.mosque) : ''}" placeholder="مثال: مسجد التوحيد">
          <datalist id="${listId}">${knownMosques().map((m) => `<option value="${esc(m)}"></option>`).join('')}</datalist>
        </div>
        <div class="field">
          <label class="field__label" for="sch-title">العنوان (اختياري)</label>
          <input class="input" id="sch-title" name="title" type="text" value="${entry ? esc(entry.title) : ''}" placeholder="مثال: الصبر والثبات">
        </div>
        <p class="error-text" data-el="err" hidden></p>
      </div>
      <div class="modal__foot">
        <span class="spacer"></span>
        <button class="btn btn--ghost" type="button" data-act="close">إلغاء</button>
        <button class="btn btn--primary" type="submit">${editing ? 'حفظ التعديل' : 'إضافة الموعد'}</button>
      </div>
    </form>`);
    st.dialog = dlg;

    const form = dlg.querySelector('form');
    const err = dlg.querySelector('[data-el="err"]');
    dlg.addEventListener('click', (ev) => {
      if (ev.target.closest('[data-act="close"]')) closeDialog(dlg);
    });
    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const data = new FormData(form);
      const date = String(data.get('date') || '');
      const mosque = String(data.get('mosque') || '').trim();
      if (!parseDay(date)) {
        err.textContent = 'اختر تاريخ الموعد.';
        err.hidden = false;
        return;
      }
      if (!mosque) {
        err.textContent = 'اكتب اسم المسجد.';
        err.hidden = false;
        return;
      }
      const next = {
        date,
        kind: String(data.get('kind') || 'خطبة'),
        mosque,
        title: String(data.get('title') || '').trim()
      };
      const entries = st.entries.slice();
      if (editing) {
        const idx = entries.findIndex((e) => e.date === entry.date && e.mosque === entry.mosque && e.kind === entry.kind && e.title === entry.title);
        if (idx >= 0) entries[idx] = next;
        else entries.push(next);
      } else {
        entries.push(next);
      }
      try {
        await persist(entries, buildRawText(entries));
        closeDialog(dlg);
        st.dialog = null;
        const d = parseDay(date);
        if (d) st.view = { y: d.getFullYear(), m: d.getMonth() };
        render();
        toast(editing ? 'تم تعديل الموعد' : 'تمت إضافة الموعد', 'ok');
      } catch (error) {
        err.textContent = error && error.message ? error.message : 'تعذّر الحفظ.';
        err.hidden = false;
      }
    });
  }

  function buildRawText(entries) {
    return entries
      .slice()
      .sort((a, b) => String(a.date).localeCompare(String(b.date)))
      .map((e) => {
        const d = parseDay(e.date);
        const dm = d ? `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}` : e.date;
        return `${e.kind} | ${dm} | ${e.mosque}${e.title ? ` | ${e.title}` : ''}`;
      })
      .join('\n');
  }

  function parseRawText(text) {
    const year = new Date().getFullYear();
    const entries = [];
    const errors = [];
    String(text || '').split('\n').forEach((line, i) => {
      const raw = line.trim();
      if (!raw) return;
      const parts = raw.split('|').map((p) => p.trim());
      if (parts.length < 3) {
        errors.push(`سطر ${i + 1}: محتاج 3 خانات على الأقل (النوع | التاريخ | المسجد).`);
        return;
      }
      const date = parseFlexibleDate(parts[1], year);
      if (!date) {
        errors.push(`سطر ${i + 1}: التاريخ «${parts[1]}» مش واضح — اكتبه زي 27/11 أو 2026-11-27.`);
        return;
      }
      if (!parts[2]) {
        errors.push(`سطر ${i + 1}: خانة المسجد فاضية.`);
        return;
      }
      entries.push({
        date,
        kind: parts[0] || 'خطبة',
        mosque: parts[2],
        title: parts.slice(3).filter(Boolean).join(' | ')
      });
    });
    return { entries, errors };
  }

  function openRawDialog() {
    const text = st.raw || buildRawText(st.entries);
    const dlg = openDialog(host, `<form method="dialog" novalidate>
      <div class="modal__head">
        <div>
          <h2 class="modal__title">تحرير نص الجدول</h2>
          <p class="modal__sub">نفس صيغة البوت: النوع | التاريخ | المسجد | العنوان</p>
        </div>
        <button class="icon-btn icon-btn--ghost modal__close" type="button" data-act="close" aria-label="إغلاق">${icon('close')}</button>
      </div>
      <div class="modal__body">
        <div class="field">
          <label class="field__label" for="sch-raw">الجدول</label>
          <textarea class="textarea" id="sch-raw" name="raw" rows="10" spellcheck="false" dir="rtl" style="font-family:ui-monospace,Menlo,Consolas,monospace;min-block-size:220px">${esc(text)}</textarea>
          <p class="field__hint">سطر لكل موعد. التاريخ يقبل 27/11 أو 27/11/2026 أو 2026-11-27. العنوان اختياري.</p>
        </div>
        <p class="error-text" data-el="err" hidden></p>
      </div>
      <div class="modal__foot">
        <span class="spacer"></span>
        <button class="btn btn--ghost" type="button" data-act="close">إلغاء</button>
        <button class="btn btn--primary" type="submit">حفظ الجدول</button>
      </div>
    </form>`);
    st.dialog = dlg;

    const form = dlg.querySelector('form');
    const err = dlg.querySelector('[data-el="err"]');
    dlg.addEventListener('click', (ev) => {
      if (ev.target.closest('[data-act="close"]')) closeDialog(dlg);
    });
    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const text = String(new FormData(form).get('raw') || '');
      const parsed = parseRawText(text);
      if (parsed.errors.length) {
        err.innerHTML = parsed.errors.map((m) => `<span style="display:block">• ${esc(m)}</span>`).join('');
        err.hidden = false;
        return;
      }
      if (!parsed.entries.length) {
        err.textContent = 'الجدول فاضي — مفيش مواعيد للحفظ.';
        err.hidden = false;
        return;
      }
      try {
        await persist(parsed.entries, text);
        closeDialog(dlg);
        st.dialog = null;
        st.view = pickInitialMonth(st.entries);
        render();
        toast('تم حفظ الجدول', 'ok');
      } catch (error) {
        err.textContent = error && error.message ? error.message : 'تعذّر الحفظ.';
        err.hidden = false;
      }
    });
  }

  /* ─────────────── أحداث ─────────────── */

  async function removeEntry(row) {
    const entry = {
      date: row.dataset.date,
      kind: row.dataset.kind,
      mosque: row.dataset.mosque,
      title: row.dataset.title
    };
    const ok = await askConfirm(`حذف «${entry.kind}» ${entry.mosque} — ${fmtDay(entry.date)}؟`);
    if (!ok) return;
    const entries = st.entries.filter((e) => !(e.date === entry.date && e.kind === entry.kind && e.mosque === entry.mosque && e.title === entry.title));
    try {
      await persist(entries, buildRawText(entries));
      render();
      toast('تم حذف الموعد', 'ok');
    } catch (error) {
      toast(error && error.message ? error.message : 'تعذّر الحذف.', 'err');
    }
  }

  host.addEventListener('click', (ev) => {
    const act = ev.target.closest('[data-act]');
    if (!act) return;
    const name = act.getAttribute('data-act');
    if (name === 'reload') { load(); return; }
    if (name === 'prev' || name === 'next') {
      const step = name === 'prev' ? -1 : 1;
      const base = st.view || monthOfToday();
      const d = new Date(base.y, base.m + step, 1);
      st.view = { y: d.getFullYear(), m: d.getMonth() };
      render();
      return;
    }
    if (name === 'new') { openEntryDialog(null); return; }
    if (name === 'raw') { openRawDialog(); return; }
    if (name === 'clear') { st.query = ''; refreshBody(); return; }
    const row = act.closest('.bb-row');
    if (name === 'edit' && row) {
      openEntryDialog({
        date: row.dataset.date,
        kind: row.dataset.kind,
        mosque: row.dataset.mosque,
        title: row.dataset.title
      });
      return;
    }
    if (name === 'del' && row) removeEntry(row);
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
