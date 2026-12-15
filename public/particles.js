'use strict';
// All geometry lives in a 1000-unit vertical stage. Each particle keeps its own
// azimuth, radial distribution, hue and pulse throughout the opening sequence.
window.makeConstellation = function makeConstellation(canvas, rand) {
  const tau = Math.PI * 2, sin = Math.sin, cos = Math.cos;
  const compact = Math.min(innerWidth, innerHeight) < 680;
  let gl = canvas.getContext('webgl', {alpha:false, antialias:false, depth:false, powerPreference:'low-power'});
  const count = gl ? (compact ? 40500 : 71000) : 16500;
  const data = new Float32Array(count*8);
  const normal = () => rand()+rand()+rand()-1.5;
  for(let i=0; i<count; i++) {
    const k=rand(), p=rand(), s=rand(), tint=rand(), seed=rand();
    let kind=0, h=Math.pow(p,.59), a=rand()*tau, r, size, light;
    if(k<.645) {
      // Wisps wrap around a dark, hollow core. Uneven whorls break up the cone.
      const wave=sin(h*54-a*3+sin(a*7+h*9)*.65);
      r=(rand()<.78 ? .83+.18*normal()+.078*wave : Math.sqrt(rand()))*(1+normal()*.047);
      h+=(normal()*.012+.013*sin(5*a+h*30))*h;
      size=1.08+s*s*1.36; light=.12+rand()**2*.78;
    } else if (k<.8) {
      kind=1; h=p; a=h*32.25+1.85;
      const thread=rand()<.48 ? 0 : (rand()<.5?-1:1);
      r=1.082+thread*.018+normal()*(s<.79?.018:.102);
      h+=thread*.0055+normal()*(s<.79?.004:.022);
      size=1.25+rand()**3*1.98; light=.47+rand()*.56;
    } else if (k<.966) {
      kind=2; const ring=rand();
      r=ring<.43 ? 318 : ring<.74?391:472;
      r+=normal()*(s>.78?76:6.3); size=1.14+rand()**2*1.24; light=.15+rand()**2*.7;
    } else {
      kind=3; r=.55+.51*rand(); size=1.5+rand()**3*4.3; light=.62+rand()*.59;
    }
    data.set([h,a,r,size,kind,light,tint,seed],8*i);
  }
  const vert=`
    precision highp float;
    attribute vec4 place, info;
    uniform vec4 screen;
    uniform float t, yaw, gain, sy;
    varying vec3 color;
    const float PI=3.14159265;
    mat2 spin(float a) { float c=cos(a),s=sin(a);return mat2(c,s,-s,c); }
    void main(){
      float h=place.x,a=place.y,r=place.z,sz=place.w;
      float kind=info.x, lum=info.y, hue=info.z, key=info.w;
      float tw=sin(t*(1.0+key*3.1)+hue*419.0);
      float life=0.5+0.5*tw;
      float v=0.0,z=0.0,x=0.0;
      vec3 pink=mix(vec3(1.,.125,.39),vec3(1.,.48,.71),hue);
      vec3 col=pink;
      if(kind==2.){
        float angle=a+t*(.065+.12*key)+yaw;
        float rad=r+3.3*sin(t*1.5+a*4.);
        z=rad*sin(angle); x=cos(angle)*rad;
        v=757.+z*.105+(h-.5)*(h>.78?17.:3.);
        col=mix(vec3(.57,.27,.54),vec3(1.,.65,.59),hue);
        lum*=(.62+.66*life)*(.80+.35*cos(3.*angle-2.1*t))*(1.0-(r-313.)/360.);
      }else{
        float ang=a+yaw+.136*t;
        float rad=(3.+294.*pow(max(h,.001),1.086))*r;
        if(kind==1.){
          ang=a-.066*t+yaw*.22;
          rad+=sin(ang*3.+t*2.)*(.8+2.*h);
          col=mix(vec3(1.,.50,.44),vec3(1.,.94,.8),hue);
          lum*=(.71+.28*tw)*(.13+.87*smoothstep(-.65,.46,sin(ang)));
          lum*=.61+2.4*pow(.5+.5*sin(a*1.35+t*2.5),10.);
        }else if(kind==3.){
          col=mix(vec3(1.,.38,.35),vec3(1.,.98,.86),smoothstep(.05,.82,hue));
          lum*=.29+.99*life*life;
        }else{
          lum*=(.43+.56*life)*(.85+.28*sin(ang));
          col=mix(col,vec3(1.,.87,.91),smoothstep(.86,1.,key));
        }
        z=sin(ang)*rad;x=cos(ang)*rad;
        v=128.+h*614.+z*.103+sin(3.*ang+2.*t)*h*(kind==1.?1.8:3.);
        if(kind==3.)lum*=.72+.28*sin(ang);
      }
      // A group of inclined orbits folds into a flat disk and then rises in a spiral.
      if(t<6.58){
        float group=floor(key*5.);
        float a0=6.2831853*hue+1.93*t+group*1.31;
        float fold=smoothstep(1.1,2.42,t);
        float radius=195.+group*12.+(h-.5)*(kind==1.?5.:24.);
        radius*=1.-.76*smoothstep(1.45,2.16,t);
        radius+=smoothstep(2.1,2.94,t)*(220.+key*145.+h*61.);
        vec3 orb=vec3(cos(a0)*radius,sin(a0)*radius,(info.y-.52)*8.);
        orb.yz=spin(mix(.84+.23*sin(group*1.2+t),1.43,fold))*orb.yz;
        orb.xy=spin((1.-fold)*(group*1.31+t*.74))*orb.xy;
        orb.y+=425.+fold*323.;
        float arrive=kind==2.?2.28:2.61+2.88*(1.-h)+.42*key;
        float f=smoothstep(arrive-.42,arrive+.62,t);
        vec3 finalPos=vec3(x,v,z);
        float sweep=sin(PI*f);
        finalPos.xz=spin((1.-f)*5.75)*finalPos.xz;
        vec3 pos=mix(orb,finalPos,f);
        pos.y-=sweep*(60.+73.*key);
        x=pos.x;v=pos.y;z=pos.z;
        float flare=exp(-14.*(t-2.18)*(t-2.18));
        lum=mix(lum*(kind==1.?1.3:.9)*(.45+life)+flare*.32,lum,f)+sweep*.31;
        col=mix(mix(vec3(1.,.48,.64),vec3(1.,.91,.67),key),col,f);
        sz=mix(sz*1.05,sz,f)+sweep*.6;
      }
      float perspective=1./(1.-z*.00031);
      x*=perspective;
      v+=(v-500.)*(perspective-1.)*.15;
      gl_Position=vec4(2.*x*screen.z/screen.x,1.-2.*(v*sy+screen.w)/screen.y,0.,1.);
      float width=sz*screen.z*perspective;
      gl_PointSize=max(1.,width);
      color=col*lum*min(1.,width*width+.13)*gain;
    }`;
  const frag=`precision mediump float;varying vec3 color;
    void main(){vec2 q=(gl_PointCoord-.5)*2.; float d=dot(q,q);
      gl_FragColor=vec4(color*(1.-smoothstep(.03,1.,d)),1.);}`;
  let pipeline, uniforms;
  function init(){
    function compile(type,source){
      const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh));
      gl.attachShader(pipeline,sh);gl.deleteShader(sh);
    }
    pipeline=gl.createProgram();compile(gl.VERTEX_SHADER,vert);compile(gl.FRAGMENT_SHADER,frag);
    gl.linkProgram(pipeline);
    if(!gl.getProgramParameter(pipeline,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pipeline));
    gl.useProgram(pipeline);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
    ['place','info'].forEach((name,i)=>{
      const loc=gl.getAttribLocation(pipeline,name);gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc,4,gl.FLOAT,false,32,i*16);
    });
    uniforms=['screen','t','yaw','gain','sy'].map(n=>gl.getUniformLocation(pipeline,n));
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.clearColor(0,0,0,1);
  }
  if(gl){
    try {init()} catch(err) {
      console.warn(err);const other=canvas.cloneNode();canvas.replaceWith(other);canvas=other;gl=null;
    }
  }
  if(gl){
    canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
    canvas.addEventListener('webglcontextrestored',init);
    return function draw(t,yaw,S,Y,SY){
      if(gl.isContextLost())return;
      gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform4f(uniforms[0],canvas.width,canvas.height,S,Y);
      gl.uniform1f(uniforms[1],t);gl.uniform1f(uniforms[2],yaw);
      gl.uniform1f(uniforms[3],compact?2.10:1.53);
      gl.uniform1f(uniforms[4],SY);
      gl.drawArrays(gl.POINTS,0,count);
    };
  }
  // Software renderer for older in-app browsers where WebGL is unavailable.
  const ctx=canvas.getContext('2d',{alpha:false});
  const tones=['#ff538b','#ff95be','#ffdfdd','#ffecd4'];
  return function draw(t,yaw,S,Y,SY){
    ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.fillStyle='#000';ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.globalCompositeOperation='lighter';
    for(let i=0;i<16500*8;i+=8){
      const h=data[i],q=data[i+1],k=data[i+4],seed=data[i+7],u=data[i+6];
      let a=q+(k===1?-.066:.136)*t+yaw*(k===1?.22:1),r=data[i+2];
      if(k!==2)r*=3+294*h**1.086;
      let x=cos(a)*r,y=(k===2?757:128+h*614)+sin(a)*r*.105;
      let l=data[i+5]*(.65+.35*sin(419*u+t*(1+seed*3)))*(k===2?.43:k===1?(.72+.54*sin(a)):1);
      if(t<6.58){
        const f=Math.max(0,Math.min(1,t-(k===2?1.86:2.19+2.88*(1-h)+.42*seed)));
        const fold=Math.min(1,Math.max(0,(t-1.1)/1.32)),g=Math.floor(seed*5);
        a=u*tau+t*1.93+g*1.31; r=(195+g*12+(h-.5)*23)*(1-.82*fold)+Math.min(1,Math.max(0,(t-2.1)/.84))*(220+seed*196);
        const b=(g*1.31+t*.74)*(1-fold),ox=cos(a)*r,oy=sin(a)*r*(.59-.46*fold);
        x=x*f+(ox*cos(b)-oy*sin(b))*(1-f);y=y*f+(425+323*fold+ox*sin(b)+oy*cos(b))*(1-f)-sin(Math.PI*f)*65;
      }
      ctx.globalAlpha=Math.min(1,l);ctx.fillStyle=tones[k===1||k===3?3:Math.floor(u*2.35)];
      const size=Math.max(.8,data[i+3]*S*.95);ctx.fillRect(canvas.width/2+x*S,Y+y*SY,size,size);
    }
  };
};
