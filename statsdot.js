/* نقطة «جديد» لكل قايمة: الإحصائيات (أحداث ومستخدمين)، الأوامر، الفيديوهات.
   كل نقطة بتفضل لحد ما المالك يدوس على القايمة اللي بتخصها (حتى لو قفل الصفحة ورجع)، وبتتخزّن في المتصفح (localStorage) لكل جلسة مالك.
   بنقرأ عدّادات بس كل 5 دقايق والصفحة ظاهرة. أول مرة من غير زيارة سابقة: بنسجّل الحالي كخط أساس من غير نقطة.

   تعديل 2026-11-29 (سبب النقطة اللي مش بتظهر):
   1) الإحصائيات بقت بتعد أحداث كل الحسابات + أحداث حساب المالك. قبل كده كانت بتقرأ نطاق users بس،
      وأحداث المالك (تجربته للبوت) كانت مستثناة، فالنقطة ما كانتش بتتحرك لما هو بنفسه يستخدم البوت.
   2) الفحص مش بيعمل خط أساس جديد لمجرد إن الصفحة الحالية هي نفس القايمة. قبل كده، لو الداشبورد فتح على
      #/stats (كروم بيرجّع آخر صفحة)، أول فحص كان بيصفّر النقطة قبل ما تترسم، فالجديد كان بيضيع.
      دلوقتي التصفير بيحصل بس لما المالك يدوس على القايمة أو يروحلها (hashchange/click).
   مفتاح التخزين اتغيّر لـv4 (شكل العدّادات اتغيّر)، ونسخة الحساب بقت athar_seen2. */
(function () {
  'use strict';
  var R = window.AtharRemote;
  if (!R || !R.configured()) return;
  var KEY = 'athar.newdots.v4', META = 'athar_seen2', EVERY = 5 * 60 * 1000, timer = 0, busy = false;
  function ov(x) { x = Array.isArray(x) ? x[0] : x; return x && x.overview ? x.overview : null; }
  var SOURCES = {
    stats: {
      read: function () {
        return Promise.all([
          R.rpc('dashboard_stats_scope', { p_scope: 'users' }).catch(function () { return null; }),
          R.rpc('dashboard_stats_scope', { p_scope: 'owner' }).catch(function () { return null; })
        ]).then(function (a) {
          var u = ov(a[0]), o = ov(a[1]);
          if (!u && !o) {
            return R.rpc('dashboard_stats').then(function (s) {
              s = Array.isArray(s) ? s[0] : s;
              return { e: Number(s && s.events_total) || 0, u: Number(s && s.users_total) || 0 };
            });
          }
          return {
            e: (u ? Number(u.events_total) || 0 : 0) + (o ? Number(o.events_total) || 0 : 0),
            u: (u ? Number(u.users_total) || 0 : 0) + (o ? Number(o.users_total) || 0 : 0)
          };
        });
      },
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
    if (!m[uid()]) m[uid()] = {};
    return m;
  }
  /* آخر مرة شاف فيها المالك كل قايمة بتتخزن كمان في حسابه (بيانات المستخدم في Supabase Auth، من غير جدول جديد)،
     عشان النقطة تشتغل حتى لو المتصفح (زي متصفح تيليجرام/واتساب) بيمسح التخزين المحلي أو لو فتح من جهاز تاني. أي فشل: صامت. */
  var cfg = window.ATHAR_CONFIG || {}, API = String(cfg.supabaseUrl || '').replace(/\/+$/, ''), ANON = String(cfg.anonKey || '');
  function srv(method, body) {
    var s = R.session && R.session();
    if (!s || !s.access_token || !API) return Promise.reject(new Error('x'));
    return fetch(API + '/auth/v1/user', { method: method, headers: { apikey: ANON, Authorization: 'Bearer ' + s.access_token, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { if (!r.ok) throw new Error('x'); return r.json(); });
  }
  function pull() {
    return srv('GET').then(function (u) {
      var d = u && u.user_metadata && u.user_metadata[META];
      if (!d || !d.b) return;
      var m = load(), mine = m[uid()] = m[uid()] || {};
      if ((d.ts || 0) > (mine._ts || 0)) {
        Object.keys(d.b).forEach(function (k) { if (SOURCES[k] && d.b[k]) mine[k] = { base: d.b[k], flag: null }; });
        mine._ts = d.ts; save(m);
      }
    }).catch(function () { /* صامت */ });
  }
  function push() {
    var m = load(), mine = m[uid()] = m[uid()] || {}, b = {};
    Object.keys(SOURCES).forEach(function (k) { if (mine[k] && mine[k].base) b[k] = mine[k].base; });
    mine._ts = Date.now(); save(m);
    var body = {}; body[META] = { ts: mine._ts, b: b };
    srv('PUT', { data: body }).catch(function () { /* صامت */ });
  }
  function save(m) { try { localStorage.setItem(KEY, JSON.stringify(m)); } catch (e) { /* ignore */ } }
  var st = document.createElement('style');
  st.textContent = '.sd-dot{display:inline-block;min-width:10px;height:10px;border-radius:99px;background:var(--danger,#c0392b);box-shadow:0 0 0 2px var(--surface,#fff)}' +
    '.bottomnav a{position:relative}.bottomnav a .sd-dot{position:absolute;top:2px;inset-inline-start:calc(50% + 10px)}' +
    '.nav__item{position:relative}' +
    '#moreBtn{position:relative}#moreBtn .sd-dot{position:absolute;top:3px;inset-inline-start:calc(50% + 10px);box-shadow:0 0 0 2px var(--surface,#fff)}' +
    '.moresheet__item{position:relative}.moresheet__item .sd-dot{position:absolute;top:8px;inset-inline-end:8px}' +
    '.sd-new{position:absolute;top:-8px;inset-inline-start:8px;font-size:.62rem;font-weight:700;line-height:1;padding:3px 6px;border-radius:99px;background:var(--danger,#c0392b);color:#fff}' +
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
        if (items[i].closest && items[i].closest('.bottomnav')) { var bd = document.createElement('span'); bd.className = 'sd-dot'; bd.setAttribute('aria-hidden', 'true'); items[i].appendChild(bd); continue; }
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
      var m = load(), mine = m[uid()] = m[uid()] || {}, pend = [], changed = false;
      res.forEach(function (r) {
        if (!r) return;
        var k = r.k, src = SOURCES[k], cur = mine[k] || { base: null, flag: null };
        /* خط أساس جديد بس لو مفيش أساس، أو المالك داس على القايمة (reset).
           إن الصفحة الحالية هي القايمة مش سبب لتصفير النقطة: كروم بيرجّع آخر صفحة، وكان الجديد بيضيع. */
        if (cur.reset || !cur.base) { if (JSON.stringify(cur.base) !== JSON.stringify(r.c)) changed = true; mine[k] = { base: r.c, flag: null }; return; }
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
      return Promise.all(pend).then(function () { save(m); paint(); if (changed) push(); });
    }).catch(function () { /* صامت: النقط المخزّنة تفضل زي ما هي */ }).then(function () { busy = false; });
  }
  function start() { if (timer) return; paint(); timer = setInterval(check, EVERY); pull().then(function () { paint(); check(); }); }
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
