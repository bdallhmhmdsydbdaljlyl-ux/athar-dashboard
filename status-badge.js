/* شارة حالة فوق الرئيسية: حالة البوت (bot_heartbeat) + آخر نسخة احتياطية (backup_runs). قراءة بس، ومفيش أرقام كاذبة. */
(function () {
  'use strict';
  var R = window.AtharRemote; if (!R) return;
  var st = { beat: undefined, bk: undefined }, host = null, last = 0;
  function two(n) { return String(n); }
  function ago(ms) {
    var m = Math.floor(ms / 60000);
    if (m < 1) return 'الآن';
    if (m < 60) return 'من ' + m + ' دقيقة';
    var h = Math.floor(m / 60); if (h < 24) return 'من ' + h + ' ساعة';
    return 'من ' + Math.floor(h / 24) + ' يوم';
  }
  function chip(cls, label, val) { return '<div class="sb__c ' + cls + '"><i></i><span>' + label + '</span><b>' + val + '</b></div>'; }
  function paint() {
    if (!host || !document.body.contains(host)) return;
    var bot, bk;
    if (st.beat === undefined) bot = chip('is-unknown', 'البوت', '…');
    else if (!st.beat) bot = chip('is-unknown', 'البوت', 'غير معروف');
    else { var ms = Date.now() - new Date(st.beat); bot = ms < 120000 ? chip('is-ok', 'البوت', 'شغال') : chip('is-bad', 'البوت', 'متوقف ' + ago(ms)); }
    if (st.bk === undefined) bk = chip('is-unknown', 'آخر نسخة احتياطية', '…');
    else if (!st.bk) bk = chip('is-unknown', 'آخر نسخة احتياطية', 'لسه ما اتسجلتش');
    else { var a = ago(Date.now() - new Date(st.bk.ran_at)); bk = st.bk.ok ? chip('is-ok', 'آخر نسخة احتياطية', 'نجحت ' + a) : chip('is-bad', 'آخر نسخة احتياطية', 'فشلت ' + a); }
    host.innerHTML = bot + bk;
  }
  function fetchAll() {
    last = Date.now();
    R.select('bot_heartbeat', 'select=beat_at&id=eq.1').then(function (r) { st.beat = r && r[0] ? r[0].beat_at : ''; paint(); }, function () { st.beat = ''; paint(); });
    R.select('backup_runs', 'select=ok,ran_at&order=ran_at.desc&limit=1').then(function (r) { st.bk = r && r[0] ? r[0] : null; paint(); }, function () { st.bk = null; paint(); });
  }
  function css() {
    if (document.getElementById('sb-style')) return;
    var s = document.createElement('style'); s.id = 'sb-style';
    s.textContent = '.sb{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 10px}.sb__c{display:grid;grid-template-columns:auto 1fr;column-gap:8px;row-gap:2px;align-items:center;padding:9px 12px;border:1px solid var(--border,#e5e0d5);border-radius:12px;background:var(--surface,#fff);min-width:0}' +
      '.sb__c i{grid-row:1/3;width:9px;height:9px;border-radius:50%;background:var(--muted,#888)}.sb__c span{font-size:11.5px;color:var(--muted,#777);min-width:0}.sb__c b{font-size:13px;font-weight:700;min-width:0;overflow-wrap:anywhere}' +
      '.sb__c.is-ok i{background:var(--ok,#1a7f4b)}.sb__c.is-ok b{color:var(--ok,#1a7f4b)}.sb__c.is-bad i{background:var(--danger,#b42318)}.sb__c.is-bad b{color:var(--danger,#b42318)}';
    document.head.appendChild(s);
  }
  function mount() {
    var view = document.getElementById('view'), hero = view && view.querySelector('.hero');
    if (!hero) { host = null; return; }
    if (view.querySelector('#sbadge')) return;
    css();
    host = document.createElement('section'); host.id = 'sbadge'; host.className = 'sb'; host.setAttribute('aria-label', 'حالة البوت والنسخ الاحتياطي');
    var anchor = view.querySelector('#today') || hero; anchor.parentNode.insertBefore(host, anchor);
    paint(); if (!last || Date.now() - last > 30000) fetchAll();
  }
  function start() {
    var view = document.getElementById('view'); if (!view) return;
    new MutationObserver(mount).observe(view, { childList: true }); mount();
    setInterval(function () { if (!document.hidden && host) fetchAll(); }, 60000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
