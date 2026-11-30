/* رفع فيديو من الجهاز لمساحة Supabase Storage الخاصة (bucket "videos") بجلسة المالك فقط — نسخة المعاينة.
   الجديد هنا: رفع قابل للاستكمال (TUS) بدفعات ٦ ميجا — لو النت قطع بيعيد المحاولة لوحده،
   ولو الصفحة اتقفلت، اختيار نفس الملف بيكمّل من مكانه. وشريط بيعرض النسبة والسرعة والوقت المتبقي.
   لو خادم TUS مش متاح بيرجع تلقائي للرفع العادي القديم.
   بعد الرفع بيتسجّل المسار كـ source_ref بنوع "storage"، والبوت بينزّله بنفسه وقت النشر. مفيش أي نشر هنا. */
(function () {
  'use strict';
  var R = window.AtharRemote, cfg = window.ATHAR_CONFIG || {};
  if (!R || !R.configured()) return;
  var BUCKET = 'videos', MAX = 48 * 1024 * 1024, TYPES = { 'video/mp4': 'mp4', 'video/quicktime': 'mov', 'video/webm': 'webm' };
  var CHUNK = 6 * 1024 * 1024, RESUME_KEY = 'athar.tus.v1', MAX_TRIES = 8;
  var base = String(cfg.supabaseUrl || '').replace(/\/+$/, ''), uploading = false;
  function $(id) { return document.getElementById(id); }
  function ar(v) { return String(v).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function mb(n) { return n < 1048576 ? Math.max(1, Math.round(n / 1024)) + ' ك.ب' : (n / 1048576).toFixed(1).replace(/\.0$/, '') + ' ميجا'; }
  function spd(bps) { return bps >= 1048576 ? ar((bps / 1048576).toFixed(1)) + ' ميجا/ث' : ar(Math.max(1, Math.round(bps / 1024))) + ' ك.ب/ث'; }
  function eta(sec) {
    if (!isFinite(sec) || sec <= 0) return '';
    if (sec < 60) return 'باقي حوالي ' + ar(Math.max(1, Math.ceil(sec))) + ' ثانية';
    var m = Math.ceil(sec / 60);
    return 'باقي حوالي ' + (m === 1 ? 'دقيقة' : m === 2 ? 'دقيقتين' : ar(m) + ' دقائق');
  }
  function note(t, bad) { var n = $('video-upload-note'); if (!n) return; n.textContent = t; n.style.color = bad ? 'var(--danger,#b3261e)' : ''; }
  function refresh() {
    var kind = $('video-source-kind'), f = $('video-upload-field'), ref = $('video-source-ref'); if (!kind || !f) return;
    var on = kind.value === 'storage';
    f.hidden = !on;
    ref.readOnly = on;
    if (on && !uploading) note(ref.value ? 'الملف المرفوع: ' + ref.value.split('/').pop() + ' (اختار ملف تاني لو عايز تبدله).' : 'mp4 أو mov أو webm، لحد ٤٨ ميجا. لو النت قطع في النص، اختار نفس الملف وهيكمّل من مكانه.');
  }
  function ensure() {
    var s = R.session();
    if (!s) return Promise.reject(new Error('سجّل الدخول بحساب المالك الأول.'));
    if (s.expires_at - Date.now() < 60000) return R.refresh().then(function () { return R.session(); });
    return Promise.resolve(s);
  }
  function saveResume(st) { try { if (st) localStorage.setItem(RESUME_KEY, JSON.stringify(st)); else localStorage.removeItem(RESUME_KEY); } catch (e) { /* التخزين غير متاح */ } }
  function readResume() { try { return JSON.parse(localStorage.getItem(RESUME_KEY) || 'null'); } catch (e) { return null; } }
  function b64(s) { return btoa(unescape(encodeURIComponent(s))); }
  function xhrReq(method, url, headers, body, onup) {
    return new Promise(function (resolve, reject) {
      var x = new XMLHttpRequest();
      x.open(method, url);
      Object.keys(headers).forEach(function (k) { x.setRequestHeader(k, headers[k]); });
      if (onup) x.upload.onprogress = onup;
      x.onload = function () { resolve(x); };
      x.onerror = function () { reject(new Error('network')); };
      x.ontimeout = function () { reject(new Error('network')); };
      x.timeout = 120000;
      x.send(body || null);
    });
  }
  function authH(s) { return { apikey: String(cfg.anonKey || ''), Authorization: 'Bearer ' + s.access_token }; }
  function tusCreate(s, file, path) {
    var h = authH(s);
    h['tus-resumable'] = '1.0.0';
    h['upload-length'] = String(file.size);
    h['upload-metadata'] = 'bucketName ' + b64(BUCKET) + ',objectName ' + b64(path) + ',contentType ' + b64(file.type);
    h['x-upsert'] = 'false';
    return xhrReq('POST', base + '/storage/v1/object/resumable', h).then(function (x) {
      if (x.status !== 201) throw new Error('tus-create-' + x.status);
      var loc = x.getResponseHeader('Location');
      if (!loc) throw new Error('tus-create-nolocation');
      return new URL(loc, base).href;
    });
  }
  function tusOffset(s, url) {
    var h = authH(s); h['tus-resumable'] = '1.0.0';
    return xhrReq('HEAD', url, h).then(function (x) {
      if (x.status >= 400) throw new Error('tus-head-' + x.status);
      return parseInt(x.getResponseHeader('Upload-Offset') || '0', 10) || 0;
    });
  }
  function tusPatch(s, url, off, blob, onup) {
    var h = authH(s);
    h['tus-resumable'] = '1.0.0';
    h['upload-offset'] = String(off);
    h['Content-Type'] = 'application/offset+octet-stream';
    return xhrReq('PATCH', url, h, blob, onup).then(function (x) {
      if (x.status !== 204) throw new Error('tus-patch-' + x.status);
      return parseInt(x.getResponseHeader('Upload-Offset') || String(off + blob.size), 10);
    });
  }
  function simpleUpload(s, file, path, paint) {
    return new Promise(function (resolve, reject) {
      var x = new XMLHttpRequest();
      x.open('POST', base + '/storage/v1/object/' + BUCKET + '/' + path);
      x.setRequestHeader('apikey', String(cfg.anonKey || ''));
      x.setRequestHeader('Authorization', 'Bearer ' + s.access_token);
      x.setRequestHeader('x-upsert', 'false');
      x.setRequestHeader('Content-Type', file.type);
      x.upload.onprogress = function (e) { if (e.lengthComputable) paint(e.loaded); };
      x.onload = function () {
        if (x.status >= 200 && x.status < 300) { resolve(path); return; }
        var m = ''; try { m = JSON.parse(x.responseText).message || ''; } catch (e) { /* ignore */ }
        reject(new Error(x.status === 404 || /bucket/i.test(m) ? 'مساحة الفيديوهات لسه مش مجهّزة على السيرفر.' : x.status === 401 || x.status === 403 ? 'مفيش صلاحية رفع بالحساب ده.' : 'فشل الرفع (' + x.status + ').'));
      };
      x.onerror = function () { reject(new Error('الاتصال اتقطع أثناء الرفع. جرّب تاني.')); };
      x.send(file);
    });
  }
  function upload(file) {
    var ext = TYPES[file.type];
    if (!ext) { note('النوع ده مش مدعوم. استخدم mp4 أو mov أو webm.', true); return; }
    if (file.size > MAX) { note('الملف ' + mb(file.size) + '، والحد ٤٨ ميجا.', true); return; }
    if (file.size === 0) { note('الملف فاضي.', true); return; }
    uploading = true;
    var sub = $('video-submit'), bar = $('video-upload-bar'), ref = $('video-source-ref');
    sub.disabled = true; bar.hidden = false; bar.value = 0;
    var samples = [];
    function paint(loaded) {
      var p = Math.min(100, Math.round(loaded / file.size * 100));
      bar.value = p;
      var now = Date.now();
      samples.push([now, loaded]);
      while (samples.length > 2 && now - samples[0][0] > 4000) samples.shift();
      var txt = 'جارٍ الرفع… ' + ar(p) + '٪';
      if (samples.length > 1) {
        var dB = samples[samples.length - 1][1] - samples[0][1], dT = (samples[samples.length - 1][0] - samples[0][0]) / 1000;
        if (dT > 0.4 && dB > 0) { var v = dB / dT; txt += ' — ' + spd(v) + ' — ' + eta((file.size - loaded) / v); }
      }
      note(txt);
    }
    ensure().then(function (s) {
      var path = (s.user_id || 'owner') + '/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + ext;
      var url = '', offset = 0, tries = 0;
      var saved = readResume();
      return Promise.resolve().then(function () {
        if (saved && saved.name === file.name && saved.size === file.size && saved.url) {
          return tusOffset(s, saved.url).then(function (off) {
            if (off > 0 && off < file.size) {
              url = saved.url; path = saved.path; offset = off;
              note('بنكمّل رفع نفس الملف من ' + ar(Math.round(off / file.size * 100)) + '٪…');
              paint(offset);
            }
          }, function () { /* جلسة الرفع القديمة انتهت — بداية جديدة */ });
        }
      }).then(function () {
        if (url) return;
        return tusCreate(s, file, path).then(function (u) {
          url = u;
          saveResume({ name: file.name, size: file.size, path: path, url: url, offset: 0 });
        });
      }).then(function () {
        function step() {
          if (offset >= file.size) return path;
          var end = Math.min(offset + CHUNK, file.size);
          return tusPatch(s, url, offset, file.slice(offset, end), function (e) {
            if (e.lengthComputable) paint(offset + e.loaded);
          }).then(function (newOff) {
            offset = newOff; tries = 0; paint(offset);
            saveResume({ name: file.name, size: file.size, path: path, url: url, offset: offset });
            return step();
          }, function (err) {
            tries++;
            if (tries > MAX_TRIES) throw err;
            note('النت فصل — بنحاول تاني لوحده (' + ar(tries) + '/' + ar(MAX_TRIES) + ')…');
            return new Promise(function (r) { setTimeout(r, Math.min(15000, 2000 * tries)); }).then(function () {
              return tusOffset(s, url).then(function (off) { offset = off; }, function () { /* نكمل بالإزاحة الحالية */ });
            }).then(step);
          });
        }
        return step();
      }).then(function () { return path; }, function (err) {
        if (/^tus-create-(404|405|501)/.test(err && err.message)) return simpleUpload(s, file, path, paint);
        throw err;
      });
    }).then(function (donePath) {
      saveResume(null);
      ref.value = donePath;
      var er0 = $('video-error'); if (er0) er0.hidden = true;
      note('اترفع بنجاح: ' + file.name + ' (' + mb(file.size) + '). دوس "حفظ" عشان يتسجّل.');
    }, function (e) {
      ref.value = '';
      var m = (e && e.message) || '';
      if (m === 'tus-create-401' || m === 'tus-create-403') note('مفيش صلاحية رفع بالحساب ده.', true);
      else if (/^tus-/.test(m) || m === 'network') note('الرفع وقف قبل ما يخلص. لما النت يستقر، اختار نفس الملف وهيكمّل من اللي وقف عنده.', true);
      else note(m || 'فشل الرفع.', true);
    }).then(function () { uploading = false; sub.disabled = false; bar.hidden = true; });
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
