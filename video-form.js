/* نموذج «فيديو جديد»: العنوان وحده هو الإجباري، وباقي الحقول في قسم مطوي.
   المصدر الافتراضي لفيديو جديد: معرّف الملف على تيليجرام. أزرار هاشتاجات سريعة.
   من غير ما نغيّر معرّفات الحقول، فمنطق الحفظ الحالي في app.js شغال زي ما هو. */
(function () {
  'use strict';
  var TAGS = ['#مقتطفات', '#خطبة_الجمعة', '#تلاوات'];
  var done = false;

  function $(id) { return document.getElementById(id); }

  function build() {
    if (done) return true;
    var dialog = $('video-dialog'), body = dialog && dialog.querySelector('.modal__body'), title = $('video-title');
    if (!body || !title) return false;
    var titleField = title.closest('.field');
    var kids = Array.prototype.slice.call(body.children).filter(function (el) {
      return el !== titleField && el.id !== 'video-error' && !el.contains(titleField);
    });
    var det = document.createElement('details');
    det.className = 'vf-more';
    det.id = 'video-more';
    var sum = document.createElement('summary');
    sum.textContent = 'تفاصيل إضافية (اختياري): الفكرة، الكابشن، الهاشتاجات، الشيخ، المسجد';
    det.appendChild(sum);
    var wrap = document.createElement('div');
    wrap.className = 'vf-more__body';
    det.appendChild(wrap);
    kids.forEach(function (el) { wrap.appendChild(el); });
    titleField.insertAdjacentElement('afterend', det);

    var tagInput = $('video-hashtags');
    if (tagInput) {
      var row = document.createElement('div');
      row.className = 'vf-tags';
      row.setAttribute('role', 'group');
      row.setAttribute('aria-label', 'هاشتاجات سريعة');
      TAGS.forEach(function (t) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn btn--sm vf-tag';
        b.textContent = t;
        b.addEventListener('click', function () {
          var cur = tagInput.value.trim().split(/\s+/).filter(Boolean);
          if (cur.indexOf(t) < 0) cur.push(t);
          tagInput.value = cur.join(' ');
          tagInput.dispatchEvent(new Event('input', { bubbles: true }));
        });
        row.appendChild(b);
      });
      tagInput.insertAdjacentElement('afterend', row);
    }
    var lbl = document.querySelector('label[for="video-source-kind"]');
    if (lbl) lbl.textContent = 'مصدر الملف للنشر';
    var tg = document.querySelector('#video-source-kind option[value="telegram_file"]');
    if (tg) tg.textContent = 'معرّف الملف على تيليجرام (File ID)';
    var sub = dialog.querySelector('.modal__sub');
    if (sub) sub.textContent = 'اكتب العنوان بس. باقي التفاصيل اختيارية.';
    done = true;
    return true;
  }

  /* لما النموذج يتفتح: فيديو جديد = المصدر معرّف الملف والقسم مطوي. تعديل = القسم مفتوح لو فيه بيانات. */
  function onOpen() {
    if (!build()) return;
    var det = $('video-more'), isNew = ($('video-dialog-title') || {}).textContent === 'فيديو جديد';
    if (isNew) {
      det.open = false;
      var sk = $('video-source-kind');
      if (sk) { sk.value = 'telegram_file'; sk.dispatchEvent(new Event('change', { bubbles: true })); }
    } else {
      det.open = !!(($('video-caption') || {}).value || ($('video-hashtags') || {}).value || ($('video-topic') || {}).value ||
        ($('video-sheikh') || {}).value || ($('video-mosque') || {}).value || ($('video-source-ref') || {}).value);
    }
  }

  function init() {
    var dialog = $('video-dialog');
    if (!dialog) return;
    build();
    new MutationObserver(function () { if (dialog.hasAttribute('open')) setTimeout(onOpen, 0); })
      .observe(dialog, { attributes: true, attributeFilter: ['open'] });
    var s = document.createElement('style');
    s.textContent = '#video-caption{resize:none}.vf-more{border:1px solid var(--border,#e5e0d5);border-radius:12px;padding:0 12px;background:var(--surface-2,transparent)}' +
      '.vf-more>summary{cursor:pointer;padding:12px 0;font-size:13px;font-weight:600;color:var(--text-2,#555);list-style:none}' +
      '.vf-more>summary::-webkit-details-marker{display:none}.vf-more>summary::before{content:"▸ ";color:#0F7558}.vf-more[open]>summary::before{content:"▾ "}' +
      '.vf-more__body{display:flex;flex-direction:column;gap:14px;padding:0 0 14px}' +
      '.vf-tags{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.vf-tag{min-height:36px}';
    document.head.appendChild(s);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
