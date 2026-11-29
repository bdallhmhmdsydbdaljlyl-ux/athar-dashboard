/* لوحة أثر — وحدة «المساجد والبحث» (ES module).
   تعرض كتالوج تسجيلات البوت مجمّعًا حسب المسجد، مع بحث عربي سريع (يتجاهل التشكيل والألف/الياء)
   وفتح قائمة تسجيلات أي مسجد.

   البيانات: Supabase عبر window.AtharRemote.
   المصدر: عرض/جدول public.dashboard_catalog
     (id text, series text, title text, mosque text, recorded_on date, url text, surah text)

   الاستخدام: import { mount } from './mosques.js'; mount(el, api); */

import {
  SERIES, esc, norm, icon, remote, connectionIssue, stateHTML, errorHTML, loadingHTML,
  injectStyles, fmtDayShort, parseDay, fmtAgo, toastOf, arCount
} from './bot-common.js';

const CATALOG = 'dashboard_catalog';

export function mount(container, api = {}) {
  if (!container || typeof container.appendChild !== 'function') {
    throw new Error('mosques.mount: container element required');
  }
  injectStyles();
  const toast = toastOf(api);

  const host = document.createElement('div');
  host.className = 'bb-mosques bb-module';
  host.dir = 'rtl';
  container.appendChild(host);

  const st = {
    loading: true,
    error: '',
    rows: [],
    query: '',
    open: '',        // مفتاح المسجد المفتوح
    loadedAt: '',
    links: {}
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
      const rows = await remote().select(CATALOG, 'select=*&order=recorded_on.desc&limit=2000');
      st.rows = (Array.isArray(rows) ? rows : []).filter((r) => r && (r.mosque || r.title));
      try {
        const ls = await remote().select('mosque_links', 'select=mosque,maps_url&limit=500');
        st.links = {};
        (Array.isArray(ls) ? ls : []).forEach((l) => { st.links[l.mosque] = l.maps_url; });
      } catch (e) { st.links = {}; }
      st.loadedAt = new Date().toISOString();
      st.loading = false;
    } catch (err) {
      st.loading = false;
      st.error = catalogError(err);
    }
    render();
  }

  function catalogError(err) {
    const status = err && err.status;
    if (status === 404 || (err && /relation|does not exist/i.test(String(err.message)))) {
      return `جدول الكتالوج (${CATALOG}) غير موجود في القاعدة بعد. لازم يتعمل عرض/جدول للكتالوج قبل تشغيل الوحدة.`;
    }
    return (err && err.message) || 'تعذّر تحميل كتالوج التسجيلات.';
  }

  /* ─── تجميع حسب المسجد ─── */

  function mosqueKey(name) {
    return norm(name).replace(/\s+/g, '');
  }

  function groups() {
    const map = new Map();
    st.rows.forEach((r) => {
      const raw = String(r.mosque || '').trim().replace(/^مسجد(?!\s)/, 'مسجد ');
      // التسجيلات اللي ملهاش مسجد بتتجمع في مجموعة واحدة بدل ما تختفي من العدّ
      const name = raw || 'بدون مسجد';
      const key = mosqueKey(name);
      if (!map.has(key)) {
        map.set(key, { key, names: new Map(), items: [], series: new Map(), unassigned: !raw });
      }
      const g = map.get(key);
      g.names.set(name, (g.names.get(name) || 0) + 1);
      g.items.push(r);
      const s = String(r.series || 'UN');
      g.series.set(s, (g.series.get(s) || 0) + 1);
    });
    return Array.from(map.values()).map((g) => {
      // الاسم المعروض = الصيغة الأكثر تكرارًا، وعند التساوي الأقصر
      const names = Array.from(g.names.entries()).sort((a, b) => (b[1] - a[1]) || (a[0].length - b[0].length));
      const topSeries = Array.from(g.series.entries()).sort((a, b) => b[1] - a[1]);
      return {
        key: g.key,
        unassigned: !!g.unassigned,
        name: names[0] ? names[0][0] : '',
        aliases: names.length - 1,
        count: g.items.length,
        series: topSeries,
        items: g.items.slice().sort((a, b) => String(b.recorded_on || '').localeCompare(String(a.recorded_on || '')))
      };
    }).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'ar'));
  }

  function filteredGroups() {
    const list = groups();
    const q = norm(st.query);
    if (!q) return list;
    return list.filter((g) => {
      if (norm(g.name).includes(q)) return true;
      return g.items.some((r) => norm(`${r.title} ${r.surah || ''} ${SERIES[r.series] || ''}`).includes(q));
    });
  }

  function matchesIn(group) {
    const q = norm(st.query);
    if (!q || norm(group.name).includes(q)) return group.items;
    return group.items.filter((r) => norm(`${r.title} ${r.surah || ''} ${SERIES[r.series] || ''}`).includes(q));
  }

  /* ─── عرض ─── */

  function recordingRow(r) {
    const url = /^https:\/\//i.test(String(r.url || '')) ? String(r.url) : '';
    return `<div class="bb-row">
      <div class="bb-row__main">
        <p class="bb-row__title">${esc(r.title || 'بدون عنوان')}</p>
        <p class="bb-row__meta">
          <span class="chip chip--brand">${esc(SERIES[r.series] || r.series || 'تسجيل')}</span>
          ${r.recorded_on ? `<span>${esc(fmtDayShort(r.recorded_on))}</span>` : ''}
          ${r.surah ? `<span>· ${esc(r.surah)}</span>` : ''}
        </p>
      </div>
      ${url ? `<div class="bb-row__actions"><a class="icon-btn icon-btn--ghost" href="${esc(url)}" target="_blank" rel="noopener" aria-label="فتح التسجيل في القناة" title="فتح في القناة">${icon('external')}</a></div>` : ''}
    </div>`;
  }

  function mosqueHTML(g) {
    const expanded = st.open === g.key;
    const items = matchesIn(g);
    return `<div class="bb-mosque-block">
      <button class="bb-mosque" type="button" data-act="toggle" data-key="${esc(g.key)}" aria-expanded="${expanded}">
        <span class="bb-when" style="inline-size:44px"><b>${g.count}</b><span>تسجيل</span></span>
        <span style="flex:1 1 auto;min-inline-size:0">
          <span class="bb-mosque__name">${esc(g.name)}</span>
          <span class="bb-mosque__count"> · ${g.series.map((s) => `${SERIES[s[0]] || s[0]} ${s[1]}`).slice(0, 3).join(' · ')}${g.aliases ? ' · أسماء مكرّرة مدموجة' : ''}</span>
        </span>
        <span class="bb-chev">${icon('chevron-down')}</span>
      </button>
      ${expanded ? `<div class="bb-sub"><div style="padding:10px 14px;display:flex;gap:8px;flex-wrap:wrap;align-items:center"><span class="tiny muted">رابط الموقع على خرائط جوجل (اختياري)</span><input class="input" type="url" dir="ltr" data-el="maplink" data-name="${esc(g.name)}" value="${esc(st.links[g.name] || '')}" placeholder="https://maps.app.goo.gl/..." style="flex:1 1 220px"><button class="btn btn--sm" type="button" data-act="savemap" data-name="${esc(g.name)}">حفظ</button></div>${items.map(recordingRow).join('')}</div>` : ''}
    </div>`;
  }

  function bodyHTML() {
    if (st.error) return errorHTML(st.error, 'reload');
    if (st.loading) return loadingHTML('جارٍ تحميل كتالوج المساجد…');
    const all = groups();
    if (!all.length) {
      return stateHTML({
        icon: 'database',
        title: 'الكتالوج فاضي',
        text: 'مفيش تسجيلات في الكتالوج. لو البوت عنده تسجيلات، فدي غالبًا صلاحية قراءة ناقصة على dashboard_catalog.',
        action: 'reload',
        actionLabel: 'إعادة المحاولة'
      });
    }
    const list = filteredGroups();
    const total = st.rows.length;
    return `<div class="bb-bar">
        <div class="bb-search">${icon('search')}<input class="input" type="search" data-el="q" value="${esc(st.query)}" placeholder="ابحث باسم المسجد أو عنوان الدرس…" aria-label="بحث في المساجد والتسجيلات"></div>
        <span class="bb-tag">${all.length} مسجد</span>
        <span class="bb-tag bb-tag--brand">${total} تسجيل</span>
      </div>
      ${list.length
        ? list.map(mosqueHTML).join('')
        : stateHTML({ icon: 'search', title: 'لا نتائج', text: 'جرّب اسم مسجد أقصر أو كلمة من عنوان الدرس.', action: 'clear', actionLabel: 'مسح البحث' })}
      <p class="bb-note">البحث يتجاهل التشكيل وصيغ الألف والياء، ويطابق «الصابر» و«الصابرين» كلٌّ على حدة.</p>`;
  }

  function render() {
    const all = groups();
    const sub = st.loading ? 'جارٍ التحميل…' : `${arCount(all.length, 'مسجد', 'مسجدان', 'مساجد')} · ${arCount(st.rows.length, 'تسجيل', 'تسجيلان', 'تسجيلات')}`;
    host.innerHTML = `<section class="card">
      <div class="card__head">
        <h2 class="card__title">${icon('grid')} المساجد والبحث <span class="card__sub">${esc(sub)}</span></h2>
        <div class="card__tools">
          ${st.loadedAt ? `<span class="tiny muted">تحديث ${esc(fmtAgo(st.loadedAt))}</span>` : ''}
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
    const name = act.getAttribute('data-act');
    if (name === 'reload') { load(); return; }
    if (name === 'clear') { st.query = ''; refreshBody(); return; }
    if (name === 'savemap') {
      const nm0 = act.getAttribute('data-name');
      const inp = [...host.querySelectorAll('[data-el="maplink"]')].find((x) => x.getAttribute('data-name') === nm0);
      const v = inp ? inp.value.trim() : '';
      const done = (msg) => { try { toast(msg); } catch (e) { alert(msg); } };
      (async () => {
        try {
          if (!v) {
            await remote().remove('mosque_links', 'mosque=eq.' + encodeURIComponent(nm0));
            delete st.links[nm0]; done('اتشال الرابط'); return;
          }
          if (!/^https:\/\/(www\.google\.[a-z.]+\/maps|maps\.app\.goo\.gl|goo\.gl\/maps|maps\.google\.[a-z.]+)/i.test(v)) { done('لازم رابط خرائط جوجل (https)'); return; }
          if (st.links[nm0]) await remote().update('mosque_links', 'mosque=eq.' + encodeURIComponent(nm0), { maps_url: v });
          else await remote().insert('mosque_links', { mosque: nm0, maps_url: v });
          st.links[nm0] = v; done('اتحفظ');
        } catch (e) { done('تعذّر الحفظ'); }
      })();
      return;
    }
    if (name === 'toggle') {
      const key = act.getAttribute('data-key');
      st.open = st.open === key ? '' : key;
      refreshBody();
    }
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
    unmount() { if (host.parentNode) host.parentNode.removeChild(host); }
  };
}

export default mount;
