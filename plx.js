/* يحرّك طبقات الهيرو: --px/--py من -1 إلى 1 (ماوس، سحب باللمس، أو جيروسكوب). rAF واحد، يقف لما التاب يتخبّى. */
(function () {
  'use strict';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var raf = 0, nx = 0, ny = 0;
  function set(x, y) {
    nx = x; ny = y;
    if (raf) return;
    raf = requestAnimationFrame(function () {
      raf = 0;
      var h = document.querySelector('.hero');
      if (h) { h.style.setProperty('--px', nx.toFixed(2)); h.style.setProperty('--py', ny.toFixed(2)); }
    });
  }
  document.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1); }, { passive: true });
  if (!matchMedia('(pointer: coarse)').matches) window.addEventListener('deviceorientation', function (e) {
    if (e.gamma == null || document.hidden) return;
    set(Math.max(-1, Math.min(1, e.gamma / 30)), Math.max(-1, Math.min(1, (e.beta - 45) / 30)));
  }, { passive: true });
})();
