/* فكرة 3: نبض التذكيرات فوق كارت الاشتراكات. قراءة فقط: bot_heartbeat + reminder_subs.last_sent_at
   + RPC dashboard_reminders_pulse(p_minutes) (bucket_start,sent,failed كل ٥ دقائق). لو فاضي/فشل الأعمدة بتتخفي. */
(function () {
  'use strict'; var R = window.AtharRemote, X = window.XI; if (!R || !X) return;
  var st = { beat: '', subs: [], log: null, host: null, fresh: false };
  function ago(ms) { var m = Math.floor(ms / 60000); return m < 1 ? 'منذ لحظات' : m < 60 ? 'منذ ' + X.AR(m) + ' دقيقة' : 'منذ ' + X.AR(Math.floor(m / 60)) + ' ساعة'; }
  function clock(t) { return new Intl.DateTimeFormat('ar-EG', { timeZone: 'Africa/Cairo', hour: 'numeric', minute: '2-digit' }).format(new Date(t)); }
  function paint() {
    var el = st.host; if (!el || !document.body.contains(el)) return;
    var bm = st.beat ? Date.now() - new Date(st.beat) : Infinity, on = bm < 120000;
    var pill = '<div class="pl' + (!st.fresh ? ' is-wait' : on ? '' : ' is-off') + '"><i></i>' + (!st.fresh ? 'بيتأكد من حالة البوت…' : !st.beat ? 'حالة البوت غير معروفة' : on ? 'البوت شغال · آخر نبضة ' + ago(bm) : 'البوت متوقف · آخر نبضة ' + ago(bm)) + '</div>';
    var ev = [], next = null, minEvery = 0;
    st.subs.forEach(function (r) {
      var m = /^every:(\d+)$/.exec(r.mode || ''); if (!m || !r.last_sent_at) return; var iv = +m[1] * 60000, last = new Date(r.last_sent_at).getTime();
      ev.push({ t: last, who: r.chat_id }); minEvery = minEvery ? Math.min(minEvery, +m[1]) : +m[1];
      var nx = last + iv; if (nx < Date.now()) nx += Math.ceil((Date.now() - nx) / iv) * iv; if (!next || nx < next) next = nx;
    });
    ev.sort(function (a, b) { return b.t - a.t; });
    var bars = '';
    if (st.log && st.log.length) {
      var rows = st.log.slice().sort(function (x, y) { return new Date(x.bucket_start) - new Date(y.bucket_start); }).slice(-12), ok = 0, bad = 0, mx = 1;
      rows.forEach(function (x) { ok += +x.sent || 0; bad += +x.failed || 0; mx = Math.max(mx, (+x.sent || 0) + (+x.failed || 0)); });
      bars = '<p class="xi__muted">آخر ساعة: ' + X.AR(ok) + ' تذكير اتبعت' + (bad ? ' · ' + X.AR(bad) + ' فشل' : '') + '</p><div class="spark" aria-hidden="true">' + rows.map(function (x) { var n = (+x.sent || 0) + (+x.failed || 0); return '<b class="' + (!n ? 'z' : x.failed ? 'f' : '') + '" style="height:' + Math.max(6, Math.round(n / mx * 100)) + '%"></b>'; }).join('') + '</div>';
    }
    var tl = '<div class="tl">' + (next ? '<div class="n">التالي: بعد ' + X.AR(Math.max(0, Math.ceil((next - Date.now()) / 60000))) + ' دقيقة<small>' + clock(next) + '</small></div>' : '') +
      ev.slice(0, 3).map(function (e) { return '<div>وصل ' + clock(e.t) + '<small>' + ago(Date.now() - e.t) + '</small></div>'; }).join('') + '</div>';
    el.innerHTML = '<div class="xi__h"><h3>نبض التذكيرات</h3>' + (minEvery ? '<span class="xi__muted">كل ' + X.AR(minEvery) + ' دقائق</span>' : '') + '</div>' + pill + bars + (next || ev.length ? tl : '<p class="xi__muted">مفيش تذكيرات دورية متسجلة بعد</p>');
  }
  function load() {
    R.select('bot_heartbeat', 'select=beat_at&id=eq.1').then(function (r) { st.beat = r && r[0] ? r[0].beat_at : ''; st.fresh = true; paint(); }, function () { st.fresh = true; paint(); });
    R.select('reminder_subs', 'select=mode,last_sent_at&order=last_sent_at.desc.nullslast&limit=50').then(function (r) { st.subs = r || []; paint(); }, function () {});
    R.rpc('dashboard_reminders_pulse', { p_minutes: 60 }).then(function (r) { st.log = Array.isArray(r) ? r : []; paint(); }, function () { st.log = null; });
  }
  X.inject('xi-pulse', 'اشتراكات التذكير', function (el) { st.host = el; st.beat = ''; st.fresh = false; paint(); }, function () { st.fresh = false; paint(); load(); setInterval(function () { if (!document.hidden && st.host && document.body.contains(st.host)) load(); }, 60000); });
})();
