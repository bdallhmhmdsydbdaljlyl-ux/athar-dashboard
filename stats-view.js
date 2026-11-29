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
  function nameOf(u) { var id = String(u.user_id); return ADMIN[id] || u.first_name || (u.username ? '@' + u.username : '') || ('مستخدم ' + id); }
  function nameHTML(u) { var id = String(u.user_id); if (ADMIN[id]) return esc(ADMIN[id]); if (u.first_name) return esc(u.first_name) + (u.username ? ' <bdi dir="ltr" class="muted">@' + esc(u.username) + '</bdi>' : ''); if (u.username) return '<bdi dir="ltr">@' + esc(u.username) + '</bdi>'; return 'مستخدم ' + esc(id); }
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
    '.sv-user b{display:block;font-size:var(--fs-sm)}.sv-user b bdi{white-space:nowrap}.sv-user small{display:block;color:var(--muted);font-size:var(--fs-2xs);line-height:1.5}' +
    '.sv-num{text-align:center}.sv-num b{font-size:1.15rem}.sv-num small{white-space:nowrap}' +
    '.sv-dot{display:inline-block;width:8px;height:8px;border-radius:50%;margin-inline-end:5px;background:var(--ok,#1a7f4b)}.sv-dot.is-left{background:var(--faint,#999)}.sv-dot.is-hot{box-shadow:0 0 0 3px rgba(26,127,75,.2)}' +
    '.sv-chips{display:flex;flex-wrap:wrap;gap:6px}.sv-sort{display:flex;gap:6px;margin:0 0 10px;overflow-x:auto}.sv-tabs button{height:34px;padding:0 12px;font-size:var(--fs-xs)}.sv-sort button{flex:0 0 auto}' +
    '.sv-cols{display:grid;grid-template-columns:repeat(14,minmax(0,1fr));gap:3px;align-items:end;direction:ltr}.sv-col{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:2px;font-size:var(--fs-2xs)}.sv-col i{display:block;width:100%;border-radius:5px 5px 2px 2px;background:linear-gradient(180deg,var(--brand),#0b4d36)}.sv-col b{font-size:.62rem;font-weight:600}.sv-col span{color:var(--muted);font-size:.6rem}' +
    '.sv-hrs{display:grid;grid-template-columns:repeat(24,minmax(0,1fr));gap:2px;align-items:end;direction:ltr;height:96px}.sv-hr{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%}.sv-hr i{display:block;width:100%;border-radius:3px;background:var(--gold,#d4a72c)}.sv-hr span{font-size:.6rem;color:var(--muted);height:14px}' +
    '.sv-note{font-size:var(--fs-2xs);color:var(--muted);margin-top:14px}' +
    '.sv-lead{margin:14px 2px 16px;font-size:var(--fs-sm);line-height:1.7;color:var(--text)}' +
    '.sv-line{display:flex;gap:16px;margin:10px 0 0;font-size:var(--fs-xs);color:var(--muted)}.sv-line b{color:var(--text);font-size:var(--fs-sm);margin-inline-start:4px}' +
    '.sv-kpi__n{display:block;font-size:var(--fs-2xs);color:var(--muted);line-height:1.5;margin-top:4px;font-weight:400}' +
    '.sv-more{margin-top:18px;border:1px solid var(--border);border-radius:16px;background:var(--surface);overflow:hidden}' +
    '.sv-more>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:8px;padding:14px;font-weight:700;font-size:var(--fs-sm);color:var(--brand-strong)}' +
    '.sv-more>summary::-webkit-details-marker{display:none}.sv-more>summary::after{content:"+";margin-inline-start:auto;font-weight:700;color:var(--muted)}' +
    '.sv-more[open]>summary::after{content:"–"}' +
    '.sv-more__body{padding:0 12px 12px;display:flex;flex-direction:column;gap:6px}' +
    '.sv-more__body .sv-kpis{grid-template-columns:1fr 1fr}' +
    '.sv-ldot{width:10px;height:10px;border-radius:50%;display:inline-block;flex:none;margin-inline-start:6px;vertical-align:middle;background:#c99a2e}' +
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
        '<div><b>' + nameHTML(u) + (ADMIN[id] ? ' <span class="chip chip--gold">مشرف</span>' : '') + '</b>' +
        '<small><span class="sv-dot' + (u.status === 'left' ? ' is-left' : hot ? ' is-hot' : '') + '"></span>' + (u.status === 'left' ? 'وقّف البوت' : 'آخر نشاط ' + esc(ago(u.last_seen))) + (u.top_command ? ' · الأكثر: <bdi dir="ltr">' + esc(u.top_command) + '</bdi>' : '') + '</small></div>' +
        '<div class="sv-num"><b class="num">' + (u.events_total || 0) + '</b><small>حدث · ' + (u.events_7d || 0) + ' آخر 7 أيام</small></div></div>';
    }).join('');
  }


  var OPEN = {};
  /* نقطة حمرا على القوايم: بتظهر لما يبقى في حاجة جديدة في القايمة من آخر مرة فتحها، وبتتشال أول ما يفتح القايمة. */
  var LKEY = 'athar.statslists.v1', LAST = {};
  function lstore() { try { return JSON.parse(localStorage.getItem(LKEY) || '{}') || {}; } catch (e) { return {}; } }
  function lsave(o) { try { localStorage.setItem(LKEY, JSON.stringify(o)); } catch (e) { /* ignore */ } }
  function labelsOf(arr, key) { return (arr || []).map(function (x) { return String((x && (x[key || 'label'] || x.label || x.command)) || ''); }).filter(Boolean).slice(0, 12); }
  var NEWC = {};
  function listIsNew(id, labels) {
    id = (state && state.scope ? state.scope : 'u') + ':' + id;
    if (id in NEWC) return NEWC[id];
    if (!labels || !labels.length) { NEWC[id] = false; return false; }
    var m = lstore(), seen = m[id], res = false;
    if (!seen) { m[id] = labels; lsave(m); res = true; }
    else { for (var i = 0; i < labels.length; i++) if (seen.indexOf(labels[i]) < 0) { res = true; break; } }
    NEWC[id] = res;
    return res;
  }
  function listSeen(id, labels) { id = (state && state.scope ? state.scope : 'u') + ':' + id; NEWC[id] = false; var m = lstore(); m[id] = labels || []; lsave(m); }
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
  /* --- حساب من الأحداث الخام (قراءة بس) --- */
  var NOISE = /اللهم صل|صلى الله|جزاك|أسعد الله|السلام عليكم|سبحان|الحمد لله|اختبار|تجرب|test/i;
  /* تطبيع الكلام: نشيل التشكيل والتطويل، نوحّد الألف والياء والتاء المربوطة،
     نشيل الأرقام والتواريخ، والكلمات الزايدة (محتاجين/بتاريخ/الشيخ...)،
     عشان «محتاجين خطبة الشيخ من مسجد التوحيد بتاريخ 27/11» و«محتاجين خطبه مسجد التوحيد بتاريخ11/27»
     يبقوا مفتاح واحد. */
  function cleanLabel(s) {
    return String(s || '')
      .replace(/[\u064B-\u0652\u0640]/g, '')
      .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/[0-9\u0660-\u0669][0-9\u0660-\u0669\/\.\-:]*/g, ' ')
      .replace(/(محتاجين|محتاج|عايزين|عايز|عاوز|من فضلكم|لو سمحتم|بتاريخ|الشيخ|شيخنا|شيخ|الجمعه|الجمعة)/g, ' ')
      .replace(/[^\u0621-\u064A\s]/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }
  function topicOf(k) { var m = String(k).match(/(خطب|درس|تلاو|سور|تفسير|اذان|أذان)/); return m ? m[1] : ''; }
  function mosqueOf(k) { var m = String(k).match(/مسجد\s+(\S+(?:\s+\S+)?)/); return m ? m[1] : ''; }
  /* دمج تاني: نفس الموضوع، واحد فيهم فيه مسجد والتاني من غير مسجد، ومفيش غير مسجد واحد -> سطر واحد */
  function mergeTopicGroups(list) {
    var out = [], byTopic = {};
    list.forEach(function (x) {
      var t = x.topic;
      if (!t) { out.push(x); return; }
      byTopic[t] = byTopic[t] || [];
      byTopic[t].push(x);
    });
    Object.keys(byTopic).forEach(function (t) {
      var g = byTopic[t].slice().sort(function (a, b) { return b.count - a.count; });
      var mosques = {};
      g.forEach(function (x) { if (x.mosque) mosques[x.mosque] = (mosques[x.mosque] || 0) + x.count; });
      var names = Object.keys(mosques);
      if (names.length === 1) {
        var main = g.filter(function (x) { return x.mosque === names[0]; });
        var rest = g.filter(function (x) { return x.mosque !== names[0]; });
        if (main.length) {
          var merged = { label: main[0].label, count: 0, mosque: names[0], topic: t };
          g.forEach(function (x) { merged.count += x.count; });
          out.push(merged);
          return;
        }
      }
      g.forEach(function (x) { out.push(x); });
    });
    return out.sort(function (a, b) { return b.count - a.count; });
  }
  function evStats(ev) {
    var o = { taps: 0, searches: 0, backSameDay: 0, people: 0, miss: [], mosqueMiss: [], firstDay: '' };
    if (!ev || !ev.length) return o;
    var uh = {}, per = {}, days = {};
    ev.forEach(function (x) {
      if (x.kind === 'choose' || x.kind === 'open') o.taps++;
      if (x.kind === 'search' || x.kind === 'miss') o.searches++;
      var d = String(x.at).slice(0, 10), hh = String(x.at).slice(11, 13);
      uh[d + '|' + x.user_id + '|' + hh] = 1;
      days[x.user_id] = 1;
      if (!o.firstDay || d < o.firstDay) o.firstDay = d;
    });
    Object.keys(uh).forEach(function (k) { var q = k.split('|'); per[q[0] + '|' + q[1]] = (per[q[0] + '|' + q[1]] || 0) + 1; });
    var back = {};
    Object.keys(per).forEach(function (k) { if (per[k] >= 2) back[k.split('|')[1]] = 1; });
    o.backSameDay = Object.keys(back).length;
    o.people = Object.keys(days).length;
    var g = {};
    ev.forEach(function (x) {
      if (x.kind !== 'miss') return;
      var raw = String(x.detail || '').trim();
      if (!raw || NOISE.test(raw)) return;
      var k = cleanLabel(raw) || raw;
      if (!g[k]) g[k] = { label: raw, count: 0, mosque: mosqueOf(k), topic: topicOf(k) };
      g[k].count++;
    });
    var all = mergeTopicGroups(Object.keys(g).map(function (k) { return g[k]; }));
    o.miss = all; o.mosqueMiss = [];

    return o;
  }
  function hideUtil(l) { return /مسح رسائل|إحصائيات|احصائيات|طلب المساعدة|^stats$/i.test(String(l || '')); }
  function mergedUsage(v) {
    var a = (v.top_buttons || []).concat((v.top_commands || []).map(function (x) { return { label: x.label || x.command, count: x.count }; }));
    var g = {};
    a.forEach(function (x) { var l = String(x.label || '').trim(); if (!l || hideUtil(l)) return; g[l] = g[l] || { label: l, count: 0 }; g[l].count += (x.count || 0); });
    return Object.keys(g).map(function (k) { return g[k]; }).sort(function (x, y) { return y.count - x.count; }).slice(0, 10);
  }

  function extra(v, ev) {
    if (!v) return '';
    var e = evStats(ev);
    var days = (v.daily || []).filter(function (x) { return (x.events || 0) > 0 || (e.firstDay && String(x.day).slice(0, 10) >= e.firstDay); });
    var mxd = days.reduce(function (m, x) { return Math.max(m, x.events || 0); }, 1);
    var cols = days.map(function (x) {
      var dd = new Date(String(x.day).slice(0, 10) + 'T12:00:00');
      var lb = new Intl.DateTimeFormat('ar-EG', { day: 'numeric' }).format(dd);
      return '<div class="sv-col" title="' + esc(String(x.day).slice(0, 10)) + ': ' + (x.events || 0) + ' حدث، ' + (x.users || 0) + ' مستخدم"><b class="num">' + (x.events || 0) + '</b><i style="height:' + Math.max(3, Math.round((x.events || 0) / mxd * 90)) + 'px"></i><span class="num">' + esc(lb) + '</span></div>';
    }).join('');
    var hrs = {}; (v.hours || []).forEach(function (x) { hrs[x.hour] = x.events; });
    var mxh = Math.max.apply(null, [1].concat(Object.keys(hrs).map(function (k) { return hrs[k]; })));
    var hc = ''; for (var i = 0; i < 24; i++) { var n = hrs[i] || 0; hc += '<div class="sv-hr" title="' + hour12(i) + ' = ' + n + '"><i style="height:' + Math.max(2, Math.round(n / mxh * 72)) + 'px;opacity:' + (n ? 1 : .25) + '"></i><span class="num">' + ((i === 0 || i === 12 || i === 23) ? hour12(i) : '') + '</span></div>'; }
    var use = mergedUsage(v);
    var h = '<h3 class="sv-h">' + icon('chart') + ' ' + (peakLine(hrs) || 'الساعات اللي الناس بتستخدم فيها البوت') + '</h3>';
    h += '<p class="sv-note" style="margin:-6px 0 6px">بتوقيت الإسماعيلية</p><div class="sv-hrs">' + hc + '</div>';
    h += det('use', 'chart', 'أكتر حاجة الناس بتستخدمها', use.length, use.length ? barList(use) : '<p class="muted">لا بيانات.</p>', listDot('use', use));
    h += det('rec', 'video', 'أكتر تلاوات الناس بتفتحها', (v.top_recordings || []).length, barList(v.top_recordings), listDot('rec', v.top_recordings));
    h += det('mq', 'chart', 'أكتر المساجد اللي الناس بتفتح تسجيلاتها', (v.top_mosques || []).length, barList(v.top_mosques), listDot('mq', v.top_mosques));
    h += det('days', 'chart', 'البوت كل يوم', days.length, days.length ? '<div class="sv-cols">' + cols + '</div>' : '<p class="muted">لا بيانات.</p>', null);
    return h;
  }

  function body(s, users, sort) {
    var sc = state.scope, v = state.v || {}, e = evStats(state.ev), o = v.overview || {};
    var h = tabsHTML();
    if (sc === 'owner') {
      h += '<div class="sv-kpis">' + kpiN('استخدمت البوت النهارده', s.events_today, 'مرة', true) + kpiN('استخدمت البوت الأسبوع ده', s.events_7d, 'مرة') + '</div>';
      h += extra(v, state.ev);
      return h + '<p class="sv-note">من غير نصوص الرسائل.</p>';
    }
    var o2 = (state.v2 && state.v2.overview) || o;
    var total = Math.max(o2.users_total || 0, o.users_total || 0, users.length || 0);
    h += '<div class="sv-kpis">' + kpiN('في البوت', total, 'كل اللي مسجلين', true) + kpiN('دخلوا النهارده', o2.active_today || 0, 'فتحوا البوت النهارده') + '</div>';
    var ret = o2.returning_users || 0, oneDay = Math.max(0, total - ret);
    h += '<p class="sv-lead">أغلب اللي جرّبوا استخدموه يوم واحد بس (' + oneDay + ' من ' + total + ')، و' + ret + ' بس رجعوا في يوم تاني.</p>';
    h += '<div class="sv-kpis">' + kpiN('كام ضغطة ضغطوها', e.taps, 'آخر أسبوع', true) + kpiN('كام بحث عملوه', e.searches, 'آخر أسبوع') + '</div>';
    h += '<div class="sv-kpis" style="grid-template-columns:1fr;margin-top:16px">' + kpiN('كام واحد رجع أكتر من مرة في نفس اليوم', e.backSameDay, 'من ' + total + ' مسجل') + '</div>';
    if (e.miss.length) h += det('miss', 'chart', 'كلمات دوّرت عليها ومالقتهاش', e.miss.length, barList(e.miss) + '<p class="sv-note">من غير التحيات والأدعية وتجارب المشرف.</p>', listDot('miss', e.miss));
    /* قايمة واحدة بس: طلبات المساجد بقت جوّه نفس القايمة، مش قايمة تانية */
    h += extra(v, state.ev);
    var actList = (users || []).slice().sort(function (a, b) { return (b.events_total || 0) - (a.events_total || 0); }).slice(0, 10);
    var actIds = actList.map(function (u) { return String(u.user_id); });
    var actInner = actList.length ? actList.map(function (u, i) {
      return '<div class="sv-bar"><span>مستخدم ' + (i + 1) + '</span><i><b style="width:' + Math.max(4, Math.round((u.events_total || 0) / (actList[0].events_total || 1) * 100)) + '%"></b></i><span class="num">' + (u.events_total || 0) + '</span></div>';
    }).join('') : '<p class="muted">لا بيانات.</p>';
    h += det('act', 'users', 'أنشط الناس (عدّادات بس)', actList.length, actInner, { labels: actIds, isNew: listIsNew('act', actIds) });
    var rem = (state.v2 && state.v2.reminders) || v.reminders || {};
    h += '<p class="sv-line"><span>مشتركين التذكير <b class="num">' + (rem.subscribers || 0) + '</b></span><span>اتبعت النهارده <b class="num">' + (rem.sent_today || 0) + '</b></span></p>';
    var uLabels = users.map(function (u) { return String(u.user_id); });
    h += det('users', 'users', 'كل الناس (' + users.length + ' مسجل)', users.length,
      '<div class="sv-sort"><button class="btn btn--sm ' + (sort === 'recent' ? 'btn--primary' : 'btn--ghost') + '" data-sv-sort="recent">الأحدث نشاطًا</button><button class="btn btn--sm ' + (sort === 'events' ? 'btn--primary' : 'btn--ghost') + '" data-sv-sort="events">الأكثر استخدامًا</button></div>' +
      '<div class="sv-users">' + (users.length ? usersHTML(users, sort) : '<p class="muted">لا مستخدمين.</p>') + '</div>',
      { labels: uLabels, isNew: listIsNew('users', uLabels) });
    return h + '<p class="sv-note">من غير نصوص الرسائل.</p>';
  }


  var state = { m: null, v: null, v2: null, s: null, base: null, users: null, ev: [], err: '', sort: 'recent', scope: 'users', canScope: false };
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
    Promise.all([R.rpc('dashboard_stats'), R.rpc('dashboard_user_stats').catch(function () { return []; }), R.rpc('dashboard_stats_scope', { p_scope: sc }).catch(function () { return null; }), R.rpc('dashboard_stats_v2').catch(function () { return null; }), R.select('usage_events', 'select=user_id,kind,detail,at&at=gte.' + encodeURIComponent(new Date(Date.now() - 7 * 864e5).toISOString()) + '&order=at.desc&limit=20000').catch(function () { return []; })]).then(function (r) {
      if (sc !== state.scope) return;
      var base = Array.isArray(r[0]) ? r[0][0] : r[0], sx = r[2] && (Array.isArray(r[2]) ? r[2][0] : r[2]);
      var all = r[1] || [];
      state.users = all; state.ev = Array.isArray(r[4]) ? r[4] : []; state.v2 = (r[3] && !Array.isArray(r[3])) ? r[3] : (r[3] && r[3][0]) || null; state.err = '';
      if (sx && sx.overview) {
        var o = sx.overview;
        state.canScope = true; state.v = sx;
        state.s = { users_total: o.users_total, events_total: o.events_total, events_today: o.events_today, events_7d: o.events_7d, m_join: o.m_join, m_left: o.m_left, top_commands: sx.top_commands || [], publish: base.publish, reminders: base.reminders };
        state.users = all.filter(function (u) { var own = String(u.user_id) === OWNER_ID; return sc === 'owner' ? own : true; });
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
