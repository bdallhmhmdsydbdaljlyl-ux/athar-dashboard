/* شاشة دخول المدير: تظهر فقط لو الاتصال بـ Supabase مفعّل ولا توجد جلسة. */
(function () {
    'use strict';
    var R = window.AtharRemote;
    if (!R || !R.configured()) return;

    var overlay = null;

    function build() {
        overlay = document.createElement('div');
        overlay.className = 'login-overlay';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-labelledby', 'login-title');
        overlay.innerHTML =
            '<form class="login-card" id="login-form" novalidate>' +
            '<p class="wordmark" aria-hidden="true">أثر</p>' +
            '<h1 id="login-title" class="login-title">دخول المدير</h1>' +
            '<p class="login-sub">لوحة التحكم في بوت أثر. الدخول للمدير فقط.</p>' +
            '<label class="login-label" for="login-email">البريد الإلكتروني</label>' +
            '<input class="input" id="login-email" type="email" autocomplete="username" dir="ltr" required>' +
            '<label class="login-label" for="login-password">كلمة السر</label>' +
            '<input class="input" id="login-password" type="password" autocomplete="current-password" dir="ltr" required>' +
            '<p class="error-text" id="login-error" role="alert" hidden></p>' +
            '<button class="btn btn--primary" id="login-submit" type="submit">دخول</button>' +
            '</form>';
        document.body.appendChild(overlay);
        document.getElementById('login-form').addEventListener('submit', submit);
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
        var button = document.getElementById('login-submit');
        button.disabled = true;
        button.textContent = 'جارٍ الدخول…';
        setError('');
        R.signIn(email, password).then(function () {
            close();
            document.dispatchEvent(new CustomEvent('athar:signed-in'));
        }, function (error) {
            setError(error.message);
            button.disabled = false;
            button.textContent = 'دخول';
        });
    }

    function close() {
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
