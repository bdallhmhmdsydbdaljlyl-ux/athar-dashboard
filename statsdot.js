/* نقطة «جديد» لكل قايمة: الإحصائيات (أحداث ومستخدمين)، الأوامر، الفيديوهات.
   كل نقطة بتفضل لحد ما المالك يدوس على القايمة اللي بتخصها (حتى لو قفل الصفحة ورجع)، وبتتخزّن في المتصفح (localStorage) لكل جلسة مالك.
   بنقرأ عدّادات بس كل 5 دقايق والصفحة ظاهرة. أول مرة من غير زيارة سابقة: بنسجّل الحالي كخط أساس من غير نقطة. */
(function () {
  'use strict';
  var R = window.AtharRemote;
  if (!R || !R.configured()) return;
  var KEY = 'athar.newdots.v2', OLD = 'athar.statsseen.v1', EVERY = 5 * 60 * 1000, timer = 0, busy = false;
  var SOURCES = {
    stats: {
      read: function () { return R.rpc('dashboard_stats').then(function (s) { return { e: Number(s && s.events_total) || 0, u: Number(s && s.users_total) || 0 }; }); },
      delta: function (b, c) { var d = c.e - b.e; return (d > 0 || c.u !== b.u) ? Math.max(d, 0) : -1; }
    },
    commands: {
      read: function () { return R.select('dashboard_commands', 'select=created_at&order=created_at.desc&limit=1').then(function (r) { return { t: r && r[0] ? r[0].created_at : '' }; }); },
      count: 'dashboard_commands'
    },
    videos: {
      read: function () { return R.select('dashboard_videos', 'select=created_at&order=created_at.desc&limit=1').then(function (r) { return { t: r && r[0] ? r[0].created_at : '' }; }); },
      count: 'dashboard_videos'
    }
  };
  function uid() { var s = R.session && R.session(); return String((s && (s.user_id || (s.user && s.user.id))) || 'owner'); }
  function load() {
    var m = {};
    try { m = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { m = {}; }
    if (!m[uid()]) {
      m[uid()] = {};
      try { var o = (JSON.parse(localStorage.getItem(OLD) || '{}') || {})[uid()]; if (o && typeof o.e === 'number') m[uid()].stats = { base: { e: o.e, u: o.u }, flag: null }; } catch (e) { /* ignore */ }
    }
    return m;
  }
  function save(m) { try { localStorage.setItem(KEY, JSON.stringify(m)); } catch (e) { /* ignore */ } }
  var st = document.createElement('style');
  st.textContent = '.sd-dot{display:inline-block;min-width:9px;height:9px;border-radius:99px;background:var(--gold,#d4a72c);box-shadow:0 0 0 2px var(--surface,#fff)}' +
    '#moreBtn{position:relative}#moreBtn .sd-dot{position:absolute;top:6px;inset-inline-start:calc(50% + 6px)}' +
    '.moresheet__item{position:relative}.moresheet__item .sd-dot{position:absolute;top:8px;inset-inline-end:8px}' +
    '.sd-new{position:absolute;top:-8px;inset-inline-start:8px;font-size:.62rem;font-weight:700;line-height:1;padding:3px 6px;border-radius:99px;background:var(--gold,#d4a72c);color:#3a2a00}' +
    '.sd-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}';
  document.head.appendChild(st);
  function clearDom() {
    var old = document.querySelectorAll('.sd-dot,.sd-new,.sd-sr');
    for (var i = 0; i < old.length; i++) old[i].parentNode.removeChild(old[i]);
  }
  function viewOf() { return location.hash.replace(/^#\//, '').split(/[/?]/)[0]; }
  /* بيرسم النقط من المخزّن (مفيش شبكة): بيتنده بعد كل فحص وبعد فتح قايمة "المزيد" */
  function paint() {
    clearDom();
    if (!R.signedIn()) return;
    var mine = load()[uid()] || {}, any = 0;
    Object.keys(SOURCES).forEach(function (k) {
      var f = mine[k] && mine[k].flag; if (!f) return;
      any++;
      var items = document.querySelectorAll('[data-view="' + k + '"]');
      for (var i = 0; i < items.length; i++) {
        if (!items[i].classList.contains('moresheet__item') && !items[i].classList.contains('nav__item')) continue;
        var n = document.createElement('span'); n.className = 'sd-new'; n.textContent = 'جديد' + (f.n > 0 ? ' +' + f.n : ''); items[i].appendChild(n);
      }
    });
    var more = document.getElementById('moreBtn');
    if (any && more) {
      var d = document.createElement('span'); d.className = 'sd-dot'; d.setAttribute('aria-hidden', 'true'); more.appendChild(d);
      var s = document.createElement('span'); s.className = 'sd-sr'; s.textContent = 'في تحديثات جديدة'; more.appendChild(s);
    }
  }
  /* المالك داس على القايمة: النقطة بتتشال وبنحسب خط أساس جديد في الفحص الجاي */
  function markSeen(k) {
    var m = load(), mine = m[uid()] = m[uid()] || {};
    mine[k] = { base: mine[k] ? mine[k].base : null, flag: null, reset: true };
    save(m); paint(); setTimeout(check, 800);
  }
  function check() {
    if (busy || !R.signedIn() || document.hidden) return;
    busy = true;
    var keys = Object.keys(SOURCES);
    Promise.all(keys.map(function (k) { return SOURCES[k].read().then(function (c) { return { k: k, c: c }; }, function () { return null; }); })).then(function (res) {
      var m = load(), mine = m[uid()] = m[uid()] || {}, pend = [];
      res.forEach(function (r) {
        if (!r) return;
        var k = r.k, src = SOURCES[k], cur = mine[k] || { base: null, flag: null };
        if (onView(k) || cur.reset || !cur.base) { mine[k] = { base: r.c, flag: null }; return; }
        if (src.delta) {
          var d = src.delta(cur.base, r.c);
          if (d >= 0) cur.flag = { n: d };
          mine[k] = cur;
        } else if (r.c.t && cur.base.t && r.c.t > cur.base.t) {
          pend.push(R.select(src.count, 'select=id&created_at=gt.' + encodeURIComponent(cur.base.t) + '&limit=100').then(function (rows) {
            cur.flag = { n: (rows || []).length }; mine[k] = cur;
          }, function () { mine[k] = cur; }));
        } else mine[k] = cur;
      });
      return Promise.all(pend).then(function () { save(m); paint(); });
    }).catch(function () { /* صامت: النقط المخزّنة تفضل زي ما هي */ }).then(function () { busy = false; });
  }
  function onView(k) { return viewOf() === k; }
  function start() { if (timer) return; paint(); check(); timer = setInterval(check, EVERY); }
  function stop() { if (timer) { clearInterval(timer); timer = 0; } clearDom(); }
  R.onSession(function () { if (R.signedIn()) start(); else stop(); });
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-view]'); if (!t) { if (e.target.closest && e.target.closest('#moreBtn')) setTimeout(paint, 80); return; }
    var k = t.getAttribute('data-view'); if (SOURCES[k]) markSeen(k);
  }, true);
  window.addEventListener('hashchange', function () { var k = viewOf(); if (SOURCES[k]) markSeen(k); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { paint(); check(); } });
  if (R.signedIn()) start();
  window.AtharStatsDot = { check: check, paint: paint };
})();
