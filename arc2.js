(function(){
var A=null,typeF="",qs="",sortNew=true,seriesOpen=null,tries=0,timer=null,mosqueF=[],arcT0=Date.now();
window.__arcSetMosque=function(m){window.__pendingMosque=null;mosqueF=m?[m]:[];typeF="";seriesOpen=null;qs="";var q=document.getElementById("arc-q");if(q)q.value="";if(!A){window.__pendingMosque=m?m:null;return}render();window.scrollTo(0,0)};
window.__arcRefresh=function(){try{if(A)arcTryRender()}catch(e){}};
var TYPES=[["lesson","دروس"],["khutba","خطب"],["tilawa","تلاوات"],["excerpt","مقتطفات"]];
var MON=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
function $(i){return document.getElementById(i)}
function AR(n){return String(n).replace(/\d/g,function(d){return"٠١٢٣٤٥٦٧٨٩"[d]})}
function nrm(s){return String(s||"").replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\u00A0\uFEFF]/g," ").replace(/[٠-٩]/g,function(d){return String("٠١٢٣٤٥٦٧٨٩".indexOf(d))}).replace(/[\u064B-\u0652\u0640]/g,"").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/[ؤئ]/g,function(x){return x==="ؤ"?"و":"ي"}).replace(/[\s\-_()\[\].،:؛]/g,"").toLowerCase()}
function dshort(a){var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(a.recorded_on||"");if(!m)return"";return AR(String(+m[3]))+" "+MON[+m[2]-1]}
function cmp(a,b){var x=a.recorded_on||"",y=b.recorded_on||"";if(x&&y&&x!==y)return sortNew?(x<y?1:-1):(x<y?-1:1);if(!x&&y)return 1;if(x&&!y)return-1;return sortNew?(b.id-a.id):(a.id-b.id)}
var SUR=["الفاتحة","البقرة","آل عمران","النساء","المائدة","الأنعام","الأعراف","الأنفال","التوبة","يونس","هود","يوسف","الرعد","إبراهيم","الحجر","النحل","الإسراء","الكهف","مريم","طه","الأنبياء","الحج","المؤمنون","النور","الفرقان","الشعراء","النمل","القصص","العنكبوت","الروم","لقمان","السجدة","الأحزاب","سبأ","فاطر","يس","الصافات","ص","الزمر","غافر","فصلت","الشورى","الزخرف","الدخان","الجاثية","الأحقاف","محمد","الفتح","الحجرات","ق","الذاريات","الطور","النجم","القمر","الرحمن","الواقعة","الحديد","المجادلة","الحشر","الممتحنة","الصف","الجمعة","المنافقون","التغابن","الطلاق","التحريم","الملك","القلم","الحاقة","المعارج","نوح","الجن","المزمل","المدثر","القيامة","الإنسان","المرسلات","النبأ","النازعات","عبس","التكوير","الانفطار","المطففين","الانشقاق","البروج","الطارق","الأعلى","الغاشية","الفجر","البلد","الشمس","الليل","الضحى","الشرح","التين","العلق","القدر","البينة","الزلزلة","العاديات","القارعة","التكاثر","العصر","الهمزة","الفيل","قريش","الماعون","الكوثر","الكافرون","النصر","المسد","الإخلاص","الفلق","الناس"];
var ORDW={"الاول":1,"الثاني":2,"الثالث":3,"الرابع":4,"الخامس":5,"السادس":6,"السابع":7,"الثامن":8,"التاسع":9,"العاشر":10};
function partNo(a){var t=String(a.t||""),m=/الجزء\s+([\u0621-\u064A]+)/.exec(t);if(m){var w=nrm(m[1]);if(ORDW[w])return ORDW[w]}m=/(?:^|\D)(\d+)\s*-\s*\d+/.exec(t.replace(/[٠-٩]/g,function(d){return "٠١٢٣٤٥٦٧٨٩".indexOf(d)}));if(m)return +m[1];return null}
function cmpS(a,b){var x=partNo(a),y=partNo(b);if(x!=null&&y!=null&&x!==y)return x-y;var d=a.recorded_on||"",e=b.recorded_on||"";if(d&&e&&d!==e)return d<e?-1:1;return a.id-b.id}
function serRank(sk){var m=/^تفسير سورة\s+(.+)$/.exec(sk||"");if(m){var n=nrm(m[1]);for(var i=0;i<SUR.length;i++){if(nrm(SUR[i])===n)return 1000+i}return 1999}if(/^شرح كتاب/.test(sk||""))return 0;return 2000}
function serCmp(x,y){var a=serRank(x),b=serRank(y);return a!==b?a-b:(x<y?-1:1)}
function items(){var L=A.getAll().slice();L.sort(cmp);return L}
function seriesMap(L){var m={};L.forEach(function(a){if(a.sk){(m[a.sk]=m[a.sk]||[]).push(a)}});Object.keys(m).forEach(function(k){if(m[k].length<2)delete m[k]});return m}
function heardN(arr){var n=0;arr.forEach(function(a){if(A.isHeard(a))n++});return n}
function total(arr){var t=0;arr.forEach(function(a){t+=(a.duration_s||0)});return t}
function esc(s){return String(s==null?"":s)}

