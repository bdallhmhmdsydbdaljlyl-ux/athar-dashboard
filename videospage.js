/* صفحة الفيديوهات (تصميم محمد): رفع من الموبايل + جدولة. تليجرام بس.
   مفيش نشر هنا مباشرة: الصفحة بتسجّل الفيديو وأمر post_video في dashboard_commands والبوت هو اللي ينفّذ.
   LIVE_CHANNEL=true (النشر في القناة مفتوح): بشاشة تأكيد بيدوسها المالك بنفسه قبل أي أمر نشر. */
(function () {
  'use strict';
  var R = window.AtharRemote, cfg = window.ATHAR_CONFIG || {};
  if (!R || !R.configured()) return;
  var LIVE_CHANNEL = true, TZ = 'Africa/Cairo', BUCKET = 'videos', MAX = 48 * 1024 * 1024;
  var TYPES = { 'video/mp4': 'mp4', 'video/quicktime': 'mov', 'video/webm': 'webm' }, EXT = { mp4: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm' };
  var base = String(cfg.supabaseUrl || '').replace(/\/+$/, '');
  var st = { file: null, path: '', up: 0, uploading: false, err: '', mode: 'at', busy: false, rows: null, cmds: null, listErr: '', root: null, savedId: '', meta: '' };
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function toast(m, k) { if (window.AtharApi) window.AtharApi.toast(m, k); }
  function ic(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; }
  var I = {
    tg: ic('<path d="M20.5 4.5L3.5 11l5.5 2 2 6 3-4 4.5 3z"/><path d="M9 13l8-5"/>'),
    up: ic('<path d="M12 16V5M7.5 9.5L12 5l4.5 4.5M5 19h14"/>'),
    vid: ic('<rect x="3.5" y="5.5" width="17" height="13" rx="3"/><path d="M10 9.5v5l4-2.5z"/>'),
    clk: ic('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
    x: ic('<path d="M6 6l12 12M18 6L6 18"/>'),
    retry: ic('<path d="M4 12a8 8 0 0 1 14-5l2 2M20 12a8 8 0 0 1-14 5l-2-2M20 4v5h-5M4 20v-5h5"/>')
  };
  /* ===== الوقت (القاهرة) ===== */
  var parts = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  function wall(ms) { var o = {}; parts.formatToParts(new Date(ms)).forEach(function (p) { o[p.type] = p.value; }); return Date.UTC(+o.year, +o.month - 1, +o.day, +o.hour, +o.minute, +o.second); }
  function cairoToUTC(day, hm) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day || ''), t = /^(\d{2}):(\d{2})$/.exec(hm || ''); if (!m || !t) return null;
    var target = Date.UTC(+m[1], +m[2] - 1, +m[3], +t[1], +t[2]), g = target;
    for (var i = 0; i < 3; i++) g += target - wall(g);
    return new Date(g).toISOString();
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function cairoDay(offset) { var d = new Date(wall(Date.now()) + (offset || 0) * 864e5); return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); }
  var fmtFull = new Intl.DateTimeFormat('ar-EG', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', hour12: true });
  var fmtShort = new Intl.DateTimeFormat('ar-EG', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', hour12: true });
  function mb(n) { return n < 1048576 ? Math.max(1, Math.round(n / 1024)) + ' ك.ب' : (n / 1048576).toFixed(1).replace(/\.0$/, '') + ' ميجا'; }

  /* ===== الرفع ===== */
  function typeOf(f) { if (TYPES[f.type]) return f.type; var m = /\.([A-Za-z0-9]+)$/.exec(f.name || ''); return m && EXT[m[1].toLowerCase()] || ''; }
  function ensure() {
    var s = R.session(); if (!s) return Promise.reject(new Error('سجّل الدخول بحساب المالك الأول.'));
    if (s.expires_at - Date.now() < 60000) return R.refresh().then(function () { return R.session(); });
    return Promise.resolve(s);
  }
  function pick(file) {
    st.err = ''; st.path = ''; st.up = 0; st.savedId = ''; st.meta = '';
    var type = typeOf(file);
    if (!type) { st.file = null; st.err = 'النوع ده مش مدعوم. استخدم mp4 أو mov أو webm.'; return paint(); }
    if (file.size > MAX) { st.file = null; st.err = 'الملف ' + mb(file.size) + '، والحد ٤٨ ميجا.'; return paint(); }
    if (!file.size) { st.file = null; st.err = 'الملف فاضي.'; return paint(); }
    st.file = file; st.uploading = true; paint();
    ensure().then(function (s) {
      var path = (s.user_id || 'owner') + '/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + TYPES[type];
      return new Promise(function (resolve, reject) {
        var x = new XMLHttpRequest();
        x.open('POST', base + '/storage/v1/object/' + BUCKET + '/' + path);
        x.setRequestHeader('apikey', String(cfg.anonKey || '')); x.setRequestHeader('Authorization', 'Bearer ' + s.access_token);
        x.setRequestHeader('x-upsert', 'false'); x.setRequestHeader('Content-Type', type);
        x.upload.onprogress = function (e) { if (e.lengthComputable) { st.up = Math.round(e.loaded / e.total * 100); progress(); } };
        x.onload = function () {
          if (x.status >= 200 && x.status < 300) return resolve(path);
          var m = ''; try { m = JSON.parse(x.responseText).message || ''; } catch (e) { /* ignore */ }
          reject(new Error(x.status === 404 || /bucket/i.test(m) ? 'مساحة الفيديوهات مش مجهّزة على السيرفر.' : x.status === 401 || x.status === 403 ? 'مفيش صلاحية رفع بالحساب ده.' : 'فشل الرفع (' + x.status + ').'));
        };
        x.onerror = function () { reject(new Error('الاتصال اتقطع أثناء الرفع. جرّب تاني.')); };
        x.send(file);
      });
    }).then(function (path) { st.path = path; st.up = 100; }, function (e) { st.file = null; st.err = e.message || 'فشل الرفع.'; })
      .then(function () { st.uploading = false; paint(); });
  }
  function progress() { var b = st.root && st.root.querySelector('.vp-bar i'), m = st.root && st.root.querySelector('#vp-meta'); if (b) b.style.width = st.up + '%'; if (m && st.file) m.textContent = mb(st.file.size) + ' · بيترفع ' + st.up + '٪'; }

  /* ===== حالات القائمة ===== */
  function stateOf(row, cmd) {
    if (cmd) {
      var res = cmd.result || {};
      if (cmd.status === 'pending' && cmd.payload && cmd.payload.waiting_since) return { k: 'up', t: 'مستني الصوت الأصلي: ' + String(cmd.payload.after_title || ''), when: cmd.payload.orig_run_at || cmd.run_at, cancel: cmd };
      if (cmd.status === 'pending') return new Date(cmd.run_at) > new Date() ? { k: 'sch', t: 'مجدول', when: cmd.run_at, cancel: cmd } : { k: 'up', t: 'بيتجهز للنشر', when: cmd.run_at };
      if (cmd.status === 'claimed') return { k: 'up', t: 'بيتنشر دلوقتي' };
      if (cmd.status === 'done') return res.test ? { k: 'ok', t: 'اتبعت تجربة لشات الأدمن', when: cmd.done_at } : res.dry_run ? { k: 'sch', t: 'فحص بس (النشر مقفول)', when: cmd.done_at } : { k: 'ok', t: 'اتنشر', when: cmd.done_at, url: row.published_url };
      if (cmd.status === 'failed') return { k: 'bad', t: 'فشل', when: cmd.done_at || cmd.run_at, err: cmd.error || row.last_error || 'سبب غير معروف', retry: cmd };
      if (cmd.status === 'cancelled') return { k: 'sch', t: 'اتلغى', when: cmd.run_at };
    }
    if (row.status === 'published') return { k: 'ok', t: 'اتنشر', when: row.updated_at };
    return { k: 'sch', t: row.source_kind === 'tgfile' ? 'وصل من تليجرام، لسه ما اتجدولش' : 'مرفوع، من غير ميعاد', when: row.created_at, pick: row };
  }
  function listHTML() {
    if (st.rows === null) return '<div class="vp-empty">' + (st.listErr ? esc(st.listErr) : 'جارٍ التحميل…') + '</div>';
    if (!st.rows.length) return '<div class="vp-empty">لسه ما رفعتش فيديوهات. ارفع أول فيديو من فوق.</div>';
    return '<div class="vp-list">' + st.rows.map(function (row) {
      var cmd = (st.cmds || []).filter(function (c) { return c.payload && c.payload.video_id === row.id; })[0];
      var s = stateOf(row, cmd), acts = '';
      if (s.pick) acts += '<button type="button" data-vp="pick" data-id="' + esc(row.id) + '" aria-label="جدولة">' + I.clk + '</button>';
      if (s.cancel) acts += '<button type="button" data-vp="cancel" data-id="' + esc(s.cancel.id) + '" aria-label="إلغاء الجدولة">' + I.x + '</button>';
      if (s.retry) acts += '<button type="button" data-vp="retry" data-id="' + esc(s.retry.id) + '" aria-label="إعادة المحاولة">' + I.retry + '</button>';
      return '<div class="vp-item' + (s.k === 'bad' ? ' vp-item--bad' : '') + '"><span class="vp-item__ic">' + I.vid + '</span><span class="vp-item__t" dir="ltr">' + esc(row.title) + '</span>' +
        '<span class="vp-item__m"><span class="vp-st vp-st--' + s.k + '">' + esc(s.t) + '</span>' + (s.when ? '<time>' + esc(fmtShort.format(new Date(s.when))) + '</time>' : '') + '</span>' +
        '<span class="vp-item__a">' + acts + '</span>' + (s.err ? '<span class="vp-item__err">' + esc(s.err) + '</span>' : '') + '</div>';
    }).join('') + '</div>';
  }
  /* ===== العرض ===== */
  function render() {
    var f = st.file, picked = !!f;
    var live = LIVE_CHANNEL;
    return '<main class="vp" id="vp" data-picked="' + (picked ? 1 : 0) + '" data-mode="' + st.mode + '">' +
      '<div class="vp-head"><h1>الفيديوهات</h1><span class="vp-dest">' + I.tg + 'تيليجرام</span></div>' +
      '<section class="card"><div class="card__body" style="display:flex;flex-direction:column;gap:14px">' +
      '<input type="file" id="vp-input" accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm" hidden>' +
      '<button class="vp-drop" type="button" id="vp-drop"><span class="vp-drop__ic">' + I.up + '</span><b>ارفع فيديو</b><span>اضغط واختار الفيديو من موبايلك (لحد ٤٨ ميجا)</span></button>' +
      '<div class="vp-file"><span class="vp-file__ic">' + I.vid + '</span><div class="vp-file__main"><div class="vp-file__name" id="vp-name">' + esc(f ? f.name : '') + '</div>' +
      '<div class="vp-file__meta" id="vp-meta">' + (f ? (st.meta ? esc(st.meta) + ' · اتجهز للنشر' : esc(mb(f.size)) + (st.uploading ? ' · بيترفع ' + st.up + '٪' : ' · اتجهز للنشر')) : '') + '</div>' +
      '<div class="vp-bar"><i style="width:' + (st.uploading ? st.up : f ? 100 : 0) + '%"></i></div></div><button class="btn btn--ghost btn--sm" type="button" id="vp-change"' + (st.uploading ? ' disabled' : '') + '>تغيير</button></div>' +
      (st.err ? '<p class="error-text" role="alert" id="vp-err">' + esc(st.err) + '</p>' : '<p class="error-text" role="alert" id="vp-err" hidden></p>') +
      '<div class="vp-when"><div class="field__label">امتى يتنشر؟</div>' +
      '<div class="vp-seg" role="group" aria-label="وقت النشر"><button type="button" data-mode="now" aria-pressed="' + (st.mode === 'now') + '">دلوقتي</button><button type="button" data-mode="at" aria-pressed="' + (st.mode === 'at') + '">في ميعاد</button></div>' +
      '<div class="vp-dt"><input class="input" type="date" id="vp-date" aria-label="اليوم" min="' + cairoDay(0) + '" value="' + cairoDay(1) + '"><input class="input" type="time" id="vp-time" aria-label="الساعة" value="21:30"></div>' +
      '<div class="vp-prev">' + I.clk + '<span id="vp-prev"></span></div><div class="vp-tz">كل المواعيد بتوقيت القاهرة</div></div>' +
      '<label class="field"><span class="field__label"><b>عنوان الصوت الأصلي</b> <span class="field__hint">(للمقتطفات: اكتبه ينزل بعد الصوت)</span></span><input class="input" id="vp-after" style="border-width:2px" maxlength="300" placeholder="مثال: تفسير سورة الشمس الجزء الأول"><span class="field__hint">لو كتبته، المقتطف مش هينزل القناة غير بعد ما الصوت ده ينزل فيها بنفس العنوان بالظبط. سيبه فاضي ينزل في ميعاده عادي.</span></label>' +
      '<label class="field"><span class="field__label">كابشن <span class="field__hint">(اختياري)</span></span><textarea class="textarea" id="vp-cap" rows="3" maxlength="1000" placeholder="اكتب الكابشن اللي هيتنشر مع الفيديو"></textarea></label>' +
      (live ? '' : '<p class="vp-tz" id="vp-lock">النشر في القناة مقفول لحد ما تفتحه. دلوقتي الجدولة بتبعت نسخة تجربة لشات الأدمن بس، مش القناة.</p>') +
      '<button class="btn btn--primary btn--lg btn--block vp-go" type="button" id="vp-go"' + (!st.path || st.busy ? ' disabled' : '') + '>' + I.clk + (st.busy ? 'جارٍ التسجيل…' : live ? (st.mode === 'now' ? 'انشر على تيليجرام دلوقتي' : 'جدولة النشر على تيليجرام') : (st.mode === 'now' ? 'ابعت تجربة لشات الأدمن دلوقتي' : 'جدولة تجربة لشات الأدمن')) + '</button>' +
      '</div></section>' +
      '<section class="card"><div class="card__head"><h2 class="card__title">' + I.vid + ' فيديوهاتي <span class="card__sub">' + (st.rows ? st.rows.length : '') + '</span></h2></div><div id="vp-listbox">' + listHTML() + '</div>' +
      '<div class="card__foot"><button class="btn btn--ghost btn--sm" type="button" data-vp="legacy">التخطيط والكابشنات القديمة (فكرة، تقويم)</button></div></section></main>';
  }
  function prev() {
    var el = st.root && st.root.querySelector('#vp-prev'); if (!el) return;
    var d = st.root.querySelector('#vp-date').value, t = st.root.querySelector('#vp-time').value, iso = cairoToUTC(d, t);
    el.innerHTML = iso ? 'هيتنشر <b>' + esc(fmtFull.format(new Date(iso))) + '</b>' : 'اختار اليوم والساعة';
  }
  function paint() { if (!st.root || !st.root.isConnected) return; var keepCap = (st.root.querySelector('#vp-cap') || {}).value || '', keepAfter = (st.root.querySelector('#vp-after') || {}).value || '', d = (st.root.querySelector('#vp-date') || {}).value, t = (st.root.querySelector('#vp-time') || {}).value;
    st.root.outerHTML = render(); st.root = document.getElementById('vp'); st.root.querySelector('#vp-cap').value = keepCap; if (keepAfter) st.root.querySelector('#vp-after').value = keepAfter; if (d) st.root.querySelector('#vp-date').value = d; if (t) st.root.querySelector('#vp-time').value = t; prev(); }
  function showErr(m) { var e = st.root.querySelector('#vp-err'); e.textContent = m; e.hidden = false; }

  /* ===== البيانات ===== */
  function load() {
    return Promise.all([R.select('dashboard_videos', 'select=id,title,status,source_kind,idea,caption,published_url,last_error,created_at,updated_at&source_kind=in.(storage,tgfile)&order=created_at.desc&limit=30'),
      R.select('dashboard_commands', 'select=id,status,run_at,done_at,payload,result,error&kind=eq.post_video&order=created_at.desc&limit=100')]).then(function (r) {
      st.rows = r[0] || []; st.cmds = r[1] || []; st.listErr = '';
    }, function (e) { st.listErr = 'تعذّر تحميل القائمة: ' + (e && e.message || ''); if (st.rows === null) st.rows = null; }).then(function () { var b = st.root && st.root.querySelector('#vp-listbox'); if (b) { b.innerHTML = listHTML(); var c = st.root.querySelector('.card__sub'); } if (st.root) { var sub = st.root.querySelectorAll('.card__sub'); if (sub[0] && st.rows) sub[0].textContent = st.rows.length; } });
  }
  function showChannelConfirm(info, onOk) {
    var old = document.getElementById('vp-confirm'); if (old) old.remove();
    var w = document.createElement('div'); w.id = 'vp-confirm';
    w.style.cssText = 'position:fixed;inset:0;z-index:1000;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center;padding:0';
    var row = function (k, v) { return '<div style="display:flex;gap:8px;margin:6px 0;font-size:14px"><b style="min-width:64px;color:#0F7558">' + k + '</b><span style="flex:1;word-break:break-word">' + v + '</span></div>'; };
    w.innerHTML = '<div style="background:#fff;border-radius:18px 18px 0 0;padding:18px 16px 20px;max-width:520px;width:100%;box-shadow:0 -4px 24px rgba(0,0,0,.25)">' +
      '<h3 style="margin:0 0 10px;font-size:17px">تأكيد النشر في القناة</h3>' +
      row('القناة:', 'دروس وخطب الشيخ محمد عبد الجليل<br><span dir="ltr" style="color:#56635D;font-size:12px">t.me/doroos_khotab_mohamed</span>') +
      row('الفيديو:', esc(info.title)) +
      row('الميعاد:', info.now ? 'دلوقتي (خلال دقائق)' : esc(fmtFull.format(new Date(info.when)))) +
      row('الكابشن:', info.cap ? esc(info.cap) : '<i style="color:#56635D">من غير كابشن</i>') +
      '<div style="display:flex;gap:10px;margin-top:14px">' +
      '<button type="button" id="vp-cf-ok" class="btn btn--primary" style="flex:1">تأكيد النشر في القناة</button>' +
      '<button type="button" id="vp-cf-no" class="btn btn--ghost" style="flex:1">تراجع</button></div></div>';
    document.body.appendChild(w);
    w.querySelector('#vp-cf-no').onclick = function () { w.remove(); };
    w.querySelector('#vp-cf-ok').onclick = function () { w.remove(); onOk(); };
  }
  function submit() {
    if (st.busy || !st.path || st.uploading) return;
    var now = st.mode === 'now', when;
    if (now) when = new Date().toISOString();
    else {
      when = cairoToUTC(st.root.querySelector('#vp-date').value, st.root.querySelector('#vp-time').value);
      if (!when || new Date(when) <= new Date(Date.now() + 60000)) return showErr('اختار ميعاد في المستقبل بتوقيت القاهرة.');
    }
    var after = ((st.root.querySelector('#vp-after') || {}).value || '').trim().slice(0, 300), cap = st.root.querySelector('#vp-cap').value.trim().slice(0, 1000), title = st.file.name.slice(0, 200), target = LIVE_CHANNEL ? 'channel' : 'admin';
    if (LIVE_CHANNEL) { showChannelConfirm({ title: title, cap: cap + (after ? '\n(بعد نزول الصوت: ' + after + ')' : ''), when: when, now: now }, function () { submitGo(now, when, cap, title, target, after); }); return; }
    submitGo(now, when, cap, title, target, after);
  }
  function submitGo(now, when, cap, title, target, after) {
    st.busy = true; st.err = ''; paint();
    var p = st.savedId ? Promise.resolve([{ id: st.savedId }]) : R.insert('dashboard_videos', { title: title, source_kind: 'storage', source_ref: st.path, platform: 'تيليجرام', status: 'ready' });
    p.then(function (rows) {
      var id = rows && rows[0] && rows[0].id; if (!id) throw new Error('مارجعش رقم الفيديو.'); st.savedId = id;
      var payload = { video_id: id, target: target }; if (cap) payload.caption = cap; if (after) payload.after_title = after; if (!LIVE_CHANNEL) payload.target = 'admin'; else payload.confirm = true;
      return R.insert('dashboard_commands', { kind: 'post_video', payload: payload, run_at: when, dedupe_key: (LIVE_CHANNEL ? 'post_video:' : 'post_video_admin:') + id + ':' + Date.now() });
    }).then(function () {
      toast(now ? 'تم، البوت هيبعتها خلال دقائق.' : 'تمت الجدولة.');
      st.file = null; st.path = ''; st.up = 0; st.savedId = ''; st.busy = false; st.root.querySelector('#vp-cap').value = ''; if (st.root.querySelector('#vp-after')) st.root.querySelector('#vp-after').value = ''; paint(); return load();
    }, function (e) { st.busy = false; paint(); showErr((e && e.message) || 'تعذّر التسجيل. جرّب تاني.'); });
  }
  function cmdAct(id, kind) {
    var c = (st.cmds || []).filter(function (x) { return x.id === id; })[0]; if (!c) return;
    var q = 'id=eq.' + encodeURIComponent(id) + '&status=eq.' + c.status;
    var body = kind === 'cancel' ? { status: 'cancelled' } : { status: 'pending', run_at: new Date().toISOString(), attempts: 0, error: '', result: null, claimed_at: null, done_at: null };
    R.update('dashboard_commands', q, body).then(function (r) {
      if (!r || !r.length) throw new Error('الحالة اتغيّرت، حدّث الصفحة.');
      toast(kind === 'cancel' ? 'اتلغت الجدولة.' : 'هيتعاد المحاولة خلال دقائق.'); return load();
    }, function (e) { toast(e.message || 'تعذّر التنفيذ.', 'error'); });
  }
  /* ===== ربط ===== */
  function bind(view) {
    st.root = view.querySelector('#vp'); if (!st.root) return; prev(); load();
  }
  document.addEventListener('click', function (e) {
    var root = st.root; if (!root || !root.isConnected || !root.contains(e.target)) return;
    var t = e.target.closest('button'); if (!t) return;
    if (t.id === 'vp-drop' || t.id === 'vp-change') { root.querySelector('#vp-input').click(); return; }
    if (t.dataset.mode) { st.mode = t.dataset.mode; root.dataset.mode = st.mode; root.querySelectorAll('.vp-seg button').forEach(function (b) { b.setAttribute('aria-pressed', b === t); }); var g = root.querySelector('#vp-go'); if (g) paint(); return; }
    if (t.id === 'vp-go') { submit(); return; }
    if (t.dataset.vp === 'pick') { var rw = (st.rows || []).filter(function (x) { return x.id === t.dataset.id; })[0]; if (rw) { st.file = { name: rw.title, size: 0 }; st.meta = rw.idea || 'وصل من تليجرام'; st.path = 'tg'; st.up = 100; st.savedId = rw.id; st.err = ''; paint(); root = st.root; root.querySelector('#vp-cap').value = rw.caption || ''; root.scrollIntoView(); } return; }
    if (t.dataset.vp === 'cancel' || t.dataset.vp === 'retry') { cmdAct(t.dataset.id, t.dataset.vp); return; }
    if (t.dataset.vp === 'legacy') { window.AtharVideoPage.legacy = true; window.AtharApi.setState(function (s) { return s; }); }
  });
  document.addEventListener('change', function (e) {
    var root = st.root; if (!root || !root.isConnected || !root.contains(e.target)) return;
    if (e.target.id === 'vp-input') { var f = e.target.files && e.target.files[0]; if (f) pick(f); }
    if (e.target.id === 'vp-date' || e.target.id === 'vp-time') prev();
  });
  setInterval(function () { if (!document.hidden && st.root && st.root.isConnected && R.signedIn()) load(); }, 30000);
  window.addEventListener('hashchange', function () { if (window.AtharVideoPage) window.AtharVideoPage.legacy = false; });
  window.AtharVideoPage = { legacy: false, render: render, bind: bind };
})();
