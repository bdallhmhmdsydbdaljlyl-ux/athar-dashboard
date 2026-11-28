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

    function connected() { return Boolean(window.AtharRemote && window.AtharRemote.configured()); }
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

    var ICON_ALIAS = {
        chart: 'chart', activity: 'pulse', grip: 'drag', upload: 'upload', next: 'chevron-start', prev: 'chevron-start',
        spark: 'sparkle', alert: 'bug', edit: 'pencil', 'check-circle': 'check', more: 'more', tag: 'tag'
    };

    function icon(name, extraClass) {
        var id = ICON_ALIAS[name] || name;
        return '<svg class="' + (extraClass || 'icon') + '" aria-hidden="true"><use href="#i-' + id + '"></use></svg>';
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
        if (diff < 3600) return 'قبل ' + plural(Math.round(diff / 60), 'دقيقة', 'دقيقتين', 'دقائق');
        if (diff < 86400) return 'قبل ' + plural(Math.round(diff / 3600), 'ساعة', 'ساعتين', 'ساعات');
        if (diff < 172800) return 'أمس ' + timeFmt.format(then);
        return dateFmt.format(then);
    }

    function statusBadge(status, map) {
        var tone = { new: 'new', doing: 'doing', done: 'done', postponed: 'later', idea: 'later', preparing: 'doing', ready: 'brand', scheduled: 'brand', publishing: 'doing', published: 'done', failed: 'high' }[status] || 'later';
        return '<span class="chip chip--' + tone + '"><span class="chip__dot"></span>' + escapeHtml(map[status] || status) + '</span>';
    }

    function priorityBadge(priority) {
        var tone = { high: 'high', med: 'med', low: 'low' }[priority] || 'low';
        return '<span class="chip chip--' + tone + '">' + escapeHtml(PRIORITIES[priority] || priority) + '</span>';
    }

    function typeBadge(type) {
        return '<span class="chip">' + escapeHtml(TASK_TYPES[type] || type) + '</span>';
    }

    function plural(count, one, two, many) {
        if (count === 1) return one;
        if (count === 2) return two;
        if (count >= 3 && count <= 10) return count + ' ' + many;
        return count + ' ' + one;
    }

    /* ===== تنبيهات ===== */
    function toast(message, kind) {
        var box = $('#toasts');
        if (!box) return;
        var tone = kind === 'error' ? 'err' : kind === 'warn' ? 'gold' : 'ok';
        var node = document.createElement('div');
        node.className = 'toast toast--' + tone;
        node.setAttribute('role', tone === 'err' ? 'alert' : 'status');
        node.innerHTML = icon(tone === 'err' ? 'close' : 'check', 'icon icon--sm') + '<span></span>';
        node.querySelector('span').textContent = message;
        box.innerHTML = '';
        box.appendChild(node);
        window.setTimeout(function () {
            if (node.parentNode) node.remove();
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
        if (message) {
            /* في الوضع المتصل: رسالة النجاح بعد ما الكتابة في قاعدة البيانات تنجح، مش قبلها. */
            var pending = S.pending;
            S.pending = null;
            if (pending && typeof pending.then === 'function') {
                pending.then(function (done) { if (done !== false) toast(message); });
            } else {
                toast(message);
            }
        }
    }

    function renderStorageState(ok) {
        var box = $('#storage-state');
        if (!box) return;
        var available = ok !== false && !S.isMemoryOnly();
        box.classList.toggle('is-warn', !available);
        box.innerHTML = icon(available ? 'check' : 'alert') +
            '<span>' + (available ? (connected() ? 'متزامن مع قاعدة البيانات' : 'يُحفظ على هذا الجهاز تلقائيًا') : 'التخزين غير متاح: البيانات تُفقد عند الإغلاق') + '</span>';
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
        $$('#nav .nav__item, #bottomNav [data-view]').forEach(function (link) {
            var active = link.getAttribute('data-view') === view;
            link.classList.toggle('is-active', active);
            if (active) link.setAttribute('aria-current', 'page');
            else link.removeAttribute('aria-current');
        });
        closeMenu();
        var tabsBar = document.querySelector('.bot-tabs');
        var keep = !!(tabsBar && ['schedule','mosques','recitations','reminders','automessages'].indexOf(view) >= 0);
        var tabTop = keep ? tabsBar.getBoundingClientRect().top : 0;
        var tabLeft = keep ? tabsBar.scrollLeft : 0;
        var prevMain = $('#view');
        var prevH = keep && prevMain ? prevMain.offsetHeight : 0;
        render(options);
        var main = $('#view');
        if (keep && main && prevH) { main.style.minHeight = prevH + 'px'; setTimeout(function () { main.style.minHeight = ''; }, 2500); }
        if (main && options && options.focusView) main.focus({ preventScroll: true });
        if (keep) {
            var nb = document.querySelector('.bot-tabs');
            if (nb) {
                nb.scrollLeft = tabLeft;
                var cur = nb.querySelector('[aria-current="page"]');
                if (cur) cur.scrollIntoView({ inline: 'center', block: 'nearest' });
                window.scrollTo({ top: window.scrollY + nb.getBoundingClientRect().top - tabTop, behavior: 'auto' });
            }
        } else window.scrollTo({ top: 0, behavior: 'auto' });
    }

    function viewFromHash() {
        var name = (window.location.hash || '').replace(/^#\/?/, '');
        return ['home', 'bot', 'videos', 'activity', 'data', 'search'].concat(Object.keys(window.AtharViews || {})).indexOf(name) >= 0 ? name : 'home';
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
        home: ['نظرة عامة', 'أهلًا بك، عبدالله'],
        bot: ['بوت أثر', 'مهام بوت أثر'],
        videos: ['الفيديوهات', 'الفيديوهات والكابشنات'],
        activity: ['سجل النشاط', 'سجل النشاط'],
        data: ['البيانات', 'النسخ الاحتياطي والبيانات'],
        search: ['نتائج البحث', 'نتائج البحث']
    };

    function render(options) {
        var view = $('#view');
        if (!view) return;
        var counts = stats();
        var navBot = $('#nav-count-bot');
        var navVideos = $('#nav-count-videos');
        if (navBot) navBot.textContent = counts.total;
        if (navVideos) navVideos.textContent = counts.videos;

        var meta = VIEW_META[ui.view] || (window.AtharViews && window.AtharViews[ui.view] && window.AtharViews[ui.view].meta) || VIEW_META.home;
        var titleEl = $('#topbar-title');
        var crumbEl = $('#topbar-crumb');
        if (titleEl) titleEl.textContent = meta[1];
        if (crumbEl) crumbEl.textContent = ui.view === 'search' && ui.search ? 'بحث: «' + ui.search + '»' : meta[0];

        var html = '';
        if (ui.view === 'home') html = viewHome(counts);
        else if (ui.view === 'bot') html = viewBot();
        else if (ui.view === 'videos') html = (window.AtharVideoPage && !window.AtharVideoPage.legacy) ? window.AtharVideoPage.render() : viewVideos();
        else if (ui.view === 'activity') html = viewActivity();
        else if (ui.view === 'data') html = viewData();
        else if (window.AtharViews && window.AtharViews[ui.view]) html = window.AtharViews[ui.view].render();
        else html = viewSearch();
        view.innerHTML = html;
        var heroEm = document.getElementById('hero-emblem');
        if (heroEm && window.AtharEmblem) window.AtharEmblem(heroEm);
        placeModules(view);
        if (window.AtharViews && window.AtharViews[ui.view] && window.AtharViews[ui.view].bind) window.AtharViews[ui.view].bind(view);
        if (ui.view === 'videos' && window.AtharVideoPage && !window.AtharVideoPage.legacy) window.AtharVideoPage.bind(view);
        renderStorageState(true);
        var search = $('#global-search');
        if (search && search.value !== ui.search) search.value = ui.search;
    }

    function heroHTML(counts) {
        var open = state.tasks.filter(function (task) {
            return task.status !== 'done';
        }).length;
        return '<section class="hero" aria-labelledby="heroTitle">' +
            '<div class="hero__plx" aria-hidden="true"><i></i><i></i><i></i><i></i></div>' +
            '<div class="hero__copy">' +
            '<span class="eyebrow">' + icon('sparkle', 'icon icon--sm') + 'لوحة التحكم</span>' +
            '<p class="wordmark wordmark--long" aria-hidden="true">أثر الشيخ محمد عبد الجليل</p>' +
            '<h2 class="hero__title" id="heroTitle">مهامك ومحتواك ومواعيدك في مكان واحد</h2>' +
            '<p class="hero__lede hide-sm">من فكرة تطوير في البوت إلى كابشن جاهز للنشر، كل شيء ' + (connected() ? 'محفوظ في قاعدة البيانات المشتركة مع البوت' : 'محفوظ على جهازك مع نسخة احتياطية تفتحها في أي وقت') + '.</p>' +
            '<div class="hero__actions">' +
            '<button class="btn3d" type="button" data-action="new-task">' + icon('plus', 'icon') + 'مهمة جديدة</button>' +
            '<button class="btn3d btn3d--gold" type="button" data-action="new-video">' + icon('video', 'icon') + 'جدولة فيديو</button>' +
            '<button class="btn btn--ghost hide-sm" type="button" data-action="export">' + icon('download', 'icon') + 'نسخة احتياطية</button>' +
            '</div>' +
            '<div class="hero__meta">' +
            '<div>' + icon('shield', 'icon icon--sm') + ' ' + (connected() ? 'البيانات متزامنة مع قاعدة بيانات البوت' : 'البيانات محفوظة على هذا الجهاز فقط') + '</div>' +
            '<div>' + icon('video', 'icon icon--sm') + ' <b>' + plural(counts.scheduled, 'فيديو مجدول', 'فيديوهان مجدولان', 'فيديوهات مجدولة') + '</b></div>' +
            '<div class="hide-sm">' + icon('tasks', 'icon icon--sm') + ' <b>' + plural(open, 'مهمة مفتوحة', 'مهمتان مفتوحتان', 'مهام مفتوحة') + '</b></div>' +
            '</div></div>' +
            '<div class="hero__art" aria-hidden="true"><div id="hero-emblem"></div></div></section>';
    }

    function statHTML(iconName, deltaText, deltaClass, label, value, barPercent, gold) {
        return '<article class="stat"><div class="stat__top">' +
            '<span class="stat__icon' + (gold ? ' stat__icon--gold' : '') + '">' + icon(iconName, 'icon icon--sm') + '</span>' +
            '<span class="spacer"></span>' +
            '<span class="delta ' + (deltaClass || 'delta--flat') + '">' + escapeHtml(deltaText) + '</span></div>' +
            '<p class="stat__label">' + escapeHtml(label) + '</p>' +
            '<p class="stat__value num">' + value + '</p>' +
            '<div class="stat__bar' + (gold ? ' stat__bar--gold' : '') + '"><span style="--v:' + barPercent + '%"></span></div></article>';
    }

    function emptyState(iconName, title, body, actionLabel, actionName) {
        return '<div class="empty"><span class="empty__art">' + icon(iconName, 'icon icon--lg') + '</span>' +
            '<p class="empty__title">' + escapeHtml(title) + '</p><p class="empty__text">' + escapeHtml(body) + '</p>' +
            (actionLabel ? '<button class="btn btn--gold btn--sm" type="button" data-action="' + actionName + '">' + icon('plus', 'icon') + escapeHtml(actionLabel) + '</button>' : '') +
            '</div>';
    }

    function taskRow(task) {
        var done = task.status === 'done';
        return '<li class="list__row' + (done ? ' is-done' : '') + '" data-task-id="' + escapeHtml(task.id) + '">' +
            '<button class="check' + (done ? ' is-checked' : '') + '" type="button" aria-pressed="' + done + '" aria-label="' + (done ? 'إلغاء تعليم المهمة كمكتملة' : 'تعليم المهمة كمكتملة') + '" data-action="toggle-task" data-id="' + escapeHtml(task.id) + '">' +
            icon('check', 'icon') + '</button>' +
            '<div class="list__body">' +
            '<p class="list__title">' + escapeHtml(task.title) +
            (task.details ? '<span class="task-details">' + escapeHtml(task.details) + '</span>' : '') + '</p>' +
            '<div class="list__meta">' + priorityBadge(task.priority) + statusBadge(task.status, TASK_STATUS) + typeBadge(task.type) +
            '<time>' + escapeHtml(relativeTime(task.updatedAt)) + '</time></div>' +
            '</div>' +
            '<div class="row__actions">' +
            '<button class="icon-btn icon-btn--ghost" type="button" data-action="edit-task" data-id="' + escapeHtml(task.id) + '" aria-label="تعديل المهمة">' + icon('pencil', 'icon icon--sm') + '</button>' +
            '<button class="icon-btn icon-btn--ghost" type="button" data-action="delete-task" data-id="' + escapeHtml(task.id) + '" aria-label="حذف المهمة">' + icon('trash', 'icon icon--sm') + '</button>' +
            '</div></li>';
    }

    function videoListRow(video) {
        var captionReady = Boolean(video.caption);
        return '<li class="list__row" style="grid-template-columns:minmax(0,1fr) auto">' +
            '<div class="list__body"><p class="list__title">' + escapeHtml(video.title) + '</p>' +
            '<div class="list__meta"><span class="chip chip--brand">' + escapeHtml(video.platform) + '</span>' +
            statusBadge(video.status, VIDEO_STATUS) +
            '<time>' + escapeHtml(formatDay(video.publishDate)) + '</time></div></div>' +
            '<button class="copy-btn" type="button" data-action="copy-caption-tags" data-id="' + escapeHtml(video.id) + '"' + (captionReady ? '' : ' disabled') + '>' +
            icon('copy', 'icon') + '<span>نسخ</span></button>' +
            '</li>';
    }

    function viewHome(counts) {
        var feed = state.activity.slice(0, 5);
        var next = upcomingVideos(3);
        var openTasks = state.tasks.filter(function (task) {
            return task.status !== 'done';
        }).sort(function (a, b) {
            var rank = { high: 0, med: 1, low: 2 };
            return (rank[a.priority] || 1) - (rank[b.priority] || 1);
        }).slice(0, 6);

        var html = heroHTML(counts);

        html += '<section class="grid grid--stats" aria-label="إحصائيات سريعة">' +
            statHTML('tasks', 'كل المهام', 'delta--flat', 'المهام', counts.total, counts.total ? 100 : 0, false) +
            statHTML('check', counts.percent + '%', 'delta--up', 'مكتملة', counts.done, counts.percent, false) +
            statHTML('clock', 'جارية الآن', 'delta--flat', 'قيد التنفيذ', counts.doing, counts.total ? Math.round(counts.doing / counts.total * 100) : 0, true) +
            statHTML('calendar', 'بانتظار قرار', 'delta--down', 'مؤجلة', counts.postponed, counts.total ? Math.round(counts.postponed / counts.total * 100) : 0, true) +
            statHTML('video', counts.videos + ' في المكتبة', 'delta--up', 'فيديوهات مجدولة', counts.scheduled, counts.videos ? Math.round(counts.scheduled / counts.videos * 100) : 0, true) +
            '</section>';

        html += '<section class="grid grid--main">';

        html += '<article class="card"><div class="card__head"><h2 class="card__title">' + icon('bot', 'icon') +
            ' مهام بوت أثر <span class="card__sub">' + openTasks.length + ' مفتوحة</span></h2>' +
            '<div class="card__tools"><button class="btn btn--sm btn--primary" type="button" data-action="new-task">' + icon('plus', 'icon') + 'مهمة جديدة</button></div></div>' +
            '<div class="card__body card__body--flush">' +
            (openTasks.length ? '<ul class="list">' + openTasks.map(taskRow).join('') + '</ul>'
                : emptyState('check', 'كل المهام مكتملة', 'ما في مهام مفتوحة الآن. أضف فكرة جديدة لما تجهز.', 'إضافة مهمة', 'new-task')) +
            '</div>' +
            '<div class="card__foot"><span class="ring ring--sm" style="--p:' + counts.percent + '" aria-hidden="true"><span class="ring__value">' + counts.percent + '<small>%</small></span></span>' +
            '<span class="muted">تم إنجاز <b style="color:var(--text)">' + counts.done + '</b> من <b style="color:var(--text)">' + plural(counts.total, 'مهمة', 'مهمتين', 'مهام') + '</b></span>' +
            '<span class="spacer"></span>' +
            '<button class="btn btn--ghost btn--sm" type="button" data-action="go" data-view="bot">عرض الكل</button></div></article>';

        html += '<article class="card"><div class="card__head"><h2 class="card__title">' + icon('video', 'icon') + ' الفيديوهات القادمة</h2>' +
            '<div class="card__tools"><button class="btn btn--ghost btn--sm" type="button" data-action="go" data-view="videos">عرض الكل</button></div></div>' +
            '<div class="card__body card__body--flush">' +
            (next.length ? '<ul class="list">' + next.map(videoListRow).join('') + '</ul>'
                : emptyState('video', 'لا نشر مجدول', 'أضف فيديو بتاريخ نشر ليظهر هنا.', 'إضافة فيديو', 'new-video')) +
            '</div>' +
            '<div class="card__foot">' + icon('bell', 'icon icon--sm') +
            '<span class="muted">' + plural(counts.scheduled, 'فيديو مجدول', 'فيديوهان مجدولان', 'فيديوهات مجدولة') + '</span>' +
            '<span class="spacer"></span><button class="btn btn--sm btn--outline" type="button" data-action="new-video">إضافة فيديو</button></div></article>';

        html += '</section>';

        html += '<section class="grid grid--side">' +
            '<article class="card"><div class="card__head"><h2 class="card__title">' + icon('calendar', 'icon') + ' التقويم</h2>' +
            '<div class="card__tools">' +
            '<button class="icon-btn icon-btn--ghost" type="button" data-action="cal-prev" aria-label="الشهر السابق" style="transform:scaleX(-1)">' + icon('chevron-start', 'icon icon--sm') + '</button>' +
            '<button class="btn btn--outline btn--sm" type="button" data-action="cal-today">اليوم</button>' +
            '<button class="icon-btn icon-btn--ghost" type="button" data-action="cal-next" aria-label="الشهر التالي">' + icon('chevron-start', 'icon icon--sm') + '</button>' +
            '</div></div><div class="card__body">' + calendarHTML() + '</div>' +
            '<div class="card__foot"><span class="row" style="gap:6px"><span class="chip__dot" style="background:var(--brand)"></span><span class="muted">فيديوهات</span></span>' +
            '<span class="row" style="gap:6px;margin-inline-start:14px"><span class="chip__dot" style="background:var(--gold)"></span><span class="muted">منشورة</span></span></div></article>' +
            '<article class="card"><div class="card__head"><h2 class="card__title">' + icon('pulse', 'icon') + ' آخر التحديثات</h2>' +
            '<div class="card__tools"><span class="chip chip--outline">اليوم</span></div></div>' +
            '<div class="card__body">' + timelineHTML(feed) + '</div></article></section>';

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

    function viewBot() {
        var counts = { all: state.tasks.length, new: 0, doing: 0, done: 0, postponed: 0 };
        state.tasks.forEach(function (task) {
            counts[task.status] = (counts[task.status] || 0) + 1;
        });
        var list = filteredTasks();
        var segs = [['all', 'الكل'], ['new', 'جديدة'], ['doing', 'قيد التنفيذ'], ['done', 'مكتملة'], ['postponed', 'مؤجلة']].map(function (pair) {
            return '<button type="button" aria-pressed="' + (ui.botStatus === pair[0]) + '" data-action="bot-status" data-value="' + pair[0] + '">' + pair[1] + '</button>';
        }).join('');

        var explain = '<section class="card bot-explain"><div class="card__body"><p class="bot-explain__t">دي قائمة شغل المطوّر على البوت: أفكار جديدة وأخطاء بتتصلح. تعليم مهمة كمكتملة معناه إن الشغل عليها خلص، ومش بتنشر أي حاجة في القناة. لو عاوز تنشر فيديو أو تبعت تذكير، ده بيتم من صفحة «الأوامر والجدولة».</p><a class="btn btn--sm btn--gold" href="#/commands">روح للأوامر والجدولة</a></div></section>';
        var html = explain + '<section class="card"><div class="card__head"><h2 class="card__title">' + icon('bot', 'icon') + ' مهام بوت أثر <span class="card__sub">' +
            plural(list.length, 'مهمة', 'مهمتان', 'مهام') + '</span></h2>' +
            '<div class="card__tools"><div class="seg" role="group" aria-label="تصفية بالحالة">' + segs + '</div>' +
            '<select class="select" data-action="bot-priority" aria-label="تصفية بالأولوية" style="min-inline-size:130px">' +
            '<option value="all"' + (ui.botPriority === 'all' ? ' selected' : '') + '>كل الأولويات</option>' +
            Object.keys(PRIORITIES).map(function (key) {
                return '<option value="' + key + '"' + (ui.botPriority === key ? ' selected' : '') + '>' + escapeHtml(PRIORITIES[key]) + '</option>';
            }).join('') + '</select>' +
            '<button class="btn btn--sm btn--primary" type="button" data-action="new-task">' + icon('plus', 'icon') + 'مهمة جديدة</button></div></div>' +
            '<div class="card__body card__body--flush">' +
            (list.length ? '<ul class="list">' + list.map(taskRow).join('') + '</ul>'
                : (state.tasks.length
                    ? emptyState('search', 'لا نتائج بهذه الفلاتر', 'جرّب حالة أو أولوية أخرى، أو امسح البحث.', 'إظهار الكل', 'clear-bot-filters')
                    : emptyState('bot', 'لا مهام بعد', 'أضف أول فكرة تطوير أو خطأ يصادفك في البوت.', 'إضافة مهمة', 'new-task'))) +
            '</div>' +
            '<div class="card__foot"><span class="ring ring--sm" style="--p:' + (counts.all ? Math.round(counts.done / counts.all * 100) : 0) + '" aria-hidden="true"><span class="ring__value">' +
            (counts.all ? Math.round(counts.done / counts.all * 100) : 0) + '<small>%</small></span></span>' +
            '<span class="muted">مكتملة <b style="color:var(--text)">' + counts.done + '</b> · قيد التنفيذ <b style="color:var(--text)">' + counts.doing + '</b> · مؤجلة <b style="color:var(--text)">' + counts.postponed + '</b></span>' +
            '<span class="spacer"></span></div></section>';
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

    function videoTableRow(video) {
        var captionReady = Boolean(video.caption);
        return '<tr>' +
            '<td data-label="الفيديو"><span class="cell-title">' + escapeHtml(video.title) +
            (video.idea ? '<span>' + escapeHtml(video.idea) + '</span>' : '') + '</span></td>' +
            '<td data-label="المنصة"><span class="chip chip--brand">' + escapeHtml(video.platform) + '</span></td>' +
            '<td data-label="الحالة">' + statusBadge(video.status, VIDEO_STATUS) + '</td>' +
            '<td data-label="النشر"><time>' + escapeHtml(formatDay(video.publishDate)) + '</time></td>' +
            '<td data-label="الكابشن"><div class="caption-cell"><span class="caption-cell__text">' +
            escapeHtml(video.caption || 'لا كابشن محفوظ بعد.') + '</span>' +
            '<button class="copy-btn" type="button" data-action="copy-caption" data-id="' + escapeHtml(video.id) + '"' + (captionReady ? '' : ' disabled') + '>' +
            icon('copy', 'icon') + '<span>نسخ</span></button></div></td>' +
            '<td data-label=""><div class="row" style="gap:2px">' +
            '<button class="icon-btn icon-btn--ghost" type="button" data-action="copy-caption-tags" data-id="' + escapeHtml(video.id) + '" aria-label="نسخ الكابشن مع الهاشتاجات"' + (captionReady ? '' : ' disabled') + '>' + icon('tag', 'icon icon--sm') + '</button>' +
            (connected() && video.platform === 'تيليجرام' && video.status !== 'published' ? '<button class="icon-btn icon-btn--ghost" type="button" data-action="publish-video" data-id="' + escapeHtml(video.id) + '" aria-label="نشر الفيديو">' + icon('external', 'icon icon--sm') + '</button>' : '') +
            '<button class="icon-btn icon-btn--ghost" type="button" data-action="edit-video" data-id="' + escapeHtml(video.id) + '" aria-label="تعديل الفيديو">' + icon('pencil', 'icon icon--sm') + '</button>' +
            '<button class="icon-btn icon-btn--ghost" type="button" data-action="delete-video" data-id="' + escapeHtml(video.id) + '" aria-label="حذف الفيديو">' + icon('trash', 'icon icon--sm') + '</button>' +
            '</div></td></tr>';
    }

    function calendarHTML() {
        var cursor = ui.calendar;
        var year = cursor.getFullYear();
        var month = cursor.getMonth();
        var first = new Date(year, month, 1);
        var offset = (first.getDay() + 1) % 7; // الأسبوع يبدأ السبت مثل صفحة التقويم
        var start = new Date(year, month, 1 - offset);
        var todayKey = todayISO();
        var byDay = {};
        state.videos.forEach(function (video) {
            if (!video.publishDate) return;
            if (!byDay[video.publishDate]) byDay[video.publishDate] = [];
            byDay[video.publishDate].push(video);
        });
        var cells = ['سبت', 'أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة'].map(function (day) {
            return '<div class="cal__dow">' + day + '</div>';
        }).join('');
        var monthCount = 0;
        for (var index = 0; index < 42; index += 1) {
            var date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + index);
            var key = isoDay(date);
            var outside = date.getMonth() !== month;
            var items = byDay[key] || [];
            if (!outside && items.length) monthCount += items.length;
            var dots = items.slice(0, 3).map(function (video) {
                return '<i' + (video.status === 'published' ? ' class="v"' : '') + '></i>';
            }).join('');
            cells += '<button class="cal__day' + (outside ? ' is-out' : '') + (key === todayKey ? ' is-today' : '') + '" type="button"' +
                (items.length ? ' data-action="edit-video" data-id="' + escapeHtml(items[0].id) + '" aria-label="' + escapeHtml(key) + ' — ' + items.length + ' فيديو"' : ' tabindex="-1" aria-hidden="true"') + '>' +
                date.getDate() + (dots ? '<div class="cal__dots">' + dots + '</div>' : '') + '</button>';
        }
        return '<div class="cal__head"><span class="cal__month">' + escapeHtml(monthFmt.format(cursor)) + '</span>' +
            '<span class="chip chip--gold"><span class="chip__dot"></span>' + plural(monthCount, 'موعد', 'موعدان', 'مواعيد') + '</span></div>' +
            '<div class="cal__grid" role="grid" aria-label="تقويم الشهر">' + cells + '</div>';
    }

    function timelineHTML(items) {
        if (!items.length) {
            return emptyState('pulse', 'لا تحديثات بعد', 'كل إضافة أو تعديل سيظهر هنا تلقائيًا.');
        }
        return '<div class="tl">' + items.map(function (item) {
            return '<div class="tl__item"><span class="tl__dot">' + icon('check', 'icon icon--sm') + '</span>' +
                '<div class="tl__body"><p class="tl__text">' + escapeHtml(item.text) + '</p>' +
                '<span class="tl__time">' + escapeHtml(relativeTime(item.at)) + '</span></div></div>';
        }).join('') + '</div>';
    }

    function viewVideos() {
        var counts = { all: state.videos.length, idea: 0, preparing: 0, ready: 0, published: 0 };
        state.videos.forEach(function (video) {
            counts[video.status] = (counts[video.status] || 0) + 1;
        });
        window.AtharVideoStatus = ui.videoStatus;
        var list = filteredVideos();
        var segs = [['all', 'الكل'], ['idea', 'فكرة'], ['preparing', 'قيد التجهيز'], ['ready', 'جاهز'], ['scheduled', 'مجدول'], ['published', 'منشور'], ['failed', 'فشل']].map(function (pair) {
            return '<button type="button" aria-pressed="' + (ui.videoStatus === pair[0]) + '" data-action="video-status" data-value="' + pair[0] + '">' + pair[1] + '</button>';
        }).join('');

        var html = '<section class="card"><div class="card__head"><h2 class="card__title">' + icon('video', 'icon') +
            ' الفيديوهات والكابشنات <span class="card__sub">' + plural(list.length, 'عنصر', 'عنصران', 'عناصر') + '</span></h2>' +
            '<div class="card__tools"><div class="seg" role="group" aria-label="تصفية بالحالة">' + segs + '</div>' +
            '<div class="seg" role="group" aria-label="طريقة العرض">' +
            '<button type="button" aria-pressed="' + (ui.videoLayout === 'table') + '" data-action="video-layout" data-value="table">جدول</button>' +
            '<button type="button" aria-pressed="' + (ui.videoLayout === 'calendar') + '" data-action="video-layout" data-value="calendar">تقويم</button>' +
            '</div>' +
            '<button class="btn btn--sm btn--primary" type="button" data-action="new-video">' + icon('plus', 'icon') + 'جديد</button></div></div>';

        if (ui.videoLayout === 'calendar') {
            html += '<div class="card__body"><div data-slot="calendar"></div></div>';
        } else if (!list.length) {
            html += '<div class="card__body card__body--flush">' + (state.videos.length
                ? emptyState('search', 'لا نتائج بهذه الفلاتر', 'جرّب حالة أخرى أو امسح البحث.', 'إظهار الكل', 'clear-video-filters')
                : emptyState('video', 'لا فيديوهات بعد', 'أضف فيديو مع كابشن وهاشتاجات ليظهر هنا جاهزًا للنسخ.', 'إضافة فيديو', 'new-video')) + '</div>';
        } else {
            html += '<div class="table-wrap"><table class="table"><thead><tr>' +
                '<th scope="col">الفيديو</th><th scope="col">المنصة</th><th scope="col">الحالة</th><th scope="col">النشر</th><th scope="col">الكابشن</th>' +
                '<th scope="col"><span class="sr-only">إجراءات</span></th></tr></thead><tbody>' +
                list.map(videoTableRow).join('') + '</tbody></table></div>' +
                '<div class="card__foot"><span class="muted">نسخ الكابشن والوسوم معًا من زر واحد داخل الصف</span><span class="spacer"></span>' +
                '<span class="tiny muted">' + counts.published + ' منشور · ' + counts.ready + ' جاهز · ' + counts.preparing + ' قيد التجهيز</span></div>';
        }
        html += '</section>';
        return html;
    }

    function viewActivity() {
        return '<section class="card"><div class="card__head"><h2 class="card__title">' + icon('pulse', 'icon') + ' سجل النشاط <span class="card__sub">' +
            plural(state.activity.length, 'عنصر', 'عنصران', 'عناصر') + '</span></h2>' +
            '<div class="card__tools"><button class="btn btn--ghost btn--sm" type="button" data-action="clear-activity">' + icon('trash', 'icon') + 'تفريغ السجل</button></div></div>' +
            '<div class="card__body">' + timelineHTML(state.activity) + '</div></section>';
    }

    function viewSearch() {
        var query = ui.search.trim().toLowerCase();
        var tasks = state.tasks.filter(function (task) {
            return (task.title + ' ' + task.details).toLowerCase().indexOf(query) >= 0;
        });
        var videos = state.videos.filter(function (video) {
            return (video.title + ' ' + video.idea + ' ' + video.caption + ' ' + video.hashtags).toLowerCase().indexOf(query) >= 0;
        });
        var html = '<section class="card"><div class="card__head"><h2 class="card__title">' + icon('search', 'icon') +
            ' نتائج «' + escapeHtml(ui.search) + '»</h2><div class="card__tools"><span class="chip chip--outline">' +
            plural(tasks.length, 'مهمة', 'مهمتان', 'مهام') + ' · ' + plural(videos.length, 'فيديو', 'فيديوهان', 'فيديوهات') + '</span></div></div>';
        if (!tasks.length && !videos.length) {
            return html + '<div class="card__body">' + emptyState('search', 'لا نتائج', 'جرّب كلمة أقصر أو مختلفة.') + '</div></section>';
        }
        html += '<div class="card__body card__body--flush">' +
            (tasks.length ? '<ul class="list">' + tasks.map(taskRow).join('') + '</ul>' : '') +
            (videos.length ? '<div class="table-wrap"><table class="table"><thead><tr><th scope="col">الفيديو</th><th scope="col">المنصة</th><th scope="col">الحالة</th><th scope="col">النشر</th><th scope="col">الكابشن</th><th scope="col"><span class="sr-only">إجراءات</span></th></tr></thead><tbody>' +
                videos.map(videoTableRow).join('') + '</tbody></table></div>' : '') +
            '</div></section>';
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
        if (video && video.platform && S.PLATFORMS.indexOf(video.platform) < 0) { platformSelect.insertAdjacentHTML('beforeend', '<option value="' + escapeHtml(video.platform) + '">' + escapeHtml(video.platform) + ' (قديم)</option>'); }
        platformSelect.value = video ? video.platform : 'تيليجرام';
        $('#video-date').value = video ? video.publishDate : '';
        var statusSelect = $('#video-status');
        Array.prototype.slice.call(statusSelect.querySelectorAll('[data-dyn]')).forEach(function (o) { o.remove(); });
        if (video && !statusSelect.querySelector('option[value="' + video.status + '"]')) {
            var dyn = document.createElement('option');
            dyn.value = video.status; dyn.textContent = S.VIDEO_STATUS[video.status] || video.status; dyn.setAttribute('data-dyn', '1');
            statusSelect.appendChild(dyn);
        }
        statusSelect.value = video ? video.status : 'idea';
        $('#video-source-field').hidden = !connected();
        $('#video-source-kind').value = video && video.sourceKind ? video.sourceKind : 'url';
        $('#video-source-ref').value = video && video.sourceRef ? video.sourceRef : '';
        $('#video-sheikh').value = video && video.sheikh ? video.sheikh : '';
        $('#video-mosque').value = video && video.mosque ? video.mosque : '';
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

    function askConfirm(message, onConfirm, itemName, opts) {
        opts = opts || {};
        ui.confirm = onConfirm;
        var dlg = $('#confirm-dialog');
        $('#confirm-title').textContent = opts.title || 'تأكيد الحذف';
        var subEl = dlg.querySelector('.modal__sub'); if (subEl) subEl.textContent = opts.sub || 'لا يمكن الرجوع بعد الحذف.';
        $('#confirm-ok').textContent = opts.ok || 'حذف نهائي';
        $('#confirm-cancel').textContent = opts.cancel || 'إلغاء';
        $('#confirm-text').textContent = message;
        var it = $('#confirm-item');
        it.textContent = itemName || '';
        it.hidden = !itemName;
        openDialog($('#confirm-dialog'));
        var cc = $('#confirm-cancel'); if (cc) cc.focus();
    }

    var cancelPending = null;

    function confirmPromise(message, itemName, opts) {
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
            }, itemName, opts);
        });
    }

    /* ===== واجهة الوحدات الخارجية (mount(container, api)) ===== */
    var hostElements = {};
    var mountedModules = {};
    var instances = {};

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
            confirm: function (message, itemName, opts) {
                return confirmPromise(message, itemName, opts);
            },
            render: function () { render(); },
            escapeHtml: escapeHtml,
            icon: icon,
            setView: function (v) { setView(v); }
        };
    }

    function viewData() {
        return '<section class="card"><div class="card__head"><h2 class="card__title">' + icon('shield', 'icon') + ' النسخ الاحتياطي والبيانات</h2></div>' +
            '<div class="card__body"><div data-slot="data"></div></div></section>';
    }

    function placeModules(view) {
        var slots = { calendar: 'calendar', 'athar-data': 'data',
            schedule: 'schedule', mosques: 'mosques', recitations: 'recitations',
            reminders: 'reminders', automessages: 'automessages' };
        Object.keys(hostElements).forEach(function (name) {
            var slot = view.querySelector('[data-slot="' + slots[name] + '"]');
            if (!slot) {
                if (hostElements[name].parentNode) hostElements[name].parentNode.removeChild(hostElements[name]);
                return;
            }
            slot.appendChild(hostElements[name]);
            var inst = instances[name];
            try {
                if (inst && typeof inst.refresh === 'function') inst.refresh();
                else if (typeof inst === 'function' && mountedModules[name]) {
                    inst();
                    hostElements[name].innerHTML = '';
                    instances[name] = mountedModules[name].mount(hostElements[name], apiForModules());
                }
            } catch (e) { /* نتجاهل */ }
        });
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
                try {
                    var inst = mod.mount(host, apiForModules());
                    instances[name] = inst;
                    if (view) placeModules(view);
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
            showError('task-error', 'العنوان أطول من 200 حرف.');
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
            sourceKind: $('#video-source-kind').value,
            sourceRef: $('#video-source-ref').value.trim().slice(0, 500),
            sheikh: $('#video-sheikh').value.trim().slice(0, 120),
            mosque: $('#video-mosque').value.trim().slice(0, 120),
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
                sourceKind: payload.sourceKind,
                sourceRef: payload.sourceRef,
                sheikh: payload.sheikh,
                mosque: payload.mosque,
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
        var base = S.exportPayload(state);
        var ops = window.AtharOps;
        if (ops && window.AtharRemote && window.AtharRemote.signedIn()) {
            ops.exportCaptions().then(function (caps) { base.captions = caps; doExport(base); }, function () {
                toast('تعذّر قراءة الكابشنات للنسخة الاحتياطية. النسخة هتتصدّر من غيرها.', 'warn');
                doExport(base);
            });
        } else {
            doExport(base);
        }
    }

    function doExport(payload) {
        try {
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
                var seen = {};
                var merged = [];
                (incoming.activity || []).concat(state.activity || []).forEach(function (a) {
                    var k = a && (a.id || (a.at + '|' + a.text));
                    if (!k || seen[k]) return;
                    seen[k] = 1;
                    merged.push(a);
                });
                merged.sort(function (x, y) { return String(y.at || '').localeCompare(String(x.at || '')); });
                state.activity = merged.slice(0, 150);
                log('استيراد نسخة: ' + incoming.tasks.length + ' مهمة و' + incoming.videos.length + ' فيديو.');
                persist('تم استيراد البيانات.');
                if (incoming.captions && incoming.captions.length && window.AtharOps && window.AtharRemote && window.AtharRemote.signedIn()) {
                    window.AtharOps.importCaptions(incoming.captions).then(function (n) {
                        if (n) toast('اتضاف ' + n + ' كابشن ناقص من النسخة.');
                    }, function (e) { toast('تعذّر استيراد الكابشنات: ' + e.message, 'error'); });
                }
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
                persist(item.status === 'done' ? 'تم تعليم المهمة كمكتملة.' : 'أُرجعت المهمة إلى قيد التنفيذ.');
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
        var taskRowEl = event.target.closest('.list__row[data-task-id]');
        if (taskRowEl && !event.target.closest('a,button,input,select,textarea,label')) {
            var checkBtn = taskRowEl.querySelector('[data-action="toggle-task"]');
            if (checkBtn) {
                handleAction('toggle-task', checkBtn);
                return;
            }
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