function rowEl(a){
  var cur=A.cur(),isCur=!!(cur&&cur.id===a.id);
  var d=document.createElement("div");
  d.className="arc-row"+(isCur?" cur":"");
  d.setAttribute("data-id",a.id);
  d.innerHTML='<button class="arc-more" aria-label="المزيد"><svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="12" cy="19" r="1.9"/></svg></button>'+
  '<button class="arc-lk'+(A.likes[a.id]?" on":"")+'" aria-label="إعجاب"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 20.5s-7.5-4.6-7.5-10.1A4.4 4.4 0 0 1 12 7.6a4.4 4.4 0 0 1 7.5 2.8c0 5.5-7.5 10.1-7.5 10.1z"/></svg><em>'+AR(a.likes||0)+'</em></button>'+
  (a.duration_s?'<span class="arc-dur">'+A.fmt(a.duration_s)+'</span>':'')+
  '<div class="arc-m"><b></b><small><span class="mq"></span><span class="dot"></span><span class="dt"></span></small></div>'+
  '<button class="arc-pl" aria-label="تشغيل"><svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg></button>'+
  (isCur?'<span class="arc-prg"><i></i></span>':'');
  d.querySelector("b").textContent=esc(a.t);
  d.querySelector(".mq").textContent=esc(a.mosque||"");
  d.querySelector(".dt").textContent=dshort(a);
  d.querySelector(".arc-pl").onclick=function(e){e.stopPropagation();var c=A.cur&&A.cur();if(c&&c.id===a.id&&A.togglePlay){A.togglePlay(a)}else{A.play(a,0)}};
  d.querySelector(".arc-lk").onclick=function(e){e.stopPropagation();var b=this,em=b.querySelector("em");
    var stub={className:"",classList:{add:function(){},remove:function(){}}};
    A.toggleLike(a,stub,em);
    var on=!!A.likes[a.id];
    b.classList.toggle("on",on);
    b.classList.add("pulse");setTimeout(function(){b.classList.remove("pulse")},260);
    em.textContent=AR(a.likes||0);};
  d.querySelector(".arc-more").onclick=function(e){e.stopPropagation();A.rowMenu(this,a)};
  d.onclick=function(e){if(e.target.closest(".arc-more")||e.target.closest(".arc-lk"))return;A.play(a,0)};
  return d;
}

