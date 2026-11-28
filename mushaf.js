/* فكرة 4: خريطة المصحف فوق كارت التلاوات. قراءة فقط: dashboard_catalog (series=TL) و sort_no (migration v8).
   لو sort_no ناقص في صف، بنحاول من اسم السورة. */
(function () {
  'use strict'; var R = window.AtharRemote, X = window.XI; if (!R || !X) return;
  var st = { set: null, rows: 0, host: null };
  function paint() {
    var el = st.host; if (!el || !document.body.contains(el)) return;
    var on = st.set || {}, c = 0, cells = '';
    for (var i = 1; i <= 114; i++) { var y = on[i]; if (y) c++; cells += (y && y.url) ? '<a class="on" href="' + X.esc(y.url) + '" target="_blank" rel="noopener noreferrer" aria-label="سورة ' + X.AR(i) + '، افتح التلاوة في تيليجرام">' + X.AR(i) + '</a>' : '<span class="' + (y ? 'on' : '') + '">' + X.AR(i) + '</span>'; }
    el.innerHTML = '<details class="mp-d"><summary class="xi__h"><h3>خريطة المصحف</h3><span class="xi__muted">' + (st.set ? X.AR(c) + ' من ١١٤ سورة' : 'جارٍ التحميل…') + '</span></summary><div class="mp" aria-label="' + (st.set ? 'مسجّل ' + c + ' سورة من 114' : 'جارٍ التحميل') + '">' + cells + '</div><div class="mp__leg"><span><i></i>مسجّلة (اضغط الرقم لفتح التلاوة في تيليجرام)</span><span><i class="o"></i>لسه</span></div></details>';
  }
  function load() {
    R.select('dashboard_catalog', 'select=sort_no,url,recorded_on&series=eq.TL&limit=1000').then(function (r) {
      var s = {}; (r || []).forEach(function (x) { var n = +x.sort_no; if (n >= 1 && n <= 114) { var u = /^https:\/\/t\.me\//.test(x.url || '') ? x.url : ''; if (!s[n] || (x.recorded_on || '') > (s[n].on || '')) s[n] = { url: u, on: x.recorded_on || '' }; } }); st.set = s; paint();
    }, function () { st.set = {}; paint(); });
  }
  X.inject('xi-mushaf', 'التلاوات', function (el) { st.host = el; paint(); }, load);
})();
