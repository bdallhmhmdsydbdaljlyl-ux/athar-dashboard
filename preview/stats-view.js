/* صفحة الإحصائيات v5 (تبويبات: الخلاصة/المحتوى/احتياجات المستخدمين/الرسائل) — مبنية على v4 — تنفيذ الموجز: فلتر زمني موحّد بتوقيت القاهرة، 5 أقسام، تعاريف صريحة، و«غير متاح حاليًا» بدل الصفر الكاذب. قراءة فقط. */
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
  function nq(t) { return String(t == null ? '' : t).toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\s+/g, ' ').trim(); }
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
    '.sv4-row{display:grid;width:100%;grid-template-columns:1fr auto;gap:2px 10px;align-items:baseline;padding:8px 0 7px;border:none;background:transparent;font:inherit;text-align:start;cursor:pointer;color:inherit}' + '.sv4-row[aria-expanded="true"] span{color:#0B5D46;font-weight:600}' + '.sv4-rdetail{display:flex;gap:10px;flex-wrap:wrap;padding:2px 2px 9px;font-size:11.5px;color:var(--muted);border-bottom:1px dashed var(--border);margin-bottom:2px}' + '.sv4-rdetail[hidden]{display:none}' +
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
    '.sv4-chart,.sv4-tipwrap{position:relative}.sv4-hit{cursor:pointer;-webkit-tap-highlight-color:transparent}.sv4-hr[data-sv5-tip]{cursor:pointer}.sv4-tip{position:absolute;z-index:5;pointer-events:none;background:#12372B;color:#fff;border-radius:10px;padding:6px 10px;font-size:12px;line-height:1.5;text-align:center;white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,.2);direction:rtl}.sv4-tip b{display:block;font-size:15px}.sv4-still *{animation:none!important;transition:none!important}' +
    '@media (min-width:900px){.sv4{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;max-width:1180px;margin:0 auto}' + '.sv4-head,.sv4-tabs,.sv4-chips,.sv4-kpis,.sv4>p{grid-column:1/-1}' + '.sv4-kpis{grid-template-columns:repeat(4,minmax(0,1fr))}' + '.sv4-sec.is-wide{grid-column:1/-1}' + '.sv4-head h2{font-size:34px}}' +'[data-theme="dark"] .sv4-sec h3{color:#8FD8BE}' +
    '[data-theme="dark"] .sv4-kpi b,[data-theme="dark"] .sv4-row>span,[data-theme="dark"] .sv4-u b,[data-theme="dark"] .sv4-quote q,[data-theme="dark"] .sv4-hrow{color:#EDE9DE}' +
    '[data-theme="dark"] .sv4-row>i{background:#2A2A26}[data-theme="dark"] .sv4-av{background:#14342A;color:#8FD8BE}' +
    '[data-theme="dark"] .sv4-search{background:#1E1E1B}[data-theme="dark"] .sv4-na-box{background:#1E1E1B}' +
    '[data-theme="dark"] .sv4-err{background:#3A1A18;border-color:#5C2A26}[data-theme="dark"] .sv4-err p,[data-theme="dark"] .sv4-err small{color:#F2A9A2}';

  STYLE += '' +
    '.sv5-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:2px}' +
    '.sv5-title{display:flex;flex-direction:column;align-items:flex-start;text-align:start}.sv5-title h2{margin:0;font-family:"Norsal","IBM Plex Sans Arabic",sans-serif;font-weight:800;font-size:30px;line-height:1.1;color:var(--text)}.sv5-title small{color:var(--muted);font-size:12px}' +
    '.sv5-seg{display:inline-flex;gap:4px;padding:4px;border-radius:16px;background:#EFE9DC}' +
    '.sv5-seg button{display:inline-flex;align-items:center;gap:6px;border:none;background:transparent;color:var(--muted);font:inherit;font-size:13.5px;font-weight:700;padding:9px 14px;border-radius:12px;min-height:40px;cursor:pointer}' +
    '.sv5-seg button[aria-selected="true"]{background:#0F7558;color:#fff}' +
    '.sv5-tabs{display:flex;gap:0;border-bottom:1.5px solid var(--border);overflow-x:auto;scrollbar-width:none;margin:2px 2px 0}.sv5-tabs::-webkit-scrollbar{display:none}' +
    '.sv5-tab{flex:1 0 auto;border:none;background:transparent;font:inherit;font-size:14px;font-weight:700;color:var(--muted);padding:12px 10px;min-height:44px;cursor:pointer;white-space:nowrap;border-bottom:3px solid transparent;margin-bottom:-1.5px}' +
    '.sv5-tab[aria-selected="true"]{color:#0F7558;border-bottom-color:#0F7558}' +
    '.sv5-kpis .sv5-kpi{position:relative;padding:14px;border-radius:20px;background:var(--surface);border:1px solid var(--border);display:flex;flex-direction:column;gap:6px;min-height:118px}' +
    '.sv5-ico{width:44px;height:44px;border-radius:14px;background:#EAF7F1;color:#0F7558;display:flex;align-items:center;justify-content:center}' +
    '[data-sv5-act]{scroll-margin-top:120px}.sv5-kpi.is-tap{cursor:pointer}.sv5-kpi.is-tap:focus-visible{outline:2px solid var(--brand,#0F7A5A);outline-offset:2px}.sv5-tapi{font-style:normal;font-size:12px;color:var(--brand,#0F7A5A);font-weight:600}' +
    '.sv5-kpi.is-gold .sv5-ico{background:#F6EBD3;color:#A97F1F}' +
    '.sv5-kpi b{font-size:32px;font-weight:800;font-variant-numeric:tabular-nums;line-height:1.1;color:var(--text)}' +
    '.sv5-kpi small{font-size:13px;color:var(--muted);line-height:1.4}' +
    '.sv5-card h3{font-size:19px}.sv5-hi{display:inline-flex;color:#0F7558;margin-inline-end:2px}.sv5-hi svg{width:20px;height:20px}' +
    '.sv5-bars{display:flex;align-items:flex-end;gap:4px;height:136px;padding-top:4px}.sv5-bar{flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:3px;height:100%;cursor:pointer;min-width:0}.sv5-bar i{display:block;width:100%;border-radius:5px 5px 2px 2px;background:#0F7558}.sv5-bar.is-today i{background:#C79A2B}.sv5-bar b{font-size:11px;font-weight:700;color:var(--text);font-variant-numeric:tabular-nums;line-height:1}.sv5-bar em{font-style:normal;font-size:10px;color:var(--muted);line-height:1;white-space:nowrap}' +
    '.sv5-bx{display:flex;justify-content:space-between;font-size:11px;color:var(--muted);margin-top:6px}' +
    '.sv5-hbs{display:flex;align-items:flex-end;gap:8px;height:130px;padding-top:6px}.sv5-hb{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:6px;cursor:pointer}.sv5-hb i{display:block;width:100%;border-radius:7px 7px 2px 2px;background:#7FBFA6}.sv5-hb.is-peak i{background:#C79A2B}.sv5-hb span{font-size:10.5px;color:var(--muted);white-space:nowrap}' +
    '.sv5-rk{display:grid;grid-template-columns:30px 1fr auto;gap:10px;align-items:center;padding:11px 0;border-top:1px solid var(--border)}.sv5-rk:first-of-type{border-top:none}' +
    '.sv5-rk em{font-style:normal;width:30px;height:30px;border-radius:9px;background:#F1EBDD;color:#6B604C;font-weight:700;font-size:13px;display:flex;align-items:center;justify-content:center}' +
    '.sv5-rk span{font-size:15px;color:var(--text);overflow-wrap:anywhere}.sv5-rk b{font-size:16px;font-weight:800;color:#0F7558;font-variant-numeric:tabular-nums}' +
    '.sv5-need{padding:12px 0;border-top:1px solid var(--border)}.sv5-need:first-of-type{border-top:none}' +
    '.sv5-nh{display:flex;align-items:center;gap:10px;margin-bottom:10px}.sv5-nh q{quotes:none;font-size:15.5px;font-weight:600;color:var(--text);overflow-wrap:anywhere;flex:1}' +
    '.sv5-x{font-size:12.5px;font-weight:800;color:#8A6A14;background:#F6EBD3;border-radius:99px;padding:4px 10px;font-variant-numeric:tabular-nums;white-space:nowrap}' +
    '.sv5-nr{display:flex;gap:10px;margin:2px 0 12px}.sv5-nr-row{flex:1;display:flex;align-items:center;gap:8px;background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:12px 14px;font-size:14px;font-weight:700;color:var(--text)}.sv5-nr-row b{margin-inline-start:auto;font-size:24px;font-weight:800;color:#0F7558;font-variant-numeric:tabular-nums}.sv5-nr-dot{width:10px;height:10px;border-radius:50%;flex:none}.sv5-nr-dot.is-new{background:#D9A92E}.sv5-nr-dot.is-back{background:#0F7558}.sv5-nrbar{height:8px;border-radius:99px;background:#EAF0EC;overflow:hidden;display:flex}.sv5-nrbar i{display:block;height:100%;background:#D9A92E}' +
    '.sv5-na{display:grid;grid-template-columns:1fr 1fr;gap:8px}.sv5-na .sv5-btn:nth-child(3){grid-column:1/-1}' +
    '.sv5-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;border:none;border-radius:12px;min-height:44px;font:inherit;font-size:14px;font-weight:700;cursor:pointer;background:#F1EBDD;color:#4A4332}.sv5-btn.is-done{background:#E4F3EB;color:#0B6B4F}.sv5-btn:active{transform:scale(.98)}' +
    '.sv5-donehd{margin-top:10px;border-top:1.5px dashed var(--border);padding-top:6px}' +
    '.sv5-dtoggle{display:flex;width:100%;align-items:center;justify-content:space-between;border:none;background:transparent;font:inherit;font-size:14px;font-weight:700;color:var(--muted);padding:10px 2px;min-height:44px;cursor:pointer}' +
    '.sv5-dn{display:grid;grid-template-columns:1fr auto auto;gap:10px;align-items:center;padding:8px 0;color:var(--muted);font-size:14px}.sv5-dn span{text-decoration:line-through;overflow-wrap:anywhere}.sv5-dn b{font-size:12.5px}' +
    '.sv5-undo{border:1px solid var(--border);background:transparent;border-radius:99px;font:inherit;font-size:12px;font-weight:700;color:#0F7558;padding:6px 12px;min-height:34px;cursor:pointer}' +
    '.sv5-s{margin:2px 0 0}.sv5-fcs{display:flex;gap:8px}.sv5-fc{flex:1;border:1px solid var(--border);background:var(--surface);color:var(--muted);border-radius:14px;min-height:44px;font:inherit;font-size:14px;font-weight:700;cursor:pointer}.sv5-fc[aria-pressed="true"]{background:#EAF3EE;border-color:#0F7558;color:#0F7558}' +
    '.sv5-m{display:grid;grid-template-columns:38px 1fr auto;gap:10px;align-items:start;padding:12px 0;border-top:1px solid var(--border)}.sv5-m:first-of-type{border-top:none}' +
    '.sv5-mi{width:38px;height:38px;border-radius:50%;background:#EAF7F1;color:#0B5D46;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:16px}' +
    '.sv5-mt{display:flex;align-items:center;gap:8px;margin-bottom:3px}.sv5-mt small{color:var(--muted);font-size:11.5px}' +
    '.sv5-tag{font-size:11.5px;font-weight:700;border-radius:99px;padding:2px 9px;background:#E4F3EB;color:#0B6B4F}.sv5-tag.is-thx{background:#F6EBD3;color:#8A6A14}' +
    '.sv5-m q{quotes:none;display:block;font-size:15px;color:var(--text);overflow-wrap:anywhere}' +
    '.sv5-toast{position:fixed;bottom:84px;left:50%;transform:translateX(-50%);background:#12372B;color:#fff;border-radius:99px;padding:10px 18px;font-size:13.5px;z-index:60}' +
    '@media (max-width:400px){.sv5-tab{flex:1 1 auto;font-size:13px;padding:12px 7px}}' +
    '@media (min-width:900px){[data-sv5-act]{grid-column:1/-1}}' +
    '[data-theme="dark"] .sv4-u em{color:#8FD8BE}[data-theme="dark"] .sv4-u em small{color:#A9B3A8}[data-theme="dark"] .sv5-kpi.is-gold .sv5-ico{background:#3A3220;color:#C8A24A}' +
    '@media (min-width:900px){.sv5-tabs,.sv5-head{grid-column:1/-1}.sv5 .sv4-chips{grid-column:1/-1;max-width:520px}.sv5-kpis{grid-template-columns:repeat(4,minmax(0,1fr))}}' +
    '[data-theme="dark"] .sv5-seg{background:#26261F}[data-theme="dark"] .sv5-rk span,[data-theme="dark"] .sv5-nh q,[data-theme="dark"] .sv5-m q,[data-theme="dark"] .sv5-kpi b{color:#EDE9DE}[data-theme="dark"] .sv5-btn{background:#2A2A26;color:#EDE9DE}[data-theme="dark"] .sv5-ico{background:#14342A;color:#8FD8BE}';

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
      for (var i = 0; i < MOSQ_KEYS.length; i++) { if (n.indexOf(MOSQ_KEYS[i][0].replace(/ة/g, 'ه')) >= 0) { var hit = MOSQ_KEYS[i][1]; if (!g[hit]) g[hit] = { label: hit, count: 0, last: 0 }; g[hit].count++; var tt = +new Date(x.at); if (tt > g[hit].last) g[hit].last = tt; break; } }
    });
    return Object.keys(g).map(function (k) { return g[k]; }).sort(function (a, b) { return b.count - a.count; });
  }
  function sortDesc(g) { return Object.keys(g).map(function (k) { return g[k]; }).sort(function (a, b) { return b.count - a.count || String(a.label).localeCompare(String(b.label)); }); }
  function sectionList(ev) {
    var g = {};
    (ev || []).forEach(function (x) {
      if (x.kind !== 'choose') return;
      var d = String(x.detail || '').replace(/[\uD800-\uDFFF]/g, '').replace(/^قائمة\s*:?\s*/, '').trim();
      var m = d.match(/^مسجد\s*:?\s*(.+)$/); if (m) d = 'مسجد ' + m[1].trim().replace(/^مسجد\s*:?\s*/, '');
      if (!d) return;
      g[d] = g[d] || { label: d, count: 0, last: 0 }; g[d].count++; var t2 = +new Date(x.at); if (t2 > g[d].last) g[d].last = t2;
    });
    return sortDesc(g);
  }
  function cmdList(ev) {
    var g = {};
    (ev || []).forEach(function (x) { if (x.kind !== 'cmd') return; var d = String(x.detail || '').trim(); if (!d) return; g[d] = g[d] || { label: d, count: 0, last: 0 }; g[d].count++; var t3 = +new Date(x.at); if (t3 > g[d].last) g[d].last = t3; });
    return sortDesc(g);
  }
  function isReal(x) { var r = String(x.detail || '').trim(); return x.kind === 'miss' && r && !NOISE.test(r); }
  function missList(ev) {
    var g = {};
    (ev || []).forEach(function (x) {
      if (x.kind !== 'miss') return;
      var raw = String(x.detail || '').trim();
      if (!raw || NOISE.test(raw)) return;
      var unclear = raw.replace(/[^\u0621-\u064Aa-zA-Z0-9]/g, '').length < 2; /* حرف واحد أو رمز: غير مفهوم */
      if (unclear) return;
      var k = cleanLabel(raw) || raw;
      if (!g[k]) g[k] = { label: raw, count: 0, mosque: mosqueOf(k), topic: topicOf(k), last: 0 };
      g[k].count++; var t4 = +new Date(x.at); if (t4 > g[k].last) g[k].last = t4;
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
  var PERIODS = [{ k: 'today', l: 'اليوم', s: '' }, { k: '7d', l: '7 أيام', s: '' }, { k: '30d', l: '30 يوم', s: 'غير متاح' }, { k: 'all', l: 'الكل', s: 'من 26/11' }];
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
  var state = { view: 'users', tab: 'summary', period: '7d', s: null, users: [], ev: [], err: '', loadedAt: 0, q: '', cover: null, done: {}, doneOk: null, msgf: 'all', toast: '' };
  var OPEN = {};
  var TABS = [['summary', 'الخلاصة'], ['content', 'المحتوى'], ['needs', 'رسائل الناس']];

  function naBox(t, s) { return '<div class="sv4-na-box"><b>' + esc(t || 'غير متاح حاليًا') + '</b><span>' + esc(s || 'البوت مش بيسجّل الرقم ده لسه.') + '</span></div>'; }
  function emptyBox() { return '<div class="sv4-empty"><span style="color:var(--gold,#D4A72C);font-size:18px">✦</span><b>لسه مفيش بيانات كفاية</b><span>أول ما الناس تستخدم البوت، الأرقام هتظهر هنا.</span></div>'; }
  function sec(title, inner, opt) {
    opt = opt || {};
    return '<section class="sv4-sec' + (opt.gold ? ' is-miss' : '') + (opt.wide ? ' is-wide' : '') + ' sv4-in" style="--i:' + (sec.i = (sec.i || 0) + 1) + '"><h3>' + title + (opt.sub ? ' <u>' + esc(opt.sub) + '</u>' : '') + '</h3>' + (opt.lead ? '<p class="sv4-sub">' + esc(opt.lead) + '</p>' : '') + inner + '</section>';
  }
  var opt_id = '';
  function rowsHTML(arr, quote) {
    arr = arr || []; var mx = arr.reduce(function (m, x) { return Math.max(m, x.count || 0); }, 1);
    if (quote) return arr.map(function (x) { return '<div class="sv4-quote"><q>' + esc(x.label) + '</q><b>' + (x.at ? ago(x.at) : times(x.count || 0)) + '</b></div>'; }).join('');
    var tot = arr.reduce(function (a, x) { return a + (x.count || 0); }, 0) || 1;
    return arr.map(function (x, i) {
      var key = (opt_id || 'r') + ':' + i, share = Math.round((x.count || 0) / tot * 100);
      return '<button type="button" class="sv4-row" data-sv5-row="' + esc(key) + '" aria-expanded="false"><span>' + esc(x.label) + '</span><b>' + (x.count || 0) + '</b><i><b data-w="' + Math.max(4, Math.round((x.count || 0) / mx * 100)) + '"></b></i></button>' +
        '<div class="sv4-rdetail" id="rd-' + esc(key) + '" hidden><span>' + (x.count || 0) + ' من ' + tot + ' · ' + share + '%</span>' + (x.last ? '<span>آخر مرة ' + ago(new Date(x.last).toISOString()) + '</span>' : '') + '</div>';
    }).join('');
  }
  /* عرض الكل: أول 5 ظاهرين، والباقي بيتفتح تحتهم في نفس القايمة (من غير صندوق جوّه صندوق). */
  function topRest(list, opt) {
    opt = opt || {};
    var all = list || [];
    if (!all.length) return opt.empty || emptyBox();
    var id = state.tab + ':' + opt.id, open = !!OPEN[id], shown = open ? all.slice(0, 200) : all.slice(0, 5); opt_id = id;
    var h = rowsHTML(shown, opt.quote);
    if (all.length > 5) h += '<button type="button" class="sv4-allbtn" data-sv5-more="' + esc(id) + '" aria-expanded="' + open + '">' + (open ? 'اطويها' : 'عرض الكل (' + all.length + ')') + '<span class="sv4-chev2' + (open ? ' is-up' : '') + '"></span></button>';
    if (open && all.length > 200) h += '<p class="sv4-note">وفيه ' + (all.length - 200) + ' كمان مش ظاهرين هنا.</p>';
    return h;
  }
  function kpi(label, val, sub, d, tap) {
    return '<button type="button" class="sv4-kpi" data-sv5-go="' + esc(tap || '') + '">' +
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
      return '<circle cx="' + xs[i].toFixed(1) + '" cy="' + ys[i].toFixed(1) + '" r="' + (last ? 4 : 3) + '" fill="' + (last ? '#C79A2B' : '#fff') + '" stroke="#17795B" stroke-width="2"></circle><circle class="sv4-hit" data-sv5-tip="' + esc((p.label || p.l || '') + '|' + p.v) + '" cx="' + xs[i].toFixed(1) + '" cy="' + ys[i].toFixed(1) + '" r="13" fill="transparent"/>';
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
    return keys.map(function (key, i) { return { key: key, label: wdOf(key) + ' ' + shortDate(key), v: by[key] || 0, l: multi ? (i % 2 ? '' : shortDate(key)) : wdOf(key) }; });
  }
  function hoursHTML(h) {
    var mx = Math.max.apply(null, [1].concat(h)), s = '';
    for (var i = 0; i < 24; i++) { var n = h[i] || 0; s += '<div class="sv4-hr' + (n > 0 && n >= mx * 0.6 ? ' is-peak' : '') + '" data-sv5-tip="' + hour12(i) + '|' + n + '"><i style="height:' + Math.max(3, Math.round(n / mx * 62)) + 'px"></i><span>' + ([0, 6, 12, 18, 23].indexOf(i) >= 0 ? i : '') + '</span></div>'; }
    return '<div class="sv4-tipwrap"><div class="sv4-hrs">' + s + '</div></div>';
  }
  function trimPts(pts) { var covK = state.cover ? dayKey(new Date(state.cover)) : null; if (!covK) return pts; var f = pts.filter(function (p) { return p.key >= covK; }); return (f.length && f.length < pts.length) ? f : pts; }
  function naPanel() {
    return '<section class="sv4-sec sv4-in"><h3>آخر 30 يوم</h3>' +
      naBox('غير متاح حاليًا', 'قاعدة البيانات بتحتفظ بالأحداث من ' + (state.cover ? shortDate(dayKey(new Date(state.cover))) : '26/11') + ' بس. عشان نعرض 30 يوم هنحتاج جدول تجميع يومي، وده محتاج موافقة صاحب البوت.') +
      '<p class="sv4-note">الفلتر بيفضل شغال على «اليوم» و«7 أيام» و«الكل» بنفس التعريف وبنفس المصدر.</p></section>';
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
    var ms = ev.filter(isReal).length, msP = prev.filter(isReal).length;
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
    var pts = trimPts(dailyPoints(ev, range));
    var chartTitle = range.days === 1 ? 'نشاط البوت بالساعة' : 'نشاط البوت يوميًا';
    var chartInner = range.days === 1 ? hoursHTML(hoursArr(ev)) : lineChart(pts, { aria: 'نشاط البوت يوميًا' });
    var lastDay = pts.length ? pts[pts.length - 1].v : 0;
    h += sec(chartTitle, chartInner + '<p class="sv4-note">' + (range.days === 1 ? (peakLine(hoursArr(ev)) || 'لسه مفيش نشاط النهارده') + ' (بتوقيت القاهرة)' : 'آخر يوم: ' + lastDay + ' حدث · أعلى يوم: ' + Math.max.apply(null, [0].concat(pts.map(function (p) { return p.v; }))) + ' حدث' + (state.cover ? ' · البيانات محفوظة من ' + shortDate(dayKey(new Date(state.cover))) : '')) + '</p>', { sub: range.days === 1 ? '' : 'آخر ' + pts.length + ' يوم', wide: true });
    var ml = missList(ev);
    if (ml.length) h += sec('بيدوّر على إيه ومالقاهوش', topRest(ml, { id: 'miss-ov' }), { gold: true, lead: 'طلبات الناس اللي ملقوهاش. كل ما تتكرر هتطلع فوق.' });
    /* قوايم النظرة العامة */
    h += sec('أكثر الأقسام استخدامًا', topRest(sectionList(ev), { id: 'sections' }), { lead: 'اختيارات الناس من قوايم البوت.' });
    h += sec('أكثر المساجد المطلوبة', topRest(mosqueSearch(ev), { id: 'mosq' }), { lead: 'من كلام الناس في البحث، مش من فتح التسجيلات.' });
    var tl = typedList(ev);
    h += sec('أحدث الملاحظات', tl.items.length ? topRest(tl.items.slice(0, 40).map(function (x) { return { label: x.label, at: x.at }; }), { id: 'notes', quote: true }) : emptyBox(), { sub: tl.total + ' رسالة' });
    return h;
  }

  function periodLabel() {
    if (state.period === 'today') return 'النهارده';
    if (state.period === '7d') return 'آخر 7 أيام';
    if (state.period === '30d') return 'آخر 30 يوم';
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
    var q = nq(state.q);
    var list = users.map(function (u) {
      var id = String(u.user_id), s2 = m[id] || { n: 0, last: 0, active: 0 };
      return { u: u, n: s2.n, last: s2.last || (u.last_seen ? +new Date(u.last_seen) : 0), active: s2.active };
    }).sort(function (a, b) { return b.n - a.n || b.last - a.last; });
    var filtered = q ? list.filter(function (r) { return nq(String(r.u.first_name || '') + ' ' + String(r.u.username || '')).indexOf(q) >= 0; }) : list;
    var rows = filtered.slice(0, q ? 50 : (OPEN['users:dir'] ? 300 : 5)).map(function (r) {
      var left = r.u.status === 'left';
      return '<div class="sv4-u"><span class="sv4-av">' + esc(initial(r.u)) + '</span>' +
        '<div><b>' + nameHTML(r.u) + '</b><small>' + (left ? 'وقّف البوت' : (r.last ? 'آخر نشاط ' + ago(new Date(r.last).toISOString()) : 'مفيش نشاط في الفترة')) + '</small></div>' +
        '<em>' + r.n + '<small> حدث</small></em></div>';
    }).join('');
    var inner = '<div class="sv4-search">' + icon('search') + '<input type="search" inputmode="search" placeholder="دوّر بالاسم" value="' + esc(state.q) + '" data-sv5-q aria-label="بحث في المستخدمين"></div>';
    inner += rows || (q ? naBox('مفيش مستخدم بالاسم ده', 'جرّب جزء تاني من الاسم.') : emptyBox());
    if (!q && list.length > 5) inner += '<button type="button" class="sv4-allbtn" data-sv5-more="users:dir" aria-expanded="' + !!OPEN['users:dir'] + '">' + (OPEN['users:dir'] ? 'اطويها' : 'عرض الكل (' + list.length + ')') + '<span class="sv4-chev2' + (OPEN['users:dir'] ? ' is-up' : '') + '"></span></button>';
    inner += '<p class="sv4-note">الأسماء هنا بس. الأرقام من غير أي معرّفات حساب. عدد الأحداث = كل تفاعلاته في الفترة.</p>';
    h += sec('المستخدمون (' + act + ' نشط)', inner, { sub: total + ' مسجل', wide: true });
    return h;
  }

  /* ---------- الاستخدام والطلبات ---------- */
  function usageBody() {
    var d = rangeData(), range = d.range, ev = d.ev;
    var h = '';
    h += sec('أكثر الأوامر', topRest(cmdList(ev), { id: 'cmds' }), { lead: 'أوامر كتبها الناس بنفسهم في الشات.' });
    h += sec('أكثر القوائم طلبًا', topRest(sectionList(ev), { id: 'lists' }), { lead: 'اللي الناس بتختاره من القوايم.' });
    h += sec('أكثر المساجد بحثًا', topRest(mosqueSearch(ev), { id: 'mosq2' }), { lead: 'من نص البحث نفسه.' });
    var pts = trimPts(dailyPoints(ev, range));
    h += sec('الطلبات يوميًا', range.days === 1 ? hoursHTML(hoursArr(ev)) : lineChart(pts, { aria: 'الطلبات يوميًا' }) + '<p class="sv4-note">إجمالي ' + ev.length + ' تفاعل في ' + esc(periodLabel()) + '.</p>');
    return h;
  }

  /* ---------- الطلبات غير المتاحة ---------- */
  function missBody() {
    var d = rangeData(), ev = d.ev;
    var missN = ev.filter(isReal).length;
    var srchN = ev.filter(function (x) { return x.kind === 'search'; }).length;
    var denom = missN + srchN, rate = denom ? Math.round(missN / denom * 100) : null;
    var h = '';
    h += '<div class="sv4-kpis sv4-in" style="--i:0">' + kpi('بحث بلا نتيجة', missN, 'مرة') + kpi('نسبة من كل بحث', rate == null ? '—' : rate + '٪', denom + ' بحث') + '</div>';
    h += sec('بيدوّر على إيه ومالقاهوش', topRest(missList(ev), { id: 'miss' }), { gold: true, lead: 'من غير التحيات والأدعية وتجارب المشرف.' });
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
    var q = nq(state.q);
    var items = q ? tl.items.filter(function (x) { return nq(x.label).indexOf(q) >= 0; }) : tl.items;
    var inner = '<div class="sv4-search">' + icon('search') + '<input type="search" inputmode="search" placeholder="دوّر في نص الرسائل" value="' + esc(state.q) + '" data-sv5-q aria-label="بحث في الرسائل"></div>';
    inner += items.length ? topRest(items.slice(0, 200).map(function (x) { return { label: x.label, at: x.at }; }), { id: 'msgs', quote: true }) : emptyBox();
    inner += '<p class="sv4-note">الرسائل بتتسجل مرة واحدة كل دقيقة كحد أقصى.</p>';
    h += sec('أحدث الرسائل', inner, { sub: tl.people + ' كتبوا', wide: true });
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
    h += sec('حالة البوت', inner, { wide: true });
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
    var h = '<div class="sv4-kpis sv4-in" style="--i:0">' + kpi('النهارده', tN, 'مرة') + kpi('آخر 7 أيام', wN, 'مرة') + '</div>';
    h += sec('بتدوس على إيه', topRest(sortDesc(g), { id: 'me' }), { lead: 'ده حسابك انت بس، ومش داخل في أرقام المستخدمين.' });
    return h;
  }

  /* ---------- الهيكل ---------- */
  /* ---------- v5: مساعدات ---------- */
  var COURTESY = /شكر|جزاك|جزاكم|بارك|اللهم|امين|آمين|تقبل|الله يكرم|يكرمك|تسلم|ماشاء|ما شاء|سلام|اهلا|أهلا|مرحبا|صباح|مساء|الحمد لله|سبحان|وفقك|جعله/;
  var CHAT_KIND_NOTE = '';
  function svg(path, sw) { return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="' + (sw || 1.8) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>'; }
  var IC = {
    users: svg('<path d="M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2"/><circle cx="9.5" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>'),
    pulse: svg('<path d="M22 12h-4l-3 8L9 4l-3 8H2"/>'),
    again: svg('<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>'),
    power: svg('<path d="M12 2v10"/><path d="M18.4 6.6a9 9 0 1 1-12.8 0"/>'),
    me: svg('<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>'),
    mosque: svg('<path d="M3 21h18M5 21V11l7-6 7 6v10M9 21v-5a3 3 0 0 1 6 0v5"/>'),
    play: svg('<circle cx="12" cy="12" r="9"/><path d="M10 8.5l5 3.5-5 3.5z"/>'),
    tap: svg('<rect x="3" y="7" width="18" height="10" rx="5"/><circle cx="16" cy="12" r="2"/>'),
    check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 2.2),
    copy: svg('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>'),
    search: svg('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>')
  };
  function ownerless(ev) { return nonOwner(ev); }
  function groupBy(ev, kinds, norm) {
    var g = {};
    (ev || []).forEach(function (x) {
      if (kinds.indexOf(x.kind) < 0) return;
      var d = String(x.detail || '').replace(/[\uD800-\uDFFF]/g, '').replace(/^قائمة\s*:?\s*/, '').trim(); if (!d) return;
      if (norm) d = norm(d); if (!d) return;
      g[d] = g[d] || { label: d, count: 0, last: 0 }; g[d].count++; var t = +new Date(x.at); if (t > g[d].last) g[d].last = t;
    });
    return sortDesc(g);
  }
  function openList(ev) { return groupBy(ev, ['open']); }
  function buttonList(ev) { return groupBy(ev, ['choose', 'cmd']); }
  function reqKey(label) { return String(cleanLabel(label) || label || '').slice(0, 120); }
  function rankRows(list, id, countFmt) {
    var all = list || [];
    if (!all.length) return naBox('لسه مفيش بيانات', 'أول ما الناس تستخدم البوت هتظهر هنا.');
    var open = !!OPEN[id], shown = open ? all.slice(0, 200) : all.slice(0, 5);
    var h = shown.map(function (x, i) { return '<div class="sv5-rk"><em>' + (i + 1) + '</em><span>' + esc(x.label) + '</span><b>' + x.count + '</b></div>'; }).join('');
    if (all.length > 5) h += '<button type="button" class="sv4-allbtn" data-sv5-more="' + esc(id) + '" aria-expanded="' + open + '">' + (open ? 'اطويها' : 'عرض الكل (' + all.length + ')') + '<span class="sv4-chev2' + (open ? ' is-up' : '') + '"></span></button>';
    return h;
  }
  function card(icon, title, sub, inner) {
    return '<section class="sv4-sec sv5-card sv4-in" style="--i:' + (sec.i = (sec.i || 0) + 1) + '"><h3>' + (icon ? '<span class="sv5-hi">' + icon + '</span>' : '') + title + '</h3>' + (sub ? '<p class="sv4-sub">' + sub + '</p>' : '') + inner + '</section>';
  }
  function tile(icon, label, val, note, gold, tap) {
    return '<div class="sv5-kpi' + (gold ? ' is-gold' : '') + (tap ? ' is-tap' : '') + '"' + (tap ? ' role="button" tabindex="0" data-sv5-more="' + tap + '" aria-expanded="' + !!OPEN[tap] + '"' : '') + '><span class="sv5-ico">' + icon + '</span><b>' + val + '</b><small>' + esc(label) + (note ? ' · ' + esc(note) : '') + '</small>' + (tap ? '<i class="sv5-tapi">' + (OPEN[tap] ? 'اقفل القايمة' : 'اضغط للأسماء') + '</i>' : '') + '</div>';
  }

  /* ---------- v5: الخلاصة ---------- */
  function summaryBody() {
    var d = rangeData(), range = d.range, ev = d.ev;
    var users = nonOwner(state.users), total = users.length || (state.s && state.s.users_total) || 0;
    var todayR = periodRange('today', state.ev);
    var todayEv = nonOwner(state.ev).filter(function (x) { return inR(x, todayR.start, todayR.end); });
    var activeToday = activeCount(todayEv);
    var returned = users.filter(function (u) { return Number(u.active_days) >= 2; }).length;
    var left = users.filter(function (u) { return u.status === 'left'; }).length;
    var h = '<div class="sv4-kpis sv5-kpis sv4-in" style="--i:0">' +
      tile(IC.users, 'إجمالي المستخدمين', total) +
      tile(IC.pulse, 'نشطون النهارده', activeToday, '', false, 'active:today') +
      tile(IC.again, 'رجعوا أكتر من يوم', returned) +
      tile(IC.power, 'وقفوا البوت', left, left ? '' : 'مفيش حد وقف لحد دلوقتي', true) + '</div><p class="sv4-note" style="margin:-4px 2px 0">المربعات دي حالية ومش بتتغير بفلتر الفترة. الفلتر بيغيّر ساعات النشاط والمستخدمين والمحتوى.</p>';
    /* جداد ولا رجعوا؟ — النهارده: الجديد أول يوم له مع البوت، والراجع استخدمه قبل كده */
    var nwN = 0, bkN = 0;
    users.forEach(function (u) { var et = Number(u.events_today) || 0, tt = Number(u.events_total) || 0; if (et <= 0) return; if (et >= tt) nwN++; else bkN++; });
    var nrT = nwN + bkN, nwP = nrT ? Math.round(nwN / nrT * 100) : 0;
    h += card(IC.again, 'جداد ولا رجعوا؟', 'من نشطين النهارده: مين أول مرة ومين راجع',
      '<div class="sv5-nr">' +
      '<div class="sv5-nr-row"><span class="sv5-nr-dot is-new"></span>جداد<b>' + nwN + '</b></div>' +
      '<div class="sv5-nr-row"><span class="sv5-nr-dot is-back"></span>رجعوا<b>' + bkN + '</b></div></div>' +
      (nrT ? '<div class="sv5-nrbar"><i style="width:' + nwP + '%"></i></div>' : '') +
      '<p class="sv4-note" style="margin-top:8px">الجديد = أول يوم له مع البوت. الراجع = استخدمه قبل كده وجه تاني النهارده. الشريط الدهبي = نسبة الجداد.</p>');
    if (OPEN['active:today']) {
      var tm = {}; todayEv.forEach(function (x) { if (!ACTIVE_KINDS[x.kind]) return; var id = String(x.user_id), t = +new Date(x.at); var o = tm[id] || (tm[id] = { n: 0, last: 0 }); o.n++; if (t > o.last) o.last = t; });
      var an = users.filter(function (u) { return tm[String(u.user_id)]; }).map(function (u) { var o = tm[String(u.user_id)]; return { u: u, n: o.n, last: o.last }; }).sort(function (a, b) { return b.last - a.last; });
      var arows = an.map(function (r) { return '<div class="sv4-u"><span class="sv4-av">' + esc(initial(r.u)) + '</span><div><b>' + nameHTML(r.u) + '</b><small>آخر نشاط ' + ago(new Date(r.last).toISOString()) + '</small></div><em>' + r.n + '<small> حدث</small></em></div>'; }).join('');
      h += card('', 'نشطون النهارده', an.length ? an.length + ' مستخدم · الأسماء دي ليك بس' : '', arows || emptyBox()).replace('<section class="', '<section data-sv5-act class="');
    }
    /* الأحداث اليومية: آخر 14 يوم (الأحدث على اليمين) */
    var all = nonOwner(state.ev), tk = dayKey(new Date()), covK = state.cover ? dayKey(new Date(state.cover)) : null;
    var by = {}; all.forEach(function (x) { var k = dayKey(new Date(x.at)); by[k] = (by[k] || 0) + 1; });
    var days = []; for (var i = 0; i < 14; i++) { var k = shiftKey(tk, -i); if (covK && k < covK) break; days.push({ key: k, v: by[k] || 0 }); }
    var mx = Math.max.apply(null, [1].concat(days.map(function (x) { return x.v; })));
    var w7 = periodRange('7d', state.ev), n7 = all.filter(function (x) { return inR(x, w7.start, w7.end); }).length;
    var bars = days.map(function (x, i) { return '<div class="sv5-bar' + (i === 0 ? ' is-today' : '') + '" data-sv5-tip="' + esc(wdOf(x.key) + ' ' + shortDate(x.key) + '|' + x.v) + '"><b>' + x.v + '</b><i style="height:' + Math.max(4, Math.round(x.v / mx * 84)) + 'px"></i><em>' + shortDate(x.key) + '</em></div>'; }).join('');
    h += card('', 'الأحداث اليومية', 'آخر ' + days.length + ' يوم · آخر 7 أيام = ' + n7 + ' تفاعل',
      '<div class="sv4-tipwrap"><div class="sv5-bars">' + bars + '</div></div><p class="sv4-note" style="margin-top:4px">العمود الدهبي = النهارده.</p>' +
      (covK && days.length < 14 ? '<p class="sv4-note">البيانات محفوظة من ' + shortDate(covK) + ' بس.</p>' : ''));
    /* ساعات النشاط: 8 خانات × 3 ساعات */
    var hr = hoursArr(ev), bk = [0, 0, 0, 0, 0, 0, 0, 0]; hr.forEach(function (n, i) { bk[Math.floor(i / 3)] += n; });
    var bmx = Math.max.apply(null, [1].concat(bk)), peak = bk.indexOf(bmx);
    var hb = bk.map(function (n, i) { return '<div class="sv5-hb' + (n === bmx && n > 0 ? ' is-peak' : '') + '" data-sv5-tip="' + esc(hour12(i * 3) + ' - ' + hour12((i * 3 + 3) % 24) + '|' + n) + '"><i style="height:' + Math.max(4, Math.round(n / bmx * 92)) + 'px"></i><span>' + hour12(i * 3) + '</span></div>'; }).join('');
    h += card('', 'ساعات النشاط', 'بتوقيت القاهرة · ' + (bmx > 0 ? 'ذروة الاستخدام ' + hour12(peak * 3) : 'لسه مفيش نشاط في الفترة'),
      '<div class="sv4-tipwrap"><div class="sv5-hbs">' + hb + '</div></div>');
    /* دليل المستخدمين (الأسماء هنا بس) */
    var m = rangeUsers(range), q = nq(state.q);
    var list = users.map(function (u) { var s2 = m[String(u.user_id)] || { n: 0, last: 0 }; return { u: u, n: s2.n, last: s2.last || (u.last_seen ? +new Date(u.last_seen) : 0) }; }).sort(function (a, b) { return b.n - a.n || b.last - a.last; });
    var f = q ? list.filter(function (r) { return nq(String(r.u.first_name || '') + ' ' + String(r.u.username || '')).indexOf(q) >= 0; }) : list;
    var open = !!OPEN['users:dir5'];
    var rows = f.slice(0, q ? 50 : (open ? 300 : 5)).map(function (r) {
      return '<div class="sv4-u"><span class="sv4-av">' + esc(initial(r.u)) + '</span><div><b>' + nameHTML(r.u) + '</b><small>' + (r.u.status === 'left' ? 'وقّف البوت' : (r.last ? 'آخر نشاط ' + ago(new Date(r.last).toISOString()) : 'مفيش نشاط')) + '</small></div><em>' + r.n + '<small> حدث</small></em></div>';
    }).join('');
    var inner = '<div class="sv4-search">' + icon('search') + '<input type="search" inputmode="search" placeholder="دوّر بالاسم" value="' + esc(state.q) + '" data-sv5-q aria-label="بحث في المستخدمين"></div>' + (rows || (q ? naBox('مفيش مستخدم بالاسم ده', 'جرّب جزء تاني من الاسم.') : emptyBox()));
    if (!q && list.length > 5) inner += '<button type="button" class="sv4-allbtn" data-sv5-more="users:dir5" aria-expanded="' + open + '">' + (open ? 'اطويها' : 'عرض الكل (' + list.length + ')') + '<span class="sv4-chev2' + (open ? ' is-up' : '') + '"></span></button>';
    h += card('', 'المستخدمون', 'الأسماء هنا بس، والعدد = تفاعلاته في ' + esc(periodLabel()), inner);
    h += '<p class="sv4-note" style="margin:0;text-align:center">كل الأرقام حقيقية من قاعدة البيانات (من 26/11) ومن غير حسابك. «وقفوا البوت» = حدث الحظر أو الإيقاف المسجل من تيليجرام، وده مش معناه إنهم بطّلوا يستخدموه.</p>';
    return h;
  }

  /* ---------- v5: المحتوى ---------- */
  function contentBody() {
    var ev = rangeData().ev, h = '';
    var nc = newContentList();
    if (nc.length) {
      h += card(IC.play, 'محتوى جديد من آخر زيارة (' + nc.length + ')', 'تسجيلات اتضافت للأرشيف من آخر مرة فتحت فيها التبويب ده', nc.slice(0, 20).map(function (r) {
        return '<div class="sv5-who" style="display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:6px 0;border-top:1px solid var(--border);font-size:13px"><b>' + esc(r.title || ('تسجيل #' + r.id)) + '</b><small style="opacity:.65">' + esc(r.mosque || '') + (r.recorded_on ? ' · ' + esc(r.recorded_on) : '') + '</small></div>';
      }).join(''));
    }
    h += card(IC.mosque, 'أكثر المساجد بحثًا', 'من كلام الناس في البحث · الفترة: ' + esc(periodLabel()), rankRows(mosqueSearch(ev), 'c:mosq'));
    h += card(IC.play, 'أكثر التسجيلات فتحًا', 'الفتح من القوايم والنتايج', rankRows(openList(ev), 'c:open'));
    h += card(IC.tap, 'أكثر الأزرار ضغطًا', 'المجموع = ' + ev.filter(function (x) { return x.kind === 'choose' || x.kind === 'cmd'; }).length + ' ضغطة وأمر', rankRows(buttonList(ev), 'c:btn'));
    h += '<p class="sv4-note" style="margin:0;text-align:center">كل الأعداد حقيقية من سجل البوت في الفترة المختارة.</p>';
    return h;
  }

  /* إضافة طلب كمهمة: صف جديد في dashboard_tasks (إضافة بس)، ولو فيه مهمة بنفس العنوان ما بتتكررش. */
  function taskTitle(label) { return ('طلب مستخدم: ' + label).slice(0, 200); }
  function taskBtn(x) {
    var st = (state.tasked || {})[x.label];
    if (st === 'done') return '<button type="button" class="sv5-btn" disabled>اتضافت للمهام ✓</button>';
    if (st === 'busy') return '<button type="button" class="sv5-btn" disabled>جاري الإضافة…</button>';
    return '<button type="button" class="sv5-btn" data-sv5-task="' + esc(x.label) + '">إضافة كمهمة' + (st === 'err' ? ' (جرّب تاني)' : '') + '</button>';
  }
  function addTask(label) {
    state.tasked = state.tasked || {};
    if (state.tasked[label] === 'busy' || state.tasked[label] === 'done' || !R || !R.insert || !R.select) return;
    state.tasked[label] = 'busy'; state.still = true; paint();
    var title = taskTitle(label);
    R.select('dashboard_tasks', 'select=id&title=eq.' + encodeURIComponent(title) + '&limit=1').then(function (rows) {
      if (rows && rows.length) return rows;
      return R.insert('dashboard_tasks', { title: title, type: 'idea', priority: 'medium', status: 'pending', notes: 'من احتياجات المستخدمين في صفحة الإحصائيات.' });
    }).then(function () {
      state.tasked[label] = 'done'; state.still = true; paint();
      if (window.AtharSync && window.AtharSync.refresh) { try { window.AtharSync.refresh(true); } catch (e) { /* ignore */ } }
    }, function () { state.tasked[label] = 'err'; state.still = true; paint(); });
  }
  /* ---------- v5: احتياجات المستخدمين ---------- */
  function needsBody() {
    var ev = rangeData().ev, h = '';
    var list = missList(ev);
    var allList = missList(nonOwner(state.ev));
    var todo = list.filter(function (x) { return !state.done[reqKey(x.label)]; });
    var doneItems = allList.filter(function (x) { return state.done[reqKey(x.label)]; });
    var open = !!OPEN['needs:all'], shown = open ? todo.slice(0, 200) : todo.slice(0, 5);
    var inner = '';
    if (state.doneOk === false) inner += '<p class="sv4-note" style="color:#B3261E">زر «تم التنفيذ» مش قادر يوصل لقاعدة البيانات دلوقتي. جرب تاني بعد شوية.</p>';
    inner += shown.map(function (x) {
      var k = reqKey(x.label);
      return '<div class="sv5-need"><div class="sv5-nh"><span class="sv5-x">×' + x.count + '</span><q>' + esc(x.label) + '</q></div>' +
        '<div class="sv5-na"><button type="button" class="sv5-btn is-done" data-sv5-done="' + esc(k) + '">' + IC.check.replace('width="22" height="22"', 'width="18" height="18"') + 'تم التنفيذ</button>' +
        '<button type="button" class="sv5-btn" data-sv5-copy="' + esc(x.label) + '">' + IC.copy.replace('width="22" height="22"', 'width="18" height="18"') + 'نسخ</button>' + taskBtn(x) + '</div></div>';
    }).join('') || naBox('مفيش طلبات مفتوحة', 'أي حاجة الناس بتدوّر عليها ومش لاقياها هتظهر هنا.');
    if (todo.length > 5) inner += '<button type="button" class="sv4-allbtn" data-sv5-more="needs:all" aria-expanded="' + open + '">' + (open ? 'اطويها' : 'عرض الكل (' + todo.length + ')') + '<span class="sv4-chev2' + (open ? ' is-up' : '') + '"></span></button>';
    var dopen = !!OPEN['needs:done'];
    inner += '<div class="sv5-donehd"><button type="button" class="sv5-dtoggle" data-sv5-more="needs:done" aria-expanded="' + dopen + '"><span>تم إنجازه (' + doneItems.length + ')</span><i class="sv4-chev2' + (dopen ? ' is-up' : '') + '"></i></button>' +
      (dopen ? doneItems.map(function (x) { return '<div class="sv5-dn"><span>' + esc(x.label) + '</span><b>×' + x.count + '</b><button type="button" class="sv5-undo" data-sv5-undo="' + esc(reqKey(x.label)) + '">رجّعه</button></div>'; }).join('') || '<p class="sv4-note">لسه مفيش حاجة اتعلّمت منفذة.</p>' : '') + '</div>';
    h += card('', 'ماذا يكتب الناس؟', 'طلبات بحثوا عنها ومالقوهاش، مرتبة بالأكثر تكرارًا', inner);
    h += '<p class="sv4-note" style="margin:0;text-align:center">التحيات والأدعية مش محسوبة هنا. «إضافة كمهمة» بتضيف مهمة جديدة في قايمة المهام. «تم التنفيذ» بيتحفظ في قاعدة البيانات وبيظهر على كل أجهزتك.</p>';
    return h;
  }

  /* ---------- v5: الرسائل ---------- */
  function msgKind(t) { return COURTESY.test(t) ? 'thanks' : 'ask'; }
  /* ---------- نقط «جديد» جوه الصفحة (آخر زيارة محفوظة على الجهاز في localStorage) ---------- */
  var SEEN_KEY = 'athar.sv.seen.v1';
  var SEEN_META = 'athar_sv_seen', seenTimer = 0, seenPushedAt = 0;
  function seenLocal() { var m = null; try { m = JSON.parse(localStorage.getItem(SEEN_KEY) || 'null'); } catch (e) { m = null; } return (m && m.msgs && m.users) ? m : null; }
  function seenSave(m) { try { localStorage.setItem(SEEN_KEY, JSON.stringify(m)); } catch (e) { /* ignore */ } }
  function seenGet() { var m = seenLocal(); if (!m) { m = { msgs: Date.now(), users: Date.now(), content: null }; seenSave(m); seenPush(); } if (m.content === undefined) m.content = null; return m; }
  /* مزامنة بين أجهزة المالك: بتتخزن في بيانات حسابه (Supabase Auth user_metadata) من غير جدول جديد. أي فشل: صامت. */
  function authCall(method, body) {
    var cfg = window.ATHAR_CONFIG || {}, API = String(cfg.supabaseUrl || '').replace(/\/+$/, ''), sess = R.session && R.session();
    if (!sess || !sess.access_token || !API) return Promise.reject(new Error('x'));
    return fetch(API + '/auth/v1/user', { method: method, headers: { apikey: String(cfg.anonKey || ''), Authorization: 'Bearer ' + sess.access_token, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }).then(function (r) { if (!r.ok) throw new Error('x'); return r.json(); });
  }
  function seenPull() {
    return authCall('GET').then(function (u) {
      var d = u && u.user_metadata && u.user_metadata[SEEN_META], l = seenLocal();
      if (!d || !d.msgs || !d.users) return;
      var m = { msgs: Math.max(+d.msgs || 0, l ? l.msgs : 0), users: Math.max(+d.users || 0, l ? l.users : 0), content: Math.max(+d.content || 0, l && l.content ? +l.content : 0) || null };
      seenSave(m);
    }).catch(function () { /* صامت */ });
  }
  function seenPush() {
    var now = Date.now();
    if (seenTimer) return;
    seenTimer = setTimeout(function () {
      seenTimer = 0; seenPushedAt = Date.now();
      var l = seenLocal(); if (!l) return;
      authCall('GET').then(function (u) {
        var meta = (u && u.user_metadata) || {}, d = meta[SEEN_META] || {};
        meta[SEEN_META] = { msgs: Math.max(+d.msgs || 0, l.msgs), users: Math.max(+d.users || 0, l.users), content: Math.max(+d.content || 0, l.content || 0) || null, ts: Date.now() };
        return authCall('PUT', { data: meta });
      }).catch(function () { /* صامت */ });
    }, Math.max(1500, 5000 - (now - seenPushedAt)));
  }
  function seenSet(k) { var m = seenGet(); m[k] = Date.now(); seenSave(m); seenPush(); }
  function newMsgsN() {
    var p = state.prev && state.prev.msgs; if (!p) return 0;
    return nonOwner(state.ev).filter(function (x) { return (x.kind === 'text' || x.kind === 'miss') && +new Date(x.at) > p; }).length;
  }
  function newUsersList() {
    var p = state.prev && state.prev.users; if (!p) return [];
    return nonOwner(state.users).filter(function (u) { return u.joined_at && +new Date(u.joined_at) > p; }).sort(function (a, b) { return new Date(b.joined_at) - new Date(a.joined_at); });
  }
  /* نقطة «محتوى جديد»: أساسها أكبر id في أرشيف التسجيلات (archive_public) — الجدول مفيهوش عمود تاريخ إضافة، فبنستخدم الـ id المتسلسل. */
  function newContentList() {
    var p = state.prev && state.prev.content; if (p == null || !state.contentRows) return [];
    return state.contentRows.filter(function (r) { return +r.id > p; });
  }
  function seenSetContent() {
    if (state.contentMax == null) return;
    var m = seenGet(); if (m.content !== state.contentMax) { m.content = state.contentMax; seenSave(m); seenPush(); }
  }
  var DOT = '<i style="display:inline-block;min-width:16px;height:16px;line-height:16px;border-radius:99px;background:#c0392b;color:#fff;font-size:10px;font-style:normal;font-weight:700;padding:0 4px;margin-inline-start:5px;text-align:center">';
  function newUsersCard() {
    var l = newUsersList(); if (!l.length) return '';
    var rows = l.slice(0, 30).map(function (u) {
      var un = String(u.username || '').replace(/[^A-Za-z0-9_]/g, ''), nm = String(u.first_name || u.display_name || '').trim();
      return '<div class="sv5-who" style="display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:6px 0;border-top:1px solid var(--border);font-size:13px"><b>' + esc(nm || (un ? '@' + un : 'مستخدم #' + u.user_id)) + '</b><span style="display:flex;gap:8px;align-items:center"><small style="opacity:.65">' + ago(u.joined_at) + '</small>' +
        (un ? '<a href="https://t.me/' + un + '" target="_blank" rel="noopener noreferrer" style="color:#0a6b52;text-decoration:none;border:1px solid #d9c98f;border-radius:999px;padding:1px 9px;font-size:12px">@' + un + ' · راسله</a>' : '') + '</span></div>';
    }).join('');
    return card('', 'دخلوا من آخر زيارة (' + l.length + ')', 'مستخدمين جداد من آخر مرة فتحت فيها الصفحة دي', rows);
  }
  function whoHTML(x) {
    var nm = String(x.name || '').trim(), um = /@([A-Za-z0-9_]{4,32})/.exec(nm), base = nm.replace(/\s*\(?@[A-Za-z0-9_]{4,32}\)?\s*$/, '').trim();
    var h = '<div class="sv5-who" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:3px 0 4px;font-size:13px;font-weight:700">';
    h += '<span>' + esc(base || (um ? '@' + um[1] : 'مستخدم #' + x.uid)) + '</span>';
    if (um) h += '<a href="https://t.me/' + um[1] + '" target="_blank" rel="noopener noreferrer" style="color:#0a6b52;text-decoration:none;border:1px solid #d9c98f;border-radius:999px;padding:1px 9px;font-size:12px">@' + um[1] + ' · راسله</a>';
    else h += '<small style="opacity:.65;font-weight:400">من غير يوزر · رقم ' + esc(x.uid) + '</small>';
    return h + '</div>';
  }
  function msgsBody5() {
    var ev = rangeData().ev;
    var items = [], g = {};
    ev.forEach(function (x) {
      if (x.kind !== 'text') return;
      var t = String(x.detail || '').trim(); if (!t) return;
      var k = String(x.user_id) + '|' + (cleanLabel(t) || t).slice(0, 80);
      if (!g[k]) { g[k] = { label: t, count: 0, at: x.at, kind: msgKind(t), uid: x.user_id, name: String(x.name || '') }; items.push(g[k]); }
      g[k].count++; if (new Date(x.at) > new Date(g[k].at)) g[k].at = x.at;
    });
    items.sort(function (a, b) { return new Date(b.at) - new Date(a.at); });
    var f = state.msgf, q = nq(state.q);
    var isU = function (x) { return String(x.label).replace(/[^\u0621-\u064Aa-zA-Z0-9]/g, '').length < 2; };
    var uncl = items.filter(function (x) { return isU(x) && (!q || nq(x.label).indexOf(q) >= 0); });
    var list = items.filter(function (x) { return !isU(x) && (f === 'all' || x.kind === f) && (!q || nq(x.label).indexOf(q) >= 0); });
    var open = !!OPEN['msgs5'], shown = open ? list.slice(0, 200) : list.slice(0, 5);
    var chips = [['all', 'الكل'], ['ask', 'استفسارات'], ['thanks', 'شكر وتحيات']].map(function (c) { return '<button type="button" class="sv5-fc" aria-pressed="' + (f === c[0]) + '" data-sv5-filter="' + c[0] + '">' + c[1] + '</button>'; }).join('');
    var h = '<div class="sv4-search sv5-s">' + icon('search') + '<input type="search" inputmode="search" placeholder="ابحث في الرسائل..." value="' + esc(state.q) + '" data-sv5-q aria-label="بحث في الرسائل"></div><div class="sv5-fcs">' + chips + '</div>';
    var inner = shown.map(function (x) {
      return '<div class="sv5-m"><span class="sv5-mi">' + (x.kind === 'thanks' ? '♡' : '؟') + '</span><div><div class="sv5-mt"><span class="sv5-tag ' + (x.kind === 'thanks' ? 'is-thx' : '') + '">' + (x.kind === 'thanks' ? 'شكر وتحيات' : 'استفسار') + '</span><small>' + ago(x.at) + '</small></div>' + whoHTML(x) + '<q>' + esc(x.label) + '</q></div>' + (x.count > 1 ? '<b class="sv5-x">×' + x.count + '</b>' : '') + '</div>';
    }).join('') || naBox('مفيش رسالة بالنص ده', q ? 'جرّب كلمة تانية.' : 'جرب فلتر تاني أو فترة أطول.');
    if (list.length > 5) inner += '<button type="button" class="sv4-allbtn" data-sv5-more="msgs5" aria-expanded="' + open + '">' + (open ? 'اطويها' : 'عرض المزيد (' + (list.length - 5) + ')') + '<span class="sv4-chev2' + (open ? ' is-up' : '') + '"></span></button>';
    var uh = '';
    if (uncl.length) {
      var uo = !!OPEN['msgs:unc'];
      uh = '<div class="sv5-donehd"><button type="button" class="sv5-dtoggle" data-sv5-more="msgs:unc" aria-expanded="' + uo + '"><span>غير مفهوم (' + uncl.length + ')</span><i class="sv4-chev2' + (uo ? ' is-up' : '') + '"></i></button>' +
        (uo ? uncl.slice(0, 200).map(function (x) { return '<div class="sv5-dn" style="flex-wrap:wrap"><span>' + esc(x.label) + '</span><b>' + (x.count > 1 ? '×' + x.count : '') + '</b><small style="width:100%">' + whoHTML(x).replace(/margin:3px 0 4px/, 'margin:0') + '</small></div>'; }).join('') + '<p class="sv4-note">حرف واحد أو رمز بس، مش واضح المقصود.</p>' : '') + '</div>';
    }
    h += card('', 'أحدث الرسائل', 'المتكرر من نفس الشخص مدمج بشارة عداد', inner);
    h += uh;
    h += '<p class="sv4-note" style="margin:0;text-align:center">الرسالة بتتسجل مرة واحدة كل دقيقة كحد أقصى. التصنيف تقريبي حسب الكلمات.</p>';
    return h;
  }

  /* ---------- الهيكل ---------- */
  /* ---------- v6: رسائل الناس (الرسائل + البحث بلا نتيجة في قايمة واحدة) ---------- */
  function mergedBody() {
    var ev = rangeData().ev, items = [], g = {};
    ev.forEach(function (x) {
      var kind = x.kind === 'text' ? 'msg' : (x.kind === 'miss' ? 'miss' : '');
      if (!kind) return;
      var t = String(x.detail || '').trim(); if (!t) return;
      if (kind === 'miss' && NOISE.test(t)) return;
      var k = kind + '|' + String(x.user_id) + '|' + (cleanLabel(t) || t).slice(0, 80);
      if (!g[k]) { g[k] = { label: t, count: 0, at: x.at, kind: kind, uid: x.user_id, name: String(x.name || '') }; items.push(g[k]); }
      g[k].count++; if (new Date(x.at) > new Date(g[k].at)) g[k].at = x.at;
      if (!g[k].name && x.name) g[k].name = String(x.name);
    });
    items.sort(function (a, b) { return new Date(b.at) - new Date(a.at); });
    var f = (state.msgf === 'msg' || state.msgf === 'miss') ? state.msgf : 'all', q = nq(state.q);
    var isU = function (x) { return String(x.label).replace(/[^\u0621-\u064Aa-zA-Z0-9]/g, '').length < 2; };
    var pass = function (x) { return (f === 'all' || x.kind === f) && (!q || nq(x.label).indexOf(q) >= 0); };
    var uncl = items.filter(function (x) { return isU(x) && pass(x); });
    var all = items.filter(function (x) { return !isU(x) && pass(x); });
    var todo = all.filter(function (x) { return !state.done[reqKey(x.label)]; });
    var doneItems = all.filter(function (x) { return state.done[reqKey(x.label)]; });
    var open = !!OPEN['needs:all'], shown = open ? todo.slice(0, 200) : todo.slice(0, 8);
    var chips = [['all', 'الكل'], ['msg', 'رسائل'], ['miss', 'بحث بلا نتيجة']].map(function (c) { return '<button type="button" class="sv5-fc" aria-pressed="' + (f === c[0]) + '" data-sv5-filter="' + c[0] + '">' + c[1] + '</button>'; }).join('');
    var h = '<div class="sv4-search sv5-s">' + icon('search') + '<input type="search" inputmode="search" placeholder="ابحث في النص..." value="' + esc(state.q) + '" data-sv5-q aria-label="بحث"></div><div class="sv5-fcs">' + chips + '</div>';
    var inner = '';
    if (state.doneOk === false) inner += '<p class="sv4-note" style="color:#B3261E">زر «تم التنفيذ» مش قادر يوصل لقاعدة البيانات دلوقتي. جرب تاني بعد شوية.</p>';
    inner += shown.map(function (x) {
      var k = reqKey(x.label), isMiss = x.kind === 'miss';
      return '<div class="sv5-need"><div class="sv5-nh"><span class="sv5-x">' + (x.count > 1 ? '×' + x.count : '·') + '</span><div style="min-width:0;flex:1"><div class="sv5-mt"><span class="sv5-tag ' + (isMiss ? '' : 'is-thx') + '">' + (isMiss ? 'بحث بلا نتيجة' : 'رسالة') + '</span><small>' + ago(x.at) + '</small>' + (state.prev && +new Date(x.at) > state.prev.msgs ? '<span class="sv5-tag" style="background:#c0392b;color:#fff;margin-inline-start:6px">جديد</span>' : '') + '</div>' + whoHTML(x) + '<q>' + esc(x.label) + '</q></div></div>' +
        '<div class="sv5-na"><button type="button" class="sv5-btn is-done" data-sv5-done="' + esc(k) + '">' + IC.check.replace('width="22" height="22"', 'width="18" height="18"') + 'تم التنفيذ</button>' +
        '<button type="button" class="sv5-btn" data-sv5-copy="' + esc(x.label) + '">' + IC.copy.replace('width="22" height="22"', 'width="18" height="18"') + 'نسخ</button>' + taskBtn(x) + '</div></div>';
    }).join('') || naBox('مفيش حاجة هنا', q ? 'جرّب كلمة تانية.' : 'أي رسالة أو بحث بلا نتيجة هيظهر هنا.');
    if (todo.length > 8) inner += '<button type="button" class="sv4-allbtn" data-sv5-more="needs:all" aria-expanded="' + open + '">' + (open ? 'اطويها' : 'عرض الكل (' + todo.length + ')') + '<span class="sv4-chev2' + (open ? ' is-up' : '') + '"></span></button>';
    var dopen = !!OPEN['needs:done'];
    inner += '<div class="sv5-donehd"><button type="button" class="sv5-dtoggle" data-sv5-more="needs:done" aria-expanded="' + dopen + '"><span>تم إنجازه (' + doneItems.length + ')</span><i class="sv4-chev2' + (dopen ? ' is-up' : '') + '"></i></button>' +
      (dopen ? (doneItems.map(function (x) { return '<div class="sv5-dn"><span>' + esc(x.label) + '</span><b>' + (x.count > 1 ? '×' + x.count : '') + '</b><button type="button" class="sv5-undo" data-sv5-undo="' + esc(reqKey(x.label)) + '">رجّعه</button></div>'; }).join('') || '<p class="sv4-note">لسه مفيش حاجة اتعلّمت منفذة.</p>') : '') + '</div>';
    h += card('', 'رسائل الناس', 'رسائلهم وبحثهم اللي مالقوش نتيجة، الأحدث أول', inner);
    if (uncl.length) {
      var uo = !!OPEN['msgs:unc'];
      h += card('', 'غير مفهوم', 'حرف واحد أو رمز بس', '<div class="sv5-donehd"><button type="button" class="sv5-dtoggle" data-sv5-more="msgs:unc" aria-expanded="' + uo + '"><span>غير مفهوم (' + uncl.length + ')</span><i class="sv4-chev2' + (uo ? ' is-up' : '') + '"></i></button>' +
        (uo ? uncl.slice(0, 200).map(function (x) { return '<div class="sv5-dn" style="flex-wrap:wrap"><span>' + esc(x.label) + ' <small style="opacity:.6">' + (x.kind === 'miss' ? '(بحث)' : '(رسالة)') + '</small></span><b>' + (x.count > 1 ? '×' + x.count : '') + '</b><small style="width:100%">' + whoHTML(x).replace(/margin:3px 0 4px/, 'margin:0') + '</small></div>'; }).join('') : '') + '</div>');
    }
    h += '<p class="sv4-note" style="margin:0;text-align:center">التحيات والأدعية مش محسوبة في البحث. «إضافة كمهمة» بتضيف مهمة جديدة. «تم التنفيذ» بيتحفظ في قاعدة البيانات. الرسالة بتتسجل مرة في الدقيقة كحد أقصى.</p>';
    return h;
  }

  function headHTML() {
    return '<div class="sv5-head"><div class="sv5-seg" role="tablist" aria-label="النطاق">' +
      '<button type="button" role="tab" aria-selected="' + (state.view === 'users') + '" data-sv5-view="users">' + IC.users.replace('width="22" height="22"', 'width="18" height="18"') + 'المستخدمون</button>' +
      '<button type="button" role="tab" aria-selected="' + (state.view === 'me') + '" data-sv5-view="me">' + IC.me.replace('width="22" height="22"', 'width="18" height="18"') + 'حسابي</button></div>' +
      '<div class="sv5-title"><h2>أثر</h2><small>إحصائيات البوت</small></div></div>';
  }
  function tabDot(k) {
    if (!state.prev || state.tab === k) return '';
    var n = k === 'needs' ? newMsgsN() : (k === 'summary' ? newUsersList().length : (k === 'content' ? newContentList().length : 0));
    return n > 0 ? DOT + (n > 99 ? '99+' : n) + '</i>' : '';
  }
  function tabsHTML() {
    return '<div class="sv5-tabs" role="tablist">' + TABS.map(function (t) {
      return '<button type="button" role="tab" class="sv5-tab" aria-selected="' + (state.tab === t[0]) + '" data-sv5-tab="' + t[0] + '">' + t[1] + tabDot(t[0]) + '</button>';
    }).join('') + '</div>';
  }
  function chipsHTML() {
    return '<div class="sv4-chips">' + PERIODS.map(function (p) {
      return '<button type="button" class="sv4-chip" aria-pressed="' + (state.period === p.k) + '" data-sv5-period="' + p.k + '">' + p.l + '</button>';
    }).join('') + '</div>';
  }
  function body() {
    sec.i = 0;
    if (state.prev && state.view !== 'me') { if (state.tab === 'needs' || state.tab === 'msgs') seenSet('msgs'); else if (state.tab === 'summary') seenSet('users'); else if (state.tab === 'content') seenSetContent(); }
    var inner;
    if (state.view === 'me') inner = '<p class="sv4-note" style="margin:0">ده نشاطك انت على البوت، ومش داخل في أرقام المستخدمين.</p>' + meBody();
    else if (state.tab === 'content') inner = chipsHTML() + tabsHTML() + contentBody();
    else if (state.tab === 'needs' || state.tab === 'msgs') inner = chipsHTML() + tabsHTML() + mergedBody();
    else inner = chipsHTML() + tabsHTML() + newUsersCard() + summaryBody();
    return '<div class="sv4 sv5' + (state.still ? ' sv4-still' : '') + '">' + headHTML() + inner + '</div>';
  }

  function skeleton() {
    return '<div class="sv4"><div class="sv4-skel" style="min-height:64px"></div><div class="sv4-skel" style="min-height:44px"></div>' +
      '<div class="sv4-kpis"><div class="sv4-skel"></div><div class="sv4-skel"></div><div class="sv4-skel"></div><div class="sv4-skel"></div></div>' +
      '<div class="sv4-skel" style="min-height:180px"></div></div>';
  }
  function errBox() {
    var stale = state.s ? '<small>الأرقام اللي تحت آخر نسخة اتحمّلت ' + ago(new Date(state.loadedAt).toISOString()) + '.</small>' : '<small>جرب تاني بعد شوية.</small>';
    var why = state.err ? '<small>' + esc(state.err) + '</small>' : '';
    return '<div class="sv4-err"><p>' + (why ? 'الإحصائيات مش كاملة' : 'مش قادرين نجيب البيانات دلوقتي') + '</p>' + why + stale + '<button class="sv4-retry" type="button" data-sv5-retry>حاول تاني</button></div>';
  }
  function paint() {
    var host = document.getElementById('sv-host'); if (!host) return;
    if (state.err && !state.s) host.innerHTML = errBox();
    else if (!state.s) host.innerHTML = skeleton();
    else { host.innerHTML = (state.err ? errBox() : '') + body(); grow(); var st = host.querySelector('.sv4-tab[aria-selected="true"]'); if (st) { var tb = st.parentNode; tb.scrollLeft = st.offsetLeft - (tb.clientWidth - st.offsetWidth) / 2; } }
  }
  function grow() {
    if (state.still) { document.querySelectorAll('.sv4-row i b[data-w]').forEach(function (b) { b.style.width = b.getAttribute('data-w') + '%'; }); document.querySelectorAll('.sv4-hr i').forEach(function (b) { b.style.transform = 'scaleY(1)'; }); return; }
    requestAnimationFrame(function () {
      document.querySelectorAll('.sv4-row i b[data-w]').forEach(function (b, i) { setTimeout(function () { b.style.width = b.getAttribute('data-w') + '%'; }, i * 35); });
      document.querySelectorAll('.sv4-hr i').forEach(function (b, i) { setTimeout(function () { b.style.transform = 'scaleY(1)'; }, i * 22); });
    });
  }
  function load() {
    var since = new Date(Date.now() - 30 * 864e5).toISOString();
    function page(from, acc) {
      var qs = '&at=gte.' + encodeURIComponent(since) + '&order=at.desc&limit=1000&offset=' + from;
      return R.select('usage_events', 'select=user_id,kind,detail,at,name' + qs).catch(function () { return R.select('usage_events', 'select=user_id,kind,detail,at' + qs); }).then(function (rows) {
        rows = Array.isArray(rows) ? rows : []; acc = acc.concat(rows);
        return (rows.length >= 1000 && acc.length < 30000) ? page(from + 1000, acc) : acc;
      });
    }
    Promise.all([
      page(0, []).catch(function (e) { state.evErr = (e && e.message) || 'فشل'; return []; }),
      R.rpc('dashboard_user_stats').catch(function () { return []; }),
      R.rpc('dashboard_stats').catch(function () { return null; }),
      R.rpc('dashboard_done_list').then(function (x) { state.doneOk = true; return Array.isArray(x) ? x : []; }).catch(function () { state.doneOk = false; return []; }),
      R.select('archive_public', 'select=id,title,mosque,recorded_on&order=id.desc&limit=50').catch(function () { return []; })
    ]).then(function (r) {
      state.done = {}; (r[3] || []).forEach(function (k) { state.done[typeof k === 'string' ? k : (k && (k.dashboard_done_list || k.request_key)) || ''] = 1; });
      state.ev = Array.isArray(r[0]) ? r[0] : [];
      state.users = Array.isArray(r[1]) ? r[1] : [];
      state.s = (r[2] && !Array.isArray(r[2])) ? r[2] : (r[2] && r[2][0]) || null;
      state.cover = null;
      state.ev.forEach(function (x) { var t = +new Date(x.at); if (state.cover === null || t < state.cover) state.cover = t; });
      state.contentRows = Array.isArray(r[4]) ? r[4] : [];
      state.contentMax = state.contentRows.length ? +state.contentRows[0].id : null;
      if (!state.prev && !state.prevBusy) { state.prevBusy = true; seenPull().then(function () { state.prev = seenGet(); if (state.prev.content == null && state.contentMax != null) { state.prev.content = state.contentMax; seenSetContent(); } paint(); }); }
      state.err = state.evErr ? ((R.signedIn && !R.signedIn()) ? 'سجّل الدخول بحساب المالك عشان تظهر الإحصائيات الحقيقية.' : 'مقدرتش أقرا سجل استخدام البوت (' + state.evErr + ').') : ''; state.evErr = ''; state.loadedAt = Date.now();
      paint();
    }, function (e) { state.err = (e && e.message) || 'تعذّر تحميل الإحصائيات.'; paint(); });
  }

  V.stats.render = function () {
    if (!document.getElementById('sv4-style')) { var st = document.createElement('style'); st.id = 'sv4-style'; st.textContent = STYLE; document.head.appendChild(st); }
    setTimeout(function () { paint(); load(); }, 0);
    return '<section><div id="sv-host"></div></section>';
  };

  document.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.classList && e.target.classList.contains('is-tap')) { e.preventDefault(); e.target.click(); } });
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('[data-sv5-retry]')) { state.err = ''; state.s = null; paint(); load(); return; }
    var tp = t.closest('[data-sv5-tip]');
    document.querySelectorAll('.sv4-tip').forEach(function (n) { n.remove(); });
    if (tp) {
      var wrap = tp.closest('.sv4-chart,.sv4-tipwrap'), parts = tp.getAttribute('data-sv5-tip').split('|');
      if (wrap) {
        var tip = document.createElement('div'); tip.className = 'sv4-tip'; tip.innerHTML = '<span>' + esc(parts[0]) + '</span><b>' + esc(parts[1]) + '</b>'; wrap.appendChild(tip);
        var wr = wrap.getBoundingClientRect(), r = tp.getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight;
        var cx = r.left + r.width / 2 - wr.left, left = Math.max(0, Math.min(wr.width - tw, cx - tw / 2)), top = Math.max(0, r.top - wr.top - th - 4);
        tip.style.left = left + 'px'; tip.style.top = top + 'px';
      }
      return;
    }
    var mb = t.closest('[data-sv5-more]');
    if (mb) { var id = mb.getAttribute('data-sv5-more'); OPEN[id] = !OPEN[id]; var y = window.scrollY; state.still = true; paint(); window.scrollTo({ top: y, left: 0, behavior: 'instant' }); if (id === 'active:today' && OPEN[id]) { var ac = document.querySelector('[data-sv5-act]'); if (ac) { var rr = ac.getBoundingClientRect(); if (rr.bottom > window.innerHeight - 80 || rr.top < 0) ac.scrollIntoView({ behavior: 'smooth', block: 'center' }); } } return; }
    var rb = t.closest('[data-sv5-row]');
    if (rb) { var rk = rb.getAttribute('data-sv5-row'), rd = document.getElementById('rd-' + rk); if (rd) { var on = rd.hasAttribute('hidden'); if (on) rd.removeAttribute('hidden'); else rd.setAttribute('hidden', ''); rb.setAttribute('aria-expanded', on ? 'true' : 'false'); } return; }
    var tb = t.closest('[data-sv5-tab]');
    if (tb) { var v = tb.getAttribute('data-sv5-tab'); if (v !== state.tab) { if (state.prev) { if (state.tab === 'needs') state.prev.msgs = Date.now(); else if (state.tab === 'summary') state.prev.users = Date.now(); else if (state.tab === 'content' && state.contentMax != null) state.prev.content = state.contentMax; } state.still = false; state.tab = v; state.q = ''; paint(); window.scrollTo(0, 0); } return; }
    var pb = t.closest('[data-sv5-period]');
    if (pb) { var p = pb.getAttribute('data-sv5-period'); if (p !== state.period) { state.still = false; state.period = p; state.q = ''; paint(); } return; }
    var gb = t.closest('[data-sv5-go]');
    if (gb) { var g = gb.getAttribute('data-sv5-go'); if (g && g !== state.tab) { state.tab = g; state.q = ''; paint(); window.scrollTo(0, 0); } }
  });
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (!t || !t.hasAttribute || !t.hasAttribute('data-sv5-q')) return;
    var pos = t.selectionStart;
    state.q = t.value;
    var y = window.scrollY;
    paint();
    var n = document.querySelector('[data-sv5-q]');
    if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (err) { /* ignore */ } }
    window.scrollTo(0, y);
  });
  /* ---------- v5: أزرار الصفحة ---------- */
  function say(msg) { var n = document.createElement('div'); n.className = 'sv5-toast'; n.textContent = msg; document.body.appendChild(n); setTimeout(function () { n.remove(); }, 1800); }
  function setDone(key, on) {
    var prev = !!state.done[key];
    if (on) state.done[key] = 1; else delete state.done[key];
    var y = window.scrollY; state.still = true; paint(); window.scrollTo({ top: y, left: 0, behavior: 'instant' });
    R.rpc('dashboard_done_set', { k: key, done: !!on }).then(function () { state.doneOk = true; say(on ? 'اتعلّم تم التنفيذ' : 'رجع للقايمة'); }, function () {
      if (prev) state.done[key] = 1; else delete state.done[key];
      state.doneOk = false; paint(); say('معرفناش نحفظ، جرب تاني');
    });
  }
  function copyText(t) {
    function fb() { var a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); say('اتنسخ'); } catch (e) { say('معرفناش ننسخ'); } a.remove(); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { say('اتنسخ'); }, fb); else fb();
  }
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var v = t.closest('[data-sv5-view]');
    if (v) { var nv = v.getAttribute('data-sv5-view'); if (nv !== state.view) { state.view = nv; state.q = ''; state.still = false; paint(); window.scrollTo(0, 0); } return; }
    var d = t.closest('[data-sv5-done]'); if (d) { setDone(d.getAttribute('data-sv5-done'), true); return; }
    var u = t.closest('[data-sv5-undo]'); if (u) { setDone(u.getAttribute('data-sv5-undo'), false); return; }
    var tk = t.closest('[data-sv5-task]'); if (tk) { addTask(tk.getAttribute('data-sv5-task')); return; }
    var c = t.closest('[data-sv5-copy]'); if (c) { copyText(c.getAttribute('data-sv5-copy')); return; }
    var f = t.closest('[data-sv5-filter]'); if (f) { state.msgf = f.getAttribute('data-sv5-filter'); state.still = true; paint(); }
  });

  window.AtharStatsView = { body: body, state: state, paint: paint };
})();
