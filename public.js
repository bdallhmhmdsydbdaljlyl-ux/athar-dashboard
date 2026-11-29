/* واجهة الزائر العامة: الرئيسية العامة + الأرشيف + دخول/حساب اختياري. المدير (uid محدد) بيشوف اللوحة الأصلية زي ما هي. */
(function () {
  'use strict';
  var R = window.AtharRemote, cfg = window.ATHAR_CONFIG || {};
  var ADMIN_UID = '5a3f8ae8-a698-461d-be65-548ebf2210e2';
  var base = String(cfg.supabaseUrl || '').replace(/\/+$/, ''), anon = String(cfg.anonKey || '');
  var VKEY = 'athar.visitor.v1', AKEY = 'athar.session.v1';
  var BOT = 'https://athar-archive-bot.onrender.com';
  var qs = location.search || '';
  function jget(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function adminSession() { var s = R && R.session && R.session(); return s && s.user_id === ADMIN_UID ? s : null; }

  /* صفحة الأرشيف جوه لوحة المدير (إضافة بس) */
  window.AtharViews = window.AtharViews || {};
  window.AtharViews.archive = {
    meta: { title: 'أرشيف الدروس والخطب', sub: '' },
    render: function () { return '<iframe class="arc-frame" title="أرشيف الدروس والخطب" allow="autoplay" src="archive.html' + qs.replace(/"/g, '') + '"></iframe>'; },
    bind: function () {}
  };

  if (adminSession()) {
    if (R && R.onSession) R.onSession(function (s) { if (!s) location.reload(); });
    return;
  }
  /* غير المدير: واجهة عامة */
  document.documentElement.classList.add('pubmode');
  if (R && R.signedIn && R.signedIn() && !adminSession()) { try { R.signOut(); } catch (e) {} }

  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var AR = function (n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); };
  var vs = jget(VKEY), tab = (location.hash || '').indexOf('archive') > -1 || /[?&]t=/.test(qs) ? 'archive' : 'home';
  var root, body, sheet;

  function call(path, method, payload, token) {
    return fetch(base + path, { method: method, headers: { apikey: anon, Authorization: 'Bearer ' + (token || anon), 'Content-Type': 'application/json' }, body: payload ? JSON.stringify(payload) : undefined })
      .then(function (r) { return r.text().then(function (t) { var d = null; try { d = t ? JSON.parse(t) : null; } catch (e) {} if (!r.ok) { var e = new Error((d && (d.msg || d.error_description || d.message)) || 'خطأ'); e.status = r.status; e.code = d && (d.error_code || d.code); throw e; } return d; }); });
  }
  function saveVisitor(d, email) {
    vs = { access_token: d.access_token, refresh_token: d.refresh_token, expires_at: Date.now() + (Number(d.expires_in) || 3600) * 1000, email: (d.user && d.user.email) || email, user_id: d.user && d.user.id };
    localStorage.setItem(VKEY, JSON.stringify(vs));
  }
  function refreshVisitor() {
    if (!vs || !vs.refresh_token) return;
    if (vs.expires_at - Date.now() > 120000) return;
    call('/auth/v1/token?grant_type=refresh_token', 'POST', { refresh_token: vs.refresh_token }).then(function (d) { saveVisitor(d, vs.email); drawBar(); }, function (e) { if (e.status === 400 || e.status === 401) { vs = null; localStorage.removeItem(VKEY); drawBar(); } });
  }
  setInterval(refreshVisitor, 60000); document.addEventListener('visibilitychange', refreshVisitor); refreshVisitor();

  function friendly(e) {
    var m = String(e.message || '');
    if (e.status === 429 || /rate limit/i.test(m)) return 'محاولات كتير. استنى شوية وجرّب تاني.';
    if (/invalid login|invalid_credentials|Invalid/i.test(m) && e.status !== 422) return 'الإيميل أو كلمة السر غلط.';
    if (/not confirmed/i.test(m)) return 'لسه ما أكدتش الإيميل. شوف رسالة التأكيد.';
    if (/already|registered/i.test(m)) return 'الإيميل ده عنده حساب. جرّب تدخل.';
    if (/password/i.test(m)) return 'كلمة السر ضعيفة. استخدم 8 حروف على الأقل.';
    if (/signups? not allowed|disabled/i.test(m)) return 'التسجيل مقفول حاليًا.';
    if (e.status === 0 || /fetch/i.test(m)) return 'تعذّر الاتصال. تحقق من الإنترنت.';
    return 'تعذّرت العملية. جرّب بعد شوية.';
  }

  var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'public.css?v=1'; document.head.appendChild(css);

  function build() {
    root = document.createElement('div'); root.id = 'pubroot'; root.setAttribute('dir', 'rtl');
    root.innerHTML = '<header class="pb-top"><b class="pb-brand">أثر الشيخ محمد عبد الجليل</b><button type="button" class="pb-login" id="pb-login">دخول / حساب</button></header>' +
      '<nav class="pb-tabs" aria-label="الأقسام"><button data-t="home">الرئيسية</button><button data-t="archive">الأرشيف</button></nav>' +
      '<main class="pb-body" id="pb-body"></main>';
    document.body.appendChild(root);
    body = root.querySelector('#pb-body');
    root.querySelector('.pb-tabs').addEventListener('click', function (e) { var t = e.target.getAttribute('data-t'); if (t) { tab = t; history.replaceState(null, '', location.pathname + (t === 'archive' ? '#/archive' : '#/home')); render(); } });
    root.querySelector('#pb-login').addEventListener('click', function () { if (vs) openAccount(); else openSheet('in'); });
    drawBar(); render();
  }
  function drawBar() {
    var b = root && root.querySelector('#pb-login'); if (!b) return;
    b.textContent = vs ? 'حسابي' : 'دخول / حساب';
  }
  function render() {
    [].forEach.call(root.querySelectorAll('.pb-tabs button'), function (b) { b.className = b.getAttribute('data-t') === tab ? 'on' : ''; });
    if (tab === 'archive') {
      body.className = 'pb-body pb-body--arc';
      body.innerHTML = '<iframe class="pb-frame" title="أرشيف الدروس والخطب" allow="autoplay" src="archive.html' + esc(qs) + '"></iframe>';
    } else { body.className = 'pb-body'; renderHome(); }
  }

  function dayWord(n) { return n === 0 ? 'النهارده' : n === 1 ? 'بكرة' : n === 2 ? 'بعد يومين' : n <= 10 ? 'بعد ' + AR(n) + ' أيام' : 'بعد ' + AR(n) + ' يوم'; }
  function cairoDay() { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date()); }
  function renderHome() {
    body.innerHTML = '<section class="pb-card pb-next" id="pb-next"><small>موعد الخطبة القادمة</small><b>بيتحمّل…</b></section>' +
      '<section class="pb-card"><div class="pb-h"><b>آية اليوم</b><small id="pb-ay"></small></div><div id="pb-ayimg" class="pb-ayimg">بيتحمّل…</div></section>' +
      '<section class="pb-card" id="pb-up" hidden><div class="pb-h"><b>الخطب الجاية</b></div><ul id="pb-uplist"></ul></section>' +
      '<section class="pb-card" id="pb-mq" hidden><div class="pb-h"><b>المساجد</b></div><div class="pb-chips" id="pb-chips"></div></section>' +
      '<button type="button" class="pb-cta" id="pb-go">افتح أرشيف الدروس والخطب</button>';
    body.querySelector('#pb-go').onclick = function () { tab = 'archive'; history.replaceState(null, '', location.pathname + '#/archive'); render(); };
    call('/rest/v1/rpc/public_home', 'POST', {}).then(function (d) {
      var up = (d && d.upcoming) || [], n = body.querySelector('#pb-next');
      if (!n) return;
      if (up.length) {
        var e = up[0], diff = Math.round((new Date(e.date + 'T00:00:00+02:00') - new Date(cairoDay() + 'T00:00:00+02:00')) / 864e5);
        var dt = new Intl.DateTimeFormat('ar-EG', { timeZone: 'Africa/Cairo', weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(e.date + 'T12:00:00+02:00'));
        n.innerHTML = '<small>موعد الخطبة القادمة</small><b></b><span class="pb-days"></span><em></em>';
        n.querySelector('b').textContent = dt; n.querySelector('.pb-days').textContent = dayWord(diff); n.querySelector('em').textContent = e.mosque || '';
        var ul = body.querySelector('#pb-uplist'); body.querySelector('#pb-up').hidden = up.length < 2;
        up.slice(1).forEach(function (x) { var li = document.createElement('li'); li.textContent = new Intl.DateTimeFormat('ar-EG', { timeZone: 'Africa/Cairo', weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(x.date + 'T12:00:00+02:00')) + ' · ' + (x.mosque || ''); ul.appendChild(li); });
      } else n.innerHTML = '<small>موعد الخطبة القادمة</small><b>لسه ما اتحددش</b>';
      var m = (d && d.mosques) || []; if (m.length) { body.querySelector('#pb-mq').hidden = false; var ch = body.querySelector('#pb-chips'); m.forEach(function (x) { var s = document.createElement('span'); s.textContent = x; ch.appendChild(s); }); }
    }, function () { var n = body.querySelector('#pb-next'); if (n) n.innerHTML = '<small>موعد الخطبة القادمة</small><b>غير متاح حاليًا</b>'; });
    fetch(BOT + '/ayah/today.json', { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
      var s = body.querySelector('#pb-ay'); if (!s) return; s.textContent = (j.surah || '') + ' · ' + (j.ayah || '');
      var h = body.querySelector('#pb-ayimg'); h.textContent = ''; var im = new Image(); im.alt = 'آية اليوم'; im.loading = 'lazy'; im.src = BOT + '/ayah/today.jpg?d=' + encodeURIComponent(j.day); im.onerror = function () { h.textContent = 'تعذّر تحميل صورة الآية'; }; h.appendChild(im);
    }, function () { var h = body.querySelector('#pb-ayimg'); if (h) h.textContent = 'غير متاحة حاليًا'; });
  }

  /* ورقة الدخول / إنشاء حساب */
  var GICON = '<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.7-.4-3.9z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.7-.4-3.9z"/></svg>';
  function closeSheet() { if (sheet && sheet.parentNode) sheet.parentNode.removeChild(sheet); sheet = null; }
  function openSheet(mode) {
    closeSheet(); sheet = document.createElement('div'); sheet.className = 'pb-sheet';
    var up = mode === 'up';
    sheet.innerHTML = '<div class="pb-scrim" data-x="1"></div><form class="pb-panel" novalidate><h3>' + (up ? 'إنشاء حساب' : 'دخول / إنشاء حساب') + '</h3><p>اختياري. الحساب بيحفظ مفضلتك وآخر دقيقة وقفت عندها على كل أجهزتك.</p>' +
      '<button type="button" class="pb-g" id="pb-g">' + GICON + '<span>المتابعة بحساب جوجل</span></button>' +
      '<input id="pb-e" type="email" placeholder="البريد الإلكتروني" dir="ltr" autocomplete="username" required><input id="pb-p" type="password" placeholder="كلمة السر" dir="ltr" autocomplete="' + (up ? 'new-password' : 'current-password') + '" minlength="8" required>' +
      '<p class="pb-err" id="pb-err" role="alert" hidden></p><button type="submit" class="pb-ok" id="pb-ok">' + (up ? 'إنشاء الحساب' : 'دخول') + '</button>' +
      '<button type="button" class="pb-link" id="pb-sw">' + (up ? 'عندي حساب؟ دخول' : 'أول مرة؟ إنشاء حساب بالبريد') + '</button></form>';
    root.appendChild(sheet);
    sheet.querySelector('.pb-scrim').onclick = closeSheet;
    sheet.querySelector('#pb-sw').onclick = function () { openSheet(up ? 'in' : 'up'); };
    sheet.querySelector('#pb-g').onclick = function () { var er = sheet.querySelector('#pb-err'); er.textContent = 'الدخول بجوجل لسه هيتفعّل قريب. استخدم الإيميل وكلمة السر دلوقتي.'; er.hidden = false; };
    var form = sheet.querySelector('form'), busy = false, lockUntil = 0, fails = 0;
    form.addEventListener('submit', function (ev) {
      ev.preventDefault(); if (busy || Date.now() < lockUntil) return;
      var email = sheet.querySelector('#pb-e').value.trim(), pw = sheet.querySelector('#pb-p').value, er = sheet.querySelector('#pb-err'), ok = sheet.querySelector('#pb-ok');
      er.hidden = true;
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { er.textContent = 'اكتب إيميل صحيح.'; er.hidden = false; return; }
      if (pw.length < 8) { er.textContent = 'كلمة السر 8 حروف على الأقل.'; er.hidden = false; return; }
      busy = true; ok.disabled = true; ok.textContent = '…';
      var p = up ? call('/auth/v1/signup?redirect_to=' + encodeURIComponent(location.origin + location.pathname), 'POST', { email: email, password: pw }) : call('/auth/v1/token?grant_type=password', 'POST', { email: email, password: pw });
      p.then(function (d) {
        if (up && !(d && d.access_token)) { sheet.querySelector('.pb-panel').innerHTML = '<h3>اتبعتلك إيميل تأكيد</h3><p>افتح الرسالة واضغط على رابط التأكيد، وبعدها ادخل. (لو ما وصلتش، شوف مجلد الرسائل غير المرغوبة.)</p><button type="button" class="pb-ok" id="pb-c">تمام</button>'; sheet.querySelector('#pb-c').onclick = closeSheet; return; }
        if (d.user && d.user.id === ADMIN_UID) {
          localStorage.setItem(AKEY, JSON.stringify({ access_token: d.access_token, refresh_token: d.refresh_token, expires_at: Date.now() + (Number(d.expires_in) || 3600) * 1000, email: d.user.email, user_id: d.user.id }));
          location.reload(); return;
        }
        saveVisitor(d, email); closeSheet(); drawBar(); if (tab === 'archive') render();
      }, function (e) {
        fails++; if (fails >= 3) { lockUntil = Date.now() + 15000; }
        er.textContent = friendly(e); er.hidden = false; busy = false; ok.disabled = false; ok.textContent = up ? 'إنشاء الحساب' : 'دخول';
      });
    });
  }
  function openAccount() {
    closeSheet(); sheet = document.createElement('div'); sheet.className = 'pb-sheet';
    sheet.innerHTML = '<div class="pb-scrim"></div><div class="pb-panel"><h3>حسابي</h3><p dir="ltr" id="pb-me"></p><button type="button" class="pb-ok" id="pb-out">تسجيل الخروج</button></div>';
    root.appendChild(sheet); sheet.querySelector('#pb-me').textContent = vs.email || '';
    sheet.querySelector('.pb-scrim').onclick = closeSheet;
    sheet.querySelector('#pb-out').onclick = function () { var t = vs && vs.access_token; vs = null; localStorage.removeItem(VKEY); if (t) call('/auth/v1/logout', 'POST', null, t).catch(function () {}); closeSheet(); drawBar(); if (tab === 'archive') render(); };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
