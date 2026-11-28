/* نقطة «جديد» على «المزيد» وعلى «الإحصائيات» لما الأرقام تتغير من آخر مرة المالك فتح فيها صفحة الإحصائيات.
   آخر زيارة محفوظة في المتصفح لكل جلسة مالك (localStorage). بنقرأ dashboard_stats (عدّادات بس) كل 5 دقايق والصفحة ظاهرة.
   أول مرة من غير زيارة سابقة: بنسجّل الأرقام الحالية كخط أساس من غير نقطة. */
(function () {
  'use strict';
  var R = window.AtharRemote;
  if (!R || !R.configured()) return;
  var KEY = 'athar.statsseen.v1', EVERY = 5 * 60 * 1000, timer = 0, busy = false;
  function uid() { var s = R.session && R.session(); return String((s && (s.user_id || (s.user && s.user.id))) || 'owner'); }
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function save(m) { try { localStorage.setItem(KEY, JSON.stringify(m)); } catch (e) { /* ignore */ } }
  function fp(s) { return { e: Number(s && s.events_total) || 0, u: Number(s && s.users_total) || 0, t: Date.now() }; }
  var st = document.createElement('style');
  st.textContent = '.sd-dot{display:inline-block;min-width:9px;height:9px;border-radius:99px;background:var(--gold,#d4a72c);box-shadow:0 0 0 2px var(--surface,#fff)}' +
    '#moreBtn{position:relative}#moreBtn .sd-dot{position:absolute;top:6px;inset-inline-start:calc(50% + 6px)}' +
    '.moresheet__item{position:relative}.moresheet__item .sd-dot{position:absolute;top:8px;inset-inline-end:8px}' +
    '.sd-new{position:absolute;top:-8px;inset-inline-start:8px;font-size:.62rem;font-weight:700;line-height:1;padding:3px 6px;border-radius:99px;background:var(--gold,#d4a72c);color:#3a2a00}' +
    '.sd-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}';
  document.head.appendChild(st);
  function clear() {
    var old = document.querySelectorAll('.sd-dot,.sd-new,.sd-sr');
    for (var i = 0; i < old.length; i++) old[i].parentNode.removeChild(old[i]);
  }
  function show(delta) {
    clear();
    var more = document.getElementById('moreBtn');
    if (more) { var d = document.createElement('span'); d.className = 'sd-dot'; d.setAttribute('aria-hidden', 'true'); more.appendChild(d); var s = document.createElement('span'); s.className = 'sd-sr'; s.textContent = ' (فيه جديد في الإحصائيات)'; more.appendChild(s); }
    var items = document.querySelectorAll('[data-view="stats"]');
    for (var i = 0; i < items.length; i++) {
      if (!items[i].classList.contains('moresheet__item') && !items[i].classList.contains('nav__item')) continue;
      var n = document.createElement('span'); n.className = 'sd-new'; n.textContent = 'جديد' + (delta > 0 ? ' +' + delta : ''); items[i].appendChild(n);
    }
  }
  function onStats() { return (location.hash.replace(/^#\//, '').split(/[/?]/)[0]) === 'stats'; }
  function check() {
    if (busy || !R.signedIn() || document.hidden) return;
    busy = true;
    R.rpc('dashboard_stats').then(function (s) {
      var now = fp(s), m = load(), seen = m[uid()];
      if (onStats() || !seen) { m[uid()] = now; save(m); clear(); return; }
      var delta = now.e - seen.e;
      if (delta > 0 || now.u !== seen.u) show(Math.max(delta, 0)); else clear();
    }).catch(function () { /* صامت: النقطة تفضل زي ما هي */ }).then(function () { busy = false; });
  }
  function start() { if (timer) return; check(); timer = setInterval(check, EVERY); }
  function stop() { if (timer) { clearInterval(timer); timer = 0; } clear(); }
  R.onSession(function () { if (R.signedIn()) start(); else stop(); });
  window.addEventListener('hashchange', function () { if (onStats()) setTimeout(check, 1500); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
  if (R.signedIn()) start();
  window.AtharStatsDot = { check: check };
})();
