/* واجهة الزائر العامة: الرئيسية العامة + الأرشيف + دخول/حساب اختياري. المدير (uid محدد) بيشوف اللوحة الأصلية زي ما هي. */
(function () {
  'use strict';
  var R = window.AtharRemote, cfg = window.ATHAR_CONFIG || {};
  
  var base = String(cfg.supabaseUrl || '').replace(/\/+$/, ''), anon = String(cfg.anonKey || '');
  var VKEY = 'athar.visitor.v1', AKEY = 'athar.session.v1';
  var BOT = 'https://athar-archive-bot.onrender.com';
  var qs = location.search || '';
  function jget(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function sessionPair() { var s = R && R.session && R.session(); var uid = s && (s.user_id || (s.user && s.user.id)); return s && uid ? { s: s, uid: uid } : null; }

  /* صفحة الأرشيف جوه لوحة المدير (إضافة بس) */
  window.AtharViews = window.AtharViews || {};
  window.AtharViews.suggestions = {
    meta: { title: 'الدعوات والاقتراحات', sub: 'اللي الزوار بعتوه من الموقع' },
    render: function () { return '<div id="sg-box" class="card" style="padding:14px">بيتحمّل…</div>'; },
    bind: function () {
      var box = document.getElementById('sg-box'); if (!box || !R || !R.select) return;
      var K = { invite: 'دعوة للشيخ', site: 'اقتراح للموقع', bot: 'اقتراح للبوت' };
      R.select('site_suggestions', 'select=id,kind,message,name,created_at&order=created_at.desc&limit=100').then(function (rows) {
        box.textContent = '';
        if (!rows || !rows.length) { box.textContent = 'لسه ما وصلش حاجة.'; return; }
        rows.forEach(function (r) {
          var d = document.createElement('div'); d.style.cssText = 'padding:10px 0;border-bottom:1px solid #E4DED0';
          var h = document.createElement('b'); h.textContent = (K[r.kind] || r.kind) + (r.name ? ' · ' + r.name : '');
          var s = document.createElement('small'); s.style.cssText = 'display:block;color:#7E8A84;margin:2px 0'; s.textContent = new Date(r.created_at).toLocaleString('ar-EG', { timeZone: 'Africa/Cairo' });
          var m = document.createElement('p'); m.style.cssText = 'white-space:pre-wrap;line-height:1.7'; m.textContent = r.message;
          d.appendChild(h); d.appendChild(s); d.appendChild(m); box.appendChild(d);
        });
      }, function () { box.textContent = 'تعذّر التحميل.'; });
    }
  };
  window.AtharViews.archive = {
    meta: { title: 'أرشيف الدروس والخطب', sub: '' },
    render: function () { return '<iframe class="arc-frame" title="أرشيف الدروس والخطب" allow="autoplay" src="archive.html' + qs.replace(/"/g, '') + '"></iframe>'; },
    bind: function () {}
  };

  function goPublic() {
    try { if (R && R.signedIn && R.signedIn()) R.signOut(); } catch (e) {}
    try { sessionStorage.setItem('athar.noadm', '1'); } catch (e) {}
    location.replace('index.html' + (location.search || '') + (location.hash && /^#(home|arch|fav|inv)/.test(location.hash) ? location.hash : (/archive/.test(location.hash) ? '#arch' : '')));
  }
  var pair = sessionPair();
  if (!pair) { goPublic(); return; }
  fetch(base + '/rest/v1/rpc/is_owner', { method: 'POST', headers: { apikey: anon, Authorization: 'Bearer ' + anon, 'Content-Type': 'application/json' }, body: JSON.stringify({ uid: pair.uid }) }).then(function (r) { return r.json(); }).then(function (ok) {
    if (ok === true) { if (R && R.onSession) R.onSession(function (s) { if (!s) location.reload(); }); return; }
    if (ok === false) goPublic();
  }).catch(function () {});
})();
