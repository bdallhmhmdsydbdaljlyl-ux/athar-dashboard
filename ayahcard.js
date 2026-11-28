/* كارت "آية اليوم" في الرئيسية (للمالك بس) + زر "انشر الآن". الصورة والبيانات من البوت (/ayah/today.*) والنشر بأمر post_ayah في dashboard_commands.
   النشر الفعلي بيتم من البوت وبيتحقق من اليوم والآية والمفتاح ومن علامة "اتنشرت النهارده"، فمفيش نشر مكرر. */
(function () {
  'use strict';
  var R = window.AtharRemote; if (!R || !R.configured()) return;
  var BOT = 'https://athar-archive-bot.onrender.com', TZ = 'Africa/Cairo';
  var info = null, posted = null, err = '', host = null, pending = null, loaded = 0;
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function toast(m, k) { if (window.AtharApi) window.AtharApi.toast(m, k); }
  var parts = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  function wall(ms) { var o = {}; parts.formatToParts(new Date(ms)).forEach(function (p) { o[p.type] = p.value; }); return Date.UTC(+o.year, +o.month - 1, +o.day, +o.hour, +o.minute, +o.second); }
  function cairoToUTC(day, hhmm) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day || ''), t = /^(\d{2}):(\d{2})$/.exec(hhmm || ''); if (!m || !t) return null;
    var target = Date.UTC(+m[1], +m[2] - 1, +m[3], +t[1], +t[2]), g = target;
    for (var i = 0; i < 3; i++) g += target - wall(g);
    return new Date(g).toISOString();
  }
  function cairoNow() { var d = new Date(wall(Date.now())); return { day: d.toISOString().slice(0, 10), hm: d.toISOString().slice(11, 16) }; }

  function load() {
    loaded = Date.now(); err = '';
    fetch(BOT + '/ayah/today.json', { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) { info = j; paint(); }, function () { info = null; err = 'تعذّر الوصول للبوت (ممكن يكون بيصحى، جرّب بعد دقيقة).'; paint(); });
    R.select('khutba_config', 'select=data&id=eq.2').then(function (r) { posted = r && r[0] && r[0].data ? (r[0].data.ayah_channel_last || '') : ''; paint(); }, function () { posted = null; paint(); });
    R.select('dashboard_commands', 'select=id,status,run_at,payload,error&kind=eq.post_ayah&order=created_at.desc&limit=3').then(function (r) { pending = r || []; paint(); }, function () { pending = null; });
  }
  function paint() {
    if (!host) return;
    var done = info && posted === info.day, cmd = null;
    (pending || []).forEach(function (c) { if (!cmd && info && c.payload && c.payload.day === info.day && (c.status === 'pending' || c.status === 'claimed')) cmd = c; });
    var line = err ? esc(err) : !info ? 'بيتحمّل…' : done ? 'اتنشرت النهارده في القناة.' : cmd ? 'فيه أمر نشر مجدول/منتظر (' + esc(new Date(cmd.run_at).toLocaleTimeString('ar-EG-u-nu-latn', { timeZone: TZ, hour: '2-digit', minute: '2-digit' })) + ' بتوقيت القاهرة).' : posted === null ? 'مقدرتش أعرف حالة النشر.' : 'لسه ما اتنشرتش. النشر التلقائي بين 6 و10 مساءً.';
    host.innerHTML = '<div class="ayc__head"><b>آية اليوم</b><small>' + (info ? esc(info.surah) + ' · ' + esc(info.ayah) : '') + '</small></div>' +
      (info ? '<img class="ayc__img" alt="كارت آية اليوم" loading="lazy" src="' + BOT + '/ayah/today.jpg?d=' + encodeURIComponent(info.day) + '">' : '') +
      '<p class="ayc__s">' + line + '</p>' +
      '<button type="button" class="btn btn--primary ayc__btn" data-ayc="post"' + (!info || done || cmd ? ' disabled' : '') + '>انشر الآن</button>';
    var im = host.querySelector('.ayc__img'); if (im) im.onerror = function () { im.replaceWith(Object.assign(document.createElement('p'), { className: 'ayc__s', textContent: 'تعذّر تحميل صورة الكارت.' })); };
  }
  function dialog() {
    var d = document.getElementById('ayc-dialog');
    if (!d) { d = document.createElement('dialog'); d.className = 'modal modal--sm'; d.id = 'ayc-dialog'; document.body.appendChild(d); }
    return d;
  }
  function openPost() {
    if (!info) return;
    var n = cairoNow(), d = dialog();
    d.innerHTML = '<form method="dialog" novalidate><div class="modal__head"><div><h2 class="modal__title">نشر آية اليوم</h2><p class="modal__sub">هيتنشر الكارت ده فعليًا في القناة، ومش بيتراجع عنه بعد النشر. مرة واحدة في اليوم.</p></div>' +
      '<button class="icon-btn icon-btn--ghost modal__close" type="button" data-ayc="close" aria-label="إغلاق">×</button></div><div class="modal__body">' +
      '<img class="ayc__img" alt="الكارت" src="' + BOT + '/ayah/today.jpg?d=' + encodeURIComponent(info.day) + '">' +
      '<fieldset class="field" style="border:0;padding:0;margin:8px 0 0"><legend class="field__label">متى؟</legend>' +
      '<label class="row" style="gap:8px;min-height:40px"><input type="radio" name="aywhen" value="now" checked> انشر الآن</label>' +
      '<label class="row" style="gap:8px;min-height:40px"><input type="radio" name="aywhen" value="at"> جدولة النهارده بتوقيت القاهرة</label>' +
      '<input class="input" id="ayc-at" type="time" dir="ltr" min="' + n.hm + '" value="' + n.hm + '"></fieldset>' +
      '<p class="error-text" id="ayc-err" role="alert" hidden></p></div>' +
      '<div class="modal__foot"><button class="btn btn--ghost" type="button" data-ayc="close">إلغاء</button><span class="spacer"></span><button class="btn btn--primary" type="submit" id="ayc-ok">تأكيد النشر</button></div></form>';
    var busy = false, form = d.querySelector('form');
    form.addEventListener('submit', function (e) {
      e.preventDefault(); if (busy) return;
      var er = d.querySelector('#ayc-err'); er.hidden = true;
      var now = d.querySelector('input[name="aywhen"]:checked').value === 'now', when;
      if (now) when = new Date().toISOString();
      else {
        when = cairoToUTC(info.day, d.querySelector('#ayc-at').value);
        var c = cairoNow();
        if (!when || c.day !== info.day || new Date(when) <= new Date(Date.now() + 30000)) { er.textContent = 'اختر وقت في المستقبل خلال النهارده بتوقيت القاهرة.'; er.hidden = false; return; }
      }
      busy = true; var b = d.querySelector('#ayc-ok'); b.disabled = true;
      R.insert('dashboard_commands', { kind: 'post_ayah', payload: { day: info.day, key: info.key }, run_at: when, dedupe_key: 'ayah:' + info.day }).then(function () {
        d.close(); toast(now ? 'أُضيف أمر النشر، ينفّذه البوت خلال دقائق.' : 'تمت جدولة نشر الآية.'); load();
      }, function (x) {
        er.textContent = x && x.status === 409 ? 'فيه أمر نشر لآية النهارده بالفعل. راجع صفحة الأوامر.' : (x && x.message) || 'تعذّرت العملية.'; er.hidden = false;
      }).then(function () { busy = false; b.disabled = false; });
    });
    d.addEventListener('click', function (e) { if (e.target.closest('[data-ayc="close"]')) d.close(); });
    d.showModal();
  }
  function mount() {
    var view = document.getElementById('view'), t = view && view.querySelector('#today');
    if (!t || !R.signedIn()) { host = null; return; }
    if (view.querySelector('#ayahcard')) return;
    host = document.createElement('section'); host.id = 'ayahcard'; host.className = 'ayc'; host.setAttribute('aria-label', 'آية اليوم');
    t.parentNode.insertBefore(host, t.nextSibling); paint();
    if (!loaded || Date.now() - loaded > 30000) load();
  }
  document.addEventListener('click', function (e) { if (e.target.closest('[data-ayc="post"]')) openPost(); });
  function start() {
    var s = document.createElement('style');
    s.textContent = '.ayc{display:grid;gap:10px;margin-block-end:18px;padding:16px;border-radius:22px;background:var(--surface);border:1px solid var(--border)}.ayc__head{display:flex;justify-content:space-between;align-items:baseline}.ayc__head small{color:var(--muted,#7a7a6a)}.ayc__img{width:100%;max-width:420px;height:auto;justify-self:center;border-radius:14px;display:block;background:var(--bg-deep)}.ayc__s{margin:0;font-size:var(--fs-sm,.9rem);color:var(--muted,#6b6b5a)}.ayc__btn{min-height:44px}.ayc__btn:disabled{opacity:.45;cursor:not-allowed}#ayc-dialog input[type=radio]{width:20px;height:20px;flex:none;margin:0}#ayc-dialog .row{justify-content:flex-start}';
    document.head.appendChild(s);
    var view = document.getElementById('view'); if (!view) return;
    new MutationObserver(mount).observe(view, { childList: true }); mount();
    setInterval(function () { if (!document.hidden && host) load(); }, 120000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
