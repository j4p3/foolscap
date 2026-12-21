// Five-column type cut for short identifiers. Preserve the original text for
// selection, screen readers, forced colors and unsupported characters.
const glyphs = {
  A:'0e11111f111111', B:'1e11111e11111e', C:'0f10101010100f',
  D:'1e11111111111e', E:'1f10101e10101f', F:'1f10101e101010',
  G:'0f10101711110f', H:'1111111f111111', I:'1f04040404041f',
  J:'0702020212120c', K:'11121418141211', L:'1010101010101f',
  M:'111b1515111111', N:'11191915131311', O:'0e11111111110e',
  P:'1e11111e101010', Q:'0e11111115120d', R:'1e11111e141211',
  S:'0f10100e01011e', T:'1f040404040404', U:'1111111111110e',
  V:'11111111110a04', W:'1111111515150a', X:'11110a040a1111',
  Y:'11110a04040404', Z:'1f01020408101f',
  0:'0e11131519110e', 1:'040c040404040e', 2:'0e11010204081f',
  3:'1e01010e01011e', 4:'02060a121f0202', 5:'1f10101e01011e',
  6:'0708101e11110e', 7:'1f010204080808', 8:'0e11110e11110e',
  9:'0e11110f01021c', '.':'00000000000c0c', ' ':'00000000000000'
};
const svgNS='http://www.w3.org/2000/svg';
function matrixLabel(label){
  let dots='', x=0;
  for(const ch of label.textContent.trim().toUpperCase()){
    const rows=glyphs[ch]?.match(/../g);
    if(!rows)return;
    rows.forEach((bits,y)=>{
      for(let k=0;k<5;k++){
        if(parseInt(bits,16)&(16>>k))dots+='M'+(x+k*10)+' '+(y*10)+'h8v8h-8Z';
      }
    });
    x+=ch===' '?40:ch==='.'?36:65;
  }
  const svg=document.createElementNS(svgNS,'svg');
  svg.setAttribute('viewBox','0 0 '+(x-14)+' 68');
  svg.setAttribute('aria-hidden','true');
  const path=document.createElementNS(svgNS,'path');
  path.setAttribute('d',dots);
  svg.append(path);
  const text=document.createElement('span');
  text.textContent=label.textContent;
  label.replaceChildren(text,svg);
}
document.querySelectorAll('.matrix').forEach(matrixLabel);

// A small bundle of threads twisting around the horizontal rule. Relocate it
// only when all the threads coincide, so the straight line never jumps.
const turn=2*Math.PI;
const threadCount=8;
const samples=Array.from({length:65},(_,i)=>{
  const u=i/32-1;
  return {u,weight:Math.cos(u*Math.PI/2)**2};
});
function smoothStep(t){
  const x=Math.max(0,Math.min(1,t));
  return x*x*(3-2*x);
}

function createDivider(svg,index){
  svg.setAttribute('viewBox','0 -10 1000 20');
  svg.setAttribute('preserveAspectRatio','none');
  const threads=Array.from({length:threadCount},(_,i)=>{
    const path=document.createElementNS(svgNS,'path');
    if(i===2||i===6)path.classList.add('spot');
    svg.append(path);
    return path;
  });
  const period=28+Math.random()*6;
  let phase=.32+.24*Math.random();
  let location=Math.random();
  let radius;
  let abscissas;

  function locate(){
    // Keep the weave clear of the number and register mark on narrow screens.
    const center=radius+20+location*(960-2*radius);
    abscissas=samples.map(({u})=>'L'+(center+radius*u).toFixed(2)+' ');
  }

  function draw(){
    // Project a helix onto the page, opening each radius a little later.
    const rotation=turn*(phase*1.65+index*.3);
    threads.forEach((path,i)=>{
      const delay=.18*i/(threadCount-1);
      const t=phase-delay;
      const open=smoothStep(t/.28)*smoothStep((.8-t)/.28);
      let d='M0 0';
      if(open>0){
        const angle=rotation+turn*i/threadCount;
        samples.forEach(({u,weight},j)=>{
          const twist=angle+u*5.8;
          const depth=1+.12*Math.cos(twist);
          const y=7.4*open*weight*Math.sin(twist)*depth;
          d+=abscissas[j]+y.toFixed(2);
        });
      }
      path.setAttribute('d',d+'L1000 0');
    });
  }

  function resize(){
    const width=Math.max(1,svg.clientWidth);
    // Aim for 22% of the line, capped at 260px and 36% on small screens.
    const span=Math.min(260,Math.max(100,width*.22),width*.36);
    radius=500*span/width;
    locate();
    draw();
  }
  resize();
  new ResizeObserver(resize).observe(svg);
  return seconds=>{
    phase+=seconds/period;
    if(phase>=1){
      phase-=1;
      // Re-sample away from the previous position, including on short rules.
      location=(location+.24+.52*Math.random())%1;
      locate();
    }
    draw();
  };
}

const dividers=new Map();
const visibleRules=new Set();
let request=0, lastTick=0;
function stepRules(now){
  if(!lastTick)lastTick=now;
  const elapsed=now-lastTick;
  if(elapsed>=1000/20){
    for(const svg of visibleRules)dividers.get(svg)(Math.min(elapsed,150)/1000);
    lastTick=now;
  }
  request=requestAnimationFrame(stepRules);
}
function syncRules(){
  const run=visibleRules.size&&!document.hidden&&!document.documentElement.hasAttribute('data-still');
  if(run&&!request)request=requestAnimationFrame(stepRules);
  if(!run&&request){
    cancelAnimationFrame(request);
    lastTick=request=0;
  }
}
const ruleObserver=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
    if(isIntersecting)visibleRules.add(target);
    else visibleRules.delete(target);
  }
  syncRules();
});
document.querySelectorAll('.wave').forEach((svg,index)=>{
  dividers.set(svg,createDivider(svg,index));
  ruleObserver.observe(svg);
});
new MutationObserver(syncRules).observe(document.documentElement,{attributes:true,attributeFilter:['data-still']});
document.addEventListener('visibilitychange',syncRules);
