/* shell */
function navIcon(k){const p={home:'<path d="M4 10.5 12 4l8 6.5V20H4z"/>',arch:'<path d="M4 6.5h16M4 12h16M4 17.5h10"/>',ex:'<path d="M12 4.5 13.6 9 18 10.5 13.6 12 12 16.5 10.4 12 6 10.5 10.4 9z"/>',
  fav:'<path d="M12 19s-7-4.3-7-9a3.9 3.9 0 0 1 7-2.3A3.9 3.9 0 0 1 19 10c0 4.7-7 9-7 9z"/>',me:'<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c1.4-3.6 4.2-5.4 7.5-5.4s6.1 1.8 7.5 5.4"/>'};return I(p[k]||'')}
function navs(){const h=NAVM.map(([n,k])=>'<a href="#" class="'+(k==='arch'?'on':'')+'">'+navIcon(k)+'<span>'+n+'</span></a>').join('');$('#nav').innerHTML=h;$('#snav').innerHTML=h}
function theme(t){document.documentElement.dataset.theme=t;$('#theme').innerHTML=t==='dark'?SUN:MOON;try{localStorage.setItem('athar-theme',t)}catch(e){}}
$('#theme').onclick=()=>theme(document.documentElement.dataset.theme==='dark'?'light':'dark');
let th='light';try{th=localStorage.getItem('athar-theme')||'light'}catch(e){}theme(th);
$('#q').addEventListener('input',e=>{S.q=e.target.value;render()});
$('#clr').onclick=()=>{S.q='';$('#q').value='';render();$('#q').focus()};

function skeletons(n){let h='<div class="sk">';for(let i=0;i<n;i++)h+='<div class="skr"><span class="sh" style="width:44px;height:44px;border-radius:14px"></span><span style="flex:1"><span class="sh" style="display:block;width:78%;height:14px;margin-bottom:9px"></span><span class="sh" style="display:block;width:46%;height:11px"></span></span></div>';return h+'</div>'}
function errorState(msg){$('#list').innerHTML='<div class="empty"><b>تعذّر تحميل الأرشيف</b>'+msg+'<br><button id="retry">إعادة المحاولة</button></div>';$('#stats').textContent='';$('#cnt').textContent='';$('#retry').onclick=boot}
async function boot(){
  const hasSnap=window.__SNAP&&window.__SNAP.length;
  if(hasSnap)useRows(window.__SNAP);           /* draw at once, no network wait */
  else{$('#list').innerHTML=skeletons(6);$('#chips').innerHTML=''}
  const ctl=new AbortController();const to=setTimeout(()=>ctl.abort(),3000);
  try{
    const r=await fetch(CFG.supabaseUrl+'/rest/v1/archive_public?select=*&order=recorded_on.desc.nullslast,id.desc&limit=1000',{headers:{apikey:CFG.anonKey,Authorization:'Bearer '+CFG.anonKey},signal:ctl.signal});
    if(!r.ok)throw new Error('HTTP '+r.status);
    const rows=await r.json();if(!Array.isArray(rows)||!rows.length)throw new Error('empty');
    const sig=x=>x.length+':'+x.map(a=>a.id+'|'+a.title+'|'+a.duration_s+'|'+a.mosque).join(',');
    if(!hasSnap||sig(rows)!==sig(window.__SNAP))useRows(rows);   /* update only if different */
  }catch(e){
    if(!hasSnap)errorState(e.name==='AbortError'?'الطلب اتأخر أكتر من ٣ ثواني.':(e.message==='empty'?'المصدر رجع فاضي.':'مشكلة في الاتصال بالمصدر.'));
  }finally{clearTimeout(to)}
}
function useRows(rows){
  ALL=rows.map(a=>{const o={...a};o.mosque=MQFIX[a.mosque]||a.mosque||'';o.t=cleanT(a.title)||a.title;o.sk=seriesKey(o);return o});
  const g={};ALL.forEach(a=>{if(a.sk)(g[a.sk]=g[a.sk]||[]).push(a)});
  SERIES=Object.keys(g).filter(k=>g[k].length>1).map(k=>({name:k,n:g[k].length,last:g[k][0].recorded_on})).sort((x,y)=>y.n-x.n);
  ALL.forEach(a=>{a.nh=norm([a.t,a.mosque,a.sk,a.sheikh].join(' ')).s});
  const m={};ALL.forEach(a=>{if(a.mosque)m[a.mosque]=(m[a.mosque]||0)+1});
  MOSQUES=Object.keys(m).map(k=>({name:k,n:m[k]})).sort((x,y)=>y.n-x.n);
  render();
}
navs();boot();
