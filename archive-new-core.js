const CFG={supabaseUrl:'https://nmtqcvwklxvswjfvolrm.supabase.co',anonKey:'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5tdHFjdndrbHh2c3dqZnZvbHJtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU1MTQzOTcsImV4cCI6MjExMTA5MDM5N30.4H0mf1tue77co_dLDExmdyqJyBAFh1VmYsp0GWHUfoY'};
const TAB={khutba:'الخطب',lesson:'الدروس',tilawa:'التلاوات',excerpt:'المقتطفات'};
const ORDER=['khutba','lesson','tilawa','excerpt'];
const MQFIX={'مسجدالصابر بالإسماعيلية':'مسجد الصابر بالإسماعيلية','مسجدقباء أبو شحاتة':'مسجد قباء أبو شحاتة','مسجد الشعرواي':'مسجد الشعراوي','مسجدالصابرين بالحلوس':'مسجد الصابرين بالحلوس'};
const SORTS=[['new','الأحدث أولًا'],['old','الأقدم أولًا'],['long','الأطول مدة'],['short','الأقصر مدة'],['likes','الأكثر إعجابًا']];
const DURS=[['','أي مدة'],['s','أقل من ١٠ دقائق'],['m','من ١٠ إلى ٣٠ دقيقة'],['l','أكثر من ٣٠ دقيقة']];
const NAVM=[['الرئيسية','home'],['الأرشيف','arch'],['المقتطفات','ex'],['المفضلة','fav'],['حسابي','me']];
const I=(d,w=22)=>'<svg width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>';
/* ==== أيقونات الغلاف: المكان الوحيد اللي تتبدل منه ====
   أي واحد فيها يتحط كـsvg كامل، أو صورة <img src="./assets/x.svg" width="34" height="34">. */
const ICONS={
 khutba:I('<path d="M4 21V12a8 8 0 0 1 16 0v9z"/><path d="M12 4V2"/><path d="M9.5 21v-4.5a2.5 2.5 0 0 1 5 0V21"/>'),
 lesson:I('<path d="M12 6.6C10.2 5 7.2 4.7 4.5 5.2v12.9c2.7-.5 5.7-.2 7.5 1.4 1.8-1.6 4.8-1.9 7.5-1.4V5.2c-2.7-.5-5.7-.2-7.5 1.4z"/><path d="M12 6.6v12.9"/>'),
 tilawa:I('<path d="M4 14.5v-5M8 18V6M12 16.5v-9M16 20V4M20 14.5v-5"/>'),
 excerpt:I('<path d="M12 4.5 13.6 9 18 10.5 13.6 12 12 16.5 10.4 12 6 10.5 10.4 9z"/>')
};
const ICO={
 khutba:ICONS.khutba, lesson:ICONS.lesson, tilawa:ICONS.tilawa, excerpt:ICONS.excerpt,
 series:I('<path d="M4 6.5h11M4 12h11M4 17.5h7"/><path d="M18.5 5v9.2a2.2 2.2 0 1 1-2-2.2"/>'),
 mosque:I('<path d="M4 21V12a8 8 0 0 1 16 0v9z"/><path d="M12 4V2"/>')
};
const PLAY=I('<path d="M8 5.2v13.6L19 12z" fill="currentColor" stroke="none"/>',20);
const PAUSE=I('<path d="M8 5v14M16 5v14" stroke-width="3"/>',20);
const CHEV=I('<path d="m14 6-6 6 6 6"/>',18);
const CHEVD=I('<path d="m6 9 6 6 6-6"/>',18);
const CHECK=I('<path d="m5 12.5 4.5 4.5L19 7.5"/>',20);
const SUN=I('<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>');
const MOON=I('<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>');

