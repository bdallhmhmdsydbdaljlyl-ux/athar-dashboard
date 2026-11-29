/* لوحة أثر — وحدة «التلاوات» (ES module).
   تعرض تلاوات الشيخ من الكتالوج، وزر مزامنة القناة (نفس /sync_channel) عبر طابور الأوامر.

   البيانات: Supabase عبر window.AtharRemote.
   - الكتالوج: public.dashboard_catalog — صفوف series = 'TL'
   - المزامنة: public.dashboard_commands — إدراج kind='sync_channel' ثم متابعة الحالة
     (pending → claimed → done/failed)، والنتيجة في result = {added, updated, total}

   الاستخدام: import { mount } from './recitations.js'; mount(el, api); */

import { mushafSort, surahNumber, surahName } from './surah-order.js';
import {
  esc, norm, icon, uuid, remote, connectionIssue, stateHTML, errorHTML, loadingHTML,
  injectStyles, fmtDayShort, fmtStamp, fmtAgo, toastOf, arCount
} from './bot-common.js';

const CATALOG = 'dashboard_catalog';
const COMMANDS = 'dashboard_commands';
const SYNC_KIND = 'sync_channel';
const POLL_MS = 3000;
const POLL_LIMIT = 40;   // دقيقتين تقريبًا

export function mount(container, api = {}) {
  if (!container || typeof container.appendChild !== 'function') {
    throw new Error('recitations.mount: container element required');
  }
  injectStyles();
  const toast = toastOf(api);

  const host = document.createElement('div');
  host.className = 'bb-recitations bb-module';
  host.dir = 'rtl';
  container.appendChild(host);

  const st = {
    loading: true,
    error: '',
    rows: [],
    query: '',
    sync: null,        // {id, status, at, result, error}
    polling: 0,
    busy: false,
    lastSync: null,
    loadedAt: ''
  };

  function stopPolling() {
    if (st.polling) {
      clearTimeout(st.polling);
      st.polling = 0;
    }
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
      const [rows, commands] = await Promise.all([
        remote().select(CATALOG, "select=*&series=eq.TL&order=recorded_on.desc&limit=500"),
        remote().select(COMMANDS, `select=*&kind=eq.${SYNC_KIND}&order=created_at.desc&limit=1`).catch(() => [])
      ]);
      st.rows = (Array.isArray(rows) ? rows : []).filter(Boolean);
      st.lastSync = Array.isArray(commands) && commands.length ? commands[0] : null;
      st.loadedAt = new Date().toISOString();
      st.loading = false;
    } catch (err) {
      st.loading = false;
      const status = err && err.status;
      st.error = (status === 404 || /relation|does not exist/i.test(String(err.message)))
        ? `جدول الكتالوج (${CATALOG}) غير موجود في القاعدة بعد. لازم يتعمل عرض/جدول للكتالوج قبل تشغيل الوحدة.`
        : ((err && err.message) || 'تعذّر تحميل التلاوات.');
    }
    render();
  }

  /* ─── مزامنة القناة ─── */

  async function startSync() {
    if (st.busy) return;
    st.busy = true;
    st.sync = { status: 'queued', at: new Date().toISOString() };
    render();
    try {
      const row = {
        kind: SYNC_KIND,
        payload: { source: 'channel' },
        dedupe_key: uuid()
      };
      const inserted = await remote().insert(COMMANDS, row);
      const created = Array.isArray(inserted) ? inserted[0] : inserted;
      if (!created || !created.id) throw new Error('لم يصل رقم الأمر من الخادم.');
      st.sync = { id: created.id, status: created.status || 'pending', at: created.created_at || row.run_at || new Date().toISOString() };
      toast('تم إرسال طلب المزامنة للبوت', 'ok');
      render();
      poll(created.id, 0);
    } catch (err) {
      st.busy = false;
      const status = err && err.status;
      st.sync = {
        status: 'error',
        error: status === 400
          ? 'الخادم مش بيقبل أمر «مزامنة القناة» بعد. محتاج تفعيله في dashboard_commands (قيد kind).'
          : ((err && err.message) || 'تعذّر إرسال طلب المزامنة.')
      };
      render();
    }
  }

  function poll(id, attempt) {
    stopPolling();
    st.polling = setTimeout(async () => {
      try {
        const rows = await remote().select(COMMANDS, `select=*&id=eq.${encodeURIComponent(id)}`);
        const cmd = Array.isArray(rows) ? rows[0] : null;
        if (cmd) {
          st.sync = {
            id,
            status: cmd.status || 'pending',
            at: cmd.created_at || st.sync.at,
            result: cmd.result || null,
            error: cmd.error || ''
          };
          if (cmd.status === 'done') {
            st.busy = false;
            st.lastSync = cmd;
            render();
            toast(syncDoneMessage(cmd.result), 'ok');
            await load();
            return;
          }
          if (cmd.status === 'failed' || cmd.status === 'cancelled') {
            st.busy = false;
            render();
            toast(cmd.error || 'فشلت المزامنة.', 'err');
            return;
          }
        }
        render();
      } catch (err) {
        /* نتجاهل خطأ شبكة عابر ونكمل المحاولة */
      }
      if (attempt + 1 >= POLL_LIMIT) {
        st.busy = false;
        st.sync = Object.assign({}, st.sync, { status: 'timeout' });
        render();
        toast('المزامنة بتاخد وقت أطول من المتوقع. جرّب «تحديث» بعد شوية.', 'warn');
        return;
      }
      poll(id, attempt + 1);
    }, POLL_MS);
  }

  function syncDoneMessage(result) {
    const added = Number(result && (result.added || result.new)) || 0;
    const updated = Number(result && result.updated) || 0;
    const total = Number(result && result.total) || 0;
    if (!added && !updated) return 'المزامنة خلصت: مفيش تسجيلات جديدة.';
    const parts = [];
    if (added) parts.push(`${added} جديد`);
    if (updated) parts.push(`${updated} محدّث`);
    if (total) parts.push(`الإجمالي ${total}`);
    return `المزامنة خلصت: ${parts.join(' · ')}`;
  }

  function syncLabel(sync) {
    if (!sync) return '';
    const map = {
      queued: ['في الانتظار', 'chip--later'],
      pending: ['في الانتظار', 'chip--later'],
      claimed: ['جارٍ التنفيذ', 'chip--doing'],
      done: ['تم', 'chip--done'],
      failed: ['فشل', 'chip--high'],
      cancelled: ['أُلغي', 'chip--later'],
      timeout: ['لم يردّ البوت', 'chip--high'],
      error: ['تعذّر الإرسال', 'chip--high']
    };
    const pair = map[sync.status] || [sync.status, 'chip--later'];
    return `<span class="chip ${pair[1]}">${esc(pair[0])}</span>`;
  }

  /* ─── عرض ─── */

  /* اسم المسجد للعرض: «مسجدالتوحيد» بتظهر «مسجد التوحيد» (نفس تجميع صفحة المساجد). */
  function mosqueName(name) {
    return String(name || '').trim().replace(/^مسجد(?!\s)/, 'مسجد ');
  }

  function visible() {
    const q = norm(st.query);
    const idNum = (x) => Number(String(x.id || '').replace(/\D+/g, '')) || 0;
    const list = st.rows.slice().sort((a, b) => {
      const A = a.sort_no == null ? 999 : a.sort_no, B = b.sort_no == null ? 999 : b.sort_no;
      if (A !== B) return A - B;
      if (A === 999) return mushafSort([a, b])[0] === a ? -1 : 1;
      return idNum(a) - idNum(b);
    });
    if (!q) return list;
    return list.filter((r) => norm(`${r.title} ${mosqueName(r.mosque)} ${r.surah || ''}`).includes(q));
  }

  function rowHTML(r) {
    const url = /^https:\/\//i.test(String(r.url || '')) ? String(r.url) : '';
    return `<li class="bb-row">
      <div class="bb-row__main">
        <p class="bb-row__title">${esc(r.title || 'بدون عنوان')}</p>
        <p class="bb-row__meta">
          ${r.mosque ? `<span>${esc(mosqueName(r.mosque))}</span>` : ''}
          ${r.recorded_on ? `<span class="bb-tag">${esc(fmtDayShort(r.recorded_on))}</span>` : ''}
          ${r.surah ? `<span>· ${esc(r.surah)}</span>` : ''}
        </p>
      </div>
      ${url ? `<div class="bb-row__actions"><a class="icon-btn icon-btn--ghost" href="${esc(url)}" target="_blank" rel="noopener" aria-label="فتح التلاوة في القناة" title="فتح في القناة">${icon('external')}</a></div>` : ''}
    </li>`;
  }

  function syncBarHTML() {
    if (!st.sync) {
      return `<div class="bb-sync">
        <span>آخر مزامنة: ${st.lastSync ? `${esc(fmtStamp(st.lastSync.created_at))} · ${esc(st.lastSync.status === 'done' ? 'ناجحة' : (st.lastSync.status || ''))}` : 'لا يوجد سجل مزامنة'}</span>
      </div>`;
    }
    return `<div class="bb-sync">
      ${syncLabel(st.sync)}
      <span>${st.sync.status === 'done' || st.sync.status === 'failed' ? esc(syncDoneMessage(st.sync.result)) : 'البوت بينفّذ المزامنة…'}</span>
      ${st.sync.error ? `<span style="color:var(--danger)">${esc(st.sync.error)}</span>` : ''}
    </div>`;
  }

  function bodyHTML() {
    if (st.error) return errorHTML(st.error, 'reload');
    if (st.loading) return loadingHTML('جارٍ تحميل التلاوات…');
    const list = visible();
    return `<div class="bb-bar">
        <div class="bb-search">${icon('search')}<input class="input" type="search" data-el="q" value="${esc(st.query)}" placeholder="ابحث في التلاوات…" aria-label="بحث في التلاوات"></div>
        <span class="bb-tag bb-tag--brand">${st.rows.length} تلاوة</span>
      </div>
      ${syncBarHTML()}
      ${list.length
        ? `<ul class="list" style="margin:0;padding:0;list-style:none">${list.map((r, i) => { const sn = (x) => (x.sort_no == null ? surahNumber(x) : x.sort_no); const n = sn(r); const head = (i === 0 || sn(list[i - 1]) !== n) ? `<li class="bb-sep">${n === 999 ? 'غير مصنّف' : n + '. ' + esc(surahName(n))}</li>` : ''; return head + rowHTML(r); }).join('')}</ul>`
        : (st.rows.length
          ? stateHTML({ icon: 'search', title: 'لا نتائج', text: 'جرّب كلمة أخرى.', action: 'clear', actionLabel: 'مسح البحث' })
          : stateHTML({
            icon: 'pulse',
            title: 'لا تلاوات مسجّلة بعد',
            text: 'اضغط «مزامنة القناة» ليجلب البوت تلاوات الشيخ من القناة ويضيفها للكتالوج. لو القناة فيها تلاوات والجدول فاضي، راجع صلاحية القراءة أو إن الأمر sync_channel مسموح.',
            action: 'sync',
            actionLabel: 'مزامنة القناة'
          }))}
      <p class="bb-note">المزامنة بتنفّذ نفس أمر مزامنة القناة في البوت، وبتحتاج البوت شغّال لتنفيذ الأمر.</p>`;
  }

  function render() {
    const sub = st.loading ? 'جارٍ التحميل…' : `${arCount(st.rows.length, 'تلاوة', 'تلاوتان', 'تلاوات')}`;
    const busy = st.busy;
    host.innerHTML = `<section class="card">
      <div class="card__head">
        <h2 class="card__title">${icon('pulse')} التلاوات <span class="card__sub">${esc(sub)}</span></h2>
        <div class="card__tools">
          ${st.loadedAt ? `<span class="tiny muted">تحديث ${esc(fmtAgo(st.loadedAt))}</span>` : ''}
          <button class="btn btn--sm btn--ghost" type="button" data-act="reload">${icon('pulse')} تحديث</button>
          <button class="btn btn--sm btn--primary" type="button" data-act="sync"${busy ? ' disabled aria-busy="true"' : ''}>
            ${icon('download')} ${busy ? 'جارٍ المزامنة…' : 'مزامنة القناة'}
          </button>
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
    const name = act.getAttribute('data-act');
    if (name === 'reload') { load(); return; }
    if (name === 'sync') { startSync(); return; }
    if (name === 'clear') { st.query = ''; refreshBody(); }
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

  const onSession = (session) => { if (!session) { stopPolling(); render(); } };
  if (remote() && typeof remote().onSession === 'function') remote().onSession(onSession);

  load();

  return {
    refresh() { load(); },
    unmount() { stopPolling(); if (host.parentNode) host.parentNode.removeChild(host); }
  };
}

export default mount;
