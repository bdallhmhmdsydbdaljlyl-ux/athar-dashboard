var U="https://nmtqcvwklxvswjfvolrm.supabase.co",K="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5tdHFjdndrbHh2c3dqZnZvbHJtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU1MTQzOTcsImV4cCI6MjExMTA5MDM5N30.4H0mf1tue77co_dLDExmdyqJyBAFh1VmYsp0GWHUfoY",SEC={khutba:"خطبة",lesson:"درس",tilawa:"تلاوة",excerpt:"مقتطف"},TAB={khutba:"خطب",lesson:"دروس",tilawa:"تلاوات",excerpt:"مقتطفات"},ORD=["khutba","lesson","tilawa","excerpt"];
function lsget(k,d){try{var v=localStorage.getItem(k);if(!v)return d;return JSON.parse(v)}catch(e){return d}}
function lsraw(k){try{return localStorage.getItem(k)}catch(e){return null}}
var all=[],cur=null,sec="",qs="",ms="",likes=lsget("lk",{})||{},pos=lsget("pos",{})||{},last=lsraw("lastp"),plays={},wk={};
function $(i){return document.getElementById(i)}
function api(p,o){o=o||{};o.headers={apikey:K,Authorization:"Bearer "+K,"Content-Type":"application/json"};return fetch(U+p,o).then(function(r){if(!r.ok)throw 0;return r.json()})}
function toast(t){var e=$("ts");e.textContent=t;e.style.display="block";setTimeout(function(){e.style.display="none"},2200)}
function fmt(s){if(!s||s<0)s=0;s=Math.round(s);var h=Math.floor(s/3600),m=Math.floor(s%3600/60),c=s%60,p=function(n){return n<10?"0"+n:""+n};return h?h+":"+p(m)+":"+p(c):m+":"+p(c)}
function cleanT(s){s=String(s||"").replace(/[()\[\]]/g,function(m,o,str){var a=str.charAt(o-1),b=str.charAt(o+1);return(a==="-"||b==="-"||o===0)?"":" "});s=s.replace(/\s*-+\s*/g,function(m,o,str){var a=str.charAt(o-1),b=str.charAt(o+m.length);return/\d/.test(a)&&/\d/.test(b)&&m.trim()===m?"-":" "});return s.replace(/\s+/g," ").trim()}
function url(a){return"https://archive.org/download/"+encodeURIComponent(a.ia_identifier)+"/"+encodeURIComponent(a.ia_filename)}
function savePos(){try{localStorage.setItem("pos",JSON.stringify(pos))}catch(e){}}
function tok(){var k=["athar.visitor.v1","athar.session.v1"];for(var i=0;i<k.length;i++){try{var s=JSON.parse(localStorage.getItem(k[i])||"null");if(s&&s.access_token&&s.expires_at>Date.now()+10000)return s}catch(e){}}return null}
function sapi(p,m,b,pr){var s=tok();if(!s)return Promise.reject(0);var h={apikey:K,Authorization:"Bearer "+s.access_token,"Content-Type":"application/json"};if(pr)h.Prefer=pr;return fetch(U+p,{method:m,headers:h,body:b?JSON.stringify(b):undefined}).then(function(r){if(!r.ok)throw 0;return r.text().then(function(x){return x?JSON.parse(x):null})})}
function setLoad(on){$("pp").className=on?"ld":"";$("pp").textContent=on?"":(au.paused?"▶":"⏸");[].forEach.call(document.querySelectorAll(".item .pl"),function(b){var it=b.parentNode;b.className="pl"+(on&&cur&&String(cur.id)===it.getAttribute("data-id")?" ld":"");if(on&&cur&&String(cur.id)===it.getAttribute("data-id"))b.textContent="▶";else b.textContent="▶"})}
function row(a){var d=document.createElement("div");d.className="item";d.setAttribute("data-id",a.id);var meta=[SEC[a.section],a.mosque].filter(Boolean).join(" · "),du=fmt(a.duration_s);
d.innerHTML='<button class="pl" aria-label="تشغيل">▶</button><div class="t"><b></b><small></small><div class="st"><span class="pc"></span></div></div><span class="du"></span><button class="h" aria-label="إعجاب">♥<em></em></button>';
d.querySelector("b").textContent=a.t;d.querySelector("small").textContent=meta;d.querySelector(".du").textContent=du;d.querySelector(".pc").textContent="▶ "+(plays[a.id]||0);
d.querySelector(".pl").onclick=function(){play(a)};var h=d.querySelector(".h"),em=h.querySelector("em");if(likes[a.id])h.className="h on";em.textContent=a.likes||0;
h.onclick=function(){var on=!likes[a.id];likes[a.id]=on;if(!on)delete likes[a.id];localStorage.setItem("lk",JSON.stringify(likes));a.likes=Math.max(0,(a.likes||0)+(on?1:-1));em.textContent=a.likes;h.className="h"+(on?" on":"");
api("/rest/v1/rpc/archive_like",{method:"POST",body:JSON.stringify({p_id:a.id,p_delta:on?1:-1})}).catch(function(){});if(tok()){(on?sapi("/rest/v1/archive_favorites?on_conflict=user_id,audio_id","POST",{audio_id:a.id},"resolution=ignore-duplicates"):sapi("/rest/v1/archive_favorites?audio_id=eq."+a.id,"DELETE")).catch(function(){})}else if(on&&!window._favHint){window._favHint=1;toast("سجّل دخولك من فوق عشان المفضلة تتحفظ على كل أجهزتك")}};return d}
function vis(){var q=qs.trim();return all.filter(function(a){return(!sec||a.section===sec)&&(!ms||a.mosque===ms)&&(!q||(a.t+" "+a.mosque+" "+a.sheikh).indexOf(q)>-1)})}
function draw(){var L=vis(),l=$("list");l.innerHTML="";$("lh").textContent=qs.trim()?"نتائج البحث":"كل المقاطع";
if(!L.length){l.innerHTML='<div class="empty">'+(all.length?"مفيش نتيجة":"لسه مفيش مقاطع هنا. قريبًا بإذن الله")+'</div>';return}
L.forEach(function(a){l.appendChild(row(a))});drawTop()}
function drawTabs(){var tb=$("tabs"),have={};all.forEach(function(a){have[a.section]=1});var h='<button data-s="" class="'+(sec===""?"on":"")+'">الكل</button>';ORD.forEach(function(s){if(have[s])h+='<button data-s="'+s+'" class="'+(sec===s?"on":"")+'">'+TAB[s]+'</button>'});tb.innerHTML=h}
function drawChips(){var c={};all.forEach(function(a){if(a.mosque)c[a.mosque]=(c[a.mosque]||0)+1});var n=Object.keys(c).sort(function(x,y){return c[y]-c[x]});var w=$("chips");if(n.length<2){w.style.display="none";return}w.style.display="";w.innerHTML="";var mk=function(v,tx){var b=document.createElement("button");b.textContent=tx;b.className=ms===v?"on":"";b.onclick=function(){ms=v;drawChips();draw()};w.appendChild(b)};mk("","كل المساجد");n.forEach(function(x){mk(x,x)})}
function drawTop(){var L=all.filter(function(a){return(!sec||a.section===sec)&&wk[a.id]>0}).sort(function(x,y){return wk[y.id]-wk[x.id]}).slice(0,8);var w=$("top");if(!L.length){$("topw").style.display="none";return}$("topw").style.display="";w.innerHTML="";
L.forEach(function(a,i){var d=document.createElement("div");d.className="tc";d.innerHTML="<i></i><b></b><small></small><div class='st'><span></span><span></span></div>";d.querySelector("i").textContent=i+1;d.querySelector("b").textContent=a.t;d.querySelector("small").textContent=[SEC[a.section],a.mosque].filter(Boolean).join(" · ");var s=d.querySelectorAll(".st span");s[0].textContent="▶ "+wk[a.id];s[1].textContent="♥ "+(a.likes||0);d.onclick=function(){play(a)};w.appendChild(d)})}
function drawRes(){var a=all.find(function(x){return String(x.id)===String(last)}),p=a&&pos[a.id];if(!a||!(p>10)||(a.duration_s&&p>a.duration_s-15)){$("res").style.display="none";return}$("res").style.display="flex";$("rt").textContent="أكمل من حيث توقفت: "+a.t+" ("+fmt(p)+")";$("rb").onclick=function(){play(a)}}
var au=$("au");
function __cnt(){if(!cur||au.paused)return;var id=cur.id,k="pc_"+id+"_"+new Date().toISOString().slice(0,10);if(localStorage.getItem(k))return;var pl=au.played,t=0;for(var i=0;i<pl.length;i++)t+=pl.end(i)-pl.start(i);var d=au.duration||0,need=d&&isFinite(d)?Math.min(30,d*0.8):30;if(t<need)return;try{var vs=typeof jget==="function"&&typeof VK!=="undefined"?jget(VK):null;if(vs&&typeof ADMIN!=="undefined"&&vs.user_id===ADMIN)return}catch(e){}localStorage.setItem(k,"1");plays[id]=(plays[id]||0)+1;api("/rest/v1/rpc/archive_play",{method:"POST",body:JSON.stringify({p_id:id})}).catch(function(){})}
function play(a,at){cur=a;$("bar").style.display="block";$("bn").textContent=a.t;au.src=url(a);$("dl").href=url(a);$("dl").setAttribute("download",a.t+(/\.m4a$/.test(a.ia_filename||"")?".m4a":".mp3"));
var st=at>0?at:(pos[a.id]>10&&(!a.duration_s||pos[a.id]<a.duration_s-15)?pos[a.id]:0);
if(st>0){au.addEventListener("loadedmetadata",function f(){au.removeEventListener("loadedmetadata",f);try{au.currentTime=Math.min(st,Math.max(0,(au.duration||st+1)-1))}catch(e){}});au.preload="metadata";au.load();if(!(at>0))toast("كمّلنا من "+fmt(st))}
setLoad(true);au.play().catch(function(){setLoad(false)});last=String(a.id);localStorage.setItem("lastp",last);
history.replaceState(null,"","?t="+a.id);setMS(a)}
function setMS(a){if(!("mediaSession" in navigator))return;try{navigator.mediaSession.metadata=new MediaMetadata({title:a.t,artist:a.sheikh||"الشيخ محمد عبد الجليل",album:"أرشيف الدروس والخطب"})}catch(e){}}
function skip(d){au.currentTime=Math.max(0,Math.min((au.duration||1e9)-0.5,(au.currentTime||0)+d))}
if("mediaSession" in navigator){var M=navigator.mediaSession,H=function(n,f){try{M.setActionHandler(n,f)}catch(e){}};H("play",function(){au.play()});H("pause",function(){au.pause()});H("seekbackward",function(){skip(-15)});H("seekforward",function(){skip(15)});H("nexttrack",next);H("seekto",function(d){if(d.seekTime!=null)au.currentTime=d.seekTime})}
function next(){var L=vis(),i=L.findIndex(function(a){return cur&&a.id===cur.id});if(L.length)play(L[(i+1)%L.length])}
var _ls=-1,drag=false;
au.onended=function(){if(cur){delete pos[cur.id];savePos();drawRes()}next()};
au.onplaying=function(){setLoad(false);$("pp").textContent="⏸"};au.onplay=function(){$("pp").textContent="⏸"};au.onpause=function(){if(!$("pp").className)$("pp").textContent="▶"};au.onwaiting=function(){if(!au.paused)setLoad(true)};au.onerror=function(){setLoad(false);toast("تعذّر تشغيل المقطع. جرّب تاني")};
au.ontimeupdate=function(){__cnt();var c=au.currentTime||0,d=au.duration||0,s=Math.floor(c);if(!drag&&d)$("sk").value=Math.round(c/d*1000);$("t1").textContent=fmt(c);$("t2").textContent=fmt(d);
if(s===_ls)return;_ls=s;$("sh").textContent=s>=5?"مشاركة من "+fmt(s):"مشاركة";if(cur&&s%5===0&&s>0){pos[cur.id]=s;savePos()}if(cur&&s%15===0&&s>0&&tok()){sapi("/rest/v1/archive_positions?on_conflict=user_id,audio_id","POST",{audio_id:cur.id,pos:s,updated_at:new Date().toISOString()},"resolution=merge-duplicates").catch(function(){})}
if("mediaSession" in navigator&&d&&isFinite(d)){try{navigator.mediaSession.setPositionState({duration:d,position:Math.min(c,d),playbackRate:1})}catch(e){}}};
$("sk").oninput=function(){drag=true;$("t1").textContent=fmt((au.duration||0)*this.value/1000)};$("sk").onchange=function(){if(au.duration)au.currentTime=au.duration*this.value/1000;drag=false};
$("pp").onclick=function(){if(au.paused)au.play();else au.pause()};$("bk").onclick=function(){skip(-15)};$("fw").onclick=function(){skip(15)};$("nx").onclick=next;
$("sh").onclick=function(){if(!cur)return;var s0=Math.floor(au.currentTime||0);var u=location.origin+location.pathname+"?t="+cur.id+(s0>=5?"&s="+s0:"");if(navigator.share)navigator.share({title:cur.t,url:u}).catch(function(){});else if(navigator.clipboard){navigator.clipboard.writeText(u);toast("اتنسخ الرابط")}};
$("rnd").onclick=function(){var K2=all.filter(function(a){return a.section==="khutba"});if(!K2.length)return toast("مفيش خطب لسه");play(K2[Math.floor(Math.random()*K2.length)])};
$("q").oninput=function(){qs=this.value;draw()};
$("tabs").onclick=function(e){var s=e.target.getAttribute("data-s");if(s===null)return;sec=s;drawTabs();draw()};
/* ===== 2026-12-14: تحميل الأرشيف: مهلة + إعادة محاولة + نسخة محفوظة + شاشة خطأ واضحة =====
   قبل كده: الفيتش كان من غير مهلة، فلو الطلب علّق الصفحة تفضل «جارِ التحميل…» للأبد. */