const SEP='<i class="sep"></i>';
const $=s=>document.querySelector(s);
const fmt=s=>{s=Math.round(s||0);const h=Math.floor(s/3600),m=Math.floor(s%3600/60),c=s%60,p=n=>n<10?'0'+n:''+n;return h?h+':'+p(m)+':'+p(c):m+':'+p(c)};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const cleanT=s=>{s=String(s||'').replace(/[()\[\]]/g,(m,o,str)=>{const a=str.charAt(o-1),b=str.charAt(o+1);return(a==='-'||b==='-'||o===0)?'':' '});
  s=s.replace(/\s*-+\s*/g,(m,o,str)=>{const a=str.charAt(o-1),b=str.charAt(o+m.length);return/\d/.test(a)&&/\d/.test(b)&&m.trim()===m?'-':' '});
  return s.replace(/\s+/g,' ').trim()};
const p2=n=>n<10?'0'+n:''+n;
const arDate=d=>{if(!d)return'';const x=new Date(d+'T12:00:00');if(isNaN(x))return'';return p2(x.getDate())+'-'+p2(x.getMonth()+1)+'-'+x.getFullYear()};
const arShort=d=>arDate(d);
const nAr=n=>String(n);

/* arabic-insensitive search: 1:1 char map so highlights line up */
const NM={'أ':'ا','إ':'ا','آ':'ا','ٱ':'ا','ى':'ي','ئ':'ي','ؤ':'و','ة':'ه','ء':''};
function norm(s){let o='',ix=[];s=String(s||'');
  for(let i=0;i<s.length;i++){let c=s[i];
    if(/[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]/.test(c))continue;
    const k='٠١٢٣٤٥٦٧٨٩'.indexOf(c);if(k>=0)c=String(k);
    if(NM[c]!==undefined)c=NM[c];
    if(c==='')continue;
    o+=c.toLowerCase();ix.push(i)}
  return{s:o,ix}}
function hl(text,words){
  if(!words.length)return esc(text);
  const n=norm(text),rg=[];
  words.forEach(w=>{let p=0;while((p=n.s.indexOf(w,p))>=0){rg.push([n.ix[p],n.ix[p+w.length-1]+1]);p+=w.length}});
  if(!rg.length)return esc(text);
  rg.sort((a,b)=>a[0]-b[0]);const m=[];
  rg.forEach(r=>{const l=m[m.length-1];if(l&&r[0]<=l[1])l[1]=Math.max(l[1],r[1]);else m.push(r.slice())});
  let o='',p=0;m.forEach(r=>{o+=esc(text.slice(p,r[0]))+'<mark>'+esc(text.slice(r[0],r[1]))+'</mark>';p=r[1]});
  return o+esc(text.slice(p));
}
/* الأرقام اللي فيها شرطة (8-1، 20-11) ما تتكسرش */
function nb(h){return h.replace(/([0-9٠-٩]+(?:-[0-9٠-٩]+)+)/g,'<span class="nb">$1</span>')}
function seriesKey(a){
  if(a.section!=='lesson')return'';
  let t=cleanT(a.title).replace(/[٠-٩]/g,d=>'0123456789'['٠١٢٣٤٥٦٧٨٩'.indexOf(d)]);
  let bk=t.match(/(?:شرح\s*)?كتاب\s*(\d+)\s*س[ؤو]ال\s*(.*)$/);
  if(bk)return('شرح كتاب '+bk[1]+' سؤال '+bk[2]).replace(/\s+/g,' ').trim();
  let m=t.match(/(شرح\s+كتاب\s+.+|كتاب\s+\d+\s*سو.ال.*)$/);
  if(m)return m[1].replace(/\s*(\d+)\s*سو.ال/,(x,n)=>' '+n+' سؤال').replace(/\s+/g,' ').trim();
  t=t.replace(/\s*الجزء\s+\S+(\s+\S+)?\s*$/,'').replace(/\s*\d+\s*-\s*\d+\s*$/,'').trim();
  return(t.length>6&&t!==cleanT(a.title))?t:'';
}

let ALL=[],SERIES=[],MOSQUES=[];
let S={view:'all',q:'',mq:'',dur:'',sort:'new'},now=null,expanded={},openSeries={};
