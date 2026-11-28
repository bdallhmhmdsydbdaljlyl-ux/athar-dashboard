/* لوحة أثر — الواجهة والتفاعل. */
(function () {
    'use strict';

    var S = window.AtharStore;
    var TASK_TYPES = S.TASK_TYPES;
    var PRIORITIES = S.PRIORITIES;
    var TASK_STATUS = S.TASK_STATUS;
    var VIDEO_STATUS = S.VIDEO_STATUS;

    var dateFmt = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });
    var timeFmt = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { hour: '2-digit', minute: '2-digit' });
    var monthFmt = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { month: 'long', year: 'numeric' });
    var weekdayFmt = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' });

    var state;
    var ui = {
        view: 'home',
        search: '',
        botStatus: 'all',
        botPriority: 'all',
        videoStatus: 'all',
        videoLayout: 'table',
        calendar: startOfMonth(new Date()),
        editingTask: null,
        editingVideo: null,
        confirm: null,
        dragId: null
    };

    /* ===== أدوات عامة ===== */
    function $(selector, root) {
        return (root || document).querySelector(selector);
    }

    function $$(selector, root) {
        return Array.prototype.slice.call((root || document).querySelectorAll(selector));
    }

    function escapeHtml(value) {
        return String(value == null ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    var ICON_ALIAS = { chart: 'trend-up', activity: 'clock', grip: 'more', upload: 'inbox', next: 'chevron-left', prev: 'chevron-right' };

    function icon(name, extraClass) {
        var id = ICON_ALIAS[name] || name;
        return '<svg class="' + (extraClass || 'icon') + '" aria-hidden="true"><use href="#i-' + id + '"/></svg>';
    }

    function startOfMonth(date) {
        return new Date(date.getFullYear(), date.getMonth(), 1);
    }

    function isoDay(date) {
        var month = String(date.getMonth() + 1).padStart(2, '0');
        var day = String(date.getDate()).padStart(2, '0');
        return date.getFullYear() + '-' + month + '-' + day;
    }

    function todayISO() {
        return isoDay(new Date());
    }

    function formatDay(value) {
        if (!value) return 'بدون تاريخ';
        var parts = String(value).split('-').map(Number);
        if (parts.length !== 3 || parts.some(isNaN)) return 'بدون تاريخ';
        return dateFmt.format(new Date(parts[0], parts[1] - 1, parts[2]));
    }

    function relativeTime(iso) {
        var then = new Date(iso);
        if (isNaN(then.getTime())) return '';
        var diff = (Date.now() - then.getTime()) / 1000;
        if (diff < 60) return 'الآن';
        if (diff < 3600) return 'قبل ' + Math.round(diff / 60) + ' دقيقة';
        if (diff < 86400) return 'قبل ' + Math.round(diff / 3600) + ' ساعة';
        if (diff < 172800) return 'أمس ' + timeFmt.format(then);
        return dateFmt.format(then);
    }

    function statusBadge(status, map) {
        var tone = { new: '', doing: 'info', done: 'ok', postponed: 'warn', idea: '', preparing: 'info', ready: 'accent', published: 'ok' }[status] || '';
        return '<span class="badge ' + tone + '"><span class="dot"></span>' + escapeHtml(map[status] || status) + '</span>';
    }

    function priorityBadge(priority) {
        var tone = { high: 'danger', med: 'warn', low: '' }[priority] || '';
        return '<span class="badge ' + tone + '">' + escapeHtml(PRIORITIES[priority] || priority) + '</span>';
    }

    function typeBadge(type) {
        return '<span class="badge">' + escapeHtml(TASK_TYPES[type] || type) + '</span>';
    }

    function plural(count, one, few, many) {
        if (count === 1) return one;
        if (count === 2) return few;
        return many;
    }

    /* ===== تنبيهات ===== */
    function toast(message, kind) {
        var box = $('#toasts');
        if (!box) return;
        var tone = kind === 'error' ? 'error' : kind === 'warn' ? 'gold' : kind === 'info' ? 'info' : 'success';
        var glyph = tone === 'success' ? 'check' : tone === 'error' ? 'alert' : tone === 'gold' ? 'info' : 'info';
        var node = document.createElement('div');
        node.className = 'toast toast--' + tone;
        node.setAttribute('role', tone === 'error' ? 'alert' : 'status');
        node.innerHTML = '<span class="toast__icon">' + icon(glyph, 'icon icon--sm') + '</span>' +
            '<div><div class="toast__title">' + escapeHtml(message) + '</div></div>';
        box.appendChild(node);
        window.setTimeout(function () {
            node.style.opacity = '0';
            node.style.transition = 'opacity .2s ease';
            window.setTimeout(function () {
                node.remove();
            }, 220);
        }, 3000);
    }

    /* ===== الحفظ ===== */
    function persist(message) {
        var ok = S.save(state);
        renderStorageState(ok);
        if (!ok) {
            toast('تعذّر الحفظ على هذا الجهاز. البيانات في الذاكرة فقط.', 'error');
            return;
        }
        if (message) toast(message);
    }

    function renderStorageState(ok) {
        var box = $('#storage-state');
        if (!box) return;
        var available = ok !== false && !S.isMemoryOnly();
        box.classList.toggle('is-warn', !available);
        box.innerHTML = icon(available ? 'check' : 'alert') +
            '<span>' + (available ? 'يُحفظ على هذا الجهاز تلقائيًا' : 'التخزين غير متاح: البيانات تُفقد عند الإغلاق') + '</span>';
    }

    function log(body) {
        S.addActivity(state, body);
    }

    /* ===== المظهر ===== */
    function applyTheme(theme) {
        document.documentElement.dataset.theme = theme;
        var dark = theme === 'dark';
        $$('.theme-icon use').forEach(function (use) {
            use.setAttribute('href', dark ? '#i-sun' : '#i-moon');
        });
        var label = $('.theme-label');
        if (label) label.textContent = dark ? 'الوضع الفاتح' : 'الوضع الداكن';
        var meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute('content', dark ? '#07110d' : '#f4f6f3');
        S.saveTheme(theme);
    }

    /* ===== التنقل ===== */
    function setView(view, options) {
        ui.view = view;
        var hash = '#/' + view;
        if (window.location.hash !== hash) {
            window.history.replaceState(null, '', hash);
        }
        $$('#nav .nav__item, #bottomNav .bottom-nav__item').forEach(function (link) {
            var active = link.getAttribute('data-view') === view;
            link.classList.toggle('is-active', active);
            if (active) link.setAttribute('aria-current', 'page');
            else link.removeAttribute('aria-current');
        });
        closeMenu();
        render(options);
        var main = $('#view');
        if (main && options && options.focusView) main.focus({ preventScroll: true });
        window.scrollTo({ top: 0, behavior: 'auto' });
    }

    function viewFromHash() {
        var name = (window.location.hash || '').replace(/^#\/?/, '');
        return ['home', 'bot', 'videos', 'activity', 'search'].indexOf(name) >= 0 ? name : 'home';
    }

    function setDrawer(open) {
        var sidebar = $('#sidebar');
        var scrim = $('#scrim');
        if (sidebar) sidebar.classList.toggle('is-open', open);
        if (scrim) {
            scrim.classList.toggle('is-open', open);
            scrim.hidden = !open;
        }
        var toggle = $('[data-action="toggle-menu"]');
        if (toggle) toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        document.body.classList.toggle('has-drawer', open);
    }

    function openMenu() {
        setDrawer(true);
    }

    function closeMenu() {
        setDrawer(false);
    }

    /* ===== حساب الأرقام ===== */
    function stats() {
        var tasks = state.tasks;
        var counts = { total: tasks.length, done: 0, doing: 0, postponed: 0, new: 0 };
        tasks.forEach(function (task) {
            if (task.status === 'done') counts.done += 1;
            else if (task.status === 'doing') counts.doing += 1;
            else if (task.status === 'postponed') counts.postponed += 1;
            else counts.new += 1;
        });
        var scheduled = state.videos.filter(function (video) {
            return video.status !== 'published' && video.publishDate;
        }).length;
        counts.scheduled = scheduled;
        counts.videos = state.videos.length;
        counts.percent = counts.total ? Math.round((counts.done / counts.total) * 100) : 0;
        return counts;
    }

    function upcomingVideos(limit) {
        return state.videos
            .filter(function (video) {
                return video.status !== 'published' && video.publishDate;
            })
            .sort(function (a, b) {
                return a.publishDate < b.publishDate ? -1 : a.publishDate > b.publishDate ? 1 : 0;
            })
            .slice(0, limit || 4);
    }

    /* ===== العرض ===== */
    var VIEW_META = {
        home: ['لوحة التحكم', 'نظرة سريعة على المهام والمحتوى'],
        bot: ['مهام أثر', 'أفكار وأخطاء وتحديثات البوت'],
        videos: ['الفيديوهات', 'جدولة النشر وكابشنات القناة'],
        activity: ['سجل النشاط', 'كل ما تغيّر على اللوحة'],
        search: ['نتائج البحث', 'بحث في المهام والفيديوهات']
    };

    function render(options) {
        var view = $('#view');
        if (!view) return;
        var counts = stats();
        var navBot = $('#nav-count-bot');
        var navVideos = $('#nav-count-videos');
        if (navBot) navBot.textContent = counts.total;
        if (navVideos) navVideos.textContent = counts.videos;

        var meta = VIEW_META[ui.view] || VIEW_META.home;
        var titleEl = $('#topbar-title');
        var crumbEl = $('#topbar-crumb');
        if (titleEl) titleEl.textContent = meta[0];
        if (crumbEl) crumbEl.textContent = ui.view === 'search' && ui.search ? '«' + ui.search + '»' : meta[1];

        var html = '';
        if (ui.view === 'home') html = viewHome(counts);
        else if (ui.view === 'bot') html = viewBot();
        else if (ui.view === 'videos') html = viewVideos();
        else if (ui.view === 'activity') html = viewActivity();
        else html = viewSearch();
        view.innerHTML = html;
        Object.keys(hostElements).forEach(function (name) {
            view.appendChild(hostElements[name]);
        });
        renderStorageState(true);
        var search = $('#global-search');
        if (search && search.value !== ui.search) search.value = ui.search;
    }

    function pageHead(title, subtitle, actions) {
        return '<div class="page-head"><div><h1 class="page-title">' + escapeHtml(title) + '</h1>' +
            (subtitle ? '<p class="page-sub">' + escapeHtml(subtitle) + '</p>' : '') + '</div>' +
            (actions ? '<div class="page-head__actions">' + actions + '</div>' : '') + '</div>';
    }

    function statCard(label, value, iconName, tone, foot) {
        return '<article class="stat ' + (tone || '') + '">' +
            '<div class="stat__top"><span class="stat__label">' + escapeHtml(label) + '</span>' +
            '<span class="stat__tile' + (tone === 'stat--gold' ? ' stat__tile--gold' : '') + '">' + icon(iconName, 'icon') + '</span></div>' +
            '<div class="stat__value">' + value + '</div>' +
            (foot || '') + '</article>';
    }

    function emptyState(iconName, title, body, actionLabel, actionName) {
        return '<div class="empty"><div class="empty__icon">' + icon(iconName, 'icon') + '</div>' +
            '<h3 class="empty__title">' + escapeHtml(title) + '</h3><p class="empty__text">' + escapeHtml(body) + '</p>' +
            (actionLabel ? '<button class="btn btn--gold" type="button" data-action="' + actionName + '">' + icon('plus', 'icon icon--sm') + escapeHtml(actionLabel) + '</button>' : '') +
            '</div>';
    }

    function upItem(time, title, metaText, tone, badgeText) {
        return '<div class="up__item"><span class="up__time">' + escapeHtml(time) + '</span>' +
            '<span class="up__bar' + (tone ? ' up__bar--' + tone : '') + '"></span>' +
            '<div><div class="up__title">' + escapeHtml(title) + '</div>' +
            '<div class="up__meta">' + escapeHtml(metaText) + '</div></div>' +
            (badgeText ? badgeText : '') + '</div>';
    }

    function viewHome(counts) {
        var feed = state.activity.slice(0, 5);
        var next = upcomingVideos(4);
        var open = state.tasks.filter(function (task) {
            return task.status === 'new' || task.status === 'doing';
        }).sort(function (a, b) {
            var rank = { high: 0, med: 1, low: 2 };
            return (rank[a.priority] || 1) - (rank[b.priority] || 1);
        }).slice(0, 5);

        var html = pageHead('أهلاً بك، عبدالله',
            weekdayFmt.format(new Date()) + ' · عندك ' + open.length + ' ' + plural(open.length, 'مهمة مفتوحة', 'مهمتان مفتوحتان', 'مهام مفتوحة') +
            ' و' + counts.scheduled + ' ' + plural(counts.scheduled, 'فيديو مجدول', 'فيديوهان مجدولان', 'فيديوهات مجدولة') + '.',
            '<button class="btn btn--outline" type="button" data-action="export">' + icon('download', 'icon icon--sm') + 'تصدير نسخة</button>' +
            '<button class="btn btn--primary" type="button" data-action="new">' + icon('plus', 'icon icon--sm') + 'إضافة جديد</button>');

        html += '<section class="stats" aria-label="ملخص سريع">' +
            statCard('إجمالي المهام', counts.total, 'bot', '', '<div class="stat__foot"><span>' + counts.new + ' جديدة</span></div>') +
            statCard('مكتملة', counts.done + ' <small>من ' + counts.total + '</small>', 'check-circle', '',
                '<div class="progress"><div class="progress__bar" style="inline-size:' + counts.percent + '%"></div></div>' +
                '<div class="stat__foot"><span>' + counts.percent + '٪ من المهام</span><span class="num" style="margin-inline-start:auto">' + counts.done + '</span></div>') +
            statCard('قيد العمل', counts.doing, 'clock', '', '<div class="stat__foot"><span>جارية الآن</span></div>') +
            statCard('مؤجلة', counts.postponed, 'alert', '', '<div class="stat__foot"><span>بانتظار قرار</span></div>') +
            statCard('فيديوهات مجدولة', counts.scheduled, 'video', '', '<div class="stat__foot"><span>' + counts.videos + ' فيديو في المكتبة</span></div>') +
            statCard('نسبة الإنجاز', counts.percent + '<small>%</small>', 'trend-up', 'stat--gold', '<div class="stat__foot"><span>من إجمالي المهام</span></div>') +
            '</section>';

        html += '<div class="grid-2">';

        html += '<section class="card"><div class="card__head"><div><h2 class="card__title">أحدث التحديثات</h2>' +
            '<div class="card__sub">آخر ما أُضيف أو عُدّل</div></div>' +
            '<div class="card__actions"><button class="btn btn--ghost btn--sm" type="button" data-action="go" data-view="activity">السجل كامل</button></div></div>' +
            '<div class="card__body">' +
            (feed.length ? '<div class="up">' + feed.map(function (item, index) {
                return upItem(relativeTime(item.at), item.text, dateFmt.format(new Date(item.at)), index === 0 ? '' : 'info');
            }).join('') + '</div>'
                : emptyState('clock', 'لا تحديثات بعد', 'كل إضافة أو تعديل سيظهر هنا تلقائياً.')) +
            '</div></section>';

        html += '<section class="card"><div class="card__head"><div><h2 class="card__title">التالي في النشر</h2>' +
            '<div class="card__sub">فيديوهات بموعد قادم</div></div>' +
            '<div class="card__actions"><button class="btn btn--ghost btn--sm" type="button" data-action="go" data-view="videos">الفيديوهات</button></div></div>' +
            '<div class="card__body">' +
            (next.length ? '<div class="up">' + next.map(function (video) {
                return upItem(formatDay(video.publishDate), video.title, video.platform + ' · ' + VIDEO_STATUS[video.status], 'gold',
                    '<span class="badge badge--gold" style="margin-inline-start:auto">' + escapeHtml(VIDEO_STATUS[video.status]) + '</span>');
            }).join('') + '</div>'
                : emptyState('calendar', 'لا نشر مجدول', 'أضف فيديو بتاريخ نشر ليظهر هنا.')) +
            '<hr class="divider">' +
            '<div class="row row--between"><span class="tiny muted">إنجاز المهام</span><span class="tiny num" style="font-weight:700">' + counts.done + ' / ' + counts.total + '</span></div>' +
            '<div class="progress" style="margin-block-start:8px"><div class="progress__bar progress__bar--gold" style="inline-size:' + counts.percent + '%"></div></div>' +
            '</div></section>';

        html += '</div>';

        html += '<section class="card"><div class="card__head"><div><h2 class="card__title">مهام تحتاج انتباهك</h2>' +
            '<div class="card__sub">مرتبة حسب الأولوية</div></div>' +
            '<div class="card__actions"><button class="btn btn--outline btn--sm" type="button" data-action="new-task">' + icon('plus', 'icon icon--sm') + 'مهمة</button></div></div>' +
            (open.length
                ? '<div class="table-wrap"><table class="table table--cards"><thead><tr><th>المهمة</th><th>الأولوية</th><th>الحالة</th><th>آخر تعديل</th><th><span class="sr-only">إجراءات</span></th></tr></thead><tbody>' +
                open.map(function (task) {
                    return '<tr><td><div class="cell-title">' + escapeHtml(task.title) + '</div>' +
                        '<div class="cell-sub">' + escapeHtml(TASK_TYPES[task.type] || 'مهمة') + '</div></td>' +
                        '<td data-label="الأولوية">' + priorityBadge(task.priority) + '</td>' +
                        '<td data-label="الحالة">' + statusBadge(task.status, TASK_STATUS) + '</td>' +
                        '<td data-label="آخر تعديل"><span class="cell-sub">' + escapeHtml(relativeTime(task.updatedAt)) + '</span></td>' +
                        '<td class="cell-actions"><button class="icon-btn" type="button" data-action="edit-task" data-id="' + escapeHtml(task.id) + '" aria-label="تعديل المهمة">' + icon('edit', 'icon icon--sm') + '</button></td></tr>';
                }).join('') + '</tbody></table></div>'
                : emptyState('check-circle', 'كل المهام مكتملة', 'ما في مهام مفتوحة الآن. أضف فكرة جديدة لما تجهز.')) +
            '</section>';

        return html;
    }

    function filteredTasks() {
        var query = ui.search.trim().toLowerCase();
        return state.tasks.filter(function (task) {
            if (ui.botStatus !== 'all' && task.status !== ui.botStatus) return false;
            if (ui.botPriority !== 'all' && task.priority !== ui.botPriority) return false;
            if (!query) return true;
            return (task.title + ' ' + task.details).toLowerCase().indexOf(query) >= 0;
        });
    }

    function taskCard(task) {
        return '<article class="task-card' + (task.status === 'done' ? ' is-done' : '') + '" draggable="true" data-task-id="' + escapeHtml(task.id) + '">' +
            '<button class="task-card__grip" type="button" aria-label="اسحب لإعادة الترتيب" tabindex="-1">' + icon('more', 'icon icon--sm') + '</button>' +
            '<div class="task-card__main">' +
            '<div class="task-card__title">' + escapeHtml(task.title) + '</div>' +
            (task.details ? '<div class="task-card__details">' + escapeHtml(task.details) + '</div>' : '') +
            '<div class="task-card__badges">' + typeBadge(task.type) + priorityBadge(task.priority) + statusBadge(task.status, TASK_STATUS) + '</div>' +
            '<div class="task-card__meta">أُنشئت ' + escapeHtml(relativeTime(task.createdAt)) + ' · آخر تعديل ' + escapeHtml(relativeTime(task.updatedAt)) + '</div>' +
            '</div>' +
            '<div class="task-card__actions">' +
            '<button class="icon-btn" type="button" data-action="toggle-task" data-id="' + escapeHtml(task.id) + '" aria-label="' + (task.status === 'done' ? 'إرجاع إلى قيد العمل' : 'تعليم كمكتمل') + '" title="' + (task.status === 'done' ? 'إرجاع إلى قيد العمل' : 'تعليم كمكتمل') + '">' + icon('check', 'icon icon--sm') + '</button>' +
            '<button class="icon-btn" type="button" data-action="edit-task" data-id="' + escapeHtml(task.id) + '" aria-label="تعديل المهمة" title="تعديل">' + icon('edit', 'icon icon--sm') + '</button>' +
            '<button class="icon-btn task-card__del" type="button" data-action="delete-task" data-id="' + escapeHtml(task.id) + '" aria-label="حذف المهمة" title="حذف">' + icon('trash', 'icon icon--sm') + '</button>' +
            '</div></article>';
    }

    function viewBot() {
        var counts = { all: state.tasks.length, new: 0, doing: 0, done: 0, postponed: 0 };
        state.tasks.forEach(function (task) {
            counts[task.status] = (counts[task.status] || 0) + 1;
        });
        var list = filteredTasks();
        var chips = [['all', 'الكل'], ['new', 'جديد'], ['doing', 'قيد العمل'], ['done', 'مكتمل'], ['postponed', 'مؤجل']].map(function (pair) {
            return '<button class="chip' + (ui.botStatus === pair[0] ? ' chip--active' : '') + '" type="button" data-action="bot-status" data-value="' + pair[0] + '">' +
                pair[1] + ' <span class="badge badge--plain badge--todo">' + (counts[pair[0]] || 0) + '</span></button>';
        }).join('');

        var html = pageHead('مهام بوت أثر', 'أفكار التطوير والأخطاء والتحديثات المطلوبة، بأولوياتها وحالتها.',
            '<button class="btn btn--primary" type="button" data-action="new-task">' + icon('plus', 'icon icon--sm') + 'مهمة جديدة</button>');

        html += '<div class="toolbar"><div class="chips">' + chips + '</div><span class="spacer"></span>' +
            '<div class="field-inline"><label class="sr-only" for="bot-priority">تصفية بالأولوية</label>' +
            '<select class="select" id="bot-priority" data-action="bot-priority">' +
            '<option value="all"' + (ui.botPriority === 'all' ? ' selected' : '') + '>كل الأولويات</option>' +
            Object.keys(PRIORITIES).map(function (key) {
                return '<option value="' + key + '"' + (ui.botPriority === key ? ' selected' : '') + '>' + escapeHtml(PRIORITIES[key]) + '</option>';
            }).join('') + '</select></div></div>';

        if (!list.length) {
            html += '<section class="card">' + (state.tasks.length
                ? emptyState('search', 'لا نتائج بهذه الفلاتر', 'جرّب حالة أو أولوية أخرى، أو امسح البحث.', 'إظهار الكل', 'clear-bot-filters')
                : emptyState('bot', 'لا مهام بعد', 'أضف أول فكرة تطوير أو خطأ يصادفك في البوت.', 'إضافة مهمة', 'new-task')) + '</section>';
        } else {
            html += '<section class="card"><div class="card__head"><div><h2 class="card__title">' + list.length + ' ' +
                plural(list.length, 'مهمة', 'مهمتان', 'مهام') + '</h2><div class="card__sub">اسحب من المقبض لإعادة الترتيب</div></div></div>' +
                '<div class="task-list">' + list.map(taskCard).join('') + '</div></section>';
        }
        return html;
    }

    function filteredVideos() {
        var query = ui.search.trim().toLowerCase();
        return state.videos.filter(function (video) {
            if (ui.videoStatus !== 'all' && video.status !== ui.videoStatus) return false;
            if (!query) return true;
            return (video.title + ' ' + video.idea + ' ' + video.caption + ' ' + video.hashtags).toLowerCase().indexOf(query) >= 0;
        });
    }

    function captionBlock(video) {
        var text = video.caption || 'لا كابشن محفوظ لهذا الفيديو بعد.';
        return '<div class="caption-box">' + escapeHtml(text) + '</div>' +
            (video.hashtags ? '<div class="caption-tags">' + video.hashtags.split(/\s+/).filter(Boolean).map(function (tag) {
                return '<span class="tag">' + escapeHtml(tag) + '</span>';
            }).join('') + '</div>' : '');
    }

    function videoRow(video) {
        var captionReady = Boolean(video.caption);
        return '<tr>' +
            '<td><div class="cell-title">' + escapeHtml(video.title) + '</div>' +
            (video.idea ? '<div class="cell-sub">' + escapeHtml(video.idea) + '</div>' : '') +
            '<details class="video-caption"><summary>عرض الكابشن</summary>' + captionBlock(video) + '</details></td>' +
            '<td data-label="المنصة"><span class="badge badge--plain badge--todo">' + escapeHtml(video.platform) + '</span></td>' +
            '<td data-label="النشر"><span class="num">' + escapeHtml(formatDay(video.publishDate)) + '</span></td>' +
            '<td data-label="الحالة">' + statusBadge(video.status, VIDEO_STATUS) + '</td>' +
            '<td data-label="آخر تعديل"><span class="cell-sub">' + escapeHtml(relativeTime(video.updatedAt)) + '</span></td>' +
            '<td class="cell-actions">' +
            '<button class="icon-btn" type="button" data-action="copy-caption" data-id="' + escapeHtml(video.id) + '" aria-label="نسخ الكابشن" title="نسخ الكابشن"' + (captionReady ? '' : ' disabled') + '>' + icon('copy', 'icon icon--sm') + '</button>' +
            '<button class="icon-btn" type="button" data-action="copy-caption-tags" data-id="' + escapeHtml(video.id) + '" aria-label="نسخ الكابشن والهاشتاجات" title="نسخ الكابشن والهاشتاجات"' + (captionReady ? '' : ' disabled') + '>' + icon('spark', 'icon icon--sm') + '</button>' +
            '<button class="icon-btn" type="button" data-action="edit-video" data-id="' + escapeHtml(video.id) + '" aria-label="تعديل الفيديو" title="تعديل">' + icon('edit', 'icon icon--sm') + '</button>' +
            '<button class="icon-btn task-card__del" type="button" data-action="delete-video" data-id="' + escapeHtml(video.id) + '" aria-label="حذف الفيديو" title="حذف">' + icon('trash', 'icon icon--sm') + '</button>' +
            '</td></tr>';
    }

    var VIDEO_EV = { idea: '', preparing: 'ev--info', ready: '', published: 'ev--gold' };

    function calendarHTML() {
        var cursor = ui.calendar;
        var year = cursor.getFullYear();
        var month = cursor.getMonth();
        var first = new Date(year, month, 1);
        var offset = first.getDay();
        var start = new Date(year, month, 1 - offset);
        var todayKey = todayISO();
        var byDay = {};
        state.videos.forEach(function (video) {
            if (!video.publishDate) return;
            if (!byDay[video.publishDate]) byDay[video.publishDate] = [];
            byDay[video.publishDate].push(video);
        });
        var cells = '';
        for (var index = 0; index < 42; index += 1) {
            var date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + index);
            var key = isoDay(date);
            var outside = date.getMonth() !== month;
            var items = byDay[key] || [];
            cells += '<div class="cal__day' + (outside ? ' is-out' : '') + (key === todayKey ? ' is-today' : '') + (date.getDay() === 5 ? ' is-fri' : '') + '">' +
                '<span class="cal__num">' + date.getDate() + '</span>' +
                items.slice(0, 3).map(function (video) {
                    return '<button class="ev ' + (VIDEO_EV[video.status] || '') + '" type="button" data-action="edit-video" data-id="' + escapeHtml(video.id) + '" title="' + escapeHtml(video.title) + '">' + escapeHtml(video.title) + '</button>';
                }).join('') +
                (items.length > 3 ? '<span class="cal__more">+' + (items.length - 3) + '</span>' : '') +
                '</div>';
        }
        var weekdays = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
        var monthCount = state.videos.filter(function (video) {
            return video.publishDate && video.publishDate.indexOf(year + '-' + String(month + 1).padStart(2, '0')) === 0;
        }).length;
        return '<section class="card"><div class="cal"><div class="cal__head">' +
            '<span class="cal__month">' + escapeHtml(monthFmt.format(cursor)) + '</span>' +
            '<span class="badge badge--plain badge--gold">' + monthCount + ' ' + plural(monthCount, 'فيديو', 'فيديوهان', 'فيديوهات') + ' هذا الشهر</span>' +
            '<div class="cal__nav">' +
            '<button class="icon-btn" type="button" data-action="cal-prev" aria-label="الشهر السابق">' + icon('chevron-right', 'icon') + '</button>' +
            '<button class="btn btn--outline btn--sm" type="button" data-action="cal-today">اليوم</button>' +
            '<button class="icon-btn" type="button" data-action="cal-next" aria-label="الشهر التالي">' + icon('chevron-left', 'icon') + '</button>' +
            '</div></div><div class="cal__dow">' + weekdays.map(function (day) {
                return '<span>' + day + '</span>';
            }).join('') + '</div><div class="cal__grid">' + cells + '</div></div></section>';
    }

    function viewVideos() {
        var counts = { all: state.videos.length, idea: 0, preparing: 0, ready: 0, published: 0 };
        state.videos.forEach(function (video) {
            counts[video.status] = (counts[video.status] || 0) + 1;
        });
        var list = filteredVideos();
        var chips = [['all', 'الكل'], ['idea', 'فكرة'], ['preparing', 'تحضير'], ['ready', 'جاهز'], ['published', 'منشور']].map(function (pair) {
            return '<button class="chip' + (ui.videoStatus === pair[0] ? ' chip--active' : '') + '" type="button" data-action="video-status" data-value="' + pair[0] + '">' +
                pair[1] + ' <span class="badge badge--plain badge--todo">' + (counts[pair[0]] || 0) + '</span></button>';
        }).join('');

        var html = pageHead('الفيديوهات والكابشنات', 'خطّط النشر، واحفظ الكابشن والهاشتاجات، وانسخها بضغطة واحدة.',
            '<button class="btn btn--primary" type="button" data-action="new-video">' + icon('plus', 'icon icon--sm') + 'فيديو جديد</button>');

        html += '<div class="toolbar"><div class="chips">' + chips + '</div><span class="spacer"></span>' +
            '<div class="segmented" role="group" aria-label="طريقة العرض">' +
            '<button type="button" role="tab" aria-selected="' + (ui.videoLayout === 'table') + '" data-action="video-layout" data-value="table">جدول</button>' +
            '<button type="button" role="tab" aria-selected="' + (ui.videoLayout === 'calendar') + '" data-action="video-layout" data-value="calendar">تقويم</button>' +
            '</div></div>';

        if (ui.videoLayout === 'calendar') {
            html += calendarHTML();
        } else if (!list.length) {
            html += '<section class="card">' + (state.videos.length
                ? emptyState('search', 'لا نتائج بهذه الفلاتر', 'جرّب حالة أخرى أو امسح البحث.', 'إظهار الكل', 'clear-video-filters')
                : emptyState('video', 'لا فيديوهات بعد', 'أضف فيديو مع كابشن وهاشتاجات ليظهر هنا جاهزًا للنسخ.', 'إضافة فيديو', 'new-video')) + '</section>';
        } else {
            html += '<section class="card"><div class="card__head"><div><h2 class="card__title">' + list.length + ' ' +
                plural(list.length, 'فيديو', 'فيديوهان', 'فيديوهات') + '</h2><div class="card__sub">انسخ الكابشن أو الكابشن مع الهاشتاجات من زر واحد</div></div></div>' +
                '<div class="table-wrap"><table class="table table--cards"><thead><tr><th>الفيديو</th><th>المنصة</th><th>النشر</th><th>الحالة</th><th>آخر تعديل</th><th><span class="sr-only">إجراءات</span></th></tr></thead>' +
                '<tbody>' + list.map(videoRow).join('') + '</tbody></table></div></section>';
        }
        return html;
    }

    function viewActivity() {
        var html = pageHead('سجل النشاط', 'كل ما تم إضافته أو تعديله أو حذفه على هذا الجهاز.',
            '<button class="btn btn--ghost" type="button" data-action="clear-activity">' + icon('trash', 'icon icon--sm') + 'تفريغ السجل</button>');
        if (!state.activity.length) {
            return html + '<section class="card">' + emptyState('clock', 'السجل فارغ', 'ستجد هنا كل إضافة أو تعديل تقوم به.') + '</section>';
        }
        html += '<section class="card"><div class="card__body"><div class="up">' + state.activity.map(function (item, index) {
            return upItem(timeFmt.format(new Date(item.at)), item.text, relativeTime(item.at) + ' · ' + dateFmt.format(new Date(item.at)), index === 0 ? '' : 'info');
        }).join('') + '</div></div></section>';
        return html;
    }

    function viewSearch() {
        var query = ui.search.trim().toLowerCase();
        var tasks = state.tasks.filter(function (task) {
            return (task.title + ' ' + task.details).toLowerCase().indexOf(query) >= 0;
        });
        var videos = state.videos.filter(function (video) {
            return (video.title + ' ' + video.idea + ' ' + video.caption + ' ' + video.hashtags).toLowerCase().indexOf(query) >= 0;
        });
        var html = pageHead('نتائج البحث', 'بحثنا في المهام والفيديوهات والكابشنات عن: ' + ui.search);
        html += '<div class="search-summary">' + tasks.length + ' ' + plural(tasks.length, 'مهمة', 'مهمتان', 'مهام') + ' و' +
            videos.length + ' ' + plural(videos.length, 'فيديو', 'فيديوهان', 'فيديوهات') + '</div>';
        if (!tasks.length && !videos.length) {
            return html + '<section class="card">' + emptyState('search', 'لا نتائج', 'جرّب كلمة أقصر أو مختلفة.') + '</section>';
        }
        if (tasks.length) {
            html += '<section class="card"><div class="card__head"><div><h2 class="card__title">المهام</h2></div></div>' +
                '<div class="task-list">' + tasks.map(taskCard).join('') + '</div></section>';
        }
        if (videos.length) {
            html += '<section class="card"><div class="card__head"><div><h2 class="card__title">الفيديوهات</h2></div></div>' +
                '<div class="table-wrap"><table class="table table--cards"><thead><tr><th>الفيديو</th><th>المنصة</th><th>النشر</th><th>الحالة</th><th>آخر تعديل</th><th><span class="sr-only">إجراءات</span></th></tr></thead><tbody>' +
                videos.map(videoRow).join('') + '</tbody></table></div></section>';
        }
        return html;
    }

    /* ===== الحوارات ===== */
    function openDialog(dialog) {
        if (!dialog) return;
        if (typeof dialog.showModal === 'function') {
            if (!dialog.open) dialog.showModal();
        } else {
            dialog.setAttribute('open', '');
        }
    }

    function closeDialog(dialog) {
        if (!dialog) return;
        if (typeof dialog.close === 'function' && dialog.open) dialog.close();
        else dialog.removeAttribute('open');
    }

    function openTaskDialog(task) {
        ui.editingTask = task || null;
        var dialog = $('#task-dialog');
        $('#task-dialog-title').textContent = task ? 'تعديل المهمة' : 'مهمة جديدة';
        $('#task-submit').textContent = task ? 'حفظ التعديلات' : 'إضافة المهمة';
        $('#task-title').value = task ? task.title : '';
        $('#task-type').value = task ? task.type : 'idea';
        $('#task-priority').value = task ? task.priority : 'med';
        $('#task-status').value = task ? task.status : 'new';
        $('#task-details').value = task ? task.details : '';
        hideError('task-error');
        openDialog(dialog);
        window.setTimeout(function () {
            $('#task-title').focus();
        }, 30);
    }

    function openVideoDialog(video) {
        ui.editingVideo = video || null;
        var dialog = $('#video-dialog');
        $('#video-dialog-title').textContent = video ? 'تعديل الفيديو' : 'فيديو جديد';
        $('#video-submit').textContent = video ? 'حفظ التعديلات' : 'إضافة الفيديو';
        var platformSelect = $('#video-platform');
        platformSelect.innerHTML = S.PLATFORMS.map(function (platform) {
            return '<option value="' + escapeHtml(platform) + '">' + escapeHtml(platform) + '</option>';
        }).join('');
        $('#video-title').value = video ? video.title : '';
        $('#video-topic').value = video ? video.idea : '';
        platformSelect.value = video ? video.platform : 'تيليجرام';
        $('#video-date').value = video ? video.publishDate : '';
        $('#video-status').value = video ? video.status : 'idea';
        $('#video-caption').value = video ? video.caption : '';
        $('#video-hashtags').value = video ? video.hashtags : '';
        hideError('video-error');
        openDialog(dialog);
        window.setTimeout(function () {
            $('#video-title').focus();
        }, 30);
    }

    function showError(id, message) {
        var box = $('#' + id);
        if (!box) return;
        box.textContent = message;
        box.hidden = false;
    }

    function hideError(id) {
        var box = $('#' + id);
        if (!box) return;
        box.hidden = true;
        box.textContent = '';
    }

    function askConfirm(message, onConfirm) {
        ui.confirm = onConfirm;
        $('#confirm-text').textContent = message;
        openDialog($('#confirm-dialog'));
    }

    var cancelPending = null;

    function confirmPromise(message) {
        return new Promise(function (resolve) {
            var settled = false;
            cancelPending = function () {
                if (settled) return;
                settled = true;
                resolve(false);
            };
            askConfirm(message, function () {
                if (settled) return;
                settled = true;
                cancelPending = null;
                resolve(true);
            });
        });
    }

    /* ===== واجهة الوحدات الخارجية (mount(container, api)) ===== */
    var hostElements = {};
    var mountedModules = {};

    function apiForModules() {
        return {
            getState: function () {
                return state;
            },
            setState: function (updater) {
                var next = typeof updater === 'function' ? updater(state) : updater;
                if (next && typeof next === 'object') state = next;
                persist();
                render();
            },
            toast: function (message, type) {
                toast(message, type);
            },
            confirm: function (message) {
                return confirmPromise(message);
            }
        };
    }

    function moduleHost(name) {
        if (!hostElements[name]) {
            var host = document.createElement('div');
            host.className = 'module-host';
            host.setAttribute('data-module', name);
            hostElements[name] = host;
        }
        return hostElements[name];
    }

    function mountModules() {
        if (mountedModules.__requested) return;
        mountedModules.__requested = true;
        var names = Array.isArray(window.ATHAR_MODULES) ? window.ATHAR_MODULES : [];
        names.forEach(function (name) {
            if (mountedModules[name]) return;
            import('./' + name + '.js').then(function (mod) {
                if (!mod || typeof mod.mount !== 'function' || mountedModules[name]) return;
                mountedModules[name] = mod;
                var host = moduleHost(name);
                var view = $('#view');
                if (view) view.appendChild(host);
                try {
                    mod.mount(host, apiForModules());
                } catch (error) {
                    toast('تعذّر تشغيل وحدة ' + name + '.', 'error');
                }
            }).catch(function () {
                /* الوحدة غير متوفرة: نكمل بدونها */
            });
        });
    }

    /* ===== عمليات البيانات ===== */
    function findTask(id) {
        return state.tasks.filter(function (task) {
            return task.id === id;
        })[0] || null;
    }

    function findVideo(id) {
        return state.videos.filter(function (video) {
            return video.id === id;
        })[0] || null;
    }

    function saveTask(event) {
        event.preventDefault();
        var title = $('#task-title').value.trim();
        if (!title) {
            showError('task-error', 'اكتب عنوانًا للمهمة قبل الحفظ.');
            $('#task-title').classList.add('is-invalid');
            $('#task-title').focus();
            return;
        }
        if (title.length > 200) {
            showError('task-error', 'العنوان أطول من ٢٠٠ حرف.');
            return;
        }
        $('#task-title').classList.remove('is-invalid');
        hideError('task-error');
        var payload = {
            title: title,
            type: $('#task-type').value,
            priority: $('#task-priority').value,
            status: $('#task-status').value,
            details: $('#task-details').value.trim().slice(0, 4000),
            updatedAt: S.nowISO()
        };
        if (ui.editingTask) {
            var task = findTask(ui.editingTask.id);
            if (task) {
                Object.keys(payload).forEach(function (key) {
                    task[key] = payload[key];
                });
                log('تعديل المهمة: ' + title);
            }
            persist('تم حفظ التعديلات.');
        } else {
            state.tasks.unshift({
                id: S.uid('task'),
                title: payload.title,
                type: payload.type,
                priority: payload.priority,
                status: payload.status,
                details: payload.details,
                createdAt: S.nowISO(),
                updatedAt: S.nowISO()
            });
            log('إضافة مهمة: ' + title);
            persist('أُضيفت المهمة.');
        }
        closeDialog($('#task-dialog'));
        ui.editingTask = null;
        render();
    }

    function saveVideo(event) {
        event.preventDefault();
        var title = $('#video-title').value.trim();
        if (!title) {
            showError('video-error', 'اكتب عنوانًا للفيديو قبل الحفظ.');
            $('#video-title').classList.add('is-invalid');
            $('#video-title').focus();
            return;
        }
        $('#video-title').classList.remove('is-invalid');
        hideError('video-error');
        var payload = {
            title: title,
            idea: $('#video-topic').value.trim().slice(0, 300),
            platform: $('#video-platform').value,
            publishDate: $('#video-date').value || '',
            status: $('#video-status').value,
            caption: $('#video-caption').value.trim().slice(0, 4000),
            hashtags: $('#video-hashtags').value.trim().slice(0, 300),
            updatedAt: S.nowISO()
        };
        if (ui.editingVideo) {
            var video = findVideo(ui.editingVideo.id);
            if (video) {
                Object.keys(payload).forEach(function (key) {
                    video[key] = payload[key];
                });
                log('تعديل الفيديو: ' + title);
            }
            persist('تم حفظ التعديلات.');
        } else {
            state.videos.unshift({
                id: S.uid('video'),
                title: payload.title,
                idea: payload.idea,
                platform: payload.platform,
                publishDate: payload.publishDate,
                status: payload.status,
                caption: payload.caption,
                hashtags: payload.hashtags,
                createdAt: S.nowISO(),
                updatedAt: S.nowISO()
            });
            log('إضافة فيديو: ' + title);
            persist('أُضيف الفيديو.');
        }
        closeDialog($('#video-dialog'));
        ui.editingVideo = null;
        render();
    }

    function copyText(value) {
        if (navigator.clipboard && window.isSecureContext) {
            return navigator.clipboard.writeText(value).catch(function () {
                return legacyCopy(value);
            });
        }
        return legacyCopy(value);
    }

    function legacyCopy(value) {
        return new Promise(function (resolve, reject) {
            var area = document.createElement('textarea');
            area.value = value;
            area.setAttribute('readonly', '');
            area.style.position = 'fixed';
            area.style.top = '-1000px';
            area.style.opacity = '0';
            document.body.appendChild(area);
            area.select();
            area.setSelectionRange(0, area.value.length);
            var ok = false;
            try {
                ok = document.execCommand('copy');
            } catch (error) {
                ok = false;
            }
            area.remove();
            if (ok) resolve();
            else reject(new Error('copy-failed'));
        });
    }

    function copyCaption(id, withTags) {
        var video = findVideo(id);
        if (!video) return;
        var body = video.caption || '';
        if (!body) {
            toast('لا يوجد كابشن محفوظ لهذا الفيديو.', 'warn');
            return;
        }
        var value = withTags && video.hashtags ? body + '\n\n' + video.hashtags : body;
        copyText(value).then(function () {
            toast(withTags ? 'تم نسخ الكابشن والهاشتاجات.' : 'تم نسخ الكابشن.');
        }, function () {
            toast('تعذّر النسخ. حدّد النص وانسخه يدويًا.', 'error');
        });
    }

    function exportData() {
        try {
            var payload = S.exportPayload(state);
            var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
            var url = URL.createObjectURL(blob);
            var link = document.createElement('a');
            link.href = url;
            link.download = 'athar-dashboard-' + todayISO() + '.json';
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.setTimeout(function () {
                URL.revokeObjectURL(url);
            }, 1000);
            log('تصدير نسخة احتياطية.');
            persist();
            toast('تم تصدير نسخة احتياطية.');
        } catch (error) {
            toast('تعذّر إنشاء ملف التصدير.', 'error');
        }
    }

    function importData(file) {
        S.readImportFile(file).then(function (incoming) {
            askConfirm('سيتم استبدال كل البيانات الحالية ببيانات الملف: ' + incoming.tasks.length + ' مهمة و' + incoming.videos.length + ' فيديو. هل تريد المتابعة؟', function () {
                state.tasks = incoming.tasks;
                state.videos = incoming.videos;
                state.activity = incoming.activity.length ? incoming.activity : state.activity;
                log('استيراد نسخة: ' + incoming.tasks.length + ' مهمة و' + incoming.videos.length + ' فيديو.');
                persist('تم استيراد البيانات.');
                render();
            });
        }).catch(function (error) {
            toast(error && error.message ? error.message : 'تعذّر قراءة الملف.', 'error');
        });
    }

    /* ===== الأحداث ===== */
    function handleAction(action, target) {
        var id = target.getAttribute('data-id');
        var value = target.getAttribute('data-value');
        switch (action) {
            case 'toggle-menu':
                if ($('#sidebar').classList.contains('is-open')) closeMenu();
                else openMenu();
                break;
            case 'close-menu':
                closeMenu();
                break;
            case 'toggle-theme':
                applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
                break;
            case 'new':
                if (ui.view === 'videos') openVideoDialog(null);
                else openTaskDialog(null);
                break;
            case 'new-task':
                openTaskDialog(null);
                break;
            case 'new-video':
                openVideoDialog(null);
                break;
            case 'go':
                setView(target.getAttribute('data-view'), { focusView: true });
                break;
            case 'close-dialog':
                closeDialog(target.closest('dialog'));
                break;
            case 'edit-task':
                openTaskDialog(findTask(id));
                break;
            case 'delete-task': {
                var task = findTask(id);
                if (!task) break;
                askConfirm('حذف المهمة «' + task.title + '»؟ لا يمكن التراجع.', function () {
                    state.tasks = state.tasks.filter(function (item) {
                        return item.id !== id;
                    });
                    log('حذف مهمة: ' + task.title);
                    persist('حُذفت المهمة.');
                    render();
                });
                break;
            }
            case 'toggle-task': {
                var item = findTask(id);
                if (!item) break;
                item.status = item.status === 'done' ? 'doing' : 'done';
                item.updatedAt = S.nowISO();
                log((item.status === 'done' ? 'إكمال مهمة: ' : 'إرجاع مهمة للعمل: ') + item.title);
                persist(item.status === 'done' ? 'تم تعليم المهمة كمكتملة.' : 'أُرجعت المهمة إلى قيد العمل.');
                render();
                break;
            }
            case 'edit-video':
                openVideoDialog(findVideo(id));
                break;
            case 'delete-video': {
                var video = findVideo(id);
                if (!video) break;
                askConfirm('حذف الفيديو «' + video.title + '»؟ لا يمكن التراجع.', function () {
                    state.videos = state.videos.filter(function (entry) {
                        return entry.id !== id;
                    });
                    log('حذف فيديو: ' + video.title);
                    persist('حُذف الفيديو.');
                    render();
                });
                break;
            }
            case 'copy-caption':
                copyCaption(id, false);
                break;
            case 'copy-caption-tags':
                copyCaption(id, true);
                break;
            case 'bot-status':
                ui.botStatus = value;
                render();
                break;
            case 'video-status':
                ui.videoStatus = value;
                render();
                break;
            case 'video-layout':
                ui.videoLayout = value;
                render();
                break;
            case 'clear-bot-filters':
                ui.botStatus = 'all';
                ui.botPriority = 'all';
                ui.search = '';
                render();
                break;
            case 'clear-video-filters':
                ui.videoStatus = 'all';
                ui.search = '';
                render();
                break;
            case 'cal-prev':
                ui.calendar = new Date(ui.calendar.getFullYear(), ui.calendar.getMonth() - 1, 1);
                render();
                break;
            case 'cal-next':
                ui.calendar = new Date(ui.calendar.getFullYear(), ui.calendar.getMonth() + 1, 1);
                render();
                break;
            case 'cal-today':
                ui.calendar = startOfMonth(new Date());
                render();
                break;
            case 'export':
                exportData();
                break;
            case 'import':
                $('#import-input').click();
                break;
            case 'clear-activity':
                askConfirm('تفريغ سجل النشاط بالكامل؟', function () {
                    state.activity = [];
                    persist('تم تفريغ السجل.');
                    render();
                });
                break;
            default:
                break;
        }
    }

    function onDocumentClick(event) {
        var target = event.target.closest('[data-action]');
        if (target) {
            var action = target.getAttribute('data-action');
            if (action === 'bot-priority' || action === 'video-priority') return;
            if (target.tagName === 'A' && target.getAttribute('href')) {
                event.preventDefault();
            }
            handleAction(action, target);
            return;
        }
        var navLink = event.target.closest('.nav-item');
        if (navLink) {
            event.preventDefault();
            setView(navLink.getAttribute('data-view'), { focusView: true });
        }
    }

    function onFilterChange(event) {
        var target = event.target;
        if (target.matches('[data-action="bot-priority"]')) {
            ui.botPriority = target.value;
            render();
        }
    }

    function onSearchInput(event) {
        var value = event.target.value;
        ui.search = value;
        var query = value.trim();
        if (query && ui.view !== 'search') {
            ui.view = 'search';
            window.history.replaceState(null, '', '#/search');
            $$('#nav .nav-item').forEach(function (link) {
                link.classList.remove('is-active');
                link.removeAttribute('aria-current');
            });
        } else if (!query && ui.view === 'search') {
            setView('home');
            return;
        }
        render();
    }

    function onKeydown(event) {
        var tag = (event.target.tagName || '').toLowerCase();
        var typing = tag === 'input' || tag === 'textarea' || tag === 'select' || event.target.isContentEditable;
        if (event.key === 'Escape') {
            closeMenu();
            return;
        }
        if (typing) return;
        if (event.key === '/') {
            event.preventDefault();
            var search = $('#global-search');
            if (search) search.focus();
            return;
        }
        if (event.key === 'n' || event.key === 'N' || event.key === 'ن') {
            event.preventDefault();
            if (ui.view === 'videos') openVideoDialog(null);
            else openTaskDialog(null);
            return;
        }
        if (event.key === 't' || event.key === 'T' || event.key === 'ت') {
            event.preventDefault();
            applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
        }
    }

    /* ===== السحب والترتيب ===== */
    function initDragAndDrop() {
        var view = $('#view');
        view.addEventListener('dragstart', function (event) {
            var card = event.target.closest('[data-task-id]');
            if (!card) return;
            ui.dragId = card.getAttribute('data-task-id');
            card.classList.add('is-dragging');
            if (event.dataTransfer) {
                event.dataTransfer.effectAllowed = 'move';
                try {
                    event.dataTransfer.setData('text/plain', ui.dragId);
                } catch (error) {
                    /* بعض المتصفحات تمنع setData في السحب. */
                }
            }
        });
        view.addEventListener('dragend', function () {
            ui.dragId = null;
            $$('.task-card').forEach(function (card) {
                card.classList.remove('is-dragging', 'is-over');
            });
        });
        view.addEventListener('dragover', function (event) {
            var card = event.target.closest('[data-task-id]');
            if (!card || !ui.dragId) return;
            event.preventDefault();
            if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
            $$('.task-card').forEach(function (item) {
                item.classList.toggle('is-over', item === card);
            });
        });
        view.addEventListener('drop', function (event) {
            var card = event.target.closest('[data-task-id]');
            if (!card || !ui.dragId) return;
            event.preventDefault();
            var draggedId = ui.dragId;
            var targetId = card.getAttribute('data-task-id');
            if (draggedId === targetId) return;
            var from = state.tasks.findIndex(function (task) {
                return task.id === draggedId;
            });
            var to = state.tasks.findIndex(function (task) {
                return task.id === targetId;
            });
            if (from < 0 || to < 0) return;
            var moved = state.tasks.splice(from, 1)[0];
            state.tasks.splice(to, 0, moved);
            ui.dragId = null;
            log('إعادة ترتيب المهام.');
            persist('تم تحديث الترتيب.');
            render();
        });
    }

    /* ===== التشغيل ===== */
    function init() {
        var loaded = S.load();
        state = loaded.state;
        applyTheme(S.loadTheme());
        if (loaded.fresh) S.save(state);

        $('#task-form').addEventListener('submit', saveTask);
        $('#video-form').addEventListener('submit', saveVideo);
        $('#confirm-ok').addEventListener('click', function () {
            var action = ui.confirm;
            ui.confirm = null;
            closeDialog($('#confirm-dialog'));
            if (typeof action === 'function') action();
        });
        $('#confirm-dialog').addEventListener('close', function () {
            ui.confirm = null;
            if (cancelPending) {
                var resolveCancel = cancelPending;
                cancelPending = null;
                resolveCancel();
            }
        });
        $('#import-input').addEventListener('change', function (event) {
            var file = event.target.files && event.target.files[0];
            event.target.value = '';
            if (file) importData(file);
        });
        $('#global-search').addEventListener('input', onSearchInput);
        document.addEventListener('click', onDocumentClick);
        document.addEventListener('change', onFilterChange);
        document.addEventListener('keydown', onKeydown);
        window.addEventListener('hashchange', function () {
            var view = viewFromHash();
            if (view !== ui.view) setView(view);
        });
        initDragAndDrop();

        window.AtharApi = apiForModules();
        setView(viewFromHash(), { focusView: false });
        mountModules();
        if (loaded.recovered) {
            toast('تعذّرت قراءة البيانات المحفوظة، وبدأنا بلوحة جديدة. النسخة القديمة محفوظة في المتصفح.', 'warn');
        }
        if (S.isMemoryOnly()) {
            renderStorageState(false);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
