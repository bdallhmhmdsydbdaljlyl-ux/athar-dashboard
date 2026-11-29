/* صفحة الإحصائيات v3 — تطبيق مواصفات محمد (التصميم A: بطل أخضر + كروت أسئلة).
   نفس مصادر البيانات، قراءة فقط. الأرقام لاتينية لحد ما صاحب البوت يقرر شكل الأرقام. */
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
  function nameOf(u) { var id = String(u.user_id); return ADMIN[id] || u.first_name || (u.username ? '@' + u.username : '') || ('مستخدم ' + id); }
  function nameHTML(u) { var id = String(u.user_id); if (ADMIN[id]) return esc(ADMIN[id]); if (u.first_name) return esc(u.first_name) + (u.username ? ' <bdi dir="ltr" class="muted">@' + esc(u.username) + '</bdi>' : ''); if (u.username) return '<bdi dir="ltr">@' + esc(u.username) + '</bdi>'; return 'مستخدم ' + esc(id); }
  function times(n) { return n === 1 ? 'مرة' : n === 2 ? 'مرتين' : n >= 3 && n <= 10 ? n + ' مرات' : n + ' مرة'; }

  var STYLE = '' +
    '.sv3{display:grid;gap:12px}' +
    '@media (prefers-reduced-motion: no-preference){.sv3-in{animation:sv3in .45s ease-out both;animation-delay:calc(var(--i,0)*60ms)}}' +
    '@keyframes sv3in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}' +
    /* الترويسة */
    '.sv3-head{display:flex;align-items:flex-end;justify-content:space-between;gap:10px;padding:2px 2px 4px}' +
    '.sv3-head small{display:block;color:var(--muted);font-size:11.5px}' +
    '.sv3-head h2{margin:2px 0 0;font-family:"Norsal","IBM Plex Sans Arabic",sans-serif;font-weight:800;font-size:30px;line-height:1.2;color:var(--text)}' +
    '.sv3-stamp{display:flex;align-items:center;gap:6px;color:var(--muted);font-size:11.5px;white-space:nowrap}' +
    '.sv3-pulse{width:7px;height:7px;border-radius:50%;background:var(--brand)}' +
    '@media (prefers-reduced-motion: no-preference){.sv3-pulse{animation:sv3pl 2.4s ease-in-out infinite}}' +
    '@keyframes sv3pl{0%,100%{box-shadow:0 0 0 0 rgba(31,143,107,.35)}50%{box-shadow:0 0 0 5px rgba(31,143,107,0)}}' +
    '.sv3-tabs{display:flex;gap:6px;margin:2px 2px 0}' +
    /* البطل */
    '.sv3-hero{position:relative;overflow:hidden;text-align:center;color:#fff;padding:22px 16px 18px;border-radius:22px;' +
      'background:linear-gradient(135deg,#0B5D46,#1F8F6B);border:1px solid rgba(0,0,0,.06)}' +
    '.sv3-hero small{display:block;font-size:15px;opacity:.92}' +
    '.sv3-hero b{display:block;font-size:46px;line-height:1.15;font-weight:700;font-variant-numeric:tabular-nums;margin:6px 0 8px}' +
    '.sv3-hero em{display:block;font-style:normal;font-size:12px;opacity:.85;margin-top:8px}' +
    '.sv3-chip{display:inline-flex;align-items:center;gap:5px;padding:5px 12px;border-radius:99px;background:rgba(255,255,255,.16);color:#FFE9A8;font-size:12.5px;font-weight:700}' +
    '.sv3-star{position:absolute;pointer-events:none;opacity:.5}' +
    /* صف مصغّر */
    '.sv3-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}' +
    '.sv3-mini{padding:16px;border-radius:18px;background:var(--surface);border:1px solid var(--border);transition:transform .12s ease}' +
    '.sv3-mini:active{transform:scale(.98)}' +
    '.sv3-mini span{display:block;font-size:11.5px;color:var(--muted)}' +
    '.sv3-mini b{display:block;font-size:26px;font-weight:700;font-variant-numeric:tabular-nums;margin-top:4px;color:var(--text)}' +
    /* كروت الأسئلة */
    '.sv3-sec{padding:16px;border-radius:18px;background:var(--surface);border:1px solid var(--border);transition:transform .12s ease}' +
    '.sv3-sec:active{transform:scale(.98)}' +
    '.sv3-sec h3{margin:0 0 6px;font-family:"Norsal","IBM Plex Sans Arabic",sans-serif;font-weight:800;font-size:17px;color:#084A38;display:flex;align-items:center;gap:8px}' +
    '.sv3-sec h3 .sv3-dot{flex:0 0 auto}' +
    '.sv3-dot{width:7px;height:7px;border-radius:50%;background:var(--gold,#D4A72C)}' +
    '.sv3-note{font-size:11.5px;color:var(--muted);margin:10px 0 0}' +
    /* صفوف ترتيبية */
    '.sv3-row{display:grid;grid-template-columns:1fr auto;gap:2px 10px;align-items:baseline;padding:8px 0 7px}' +
    '.sv3-row>span{min-width:0;overflow-wrap:anywhere;font-size:15px;color:var(--text)}' +
    '.sv3-row>b{font-size:14px;font-weight:700;color:#0B5D46;font-variant-numeric:tabular-nums}' +
    '.sv3-row>i{grid-column:1/3;height:4px;border-radius:99px;background:var(--surface-3,#F0EBDF);overflow:hidden;display:block;margin-top:4px}' +
    '.sv3-row>i b{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#57B894,#17795B);width:0;transition:width .6s ease-out}' +
    '.sv3-sec.is-miss .sv3-row>b{color:#A97F1F}' +
    '.sv3-sec.is-miss .sv3-row>i b{background:linear-gradient(90deg,#E7CE7E,#C99F33)}' +
    /* نصوص مقتبسة */
    '.sv3-quote{display:flex;align-items:baseline;justify-content:space-between;gap:12px;padding:9px 2px;border-top:1px dashed var(--border);font-size:15px}' +
    '.sv3-quote:first-of-type{border-top:none}' +
    '.sv3-quote q{quotes:"«" "»";color:var(--text);min-width:0;overflow-wrap:anywhere}' +
    '.sv3-quote q::before,.sv3-quote q::after{color:var(--gold,#C99F33);font-weight:700}' +
    '.sv3-quote b{flex:0 0 auto;font-size:12.5px;color:#A97F1F;font-variant-numeric:tabular-nums}' +
    /* عرض الكل */
    '.sv3-allbtn{width:100%;display:flex;align-items:center;justify-content:center;gap:8px;min-height:46px;margin-top:2px;border:none;background:transparent;cursor:pointer;font:inherit;font-size:13px;font-weight:700;color:#0B5D46;transition:transform .12s ease}' +
    '.sv3-allbtn:active{transform:scale(.98)}' +
    '.sv3-chev{width:8px;height:8px;border-inline-end:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg);margin-top:-4px;transition:transform .25s ease}' +
    '.sv3-chev.is-up{transform:rotate(225deg);margin-top:2px}' +
    '.sv3-rest{padding-top:2px}' +
    '.sv3-dir{align-items:flex-start}.sv3-dir small{display:block;color:var(--muted);font-size:11.5px;font-weight:400;margin-top:3px}.sv3-dir b small{text-align:end}' +
    '.sv3-all{border-top:1px solid var(--border);margin-top:8px}' +
    '.sv3-all>summary{list-style:none;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;min-height:46px;font-size:13px;font-weight:700;color:#0B5D46}' +
    '.sv3-all>summary::-webkit-details-marker{display:none}' +
    '.sv3-all>summary::after{content:"";width:8px;height:8px;border-inline-end:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg);margin-top:-4px;transition:transform .25s ease}' +
    '.sv3-all[open]>summary::after{transform:rotate(225deg);margin-top:2px}' +
    '.sv3-plain{max-height:320px;overflow:auto;-webkit-overflow-scrolling:touch;padding-top:4px}' +
    '.sv3-prow{display:flex;align-items:baseline;justify-content:space-between;gap:12px;padding:9px 2px;border-top:1px solid var(--border);font-size:14.5px}' +
    '.sv3-prow:first-child{border-top:none}.sv3-prow span{flex:1;min-width:0;overflow-wrap:anywhere}.sv3-prow b{flex:0 0 auto;color:var(--muted);font-variant-numeric:tabular-nums}' +
    /* ساعات */
    '.sv3-hrs{display:grid;grid-template-columns:repeat(24,minmax(0,1fr));gap:3px;align-items:end;direction:ltr;height:96px;margin-top:10px}' +
    '.sv3-hr{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%}' +
    '.sv3-hr i{display:block;width:100%;border-radius:3px 3px 1px 1px;background:#EADFC0;transform-origin:bottom;transform:scaleY(0);transition:transform .6s ease-out}' +
    '.sv3-hr.is-peak i{background:#17795B}' +
    '.sv3-hr span{font-size:10px;color:var(--muted);height:14px;font-variant-numeric:tabular-nums}' +
    /* حالات */
    '.sv3-skel{position:relative;overflow:hidden;border-radius:18px;background:var(--surface);border:1px solid var(--border);min-height:88px}' +
    '.sv3-skel::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(0,0,0,.05),transparent);animation:sv3sh 1.4s infinite}' +
    '@media (prefers-reduced-motion: reduce){.sv3-skel::after{animation:none}}' +
    '@keyframes sv3sh{from{transform:translateX(100%)}to{transform:translateX(-100%)}}' +
    '.sv3-empty{margin-top:8px;padding:18px;border:1.5px dashed var(--border);border-radius:16px;text-align:center;color:var(--muted)}' +
    '.sv3-empty b{display:block;color:var(--text);font-size:14px;margin:6px 0 2px}' +
    '.sv3-empty span{font-size:11.5px}' +
    '.sv3-star-e{color:var(--gold,#D4A72C);font-size:18px}' +
    '.sv3-err{padding:16px;border-radius:18px;background:#FDECEA;border:1px solid #F5C6C0;text-align:center}' +
    '.sv3-err p{margin:0 0 4px;color:#B3261E;font-weight:700;font-size:14px}' +
    '.sv3-err small{display:block;color:#B3261E;opacity:.8;margin-bottom:10px}' +
    '.sv3-retry{border:none;cursor:pointer;padding:9px 22px;border-radius:99px;background:#B3261E;color:#fff;font-weight:700;font-size:13px}' +
    '[data-theme="dark"] .sv3-sec h3{color:#8FD8BE}' +
    '[data-theme="dark"] .sv3-err{background:#3A1A18;border-color:#5C2A26}' +
    '[data-theme="dark"] .sv3-err p,[data-theme="dark"] .sv3-err small{color:#F2A9A2}' +
    '[data-theme="dark"] .sv3-row>i{background:#2A2A26}';

  var ALL_CAP = 200;
  function plainList(arr) {
    var list = arr || [], shown = list.slice(0, ALL_CAP);
    var h = shown.map(function (x) { return '<div class="sv3-prow"><span>' + esc(x.label) + '</span><b>' + (x.count || 0) + '</b></div>'; }).join('');
    if (list.length > ALL_CAP) h += '<p class="sv3-note">وفيه ' + (list.length - ALL_CAP) + ' كمان مش ظاهرين هنا.</p>';
    return '<div class="sv3-plain">' + h + '</div>';
  }
  function rowsHTML(arr, quote) {
    arr = arr || []; var mx = arr.reduce(function (m, x) { return Math.max(m, x.count || 0); }, 1);
    if (quote) return arr.map(function (x) { return '<div class="sv3-quote"><q>' + esc(x.label) + '</q><b>' + times(x.count || 0) + '</b></div>'; }).join('');
    return arr.map(function (x) {
      return '<div class="sv3-row"><span>' + esc(x.label) + '</span><b>' + (x.count || 0) + '</b><i><b data-w="' + Math.max(4, Math.round((x.count || 0) / mx * 100)) + '"></b></i></div>';
    }).join('');
  }
  function emptyBox() {
    return '<div class="sv3-empty"><span class="sv3-star-e">✦</span><b>لسه مفيش بيانات كفاية</b><span>أول ما الناس تستخدم البوت، الأرقام هتظهر هنا.</span></div>';
  }
  /* عرض الكل: بيعرض الباقي بس (من السادس) كصفوف عادية تحت بعضها، ومن غير صندوق جوّه صندوق. */
  var OPEN = {};
  function restRows(list, quote) {
    var rest = (list || []).slice(5), shown = rest.slice(0, ALL_CAP);
    var h = quote ? shown.map(function (x) { return '<div class="sv3-quote"><q>' + esc(x.label) + '</q><b>' + times(x.count || 0) + '</b></div>'; }).join('')
                  : shown.map(function (x) { return '<div class="sv3-prow"><span>' + esc(x.label) + '</span><b>' + (x.count || 0) + '</b></div>'; }).join('');
    if (rest.length > ALL_CAP) h += '<p class="sv3-note">وفيه ' + (rest.length - ALL_CAP) + ' كمان مش ظاهرين هنا.</p>';
    return h;
  }
  function topRest(arr, quote, id) {
    var all = arr || [];
    if (!all.length) return emptyBox();
    var open = !!OPEN[id];
    var shown = open ? all.slice(0, ALL_CAP) : all.slice(0, 5);
    var h = rowsHTML(shown, quote);
    if (all.length > 5) {
      h += '<button type="button" class="sv3-allbtn" data-sv3-more="' + esc(id) + '" aria-expanded="' + open + '">' +
        (open ? 'اطويها' : 'عرض الكل (' + all.length + ')') + '<span class="sv3-chev' + (open ? ' is-up' : '') + '"></span></button>';
    }
    if (open && all.length > ALL_CAP) h += '<p class="sv3-note">وفيه ' + (all.length - ALL_CAP) + ' كمان مش ظاهرين هنا.</p>';
    return h;
  }
  function sec(id, title, inner, gold, dot) {
    return '<section class="sv3-sec sv3-in' + (gold ? ' is-miss' : '') + '" style="--i:' + (sec.i = (sec.i || 0) + 1) + '"><h3>' + title + (dot && dot.isNew ? '<span class="sv3-dot" aria-label="في جديد"></span>' : '') + '</h3>' + inner + '</section>';
  }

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
    return 'أكتر زحمة بين ' + hour12(best) + ' و ' + hour12((best + 1) % 24);
  }

  /* نقطة «في جديد» على القوايم: أول زيارة بتخزن الأساس من غير ما تنوّر، وبعدها بتنوّر لما يظهر عنصر جديد. */
  var LKEY = 'athar.statslists.v1', LAST = {};
  function lstore() { try { return JSON.parse(localStorage.getItem(LKEY) || '{}') || {}; } catch (e) { return {}; } }
  function lsave(o) { try { localStorage.setItem(LKEY, JSON.stringify(o)); } catch (e) { /* ignore */ } }
  function labelsOf(arr) { return (arr || []).map(function (x) { return String((x && x.label) || ''); }).filter(Boolean).slice(0, 12); }
  var NEWC = {};
  function listIsNew(id, labels) {
    id = (state && state.scope ? state.scope : 'u') + ':' + id;
    if (!labels || !labels.length) { NEWC[id] = false; return false; }
    var m = lstore(), seen = m[id], res = false;
    if (!seen) { m[id] = labels; lsave(m); res = false; }
    else { for (var i = 0; i < labels.length; i++) if (seen.indexOf(labels[i]) < 0) { res = true; break; } }
    NEWC[id] = res;
    return res;
  }
  function listSeen(id, labels) { id = (state && state.scope ? state.scope : 'u') + ':' + id; NEWC[id] = false; var m = lstore(); m[id] = labels || []; lsave(m); }
  function listDot(id, arr) { var l = labelsOf(arr); LAST[id] = l; return { labels: l, isNew: listIsNew(id, l) }; }

  /* ---------- الحالة ---------- */
  var state = { s: null, v: null, v2: null, users: null, ev: [], err: '', scope: 'users', canScope: false, loadedAt: 0 };

  function skeleton() {
    return '<div class="sv3-skel" style="min-height:140px;border-radius:22px"></div>' +
      '<div class="sv3-grid"><div class="sv3-skel"></div><div class="sv3-skel"></div></div>' +
      '<div class="sv3-skel" style="min-height:180px"></div><div class="sv3-skel" style="min-height:150px"></div>';
  }
  function errBox() {
    var stale = state.s ? '<small>الأرقام اللي تحت آخر نسخة اتحمّلت ' + ago(new Date(state.loadedAt).toISOString()) + '.</small>' : '<small>جرب تاني بعد شوية.</small>';
    return '<div class="sv3-err"><p>مش قادرين نجيب البيانات دلوقتي</p>' + stale + '<button class="sv3-retry" type="button" data-sv3-retry>حاول تاني</button></div>';
  }

  /* العنوان زي النسخة القديمة: «المستخدمون (N نشط)» — نشط = استخدم البوت آخر 7 أيام */
  function usersTitle() {
    var users = state.users || [], active = users.filter(function (u) { return (u.events_7d || 0) > 0; }).length;
    return 'المستخدمون (' + active + ' نشط)';
  }
  function dirList() {
    var users = (state.users || []).slice().sort(function (a, b) {
      var la = a.last_seen ? new Date(a.last_seen).getTime() : 0, lb = b.last_seen ? new Date(b.last_seen).getTime() : 0;
      return lb - la;
    });
    if (!users.length) return emptyBox();
    return users.map(function (u) {
      var left = u.status === 'left';
      return '<div class="sv3-prow sv3-dir"><span><b>' + nameHTML(u) + '</b><small>' + (left ? 'وقّف البوت' : 'آخر نشاط ' + ago(u.last_seen)) + (u.top_command ? ' · الأكثر: <bdi dir="ltr">' + esc(u.top_command) + '</bdi>' : '') + '</small></span>' +
        '<b>' + (u.events_total || 0) + '<small>حدث · ' + (u.events_7d || 0) + ' آخر 7 أيام</small></b></div>';
    }).join('') + '<p class="sv3-note">' + users.length + ' مسجل. الأسماء هنا بس، ومش بتظهر في «كتبوا إيه».</p>';
  }

  function body() {
    var ownScope = state.scope === 'owner';
    var evAll = state.ev || [], ev = ownScope ? evAll.filter(function (x) { return String(x.user_id) === OWNER_ID; }) : evAll;
    var v = state.v || {}, e = evStats(ev), s = state.s || {};
    var total = (state.users && state.users.length) || s.users_total || 0;
    var hc = heroCounts(ev);
    var chip = hc.today > hc.ySame ? '▲ ' + (hc.today - hc.ySame) + ' عن إمبارح' : hc.today < hc.ySame ? '▼ ' + (hc.ySame - hc.today) + ' عن إمبارح' : 'زي إمبارح';
    sec.i = 0;
    var h = '';
    /* الترويسة */
    h += '<div class="sv3-head"><div><small>بوت أثر</small><h2>الإحصائيات</h2></div>' +
      '<span class="sv3-stamp"><span class="sv3-pulse"></span>اتحدّث ' + ago(new Date(state.loadedAt).toISOString()) + '</span></div>';
    if (state.canScope) {
      function tab(k, l) { return '<button type="button" role="tab" aria-selected="' + (state.scope === k) + '" class="btn btn--sm ' + (state.scope === k ? 'btn--primary' : 'btn--ghost') + '" data-sv3-scope="' + k + '">' + l + '</button>'; }
      h += '<div class="sv3-tabs">' + tab('users', 'المستخدمون') + tab('owner', 'حسابي') + '</div>';
    }
    /* البطل */
    if (ownScope) {
      var cf = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' });
      var todayK = cf.format(new Date()), wkAgo = Date.now() - 7 * 864e5;
      var todayN = 0, weekN = 0;
      evAll.forEach(function (x) {
        if (String(x.user_id) !== OWNER_ID) return;
        if (cf.format(new Date(x.at)) === todayK) todayN++;
        if (new Date(x.at).getTime() >= wkAgo) weekN++;
      });
      h += '<section class="sv3-hero sv3-in" style="--i:0">' +
        '<svg class="sv3-star" style="inset-inline-start:14px;top:14px" width="26" height="26" viewBox="0 0 24 24" fill="#E7CE7E" aria-hidden="true"><path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z"/></svg>' +
        '<small>استخدمت البوت النهارده</small><b data-sv3-count="' + todayN + '">' + todayN + '</b>' +
        '<span class="sv3-chip">مرة</span>' +
        '<em>آخر 7 أيام: ' + weekN + ' مرة</em></section>';
      h += '<div class="sv3-grid sv3-in" style="--i:1">' +
        '<div class="sv3-mini"><span>مرات النهارده</span><b>' + todayN + '</b></div>' +
        '<div class="sv3-mini"><span>مرات آخر 7 أيام</span><b>' + weekN + '</b></div></div>';
      h += sec('use', 'بيدوس على إيه', topRest(mergedUsage(v), false, 'use'));
      h += sec('miss', 'بيدوّر على إيه ومالقاهوش', topRest(e.miss, false, 'miss') + '<p class="sv3-note">من غير التحيات والأدعية وتجارب المشرف.</p>', true);
      return '<div class="sv3">' + h + '</div>';
    }
    h += '<section class="sv3-hero sv3-in" style="--i:0">' +
      '<svg class="sv3-star" style="inset-inline-start:14px;top:14px" width="26" height="26" viewBox="0 0 24 24" fill="#E7CE7E" aria-hidden="true"><path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z"/></svg>' +
      '<svg class="sv3-star" style="inset-inline-end:20px;bottom:18px" width="16" height="16" viewBox="0 0 24 24" fill="#E7CE7E" aria-hidden="true"><path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z"/></svg>' +
      '<small>دخلوا النهارده</small><b data-sv3-count="' + hc.today + '">' + hc.today + '</b>' +
      '<span class="sv3-chip">' + chip + '</span>' +
      '<em>من ' + total + ' مسجل في البوت · إمبارح كله ' + hc.yAll + '</em></section>';
    /* صف مصغّر */
    h += '<div class="sv3-grid sv3-in" style="--i:1">' +
      '<div class="sv3-mini"><span>في البوت (كل المسجلين)</span><b>' + total + '</b></div>' +
      '<div class="sv3-mini"><span>رجعوا أكتر من مرة النهارده</span><b>' + e.backSameDay + '</b></div></div>';
    /* الأسئلة */
    var use = mergedUsage(v);
    h += sec('use', 'بيدوسوا على إيه', topRest(use, false, 'use'), false, listDot('use', use));
    h += sec('miss', 'بيدوّروا على إيه ومالقوهوش', topRest(e.miss, false, 'miss') + '<p class="sv3-note">من غير التحيات والأدعية وتجارب المشرف.</p>', true, listDot('miss', e.miss));
    var ms = mosqueSearch(ev);
    h += sec('mosq', 'أكتر مسجد الناس بتدوّر عليه', topRest(ms, false, 'mosq') + '<p class="sv3-note">من كلام الناس في البحث نفسه، مش من فتح التسجيلات.</p>', false, listDot('mosq', ms));
    var w = wroteList(ev);
    h += sec('wrote', 'كتبوا إيه',
      '<div class="sv3-grid" style="margin-bottom:10px">' +
      '<div class="sv3-mini" style="background:var(--gold-soft,#FBF6E9)"><span>واحد كتب للبوت</span><b>' + w.people + '</b></div>' +
      '<div class="sv3-mini" style="background:var(--gold-soft,#FBF6E9)"><span>رسالة (آخر أسبوع)</span><b>' + w.total + '</b></div></div>' +
      (w.items.length ? topRest(w.items, true, 'wrote') + '<p class="sv3-note">نصوص بس، من غير أسماء.</p>' : emptyBox()), false, listDot('wrote', w.items));
    var hrs = {}; (v.hours || []).forEach(function (x) { hrs[x.hour] = x.events; });
    var mxh = Math.max.apply(null, [1].concat(Object.keys(hrs).map(function (k) { return hrs[k]; })));
    var hbars = '';
    for (var i = 0; i < 24; i++) {
      var n = hrs[i] || 0, peak = n > 0 && n >= mxh * 0.6;
      hbars += '<div class="sv3-hr' + (peak ? ' is-peak' : '') + '" title="' + hour12(i) + ' = ' + n + '"><i style="height:' + Math.max(3, Math.round(n / mxh * 62)) + 'px"></i><span>' + ([0, 6, 12, 18, 23].indexOf(i) >= 0 ? i : '') + '</span></div>';
    }
    h += sec('users', usersTitle(), dirList(), false, null);
    h += sec('hours', 'أنهي ساعات', '<p class="sv3-note" style="margin:0">' + (peakLine(hrs) || 'لسه مفيش بيانات كفاية') + ' (بتوقيت الإسماعيلية)</p><div class="sv3-hrs">' + hbars + '</div>', false, null);
    return '<div class="sv3">' + h + '</div>';
  }

  function growBars() {
    requestAnimationFrame(function () {
      document.querySelectorAll('.sv3-row i b[data-w]').forEach(function (b, i) {
        setTimeout(function () { b.style.width = b.getAttribute('data-w') + '%'; }, i * 40);
      });
      document.querySelectorAll('.sv3-hr i').forEach(function (b, i) {
        setTimeout(function () { b.style.transform = 'scaleY(1)'; }, i * 25);
      });
    });
  }
  function countUp() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var el = document.querySelector('[data-sv3-count]'); if (!el) return;
    var target = Number(el.getAttribute('data-sv3-count')) || 0, t0 = performance.now(), dur = 580;
    function step(t) { var p = Math.min(1, (t - t0) / dur); var e2 = 1 - Math.pow(1 - p, 3); el.textContent = String(Math.round(target * e2)); if (p < 1) requestAnimationFrame(step); }
    el.textContent = '0'; requestAnimationFrame(step);
  }

  function paint() {
    var host = document.getElementById('sv-host'); if (!host) return;
    if (state.err && !state.s) host.innerHTML = errBox();
    else if (!state.s) host.innerHTML = skeleton();
    else { host.innerHTML = (state.err ? errBox() : '') + body(); countUp(); growBars(); }
  }

  function load() {
    var sc = state.scope, rpcScope = sc;
    Promise.all([R.rpc('dashboard_stats'), R.rpc('dashboard_user_stats').catch(function () { return []; }), R.rpc('dashboard_stats_scope', { p_scope: rpcScope }).catch(function () { return null; }), R.rpc('dashboard_stats_v2').catch(function () { return null; }), R.select('usage_events', 'select=user_id,kind,detail,at&at=gte.' + encodeURIComponent(new Date(Date.now() - 7 * 864e5).toISOString()) + '&order=at.desc&limit=20000').catch(function () { return []; })]).then(function (r) {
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
    if (!document.getElementById('sv3-style')) { var st = document.createElement('style'); st.id = 'sv3-style'; st.textContent = STYLE; document.head.appendChild(st); }
    setTimeout(function () { paint(); load(); }, 0);
    return '<section><div id="sv-host"></div></section>';
  };
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('[data-sv3-retry]')) { state.err = ''; state.s = null; paint(); load(); return; }
    var mb = e.target.closest && e.target.closest('[data-sv3-more]');
    if (mb) { var mid = mb.getAttribute('data-sv3-more'); OPEN[mid] = !OPEN[mid]; var y = window.scrollY; paint(); window.scrollTo(0, y); return; }
    var sb = e.target.closest && e.target.closest('[data-sv3-scope]');
    if (sb && sb.getAttribute('data-sv3-scope') !== state.scope) { state.scope = sb.getAttribute('data-sv3-scope'); state.s = null; paint(); load(); }
  });
  /* شيل نقطة «في جديد» أول ما القسم يتفتح */
  document.addEventListener('toggle', function (e) {
    var d = e.target; if (!d || !d.classList || !d.classList.contains('sv3-all')) return;
    if (!d.open) return;
    var secEl = d.closest('.sv3-sec'); if (!secEl) return;
    var h3 = secEl.querySelector('h3'); if (!h3) return;
    var map = { 'بيدوسوا على إيه': 'use', 'بيدوّروا على إيه ومالقوهوش': 'miss', 'أكتر مسجد الناس بتدوّر عليه': 'mosq', 'كتبوا إيه': 'wrote' };
    var id = map[h3.textContent.trim()];
    var dot = h3.querySelector('.sv3-dot'); if (dot) dot.parentNode.removeChild(dot);
    if (id && LAST[id]) listSeen(id, LAST[id]);
  }, true);
  window.AtharStatsView = { body: body, state: state, paint: paint };
})();
