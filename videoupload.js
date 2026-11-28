/* رفع فيديو من الجهاز لمساحة Supabase Storage الخاصة (bucket "videos") بجلسة المالك فقط.
   بعد الرفع بيتسجّل المسار كـ source_ref بنوع "storage"، والبوت بينزّله بنفسه وقت النشر. مفيش أي نشر هنا. */
(function () {
  'use strict';
  var R = window.AtharRemote, cfg = window.ATHAR_CONFIG || {};
  if (!R || !R.configured()) return;
  var BUCKET = 'videos', MAX = 48 * 1024 * 1024, TYPES = { 'video/mp4': 'mp4', 'video/quicktime': 'mov', 'video/webm': 'webm' };
  var base = String(cfg.supabaseUrl || '').replace(/\/+$/, ''), uploading = false;
  function $(id) { return document.getElementById(id); }
  function mb(n) { return n < 1048576 ? Math.max(1, Math.round(n / 1024)) + ' ك.ب' : (n / 1048576).toFixed(1).replace(/\.0$/, '') + ' ميجا'; }
  function note(t, bad) { var n = $('video-upload-note'); if (!n) return; n.textContent = t; n.style.color = bad ? 'var(--danger,#b3261e)' : ''; }
  function refresh() {
    var kind = $('video-source-kind'), f = $('video-upload-field'), ref = $('video-source-ref'); if (!kind || !f) return;
    var on = kind.value === 'storage';
    f.hidden = !on;
    ref.readOnly = on;
    if (on && !uploading) note(ref.value ? 'الملف المرفوع: ' + ref.value.split('/').pop() + ' (اختار ملف تاني لو عايز تبدله).' : 'mp4 أو mov أو webm، لحد ٤٨ ميجا. بيترفع لمساحة خاصة بحسابك بس. النشر في القناة لسه مقفول لحد ما تفتحه.');
  }
  function ensure() {
    var s = R.session();
    if (!s) return Promise.reject(new Error('سجّل الدخول بحساب المالك الأول.'));
    if (s.expires_at - Date.now() < 60000) return R.refresh().then(function () { return R.session(); });
    return Promise.resolve(s);
  }
  function upload(file) {
    var ext = TYPES[file.type];
    if (!ext) { note('النوع ده مش مدعوم. استخدم mp4 أو mov أو webm.', true); return; }
    if (file.size > MAX) { note('الملف ' + mb(file.size) + ', والحد ٤٨ ميجا.', true); return; }
    if (file.size === 0) { note('الملف فاضي.', true); return; }
    uploading = true; var sub = $('video-submit'), bar = $('video-upload-bar'), ref = $('video-source-ref');
    sub.disabled = true; bar.hidden = false; bar.value = 0; note('جارٍ الرفع… ٠٪');
    ensure().then(function (s) {
      var path = (s.user_id || 'owner') + '/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + ext;
      return new Promise(function (resolve, reject) {
        var x = new XMLHttpRequest();
        x.open('POST', base + '/storage/v1/object/' + BUCKET + '/' + path);
        x.setRequestHeader('apikey', String(cfg.anonKey || '')); x.setRequestHeader('Authorization', 'Bearer ' + s.access_token);
        x.setRequestHeader('x-upsert', 'false'); x.setRequestHeader('Content-Type', file.type);
        x.upload.onprogress = function (e) { if (e.lengthComputable) { var p = Math.round(e.loaded / e.total * 100); bar.value = p; note('جارٍ الرفع… ' + p + '٪'); } };
        x.onload = function () { if (x.status >= 200 && x.status < 300) resolve(path); else { var m = ''; try { m = JSON.parse(x.responseText).message || ''; } catch (e) { /* ignore */ } reject(new Error(x.status === 404 || /bucket/i.test(m) ? 'مساحة الفيديوهات لسه مش مجهّزة على السيرفر.' : x.status === 401 || x.status === 403 ? 'مفيش صلاحية رفع بالحساب ده.' : 'فشل الرفع (' + x.status + ').')); } };
        x.onerror = function () { reject(new Error('الاتصال اتقطع أثناء الرفع. جرّب تاني.')); };
        x.send(file);
      });
    }).then(function (path) {
      ref.value = path; var er0 = $('video-error'); if (er0) er0.hidden = true; note('اترفع بنجاح: ' + file.name + ' (' + mb(file.size) + '). دوس "حفظ" عشان يتسجّل.');
    }, function (e) { ref.value = ''; note(e.message || 'فشل الرفع.', true); }).then(function () { uploading = false; sub.disabled = false; bar.hidden = true; });
  }
  function start() {
    var dlg = $('video-dialog'), kind = $('video-source-kind'), form = $('video-form'); if (!dlg || !kind || !form) return;
    kind.addEventListener('change', refresh);
    new MutationObserver(function () { if (dlg.open) { var fi = $('video-file'); if (fi) fi.value = ''; refresh(); } }).observe(dlg, { attributes: true, attributeFilter: ['open'] });
    $('video-file').addEventListener('change', function (e) { var f = e.target.files && e.target.files[0]; if (f) { upload(f); e.target.value = ''; } });
    form.addEventListener('submit', function (e) {
      if (uploading) { e.preventDefault(); e.stopImmediatePropagation(); return; }
      if (kind.value === 'storage' && !$('video-source-ref').value.trim()) { e.preventDefault(); e.stopImmediatePropagation(); var er = $('video-error'); er.textContent = 'اختار ملف الفيديو الأول (أو غيّر المصدر).'; er.hidden = false; }
    }, true);
    refresh();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