var ARCCK2="arc.cache.html.v1",ldRefreshTried=false;
function cacheRows(){var v=lsget(ARCCK2,null);return v&&v.rows&&v.rows.length?v.rows:null}
function saveRows(r){try{localStorage.setItem(ARCCK2,JSON.stringify({at:Date.now(),rows:r}))}catch(e){}}
function afterPaint(){
  api("/rest/v1/rpc/archive_plays",{method:"POST",body:JSON.stringify({p_days:3650})}).then(function(r){r.forEach(function(x){plays[x.id]=x.plays});draw()}).catch(function(){});
  api("/rest/v1/rpc/archive_plays",{method:"POST",body:JSON.stringify({p_days:7})}).then(function(r){r.forEach(function(x){wk[x.id]=x.plays});drawTop()}).catch(function(){var w=$("topw");if(w)w.style.display="none"});
  if(tok()){sapi("/rest/v1/archive_favorites?select=audio_id","GET").then(function(r){r.forEach(function(x){likes[x.audio_id]=true});try{localStorage.setItem("lk",JSON.stringify(likes))}catch(e){}draw()}).catch(function(){});sapi("/rest/v1/archive_positions?select=audio_id,pos","GET").then(function(r){r.forEach(function(x){pos[x.audio_id]=x.pos});savePos();drawRes()}).catch(function(){})}
  var P=new URLSearchParams(location.search),t=P.get("t");if(t){var a=all.find(function(x){return String(x.id)===t});var sk=parseInt(P.get("s"),10)||0;if(a)play(a,sk)}
}
function paint(r,fromCache){
  all=(r||[]).map(function(a){try{a.t=cleanT(a.title)}catch(e){a.t=a.title||""}return a});
  [drawTabs,drawChips,draw,drawRes].forEach(function(f){try{f()}catch(e){try{console.error("athar archive draw:",e)}catch(_){}}});
  try{afterPaint()}catch(e){try{console.error("athar archive afterPaint:",e)}catch(_){}}
  if(fromCache){var lh=$("lh");if(lh&&!qs.trim())lh.textContent="كل المقاطع (نسخة محفوظة)"}
}
function failBox(msg){
  var l=$("list");if(!l)return;
  l.innerHTML='<div class="empty" id="ld-fail">'+msg+'<div style="margin-top:12px"><button class="btn" id="ld-retry" type="button">إعادة المحاولة</button></div></div>';
  var b=document.getElementById("ld-retry");
  if(b)b.onclick=function(){var l2=$("list");if(l2)l2.innerHTML='<div class="empty">جارِ التحميل…</div>';ldRefreshTried=false;load(1)};
}
function load(n){
  n=n||1;
  var settled=false,ctrl=null,timer=null;
  try{ctrl=new AbortController()}catch(e){}
  function done(){settled=true;if(timer)clearTimeout(timer)}
  function fail(e){
    done();
    if(n<3){setTimeout(function(){load(n+1)},800*n);return}
    var c=cacheRows();
    if(c){paint(c,true);if(!ldRefreshTried){ldRefreshTried=true;setTimeout(function(){load(1)},1200)}return}
    failBox("تعذّر تحميل الأرشيف. جرّب تاني.");
  }
  timer=setTimeout(function(){if(settled)return;settled=true;try{ctrl&&ctrl.abort()}catch(e){};fail(new Error("timeout"))},n===1?12000:15000);
  api("/rest/v1/archive_public?select=*&order=recorded_on.desc.nullslast,id.desc&limit=1000",ctrl?{signal:ctrl.signal}:{}).then(function(r){
    if(settled)return;
    if(!r||!r.length){fail(new Error("empty"));return}
    done();saveRows(r);paint(r,false);
  },function(e){if(settled)return;fail(e)});
}
/* نرسم آخر نسخة محفوظة فورًا (لو موجودة) وبعدها نحدّث من الشبكة */
(function(){
  var c=cacheRows();
  if(c){paint(c,true);ldRefreshTried=true;setTimeout(function(){load(1)},600)}
  else load(1);
})();
