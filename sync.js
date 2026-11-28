/* مزامنة اللوحة مع جداول dashboard_* في Supabase. تعمل فقط لو config.js مفعّل.
   لا بيانات تجريبية في هذا الوضع: الحالة الابتدائية فارغة وتُملأ من القاعدة بعد الدخول. */
(function () {
    'use strict';
    var R = window.AtharRemote, S = window.AtharStore;
    if (!R || !R.configured()) return;

    var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    function uuid() {
        if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
            var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16);
        });
    }
    S.uid = function () { return uuid(); };
    S.load = function () { return { state: { version: 2, tasks: [], videos: [], activity: [] }, fresh: false }; };

    var PRI_OUT = { med: 'medium' }, PRI_IN = { medium: 'med' };
    var ST_OUT = { new: 'pending', doing: 'in_progress' };
    var ST_IN = { pending: 'new', in_progress: 'doing', cancelled: 'postponed' };
    var ACTION_LABEL = {
        task_created: 'إضافة مهمة', video_published: 'تم نشر فيديو', reminder_sent: 'أُرسل تذكير',
        publish_failed: 'فشل نشر فيديو', status_checked: 'فحص الحالة', command_failed: 'فشل أمر',
        task_done: 'إكمال مهمة من البوت', task_added: 'إضافة مهمة من البوت', auto_sync_done: 'مزامنة تلاوات القناة تلقائيًا'
    };

    function taskIn(r) {
        return { id: r.id, title: r.title, type: r.type || 'update', priority: PRI_IN[r.priority] || r.priority,
            status: ST_IN[r.status] || r.status, details: r.notes || '', createdAt: r.created_at, updatedAt: r.updated_at };
    }
    function taskOut(t) {
        return { title: t.title, type: t.type || 'update', priority: PRI_OUT[t.priority] || t.priority,
            status: ST_OUT[t.status] || t.status, notes: t.details || '' };
    }
    function videoIn(r) {
        return { id: r.id, title: r.title, idea: r.idea || '', platform: r.platform, caption: r.caption || '',
            hashtags: r.hashtags || '', publishDate: r.publish_date || '',
            status: r.status === 'draft' ? (r.stage === 'preparing' ? 'preparing' : 'idea') : r.status,
            sourceKind: r.source_kind, sourceRef: r.source_ref, sheikh: r.sheikh || '', mosque: r.mosque || '',
            captionId: r.caption_id || '', publishedUrl: r.published_url || '', lastError: r.last_error || '',
            createdAt: r.created_at, updatedAt: r.updated_at };
    }
    function videoOut(v) {
        var draft = v.status === 'idea' || v.status === 'preparing';
        return { title: v.title, idea: v.idea || '', platform: v.platform || 'تيليجرام', caption: v.caption || '',
            hashtags: v.hashtags || '', publish_date: v.publishDate || null,
            status: draft ? 'draft' : v.status, stage: draft ? v.status : '',
            source_kind: v.sourceKind || 'url', source_ref: v.sourceRef || '', sheikh: v.sheikh || '', mosque: v.mosque || '' };
    }
    var BOT_KIND = { post_video: 'نشر فيديو', sync_channel: 'مزامنة تلاوات القناة', check_status: 'فحص حالة البوت', send_reminder: 'إرسال تذكير', schedule_set: 'تسجيل جدول الشيخ', mosques_list: 'تجميع قائمة المساجد', reminder_update: 'تعديل تذكير مستخدم', reminder_delete: 'إلغاء اشتراك تذكير', reminder_create: 'إنشاء تذكير', auto_upsert: 'حفظ رسالة تلقائية', auto_delete: 'حذف رسالة تلقائية', auto_toggle: 'تشغيل/إيقاف رسالة تلقائية' };
    function botActText(r) {
        var m = /^(.+)_(done|failed|retry)$/.exec(String(r.action || ''));
        if (!m || !BOT_KIND[m[1]]) return null;
        var d = r.detail || {}, name = BOT_KIND[m[1]];
        if (m[2] === 'done') return name + ' - تمت بنجاح';
        if (m[2] === 'failed') return name + ' - فشلت' + (d.error ? ' (' + d.error + ')' : '');
        return name + ' - هتتعاد المحاولة تلقائيًا';
    }
    function actIn(r) {
        var d = r.detail || {};
        var text = d.text || botActText(r) || (ACTION_LABEL[r.action] || r.action) + (d.title ? ': ' + d.title : '') + (d.error ? ' (' + d.error + ')' : '');
        return { id: 'a' + r.id, at: r.at, text: text };
    }
    function sig(o) { return JSON.stringify(o); }

    var snap = { tasks: {}, videos: {}, acts: {} };
    var busy = 0, queue = Promise.resolve(), started = false, timer = null, lastSig = '';

    function api() { return window.AtharApi; }
    function toast(m, k) { if (api()) api().toast(m, k); }
    function strip(state) {
        return sig([state.tasks.map(function (t) { return [t.id, sig(taskOut(t))]; }),
            state.videos.map(function (v) { return [v.id, sig(videoOut(v)), v.captionId]; })]);
    }

    function pull() {
        return Promise.all([
            R.select('dashboard_tasks', 'select=*&order=created_at.desc'),
            R.select('dashboard_videos', 'select=*&order=created_at.desc'),
            R.select('dashboard_activity', 'select=*&order=at.desc&limit=100')
        ]).then(function (res) {
            var next = { version: 2, tasks: res[0].map(taskIn), videos: res[1].map(videoIn), activity: res[2].map(actIn) };
            snap.tasks = {}; snap.videos = {}; snap.acts = {};
            res[0].forEach(function (r) { snap.tasks[r.id] = sig(taskOut(taskIn(r))); });
            res[1].forEach(function (r) { snap.videos[r.id] = sig(videoOut(videoIn(r))); });
            next.activity.forEach(function (a) { snap.acts[a.id] = 1; });
            return next;
        });
    }

    function applyRemote(next) {
        var cur = api().getState();
        var changed = strip(cur) !== strip(next) || cur.activity.length !== next.activity.length ||
            (cur.activity[0] && next.activity[0] && cur.activity[0].id !== next.activity[0].id);
        if (!changed && lastSig) return;
        lastSig = 'x';
        api().setState(function () { return next; });
    }

    function refresh(quiet) {
        if (busy || !R.signedIn() || !api()) return Promise.resolve();
        return pull().then(function (next) {
            if (busy) return;
            applyRemote(next);
            document.dispatchEvent(new CustomEvent('athar:synced'));
        }, function (error) {
            if (!quiet) toast('تعذّر تحديث البيانات: ' + error.message, 'error');
        });
    }

    function pushDiff(state) {
        var ops = [];
        state.tasks.forEach(function (t) {
            if (!UUID.test(t.id)) t.id = uuid();
            var s = sig(taskOut(t));
            if (!(t.id in snap.tasks)) {
                ops.push(function () { var row = taskOut(t); row.id = t.id; return R.insert('dashboard_tasks', row).then(function () { snap.tasks[t.id] = s; }); });
            } else if (snap.tasks[t.id] !== s) {
                ops.push(function () { return R.update('dashboard_tasks', 'id=eq.' + encodeURIComponent(t.id), taskOut(t)).then(function () { snap.tasks[t.id] = s; }); });
            }
        });
        var tIds = {}; state.tasks.forEach(function (t) { tIds[t.id] = 1; });
        Object.keys(snap.tasks).forEach(function (id) {
            if (!tIds[id]) ops.push(function () { return R.remove('dashboard_tasks', 'id=eq.' + encodeURIComponent(id)).then(function () { delete snap.tasks[id]; }); });
        });
        state.videos.forEach(function (v) {
            if (!UUID.test(v.id)) v.id = uuid();
            var s = sig(videoOut(v));
            var isNew = !(v.id in snap.videos);
            if (!isNew && snap.videos[v.id] === s) return;
            ops.push(function () {
                var row = videoOut(v);
                var text = (v.caption || '') + (v.hashtags ? '\n\n' + v.hashtags : '');
                var cap = Promise.resolve();
                if (v.caption) {
                    if (v.captionId) cap = R.update('dashboard_captions', 'id=eq.' + encodeURIComponent(v.captionId), { body: text, title: v.title });
                    else {
                        var cid = uuid();
                        cap = R.insert('dashboard_captions', { id: cid, title: v.title, body: text, category: 'فيديو' }).then(function () { v.captionId = cid; });
                    }
                }
                return cap.then(function () {
                    if (v.captionId) row.caption_id = v.captionId;
                    if (isNew) { row.id = v.id; return R.insert('dashboard_videos', row); }
                    return R.update('dashboard_videos', 'id=eq.' + encodeURIComponent(v.id), row);
                }).then(function () { snap.videos[v.id] = s; });
            });
        });
        var vIds = {}; state.videos.forEach(function (v) { vIds[v.id] = 1; });
        Object.keys(snap.videos).forEach(function (id) {
            if (!vIds[id]) ops.push(function () { return R.remove('dashboard_videos', 'id=eq.' + encodeURIComponent(id)).then(function () { delete snap.videos[id]; }); });
        });
        state.activity.forEach(function (a) {
            if (snap.acts[a.id]) return;
            snap.acts[a.id] = 1;
            ops.push(function () { return R.insert('dashboard_activity', { actor: 'dashboard', action: 'ui', detail: { text: a.text } }); });
        });
        return ops;
    }

    S.save = function (state) {
        S.pending = null;
        if (!started || !R.signedIn()) return true;
        var ops = pushDiff(state);
        if (!ops.length) return true;
        busy += 1;
        queue = queue.then(function () {
            return ops.reduce(function (p, op) { return p.then(op); }, Promise.resolve());
        }).then(function () {
            busy -= 1;
            return true;
        }, function (error) {
            busy -= 1;
            toast('لم يُحفظ التغيير في قاعدة البيانات: ' + error.message, 'error');
            lastSig = '';
            refresh(true);
            return false;
        });
        S.pending = queue;
        return true;
    };

    function start() {
        if (started) return;
        started = true;
        pull().then(function (next) {
            lastSig = '';
            applyRemote(next);
            lastSig = 'x';
            document.dispatchEvent(new CustomEvent('athar:synced'));
        }, function (error) {
            started = false;
            toast('تعذّر تحميل البيانات: ' + error.message, 'error');
        });
        timer = setInterval(function () { if (!document.hidden) refresh(true); }, 4000);
    }
    function stop() {
        started = false;
        if (timer) clearInterval(timer);
        timer = null;
        lastSig = '';
        if (api()) api().setState(function () { return { version: 2, tasks: [], videos: [], activity: [] }; });
    }

    function boot() {
        if (!window.AtharApi) { setTimeout(boot, 50); return; }
        if (R.signedIn()) start();
    }
    document.addEventListener('athar:signed-in', function () { boot(); start(); });
    R.onSession(function (s) { if (!s && started) stop(); });
    boot();
    window.AtharSync = { refresh: refresh, isBusy: function () { return busy > 0; } };
})();
