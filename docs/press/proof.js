// The shader is confined to the plate. A failed shader leaves the source visible.
const root=document.documentElement;
const reading=root.dataset.view==='reader';
const stage=document.querySelector('.art');
const source=document.querySelector('#source');
const canvas=document.querySelector('#effect');
const play=document.querySelector('#play');
const prefersStill=matchMedia('(prefers-reduced-motion: reduce)');
const buttons=[...document.querySelectorAll('[data-mode]')];
const names=['newsprint','blueprint'];
const params=new URLSearchParams(location.search);
const glitch=document.querySelector('#glitch');
let split=params.get('glitch')!=='off';
let mode=0, frame=0, time=0, previous=0, playing=false, visible=true;
let pointer=[.63,.46], handle;
function pipeline() {
  const g=canvas.getContext('webgl2',{alpha:true,antialias:false,preserveDrawingBuffer:true});
  if(!g)return;
  const program=g.createProgram();
  function compile(type,code){
    const s=g.createShader(type);g.shaderSource(s,code);g.compileShader(s);
    if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s));
    g.attachShader(program,s);g.deleteShader(s)
  }
  compile(g.VERTEX_SHADER,`#version 300 es
  out vec2 uv;
  void main(){
    vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
    uv=vec2(p.x,1.-p.y);
    gl_Position=vec4(2.*p-1.,0.,1.);
  }`);
  compile(g.FRAGMENT_SHADER,`#version 300 es
  precision highp float;
  uniform sampler2D plate;
  uniform int edition;
  uniform bool split;
  uniform vec2 cursor;
  uniform float t;
  in vec2 uv;
  out vec4 col;
  float hash(vec2 p){
    vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));
    p3+=dot(p3,p3.yzx+33.33);
    return fract((p3.x+p3.y)*p3.z);
  }
  vec3 readInk(vec2 p){return texture(plate,clamp(p,.001,.999)).rgb;}
  void main(){
    vec2 p=uv;
    vec2 xy=p*vec2(900.,660.);
    vec3 paper=readInk(vec2(.002,.002));
    float grain=hash(floor(xy*1.6))-.5;
    vec3 c=readInk(p);
    // Offset a few scan lines in the image, independently of the page theme.
    float shift=0.;
    if(split){
      float key=hash(vec2(floor(xy.y/7.),1.));
      float phase=.64+.36*sin(t*2.8+key*20.);
      shift=step(.81,key)*sin(key*95.)*.077*phase;
      shift+=.008*sin(xy.y*.075+t*2.)*smoothstep(.6,.9,p.y);
      p.x+=shift;
    }
    if(edition==0){
      // A low tide moves through the comb of the engraved water.
      float water=smoothstep(.72,.89,p.y);
      p.x+=water*.012*sin(p.y*109.+t*2.+cos(p.x*20.+t));
      p.y+=water*.004*sin(24.*p.x+t*1.7);
      c=readInk(p);
      vec2 screen=mat2(.866,.5,-.5,.866)*xy/3.2;
      float d=length(fract(screen)-.5);
      float v=clamp(length(c-paper)*.72,0.,1.);
      float stamp=1.-smoothstep(.56*v,.56*v+.12,d);
      vec3 ink=mix(vec3(.045,.145,.126),vec3(.87,.23,.083),smoothstep(.22,.39,c.r-c.g));
      float field=.5+.5*cos(12.*p.y+3.*p.x-t*.9);
      c=mix(c,mix(paper,ink,stamp),(.20+.32*field)*smoothstep(.0,.25,v));
      c+=grain*.14*v;
    }else if(edition==1){
      // Optical loupe bends only print, never labels or data.
      vec2 ratio=vec2(900.,660.);
      vec2 z=(p-cursor)*ratio;
      float r=length(z)/136.;
      float mask=1.-smoothstep(.99,1.,r);
      vec2 q=p-(p-cursor)*(.33+.12*pow(min(1.,r),5.))*mask;
      vec2 fringe=.013*(p-cursor)*mask;
      c=vec3(readInk(q+fringe).r,readInk(q).g,readInk(q-fringe).b);
      c+=vec3(.02,.07,.095)*mask;
      float ring=1.-smoothstep(.003,.012,abs(r-1.));
      ring+=.6*(1.-smoothstep(.002,.008,abs(r-.959)));
      c=mix(c,vec3(1.,.78,.37),ring);
      if(max(abs(z.x),abs(z.y))<10. && min(abs(z.x),abs(z.y))<.8)c=vec3(1.,.78,.37);
      p=q;
    }
    if(split){
      float s=.0033+.38*abs(shift);
      vec3 l=readInk(p-vec2(s,.001)), h=readInk(p+vec2(s,.001));
      vec3 separated=vec3(l.r,c.g,h.b);
      c=mix(c,separated,.70+.30*smoothstep(.001,.024,abs(shift)));
      float amount=clamp(length(c-paper),0.,1.);
      float row=mod(floor(xy.y*1.5),4.);
      c+=amount*(grain*.13-.07*step(2.8,row));
      vec2 block=floor(xy/vec2(24.,3.));
      if(hash(block)>.978 && p.y>.24 && p.y<.89 && amount>.18)c=mix(c,vec3(.07,.87,.9),.88);
    }
    // Knock out unprinted paper so the background continues through the plate.
    float coverage=smoothstep(.001,.09,length(c-paper));
    col=vec4(c*coverage,coverage);
  }`);
  g.linkProgram(program);
  if(!g.getProgramParameter(program,g.LINK_STATUS))throw Error(g.getProgramInfoLog(program));
  g.useProgram(program);
  const u=name=>g.getUniformLocation(program,name);
  const clock=u('t'), point=u('cursor'), edition=u('edition'), separation=u('split');
  g.bindTexture(g.TEXTURE_2D,g.createTexture());
  for(let p of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,p,g.CLAMP_TO_EDGE);
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);
  return {
    upload(img){
      g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,img);
      g.uniform1i(edition,mode)
    },
    draw(){
      g.viewport(0,0,canvas.width,canvas.height);
      g.uniform1i(separation,split);
      g.uniform1f(clock,time);
      g.uniform2fv(point,pointer);
      g.drawArrays(g.TRIANGLES,0,3)
    }
  }
}
function resize(){
  const w=Math.min(1800,Math.round(stage.clientWidth*Math.max(1.5,devicePixelRatio)));
  if(w!==canvas.width){canvas.width=w;canvas.height=Math.round(w*660/900);handle?.draw()}
}
function schedule(){
  cancelAnimationFrame(frame);
  if(playing&&visible&&!document.hidden)frame=requestAnimationFrame(tick)
}
function tick(stamp){
  if(stamp-previous>=1000/30){
    time+=Math.min(.08,(stamp-previous)/1000);previous=stamp;
    if(mode===1)pointer=[.52+.21*Math.cos(time*.69),.50+.17*Math.sin(time*.97)];
    handle.draw()
  }
  schedule()
}
function setPlaying(value){
  playing=value && !!handle && !prefersStill.matches;
  play.hidden=!handle||prefersStill.matches;
  play.textContent=playing?'Pause motion':'Play motion';
  play.classList.toggle('running',playing);
  schedule()
}
function choose(i){
  mode=i; time=0; pointer=[.63,.46];
  root.dataset.theme=i===1?'dark':'light';
  root.dataset.proof=names[i];
  document.dispatchEvent(new Event("fc:theme"));
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  syncLinks();
  if(reading)return;
  const img=engrave(i);
  source.width=img.width;source.height=img.height;
  source.getContext('2d').drawImage(img,0,0);
  handle?.upload(img);resize();handle?.draw();
  source.hidden=!!handle;
  canvas.hidden=!handle;
  setPlaying(false);
  glitch.hidden=!handle;
  document.querySelector('#lens').hidden=i!==1||!handle;
}
function syncLinks(){
  const query='?proof='+names[mode]+'&glitch='+(split?'on':'off');
  document.querySelector('.return').href=query;
  document.querySelector('.jump').href=query+'&view=reader';
  glitch.setAttribute('aria-pressed',String(split));
  history.replaceState(null,'',query+(reading?'&view=reader':'')+location.hash)
}
buttons.forEach((b,i)=>b.onclick=()=>choose(i));
glitch.onclick=()=>{
  split=!split;
  syncLinks();
  handle.draw()
};
play.onclick=()=>setPlaying(!playing);
function move(x,y){
  pointer=[Math.max(.16,Math.min(.84,x)),Math.max(.21,Math.min(.79,y))];
  setPlaying(false);handle.draw()
}
stage.onpointerdown=e=>{
  if(handle&&mode===1){const box=stage.getBoundingClientRect();move((e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height)}
};
stage.onpointermove=e=>{if(e.buttons===1&&e.pointerType==='mouse'&&!prefersStill.matches)stage.onpointerdown(e)};
document.querySelector('#lens').onclick=()=>move(pointer[0]>.55?.34:pointer[0]<.42?.5:.71,pointer[0]>.55?.54:.49);
document.addEventListener('visibilitychange',schedule);
prefersStill.onchange=()=>setPlaying(false);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe(stage);
new ResizeObserver(resize).observe(stage);
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();handle=null;choose(mode)});
function init(i){
  try{if(!reading)handle=pipeline()}catch(e){console.warn(e)}
  choose(i)
}
canvas.addEventListener('webglcontextrestored',()=>init(mode));
init(Math.max(0,names.indexOf(params.get('proof'))));
