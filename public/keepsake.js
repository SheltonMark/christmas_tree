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
// Start while loading. When the browser requires activation, retry synchronously
// inside the gesture, before any network wait (especially the letter request).
const music=$('music'),sound=$('sound');
// Keep the same controls available when the modal makes the tree inert.
const letterSound=sound.cloneNode(true);
letterSound.id='letter-sound';
$('close').after(letterSound);
let pausedByUser=false;
music.volume=.62;
function soundState(){
  const on=!music.paused && !music.error;
  for(const button of [sound,letterSound]){
    button.setAttribute('aria-pressed',String(on));
    button.setAttribute('aria-label',button.title=on?'暂停音乐':'播放音乐');
  }
}
function playMusic(manual=false){
  if(pausedByUser || !music.paused)return;
  music.play().catch(error=>{
    soundState();
    if(manual && error.name!=='AbortError')notice('暂时无法播放音乐，请稍后再试');
  });
}
for(const type of ['playing','pause','error'])music.addEventListener(type,soundState);
letterSound.onclick=sound.onclick=()=>{
  pausedByUser=!music.paused;
  if(pausedByUser)music.pause();
  else playMusic(true);
  soundState();
};
function unlockMusic(event){
  if(!sound.contains(event.target) && !letterSound.contains(event.target) && !event.repeat)playMusic();
}
for(const type of ['pointerup','touchend','click','keydown']){
  document.addEventListener(type,unlockMusic,{capture:true,passive:true});
}
playMusic();

const page=$('page'),skip=$('skip'),paper=$('paper');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let penTimer,parts=[],line=0,offset=0,follow=true;
function paragraph(el,text){
  const written=document.createElement('span'),rest=document.createElement('span');
  rest.textContent=text;
  rest.className='unwritten';
  el.setAttribute('aria-label',text);
  el.replaceChildren(written,rest);
  parts.push({el,text,written,rest});
}
function finish(){
  clearTimeout(penTimer);
  for(const {el,text} of parts){el.textContent=text;el.removeAttribute('aria-label')}
  parts=[];
  paper.classList.add('complete');
  skip.hidden=true;
}
function type(){
  if(!note.open || !parts.length)return;
  if(document.hidden){penTimer=setTimeout(type,300);return}
  const {el,text,written,rest}=parts[line];
  const ch=text[offset++];
  written.className='writing';
  written.textContent+=ch;
  rest.textContent=text.slice(offset);
  if(follow && page.scrollHeight>page.clientHeight){
    const bottom=written.getBoundingClientRect().bottom-page.getBoundingClientRect().bottom;
    if(bottom>-6)page.scrollTop+=Math.ceil(bottom+26);
  }
  let delay=/[。！？]/.test(ch)?570:/[，、：]/.test(ch)?350:ch==='\n'?230:/[\x00-\x7f]/.test(ch)?100:175;
  if(offset===text.length){
    written.className='';
    if(++line===parts.length){finish();return}
    offset=0;
    delay+=340;
  }
  penTimer=setTimeout(type,delay);
}
for(const event of ['wheel','touchmove','pointerdown','keydown']){
  page.addEventListener(event,()=>{follow=false},{passive:true});
}
skip.onclick=()=>{finish();page.focus({preventScroll:true});page.scrollTop=0};
function openLetter(message){
  parts=[];line=offset=0;follow=true;
  paper.classList.remove('complete');skip.hidden=false;
  paragraph($('recipient'),message.recipient);
  $('prose').replaceChildren();
  for(const text of message.lines){
    const p=document.createElement('p');$('prose').append(p);paragraph(p,text);
  }
  paragraph($('signature'),message.signature);
  const box=mail.getBoundingClientRect();
  note.style.setProperty('--from-x',`${box.left+box.width/2-innerWidth/2}px`);
  note.style.setProperty('--from-y',`${box.top+box.height/2-innerHeight/2}px`);
  note.showModal();page.scrollTop=0;
  $('sky').classList.add('reading');
  if(reduced.matches)finish();
  else penTimer=setTimeout(type,2320);
}
mail.onclick=async()=>{
  if(reading||mail.disabled||note.open||!$('sky').classList.contains('ready'))return;
  reading=true;
  try{openLetter(await get('./letter'))}
  catch{notice('来信还在路上，请稍后再试');sync()}
  finally{reading=false}
};
$('close').onclick=()=>note.close();
note.addEventListener('click',event=>{if(event.target===note)note.close()});
note.addEventListener('close',()=>{
  if(note.open)return;
  clearTimeout(penTimer);
  for(const {el} of parts)el.removeAttribute('aria-label');
  parts=[];
  $('sky').classList.remove('reading');
  $('recipient').replaceChildren();$('prose').replaceChildren();$('signature').replaceChildren();
});
})();
