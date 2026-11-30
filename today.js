/* يحقن كارت "اليوم" أعلى الرئيسية من غير ما يلمس app.js (MutationObserver على #view). قراءة فقط:
   schedule (id=1), bot_heartbeat (id=1), reminder_subs. كل جدول بـcatch: لو ناقص الكارت يعرض "—" بدل ما يكسر. */
(function () {
  'use strict';
  var R = window.AtharRemote; if (!R) return;
  var data = { users: undefined, open: '', next: null, beat: '', beatFresh: false, rem: null, cd: undefined, act: undefined }, host = null, tick = 0, lastFetch = 0;
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function icon(n) { return '<svg class="icon" aria-hidden="true"><use href="#i-' + n + '"></use></svg>'; }
  var AR = function (n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); };
  var two = function (n) { return AR(String(n).padStart(2, '0')); };
  function cairoNowKey() { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date()); }
  function parseTime(e) { var m = /(\d{1,2})[:.](\d{2})/.exec(String(e.time || e.title || '')); return m ? [+m[1], +m[2]] : null; }

  function pickNext(entries) {
    var today = cairoNowKey();
    return (entries || []).filter(function (e) { return e && e.date && String(e.date) >= today; }).sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); })[0] || null;
  }
  function fetchAll() {
    lastFetch = Date.now();
    R.select('schedule', 'select=entries&id=eq.1').then(function (r) { data.next = pickNext(r && r[0] && r[0].entries); paint(); }, function () {});
    R.select('bot_heartbeat', 'select=beat_at&id=eq.1').then(function (r) { data.beat = r && r[0] ? r[0].beat_at : ''; data.beatFresh = true; paint(); }, function () { data.beatFresh = true; paint(); });
    R.select('usage_events', 'select=user_id,kind,at&order=at.desc&limit=1000&at=gte.' + encodeURIComponent(new Date(Date.now() - 30 * 3600000).toISOString())).then(function (r) {
      var k = { start: 1, cmd: 1, choose: 1, open: 1, search: 1, text: 1, voice: 1, greet: 1 }, day = cairoNowKey(), f = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }), m = {};
      (r || []).forEach(function (x) { if (k[x.kind] && String(x.user_id) !== '7264874455' && f.format(new Date(x.at)) === day) m[String(x.user_id)] = 1; });
      data.act = Object.keys(m).length; paint();
    }, function () { data.act = null; paint(); });
    R.rpc('dashboard_user_stats').then(function (r) { data.users = Array.isArray(r) ? r : null; paint(); }, function () { data.users = null; paint(); });
    R.select('khutba_config', 'select=data&id=eq.7').then(function (r) { data.cd = r && r[0] && r[0].data ? r[0].data : null; paint(); }, function () { data.cd = null; paint(); });
    R.select('reminder_subs', 'select=mode,last_sent_at&order=updated_at.desc&limit=200').then(function (r) { data.rem = r || []; paint(); }, function () {});
  }
  function nextReminder() {
    var best = null;
    (data.rem || []).forEach(function (r) {
      var m = /^every:(\d+)$/.exec(r.mode || ''); if (!m || !r.last_sent_at) return;
      var t = new Date(r.last_sent_at).getTime() + (+m[1]) * 60000;
      if (t < Date.now()) t += Math.ceil((Date.now() - t) / (m[1] * 60000)) * m[1] * 60000;
      if (!best || t < best) best = t;
    });
    return best;
  }
  function cairoTs(y, m, d, hh, mm) {
    var g = Date.UTC(y, m - 1, d, hh, mm), i, p, o;
    for (i = 0; i < 2; i++) {
      p = {}; new Intl.DateTimeFormat('en-US', { timeZone: 'Africa/Cairo', hour12: false, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(new Date(g)).forEach(function (x) { p[x.type] = x.value; });
      o = Date.UTC(+p.year, +p.month - 1, +p.day, (+p.hour) % 24, +p.minute, +p.second) - g;
      g = Date.UTC(y, m - 1, d, hh, mm) - o;
    }
    return g;
  }
  function cdHTML() {
    var e = data.next; if (!e) return '';
    var t = parseTime(e);
    if (!t && /خطب/.test(String(e.kind || e.title || ''))) t = [11, 41]; /* نفس وقت الخطبة الافتراضي في الموقع العام */
    if (!t) { var days = Math.round((new Date(e.date + 'T00:00:00+02:00') - new Date(cairoNowKey() + 'T00:00:00+02:00')) / 864e5); return '<div><b>' + AR(days) + '</b><small>' + (days === 0 ? 'النهارده' : days === 1 ? 'يوم (بكرة)' : 'يوم') + '</small></div>'; }
    var ym = /^(\d{4})-(\d{2})-(\d{2})/.exec(e.date); if (!ym) return '';
    var ms = cairoTs(+ym[1], +ym[2], +ym[3], t[0], t[1]) - Date.now();
    if (ms < 0) return '<div><b>الآن</b><small>جارٍ</small></div>';
    var s = Math.floor(ms / 1000), dd = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), mi = Math.floor(s % 3600 / 60), se = s % 60;
    return (dd ? '<div><b>' + AR(dd) + '</b><small>يوم</small></div>' : '') + '<div><b>' + two(h) + '</b><small>ساعة</small></div><div><b>' + two(mi) + '</b><small>دقيقة</small></div><div><b>' + two(se) + '</b><small>ثانية</small></div>';
  }
  function setDigits(el, str) {
    if (!el) return;
    if (!el._d) { el.innerHTML = '<i class="dg"><s></s><s></s></i><i class="dg"><s></s><s></s></i>'; el._d = el.querySelectorAll('i.dg'); el._v = ['\u0000', '\u0000']; }
    var ch = str.split(''); if (ch.length === 1) ch = ['', ch[0]];
    var rm = true; /* حركة الأرقام متعطّلة دائمًا: بتعمل وميض/شرخ على أندرويد — التبديل الفوري أثبت */ try { rm = rm || matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) { /* ignore */ }
    for (var k = 0; k < 2; k++) {
      if (el._v[k] === ch[k]) continue;
      var w = el._d[k], a = w.children[0], b = w.children[1];
      /* أوقف أي حركة لسه شغالة وارجّع الرقم المثبّت قبل ما أبدأ حركة جديدة،
         عشان دورتين متداخلين ما يقصّوش الرقم نصين */
      var prev = (el._c && el._c[k]) || a.textContent || '';
      if (w._an) { try { w._an.cancel(); } catch (e) { /* ignore */ } w._an = null; }
      a.textContent = prev; a.style.transform = 'none';
      b.textContent = ''; b.style.transform = 'translateY(100%)';
      el._c = el._c || ['', '']; el._c[k] = ch[k]; el._v[k] = ch[k];
      if (!prev || rm || !a.animate) { a.textContent = ch[k]; b.textContent = ''; continue; }
      b.textContent = ch[k];
      a.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-100%)' }], { duration: 300, easing: 'cubic-bezier(.22,1,.36,1)' });
      var an = b.animate([{ transform: 'translateY(100%)' }, { transform: 'translateY(0)' }], { duration: 300, easing: 'cubic-bezier(.22,1,.36,1)' });
      w._an = an;
      (function (w, a, b, ch, k, an) { an.onfinish = function () { if (w._an !== an) return; w._an = null; a.textContent = ch[k]; a.style.transform = 'none'; b.textContent = ''; b.style.transform = 'translateY(100%)'; }; })(w, a, b, ch, k, an);
    }
  }
  function cdTick(el) {
    if (!el) return;
    var e = data.next, t = e && parseTime(e);
    if (e && !t && /خطب/.test(String(e.kind || e.title || ''))) t = [11, 41];
    var ym = e && t && /^(\d{4})-(\d{2})-(\d{2})/.exec(e.date), ms = ym ? cairoTs(+ym[1], +ym[2], +ym[3], t[0], t[1]) - Date.now() : -1;
    if (ms < 0) { el.removeAttribute('data-m'); el.innerHTML = cdHTML(); return; }
    var sec = Math.floor(ms / 1000), dd = Math.floor(sec / 86400), mode = dd ? 'd' : 'n';
    if (el.getAttribute('data-m') !== mode) {
      el.innerHTML = (dd ? '<div><b data-u="d"></b><small>يوم</small></div>' : '') + '<div><b data-u="h"></b><small>ساعة</small></div><div><b data-u="m"></b><small>دقيقة</small></div><div><b data-u="s"></b><small>ثانية</small></div>';
      el.setAttribute('data-m', mode);
    }
    var set = function (u, v) { var b = el.querySelector('[data-u="' + u + '"]'); if (b) setDigits(b, v); };
    if (dd) el.querySelector('[data-u="d"]').textContent = AR(dd);
    set('h', two(Math.floor(sec % 86400 / 3600))); set('m', two(Math.floor(sec % 3600 / 60))); set('s', two(sec % 60));
  }
  function unit(n, one, two, few, many) { return n === 1 ? one : n === 2 ? two : (n >= 3 && n <= 10) ? AR(n) + ' ' + few : AR(n) + ' ' + many; }
  function ago(ms) { var m = Math.floor(ms / 60000); return m < 1 ? 'الآن' : m < 60 ? unit(m, 'دقيقة', 'دقيقتين', 'دقائق', 'دقيقة') : unit(Math.floor(m / 60), 'ساعة', 'ساعتين', 'ساعات', 'ساعة'); }
  function inT(ms) { var t = ago(ms); return t === 'الآن' ? 'بعد أقل من دقيقة' : 'بعد ' + t; }
  /* تعريفات (زي GA4/Mixpanel): نشط = أي حدث النهارده. جديد = أول حدث في حياته النهارده (كل أحداثه النهارده).
     قديم = نشط النهارده وليه أحداث قبل النهارده. نشط = جديد + قديم. بتوقيت القاهرة، من غير حساب المالك. */
  function split() {
    if (!Array.isArray(data.users)) return null;
    var act = data.users.filter(function (u) { return String(u.user_id) !== '7264874455' && Number(u.events_today) > 0; });
    var nw = act.filter(function (u) { return Number(u.events_today) >= Number(u.events_total); });
    var old = act.filter(function (u) { return Number(u.events_total) > Number(u.events_today); });
    return { act: act, nw: nw, old: old };
  }
  function who(u) {
    var nm = String(u.first_name || u.display_name || '').trim(), un = String(u.username || '').replace(/[^A-Za-z0-9_]/g, '');
    return '<div class="today__p"><span>' + esc(nm || (un ? '@' + un : 'مستخدم #' + u.user_id)) + '</span>' +
      (un ? '<a href="https://t.me/' + un + '" target="_blank" rel="noopener noreferrer">@' + esc(un) + ' · راسله</a>' : '<small>من غير يوزر · ' + esc(u.user_id) + '</small>') + '</div>';
  }
  function listHTML(sp) {
    if (!sp || !data.open) return '';
    var grp = function (t, a) { return '<p class="today__gh">' + t + ' (' + AR(a.length) + ')</p>' + (a.map(who).join('') || '<p class="today__e">محدش</p>'); };
    if (data.open === 'new') return '<div class="today__list">' + grp('دخلوا النهارده (أول نشاط ليهم النهارده)', sp.nw) + '</div>';
    return '<div class="today__list"><p class="today__e">نشطون = جداد + قدامى: ' + AR(sp.act.length) + ' = ' + AR(sp.nw.length) + ' + ' + AR(sp.old.length) + '</p>' + grp('جداد', sp.nw) + grp('قدامى (كانوا موجودين قبل النهارده)', sp.old) + '</div>';
  }
  function cdStatus() {
    var c = data.cd;
    if (c === undefined) return '…';
    if (!c) return 'غير معروف';
    var last = c.msg && c.msg.date ? new Intl.DateTimeFormat('ar-EG', { timeZone: 'Africa/Cairo', day: 'numeric', month: 'long' }).format(new Date(c.msg.date + 'T12:00:00+02:00')) : '';
    var st = c.enabled ? 'مفعّل' : 'مقفول';
    var tail = !c.msg ? 'لسه ما اشتغلش' : (c.msg.finished ? 'آخر مرة اشتغل ' + last : 'شغّال دلوقتي (' + last + ')');
    return st + ' · ' + tail;
  }
  function paint() { paint0(); cdTick(document.getElementById('today-cd')); }
  function paint0() {
    if (!host || !document.body.contains(host)) return;
    var e = data.next, nr = nextReminder(), beatMs = data.beat ? Date.now() - new Date(data.beat) : Infinity;
    var bot = !data.beatFresh ? '<span class="today__ok is-unknown">بيتأكد من حالة البوت…</span>' : !data.beat ? '<span class="today__ok is-unknown">غير معروف</span>' : beatMs < 120000 ? '<span class="today__ok">البوت شغال</span>' : '<span class="today__ok is-stale">متوقف · منذ ' + ago(beatMs) + '</span>';
    var wd = e ? new Intl.DateTimeFormat('ar-EG', { timeZone: 'Africa/Cairo', weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(e.date + 'T12:00:00+02:00')) : '';
    host.innerHTML =
      '<div class="today__next"><p class="today__k">' + (e ? 'الموعد الجاي · ' + esc(wd) : 'جدول الشيخ') + '</p>' +
      '<p class="today__t">' + (e ? esc(e.kind || 'موعد') + (e.title ? ' «' + esc(e.title) + '»' : '') : 'مفيش مواعيد جاية') + '</p>' +
      '<p class="today__m">' + (e ? esc(e.mosque || '') : 'ضيف موعد من صفحة جدول الشيخ') + '</p>' + (e ? '<div class="today__cd" id="today-cd">' + cdHTML() + '</div>' : '') + '</div>' +
      (function () {
        var sp = split(), nA = sp ? AR(sp.act.length) : (data.act === undefined ? '…' : data.act === null ? '—' : AR(data.act));
        return '<div class="today__row">' +
          '<button type="button" class="today__c today__c--b" data-today-open="new" aria-expanded="' + (data.open === 'new') + '"><small>دخلوا النهارده</small><b>' + (sp ? AR(sp.nw.length) : '—') + '</b>' + (sp ? '<em>اضغط للأسماء</em>' : '') + '</button>' +
          '<button type="button" class="today__c today__c--b" data-today-open="act" aria-expanded="' + (data.open === 'act') + '"><small>نشطون النهارده</small><b>' + nA + '</b>' + (sp ? '<em>' + AR(sp.nw.length) + ' جداد · ' + AR(sp.old.length) + ' قدامى</em>' : '') + '</button>' +
          '<div class="today__c today__c--w"><small>التذكير القادم</small><b>' + (nr ? inT(Math.max(0, nr - Date.now())) : '—') + '</b></div></div>' + listHTML(sp);
      })() +
      '<p class="today__m" id="today-cdstat" style="margin:8px 2px 0">عدّاد الجمعة: ' + esc(cdStatus()) + '</p>' +
      '<div class="today__q"><button type="button" data-action="new-task">' + icon('plus') + 'مهمة</button><button type="button" data-action="new-video">' + icon('video') + 'فيديو</button><button type="button" data-ops="reminder">' + icon('bell') + 'تذكير</button></div>';
  }
  function mount() {
    var view = document.getElementById('view'), hero = view && view.querySelector('.hero');
    if (!hero) { host = null; return; }
    if (view.querySelector('#today')) return;
    host = document.createElement('section'); host.id = 'today'; host.className = 'today'; host.setAttribute('aria-label', 'اليوم');
    if (!lastFetch || Date.now() - lastFetch > 30000) { data.beat = ''; data.beatFresh = false; }
    hero.parentNode.insertBefore(host, hero); paint();
    if (!lastFetch || Date.now() - lastFetch > 30000) fetchAll();
  }
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('[data-today-open]'); if (!b) return;
    var k = b.getAttribute('data-today-open'); data.open = data.open === k ? '' : k; paint();
  });
  function start() {
    var view = document.getElementById('view'); if (!view) return;
    new MutationObserver(mount).observe(view, { childList: true }); mount();
    setInterval(function () { if (document.hidden || !host) return; cdTick(document.getElementById('today-cd')); }, 1000);
    setInterval(function () { if (!document.hidden && host) { fetchAll(); } }, 60000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
