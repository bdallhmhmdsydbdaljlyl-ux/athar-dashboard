function chips(){
  const g=k=>ALL.filter(a=>a.section===k).length;
  const defs=[['all','الكل',ALL.length],['khutba','الخطب',g('khutba')],['lesson','الدروس',g('lesson')],['tilawa','التلاوات',g('tilawa')],
    ['excerpt','المقتطفات',g('excerpt')],['series','السلاسل',SERIES.length],['mosques','المساجد',MOSQUES.length]];
  const box=$('#chips');
  box.innerHTML=defs.map(([k,n,c])=>'<button class="chip" data-v="'+k+'" aria-pressed="'+(S.view===k)+'">'+n+'<small>'+nAr(c)+'</small></button>').join('');
  box.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{S.view=b.dataset.v;render()});
  const on=box.querySelector('[aria-pressed=true]');
  if(on&&box.scrollWidth>box.clientWidth){
    const bx=box.getBoundingClientRect(),cx=on.getBoundingClientRect(),m=16;
    if(cx.left<bx.left+m)box.scrollLeft-=(bx.left+m-cx.left);
    else if(cx.right>bx.right-m)box.scrollLeft+=(cx.right-(bx.right-m));
  }
}


const TY1={khutba:'خطبة',lesson:'درس',tilawa:'تلاوة',excerpt:'مقتطف'};
function rowHTML(a,w){
  const on=now&&now.id===a.id;
  const w2=a.t.split(' ').slice(0,2).join(' ');
  const play=(on&&!$('#au').paused)?PAUSE:PLAY;
  const cv='<span class="cv '+a.section+'"><i class="cvic">'+(ICONS[a.section]||'')+'</i><em>'+nb(esc(w2))+'</em></span>';
  return '<button class="row c'+(on?' playing':'')+'" data-id="'+a.id+'">'+cv+
    '<span class="rm"><b class="tt'+(a.section==='tilawa'?' q':'')+'">'+nb(hl(a.t,w))+'</b>'+
    (a.sheikh?'<span class="shk">'+esc(a.sheikh)+'</span>':'')+
    '<span class="pill">'+TY1[a.section]+'</span>'+
    '<span class="t1"><span class="mi">'+esc(arDate(a.recorded_on))+'</span><span class="mi"><span class="du">'+(a.duration_s?fmt(a.duration_s):'-')+'</span></span></span>'+
    '</span><span class="pl">'+play+'</span></button>';
}
function sectionHTML(type,L,w){
  const items=L.filter(a=>a.section===type);if(!items.length)return'';
  const open=expanded[type]||ORDER.includes(S.view);
  const shown=open?items:items.slice(0,5);
  return '<section class="sec"><div class="sechd"><h2>'+TAB[type]+'</h2><span class="cn">'+nAr(items.length)+'</span><span class="sp"></span>'+
    (items.length>shown.length?'<button class="all" data-more="'+type+'">عرض الكل'+CHEV+'</button>':'')+'</div>'+
    '<div class="rows">'+shown.map(a=>rowHTML(a,w)).join('')+'</div></section>';
}
function seriesRows(w){
  const S2=SERIES.filter(s=>w.every(x=>norm(s.name).s.includes(x)));
  if(!S2.length)return null;
  return '<section class="sec"><div class="rows">'+S2.map(s=>{
    const o=openSeries[s.name];
    const kids=o?'<div class="sub">'+sortList(ALL.filter(a=>a.sk===s.name)).map(a=>rowHTML(a,[])).join('')+'</div>':'';
    return '<button class="row'+(o?' open':'')+'" data-series="'+esc(s.name)+'"><span class="th series">'+ICO.series+'<em>سلسلة</em></span>'+
     '<span class="rm"><b>'+hl(s.name,w)+'</b><small>'+nAr(s.n)+' دروس'+SEP+'آخرها '+arShort(s.last)+'</small></span><span class="go chev">'+CHEV+'</span></button>'+kids}).join('')+'</div></section>';
}
function mosqueRows(w){
  const M=MOSQUES.filter(m=>w.every(x=>norm(m.name).s.includes(x)));
  if(!M.length)return null;
  return '<section class="sec"><div class="rows">'+M.map(m=>'<button class="row" data-mq="'+esc(m.name)+'"><span class="th mosque">'+ICO.mosque+'<em>مسجد</em></span>'+
    '<span class="rm"><b>'+hl(m.name,w)+'</b><small>'+nAr(m.n)+' مقطع</small></span><span class="go">'+CHEV+'</span></button>').join('')+'</div></section>';
}
function emptyHTML(){
  const any=S.q||S.mq||S.dur;
  const sug=ALL.filter(a=>a.section==='khutba'||a.section==='lesson').slice(0,0);
  return '<div class="empty"><b>مفيش نتائج</b>'+(S.q?'جرّب كلمة أقصر أو من غير تشكيل.':'جرّب تغيّر التصفية.')+
   (any?'<br><button id="reset">مسح البحث والتصفية</button>':'')+'</div>';
}

