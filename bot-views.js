/* شاشات أدوات البوت: بتسجّل الوحدات الخمسة وشاشاتها في هيكل الداشبورد.
   تُحمَّل قبل config.js (بعد سطر window.ATHAR_MODULES) عشان app.js يلاقي الأسماء جاهزة. */
(function () {
  'use strict';

  var MODULES = ['schedule', 'mosques', 'recitations', 'reminders', 'automessages'];
  window.ATHAR_MODULES = Array.isArray(window.ATHAR_MODULES) ? window.ATHAR_MODULES : [];
  MODULES.forEach(function (name) {
    if (window.ATHAR_MODULES.indexOf(name) < 0) window.ATHAR_MODULES.push(name);
  });

  /* [الاسم, الأيقونة, العنوان, الوصف] */
  var VIEWS = [
    ['schedule', 'calendar', 'جدول الشيخ', 'مواعيد الخطب والدروس'],
    ['mosques', 'grid', 'المساجد', 'المساجد والتلاوات المسجلة'],
    ['recitations', 'activity', 'التلاوات', 'تلاوات القناة ومزامنتها'],
    ['reminders', 'bell', 'اشتراكات التذكير', 'المشتركون في تذكيرات البوت'],
    ['automessages', 'message', 'الرسائل التلقائية', 'رسائل البوت المجدولة']
  ];

  function icon(name) {
    return '<svg class="icon" aria-hidden="true"><use href="#i-' + name + '"></use></svg>';
  }

  function style() {
    if (document.getElementById('athar-bot-views-styles')) return;
    var s = document.createElement('style');
    s.id = 'athar-bot-views-styles';
    s.textContent = [
      '.bot-tabs{display:flex;gap:6px;overflow-x:auto;padding:6px;margin-block-end:14px;background:var(--surface-2);border:1px solid var(--border);border-radius:var(--r-full);scrollbar-width:none}',
      '.bot-tabs::-webkit-scrollbar{display:none}',
      '.bot-tabs a{flex:0 0 auto;display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border-radius:var(--r-full);color:var(--text-2);font-size:var(--fs-sm);font-weight:600;text-decoration:none;white-space:nowrap}',
      '.bot-tabs a:hover{background:var(--surface-3);color:var(--text)}',
      '.bot-tabs a[aria-current="page"]{background:var(--brand);color:#fff}',
      '.bot-tabs .icon{inline-size:16px;block-size:16px}',
      '@media (max-width:600px){.bot-tabs a{padding:7px 11px;font-size:var(--fs-xs)}}'
    ].join('');
    document.head.appendChild(s);
  }

  function tabsHTML(active) {
    return '<nav class="bot-tabs" aria-label="أدوات البوت">' + VIEWS.map(function (v) {
      return '<a href="#/' + v[0] + '"' + (v[0] === active ? ' aria-current="page"' : '') + '>' +
        icon(v[1]) + '<span>' + v[2] + '</span></a>';
    }).join('') + '</nav>';
  }

  window.AtharViews = window.AtharViews || {};
  VIEWS.forEach(function (v) {
    window.AtharViews[v[0]] = {
      meta: [v[3], v[2]],
      render: function () { style(); return tabsHTML(v[0]) + '<div data-slot="' + v[0] + '"></div>'; },
      bind: function () {}
    };
  });

  function addNav() {
    var nav = document.getElementById('nav');
    if (!nav || nav.querySelector('[data-view="schedule"]')) return;
    var anchor = nav.querySelector('.nav__label');
    var frag = document.createDocumentFragment();
    var label = document.createElement('p');
    label.className = 'nav__label';
    label.textContent = 'أدوات البوت';
    frag.appendChild(label);
    VIEWS.forEach(function (v) {
      var a = document.createElement('a');
      a.className = 'nav__item';
      a.href = '#/' + v[0];
      a.setAttribute('data-view', v[0]);
      a.innerHTML = icon(v[1]) + '<span>' + v[2] + '</span>';
      frag.appendChild(a);
    });
    if (anchor && anchor.parentNode === nav) nav.insertBefore(frag, anchor);
    else nav.appendChild(frag);

    var bn = document.querySelector('#bottomNav ul');
    if (bn && !bn.querySelector('[data-view="schedule"]')) {
      var li = document.createElement('li');
      li.innerHTML = '<a href="#/schedule" data-view="schedule">' + icon('calendar') + 'الأدوات</a>';
      bn.insertBefore(li, bn.lastElementChild);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addNav);
  else addNav();
})();
