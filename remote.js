/* لوحة أثر — طبقة الاتصال بـ Supabase (REST + Auth). لا تحتوي أي سر: المفتاح العلني (anon) فقط،
   والحماية الفعلية من RLS في قاعدة البيانات. لو config.js فاضي تبقى اللوحة في الوضع المحلي. */
(function () {
    'use strict';

    var cfg = window.ATHAR_CONFIG || {};
    var SESSION_KEY = 'athar.session.v1';
    var base = String(cfg.supabaseUrl || '').replace(/\/+$/, '');
    var anon = String(cfg.anonKey || '');
    var session = null;
    var listeners = [];

    function configured() {
        return Boolean(base && anon);
    }

    function readSession() {
        try {
            var raw = window.localStorage.getItem(SESSION_KEY);
            session = raw ? JSON.parse(raw) : null;
        } catch (e) {
            session = null;
        }
    }

    function writeSession(next) {
        session = next;
        try {
            if (next) window.localStorage.setItem(SESSION_KEY, JSON.stringify(next));
            else window.localStorage.removeItem(SESSION_KEY);
        } catch (e) { /* التخزين غير متاح */ }
        listeners.forEach(function (fn) { fn(session); });
    }

    function friendly(status, body) {
        if (status === 400 || status === 401) return 'بيانات الدخول غير صحيحة.';
        if (status === 403) return 'ليس لديك صلاحية لهذه العملية.';
        if (status === 429) return 'محاولات كثيرة. انتظر قليلًا ثم أعد المحاولة.';
        if (status === 0) return 'تعذّر الاتصال بالخادم. تحقق من الإنترنت وأعد المحاولة.';
        if (status >= 500) return 'الخادم لا يستجيب الآن. أعد المحاولة بعد قليل.';
        return 'تعذّرت العملية (' + status + ').';
    }

    function request(path, options) {
        options = options || {};
        var headers = { apikey: anon, 'Content-Type': 'application/json' };
        var token = options.token || (session && session.access_token) || anon;
        headers.Authorization = 'Bearer ' + token;
        if (options.prefer) headers.Prefer = options.prefer;
        return fetch(base + path, {
            method: options.method || 'GET',
            headers: headers,
            body: options.body === undefined ? undefined : JSON.stringify(options.body)
        }).then(function (res) {
            return res.text().then(function (txt) {
                var data = null;
                try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = null; }
                if (!res.ok) {
                    var error = new Error(friendly(res.status, data));
                    error.status = res.status;
                    throw error;
                }
                return data;
            });
        }, function () {
            var error = new Error(friendly(0));
            error.status = 0;
            throw error;
        });
    }

    function signIn(email, password) {
        return request('/auth/v1/token?grant_type=password', {
            method: 'POST', body: { email: email, password: password }, token: anon
        }).then(function (data) {
            writeSession({
                access_token: data.access_token,
                refresh_token: data.refresh_token,
                expires_at: Date.now() + (Number(data.expires_in) || 3600) * 1000,
                email: (data.user && data.user.email) || email,
                user_id: data.user && data.user.id
            });
            return session;
        });
    }

    var refreshing = null;
    function refresh() {
        if (!session || !session.refresh_token) return Promise.reject(new Error('سجّل الدخول بحساب المالك لعرض البيانات الحقيقية.'));
        if (refreshing) return refreshing;
        refreshing = request('/auth/v1/token?grant_type=refresh_token', {
            method: 'POST', body: { refresh_token: session.refresh_token }, token: anon
        }).then(function (data) {
            writeSession({
                access_token: data.access_token,
                refresh_token: data.refresh_token || session.refresh_token,
                expires_at: Date.now() + (Number(data.expires_in) || 3600) * 1000,
                email: session.email,
                user_id: session.user_id
            });
            return session;
        }, function (error) {
            if (error.status === 400 || error.status === 401) writeSession(null);
            throw error;
        }).then(function (v) { refreshing = null; return v; }, function (e) { refreshing = null; throw e; });
        return refreshing;
    }

    function ensureFresh() {
        if (!session) return Promise.reject(new Error('سجّل الدخول بحساب المالك لعرض البيانات الحقيقية.'));
        if (session.expires_at - Date.now() < 60000) return refresh();
        return Promise.resolve(session);
    }

    function signOut() {
        var tok = session && session.access_token;
        writeSession(null);
        if (tok && configured()) {
            try { window.fetch(base + '/auth/v1/logout', { method: 'POST', headers: { apikey: anon, Authorization: 'Bearer ' + tok } }).catch(function () {}); } catch (e) { /* ignore */ }
        }
    }

    /* استدعاء REST محمي بالجلسة: query بصيغة PostgREST (مثال: "order=created_at.desc&limit=50"). */
    function rest(method, table, query, body, prefer) {
        return ensureFresh().then(function () {
            return request('/rest/v1/' + table + (query ? '?' + query : ''), {
                method: method, body: body, prefer: prefer
            });
        });
    }

    function rpc(name, args) {
        return ensureFresh().then(function () {
            return request('/rest/v1/rpc/' + name, { method: 'POST', body: args || {} });
        });
    }

    readSession();

    window.AtharRemote = {
        configured: configured,
        session: function () { return session; },
        signedIn: function () { return Boolean(session && session.access_token); },
        signIn: signIn,
        signOut: signOut,
        refresh: refresh,
        select: function (table, query) { return rest('GET', table, query || 'select=*'); },
        insert: function (table, row) { return rest('POST', table, 'select=*', row, 'return=representation'); },
        update: function (table, filter, row) { return rest('PATCH', table, filter + '&select=*', row, 'return=representation'); },
        remove: function (table, filter) { return rest('DELETE', table, filter, undefined, 'return=minimal'); },
        rpc: rpc,
        onSession: function (fn) { listeners.push(fn); }
    };
})();
