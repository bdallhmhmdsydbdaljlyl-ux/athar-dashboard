/* مسودة إعادة تصميم صفحة الإحصائيات (stats-view v2) — غير منشورة.
   تُركَّب على نفس مصادر البيانات. الاتجاه البصري النهائي يوّسَّط على مواصفات محمد لما توصل.
   مبنية على بحث تصميم لوحات الموبايل: بطل واحد + سياق لكل رقم + حالات تحميل/خطأ/فارغ + حركة خفيفة. */
(function () {
  'use strict';
  var R = window.AtharRemote, V = window.AtharViews;
  if (!V || !V.stats) return;
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function icon(n) { return '<svg class="icon icon--sm" aria-hidden="true"><use href="#i-' + n + '"></use></svg>'; }
  function hour12(h) { var v = h % 12; if (v === 0) v = 12; return v + (h < 12 ? ' ص' : ' م'); }
  var ADMIN = { '7264874455': 'المشرف' };
  var OWNER_ID = '7264874455';
  function ago(iso) { if (!iso) return '—'; var m = Math.floor((Date.now() - new Date(iso)) / 60000); return m < 1 ? 'الآن' : m < 60 ? 'منذ ' + m + ' دقيقة' : m < 1440 ? 'منذ ' + Math.floor(m / 60) + ' ساعة' : 'منذ ' + Math.floor(m / 1440) + ' يوم'; }

  /* ---------- حركة خفيفة ومحترمة ---------- */
  var STYLE = '' +
    '.sv2{display:grid;gap:14px}' +
    '@media (prefers-reduced-motion: no-preference){.sv2-in{animation:sv2in .35s ease both}}' +
    '@keyframes sv2in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}' +
    /* البطل */
    '.sv2-hero{padding:20px;border-radius:20px;background:var(--surface);border:1px solid var(--border);text-align:center}' +
    '.sv2-hero small{display:block;color:var(--muted);font-size:var(--fs-sm)}' +
    '.sv2-hero b{display:block;font-size:2.6rem;line-height:1.15;font-weight:700;font-variant-numeric:tabular-nums;margin:4px 0}' +
    '.sv2-hero em{display:block;font-style:normal;color:var(--muted);font-size:var(--fs-xs)}' +
    /* شريط التحديث */
    '.sv2-meta{display:flex;align-items:center;justify-content:space-between;color:var(--muted);font-size:var(--fs-2xs)}' +
    /* بطاقات */
    '.sv2-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}' +
    '.sv2-mini{padding:14px;border-radius:16px;background:var(--surface);border:1px solid var(--border)}' +
    '.sv2-mini span{display:block;font-size:var(--fs-2xs);color:var(--muted)}' +
    '.sv2-mini b{display:block;font-size:1.6rem;font-variant-numeric:tabular-nums;margin-top:2px}' +
    '.sv2-sec{padding:16px;border-radius:18px;background:var(--surface);border:1px solid var(--border)}' +
    '.sv2-sec h3{margin:0 0 10px;font-size:var(--fs-md);font-weight:800;color:var(--brand-strong)}' +
    '.sv2-note{font-size:var(--fs-2xs);color:var(--muted);margin-top:12px}' +
    /* شريط تحت كل عنوان (ترتيبي، نحيف) */
    '.sv2-bar{display:grid;grid-template-columns:1fr auto;gap:2px 10px;align-items:baseline;padding:8px 0;font-size:var(--fs-sm)}' +
    '.sv2-bar>span{min-width:0;overflow-wrap:anywhere}' +
    '.sv2-bar>i{grid-column:1/3;height:5px;border-radius:99px;background:var(--surface-3);overflow:hidden;display:block}' +
    '.sv2-bar>i b{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,var(--brand),var(--gold))}' +
    '.sv2-bar b.num{color:var(--muted);font-size:var(--fs-xs)}' +
    /* عرض الكل */
    '.sv2-all>summary{list-style:none;cursor:pointer;padding:10px 2px;font-size:var(--fs-xs);font-weight:700;color:var(--brand-strong)}' +
    '.sv2-all>summary::-webkit-details-marker{display:none}' +
    '.sv2-plain{max-height:320px;overflow:auto;-webkit-overflow-scrolling:touch}' +
    '.sv2-row{display:flex;align-items:baseline;justify-content:space-between;gap:12px;padding:9px 2px;border-top:1px solid var(--border);font-size:var(--fs-sm)}' +
    '.sv2-row:first-child{border-top:none}.sv2-row span{flex:1;min-width:0;overflow-wrap:anywhere}.sv2-row b{flex:0 0 auto;color:var(--muted);font-variant-numeric:tabular-nums}' +
    /* ساعات */
    '.sv2-hrs{display:grid;grid-template-columns:repeat(24,minmax(0,1fr));gap:2px;align-items:end;direction:ltr;height:88px}' +
    '.sv2-hr{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%}' +
    '.sv2-hr i{display:block;width:100%;border-radius:3px;background:var(--gold,#d4a72c)}' +
    '.sv2-hr span{font-size:.58rem;color:var(--muted);height:13px}' +
    /* هياكل تحميل */
    '.sv2-skel{position:relative;overflow:hidden;border-radius:16px;background:var(--surface);border:1px solid var(--border);min-height:88px}' +
    '.sv2-skel::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,.35),transparent);animation:sv2sh 1.4s infinite}' +
    '@media (prefers-reduced-motion: reduce){.sv2-skel::after{animation:none}}' +
    '@keyframes sv2sh{from{transform:translateX(100%)}to{transform:translateX(-100%)}}';

  var ALL_CAP = 200;
  function barList(arr) {
    arr = arr || []; var mx = arr.reduce(function (m, x) { return Math.max(m, x.count || 0); }, 1);
    return arr.length ? arr.map(function (x) {
      return '<div class="sv2-bar"><span>' + esc(x.label) + '</span><b class="num">' + (x.count || 0) + '</b><i><b style="width:' + Math.max(4, Math.round((x.count || 0) / mx * 100)) + '%"></b></i></div>';
    }).join('') : '<p class="muted">لا بيانات بعد.</p>';
  }
  function plainList(arr) {
    var list = arr || [], shown = list.slice(0, ALL_CAP);
    var h = shown.map(function (x) { return '<div class="sv2-row"><span>' + esc(x.label) + '</span><b>' + (x.count || 0) + '</b></div>'; }).join('');
    if (list.length > ALL_CAP) h += '<p class="sv2-note">وفيه ' + (list.length - ALL_CAP) + ' كمان مش ظاهرين هنا.</p>';
    return '<div class="sv2-plain">' + h + '</div>';
  }
  function topRest(arr) {
    var all = arr || [], top = all.slice(0, 5);
    var h = top.length ? barList(top) : '<p class="muted">لا بيانات بعد.</p>';
    if (all.length > 5) h += '<details class="sv2-all"><summary>عرض الكل (' + all.length + ')</summary>' + plainList(all) + '</details>';
    return h;
  }
  function sec(title, inner) { return '<section class="sv2-sec sv2-in"><h3>' + title + '</h3>' + inner + '</section>'; }

  /* ---------- حسابات الأحداث ---------- */
  var NOISE = /اللهم صل|صلى الله|جزاك|أسعد الله|السلام عليكم|سبحان|الحمد لله|اختبار|تجرب|test/i;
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
  function mergeTopicGroups(list) {
    var out = [], byTopic = {};
    list.forEach(function (x) { var t = x.topic; if (!t) { out.push(x); return; } byTopic[t] = byTopic[t] || []; byTopic[t].push(x); });
    Object.keys(byTopic).forEach(function (t) {
      var g = byTopic[t].slice().sort(function (a, b) { return b.count - a.count; });
      var mosques = {}; g.forEach(function (x) { if (x.mosque) mosques[x.mosque] = (mosques[x.mosque] || 0) + x.count; });
      var names = Object.keys(mosques);
      if (names.length === 1) {
        var main = g.filter(function (x) { return x.mosque === names[0]; });
        if (main.length) { var merged = { label: main[0].label, count: 0, mosque: names[0], topic: t }; g.forEach(function (x) { merged.count += x.count; }); out.push(merged); return; }
      }
      g.forEach(function (x) { out.push(x); });
    });
    return out.sort(function (a, b) { return b.count - a.count; });
  }
  var MOSQ_KEYS = [['الصابرين', 'مسجد الصابرين بالحلوس'], ['الصابر', 'مسجد الصابر بالإسماعيلية'], ['الخلفاء', 'مسجد الخلفاء الراشدين'], ['التوحيد', 'مسجد التوحيد'], ['الرحمة', 'مسجد الرحمة بالحلوس'], ['قباء', 'مسجد قباء أبو شحاتة'], ['الشعرواي', 'مسجد الشعراوي'], ['الشعراوى', 'مسجد الشعراوي'], ['الزمالطة', 'مسجد الزمالطة']];
  function mosqueSearch(ev) {
    var g = {};
    (ev || []).forEach(function (x) {
      if (x.kind !== 'search' && x.kind !== 'miss') return;
      var n = String(x.detail || '').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
      if (!n) return;
      for (var i = 0; i < MOSQ_KEYS.length; i++) { if (n.indexOf(MOSQ_KEYS[i][0].replace(/ة/g, 'ه')) >= 0) { var hit = MOSQ_KEYS[i][1]; if (!g[hit]) g[hit] = { label: hit, count: 0 }; g[hit].count++; break; } }
    });
    return Object.keys(g).map(function (k) { return g[k]; }).sort(function (a, b) { return b.count - a.count; });
  }
  function evStats(ev) {
    var o = { backSameDay: 0, people: 0, miss: [], firstDay: '' };
    if (!ev || !ev.length) return o;
    var uh = {}, per = {}, days = {};
    ev.forEach(function (x) {
      var d = String(x.at).slice(0, 10), hh = Number(String(x.at).slice(11, 13));
      uh[d + '|' + x.user_id + '|' + hh] = 1; days[x.user_id] = 1;
      if (!o.firstDay || d < o.firstDay) o.firstDay = d;
    });
    Object.keys(uh).forEach(function (k) { var q = k.split('|'); per[q[0] + '|' + q[1]] = (per[q[0] + '|' + q[1]] || 0) + 1; });
    var back = {}; Object.keys(per).forEach(function (k) { if (per[k] >= 2) back[k.split('|')[1]] = 1; });
    o.backSameDay = Object.keys(back).length; o.people = Object.keys(days).length;
    var g = {};
    ev.forEach(function (x) {
      if (x.kind !== 'miss') return;
      var raw = String(x.detail || '').trim();
      if (!raw || NOISE.test(raw)) return;
      var k = cleanLabel(raw) || raw;
      if (!g[k]) g[k] = { label: raw, count: 0, mosque: mosqueOf(k), topic: topicOf(k) };
      g[k].count++;
    });
    o.miss = mergeTopicGroups(Object.keys(g).map(function (k) { return g[k]; }));
    return o;
  }
  /* نشاط النهارده وإمبارح بتوقيت القاهرة + مقارنة نفس الساعة */
  function heroCounts(ev) {
    var cf = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' });
    var now = new Date(), today = cf.format(now), yd = cf.format(new Date(now.getTime() - 864e5));
    var nowMin = now.getUTCHours() * 60 + now.getUTCMinutes();
    var t = {}, yAll = {}, ySame = {};
    (ev || []).forEach(function (x) {
      var id = String(x.user_id); if (id === OWNER_ID) return;
      var d = new Date(x.at), day = cf.format(d), min = d.getUTCHours() * 60 + d.getUTCMinutes();
      if (day === today) t[id] = 1;
      if (day === yd) { yAll[id] = 1; if (min <= nowMin) ySame[id] = 1; }
    });
    return { today: Object.keys(t).length, yAll: Object.keys(yAll).length, ySame: Object.keys(ySame).length };
  }
  function wroteList(ev) {
    var g = {}, who = {}, n = 0;
    (ev || []).forEach(function (x) {
      if (x.kind !== 'text') return;
      n++; who[x.user_id] = 1;
      var t = String(x.detail || '').trim(); if (!t) return;
      var k = t.slice(0, 80);
      if (!g[k]) g[k] = { label: t.slice(0, 90), count: 0 };
      g[k].count++;
    });
    return { total: n, people: Object.keys(who).length, items: Object.keys(g).map(function (k) { return g[k]; }).sort(function (a, b) { return b.count - a.count; }) };
  }
  function mergedUsage(v) {
    var hideUtil = function (l) { return /(ابدأ|start|مساعدة|help|تحديث|refresh)/i.test(l); };
    var a = (v.top_buttons || []).concat((v.top_commands || []).map(function (x) { return { label: x.label || x.command, count: x.count }; }));
    var g = {};
    a.forEach(function (x) { var l = String(x.label || '').trim(); if (!l || hideUtil(l)) return; g[l] = g[l] || { label: l, count: 0 }; g[l].count += (x.count || 0); });
    return Object.keys(g).map(function (k) { return g[k]; }).sort(function (x, y) { return y.count - x.count; }).slice(0, 10);
  }
  function peakLine(hrs) {
    var best = -1, top = 0;
    Object.keys(hrs || {}).forEach(function (k) { var n = Number(hrs[k]) || 0; if (n > top) { top = n; best = Number(k); } });
    if (best < 0 || !top) return '';
    return 'أكتر وقت: من ' + hour12(best) + ' لـ' + hour12((best + 1) % 24);
  }

  /* ---------- الحالة ---------- */
  var state = { s: null, v: null, v2: null, users: null, ev: [], err: '', scope: 'users', canScope: false, loadedAt: 0, stale: false };

  function skeleton() {
    return '<div class="sv2-meta"><span>بيتحمّل…</span></div>' +
      '<div class="sv2-skel" style="min-height:120px"></div>' +
      '<div class="sv2-grid"><div class="sv2-skel"></div><div class="sv2-skel"></div></div>' +
      '<div class="sv2-skel" style="min-height:150px"></div><div class="sv2-skel" style="min-height:120px"></div>';
  }
  function errBox() {
    var stale = state.s ? '<p class="sv2-note">الأرقام اللي تحت آخر نسخة اتحمّلت ' + ago(new Date(state.loadedAt).toISOString()) + '.</p>' : '';
    return '<div class="sv2-sec"><p class="error-text">' + esc(state.err) + '</p>' + stale +
      '<button class="btn btn--sm btn--primary" type="button" data-sv2-retry>حاول تاني</button></div>';
  }

  function body() {
    var v = state.v || {}, e = evStats(state.ev), s = state.s || {};
    var total = (state.users || []).length || s.users_total || 0;
    var hc = heroCounts(state.ev);
    var cmp = hc.ySame === hc.today ? 'زي إمبارح نفس الوقت' : (hc.today > hc.ySame ? 'أكتر من إمبارح نفس الوقت بـ ' + (hc.today - hc.ySame) : 'أقل من إمبارح نفس الوقت بـ ' + (hc.ySame - hc.today));
    var h = '';
    h += '<div class="sv2-meta"><span>آخر تحديث: ' + ago(new Date(state.loadedAt).toISOString()) + '</span>' + (state.canScope ? tabsHTML() : '') + '</div>';
    /* البطل */
    h += '<section class="sv2-hero sv2-in"><small>دخلوا البوت النهارده</small><b data-sv2-count="' + hc.today + '">0</b><em>' + cmp + ' · إمبارح كله ' + hc.yAll + '</em></section>';
    /* صف مصغّر */
    h += '<div class="sv2-grid sv2-in">' +
      '<div class="sv2-mini"><span>في البوت (كل المسجلين)</span><b>' + total + '</b></div>' +
      '<div class="sv2-mini"><span>رجعوا أكتر من مرة في نفس اليوم</span><b>' + e.backSameDay + '</b></div></div>';
    /* الأقسام */
    h += sec('بيدوسوا على إيه', topRest(mergedUsage(v)));
    h += sec('بيدوّروا على إيه ومالقوهوش', topRest(e.miss) + '<p class="sv2-note">من غير التحيات والأدعية وتجارب المشرف.</p>');
    h += sec('أكتر مسجد الناس بتدوّر عليه', topRest(mosqueSearch(state.ev)) + '<p class="sv2-note">من كلام الناس في البحث نفسه، مش من فتح التسجيلات.</p>');
    var w = wroteList(state.ev);
    h += sec('كتبوا إيه',
      '<div class="sv2-grid">' +
      '<div class="sv2-mini"><span>كام واحد كتب</span><b>' + w.people + '</b></div>' +
      '<div class="sv2-mini"><span>كام رسالة (آخر أسبوع)</span><b>' + w.total + '</b></div></div>' +
      (w.items.length ? '<div style="margin-top:12px">' + topRest(w.items) + '</div>' : ''));
    var hrs = {}; (v.hours || []).forEach(function (x) { hrs[x.hour] = x.events; });
    var mxh = Math.max.apply(null, [1].concat(Object.keys(hrs).map(function (k) { return hrs[k]; })));
    var hbars = ''; for (var i = 0; i < 24; i++) { var n = hrs[i] || 0; hbars += '<div class="sv2-hr" title="' + hour12(i) + ' = ' + n + '"><i style="height:' + Math.max(2, Math.round(n / mxh * 64)) + 'px;opacity:' + (n ? 1 : .25) + '"></i><span>' + ((i === 0 || i === 12 || i === 23) ? hour12(i) : '') + '</span></div>'; }
    h += sec('أنهي ساعات', '<p class="sv2-note" style="margin:0 0 8px">' + (peakLine(hrs) || 'لسه مفيش بيانات كفاية') + ' (بتوقيت الإسماعيلية)</p><div class="sv2-hrs">' + hbars + '</div>');
    return '<div class="sv2">' + h + '</div>';
  }

  function tabsHTML() {
    function t(k, l) { return '<button type="button" role="tab" aria-selected="' + (state.scope === k) + '" class="btn btn--sm ' + (state.scope === k ? 'btn--primary' : 'btn--ghost') + '" data-sv2-scope="' + k + '">' + l + '</button>'; }
    return '<span style="display:flex;gap:6px">' + t('users', 'المستخدمون') + t('owner', 'حسابي') + '</span>';
  }

  function countUp() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var el = document.querySelector('[data-sv2-count]'); if (!el) return;
    var target = Number(el.getAttribute('data-sv2-count')) || 0, t0 = performance.now(), dur = 550;
    function step(t) { var p = Math.min(1, (t - t0) / dur); el.textContent = String(Math.round(target * p)); if (p < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }

  function paint() {
    var host = document.getElementById('sv-host'); if (!host) return;
    if (state.err && !state.s) host.innerHTML = errBox();
    else if (!state.s) host.innerHTML = skeleton();
    else { host.innerHTML = (state.err ? errBox() : '') + body(); countUp(); }
  }

  function load() {
    var sc = state.scope;
    Promise.all([R.rpc('dashboard_stats'), R.rpc('dashboard_user_stats').catch(function () { return []; }), R.rpc('dashboard_stats_scope', { p_scope: sc }).catch(function () { return null; }), R.rpc('dashboard_stats_v2').catch(function () { return null; }), R.select('usage_events', 'select=user_id,kind,detail,at&at=gte.' + encodeURIComponent(new Date(Date.now() - 7 * 864e5).toISOString()) + '&order=at.desc&limit=20000').catch(function () { return []; })]).then(function (r) {
      if (sc !== state.scope) return;
      var base = Array.isArray(r[0]) ? r[0][0] : r[0], sx = r[2] && (Array.isArray(r[2]) ? r[2][0] : r[2]);
      var all = r[1] || [];
      state.ev = Array.isArray(r[4]) ? r[4] : []; state.v2 = (r[3] && !Array.isArray(r[3])) ? r[3] : (r[3] && r[3][0]) || null; state.err = '';
      if (sx && sx.overview) {
        var o = sx.overview;
        state.canScope = true; state.v = sx;
        state.s = { users_total: o.users_total, events_total: o.events_total, events_today: o.events_today, events_7d: o.events_7d, m_join: o.m_join, m_left: o.m_left, top_commands: sx.top_commands || [], publish: base.publish, reminders: base.reminders };
        state.users = all.filter(function (u) { var own = String(u.user_id) === OWNER_ID; return sc === 'owner' ? own : !own; });
      } else {
        state.canScope = false; state.s = base; state.v = (r[3] && !Array.isArray(r[3])) ? r[3] : (r[3] && r[3][0]) || null;
        state.users = all;
      }
      state.loadedAt = Date.now();
      paint();
    }, function (e) { state.err = (e && e.message) || 'تعذّر تحميل الإحصائيات.'; paint(); });
  }

  V.stats.render = function () {
    if (!document.getElementById('sv2-style')) { var st = document.createElement('style'); st.id = 'sv2-style'; st.textContent = STYLE; document.head.appendChild(st); }
    setTimeout(function () { paint(); load(); }, 0);
    return '<section class="card"><div class="card__head"><h2 class="card__title">' + icon('chart') + ' الإحصائيات <span class="card__sub">من بيانات البوت</span></h2></div><div class="card__body" id="sv-host"></div></section>';
  };
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('[data-sv2-retry]')) { state.err = ''; state.s = null; paint(); load(); return; }
    var sb = e.target.closest && e.target.closest('[data-sv2-scope]');
    if (sb && sb.getAttribute('data-sv2-scope') !== state.scope) { state.scope = sb.getAttribute('data-sv2-scope'); state.s = null; paint(); load(); }
  });
  window.AtharStatsView2 = { body: body, state: state, paint: paint };
})();
