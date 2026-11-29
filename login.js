/* شاشة دخول المدير: تظهر فقط لو الاتصال بـ Supabase مفعّل ولا توجد جلسة. */
(function () {
    'use strict';
    var R = window.AtharRemote;
    if (!R || !R.configured()) return;
    if (document.documentElement.classList.contains('pubmode')) return;

    var overlay = null;
    var fails = 0, lockUntil = 0, lockTimer = null;
    var inerted = [];

    function build() {
        overlay = document.createElement('div');
        overlay.className = 'login-overlay';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-labelledby', 'login-title');
        overlay.innerHTML =
            '<form class="login-card" id="login-form" novalidate>' +
            '<div class="login-emblem" id="login-emblem" aria-hidden="true"></div>' +
            '<p class="wordmark wordmark--long" aria-hidden="true">أثر الشيخ محمد عبد الجليل</p>' +
            '<h1 id="login-title" class="login-title">دخول المدير</h1>' +
            '<p class="login-sub">لوحة التحكم في بوت أثر. الدخول للمدير فقط.</p>' +
            '<label class="login-label" for="login-email">البريد الإلكتروني</label>' +
            '<input class="input" id="login-email" type="email" autocomplete="username" dir="ltr" required>' +
            '<label class="login-label" for="login-password">كلمة السر</label>' +
            '<input class="input" id="login-password" type="password" autocomplete="current-password" dir="ltr" required>' +
            '<p class="error-text" id="login-error" role="alert" hidden></p>' +
            '<button class="btn btn--primary" id="login-submit" type="submit">دخول</button>' +
            '</form>';
        var le = overlay.querySelector('#login-emblem');
        if (le && window.AtharEmblem) window.AtharEmblem(le);
        document.body.appendChild(overlay);
        document.getElementById('login-form').addEventListener('submit', submit);
        inerted = [];
        Array.prototype.forEach.call(document.body.children, function (el) {
            if (el !== overlay && !el.hasAttribute('inert')) { el.setAttribute('inert', ''); inerted.push(el); }
        });
        document.getElementById('login-email').focus();
    }

    function setError(message) {
        var box = document.getElementById('login-error');
        box.textContent = message || '';
        box.hidden = !message;
    }

    function submit(event) {
        event.preventDefault();
        var email = document.getElementById('login-email').value.trim();
        var password = document.getElementById('login-password').value;
        if (!email || !password) {
            setError('اكتب البريد وكلمة السر.');
            return;
        }
        if (Date.now() < lockUntil) return;
        var button = document.getElementById('login-submit');
        button.disabled = true;
        button.textContent = 'جارٍ الدخول…';
        setError('');
        R.signIn(email, password).then(function () {
            close();
            document.dispatchEvent(new CustomEvent('athar:signed-in'));
        }, function (error) {
            setError(error.message);
            fails += 1;
            if (fails >= 3) startLock(button, Math.min(300, 5 * Math.pow(2, fails - 3)));
            else { button.disabled = false; button.textContent = 'دخول'; }
        });
    }

    function startLock(button, secs) {
        lockUntil = Date.now() + secs * 1000;
        clearInterval(lockTimer);
        function tick() {
            var left = Math.ceil((lockUntil - Date.now()) / 1000);
            if (left <= 0) { clearInterval(lockTimer); button.disabled = false; button.textContent = 'دخول'; return; }
            button.disabled = true;
            button.textContent = 'انتظر ' + (left === 1 ? 'ثانية' : left === 2 ? 'ثانيتين' : left + ' ثواني') + ' قبل المحاولة التالية';
        }
        tick();
        lockTimer = setInterval(tick, 1000);
    }

    function close() {
        inerted.forEach(function (el) { el.removeAttribute('inert'); });
        inerted = [];
        clearInterval(lockTimer);
        if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
        overlay = null;
    }

    function check() {
        if (R.signedIn()) return;
        if (!overlay) build();
    }

    R.onSession(function (session) {
        if (!session) check();
    });
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', check);
    else check();
})();
