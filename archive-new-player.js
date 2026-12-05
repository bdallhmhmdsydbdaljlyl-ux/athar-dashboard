/* player */
const au=$('#au');
function play(id){
  const a=ALL.find(x=>x.id===id);if(!a)return;
  if(now&&now.id===id){au.paused?au.play().catch(()=>{}):au.pause();return}
  now=a;$('#player').classList.add('on');
  $('#plT').textContent=a.t;$('#plM').textContent=[a.mosque,a.duration_s?fmt(a.duration_s):''].filter(Boolean).join('  |  ');
  au.src='https://archive.org/download/'+encodeURIComponent(a.ia_identifier)+'/'+encodeURIComponent(a.ia_filename);
  $('#plP').style.width='0';au.play().catch(()=>{});setBtn();render();
}
function setBtn(){$('#plBtn').innerHTML=au.paused?PLAY:PAUSE}
au.addEventListener('play',()=>{setBtn();render()});au.addEventListener('pause',()=>{setBtn();render()});
au.addEventListener('timeupdate',()=>{$('#plP').style.width=(au.duration?Math.min(100,au.currentTime/au.duration*100):0)+'%'});
$('#plBtn').onclick=()=>{if(!now)return;au.paused?au.play().catch(()=>{}):au.pause()};
$('#plX').onclick=()=>{au.pause();now=null;$('#player').classList.remove('on');render()};
