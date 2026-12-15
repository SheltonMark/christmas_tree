'use strict';
(()=>{
const $=id=>document.getElementById(id);
const mail=$('mail'),note=$('letter');
let timer,requestId=0,reading=false,noticeTimer;
function notice(text){
  $('notice').textContent=text;clearTimeout(noticeTimer);
  noticeTimer=setTimeout(()=>{$('notice').textContent=''},3200);
}
async function get(path){
  const controller=new AbortController(), timeout=setTimeout(()=>controller.abort(),8000);
  try {
    const response=await fetch(path,{cache:'no-store',signal:controller.signal});
    if(!response.ok)throw Error('unavailable');
    return await response.json();
  } finally {clearTimeout(timeout)}
}
async function sync(){
  if(location.protocol==='file:')return;
  clearTimeout(timer);
  const id=++requestId;
  try{
    const {now,midnight,open}=await get('./time');
    if(id!==requestId)return;
    mail.disabled=open!==true;
    if(open){
      mail.title='拆开圣诞来信';mail.setAttribute('aria-label',mail.title);
    }else{
      const delay=midnight-now;
      timer=setTimeout(sync,Number.isFinite(delay)?Math.min(3600000,Math.max(60,delay)):15000);
    }
  }catch{if(id===requestId)timer=setTimeout(sync,15000)}
}
sync();
addEventListener('online',sync);
addEventListener('pageshow',e=>{if(e.persisted)sync()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
mail.onclick=async()=>{
  if(reading||mail.disabled||note.open||!$('sky').classList.contains('ready'))return;
  reading=true;
  try{
    const message=await get('./letter');
    $('recipient').textContent=message.recipient;
    $('signature').textContent=message.signature;
    const prose=$('prose');prose.replaceChildren();
    message.lines.forEach((line,i)=>{
      if(i===0||i===1||i===3)prose.append(document.createElement('p'));
      else prose.lastChild.append(document.createElement('br'));
      prose.lastChild.append(line);
    });
    note.showModal();
  }catch{notice('来信还在路上，请稍后再试');sync()}
  finally{reading=false}
};
$('close').onclick=()=>note.close();note.addEventListener('click',e=>{if(e.target===note)note.close()});
// Hand-scored music box. Schedule on the audio clock so visual frames never set the tempo.
const sound=$('sound'),AC=window.AudioContext||window.webkitAudioContext;
sound.hidden=!AC;
let audio,master,loop,beat=0,next,playing=false;
const melody=[
 [76,79,81,83,84,83,79,76], [74,79,81,83,86,0,83,79],
 [76,81,84,88,86,84,81,79], [77,76,74,79,71,0,72,74],
 [76,79,81,83,84,88,91,0], [86,83,79,74,76,79,83,0],
 [81,84,88,86,84,81,79,76], [74,76,77,83,84,0,0,0],
 [88,0,86,84,83,79,76,0], [86,0,84,83,81,79,74,0],
 [84,83,81,76,79,76,72,0], [74,79,83,86,88,86,83,79],
 [81,84,88,91,93,0,91,88], [86,83,79,76,74,76,79,0],
 [77,81,84,83,79,76,74,71], [72,0,79,0,84,0,0,0]
];
const roots=[48,43,45,41,48,40,41,43,48,43,45,40,41,40,43,48];
function bell(n,at,amp,length){
  if(!n)return;
  for(const [multiple,level,decay] of [[1,1,1],[2.002,.23,.46],[3.01,.1,.22],[4.17,.043,.12]]){
    const osc=audio.createOscillator(),env=audio.createGain(),end=at+decay*length;
    osc.frequency.value=440*2**((n-69)/12)*multiple;
    env.gain.setValueAtTime(.00001,at);env.gain.exponentialRampToValueAtTime(amp*level,at+.014);
    env.gain.exponentialRampToValueAtTime(.00001,end);
    osc.connect(env);env.connect(master);osc.onended=()=>{osc.disconnect();env.disconnect()};
    osc.start(at);osc.stop(end+.01);
  }
}
function schedule(){
 if(next<audio.currentTime)next=audio.currentTime+.04;
 while(next<audio.currentTime+.28){
  let bar=Math.floor(beat/8)%melody.length,k=beat%8;
  bell(melody[bar][k],next,k%2?.066:.094,2.5);
  if(k%2===0)bell(roots[bar]+[0,7,12,7][k/2],next,.052,3.6);
  beat++;next+=.328;
 }
}
function setSound(on){
 playing=on;sound.setAttribute('aria-pressed',String(on));sound.setAttribute('aria-label',sound.title=on?'暂停音乐':'播放音乐');
}
sound.onclick=async()=>{
 sound.disabled=true;
 try{
  if(!audio){audio=new AC();master=audio.createGain();master.gain.value=.72;master.connect(audio.destination);next=audio.currentTime+.04}
  if(playing){clearInterval(loop);await audio.suspend();setSound(false)}
  else{await audio.resume();schedule();loop=setInterval(schedule,110);setSound(true)}
 }catch{clearInterval(loop);setSound(false);notice('请再轻触音符播放音乐')}
 finally{sound.disabled=false}
};
addEventListener('pagehide',()=>{if(playing){clearInterval(loop);audio.suspend().catch(()=>{});setSound(false)}});
})();