function serEl(sk,P){
  var d=document.createElement("div");
  d.className="arc-ser";
  var hd=heardN(P);
  d.innerHTML='<div class="arc-cover"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5c2.6-.6 5.4-.3 7.2 1.3 1.8-1.6 4.6-1.9 7.2-1.3v12.4c-2.6-.6-5.4-.3-7.2 1.3-1.8-1.6-4.6-1.9-7.2-1.3z"/><path d="M11.2 6.8v12.4"/></svg><span class="pb"><i style="width:'+Math.round(hd/P.length*100)+'%"></i></span></div>'+
  '<div class="arc-m"><span class="k">سلسلة دروس</span><b></b><small></small></div>'+
  '<button class="arc-open" aria-label="فتح السلسلة"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg></button>';
  d.querySelector("b").textContent=sk;
  d.querySelector("small").textContent=AR(P.length)+" أجزاء · "+A.fmt(total(P))+" · "+(P[0].mosque||"");
  d.onclick=function(){seriesOpen=sk;typeF="";render()};
  return d;
}

function headEl(title,count,allFn){
  var h=document.createElement("div");
  h.className="arc-h";
  h.innerHTML='<span class="dia"></span><b></b><i></i>';
  h.querySelector("b").textContent=title;
  if(count!=null)h.querySelector("i").textContent=AR(count);
  if(allFn){var b=document.createElement("button");b.textContent="عرض الكل";b.onclick=allFn;h.appendChild(b)}
  return h;
}
function cardEl(rows){var c=document.createElement("div");c.className="arc-card";rows.forEach(function(r){c.appendChild(r)});return c}
function allBtn(txt,fn){var b=document.createElement("button");b.className="arc-all";b.textContent=txt;b.onclick=fn;return b}

function counts(L){var C={lesson:0,khutba:0,tilawa:0,excerpt:0};L.forEach(function(a){if(C[a.section]!=null)C[a.section]++});return C}
function stripEl(L){
  var C=counts(L),s=$("arc-strip");s.innerHTML="";
  TYPES.forEach(function(t){
    var b=document.createElement("button");
    b.className="arc-c"+(typeF===t[0]?" on":"");
    b.innerHTML="<b></b><small></small>";
    b.querySelector("b").textContent=AR(C[t[0]]);
    b.querySelector("small").textContent=t[1];
    b.onclick=function(){typeF=(typeF===t[0]?"":t[0]);seriesOpen=null;render()};
    s.appendChild(b);
  });
}
function chipsEl(L){
  var C=counts(L),w=$("arc-chips");w.innerHTML="";
  var mk=function(key,label,n){
    var b=document.createElement("button");
    b.className="arc-chip"+(typeF===key?" on":"");
    b.innerHTML="<span></span><i></i>";
    b.querySelector("span").textContent=label;
    b.querySelector("i").textContent=AR(n);
    b.onclick=function(){typeF=key;seriesOpen=null;render()};
    w.appendChild(b);
  };
  mosqueF.forEach(function(m){var mb=document.createElement("button");mb.className="arc-chip on";mb.innerHTML="<span></span><i>×</i>";mb.querySelector("span").textContent=m;mb.onclick=function(){mosqueF=mosqueF.filter(function(x){return x!==m});render()};w.appendChild(mb)});
  mk("","الكل",L.length);
  TYPES.forEach(function(t){mk(t[0],t[1],C[t[0]])});
}

