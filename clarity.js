/* Microsoft Clarity: يشتغل بس بعد موافقة الزائر. مفيش تسجيل للمدير. */
(function () {
  var ID = "zlf0fev140", KEY = "athar.consent.v1";
  if (!/^[a-z0-9]{6,14}$/i.test(ID)) return;
  var ADMIN = "00000000-0000-0000-0000-000000000000";
  try { var s = JSON.parse(localStorage.getItem("athar.session.v1") || "null"); if (s && s.user_id === ADMIN) return; } catch (e) {}
  var TXT = "بنستخدم أداة مجانية (Microsoft Clarity) تسجّل شكل استخدام الموقع بدون أسماء ولا بيانات شخصية، عشان نعرف إيه اللي بيصعّب على الناس ونحسّنه. أي حاجة بتكتبها (زي البحث أو الإيميل) بتتخفى ومش بتتسجل. تقدر ترفض وهيشتغل الموقع عادي.";
  var started = false;
  function mask(e) { var t = e.target; if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) t.setAttribute("data-clarity-mask", "True"); }
  function start() {
    if (started) return; started = true;
    document.addEventListener("focusin", mask, true);
    [].forEach.call(document.querySelectorAll("input,textarea,select"), function (t) { t.setAttribute("data-clarity-mask", "True"); });
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, "clarity", "script", ID);
    try { window.clarity("consent"); } catch (e) {}
  }
  function stop() { try { if (window.clarity) window.clarity("consent", false); } catch (e) {} }
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function banner() {
    var b = document.createElement("div"); b.id = "cn"; b.setAttribute("role", "dialog");
    b.innerHTML = '<p></p><div><button class="btn" id="cy">موافق</button><button class="btn o" id="cx">لا شكرًا</button></div>';
    b.querySelector("p").textContent = TXT; document.body.appendChild(b);
    b.querySelector("#cy").onclick = function () { set("1"); b.remove(); start(); };
    b.querySelector("#cx").onclick = function () { set("0"); b.remove(); };
  }
  function privacy() {
    var c = get();
    var box = document.createElement("div"); box.className = "sheet";
    box.innerHTML = '<div class="sc"></div><div class="pn"><h3>الخصوصية</h3><p></p><p id="cs" style="font-weight:700"></p><button class="btn" id="cy2" style="width:100%;margin-top:8px"></button><button class="btn l" id="cc" style="width:100%;margin-top:8px">إغلاق</button></div>';
    document.body.appendChild(box);
    var p = box.querySelectorAll("p"); p[0].textContent = TXT;
    function paint() { var v = get(); p[1].textContent = v === "1" ? "حالتك: موافق على التسجيل" : "حالتك: التسجيل متوقف"; box.querySelector("#cy2").textContent = v === "1" ? "إيقاف التسجيل" : "السماح بالتسجيل"; }
    paint();
    box.querySelector("#cy2").onclick = function () { if (get() === "1") { set("0"); stop(); toast2("اتوقف التسجيل. لو فتحت الموقع تاني مش هيتسجل شيء."); } else { set("1"); start(); } paint(); };
    box.querySelector("#cc").onclick = box.querySelector(".sc").onclick = function () { box.remove(); };
  }
  function toast2(t) { var e = document.getElementById("ts"); if (e) { e.textContent = t; e.style.display = "block"; setTimeout(function () { e.style.display = "none" }, 2600); } }
  function init() {
    var v = get();
    if (v === "1") start(); else if (v === null) banner();
    var f = document.getElementById("v-home");
    if (f) { var l = document.createElement("button"); l.className = "pvl"; l.textContent = "الخصوصية"; l.onclick = privacy; f.appendChild(l); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
