/* صفحة الإحصائيات الجديدة. تُحمَّل بعد ops.js وتستبدل window.AtharViews.stats.
   مصادر البيانات (قراءة فقط):
     rpc dashboard_stats()        -> الموجود: users_total, events_total, events_today, events_7d, m_join, m_left, m_back, top_commands[{command,count}], publish{}, reminders{}
     rpc dashboard_user_stats()   -> جديد (هاسان): [{user_id, username, first_name, joined_at, last_seen, events_total, events_7d, events_today, top_command, status}]
                                      status: 'active' | 'left'  (وقّف البوت)
   مفيش نصوص رسائل: بس عدّادات وأسماء الأوامر. */
(function () {
  'use strict';
  var R = window.AtharRemote, V = window.AtharViews;
  if (!V || !V.stats) return;
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function icon(n) { return '<svg class="icon icon--sm" aria-hidden="true"><use href="#i-' + n + '"></use></svg>'; }
  var ADMIN = { '7264874455': 'المشرف' };
  function nameOf(u) { var id = String(u.user_id); return ADMIN[id] || (u.username ? '@' + u.username : '') || u.first_name || id; }
  function ago(iso) { if (!iso) return '—'; var m = Math.floor((Date.now() - new Date(iso)) / 60000); return m < 1 ? 'الآن' : m < 60 ? 'منذ ' + m + ' دقيقة' : m < 1440 ? 'منذ ' + Math.floor(m / 60) + ' ساعة' : 'منذ ' + Math.floor(m / 1440) + ' يوم'; }
  function exact(iso) { return iso ? new Intl.DateTimeFormat('ar-EG', { timeZone: 'Africa/Cairo', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date(iso)) : ''; }
  function kpi(label, val, gold) { return '<div class="sv-kpi' + (gold ? ' is-gold' : '') + '"><span>' + esc(label) + '</span><b class="num">' + esc(val) + '</b></div>'; }

  var STYLE = '.sv-kpis{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}' +
    '.sv-kpi{padding:12px 14px;border-radius:16px;background:var(--surface);border:1px solid var(--border)}' +
    '.sv-kpi span{display:block;font-size:var(--fs-xs);color:var(--muted)}.sv-kpi b{display:block;font-size:1.7rem;line-height:1.2;margin-top:2px}' +
    '.sv-kpi.is-gold{background:var(--gold-soft)}' +
    '.sv-h{display:flex;align-items:center;gap:8px;margin:22px 0 10px;font-size:var(--fs-md);font-weight:700}.sv-h .icon{color:var(--brand)}' +
    '.sv-bar{display:grid;grid-template-columns:96px 1fr 38px;align-items:center;gap:10px;margin:7px 0;font-size:var(--fs-sm)}' +
    '.sv-bar i{display:block;height:10px;border-radius:99px;background:var(--surface-3);overflow:hidden}.sv-bar i b{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,var(--brand),var(--gold))}' +
    '.sv-users{display:grid;gap:8px}' +
    '.sv-user{display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center;padding:10px 12px;border-radius:16px;background:var(--surface);border:1px solid var(--border)}' +
    '.sv-av{width:40px;height:40px;border-radius:14px;display:grid;place-items:center;font-weight:700;color:#fff;background:linear-gradient(135deg,var(--brand),#0b4d36)}' +
    '.sv-user.is-admin .sv-av{background:linear-gradient(135deg,#e6c15a,#b98d27);color:#3a2a00}' +
    '.sv-user b{display:block;font-size:var(--fs-sm)}.sv-user small{display:block;color:var(--muted);font-size:var(--fs-2xs);line-height:1.5}' +
    '.sv-num{text-align:center}.sv-num b{font-size:1.15rem}.sv-num small{white-space:nowrap}' +
    '.sv-dot{display:inline-block;width:8px;height:8px;border-radius:50%;margin-inline-end:5px;background:var(--ok,#1a7f4b)}.sv-dot.is-left{background:var(--faint,#999)}.sv-dot.is-hot{box-shadow:0 0 0 3px rgba(26,127,75,.2)}' +
    '.sv-chips{display:flex;flex-wrap:wrap;gap:6px}.sv-sort{display:flex;gap:6px;margin:0 0 10px;overflow-x:auto}.sv-sort button{flex:0 0 auto}' +
    '.sv-note{font-size:var(--fs-2xs);color:var(--muted);margin-top:14px}';

  function usersHTML(users, sort) {
    var list = users.slice();
    if (sort === 'events') list.sort(function (a, b) { return (b.events_total || 0) - (a.events_total || 0); });
    else list.sort(function (a, b) { return String(b.last_seen || '').localeCompare(String(a.last_seen || '')); });
    return list.map(function (u) {
      var id = String(u.user_id), nm = nameOf(u), hot = u.last_seen && Date.now() - new Date(u.last_seen) < 3600000;
      return '<div class="sv-user' + (ADMIN[id] ? ' is-admin' : '') + '"><span class="sv-av">' + esc(ADMIN[id] ? 'م' : nm.replace('@', '').charAt(0).toUpperCase()) + '</span>' +
        '<div><b>' + esc(nm) + (ADMIN[id] ? ' <span class="chip chip--gold">مشرف</span>' : '') + '</b>' +
        '<small><span class="sv-dot' + (u.status === 'left' ? ' is-left' : hot ? ' is-hot' : '') + '"></span>' + (u.status === 'left' ? 'وقّف البوت' : 'آخر نشاط ' + esc(ago(u.last_seen))) + '</small>' +
        '<small class="num">' + esc(exact(u.last_seen)) + (u.top_command ? ' · الأكثر: <bdi dir="ltr">' + esc(u.top_command) + '</bdi>' : '') + '</small></div>' +
        '<div class="sv-num"><b class="num">' + (u.events_total || 0) + '</b><small>حدث · ' + (u.events_7d || 0) + ' آخر 7 أيام</small></div></div>';
    }).join('');
  }

  function body(s, users, sort) {
    var top = s.top_commands || [], max = top.reduce(function (m, x) { return Math.max(m, x.count); }, 1);
    var active = users.filter(function (u) { return u.status !== 'left'; }).length;
    var today = users.filter(function (u) { return u.events_today > 0; }).length;
    var h = '<div class="sv-kpis">' + kpi('المستخدمون', s.users_total) + kpi('نشطون النهارده', today, true) + kpi('أحداث اليوم', s.events_today) + kpi('آخر 7 أيام', s.events_7d) +
      kpi('انضموا (7 أيام)', s.m_join || 0) + kpi('وقّفوا البوت (7 أيام)', s.m_left || 0) + '</div>';
    h += '<h3 class="sv-h">' + icon('users') + ' المستخدمون <span class="tiny muted">(' + active + ' نشط)</span></h3>' +
      '<div class="sv-sort"><button class="btn btn--sm ' + (sort === 'recent' ? 'btn--primary' : 'btn--ghost') + '" data-sv-sort="recent">الأحدث نشاطًا</button><button class="btn btn--sm ' + (sort === 'events' ? 'btn--primary' : 'btn--ghost') + '" data-sv-sort="events">الأكثر استخدامًا</button></div>' +
      '<div class="sv-users">' + (users.length ? usersHTML(users, sort) : '<p class="muted">لا مستخدمين.</p>') + '</div>';
    h += '<h3 class="sv-h">' + icon('chart') + ' أكثر الأوامر استخدامًا</h3>' + (top.length ? top.map(function (x) { return '<div class="sv-bar"><bdi dir="ltr">' + esc(x.command) + '</bdi><i><b style="width:' + Math.round(x.count / max * 100) + '%"></b></i><b class="num">' + x.count + '</b></div>'; }).join('') : '<p class="muted">لا بيانات.</p>');
    var pub = s.publish || {}, rem = s.reminders || {};
    h += '<h3 class="sv-h">' + icon('video') + ' النشر والتذكيرات</h3><div class="sv-chips">' +
      Object.keys(pub).map(function (k) { return '<span class="chip chip--brand">' + esc(k) + ': ' + pub[k] + '</span>'; }).join('') +
      '<span class="chip chip--gold">تذكيرات مجدولة: ' + (rem.scheduled || 0) + '</span><span class="chip">أُرسلت: ' + (rem.done || 0) + '</span></div>';
    return h + '<p class="sv-note">العدّادات فقط: لا نعرض نصوص رسائل المستخدمين.</p>';
  }

  var state = { s: null, users: null, err: '', sort: 'recent' };
  function paint() {
    var host = document.getElementById('sv-host'); if (!host) return;
    host.innerHTML = state.err ? '<p class="error-text">' + esc(state.err) + '</p>' : (!state.s ? '<p class="muted">جارٍ التحميل…</p>' : body(state.s, state.users || [], state.sort));
  }
  function load() {
    Promise.all([R.rpc('dashboard_stats'), R.rpc('dashboard_user_stats').catch(function () { return []; })]).then(function (r) {
      state.s = Array.isArray(r[0]) ? r[0][0] : r[0]; state.users = r[1] || []; state.err = ''; paint();
    }, function (e) { state.err = (e && e.message) || 'تعذّر تحميل الإحصائيات.'; paint(); });
  }
  V.stats.render = function () {
    if (!document.getElementById('sv-style')) { var st = document.createElement('style'); st.id = 'sv-style'; st.textContent = STYLE; document.head.appendChild(st); }
    setTimeout(function () { paint(); load(); }, 0);
    return '<section class="card"><div class="card__head"><h2 class="card__title">' + icon('chart') + ' الإحصائيات <span class="card__sub">من بيانات البوت</span></h2></div><div class="card__body" id="sv-host"></div></section>';
  };
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-sv-sort]'); if (b) { state.sort = b.getAttribute('data-sv-sort'); paint(); } });
  window.AtharStatsView = { body: body, state: state, paint: paint };
})();