function mqPanel(L0){
  var P=$("arc-mqp"),B=$("arc-mqb");if(!P||!B)return;
  var cnt={};L0.forEach(function(a){if(a.mosque)cnt[a.mosque]=(cnt[a.mosque]||0)+1});
  var names=Object.keys(cnt).sort(function(x,y){return cnt[y]-cnt[x]});
  P.innerHTML="";
  names.forEach(function(m){var b=document.createElement("button");b.className="arc-chip"+(mosqueF.indexOf(m)>=0?" on":"");b.innerHTML="<span></span><i></i>";b.querySelector("span").textContent=m;b.querySelector("i").textContent=AR(cnt[m]);
    b.onclick=function(){var i=mosqueF.indexOf(m);mosqueF=i>=0?[]:[m];seriesOpen=null;P.hidden=true;B.setAttribute("aria-expanded","false");render()};P.appendChild(b)});
  var n=$("arc-mqn");n.textContent=mosqueF.length?AR(mosqueF.length):"";n.style.display=mosqueF.length?"inline-block":"none";
  B.classList.toggle("on",mosqueF.length>0);
}
function subEl(t,n){var d=document.createElement("div");d.className="arc-sh";d.textContent=t+" · "+AR(n);return d}
function groupedBody(body,F,SM){
  [["khutba","الخطب"],["lesson","الدروس"],["tilawa","التلاوات"],["excerpt","مقتطفات"]].forEach(function(t){
    var arr=F.filter(function(a){return a.section===t[0]});
    if(!arr.length)return;
    body.appendChild(headEl(t[1],arr.length,null));
    if(t[0]!=="lesson"){body.appendChild(cardEl(arr.map(rowEl)));return}
    var taf=[],ser={},rest=[];
    arr.forEach(function(a){if(a.sk&&SM[a.sk]){if(/^تفسير/.test(a.sk))taf.push(a);else(ser[a.sk]=ser[a.sk]||[]).push(a)}else rest.push(a)});
    var groups=[];
    if(taf.length){taf.sort(function(a,b){var x=serRank(a.sk),y=serRank(b.sk);return x!==y?x-y:cmpS(a,b)});groups.push(["دروس التفسير",taf])}
    Object.keys(ser).sort(serCmp).forEach(function(k){ser[k].sort(cmpS);groups.push(["سلسلة: "+k,ser[k]])});
    if(rest.length)groups.push([groups.length?"دروس أخرى":"",rest]);
    groups.forEach(function(g){if(g[0])body.appendChild(subEl(g[0],g[1].length));body.appendChild(cardEl(g[1].map(rowEl)))});
  });
  if(!body.children.length)body.innerHTML='<div class="arc-empty">مفيش مقاطع هنا</div>';
}
function render(){
  if(!A)return;
  var L=items(),L0=L;
  if(mosqueF.length)L=L.filter(function(a){return mosqueF.indexOf(a.mosque)>=0});
  var C=counts(L),mq={},nM=0;
  L.forEach(function(a){if(a.mosque&&!mq[a.mosque]){mq[a.mosque]=1;nM++}});
  $("arc-sub").textContent=mosqueF.length?(AR(L.length)+" مقطع · "+(mosqueF.length<3?mosqueF.join("، "):AR(mosqueF.length)+" مساجد")):(AR(L.length)+" مقطع · "+AR(nM)+" مساجد");
  stripEl(L);chipsEl(L);mqPanel(L0);
  $("arc-sortl").textContent="الترتيب: "+(sortNew?"الأحدث":"الأقدم");
  $("arc-sortb").textContent=(sortNew?"الأحدث":"الأقدم")+" ⇅";
  var fb=$("arc-fb");var hasF=!!(typeF||qs||mosqueF.length||seriesOpen||!sortNew);if(hasF){fb.classList.add("show");fb.style.display="flex"}else{fb.classList.remove("show");fb.style.display="none"}
  var body=$("arc-body");body.innerHTML="";
  var Q=nrm(qs.trim());
  var F=L.filter(function(a){
    if(mosqueF.length&&mosqueF.indexOf(a.mosque)<0)return false;
    if(typeF&&typeF!=="series"&&a.section!==typeF)return false;
    if(seriesOpen&&a.sk!==seriesOpen)return false;
    if(Q){var h=nrm(a.t+" "+(a.mosque||"")+" "+(a.sheikh||"")+" "+(a.sk||""));var QW=qs.trim().split(/[\s\u200B-\u200F\u00A0]+/).map(nrm).filter(Boolean);for(var qi=0;qi<QW.length;qi++){if(h.indexOf(QW[qi])<0)return false}}
    return true;
  });

  if(seriesOpen){
    var P=F.slice().sort(cmpS);
    body.appendChild(headEl("سلسلة: "+seriesOpen,P.length,null));
    body.appendChild(cardEl(P.map(rowEl)));
    var back=document.createElement("button");back.className="arc-all";back.textContent="‹ كل السلاسل";
    back.onclick=function(){seriesOpen=null;render()};body.appendChild(back);
    return;
  }

  var SM=seriesMap(L);Object.keys(SM).forEach(function(k){SM[k].sort(cmpS)});
  var sks=Object.keys(SM);
  if(Q){
    if(!F.length){body.innerHTML='<div class="arc-empty">مفيش نتيجة. جرّب كلمة تانية</div>';return}
    TYPES.forEach(function(t){
      var arr=F.filter(function(a){return a.section===t[0]});
      if(!arr.length)return;
      body.appendChild(headEl(t[1],arr.length,null));
      body.appendChild(cardEl(arr.slice(0,8).map(rowEl)));
      if(arr.length>8)body.appendChild(allBtn("عرض كل "+t[1],function(){typeF=t[0];qs="";$("arc-q").value="";render()}));
    });
    return;
  }
  if(mosqueF.length&&!typeF&&!Q){groupedBody(body,F,SM);return}
  if(typeF==="series"||(typeF===""&&sks.length&&!mosqueF.length)){
    var cards=sks.sort(serCmp);
    var lim=typeF==="series"?cards.length:2;
    if(cards.length){
      body.appendChild(headEl("السلاسل",cards.length,typeF?null:function(){typeF="series";window.scrollTo(0,0);render()}));
      cards.slice(0,lim).forEach(function(k){body.appendChild(serEl(k,SM[k]))});
      if(typeF==="series")return;
    }
  }
  var ordered=typeF?TYPES.filter(function(t){return t[0]===typeF}):TYPES;
  ordered.forEach(function(t){
    var arr=F.filter(function(a){return a.section===t[0]});
    if(!arr.length)return;
    var lim=(typeF||Q||mosqueF.length)?arr.length:3;
    body.appendChild(headEl(t[1],arr.length,(typeF||Q)?null:function(){typeF=t[0];window.scrollTo(0,0);render()}));
    body.appendChild(cardEl(arr.slice(0,lim).map(rowEl)));
    if(!typeF&&t[0]==="excerpt"){
      body.appendChild(allBtn("‹ عرض كل المقتطفات",function(){typeF="excerpt";window.scrollTo(0,0);render()}));
    }
  });
  if(!body.children.length)body.innerHTML='<div class="arc-empty">مفيش مقاطع هنا</div>';
}

