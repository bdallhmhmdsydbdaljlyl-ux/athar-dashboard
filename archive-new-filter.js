function dur(a){const d=a.duration_s||0;return d<600?'s':d<=1800?'m':'l'}
function sortList(L){
  const c={new:(a,b)=>(b.recorded_on||'').localeCompare(a.recorded_on||'')||b.id-a.id,
    old:(a,b)=>(a.recorded_on||'').localeCompare(b.recorded_on||'')||a.id-b.id,
    long:(a,b)=>(b.duration_s||0)-(a.duration_s||0),short:(a,b)=>(a.duration_s||0)-(b.duration_s||0),
    likes:(a,b)=>(b.likes||0)-(a.likes||0)||(b.recorded_on||'').localeCompare(a.recorded_on||'')}[S.sort];
  return L.slice().sort(c)}
function words(){return norm(S.q).s.split(/\s+/).filter(Boolean)}
function filtered(){
  let L=ALL.slice();
  if(ORDER.includes(S.view))L=L.filter(a=>a.section===S.view);
  if(S.mq)L=L.filter(a=>a.mosque===S.mq);
  if(S.dur)L=L.filter(a=>dur(a)===S.dur);
  const w=words();
  if(w.length)L=L.filter(a=>{const h=a.nh;return w.every(x=>h.includes(x))});
  return sortList(L);
}
/* sheets */
function openSheet(html){$('#sheet').innerHTML='<div class="grab"></div>'+html;$('#sheet').classList.add('on');$('#scrim').classList.add('on')}
function closeSheet(){$('#sheet').classList.remove('on');$('#scrim').classList.remove('on')}
$('#scrim').onclick=closeSheet;
$('#bSort').onclick=()=>{
  openSheet('<h3>الترتيب</h3>'+SORTS.map(([k,t])=>'<button class="opt" data-s="'+k+'" aria-pressed="'+(S.sort===k)+'">'+t+CHECK+'</button>').join(''));
  $('#sheet').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{S.sort=b.dataset.s;closeSheet();render();
    })};
$('#bFilt').onclick=()=>{
  let t={mq:S.mq,dur:S.dur};
  const draw=()=>{
    $('#sheet').innerHTML='<div class="grab"></div><h3>تصفية متقدمة</h3><h4>المسجد</h4><div class="wrapchips">'+
     '<button class="chip" data-m="" aria-pressed="'+(t.mq==='')+'">الكل</button>'+MOSQUES.map(m=>'<button class="chip" data-m="'+esc(m.name)+'" aria-pressed="'+(t.mq===m.name)+'">'+esc(m.name)+'<small>'+nAr(m.n)+'</small></button>').join('')+
     '</div><h4>المدة</h4><div class="wrapchips">'+DURS.map(([k,n])=>'<button class="chip" data-d="'+k+'" aria-pressed="'+(t.dur===k)+'">'+n+'</button>').join('')+
     '</div><div class="foot"><button class="btn" id="fx">مسح</button><button class="btn p" id="fa">عرض النتائج</button></div>';
    $('#sheet').querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{t.mq=b.dataset.m;draw()});
    $('#sheet').querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{t.dur=b.dataset.d;draw()});
    $('#fx').onclick=()=>{t={mq:'',dur:''};draw()};
    $('#fa').onclick=()=>{S.mq=t.mq;S.dur=t.dur;if(S.view==='series'||S.view==='mosques')S.view='all';closeSheet();render()};
  };
  draw();$('#sheet').classList.add('on');$('#scrim').classList.add('on')};
