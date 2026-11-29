/* صفحة الإحصائيات v4 — تنفيذ الموجز: فلتر زمني موحّد بتوقيت القاهرة، 5 أقسام، تعاريف صريحة، و«غير متاح حاليًا» بدل الصفر الكاذب. قراءة فقط. */
(function () {
  'use strict';
  var R = window.AtharRemote, V = window.AtharViews;
  if (!V || !V.stats) return;
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function icon(n) { return '<svg class="icon icon--sm" aria-hidden="true"><use href="#i-' + n + '"></use></svg>'; }
  function hour12(h) { var v = h % 12; if (v === 0) v = 12; return v + (h < 12 ? ' ص' : ' م'); }
  var OWNER_ID = '7264874455';
  var ADMIN = { '7264874455': 'المشرف' };
  function ago(iso) { if (!iso) return '—'; var m = Math.floor((Date.now() - new Date(iso)) / 60000); return m < 1 ? 'الآن' : m < 60 ? 'منذ ' + m + ' دقيقة' : m < 1440 ? 'منذ ' + Math.floor(m / 60) + ' ساعة' : 'منذ ' + Math.floor(m / 1440) + ' يوم'; }
  function times(n) { return n === 1 ? 'مرة' : n === 2 ? 'مرتين' : n >= 3 && n <= 10 ? n + ' مرات' : n + ' مرة'; }
  function nameOf(u) { var id = String(u.user_id); return ADMIN[id] || u.first_name || (u.username ? '@' + u.username : '') || ('مستخدم ' + id); }
  function nameHTML(u) { var id = String(u.user_id); if (ADMIN[id]) return esc(ADMIN[id]); if (u.first_name) return esc(u.first_name) + (u.username ? ' <bdi dir="ltr" class="sv4-muted">@' + esc(u.username) + '</bdi>' : ''); if (u.username) return '<bdi dir="ltr">@' + esc(u.username) + '</bdi>'; return 'مستخدم ' + esc(id); }
  function initial(u) { var n = String(u.first_name || u.username || '').trim(); return n ? n.slice(0, 1) : '؟'; }

  /* ---------- تواريخ القاهرة ---------- */
  var TZ = 'Africa/Cairo';
  var DF = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });
  function dayKey(d) { return DF.format(d); }
  function cairoOffsetMin(date) {
    var p = {}, f = new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour12: false, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(date);
    f.forEach(function (x) { p[x.type] = x.value; });
    var asUTC = Date.UTC(+p.year, +p.month - 1, +p.day, +(p.hour === '24' ? 0 : p.hour), +p.minute);
    return Math.round((asUTC - date.getTime()) / 60000);
  }
  function shiftKey(key, n) { var p = key.split('-').map(Number); var d = new Date(Date.UTC(p[0], p[1] - 1, p[2])); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function dayStart(key) { var p = key.split('-').map(Number); var guess = new Date(Date.UTC(p[0], p[1] - 1, p[2], 12)); var off = cairoOffsetMin(guess); return new Date(Date.UTC(p[0], p[1] - 1, p[2]) - off * 60000).getTime(); }
  var WD = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  function wdOf(key) { var p = key.split('-').map(Number); return WD[new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay()]; }
  function shortDate(key) { var p = key.split('-').map(Number); return p[2] + '/' + p[1]; }

  var STYLE = '' +
    '.sv4{display:grid;grid-template-columns:minmax(0,1fr);gap:12px}.sv4>*{min-width:0}' +
    '@media (prefers-reduced-motion: no-preference){.sv4-in{animation:sv4in .4s ease-out both;animation-delay:calc(var(--i,0)*55ms)}}' +
    '@keyframes sv4in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}' +
    '.sv4-head{display:flex;align-items:flex-end;justify-content:space-between;gap:10px;padding:2px 2px 2px}' +
    '.sv4-head small{display:block;color:var(--muted);font-size:11.5px}' +
    '.sv4-head h2{margin:2px 0 0;font-family:"Norsal","IBM Plex Sans Arabic",sans-serif;font-weight:800;font-size:30px;line-height:1.2;color:var(--text)}' +
    '.sv4-stamp{display:flex;align-items:center;gap:6px;color:var(--muted);font-size:11.5px;white-space:nowrap}' +
    '.sv4-pulse{width:7px;height:7px;border-radius:50%;background:var(--brand)}' +
    '@media (prefers-reduced-motion: no-preference){.sv4-pulse{animation:sv4pl 2.4s ease-in-out infinite}}' +
    '@keyframes sv4pl{0%,100%{box-shadow:0 0 0 0 rgba(31,143,107,.35)}50%{box-shadow:0 0 0 5px rgba(31,143,107,0)}}' +
    /* تبويبات الأقسام */
    '.sv4-tabs{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding:2px 2px 4px;margin:0 -2px}' +
    '.sv4-tabs::-webkit-scrollbar{display:none}' +
    '.sv4-tab{flex:0 0 auto;border:1px solid var(--border);background:var(--surface);color:var(--text);border-radius:99px;padding:9px 14px;font:inherit;font-size:13px;font-weight:600;min-height:40px;cursor:pointer;transition:transform .12s ease}' +
    '.sv4-tab:active{transform:scale(.97)}' +
    '.sv4-tab[aria-selected="true"]{background:#0F7558;border-color:#0F7558;color:#fff}' +
    /* فلتر الوقت */
    '.sv4-chips{display:flex;gap:6px;padding:0 2px}' +
    '.sv4-chip{flex:1 1 0;border:1px solid var(--border);background:var(--surface);color:var(--muted);border-radius:99px;padding:9px 6px;font:inherit;font-size:12.5px;font-weight:700;min-height:40px;cursor:pointer;transition:transform .12s ease}' +
    '.sv4-chip:active{transform:scale(.97)}' +
    '.sv4-chip[aria-pressed="true"]{background:#0F7558;border-color:#0F7558;color:#fff}' +
    '.sv4-chip[aria-pressed="true"] span{color:#CFE9DE}' +
    '.sv4-chip span{display:block;font-size:10px;font-weight:400;margin-top:1px}' +
    /* بطاقات الأرقام */
    '.sv4-kpis{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}' +
    '.sv4-kpi{position:relative;padding:14px 14px 12px;border-radius:18px;background:var(--surface);border:1px solid var(--border);text-align:start;cursor:pointer;transition:transform .12s ease;min-height:96px}' +
    '.sv4-kpi:active{transform:scale(.98)}' +
    '.sv4-kpi span{display:block;font-size:11.5px;color:var(--muted);line-height:1.4}' +
    '.sv4-kpi b{display:block;font-size:26px;font-weight:700;font-variant-numeric:tabular-nums;margin-top:4px;color:var(--text);line-height:1.15}' +
    '.sv4-kpi b i{font-style:normal;font-size:12px;font-weight:400;color:var(--muted)}' +
    '.sv4-kpi em{display:block;font-style:normal;font-size:11px;margin-top:5px;color:var(--muted)}' +
    '.sv4-up{color:#0B7A55}.sv4-down{color:#B3261E}.sv4-na{color:var(--muted)}' +
    '.sv4-chev{position:absolute;inset-inline-end:12px;top:12px;width:7px;height:7px;border-inline-end:1.5px solid var(--muted);border-bottom:1.5px solid var(--muted);transform:rotate(-45deg);opacity:.55}' +
    /* الأقسام والكروت */
    '.sv4-sec{padding:16px;border-radius:18px;background:var(--surface);border:1px solid var(--border)}' +
    '.sv4-sec h3{margin:0 0 4px;font-family:"Norsal","IBM Plex Sans Arabic",sans-serif;font-weight:800;font-size:17px;color:#084A38;display:flex;align-items:center;gap:8px;flex-wrap:wrap}' +
    '.sv4-sec h3 .sv4-dot{width:7px;height:7px;border-radius:50%;background:var(--gold,#D4A72C);flex:0 0 auto}' +
    '.sv4-sec h3 u{text-decoration:none;font:inherit;font-size:11px;font-weight:400;color:var(--muted)}' +
    '.sv4-sub{font-size:11.5px;color:var(--muted);margin:0 0 8px;line-height:1.5}' +
    '.sv4-note{font-size:11.5px;color:var(--muted);margin:10px 0 0;line-height:1.5}' +
    '.sv4-row{display:grid;grid-template-columns:1fr auto;gap:2px 10px;align-items:baseline;padding:8px 0 7px}' +
    '.sv4-row>span{min-width:0;overflow-wrap:anywhere;font-size:14.5px;color:var(--text)}' +
    '.sv4-row>b{font-size:14px;font-weight:700;color:#0B5D46;font-variant-numeric:tabular-nums}' +
    '.sv4-row>i{grid-column:1/3;height:4px;border-radius:99px;background:var(--surface-3,#F0EBDF);overflow:hidden;display:block;margin-top:4px}' +
    '.sv4-row>i b{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#57B894,#17795B);width:0;transition:width .6s ease-out}' +
    '.sv4-sec.is-miss .sv4-row>b{color:#A97F1F}.sv4-sec.is-miss .sv4-row>i b{background:linear-gradient(90deg,#E7CE7E,#C99F33)}' +
    '.sv4-quote{display:flex;align-items:baseline;justify-content:space-between;gap:12px;padding:9px 2px;border-top:1px dashed var(--border);font-size:14.5px}' +
    '.sv4-quote:first-of-type{border-top:none}' +
    '.sv4-quote q{quotes:"«" "»";color:var(--text);min-width:0;overflow-wrap:anywhere}' +
    '.sv4-quote q::before,.sv4-quote q::after{color:var(--gold,#C99F33);font-weight:700}' +
    '.sv4-quote b{flex:0 0 auto;font-size:11.5px;color:#A97F1F;font-variant-numeric:tabular-nums}' +
    /* رسم خطي */
    '.sv4-chart{margin:10px 0 0}' +
    '.sv4-chart svg{display:block;width:100%;height:auto;overflow:visible}' +
    '.sv4-x{display:flex;justify-content:space-between;margin-top:6px;direction:ltr}' +
    '.sv4-x span{font-size:10.5px;color:var(--muted);flex:1 1 0;text-align:center}' +
    /* قائمة بسيطة / عرض الكل */
    '.sv4-allbtn{width:100%;display:flex;align-items:center;justify-content:center;gap:8px;min-height:46px;margin-top:2px;border:none;background:transparent;cursor:pointer;font:inherit;font-size:13px;font-weight:700;color:#0B5D46}' +
    '.sv4-chev2{width:8px;height:8px;border-inline-end:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg);margin-top:-4px;transition:transform .25s ease}' +
    '.sv4-chev2.is-up{transform:rotate(225deg);margin-top:2px}' +
    '.sv4-prow{display:flex;align-items:baseline;justify-content:space-between;gap:12px;padding:9px 2px;border-top:1px solid var(--border);font-size:14px}' +
    '.sv4-prow:first-child{border-top:none}.sv4-prow span{flex:1;min-width:0;overflow-wrap:anywhere}.sv4-prow b{flex:0 0 auto;color:var(--muted);font-variant-numeric:tabular-nums}' +
    '.sv4-muted{color:var(--muted)}' +
    /* ساعات */
    '.sv4-hrs{display:grid;grid-template-columns:repeat(24,minmax(0,1fr));gap:3px;align-items:end;direction:ltr;height:96px;margin-top:10px}' +
    '.sv4-hr{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%}' +
    '.sv4-hr i{display:block;width:100%;border-radius:3px 3px 1px 1px;background:#EADFC0;transform-origin:bottom;transform:scaleY(0);transition:transform .6s ease-out}' +
    '.sv4-hr.is-peak i{background:#17795B}' +
    '.sv4-hr span{font-size:10px;color:var(--muted);height:14px;font-variant-numeric:tabular-nums}' +
    /* بحث */
    '.sv4-search{display:flex;align-items:center;gap:8px;border:1px solid var(--border);background:var(--bg,#F7F4EC);border-radius:12px;padding:0 12px;min-height:44px;margin:4px 0 8px}' +
    '.sv4-search input{flex:1;border:none;background:transparent;font:inherit;font-size:14px;color:var(--text);min-width:0;outline:none}' +
    '.sv4-search input::placeholder{color:var(--muted)}' +
    /* صفوف المستخدمين */
    '.sv4-u{display:grid;grid-template-columns:34px 1fr auto;gap:10px;align-items:center;padding:10px 2px;border-top:1px solid var(--border)}' +
    '.sv4-u:first-of-type{border-top:none}' +
    '.sv4-av{width:34px;height:34px;border-radius:50%;background:#EAF7F1;color:#0B5D46;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:14px}' +
    '.sv4-u div{min-width:0}.sv4-u b{display:block;font-size:14px;font-weight:600;color:var(--text);overflow-wrap:anywhere}' +
    '.sv4-u small{display:block;font-size:11px;color:var(--muted);margin-top:2px}' +
    '.sv4-u em{font-style:normal;font-size:12px;font-weight:700;color:#0B5D46;font-variant-numeric:tabular-nums;text-align:end}' +
    '.sv4-u em small{font-weight:400}' +
    /* صحة البوت */
    '.sv4-banner{display:flex;align-items:center;gap:10px;padding:16px;border-radius:18px;background:#0F7558;color:#fff}' +
    '.sv4-banner b{display:block;font-size:15px}.sv4-banner small{display:block;font-size:11.5px;opacity:.85;margin-top:2px}' +
    '.sv4-banner i{width:10px;height:10px;border-radius:50%;background:#8FE3BE;box-shadow:0 0 0 4px rgba(143,227,190,.25);flex:0 0 auto}' +
    '.sv4-hrow{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 2px;border-top:1px solid var(--border);font-size:14px}' +
    '.sv4-hrow:first-of-type{border-top:none}' +
    '.sv4-pill{font-size:11px;font-weight:700;border-radius:99px;padding:4px 10px;white-space:nowrap}' +
    '.sv4-ok{background:#EAF7F1;color:#0B7A55}.sv4-bad{background:#FDECEA;color:#B3261E}.sv4-na-pill{background:#F1EDE2;color:#8A806C}' +
    /* حالات */
    '.sv4-skel{position:relative;overflow:hidden;border-radius:18px;background:var(--surface);border:1px solid var(--border);min-height:88px}' +
    '.sv4-skel::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(0,0,0,.05),transparent);animation:sv4sh 1.4s infinite}' +
    '@media (prefers-reduced-motion: reduce){.sv4-skel::after{animation:none}}' +
    '@keyframes sv4sh{from{transform:translateX(100%)}to{transform:translateX(-100%)}}' +
    '.sv4-empty{margin-top:8px;padding:18px;border:1.5px dashed var(--border);border-radius:16px;text-align:center;color:var(--muted)}' +
    '.sv4-empty b{display:block;color:var(--text);font-size:14px;margin:6px 0 2px}' +
    '.sv4-empty span{font-size:11.5px}' +
    '.sv4-na-box{margin-top:8px;padding:14px;border:1px dashed var(--border);border-radius:14px;background:var(--bg,#F7F4EC);text-align:center}' +
    '.sv4-na-box b{display:block;font-size:13.5px;color:var(--text)}' +
    '.sv4-na-box span{display:block;font-size:11.5px;color:var(--muted);margin-top:4px;line-height:1.5}' +
    '.sv4-err{padding:16px;border-radius:18px;background:#FDECEA;border:1px solid #F5C6C0;text-align:center}' +
    '.sv4-err p{margin:0 0 4px;color:#B3261E;font-weight:700;font-size:14px}' +
    '.sv4-err small{display:block;color:#B3261E;opacity:.8;margin-bottom:10px}' +
    '.sv4-retry{border:none;cursor:pointer;padding:9px 22px;border-radius:99px;background:#B3261E;color:#fff;font-weight:700;font-size:13px}' +
    '[data-theme="dark"] .sv4-sec h3{color:#8FD8BE}' +
    '[data-theme="dark"] .sv4-kpi b,[data-theme="dark"] .sv4-row>span,[data-theme="dark"] .sv4-u b,[data-theme="dark"] .sv4-quote q,[data-theme="dark"] .sv4-hrow{color:#EDE9DE}' +
    '[data-theme="dark"] .sv4-row>i{background:#2A2A26}[data-theme="dark"] .sv4-av{background:#14342A;color:#8FD8BE}' +
    '[data-theme="dark"] .sv4-search{background:#1E1E1B}[data-theme="dark"] .sv4-na-box{background:#1E1E1B}' +
    '[data-theme="dark"] .sv4-err{background:#3A1A18;border-color:#5C2A26}[data-theme="dark"] .sv4-err p,[data-theme="dark"] .sv4-err small{color:#F2A9A2}';

  /* ---------- تجميع الأحداث ---------- */
  var ACTIVE_KINDS = { start: 1, cmd: 1, choose: 1, open: 1, search: 1, text: 1, voice: 1, greet: 1 };
  var KIND_AR = { start: 'فتح البوت', cmd: 'أوامر', choose: 'اختيار من قائمة', open: 'فتح درس/خطبة', search: 'بحث', text: 'رسالة', voice: 'رسالة صوتية', greet: 'تحية', join: 'انضمام', miss: 'بحث بلا نتيجة' };
  var NOISE = /اللهم صل|صلى الله|جزاك|أسعد الله|السلام عليكم|سبحان|الحمد لله|اختبار|تجرب|test/i;
  function cleanLabel(s) {
    return String(s || '').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/[0-9\u0660-\u0669][0-9\u0660-\u0669\/\.\-:]*/g, ' ')
      .replace(/(محتاجين|محتاج|عايزين|عايز|عاوز|من فضلكم|لو سمحتم|بتاريخ|الشيخ|شيخنا|شيخ|الجمعه|الجمعة)/g, ' ')
      .replace(/[^\u0621-\u064A\s]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function topicOf(k) { var m = String(k).match(/(خطب|درس|تلاو|سور|تفسير|اذان|أذان)/); return m ? m[1] : ''; }
  function mosqueOf(k) { var m = String(k).match(/مسجد\s+(\S+(?:\s+\S+)?)/); return m ? m[1] : ''; }
  function mergeTopicGroups(list) {
    var out = [], byTopic = {};
    list.forEach(function (x) { var t = x.topic; if (!t) { out.push(x); return; } (byTopic[t] = byTopic[t] || []).push(x); });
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
  function sortDesc(g) { return Object.keys(g).map(function (k) { return g[k]; }).sort(function (a, b) { return b.count - a.count || String(a.label).localeCompare(String(b.label)); }); }
  function sectionList(ev) {
    var g = {};
    (ev || []).forEach(function (x) {
      if (x.kind !== 'choose') return;
      var d = String(x.detail || '').replace(/[\uD800-\uDFFF]/g, '').replace(/^قائمة\s*:?\s*/, '').trim();
      var m = d.match(/^مسجد\s*:?\s*(.+)$/); if (m) d = 'مسجد ' + m[1].trim();
      if (!d) return;
      g[d] = g[d] || { label: d, count: 0 }; g[d].count++;
    });
    return sortDesc(g);
  }
  function cmdList(ev) {
    var g = {};
    (ev || []).forEach(function (x) { if (x.kind !== 'cmd') return; var d = String(x.detail || '').trim(); if (!d) return; g[d] = g[d] || { label: d, count: 0 }; g[d].count++; });
    return sortDesc(g);
  }
  function missList(ev) {
    var g = {};
    (ev || []).forEach(function (x) {
      if (x.kind !== 'miss') return;
      var raw = String(x.detail || '').trim();
      if (!raw || NOISE.test(raw)) return;
      var k = cleanLabel(raw) || raw;
      if (!g[k]) g[k] = { label: raw, count: 0, mosque: mosqueOf(k), topic: topicOf(k) };
      g[k].count++;
    });
    return mergeTopicGroups(Object.keys(g).map(function (k) { return g[k]; }));
  }
  function typedList(ev) {
    var items = [], g = {}, who = {};
    (ev || []).forEach(function (x) {
      if (x.kind !== 'text') return;
      var t = String(x.detail || '').trim(); if (!t) return;
      who[x.user_id] = 1;
      items.push({ label: t, at: x.at });
      var k = t.slice(0, 60);
      if (!g[k]) g[k] = { label: t.slice(0, 90), count: 0 }; g[k].count++;
    });
    return { total: items.length, people: Object.keys(who).length, items: items.sort(function (a, b) { return new Date(b.at) - new Date(a.at); }), top: sortDesc(g) };
  }
  function hoursArr(ev) {
    var h = new Array(24).fill(0);
    (ev || []).forEach(function (x) { var d = new Date(x.at); var k = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', hour12: false }).format(d); var n = parseInt(k, 10); if (n >= 0 && n < 24) h[n]++; });
    return h;
  }
  function peakLine(h) {
    var best = -1, top = 0;
    h.forEach(function (n, i) { if (n > top) { top = n; best = i; } });
    if (best < 0 || !top) return '';
    return 'أكتر زحمة بين ' + hour12(best) + ' و ' + hour12((best + 1) % 24);
  }

  /* ---------- الفترة الزمنية ---------- */
  var PERIODS = [{ k: 'today', l: 'اليوم', s: '' }, { k: '7d', l: '٧ أيام', s: '' }, { k: '30d', l: '٣٠ يوم', s: 'غير متاح' }, { k: 'all', l: 'الكل', s: 'من ٢٦/١١' }];
  function periodRange(p, ev) {
    var now = Date.now(), todayKey = dayKey(new Date());
    if (p === 'today') { var s0 = dayStart(todayKey); return { start: s0, end: now, prevStart: s0 - (now - s0), prevEnd: s0, days: 1, key: p }; }
    if (p === '7d') { var s1 = dayStart(shiftKey(todayKey, -6)); return { start: s1, end: now, prevStart: s1 - (now - s1), prevEnd: s1, days: 7, key: p }; }
    if (p === '30d') { var s2 = dayStart(shiftKey(todayKey, -29)); return { start: s2, end: now, prevStart: s2 - (now - s2), prevEnd: s2, days: 30, key: p }; }
    var min = null; (ev || []).forEach(function (x) { var t = new Date(x.at).getTime(); if (min === null || t < min) min = t; });
    if (min === null) min = now;
    return { start: dayStart(dayKey(new Date(min))), end: now, prevStart: null, prevEnd: null, days: null, key: p };
  }
  function inR(x, a, b) { var t = new Date(x.at).getTime(); return t >= a && t <= b; }
  function delta(cur, prev, hasPrev) {
    if (!hasPrev) return { txt: 'مفيش بيانات للفترة اللي قبلها', cls: 'sv4-na' };
    var d = cur - prev;
    if (!prev) return cur ? { txt: '▲ جديد (مكانش فيه حاجة قبلها)', cls: 'sv4-up' } : { txt: 'زي الفترة اللي قبلها', cls: 'sv4-na' };
    var pct = Math.round(Math.abs(d) / prev * 100);
    if (!d) return { txt: 'زي الفترة اللي قبلها', cls: 'sv4-na' };
    return d > 0 ? { txt: '▲ ' + pct + '% عن الفترة اللي قبلها', cls: 'sv4-up' } : { txt: '▼ ' + pct + '% عن الفترة اللي قبلها', cls: 'sv4-down' };
  }
  function sum(ev, range) { return ev.filter(function (x) { return inR(x, range.start, range.end); }); }

  /* ---------- الحالة ---------- */
  var state = { tab: 'overview', period: '7d', s: null, users: [], ev: [], err: '', loadedAt: 0, q: '', cover: null };
  var OPEN = {};
  var TABS = [['overview', 'نظرة عامة'], ['users', 'المستخدمون'], ['usage', 'الاستخدام'], ['miss', 'غير متاح'], ['msgs', 'الرسائل'], ['health', 'صحة البوت'], ['me', 'حسابي']];

  function naBox(t, s) { return '<div class="sv4-na-box"><b>' + esc(t || 'غير متاح حاليًا') + '</b><span>' + esc(s || 'البوت مش بيسجّل الرقم ده لسه.') + '</span></div>'; }
  function emptyBox() { return '<div class="sv4-empty"><span style="color:var(--gold,#D4A72C);font-size:18px">✦</span><b>لسه مفيش بيانات كفاية</b><span>أول ما الناس تستخدم البوت، الأرقام هتظهر هنا.</span></div>'; }
  function sec(title, inner, opt) {
    opt = opt || {};
    return '<section class="sv4-sec' + (opt.gold ? ' is-miss' : '') + ' sv4-in" style="--i:' + (sec.i = (sec.i || 0) + 1) + '"><h3>' + title + (opt.sub ? ' <u>' + esc(opt.sub) + '</u>' : '') + '</h3>' + (opt.lead ? '<p class="sv4-sub">' + esc(opt.lead) + '</p>' : '') + inner + '</section>';
  }
  function rowsHTML(arr, quote) {
    arr = arr || []; var mx = arr.reduce(function (m, x) { return Math.max(m, x.count || 0); }, 1);
    if (quote) return arr.map(function (x) { return '<div class="sv4-quote"><q>' + esc(x.label) + '</q><b>' + (x.at ? ago(x.at) : times(x.count || 0)) + '</b></div>'; }).join('');
    return arr.map(function (x) { return '<div class="sv4-row"><span>' + esc(x.label) + '</span><b>' + (x.count || 0) + '</b><i><b data-w="' + Math.max(4, Math.round((x.count || 0) / mx * 100)) + '"></b></i></div>'; }).join('');
  }
  /* عرض الكل: أول 5 ظاهرين، والباقي بيتفتح تحتهم في نفس القايمة (من غير صندوق جوّه صندوق). */
  function topRest(list, opt) {
    opt = opt || {};
    var all = list || [];
    if (!all.length) return opt.empty || emptyBox();
    var id = state.tab + ':' + opt.id, open = !!OPEN[id], shown = open ? all.slice(0, 200) : all.slice(0, 5);
    var h = rowsHTML(shown, opt.quote);
    if (all.length > 5) h += '<button type="button" class="sv4-allbtn" data-sv4-more="' + esc(id) + '" aria-expanded="' + open + '">' + (open ? 'اطويها' : 'عرض الكل (' + all.length + ')') + '<span class="sv4-chev2' + (open ? ' is-up' : '') + '"></span></button>';
    if (open && all.length > 200) h += '<p class="sv4-note">وفيه ' + (all.length - 200) + ' كمان مش ظاهرين هنا.</p>';
    return h;
  }
  function kpi(label, val, sub, d, tap) {
    return '<button type="button" class="sv4-kpi" data-sv4-go="' + esc(tap || '') + '">' +
      '<span>' + esc(label) + '</span><b>' + (val == null ? '—' : val) + (sub ? ' <i>' + esc(sub) + '</i>' : '') + '</b>' +
      (d ? '<em class="' + d.cls + '">' + esc(d.txt) + '</em>' : '') + (tap ? '<span class="sv4-chev"></span>' : '') + '</button>';
  }
  var CH = 0;
  function lineChart(points, opt) {
    opt = opt || {};
    if (!points.length) return emptyBox();
    var W = 320, H = 108, P = 8, n = points.length, max = Math.max.apply(null, [1].concat(points.map(function (p) { return p.v; })));
    var xs = points.map(function (p, i) { return n === 1 ? W / 2 : P + i * (W - 2 * P) / (n - 1); });
    var ys = points.map(function (p) { return H - P - (p.v / max) * (H - 2 * P); });
    var line = xs.map(function (x, i) { return (i ? 'L' : 'M') + x.toFixed(1) + ' ' + ys[i].toFixed(1); }).join(' ');
    var area = line + ' L' + xs[n - 1].toFixed(1) + ' ' + (H - P) + ' L' + xs[0].toFixed(1) + ' ' + (H - P) + ' Z';
    var id = 'svg4g' + (++CH);
    var dots = points.map(function (p, i) {
      var last = i === n - 1;
      return '<circle cx="' + xs[i].toFixed(1) + '" cy="' + ys[i].toFixed(1) + '" r="' + (last ? 4 : 3) + '" fill="' + (last ? '#C79A2B' : '#fff') + '" stroke="#17795B" stroke-width="2"><title>' + esc(p.label) + ': ' + p.v + '</title></circle>';
    }).join('');
    return '<div class="sv4-chart"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(opt.aria || 'رسم خطي') + '">' +
      '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#17795B" stop-opacity=".18"/><stop offset="1" stop-color="#17795B" stop-opacity="0"/></linearGradient></defs>' +
      '<path d="' + area + '" fill="url(#' + id + ')"/><path d="' + line + '" fill="none" stroke="#17795B" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>' + dots + '</svg>' +
      '<div class="sv4-x">' + points.map(function (p) { return '<span>' + esc(p.l) + '</span>'; }).join('') + '</div></div>';
  }
  function dailyPoints(ev, range) {
    var keys = [], k0 = dayKey(new Date(range.start)), k1 = dayKey(new Date(Math.min(range.end, Date.now())));
    var k = k0, guard = 0;
    while (k <= k1 && guard++ < 62) { keys.push(k); k = shiftKey(k, 1); }
    var by = {};
    ev.forEach(function (x) { var t = new Date(x.at).getTime(); if (t < range.start || t > range.end) return; var d = dayKey(new Date(x.at)); by[d] = (by[d] || 0) + 1; });
    var multi = keys.length > 7;
    return keys.map(function (key, i) { return { key: key, v: by[key] || 0, l: multi ? (i % 2 ? '' : shortDate(key)) : wdOf(key) }; });
  }
  function hoursHTML(h) {
    var mx = Math.max.apply(null, [1].concat(h)), s = '';
    for (var i = 0; i < 24; i++) { var n = h[i] || 0; s += '<div class="sv4-hr' + (n > 0 && n >= mx * 0.6 ? ' is-peak' : '') + '" title="' + hour12(i) + ' = ' + n + '"><i style="height:' + Math.max(3, Math.round(n / mx * 62)) + 'px"></i><span>' + ([0, 6, 12, 18, 23].indexOf(i) >= 0 ? i : '') + '</span></div>'; }
    return '<div class="sv4-hrs">' + s + '</div>';
  }
  function naPanel() {
    return '<section class="sv4-sec sv4-in"><h3>آخر ٣٠ يوم</h3>' +
      naBox('غير متاح حاليًا', 'قاعدة البيانات بتحتفظ بالأحداث من ' + (state.cover ? shortDate(dayKey(new Date(state.cover))) : '٢٦/١١') + ' بس. عشان نعرض ٣٠ يوم هنحتاج جدول تجميع يومي، وده محتاج موافقة صاحب البوت.') +
      '<p class="sv4-note">الفلتر بيفضل شغال على «اليوم» و«٧ أيام» و«الكل» بنفس التعريف وبنفس المصدر.</p></section>';
  }

  /* ---------- مساعدات البيانات ---------- */
  function nonOwner(list) { return (list || []).filter(function (x) { return String(x.user_id) !== OWNER_ID; }); }
  function distinct(list, f) { var o = {}; list.forEach(function (x) { o[f(x)] = 1; }); return Object.keys(o).length; }
  function firstSeenMap() {
    var m = {};
    state.ev.forEach(function (x) { var id = String(x.user_id), t = +new Date(x.at); if (!m[id] || t < m[id]) m[id] = t; });
    return m;
  }
  function rangeUsers(range) {
    var m = {};
    state.ev.forEach(function (x) {
      var t = +new Date(x.at); if (t < range.start || t > range.end) return;
      var id = String(x.user_id), o = m[id] = m[id] || { n: 0, active: 0, days: {}, last: 0 };
      o.n++; if (ACTIVE_KINDS[x.kind]) o.active++; o.days[dayKey(new Date(x.at))] = 1; if (t > o.last) o.last = t;
    });
    return m;
  }
  function rangeData() {
    var range = periodRange(state.period, state.ev);
    var ev = nonOwner(state.ev).filter(function (x) { return inR(x, range.start, range.end); });
    var prev = (range.prevStart != null) ? nonOwner(state.ev).filter(function (x) { return inR(x, range.prevStart, range.prevEnd); }) : [];
    var hasPrev = range.prevStart != null && state.cover != null && state.cover <= range.prevStart;
    return { range: range, ev: ev, prev: prev, hasPrev: hasPrev };
  }
  function activeCount(ev) { return distinct(ev.filter(function (x) { return ACTIVE_KINDS[x.kind]; }), function (x) { return String(x.user_id); }); }
  function returningCount(ev) { var m = {}; ev.forEach(function (x) { if (!ACTIVE_KINDS[x.kind]) return; var id = String(x.user_id); (m[id] = m[id] || {})[dayKey(new Date(x.at))] = 1; }); return Object.keys(m).filter(function (id) { return Object.keys(m[id]).length > 1; }).length; }

  /* ---------- نظرة عامة ---------- */
  function overviewBody() {
    var d = rangeData(), range = d.range, ev = d.ev, prev = d.prev;
    var users = nonOwner(state.users), total = users.length || (state.s && state.s.users_total) || 0;
    var act = activeCount(ev), actP = activeCount(prev);
    var ms = ev.filter(function (x) { return x.kind === 'miss'; }).length, msP = prev.filter(function (x) { return x.kind === 'miss'; }).length;
    var newN = distinct(ev.filter(function (x) { return x.kind === 'join'; }), function (x) { return String(x.user_id); });
    var newP = distinct(prev.filter(function (x) { return x.kind === 'join'; }), function (x) { return String(x.user_id); });
    var dUsers = d.hasPrev ? delta(newN, newP, true) : { txt: 'انضم ' + newN + ' في الفترة', cls: 'sv4-na' };
    var h = '';
    h += '<div class="sv4-kpis sv4-in" style="--i:0">' +
      kpi('إجمالي المستخدمين', total, 'مسجل', dUsers, 'users') +
      kpi('النشطون في الفترة', act, 'من ' + total, delta(act, actP, d.hasPrev), 'users') +
      kpi('إجمالي التفاعلات', ev.length, 'حدث', delta(ev.length, prev.length, d.hasPrev), 'usage') +
      kpi('بحث بلا نتيجة', ms, 'مرة', delta(ms, msP, d.hasPrev), 'miss') + '</div>';
    h += '<p class="sv4-note" style="margin:0;text-align:center">حساب المشرف مش محسوب في أي رقم فوق. الفترة: ' + esc(periodLabel()) + ' بتوقيت القاهرة.</p>';
    /* الرسم اليومي */
    var pts = dailyPoints(ev, range);
    var chartTitle = range.days === 1 ? 'نشاط البوت بالساعة' : 'نشاط البوت يوميًا';
    var chartInner = range.days === 1 ? hoursHTML(hoursArr(ev)) : lineChart(pts, { aria: 'نشاط البوت يوميًا' });
    var lastDay = pts.length ? pts[pts.length - 1].v : 0;
    h += sec(chartTitle, chartInner + '<p class="sv4-note">' + (range.days === 1 ? (peakLine(hoursArr(ev)) || 'لسه مفيش نشاط النهارده') + ' (بتوقيت القاهرة)' : 'آخر يوم: ' + lastDay + ' حدث · أعلى يوم: ' + Math.max.apply(null, [0].concat(pts.map(function (p) { return p.v; }))) + ' حدث') + '</p>', { sub: range.days === 1 ? '' : 'آخر ' + pts.length + ' يوم' });
    /* قوايم النظرة العامة */
    h += sec('أكثر الأقسام استخدامًا', topRest(sectionList(ev), { id: 'sections' }), { lead: 'اختيارات الناس من قوايم البوت.' });
    h += sec('أكثر المساجد المطلوبة', topRest(mosqueSearch(ev), { id: 'mosq' }), { lead: 'من كلام الناس في البحث، مش من فتح التسجيلات.' });
    h += sec('مساجد بلا تسجيلات', naBox('غير متاح حاليًا', 'البوت مش بيربط البحث بوجود تسجيل للمسجد، فمفيش رقم حقيقي نعرضه هنا.'), { gold: true });
    var tl = typedList(ev);
    h += sec('أحدث الملاحظات', tl.items.length ? topRest(tl.items.slice(0, 40).map(function (x) { return { label: x.label, at: x.at }; }), { id: 'notes', quote: true }) : emptyBox(), { sub: tl.total + ' رسالة' });
    return h;
  }

  function periodLabel() {
    if (state.period === 'today') return 'النهارده';
    if (state.period === '7d') return 'آخر ٧ أيام';
    if (state.period === '30d') return 'آخر ٣٠ يوم';
    return 'كل المحفوظ';
  }

  /* ---------- المستخدمون ---------- */
  function usersBody() {
    var d = rangeData(), range = d.range, ev = d.ev;
    var users = nonOwner(state.users), total = users.length || (state.s && state.s.users_total) || 0;
    var m = rangeUsers(range), fs = firstSeenMap();
    var act = activeCount(ev), ret = returningCount(ev);
    var newN = distinct(ev.filter(function (x) { return x.kind === 'join'; }), function (x) { return String(x.user_id); });
    var idle = Math.max(0, total - act);
    var rate = act ? Math.round(ret / act * 100) : null;
    var h = '';
    h += '<div class="sv4-kpis sv4-in" style="--i:0">' +
      kpi('انضموا في الفترة', newN, 'مستخدم') + kpi('نشطون', act, 'من ' + total) +
      kpi('رجعوا أكتر من يوم', ret, 'مستخدم') + kpi('مستخدمش البوت', idle, 'في الفترة') + '</div>';
    h += sec('معدل العودة', rate == null ? naBox() : '<b style="font-size:34px;font-weight:700;font-variant-numeric:tabular-nums;color:var(--text)">' + rate + '٪</b><p class="sv4-note" style="margin-top:6px">نسبة اللي استخدموا البوت في أكتر من يوم واحد من إجمالي النشطين في الفترة (' + ret + ' من ' + act + ').</p>');
    var hrs = hoursArr(ev);
    h += sec('أوقات النشاط', hoursHTML(hrs) + '<p class="sv4-note">' + (peakLine(hrs) || 'لسه مفيش نشاط') + ' (بتوقيت القاهرة)</p>');
    var q = state.q.trim().toLowerCase();
    var list = users.map(function (u) {
      var id = String(u.user_id), s2 = m[id] || { n: 0, last: 0, active: 0 };
      return { u: u, n: s2.n, last: s2.last || (u.last_seen ? +new Date(u.last_seen) : 0), active: s2.active };
    }).sort(function (a, b) { return b.n - a.n || b.last - a.last; });
    var filtered = q ? list.filter(function (r) { return (String(r.u.first_name || '') + ' ' + String(r.u.username || '')).toLowerCase().indexOf(q) >= 0; }) : list;
    var rows = filtered.slice(0, q ? 50 : (OPEN['users:dir'] ? 300 : 5)).map(function (r) {
      var left = r.u.status === 'left';
      return '<div class="sv4-u"><span class="sv4-av">' + esc(initial(r.u)) + '</span>' +
        '<div><b>' + nameHTML(r.u) + '</b><small>' + (left ? 'وقّف البوت' : (r.last ? 'آخر نشاط ' + ago(new Date(r.last).toISOString()) : 'مفيش نشاط في الفترة')) + '</small></div>' +
        '<em>' + r.n + '<small> حدث</small></em></div>';
    }).join('');
    var inner = '<div class="sv4-search">' + icon('search') + '<input type="search" inputmode="search" placeholder="دوّر بالاسم" value="' + esc(state.q) + '" data-sv4-q aria-label="بحث في المستخدمين"></div>';
    inner += rows || emptyBox();
    if (!q && list.length > 5) inner += '<button type="button" class="sv4-allbtn" data-sv4-more="users:dir" aria-expanded="' + !!OPEN['users:dir'] + '">' + (OPEN['users:dir'] ? 'اطويها' : 'عرض الكل (' + list.length + ')') + '<span class="sv4-chev2' + (OPEN['users:dir'] ? ' is-up' : '') + '"></span></button>';
    inner += '<p class="sv4-note">الأسماء هنا بس. الأرقام من غير أي معرّفات حساب. عدد الأحداث = كل تفاعلاته في الفترة.</p>';
    h += sec('المستخدمون (' + act + ' نشط)', inner, { sub: total + ' مسجل' });
    return h;
  }

  /* ---------- الاستخدام والطلبات ---------- */
  function usageBody() {
    var d = rangeData(), range = d.range, ev = d.ev;
    var h = '';
    h += sec('أكثر الأوامر', topRest(cmdList(ev), { id: 'cmds' }), { lead: 'أوامر كتبها الناس بنفسهم في الشات.' });
    h += sec('أكثر القوائم طلبًا', topRest(sectionList(ev), { id: 'lists' }), { lead: 'اللي الناس بتختاره من القوايم.' });
    h += sec('أكثر المساجد بحثًا', topRest(mosqueSearch(ev), { id: 'mosq2' }), { lead: 'من نص البحث نفسه.' });
    h += sec('أكثر الشيوخ طلبًا', naBox('غير متاح حاليًا', 'البوت لشيخ واحد، فمفيش مقارنة بين شيوخ تتسجل.'), {});
    var pts = dailyPoints(ev, range);
    h += sec('الطلبات يوميًا', range.days === 1 ? hoursHTML(hoursArr(ev)) : lineChart(pts, { aria: 'الطلبات يوميًا' }) + '<p class="sv4-note">إجمالي ' + ev.length + ' تفاعل في ' + esc(periodLabel()) + '.</p>');
    return h;
  }

  /* ---------- الطلبات غير المتاحة ---------- */
  function missBody() {
    var d = rangeData(), ev = d.ev;
    var missN = ev.filter(function (x) { return x.kind === 'miss'; }).length;
    var srchN = ev.filter(function (x) { return x.kind === 'search'; }).length;
    var denom = missN + srchN, rate = denom ? Math.round(missN / denom * 100) : null;
    var h = '';
    h += '<div class="sv4-kpis sv4-in" style="--i:0">' + kpi('بحث بلا نتيجة', missN, 'مرة') + kpi('نسبة من كل بحث', rate == null ? '—' : rate + '٪', denom + ' بحث') + '</div>';
    h += sec('بيدوّر على إيه ومالقاهوش', topRest(missList(ev), { id: 'miss' }), { gold: true, lead: 'من غير التحيات والأدعية وتجارب المشرف.' });
    h += sec('مساجد بلا تسجيلات', naBox('غير متاح حاليًا', 'محتاجين ربط بين البحث والتسجيلات عشان نعرف المسجد اللي اتطلب ومفيش له تسجيل.'), { gold: true });
    h += '<p class="sv4-note" style="text-align:center">الرقم ده بيجمع حاجتين: بحث مالوش نتيجة، وحاجة البوت مش لاقي لها تسجيل. التفريق بينهم محتاج تغيير في تسجيل البوت نفسه.</p>';
    return h;
  }

  /* ---------- رسائل المستخدمين ---------- */
  function msgsBody() {
    var d = rangeData(), range = d.range, ev = d.ev;
    var tl = typedList(ev);
    var todayR = periodRange('today', state.ev);
    var todayN = typedList(nonOwner(state.ev).filter(function (x) { return inR(x, todayR.start, todayR.end); })).total;
    var h = '';
    h += '<div class="sv4-kpis sv4-in" style="--i:0">' + kpi('عدد الرسائل', tl.total, 'رسالة') + kpi('الجديدة النهارده', todayN, 'رسالة') + '</div>';
    var q = state.q.trim().toLowerCase();
    var items = q ? tl.items.filter(function (x) { return x.label.toLowerCase().indexOf(q) >= 0; }) : tl.items;
    var inner = '<div class="sv4-search">' + icon('search') + '<input type="search" inputmode="search" placeholder="دوّر في نص الرسائل" value="' + esc(state.q) + '" data-sv4-q aria-label="بحث في الرسائل"></div>';
    inner += items.length ? topRest(items.slice(0, 200).map(function (x) { return { label: x.label, at: x.at }; }), { id: 'msgs', quote: true }) : emptyBox();
    inner += '<p class="sv4-note">نصوص بس، من غير أسماء. الرسائل بتتسجل مرة واحدة كل دقيقة كحد أقصى.</p>';
    h += sec('أحدث الرسائل', inner, { sub: tl.people + ' كتبوا' });
    if (tl.top.length) h += sec('أكثر الرسائل تكرارًا', topRest(tl.top, { id: 'msgtop' }), { lead: 'نفس الكلام اللي بيتكرر.' });
    return h;
  }

  /* ---------- صحة البوت ---------- */
  function healthBody() {
    var last = null;
    state.ev.forEach(function (x) { var t = +new Date(x.at); if (last === null || t > last) last = t; });
    var ok = last != null, fresh = ok && (Date.now() - last) < 6 * 3600e3;
    var h = '';
    h += '<div class="sv4-banner sv4-in" style="--i:0"><i></i><div><b>' + (ok ? 'البوت شغال' : 'مفيش أحداث مسجلة') + '</b><small>' + (ok ? 'آخر حدث مسجل ' + ago(new Date(last).toISOString()) : 'مستني أول حدث من البوت') + '</small></div></div>';
    function row(l, v, pill) { return '<div class="sv4-hrow"><span>' + esc(l) + '</span><span class="sv4-pill ' + pill + '">' + esc(v) + '</span></div>'; }
    var inner = '';
    inner += row('اتصال قاعدة البيانات', ok ? 'شغال' : 'مش متأكد', ok ? 'sv4-ok' : 'sv4-na-pill');
    inner += row('آخر حدث وصل', ok ? ago(new Date(last).toISOString()) : '—', fresh ? 'sv4-ok' : 'sv4-na-pill');
    inner += row('آخر مزامنة', 'غير متاح', 'sv4-na-pill');
    inner += row('أخطاء التشغيل', 'غير متاح', 'sv4-na-pill');
    inner += row('مهام لم تكتمل', 'غير متاح', 'sv4-na-pill');
    inner += '<p class="sv4-note">اللي فوق مبني على آخر حدث مسجل فعلًا. سجل الأخطاء والمزامنة محتاج تغيير في البوت نفسه (branch) قبل ما نقدر نعرضه.</p>';
    h += sec('حالة البوت', inner);
    return h;
  }

  /* ---------- حسابي ---------- */
  function meBody() {
    var own = state.ev.filter(function (x) { return String(x.user_id) === OWNER_ID; });
    var todayR = periodRange('today', state.ev), weekR = periodRange('7d', state.ev);
    var tN = own.filter(function (x) { return inR(x, todayR.start, todayR.end); }).length;
    var wN = own.filter(function (x) { return inR(x, weekR.start, weekR.end); }).length;
    var g = {};
    own.forEach(function (x) { if (x.kind !== 'choose' && x.kind !== 'cmd' && x.kind !== 'open') return; var d = String(x.detail || '').replace(/[\uD800-\uDFFF]/g, '').replace(/^قائمة\s*:?\s*/, '').trim(); if (!d) return; g[d] = g[d] || { label: d, count: 0 }; g[d].count++; });
    var h = '<div class="sv4-kpis sv4-in" style="--i:0">' + kpi('النهارده', tN, 'مرة') + kpi('آخر ٧ أيام', wN, 'مرة') + '</div>';
    h += sec('بتدوس على إيه', topRest(sortDesc(g), { id: 'me' }), { lead: 'ده حسابك انت بس، ومش داخل في أرقام المستخدمين.' });
    return h;
  }

  /* ---------- الهيكل ---------- */
  function headHTML() {
    return '<div class="sv4-head"><div><small>بوت أثر</small><h2>الإحصائيات</h2></div>' +
      '<span class="sv4-stamp"><span class="sv4-pulse"></span>اتحدّث ' + ago(new Date(state.loadedAt || Date.now()).toISOString()) + '</span></div>';
  }
  function tabsHTML() {
    return '<div class="sv4-tabs" role="tablist">' + TABS.map(function (t) {
      return '<button type="button" role="tab" class="sv4-tab" aria-selected="' + (state.tab === t[0]) + '" data-sv4-tab="' + t[0] + '">' + t[1] + '</button>';
    }).join('') + '</div>';
  }
  function chipsHTML() {
    return '<div class="sv4-chips">' + PERIODS.map(function (p) {
      return '<button type="button" class="sv4-chip" aria-pressed="' + (state.period === p.k) + '" data-sv4-period="' + p.k + '">' + p.l + (p.k === '30d' ? '<span>غير متاح</span>' : '') + '</button>';
    }).join('') + '</div>';
  }
  function body() {
    sec.i = 0;
    var inner;
    if (state.period === '30d') inner = naPanel();
    else if (state.tab === 'users') inner = usersBody();
    else if (state.tab === 'usage') inner = usageBody();
    else if (state.tab === 'miss') inner = missBody();
    else if (state.tab === 'msgs') inner = msgsBody();
    else if (state.tab === 'health') inner = healthBody();
    else if (state.tab === 'me') inner = meBody();
    else inner = overviewBody();
    return '<div class="sv4">' + headHTML() + tabsHTML() + chipsHTML() + inner + '</div>';
  }

  function skeleton() {
    return '<div class="sv4"><div class="sv4-skel" style="min-height:64px"></div><div class="sv4-skel" style="min-height:44px"></div>' +
      '<div class="sv4-kpis"><div class="sv4-skel"></div><div class="sv4-skel"></div><div class="sv4-skel"></div><div class="sv4-skel"></div></div>' +
      '<div class="sv4-skel" style="min-height:180px"></div></div>';
  }
  function errBox() {
    var stale = state.s ? '<small>الأرقام اللي تحت آخر نسخة اتحمّلت ' + ago(new Date(state.loadedAt).toISOString()) + '.</small>' : '<small>جرب تاني بعد شوية.</small>';
    return '<div class="sv4-err"><p>مش قادرين نجيب البيانات دلوقتي</p>' + stale + '<button class="sv4-retry" type="button" data-sv4-retry>حاول تاني</button></div>';
  }
  function paint() {
    var host = document.getElementById('sv-host'); if (!host) return;
    if (state.err && !state.s) host.innerHTML = errBox();
    else if (!state.s) host.innerHTML = skeleton();
    else { host.innerHTML = (state.err ? errBox() : '') + body(); grow(); }
  }
  function grow() {
    requestAnimationFrame(function () {
      document.querySelectorAll('.sv4-row i b[data-w]').forEach(function (b, i) { setTimeout(function () { b.style.width = b.getAttribute('data-w') + '%'; }, i * 35); });
      document.querySelectorAll('.sv4-hr i').forEach(function (b, i) { setTimeout(function () { b.style.transform = 'scaleY(1)'; }, i * 22); });
    });
  }
  function load() {
    var since = new Date(Date.now() - 30 * 864e5).toISOString();
    Promise.all([
      R.select('usage_events', 'select=user_id,kind,detail,at&at=gte.' + encodeURIComponent(since) + '&order=at.desc&limit=20000').catch(function () { return []; }),
      R.rpc('dashboard_user_stats').catch(function () { return []; }),
      R.rpc('dashboard_stats').catch(function () { return null; })
    ]).then(function (r) {
      state.ev = Array.isArray(r[0]) ? r[0] : [];
      state.users = Array.isArray(r[1]) ? r[1] : [];
      state.s = (r[2] && !Array.isArray(r[2])) ? r[2] : (r[2] && r[2][0]) || null;
      state.cover = null;
      state.ev.forEach(function (x) { var t = +new Date(x.at); if (state.cover === null || t < state.cover) state.cover = t; });
      state.err = ''; state.loadedAt = Date.now();
      paint();
    }, function (e) { state.err = (e && e.message) || 'تعذّر تحميل الإحصائيات.'; paint(); });
  }

  V.stats.render = function () {
    if (!document.getElementById('sv4-style')) { var st = document.createElement('style'); st.id = 'sv4-style'; st.textContent = STYLE; document.head.appendChild(st); }
    setTimeout(function () { paint(); load(); }, 0);
    return '<section><div id="sv-host"></div></section>';
  };

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('[data-sv4-retry]')) { state.err = ''; state.s = null; paint(); load(); return; }
    var mb = t.closest('[data-sv4-more]');
    if (mb) { var id = mb.getAttribute('data-sv4-more'); OPEN[id] = !OPEN[id]; var y = window.scrollY; paint(); window.scrollTo(0, y); return; }
    var tb = t.closest('[data-sv4-tab]');
    if (tb) { var v = tb.getAttribute('data-sv4-tab'); if (v !== state.tab) { state.tab = v; state.q = ''; paint(); window.scrollTo(0, 0); } return; }
    var pb = t.closest('[data-sv4-period]');
    if (pb) { var p = pb.getAttribute('data-sv4-period'); if (p !== state.period) { state.period = p; state.q = ''; paint(); } return; }
    var gb = t.closest('[data-sv4-go]');
    if (gb) { var g = gb.getAttribute('data-sv4-go'); if (g && g !== state.tab) { state.tab = g; state.q = ''; paint(); window.scrollTo(0, 0); } }
  });
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (!t || !t.hasAttribute || !t.hasAttribute('data-sv4-q')) return;
    var pos = t.selectionStart;
    state.q = t.value;
    var y = window.scrollY;
    paint();
    var n = document.querySelector('[data-sv4-q]');
    if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (err) { /* ignore */ } }
    window.scrollTo(0, y);
  });
  window.AtharStatsView = { body: body, state: state, paint: paint };
})();
    '.sv4-head{display:flex;align-items:flex-end;justify-content:space-between;gap:10px;padding:2px 2px 2px}' +
    '.sv4-head small{display:block;color:var(--muted);font-size:11.5px}' +
    '.sv4-head h2{margin:2px 0 0;font-family:"Norsal","IBM Plex Sans Arabic",sans-serif;font-weight:800;font-size:30px;line-height:1.2;color:var(--text)}' +
    '.sv4-stamp{display:flex;align-items:center;gap:6px;color:var(--muted);font-size:11.5px;white-space:nowrap}' +
    '.sv4-pulse{width:7px;height:7px;border-radius:50%;background:var(--brand)}' +
    '@media (prefers-reduced-motion: no-preference){.sv4-pulse{animation:sv4pl 2.4s ease-in-out infinite}}' +
    '@keyframes sv4pl{0%,100%{box-shadow:0 0 0 0 rgba(31,143,107,.35)}50%{box-shadow:0 0 0 5px rgba(31,143,107,0)}}' +
    /* تبويبات الأقسام */
    '.sv4-tabs{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding:2px 2px 4px;margin:0 -2px}' +
    '.sv4-tabs::-webkit-scrollbar{display:none}' +
    '.sv4-tab{flex:0 0 auto;border:1px solid var(--border);background:var(--surface);color:var(--text);border-radius:99px;padding:9px 14px;font:inherit;font-size:13px;font-weight:600;min-height:40px;cursor:pointer;transition:transform .12s ease}' +
    '.sv4-tab:active{transform:scale(.97)}' +
    '.sv4-tab[aria-selected="true"]{background:#0F7558;border-color:#0F7558;color:#fff}' +
    /* فلتر الوقت */
    '.sv4-chips{display:flex;gap:6px;padding:0 2px}' +
    '.sv4-chip{flex:1 1 0;border:1px solid var(--border);background:var(--surface);color:var(--muted);border-radius:99px;padding:9px 6px;font:inherit;font-size:12.5px;font-weight:700;min-height:40px;cursor:pointer;transition:transform .12s ease}' +
    '.sv4-chip:active{transform:scale(.97)}' +
    '.sv4-chip[aria-pressed="true"]{background:#0F7558;border-color:#0F7558;color:#fff}' +
    '.sv4-chip[aria-pressed="true"] span{color:#CFE9DE}' +
    '.sv4-chip span{display:block;font-size:10px;font-weight:400;margin-top:1px}' +
    /* بطاقات الأرقام */
    '.sv4-kpis{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}' +
    '.sv4-kpi{position:relative;padding:14px 14px 12px;border-radius:18px;background:var(--surface);border:1px solid var(--border);text-align:start;cursor:pointer;transition:transform .12s ease;min-height:96px}' +
    '.sv4-kpi:active{transform:scale(.98)}' +
    '.sv4-kpi span{display:block;font-size:11.5px;color:var(--muted);line-height:1.4}' +
    '.sv4-kpi b{display:block;font-size:26px;font-weight:700;font-variant-numeric:tabular-nums;margin-top:4px;color:var(--text);line-height:1.15}' +
    '.sv4-kpi b i{font-style:normal;font-size:12px;font-weight:400;color:var(--muted)}' +
    '.sv4-kpi em{display:block;font-style:normal;font-size:11px;margin-top:5px;color:var(--muted)}' +
    '.sv4-up{color:#0B7A55}.sv4-down{color:#B3261E}.sv4-na{color:var(--muted)}' +
    '.sv4-chev{position:absolute;inset-inline-end:12px;top:12px;width:7px;height:7px;border-inline-end:1.5px solid var(--muted);border-bottom:1.5px solid var(--muted);transform:rotate(-45deg);opacity:.55}' +
    /* الأقسام والكروت */
    '.sv4-sec{padding:16px;border-radius:18px;background:var(--surface);border:1px solid var(--border)}' +
    '.sv4-sec h3{margin:0 0 4px;font-family:"Norsal","IBM Plex Sans Arabic",sans-serif;font-weight:800;font-size:17px;color:#084A38;display:flex;align-items:center;gap:8px;flex-wrap:wrap}' +
    '.sv4-sec h3 .sv4-dot{width:7px;height:7px;border-radius:50%;background:var(--gold,#D4A72C);flex:0 0 auto}' +
    '.sv4-sec h3 u{text-decoration:none;font:inherit;font-size:11px;font-weight:400;color:var(--muted)}' +
    '.sv4-sub{font-size:11.5px;color:var(--muted);margin:0 0 8px;line-height:1.5}' +
    '.sv4-note{font-size:11.5px;color:var(--muted);margin:10px 0 0;line-height:1.5}' +
    '.sv4-row{display:grid;grid-template-columns:1fr auto;gap:2px 10px;align-items:baseline;padding:8px 0 7px}' +
    '.sv4-row>span{min-width:0;overflow-wrap:anywhere;font-size:14.5px;color:var(--text)}' +
    '.sv4-row>b{font-size:14px;font-weight:700;color:#0B5D46;font-variant-numeric:tabular-nums}' +
    '.sv4-row>i{grid-column:1/3;height:4px;border-radius:99px;background:var(--surface-3,#F0EBDF);overflow:hidden;display:block;margin-top:4px}' +
    '.sv4-row>i b{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#57B894,#17795B);width:0;transition:width .6s ease-out}' +
    '.sv4-sec.is-miss .sv4-row>b{color:#A97F1F}.sv4-sec.is-miss .sv4-row>i b{background:linear-gradient(90deg,#E7CE7E,#C99F33)}' +
    '.sv4-quote{display:flex;align-items:baseline;justify-content:space-between;gap:12px;padding:9px 2px;border-top:1px dashed var(--border);font-size:14.5px}' +
    '.sv4-quote:first-of-type{border-top:none}' +
    '.sv4-quote q{quotes:"«" "»";color:var(--text);min-width:0;overflow-wrap:anywhere}' +
    '.sv4-quote q::before,.sv4-quote q::after{color:var(--gold,#C99F33);font-weight:700}' +
    '.sv4-quote b{flex:0 0 auto;font-size:11.5px;color:#A97F1F;font-variant-numeric:tabular-nums}' +
    /* رسم خطي */
    '.sv4-chart{margin:10px 0 0}' +
    '.sv4-chart svg{display:block;width:100%;height:auto;overflow:visible}' +
    '.sv4-x{display:flex;justify-content:space-between;margin-top:6px;direction:ltr}' +
    '.sv4-x span{font-size:10.5px;color:var(--muted);flex:1 1 0;text-align:center}' +
    /* قائمة بسيطة / عرض الكل */
    '.sv4-allbtn{width:100%;display:flex;align-items:center;justify-content:center;gap:8px;min-height:46px;margin-top:2px;border:none;background:transparent;cursor:pointer;font:inherit;font-size:13px;font-weight:700;color:#0B5D46}' +
    '.sv4-chev2{width:8px;height:8px;border-inline-end:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg);margin-top:-4px;transition:transform .25s ease}' +
    '.sv4-chev2.is-up{transform:rotate(225deg);margin-top:2px}' +
    '.sv4-prow{display:flex;align-items:baseline;justify-content:space-between;gap:12px;padding:9px 2px;border-top:1px solid var(--border);font-size:14px}' +
    '.sv4-prow:first-child{border-top:none}.sv4-prow span{flex:1;min-width:0;overflow-wrap:anywhere}.sv4-prow b{flex:0 0 auto;color:var(--muted);font-variant-numeric:tabular-nums}' +
    '.sv4-muted{color:var(--muted)}' +
    /* ساعات */
    '.sv4-hrs{display:grid;grid-template-columns:repeat(24,minmax(0,1fr));gap:3px;align-items:end;direction:ltr;height:96px;margin-top:10px}' +
    '.sv4-hr{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%}' +
    '.sv4-hr i{display:block;width:100%;border-radius:3px 3px 1px 1px;background:#EADFC0;transform-origin:bottom;transform:scaleY(0);transition:transform .6s ease-out}' +
    '.sv4-hr.is-peak i{background:#17795B}' +
    '.sv4-hr span{font-size:10px;color:var(--muted);height:14px;font-variant-numeric:tabular-nums}' +
    /* بحث */
    '.sv4-search{display:flex;align-items:center;gap:8px;border:1px solid var(--border);background:var(--bg,#F7F4EC);border-radius:12px;padding:0 12px;min-height:44px;margin:4px 0 8px}' +
    '.sv4-search input{flex:1;border:none;background:transparent;font:inherit;font-size:14px;color:var(--text);min-width:0;outline:none}' +
    '.sv4-search input::placeholder{color:var(--muted)}' +
    /* صفوف المستخدمين */
    '.sv4-u{display:grid;grid-template-columns:34px 1fr auto;gap:10px;align-items:center;padding:10px 2px;border-top:1px solid var(--border)}' +
    '.sv4-u:first-of-type{border-top:none}' +
    '.sv4-av{width:34px;height:34px;border-radius:50%;background:#EAF7F1;color:#0B5D46;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:14px}' +
    '.sv4-u div{min-width:0}.sv4-u b{display:block;font-size:14px;font-weight:600;color:var(--text);overflow-wrap:anywhere}' +
    '.sv4-u small{display:block;font-size:11px;color:var(--muted);margin-top:2px}' +
    '.sv4-u em{font-style:normal;font-size:12px;font-weight:700;color:#0B5D46;font-variant-numeric:tabular-nums;text-align:end}' +
    '.sv4-u em small{font-weight:400}' +
    /* صحة البوت */
    '.sv4-banner{display:flex;align-items:center;gap:10px;padding:16px;border-radius:18px;background:#0F7558;color:#fff}' +
    '.sv4-banner b{display:block;font-size:15px}.sv4-banner small{display:block;font-size:11.5px;opacity:.85;margin-top:2px}' +
    '.sv4-banner i{width:10px;height:10px;border-radius:50%;background:#8FE3BE;box-shadow:0 0 0 4px rgba(143,227,190,.25);flex:0 0 auto}' +
    '.sv4-hrow{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 2px;border-top:1px solid var(--border);font-size:14px}' +
    '.sv4-hrow:first-of-type{border-top:none}' +
    '.sv4-pill{font-size:11px;font-weight:700;border-radius:99px;padding:4px 10px;white-space:nowrap}' +
    '.sv4-ok{background:#EAF7F1;color:#0B7A55}.sv4-bad{background:#FDECEA;color:#B3261E}.sv4-na-pill{background:#F1EDE2;color:#8A806C}' +
    /* حالات */
    '.sv4-skel{position:relative;overflow:hidden;border-radius:18px;background:var(--surface);border:1px solid var(--border);min-height:88px}' +
    '.sv4-skel::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(0,0,0,.05),transparent);animation:sv4sh 1.4s infinite}' +
    '@media (prefers-reduced-motion: reduce){.sv4-skel::after{animation:none}}' +
    '@keyframes sv4sh{from{transform:translateX(100%)}to{transform:translateX(-100%)}}' +
    '.sv4-empty{margin-top:8px;padding:18px;border:1.5px dashed var(--border);border-radius:16px;text-align:center;color:var(--muted)}' +
    '.sv4-empty b{display:block;color:var(--text);font-size:14px;margin:6px 0 2px}' +
    '.sv4-empty span{font-size:11.5px}' +
    '.sv4-na-box{margin-top:8px;padding:14px;border:1px dashed var(--border);border-radius:14px;background:var(--bg,#F7F4EC);text-align:center}' +
    '.sv4-na-box b{display:block;font-size:13.5px;color:var(--text)}' +
    '.sv4-na-box span{display:block;font-size:11.5px;color:var(--muted);margin-top:4px;line-height:1.5}' +
    '.sv4-err{padding:16px;border-radius:18px;background:#FDECEA;border:1px solid #F5C6C0;text-align:center}' +
    '.sv4-err p{margin:0 0 4px;color:#B3261E;font-weight:700;font-size:14px}' +
    '.sv4-err small{display:block;color:#B3261E;opacity:.8;margin-bottom:10px}' +
    '.sv4-retry{border:none;cursor:pointer;padding:9px 22px;border-radius:99px;background:#B3261E;color:#fff;font-weight:700;font-size:13px}' +
    '[data-theme="dark"] .sv4-sec h3{color:#8FD8BE}' +
    '[data-theme="dark"] .sv4-kpi b,[data-theme="dark"] .sv4-row>span,[data-theme="dark"] .sv4-u b,[data-theme="dark"] .sv4-quote q,[data-theme="dark"] .sv4-hrow{color:#EDE9DE}' +
    '[data-theme="dark"] .sv4-row>i{background:#2A2A26}[data-theme="dark"] .sv4-av{background:#14342A;color:#8FD8BE}' +
    '[data-theme="dark"] .sv4-search{background:#1E1E1B}[data-theme="dark"] .sv4-na-box{background:#1E1E1B}' +
    '[data-theme="dark"] .sv4-err{background:#3A1A18;border-color:#5C2A26}[data-theme="dark"] .sv4-err p,[data-theme="dark"] .sv4-err small{color:#F2A9A2}';

  /* ---------- تجميع الأحداث ---------- */
  var ACTIVE_KINDS = { start: 1, cmd: 1, choose: 1, open: 1, search: 1, text: 1, voice: 1, greet: 1 };
  var KIND_AR = { start: 'فتح البوت', cmd: 'أوامر', choose: 'اختيار من قائمة', open: 'فتح درس/خطبة', search: 'بحث', text: 'رسالة', voice: 'رسالة صوتية', greet: 'تحية', join: 'انضمام', miss: 'بحث بلا نتيجة' };
  var NOISE = /اللهم صل|صلى الله|جزاك|أسعد الله|السلام عليكم|سبحان|الحمد لله|اختبار|تجرب|test/i;
  function cleanLabel(s) {
    return String(s || '').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/[0-9\u0660-\u0669][0-9\u0660-\u0669\/\.\-:]*/g, ' ')
      .replace(/(محتاجين|محتاج|عايزين|عايز|عاوز|من فضلكم|لو سمحتم|بتاريخ|الشيخ|شيخنا|شيخ|الجمعه|الجمعة)/g, ' ')
      .replace(/[^\u0621-\u064A\s]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function topicOf(k) { var m = String(k).match(/(خطب|درس|تلاو|سور|تفسير|اذان|أذان)/); return m ? m[1] : ''; }
  function mosqueOf(k) { var m = String(k).match(/مسجد\s+(\S+(?:\s+\S+)?)/); return m ? m[1] : ''; }
  function mergeTopicGroups(list) {
    var out = [], byTopic = {};
    list.forEach(function (x) { var t = x.topic; if (!t) { out.push(x); return; } (byTopic[t] = byTopic[t] || []).push(x); });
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
  function sortDesc(g) { return Object.keys(g).map(function (k) { return g[k]; }).sort(function (a, b) { return b.count - a.count || String(a.label).localeCompare(String(b.label)); }); }
  function sectionList(ev) {
    var g = {};
    (ev || []).forEach(function (x) {
      if (x.kind !== 'choose') return;
      var d = String(x.detail || '').replace(/[\uD800-\uDFFF]/g, '').replace(/^قائمة\s*:?\s*/, '').trim();
      var m = d.match(/^مسجد\s*:?\s*(.+)$/); if (m) d = 'مسجد ' + m[1].trim();
      if (!d) return;
      g[d] = g[d] || { label: d, count: 0 }; g[d].count++;
    });
    return sortDesc(g);
  }
  function cmdList(ev) {
    var g = {};
    (ev || []).forEach(function (x) { if (x.kind !== 'cmd') return; var d = String(x.detail || '').trim(); if (!d) return; g[d] = g[d] || { label: d, count: 0 }; g[d].count++; });
    return sortDesc(g);
  }
  function missList(ev) {
    var g = {};
    (ev || []).forEach(function (x) {
      if (x.kind !== 'miss') return;
      var raw = String(x.detail || '').trim();
      if (!raw || NOISE.test(raw)) return;
      var k = cleanLabel(raw) || raw;
      if (!g[k]) g[k] = { label: raw, count: 0, mosque: mosqueOf(k), topic: topicOf(k) };
      g[k].count++;
    });
    return mergeTopicGroups(Object.keys(g).map(function (k) { return g[k]; }));
  }
  function typedList(ev) {
    var items = [], g = {}, who = {};
    (ev || []).forEach(function (x) {
      if (x.kind !== 'text') return;
      var t = String(x.detail || '').trim(); if (!t) return;
      who[x.user_id] = 1;
      items.push({ label: t, at: x.at });
      var k = t.slice(0, 60);
      if (!g[k]) g[k] = { label: t.slice(0, 90), count: 0 }; g[k].count++;
    });
    return { total: items.length, people: Object.keys(who).length, items: items.sort(function (a, b) { return new Date(b.at) - new Date(a.at); }), top: sortDesc(g) };
  }
  function hoursArr(ev) {
    var h = new Array(24).fill(0);
    (ev || []).forEach(function (x) { var d = new Date(x.at); var k = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', hour12: false }).format(d); var n = parseInt(k, 10); if (n >= 0 && n < 24) h[n]++; });
    return h;
  }
  function peakLine(h) {
    var best = -1, top = 0;
    h.forEach(function (n, i) { if (n > top) { top = n; best = i; } });
    if (best < 0 || !top) return '';
    return 'أكتر زحمة بين ' + hour12(best) + ' و ' + hour12((best + 1) % 24);
  }

  /* ---------- الفترة الزمنية ---------- */
  var PERIODS = [{ k: 'today', l: 'اليوم', s: '' }, { k: '7d', l: '٧ أيام', s: '' }, { k: '30d', l: '٣٠ يوم', s: 'غير متاح' }, { k: 'all', l: 'الكل', s: 'من ٢٦/١١' }];
  function periodRange(p, ev) {
    var now = Date.now(), todayKey = dayKey(new Date());
    if (p === 'today') { var s0 = dayStart(todayKey); return { start: s0, end: now, prevStart: s0 - (now - s0), prevEnd: s0, days: 1, key: p }; }
    if (p === '7d') { var s1 = dayStart(shiftKey(todayKey, -6)); return { start: s1, end: now, prevStart: s1 - (now - s1), prevEnd: s1, days: 7, key: p }; }
    if (p === '30d') { var s2 = dayStart(shiftKey(todayKey, -29)); return { start: s2, end: now, prevStart: s2 - (now - s2), prevEnd: s2, days: 30, key: p }; }
    var min = null; (ev || []).forEach(function (x) { var t = new Date(x.at).getTime(); if (min === null || t < min) min = t; });
    if (min === null) min = now;
    return { start: dayStart(dayKey(new Date(min))), end: now, prevStart: null, prevEnd: null, days: null, key: p };
  }
  function inR(x, a, b) { var t = new Date(x.at).getTime(); return t >= a && t <= b; }
  function delta(cur, prev, hasPrev) {
    if (!hasPrev) return { txt: 'مفيش بيانات للفترة اللي قبلها', cls: 'sv4-na' };
    var d = cur - prev;
    if (!prev) return cur ? { txt: '▲ جديد (مكانش فيه حاجة قبلها)', cls: 'sv4-up' } : { txt: 'زي الفترة اللي قبلها', cls: 'sv4-na' };
    var pct = Math.round(Math.abs(d) / prev * 100);
    if (!d) return { txt: 'زي الفترة اللي قبلها', cls: 'sv4-na' };
    return d > 0 ? { txt: '▲ ' + pct + '% عن الفترة اللي قبلها', cls: 'sv4-up' } : { txt: '▼ ' + pct + '% عن الفترة اللي قبلها', cls: 'sv4-down' };
  }
  function sum(ev, range) { return ev.filter(function (x) { return inR(x, range.start, range.end); }); }

  /* ---------- الحالة ---------- */
  var state = { tab: 'overview', period: '7d', s: null, users: [], ev: [], err: '', loadedAt: 0, q: '', cover: null };
  var OPEN = {};
  var TABS = [['overview', 'نظرة عامة'], ['users', 'المستخدمون'], ['usage', 'الاستخدام'], ['miss', 'غير متاح'], ['msgs', 'الرسائل'], ['health', 'صحة البوت'], ['me', 'حسابي']];

  function naBox(t, s) { return '<div class="sv4-na-box"><b>' + esc(t || 'غير متاح حاليًا') + '</b><span>' + esc(s || 'البوت مش بيسجّل الرقم ده لسه.') + '</span></div>'; }
  function emptyBox() { return '<div class="sv4-empty"><span style="color:var(--gold,#D4A72C);font-size:18px">✦</span><b>لسه مفيش بيانات كفاية</b><span>أول ما الناس تستخدم البوت، الأرقام هتظهر هنا.</span></div>'; }
  function sec(title, inner, opt) {
    opt = opt || {};
    return '<section class="sv4-sec' + (opt.gold ? ' is-miss' : '') + ' sv4-in" style="--i:' + (sec.i = (sec.i || 0) + 1) + '"><h3>' + title + (opt.sub ? ' <u>' + esc(opt.sub) + '</u>' : '') + '</h3>' + (opt.lead ? '<p class="sv4-sub">' + esc(opt.lead) + '</p>' : '') + inner + '</section>';
  }
  function rowsHTML(arr, quote) {
    arr = arr || []; var mx = arr.reduce(function (m, x) { return Math.max(m, x.count || 0); }, 1);
    if (quote) return arr.map(function (x) { return '<div class="sv4-quote"><q>' + esc(x.label) + '</q><b>' + (x.at ? ago(x.at) : times(x.count || 0)) + '</b></div>'; }).join('');
    return arr.map(function (x) { return '<div class="sv4-row"><span>' + esc(x.label) + '</span><b>' + (x.count || 0) + '</b><i><b data-w="' + Math.max(4, Math.round((x.count || 0) / mx * 100)) + '"></b></i></div>'; }).join('');
  }
  /* عرض الكل: أول 5 ظاهرين، والباقي بيتفتح تحتهم في نفس القايمة (من غير صندوق جوّه صندوق). */
  function topRest(list, opt) {
    opt = opt || {};
    var all = list || [];
    if (!all.length) return opt.empty || emptyBox();
    var id = state.tab + ':' + opt.id, open = !!OPEN[id], shown = open ? all.slice(0, 200) : all.slice(0, 5);
    var h = rowsHTML(shown, opt.quote);
    if (all.length > 5) h += '<button type="button" class="sv4-allbtn" data-sv4-more="' + esc(id) + '" aria-expanded="' + open + '">' + (open ? 'اطويها' : 'عرض الكل (' + all.length + ')') + '<span class="sv4-chev2' + (open ? ' is-up' : '') + '"></span></button>';
    if (open && all.length > 200) h += '<p class="sv4-note">وفيه ' + (all.length - 200) + ' كمان مش ظاهرين هنا.</p>';
    return h;
  }
  function kpi(label, val, sub, d, tap) {
    return '<button type="button" class="sv4-kpi" data-sv4-go="' + esc(tap || '') + '">' +
      '<span>' + esc(label) + '</span><b>' + (val == null ? '—' : val) + (sub ? ' <i>' + esc(sub) + '</i>' : '') + '</b>' +
      (d ? '<em class="' + d.cls + '">' + esc(d.txt) + '</em>' : '') + (tap ? '<span class="sv4-chev"></span>' : '') + '</button>';
  }
  var CH = 0;
  function lineChart(points, opt) {
    opt = opt || {};
    if (!points.length) return emptyBox();
    var W = 320, H = 108, P = 8, n = points.length, max = Math.max.apply(null, [1].concat(points.map(function (p) { return p.v; })));
    var xs = points.map(function (p, i) { return n === 1 ? W / 2 : P + i * (W - 2 * P) / (n - 1); });
    var ys = points.map(function (p) { return H - P - (p.v / max) * (H - 2 * P); });
    var line = xs.map(function (x, i) { return (i ? 'L' : 'M') + x.toFixed(1) + ' ' + ys[i].toFixed(1); }).join(' ');
    var area = line + ' L' + xs[n - 1].toFixed(1) + ' ' + (H - P) + ' L' + xs[0].toFixed(1) + ' ' + (H - P) + ' Z';
    var id = 'svg4g' + (++CH);
    var dots = points.map(function (p, i) {
      var last = i === n - 1;
      return '<circle cx="' + xs[i].toFixed(1) + '" cy="' + ys[i].toFixed(1) + '" r="' + (last ? 4 : 3) + '" fill="' + (last ? '#C79A2B' : '#fff') + '" stroke="#17795B" stroke-width="2"><title>' + esc(p.label) + ': ' + p.v + '</title></circle>';
    }).join('');
    return '<div class="sv4-chart"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(opt.aria || 'رسم خطي') + '">' +
      '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#17795B" stop-opacity=".18"/><stop offset="1" stop-color="#17795B" stop-opacity="0"/></linearGradient></defs>' +
      '<path d="' + area + '" fill="url(#' + id + ')"/><path d="' + line + '" fill="none" stroke="#17795B" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>' + dots + '</svg>' +
      '<div class="sv4-x">' + points.map(function (p) { return '<span>' + esc(p.l) + '</span>'; }).join('') + '</div></div>';
  }
  function dailyPoints(ev, range) {
    var keys = [], k0 = dayKey(new Date(range.start)), k1 = dayKey(new Date(Math.min(range.end, Date.now())));
    var k = k0, guard = 0;
    while (k <= k1 && guard++ < 62) { keys.push(k); k = shiftKey(k, 1); }
    var by = {};
    ev.forEach(function (x) { var t = new Date(x.at).getTime(); if (t < range.start || t > range.end) return; var d = dayKey(new Date(x.at)); by[d] = (by[d] || 0) + 1; });
    var multi = keys.length > 7;
    return keys.map(function (key, i) { return { key: key, v: by[key] || 0, l: multi ? (i % 2 ? '' : shortDate(key)) : wdOf(key) }; });
  }
  function hoursHTML(h) {
    var mx = Math.max.apply(null, [1].concat(h)), s = '';
    for (var i = 0; i < 24; i++) { var n = h[i] || 0; s += '<div class="sv4-hr' + (n > 0 && n >= mx * 0.6 ? ' is-peak' : '') + '" title="' + hour12(i) + ' = ' + n + '"><i style="height:' + Math.max(3, Math.round(n / mx * 62)) + 'px"></i><span>' + ([0, 6, 12, 18, 23].indexOf(i) >= 0 ? i : '') + '</span></div>'; }
    return '<div class="sv4-hrs">' + s + '</div>';
  }
  function naPanel() {
    return '<section class="sv4-sec sv4-in"><h3>آخر ٣٠ يوم</h3>' +
      naBox('غير متاح حاليًا', 'قاعدة البيانات بتحتفظ بالأحداث من ' + (state.cover ? shortDate(dayKey(new Date(state.cover))) : '٢٦/١١') + ' بس. عشان نعرض ٣٠ يوم هنحتاج جدول تجميع يومي، وده محتاج موافقة صاحب البوت.') +
      '<p class="sv4-note">الفلتر بيفضل شغال على «اليوم» و«٧ أيام» و«الكل» بنفس التعريف وبنفس المصدر.</p></section>';
  }

  /* ---------- مساعدات البيانات ---------- */
  function nonOwner(list) { return (list || []).filter(function (x) { return String(x.user_id) !== OWNER_ID; }); }
  function distinct(list, f) { var o = {}; list.forEach(function (x) { o[f(x)] = 1; }); return Object.keys(o).length; }
  function firstSeenMap() {
    var m = {};
    state.ev.forEach(function (x) { var id = String(x.user_id), t = +new Date(x.at); if (!m[id] || t < m[id]) m[id] = t; });
    return m;
  }
  function rangeUsers(range) {
    var m = {};
    state.ev.forEach(function (x) {
      var t = +new Date(x.at); if (t < range.start || t > range.end) return;
      var id = String(x.user_id), o = m[id] = m[id] || { n: 0, active: 0, days: {}, last: 0 };
      o.n++; if (ACTIVE_KINDS[x.kind]) o.active++; o.days[dayKey(new Date(x.at))] = 1; if (t > o.last) o.last = t;
    });
    return m;
  }
  function rangeData() {
    var range = periodRange(state.period, state.ev);
    var ev = nonOwner(state.ev).filter(function (x) { return inR(x, range.start, range.end); });
    var prev = (range.prevStart != null) ? nonOwner(state.ev).filter(function (x) { return inR(x, range.prevStart, range.prevEnd); }) : [];
    var hasPrev = range.prevStart != null && state.cover != null && state.cover <= range.prevStart;
    return { range: range, ev: ev, prev: prev, hasPrev: hasPrev };
  }
  function activeCount(ev) { return distinct(ev.filter(function (x) { return ACTIVE_KINDS[x.kind]; }), function (x) { return String(x.user_id); }); }
  function returningCount(ev) { var m = {}; ev.forEach(function (x) { if (!ACTIVE_KINDS[x.kind]) return; var id = String(x.user_id); (m[id] = m[id] || {})[dayKey(new Date(x.at))] = 1; }); return Object.keys(m).filter(function (id) { return Object.keys(m[id]).length > 1; }).length; }

  /* ---------- نظرة عامة ---------- */
  function overviewBody() {
    var d = rangeData(), range = d.range, ev = d.ev, prev = d.prev;
    var users = nonOwner(state.users), total = users.length || (state.s && state.s.users_total) || 0;
    var act = activeCount(ev), actP = activeCount(prev);
    var ms = ev.filter(function (x) { return x.kind === 'miss'; }).length, msP = prev.filter(function (x) { return x.kind === 'miss'; }).length;
    var newN = distinct(ev.filter(function (x) { return x.kind === 'join'; }), function (x) { return String(x.user_id); });
    var newP = distinct(prev.filter(function (x) { return x.kind === 'join'; }), function (x) { return String(x.user_id); });
    var dUsers = d.hasPrev ? delta(newN, newP, true) : { txt: 'انضم ' + newN + ' في الفترة', cls: 'sv4-na' };
    var h = '';
    h += '<div class="sv4-kpis sv4-in" style="--i:0">' +
      kpi('إجمالي المستخدمين', total, 'مسجل', dUsers, 'users') +
      kpi('النشطون في الفترة', act, 'من ' + total, delta(act, actP, d.hasPrev), 'users') +
      kpi('إجمالي التفاعلات', ev.length, 'حدث', delta(ev.length, prev.length, d.hasPrev), 'usage') +
      kpi('بحث بلا نتيجة', ms, 'مرة', delta(ms, msP, d.hasPrev), 'miss') + '</div>';
    h += '<p class="sv4-note" style="margin:0;text-align:center">حساب المشرف مش محسوب في أي رقم فوق. الفترة: ' + esc(periodLabel()) + ' بتوقيت القاهرة.</p>';
    /* الرسم اليومي */
    var pts = dailyPoints(ev, range);
    var chartTitle = range.days === 1 ? 'نشاط البوت بالساعة' : 'نشاط البوت يوميًا';
    var chartInner = range.days === 1 ? hoursHTML(hoursArr(ev)) : lineChart(pts, { aria: 'نشاط البوت يوميًا' });
    var lastDay = pts.length ? pts[pts.length - 1].v : 0;
    h += sec(chartTitle, chartInner + '<p class="sv4-note">' + (range.days === 1 ? (peakLine(hoursArr(ev)) || 'لسه مفيش نشاط النهارده') + ' (بتوقيت القاهرة)' : 'آخر يوم: ' + lastDay + ' حدث · أعلى يوم: ' + Math.max.apply(null, [0].concat(pts.map(function (p) { return p.v; }))) + ' حدث') + '</p>', { sub: range.days === 1 ? '' : 'آخر ' + pts.length + ' يوم' });
    /* قوايم النظرة العامة */
    h += sec('أكثر الأقسام استخدامًا', topRest(sectionList(ev), { id: 'sections' }), { lead: 'اختيارات الناس من قوايم البوت.' });
    h += sec('أكثر المساجد المطلوبة', topRest(mosqueSearch(ev), { id: 'mosq' }), { lead: 'من كلام الناس في البحث، مش من فتح التسجيلات.' });
    h += sec('مساجد بلا تسجيلات', naBox('غير متاح حاليًا', 'البوت مش بيربط البحث بوجود تسجيل للمسجد، فمفيش رقم حقيقي نعرضه هنا.'), { gold: true });
    var tl = typedList(ev);
    h += sec('أحدث الملاحظات', tl.items.length ? topRest(tl.items.slice(0, 40).map(function (x) { return { label: x.label, at: x.at }; }), { id: 'notes', quote: true }) : emptyBox(), { sub: tl.total + ' رسالة' });
    return h;
  }

  function periodLabel() {
    if (state.period === 'today') return 'النهارده';
    if (state.period === '7d') return 'آخر ٧ أيام';
    if (state.period === '30d') return 'آخر ٣٠ يوم';
    return 'كل المحفوظ';
  }

  /* ---------- المستخدمون ---------- */
  function usersBody() {
    var d = rangeData(), range = d.range, ev = d.ev;
    var users = nonOwner(state.users), total = users.length || (state.s && state.s.users_total) || 0;
    var m = rangeUsers(range), fs = firstSeenMap();
    var act = activeCount(ev), ret = returningCount(ev);
    var newN = distinct(ev.filter(function (x) { return x.kind === 'join'; }), function (x) { return String(x.user_id); });
    var idle = Math.max(0, total - act);
    var rate = act ? Math.round(ret / act * 100) : null;
    var h = '';
    h += '<div class="sv4-kpis sv4-in" style="--i:0">' +
      kpi('انضموا في الفترة', newN, 'مستخدم') + kpi('نشطون', act, 'من ' + total) +
      kpi('رجعوا أكتر من يوم', ret, 'مستخدم') + kpi('مستخدمش البوت', idle, 'في الفترة') + '</div>';
    h += sec('معدل العودة', rate == null ? naBox() : '<b style="font-size:34px;font-weight:700;font-variant-numeric:tabular-nums;color:var(--text)">' + rate + '٪</b><p class="sv4-note" style="margin-top:6px">نسبة اللي استخدموا البوت في أكتر من يوم واحد من إجمالي النشطين في الفترة (' + ret + ' من ' + act + ').</p>');
    var hrs = hoursArr(ev);
    h += sec('أوقات النشاط', hoursHTML(hrs) + '<p class="sv4-note">' + (peakLine(hrs) || 'لسه مفيش نشاط') + ' (بتوقيت القاهرة)</p>');
    var q = state.q.trim().toLowerCase();
    var list = users.map(function (u) {
      var id = String(u.user_id), s2 = m[id] || { n: 0, last: 0, active: 0 };
      return { u: u, n: s2.n, last: s2.last || (u.last_seen ? +new Date(u.last_seen) : 0), active: s2.active };
    }).sort(function (a, b) { return b.n - a.n || b.last - a.last; });
    var filtered = q ? list.filter(function (r) { return (String(r.u.first_name || '') + ' ' + String(r.u.username || '')).toLowerCase().indexOf(q) >= 0; }) : list;
    var rows = filtered.slice(0, q ? 50 : (OPEN['users:dir'] ? 300 : 5)).map(function (r) {
      var left = r.u.status === 'left';
      return '<div class="sv4-u"><span class="sv4-av">' + esc(initial(r.u)) + '</span>' +
        '<div><b>' + nameHTML(r.u) + '</b><small>' + (left ? 'وقّف البوت' : (r.last ? 'آخر نشاط ' + ago(new Date(r.last).toISOString()) : 'مفيش نشاط في الفترة')) + '</small></div>' +
        '<em>' + r.n + '<small> حدث</small></em></div>';
    }).join('');
    var inner = '<div class="sv4-search">' + icon('search') + '<input type="search" inputmode="search" placeholder="دوّر بالاسم" value="' + esc(state.q) + '" data-sv4-q aria-label="بحث في المستخدمين"></div>';
    inner += rows || emptyBox();
    if (!q && list.length > 5) inner += '<button type="button" class="sv4-allbtn" data-sv4-more="users:dir" aria-expanded="' + !!OPEN['users:dir'] + '">' + (OPEN['users:dir'] ? 'اطويها' : 'عرض الكل (' + list.length + ')') + '<span class="sv4-chev2' + (OPEN['users:dir'] ? ' is-up' : '') + '"></span></button>';
    inner += '<p class="sv4-note">الأسماء هنا بس. الأرقام من غير أي معرّفات حساب. عدد الأحداث = كل تفاعلاته في الفترة.</p>';
    h += sec('المستخدمون (' + act + ' نشط)', inner, { sub: total + ' مسجل' });
    return h;
  }

  /* ---------- الاستخدام والطلبات ---------- */
  function usageBody() {
    var d = rangeData(), range = d.range, ev = d.ev;
    var h = '';
    h += sec('أكثر الأوامر', topRest(cmdList(ev), { id: 'cmds' }), { lead: 'أوامر كتبها الناس بنفسهم في الشات.' });
    h += sec('أكثر القوائم طلبًا', topRest(sectionList(ev), { id: 'lists' }), { lead: 'اللي الناس بتختاره من القوايم.' });
    h += sec('أكثر المساجد بحثًا', topRest(mosqueSearch(ev), { id: 'mosq2' }), { lead: 'من نص البحث نفسه.' });
    h += sec('أكثر الشيوخ طلبًا', naBox('غير متاح حاليًا', 'البوت لشيخ واحد، فمفيش مقارنة بين شيوخ تتسجل.'), {});
    var pts = dailyPoints(ev, range);
    h += sec('الطلبات يوميًا', range.days === 1 ? hoursHTML(hoursArr(ev)) : lineChart(pts, { aria: 'الطلبات يوميًا' }) + '<p class="sv4-note">إجمالي ' + ev.length + ' تفاعل في ' + esc(periodLabel()) + '.</p>');
    return h;
  }

  /* ---------- الطلبات غير المتاحة ---------- */
  function missBody() {
    var d = rangeData(), ev = d.ev;
    var missN = ev.filter(function (x) { return x.kind === 'miss'; }).length;
    var srchN = ev.filter(function (x) { return x.kind === 'search'; }).length;
    var denom = missN + srchN, rate = denom ? Math.round(missN / denom * 100) : null;
    var h = '';
    h += '<div class="sv4-kpis sv4-in" style="--i:0">' + kpi('بحث بلا نتيجة', missN, 'مرة') + kpi('نسبة من كل بحث', rate == null ? '—' : rate + '٪', denom + ' بحث') + '</div>';
    h += sec('بيدوّر على إيه ومالقاهوش', topRest(missList(ev), { id: 'miss' }), { gold: true, lead: 'من غير التحيات والأدعية وتجارب المشرف.' });
    h += sec('مساجد بلا تسجيلات', naBox('غير متاح حاليًا', 'محتاجين ربط بين البحث والتسجيلات عشان نعرف المسجد اللي اتطلب ومفيش له تسجيل.'), { gold: true });
    h += '<p class="sv4-note" style="text-align:center">الرقم ده بيجمع حاجتين: بحث مالوش نتيجة، وحاجة البوت مش لاقي لها تسجيل. التفريق بينهم محتاج تغيير في تسجيل البوت نفسه.</p>';
    return h;
  }

  /* ---------- رسائل المستخدمين ---------- */
  function msgsBody() {
    var d = rangeData(), range = d.range, ev = d.ev;
    var tl = typedList(ev);
    var todayR = periodRange('today', state.ev);
    var todayN = typedList(nonOwner(state.ev).filter(function (x) { return inR(x, todayR.start, todayR.end); })).total;
    var h = '';
    h += '<div class="sv4-kpis sv4-in" style="--i:0">' + kpi('عدد الرسائل', tl.total, 'رسالة') + kpi('الجديدة النهارده', todayN, 'رسالة') + '</div>';
    var q = state.q.trim().toLowerCase();
    var items = q ? tl.items.filter(function (x) { return x.label.toLowerCase().indexOf(q) >= 0; }) : tl.items;
    var inner = '<div class="sv4-search">' + icon('search') + '<input type="search" inputmode="search" placeholder="دوّر في نص الرسائل" value="' + esc(state.q) + '" data-sv4-q aria-label="بحث في الرسائل"></div>';
    inner += items.length ? topRest(items.slice(0, 200).map(function (x) { return { label: x.label, at: x.at }; }), { id: 'msgs', quote: true }) : emptyBox();
    inner += '<p class="sv4-note">نصوص بس، من غير أسماء. الرسائل بتتسجل مرة واحدة كل دقيقة كحد أقصى.</p>';
    h += sec('أحدث الرسائل', inner, { sub: tl.people + ' كتبوا' });
    if (tl.top.length) h += sec('أكثر الرسائل تكرارًا', topRest(tl.top, { id: 'msgtop' }), { lead: 'نفس الكلام اللي بيتكرر.' });
    return h;
  }

  /* ---------- صحة البوت ---------- */
  function healthBody() {
    var last = null;
    state.ev.forEach(function (x) { var t = +new Date(x.at); if (last === null || t > last) last = t; });
    var ok = last != null, fresh = ok && (Date.now() - last) < 6 * 3600e3;
    var h = '';
    h += '<div class="sv4-banner sv4-in" style="--i:0"><i></i><div><b>' + (ok ? 'البوت شغال' : 'مفيش أحداث مسجلة') + '</b><small>' + (ok ? 'آخر حدث مسجل ' + ago(new Date(last).toISOString()) : 'مستني أول حدث من البوت') + '</small></div></div>';
    function row(l, v, pill) { return '<div class="sv4-hrow"><span>' + esc(l) + '</span><span class="sv4-pill ' + pill + '">' + esc(v) + '</span></div>'; }
    var inner = '';
    inner += row('اتصال قاعدة البيانات', ok ? 'شغال' : 'مش متأكد', ok ? 'sv4-ok' : 'sv4-na-pill');
    inner += row('آخر حدث وصل', ok ? ago(new Date(last).toISOString()) : '—', fresh ? 'sv4-ok' : 'sv4-na-pill');
    inner += row('آخر مزامنة', 'غير متاح', 'sv4-na-pill');
    inner += row('أخطاء التشغيل', 'غير متاح', 'sv4-na-pill');
    inner += row('مهام لم تكتمل', 'غير متاح', 'sv4-na-pill');
    inner += '<p class="sv4-note">اللي فوق مبني على آخر حدث مسجل فعلًا. سجل الأخطاء والمزامنة محتاج تغيير في البوت نفسه (branch) قبل ما نقدر نعرضه.</p>';
    h += sec('حالة البوت', inner);
    return h;
  }

  /* ---------- حسابي ---------- */
  function meBody() {
    var own = state.ev.filter(function (x) { return String(x.user_id) === OWNER_ID; });
    var todayR = periodRange('today', state.ev), weekR = periodRange('7d', state.ev);
    var tN = own.filter(function (x) { return inR(x, todayR.start, todayR.end); }).length;
    var wN = own.filter(function (x) { return inR(x, weekR.start, weekR.end); }).length;
    var g = {};
    own.forEach(function (x) { if (x.kind !== 'choose' && x.kind !== 'cmd' && x.kind !== 'open') return; var d = String(x.detail || '').replace(/[\uD800-\uDFFF]/g, '').replace(/^قائمة\s*:?\s*/, '').trim(); if (!d) return; g[d] = g[d] || { label: d, count: 0 }; g[d].count++; });
    var h = '<div class="sv4-kpis sv4-in" style="--i:0">' + kpi('النهارده', tN, 'مرة') + kpi('آخر ٧ أيام', wN, 'مرة') + '</div>';
    h += sec('بتدوس على إيه', topRest(sortDesc(g), { id: 'me' }), { lead: 'ده حسابك انت بس، ومش داخل في أرقام المستخدمين.' });
    return h;
  }

  /* ---------- الهيكل ---------- */
  function headHTML() {
    return '<div class="sv4-head"><div><small>بوت أثر</small><h2>الإحصائيات</h2></div>' +
      '<span class="sv4-stamp"><span class="sv4-pulse"></span>اتحدّث ' + ago(new Date(state.loadedAt || Date.now()).toISOString()) + '</span></div>';
  }
  function tabsHTML() {
    return '<div class="sv4-tabs" role="tablist">' + TABS.map(function (t) {
      return '<button type="button" role="tab" class="sv4-tab" aria-selected="' + (state.tab === t[0]) + '" data-sv4-tab="' + t[0] + '">' + t[1] + '</button>';
    }).join('') + '</div>';
  }
  function chipsHTML() {
    return '<div class="sv4-chips">' + PERIODS.map(function (p) {
      return '<button type="button" class="sv4-chip" aria-pressed="' + (state.period === p.k) + '" data-sv4-period="' + p.k + '">' + p.l + (p.k === '30d' ? '<span>غير متاح</span>' : '') + '</button>';
    }).join('') + '</div>';
  }
  function body() {
    sec.i = 0;
    var inner;
    if (state.period === '30d') inner = naPanel();
    else if (state.tab === 'users') inner = usersBody();
    else if (state.tab === 'usage') inner = usageBody();
    else if (state.tab === 'miss') inner = missBody();
    else if (state.tab === 'msgs') inner = msgsBody();
    else if (state.tab === 'health') inner = healthBody();
    else if (state.tab === 'me') inner = meBody();
    else inner = overviewBody();
    return '<div class="sv4">' + headHTML() + tabsHTML() + chipsHTML() + inner + '</div>';
  }

  function skeleton() {
    return '<div class="sv4"><div class="sv4-skel" style="min-height:64px"></div><div class="sv4-skel" style="min-height:44px"></div>' +
      '<div class="sv4-kpis"><div class="sv4-skel"></div><div class="sv4-skel"></div><div class="sv4-skel"></div><div class="sv4-skel"></div></div>' +
      '<div class="sv4-skel" style="min-height:180px"></div></div>';
  }
  function errBox() {
    var stale = state.s ? '<small>الأرقام اللي تحت آخر نسخة اتحمّلت ' + ago(new Date(state.loadedAt).toISOString()) + '.</small>' : '<small>جرب تاني بعد شوية.</small>';
    return '<div class="sv4-err"><p>مش قادرين نجيب البيانات دلوقتي</p>' + stale + '<button class="sv4-retry" type="button" data-sv4-retry>حاول تاني</button></div>';
  }
  function paint() {
    var host = document.getElementById('sv-host'); if (!host) return;
    if (state.err && !state.s) host.innerHTML = errBox();
    else if (!state.s) host.innerHTML = skeleton();
    else { host.innerHTML = (state.err ? errBox() : '') + body(); grow(); }
  }
  function grow() {
    requestAnimationFrame(function () {
      document.querySelectorAll('.sv4-row i b[data-w]').forEach(function (b, i) { setTimeout(function () { b.style.width = b.getAttribute('data-w') + '%'; }, i * 35); });
      document.querySelectorAll('.sv4-hr i').forEach(function (b, i) { setTimeout(function () { b.style.transform = 'scaleY(1)'; }, i * 22); });
    });
  }
  function load() {
    var since = new Date(Date.now() - 30 * 864e5).toISOString();
    Promise.all([
      R.select('usage_events', 'select=user_id,kind,detail,at&at=gte.' + encodeURIComponent(since) + '&order=at.desc&limit=20000').catch(function () { return []; }),
      R.rpc('dashboard_user_stats').catch(function () { return []; }),
      R.rpc('dashboard_stats').catch(function () { return null; })
    ]).then(function (r) {
      state.ev = Array.isArray(r[0]) ? r[0] : [];
      state.users = Array.isArray(r[1]) ? r[1] : [];
      state.s = (r[2] && !Array.isArray(r[2])) ? r[2] : (r[2] && r[2][0]) || null;
      state.cover = null;
      state.ev.forEach(function (x) { var t = +new Date(x.at); if (state.cover === null || t < state.cover) state.cover = t; });
      state.err = ''; state.loadedAt = Date.now();
      paint();
    }, function (e) { state.err = (e && e.message) || 'تعذّر تحميل الإحصائيات.'; paint(); });
  }

  V.stats.render = function () {
    if (!document.getElementById('sv4-style')) { var st = document.createElement('style'); st.id = 'sv4-style'; st.textContent = STYLE; document.head.appendChild(st); }
    setTimeout(function () { paint(); load(); }, 0);
    return '<section><div id="sv-host"></div></section>';
  };

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('[data-sv4-retry]')) { state.err = ''; state.s = null; paint(); load(); return; }
    var mb = t.closest('[data-sv4-more]');
    if (mb) { var id = mb.getAttribute('data-sv4-more'); OPEN[id] = !OPEN[id]; var y = window.scrollY; paint(); window.scrollTo(0, y); return; }
    var tb = t.closest('[data-sv4-tab]');
    if (tb) { var v = tb.getAttribute('data-sv4-tab'); if (v !== state.tab) { state.tab = v; state.q = ''; paint(); window.scrollTo(0, 0); } return; }
    var pb = t.closest('[data-sv4-period]');
    if (pb) { var p = pb.getAttribute('data-sv4-period'); if (p !== state.period) { state.period = p; state.q = ''; paint(); } return; }
    var gb = t.closest('[data-sv4-go]');
    if (gb) { var g = gb.getAttribute('data-sv4-go'); if (g && g !== state.tab) { state.tab = g; state.q = ''; paint(); window.scrollTo(0, 0); } }
  });
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (!t || !t.hasAttribute || !t.hasAttribute('data-sv4-q')) return;
    var pos = t.selectionStart;
    state.q = t.value;
    var y = window.scrollY;
    paint();
    var n = document.querySelector('[data-sv4-q]');
    if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (err) { /* ignore */ } }
    window.scrollTo(0, y);
  });
  window.AtharStatsView = { body: body, state: state, paint: paint };
})();
/* صفحة الإحصائيات v4 — تنفيذ الموجز: فلتر زمني موحّد بتوقيت القاهرة، 5 أقسام، تعاريف صريحة، و«غير متاح حاليًا» بدل الصفر الكاذب. قراءة فقط. */
(function () {
  'use strict';
  var R = window.AtharRemote, V = window.AtharViews;
  if (!V || !V.stats) return;
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function icon(n) { return '<svg class="icon icon--sm" aria-hidden="true"><use href="#i-' + n + '"></use></svg>'; }
  function hour12(h) { var v = h % 12; if (v === 0) v = 12; return v + (h < 12 ? ' ص' : ' م'); }
  var OWNER_ID = '7264874455';
  var ADMIN = { '7264874455': 'المشرف' };
  function ago(iso) { if (!iso) return '—'; var m = Math.floor((Date.now() - new Date(iso)) / 60000); return m < 1 ? 'الآن' : m < 60 ? 'منذ ' + m + ' دقيقة' : m < 1440 ? 'منذ ' + Math.floor(m / 60) + ' ساعة' : 'منذ ' + Math.floor(m / 1440) + ' يوم'; }
  function times(n) { return n === 1 ? 'مرة' : n === 2 ? 'مرتين' : n >= 3 && n <= 10 ? n + ' مرات' : n + ' مرة'; }
  function nameOf(u) { var id = String(u.user_id); return ADMIN[id] || u.first_name || (u.username ? '@' + u.username : '') || ('مستخدم ' + id); }
  function nameHTML(u) { var id = String(u.user_id); if (ADMIN[id]) return esc(ADMIN[id]); if (u.first_name) return esc(u.first_name) + (u.username ? ' <bdi dir="ltr" class="sv4-muted">@' + esc(u.username) + '</bdi>' : ''); if (u.username) return '<bdi dir="ltr">@' + esc(u.username) + '</bdi>'; return 'مستخدم ' + esc(id); }
  function initial(u) { var n = String(u.first_name || u.username || '').trim(); return n ? n.slice(0, 1) : '؟'; }

  /* ---------- تواريخ القاهرة ---------- */
  var TZ = 'Africa/Cairo';
  var DF = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });
  function dayKey(d) { return DF.format(d); }
  function cairoOffsetMin(date) {
    var p = {}, f = new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour12: false, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(date);
    f.forEach(function (x) { p[x.type] = x.value; });
    var asUTC = Date.UTC(+p.year, +p.month - 1, +p.day, +(p.hour === '24' ? 0 : p.hour), +p.minute);
    return Math.round((asUTC - date.getTime()) / 60000);
  }
  function shiftKey(key, n) { var p = key.split('-').map(Number); var d = new Date(Date.UTC(p[0], p[1] - 1, p[2])); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function dayStart(key) { var p = key.split('-').map(Number); var guess = new Date(Date.UTC(p[0], p[1] - 1, p[2], 12)); var off = cairoOffsetMin(guess); return new Date(Date.UTC(p[0], p[1] - 1, p[2]) - off * 60000).getTime(); }
  var WD = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  function wdOf(key) { var p = key.split('-').map(Number); return WD[new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay()]; }
  function shortDate(key) { var p = key.split('-').map(Number); return p[2] + '/' + p[1]; }

  var STYLE = '' +
    '.sv4{display:grid;grid-template-columns:minmax(0,1fr);gap:12px}.sv4>*{min-width:0}' +
    '@media (prefers-reduced-motion: no-preference){.sv4-in{animation:sv4in .4s ease-out both;animation-delay:calc(var(--i,0)*55ms)}}' +
    '@keyframes sv4in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}' +
    '.sv4-head{display:flex;align-items:flex-end;justify-content:space-between;gap:10px;padding:2px 2px 2px}' +
    '.sv4-head small{display:block;color:var(--muted);font-size:11.5px}' +
    '.sv4-head h2{margin:2px 0 0;font-family:"Norsal","IBM Plex Sans Arabic",sans-serif;font-weight:800;font-size:30px;line-height:1.2;color:var(--text)}' +
    '.sv4-stamp{display:flex;align-items:center;gap:6px;color:var(--muted);font-size:11.5px;white-space:nowrap}' +
    '.sv4-pulse{width:7px;height:7px;border-radius:50%;background:var(--brand)}' +
    '@media (prefers-reduced-motion: no-preference){.sv4-pulse{animation:sv4pl 2.4s ease-in-out infinite}}' +
    '@keyframes sv4pl{0%,100%{box-shadow:0 0 0 0 rgba(31,143,107,.35)}50%{box-shadow:0 0 0 5px rgba(31,143,107,0)}}' +
    /* تبويبات الأقسام */
    '.sv4-tabs{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding:2px 2px 4px;margin:0 -2px}' +
    '.sv4-tabs::-webkit-scrollbar{display:none}' +
    '.sv4-tab{flex:0 0 auto;border:1px solid var(--border);background:var(--surface);color:var(--text);border-radius:99px;padding:9px 14px;font:inherit;font-size:13px;font-weight:600;min-height:40px;cursor:pointer;transition:transform .12s ease}' +
    '.sv4-tab:active{transform:scale(.97)}' +
    '.sv4-tab[aria-selected="true"]{background:#0F7558;border-color:#0F7558;color:#fff}' +
    /* فلتر الوقت */
    '.sv4-chips{display:flex;gap:6px;padding:0 2px}' +
    '.sv4-chip{flex:1 1 0;border:1px solid var(--border);background:var(--surface);color:var(--muted);border-radius:99px;padding:9px 6px;font:inherit;font-size:12.5px;font-weight:700;min-height:40px;cursor:pointer;transition:transform .12s ease}' +
    '.sv4-chip:active{transform:scale(.97)}' +
    '.sv4-chip[aria-pressed="true"]{background:#0F7558;border-color:#0F7558;color:#fff}' +
    '.sv4-chip[aria-pressed="true"] span{color:#CFE9DE}' +
    '.sv4-chip span{display:block;font-size:10px;font-weight:400;margin-top:1px}' +
    /* بطاقات الأرقام */
    '.sv4-kpis{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}' +
    '.sv4-kpi{position:relative;padding:14px 14px 12px;border-radius:18px;background:var(--surface);border:1px solid var(--border);text-align:start;cursor:pointer;transition:transform .12s ease;min-height:96px}' +
    '.sv4-kpi:active{transform:scale(.98)}' +
    '.sv4-kpi span{display:block;font-size:11.5px;color:var(--muted);line-height:1.4}' +
    '.sv4-kpi b{display:block;font-size:26px;font-weight:700;font-variant-numeric:tabular-nums;margin-top:4px;color:var(--text);line-height:1.15}' +
    '.sv4-kpi b i{font-style:normal;font-size:12px;font-weight:400;color:var(--muted)}' +
    '.sv4-kpi em{display:block;font-style:normal;font-size:11px;margin-top:5px;color:var(--muted)}' +
    '.sv4-up{color:#0B7A55}.sv4-down{color:#B3261E}.sv4-na{color:var(--muted)}' +
    '.sv4-chev{position:absolute;inset-inline-end:12px;top:12px;width:7px;height:7px;border-inline-end:1.5px solid var(--muted);border-bottom:1.5px solid var(--muted);transform:rotate(-45deg);opacity:.55}' +
    /* الأقسام والكروت */
    '.sv4-sec{padding:16px;border-radius:18px;background:var(--surface);border:1px solid var(--border)}' +
    '.sv4-sec h3{margin:0 0 4px;font-family:"Norsal","IBM Plex Sans Arabic",sans-serif;font-weight:800;font-size:17px;color:#084A38;display:flex;align-items:center;gap:8px;flex-wrap:wrap}' +
    '.sv4-sec h3 .sv4-dot{width:7px;height:7px;border-radius:50%;background:var(--gold,#D4A72C);flex:0 0 auto}' +
    '.sv4-sec h3 u{text-decoration:none;font:inherit;font-size:11px;font-weight:400;color:var(--muted)}' +
    '.sv4-sub{font-size:11.5px;color:var(--muted);margin:0 0 8px;line-height:1.5}' +
    '.sv4-note{font-size:11.5px;color:var(--muted);margin:10px 0 0;line-height:1.5}' +
    '.sv4-row{display:grid;grid-template-columns:1fr auto;gap:2px 10px;align-items:baseline;padding:8px 0 7px}' +
    '.sv4-row>span{min-width:0;overflow-wrap:anywhere;font-size:14.5px;color:var(--text)}' +
    '.sv4-row>b{font-size:14px;font-weight:700;color:#0B5D46;font-variant-numeric:tabular-nums}' +
    '.sv4-row>i{grid-column:1/3;height:4px;border-radius:99px;background:var(--surface-3,#F0EBDF);overflow:hidden;display:block;margin-top:4px}' +
    '.sv4-row>i b{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#57B894,#17795B);width:0;transition:width .6s ease-out}' +
    '.sv4-sec.is-miss .sv4-row>b{color:#A97F1F}.sv4-sec.is-miss .sv4-row>i b{background:linear-gradient(90deg,#E7CE7E,#C99F33)}' +
    '.sv4-quote{display:flex;align-items:baseline;justify-content:space-between;gap:12px;padding:9px 2px;border-top:1px dashed var(--border);font-size:14.5px}' +
    '.sv4-quote:first-of-type{border-top:none}' +
    '.sv4-quote q{quotes:"«" "»";color:var(--text);min-width:0;overflow-wrap:anywhere}' +
    '.sv4-quote q::before,.sv4-quote q::after{color:var(--gold,#C99F33);font-weight:700}' +
    '.sv4-quote b{flex:0 0 auto;font-size:11.5px;color:#A97F1F;font-variant-numeric:tabular-nums}' +
    /* رسم خطي */
    '.sv4-chart{margin:10px 0 0}' +
    '.sv4-chart svg{display:block;width:100%;height:auto;overflow:visible}' +
    '.sv4-x{display:flex;justify-content:space-between;margin-top:6px;direction:ltr}' +
    '.sv4-x span{font-size:10.5px;color:var(--muted);flex:1 1 0;text-align:center}' +
    /* قائمة بسيطة / عرض الكل */
    '.sv4-allbtn{width:100%;display:flex;align-items:center;justify-content:center;gap:8px;min-height:46px;margin-top:2px;border:none;background:transparent;cursor:pointer;font:inherit;font-size:13px;font-weight:700;color:#0B5D46}' +
    '.sv4-chev2{width:8px;height:8px;border-inline-end:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg);margin-top:-4px;transition:transform .25s ease}' +
    '.sv4-chev2.is-up{transform:rotate(225deg);margin-top:2px}' +
    '.sv4-prow{display:flex;align-items:baseline;justify-content:space-between;gap:12px;padding:9px 2px;border-top:1px solid var(--border);font-size:14px}' +
    '.sv4-prow:first-child{border-top:none}.sv4-prow span{flex:1;min-width:0;overflow-wrap:anywhere}.sv4-prow b{flex:0 0 auto;color:var(--muted);font-variant-numeric:tabular-nums}' +
    '.sv4-muted{color:var(--muted)}' +
    /* ساعات */
    '.sv4-hrs{display:grid;grid-template-columns:repeat(24,minmax(0,1fr));gap:3px;align-items:end;direction:ltr;height:96px;margin-top:10px}' +
    '.sv4-hr{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%}' +
    '.sv4-hr i{display:block;width:100%;border-radius:3px 3px 1px 1px;background:#EADFC0;transform-origin:bottom;transform:scaleY(0);transition:transform .6s ease-out}' +
    '.sv4-hr.is-peak i{background:#17795B}' +
    '.sv4-hr span{font-size:10px;color:var(--muted);height:14px;font-variant-numeric:tabular-nums}' +
    /* بحث */
    '.sv4-search{display:flex;align-items:center;gap:8px;border:1px solid var(--border);background:var(--bg,#F7F4EC);border-radius:12px;padding:0 12px;min-height:44px;margin:4px 0 8px}' +
    '.sv4-search input{flex:1;border:none;background:transparent;font:inherit;font-size:14px;color:var(--text);min-width:0;outline:none}' +
    '.sv4-search input::placeholder{color:var(--muted)}' +
    /* صفوف المستخدمين */
    '.sv4-u{display:grid;grid-template-columns:34px 1fr auto;gap:10px;align-items:center;padding:10px 2px;border-top:1px solid var(--border)}' +
    '.sv4-u:first-of-type{border-top:none}' +
    '.sv4-av{width:34px;height:34px;border-radius:50%;background:#EAF7F1;color:#0B5D46;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:14px}' +
    '.sv4-u div{min-width:0}.sv4-u b{display:block;font-size:14px;font-weight:600;color:var(--text);overflow-wrap:anywhere}' +
    '.sv4-u small{display:block;font-size:11px;color:var(--muted);margin-top:2px}' +
    '.sv4-u em{font-style:normal;font-size:12px;font-weight:700;color:#0B5D46;font-variant-numeric:tabular-nums;text-align:end}' +
    '.sv4-u em small{font-weight:400}' +
    /* صحة البوت */
    '.sv4-banner{display:flex;align-items:center;gap:10px;padding:16px;border-radius:18px;background:#0F7558;color:#fff}' +
    '.sv4-banner b{display:block;font-size:15px}.sv4-banner small{display:block;font-size:11.5px;opacity:.85;margin-top:2px}' +
    '.sv4-banner i{width:10px;height:10px;border-radius:50%;background:#8FE3BE;box-shadow:0 0 0 4px rgba(143,227,190,.25);flex:0 0 auto}' +
    '.sv4-hrow{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 2px;border-top:1px solid var(--border);font-size:14px}' +
    '.sv4-hrow:first-of-type{border-top:none}' +
    '.sv4-pill{font-size:11px;font-weight:700;border-radius:99px;padding:4px 10px;white-space:nowrap}' +
    '.sv4-ok{background:#EAF7F1;color:#0B7A55}.sv4-bad{background:#FDECEA;color:#B3261E}.sv4-na-pill{background:#F1EDE2;color:#8A806C}' +
    /* حالات */
    '.sv4-skel{position:relative;overflow:hidden;border-radius:18px;background:var(--surface);border:1px solid var(--border);min-height:88px}' +
    '.sv4-skel::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(0,0,0,.05),transparent);animation:sv4sh 1.4s infinite}' +
    '@media (prefers-reduced-motion: reduce){.sv4-skel::after{animation:none}}' +
    '@keyframes sv4sh{from{transform:translateX(100%)}to{transform:translateX(-100%)}}' +
    '.sv4-empty{margin-top:8px;padding:18px;border:1.5px dashed var(--border);border-radius:16px;text-align:center;color:var(--muted)}' +
    '.sv4-empty b{display:block;color:var(--text);font-size:14px;margin:6px 0 2px}' +
    '.sv4-empty span{font-size:11.5px}' +
    '.sv4-na-box{margin-top:8px;padding:14px;border:1px dashed var(--border);border-radius:14px;background:var(--bg,#F7F4EC);text-align:center}' +
    '.sv4-na-box b{display:block;font-size:13.5px;color:var(--text)}' +
    '.sv4-na-box span{display:block;font-size:11.5px;color:var(--muted);margin-top:4px;line-height:1.5}' +
    '.sv4-err{padding:16px;border-radius:18px;background:#FDECEA;border:1px solid #F5C6C0;text-align:center}' +
    '.sv4-err p{margin:0 0 4px;color:#B3261E;font-weight:700;font-size:14px}' +
    '.sv4-err small{display:block;color:#B3261E;opacity:.8;margin-bottom:10px}' +
    '.sv4-retry{border:none;cursor:pointer;padding:9px 22px;border-radius:99px;background:#B3261E;color:#fff;font-weight:700;font-size:13px}' +
    '[data-theme="dark"] .sv4-sec h3{color:#8FD8BE}' +
    '[data-theme="dark"] .sv4-kpi b,[data-theme="dark"] .sv4-row>span,[data-theme="dark"] .sv4-u b,[data-theme="dark"] .sv4-quote q,[data-theme="dark"] .sv4-hrow{color:#EDE9DE}' +
    '[data-theme="dark"] .sv4-row>i{background:#2A2A26}[data-theme="dark"] .sv4-av{background:#14342A;color:#8FD8BE}' +
    '[data-theme="dark"] .sv4-search{background:#1E1E1B}[data-theme="dark"] .sv4-na-box{background:#1E1E1B}' +
    '[data-theme="dark"] .sv4-err{background:#3A1A18;border-color:#5C2A26}[data-theme="dark"] .sv4-err p,[data-theme="dark"] .sv4-err small{color:#F2A9A2}';

  /* ---------- تجميع الأحداث ---------- */
  var ACTIVE_KINDS = { start: 1, cmd: 1, choose: 1, open: 1, search: 1, text: 1, voice: 1, greet: 1 };
  var KIND_AR = { start: 'فتح البوت', cmd: 'أوامر', choose: 'اختيار من قائمة', open: 'فتح درس/خطبة', search: 'بحث', text: 'رسالة', voice: 'رسالة صوتية', greet: 'تحية', join: 'انضمام', miss: 'بحث بلا نتيجة' };
  var NOISE = /اللهم صل|صلى الله|جزاك|أسعد الله|السلام عليكم|سبحان|الحمد لله|اختبار|تجرب|test/i;
  function cleanLabel(s) {
    return String(s || '').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/[0-9\u0660-\u0669][0-9\u0660-\u0669\/\.\-:]*/g, ' ')
      .replace(/(محتاجين|محتاج|عايزين|عايز|عاوز|من فضلكم|لو سمحتم|بتاريخ|الشيخ|شيخنا|شيخ|الجمعه|الجمعة)/g, ' ')
      .replace(/[^\u0621-\u064A\s]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function topicOf(k) { var m = String(k).match(/(خطب|درس|تلاو|سور|تفسير|اذان|أذان)/); return m ? m[1] : ''; }
  function mosqueOf(k) { var m = String(k).match(/مسجد\s+(\S+(?:\s+\S+)?)/); return m ? m[1] : ''; }
  function mergeTopicGroups(list) {
    var out = [], byTopic = {};
    list.forEach(function (x) { var t = x.topic; if (!t) { out.push(x); return; } (byTopic[t] = byTopic[t] || []).push(x); });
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
  function sortDesc(g) { return Object.keys(g).map(function (k) { return g[k]; }).sort(function (a, b) { return b.count - a.count || String(a.label).localeCompare(String(b.label)); }); }
  function sectionList(ev) {
    var g = {};
    (ev || []).forEach(function (x) {
      if (x.kind !== 'choose') return;
      var d = String(x.detail || '').replace(/[\uD800-\uDFFF]/g, '').replace(/^قائمة\s*:?\s*/, '').trim();
      var m = d.match(/^مسجد\s*:?\s*(.+)$/); if (m) d = 'مسجد ' + m[1].trim();
      if (!d) return;
      g[d] = g[d] || { label: d, count: 0 }; g[d].count++;
    });
    return sortDesc(g);
  }
  function cmdList(ev) {
    var g = {};
    (ev || []).forEach(function (x) { if (x.kind !== 'cmd') return; var d = String(x.detail || '').trim(); if (!d) return; g[d] = g[d] || { label: d, count: 0 }; g[d].count++; });
    return sortDesc(g);
  }
  function missList(ev) {
    var g = {};
    (ev || []).forEach(function (x) {
      if (x.kind !== 'miss') return;
      var raw = String(x.detail || '').trim();
      if (!raw || NOISE.test(raw)) return;
      var k = cleanLabel(raw) || raw;
      if (!g[k]) g[k] = { label: raw, count: 0, mosque: mosqueOf(k), topic: topicOf(k) };
      g[k].count++;
    });
    return mergeTopicGroups(Object.keys(g).map(function (k) { return g[k]; }));
  }
  function typedList(ev) {
    var items = [], g = {}, who = {};
    (ev || []).forEach(function (x) {
      if (x.kind !== 'text') return;
      var t = String(x.detail || '').trim(); if (!t) return;
      who[x.user_id] = 1;
      items.push({ label: t, at: x.at });
      var k = t.slice(0, 60);
      if (!g[k]) g[k] = { label: t.slice(0, 90), count: 0 }; g[k].count++;
    });
    return { total: items.length, people: Object.keys(who).length, items: items.sort(function (a, b) { return new Date(b.at) - new Date(a.at); }), top: sortDesc(g) };
  }
  function hoursArr(ev) {
    var h = new Array(24).fill(0);
    (ev || []).forEach(function (x) { var d = new Date(x.at); var k = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', hour12: false }).format(d); var n = parseInt(k, 10); if (n >= 0 && n < 24) h[n]++; });
    return h;
  }
  function peakLine(h) {
    var best = -1, top = 0;
    h.forEach(function (n, i) { if (n > top) { top = n; best = i; } });
    if (best < 0 || !top) return '';
    return 'أكتر زحمة بين ' + hour12(best) + ' و ' + hour12((best + 1) % 24);
  }

  /* ---------- الفترة الزمنية ---------- */
  var PERIODS = [{ k: 'today', l: 'اليوم', s: '' }, { k: '7d', l: '٧ أيام', s: '' }, { k: '30d', l: '٣٠ يوم', s: 'غير متاح' }, { k: 'all', l: 'الكل', s: 'من ٢٦/١١' }];
  function periodRange(p, ev) {
    var now = Date.now(), todayKey = dayKey(new Date());
    if (p === 'today') { var s0 = dayStart(todayKey); return { start: s0, end: now, prevStart: s0 - (now - s0), prevEnd: s0, days: 1, key: p }; }
    if (p === '7d') { var s1 = dayStart(shiftKey(todayKey, -6)); return { start: s1, end: now, prevStart: s1 - (now - s1), prevEnd: s1, days: 7, key: p }; }
    if (p === '30d') { var s2 = dayStart(shiftKey(todayKey, -29)); return { start: s2, end: now, prevStart: s2 - (now - s2), prevEnd: s2, days: 30, key: p }; }
    var min = null; (ev || []).forEach(function (x) { var t = new Date(x.at).getTime(); if (min === null || t < min) min = t; });
    if (min === null) min = now;
    return { start: dayStart(dayKey(new Date(min))), end: now, prevStart: null, prevEnd: null, days: null, key: p };
  }
  function inR(x, a, b) { var t = new Date(x.at).getTime(); return t >= a && t <= b; }
  function delta(cur, prev, hasPrev) {
    if (!hasPrev) return { txt: 'مفيش بيانات للفترة اللي قبلها', cls: 'sv4-na' };
    var d = cur - prev;
    if (!prev) return cur ? { txt: '▲ جديد (مكانش فيه حاجة قبلها)', cls: 'sv4-up' } : { txt: 'زي الفترة اللي قبلها', cls: 'sv4-na' };
    var pct = Math.round(Math.abs(d) / prev * 100);
    if (!d) return { txt: 'زي الفترة اللي قبلها', cls: 'sv4-na' };
    return d > 0 ? { txt: '▲ ' + pct + '% عن الفترة اللي قبلها', cls: 'sv4-up' } : { txt: '▼ ' + pct + '% عن الفترة اللي قبلها', cls: 'sv4-down' };
  }
  function sum(ev, range) { return ev.filter(function (x) { return inR(x, range.start, range.end); }); }

  /* ---------- الحالة ---------- */
  var state = { tab: 'overview', period: '7d', s: null, users: [], ev: [], err: '', loadedAt: 0, q: '', cover: null };
  var OPEN = {};
  var TABS = [['overview', 'نظرة عامة'], ['users', 'المستخدمون'], ['usage', 'الاستخدام'], ['miss', 'غير متاح'], ['msgs', 'الرسائل'], ['health', 'صحة البوت'], ['me', 'حسابي']];

  function naBox(t, s) { return '<div class="sv4-na-box"><b>' + esc(t || 'غير متاح حاليًا') + '</b><span>' + esc(s || 'البوت مش بيسجّل الرقم ده لسه.') + '</span></div>'; }
  function emptyBox() { return '<div class="sv4-empty"><span style="color:var(--gold,#D4A72C);font-size:18px">✦</span><b>لسه مفيش بيانات كفاية</b><span>أول ما الناس تستخدم البوت، الأرقام هتظهر هنا.</span></div>'; }
  function sec(title, inner, opt) {
    opt = opt || {};
    return '<section class="sv4-sec' + (opt.gold ? ' is-miss' : '') + ' sv4-in" style="--i:' + (sec.i = (sec.i || 0) + 1) + '"><h3>' + title + (opt.sub ? ' <u>' + esc(opt.sub) + '</u>' : '') + '</h3>' + (opt.lead ? '<p class="sv4-sub">' + esc(opt.lead) + '</p>' : '') + inner + '</section>';
  }
  function rowsHTML(arr, quote) {
    arr = arr || []; var mx = arr.reduce(function (m, x) { return Math.max(m, x.count || 0); }, 1);
    if (quote) return arr.map(function (x) { return '<div class="sv4-quote"><q>' + esc(x.label) + '</q><b>' + (x.at ? ago(x.at) : times(x.count || 0)) + '</b></div>'; }).join('');
    return arr.map(function (x) { return '<div class="sv4-row"><span>' + esc(x.label) + '</span><b>' + (x.count || 0) + '</b><i><b data-w="' + Math.max(4, Math.round((x.count || 0) / mx * 100)) + '"></b></i></div>'; }).join('');
  }
  /* عرض الكل: أول 5 ظاهرين، والباقي بيتفتح تحتهم في نفس القايمة (من غير صندوق جوّه صندوق). */
  function topRest(list, opt) {
    opt = opt || {};
    var all = list || [];
    if (!all.length) return opt.empty || emptyBox();
    var id = state.tab + ':' + opt.id, open = !!OPEN[id], shown = open ? all.slice(0, 200) : all.slice(0, 5);
    var h = rowsHTML(shown, opt.quote);
    if (all.length > 5) h += '<button type="button" class="sv4-allbtn" data-sv4-more="' + esc(id) + '" aria-expanded="' + open + '">' + (open ? 'اطويها' : 'عرض الكل (' + all.length + ')') + '<span class="sv4-chev2' + (open ? ' is-up' : '') + '"></span></button>';
    if (open && all.length > 200) h += '<p class="sv4-note">وفيه ' + (all.length - 200) + ' كمان مش ظاهرين هنا.</p>';
    return h;
  }
  function kpi(label, val, sub, d, tap) {
    return '<button type="button" class="sv4-kpi" data-sv4-go="' + esc(tap || '') + '">' +
      '<span>' + esc(label) + '</span><b>' + (val == null ? '—' : val) + (sub ? ' <i>' + esc(sub) + '</i>' : '') + '</b>' +
      (d ? '<em class="' + d.cls + '">' + esc(d.txt) + '</em>' : '') + (tap ? '<span class="sv4-chev"></span>' : '') + '</button>';
  }
  var CH = 0;
  function lineChart(points, opt) {
    opt = opt || {};
    if (!points.length) return emptyBox();
    var W = 320, H = 108, P = 8, n = points.length, max = Math.max.apply(null, [1].concat(points.map(function (p) { return p.v; })));
    var xs = points.map(function (p, i) { return n === 1 ? W / 2 : P + i * (W - 2 * P) / (n - 1); });
    var ys = points.map(function (p) { return H - P - (p.v / max) * (H - 2 * P); });
    var line = xs.map(function (x, i) { return (i ? 'L' : 'M') + x.toFixed(1) + ' ' + ys[i].toFixed(1); }).join(' ');
    var area = line + ' L' + xs[n - 1].toFixed(1) + ' ' + (H - P) + ' L' + xs[0].toFixed(1) + ' ' + (H - P) + ' Z';
    var id = 'svg4g' + (++CH);
    var dots = points.map(function (p, i) {
      var last = i === n - 1;
      return '<circle cx="' + xs[i].toFixed(1) + '" cy="' + ys[i].toFixed(1) + '" r="' + (last ? 4 : 3) + '" fill="' + (last ? '#C79A2B' : '#fff') + '" stroke="#17795B" stroke-width="2"><title>' + esc(p.label) + ': ' + p.v + '</title></circle>';
    }).join('');
    return '<div class="sv4-chart"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(opt.aria || 'رسم خطي') + '">' +
      '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#17795B" stop-opacity=".18"/><stop offset="1" stop-color="#17795B" stop-opacity="0"/></linearGradient></defs>' +
      '<path d="' + area + '" fill="url(#' + id + ')"/><path d="' + line + '" fill="none" stroke="#17795B" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>' + dots + '</svg>' +
      '<div class="sv4-x">' + points.map(function (p) { return '<span>' + esc(p.l) + '</span>'; }).join('') + '</div></div>';
  }
  function dailyPoints(ev, range) {
    var keys = [], k0 = dayKey(new Date(range.start)), k1 = dayKey(new Date(Math.min(range.end, Date.now())));
    var k = k0, guard = 0;
    while (k <= k1 && guard++ < 62) { keys.push(k); k = shiftKey(k, 1); }
    var by = {};
    ev.forEach(function (x) { var t = new Date(x.at).getTime(); if (t < range.start || t > range.end) return; var d = dayKey(new Date(x.at)); by[d] = (by[d] || 0) + 1; });
    var multi = keys.length > 7;
    return keys.map(function (key, i) { return { key: key, v: by[key] || 0, l: multi ? (i % 2 ? '' : shortDate(key)) : wdOf(key) }; });
  }
  function hoursHTML(h) {
    var mx = Math.max.apply(null, [1].concat(h)), s = '';
    for (var i = 0; i < 24; i++) { var n = h[i] || 0; s += '<div class="sv4-hr' + (n > 0 && n >= mx * 0.6 ? ' is-peak' : '') + '" title="' + hour12(i) + ' = ' + n + '"><i style="height:' + Math.max(3, Math.round(n / mx * 62)) + 'px"></i><span>' + ([0, 6, 12, 18, 23].indexOf(i) >= 0 ? i : '') + '</span></div>'; }
    return '<div class="sv4-hrs">' + s + '</div>';
  }
  function naPanel() {
    return '<section class="sv4-sec sv4-in"><h3>آخر ٣٠ يوم</h3>' +
      naBox('غير متاح حاليًا', 'قاعدة البيانات بتحتفظ بالأحداث من ' + (state.cover ? shortDate(dayKey(new Date(state.cover))) : '٢٦/١١') + ' بس. عشان نعرض ٣٠ يوم هنحتاج جدول تجميع يومي، وده محتاج موافقة صاحب البوت.') +
      '<p class="sv4-note">الفلتر بيفضل شغال على «اليوم» و«٧ أيام» و«الكل» بنفس التعريف وبنفس المصدر.</p></section>';
  }

  /* ---------- مساعدات البيانات ---------- */
  function nonOwner(list) { return (list || []).filter(function (x) { return String(x.user_id) !== OWNER_ID; }); }
  function distinct(list, f) { var o = {}; list.forEach(function (x) { o[f(x)] = 1; }); return Object.keys(o).length; }
  function firstSeenMap() {
    var m = {};
    state.ev.forEach(function (x) { var id = String(x.user_id), t = +new Date(x.at); if (!m[id] || t < m[id]) m[id] = t; });
    return m;
  }
  function rangeUsers(range) {
    var m = {};
    state.ev.forEach(function (x) {
      var t = +new Date(x.at); if (t < range.start || t > range.end) return;
      var id = String(x.user_id), o = m[id] = m[id] || { n: 0, active: 0, days: {}, last: 0 };
      o.n++; if (ACTIVE_KINDS[x.kind]) o.active++; o.days[dayKey(new Date(x.at))] = 1; if (t > o.last) o.last = t;
    });
    return m;
  }
  function rangeData() {
    var range = periodRange(state.period, state.ev);
    var ev = nonOwner(state.ev).filter(function (x) { return inR(x, range.start, range.end); });
    var prev = (range.prevStart != null) ? nonOwner(state.ev).filter(function (x) { return inR(x, range.prevStart, range.prevEnd); }) : [];
    var hasPrev = range.prevStart != null && state.cover != null && state.cover <= range.prevStart;
    return { range: range, ev: ev, prev: prev, hasPrev: hasPrev };
  }
  function activeCount(ev) { return distinct(ev.filter(function (x) { return ACTIVE_KINDS[x.kind]; }), function (x) { return String(x.user_id); }); }
  function returningCount(ev) { var m = {}; ev.forEach(function (x) { if (!ACTIVE_KINDS[x.kind]) return; var id = String(x.user_id); (m[id] = m[id] || {})[dayKey(new Date(x.at))] = 1; }); return Object.keys(m).filter(function (id) { return Object.keys(m[id]).length > 1; }).length; }

  /* ---------- نظرة عامة ---------- */
  function overviewBody() {
    var d = rangeData(), range = d.range, ev = d.ev, prev = d.prev;
    var users = nonOwner(state.users), total = users.length || (state.s && state.s.users_total) || 0;
    var act = activeCount(ev), actP = activeCount(prev);
    var ms = ev.filter(function (x) { return x.kind === 'miss'; }).length, msP = prev.filter(function (x) { return x.kind === 'miss'; }).length;
    var newN = distinct(ev.filter(function (x) { return x.kind === 'join'; }), function (x) { return String(x.user_id); });
    var newP = distinct(prev.filter(function (x) { return x.kind === 'join'; }), function (x) { return String(x.user_id); });
    var dUsers = d.hasPrev ? delta(newN, newP, true) : { txt: 'انضم ' + newN + ' في الفترة', cls: 'sv4-na' };
    var h = '';
    h += '<div class="sv4-kpis sv4-in" style="--i:0">' +
      kpi('إجمالي المستخدمين', total, 'مسجل', dUsers, 'users') +
      kpi('النشطون في الفترة', act, 'من ' + total, delta(act, actP, d.hasPrev), 'users') +
      kpi('إجمالي التفاعلات', ev.length, 'حدث', delta(ev.length, prev.length, d.hasPrev), 'usage') +
      kpi('بحث بلا نتيجة', ms, 'مرة', delta(ms, msP, d.hasPrev), 'miss') + '</div>';
    h += '<p class="sv4-note" style="margin:0;text-align:center">حساب المشرف مش محسوب في أي رقم فوق. الفترة: ' + esc(periodLabel()) + ' بتوقيت القاهرة.</p>';
    /* الرسم اليومي */
    var pts = dailyPoints(ev, range);
    var chartTitle = range.days === 1 ? 'نشاط البوت بالساعة' : 'نشاط البوت يوميًا';
    var chartInner = range.days === 1 ? hoursHTML(hoursArr(ev)) : lineChart(pts, { aria: 'نشاط البوت يوميًا' });
    var lastDay = pts.length ? pts[pts.length - 1].v : 0;
    h += sec(chartTitle, chartInner + '<p class="sv4-note">' + (range.days === 1 ? (peakLine(hoursArr(ev)) || 'لسه مفيش نشاط النهارده') + ' (بتوقيت القاهرة)' : 'آخر يوم: ' + lastDay + ' حدث · أعلى يوم: ' + Math.max.apply(null, [0].concat(pts.map(function (p) { return p.v; }))) + ' حدث') + '</p>', { sub: range.days === 1 ? '' : 'آخر ' + pts.length + ' يوم' });
    /* قوايم النظرة العامة */
    h += sec('أكثر الأقسام استخدامًا', topRest(sectionList(ev), { id: 'sections' }), { lead: 'اختيارات الناس من قوايم البوت.' });
    h += sec('أكثر المساجد المطلوبة', topRest(mosqueSearch(ev), { id: 'mosq' }), { lead: 'من كلام الناس في البحث، مش من فتح التسجيلات.' });
    h += sec('مساجد بلا تسجيلات', naBox('غير متاح حاليًا', 'البوت مش بيربط البحث بوجود تسجيل للمسجد، فمفيش رقم حقيقي نعرضه هنا.'), { gold: true });
    var tl = typedList(ev);
    h += sec('أحدث الملاحظات', tl.items.length ? topRest(tl.items.slice(0, 40).map(function (x) { return { label: x.label, at: x.at }; }), { id: 'notes', quote: true }) : emptyBox(), { sub: tl.total + ' رسالة' });
    return h;
  }

  function periodLabel() {
    if (state.period === 'today') return 'النهارده';
    if (state.period === '7d') return 'آخر ٧ أيام';
    if (state.period === '30d') return 'آخر ٣٠ يوم';
    return 'كل المحفوظ';
  }

  /* ---------- المستخدمون ---------- */
  function usersBody() {
    var d = rangeData(), range = d.range, ev = d.ev;
    var users = nonOwner(state.users), total = users.length || (state.s && state.s.users_total) || 0;
    var m = rangeUsers(range), fs = firstSeenMap();
    var act = activeCount(ev), ret = returningCount(ev);
    var newN = distinct(ev.filter(function (x) { return x.kind === 'join'; }), function (x) { return String(x.user_id); });
    var idle = Math.max(0, total - act);
    var rate = act ? Math.round(ret / act * 100) : null;
    var h = '';
    h += '<div class="sv4-kpis sv4-in" style="--i:0">' +
      kpi('انضموا في الفترة', newN, 'مستخدم') + kpi('نشطون', act, 'من ' + total) +
      kpi('رجعوا أكتر من يوم', ret, 'مستخدم') + kpi('مستخدمش البوت', idle, 'في الفترة') + '</div>';
    h += sec('معدل العودة', rate == null ? naBox() : '<b style="font-size:34px;font-weight:700;font-variant-numeric:tabular-nums;color:var(--text)">' + rate + '٪</b><p class="sv4-note" style="margin-top:6px">نسبة اللي استخدموا البوت في أكتر من يوم واحد من إجمالي النشطين في الفترة (' + ret + ' من ' + act + ').</p>');
    var hrs = hoursArr(ev);
    h += sec('أوقات النشاط', hoursHTML(hrs) + '<p class="sv4-note">' + (peakLine(hrs) || 'لسه مفيش نشاط') + ' (بتوقيت القاهرة)</p>');
    var q = state.q.trim().toLowerCase();
    var list = users.map(function (u) {
      var id = String(u.user_id), s2 = m[id] || { n: 0, last: 0, active: 0 };
      return { u: u, n: s2.n, last: s2.last || (u.last_seen ? +new Date(u.last_seen) : 0), active: s2.active };
    }).sort(function (a, b) { return b.n - a.n || b.last - a.last; });
    var filtered = q ? list.filter(function (r) { return (String(r.u.first_name || '') + ' ' + String(r.u.username || '')).toLowerCase().indexOf(q) >= 0; }) : list;
    var rows = filtered.slice(0, q ? 50 : (OPEN['users:dir'] ? 300 : 5)).map(function (r) {
      var left = r.u.status === 'left';
      return '<div class="sv4-u"><span class="sv4-av">' + esc(initial(r.u)) + '</span>' +
        '<div><b>' + nameHTML(r.u) + '</b><small>' + (left ? 'وقّف البوت' : (r.last ? 'آخر نشاط ' + ago(new Date(r.last).toISOString()) : 'مفيش نشاط في الفترة')) + '</small></div>' +
        '<em>' + r.n + '<small> حدث</small></em></div>';
    }).join('');
    var inner = '<div class="sv4-search">' + icon('search') + '<input type="search" inputmode="search" placeholder="دوّر بالاسم" value="' + esc(state.q) + '" data-sv4-q aria-label="بحث في المستخدمين"></div>';
    inner += rows || emptyBox();
    if (!q && list.length > 5) inner += '<button type="button" class="sv4-allbtn" data-sv4-more="users:dir" aria-expanded="' + !!OPEN['users:dir'] + '">' + (OPEN['users:dir'] ? 'اطويها' : 'عرض الكل (' + list.length + ')') + '<span class="sv4-chev2' + (OPEN['users:dir'] ? ' is-up' : '') + '"></span></button>';
    inner += '<p class="sv4-note">الأسماء هنا بس. الأرقام من غير أي معرّفات حساب. عدد الأحداث = كل تفاعلاته في الفترة.</p>';
    h += sec('المستخدمون (' + act + ' نشط)', inner, { sub: total + ' مسجل' });
    return h;
  }

  /* ---------- الاستخدام والطلبات ---------- */
  function usageBody() {
    var d = rangeData(), range = d.range, ev = d.ev;
    var h = '';
    h += sec('أكثر الأوامر', topRest(cmdList(ev), { id: 'cmds' }), { lead: 'أوامر كتبها الناس بنفسهم في الشات.' });
    h += sec('أكثر القوائم طلبًا', topRest(sectionList(ev), { id: 'lists' }), { lead: 'اللي الناس بتختاره من القوايم.' });
    h += sec('أكثر المساجد بحثًا', topRest(mosqueSearch(ev), { id: 'mosq2' }), { lead: 'من نص البحث نفسه.' });
    h += sec('أكثر الشيوخ طلبًا', naBox('غير متاح حاليًا', 'البوت لشيخ واحد، فمفيش مقارنة بين شيوخ تتسجل.'), {});
    var pts = dailyPoints(ev, range);
    h += sec('الطلبات يوميًا', range.days === 1 ? hoursHTML(hoursArr(ev)) : lineChart(pts, { aria: 'الطلبات يوميًا' }) + '<p class="sv4-note">إجمالي ' + ev.length + ' تفاعل في ' + esc(periodLabel()) + '.</p>');
    return h;
  }

  /* ---------- الطلبات غير المتاحة ---------- */
  function missBody() {
    var d = rangeData(), ev = d.ev;
    var missN = ev.filter(function (x) { return x.kind === 'miss'; }).length;
    var srchN = ev.filter(function (x) { return x.kind === 'search'; }).length;
    var denom = missN + srchN, rate = denom ? Math.round(missN / denom * 100) : null;
    var h = '';
    h += '<div class="sv4-kpis sv4-in" style="--i:0">' + kpi('بحث بلا نتيجة', missN, 'مرة') + kpi('نسبة من كل بحث', rate == null ? '—' : rate + '٪', denom + ' بحث') + '</div>';
    h += sec('بيدوّر على إيه ومالقاهوش', topRest(missList(ev), { id: 'miss' }), { gold: true, lead: 'من غير التحيات والأدعية وتجارب المشرف.' });
    h += sec('مساجد بلا تسجيلات', naBox('غير متاح حاليًا', 'محتاجين ربط بين البحث والتسجيلات عشان نعرف المسجد اللي اتطلب ومفيش له تسجيل.'), { gold: true });
    h += '<p class="sv4-note" style="text-align:center">الرقم ده بيجمع حاجتين: بحث مالوش نتيجة، وحاجة البوت مش لاقي لها تسجيل. التفريق بينهم محتاج تغيير في تسجيل البوت نفسه.</p>';
    return h;
  }

  /* ---------- رسائل المستخدمين ---------- */
  function msgsBody() {
    var d = rangeData(), range = d.range, ev = d.ev;
    var tl = typedList(ev);
    var todayR = periodRange('today', state.ev);
    var todayN = typedList(nonOwner(state.ev).filter(function (x) { return inR(x, todayR.start, todayR.end); })).total;
    var h = '';
    h += '<div class="sv4-kpis sv4-in" style="--i:0">' + kpi('عدد الرسائل', tl.total, 'رسالة') + kpi('الجديدة النهارده', todayN, 'رسالة') + '</div>';
    var q = state.q.trim().toLowerCase();
    var items = q ? tl.items.filter(function (x) { return x.label.toLowerCase().indexOf(q) >= 0; }) : tl.items;
    var inner = '<div class="sv4-search">' + icon('search') + '<input type="search" inputmode="search" placeholder="دوّر في نص الرسائل" value="' + esc(state.q) + '" data-sv4-q aria-label="بحث في الرسائل"></div>';
    inner += items.length ? topRest(items.slice(0, 200).map(function (x) { return { label: x.label, at: x.at }; }), { id: 'msgs', quote: true }) : emptyBox();
    inner += '<p class="sv4-note">نصوص بس، من غير أسماء. الرسائل بتتسجل مرة واحدة كل دقيقة كحد أقصى.</p>';
    h += sec('أحدث الرسائل', inner, { sub: tl.people + ' كتبوا' });
    if (tl.top.length) h += sec('أكثر الرسائل تكرارًا', topRest(tl.top, { id: 'msgtop' }), { lead: 'نفس الكلام اللي بيتكرر.' });
    return h;
  }

  /* ---------- صحة البوت ---------- */
  function healthBody() {
    var last = null;
    state.ev.forEach(function (x) { var t = +new Date(x.at); if (last === null || t > last) last = t; });
    var ok = last != null, fresh = ok && (Date.now() - last) < 6 * 3600e3;
    var h = '';
    h += '<div class="sv4-banner sv4-in" style="--i:0"><i></i><div><b>' + (ok ? 'البوت شغال' : 'مفيش أحداث مسجلة') + '</b><small>' + (ok ? 'آخر حدث مسجل ' + ago(new Date(last).toISOString()) : 'مستني أول حدث من البوت') + '</small></div></div>';
    function row(l, v, pill) { return '<div class="sv4-hrow"><span>' + esc(l) + '</span><span class="sv4-pill ' + pill + '">' + esc(v) + '</span></div>'; }
    var inner = '';
    inner += row('اتصال قاعدة البيانات', ok ? 'شغال' : 'مش متأكد', ok ? 'sv4-ok' : 'sv4-na-pill');
    inner += row('آخر حدث وصل', ok ? ago(new Date(last).toISOString()) : '—', fresh ? 'sv4-ok' : 'sv4-na-pill');
    inner += row('آخر مزامنة', 'غير متاح', 'sv4-na-pill');
    inner += row('أخطاء التشغيل', 'غير متاح', 'sv4-na-pill');
    inner += row('مهام لم تكتمل', 'غير متاح', 'sv4-na-pill');
    inner += '<p class="sv4-note">اللي فوق مبني على آخر حدث مسجل فعلًا. سجل الأخطاء والمزامنة محتاج تغيير في البوت نفسه (branch) قبل ما نقدر نعرضه.</p>';
    h += sec('حالة البوت', inner);
    return h;
  }

  /* ---------- حسابي ---------- */
  function meBody() {
    var own = state.ev.filter(function (x) { return String(x.user_id) === OWNER_ID; });
    var todayR = periodRange('today', state.ev), weekR = periodRange('7d', state.ev);
    var tN = own.filter(function (x) { return inR(x, todayR.start, todayR.end); }).length;
    var wN = own.filter(function (x) { return inR(x, weekR.start, weekR.end); }).length;
    var g = {};
    own.forEach(function (x) { if (x.kind !== 'choose' && x.kind !== 'cmd' && x.kind !== 'open') return; var d = String(x.detail || '').replace(/[\uD800-\uDFFF]/g, '').replace(/^قائمة\s*:?\s*/, '').trim(); if (!d) return; g[d] = g[d] || { label: d, count: 0 }; g[d].count++; });
    var h = '<div class="sv4-kpis sv4-in" style="--i:0">' + kpi('النهارده', tN, 'مرة') + kpi('آخر ٧ أيام', wN, 'مرة') + '</div>';
    h += sec('بتدوس على إيه', topRest(sortDesc(g), { id: 'me' }), { lead: 'ده حسابك انت بس، ومش داخل في أرقام المستخدمين.' });
    return h;
  }

  /* ---------- الهيكل ---------- */
  function headHTML() {
    return '<div class="sv4-head"><div><small>بوت أثر</small><h2>الإحصائيات</h2></div>' +
      '<span class="sv4-stamp"><span class="sv4-pulse"></span>اتحدّث ' + ago(new Date(state.loadedAt || Date.now()).toISOString()) + '</span></div>';
  }
  function tabsHTML() {
    return '<div class="sv4-tabs" role="tablist">' + TABS.map(function (t) {
      return '<button type="button" role="tab" class="sv4-tab" aria-selected="' + (state.tab === t[0]) + '" data-sv4-tab="' + t[0] + '">' + t[1] + '</button>';
    }).join('') + '</div>';
  }
  function chipsHTML() {
    return '<div class="sv4-chips">' + PERIODS.map(function (p) {
      return '<button type="button" class="sv4-chip" aria-pressed="' + (state.period === p.k) + '" data-sv4-period="' + p.k + '">' + p.l + (p.k === '30d' ? '<span>غير متاح</span>' : '') + '</button>';
    }).join('') + '</div>';
  }
  function body() {
    sec.i = 0;
    var inner;
    if (state.period === '30d') inner = naPanel();
    else if (state.tab === 'users') inner = usersBody();
    else if (state.tab === 'usage') inner = usageBody();
    else if (state.tab === 'miss') inner = missBody();
    else if (state.tab === 'msgs') inner = msgsBody();
    else if (state.tab === 'health') inner = healthBody();
    else if (state.tab === 'me') inner = meBody();
    else inner = overviewBody();
    return '<div class="sv4">' + headHTML() + tabsHTML() + chipsHTML() + inner + '</div>';
  }

  function skeleton() {
    return '<div class="sv4"><div class="sv4-skel" style="min-height:64px"></div><div class="sv4-skel" style="min-height:44px"></div>' +
      '<div class="sv4-kpis"><div class="sv4-skel"></div><div class="sv4-skel"></div><div class="sv4-skel"></div><div class="sv4-skel"></div></div>' +
      '<div class="sv4-skel" style="min-height:180px"></div></div>';
  }
  function errBox() {
    var stale = state.s ? '<small>الأرقام اللي تحت آخر نسخة اتحمّلت ' + ago(new Date(state.loadedAt).toISOString()) + '.</small>' : '<small>جرب تاني بعد شوية.</small>';
    return '<div class="sv4-err"><p>مش قادرين نجيب البيانات دلوقتي</p>' + stale + '<button class="sv4-retry" type="button" data-sv4-retry>حاول تاني</button></div>';
  }
  function paint() {
    var host = document.getElementById('sv-host'); if (!host) return;
    if (state.err && !state.s) host.innerHTML = errBox();
    else if (!state.s) host.innerHTML = skeleton();
    else { host.innerHTML = (state.err ? errBox() : '') + body(); grow(); }
  }
  function grow() {
    requestAnimationFrame(function () {
      document.querySelectorAll('.sv4-row i b[data-w]').forEach(function (b, i) { setTimeout(function () { b.style.width = b.getAttribute('data-w') + '%'; }, i * 35); });
      document.querySelectorAll('.sv4-hr i').forEach(function (b, i) { setTimeout(function () { b.style.transform = 'scaleY(1)'; }, i * 22); });
    });
  }
  function load() {
    var since = new Date(Date.now() - 30 * 864e5).toISOString();
    Promise.all([
      R.select('usage_events', 'select=user_id,kind,detail,at&at=gte.' + encodeURIComponent(since) + '&order=at.desc&limit=20000').catch(function () { return []; }),
      R.rpc('dashboard_user_stats').catch(function () { return []; }),
      R.rpc('dashboard_stats').catch(function () { return null; })
    ]).then(function (r) {
      state.ev = Array.isArray(r[0]) ? r[0] : [];
      state.users = Array.isArray(r[1]) ? r[1] : [];
      state.s = (r[2] && !Array.isArray(r[2])) ? r[2] : (r[2] && r[2][0]) || null;
      state.cover = null;
      state.ev.forEach(function (x) { var t = +new Date(x.at); if (state.cover === null || t < state.cover) state.cover = t; });
      state.err = ''; state.loadedAt = Date.now();
      paint();
    }, function (e) { state.err = (e && e.message) || 'تعذّر تحميل الإحصائيات.'; paint(); });
  }

  V.stats.render = function () {
    if (!document.getElementById('sv4-style')) { var st = document.createElement('style'); st.id = 'sv4-style'; st.textContent = STYLE; document.head.appendChild(st); }
    setTimeout(function () { paint(); load(); }, 0);
    return '<section><div id="sv-host"></div></section>';
  };

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('[data-sv4-retry]')) { state.err = ''; state.s = null; paint(); load(); return; }
    var mb = t.closest('[data-sv4-more]');
    if (mb) { var id = mb.getAttribute('data-sv4-more'); OPEN[id] = !OPEN[id]; var y = window.scrollY; paint(); window.scrollTo(0, y); return; }
    var tb = t.closest('[data-sv4-tab]');
    if (tb) { var v = tb.getAttribute('data-sv4-tab'); if (v !== state.tab) { state.tab = v; state.q = ''; paint(); window.scrollTo(0, 0); } return; }
    var pb = t.closest('[data-sv4-period]');
    if (pb) { var p = pb.getAttribute('data-sv4-period'); if (p !== state.period) { state.period = p; state.q = ''; paint(); } return; }
    var gb = t.closest('[data-sv4-go]');
    if (gb) { var g = gb.getAttribute('data-sv4-go'); if (g && g !== state.tab) { state.tab = g; state.q = ''; paint(); window.scrollTo(0, 0); } }
  });
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (!t || !t.hasAttribute || !t.hasAttribute('data-sv4-q')) return;
    var pos = t.selectionStart;
    state.q = t.value;
    var y = window.scrollY;
    paint();
    var n = document.querySelector('[data-sv4-q]');
    if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (err) { /* ignore */ } }
    window.scrollTo(0, y);
  });
  window.AtharStatsView = { body: body, state: state, paint: paint };
})();
