/* واجهة الزائر العامة: الرئيسية العامة + الأرشيف + دخول/حساب اختياري. المدير (uid محدد) بيشوف اللوحة الأصلية زي ما هي. */
(function () {
  'use strict';
  var R = window.AtharRemote, cfg = window.ATHAR_CONFIG || {};
  var ADMIN_UID = '5a3f8ae8-a698-461d-be65-548ebf2210e2';
  var base = String(cfg.supabaseUrl || '').replace(/\/+$/, ''), anon = String(cfg.anonKey || '');
  var VKEY = 'athar.visitor.v1', AKEY = 'athar.session.v1';
  var BOT = 'https://athar-archive-bot.onrender.com';
  var qs = location.search || '';
  function jget(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function adminSession() { var s = R && R.session && R.session(); return s && s.user_id === ADMIN_UID ? s : null; }

  /* صفحة الأرشيف جوه لوحة المدير (إضافة بس) */
  window.AtharViews = window.AtharViews || {};
  window.AtharViews.suggestions = {
    meta: { title: 'الدعوات والاقتراحات', sub: 'اللي الزوار بعتوه من الموقع' },
    render: function () { return '<div id="sg-box" class="card" style="padding:14px">بيتحمّل…</div>'; },
    bind: function () {
      var box = document.getElementById('sg-box'); if (!box || !R || !R.select) return;
      var K = { invite: 'دعوة للشيخ', site: 'اقتراح للموقع', bot: 'اقتراح للبوت' };
      var WAKEY = 'athar.sheikh.wa';
      var cn = document.createElement('button'); cn.className = 'btn btn--ghost btn--sm'; cn.style.marginBottom = '8px'; cn.textContent = 'تغيير رقم واتساب الشيخ';
      cn.onclick = function () {
        var cur = ''; try { cur = localStorage.getItem(WAKEY) || ''; } catch (e) {}
        var n = String(window.prompt('رقم واتساب الشيخ الحالي: ' + (cur || 'لسه متسجلش') + '\nاكتب الرقم الجديد بالكود الدولي من غير +، أو سيبه فاضي للمسح.') || '').replace(/\D/g, '');
        try { if (n) localStorage.setItem(WAKEY, n); else localStorage.removeItem(WAKEY); } catch (e) {}
      };
      box.appendChild(cn);
      R.select('site_suggestions', 'select=id,kind,message,name,created_at&order=created_at.desc&limit=100').then(function (rows) {
        box.textContent = '';
        if (!rows || !rows.length) { box.textContent = 'لسه ما وصلش حاجة.'; return; }
        rows.forEach(function (r) {
          var d = document.createElement('div'); d.style.cssText = 'padding:10px 0;border-bottom:1px solid #E4DED0';
          var h = document.createElement('b'); h.textContent = (K[r.kind] || r.kind) + (r.name ? ' · ' + r.name : '');
          var s = document.createElement('small'); s.style.cssText = 'display:block;color:#7E8A84;margin:2px 0'; s.textContent = new Date(r.created_at).toLocaleString('ar-EG', { timeZone: 'Africa/Cairo' });
          var m = document.createElement('p'); m.style.cssText = 'white-space:pre-wrap;line-height:1.7'; m.textContent = r.message;
          var wb = document.createElement('button'); wb.className = 'btn btn--primary btn--sm'; wb.style.marginTop = '6px'; wb.textContent = 'ابعت للشيخ واتساب';
          wb.onclick = function () {
            var n = ''; try { n = localStorage.getItem(WAKEY) || ''; } catch (e) {}
            if (!n) {
              n = String(window.prompt('اكتب رقم واتساب الشيخ بالكود الدولي من غير + (مثال: 201001234567). هيتحفظ في اللوحة على جهازك بس.') || '').replace(/\D/g, '');
              if (!n) return;
              try { localStorage.setItem(WAKEY, n); } catch (e) {}
            }
            var txt = (K[r.kind] || r.kind) + ' من موقع أثر' + (r.name ? ' — ' + r.name : '') + ':\n' + r.message;
            window.open('https://wa.me/' + n + '?text=' + encodeURIComponent(txt), '_blank');
          };
          d.appendChild(h); d.appendChild(s); d.appendChild(m); d.appendChild(wb); box.appendChild(d);
        });
      }, function () { box.textContent = 'تعذّر التحميل.'; });
    }
  };
  window.AtharViews.archive = {
    meta: { title: 'أرشيف الدروس والخطب', sub: '' },
    render: function () { return '<iframe class="arc-frame" title="أرشيف الدروس والخطب" allow="autoplay" src="archive.html' + qs.replace(/"/g, '') + '"></iframe>'; },
    bind: function () {}
  };

  if (adminSession()) {
    if (R && R.onSession) R.onSession(function (s) { if (!s) location.reload(); });
    return;
  }
  /* غير المدير: الواجهة العامة (site.html) مع الحفاظ على الرابط والـ ?t= */
  try { if (R && R.signedIn && R.signedIn()) R.signOut(); } catch (e) {}
  try { sessionStorage.setItem('athar.noadm', '1'); } catch (e) {}
  location.replace('index.html' + (location.search || '') + (location.hash && /^#(home|arch|fav|inv)/.test(location.hash) ? location.hash : (/archive/.test(location.hash) ? '#arch' : '')));
})();
