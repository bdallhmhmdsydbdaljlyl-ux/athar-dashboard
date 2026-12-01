/* أقسام الإدارة المتصلة بـ Supabase: الكابشنات، الأوامر والجدولة (بتوقيت القاهرة)، الإحصائيات، والنشر. */
(function () {
    'use strict';
    var R = window.AtharRemote;
    if (!R || !R.configured()) return;
    var TZ = 'Africa/Cairo';
    window.AtharViews = window.AtharViews || {};
    var cache = { captions: null, commands: null, stats: null, err: {} };
    var sigs = {};

    function A() { return window.AtharApi; }
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function uuid() { return window.crypto && crypto.randomUUID ? crypto.randomUUID() : 'k' + Date.now().toString(36) + Math.random().toString(36).slice(2); }
    function toast(m, k) { if (A()) A().toast(m, k); }
    function icon(n) { return '<svg class="icon" aria-hidden="true"><use href="#i-' + n + '"></use></svg>'; }

    /* ===== التوقيت: القاهرة <-> UTC ===== */
    var cairoParts = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
    function wall(ms) {
        var o = {};
        cairoParts.formatToParts(new Date(ms)).forEach(function (p) { o[p.type] = p.value; });
        return Date.UTC(+o.year, +o.month - 1, +o.day, +o.hour, +o.minute, +o.second);
    }
    /* "2026-11-28T18:00" بتوقيت القاهرة -> ISO بتوقيت UTC */
    function cairoToUTC(local) {
        var m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(local || '');
        if (!m) return null;
        var target = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
        var guess = target;
        for (var i = 0; i < 3; i++) guess += target - wall(guess);
        return new Date(guess).toISOString();
    }
    function cairoNowLocal() {
        var d = new Date(wall(Date.now()));
        return d.toISOString().slice(0, 16);
    }
    var fmt = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { timeZone: TZ, day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    function showTime(iso) { return iso ? fmt.format(new Date(iso)) : '—'; }

    /* ===== الحوار العام ===== */
    function dialog() {
        var d = document.getElementById('ops-dialog');
        if (!d) {
            d = document.createElement('dialog');
            d.className = 'modal modal--sm';
            d.id = 'ops-dialog';
            document.body.appendChild(d);
        }
        return d;
    }
    function openForm(title, sub, bodyHtml, submitLabel, onSubmit) {
        var d = dialog();
        d.innerHTML = '<form method="dialog" novalidate><div class="modal__head"><div><h2 class="modal__title">' + esc(title) + '</h2>' +
            (sub ? '<p class="modal__sub">' + esc(sub) + '</p>' : '') + '</div>' +
            '<button class="icon-btn icon-btn--ghost modal__close" type="button" data-ops="close" aria-label="إغلاق">' + icon('close') + '</button></div>' +
            '<div class="modal__body">' + bodyHtml + '<p class="error-text" id="ops-error" role="alert" hidden></p></div>' +
            '<div class="modal__foot"><button class="btn btn--ghost" type="button" data-ops="close">إلغاء</button><span class="spacer"></span>' +
            '<button class="btn btn--primary" type="submit" id="ops-submit">' + esc(submitLabel) + '</button></div></form>';
        var form = d.querySelector('form');
        var busy = false;
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            if (busy) return;
            var err = d.querySelector('#ops-error');
            err.hidden = true;
            busy = true;
            var btn = d.querySelector('#ops-submit');
            btn.disabled = true;
            Promise.resolve().then(function () { return onSubmit(d); }).then(function () {
                d.close();
            }, function (error) {
                err.textContent = error.message || 'تعذّرت العملية.';
                err.hidden = false;
            }).then(function () { busy = false; btn.disabled = false; });
        });
        if (!d.open) d.showModal();
        var first = d.querySelector('input,textarea,select');
        if (first) setTimeout(function () { first.focus(); }, 30);
        return d;
    }

    /* ===== الأوامر ===== */
    var KIND = { post_video: 'نشر فيديو', post_ayah: 'نشر آية اليوم', sync_channel: 'مزامنة تلاوات القناة', check_status: 'فحص حالة البوت', send_reminder: 'إرسال تذكير', schedule_set: 'تسجيل جدول الشيخ', mosques_list: 'تجميع قائمة المساجد', reminder_update: 'تعديل تذكير مستخدم', reminder_delete: 'إلغاء اشتراك تذكير', reminder_create: 'إنشاء تذكير', auto_upsert: 'حفظ رسالة تلقائية', auto_delete: 'حذف رسالة تلقائية', auto_toggle: 'تشغيل/إيقاف رسالة تلقائية' };
    function cmdState(c) {
        if (c.status === 'pending') return new Date(c.run_at) > new Date() ? ['مجدول', 'brand'] : ['بانتظار التنفيذ', 'doing'];
        return { claimed: ['قيد التنفيذ', 'doing'], done: ['تم', 'done'], failed: ['فشل', 'high'], cancelled: ['ملغي', 'later'] }[c.status] || [c.status, 'later'];
    }
    function enqueue(kind, payload, runAtIso, key) {
        return R.insert('dashboard_commands', { kind: kind, payload: payload, run_at: runAtIso || new Date().toISOString(), dedupe_key: key || uuid() });
    }
    function readWhen(d) {
        var mode = d.querySelector('input[name="when"]:checked').value;
        if (mode === 'now') return new Date().toISOString();
        var iso = cairoToUTC(d.querySelector('#ops-at').value);
        if (!iso) throw new Error('اختر تاريخ ووقت التنفيذ.');
        if (new Date(iso) <= new Date(Date.now() + 30000)) throw new Error('وقت الجدولة لازم يكون في المستقبل (بتوقيت القاهرة).');
        return iso;
    }
    function whenHtml(verb) {
        return '<fieldset class="field" style="border:0;padding:0;margin:0"><legend class="field__label">متى؟</legend>' +
            '<label class="row" style="gap:8px;min-height:40px"><input type="radio" name="when" value="now" checked> ' + verb + ' الآن</label>' +
            '<label class="row" style="gap:8px;min-height:40px"><input type="radio" name="when" value="at"> جدولة بتوقيت القاهرة</label>' +
            '<input class="input" id="ops-at" type="datetime-local" min="' + cairoNowLocal() + '" dir="ltr"></fieldset>';
    }
    function publishDialog(id) {
        var st = A().getState();
        var v = st.videos.filter(function (x) { return x.id === id; })[0];
        if (!v) return;
        if (v.status === 'published') { toast('هذا الفيديو منشور بالفعل.', 'warn'); return; }
        var key = 'post_video:' + v.id;
        var d = openForm('نشر: ' + v.title, 'اختار الوجهة والكابشن والوقت. القناة مش هينزل فيها أي حاجة غير بعد ما تراجع شاشة التأكيد وتدوس بنفسك.',
            '<p class="muted" style="margin:0 0 8px">المصدر: <bdi dir="ltr">' + esc(v.sourceRef || 'غير محدد') + '</bdi></p>' +
            '<fieldset class="field" style="border:0;padding:0;margin:0 0 8px"><legend class="field__label">الوجهة</legend>' +
            '<label class="row" style="gap:8px;min-height:40px"><input type="radio" name="vtarget" value="admin" checked> تجربة: ابعته لشات الأدمن بس (مش القناة)</label>' +
            '<label class="row" style="gap:8px;min-height:40px"><input type="radio" name="vtarget" value="channel"> القناة</label></fieldset>' +
            '<div class="field"><label class="field__label" for="ops-after"><b>عنوان الصوت الأصلي</b> (للمقتطفات)</label><input class="input" id="ops-after" style="border-width:2px" maxlength="300" placeholder="مثال: تفسير سورة الشمس الجزء الأول"><p class="muted" style="margin:4px 0 0">لو كتبته، المقتطف مش هينزل القناة غير بعد ما الصوت ده ينزل فيها بنفس العنوان بالظبط. سيبه فاضي ينزل في ميعاده عادي.</p></div>' + whenHtml('ابعت'), +
            '<div class="field"><label class="field__label" for="ops-cap">الكابشن تحت الفيديو</label><textarea class="textarea" id="ops-cap" rows="3" maxlength="1024">' + esc(v.caption || '') + '</textarea></div>' +
                        'مراجعة وتأكيد', function (dd) {
                if (!v.sourceRef) throw new Error('حدّد اسم الملف أو الرابط في تعديل الفيديو أولًا.');
                var when = readWhen(dd);
                var cap = (dd.querySelector('#ops-cap').value || '').trim(), after = ((dd.querySelector('#ops-after') || {}).value || '').trim().slice(0, 300);
                if (dd.querySelector('input[name="vtarget"]:checked').value === 'admin') {
                    var futureT = new Date(when) > new Date(Date.now() + 60000);
                    return enqueue('post_video', { video_id: v.id, target: 'admin' }, when, 'post_video_admin:' + v.id + ':' + Date.now()).then(function () {
                        toast(futureT ? 'تمت جدولة التجربة لشات الأدمن.' : 'أُضيفت التجربة، توصلك على شات الأدمن خلال دقائق.');
                        loadCommands();
                    });
                }
                var future = new Date(when) > new Date(Date.now() + 60000);
                var whenText = new Date(when).toLocaleString('ar-EG', { timeZone: 'Africa/Cairo', dateStyle: 'full', timeStyle: 'short' });
                return A().confirm('القناة: دروس وخطب الشيخ محمد عبد الجليل (t.me/doroos_khotab_mohamed)\nالمعاد: ' + whenText + '\nالكابشن:\n' + (cap || 'بدون كابشن') + (after ? '\nبعد نزول الصوت: ' + after : ''), v.title, { title: 'مراجعة النشر في القناة', sub: 'الفيديو مش هينزل في القناة إلا بعد ما تدوس «تأكيد النشر في القناة». تقدر تلغي الأمر من صفحة الأوامر في أي وقت قبل التنفيذ.', ok: 'تأكيد النشر في القناة', cancel: 'رجوع' }).then(function (ok) {
                    if (ok === false) return;
                    return enqueue('post_video', after ? { video_id: v.id, caption: cap, confirm: true, after_title: after } : { video_id: v.id, caption: cap, confirm: true }, when, key).then(function () {
                        if (v.status !== 'published') R.update('dashboard_videos', 'id=eq.' + encodeURIComponent(v.id), { status: future ? 'scheduled' : 'ready' }).then(function () { return window.AtharSync && window.AtharSync.refresh(true); });
                        toast(future ? 'اتسجل أمر النشر للقناة في المعاد المحدد.' : 'اتسجل أمر النشر للقناة — هيتنفذ خلال دقايق بعد تفعيل النشر.');
                        loadCommands();
                    }, function (error) {
                        if (error.status !== 409) throw error;
                        /* أمر نشر لنفس الفيديو موجود: لو اتلغى أو فشل نعيد تفعيله، غير كده منمنعش التكرار. */
                        return R.select('dashboard_commands', 'select=id,status&dedupe_key=eq.' + encodeURIComponent(key)).then(function (rows) {
                            var old = rows && rows[0];
                            if (old && (old.status === 'cancelled' || old.status === 'failed')) {
                                return R.update('dashboard_commands', 'id=eq.' + encodeURIComponent(old.id) + '&status=eq.' + old.status, { status: 'pending', run_at: when, attempts: 0, error: '', result: null, claimed_at: null, done_at: null }).then(function () {
                                    if (v.status !== 'published') R.update('dashboard_videos', 'id=eq.' + encodeURIComponent(v.id), { status: future ? 'scheduled' : 'ready' });
                                    toast('اتسجل أمر النشر للقناة من جديد.');
                                    loadCommands();
                                });
                            }
                            throw new Error('فيه أمر نشر لهذا الفيديو بالفعل (' + (old ? cmdState(old)[0] : 'موجود') + '). راجع صفحة الأوامر.');
                        });
                    });
                });
            });
        d.querySelector('#ops-at').addEventListener('focus', function () { d.querySelector('input[value="at"]').checked = true; });
    }
    function reminderDialog() {
        var key = uuid();
        openForm('إرسال تذكير', 'يصل التذكير لحسابك على تيليجرام من البوت.',
            '<div class="field"><label class="field__label" for="ops-text">نص التذكير</label><textarea class="textarea" id="ops-text" rows="3" maxlength="1000"></textarea></div>' + whenHtml('أرسل'),
            'تأكيد', function (dd) {
                var text = dd.querySelector('#ops-text').value.trim();
                if (!text) throw new Error('اكتب نص التذكير.');
                var when = readWhen(dd);
                return enqueue('send_reminder', { text: text }, when, key).then(function () { toast('أُضيف أمر التذكير.'); loadCommands(); });
            });
    }
    var checking = false;
    function checkStatus() {
        if (checking) return;
        checking = true;
        enqueue('check_status', {}, null, uuid()).then(function () { toast('أُضيف أمر فحص الحالة.'); loadCommands(); }, function (e) { toast(e.message, 'error'); }).then(function () { setTimeout(function () { checking = false; }, 3000); });
    }
    function cancelCommand(id) {
        A().confirm('إلغاء هذا الأمر قبل تنفيذه؟', '', { title: 'تأكيد الإلغاء', sub: 'لن يُنفَّذ الأمر بعد الإلغاء.', ok: 'إلغاء الأمر', cancel: 'رجوع' }).then(function (ok) {
            if (ok === false) return;
            R.update('dashboard_commands', 'id=eq.' + encodeURIComponent(id) + '&status=eq.pending', { status: 'cancelled' }).then(function (rows) {
                if (!rows || !rows.length) { toast('لا يمكن الإلغاء: الأمر بدأ تنفيذه.', 'warn'); }
                else {
                    var c = (cache.commands || []).filter(function (x) { return x.id === id; })[0];
                    if (c && c.kind === 'post_video' && c.payload && c.payload.video_id) R.update('dashboard_videos', 'id=eq.' + encodeURIComponent(c.payload.video_id) + '&status=eq.scheduled', { status: 'ready' });
                    toast('أُلغي الأمر.');
                }
                loadCommands();
                if (window.AtharSync) window.AtharSync.refresh(true);
            }, function (e) { toast(e.message, 'error'); });
        });
    }

    /* ===== تحميل ===== */
    function current() { var el = A() && document.querySelector('#nav .is-active'); return (el && el.getAttribute('data-view')) || (location.hash || '').replace(/^#\/?/, '').split(/[?\/]/)[0]; }
    function load(name, fn, store) {
        return fn().then(function (data) {
            cache.err[name] = '';
            var s = JSON.stringify(data);
            if (s !== sigs[name]) { sigs[name] = s; cache[store] = data; if (current() === name) A().render(); }
        }, function (e) { cache.err[name] = e.message; if (cache[store] == null) cache[store] = []; if (current() === name) A().render(); });
    }
    function loadCommands() { return load('commands', function () { return R.select('dashboard_commands', 'select=*&order=created_at.desc&limit=50'); }, 'commands'); }
    function loadCaptions() { return load('captions', function () { return R.select('dashboard_captions', 'select=*&order=created_at.desc'); }, 'captions'); }
    function loadStats() {
        return load('stats', function () {
            var since = new Date(Date.now() - 7 * 864e5).toISOString();
            return Promise.all([
                R.rpc('dashboard_stats'),
                R.select('usage_events', 'select=kind,at&kind=in.(join,left,back)&at=gte.' + encodeURIComponent(since) + '&limit=1000')
            ]).then(function (a) {
                var s = a[0], ev = Array.isArray(a[1]) ? a[1] : [];
                if (s && typeof s === 'object' && !Array.isArray(s)) {
                    ['join', 'left', 'back'].forEach(function (k) { s['m_' + k] = ev.filter(function (e) { return e.kind === k; }).length; });
                }
                return s;
            });
        }, 'stats');
    }
    var LOADERS = { commands: loadCommands, captions: loadCaptions, stats: loadStats };

    function errBox(name) { return cache.err[name] ? '<p class="error-text" role="alert">' + esc(cache.err[name]) + '</p>' : ''; }
    function loading() { return '<div class="card__body"><p class="muted">جارٍ التحميل…</p></div>'; }

    /* ===== عرض: الأوامر ===== */
    window.AtharViews.commands = {
        meta: ['الأوامر والجدولة', 'الأوامر والجدولة'],
        render: function () {
            var rows = cache.commands;
            var html = '<section class="card"><div class="card__head"><h2 class="card__title">' + icon('clock') + ' الأوامر والجدولة <span class="card__sub">بتوقيت القاهرة</span></h2>' +
                '<div class="card__tools"><button class="btn btn--sm btn--ghost" type="button" data-ops="check">فحص حالة البوت</button>' +
                '<button class="btn btn--sm btn--primary" type="button" data-ops="reminder">' + icon('bell') + 'تذكير جديد</button></div></div>' + errBox('commands');
            if (rows == null) html += loading();
            else if (!rows.length) html += '<div class="card__body"><p class="muted">لا أوامر بعد. اضغط زر النشر على أي فيديو، أو أنشئ تذكيرًا.</p></div>';
            else {
                var videos = A().getState().videos;
                html += '<div class="table-wrap"><table class="table"><thead><tr><th>الأمر</th><th>الموعد</th><th>الحالة</th><th>النتيجة</th><th></th></tr></thead><tbody>';
                rows.forEach(function (c) {
                    var st = cmdState(c), detail = '';
                    if (c.kind === 'post_video') {
                        var v = videos.filter(function (x) { return x.id === (c.payload || {}).video_id; })[0];
                        detail = v ? v.title : '';
                    } else if (c.kind === 'send_reminder') detail = (c.payload || {}).text || '';
                    var res = c.error ? '<span style="color:var(--danger)">' + esc(c.error) + '</span>' :
                        (c.result && /^https:\/\//i.test(String(c.result.url || '')) ? '<a href="' + esc(c.result.url) + '" target="_blank" rel="noopener">فتح المنشور</a>' : (c.status === 'done' ? 'تم بنجاح' : '—'));
                    html += '<tr><td data-label="الأمر"><b>' + esc(KIND[c.kind] || c.kind) + '</b><div class="tiny muted">' + esc(detail.slice(0, 60)) + '</div></td>' +
                        '<td data-label="الموعد"><time>' + esc(showTime(c.run_at)) + '</time></td>' +
                        '<td data-label="الحالة"><span class="chip chip--' + st[1] + '">' + esc(st[0]) + (c.attempts ? ' · محاولة ' + c.attempts : '') + '</span></td>' +
                        '<td data-label="النتيجة">' + res + '</td>' +
                        '<td data-label="">' + (c.status === 'pending' ? '<button class="btn btn--sm btn--ghost" type="button" data-ops="cancel" data-id="' + esc(c.id) + '">إلغاء</button>' : '') + '</td></tr>';
                });
                html += '</tbody></table></div>';
            }
            return html + '</section>';
        }
    };

    /* ===== عرض: الكابشنات ===== */
    var capFilter = '';
    window.AtharViews.captions = {
        meta: ['الكابشنات', 'مكتبة الكابشنات'],
        render: function () {
            var rows = cache.captions;
            var html = '<section class="card"><div class="card__head"><h2 class="card__title">' + icon('quote') + ' مكتبة الكابشنات</h2>' +
                '<div class="card__tools"><input class="input" id="cap-search" type="search" placeholder="بحث في الكابشنات" value="' + esc(capFilter) + '" style="max-width:220px">' +
                '<button class="btn btn--sm btn--primary" type="button" data-ops="cap-new">' + icon('plus') + 'كابشن جديد</button></div></div>' + errBox('captions');
            if (rows == null) return html + loading() + '</section>';
            var list = rows.filter(function (c) { return !capFilter || (c.title + ' ' + c.body + ' ' + c.category).indexOf(capFilter) >= 0; });
            if (!list.length) return html + '<div class="card__body"><p class="muted">' + (rows.length ? 'لا نتائج.' : 'لا كابشنات بعد. أضف أول كابشن.') + '</p></div></section>';
            html += '<ul class="list">';
            list.forEach(function (c) {
                html += '<li class="list__row" style="grid-template-columns:minmax(0,1fr) auto"><div class="list__body"><p class="list__title">' + esc(c.title || 'بدون عنوان') +
                    (c.is_draft ? ' <span class="chip chip--later">مسودة</span>' : '') + '</p><p class="tiny muted" style="white-space:pre-line;margin:4px 0">' + esc(c.body.slice(0, 220)) + '</p>' +
                    '<div class="list__meta"><span class="chip chip--brand">' + esc(c.category) + '</span></div></div>' +
                    '<div class="row" style="gap:2px"><button class="copy-btn" type="button" data-ops="cap-copy" data-id="' + esc(c.id) + '">' + icon('copy') + '<span>نسخ</span></button>' +
                    '<button class="icon-btn icon-btn--ghost" type="button" data-ops="cap-edit" data-id="' + esc(c.id) + '" aria-label="تعديل">' + icon('pencil') + '</button>' +
                    '<button class="icon-btn icon-btn--ghost" type="button" data-ops="cap-del" data-id="' + esc(c.id) + '" aria-label="حذف">' + icon('trash') + '</button></div></li>';
            });
            return html + '</ul></section>';
        },
        bind: function (root) {
            var s = root.querySelector('#cap-search');
            if (s) s.addEventListener('input', function () {
                capFilter = s.value.trim();
                var pos = s.selectionStart;
                A().render();
                var n = document.querySelector('#cap-search'); if (n) { n.focus(); n.setSelectionRange(pos, pos); }
            });
        }
    };
    function capForm(c) {
        openForm(c ? 'تعديل الكابشن' : 'كابشن جديد', '', 
            '<div class="field"><label class="field__label" for="cap-title">العنوان</label><input class="input" id="cap-title" maxlength="200" value="' + esc(c ? c.title : '') + '"></div>' +
            '<div class="field"><label class="field__label" for="cap-cat">التصنيف</label><input class="input" id="cap-cat" maxlength="60" value="' + esc(c ? c.category : 'عام') + '"></div>' +
            '<div class="field"><label class="field__label" for="cap-body">النص <span class="req">*</span></label><textarea class="textarea" id="cap-body" rows="6" maxlength="4000">' + esc(c ? c.body : '') + '</textarea></div>' +
            '<label class="row" style="gap:8px;min-height:40px"><input type="checkbox" id="cap-draft"' + (c && c.is_draft ? ' checked' : '') + '> مسودة</label>',
            'حفظ', function (d) {
                var row = { title: d.querySelector('#cap-title').value.trim(), category: d.querySelector('#cap-cat').value.trim() || 'عام',
                    body: d.querySelector('#cap-body').value.trim(), is_draft: d.querySelector('#cap-draft').checked };
                if (!row.body) throw new Error('اكتب نص الكابشن.');
                var p = c ? R.update('dashboard_captions', 'id=eq.' + encodeURIComponent(c.id), row) : R.insert('dashboard_captions', row);
                return p.then(function () { toast('تم حفظ الكابشن.'); loadCaptions(); });
            });
    }

    /* ===== عرض: الإحصائيات ===== */
    window.AtharViews.stats = {
        meta: ['الإحصائيات', 'إحصائيات البوت'],
        render: function () {
            var s = cache.stats;
            var html = '<section class="card"><div class="card__head"><h2 class="card__title">' + icon('chart') + ' إحصائيات استخدام البوت <span class="card__sub">من بيانات البوت الفعلية</span></h2></div>' + errBox('stats');
            if (!s || Array.isArray(s)) return html + loading() + '</section>';
            function box(label, val) { return '<div class="card" style="padding:14px"><p class="tiny muted" style="margin:0">' + esc(label) + '</p><p class="num" style="margin:4px 0 0;font-size:28px;font-weight:700">' + esc(val) + '</p></div>'; }
            html += '<div class="card__body"><div class="grid grid--stats">' + box('المستخدمون', s.users_total) + box('كل الأحداث', s.events_total) + box('أحداث اليوم', s.events_today) + box('آخر 7 أيام', s.events_7d) + box('انضموا (7 أيام)', s.m_join || 0) + box('وقّفوا البوت (7 أيام)', s.m_left || 0) + box('رجعوا (7 أيام)', s.m_back || 0) + '</div>';
            var top = s.top_commands || [], max = top.reduce(function (m, x) { return Math.max(m, x.count); }, 1);
            html += '<h3 style="margin:18px 0 8px">أكثر الأوامر استخدامًا</h3>';
            html += top.length ? top.map(function (x) { return '<div class="row" style="gap:10px;margin:6px 0"><bdi dir="ltr" style="min-width:110px">' + esc(x.command) + '</bdi><div style="flex:1;background:var(--surface-3);border-radius:6px;height:10px"><div style="width:' + Math.round(x.count / max * 100) + '%;height:10px;border-radius:6px;background:var(--brand)"></div></div><b class="num">' + x.count + '</b></div>'; }).join('') : '<p class="muted">لا بيانات.</p>';
            var pub = s.publish || {};
            var PL = { pending: 'بانتظار التنفيذ', claimed: 'قيد التنفيذ', done: 'تم', cancelled: 'ملغي', draft: 'مسودة', ready: 'جاهز', scheduled: 'مجدول', publishing: 'قيد النشر', published: 'منشور', failed: 'فشل' };
            html += '<h3 style="margin:18px 0 8px">النشر</h3><p>' + (Object.keys(pub).length ? Object.keys(pub).map(function (k) { return esc(PL[k] || k) + ': <b class="num">' + pub[k] + '</b>'; }).join(' · ') : '<span class="muted">لا فيديوهات منشورة بعد.</span>') + '</p>';
            var rem = s.reminders || {};
            html += '<h3 style="margin:18px 0 8px">اشتراكات التذكير</h3><p>مجدولة: <b class="num">' + (rem.scheduled || 0) + '</b> · أُرسلت: <b class="num">' + (rem.done || 0) + '</b></p></div>';
            return html + '</section>';
        }
    };

    /* ===== التنقل وتسجيل الخروج ===== */
    function addNav() {
        var nav = document.getElementById('nav');
        if (!nav || nav.querySelector('[data-view="commands"]')) return;
        var items = [['captions', 'quote', 'الكابشنات'], ['commands', 'clock', 'الأوامر والجدولة'], ['stats', 'chart', 'الإحصائيات']];
        var anchor = nav.querySelector('[data-view="activity"]');
        items.forEach(function (it) {
            var a = document.createElement('a');
            a.className = 'nav__item'; a.href = '#/' + it[0]; a.setAttribute('data-view', it[0]);
            a.innerHTML = icon(it[1]) + '<span>' + it[2] + '</span>';
            anchor.parentNode.insertBefore(a, anchor);
        });
        var out = document.createElement('button');
        out.className = 'nav__item'; out.type = 'button'; out.setAttribute('data-ops', 'signout');
        out.innerHTML = icon('close') + '<span>تسجيل الخروج</span>';
        nav.appendChild(out);
    }

    document.addEventListener('click', function (e) {
        var t = e.target.closest('[data-ops],[data-action="publish-video"]');
        if (!t) return;
        var op = t.getAttribute('data-ops'), id = t.getAttribute('data-id');
        if (t.getAttribute('data-action') === 'publish-video') { e.stopImmediatePropagation(); publishDialog(id); return; }
        if (op === 'close') { dialog().close(); }
        else if (op === 'check') checkStatus();
        else if (op === 'reminder') reminderDialog();
        else if (op === 'cancel') cancelCommand(id);
        else if (op === 'cap-new') capForm(null);
        else if (op === 'cap-edit') capForm((cache.captions || []).filter(function (c) { return c.id === id; })[0]);
        else if (op === 'cap-copy') {
            var c = (cache.captions || []).filter(function (x) { return x.id === id; })[0];
            if (c && navigator.clipboard) navigator.clipboard.writeText(c.body).then(function () { toast('تم نسخ الكابشن.'); }, function () { toast('تعذّر النسخ.', 'error'); });
        } else if (op === 'cap-del') {
            A().confirm('حذف هذا الكابشن نهائيًا؟', ((cache.captions || []).filter(function (x) { return x.id === id; })[0] || {}).title).then(function (ok) {
                if (ok === false) return;
                R.remove('dashboard_captions', 'id=eq.' + encodeURIComponent(id)).then(function () { toast('تم حذف الكابشن.'); loadCaptions(); }, function (er) { toast(er.message, 'error'); });
            });
        } else if (op === 'signout') { R.signOut(); }
    }, true);

    function onView() {
        var v = current();
        if (LOADERS[v] && R.signedIn()) LOADERS[v]();
    }
    window.addEventListener('hashchange', function () { setTimeout(onView, 0); });
    /* النسخة الاحتياطية: الكابشنات بتتصدّر وبتتستورد مع باقي البيانات (الاستيراد يضيف الناقص بس، مابيمسحش ولا يعدّل). */
    window.AtharOps = {
        exportCaptions: function () {
            return R.select('dashboard_captions', 'select=id,title,category,body,is_draft&order=created_at.desc&limit=1000').then(function (rows) {
                return Array.isArray(rows) ? rows : [];
            });
        },
        importCaptions: function (list) {
            var items = (Array.isArray(list) ? list : []).slice(0, 500);
            if (!items.length) return Promise.resolve(0);
            return R.select('dashboard_captions', 'select=id&limit=2000').then(function (existing) {
                var have = {};
                (existing || []).forEach(function (r) { have[r.id] = 1; });
                var added = 0;
                return items.reduce(function (p, c) {
                    return p.then(function () {
                        if (!c || !c.id || have[c.id]) return;
                        return R.insert('dashboard_captions', c).then(function () { added += 1; });
                    });
                }, Promise.resolve()).then(function () { return added; });
            });
        }
    };
    document.addEventListener('athar:synced', onView);
    document.addEventListener('DOMContentLoaded', function () { addNav(); setTimeout(onView, 300); setTimeout(onView, 1800); setTimeout(onView, 4500); });
    if (document.readyState !== 'loading') addNav();
    R.onSession(function (s) { if (!s) { cache.captions = cache.commands = cache.stats = null; sigs = {}; } });
})();
