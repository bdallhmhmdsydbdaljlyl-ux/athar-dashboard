/* رسالة لناس: بتختار أكتر من مستخدم (تحديد متعدد) أو «كل المستخدمين»، تكتب الرسالة، تراجع كارت التأكيد، وتأكّد مرتين.
   الأمر بيروح للبوت (send_many) وهو اللي بيبعت واحد واحد بفاصل عشان حدود تليجرام. */
(function () {
  'use strict';
  var R = window.AtharRemote, V = window.AtharViews;
  if (!V) return;
  var OWNER = '7264874455', MAXC = 1000;
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var MAXN = 500;
  var S = { users: [], ev: [], err: '', ready: false, q: '', sel: {}, all: false, text: '', topic: '', armed: false, status: '', busy: false };
  function selIds() { return Object.keys(S.sel); }

  var CSS = '.sp{display:grid;gap:12px}.sp .spc{background:var(--surface,#fff);border:1px solid var(--border,#E7DEC9);border-radius:18px;padding:16px}' +
    '.sp h3{margin:0 0 4px;font-size:17px}.sp .spm{color:var(--muted,#6b6b60);font-size:13px;margin:0 0 10px;line-height:1.6}' +
    '.sp input[type=search],.sp input[type=text],.sp textarea{width:100%;box-sizing:border-box;border:1px solid var(--border,#E7DEC9);border-radius:12px;padding:11px 12px;font:inherit;font-size:15px;background:transparent;color:inherit}' +
    '.sp textarea{min-height:110px;resize:vertical;line-height:1.7}' +
    '.sp .spr{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;text-align:right;background:none;border:0;border-top:1px solid var(--border,#E7DEC9);padding:11px 2px;font:inherit;color:inherit;cursor:pointer}' +
    '.sp .spr:first-of-type{border-top:0}.sp .spr small{color:var(--muted,#6b6b60);direction:ltr}.sp .spr.on{background:rgba(23,121,91,.08);border-radius:10px;padding-inline:8px}' +
    '.sp .spcnt{font-size:12px;color:var(--muted,#6b6b60);text-align:left;direction:ltr;margin-top:4px}' +
    '.sp .spcard{border:2px dashed #C79A2B;border-radius:14px;padding:14px;background:rgba(199,154,43,.07);display:grid;gap:8px}' +
    '.sp .spcard b{font-size:15px}.sp .spcard p{margin:0;white-space:pre-wrap;line-height:1.8;background:#fff;border-radius:10px;padding:10px 12px;border:1px solid var(--border,#E7DEC9)}' +
    '.sp .spbtn{width:100%;border:0;border-radius:14px;padding:14px;font:inherit;font-weight:700;font-size:16px;background:#17795B;color:#fff}' +
    '.sp .spbtn[disabled]{background:#cfd6d2;color:#6b756f;cursor:not-allowed}' +
    '.sp .spwarn{background:#FFF6DC;border:1px solid #E8D18A;border-radius:12px;padding:10px 12px;font-size:13px;line-height:1.7}' +
    '.sp .sptabs{display:grid;grid-template-columns:1fr 1fr;gap:8px}.sp .spt{border:1px solid var(--border,#E7DEC9);border-radius:14px;padding:12px 8px;font:inherit;font-weight:700;background:transparent;color:inherit;cursor:pointer}.sp .spt.on{background:#17795B;color:#fff;border-color:#17795B}' +
    '.sp .spmini{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}.sp .spmini button{border:1px solid var(--border,#E7DEC9);border-radius:10px;padding:7px 11px;font:inherit;font-size:13px;background:transparent;color:inherit;cursor:pointer}' +
    '.sp .spck{width:20px;height:20px;border:2px solid #b9b19b;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;font-size:14px;color:#fff;flex:none}.sp .spr.on .spck{background:#17795B;border-color:#17795B}' +
    '.sp .spwho{direction:rtl;color:var(--muted,#6b6b60);font-size:12px;line-height:1.7}.sp .spr{text-align:right;align-items:flex-start}' +
    '.sp .splink{flex:none;border:1px solid #17795B;color:#17795B;border-radius:10px;padding:5px 10px;font-size:12px;text-decoration:none;white-space:nowrap}' +
    '.sp button.splink{background:#fff;font-family:inherit;cursor:pointer}' +
    '.sp .spdim{color:var(--muted,#6b6b60);font-size:13px;text-align:center;padding:8px 0}';

  function nm(u) {
    var id = String(u.user_id), t = u.first_name || u.display_name || '';
    if (id === OWNER) return 'حسابي (للتجربة)';
    if (t) return esc(t);
    if (u.username) return '@' + esc(u.username);
    return 'مستخدم ' + esc(id.slice(-4));
  }
  function nmPlain(u) { var t = u.first_name || u.display_name || ''; if (String(u.user_id) === OWNER) return 'حسابي'; return t || (u.username ? '@' + u.username : 'مستخدم ' + String(u.user_id).slice(-4)); }
  function handle(u) { return u.username ? '@' + esc(u.username) : ''; }
  function find(id) { for (var i = 0; i < S.users.length; i++) if (String(S.users[i].user_id) === String(id)) return S.users[i]; return null; }

  function askers() {
    var t = S.topic.trim();
    if (t.length < 2) return [];
    var seen = {}, out = [];
    S.ev.forEach(function (x) {
      var id = String(x.user_id);
      if (id === OWNER || seen[id]) return;
      if (String(x.detail || '').indexOf(t) < 0) return;
      var u = find(id); if (!u) return;
      seen[id] = 1; out.push({ u: u, at: x.at, q: x.detail });
    });
    return out;
  }
  function matches() {
    var q = S.q.trim().toLowerCase().replace(/^@/, ''); if (!q) return S.users.slice(0, 300);
    return S.users.filter(function (u) {
      return String(u.user_id).indexOf(q) >= 0 || String(u.username || '').toLowerCase().indexOf(q) >= 0 || String(u.first_name || u.display_name || '').toLowerCase().indexOf(q) >= 0;
    }).slice(0, 300);
  }
  function ago(iso) {
    var t = Date.parse(iso); if (!t) return '';
    var m = Math.max(0, Math.round((Date.now() - t) / 60000));
    if (m < 60) return 'من شوية'; var h = Math.round(m / 60); if (h < 24) return 'من ' + h + ' ساعة';
    var d = Math.round(h / 24); return d === 1 ? 'من يوم' : 'من ' + d + ' يوم';
  }
  function who(u) {
    var p = [];
    p.push(u.username ? '<bdi dir="ltr">@' + esc(u.username) + '</bdi>' : 'من غير يوزر');
    p.push('رقم <bdi dir="ltr">' + esc(u.user_id) + '</bdi>');
    var a = ago(u.last_seen); if (a) p.push('آخر نشاط ' + a);
    if (u.events_total != null) p.push(esc(u.events_total) + ' نشاط');
    if (u.status === 'left') p.push('سابوا البوت');
    return p.join(' · ');
  }
  function row(u, extra) {
    var on = !!S.sel[String(u.user_id)];
    return '<div role="button" tabindex="0" class="spr' + (on ? ' on' : '') + '" data-sp-pick="' + esc(u.user_id) + '" aria-pressed="' + on + '"><span style="display:flex;align-items:center;gap:10px"><i class="spck">' + (on ? '✓' : '') + '</i><span><b>' + nm(u) + '</b><br><small class="spwho">' + who(u) + '</small>' + (extra ? '<br><small class="spwho">بحث: ' + esc(extra) + '</small>' : '') + '</span></span>' + (u.username ? '<a class="splink" href="' + esc('https://t.me/' + encodeURIComponent(u.username)) + '" target="_blank" rel="noopener noreferrer" aria-label="فتح المحادثة">محادثة ↗</a>' : '<button type="button" class="splink spcopy" data-sp-copy="' + esc(u.user_id) + '" aria-label="نسخ رقم المستخدم">انسخ الرقم</button>') + '</div>';
  }
  function activeCount() { return S.users.filter(function (u) { return u.status !== 'left'; }).length; }
  function recipients() { return S.all ? null : selIds().map(find).filter(Boolean); }
  function saveScroll(h) {
    var st = [], e = h.parentNode;
    while (e && e !== document.documentElement) { if (e.scrollTop > 0) st.push({ el: e, top: e.scrollTop }); e = e.parentNode; }
    var lists = {}; [].forEach.call(h.querySelectorAll('[data-sp-list]'), function (l) { lists[l.getAttribute('data-sp-list')] = l.scrollTop; });
    return { anc: st, lists: lists, win: window.scrollY };
  }
  function restoreScroll(h, st) {
    st.anc.forEach(function (x) { x.el.scrollTop = x.top; });
    [].forEach.call(h.querySelectorAll('[data-sp-list]'), function (l) { var t = st.lists[l.getAttribute('data-sp-list')]; if (t) l.scrollTop = t; });
    if (window.scrollY !== st.win) window.scrollTo(0, st.win);
  }
  function paint() {
    var h = document.getElementById('sp-host'); if (!h) return;
    var keep = h.firstChild ? saveScroll(h) : null;
    if (!S.ready) { h.innerHTML = S.err ? '<div class="spc"><p class="spm">' + esc(S.err) + '</p></div>' : '<div class="spc"><p class="spm">جارٍ التحميل…</p></div>'; return; }
    var focus = document.activeElement && document.activeElement.getAttribute && document.activeElement.getAttribute('data-sp-f');
    var pos = document.activeElement && document.activeElement.selectionStart;
    var m = matches(), a = askers(), n = S.all ? S.users.length : selIds().length;
    var o = '<div class="sp">';
    o += '<div class="spwarn">بتتبعت من البوت لحسابات الناس على تيليجرام. لازم تراجع العدد والنص وتضغط تأكيد مرتين. البوت بيبعت واحد واحد بفاصل صغير عشان حدود تيليجرام، فالرسايل الكتير ممكن تاخد دقيقة أو أكتر.</div>';
    o += '<div class="spc"><h3>1. تبعت لمين؟</h3><div class="sptabs"><button type="button" class="spt' + (S.all ? '' : ' on') + '" data-sp-mode="pick">ناس محددين</button><button type="button" class="spt' + (S.all ? ' on' : '') + '" data-sp-mode="all">كل المستخدمين</button></div></div>';
    if (S.all) {
      o += '<div class="spc"><h3>كل المستخدمين</h3><p class="spm">هتتبعت لكل المسجلين في البوت (' + S.users.length + ' مستخدم). اللي سابوا البوت أو حاجبينه مش هتوصلهم، والباقي مش هيتأثر.</p></div>';
    } else {
      o += '<div class="spc"><h3>اختار الناس</h3><p class="spm">دوّر بالاسم أو اليوزر أو الرقم، وعلّم على أكتر من واحد.</p>' +
        '<input type="search" data-sp-f="q" placeholder="اسم أو @يوزر أو رقم" value="' + esc(S.q) + '">' +
        '<div class="spmini"><button type="button" data-sp-selshown="1">حدّد اللي ظاهر (' + m.length + ')</button><button type="button" data-sp-clear="1">إلغاء الكل</button></div>' +
        '<div data-sp-list="main" style="max-height:300px;overflow:auto">' + (m.length ? m.map(function (x) { return row(x); }).join('') : '<div class="spdim">مفيش حد بالاسم ده</div>') + '</div>' +
        '<p class="spm" style="margin:8px 0 0"><b>المختارين: ' + selIds().length + '</b> من ' + S.users.length + (selIds().length > MAXN ? ' (الحد الأقصى ' + MAXN + ')' : '') + '</p></div>';
      o += '<div class="spc"><h3>أو: اللي سألوا عن حاجة</h3><p class="spm">اكتب كلمة (مثلًا: التوحيد) وهتظهر أسامي اللي بحثوا عنها وملقوهاش.</p>' +
        '<input type="text" data-sp-f="topic" placeholder="كلمة من البحث" value="' + esc(S.topic) + '">';
      if (S.topic.trim().length >= 2) o += a.length ? '<div class="spmini"><button type="button" data-sp-selasked="1">حدّدهم كلهم (' + a.length + ')</button></div><div data-sp-list="asked">' + a.map(function (x) { return row(x.u, x.q); }).join('') + '</div>' : '<div class="spdim">محدش سأل عن «' + esc(S.topic.trim()) + '»</div>';
      o += '</div>';
    }
    o += '<div class="spc"><h3>2. اكتب الرسالة</h3><p class="spm">' + (n ? 'هتتبعت لـ <b>' + n + '</b> ' + (n === 1 ? 'شخص' : 'مستخدم') : 'اختار الناس الأول.') + '</p>' +
      '<textarea data-sp-f="text" maxlength="' + MAXC + '" placeholder="نص الرسالة" ' + (n ? '' : 'disabled') + '>' + esc(S.text) + '</textarea><div class="spcnt">' + S.text.length + ' / ' + MAXC + '</div></div>';
    var ready = n && S.text.trim() && n <= MAXN || (S.all && S.text.trim());
    o += '<div class="spc"><h3>3. راجع وأكّد</h3>';
    if (ready) {
      var rc = recipients(), who;
      if (S.all) who = '<b>كل المستخدمين (' + S.users.length + ')</b>';
      else who = '<b>' + n + ' مستخدم</b>: ' + rc.slice(0, 5).map(function (u) { return nm(u); }).join('، ') + (n > 5 ? ' و' + (n - 5) + ' كمان' : '');
      o += '<div class="spcard"><div>المستلمين: ' + who + '</div><div>الوقت التقريبي: <b>' + (n < 15 ? 'ثواني' : (Math.ceil(n * 0.1 / 60) <= 1 ? 'حوالي دقيقة' : 'حوالي ' + Math.ceil(n * 0.1 / 60) + ' دقايق')) + '</b></div><div>نص الرسالة بالظبط:</div><p>' + esc(S.text.trim()) + '</p></div>';
    } else o += '<div class="spdim">لما تختار الناس وتكتب رسالة هيظهر هنا كارت المراجعة.</div>';
    var canSend = !!(ready && !S.busy);
    o += '<div style="height:10px"></div>';
    o += '<button type="button" class="spbtn" data-sp-send="1"' + (canSend ? '' : ' disabled') + '>' + (S.armed ? 'اضغط تاني للتأكيد: إرسال لـ ' + n : 'إرسال (تأكيد)') + '</button>';
    if (S.status) o += '<p class="spm" style="margin:8px 0 0;text-align:center"><b>' + esc(S.status) + '</b></p>';
    else o += '<p class="spm" style="margin:8px 0 0;text-align:center">الضغطة الأولى بتجهّز، والتانية بتبعت الرسالة دي فعلًا.</p>';
    o += '</div>';
    h.innerHTML = o;
    if (keep) restoreScroll(h, keep);
    if (focus) { var nn = h.querySelector('[data-sp-f="' + focus + '"]'); if (nn) { nn.focus(); try { nn.setSelectionRange(pos, pos); } catch (e) { /* ignore */ } } }
  }
  function load() {
    Promise.all([
      R.rpc('dashboard_user_stats').catch(function () { return []; }),
      R.select('usage_events', 'select=user_id,kind,detail,at&kind=in.(search,miss)&order=at.desc&limit=1000').catch(function () { return []; })
    ]).then(function (r) {
      S.users = Array.isArray(r[0]) ? r[0] : []; S.ev = Array.isArray(r[1]) ? r[1] : [];
      if (!S.users.length) S.err = 'تعذّر تحميل المستخدمين. حدّث الصفحة.';
      S.ready = !!S.users.length; paint();
    });
  }
  V.sendperson = {
    meta: ['رسالة لناس', 'رسالة لناس'],
    render: function () {
      if (!document.getElementById('sp-style')) { var st = document.createElement('style'); st.id = 'sp-style'; st.textContent = CSS; document.head.appendChild(st); }
      S.ready = false; setTimeout(function () { paint(); load(); }, 0);
      return '<section><div id="sp-host"></div></section>';
    }
  };
  function repaint() { S.armed = false; S.status = ''; var y = window.scrollY; paint(); window.scrollTo(0, y); }
  document.addEventListener('click', function (e) {
    var t = e.target, c = t && t.closest ? t.closest.bind(t) : null; if (!c) return;
    var cp = c('[data-sp-copy]');
    if (cp) {
      var cid = cp.getAttribute('data-sp-copy'), done = function () { cp.textContent = 'اتنسخ ✓'; setTimeout(function () { cp.textContent = 'انسخ الرقم'; }, 1800); };
      try { navigator.clipboard.writeText(cid).then(done, function () { cp.textContent = cid; }); } catch (er) { cp.textContent = cid; }
      return;
    }
    if (c('a.splink')) return;
    var b = c('[data-sp-pick]');
    if (b) { var id = b.getAttribute('data-sp-pick'); if (S.sel[id]) delete S.sel[id]; else S.sel[id] = 1; return repaint(); }
    b = c('[data-sp-mode]'); if (b) { S.all = b.getAttribute('data-sp-mode') === 'all'; return repaint(); }
    if (c('[data-sp-clear]')) { S.sel = {}; return repaint(); }
    if (c('[data-sp-selshown]')) { matches().forEach(function (u) { S.sel[String(u.user_id)] = 1; }); return repaint(); }
    if (c('[data-sp-selasked]')) { askers().forEach(function (x) { S.sel[String(x.u.user_id)] = 1; }); return repaint(); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var r = e.target && e.target.getAttribute && e.target.getAttribute('data-sp-pick') != null ? e.target : null;
    if (r) { e.preventDefault(); r.click(); }
  });
  document.addEventListener('input', function (e) {
    var t = e.target; if (!t || !t.getAttribute) return;
    var f = t.getAttribute('data-sp-f'); if (!f) return;
    S[f] = t.value; S.armed = false; S.status = '';
    if (f === 'text') { var c = document.querySelector('#sp-host .spcnt'); if (c) c.textContent = S.text.length + ' / ' + MAXC; paint(); return; }
    var y = window.scrollY; paint(); window.scrollTo(0, y);
  });

  var armT = null;
  function setStatus(t) { S.status = t; var y = window.scrollY; paint(); window.scrollTo(0, y); }
  function summary(r) {
    r = r || {};
    if (r.person) return 'اتبعتت للشخص على تيليجرام.';
    var s = 'وصلت لـ ' + (r.sent || 0) + ' من ' + (r.total || 0) + '.';
    if (r.blocked) s += ' ' + r.blocked + ' حاجبين البوت أو سابوه.';
    if (r.failed) s += ' ' + r.failed + ' فشلت.';
    return s;
  }
  function poll(id, n, max) {
    if (n > max) { setStatus('الأمر اتحط في الطابور. راجع صفحة الأوامر لو ما خلصش.'); return; }
    setTimeout(function () {
      R.select('dashboard_commands', 'select=status,error,result&id=eq.' + encodeURIComponent(id)).then(function (r) {
        var c = r && r[0]; if (!c) return poll(id, n + 1, max);
        if (c.status === 'done') { S.text = ''; S.sel = {}; setStatus(summary(c.result)); }
        else if (c.status === 'failed') setStatus('فشل الإرسال: ' + (c.error || 'سبب غير معروف'));
        else { setStatus('جاري الإرسال...'); poll(id, n + 1, max); }
      }, function () { poll(id, n + 1, max); });
    }, 4000);
  }
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('[data-sp-send]');
    if (!b || b.disabled) return;
    var ids = selIds(), text = S.text.trim(), n = S.all ? S.users.length : ids.length;
    var okIds = S.all || (ids.length && ids.length <= MAXN && ids.every(function (x) { return /^[0-9]+$/.test(x); }));
    if (!okIds || !text) { S.armed = false; setStatus('اختار الناس واكتب الرسالة الأول.'); return; }
    if (!S.armed) { S.armed = true; S.status = ''; clearTimeout(armT); armT = setTimeout(function () { S.armed = false; paint(); }, 8000); var y = window.scrollY; paint(); window.scrollTo(0, y); return; }
    S.armed = false; clearTimeout(armT); S.busy = true; setStatus('جاري الإرسال...');
    var payload = S.all ? { text: text, all: true } : { text: text, chat_ids: ids };
    var key = 'sendmany:' + (S.all ? 'all' : ids.length) + ':' + Date.now();
    var cmd = (!S.all && ids.length === 1) ? { kind: 'send_reminder', payload: { text: text, chat_id: ids[0], person: true }, run_at: new Date().toISOString(), dedupe_key: key } : { kind: 'send_many', payload: payload, run_at: new Date().toISOString(), dedupe_key: key };
    R.insert('dashboard_commands', cmd).then(function (rows) {
      S.busy = false; var id = rows && rows[0] && rows[0].id;
      setStatus('الأمر اتبعت للبوت، بنتأكد من الوصول...'); if (id) poll(id, 0, Math.max(14, Math.ceil(n * 0.15 / 4) + 14));
    }, function (err) { S.busy = false; setStatus('تعذّر الإرسال: ' + ((err && err.message) || '')); });
  });
})();