function tick(){
  var au=$("au"),cur=A&&A.cur();
  [].forEach.call(document.querySelectorAll("#v-arch2 .arc-row"),function(r){
    var id=+r.getAttribute("data-id"),on=!!(cur&&cur.id===id);
    if(on!==r.classList.contains("cur")){
      r.classList.toggle("cur",on);
      var p=r.querySelector(".arc-prg");
      if(on&&!p){p=document.createElement("span");p.className="arc-prg";p.innerHTML="<i></i>";r.appendChild(p)}
      if(!on&&p)p.remove();
    }
    if(on){var i=r.querySelector(".arc-prg i");if(i&&au&&au.duration)i.style.width=Math.min(100,au.currentTime/au.duration*100)+"%"};
  });
}

function wire(){
  $("arc-q").oninput=function(){qs=this.value;if(qs.trim()){typeF="";seriesOpen=null}render()};
  document.addEventListener("click",function(e){var P=$("arc-mqp");if(P&&!P.hidden&&!e.target.closest("#arc-mqbar")){P.hidden=true;$("arc-mqb").setAttribute("aria-expanded","false")}});
  $("arc-mqb").onclick=function(){var P=$("arc-mqp");P.hidden=!P.hidden;this.setAttribute("aria-expanded",P.hidden?"false":"true")};
  $("arc-sortb").onclick=function(){sortNew=!sortNew;render()};
  $("arc-fb").onclick=function(){typeF="";qs="";sortNew=true;seriesOpen=null;mosqueF=[];$("arc-q").value="";render()};
  var v1=$("v-arch"),v2=$("v-arch2");
  var sync=function(){var on=v1.classList.contains("on");v2.classList.toggle("on",on);if(!on)return;if(window.__pendingMosque){mosqueF=[window.__pendingMosque];window.__pendingMosque=null;typeF="";seriesOpen=null;qs="";var qq=document.getElementById("arc-q");if(qq)qq.value="";render();window.scrollTo(0,0);return}if(!v2.dataset.done){v2.dataset.done="1";arcTryRender()}};
  new MutationObserver(sync).observe(v1,{attributes:true,attributeFilter:["class"]});
  sync();
  if(timer)clearInterval(timer);
  timer=setInterval(tick,900);
  [["pp"],["fpp"]].forEach(function(ids){
    var b=$(ids[0]);if(!b)return;
    b.addEventListener("pointerup",function(){
      var au=$("au");if(!au)return;var was=au.paused;
      setTimeout(function(){
        if($("au")&&$("au").paused===was){try{b.click()}catch(e){}}
      },380);
    },{passive:true});
  });
}
/* ===== 2026-12-14: تبويب الأرشيف ما يقفش على «بيتحمّل» أبدًا =====
   قبل كده: boot كان بيستنى ٤٠ ثانية بالظبط (٤٠٠ محاولة × ١٠٠ مللي) ولو الداتا وصلت بعدها
   مفيش حاجة بترسم، ولو render رمت استثناء المراقب كان بيتقفل من غير رسالة.
   دلوقتي: انتظار من غير سقف، إعادة محاولة للرسم، وشاشة خطأ بزرار «إعادة المحاولة». */
