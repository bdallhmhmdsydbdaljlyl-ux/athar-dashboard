/* القائمة السفلية "المزيد": كل الأقسام في ورقة تطلع من تحت، بدل شريط مزدحم. */
(function () {
  'use strict';
  var GROUPS = [
    ['الأرشيف', [['archive', 'video', 'أرشيف الدروس والخطب'], ['suggestions', 'video', 'الدعوات والاقتراحات']]],
    ['النشر والمحتوى', [['videos', 'video', 'الفيديوهات'], ['captions', 'quote', 'الكابشنات'], ['commands', 'clock', 'الأوامر والجدولة']]],
    ['البوت', [['schedule', 'calendar', 'جدول الشيخ'], ['mosques', 'grid', 'المساجد'], ['recitations', 'pulse', 'التلاوات'], ['reminders', 'bell', 'اشتراكات التذكير'], ['automessages', 'bot', 'الرسائل التلقائية'], ['sendperson', 'bot', 'رسالة لشخص']]],
    ['الأرقام', [['stats', 'chart', 'الإحصائيات'], ['activity', 'pulse', 'سجل النشاط']]],
    ['البيانات', [['data', 'database', 'النسخ الاحتياطي والبيانات']]]
  ];
  var MAIN = ['home', 'bot', 'videos'];
  function icon(n) { return '<svg class="icon" aria-hidden="true"><use href="#i-' + n + '"></use></svg>'; }
  var btn = document.getElementById('moreBtn');
  if (!btn) return;
  var sheet = document.createElement('div');
  sheet.className = 'moresheet'; sheet.id = 'moreSheet'; sheet.hidden = true;
  sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-label', 'كل الأقسام');
  var html = '<div class="moresheet__scrim" data-more="close"></div><div class="moresheet__panel"><div class="moresheet__grip"></div><div class="moresheet__body">';
  GROUPS.forEach(function (g) {
    html += '<h3 class="moresheet__h">' + g[0] + '</h3><div class="moresheet__grid">';
    g[1].forEach(function (it) { html += '<a class="moresheet__item" href="#/' + it[0] + '" data-view="' + it[0] + '">' + icon(it[1]) + '<span>' + it[2] + '</span></a>'; });
    html += '</div>';
  });
  html += '<button type="button" class="moresheet__out" data-more="signout">' + icon('close') + 'تسجيل الخروج</button></div></div>';
  sheet.innerHTML = html;
  document.body.appendChild(sheet);
  function open() { sheet.hidden = false; btn.setAttribute('aria-expanded', 'true'); document.documentElement.classList.add('more-open'); }
  function close() { sheet.hidden = true; btn.setAttribute('aria-expanded', 'false'); document.documentElement.classList.remove('more-open'); }
  btn.addEventListener('click', function () { sheet.hidden ? open() : close(); });
  sheet.addEventListener('click', function (e) {
    var t = e.target.closest('[data-more],a');
    if (!t) return;
    if (t.getAttribute('data-more') === 'signout') { var so = document.querySelector('#nav [data-ops="signout"]'); close(); if (so) so.click(); return; }
    close();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !sheet.hidden) close(); });
  function mark() {
    var v = (location.hash.replace(/^#\//, '').split(/[/?]/)[0]) || 'home';
    var inMore = MAIN.indexOf(v) < 0 && v !== 'search';
    btn.classList.toggle('is-active', inMore);
    var cur = sheet.querySelectorAll('.moresheet__item');
    for (var i = 0; i < cur.length; i++) cur[i].classList.toggle('is-active', cur[i].getAttribute('data-view') === v);
  }
  window.addEventListener('hashchange', mark); mark();
  setInterval(mark, 1000);
})();

/* مهلة التحميل: لو أي صفحة فضلت على «جارٍ التحميل…» أكتر من 20 ثانية نعرض رسالة واضحة بدل تحميل لا ينتهي. */
(function () {
  var since = 0;
  setInterval(function () {
    var view = document.getElementById('view');
    if (!view) return;
    var loadingEl = Array.prototype.find.call(view.querySelectorAll('p.muted'), function (p) { return p.textContent.trim() === 'جارٍ التحميل…'; });
    if (!loadingEl) { since = 0; return; }
    if (!since) { since = Date.now(); return; }
    if (Date.now() - since > 20000) {
      since = 0;
      loadingEl.innerHTML = 'التحميل أخذ وقت أطول من المعتاد. تأكد من الاتصال وسجّل الدخول بحساب المالك، وبعدين <a href="" onclick="location.reload();return false">حدّث الصفحة</a>.';
    }
  }, 2000);
})();
