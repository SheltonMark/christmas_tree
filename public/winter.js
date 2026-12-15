'use strict';
(()=>{
const $=id=>document.getElementById(id), shell=$('sky'), tau=2*Math.PI, {sin,cos,exp,pow}=Math;
let seed=25122026;
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const range=(a,b)=>a+(b-a)*rand(), clamp=x=>Math.max(0,Math.min(1,x));
function smooth(a,b,x){let u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
const particles=makeConstellation($('tree'),rand), night=$('night').getContext('2d'), front=$('jewels').getContext('2d');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let W,H,D,S,Y,SY,portrait,stars=[],snow=[],bursts=[],yaw=0,target=0,grab=null;
function resize(){
  W=shell.clientWidth;H=shell.clientHeight;portrait=W<H*.87;
  D=Math.min(devicePixelRatio||1,2.15,Math.sqrt(3600000/(W*H)));
  S=Math.min(H/1000,W/710);SY=portrait?Math.max(S,Math.min(H/1150,S*1.39)):S;Y=(H-1000*SY)*.5;
  for(const id of ['night','tree','jewels','salute']){const c=$(id);c.width=Math.round(W*D);c.height=Math.round(H*D)}
  shell.style.setProperty('--unit',S+'px');shell.style.setProperty('--sy',SY+'px');shell.style.setProperty('--cy',Y+'px');
  stars=Array.from({length:Math.min(490,Math.floor(W*H/2570)+105)},()=>[rand()*W,rand()*H*.64,range(.32,1.2),rand()*100]);
  snow=Array.from({length:Math.min(240,Math.round(W*H/5900)+58)},()=>[rand()*W,rand()*H,rand()**3,rand()*10]);
}
resize();addEventListener('resize',resize);
function sprite(width,paint){
  const c=document.createElement('canvas');c.width=c.height=width;let g=c.getContext('2d');g.translate(width/2,width/2);g.scale(width/100,width/100);paint(g);return c;
}
function halo(rgb,soft=false){return sprite(128,g=>{
 const f=g.createRadialGradient(0,0,0,0,0,50);
 for(let [p,a] of (soft?[[0,1],[.3,.74],[.65,.19],[1,0]]:[[0,1],[.059,.9],[.15,.52],[.34,.21],[.65,.046],[1,0]]))f.addColorStop(p,`rgba(${rgb},${a})`);
 g.fillStyle=f;g.fillRect(-50,-50,100,100);
})}
const rose=halo('255,50,109'),amber=halo('255,171,78'),pearl=halo('255,218,192'),blue=halo('152,185,255'),soft=halo('255,255,255',true),pinkHaze=halo('229,44,106',true);
function stamp(g,img,x,y,s,b=1,h=s){g.globalAlpha=clamp(b);g.drawImage(img,x-s/2,y-h/2,s,h)}
function circle(g,x,y,r,c,b=1){g.globalAlpha=clamp(b);g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=c;g.fill()}
function stroke(g,pts,c,w,b=1){g.beginPath();g.globalAlpha=clamp(b);g.strokeStyle=c;g.lineWidth=w;for(let p of pts)g.lineTo(...p);g.stroke()}
function polygon(g,pts,c){g.beginPath();for(let p of pts)g.lineTo(...p);g.closePath();g.fillStyle=c;g.fill()}
const gleam=sprite(196,g=>{
  stamp(g,pearl,0,0,97,.45);
  for(let j=0;j<8;j++){
    g.rotate(Math.PI/4);let l=j%2?49:21;
    const grad=g.createLinearGradient(0,0,0,l);grad.addColorStop(0,'#fff');grad.addColorStop(1,'#fff4c900');
    g.globalAlpha=j%2?1:.72;polygon(g,[[-2.65,0],[0,l],[2.65,0]],grad);
  }circle(g,0,0,4.5,'#fffff6');
});
const topper=sprite(420,g=>{
  const v=[];
  for(let i=0;i<10;i++){let a=(i/10-.25)*tau,r=i%2?21:47;v.push([cos(a)*r,sin(a)*r])}
  const tones=['#fffcee','#e3864d','#fff3b0','#ce652d','#ffedaf','#e3804f','#ffffe6','#feac51','#fffbdb','#fbb870'];
  for(let i=0;i<10;i++){
    const p=v[i],q=v[(i+1)%10],grad=g.createLinearGradient(0,0,...(i%2?q:p));
    grad.addColorStop(0,'#fffff2');grad.addColorStop(.39,tones[i]);grad.addColorStop(1,'#fff8c2');
    polygon(g,[[0,0],p,q],grad);stroke(g,[p,q],'#fff9cb',1);stroke(g,[[0,0],p],'#ffefb3',.48,.73);
    for(let n=0;n<76;n++){
      const a=rand(),b=rand()*(1-a);circle(g,p[0]*a+q[0]*b,p[1]*a+q[1]*b,range(.13,.53),'white',rand());
    }
  }
});
const flake=sprite(166,g=>{
 g.lineCap='round';for(let k=0;k<6;k++){
   g.rotate(tau/6);stroke(g,[[0,0],[0,47]],'#fff4db',3.6);
   for(const j of [17,30])stroke(g,[[-10,j+9],[0,j],[10,j+9]],'#fff7e1',2.8);
   circle(g,0,46,2.5,'#fffdf2');
 }
});
const chime=sprite(220,g=>{
 const gold=g.createLinearGradient(-35,0,35,1);
 ['#a64a26','#ffd356','#fff6b0','#f9ad38','#c6652c','#803424','#fec260'].forEach((c,i)=>gold.addColorStop(i/6,c));
 g.lineCap='round';g.lineJoin='round';
 g.beginPath();g.arc(0,-27,7,0,tau);g.strokeStyle='#ffd28a';g.lineWidth=3;g.stroke();
 circle(g,0,30,9,gold);
 const path=new Path2D('M-34 24 C-21 11 -25 -12 -16 -19 Q0 -33 16 -19 C25 -12 21 11 34 24 Q0 39 -34 24Z');
 g.fillStyle=gold;g.fill(path);g.strokeStyle='#ffeb9c';g.lineWidth=2;g.stroke(path);
 for(let y of [12,21,25]){g.beginPath();g.moveTo(-y*.5-16,y);g.quadraticCurveTo(0,y+9,y*.5+16,y);g.lineWidth=y===21?3:1.7;g.strokeStyle=y===21?'#a5472b':'#ffed99';g.stroke()}
 for(let j=-2;j<=2;j++)circle(g,j*10,21-.9*j*j,1.65,'#fff2b0');
 for(let q of [-1,1]){
  g.save();g.scale(q,1);g.fillStyle='#be1833';g.strokeStyle='#ff7a63';g.lineWidth=1.4;
  const p=new Path2D('M0-28 Q32-52 28-23 Q26-14 0-28 L20-14 19-7 30-9 Q24-22 0-28');g.fill(p);g.stroke(p);g.restore();
 }circle(g,0,-27,5,'#f1474a');circle(g,-1,-28,2,'#ffcc75');
});
function bauble(colors){return sprite(144,g=>{
 g.fillStyle='#fad691';g.fillRect(-10,-44,20,16);const c=g.createRadialGradient(-14,-14,2,0,1,36);
 colors.forEach((v,j)=>c.addColorStop(j/(colors.length-1),v));circle(g,0,2,36,c);circle(g,-12,-12,5,'#fff9dd',.86);
 g.lineWidth=1.3;g.strokeStyle='#fff0d7';g.beginPath();g.arc(0,2,34,.22,1.94);g.stroke();
})}
const goldBall=bauble(['#fffde0','#ffdd87','#ed973a','#9a4c26','#ffbf6e']),berry=bauble(['#fff2de','#ff6d79','#e11244','#720d3d','#fa618e']);
const ornaments=[[-24,231,17,goldBall],[39,287,36,chime],[-64,343,26,flake],[6,371,24,berry],[-105,418,39,chime],[130,392,19,goldBall],[-32,497,29,flake],[-153,537,24,berry],[37,556,41,chime],[161,578,30,flake],[-97,617,26,goldBall],[-209,657,47,chime],[97,665,25,berry],[-12,691,34,flake],[220,694,43,chime],[-144,721,22,berry]];
const bulbs=Array.from({length:510},()=>[Math.pow(rand(),.61),rand()*tau,range(.58,1.04),rand(),rand(),rand()]);
function ribbons(t){
 const g=front;g.save();g.globalCompositeOperation='lighter';
 for(let line=-1;line<2;line++){
  let last;
  for(let i=0;i<=570;i++){
   const h=i/570,a=h*32.25+1.85-.066*t+yaw*.22,depth=sin(a);
   const r=(3+294*h**1.086)*(1.082+.014*line)+sin(a*3+t*2)*(.8+2*h);
   const q=1/(1-depth*r*.00031),x=cos(a)*r*q;
   let y=128+h*614+.103*depth*r+sin(3*a+t*2)*h*1.8+line*(2.6+1.5*cos(a*1.7+t));
   y+=(y-500)*(q-1)*.15;
   const lit=.64+.31*sin(1.35*a+t*2.5),vis=(.034+.94*smooth(-.33,.29,depth))*smooth(2.69+2.88*(1-h),3.65+2.88*(1-h),t);
   if(last&&vis>.008){
    stroke(g,[last,[x,y]],line===0?'#ffebce':'#ffb3b2',line===0?1.08:.56,vis*(line===0?.53+.44*lit:.34+.47*lit));
    if(!line)stroke(g,[last,[x,y]],'#ff8e8c',4.4,vis*.11*lit);
   }last=[x,y];
  }
 }
 g.restore();
}

function twinkles(t,f){
  const g=front;g.globalCompositeOperation='lighter';
  for(const [h,a0,r,u,v,b] of bulbs){
    const a=a0+t*.136+yaw,rad=(3+294*h**1.086)*r,z=sin(a)*rad;
    const x=cos(a)*rad/(1-z*.00031),y=128+h*614+.103*z;
    const wave=.5+.5*sin(u*876+t*(1.9+v*2.4)),power=.26+.86*wave*wave;
    const s=(.62+u*u*1.73)*(1+z*.00093),img=b>.61?amber:b>.23?rose:pearl;
    const l=power*(.77+.31*sin(a))*f;
    stamp(g,img,x,y,s*18,l*.79);circle(g,x,y,s*(.79+.24*wave),b>.8?'#ffd683':'#fff4e2',l*1.9);
    if(u>.6 && wave>.58)stamp(g,gleam,x,y,s*rangeStable(b,9,24),f*(.36+.61*sin(a))*wave**7);
  }
  for(let i=0;i<160;i++){
    const h=i/160, a=h*32.25+1.85-.066*t+yaw*.22, rad=(3+294*h**1.086)*1.082+sin(a*3+t*2)*(.8+2*h),z=sin(a)*rad;
    let q=1/(1-z*.00031),x=cos(a)*rad*q,y=128+h*614+.103*z+sin(3*a+t*2)*h*1.8;y+=(y-500)*(q-1)*.15;
    const l=f*(.32+.8*(.5+.5*sin(a*1.35+t*2.5))**12)*smooth(-.44,.39,sin(a));
    stamp(g,pearl,x,y,22,l*.55);if(i%7===0)stamp(g,gleam,x,y,38,l);
  }
  g.globalCompositeOperation='source-over';
}
function rangeStable(x,a,b){return a+(b-a)*x}
function hang(t){
  let g=front;
  for(const [i,[x,y,size,img]] of ornaments.entries()){
    const fade=smooth(5.85-y*.0025,6.75-y*.0025,t);
    if(!fade)continue;
    const chain=size*.93, swing=.084*sin(t*1.35+i*7)+(i%2?.11:-.13);
    g.save();g.translate(x,y-chain);g.rotate(swing);g.scale(fade,fade*S/SY);
    stroke(g,[[0,-1],[0,chain-.28*size]],'#ffd290',.89,.82);circle(g,0,0,1.52,'#fff1c8');
    stamp(g,amber,0,chain,size*1.85,.26);stamp(g,img,0,chain,size,.97);
    stamp(g,gleam,-.13*size,chain-size*.11,22,(.5+.5*sin(2*t+17*i))**6);g.restore();
  }
}
function crown(t){
 const g=front,f=smooth(5.65,6.42,t);if(!f)return;
 const pulse=.93+.09*sin(2.3*t),boom=exp(-((t-6.18)**2)/.11);
 g.save();g.translate(0,94);g.scale(f,f*S/SY);g.globalCompositeOperation='lighter';
 stamp(g,amber,0,0,247*pulse,.63+boom);stamp(g,rose,0,0,335,.29);
 stamp(g,pearl,0,0,485,.67+boom,4);stamp(g,pearl,0,0,9,.74+boom,262);
 stamp(g,gleam,0,0,200*pulse,.97);g.rotate(.78);stamp(g,gleam,0,0,179,pulse*.68);g.rotate(-.78);
 g.globalCompositeOperation='source-over';stamp(g,topper,0,0,82+5*boom,1);
 g.globalCompositeOperation='lighter';stamp(g,gleam,-2,-4,60,.65+.23*sin(2*t));stamp(g,pearl,0,0,400,boom);
 g.restore();
}
const fireColors=[['#ffeac3','#ffae60',amber],['#ffe7ed','#ff709e',rose],['#fff5fa','#b9c9ff',blue]];
function fire(x,y,when,rad,index){
 if(bursts.length>7)bursts.shift();
 const sparks=Array.from({length:portrait?80:125},(_,i)=>{
   const z=range(-1,1),a=i*2.399+range(-.08,.08),v=Math.sqrt(1-z*z)*range(.72,1.07);
   return [cos(a)*v,sin(a)*v,z,range(.69,1.28),rand()];
 });
 bursts.push({x,y,rad,when,sparks,colors:fireColors[index%3]});
}
function fireworks(t,g=night){
 bursts=bursts.filter(b=>t-b.when<3.8);
 for(const {x,y,rad,when,sparks,colors:[bright,tone,shine]} of bursts){
   const age=t-when;
   if(age<-.93)continue;
   if(age<0){
     const u=-age/.93,ox=x+rad*.42*u,oy=y+((g===night ? .71 : 1.04)*H-y)*u**1.54;
     const tail=g.createLinearGradient(ox,oy,ox,oy+rad*.57);tail.addColorStop(0,bright);tail.addColorStop(1,'transparent');
     stroke(g,[[ox,oy],[ox+7,oy+rad*.57]],tail,1.2,.88);stamp(g,shine,ox,oy,30,.92);stamp(g,gleam,ox,oy,22,1);continue;
   }
   const flash=exp(-age*4);stamp(g,shine,x,y,rad*3,.66*flash);stamp(g,gleam,x,y,rad*1.4,flash);
   for(const [vx,vy,vz,life,k] of sparks){
     const f=age/life;if(f>2.92)continue;
     const alpha=(1-smooth(.56,2.9,f))*(.62+.36*sin(19*k+13*f)**2);
     const pos=a=>{const l=rad*(1-exp(-2.23*a))*(1+.095*vz);return [x+l*vx,y+l*vy+rad*.067*a*a]};
     let [a,b]=pos(age),p=pos(Math.max(0,age-.041-.1*k)),q=pos(Math.max(0,age-.23-.17*k));
     stroke(g,[q,p],tone,.76,alpha*.3);stroke(g,[p,[a,b]],k>.32?tone:bright,1.18,alpha*.71);
     circle(g,a,b,1.09+.4*vz,bright,alpha);if(k>.7)stamp(g,shine,a,b,11,alpha*.82);
     if(k>.88)stamp(g,gleam,a,b,17,alpha*(.5+.5*sin(18*f))**4);
   }
 }
}
function atmosphere(t,f){
 const g=night;g.globalCompositeOperation='lighter';
 for(let [x,y,r,key] of stars){const l=.55+.42*cos(t*1.14+key);circle(g,x,y,r,'#fbeaff',l*.79);if(key>83)stamp(g,blue,x,y,r*12,l*.69);if(key>96)stamp(g,gleam,x,y,19*r,l)}
 const h=H*.69;
 for(let j=0;j<3;j++){
  const p=(t+8.3*j)%22/1.7;if(p>1)continue;
  const x=([.96,.52,.77][j]-.24*p)*W,y=(.025+.29*p+j*.043)*H;
  const streak=g.createLinearGradient(x,y,x+.083*W,y-.101*H);streak.addColorStop(0,'#fce2ef');streak.addColorStop(1,'#a0ade000');
  stroke(g,[[x,y],[x+.083*W,y-.101*H]],streak,1.2,sin(p*Math.PI)*.9);stamp(g,gleam,x,y,24,.7*sin(p*Math.PI));
 }
 for(const [a,b,s,key] of snow){
   let x=a+sin(t*.54+key)*19,y=(b+t*(6+s*30)+12*cos(t*.61+key))%(H+25)-9,l=.36+.18*sin(t+key);
   if(s>.73)stamp(g,soft,x,y,s*10,l*.74);else circle(g,x,y,.64+1.42*s,'#fffafa',l*1.27);
   if(key<.28)stamp(g,flake,x,y,s*11+4,l*.94);
 }
 fireworks(t);g.save();g.translate(W/2,Y);g.scale(S,SY);
 for(let i=0;i<8;i++){let h=167+i*78;stamp(g,pinkHaze,0,h,90+i*74,f*.105,198)}
 stamp(g,rose,0,752,822,f*.38,109);stamp(g,pearl,0,753,685,.31*f,65);
 stamp(g,rose,0,825,305,.23*f,270);
 if(t<6.1){
   const fold=smooth(1.1,2.42,t),flash=exp(-((t-2.15)**2)/.055),y=425+fold*323;
   stamp(g,amber,0,y,375,.39+flash);stamp(g,pearl,0,y,257+flash*320,.32+flash);
   stamp(g,gleam,0,y,248+flash*211,.8+flash);stamp(g,pearl,0,y,760+644*flash,1,6+19*flash);
   if(t>2.27){let y0=746-622*smooth(2.27,5.98,t),r=(y0-80)*.46,a=(t-2.27)*-8;
     stamp(g,pearl,cos(a)*r,y0+sin(a)*r*.093,166,.85);stamp(g,gleam,cos(a)*r,y0+sin(a)*r*.093,83,1);
   }
 }
 // Broken ripples of pink light reflected on the lake.
 for(let i=0;i<132;i++){
   const k=i/132, x=sin(87*i+.56*t)*(49+149*k), y=766+99*k+1.7*sin(3*i+t);
   stamp(g,rose,x,y,49+39*sin(i*3),.14*f*(1-k),2.6);
 }
 g.restore();g.globalCompositeOperation='source-over';
}
// Screen-space effects stay sharp even when the 3D layer uses a lower pixel ratio.
const code=`from math import sin, cos, pi
from winter import Star, Wish

sky = Night('midnight')
palette = ['rose', 'champagne']

def orbit(radius, time):
    angle = time * 0.25
    x = radius * cos(angle)
    z = radius * sin(angle)
    return x, z

def bloom(distance, radius):
    falloff = distance / radius
    return exp(-falloff ** 2)

def starlight(angle, time):
    pulse = 0.8 + 0.2 * cos(time)
    rays = abs(cos(4 * angle))
    return pulse * rays ** 12

def garland(height, time):
    turn = 10 * pi * height
    phase = turn + time * 0.25
    radius = 1 - height
    return radius * cos(phase)

def snowflake(seed, t):
    drift = sin(t / 3 + seed)
    x = seed * 71 + 8 * drift
    y = seed * 17 + t * 12
    return x % width, y % height

def light_tree(stars, midnight):
    for star in stars:
        star.shine('soft pink')
    if midnight:
        Wish.open()

def firework(seed, time):
    speed = 1 - exp(-2 * time)
    angle = 2 * pi * seed
    reach = sin(angle) * speed
    return reach, time ** 2

while sky.is_winter():
    sky.snow()
    sky.glow()
    sky.make_a_wish()
`;
const lines=code.split('\n').map((line,j)=>'<span>'+String(j+1).padStart(2,'0')+'</span>'+line.replace(/\b(def|if|while|return|from|import|in|for)\b/g,'<em>$1</em>').replace(/\b(\w+)(?=\()/g,'<b>$1</b>')+'\n').join('');
$('listing').innerHTML=lines+lines;
let start=performance.now(),pause=0,last=0,next=5.25,number=0,clock=0,manual=false;
// The dialog owns a sharp fireworks layer above the softened, paused tree.
const salute=$('salute').getContext('2d'),letter=$('letter');
let openedAt=null,round=0,nextBloom=0;
function celebrate(t){
 if(openedAt===null){
   openedAt=t;round=0;bursts=[];
   // Stagger the first volley around the seal and the rising paper.
   const volley=portrait?[
     [.21,.18,1.04],[.79,.14,1.22],[.06,.57,1.57],[.9,.76,1.7],
     [.45,.086,2.02],[.19,.88,2.2],[.89,.37,2.6],[.68,.94,2.94]
   ]:[
     [.25,.32,1.04],[.75,.25,1.21],[.1,.59,1.54],[.88,.62,1.7],
     [.5,.14,1.93],[.28,.75,2.18],[.78,.82,2.46],[.09,.17,2.86]
   ];
   for(const [x,y,delay] of volley)fire(x*W,y*H,t+delay,Math.min(W,H)*range(.17,.29),round++);
   nextBloom=t+3.65;
 }
 if(t>=nextBloom){
   let x=range(.07,.27),y=range(.12,.78);
   if(portrait){x=range(.07,.92);y=round%2?range(.04,.13):range(.87,.96)}
   fire((round%2?x:1-x)*W,y*H,t+.92,Math.min(W,H)*range(.15,.245),round++);
   nextBloom=t+range(1.05,1.75);
 }
 salute.setTransform(D,0,0,D,0,0);salute.clearRect(0,0,W+1,H+1);
 salute.globalCompositeOperation='lighter';fireworks(t,salute);
}
function draw(now){
 if(document.hidden)return;
 if(now-last<15)return;last=now;
 const still=reduce.matches&&!manual;
 const t=clock=still?12:Math.max(0,(now-start)*.001);
 if(letter.open){
   if(!reduce.matches)celebrate(t);
   else salute.clearRect(0,0,salute.canvas.width,salute.canvas.height);
   return;
 }
 if(openedAt!==null){
   openedAt=null;bursts=[];next=t+3;
   salute.clearRect(0,0,salute.canvas.width,salute.canvas.height);
 }
 const f=smooth(2.55,5.88,t);
 yaw+=(target-yaw)*.11;
 if(t>=next && !still){
   let right=number%2===0;
   let h=range(.16,.36),u=range(.155,.259);
   if(portrait){h=range(.16,.305);u=range(.14,.23)}
   fire((right?1-u:u)*W,h*H,t+.93,range(.128,.186)*Math.min(W,H),number);
   next=t+(number===0?.68:number===1?1.45:range(4.9,8.6));number++;
 }
 for(let g of [night,front]){g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W+1,H+1)}
 atmosphere(t,f);particles(t,yaw,S*D,Y*D,SY*D);
 front.translate(W*.5,Y);front.scale(S,SY);
 if(t>2.55){ribbons(t);twinkles(t,f);hang(t);crown(t)}
 shell.classList.toggle('ready',t>5.6);
 if(manual&&reduce.matches&&t>=10)manual=false;
}
function frame(now){draw(now);requestAnimationFrame(frame)}requestAnimationFrame(frame);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause=performance.now();else if(pause){start+=performance.now()-pause;pause=0}});
$('again').onclick=()=>{start=performance.now();bursts=[];number=0;next=5.25;manual=true;target=yaw=0;shell.classList.remove('ready')};
const full=$('full');full.hidden=!document.fullscreenEnabled;
full.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{full.hidden=true}};
document.addEventListener('fullscreenchange',()=>{const pressed=!!document.fullscreenElement;full.setAttribute('aria-pressed',pressed);full.setAttribute('aria-label',full.title=pressed?'退出全屏':'全屏')});
shell.addEventListener('pointerdown',e=>{if(!e.target.closest('button,nav')&&e.isPrimary)grab=[e.clientX,e.clientY,target]});
shell.addEventListener('pointermove',e=>{if(grab&&e.isPrimary)target=grab[2]+(e.clientX-grab[0])/W*5.5});
shell.addEventListener('pointercancel',()=>{grab=null});
addEventListener('pointerup',e=>{
 if(!grab||!e.isPrimary)return;
 if(Math.hypot(e.clientX-grab[0],e.clientY-grab[1])<7&&!reduce.matches&&!e.target.closest('button,nav'))fire(e.clientX,Math.min(e.clientY,H*.62),clock+.32,Math.min(W,H)*.15,Math.floor(rand()*3));
 grab=null;
});
})();

