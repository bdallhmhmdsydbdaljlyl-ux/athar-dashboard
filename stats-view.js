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
  function hour12(h) { var v = h % 12; if (v === 0) v = 12; return v + (h < 12 ? ' ص' : ' م'); }
  function peakLine(hrs) {
    var best = -1, top = 0;
    Object.keys(hrs || {}).forEach(function (k) { var n = Number(hrs[k]) || 0; if (n > top) { top = n; best = Number(k); } });
    if (best < 0 || !top) return '';
    return 'أكتر وقت: من ' + hour12(best) + ' لـ' + hour12((best + 1) % 24);
  }
  var ADMIN = { '7264874455': 'المشرف' };
  function nameOf(u) { var id = String(u.user_id); return ADMIN[id] || (u.username ? '@' + u.username : '') || u.first_name || id; }
  function ago(iso) { if (!iso) return '—'; var m = Math.floor((Date.now() - new Date(iso)) / 60000); return m < 1 ? 'الآن' : m < 60 ? 'منذ ' + m + ' دقيقة' : m < 1440 ? 'منذ ' + Math.floor(m / 60) + ' ساعة' : 'منذ ' + Math.floor(m / 1440) + ' يوم'; }
  function exact(iso) { return iso ? new Intl.DateTimeFormat('ar-EG', { timeZone: 'Africa/Cairo', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date(iso)) : ''; }
  function kpi(label, val, gold) { return '<div class="sv-kpi' + (gold ? ' is-gold' : '') + '"><span>' + esc(label) + '</span><b class="num">' + esc(val) + '</b></div>'; }
  function kpiN(label, val, note, gold) { return '<div class="sv-kpi' + (gold ? ' is-gold' : '') + '"><span>' + esc(label) + '</span><b class="num">' + esc(val) + '</b>' + (note ? '<small class="sv-kpi__n">' + esc(note) + '</small>' : '') + '</div>'; }

  var STYLE = '.sv-kpis{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}' +
    '.sv-kpi{padding:16px;border-radius:16px;background:var(--surface);border:1px solid var(--border)}' +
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
    '.sv-chips{display:flex;flex-wrap:wrap;gap:6px}.sv-sort{display:flex;gap:6px;margin:0 0 10px;overflow-x:auto}.sv-tabs button{height:34px;padding:0 12px;font-size:var(--fs-xs)}.sv-sort button{flex:0 0 auto}' +
    '.sv-cols{display:grid;grid-template-columns:repeat(14,minmax(0,1fr));gap:3px;align-items:end;direction:ltr}.sv-col{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:2px;font-size:var(--fs-2xs)}.sv-col i{display:block;width:100%;border-radius:5px 5px 2px 2px;background:linear-gradient(180deg,var(--brand),#0b4d36)}.sv-col b{font-size:.62rem;font-weight:600}.sv-col span{color:var(--muted);font-size:.6rem}' +
    '.sv-hrs{display:grid;grid-template-columns:repeat(24,minmax(0,1fr));gap:2px;align-items:end;direction:ltr;height:96px}.sv-hr{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%}.sv-hr i{display:block;width:100%;border-radius:3px;background:var(--gold,#d4a72c)}.sv-hr span{font-size:.6rem;color:var(--muted);height:14px}' +
    '.sv-note{font-size:var(--fs-2xs);color:var(--muted);margin-top:14px}' +
    '.sv-line{display:flex;gap:16px;margin:10px 0 0;font-size:var(--fs-xs);color:var(--muted)}.sv-line b{color:var(--text);font-size:var(--fs-sm);margin-inline-start:4px}' +
    '.sv-kpi__n{display:block;font-size:var(--fs-2xs);color:var(--muted);line-height:1.5;margin-top:4px;font-weight:400}' +
    '.sv-more{margin-top:18px;border:1px solid var(--border);border-radius:16px;background:var(--surface);overflow:hidden}' +
    '.sv-more>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:8px;padding:14px;font-weight:700;font-size:var(--fs-sm);color:var(--brand-strong)}' +
    '.sv-more>summary::-webkit-details-marker{display:none}.sv-more>summary::after{content:"+";margin-inline-start:auto;font-weight:700;color:var(--muted)}' +
    '.sv-more[open]>summary::after{content:"–"}' +
    '.sv-more__body{padding:0 12px 12px;display:flex;flex-direction:column;gap:6px}' +
    '.sv-more__body .sv-kpis{grid-template-columns:1fr 1fr}' +
    '.sv-ldot{width:12px;height:12px;border-radius:50%;display:inline-block;flex:none;margin-inline-start:6px;vertical-align:middle;background:radial-gradient(circle at 35% 30%,#ffd5cf 0 12%,#ff6a5c 30%,#d62f22 62%,#8f160f 100%);box-shadow:inset 0 -1px 2px rgba(80,0,0,.45),0 0 0 2px rgba(214,47,34,.18),0 0 8px rgba(255,80,60,.55);animation:dotp 2.4s ease-in-out infinite}' +
    '@keyframes dotp{50%{box-shadow:inset 0 -1px 2px rgba(80,0,0,.45),0 0 0 5px rgba(214,47,34,.08),0 0 14px rgba(255,80,60,.75)}}' +
    '@media (prefers-reduced-motion:reduce){.sv-ldot{animation:none}}' +
    '.sv-legend{display:flex;align-items:center;gap:6px;margin:0 0 12px;font-size:var(--fs-2xs);color:var(--muted)}' +
    '.sv-legend .sv-ldot{margin:0}' +
    '.sv-d[open] .sv-ldot{display:none}' +
    '.sv-d>summary{min-height:52px;display:flex;align-items:center;gap:8px}' +
    '.sv-d>summary .xi__muted{background:var(--surface-3,#eee);color:var(--muted);border-radius:99px;padding:3px 10px;font-size:var(--fs-2xs);min-width:34px;text-align:center}' +
    '.sv-d>summary h3.sv-h{font-size:var(--fs-sm)}' +
    '.sv-d+.sv-d{margin-top:8px}';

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


  var OPEN = {};
  /* نقطة حمرا على القوايم: بتظهر لما يبقى في حاجة جديدة في القايمة من آخر مرة فتحها، وبتتشال أول ما يفتح القايمة. */
  var LKEY = 'athar.statslists.v1', LAST = {};
  function lstore() { try { return JSON.parse(localStorage.getItem(LKEY) || '{}') || {}; } catch (e) { return {}; } }
  function lsave(o) { try { localStorage.setItem(LKEY, JSON.stringify(o)); } catch (e) { /* ignore */ } }
  function labelsOf(arr, key) { return (arr || []).map(function (x) { return String((x && (x[key || 'label'] || x.label || x.command)) || ''); }).filter(Boolean).slice(0, 12); }
  function listIsNew(id, labels) {
    if (!labels || !labels.length) return false;
    var m = lstore(), seen = m[id];
    if (!seen) { m[id] = labels; lsave(m); return false; }
    for (var i = 0; i < labels.length; i++) if (seen.indexOf(labels[i]) < 0) return true;
    return false;
  }
  function listSeen(id, labels) { var m = lstore(); m[id] = labels || []; lsave(m); }
  function listDot(id, arr, key) { var l = labelsOf(arr, key); return { labels: l, isNew: listIsNew(id, l) }; }
  function det(id, ic, title, n, inner, dot) {
    LAST[id] = dot ? dot.labels : null;
    return '<details class="mp-d sv-d" data-sv-d="' + id + '"' + (OPEN[id] ? ' open' : '') + '><summary class="xi__h"><h3 class="sv-h" style="margin:0">' + icon(ic) + ' ' + title + (dot && dot.isNew ? '<span class="sv-ldot" aria-label="في جديد"></span>' : '') + '</h3><span class="xi__muted num">' + n + '</span></summary>' + inner + '</details>';
  }
  var PUBL = { pending: 'بانتظار التنفيذ', claimed: 'قيد التنفيذ', done: 'تم', cancelled: 'ملغي', canceled: 'ملغي', failed: 'فشل', error: 'خطأ', draft: 'مسودة', ready: 'جاهز', scheduled: 'مجدول', publishing: 'قيد النشر', published: 'منشور', dry_run: 'تجريبي' };
  function barList(arr, key) {
    arr = arr || []; var mx = arr.reduce(function (m, x) { return Math.max(m, x.count || 0); }, 1);
    return arr.length ? arr.map(function (x) { return '<div class="sv-bar"><span>' + esc(x[key || 'label']) + '</span><i><b style="width:' + Math.max(4, Math.round((x.count || 0) / mx * 100)) + '%"></b></i><span class="num">' + (x.count || 0) + '</span></div>'; }).join('') : '<p class="muted">لا بيانات بعد.</p>';
  }
  function extra(v) {
    if (!v) return '';
    var days = v.daily || [], mxd = days.reduce(function (m, x) { return Math.max(m, x.events || 0); }, 1);
    var cols = days.map(function (x) {
      var dd = new Date(String(x.day).slice(0, 10) + 'T12:00:00');
      var lb = new Intl.DateTimeFormat('ar-EG', { day: 'numeric' }).format(dd);
      return '<div class="sv-col" title="' + esc(String(x.day).slice(0, 10)) + ': ' + (x.events || 0) + ' حدث، ' + (x.users || 0) + ' مستخدم"><b class="num">' + (x.events || 0) + '</b><i style="height:' + Math.max(3, Math.round((x.events || 0) / mxd * 90)) + 'px"></i><span class="num">' + esc(lb) + '</span></div>';
    }).join('');
    var hrs = {}; (v.hours || []).forEach(function (x) { hrs[x.hour] = x.events; });
    var mxh = Math.max.apply(null, [1].concat(Object.keys(hrs).map(function (k) { return hrs[k]; })));
    var hc = ''; for (var h = 0; h < 24; h++) { var n = hrs[h] || 0; hc += '<div class="sv-hr" title="' + hour12(h) + ' = ' + n + '"><i style="height:' + Math.max(2, Math.round(n / mxh * 72)) + 'px;opacity:' + (n ? 1 : .25) + '"></i><span class="num">' + ((h === 0 || h === 12 || h === 23) ? hour12(h) : '') + '</span></div>'; }
    var o = v.overview || {};
    return '<h3 class="sv-h">' + icon('chart') + ' كام مرة استخدموا البوت كل يوم <span class="tiny muted">(آخر أسبوعين)</span></h3><div class="sv-cols">' + cols + '</div>' +
      '<h3 class="sv-h">' + icon('chart') + ' ' + (peakLine(hrs) || 'الساعات اللي الناس بتستخدم فيها البوت') + '</h3>' +
      '<p class="sv-note" style="margin:-4px 0 6px">الساعات اللي الناس بتستخدم فيها البوت (بتوقيت الإسماعيلية)</p><div class="sv-hrs">' + hc + '</div>' +
      '<div class="sv-kpis" style="margin-top:14px">' + kpiN('كام واحد استخدم البوت آخر أسبوع', o.active_7d || 0, '') + kpiN('كام واحد رجع في يوم تاني', o.returning_users || 0, '') + '</div>' +
      det('btn', 'chart', 'أكتر أزرار الناس بتضغطها', (v.top_buttons || []).length, barList(v.top_buttons), listDot('btn', v.top_buttons)) +
      det('rec', 'video', 'أكتر تلاوات الناس بتفتحها', (v.top_recordings || []).length, barList(v.top_recordings), listDot('rec', v.top_recordings)) +
      det('mq', 'chart', 'أكتر مساجد الناس بتدور عليها', (v.top_mosques || []).length, barList(v.top_mosques), listDot('mq', v.top_mosques));
  }

  function body(s, users, sort) {
    var sc = state.scope;
    var top = s.top_commands || [], max = top.reduce(function (m, x) { return Math.max(m, x.count); }, 1);
    var active = users.filter(function (u) { return u.status !== 'left'; }).length;
    var today = users.filter(function (u) { return u.events_today > 0; }).length;
    var h = tabsHTML();
    h += sc === 'owner'
      ? '<div class="sv-kpis">' + kpiN('كام مرة استخدمت البوت النهارده', s.events_today, 'استخدامك النهارده.', true) + kpiN('كام مرة استخدمت البوت الأسبوع ده', s.events_7d, 'استخدامك في آخر ٧ أيام.') + '</div>'
      : '<div class="sv-kpis">' + kpiN('في البوت', s.users_total, 'كل الناس اللي البوت شغال عندهم.', true) + kpiN('دخلوا النهارده', today, 'فتحوا البوت واستخدموه النهارده.') + '</div>' +
        '<p class="sv-line"><span>جداد الأسبوع <b class="num">' + (s.m_join || 0) + '</b></span><span>استخدام الأسبوع <b class="num">' + s.events_7d + '</b></span></p>';
    h += '<details class="sv-more"><summary>' + icon('chart') + ' تفاصيل أكتر</summary><div class="sv-more__body">';
    if (sc !== 'owner') h += '<div class="sv-kpis">' + kpiN('كام واحد وقّف البوت الأسبوع ده', s.m_left || 0, '') + '</div>';
    h += det('users', 'users', sc === 'owner' ? 'أنا' : 'الناس اللي في البوت', users.length + ' (' + active + ' نشط)',
      '<div class="sv-sort"><button class="btn btn--sm ' + (sort === 'recent' ? 'btn--primary' : 'btn--ghost') + '" data-sv-sort="recent">الأحدث نشاطًا</button><button class="btn btn--sm ' + (sort === 'events' ? 'btn--primary' : 'btn--ghost') + '" data-sv-sort="events">الأكثر استخدامًا</button></div>' +
      '<div class="sv-users">' + (users.length ? usersHTML(users, sort) : '<p class="muted">لا مستخدمين.</p>') + '</div>');
    /* أنشط الناس: عدّادات بس من غير أسماء ولا رسائل */
    var actList = (users || []).slice().sort(function (a, b) { return (b.events_total || 0) - (a.events_total || 0); }).slice(0, 10);
    var actIds = actList.map(function (u) { return String(u.user_id); });
    var actInner = actList.length ? actList.map(function (u, i) {
      return '<div class="sv-bar"><span>مستخدم ' + (i + 1) + '</span><i><b style="width:' + Math.max(4, Math.round((u.events_total || 0) / (actList[0].events_total || 1) * 100)) + '%"></b></i><span class="num">' + (u.events_total || 0) + '</span></div>';
    }).join('') : '<p class="muted">لا بيانات.</p>';
    h += det('act', 'users', 'أنشط الناس (عدّادات بس)', actList.length, actInner, { labels: actIds, isNew: listIsNew('act', actIds) });
    var cmdLabels = labelsOf(top, 'command');
    h += det('cmd', 'chart', 'أكتر أوامر الناس بتستخدمها', top.length, (top.length ? top.map(function (x) { return '<div class="sv-bar"><bdi dir="ltr">' + esc(x.command) + '</bdi><i><b style="width:' + Math.round(x.count / max * 100) + '%"></b></i><b class="num">' + x.count + '</b></div>'; }).join('') : '<p class="muted">لا بيانات.</p>'), { labels: cmdLabels, isNew: listIsNew('cmd', cmdLabels) });
    if (sc === 'owner') {
      var pub = s.publish || {}, rem = s.reminders || {};
      h += '<h3 class="sv-h">' + icon('video') + ' النشر والتذكيرات <span class="tiny muted">(من الداشبورد)</span></h3><div class="sv-chips">' +
        Object.keys(pub).map(function (k) { return '<span class="chip chip--brand">' + esc(PUBL[k] || 'أخرى') + ': ' + pub[k] + '</span>'; }).join('') +
        '<span class="chip chip--gold">تذكيرات مجدولة: ' + (rem.scheduled || 0) + '</span><span class="chip">أُرسلت: ' + (rem.done || 0) + '</span></div>';
    }
    h += extra(state.v);
    if (state.m && sc !== 'owner') {
      var rep = state.m.filter(function (x) { return (x.count || 0) >= 2; });
      h += det('rep', 'chart', 'كلمات اتكررت ومالقتهاش', rep.length, rep.length ? rep.map(function (x) { return '<div class="sv-bar"><span>' + esc(x.label) + '</span><i><b style="width:' + Math.max(4, Math.round(x.count / (rep[0].count || 1) * 100)) + '%"></b></i><span class="num">' + x.count + '</span></div>'; }).join('') : '<p class="muted">مفيش كلمة اتكررت.</p>', listDot('rep', rep));
    }
    if (state.m && sc !== 'owner') h += det('miss', 'chart', 'كلمات الناس دوّرت عليها ومالقتهاش (آخر 30 يوم)', state.m.length, state.m.length ? state.m.map(function (x) { return '<div class="sv-bar"><span>' + esc(x.label) + '</span><i><b style="width:' + Math.max(4, Math.round(x.count / (state.m[0].count || 1) * 100)) + '%"></b></i><span class="num">' + x.count + (x.users > 1 ? ' · ' + x.users + ' مستخدم' : '') + '</span></div>'; }).join('') + '<p class="sv-note">أكتر كلمات الناس دوّرت عليها ومالقتهاش: تقدر تضيف الناقص للكتالوج. عدّادات بس من غير أسماء.</p>' : '<p class="muted">لا عمليات بحث فاشلة لسه.</p>', listDot('miss', state.m));
    h += '</div></details>';
    return h + '<p class="sv-note">أرقام بس، من غير أسماء ولا رسائل.</p>';
  }

  var state = { m: null, v: null, s: null, base: null, users: null, err: '', sort: 'recent', scope: 'users', canScope: false };
  var OWNER_ID = '7264874455';
  function tabsHTML() {
    if (!state.canScope) return '';
    function t(k, l) { return '<button type="button" role="tab" aria-selected="' + (state.scope === k) + '" class="btn btn--sm ' + (state.scope === k ? 'btn--primary' : 'btn--ghost') + '" data-sv-scope="' + k + '">' + l + '</button>'; }
    return '<div class="sv-sort sv-tabs" role="tablist" aria-label="عرض الإحصائيات">' + t('users', 'المستخدمون') + t('owner', 'حسابي') + '</div>' +
      '';
  }
  function paint() {
    var host = document.getElementById('sv-host'); if (!host) return;
    host.innerHTML = state.err ? '<p class="error-text">' + esc(state.err) + '</p>' : (!state.s ? '<p class="muted">جارٍ التحميل…</p>' : body(state.s, state.users || [], state.sort));
  }
  function load() {
    var sc = state.scope;
    Promise.all([R.rpc('dashboard_stats'), R.rpc('dashboard_user_stats').catch(function () { return []; }), R.rpc('dashboard_stats_scope', { p_scope: sc }).catch(function () { return null; }), R.rpc('dashboard_stats_v2').catch(function () { return null; }), R.rpc('dashboard_search_misses', { p_days: 30 }).catch(function () { return null; })]).then(function (r) {
      if (sc !== state.scope) return;
      var base = Array.isArray(r[0]) ? r[0][0] : r[0], sx = r[2] && (Array.isArray(r[2]) ? r[2][0] : r[2]);
      var all = r[1] || [];
      state.users = all; state.m = Array.isArray(r[4]) ? r[4] : null; state.err = '';
      if (sx && sx.overview) {
        var o = sx.overview;
        state.canScope = true; state.v = sx;
        state.s = { users_total: o.users_total, events_total: o.events_total, events_today: o.events_today, events_7d: o.events_7d, m_join: o.m_join, m_left: o.m_left, top_commands: sx.top_commands || [], publish: base.publish, reminders: base.reminders };
        state.users = all.filter(function (u) { var own = String(u.user_id) === OWNER_ID; return sc === 'owner' ? own : !own; });
      } else {
        state.canScope = false; state.s = base; state.v = (r[3] && !Array.isArray(r[3])) ? r[3] : (r[3] && r[3][0]) || null;
      }
      paint();
    }, function (e) { state.err = (e && e.message) || 'تعذّر تحميل الإحصائيات.'; paint(); });
  }
  V.stats.render = function () {
    if (!document.getElementById('sv-style')) { var st = document.createElement('style'); st.id = 'sv-style'; st.textContent = STYLE; document.head.appendChild(st); }
    setTimeout(function () { paint(); load(); }, 0);
    return '<section class="card"><div class="card__head"><h2 class="card__title">' + icon('chart') + ' الإحصائيات <span class="card__sub">من بيانات البوت</span></h2></div><div class="card__body" id="sv-host"></div></section>';
  };
  document.addEventListener('toggle', function (e) {
    var d = e.target; if (!d || !d.getAttribute || !d.getAttribute('data-sv-d')) return;
    var id = d.getAttribute('data-sv-d'); OPEN[id] = d.open;
    if (!d.open) return;
    var dot = d.querySelector('.sv-ldot'); if (dot) dot.parentNode.removeChild(dot);
    if (LAST[id]) listSeen(id, LAST[id]);
  }, true);
  document.addEventListener('click', function (e) { var sb = e.target.closest('[data-sv-scope]'); if (sb && sb.getAttribute('data-sv-scope') !== state.scope) { state.scope = sb.getAttribute('data-sv-scope'); state.s = null; paint(); load(); return; } var b = e.target.closest('[data-sv-sort]'); if (b) { state.sort = b.getAttribute('data-sv-sort'); paint(); } });
  window.AtharStatsView = { body: body, state: state, paint: paint };
})();
