/* رسالة لشخص: صفحة تجريبية (بروفة). بتختار شخص وتكتب الرسالة وتشوف كارت التأكيد.
   الإرسال مفتوح لحساب المالك بس (OWNER) وبتأكيد مزدوج. */
(function () {
  'use strict';
  var R = window.AtharRemote, V = window.AtharViews;
  if (!V) return;
  var OWNER = '7264874455', MAXC = 1000;
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var S = { users: [], ev: [], err: '', ready: false, q: '', pick: null, text: '', topic: '', sentOnce: false, armed: false, status: '', cmdId: '' };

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
    var q = S.q.trim().toLowerCase().replace(/^@/, ''); if (!q) return [];
    return S.users.filter(function (u) {
      return String(u.user_id).indexOf(q) >= 0 || String(u.username || '').toLowerCase().indexOf(q) >= 0 || String(u.first_name || u.display_name || '').toLowerCase().indexOf(q) >= 0;
    }).slice(0, 8);
  }
  function row(u, extra) {
    return '<button type="button" class="spr' + (S.pick && String(S.pick) === String(u.user_id) ? ' on' : '') + '" data-sp-pick="' + esc(u.user_id) + '"><span>' + nm(u) + (extra ? '<br><small style="direction:rtl">' + esc(extra) + '</small>' : '') + '</span><small>' + handle(u) + '</small></button>';
  }
  function paint() {
    var h = document.getElementById('sp-host'); if (!h) return;
    if (!S.ready) { h.innerHTML = S.err ? '<div class="spc"><p class="spm">' + esc(S.err) + '</p></div>' : '<div class="spc"><p class="spm">جارٍ التحميل…</p></div>'; return; }
    var focus = document.activeElement && document.activeElement.getAttribute && document.activeElement.getAttribute('data-sp-f');
    var pos = document.activeElement && document.activeElement.selectionStart;
    var u = S.pick ? find(S.pick) : null, m = matches(), a = askers();
    var o = '<div class="sp">';
    o += '<div class="spwarn">رسالة لشخص واحد في المرة، وبتتبعت من البوت لحسابه على تيليجرام. مفيش إرسال جماعي ولا تلقائي، ولازم تضغط تأكيد مرتين بعد ما تراجع الاسم والرقم والنص.</div>';
    o += '<div class="spc"><h3>1. اختار الشخص</h3><p class="spm">دوّر بالاسم أو اليوزر أو الرقم. شخص واحد بس في المرة.</p>' +
      '<input type="search" data-sp-f="q" placeholder="اسم أو @يوزر أو رقم" value="' + esc(S.q) + '">';
    if (!S.q.trim()) o += '<div style="margin-top:6px;max-height:260px;overflow:auto">' + S.users.slice(0, 300).map(function (x) { return row(x); }).join('') + '</div><p class="spm" style="margin:6px 0 0">' + S.users.length + ' مستخدم جرّبوا البوت. اختار واحد.</p>';
    if (S.q.trim()) o += m.length ? '<div style="margin-top:6px">' + m.map(function (x) { return row(x); }).join('') + '</div>' : '<div class="spdim">مفيش حد بالاسم ده</div>';
    o += '</div>';
    o += '<div class="spc"><h3>أو: اللي سألوا عن حاجة</h3><p class="spm">اكتب كلمة (مثلًا: التوحيد) وهتظهر أسامي اللي بحثوا عنها وملقوهاش.</p>' +
      '<input type="text" data-sp-f="topic" placeholder="كلمة من البحث" value="' + esc(S.topic) + '">';
    if (S.topic.trim().length >= 2) o += a.length ? '<div style="margin-top:6px">' + a.map(function (x) { return row(x.u, x.q); }).join('') + '</div>' : '<div class="spdim">محدش سأل عن «' + esc(S.topic.trim()) + '»</div>';
    o += '</div>';
    o += '<div class="spc"><h3>2. اكتب الرسالة</h3>' + (u ? '<p class="spm">هتتبعت لـ <b>' + nm(u) + '</b></p>' : '<p class="spm">اختار شخص الأول.</p>') +
      '<textarea data-sp-f="text" maxlength="' + MAXC + '" placeholder="نص الرسالة" ' + (u ? '' : 'disabled') + '>' + esc(S.text) + '</textarea><div class="spcnt">' + S.text.length + ' / ' + MAXC + '</div></div>';
    var ready = u && S.text.trim();
    o += '<div class="spc"><h3>3. راجع وأكّد</h3>';
    if (ready) {
      o += '<div class="spcard"><div>الاسم: <b>' + nm(u) + '</b></div><div>اليوزر: <b dir="ltr">' + (handle(u) || '—') + '</b></div><div>الرقم: <b dir="ltr">' + esc(u.user_id) + '</b></div><div>نص الرسالة بالظبط:</div><p>' + esc(S.text.trim()) + '</p></div>';
    } else o += '<div class="spdim">لما تختار شخص وتكتب رسالة هيظهر هنا كارت المراجعة.</div>';
    var canSend = !!(ready && !S.busy);
    o += '<div style="height:10px"></div>';
    o += '<button type="button" class="spbtn" data-sp-send="1"' + (canSend ? '' : ' disabled') + '>' + (S.armed ? 'اضغط تاني للتأكيد: إرسال لـ ' + (u ? nmPlain(u) : '') : 'إرسال (تأكيد)') + '</button>';
    if (S.status) o += '<p class="spm" style="margin:8px 0 0;text-align:center"><b>' + esc(S.status) + '</b></p>';
    else o += '<p class="spm" style="margin:8px 0 0;text-align:center">الضغطة الأولى بتجهّز، والتانية بتبعت الرسالة دي فعلًا للشخص ده.</p>';
    o += '</div>';
    h.innerHTML = o;
    if (focus) { var n = h.querySelector('[data-sp-f="' + focus + '"]'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) { /* ignore */ } } }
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
    meta: ['رسالة لشخص', 'رسالة لشخص'],
    render: function () {
      if (!document.getElementById('sp-style')) { var st = document.createElement('style'); st.id = 'sp-style'; st.textContent = CSS; document.head.appendChild(st); }
      S.ready = false; setTimeout(function () { paint(); load(); }, 0);
      return '<section><div id="sp-host"></div></section>';
    }
  };
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('[data-sp-pick]');
    if (!b) return;
    S.pick = b.getAttribute('data-sp-pick'); S.armed = false; S.status = ''; var y = window.scrollY; paint(); window.scrollTo(0, y);
  });
  document.addEventListener('input', function (e) {
    var t = e.target; if (!t || !t.getAttribute) return;
    var f = t.getAttribute('data-sp-f'); if (!f) return;
    S[f] = t.value; S.armed = false; S.status = '';
    if (f === 'text') { var c = document.querySelector('#sp-host .spcnt'); if (c) c.textContent = S.text.length + ' / ' + MAXC; var p = document.querySelector('#sp-host .spcard p'); if (p || (S.pick && S.text.trim())) paint(); return; }
    var y = window.scrollY; paint(); window.scrollTo(0, y);
  });

  var armT = null;
  function setStatus(t) { S.status = t; var y = window.scrollY; paint(); window.scrollTo(0, y); }
  function poll(id, n) {
    if (n > 14) { setStatus('الأمر اتحط في الطابور. راجع صفحة الأوامر لو ما وصلش.'); return; }
    setTimeout(function () {
      R.select('dashboard_commands', 'select=status,error&id=eq.' + encodeURIComponent(id)).then(function (r) {
        var c = r && r[0]; if (!c) return poll(id, n + 1);
        if (c.status === 'done') setStatus('اتبعتت للشخص على تيليجرام.');
        else if (c.status === 'failed') setStatus('فشل الإرسال: ' + (c.error || 'سبب غير معروف'));
        else poll(id, n + 1);
      }, function () { poll(id, n + 1); });
    }, 4000);
  }
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('[data-sp-send]');
    if (!b || b.disabled) return;
    var u = S.pick ? find(S.pick) : null, text = S.text.trim();
    if (!u || !text || !/^[0-9]+$/.test(String(u.user_id))) { S.armed = false; setStatus('اختار شخص واكتب الرسالة الأول.'); return; }
    if (!S.armed) { S.armed = true; S.status = ''; clearTimeout(armT); armT = setTimeout(function () { S.armed = false; paint(); }, 8000); var y = window.scrollY; paint(); window.scrollTo(0, y); return; }
    S.armed = false; clearTimeout(armT); S.busy = true; setStatus('جاري الإرسال...');
    var key = 'sendperson:' + u.user_id + ':' + Date.now();
    R.insert('dashboard_commands', { kind: 'send_reminder', payload: { text: text, chat_id: String(u.user_id), person: true }, run_at: new Date().toISOString(), dedupe_key: key }).then(function (rows) {
      S.busy = false; var id = rows && rows[0] && rows[0].id;
      setStatus('الأمر اتبعت للبوت، بنتأكد من الوصول...'); if (id) poll(id, 0);
    }, function (err) { S.busy = false; setStatus('تعذّر الإرسال: ' + ((err && err.message) || '')); });
  });
})();
