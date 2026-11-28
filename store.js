/* لوحة أثر — طبقة البيانات: التخزين المحلي، التصدير والاستيراد، التحقق. */
(function () {
    'use strict';

    var STORAGE_KEY = 'athar.v1';
    var THEME_KEY = 'athar.theme.v1';
    var BACKUP_KEY = 'athar.v1.backup';
    var MAX_ACTIVITY = 150;
    var MAX_TEXT = 4000;

    var TASK_TYPES = { idea: 'فكرة تطوير', bug: 'خطأ', update: 'تحديث مطلوب' };
    var PRIORITIES = { high: 'عالية', med: 'متوسطة', low: 'منخفضة' };
    var TASK_STATUS = { new: 'جديدة', doing: 'قيد التنفيذ', done: 'مكتملة', postponed: 'مؤجلة' };
    var VIDEO_STATUS = { idea: 'فكرة', preparing: 'قيد التجهيز', ready: 'جاهز', scheduled: 'مجدول', publishing: 'قيد النشر', published: 'منشور', failed: 'فشل النشر' };
    var PLATFORMS = ['تيليجرام'];
    var LEGACY_PLATFORMS = ['يوتيوب', 'إنستجرام', 'إكس', 'تيك توك', 'أخرى']; /* قيم قديمة محفوظة: بتتقرأ زي ما هي، بس مش بتظهر في القايمة */

    var memoryOnly = false;

    function uid(prefix) {
        return (prefix || 'id') + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
    }

    function nowISO() {
        return new Date().toISOString();
    }

    function text(value, max) {
        return String(value == null ? '' : value).trim().slice(0, max || MAX_TEXT);
    }

    function oneOf(value, allowed, fallback) {
        return Object.prototype.hasOwnProperty.call(allowed, value) ? value : fallback;
    }

    var LEGACY = { priority: { medium: 'med' }, status: { progress: 'doing' } };

    function legacy(field, value) {
        return Object.prototype.hasOwnProperty.call(LEGACY[field], value) ? LEGACY[field][value] : value;
    }

    function isoOrNow(value) {
        var date = new Date(value);
        return isNaN(date.getTime()) ? nowISO() : date.toISOString();
    }

    function dayOrEmpty(value) {
        var raw = String(value == null ? '' : value).trim();
        return /^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw : '';
    }

    function seedCaptions() {
        var today = new Date();
        var day = function (offset) {
            var date = new Date(today.getTime() + offset * 86400000);
            return date.toISOString().slice(0, 10);
        };
        return [
            {
                id: 'video-intro',
                title: 'تعريف ببوت أثر',
                idea: 'منشور تعريفي بالبوت وميزاته الأساسية',
                platform: 'تيليجرام',
                caption: '«أثر» بوت على تيليجرام يجمع لك ما تحتاجه في مكان واحد: مواعيد الخطب والدروس، وأقرب مسجد إليك، والتلاوات، وتذكير قبل الموعد إن أردت.\nكل ذلك في محادثة واحدة، بخطوات بسيطة وبدون تعقيد.\nجرّبه الآن، وشاركنا رأيك.',
                hashtags: '#أثر #بوت_أثر #تيليجرام',
                publishDate: day(-3),
                status: 'published',
                createdAt: isoOrNow(day(-3)),
                updatedAt: isoOrNow(day(-3))
            },
            {
                id: 'video-explainer',
                title: 'إعلان الفيديوهات التوضيحية',
                idea: 'إعلان أن الفيديوهات التوضيحية متاحة الآن على القناة',
                platform: 'تيليجرام',
                caption: 'الفيديوهات التوضيحية لـ«أثر» صارت متاحة الآن على القناة.\nفيها شرح خطوة بخطوة: كيف تبحث عن مسجد، وكيف تتابع مواعيد الخطب، وكيف تفعّل التذكير.\nشاهدها في أي وقت، وارجع إليها عندما تحتاجها.\nوإن واجهتك مشكلة، راسلنا وسنساعدك.',
                hashtags: '#أثر #شرح_البوت #تيليجرام',
                publishDate: day(-2),
                status: 'published',
                createdAt: isoOrNow(day(-2)),
                updatedAt: isoOrNow(day(-2))
            },
            {
                id: 'video-question',
                title: 'سؤال تفاعلي للجمهور',
                idea: 'منشور تفاعل يسأل الجمهور عن الميزة القادمة',
                platform: 'تيليجرام',
                caption: 'سؤال لأهل القناة:\nلو أضفنا ميزة واحدة جديدة إلى «أثر»، فماذا تختار؟\nمواعيد أدق، أم تذكيرات أذكى، أم بحث أوسع عن المساجد؟\nاكتب اختيارك وسببه، وسنبدأ بالأكثر طلبًا.',
                hashtags: '#أثر #تفاعل #تيليجرام',
                publishDate: day(1),
                status: 'ready',
                createdAt: isoOrNow(day(-1)),
                updatedAt: isoOrNow(day(-1))
            }
        ];
    }

    function seedTasks() {
        var two = new Date(Date.now() - 2 * 86400000).toISOString();
        return [
            {
                id: 'task-search-match',
                title: 'مطابقة البحث بين «الصابر» و«الصابرين»',
                type: 'update',
                priority: 'med',
                status: 'doing',
                details: 'المستخدم يكتب اسم المسجد بصيغتين مختلفتين، والمطلوب أن يجده في الحالتين.',
                createdAt: two,
                updatedAt: two
            },
            {
                id: 'task-notify-logging',
                title: 'إشعار المستخدمين بأن الرسائل النصية تُحفظ',
                type: 'update',
                priority: 'high',
                status: 'new',
                details: 'يُرسل الإشعار بعد اختبار الميزة والتأكد منها.',
                createdAt: two,
                updatedAt: two
            },
            {
                id: 'task-reminders',
                title: 'التذكيرات الاختيارية قبل الموعد',
                type: 'idea',
                priority: 'med',
                status: 'doing',
                details: 'تذكير قبل الصلاة أو الدرس بمدة يختارها المستخدم.',
                createdAt: two,
                updatedAt: two
            }
        ];
    }

    function seedState() {
        return {
            version: 2,
            tasks: seedTasks(),
            videos: seedCaptions(),
            activity: [
                { id: uid('act'), at: nowISO(), text: 'تم تجهيز اللوحة بثلاثة كابشنات جاهزة.' }
            ]
        };
    }

    function sanitizeTask(raw) {
        if (!raw || typeof raw !== 'object') return null;
        var title = text(raw.title, 200);
        if (!title) return null;
        return {
            id: text(raw.id, 80) || uid('task'),
            title: title,
            type: oneOf(raw.type, TASK_TYPES, 'update'),
            priority: oneOf(legacy('priority', raw.priority), PRIORITIES, 'med'),
            status: oneOf(legacy('status', raw.status), TASK_STATUS, 'new'),
            details: text(raw.details, MAX_TEXT),
            createdAt: isoOrNow(raw.createdAt),
            updatedAt: isoOrNow(raw.updatedAt || raw.createdAt)
        };
    }

    function sanitizeVideo(raw) {
        if (!raw || typeof raw !== 'object') return null;
        var title = text(raw.title, 200);
        if (!title) return null;
        var platform = PLATFORMS.concat(LEGACY_PLATFORMS).indexOf(raw.platform) >= 0 ? raw.platform : 'تيليجرام';
        return {
            id: text(raw.id, 80) || uid('video'),
            title: title,
            idea: text(raw.idea || raw.topic, 300),
            platform: platform,
            caption: text(raw.caption, MAX_TEXT),
            hashtags: text(raw.hashtags, 300),
            publishDate: dayOrEmpty(raw.publishDate),
            status: oneOf(raw.status, VIDEO_STATUS, 'idea'),
            sourceKind: ['release_asset', 'telegram_file', 'url', 'storage'].indexOf(raw.sourceKind) >= 0 ? raw.sourceKind : 'url',
            sourceRef: text(raw.sourceRef, 500),
            sheikh: text(raw.sheikh, 120),
            mosque: text(raw.mosque, 120),
            createdAt: isoOrNow(raw.createdAt),
            updatedAt: isoOrNow(raw.updatedAt || raw.createdAt)
        };
    }

    function sanitizeActivity(raw) {
        if (!raw || typeof raw !== 'object') return null;
        var body = text(raw.text, 300);
        if (!body) return null;
        return { id: text(raw.id, 80) || uid('act'), at: isoOrNow(raw.at), text: body };
    }

    function uniqueIds(list) {
        var seen = Object.create(null);
        list.forEach(function (item) {
            if (seen[item.id]) item.id = uid('item');
            seen[item.id] = true;
        });
        return list;
    }

    function sanitize(raw) {
        if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
            throw new Error('الملف لا يحتوي على بيانات لوحة صالحة.');
        }
        if (!Array.isArray(raw.tasks) && !Array.isArray(raw.videos)) {
            throw new Error('الملف لا يحتوي على قوائم المهام أو الفيديوهات.');
        }
        var tasks = (Array.isArray(raw.tasks) ? raw.tasks : []).map(sanitizeTask).filter(Boolean).slice(0, 1000);
        var videos = (Array.isArray(raw.videos) ? raw.videos : []).map(sanitizeVideo).filter(Boolean).slice(0, 1000);
        var activity = (Array.isArray(raw.activity) ? raw.activity : []).map(sanitizeActivity).filter(Boolean).slice(0, MAX_ACTIVITY);
        return {
            version: 2,
            tasks: uniqueIds(tasks),
            videos: uniqueIds(videos),
            activity: activity
        };
    }

    function load() {
        var stored = null;
        try {
            stored = window.localStorage.getItem(STORAGE_KEY);
        } catch (error) {
            memoryOnly = true;
        }
        if (!stored) return { state: seedState(), fresh: true };
        try {
            var parsed = JSON.parse(stored);
            return { state: sanitize(parsed), fresh: false };
        } catch (error) {
            try {
                window.localStorage.setItem(BACKUP_KEY, stored);
            } catch (ignored) {
                /* النسخة الاحتياطية اختيارية. */
            }
            return { state: seedState(), fresh: true, recovered: true };
        }
    }

    function save(state) {
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
            memoryOnly = false;
            return true;
        } catch (error) {
            memoryOnly = true;
            return false;
        }
    }

    function isMemoryOnly() {
        return memoryOnly;
    }

    function loadTheme() {
        try {
            return window.localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
        } catch (error) {
            return 'light';
        }
    }

    function saveTheme(theme) {
        try {
            window.localStorage.setItem(THEME_KEY, theme);
        } catch (error) {
            /* المظهر يبقى في الجلسة فقط. */
        }
    }

    function addActivity(state, body) {
        state.activity.unshift({ id: uid('act'), at: nowISO(), text: body });
        if (state.activity.length > MAX_ACTIVITY) state.activity.length = MAX_ACTIVITY;
    }

    function exportPayload(state) {
        return {
            app: 'athar-dashboard',
            version: 2,
            exportedAt: nowISO(),
            tasks: state.tasks,
            videos: state.videos,
            activity: state.activity
        };
    }

    function readImportFile(file) {
        return new Promise(function (resolve, reject) {
            if (!file) {
                reject(new Error('لم يتم اختيار ملف.'));
                return;
            }
            if (file.size > 2 * 1024 * 1024) {
                reject(new Error('حجم الملف أكبر من الحد المسموح (2 ميجابايت).'));
                return;
            }
            var reader = new FileReader();
            reader.onerror = function () {
                reject(new Error('تعذّر قراءة الملف.'));
            };
            reader.onload = function () {
                try {
                    var rawData = JSON.parse(String(reader.result));
                    var clean = sanitize(rawData);
                    [['tasks', ['dueAt', 'videoId']], ['videos', ['captionId']]].forEach(function (pair) {
                        var byId = {};
                        (rawData && Array.isArray(rawData[pair[0]]) ? rawData[pair[0]] : []).forEach(function (r) {
                            if (r && r.id != null) byId[r.id] = r;
                        });
                        (clean[pair[0]] || []).forEach(function (item) {
                            var r = byId[item.id];
                            if (!r) return;
                            pair[1].forEach(function (k) {
                                if (typeof r[k] === 'string' && r[k].length <= 200) item[k] = r[k];
                            });
                        });
                    });
                    var caps = [];
                    (rawData && Array.isArray(rawData.captions) ? rawData.captions : []).slice(0, 500).forEach(function (c) {
                        if (!c || typeof c.id !== 'string' || !/^[0-9a-f-]{36}$/i.test(c.id) || typeof c.body !== 'string' || !c.body.trim()) return;
                        caps.push({ id: c.id, title: String(c.title || '').slice(0, 200), category: String(c.category || 'عام').slice(0, 60),
                            body: c.body.slice(0, 4000), is_draft: c.is_draft === true });
                    });
                    clean.captions = caps;
                    resolve(clean);
                } catch (error) {
                    reject(new Error('الملف ليس نسخة احتياطية صالحة.'));
                }
            };
            reader.readAsText(file, 'utf-8');
        });
    }

    window.AtharStore = {
        STORAGE_KEY: STORAGE_KEY,
        TASK_TYPES: TASK_TYPES,
        PRIORITIES: PRIORITIES,
        TASK_STATUS: TASK_STATUS,
        VIDEO_STATUS: VIDEO_STATUS,
        PLATFORMS: PLATFORMS,
        MAX_ACTIVITY: MAX_ACTIVITY,
        uid: uid,
        nowISO: nowISO,
        text: text,
        load: load,
        save: save,
        sanitize: sanitize,
        loadTheme: loadTheme,
        saveTheme: saveTheme,
        addActivity: addActivity,
        exportPayload: exportPayload,
        readImportFile: readImportFile,
        isMemoryOnly: isMemoryOnly,
        seedState: seedState
    };
})();
