/* "ملخص إمبارح من البوت" في الرئيسية. قراءة فقط، أرقام بس (مفيش نصوص رسائل). مصدر واحد: rpc dashboard_yesterday (للمالك بس).
*/
(function () {
  'use strict'; var R = window.AtharRemote; if (!R) return;
  var AR = function (n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); };
  var D = null, err = false, host = null, last = 0;
  function v(n) { return n == null ? '—' : String(n); }
  var tries = 0, KEY = 'athar_daily_cache';
  try { var c = JSON.parse(localStorage.getItem(KEY) || 'null'); var yd = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date(Date.now() - 864e5)); if (c && c.d && c.d.day === yd) { D = c.d; } } catch (e) {}
  function load() {
    last = Date.now();
    R.rpc('dashboard_yesterday').then(function (r) {
      var x = Array.isArray(r) ? r[0] : r;
      if (!x) throw new Error('empty');
      D = x; err = false; tries = 0; try { localStorage.setItem(KEY, JSON.stringify({ d: x, t: Date.now() })); } catch (e) {} paint();
    }).catch(function () {
      err = true; last = 0; paint();
      if (tries++ < 3) setTimeout(load, 2500 * tries);
    });
  }
  function cell(cls, n, label, sub) { return '<div class="dc ' + cls + '"><b>' + n + '</b><small>' + label + '</small><em>' + sub + '</em></div>'; }
  function paint() {
    if (!host || !document.body.contains(host)) return;
    var wd = new Intl.DateTimeFormat('ar-EG', { timeZone: 'Africa/Cairo', weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(Date.now() - 864e5));
    var d = D || {};
    function fl(n, none) { return n == null ? '' : n ? AR(n) + ' فشل' : none; }
    host.innerHTML = '<div class="xi__h"><h3>ملخص إمبارح من البوت</h3><span class="xi__muted">' + wd + '</span></div>' +
      (err ? '<p class="xi__muted">' + (D ? 'مش قادر أحدّث الأرقام دلوقتي، دي آخر أرقام اتحمّلت.' : 'تعذّر تحميل أرقام إمبارح، بحاول تاني.') + '</p>' : '') + '<div class="dg">' +
      cell('', v(d.reminders_sent), 'تذكير اتبعت', D ? (d.reminders_failed ? AR(d.reminders_failed) + ' فشل' : 'بدون فشل') : '') +
      cell('g', v(d.new_subscribers), 'مشترك جديد', 'أول نشاط ليهم إمبارح') +
      cell('', v(d.recitations_added), 'تلاوات اتضافت', 'بتاريخ الإضافة') +
      cell('g', v(d.commands_received), 'أمر من الداشبورد', D ? (d.commands_failed ? AR(d.commands_failed) + ' فشل' : 'بدون فشل') : '') + '</div>';
  }
  function mount() {
    var view = document.getElementById('view'), hero = view && view.querySelector('.hero');
    if (!hero) { host = null; return; }
    if (view.querySelector('#xi-daily')) return;
    host = document.createElement('section'); host.id = 'xi-daily'; host.className = 'xi'; host.setAttribute('aria-label', 'ملخص إمبارح');
    hero.parentNode.insertBefore(host, hero); paint(); if (!last || Date.now() - last > 300000) load();
  }
  function start() { var v0 = document.getElementById('view'); if (!v0) return; new MutationObserver(mount).observe(v0, { childList: true }); mount(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