var arcFails=0;
function arcN(){try{return (window.__A&&window.__A.getAll)?window.__A.getAll().length:-1}catch(e){return -1}}
function arcHardErr(){
  var b=$("arc-body");if(!b)return;
  if(arcN()>0)return;
  b.innerHTML='<div class="arc-empty" id="arc-fail"><b style="display:block;font-size:14px;font-weight:700;color:#084A38;margin-bottom:6px">تعذّر تحميل الأرشيف</b>التحميل خد وقت أطول من المتوقع.<div style="margin-top:12px"><button class="btn" id="arc-retry2" type="button" style="padding:10px 22px">إعادة المحاولة</button></div></div>';
  var rb=document.getElementById("arc-retry2");
  if(rb)rb.addEventListener("click",function(){
    b.innerHTML='<div class="arc-empty" id="arc-wait">بيتحمّل…</div>';
    arcFails=0;arcT0=Date.now();
    if(typeof window.__arcReload==="function"){try{window.__arcReload()}catch(e){location.reload()}}
    else location.reload();
  });
}
function arcTryRender(){
  try{render();return true}
  catch(e){
    try{console.error("athar arc render failed:",e)}catch(_){}
    arcFails++;
    try{render();return true}catch(e2){try{console.error("athar arc render failed again:",e2)}catch(_){}}
    return false;
  }
}
function boot(){
  var t=setInterval(function(){
    tries++;
    if(arcN()>0){
      clearInterval(t);
      A=window.__A;
      if(window.__pendingMosque){mosqueF=[window.__pendingMosque];window.__pendingMosque=null;typeF="";seriesOpen=null;qs="";var q0=document.getElementById("arc-q");if(q0)q0.value=""}
      if(arcTryRender()){wire();return}
      var k=0,rt=setInterval(function(){
        k++;
        if(arcTryRender()){clearInterval(rt);wire();return}
        if(k>=6){clearInterval(rt);arcHardErr()}
      },2000);
      return;
    }
    if(Date.now()-arcT0>45000&&!document.getElementById("arc-fail")&&!document.getElementById("arc-retry2"))arcHardErr();
  },300);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();
