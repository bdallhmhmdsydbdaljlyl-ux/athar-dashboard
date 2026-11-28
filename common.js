window.XI = (function () {
  var AR = function (n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); };
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  // يحقن قسم قبل أول .card في #view لو عنوانها فيه كلمة معينة. mk() بيرجع عنصر.
  function inject(id, match, build, onMount) {
    function mount() {
      var view = document.getElementById('view'); if (!view) return;
      if (view.querySelector('#' + id)) return;
      var cards = view.querySelectorAll('.card__title'), card = null;
      for (var i = 0; i < cards.length; i++) if (cards[i].textContent.indexOf(match) > -1) { card = cards[i].closest('.card'); break; }
      if (!card) return;
      var el = document.createElement('section'); el.id = id; el.className = 'xi'; build(el);
      card.parentNode.insertBefore(el, card); if (onMount) onMount(el);
    }
    function start() { var v = document.getElementById('view'); if (!v) return; new MutationObserver(mount).observe(v, { childList: true, subtree: true }); mount(); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  }
  return { AR: AR, esc: esc, inject: inject };
})();
