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
    var stage = host.querySelector('.emblem3d__stage'), raf = 0, t = null;
    function apply(nx, ny) {                        // nx, ny بين -1 و1
      host.classList.remove('is-idle');
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        stage.style.transform = 'rotateX(' + (50 - ny * 14).toFixed(1) + 'deg) rotateZ(' + (nx * 30).toFixed(1) + 'deg)';
      });
      clearTimeout(t); t = setTimeout(function () { stage.style.transform = ''; host.classList.add('is-idle'); }, 4000);
    }
    function fromPointer(e) { var r = host.getBoundingClientRect(); apply(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1); }
    host.addEventListener('pointermove', fromPointer);
    host.addEventListener('pointerdown', fromPointer);
    window.addEventListener('deviceorientation', function (e) {
      if (e.gamma == null || document.hidden) return;
      apply(Math.max(-1, Math.min(1, e.gamma / 35)), Math.max(-1, Math.min(1, (e.beta - 45) / 35)));
    }, { passive: true });
    document.addEventListener('visibilitychange', function () { host.style.animationPlayState = document.hidden ? 'paused' : ''; stage.style.animationPlayState = document.hidden ? 'paused' : ''; });
  };
})();
