/* فكرة 2: تقويم شهري فوق كارت جدول الشيخ. قراءة فقط من schedule id=1. */
(function () {
  'use strict'; var R = window.AtharRemote, X = window.XI; if (!R || !X) return;
  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var DAYS = ['سبت', 'أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة'];
  var st = { entries: [], y: 0, m: 0, sel: '', host: null };
  function todayKey() { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date()); }
  function key(y, m, d) { return y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0'); }
  function isK(e) { return String(e.kind || 'خطبة').indexOf('خطب') > -1; }
  function paint() {
    var el = st.host; if (!el || !document.body.contains(el)) return;
    var first = new Date(Date.UTC(st.y, st.m, 1)).getUTCDay(), off = (first + 1) % 7, n = new Date(Date.UTC(st.y, st.m + 1, 0)).getUTCDate(), t = todayKey();
    var by = {}; st.entries.forEach(function (e) { (by[e.date] = by[e.date] || []).push(e); });
    var h = DAYS.map(function (d) { return '<small>' + d + '</small>'; }).join('') + new Array(off + 1).join('<i></i>');
    for (var d = 1; d <= n; d++) {
      var k = key(st.y, st.m, d), col = (off + d - 1) % 7, c = [];
      if (col === 6) c.push('is-fri'); var kh = (by[k] || []).some(isK), ls = (by[k] || []).some(function (e) { return !isK(e); }); if (kh) c.push('has-k'); if (ls) c.push('has-l');
      if (k === t) c.push('is-today'); if (k === st.sel) c.push('is-sel');
      h += '<button type="button" data-k="' + k + '" class="' + c.join(' ') + '" aria-label="' + X.AR(d) + ' ' + MONTHS[st.m] + (kh ? ' خطبة' : '') + (ls ? ' درس' : '') + '">' + X.AR(d) + '</button>';
    }
    var list = st.sel ? (by[st.sel] || []) : st.entries.filter(function (e) { return e.date >= t && e.date.slice(0, 7) === key(st.y, st.m, 1).slice(0, 7); }).slice(0, 2);
    var evs = list.map(function (e) { var p = e.date.split('-'); return '<div class="xi__ev' + (isK(e) ? '' : ' is-l') + '"><div class="d">' + X.AR(p[2]) + '<small>' + MONTHS[+p[1] - 1] + '</small></div><div><b>' + X.esc((e.kind || 'موعد') + (e.mosque ? ' · ' + e.mosque : '')) + '</b>' + (e.title ? '<p>' + X.esc(e.title) + '</p>' : '') + '</div></div>'; }).join('') || '<p class="xi__muted" style="margin:10px 0 0">' + (st.sel ? 'مفيش مواعيد في اليوم ده' : 'مفيش مواعيد جاية في الشهر ده') + '</p>';
    el.innerHTML = '<div class="xi__h"><h3>' + MONTHS[st.m] + ' ' + X.AR(st.y) + '</h3><div class="xi__nav"><button type="button" data-n="-1" aria-label="الشهر السابق">›</button><button type="button" data-n="1" aria-label="الشهر التالي">‹</button></div></div><div class="cal">' + h + '</div><div class="cal__leg"><span><i class="k"></i>خطبة</span><span><i class="l"></i>درس / محاضرة</span></div>' + evs;
  }
  function load() { R.select('schedule', 'select=entries&id=eq.1').then(function (r) { st.entries = ((r && r[0] && r[0].entries) || []).filter(function (e) { return e && e.date; }).map(function (e) { e.date = String(e.date); return e; }).sort(function (a, b) { return a.date.localeCompare(b.date); }); paint(); }, function () {}); }
  X.inject('xi-cal', 'جدول الشيخ', function (el) {
    st.host = el; var t = todayKey().split('-'); st.y = +t[0]; st.m = +t[1] - 1; st.sel = '';
    el.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.n) { st.m += +b.dataset.n; if (st.m < 0) { st.m = 11; st.y--; } if (st.m > 11) { st.m = 0; st.y++; } st.sel = ''; }
      else if (b.dataset.k) st.sel = st.sel === b.dataset.k ? '' : b.dataset.k;
      paint();
    }); paint();
  }, load);
})();
