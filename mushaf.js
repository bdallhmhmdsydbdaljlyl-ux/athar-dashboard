/* فكرة 4: خريطة المصحف فوق كارت التلاوات. قراءة فقط: dashboard_catalog (series=TL) و sort_no (migration v8).
   لو sort_no ناقص في صف، بنحاول من اسم السورة. */
(function () {
  'use strict'; var R = window.AtharRemote, X = window.XI; if (!R || !X) return;
  var st = { set: null, rows: 0, host: null };
  function paint() {
    var el = st.host; if (!el || !document.body.contains(el)) return;
    var on = st.set || {}, c = 0, cells = '';
    for (var i = 1; i <= 114; i++) { var y = on[i]; if (y) c++; cells += '<span class="' + (y ? 'on' : '') + '">' + X.AR(i) + '</span>'; }
    el.innerHTML = '<div class="xi__h"><h3>خريطة المصحف</h3><span class="xi__muted">' + (st.set ? X.AR(c) + ' من ١١٤ سورة' : 'جارٍ التحميل…') + '</span></div><div class="mp" role="img" aria-label="' + (st.set ? 'مسجّل ' + c + ' سورة من 114' : 'جارٍ التحميل') + '">' + cells + '</div><div class="mp__leg"><span><i></i>مسجّلة</span><span><i class="o"></i>لسه</span></div>';
  }
  function load() {
    R.select('dashboard_catalog', 'select=sort_no&series=eq.TL&limit=1000').then(function (r) {
      var s = {}; (r || []).forEach(function (x) { var n = +x.sort_no; if (n >= 1 && n <= 114) s[n] = 1; }); st.set = s; paint();
    }, function () { st.set = {}; paint(); });
  }
  X.inject('xi-mushaf', 'التلاوات', function (el) { st.host = el; paint(); }, load);
})();
