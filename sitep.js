window.__SITEP_V="20261207a";
(function(){"use strict";
var cfg=window.ATHAR_CONFIG||{};
var U="https://nmtqcvwklxvswjfvolrm.supabase.co",K=null,BOT="https://athar-archive-bot.onrender.com",ADMIN="5a3f8ae8-a698-461d-be65-548ebf2210e2",VK="athar.visitor.v1",AK="athar.session.v1";try{if(!localStorage.getItem("athar.signout.20261130")){localStorage.removeItem(VK);localStorage.removeItem(AK);localStorage.setItem("athar.signout.20261130","1")}}catch(e){}
var SEC={khutba:"خطبة",lesson:"درس",tilawa:"تلاوة",excerpt:"مقتطف"},TAB={khutba:"الخطب",lesson:"الدروس",series:"السلاسل",tilawa:"التلاوات",excerpt:"المقتطفات"},ORD=["khutba","lesson","series","tilawa","excerpt"];
var ICON={khutba:"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"38\" height=\"38\" viewBox=\"0 0 38 38\"><circle cx=\"19\" cy=\"19\" r=\"18\" fill=\"#E9F4EF\"/><g transform=\"translate(7,7)\" fill=\"none\" stroke=\"#0F7558\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 20h14\"/><path d=\"M7 20v-3.5h3V13h3V9h4v11\"/><path d=\"M13 9c0-2.2 1.6-3.8 3-4.8C17.4 5.2 19 6.8 19 9\"/></g></svg>",lesson:"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"38\" height=\"38\" viewBox=\"0 0 38 38\"><circle cx=\"19\" cy=\"19\" r=\"18\" fill=\"#FBF3DF\"/><g transform=\"translate(7,7)\" fill=\"none\" stroke=\"#A97F14\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 6.6C10.2 5 7.2 4.7 4.5 5.2v12.9c2.7-.5 5.7-.2 7.5 1.4 1.8-1.6 4.8-1.9 7.5-1.4V5.2c-2.7-.5-5.7-.2-7.5 1.4z\"/><path d=\"M12 6.6v12.9\"/></g></svg>",tilawa:"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"38\" height=\"38\" viewBox=\"0 0 38 38\"><circle cx=\"19\" cy=\"19\" r=\"18\" fill=\"#EDF1FB\"/><g transform=\"translate(7,7)\" fill=\"none\" stroke=\"#3E5C9E\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 6.6C10.2 5 7.2 4.7 4.5 5.2v12.9c2.7-.5 5.7-.2 7.5 1.4 1.8-1.6 4.8-1.9 7.5-1.4V5.2c-2.7-.5-5.7-.2-7.5 1.4z\"/><path d=\"M12 6.6v12.9\"/><path d=\"M15.2 5v4.2l1.3-1 1.3 1V4.8\"/></g></svg>",excerpt:"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"38\" height=\"38\" viewBox=\"0 0 38 38\"><circle cx=\"19\" cy=\"19\" r=\"18\" fill=\"#F6ECF3\"/><g transform=\"translate(7,7)\" fill=\"none\" stroke=\"#9E3E7A\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 4.5 13.6 9 18 10.5 13.6 12 12 16.5 10.4 12 6 10.5 10.4 9z\"/><path d=\"m18.3 15.3.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z\"/></g></svg>"};
var NAVI=[["home","الرئيسية",'<svg viewBox="0 0 24 24"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg>'],["arch","الأرشيف",'<svg viewBox="0 0 24 24"><path d="M4 15v-3a8 8 0 0116 0v3"/><rect x="3" y="14" width="4" height="7" rx="1.500"/><rect x="17" y="14" width="4" height="7" rx="1.500"/></svg>'],["fav","مفضلتي",'<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.500-9-9a5 5 0 019-3 5 5 0 019 3c-2 4.500-9 9-9 9z"/></svg>'],["inv","دعوة واقتراح",'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2.500"/><path d="M3.500 7l8.500 6 8.500-6"/></svg>']];
var GICON='<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.7-.4-3.9z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.7-.4-3.9z"/></svg>';
var TOPICS=[["العقيدة",/عقيد|توحيد|الشرك|شرك|الكفر|إيمان|الإيمان|السحر|الرقى|الغيب|الأسماء والصفات/],["التفسير",/تفسير|سورة/],["الرقائق",/صبر|الصبر|إخلاص|الإخلاص|توبة|التوبة|القلب|الزهد|الآخرة|الموت|رقائق|الخشوع|الذكر/],["السيرة",/سيرة|النبي|غزوة|الصحابة|الهجرة|الخلفاء/]];
function $(i){return document.getElementById(i)}
function jget(k){try{return JSON.parse(localStorage.getItem(k)||"null")}catch(e){return null}}
function AR(n){return String(n).replace(/\d/g,function(d){return"٠١٢٣٤٥٦٧٨٩"[d]})}
function toast(t){var e=$("ts");e.textContent=t;e.style.display="block";clearTimeout(toast._t);toast._t=setTimeout(function(){e.style.display="none"},2600)}
function fmt(s){if(!s||s<0)s=0;s=Math.round(s);var h=Math.floor(s/3600),m=Math.floor(s%3600/60),c=s%60,p=function(n){return n<10?"0"+n:""+n};return h?h+":"+p(m)+":"+p(c):m+":"+p(c)}
/* توحيد كتابة اسم المسجد في العرض فقط (الداتا الأصلية ما اتلمستش) */
var MQFIX={"مسجدالصابر بالإسماعيلية":"مسجد الصابر بالإسماعيلية","مسجدقباء أبو شحاتة":"مسجد قباء أبو شحاتة","مسجد الشعرواي":"مسجد الشعراوي","مسجدالصابرين بالحلوس":"مسجد الصابرين بالحلوس"};
function cleanT(s){s=String(s||"").replace(/[()\[\]]/g,function(m,o,str){var a=str.charAt(o-1),b=str.charAt(o+1);return(a==="-"||b==="-"||o===0)?"":" "});s=s.replace(/\s*-+\s*/g,function(m,o,str){var a=str.charAt(o-1),b=str.charAt(o+m.length);return/\d/.test(a)&&/\d/.test(b)&&m.trim()===m?"-":" "});return s.replace(/\s+/g," ").trim()}
function url(a){return"https://archive.org/download/"+encodeURIComponent(a.ia_identifier)+"/"+encodeURIComponent(a.ia_filename)}
/* config: anon key from config.js */
K=String(cfg.anonKey||"");
function api(p,o){o=o||{};o.headers={apikey:K,Authorization:"Bearer "+K,"Content-Type":"application/json"};return fetch(U+p,o).then(function(r){if(!r.ok)throw 0;return r.text().then(function(x){return x?JSON.parse(x):null})})}
function tok(){var k=[VK,AK];for(var i=0;i<k.length;i++){var s=jget(k[i]);if(s&&s.access_token&&s.expires_at>Date.now()+10000)return s}return null}
function sapi(p,m,b,pr){var s=tok();if(!s)return Promise.reject(0);var h={apikey:K,Authorization:"Bearer "+s.access_token,"Content-Type":"application/json"};if(pr)h.Prefer=pr;return fetch(U+p,{method:m||"GET",headers:h,body:b?JSON.stringify(b):undefined}).then(function(r){if(!r.ok)throw 0;return r.text().then(function(x){return x?JSON.parse(x):null})})}
/* state */
var qsyn=null,all=[],byId={},cur=null,sec="",qs="",ms="",ser="",topic="",sortBy="new",durF="",shown=100000,PAGE=100000,qt="",gsh={},gkey="";
var likes=jget("lk")||{},pos=jget("pos")||{},last=localStorage.getItem("lastp"),plays={},wk={},queue=[],view="home",posAt={};
var au=$("au");
function savePos(){localStorage.setItem("pos",JSON.stringify(pos))}
/* theme */
function applyTheme(){var d=localStorage.getItem("dark")==="1",b=localStorage.getItem("bigfont")==="1";document.documentElement.classList.toggle("dark",d);document.documentElement.classList.toggle("big",b);var th=document.getElementById("dkh");if(th){th.innerHTML=d?'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>':'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';th.setAttribute("aria-label",d?"الوضع النهاري":"الوضع الليلي")}}
applyTheme();
/* nav */
function drawNav(){$("nav").innerHTML=NAVI.map(function(n){return'<button data-v="'+n[0]+'" class="'+((view==="les"?"arch":view)===n[0]?"on":"")+'"><span>'+n[2]+'</span>'+n[1]+'</button>'}).join("")}
function go(v,noScroll){view=v;["home","arch","fav","inv","les"].forEach(function(x){var el=$("v-"+x);if(el)el.className="view"+(x===v?" on":"")});if(v!=="les")document.title="أثر الشيخ محمد عبد الجليل | دروس وخطب وتلاوات صوتية";drawNav();if(!noScroll)window.scrollTo(0,0);if(v==="fav")drawFav();try{history.replaceState(null,"","#"+v+location.search.replace(/^$/,""))}catch(e){}}
$("nav").onclick=function(e){var b=e.target.closest("button");if(b)go(b.getAttribute("data-v"))};

/* helpers */
function nk(s){return String(s||"").replace(/[\u064B-\u0652\u0640]/g,"").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/[ؤئ]/g,function(x){return x==="ؤ"?"و":"ي"}).replace(/[\s\-_()\[\].،:؛]/g,"").toLowerCase()}
var SN=["الفاتحة", "البقرة", "آل عمران", "النساء", "المائدة", "الأنعام", "الأعراف", "الأنفال", "التوبة", "يونس", "هود", "يوسف", "الرعد", "إبراهيم", "الحجر", "النحل", "الإسراء", "الكهف", "مريم", "طه", "الأنبياء", "الحج", "المؤمنون", "النور", "الفرقان", "الشعراء", "النمل", "القصص", "العنكبوت", "الروم", "لقمان", "السجدة", "الأحزاب", "سبأ", "فاطر", "يس", "الصافات", "ص", "الزمر", "غافر", "فصلت", "الشورى", "الزخرف", "الدخان", "الجاثية", "الأحقاف", "محمد", "الفتح", "الحجرات", "ق", "الذاريات", "الطور", "النجم", "القمر", "الرحمن", "الواقعة", "الحديد", "المجادلة", "الحشر", "الممتحنة", "الصف", "الجمعة", "المنافقون", "التغابن", "الطلاق", "التحريم", "الملك", "القلم", "الحاقة", "المعارج", "نوح", "الجن", "المزمل", "المدثر", "القيامة", "الإنسان", "المرسلات", "النبأ", "النازعات", "عبس", "التكوير", "الانفطار", "المطففين", "الانشقاق", "البروج", "الطارق", "الأعلى", "الغاشية", "الفجر", "البلد", "الشمس", "الليل", "الضحى", "الشرح", "التين", "العلق", "القدر", "البينة", "الزلزلة", "العاديات", "القارعة", "التكاثر", "العصر", "الهمزة", "الفيل", "قريش", "الماعون", "الكوثر", "الكافرون", "النصر", "المسد", "الإخلاص", "الفلق", "الناس"];var SNK={};SN.forEach(function(n,i){SNK[nk(n)]=i+1});
function tNo(a){var n=surahNo(a.t);if(n)return n;var tk=String(a.t).split(/\s+/).map(nk);for(var i=0;i<tk.length;i++){for(var s=1;s<=2;s++){var v=SNK[tk.slice(i,i+s).join("")];if(v)return v}}return 999}
function mshf(A){return A.slice().sort(function(x,y){return tNo(x)-tNo(y)||(x.recorded_on||"").localeCompare(y.recorded_on||"")||x.id-y.id})}
function surahNo(k){var m=String(k).match(/سور[ةه]\s*(.+)$/);if(!m)return 0;var t=m[1].replace(/[(\[].*$/,"").replace(/\d.*$/,"");return SNK[nk(t)]||0}
var heard=jget("heard")||{};function markHeard(id){if(!heard[id]){heard[id]=1;try{localStorage.setItem("heard",JSON.stringify(heard))}catch(e){}}}
function isHeard(a){return !!(heard[a.id]||pos[a.id]>=20)}
var skReg={};function seriesKey(a){var k=seriesKey0(a);if(!k)return"";var n=nk(k);if(skReg[n])return skReg[n];skReg[n]=k;return k}
function seriesKey0(a){if(a.section!=="lesson")return"";var t=cleanT(a.title).replace(/[٠-٩]/g,function(d){return"0123456789"["٠١٢٣٤٥٦٧٨٩".indexOf(d)]});var bk=t.match(/(?:شرح\s*)?كتاب\s*(\d+)\s*س[ؤو]ال\s*(.*)$/);if(bk)return("شرح كتاب "+bk[1]+" سؤال "+bk[2]).replace(/\s+/g," ").trim().replace(/\d/g,function(d){return"٠١٢٣٤٥٦٧٨٩"[+d]});var m=t.match(/(شرح\s+كتاب\s+.+|كتاب\s+\d+\s*سو.ال.*)$/);if(m)return m[1].replace(/\s*(\d+)\s*سو.ال/,function(x,n){return" "+n+" سؤال"}).replace(/\s+/g," ").trim();t=t.replace(/\s*الجزء\s+\S+(\s+\S+)?\s*$/,"").replace(/\s*\d+\s*-\s*\d+\s*$/,"").trim();return t.length>6&&t!==cleanT(a.title)?t:""}
function topicOf(a){var out=[];TOPICS.forEach(function(x){if(x[1].test(a.t))out.push(x[0])});return out}
function nrm(s){return String(s||"").replace(/[\u064B-\u0652\u0640]/g,"").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").split(/\s+/).map(function(w){return w.length>3&&w.indexOf("ال")===0?w.slice(2):w}).join(" ")}
function vis(){var q=nrm(qs.trim());var L=all.filter(function(a){return(!sec||sec==="series"||a.section===sec)&&(!ms||a.mosque===ms)&&(!ser||a.sk===ser)&&(!topic||a.tp.indexOf(topic)>-1)&&(!q||(function(){var h=nrm(a.t+" "+(a.mosque||"")+" "+(a.sheikh||"")+" "+(a.sk||""));if(qsyn&&qsyn.l===qs.trim())return qsyn.w.some(function(w){return h.indexOf(nrm(w))>-1});return h.indexOf(q)>-1})())&&dok(a)&&qok(a)});
if(sec==="tilawa"&&!ser)L=mshf(L);else if(ser)L.sort(function(x,y){return(x.recorded_on||"").localeCompare(y.recorded_on||"")||x.id-y.id});else if(sortBy==="top")L.sort(function(x,y){return(plays[y.id]||0)-(plays[x.id]||0)});else if(sortBy==="old")L.sort(function(x,y){return(x.recorded_on||"").localeCompare(y.recorded_on||"")||x.id-y.id});return L}
function qok(a){var d=a.duration_s||0;if(qt==="q")return d>0&&d<600;if(qt==="f")return(a.section==="khutba"||a.section==="lesson")&&d>=1200;return true}
function dok(a){var d=a.duration_s||0;if(durF==="s")return d>0&&d<900;if(durF==="m")return d>=900&&d<=2700;if(durF==="l")return d>2700;return true}
/* rows */
function dshort(a){var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(a.recorded_on||"");if(!m)return"";try{return new Intl.DateTimeFormat("ar-EG",{day:"numeric",month:"long",timeZone:"UTC"}).format(new Date(Date.UTC(+m[1],+m[2]-1,+m[3])))}catch(e){return""}}
function row(a,opt){opt=opt||{};var d=document.createElement("div");d.className="item"+(cur&&cur.id===a.id?" cur":"");d.setAttribute("data-id",a.id);
d.innerHTML='<span class="ic ic-'+a.section+'">'+ICON[a.section]+'</span><div class="m"><b></b><small></small></div>'+(a.duration_s?'<span class="dur"></span>':'')+'<button class="pl" aria-label="تشغيل">\u25B6</button><button class="mb3" aria-label="المزيد"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg></button>';
d.querySelector("b").textContent=a.t;var sm=d.querySelector("small");sm.textContent=[a.mosque,dshort(a)].filter(Boolean).join(" \u2022 ");if(a.duration_s)d.querySelector(".dur").textContent=fmt(a.duration_s);
if(opt.sm){var sb=document.createElement("button");sb.className="sbg";sb.textContent="سلسلة من "+AR(opt.sm.n)+" أجزاء \u2039";sb.onclick=function(e){e.stopPropagation();sec="series";ser=opt.sm.k;shown=PAGE;drawTabs();window.scrollTo(0,0);draw()};d.querySelector(".m").appendChild(sb)}
d.onclick=function(e){if(e.target.closest(".mb3"))return;play(a,0,opt.list)};
d.querySelector(".mb3").onclick=function(e){e.stopPropagation();rowMenu(this,a)};return d}
var popEl=null;function closePop(){if(popEl&&popEl.parentNode)popEl.parentNode.removeChild(popEl);popEl=null}
function shareClip(a){var u=location.origin+location.pathname+"?t="+a.id;if(navigator.share)navigator.share({title:a.t,url:u}).catch(function(){});else if(navigator.clipboard){navigator.clipboard.writeText(u);toast("اتنسخ رابط المقطع")}}
function dlClip(a,b){if(b){b.disabled=true;b.classList.add("act")}toast("بيتحمّل الملف…");var ext=/\.m4a$/i.test(a.ia_filename||"")?".m4a":".mp3";fetch(url(a)).then(function(r){if(!r.ok)throw 0;return r.blob()}).then(function(bl){var x=document.createElement("a");x.href=URL.createObjectURL(bl);x.download=a.t.replace(/[\\/:*?"<>|]/g," ")+ext;document.body.appendChild(x);x.click();x.remove();setTimeout(function(){URL.revokeObjectURL(x.href)},60000);toast("اتحمّل الملف على موبايلك")}).catch(function(){toast("تعذّر التحميل المباشر. جرّب تاني")}).then(function(){if(b){b.disabled=false;b.classList.remove("act")}})}
function rowMenu(btn,a){closePop();var m=document.createElement("div");m.className="pop";m.innerHTML='<button data-k="q"><span>تشغيل تالٍ +</span>'+IC.q+'</button><button data-k="d"><span>تحميل MP3</span>'+IC.dl+'</button><button data-k="s"><span>مشاركة</span>'+IC.link+'</button><button data-k="l"><span>'+(likes[a.id]?"شيل من المفضلة":"أضف للمفضلة")+'</span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M12 20.5s-7.5-4.6-7.5-10.1A4.4 4.4 0 0 1 12 7.6a4.4 4.4 0 0 1 7.5 2.8c0 5.5-7.5 10.1-7.5 10.1z"/></svg></button>';document.body.appendChild(m);popEl=m;var r=btn.getBoundingClientRect(),w=m.offsetWidth,l=Math.max(8,Math.min(r.left-8,innerWidth-w-8)),t=r.bottom+6;if(t+m.offsetHeight>innerHeight-8)t=r.top-m.offsetHeight-6;m.style.left=l+"px";m.style.top=t+"px";m.onclick=function(e){var b=e.target.closest("button");if(!b)return;var k=b.getAttribute("data-k");closePop();if(k==="q")addQ(a);else if(k==="d")dlClip(a);else if(k==="l")toggleLike(a,{classList:{add:function(){},remove:function(){}},className:""},{textContent:""});else shareClip(a)};setTimeout(function(){document.addEventListener("click",function f(){closePop();document.removeEventListener("click",f)})},0)}
window.addEventListener("scroll",closePop,{passive:true});
function toggleLike(a,h,em){var on=!likes[a.id];likes[a.id]=on;if(!on)delete likes[a.id];localStorage.setItem("lk",JSON.stringify(likes));a.likes=Math.max(0,(a.likes||0)+(on?1:-1));em.textContent=a.likes;h.className="hb"+(on?" on pulse":"");setTimeout(function(){h.classList.remove("pulse")},500);
api("/rest/v1/rpc/archive_like",{method:"POST",body:JSON.stringify({p_id:a.id,p_delta:on?1:-1})}).catch(function(){});
if(tok()){(on?sapi("/rest/v1/archive_favorites?on_conflict=user_id,audio_id","POST",{audio_id:a.id},"resolution=ignore-duplicates"):sapi("/rest/v1/archive_favorites?audio_id=eq."+a.id,"DELETE")).catch(function(){})}else if(on&&!window._fh){window._fh=1;toast("سجّل دخولك عشان المفضلة تتحفظ على كل أجهزتك")}
if(view==="fav")drawFav();else refreshHearts()}
function refreshHearts(){[].forEach.call(document.querySelectorAll(".item"),function(it){var id=it.getAttribute("data-id"),a=byId[id];if(!a)return;var h=it.querySelector(".hb");if(h){h.className="hb"+(likes[id]?" on":"");h.querySelector("em").textContent=a.likes||0}})}
/* archive draw */
function seriesMap(){var m={};all.forEach(function(a){if(a.sk){(m[a.sk]=m[a.sk]||[]).push(a)}});Object.keys(m).forEach(function(k){if(m[k].length<2)delete m[k]});return m}
function drawTabs(){var have={series:Object.keys(seriesMap()).length>0};all.forEach(function(a){have[a.section]=1});var h='<button class="chip'+(sec===""?" on":"")+'" data-s="">الكل</button>';ORD.forEach(function(s){if(have[s])h+='<button class="chip'+(sec===s?" on":"")+'" data-s="'+s+'">'+TAB[s]+'</button>'});$("tabs").innerHTML=h}
function drawTopics(){}
function drawSeries(){}
function fdur(a){return a.duration_s||0}
function drawSeriesTab(){var l=$("list");l.innerHTML="";$("more").hidden=true;var m=seriesMap(),ks=Object.keys(m);var ft=$("afl");ft.textContent=AR(ks.length)+" سلسلة";if(!ks.length){l.innerHTML='<div class="empty">مفيش سلاسل لسه</div>';return}
var T=[],B=[];ks.forEach(function(k){var n=surahNo(k);(n?T:B).push({k:k,n:n})});T.sort(function(x,y){return x.n-y.n});B.sort(function(x,y){return m[y.k].length-m[x.k].length});
function grp(t,arr){if(!arr.length)return;var h=document.createElement("div");h.className="sgh";h.textContent=t;l.appendChild(h);arr.forEach(function(o){var k=o.k,P=m[k],tot=0,hd=0;P.forEach(function(a){tot+=fdur(a);if(isHeard(a))hd++});var d=document.createElement("div");d.className="item ser";d.innerHTML='<span class="ic sn"></span><div class="tt"><b></b><small></small><div class="pbs"><i></i></div></div><span class="chev">‹</span>';var ic=d.querySelector(".ic");if(o.n){ic.textContent=AR(o.n);ic.title="رقم السورة في المصحف"}else ic.innerHTML=ICON.lesson;d.querySelector("b").textContent=k;d.querySelector("small").textContent=AR(P.length)+" أجزاء"+(tot?" · "+fmt(tot):"")+" · سمعت "+AR(hd)+" من "+AR(P.length);d.querySelector(".pbs i").style.width=Math.round(hd/P.length*100)+"%";d.onclick=function(){ser=k;shown=PAGE;window.scrollTo(0,0);draw()};l.appendChild(d)})}
grp("سلاسل تفسير القرآن الكريم",T);grp("شروح الكتب والمتون العلمية",B)}
function syncDD(){var m=$("ddm"),t=$("ddt");if(m)m.value=ms;if(t)t.value=sec}
var MON=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
function mkey(a){var d=a.recorded_on||"";var m=/^(\d{4})-(\d{2})/.exec(d);return m?MON[+m[2]-1]+" "+m[1]:"غير مؤرّخ"}
function addRows(l,A,n,SM,dv){var last="";A.slice(0,n).forEach(function(a){if(dv){var k=mkey(a);if(k!==last){last=k;var d=document.createElement("div");d.className="mdiv";d.textContent=k;l.appendChild(d)}}l.appendChild(row(a,{list:A,sm:SM&&SM[a.sk]?{k:a.sk,n:SM[a.sk].length}:null}))})}
function draw(){syncDD();var gk=[sec,ms,qs,topic,durF,qt,sortBy,ser].join("|");if(gk!==gkey){gkey=gk;gsh={}}$("flt").textContent=(function(){var n=(ms?1:0)+(topic?1:0)+(durF?1:0)+(sortBy!=="new"?1:0);return n?"تصفية ("+AR(n)+")":"تصفية"})();if(sec==="series"&&!ser){drawSeriesTab();return}var L=vis(),l=$("list");l.innerHTML="";var SM=null;if(!sec&&!ser&&!qs.trim()){SM=seriesMap();var best={};L.forEach(function(a){if(SM[a.sk]){var b=best[a.sk];if(!b||(a.recorded_on||"").localeCompare(b.recorded_on||"")>0||((a.recorded_on||"")===(b.recorded_on||"")&&a.id>b.id))best[a.sk]=a}});L=L.filter(function(a){return !SM[a.sk]||best[a.sk]===a})}
var fl=[];if(ser)fl.push("سلسلة: "+ser);if(ms)fl.push(ms);if(topic)fl.push(topic);if(durF)fl.push({s:"أقل من ١٥ د",m:"١٥ إلى ٤٥ د",l:"أكثر من ٤٥ د"}[durF]);var ft=$("afl");ft.innerHTML="";
var tt=document.createElement("span");tt.textContent=(qs.trim()||fl.length?"النتائج: ":"")+AR(L.length)+(SM?" عنصر":" مقطع")+(fl.length?" · "+fl.join(" · "):"");ft.appendChild(tt);if(ser||ms||topic||durF||qs||qt){var c=document.createElement("button");c.className="chip";c.style.marginInlineStart="8px";c.textContent="مسح الفلاتر";c.onclick=function(){ser="";ms="";topic="";durF="";qt="";sortBy="new";qs="";$("q").value="";shown=PAGE;paintQT();draw()};ft.appendChild(c)}if(sec==="series"&&ser){var bkb=document.createElement("button");bkb.className="chip";bkb.style.marginInlineStart="8px";bkb.textContent="‹ كل السلاسل";bkb.onclick=function(){ser="";draw()};ft.appendChild(bkb)}
if(!L.length){l.innerHTML='<div class="empty">'+(all.length?"مفيش نتيجة. جرّب كلمة تانية":"لسه مفيش مقاطع هنا. قريبًا بإذن الله")+'</div>';$("more").hidden=true;return}
if(!sec&&!ser){var G={},gs=["khutba","lesson","tilawa","excerpt"];L.forEach(function(a){(G[a.section]=G[a.section]||[]).push(a)});Object.keys(G).forEach(function(k){if(gs.indexOf(k)<0)gs.push(k)});
var dv=false;gs.forEach(function(g){var A=G[g];if(!A||!A.length)return;var n=gsh[g]||PAGE;if(g==="tilawa"){A=mshf(A);n=A.length}var hd=document.createElement("div");hd.className="sech";hd.innerHTML='<b></b><span></span><i></i>';hd.querySelector("b").textContent=(ms&&g==="lesson")?"التفسير والدروس":(TAB[g]||SEC[g]||g);hd.querySelector("span").textContent=A.length;l.appendChild(hd);addRows(l,A,n,SM,dv);if(A.length>n){var mb=document.createElement("button");mb.className="secm";mb.textContent="تحميل المزيد ("+Math.min(PAGE,A.length-n)+" مقاطع)";mb.onclick=function(){gsh[g]=n+PAGE;draw()};l.appendChild(mb)}});
if(!ms&&!qs.trim()&&!topic&&!durF){var mc={};all.forEach(function(a){if(!a.mosque)return;var o=mc[a.mosque]||(mc[a.mosque]={khutba:0,lesson:0,tilawa:0,excerpt:0});o[a.section]=(o[a.section]||0)+1});var mk=Object.keys(mc).sort(function(x,y){var s=function(k){var o=mc[k];return o.khutba+o.lesson+o.tilawa+o.excerpt};return s(y)-s(x)});if(mk.length){var mh=document.createElement("div");mh.className="sech";mh.innerHTML='<b>المساجد</b><i></i>';l.appendChild(mh);mk.forEach(function(k){var o=mc[k],p=[];if(o.khutba)p.push("خطب "+o.khutba);if(o.lesson)p.push("دروس "+o.lesson);if(o.tilawa)p.push("تلاوات "+o.tilawa);if(o.excerpt)p.push("مقتطفات "+o.excerpt);var d=document.createElement("div");d.className="item mqr";d.innerHTML='<span class="ic ic-khutba">'+ICON.khutba.replace(/<g[\s\S]*<\/g>/,"")+'</span><div class="m"><b></b><small></small></div><span class="chev">\u2039</span>';d.querySelector(".ic").innerHTML='<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#0F7558" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21V12a8 8 0 0 1 16 0v9z"/><path d="M12 4V2M9 21v-5a3 3 0 0 1 6 0v5"/></svg>';d.querySelector("b").textContent=k;d.querySelector("small").textContent=p.join(" \u2022 ");d.onclick=function(){window.__pendingMosque=k;if(window.__arcSetMosque)window.__arcSetMosque(k);ms=k;shown=PAGE;window.scrollTo(0,0);go("arch");draw()};l.appendChild(d)})}}
$("more").hidden=true;return}
var allOne=sec==="tilawa"||!!ser;if(allOne)shown=L.length;addRows(l,L,shown,SM,!ser&&sortBy!=="top"&&sec!=="series"&&sec!=="tilawa");var rest=L.length-shown;$("more").hidden=rest<=0;if(rest>0)$("mb").textContent="تحميل المزيد ("+Math.min(PAGE,rest)+" مقاطع)"}
$("mb").onclick=function(){shown+=PAGE;draw()};
$("tabs").onclick=function(e){var b=e.target.closest("button");if(!b)return;sec=b.getAttribute("data-s");if(sec!=="series")ser="";shown=PAGE;drawTabs();draw()};
$("q").oninput=function(){qs=this.value;qsyn=null;shown=PAGE;draw()};
function rndK(){var Kh=all.filter(function(a){return a.section==="khutba"});if(!Kh.length)return toast("مفيش خطب لسه");play(Kh[Math.floor(Math.random()*Kh.length)])}
/* sheets */
var sheetEl=null;
function closeSheet(){if(sheetEl&&sheetEl.parentNode)sheetEl.parentNode.removeChild(sheetEl);sheetEl=null}
function openSheet(html){closeSheet();sheetEl=document.createElement("div");sheetEl.className="sheet";sheetEl.innerHTML='<div class="sc"></div><div class="pn">'+html+'</div>';document.body.appendChild(sheetEl);sheetEl.querySelector(".sc").onclick=closeSheet;return sheetEl.querySelector(".pn")}
$("flt").onclick=function(){if(!all.length){$("mqw").innerHTML='<div class="herr">لسه مفيش مقاطع.</div>';return}var c={};all.forEach(function(a){if(a.mosque)c[a.mosque]=(c[a.mosque]||0)+1});var mn=Object.keys(c).sort(function(x,y){return c[y]-c[x]});var tc={};all.forEach(function(a){a.tp.forEach(function(t){tc[t]=1})});var tn=TOPICS.map(function(x){return x[0]}).filter(function(t){return tc[t]});
var p=openSheet('<h3>تصفية وترتيب</h3><p>المسجد</p><select id="fm" class="sel" aria-label="المسجد"></select><p>الموضوع</p><div class="row" id="ft2"></div><p>الترتيب</p><div class="row" id="fs"></div><p>مدة المقطع</p><div class="row" id="fd"></div><button class="btn" id="fok" style="width:100%;margin-top:10px">عرض النتائج</button><button class="btn o" id="frs" style="width:100%;margin-top:8px">مسح التصفية</button><button class="btn l" id="frn" style="width:100%;margin-top:8px">استمع لخطبة عشوائية 🎧</button>');
var sel=p.querySelector("#fm");var o0=document.createElement("option");o0.value="";o0.textContent="كل المساجد";sel.appendChild(o0);mn.forEach(function(x){var o=document.createElement("option");o.value=x;o.textContent=x+" ("+AR(c[x])+")";sel.appendChild(o)});sel.value=ms;sel.onchange=function(){ms=sel.value;shown=PAGE};
var paint=function(){p.querySelector("#ft2").innerHTML='<button class="chip'+(topic===""?" on":"")+'" data-t="">كل المواضيع</button>'+tn.map(function(t){return'<button class="chip'+(topic===t?" on":"")+'" data-t="'+t+'">'+t+'</button>'}).join("");p.querySelector("#fs").innerHTML=[["new","الأحدث"],["top","الأكثر استماعًا"],["old","الأقدم"]].map(function(x){return'<button class="chip'+(sortBy===x[0]?" on":"")+'" data-s="'+x[0]+'">'+x[1]+'</button>'}).join("");p.querySelector("#fd").innerHTML=[["","الكل"],["s","أقل من ١٥ د"],["m","١٥ إلى ٤٥ د"],["l","أكثر من ٤٥ د"]].map(function(x){return'<button class="chip'+(durF===x[0]?" on":"")+'" data-d="'+x[0]+'">'+x[1]+'</button>'}).join("")};paint();
p.onclick=function(e){var b=e.target.closest("button");if(!b)return;if(b.hasAttribute("data-t")){topic=b.getAttribute("data-t");paint()}else if(b.hasAttribute("data-s")){sortBy=b.getAttribute("data-s");paint()}else if(b.hasAttribute("data-d")){durF=b.getAttribute("data-d");paint()}else if(b.id==="frs"){ms="";topic="";durF="";sortBy="new";sel.value="";paint()}else if(b.id==="frn"){closeSheet();rndK()}else if(b.id==="fok"){shown=PAGE;closeSheet();draw()}}};

/* filters v4 */
function paintQT(){[].forEach.call(document.querySelectorAll("#qt button"),function(b){b.classList.toggle("on",b.getAttribute("data-q")===qt)})}
function initFilters(){var c={};all.forEach(function(a){if(a.mosque)c[a.mosque]=(c[a.mosque]||0)+1});var mn=Object.keys(c).sort(function(x,y){return c[y]-c[x]});var m=$("ddm");m.innerHTML='<option value="">اختر المسجد \u25BE</option>'+'';mn.forEach(function(x){var o=document.createElement("option");o.value=x;o.textContent=x;m.appendChild(o)});
var t=$("ddt");t.innerHTML="";[["","نوع المحتوى \u25BE"],["","الكل"],["khutba","الخطب"],["lesson","الدروس"],["series","السلاسل"],["tilawa","التلاوات"],["excerpt","المقتطفات"]].forEach(function(x,i){var o=document.createElement("option");o.value=x[0];o.textContent=x[1];if(i===0)o.hidden=true;t.appendChild(o)});
m.onchange=function(){ms=m.value;ser="";shown=PAGE;draw()};t.onchange=function(){sec=t.value;ser="";shown=PAGE;drawTabs();draw()};
var q=$("q"),sg=$("sg"),sl=$("sgl");
function sgShow(){var v=q.value.trim();sg.hidden=false;if(!v){sl.hidden=true;$("sgc").hidden=false;return}$("sgc").hidden=true;var nv=nrm(v),out=[];all.forEach(function(a){if(out.length<6&&nrm(a.t).indexOf(nv)>-1)out.push({k:"t",a:a})});var seen={};all.forEach(function(a){if(a.mosque&&!seen[a.mosque]&&nrm(a.mosque).indexOf(nv)>-1&&out.filter(function(o){return o.k==="m"}).length<2){seen[a.mosque]=1;out.push({k:"m",m:a.mosque})}});sl.innerHTML="";sl.hidden=!out.length;if(!out.length){sg.hidden=true;return}out.forEach(function(o){var b=document.createElement("button");b.type="button";b.innerHTML="<b></b><small></small>";if(o.k==="t"){b.querySelector("b").textContent=o.a.t;b.querySelector("small").textContent=[SEC[o.a.section],o.a.mosque].filter(Boolean).join(" \u2022 ");b.onclick=function(){q.value=o.a.t;qs=o.a.t;shown=PAGE;sg.hidden=true;q.blur();draw()}}else{b.querySelector("b").textContent=o.m;b.querySelector("small").textContent="مسجد";b.onclick=function(){ms=o.m;q.value="";qs="";shown=PAGE;sg.hidden=true;q.blur();draw()}}sl.appendChild(b)})}
q.addEventListener("focus",sgShow);q.addEventListener("input",sgShow);
document.addEventListener("pointerdown",function(e){if(!e.target.closest("#sg")&&e.target!==q)sg.hidden=true});
var CHIPS=["العقيدة","الدنيا","حقيقة","الفجر","الرسول"];
window.chipsBuild=function(){var ch=$("sgc");ch.innerHTML="";var shownN=0;CHIPS.forEach(function(w){if(shownN>=5)return;var nw=nrm(w);var n=all.filter(function(a){return(a.section==="khutba"||a.section==="lesson")&&(" "+nrm(a.t)).indexOf(" "+nw)>-1}).length;if(n<3)return;shownN++;var b=document.createElement("button");b.type="button";b.className="chip";b.textContent=w;b.onclick=function(){qs=w;q.value=w;topic="";qsyn=null;shown=PAGE;sg.hidden=true;q.blur();draw()};ch.appendChild(b)})};
$("qt").onclick=function(e){var b=e.target.closest("button");if(!b)return;qt=b.getAttribute("data-q");shown=PAGE;paintQT();draw()};paintQT()}

/* favorites */
function drawFav(){var L=all.filter(function(a){return likes[a.id]}),l=$("favl");l.innerHTML="";$("favn").textContent=tok()?"":"سجّل دخولك عشان مفضلتك تتحفظ على كل أجهزتك.";if(!L.length){l.innerHTML='<div class="empty">لسه ما حطيتش حاجة في المفضلة. اضغط القلب على أي مقطع.</div>';return}L.forEach(function(a){l.appendChild(row(a,{list:L}))})}
/* home */
var MOSQ='<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#0F7558" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c-1 2-3 3-3 6h6c0-3-2-4-3-6zM6 21V11h12v10M10 21v-5h4v5"/></svg>';
function sh3(t,n,all){var h=document.createElement("div");h.className="sh3";h.innerHTML='<i class="dm"></i><h3 class="fh"></h3><span class="n"></span><i></i>';h.querySelector("h3").textContent=t;h.querySelector(".n").textContent=n==null?"":AR(n);if(all){var b=document.createElement("button");b.className="all";b.textContent="عرض الكل";b.onclick=all;h.appendChild(b)}return h}
var mqAll=false;
function drawHomeLists(){
var c={};all.forEach(function(a){if(a.mosque)c[a.mosque]=(c[a.mosque]||0)+1});var mn=Object.keys(c).sort(function(x,y){return c[y]-c[x]});var mw=$("mqw");mw.innerHTML="";
if(mn.length){mw.appendChild(sh3("المساجد",mn.length));var g=document.createElement("div");g.className="mg";(mqAll?mn:mn.slice(0,4)).forEach(function(x){var b=document.createElement("button");b.className="mcard";b.setAttribute("data-mq",x);b.innerHTML='<span class="mi">'+MOSQ+'</span><span><b></b><small></small></span>';b.querySelector("b").textContent=x;b.querySelector("small").textContent=AR(c[x])+" مقطع";b.onclick=function(){window.__pendingMosque=x;if(window.__arcSetMosque)window.__arcSetMosque(x);ms=x;sec="";ser="";topic="";shown=PAGE;drawTabs();go("arch");draw()};g.appendChild(b)});mw.appendChild(g);if(mn.length>4){var m=document.createElement("button");m.className="allm";m.textContent=mqAll?"إخفاء":"عرض جميع المساجد ("+AR(mn.length)+")";m.onclick=function(){mqAll=!mqAll;drawHomeLists()};mw.appendChild(m)}}
var wkTot=0,wkN=0;for(var wkK in wk){if(wk[wkK]>0){wkTot+=wk[wkK];wkN++}}var showTop=(wkTot>=10&&wkN>=3);var T=showTop?all.filter(function(a){return wk[a.id]>0}).sort(function(x,y){return wk[y.id]-wk[x.id]}).slice(0,4):[];var tw=$("topw");tw.innerHTML="";tw.hidden=!T.length;
if(T.length){var hh=sh3("الأكثر استماعًا",null,function(){sortBy="top";sec="";ser="";ms="";topic="";shown=PAGE;drawTabs();go("arch");draw()});var sm=document.createElement("small");sm.className="n";sm.textContent="هذا الأسبوع";hh.insertBefore(sm,hh.querySelector(".n").nextSibling);tw.appendChild(hh);T.forEach(function(a,i){var d=document.createElement("div");d.className="tcard";d.innerHTML='<span class="rk"></span><div class="tb"><b></b><div class="tm"></div><div class="ts"><span class="p"></span><span class="l"></span></div></div>';d.querySelector(".rk").textContent=AR(i+1);d.querySelector("b").textContent=a.t;d.querySelector(".tm").textContent=[a.mosque,TL[a.section]].filter(Boolean).join(" \u2022 ");d.querySelector(".p").innerHTML='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 14v-2a8 8 0 0116 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/></svg><span></span>';d.querySelector(".p span").textContent=AR(wk[a.id])+" استماع";d.querySelector(".l").innerHTML='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 20.5s-7.5-4.6-7.5-10.1A4.4 4.4 0 0 1 12 7.6a4.4 4.4 0 0 1 7.5 2.8c0 5.5-7.5 10.1-7.5 10.1z"/></svg><span></span>';d.querySelector(".l span").textContent=AR(a.likes||0)+" إعجاب";d.onclick=function(){play(a,0,T)};tw.appendChild(d)})}
var E=all.filter(function(a){return a.section==="excerpt"});var ew=$("exw");ew.innerHTML="";
if(E.length){ew.appendChild(sh3("أحدث المقتطفات",E.length,function(){sec="excerpt";ser="";ms="";topic="";shown=PAGE;drawTabs();go("arch");draw()}));var xl=document.createElement("div");xl.className="xl";E.slice(0,4).forEach(function(a){xl.appendChild(row(a,{list:E}))});ew.appendChild(xl)}
$("ayw").hidden=false;drawCont()}
$("rndb").onclick=rndK;var hs=$("hsr");if(hs)hs.onclick=function(){go("arch");setTimeout(function(){var q=$("q");if(q)q.focus()},60)};
var TL={khutba:"خطبة",lesson:"درس",tilawa:"تلاوة",excerpt:"مقتطف"};
function drawCont(){var a=byId[last],p=a&&pos[a.id],h=$("cont");if(!a||!(p>10)||(a.duration_s&&p>a.duration_s-15)){h.hidden=true;return}h.hidden=false;var pct=a.duration_s?Math.min(99,Math.round(p/a.duration_s*100)):0;h.innerHTML='<div class="lt"><small class="k"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>أكمل من حيث توقفت</small><div class="tt2"></div><div class="pg"><i style="width:'+pct+'%"></i></div><small class="r"></small></div><button class="pl" aria-label="تشغيل">\u25B6</button>';h.querySelector(".tt2").textContent=a.t;h.querySelector(".r").textContent=(a.duration_s?"متبقي "+fmt(a.duration_s-p)+" \u2022 ":"")+(TL[a.section]||"")+(a.mosque?" \u2022 "+a.mosque:"");h.querySelector(".pl").onclick=function(){togglePlay(a)}}
function cairoDay(){return new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Cairo"}).format(new Date())}
var target=null;
/* ===== وقت الخطبة: المكان الوحيد اللي يتغير منه (بتوقيت القاهرة) ===== */
var KHUTBA={h:11,m:41};
function cairoOff(ts){try{var p=new Intl.DateTimeFormat("en-US",{timeZone:"Africa/Cairo",hour12:false,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit"}).formatToParts(new Date(ts)),o={};p.forEach(function(x){o[x.type]=x.value});var u=Date.UTC(+o.year,+o.month-1,+o.day,(+o.hour)%24,+o.minute,+o.second);return Math.round((u-ts)/60000)}catch(e){return 120}}
function cairoTs(y,m,d,hh,mm){var g=Date.UTC(y,m-1,d,hh,mm);for(var i=0;i<2;i++){g=Date.UTC(y,m-1,d,hh,mm)-cairoOff(g)*60000}return g}
function khLabel(){return AR(KHUTBA.h)+":"+AR(("0"+KHUTBA.m).slice(-2))+" \u0635"}
var tdate=null,tday="";
function setDigits(el,str){if(!el)return;
 if(!el._d){el.innerHTML='<i class="dg"><s></s><s></s></i><i class="dg"><s></s><s></s></i>';el._d=el.querySelectorAll("i.dg");el._v=["\u0000","\u0000"]}
 var ch=str.split("");if(ch.length===1){ch=["",ch[0]]}
 if(el._d&&el._d[0])el._d[0].style.display=ch[0]===""?"none":""
 var rm=false;try{rm=matchMedia("(prefers-reduced-motion:reduce)").matches}catch(e){}
 for(var k=0;k<2;k++){
  if(el._v[k]===ch[k])continue;
  var w=el._d[k],a=w.children[0],b=w.children[1];
  if(!a.textContent||rm||!a.animate){a.textContent=ch[k];b.textContent="";el._v[k]=ch[k];continue}
  b.textContent=ch[k];b.style.transform="translateY(100%)";
  a.animate([{transform:"translateY(0)"},{transform:"translateY(-100%)"}],{duration:300,easing:"cubic-bezier(.22,1,.36,1)"});
  var an=b.animate([{transform:"translateY(100%)"},{transform:"translateY(0)"}],{duration:300,easing:"cubic-bezier(.22,1,.36,1)"});
  (function(a,b,ch,k){an.onfinish=function(){a.textContent=ch[k];a.style.transform="none";b.textContent="";b.style.transform="translateY(100%)"}})(a,b,ch,k);
  el._v[k]=ch[k];
 }
}
function tick(){var c=$("cdb");if(!c)return;if(!tdate){c.hidden=true;return}var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(tdate);if(!m){c.hidden=true;return}c.hidden=false;var tgt=cairoTs(+m[1],+m[2],+m[3],KHUTBA.h,KHUTBA.m),diff=tgt-Date.now(),d3=$("cdb3"),bx=$("cdbx"),w=$("cdW");if(diff<=0){var same=(new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Cairo"}).format(new Date())===tdate);d3.hidden=true;bx.hidden=false;$("cdT").textContent=same?"\u0627\u0644\u0646\u0647\u0627\u0631\u062f\u0629":"\u0639\u062f\u0651\u062a";w.textContent="";return}d3.hidden=false;bx.hidden=true;var dd=Math.floor(diff/864e5),hh=Math.floor(diff%864e5/36e5),mm=Math.floor(diff%36e5/6e4);setDigits($("cdD"),AR(String(dd)));setDigits($("cdH"),AR(("0"+hh).slice(-2)));setDigits($("cdM"),AR(("0"+mm).slice(-2)));var ss=Math.floor(diff%6e4/1e3);setDigits($("cdS"),AR(("0"+ss).slice(-2)));d3.children[0].hidden=(dd===0);w.textContent="\u064a\u0648\u0645 "+tday}

var MLINKS={};function nm(s){return String(s||"").replace(/[\u064B-\u0652\u0640]/g,"").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/\s+/g," ").trim()}
function paintLinks(){[].forEach.call(document.querySelectorAll("[data-mq]"),function(el){if(el.querySelector(".mapb"))return;var u=MLINKS[nm(el.getAttribute("data-mq"))];if(!u||!/^https:\/\//.test(u))return;var a=document.createElement("a");a.className="mapb";a.textContent="الموقع 📍";a.href=u;a.target="_blank";a.rel="noopener noreferrer";a.onclick=function(e){e.stopPropagation()};el.appendChild(a)})}
api("/rest/v1/rpc/public_mosque_links",{method:"POST",body:"{}"}).then(function(r){(r||[]).forEach(function(x){MLINKS[nm(x.mosque)]=x.maps_url});paintLinks()},function(){});
function loadHome(){api("/rest/v1/rpc/public_home",{method:"POST",body:"{}"}).then(function(d){var up=(d&&d.upcoming)||[];if(!up.length){$("nxd").textContent="لسه ما اتحددش";return}var e=up[0];var dt=new Intl.DateTimeFormat("ar-EG",{timeZone:"Africa/Cairo",weekday:"long",day:"numeric",month:"long"}).format(new Date(e.date+"T12:00:00+02:00")).replace("،","");tdate=e.date;tday=new Intl.DateTimeFormat("ar-EG",{timeZone:"Africa/Cairo",weekday:"long"}).format(new Date(e.date+"T12:00:00+02:00"));$("nxd").textContent=dt+" "+khLabel();$("nxm").textContent=e.mosque||"";if(e.address){var pz=document.createElement("div");pz.className="nxp";pz.textContent="📍 "+e.address;if(e.map_url){var ml=document.createElement("a");ml.className="nxl";ml.href=e.map_url;ml.target="_blank";ml.rel="noopener";ml.textContent="افتح على الخريطة";pz.appendChild(document.createTextNode(" · "));pz.appendChild(ml)}$("nxm").appendChild(pz)}tick()},function(){$("nxd").textContent="غير متاح حاليًا"});setInterval(tick,1000)}
var ayj=null;
var AYJPG={day:null,blob:null,p:null};
function ayJpgPre(day){if(!day)return null;if(AYJPG.day===day)return AYJPG.p;AYJPG={day:day,blob:null,p:null};AYJPG.p=fetch(BOT+"/ayah/today.jpg?d="+encodeURIComponent(day)+"&fmt=story").then(function(r){if(!r.ok)throw 0;return r.blob()}).catch(function(){return ayCv()}).then(function(b){if(!b)throw 0;return b}).catch(function(){return fetch(BOT+"/ayah/today.jpg?d="+encodeURIComponent(day)).then(function(r){if(!r.ok)throw 0;return r.blob()})}).then(function(b){if(AYJPG.day===day)AYJPG.blob=b;return b}).catch(function(){return null});return AYJPG.p}
function cairoDay(){try{return new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Cairo"}).format(new Date())}catch(e){return""}}
function ayImg(day){var h=$("ayimg");var orig=BOT+"/ayah/today.jpg?d="+encodeURIComponent(day);var im=new Image();im.alt="آية اليوم";im.width=1080;im.height=1350;im.decoding="async";var fb=false;im.onerror=function(){if(!fb){fb=true;im.src=orig;return}h.textContent="تعذّر تحميل الصورة"};im.onload=function(){h.classList.add("ok")};var go=function(){im.src="https://wsrv.nl/?url="+encodeURIComponent(orig)+"&w=720&output=webp&q=82"};h.textContent="";h.appendChild(im);h._day=day;if("IntersectionObserver"in window){var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){io.disconnect();go()}},{rootMargin:"500px"});io.observe(h)}else go()}

var AYV=null;function ayText(t){var tk=String(t).split(/\s+/).filter(Boolean),o=[];tk.forEach(function(w){if(/^[\u06D6-\u06ED]+$/.test(w)&&o.length)o[o.length-1]+="\u00A0"+w;else o.push(w)});var h=$("ayt");h.textContent="";o.forEach(function(w,i){var s=document.createElement("span");s.className="w";s.textContent=w;h.appendChild(s);if(i<o.length-1)h.appendChild(document.createTextNode(" "))})}
function ayShow(){if(!ayj)return;ayJpgPre(ayj.day);$("aytx").textContent=(ayj.surah||"")+" · "+AR(ayj.ayah||"");$("ayr").textContent="سورة "+ayj.surah+" \u00B7 الآية "+AR(ayj.ayah);var f=function(d){var v=(d.verses||[]).filter(function(x){return x.key===ayj.key})[0];(v?ayText(v.text):($("ayt").textContent="آية اليوم: سورة "+ayj.surah+"، الآية "+AR(ayj.ayah)));if(0)$("ayt").textContent=v?v.text:"آية اليوم: سورة "+ayj.surah+"، الآية "+AR(ayj.ayah)};if(AYV)f(AYV);else fetch("ayah-verses.json").then(function(r){return r.json()}).then(function(d){AYV=d;f(d)},function(){$("ayt").textContent="آية اليوم: سورة "+ayj.surah+"، الآية "+AR(ayj.ayah)})}
function loadAyah(){fetch(BOT+"/ayah/today.json",{cache:"no-store"}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){ayj=j;ayShow()},function(){$("ayt").textContent="غير متاحة حاليًا"})}
$("aysh").onclick=function(){if(!ayj)return toast("الآية لسه بتتحمّل");var day=ayj.day,b=this;if(b.dataset.ld)return;var done=function(bl){if(!bl)return toast("تعذّرت مشاركة الصورة");var f=new File([bl],"ayah-"+day+".jpg",{type:"image/jpeg"});if(navigator.canShare&&navigator.canShare({files:[f]}))return navigator.share({files:[f],title:"آية اليوم"}).catch(function(){});var a=document.createElement("a");a.href=URL.createObjectURL(bl);a.download=f.name;document.body.appendChild(a);a.click();a.remove();toast("اتحفظت الصورة")};if(AYJPG.day===day&&AYJPG.blob)return done(AYJPG.blob);b.dataset.ld="1";b.classList.add("ld");var oldH=b.innerHTML;b.innerHTML="بيتجهّز…";var fin=function(bl){delete b.dataset.ld;b.classList.remove("ld");b.innerHTML=oldH;done(bl)};var pr=(AYJPG.day===day&&AYJPG.p)?AYJPG.p:ayJpgPre(day);if(!pr)return fin(null);pr.then(function(bl){fin(bl)},function(){fin(null)})};
$("aycp").onclick=function(){if(!ayj)return toast("الآية لسه بتتحمّل");var ref="(سورة "+ayj.surah+"، الآية "+AR(ayj.ayah)+")";var done=function(t){if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){toast("اتنسخت الآية")},function(){toast("تعذّر النسخ")});else toast("تعذّر النسخ")};fetch("ayah-verses.json").then(function(r){return r.json()}).then(function(d){var v=(d.verses||[]).filter(function(x){return x.key===ayj.key})[0];if(!v)throw 0;done(v.text+" "+ref)}).catch(function(){done("آية اليوم "+ref)})};
/* invite */
var ik="invite",lastSend=0;
$("ik").onclick=function(e){var b=e.target.closest("button");if(!b)return;ik=b.getAttribute("data-k");[].forEach.call($("ik").children,function(c){c.className="chip"+(c===b?" on":"")})};
$("is").onclick=function(){var m=$("im").value.trim();if(m.length<3)return toast("اكتب رسالتك الأول");if(Date.now()-lastSend<30000)return toast("استنى شوية قبل رسالة تانية");var b=$("is");b.disabled=true;api("/rest/v1/rpc/submit_suggestion",{method:"POST",body:JSON.stringify({p_kind:ik,p_message:m,p_name:$("in").value.trim()||null})}).then(function(ok){b.disabled=false;if(ok===true){lastSend=Date.now();$("im").value="";$("ist").textContent="وصل اقتراحك، جزاك الله خيرًا.";toast("وصلت رسالتك")}else toast("تعذّر الإرسال. جرّب بعد شوية")},function(){b.disabled=false;toast("تعذّر الإرسال. جرّب بعد شوية")})};
/* player */
var IC={play:'<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.9l10-6.5a1 1 0 0 0 0-1.7l-10-6.5A1 1 0 0 0 8 5.5z"/></svg>',pause:'<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4.2" height="14" rx="1.2"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.2"/></svg>',
b15:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4.5v4h4"/><text x="12" y="15.5" text-anchor="middle" font-size="7.5" font-weight="700" fill="currentColor" stroke="none">15</text></svg>',
f15:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4.5v4h-4"/><text x="12" y="15.5" text-anchor="middle" font-size="7.5" font-weight="700" fill="currentColor" stroke="none">15</text></svg>',
nx:'<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M17 5.5v13h-2v-13z"/><path d="M14 12 6.5 6.4v11.2z"/></svg>',
pv:'<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M7 5.5v13h2v-13z"/><path d="M10 12 17.5 6.4v11.2z"/></svg>',
sp:'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 17l4-5"/></svg>',
moon:'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/></svg>',
q:'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h12M4 12h12M4 17h7"/><path d="M17 14l4 3-4 3z" fill="currentColor"/></svg>',
link:'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
dl:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/></svg>',
qi:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 7h12M4 12h12M4 17h7"/><path d="M17 14l4 3-4 3z" fill="currentColor"/></svg>'};
(function(){var t=document.querySelectorAll("#sp i,#sl i,#qbtn i,#sh i,#dl i");[IC.sp,IC.moon,IC.q,IC.link,IC.dl].forEach(function(s,i){t[i].innerHTML=s});$("bk").innerHTML=IC.b15;$("fw").innerHTML=IC.f15;$("nxb").innerHTML=IC.nx;$("pvb").innerHTML=IC.pv;var w=$("wv"),x="";for(var i=0;i<28;i++){x+='<i style="--h:'+(12+Math.round(Math.abs(Math.sin(i*1.7)+Math.cos(i*.6))*16))+'px;--d:'+((i*97)%900)+'ms"'+(i%4===3?' class="g"':'')+'></i>'}w.innerHTML=x})();
function skP(){var s=$("sk");s.style.setProperty("--p",(s.value/10)+"%")}
function setPP(){var ld=$("pp").classList.contains("ld"),h=ld?"":(au.paused?IC.play:IC.pause);$("pp").innerHTML=h;$("fpp").innerHTML=h;$("fpp").classList.toggle("ld",ld)}
function fillFull(a){$("fbn").textContent=a.t;$("fbm").textContent=a.mosque||"أثر الشيخ";$("fic").innerHTML=(ICON[a.section]||"").replace(/width="38" height="38"/,'width="84" height="84"');var c=[SEC[a.section],a.duration_s?fmt(a.duration_s):""];try{if(a.recorded_on){var d=new Date(a.recorded_on+"T12:00:00");if(!isNaN(d))c.push(d.toLocaleDateString("ar-EG",{weekday:"long",day:"numeric",month:"long"}))}}catch(e){}var f=$("fch");f.innerHTML="";c.filter(Boolean).forEach(function(x,i){var s=document.createElement("span");s.className=i===0?"k":"";s.textContent=x;f.appendChild(s)});$("flb").textContent="قيد التشغيل · "+(SEC[a.section]||"")}
function setLoad(on){$("pp").className=on?"ld":"";setPP();[].forEach.call(document.querySelectorAll(".item .pl"),function(b){var it=b.closest(".item");var me=on&&cur&&String(cur.id)===it.getAttribute("data-id");b.className="pl"+(me?" ld":"");b.textContent=me?"":"▶"})}
function togglePlay(a){if(cur&&a&&cur.id===a.id){try{if(au.paused){var pr=au.play();if(pr&&pr.catch)pr.catch(function(){})}else{au.pause()}}catch(e){}setPP();return}play(a)}
function __cnt(){if(!cur||au.paused)return;var id=cur.id,k="pc_"+id+"_"+new Date().toISOString().slice(0,10);if(localStorage.getItem(k))return;var pl=au.played,t=0;for(var i=0;i<pl.length;i++)t+=pl.end(i)-pl.start(i);var d=au.duration||0,need=d&&isFinite(d)?Math.min(30,d*0.8):30;if(t<need)return;try{var vs=typeof jget==="function"&&typeof VK!=="undefined"?jget(VK):null;if(vs&&typeof ADMIN!=="undefined"&&vs.user_id===ADMIN)return}catch(e){}localStorage.setItem(k,"1");plays[id]=(plays[id]||0)+1;api("/rest/v1/rpc/archive_play",{method:"POST",body:JSON.stringify({p_id:id})}).catch(function(){})}
function play(a,at,list){endDone=false;document.body.classList.add("hasp");cur=a;curList=list||curList;var m=$("mini");m.style.display="block";$("bn").textContent=a.t;fillFull(a);$("bs").textContent=[SEC[a.section],a.mosque].filter(Boolean).join(" · ");au.src=url(a);
var st=at>0?at:(pos[a.id]>10&&(!a.duration_s||pos[a.id]<a.duration_s-15)?pos[a.id]:0);
if(st>0){au.addEventListener("loadedmetadata",function f(){au.removeEventListener("loadedmetadata",f);try{au.currentTime=Math.min(st,Math.max(0,(au.duration||st+1)-1))}catch(e){}});au.preload="metadata";au.load();if(!(at>0))toast("كمّلنا من "+fmt(st))}
au.playbackRate=rates[rateI];setLoad(true);var p=au.play();if(p&&p.catch)p.catch(function(e){setLoad(false);if(e&&e.name==="NotAllowedError"){$("tap").style.display="flex";$("tapb").onclick=function(){$("tap").style.display="none";setLoad(true);au.play().catch(function(){setLoad(false)})}}});
last=String(a.id);localStorage.setItem("lastp",last);
try{history.replaceState(null,"","?t="+a.id+location.hash)}catch(e){}setMS(a);document.body.style.paddingBottom="calc(190px + env(safe-area-inset-bottom))";[].forEach.call(document.querySelectorAll(".item"),function(it){it.classList.toggle("cur",it.getAttribute("data-id")===String(a.id))})}
var curList=null;
function setMS(a){if(!("mediaSession" in navigator))return;try{navigator.mediaSession.metadata=new MediaMetadata({title:a.t,artist:a.sheikh||"الشيخ محمد عبد الجليل",album:"أثر الشيخ محمد عبد الجليل"})}catch(e){}}
function skip(d){au.currentTime=Math.max(0,Math.min((au.duration||1e9)-.5,(au.currentTime||0)+d))}
var endDone=false;function next(){if(queue.length){var a=queue.shift();drawQ();return play(a)}var L=(curList&&curList.length?curList:vis()),i=L.findIndex(function(a){return cur&&a.id===cur.id});if(L.length)play(L[(i+1)%L.length],0,L)}
function prev(){var L=(curList&&curList.length?curList:vis()),i=L.findIndex(function(a){return cur&&a.id===cur.id});if(L.length)play(L[(i-1+L.length)%L.length],0,L)}
function qSave(){try{localStorage.setItem("queue",JSON.stringify(queue.map(function(x){return x.id})))}catch(e){}}
function qLoad(){var ids=jget("queue")||[];queue=ids.map(function(i){return byId[i]}).filter(Boolean);qBadge()}
function addQ(a){if(cur&&cur.id===a.id)return toast("ده المقطع الشغال حاليًا");if(queue.some(function(x){return x.id===a.id}))return toast("موجود في قائمة الانتظار");queue.unshift(a);qSave();drawQ();toast("هيشتغل بعد المقطع الحالي ("+AR(queue.length)+" منتظر)")}
function qBadge(){var n=queue.length,b=$("qbd");b.hidden=!n;b.innerHTML=IC.qi+"<b>"+AR(n)+"</b>";var g=$("qbg");g.hidden=!n;g.textContent=AR(n);$("qbtn").classList.toggle("act",!!n)}
function drawQ(){qBadge();qSave();if(qSheet)renderQ()}
var qSheet=null;
function renderQ(){var p=qSheet;if(!p)return;var l=p.querySelector(".ql");l.innerHTML="";p.querySelector(".qn").textContent=AR(queue.length);if(cur){var d=document.createElement("div");d.className="qr now";d.innerHTML='<span class="qic"></span><div class="qt"><b></b><small></small></div><em>بيشتغل الآن</em>';d.querySelector(".qic").innerHTML=(ICON[cur.section]||"").replace(/width="38" height="38"/,'width="30" height="30"');d.querySelector("b").textContent=cur.t;d.querySelector("small").textContent=[cur.mosque,cur.duration_s?fmt(cur.duration_s):""].filter(Boolean).join(" · ");l.appendChild(d)}
if(!queue.length){var e=document.createElement("div");e.className="qe";e.textContent="القائمة فاضية. اضغط + جنب أي مقطع.";l.appendChild(e)}
queue.forEach(function(a,i){var r=document.createElement("div");r.className="qr";r.innerHTML='<span class="qno"></span><div class="qt"><b></b><small></small></div><span class="qh" aria-label="اسحب لتغيير الترتيب">⋮⋮</span><button class="qx" aria-label="حذف">✕</button>';r.querySelector(".qno").textContent=AR(i+1);r.querySelector("b").textContent=a.t;r.querySelector("small").textContent=[a.mosque,SEC[a.section],a.duration_s?fmt(a.duration_s):""].filter(Boolean).join(" · ");r.querySelector(".qx").onclick=function(){queue.splice(i,1);drawQ()};
var h=r.querySelector(".qh");h.onpointerdown=function(ev){ev.preventDefault();var rows=[].slice.call(l.querySelectorAll(".qr:not(.now)")),y0=ev.clientY,to=i;r.classList.add("drag");h.setPointerCapture(ev.pointerId);h.onpointermove=function(e2){var dy=e2.clientY-y0;r.style.transform="translateY("+dy+"px)";var c=r.getBoundingClientRect().top+r.offsetHeight/2;to=i;rows.forEach(function(o,k){if(k===i)return;var b=o.getBoundingClientRect(),m=b.top+b.height/2;if(k<i&&c<m)to=Math.min(to,k);if(k>i&&c>m)to=Math.max(to,k)})};h.onpointerup=h.onpointercancel=function(){h.onpointermove=h.onpointerup=h.onpointercancel=null;if(to!==i){var x=queue.splice(i,1)[0];queue.splice(to,0,x)}drawQ()}};l.appendChild(r)})}
function openQueue(){var p=openSheet('<div class="qh2"><h3>قائمة الانتظار</h3><span class="qn"></span><button class="btn l qclr">مسح الكل</button></div><div class="ql"></div><p class="qnote">لما المقطع يخلص، اللي بعده في القائمة بيشتغل لوحده.</p>');qSheet=p;p.querySelector(".qclr").onclick=function(){queue=[];drawQ()};var sc=document.querySelector(".sheet");var old=closeSheet;renderQ();new MutationObserver(function(m,o){if(!document.body.contains(sc)){qSheet=null;o.disconnect()}}).observe(document.body,{childList:true})}
if("mediaSession" in navigator){var M=navigator.mediaSession,H=function(n,f){try{M.setActionHandler(n,f)}catch(e){}};H("play",function(){au.play()});H("pause",function(){au.pause()});H("seekbackward",function(){skip(-15)});H("seekforward",function(){skip(15)});H("nexttrack",next);H("seekto",function(d){if(d.seekTime!=null)au.currentTime=d.seekTime})}
var _ls=-1,drag=false,rates=[1,1.25,1.5],rateI=0,sleepMode=0,sleepT=null,sleepEnd=false;
function onEnd(){if(endDone)return;endDone=true;if(cur){markHeard(cur.id);delete pos[cur.id];savePos();drawCont()}if(sleepEnd){slStop();return}next()}
au.onended=onEnd;
 au.onplaying=function(){setLoad(false);$("pp").classList.remove("ld");setPP();$("fp").classList.add("playing")};au.onpause=function(){setPP();$("fp").classList.remove("playing")};au.onwaiting=function(){if(!au.paused)setLoad(true)};au.onerror=function(){setLoad(false);toast("تعذّر تشغيل المقطع. جرّب تاني")};
au.ontimeupdate=function(){__cnt();var c=au.currentTime||0,d=au.duration||0,s=Math.floor(c);if(d&&isFinite(d)&&d>30&&c>=d-0.35&&!endDone){setTimeout(function(){if(!endDone&&au.duration&&au.currentTime>=au.duration-0.5)onEnd()},700)}if(!drag&&d){$("sk").value=Math.round(c/d*1000);skP()}if(d){$("pbi").style.width=(c/d*100)+"%";$("trem").textContent="متبقي "+fmt(Math.max(0,d-c))}$("t1").textContent=fmt(c);$("t2").textContent=fmt(d);$("mt1").textContent=fmt(c);$("mt2").textContent=fmt(d);if(s===_ls)return;_ls=s;
if(cur&&s%5===0&&s>0){pos[cur.id]=s;savePos();if(s>=20)markHeard(cur.id)}
if(cur&&s%15===0&&s>0&&tok()){sapi("/rest/v1/archive_positions?on_conflict=user_id,audio_id","POST",{audio_id:cur.id,pos:s,updated_at:new Date().toISOString()},"resolution=merge-duplicates").catch(function(){})}
if("mediaSession" in navigator&&d&&isFinite(d)){try{navigator.mediaSession.setPositionState({duration:d,position:Math.min(c,d),playbackRate:au.playbackRate})}catch(e){}}};
$("sk").oninput=function(){skP();drag=true;$("t1").textContent=fmt((au.duration||0)*this.value/1000)};$("sk").onchange=function(){if(au.duration)au.currentTime=au.duration*this.value/1000;drag=false};
$("pp").onclick=$("fpp").onclick=function(){if(au.paused)au.play();else au.pause()};$("bk").onclick=function(){skip(-15)};$("fw").onclick=function(){skip(15)};$("nxb").onclick=next;$("pvb").onclick=prev;
function openP(on){var f=$("fp");f.classList.toggle("on",on);f.setAttribute("aria-hidden",on?"false":"true");document.documentElement.classList.toggle("nolock",on);if(on){$("flb").textContent="قيد التشغيل · "+((cur&&SEC[cur.section])||"");skP()}}
function closeP(){openP(false);try{au.pause();au.removeAttribute("src");au.load()}catch(e){}if(cur){pos[cur.id]=pos[cur.id]||0}$("mini").style.display="none";document.body.classList.remove("hasp");cur=null;$("pp").classList.remove("ld");setPP();$("pbi").style.width="0";$("fp").classList.remove("playing");if("mediaSession" in navigator){try{navigator.mediaSession.metadata=null;navigator.mediaSession.playbackState="none"}catch(e){}}}
$("tt").onclick=function(){if(cur)openP(true)};$("fpc").onclick=function(){openP(false)};$("fpx").onclick=$("xp").onclick=closeP;$("qbd").onclick=$("qbtn").onclick=openQueue;
$("sp").onclick=function(){rateI=(rateI+1)%rates.length;au.playbackRate=rates[rateI];$("spl").textContent=rates[rateI]+"x";$("sp").classList.toggle("act",rateI>0)};
var slEnd=0,slI=null,slKind="";
function slLabel(t){$("slt").textContent=t||"النوم";$("sl").classList.toggle("act",!!t)}
function slStop(msg){clearInterval(slI);slI=null;slEnd=0;slKind="";sleepEnd=false;sleepMode=0;try{au.volume=1}catch(e){}slLabel("");slPill();if(msg)toast(msg)}
function slTick(){var r=Math.ceil((slEnd-Date.now())/1000);if(r<=0){au.pause();slStop("وقف التشغيل (مؤقت النوم)");return}slLabel(fmt(r));slPill();if(r<=5){try{au.volume=Math.max(0,(slEnd-Date.now())/5000)}catch(e){}}}
function slStart(min){slStop();slKind="m"+min;slEnd=Date.now()+min*60000;slI=setInterval(slTick,250);slTick();toast("هيوقف بعد "+AR(min)+" دقيقة")}
function slPill(){var p=document.getElementById("slp");if(!p)return;p.hidden=!slEnd;if(slEnd)p.textContent="متبقي "+fmt(Math.max(0,Math.ceil((slEnd-Date.now())/1000)))}
function slMark(p){[].forEach.call(p.querySelectorAll("[data-m]"),function(b){b.classList.toggle("on",slKind==="m"+b.getAttribute("data-m"))});var e=p.querySelector("[data-e]");if(e)e.classList.toggle("on",slKind==="e")}
$("sl").onclick=function(){var p=openSheet('<div class="slh"><h3>مؤقت النوم</h3><span class="slp" id="slp" hidden></span></div><div class="slg"><button data-m="15"><b>15</b>دقيقة</button><button data-m="30"><b>30</b>دقيقة</button><button data-m="45"><b>45</b>دقيقة</button><button data-m="60"><b>60</b>دقيقة</button></div><button class="slr" data-e="1">نهاية المقطع الحالي</button><button class="slr stop">إيقاف المؤقت</button><p class="slnote">الصوت بيخف تدريجيًا في آخر ٥ ثواني قبل ما يوقف.</p>');slPill();slMark(p);p.onclick=function(e){var b=e.target.closest("button");if(!b)return;if(b.hasAttribute("data-m")){slStart(+b.getAttribute("data-m"));closeSheet()}else if(b.hasAttribute("data-e")){slStop();slKind="e";sleepEnd=true;sleepMode=3;slLabel("نهاية المقطع");toast("هيوقف بعد المقطع الحالي");closeSheet()}else if(b.classList.contains("stop")){slStop("اتلغى المؤقت");closeSheet()}}};
$("sh").onclick=function(){if(!cur)return;var s0=Math.floor(au.currentTime||0);var u=location.origin+location.pathname+"?t="+cur.id+(s0>=5?"&s="+s0:"");if(navigator.share)navigator.share({title:cur.t,url:u}).catch(function(){});else if(navigator.clipboard){navigator.clipboard.writeText(u);toast("اتنسخ رابط الدقيقة "+fmt(s0))}};
$("dl").onclick=function(){if(cur)dlClip(cur,$("dl"))};
/* account */
function jwtOk(){return tok()}
function call(path,method,payload,token){return fetch(U+path,{method:method,headers:{apikey:K,Authorization:"Bearer "+(token||K),"Content-Type":"application/json"},body:payload?JSON.stringify(payload):undefined}).then(function(r){return r.text().then(function(t){var d=null;try{d=t?JSON.parse(t):null}catch(e){}if(!r.ok){var e=new Error((d&&(d.msg||d.error_description||d.message))||"خطأ");e.status=r.status;throw e}return d})})}
function saveV(d,email){var v={access_token:d.access_token,refresh_token:d.refresh_token,expires_at:Date.now()+(Number(d.expires_in)||3600)*1000,email:(d.user&&d.user.email)||email,user_id:d.user&&d.user.id,name:((d.user&&d.user.user_metadata&&(d.user.user_metadata.name||d.user.user_metadata.full_name))||"").split(" ")[0]};localStorage.setItem(VK,JSON.stringify(v));return v}
function refreshV(){var v=jget(VK);if(!v||!v.refresh_token||v.expires_at-Date.now()>120000)return;call("/auth/v1/token?grant_type=refresh_token","POST",{refresh_token:v.refresh_token}).then(function(d){saveV(d,v.email)},function(e){if(e.status===400||e.status===401){localStorage.removeItem(VK);drawAcc()}})}
setInterval(refreshV,60000);document.addEventListener("visibilitychange",refreshV);refreshV();
function friendly(e){var m=String(e.message||"");if(e.status===429||/rate limit/i.test(m))return"محاولات كتير. استنى شوية وجرّب تاني.";if(/not confirmed/i.test(m))return"لسه ما أكدتش الإيميل. شوف رسالة التأكيد.";if(/weak_password|password should be/i.test(m))return"كلمة السر ضعيفة أو شائعة. جرّب كلمة أقوى (8 حروف على الأقل).";if(/validation_failed|invalid format|valid email|invalid email|unable to validate/i.test(m))return"الإيميل مش مكتوب صح. راجعه وجرّب تاني.";if(/already|registered|user_already_exists/i.test(m))return"الإيميل ده عنده حساب. جرّب تدخل.";if(/signups? not allowed|disabled/i.test(m))return"التسجيل مقفول حاليًا.";if(/sending|smtp|confirmation email/i.test(m))return"حصلت مشكلة في إرسال الإيميل. جرّب بعد شوية.";if(/invalid login|invalid_credentials|invalid_grant/i.test(m))return"الإيميل أو كلمة السر غلط.";return"تعذّرت العملية. جرّب بعد شوية."}
var STARIMG='<svg width="30" height="30" style="color:#B08D2E" aria-hidden="true"  xmlns="http://www.w3.org/2000/svg"    viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round" >  <path stroke="none" d="M0 0h24v24H0z" fill="none" />  <path d="M5 5a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v14a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1l0 -14" />  <path d="M9 5a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v14a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1l0 -14" />  <path d="M5 8h4" />  <path d="M9 16h4" />  <path d="M13.803 4.56l2.184 -.53c.562 -.135 1.133 .19 1.282 .732l3.695 13.418a1.02 1.02 0 0 1 -.634 1.219l-.133 .041l-2.184 .53c-.562 .135 -1.133 -.19 -1.282 -.732l-3.695 -13.418a1.02 1.02 0 0 1 .634 -1.219l.133 -.041" />  <path d="M14 9l4 -1" />  <path d="M16 16l3.923 -.98" /></svg>';
function drawAcc(){var v=jget(VK);$("acc").innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>';$("acc").setAttribute("aria-label",v?"حسابي":"دخول");var nm=v&&(v.name||"");$("welt").textContent=v?(nm?"أهلاً بك يا "+nm:"أهلاً بك مجددًا"):"أهلاً بك في أثر"}
$("acc").onclick=function(){if(jget(VK))openAccount();else openLogin("in")};
var dkh=$("dkh");if(dkh)dkh.onclick=function(){var on=localStorage.getItem("dark")!=="1";localStorage.setItem("dark",on?"1":"0");applyTheme()};

function otpStep(p,email){p.innerHTML='<h3>اكتب كود التفعيل</h3><p>بعتنالك كود من 6 أرقام على <b dir="ltr" id="oem"></b>. اكتبه هنا وهيتفعل حسابك وتدخل علطول. (لو ما وصلش، شوف الرسائل غير المرغوبة.)</p><label class="flb" for="oc">كود التفعيل</label><input id="oc" inputmode="numeric" autocomplete="one-time-code" maxlength="6" dir="ltr" placeholder="------" style="text-align:center;letter-spacing:10px;font-size:24px"><div class="err" id="oer" hidden></div><button class="btn" id="ook" style="width:100%;margin-top:8px">تفعيل</button><button type="button" class="chip" id="ors" style="width:100%;margin-top:8px;border:0;background:none;color:var(--g)">ابعت الكود تاني</button>';p.querySelector("#oem").textContent=email;var oc=p.querySelector("#oc"),er=p.querySelector("#oer"),ok=p.querySelector("#ook"),busy=false,bad=0,lock=0,rs=Date.now()+30000;oc.focus();
function go(){var c=oc.value.replace(/[^0-9]/g,"");if(busy||c.length!==6||Date.now()<lock)return;busy=true;ok.disabled=true;er.hidden=true;call("/auth/v1/verify","POST",{type:"signup",email:email,token:c}).then(function(d){saveV(d,email);closeSheet();drawAcc();syncUser();toast("اتفعّل حسابك. أهلًا بيك")},function(e){bad++;if(bad>=5)lock=Date.now()+30000;er.textContent=e.status===429?"محاولات كتير. استنى شوية.":"الكود غلط أو انتهت صلاحيته.";er.hidden=false;busy=false;ok.disabled=false;oc.select()})}
oc.oninput=function(){oc.value=oc.value.replace(/[^0-9\u0660-\u0669]/g,function(x){return/[\u0660-\u0669]/.test(x)?x:""}).replace(/[\u0660-\u0669]/g,function(x){return String(x.charCodeAt(0)-1632)});if(oc.value.length===6)go()};ok.onclick=go;
p.querySelector("#ors").onclick=function(){if(Date.now()<rs){er.textContent="استنى نص دقيقة وجرّب.";er.hidden=false;return}rs=Date.now()+60000;call("/auth/v1/resend","POST",{type:"signup",email:email}).then(function(){er.textContent="بعتنا كود جديد.";er.hidden=false},function(){er.textContent="تعذّر الإرسال. جرّب بعد شوية.";er.hidden=false})}}
function openLogin(mode){var up=mode==="up";var p=openSheet('<h3>'+(up?"إنشاء حساب":"دخول / إنشاء حساب")+'</h3><p>اختياري. الحساب بيحفظ مفضلتك وآخر دقيقة وقفت عندها على كل أجهزتك.</p><button type="button" class="gbtn" id="gg">'+GICON+'<span>المتابعة بحساب جوجل</span></button><form id="lf" novalidate><label class="flb" for="le">البريد الإلكتروني</label><input id="le" type="email" placeholder="البريد الإلكتروني" dir="ltr" autocomplete="username"><label class="flb" for="lp">كلمة السر</label><input id="lp" type="password" placeholder="كلمة السر (8 حروف على الأقل)" dir="ltr" autocomplete="'+(up?"new-password":"current-password")+'"><div class="err" id="lerr" hidden></div><button class="btn" id="lok" style="width:100%;margin-top:6px">'+(up?"إنشاء الحساب":"دخول")+'</button></form><button type="button" class="chip" id="lsw" style="width:100%;margin-top:10px;border:0;background:none;color:var(--g)">'+(up?"عندي حساب؟ دخول":"أول مرة؟ إنشاء حساب بالبريد")+'</button>');
p.querySelector("#lsw").onclick=function(){openLogin(up?"in":"up")};
p.querySelector("#gg").onclick=function(){var er=p.querySelector("#lerr");er.textContent="الدخول بجوجل لسه هيتفعّل قريب. استخدم الإيميل وكلمة السر دلوقتي.";er.hidden=false};
var busy=false,lock=0,fails=0;p.querySelector("#lf").onsubmit=function(ev){ev.preventDefault();if(busy||Date.now()<lock)return;var email=p.querySelector("#le").value.trim(),pw=p.querySelector("#lp").value,er=p.querySelector("#lerr"),ok=p.querySelector("#lok");er.hidden=true;
if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){er.textContent="اكتب إيميل صحيح.";er.hidden=false;return}if(pw.length<8){er.textContent="كلمة السر 8 حروف على الأقل.";er.hidden=false;return}
busy=true;ok.disabled=true;ok.textContent="…";
var pr=up?call("/auth/v1/signup?redirect_to="+encodeURIComponent(location.origin+location.pathname.replace(/[^/]*$/,"")),"POST",{email:email,password:pw}):call("/auth/v1/token?grant_type=password","POST",{email:email,password:pw});
pr.then(function(d){if(up&&d&&d.identities&&d.identities.length===0){er.textContent="الإيميل ده مسجل قبل كده. جرّب تدخل.";er.hidden=false;busy=false;ok.disabled=false;ok.textContent="إنشاء الحساب";return}if(up&&!(d&&d.access_token)){otpStep(p,email);return}
if(d.user&&d.user.id===ADMIN){localStorage.setItem(AK,JSON.stringify({access_token:d.access_token,refresh_token:d.refresh_token,expires_at:Date.now()+(Number(d.expires_in)||3600)*1000,email:d.user.email,user_id:d.user.id}));location.replace("admin.html");return}
saveV(d,email);closeSheet();drawAcc();syncUser();toast("أهلًا بيك")},function(e){if(/not confirmed/i.test(String(e.message||""))){call("/auth/v1/resend","POST",{type:"signup",email:email}).then(function(){},function(){});otpStep(p,email);return}fails++;if(fails>=3)lock=Date.now()+15000;er.textContent=friendly(e);er.hidden=false;busy=false;ok.disabled=false;ok.textContent=up?"إنشاء الحساب":"دخول"})}}
function openAccount(){var v=jget(VK)||{};var favN=Object.keys(likes).length,lis=Object.keys(pos).length;var rec=Object.keys(posAt).length?Object.keys(posAt).sort(function(a,b){return posAt[b]-posAt[a]}):Object.keys(pos);
var p=openSheet('<h3>حسابي</h3><p dir="ltr" id="me" style="text-align:right"></p><div style="display:flex;gap:10px;margin-bottom:10px"><div class="stat"><b>'+AR(lis)+'</b><small>مقاطع استمعت لها</small></div><div class="stat"><b>'+AR(favN)+'</b><small>في المفضلة</small></div></div><div id="rc"></div><div class="tog">الوضع الليلي<button class="sw'+(localStorage.getItem("dark")==="1"?" on":"")+'" id="dk" aria-label="الوضع الليلي"></button></div><div class="tog">حجم الخط<span class="seg"><button data-f="0" class="'+(localStorage.getItem("bigfont")==="1"?"":"on")+'">عادي</button><button data-f="1" class="'+(localStorage.getItem("bigfont")==="1"?"on":"")+'">كبير</button></span></div><div class="tog">ربط الحساب بجوجل<button class="chip" id="gl">ربط</button></div><div class="tog">تغيير كلمة السر<button class="chip" id="cp">تغيير</button></div><div id="cpf"></div><button class="btn o" id="out" style="width:100%;margin-top:14px;color:#B3261E;border-color:#B3261E">تسجيل الخروج</button>');
p.querySelector("#me").textContent=v.email||"";
var rl=rec.map(function(id){return byId[id]}).filter(function(a){return a&&pos[a.id]>10&&!(a.duration_s&&pos[a.id]>a.duration_s-15)}).slice(0,3);
if(rl.length){var h='<b style="font:700 13px Cairo,sans-serif;color:var(--gd)">أكمل من حيث توقفت</b>';p.querySelector("#rc").innerHTML=h;rl.forEach(function(a){var d=document.createElement("div");d.className="item";d.style.margin="6px 0 0";var pct=a.duration_s?Math.min(99,Math.round(pos[a.id]/a.duration_s*100)):0;d.innerHTML='<div class="m"><b style="font-size:13.5px"></b><div class="prog"><i style="width:'+pct+'%"></i></div></div><button class="pl">▶</button>';d.querySelector("b").textContent=a.t;d.querySelector(".pl").onclick=function(){closeSheet();togglePlay(a)};p.querySelector("#rc").appendChild(d)})}
p.querySelector("#dk").onclick=function(){var on=localStorage.getItem("dark")!=="1";localStorage.setItem("dark",on?"1":"0");applyTheme();this.classList.toggle("on",on)};
[].forEach.call(p.querySelectorAll(".seg button"),function(b){b.onclick=function(){localStorage.setItem("bigfont",b.getAttribute("data-f"));applyTheme();[].forEach.call(p.querySelectorAll(".seg button"),function(x){x.className=x===b?"on":""})}});
p.querySelector("#gl").onclick=function(){toast("ربط جوجل هيتفعّل قريب")};
p.querySelector("#cp").onclick=function(){var f=p.querySelector("#cpf");f.innerHTML='<label class="flb" for="np">كلمة السر الجديدة</label><input id="np" type="password" dir="ltr" placeholder="كلمة السر الجديدة (8 حروف على الأقل)" autocomplete="new-password"><div class="err" id="cer" hidden></div><button class="btn" id="cs" style="width:100%">حفظ</button>';f.querySelector("#cs").onclick=function(){var np=f.querySelector("#np").value,er=f.querySelector("#cer");if(np.length<8){er.textContent="8 حروف على الأقل.";er.hidden=false;return}var s=tok();if(!s)return;call("/auth/v1/user","PUT",{password:np},s.access_token).then(function(){closeSheet();toast("اتغيّرت كلمة السر")},function(e){er.textContent=friendly(e);er.hidden=false})}};
p.querySelector("#out").onclick=function(){var t=v.access_token;localStorage.removeItem(VK);if(t)call("/auth/v1/logout","POST",null,t).catch(function(){});closeSheet();drawAcc();toast("تم تسجيل الخروج")}}
function syncUser(){if(!tok())return;sapi("/rest/v1/archive_favorites?select=audio_id","GET").then(function(r){r.forEach(function(x){likes[x.audio_id]=true});localStorage.setItem("lk",JSON.stringify(likes));refreshHearts();if(view==="fav")drawFav()}).catch(function(){});sapi("/rest/v1/archive_positions?select=audio_id,pos,updated_at&order=updated_at.desc","GET").then(function(r){r.forEach(function(x){pos[x.audio_id]=x.pos;posAt[x.audio_id]=Date.parse(x.updated_at)||0});savePos();drawCont()}).catch(function(){})}

/* ===== archive load: timeout + retry + visible error (added 2026-12-05) =====
   قبل كده: لو طلب archive_public فشل أو علّق، تبويب الأرشيف كان يفضل صفحة فاضية
   (الخطأ كان بيتكتب جوه #list اللي مخفي بـ CSS، و#v-arch2 مكانش بيظهر لأن
   initFilters() ما كانتش بتتنفذ). دلوقتي: مهلة، إعادة محاولة، وشاشة خطأ واضحة. */
var ARC_FAILED=false,ARC_SHOWN=false,ARC_WAITING=false,ARC_LOADING=false,ARC_T0=0,ARC_LASTERR="";
var ARC_TO=[8000,10000,12000]; /* مهلة كل محاولة: ٨ ثم ١٠ ثم ١٢ ثانية */
/* سبب الفشل بصيغة قصيرة تظهر للمستخدم — عشان شاشة الخطأ تقول السبب بدل ما تفضل «بيتحمّل» */
function arcWhy(e){
  var m=String((e&&e.message)!==undefined?e.message:(e||""));
  if(/diagfail/i.test(m))return "اختبار فشل متعمّد";
  if(/timeout|aborted|abort/i.test(m))return "مهلة الاتصال خلصت";
  if(/offline/i.test(m))return "الجهاز مش متصل بالنت";
  if(/failed to fetch|networkerror|load failed|net::/i.test(m))return "الاتصال بالسيرفر فشل";
  if(m==="0"||/^http/i.test(m))return "السيرفر رجّع خطأ";
  return "خطأ غير متوقع في التحميل";
}
/* ===== 2026-12-14: نسخة محفوظة من الأرشيف في الجهاز =====
   عشان لو النت بطيء أو الطلب فشل، القائمة تظهر من آخر نسخة ناجحة بدل «بيتحمّل» واقفة. */
var ARCCK="arc.cache.v1",ARC_CACHED=false;
function arcCacheGet(){try{var v=jget(ARCCK);if(v&&v.rows&&v.rows.length)return v}catch(e){}return null}
function arcCacheSet(rows){try{localStorage.setItem(ARCCK,JSON.stringify({at:Date.now(),rows:rows}))}catch(e){}}
/* زر «إعادة المحاولة» في تبويب الأرشيف بينده هنا */
window.__arcReload=function(){
  ARC_SHOWN=false;ARC_FAILED=false;ARC_LOADING=false;ARC_WAITING=false;ARC_T0=Date.now();ARC_CACHED=false;
  arcReset();
  return loadArchive(1).then(arcBoot).catch(arcError);
};
/* بترجّع بلوك الأرشيف لحالة «بيتحمّل» قبل أي محاولة جديدة (بتشيل كارت الخطأ القديم) */
function arcReset(){
  var b=document.getElementById("arc-body");
  var n=0;try{n=window.__A&&window.__A.getAll?window.__A.getAll().length:0}catch(e){}
  if(b&&n<=0){b.innerHTML='<div class="arc-empty" id="arc-wait">بيتحمّل…</div>';ARC_WAITING=true}
}
function arcError(e){
  /* 2026-12-14: قبل كده كان بيرجع فورًا لو ARC_SHOWN مرفوعة، فلو شاشة الانتظار كانت لسه
     ظاهرة الكارت ما كانش بيتكتب والتبويب يفضل «بيتحمّل» للأبد. دلوقتي بيكتب الكارت دايمًا. */
  ARC_SHOWN=true;ARC_FAILED=true;ARC_WAITING=false;ARC_LOADING=false;
  ARC_LASTERR=String((e&&e.message)!==undefined?e.message:(e||""));
  try{if(window.console&&console.error)console.error("athar archive load failed:",e)}catch(_){}
  var sub=document.getElementById("arc-sub");if(sub)sub.textContent="تعذّر التحميل";
  var b=document.getElementById("arc-body");
  var have=0;try{have=window.__A&&window.__A.getAll?window.__A.getAll().length:0}catch(_){}
  if(b&&have<=0){
    b.innerHTML='<div class="arc-empty" id="arc-fail"><b style="display:block;font-size:14px;font-weight:700;color:#084A38;margin-bottom:6px">تعذّر تحميل الأرشيف</b>'+arcWhy(e)+'.<div style="margin-top:12px"><button class="btn" id="arc-retry" type="button" style="padding:10px 22px">إعادة المحاولة</button></div></div>';
    var rb=document.getElementById("arc-retry");
    if(rb)rb.addEventListener("click",function(){
      ARC_SHOWN=false;ARC_FAILED=false;ARC_LOADING=false;ARC_T0=Date.now();
      arcReset();
      loadArchive(1).then(arcBoot).catch(arcError);
    });
  }
  var l=document.getElementById("list");
  if(l)l.innerHTML='<div class="empty">تعذّر التحميل. جرّب بعد شوية</div>';
  var m=document.getElementById("mqw");
  if(m)m.innerHTML='<div class="herr">تعذّر تحميل المحتوى. تأكد من النت وجرّب تاني.</div>';
}
function loadArchive(n){
  n=n||1;
  if(n===1){ARC_LOADING=true;ARC_SHOWN=false;ARC_FAILED=false;ARC_T0=Date.now();arcReset()}
  return new Promise(function(resolve,reject){
    /* مفتاح اختبار: بيفشّل الطلب عمدًا بعد ما «بيتحمّل» تكون ظهرت — نفس مسار الفشل الحقيقي بالظبط */
    if(/[?&]diagfail=1/.test(location.search)){setTimeout(function(){ARC_LOADING=false;reject(new Error("diagfail"))},400);return}
    var settled=false,ctrl=null,timer=null;
    function done(){settled=true;if(timer)clearTimeout(timer)}
    function fail(e){
      if(n<3){setTimeout(function(){loadArchive(n+1).then(resolve,reject)},900*n);return}
      ARC_LOADING=false;
      /* آخر محاولة فشلت: لو عندنا نسخة محفوظة نعرضها بدل ما نسيب «بيتحمّل» أو شاشة خطأ */
      var c=arcCacheGet();
      if(c){ARC_CACHED=true;ARC_SHOWN=false;ARC_FAILED=false;resolve(c.rows);return}
      reject(e||new Error("archive load failed"));
    }
    try{ctrl=new AbortController()}catch(e){}
    timer=setTimeout(function(){if(settled)return;done();try{ctrl&&ctrl.abort()}catch(e){};fail(new Error("timeout"))},ARC_TO[n-1]||12000);
    api("/rest/v1/archive_public?select=*&order=recorded_on.desc.nullslast,id.desc&limit=1000",ctrl?{signal:ctrl.signal}:{}).then(function(r){if(settled)return;done();ARC_LOADING=false;if(r&&r.length)arcCacheSet(r);resolve(r)},function(e){if(settled)return;done();fail(e)});
  });
}
(function(){
  var v1=document.getElementById("v-arch"),v2=document.getElementById("v-arch2");
  if(!v1||!v2)return;
  var mirror=function(){try{v2.classList.toggle("on",v1.classList.contains("on"))}catch(e){}};
  try{new MutationObserver(mirror).observe(v1,{attributes:true,attributeFilter:["class"]})}catch(e){}
  mirror();
  ARC_T0=Date.now();
  setInterval(function(){
    if(!v1.classList.contains("on")){ARC_T0=Date.now();ARC_WAITING=false;return}
    if(ARC_SHOWN)return;
    var b=document.getElementById("arc-body");if(!b)return;
    var n=-1;try{n=window.__A&&window.__A.getAll?window.__A.getAll().length:-1}catch(e){}
    if(n>0)return;
    if(!ARC_WAITING){ARC_WAITING=true;if(!b.children.length||document.getElementById("arc-wait"))b.innerHTML='<div class="arc-empty" id="arc-wait">بيتحمّل…</div>'}
    /* ساعة الحائط: لو الطلب علّق والمحاولات ما خلصتش، بنعرض الخطأ برضه بدل ما نفضل «بيتحمّل» للأبد */
    var el=Date.now()-ARC_T0;
    /* خطأ بس لو مفيش تحميل شغّال بقاله فترة (التحميل نفسه عنده مهلة ومحاولات) */
    if(!ARC_LOADING&&el>25000)arcError(new Error("timeout"));
    else if(ARC_LOADING&&el>90000)arcError(new Error("timeout"));
  },1500);
  document.addEventListener("visibilitychange",function(){
    if(document.visibilityState!=="visible")return;
    if(ARC_LOADING)return;
    var n=-1;try{n=window.__A&&window.__A.getAll?window.__A.getAll().length:-1}catch(e){}
    if(n>0)return;
    ARC_T0=Date.now();ARC_WAITING=false;ARC_SHOWN=false;ARC_FAILED=false;
    loadArchive().then(arcBoot).catch(function(e){arcError(e)});
  });
})();

/* boot */
drawNav();drawAcc();loadHome();loadAyah();drawQ();
function arcBoot(r){
  /* 2026-12-14: لو مقطع واحد فيه بيانات غريبة، ما يوقّفش تحميل الأرشيف كله.
     كل عنصر بيتظبط لوحده، وكل رسمة في try/catch لوحدها. */
  var out=[];(r||[]).forEach(function(a){
    try{
      a.mosque=MQFIX[a.mosque]||a.mosque;a.t=cleanT(a.title);
      a.t=a.t.replace(/\s*ملحوظ[ةه]\s*[:：].*$/,"").trim()||cleanT(a.title);
      a.sk=seriesKey(a);a.tp=topicOf(a);
      var _b=a.t.replace(/\s*(?:شرح\s*)?كتاب\s*[0-9٠-٩]+\s*س[ؤو]ال\s*وجواب\s*في\s*العقيدة\s*$/,"").trim();if(_b)a.t=_b;
    }catch(e){try{a.t=String(a.t||a.title||"")}catch(_){};try{a.tp=a.tp||[]}catch(_){}}
    try{byId[a.id]=a}catch(_){}
    out.push(a);
  });
  all=out;
  if(ARC_CACHED){var sub=document.getElementById("arc-sub");if(sub&&!sub.textContent)sub.textContent="نسخة محفوظة على الجهاز"}
  [["drawTabs",drawTabs],["drawTopics",drawTopics],["drawSeries",drawSeries],["draw",draw],["initFilters",initFilters],["drawHomeLists",drawHomeLists]].forEach(function(x){try{x[1]()}catch(e){try{console.error("athar arc boot "+x[0]+":",e)}catch(_){}}});
  try{window.chipsBuild&&window.chipsBuild()}catch(e){window.__ce=String(e)}
  try{qLoad()}catch(e){}
  try{syncUser()}catch(e){}
  try{if(window.__arcRefresh)window.__arcRefresh()}catch(e){}
  ARC_CACHED=false;
api("/rest/v1/rpc/archive_plays",{method:"POST",body:JSON.stringify({p_days:3650})}).then(function(r){r.forEach(function(x){plays[x.id]=x.plays});draw()}).catch(function(){});
api("/rest/v1/rpc/archive_plays",{method:"POST",body:JSON.stringify({p_days:7})}).then(function(r){r.forEach(function(x){wk[x.id]=x.plays});drawHomeLists()}).catch(function(){$("topw").hidden=true});
var lesA=null,lesS=0;function renderLes(a,sk){lesA=a;lesS=sk||0;document.title=a.t+" | أثر الشيخ محمد عبد الجليل";$("lsic").innerHTML=(ICON[a.section]||"").replace(/width="38" height="38"/,'width="72" height="72"');$("lst").textContent=a.t;var c=[SEC[a.section],a.mosque,a.duration_s?fmt(a.duration_s):""];try{if(a.recorded_on){var d=new Date(a.recorded_on+"T12:00:00");if(!isNaN(d))c.push(d.toLocaleDateString("ar-EG",{weekday:"long",day:"numeric",month:"long"}))}}catch(e){}var f=$("lsch");f.innerHTML="";c.filter(Boolean).forEach(function(x,i){var sp=document.createElement("span");sp.className=i===0?"k":"";sp.textContent=x;f.appendChild(sp)});go("les",true)}$("lsp").onclick=function(){if(lesA)play(lesA,lesS)};$("lss").onclick=function(){if(lesA)shareClip(lesA)};$("lsq").onclick=function(){if(lesA)addQ(lesA)};$("lsb").onclick=function(){go("arch")};var P=new URLSearchParams(location.search),t=P.get("t");if(t){var a=byId[t];var sk=parseInt(P.get("s"),10)||0;if(a){renderLes(a,sk)}else{go("arch",true)}}else{var h=(location.hash||"").replace("#","").split("?")[0];if(h&&/^(home|arch|fav|inv)$/.test(h))go(h,true);else if(/archive/.test(location.hash))go("arch",true)}}
loadArchive().then(arcBoot).catch(arcError);

window.__A={togglePlay:togglePlay,getAll:function(){return all},cur:function(){return cur},play:play,fmt:fmt,AR:AR,likes:likes,isHeard:isHeard,toggleLike:toggleLike,rowMenu:rowMenu,plays:plays};

function ayCv(){var t0=Date.now();function wt(){var t=$("ayt").textContent;if(t&&t.indexOf("بيتحمّل")<0)return Promise.resolve(t);if(Date.now()-t0>6000)return Promise.reject();return new Promise(function(r){setTimeout(r,150)}).then(wt)}
return wt().then(function(txt){return Promise.all([document.fonts.load('40px "Amiri Quran"',txt),document.fonts.load('700 40px "Aref Ruqaa"',"أثر"),document.fonts.load('700 30px "Scheherazade New"',"٠١٢")]).then(function(){
var W=1080,c=document.createElement("canvas"),g=c.getContext("2d"),fs=62,lh=fs*2.2,mw=W-2*150;
g.direction="rtl";g.font="400 "+fs+"px 'Amiri Quran',Amiri,serif";
var ws=txt.split(/\s+/),ls=[],cu="";ws.forEach(function(w){var tt=cu?cu+" "+w:w;if(g.measureText(tt).width>mw&&cu){ls.push(cu);cu=w}else cu=tt});if(cu)ls.push(cu);
var blk=230+ls.length*lh+150,H=Math.max(1920,Math.round(blk+360));c.width=W;c.height=H;g=c.getContext("2d");g.direction="rtl";
var y0=(H-blk)/2;
var rg=g.createLinearGradient(0,0,W,H);rg.addColorStop(0,"#C79A2B");rg.addColorStop(.45,"#E7CE8A");rg.addColorStop(1,"#A97F14");g.fillStyle=rg;g.fillRect(0,0,W,H);
var rd=g.createRadialGradient(W/2,0,0,W/2,0,H*.9);rd.addColorStop(0,"#0D5C45");rd.addColorStop(.55,"#0A4132");rd.addColorStop(1,"#083527");g.fillStyle=rd;g.fillRect(10,10,W-20,H-20);
function rr(x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
g.strokeStyle="rgba(199,154,43,.36)";g.lineWidth=3;rr(36,36,W-72,H-72,40);g.stroke();
g.strokeStyle="#C79A2B";g.lineWidth=3.5;g.lineCap="round";[[1,W-70],[-1,70]].forEach(function(p){var x=p[1],d=p[0];g.beginPath();g.moveTo(x,H*.2);g.quadraticCurveTo(x-60*d,H*.5,x,H*.8);g.stroke()});
g.textAlign="center";g.textBaseline="alphabetic";g.fillStyle="#F0CE74";g.font="700 130px 'Aref Ruqaa','Scheherazade New',serif";g.fillText("أثر",W/2,y0+140);
g.fillStyle="#F7F1DF";g.font="400 "+fs+"px 'Amiri Quran',Amiri,serif";ls.forEach(function(l,i){g.fillText(l,W/2,y0+240+lh*(i+.75))});
g.fillStyle="#C79A2B";g.font="700 58px 'Scheherazade New',Cairo,serif";g.fillText($("ayr").textContent.replace(" \u00B7 ","، "),W/2,y0+blk-40);
return new Promise(function(r){c.toBlob(r,"image/jpeg",.92)})})})}

})();
