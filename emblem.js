/* إمالة الشعار: ماوس/لمس (سحب) + جيروسكوب لو متاح من غير إذن (أندرويد). لو مفيش مدخل يفضل يتمايل لوحده.
   بيقف لما التاب يتخبّى. ~40 سطر، من غير مكتبات. */
(function () {
  'use strict';
  var HTML = (function () {
    var l = ''; for (var i = 0; i < 8; i++) l += '<i class="emblem3d__l" style="--i:' + i + '"></i>';
    return l + '<i class="emblem3d__l is-top" style="--i:8"></i><i class="emblem3d__em"></i><span class="emblem3d__word">أثر</span>';
  })();
  window.AtharEmblem = function (host, opts) {
    opts = opts || {};
    host.classList.add('emblem3d', 'is-idle');
    if (opts.mini) host.classList.add('emblem3d--mini');
    host.setAttribute('aria-hidden', 'true');
    host.innerHTML = '<span class="emblem3d__floor"></span><div class="emblem3d__stage">' + HTML + '</div>';
    if (opts.mini || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    /* حلقة واحدة بتنعّم الحركة (lerp) بدل ما نبدّل بين أنيميشن CSS وtransform مباشر (ده كان بيعمل قفزة ورعشة).
       الهدف = تمايل بطيء لوحده، أو لمس/سحب، أو جيروسكوب مفلتر. بتقف لما التاب يتخبّى أو الشعار برّه الشاشة أو الصفحة بتتسكرول. */
    var stage = host.querySelector('.emblem3d__stage');
    host.classList.remove('is-idle');
    var COARSE = matchMedia('(pointer: coarse)').matches;   // موبايل: من غير تمايل ذاتي ولا جيروسكوب (كان بيرعّش ويخفي الطبقات وقت السكرول)
    var cur = { x: 50, z: -16 }, tgt = { x: 50, z: -16 }, mode = 'idle', holdUntil = 0, running = false, bounceT0 = -1e9, bounceDir = 1, visible = true, last = 0, scrolling = 0, g = { x: 0, y: 0, ok: false };
    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function frame(ts) {
      running = false;
      if (document.hidden || !visible || !host.isConnected) return;
      var now = ts || performance.now();
      if (mode !== 'idle' && now > holdUntil) mode = 'idle';
      if (COARSE) {   // موبايل: نطّة قصيرة ثابتة بعد كل لمسة (من غير إمالة تابعة للإصبع)، وبتتكرر بأمان
        var bt = (now - bounceT0) / 1000;
        if (bt >= 0 && bt < 0.9) { var am = Math.exp(-4 * bt) * Math.sin(bt * 11); tgt.x = 50 - 12 * am; tgt.z = -16 + bounceDir * 16 * am; }
        else { tgt.x = 50; tgt.z = -16; if (Math.abs(cur.x - 50) < 0.05 && Math.abs(cur.z + 16) < 0.05) return; }
        if (now < scrolling) { schedule(); return; }
        cur.x += (tgt.x - cur.x) * 0.5; cur.z += (tgt.z - cur.z) * 0.5;
        stage.style.transform = 'rotateX(' + cur.x.toFixed(2) + 'deg) rotateZ(' + cur.z.toFixed(2) + 'deg)';
        schedule(); return;
      }
      if (mode === 'idle' && COARSE) { tgt.x = 50; tgt.z = -16; if (Math.abs(cur.x - 50) < 0.05 && Math.abs(cur.z + 16) < 0.05) return; }
      else if (mode === 'idle') { var ph = now / 9000 * Math.PI * 2; tgt.x = 50 + Math.sin(ph) * 4; tgt.z = -1 + Math.sin(ph + 1.2) * 15; }
      if (now < scrolling) { schedule(); return; }          // أثناء السكرول: ثبّت الشعار
      var k = mode === 'idle' ? 0.06 : (COARSE ? 0.3 : 0.18);
      cur.x += (tgt.x - cur.x) * k; cur.z += (tgt.z - cur.z) * k;
      stage.style.transform = 'rotateX(' + cur.x.toFixed(2) + 'deg) rotateZ(' + cur.z.toFixed(2) + 'deg)';
      schedule();
    }
    function schedule() { if (!running) { running = true; requestAnimationFrame(frame); } }
    function aim(nx, ny, ms, amp) { amp = amp || 1; mode = 'user'; holdUntil = performance.now() + ms; tgt.x = 50 - ny * 12 * amp; tgt.z = nx * 26 * amp; schedule(); }
    function fromPointer(e) { var r = host.getBoundingClientRect(); aim(clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1), clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1), 2500); }
    if (!COARSE) host.addEventListener('pointermove', fromPointer);
    host.addEventListener('pointerdown', function (e) {
      if (COARSE) { var r0 = host.getBoundingClientRect(); bounceDir = e.clientX < r0.left + r0.width / 2 ? -1 : 1; bounceT0 = performance.now(); scrolling = 0; schedule(); return; }
      var r = host.getBoundingClientRect(); aim(clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1), clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1), 2500, 1); });
    window.addEventListener('scroll', function () { scrolling = performance.now() + 120; }, { passive: true, capture: true });
    if (!COARSE) window.addEventListener('deviceorientation', function (e) {
      if (e.gamma == null || e.beta == null || document.hidden || !host.isConnected) return;
      // فلتر تمرير منخفض + منطقة ميتة عشان رعشة الإيد ما تحرّكش الشعار
      var nx = clamp(e.gamma / 40, -1, 1), ny = clamp((e.beta - 45) / 40, -1, 1);
      if (!g.ok) { g.x = nx; g.y = ny; g.ok = true; }
      g.x += (nx - g.x) * 0.1; g.y += (ny - g.y) * 0.1;
      if (Math.abs(nx - g.x) > 0.04 || mode === 'user') return;
      if (Math.abs(g.x) < 0.06 && Math.abs(g.y) < 0.06) return;
      mode = 'user'; holdUntil = performance.now() + 1200; tgt.x = 50 - g.y * 8; tgt.z = g.x * 18;
    }, { passive: true });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) schedule(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) schedule(); }).observe(host);
    schedule();
  };
})();
