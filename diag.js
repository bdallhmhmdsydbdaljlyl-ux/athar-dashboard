/* فحص اتصال الموقع — ملف مستقل، مفيش فيه أي كتابة على السيرفر */
(function () {
  'use strict';
  var U = 'https://nmtqcvwklxvswjfvolrm.supabase.co';
  var K = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5tdHFjdndrbHh2c3dqZnZvbHJtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU1MTQzOTcsImV4cCI6MjExMTA5MDM5N30.4H0mf1tue77co_dLDExmdyqJyBAFh1VmYsp0GWHUfoY';
  var T1 = 10000, T2 = 8000;
  var checks = [], state = { running: false, done: false };

  function $(id) { return document.getElementById(id); }
  function now() { return (window.performance && performance.now) ? performance.now() : Date.now(); }
  function ms(x) { return Math.round(x) + ' ms'; }
  function bust(u) { return u + (u.indexOf('?') < 0 ? '?' : '&') + 't=' + Date.now(); }

  function fetchProbe(url, opts, timeoutMs) {
    return new Promise(function (resolve) {
      var t0 = now(), done = false, ctrl = null, timer = null;
      function fin(o) {
        if (done) return;
        done = true;
        if (timer) clearTimeout(timer);
        o.ms = now() - t0;
        resolve(o);
      }
      try { ctrl = new AbortController(); } catch (e) { ctrl = null; }
      timer = setTimeout(function () {
        try { if (ctrl) ctrl.abort(); } catch (e) {}
        fin({ ok: false, err: 'timeout', timeout: timeoutMs });
      }, timeoutMs);
      var o = { method: (opts && opts.method) || 'GET', cache: 'no-store' };
      if (opts && opts.headers) o.headers = opts.headers;
      if (opts && opts.body) o.body = opts.body;
      if (ctrl) o.signal = ctrl.signal;
      try {
        fetch(url, o).then(function (r) {
          return r.text().then(function (t) {
            fin({ ok: r.ok, status: r.status, size: t.length, body: t });
          });
        }).catch(function (e) {
          var name = (e && e.name) || '';
          fin({ ok: false, err: name === 'AbortError' ? 'timeout' : ((e && e.message) || 'network') });
        });
      } catch (e) {
        fin({ ok: false, err: String((e && e.message) || e) });
      }
    });
  }

  var SUPA_HDR = { apikey: K, Authorization: 'Bearer ' + K, 'Content-Type': 'application/json' };

  var DEFS = [
    { key: 'site', label: 'الموقع نفسه (config.js)', run: function (t) { return fetchProbe(bust('/config.js'), {}, t); } },
    { key: 'page', label: 'صفحة الأرشيف (/archive)', run: function (t) { return fetchProbe(bust('/archive'), {}, t); } },
    { key: 'data1', label: 'سيرفر البيانات — طلب صغير', run: function (t) {
        return fetchProbe(U + '/rest/v1/archive_public?select=id&limit=1', { headers: SUPA_HDR }, t);
      } },
    { key: 'data2', label: 'سيرفر البيانات — كل المقاطع (نفس طلب الموقع)', run: function (t) {
        return fetchProbe(U + '/rest/v1/archive_public?select=*&order=recorded_on.desc.nullslast,id.desc&limit=1000', { headers: SUPA_HDR }, t);
      } },
    { key: 'home', label: 'بيانات الصفحة الرئيسية', run: function (t) {
        return fetchProbe(U + '/rest/v1/rpc/public_home', { method: 'POST', headers: SUPA_HDR, body: '{}' }, t);
      } }
  ];

  function verdictFor(r) {
    var site = r.site, page = r.page, d1 = r.data1, d2 = r.data2, home = r.home;
    var siteOk = site && site.ok;
    var dataOk = (d1 && d1.ok) && (d2 && d2.ok);
    var slow = (d2 && d2.ok && d2.ms > 5000) || (d1 && d1.ok && d1.ms > 5000);
    if (!siteOk) {
      return {
        level: 'bad',
        t: 'الصفحة نفسها مش بترد من الشبكة دي',
        s: 'طلب ملف صغير من نفس الموقع فشل أو خد مهلة. يعني المشكلة في الوصول للموقع من الشبكة اللي انت عليها (حجب أو خط ضعيف)، مش في بيانات الأرشيف. جرّب على الواي فاي وعلى الموبايل داتا وقارن، وابعتلي التقرير ده.'
      };
    }
    if (!dataOk) {
      return {
        level: 'bad',
        t: 'الموقع وصل، لكن سيرفر البيانات مش وصل',
        s: 'الصفحة والملفات نزلت، لكن طلبات البيانات (Supabase) فشلت أو خدت مهلة. ده معناه إن المحتوى مش هيظهر مهما عملت تحديث، والمشكلة في الوصول لسيرفر البيانات من الشبكة دي.'
      };
    }
    if (slow) {
      return {
        level: 'warn',
        t: 'الاتصال شغال لكن بطيء جدًا',
        s: 'كل الطلبات نجحت، بس طلب المقاطع خد وقت طويل. لو التأخير زاد ممكن الصفحة تقف على «بيتحمّل» عندك. جرّب تاني على شبكة تانية للمقارنة.'
      };
    }
    if (home && !home.ok) {
      return {
        level: 'warn',
        t: 'الأرشيف شغال، بس بيانات الصفحة الرئيسية ليها مشكلة',
        s: 'طلب المقاطع نجح، لكن طلب بيانات الصفحة الرئيسية فشل. ابعتلي التقرير.'
      };
    }
    return {
      level: 'ok',
      t: 'الاتصال سليم من الجهاز ده دلوقتي',
      s: 'كل الطلبات نجحت. لو الموقع لسه واقف عندك، يبقى المشكلة في نسخة قديمة متخزنة على المتصفح أو في تاب قديم مفتوح — افتح تاب خاص (Incognito) وجرّب، أو اقفل التاب وافتحه من جديد.'
    };
  }

  function envText() {
    var c = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    var lines = [];
    lines.push('المتصفح: ' + navigator.userAgent);
    lines.push('مقاس: ' + window.innerWidth + '×' + window.innerHeight + ' · dpr ' + (window.devicePixelRatio || '?'));
    lines.push('أونلاين: ' + (navigator.onLine ? 'نعم' : 'لأ') + ' · توقيت: ' + new Date().toString());
    if (c) lines.push('الشبكة: ' + (c.effectiveType || '?') + ' · نزول ' + (c.downlink || '?') + 'Mbps · rtt ' + (c.rtt || '?') + 'ms' + (c.saveData ? ' · موفّر بيانات' : ''));
    else lines.push('الشبكة: المتصفح مش بيقول تفاصيلها');
    var st = 'متاح';
    try { localStorage.setItem('__d', '1'); localStorage.removeItem('__d'); } catch (e) { st = 'مقفول (' + ((e && e.name) || 'خطأ') + ')'; }
    lines.push('التخزين: ' + st);
    return lines.join('\n');
  }

  function detailLine(kind, r) {
    if (!r) return 'لسه';
    if (r.ok) return 'تمام · ' + (r.status || 200) + ' · ' + ms(r.ms) + (r.size ? ' · ' + Math.round(r.size / 1024) + ' ك.ب' : '');
    if (r.err === 'timeout') return 'مهلة (' + Math.round((r.timeout || T1) / 1000) + ' ث) · ' + ms(r.ms);
    var why = r.err || '';
    if (r.status && r.body) { var b = String(r.body).replace(/\s+/g, ' ').slice(0, 90); if (b) why = b; }
    return 'فشل' + (r.status ? ' · ' + r.status : '') + ' · ' + ms(r.ms) + (why ? ' · ' + why : '');
  }

  function render() {
    var rows = $('rows');
    if (rows) {
      var h = '';
      for (var i = 0; i < DEFS.length; i++) {
        var d = DEFS[i], r = state[d.key], cls = 'run', txt = 'بيجرب…';
        if (r) { cls = r.ok ? 'ok' : 'bad'; txt = detailLine(d.key, r); }
        h += '<div class="row"><span class="dot ' + cls + '"></span><span class="n">' + d.label + '</span><span class="s">' + txt + '</span></div>';
      }
      rows.innerHTML = h;
    }
    if (state.done) {
      var v = verdictFor(state);
      var el = $('verdict');
      el.textContent = v.t;
      el.style.color = v.level === 'ok' ? '#0F7558' : (v.level === 'warn' ? '#8A6A16' : '#B23B2E');
      $('vsub').textContent = v.s;
      $('rep').textContent = reportText(v);
    }
    var e = $('env');
    if (e) e.textContent = envText();
  }

  function reportText(v) {
    var L = [];
    L.push('تقرير فحص أثر — ' + new Date().toISOString());
    L.push('الحكم: ' + v.t);
    for (var i = 0; i < DEFS.length; i++) {
      var d = DEFS[i], r = state[d.key];
      L.push('- ' + d.label + ': ' + detailLine(d.key, r));
    }
    L.push(envText().replace(/\n/g, ' | '));
    return L.join('\n');
  }

  function run() {
    if (state.running) return;
    state.running = true; state.done = false;
    state = { running: true, done: false };
    $('verdict').textContent = 'بيفحص…';
    $('verdict').style.color = '';
    $('vsub').textContent = '';
    $('rep').textContent = '—';
    render();

    var jobs = DEFS.map(function (d) {
      return d.run(T1).then(function (r) {
        if (r.ok) return r;
        return d.run(T2).then(function (r2) { return r2; });
      }).then(function (r) {
        state[d.key] = r;
        render();
        return r;
      });
    });

    Promise.all(jobs).then(function () {
      state.running = false; state.done = true;
      render();
    }, function () {
      state.running = false; state.done = true;
      render();
    });
  }

  function wire() {
    var cp = $('cp');
    if (cp) cp.onclick = function () {
      var txt = $('rep').textContent || '';
      var ok = function () { cp.textContent = 'اتنسخ'; setTimeout(function () { cp.textContent = 'انسخ التقرير'; }, 1800); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(ok, function () { fallbackCopy(txt, ok); });
      } else fallbackCopy(txt, ok);
    };
    var ag = $('again');
    if (ag) ag.onclick = function () { state = { running: false, done: false }; run(); };
  }

  function fallbackCopy(txt, ok) {
    try {
      var ta = document.createElement('textarea');
      ta.value = txt; ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:-1000px;left:0';
      document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, txt.length);
      document.execCommand('copy'); document.body.removeChild(ta); ok();
    } catch (e) {}
  }

  function boot() { wire(); run(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
