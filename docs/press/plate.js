// Original liner engraving. Draw a high-density source once per edition.
// Coordinates are in plate units, independent of device pixel ratio.
function engrave(mode) {
  const blue = mode === 1;
  const paper = blue ? '#081720' : '#f6f0e1';
  const ink = blue ? '#a7e0fb' : '#152f2b';
  const light = blue ? '#102f46' : paper;
  const spot = blue ? '#60caff' : '#da542f';
  const canvas = document.createElement('canvas');
  canvas.width=2250; canvas.height=1650;
  const c=canvas.getContext('2d');
  c.scale(2.5,2.5);
  let seed=56;
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  function path(d,fill,stroke,width=1,opacity=1){
    c.globalAlpha=opacity;
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
    c.globalAlpha=1;
  }
  function line(x,y,u,v,w=1,col=ink,a=1){path('M'+x+' '+y+'L'+u+' '+v,null,col,w,a)}
  function rect(x,y,w,h,col,a=1){c.globalAlpha=a;c.fillStyle=col;c.fillRect(x,y,w,h);c.globalAlpha=1}
  function oval(x,y,rx,ry,f,s,w=1,a=1){
    const p=new Path2D();p.ellipse(x,y,rx,ry,0,0,Math.PI*2);path(p,f,s,w,a)
  }
  function plus(x,y,r){line(x-r,y,x+r,y,1);line(x,y-r,x,y+r,1)}
  rect(0,0,900,660,paper);
  // Engraved solar disc and navigational circle
  const cx=489, cy=312, rad=257;
  if(blue){
    for(let i=0;i<21;i++)line(30+i*42,33,30+i*42,606,.75,ink,.2);
    for(let i=0;i<14;i++)line(30,42+i*42,870,42+i*42,.75,ink,.2);
  }
  oval(cx,cy,rad,rad,blue?light:spot,blue?ink:null);
  if(blue){
    for(let i=1;i<9;i++)oval(cx,cy,rad*Math.sin(i*.17),rad,null,ink,.9,.58);
    for(let i=-8;i<=8;i++){
      let a=i*.175, r=rad*Math.cos(a);
      oval(cx,cy+rad*Math.sin(a),r,r*.075,null,ink,.95,.52)
    }
  }else{
    for(let i=0;i<127;i++){
      let dy=i*4-253, half=Math.sqrt(rad*rad-dy*dy);
      line(cx-half,cy+dy,cx+half,cy+dy,.5+1.4*(i/126)**2,paper,.37);
    }
  }
  oval(cx,cy,rad+15,rad+15,null,ink,.9,.72);
  for(let i=0;i<360;i++){
    let a=i*Math.PI/180, r=rad+15,q=r+(i%30===0?16:i%5===0?8:3);
    line(cx+Math.cos(a)*r,cy+Math.sin(a)*r,cx+Math.cos(a)*q,cy+Math.sin(a)*q,i%5? .72:1.4,ink,.82);
  }
  line(489,10,489,582,.8,ink,.75);
  line(52,312,851,312,.85,ink,.72);
  for(const [x,y] of [[52,312],[851,312],[489,25],[785,93],[105,93]])plus(x,y,8)
  c.setLineDash([5,6]);
  path('M55 445 Q308 -33 824 182',null,ink,1.35);
  line(90,444,815,180,.9);c.setLineDash([]);
  oval(815,180,6,6,paper,ink,2);oval(815,180,2,2,ink);
  // Smoke in tapering ribbons
  for(const [x,y,size] of [[354,244,.62],[493,189,1]]){
    for(let j=0;j<155;j++){
      let k=rand(),w=(x-15)*rand(),h=k*size*75;
      let xx=x-w;
      let yy=y-10-h*(1-Math.exp(-w/60))-w*.073+8*Math.sin(w*.033+k*2);
      line(xx,yy,Math.min(x+15,xx+rand()*91),yy+rand()*3,.55+rand()*2.8,ink,rand()*.5*(1-w/x));
    }
  }
  // Sea, lighter than the cut of the hull
  for(let i=0;i<980;i++){
    let y=436+rand()**1.6*181, x=44+rand()*815;
    let b=(y-436)/181;
    let w=(1-b)*rand()*100+rand()*24;
    if(y>570 && rand()>.46)continue;
    line(x-w/2,y,x+w/2,y-(rand()-.55)*4,.5+rand()*2.2,ink,(1-b)*.7+.15)
  }
  line(22,437,878,437,1.6)
  // Rigging, masts and radio wires
  function mast(x,y,h,w){
    line(x,y,x+13,y+h,w);
    for(let j=0;j<4;j++){
      let a=y+19+j*13,b=x+(a-y)/h*13;
      line(b-9-j*3,a,b+9+j*3,a,1.7);
    }
    line(x,y+5,x-93,y+h,.95);line(x,y+7,x+106,y+h,.9);
    line(x+2,y+25,x-32,y+h,1.1);line(x+2,y+25,x+58,y+h,.85);
    oval(x,y,w*.68,w*.68,ink)
  }
  mast(214,232,179,3);mast(611,92,228,4);
  for(let i=0;i<3;i++)path('M214 '+(240+i*8)+' Q392 '+(205+i*16)+' 611 '+(100+i*8),null,ink,.93)
  path('M612 102l-59 10 59 3Z',blue?ink:light,ink,1.5);
  line(613,99,784,317,1.3);line(613,102,731,326,1);
  // Raked funnels
  function funnel(x,y,w,h){
    c.save();c.translate(x,y);c.transform(1,-.22,.17,1,0,0);
    rect(0,0,w,h,ink);rect(2,h*.23,w-4,h*.77,blue?paper:spot);
    rect(w*.64,0,w*.36,h,ink,.68);
    for(let i=0;i<w;i+=2.3)line(i,0,i,h,.45+i/w,ink,.78);
    for(let i=0;i<4;i++)line(0,h*(.2+.18*i),w,h*(.2+.18*i),1.05,light,.85);
    rect(w*.17,3,2,h,light,.85);
    oval(w/2,0,w/2,4,ink,ink);oval(w/2,2,w/2,3,null,light,1);
    for(let i=0;i<4;i++)line(5+i*4,2,5+i*4,-6,1.4)
    c.restore();
  }
  funnel(317,253,60,128);funnel(449,198,83,160);
  // Decks in forced perspective
  function deck(x,y,end,slope,h,n){
    let y2=y-(end-x)*slope;
    path('M'+x+' '+y+' L'+end+' '+y2+'l30 13v'+h+'L'+x+' '+(y+h*.52)+'Z',light,ink,2)
    line(x,y+4,end,y2+4,4);
    for(let i=0;i<n;i++){
      let s=(i/n)**1.12,xx=x+(end-x)*s, yy=y-(xx-x)*slope;
      rect(xx,yy+6,((end-x)/n)*.58,4+s*(h*.48),ink)
      if(i%4===0)line(xx,yy,xx,yy-7,1.15);
    }
    line(x,y-7,end,y2-7,.92);
    path('M'+end+' '+y2+'l30 13v'+h+'l-30 -10Z',ink,ink)
    for(let i=1;i<5;i++)line(end+6*i,y2+4+i*2.5,end+6*i,y2+4+i*2.5+h*.36,2,light)
  }
  deck(267,352,576,.277,42,34);deck(194,392,647,.263,39,52);
  deck(135,421,663,.238,34,70);deck(108,439,681,.215,33,77);
  for(let i=0;i<10;i++){
    let x=228+i*36, y=378-(x-228)*.26;
    path('M'+x+' '+y+'l30 -7q-2 17 -24 16Z',light,ink,2.4);
    line(x,y,x-3,y-15,1.5);line(x+30,y-7,x+26,y-21,1.5)
  }
  // Bow, strakes, rows of portholes
  const hull='M71 443 Q461 409 807 279 Q777 396 737 526 Q556 575 135 491 Q102 485 71 443Z';
  path(hull,ink,ink,3);
  c.save();c.clip(new Path2D(hull));
  for(let i=0;i<76;i++){
    let off=i*3.4;
    path('M56 '+(441+off*.31)+' Q461 '+(406+off*.62)+' 831 '+(275+off),null,light,i%8===0?1.35:.75,i%8===0?.62:.28)
  }
  for(let i=0;i<4;i++){
    for(let j=0;j<62;j++){
      let s=(j/62)**1.38,x=109+s*603;
      let y=451-57*s-63*s*s+i*(7+16*s);
      if(i===3 && j%5<3)continue;
      oval(x,y,1.1+1.75*s,1+2.8*s,light)
    }
  }
  path('M89 482 Q473 550 786 484L800 581H100Z',blue?light:spot,light,2);
  path('M741 293 Q708 412 723 538L815 537V264Z',light,null,0,.15);
  for(let i=0;i<50;i++)line(753+i*1.8,299,703+i*1.8,539,.88,light,.52)
  path('M771 279 Q724 413 729 541',null,light,2);
  c.restore();
  path('M71 443 Q461 409 807 279',null,light,3.5);
  for(let i=0;i<71;i++){
    let u=i/70, x=71+780*u-44*u*u,y=443-68*u-96*u*u;
    line(x,y-2,x,y-10-u*7,1.45)
  }
  path('M71 433 Q461 395 807 262',null,ink,1.5)
  line(803,280,803,221,2.3);line(804,225,728,301,1)
  oval(748,350,10,13,light);oval(749,351,7,10,ink);
  line(747,362,737,388,2,light);path('M726 371 Q729 401 753 378',null,light,2.4);
  // Stippled bow wave, broken reflection and engraved whitecaps
  for(let j=0;j<2100;j++){
    let t=rand(),x=735-t*621, y=539-47*t*t+rand()*(62-45*t);
    let d=rand()*26+2;
    line(x,y,x+d,y+(rand()-.4)*5,.6+rand()*3,rand()>.33?ink:paper,.85)
  }
  for(let i=0;i<900;i++){
    let t=rand(),x=764-t*380, y=540-55*Math.exp(-t*6)*rand()+rand()*8;
    line(x,y,x+rand()*23,y-rand()*6,rand()*3+.4,light)
  }
  for(let i=0;i<420;i++){
    let x=675+rand()*160, y=489+rand()*68;
    oval(x,y,rand()*2.1,rand()*1.6,rand()>.2?light:ink)
  }
  return canvas;
}