function render(){
  chips();
  const w=words();let html='',count=0;
  if(S.view==='series'){const h=seriesRows(w);html=h||emptyHTML();count=h?SERIES.filter(s=>w.every(x=>norm(s.name).s.includes(x))).length:0}
  else if(S.view==='mosques'){const h=mosqueRows(w);html=h||emptyHTML();count=h?MOSQUES.filter(m=>w.every(x=>norm(m.name).s.includes(x))).length:0}
  else{
    const L=filtered();count=L.length;
    html=ORDER.includes(S.view)?'<section class="sec"><div class="rows">'+L.map(a=>rowHTML(a,w)).join('')+'</div></section>':ORDER.map(t=>sectionHTML(t,L,w)).join('');
    if(!L.length)html=emptyHTML();
  }
  $('#list').innerHTML=html;
  const unit=S.view==='series'?'سلسلة':S.view==='mosques'?'مسجد':'مقطع';
  $('#cnt').textContent=count?nAr(count)+' '+unit:'';
  $('#sbox').classList.toggle('has',!!S.q);
  const tags=[];
  if(S.mq)tags.push(['mq',S.mq]);
  if(S.dur)tags.push(['dur',DURS.find(d=>d[0]===S.dur)[1]]);
  $('#active').innerHTML=tags.map(([k,t])=>'<span class="tag">'+esc(t)+'<button data-clear="'+k+'" aria-label="إزالة">'+I('<path d="M6 6l12 12M18 6 6 18"/>',16)+'</button></span>').join('');
  const n=tags.length;$('#fn').hidden=!n;$('#fn').textContent=nAr(n);
  $('#stats').innerHTML=nAr(ALL.length)+' مقطع'+SEP+nAr(MOSQUES.length)+' مساجد';
  $('#bSort span').textContent=S.sort==='new'?'الترتيب':SORTS.find(x=>x[0]===S.sort)[1];
  $('#bSort').dataset.on=S.sort!=='new';$('#bFilt').dataset.on=n>0;
  bind();
}
function bind(){
  document.querySelectorAll('#list [data-id]').forEach(b=>b.onclick=()=>play(+b.dataset.id));
  document.querySelectorAll('[data-more]').forEach(b=>b.onclick=()=>{expanded[b.dataset.more]=true;render()});
  document.querySelectorAll('[data-mq]').forEach(b=>b.onclick=()=>{S.mq=b.dataset.mq;S.view='all';render();window.scrollTo({top:0})});
  document.querySelectorAll('[data-series]').forEach(b=>b.onclick=()=>{const k=b.dataset.series;openSeries[k]=!openSeries[k];render()});
  document.querySelectorAll('[data-clear]').forEach(b=>b.onclick=()=>{if(b.dataset.clear==='mq')S.mq='';else S.dur='';render()});
  const r=$('#reset');if(r)r.onclick=()=>{S.q='';S.mq='';S.dur='';$('#q').value='';render()};
}
