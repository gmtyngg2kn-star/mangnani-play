// The ruined temple. Every area is drawn anew: big yards on a grid, joined by paved lanes, nothing to load in between.
// makeFloor(f, seed) returns pure data (where one can walk, what stands where), so it can be tested without drawing.
const DGN=(()=>{
const CW=740,CH=570,MX=150,MT=240,MB=190,KD=.62,C=MC,FC=24;
const MAIN=[['start','fight','fight','lock','exit'],['start','fight','lock','elite','fight','exit'],['start','lock','fight','elite','lock','exit']];
const SIDE=[['shrine','chest'],['shrine','chest'],['shrine','chest','chest']];
const SIZE={start:[400,290],fight:[590,400],lock:[540,370],elite:[600,410],exit:[600,400],shrine:[330,260],chest:[310,250],boss:[930,560]};
const LOOK=[{tint:[1,1,1],amb:[0,0,0]},{tint:[.90,1.05,.98],amb:[.002,.012,.012]},{tint:[1.10,.95,.90],amb:[.018,.005,.004]},{tint:[1.04,1,1.02],amb:[.010,.010,.018]}];
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// each area has its own kind of yard: woods and lamps outside, broken halls at the gate, pagodas deep inside
const THEME=[['tree','bare','lamps','ruin'],['ruin','buddha','bell','lotus'],['pagodas','round','bell','buddha','lotus']],ELITE=[['bare'],['ruin','lamps'],['round','lamps']];
const DIR=[[0,-1,'N','S'],[1,0,'E','W'],[0,1,'S','N'],[-1,0,'W','E']];
// which yard goes in which grid cell
function plan(f,R){const main=MAIN[f],side=SIDE[f],pick=a=>a[R()*a.length|0];
 for(let q=0;q<4000;q++){const at=new Map,key=(i,j)=>i+','+j,rooms=[],links=[];const put=(k,i,j,m)=>{const r={k,i,j,main:m,doors:[]};rooms.push(r);at.set(key(i,j),r);return r};
  let i=R()*4|0,j=2,ok=1;put('start',i,j,0);
  for(let n=1;n<main.length&&ok;n++){const D=DIR.filter(d=>i+d[0]>=0&&i+d[0]<4&&j+d[1]>=0&&j+d[1]<3&&!at.has(key(i+d[0],j+d[1]))&&!(main[n]==='exit'&&d[1]===1));if(!D.length){ok=0;break}const d=pick(D);i+=d[0];j+=d[1];const r=put(main[n],i,j,n);links.push([rooms[n-1],r,d])}
  if(!ok)continue;const ex=rooms[main.length-1];if(at.has(key(ex.i,ex.j-1)))continue; // the hall behind the gatekeeper needs the space above
  for(const k of side){const L=[];for(const r of rooms)if(r.main>0&&r!==ex)for(const d of DIR){const a=r.i+d[0],b=r.j+d[1];if(a<0||a>3||b<0||b>2||at.has(key(a,b))||a===ex.i&&b===ex.j-1)continue;if(rooms.some(s=>s.main<0&&links.some(l=>l[0]===r&&l[1]===s)))continue;L.push([r,d])}if(!L.length){ok=0;break}const[r,d]=pick(L);links.push([r,put(k,r.i+d[0],r.j+d[1],-1),d])}
  if(!ok)continue;const i0=Math.min(...rooms.map(r=>r.i)),i1=Math.max(...rooms.map(r=>r.i)),j0=Math.min(...rooms.map(r=>r.j)),j1=Math.max(...rooms.map(r=>r.j));if(i1===i0)continue;for(const r of rooms){r.i-=i0;r.j-=j0}
  return{rooms,links,cols:i1-i0+1,rows:j1-j0+1}}
 throw Error('no plan')}
function makeFloor(f,seed){const R=rng(seed),rr=(a,b)=>a+R()*(b-a),L={f,seed,props:[],solid:[],fire:[],hard:[],lanes:[],look:LOOK[f]};let P;
 if(f<3)P=plan(f,R);else{const a={k:'start',i:0,j:1,main:0,doors:[]},b={k:'boss',i:0,j:0,main:1,doors:[]};P={rooms:[a,b],links:[[a,b,DIR[0]]],cols:1,rows:2}}
 L.rooms=P.rooms;L.w=f<3?MX*2+CW*P.cols:1360;L.h=f<3?MT+MB+CH*P.rows:1345;
 for(const r of P.rooms){const[a,b]=SIZE[r.k],big=a>500&&f<3,w=a+(big?rr(-40,36):0),h=b+(big?rr(-34,28):0);r.cx=f<3?MX+CW*(r.i+.5)+rr(-22,22):680;r.cy=f<3?MT+CH*(r.j+.5)+rr(-16,16):r.j?1020:530;r.x0=r.cx-w/2;r.x1=r.cx+w/2;r.y0=r.cy-h/2;r.y1=r.cy+h/2;r.big=a>500;r.cuts=[];r.id=L.rooms.indexOf(r)}
 for(const[a,b,d]of P.links){const ver=d[0]===0,hw=52;let s,q;
  if(ver){const lo=Math.max(a.x0,b.x0)+hw+26,hi=Math.min(a.x1,b.x1)-hw-26;s=Math.min(hi,Math.max(lo,(a.cx+b.cx)/2+(f<3?rr(-50,50):0)));const[t,u]=d[1]<0?[b.y1,a.y0]:[a.y1,b.y0];q=[s-hw,t-C,s+hw,u+C]}
  else{const lo=Math.max(a.y0,b.y0)+hw+20,hi=Math.min(a.y1,b.y1)-hw-20;s=Math.min(hi,Math.max(lo,(a.cy+b.cy)/2+rr(-40,40)));const[t,u]=d[0]>0?[a.x1,b.x0]:[b.x1,a.x0];q=[t-C,s-hw,u+C,s+hw]}
  const lane={q,ver,a,b,main:b.main>=0};L.lanes.push(lane);for(const[r,sd,o]of[[a,d[2],b],[b,d[3],a]])r.doors.push({sd,s,hw,to:o,x:sd==='E'?r.x1:sd==='W'?r.x0:s,y:sd==='S'?r.y1:sd==='N'?r.y0:s})}
 // uneven corners so that yards are not plain boxes
 for(const r of L.rooms)if(r.big&&f<3)for(const[u,v]of[[0,0],[1,0],[0,1],[1,1]]){if(R()<.42)continue;const w=rr(50,118),h=rr(32,66),q=[u?r.x1-w:r.x0,v?r.y1-h:r.y0,u?r.x1:r.x0+w,v?r.y1:r.y0+h];if(r.k==='exit'&&!v)continue;if(r.doors.some(d=>d.x>q[0]-d.hw-24&&d.x<q[2]+d.hw+24&&d.y>q[1]-d.hw-20&&d.y<q[3]+d.hw+20))continue;r.cuts.push(q)}
 // where one can walk
 const gw=L.gw=Math.ceil(L.w/C),gh=L.gh=Math.ceil(L.h/C),wk=L.wk=new Uint8Array(gw*gh),fill=(q,v)=>{const i0=Math.max(0,Math.round(q[0]/C)),i1=Math.min(gw,Math.round(q[2]/C)),j0=Math.max(0,Math.round(q[1]/C)),j1=Math.min(gh,Math.round(q[3]/C));for(let j=j0;j<j1;j++)wk.fill(v,j*gw+i0,j*gw+i1)};
 for(const r of L.rooms)fill([r.x0,r.y0,r.x1,r.y1],1);for(const r of L.rooms)for(const q of r.cuts)fill(q,0);for(const l of L.lanes)fill(l.q,1);const open=Uint8Array.from(wk);
 const W=(i,j)=>i>=0&&j>=0&&i<gw&&j<gh&&open[j*gw+i];
 dress(L,R,rr,W);for(const q of L.hard)fill(q,0);clutter(L,rng(seed^0x51f3));
 L.map=paint(L,R,open);
 // coarse grid for finding the way
 const fw=L.fw=Math.ceil(L.w/FC),fh=L.fh=Math.ceil(L.h/FC);L.stone=new Uint8Array(fw*fh);for(let j=0;j<fh;j++)for(let i=0;i<fw;i++){const x=(i+.5)*FC,y=(j+.5)*FC;for(const p of L.solid)if(Math.hypot(x-p[1],(y-p[2])/KD)<p[3]+13){L.stone[j*fw+i]=1;break}}
 L.free=new Uint8Array(fw*fh);refresh(L);return L}
function refresh(L){const{gw,gh,wk,fw,fh}=L;for(let j=0;j<fh;j++)for(let i=0;i<fw;i++){let n=0;for(let b=0;b<3;b++)for(let a=0;a<3;a++){const x=i*3+a,y=j*3+b;if(x<gw&&y<gh&&wk[y*gw+x])n++}L.free[j*fw+i]=n>7&&!L.stone[j*fw+i]?1:0}}
// things that break: heaps along the edges, and powder jars out in the open where a fight will be. Own dice, so yards stay as they were.
function clutter(L,R){const B=L.br=[],rr=(a,b)=>a+R()*(b-a),far=(x,y,m)=>!B.some(b=>Math.hypot(b.x-x,(b.y-y)/KD)<m),
  fits=(r,x,y,g=19)=>x>r.x0+16&&x<r.x1-16&&y>r.y0+14&&y<r.y1-14&&ok(L,x,y,15)&&!r.cuts.some(q=>x>q[0]-12&&x<q[2]+12&&y>q[1]-10&&y<q[3]+10)&&!r.doors.some(d=>Math.hypot(d.x-x,(d.y-y)/KD)<d.hw+42)&&!L.solid.some(p=>Math.hypot(p[1]-x,(p[2]-y)/KD)<p[3]+17)&&(!r.sx||Math.hypot(r.sx-x,(r.sy-y)/KD)>78)&&far(x,y,g);
  for(const r of L.rooms){const n={start:1,fight:4,lock:3,elite:3,exit:2,shrine:1,chest:2,boss:3}[r.k]||0;
   for(let i=0;i<n;i++)for(let t=0;t<24;t++){const e=R()*4|0,u=rr(.08,.92),x=e<2?r.x0+u*(r.x1-r.x0):e===2?r.x0+30:r.x1-30,y=e===0?r.y0+26:e===1?r.y1-24:r.y0+u*(r.y1-r.y0);if(!fits(r,x,y,90))continue;const main=pickK(R),m=2+R()*4|0;B.push({k:main,x,y});for(let q=0,c=1;q<18&&c<m;q++){const a=rr(0,6.28),d=rr(23,46),X=x+Math.cos(a)*d,Y=y+Math.sin(a)*d*KD;if(fits(r,X,Y)){B.push({k:R()<.68?main:pickK(R),x:X,y:Y});c++}}break}
   if(/fight|lock|elite|exit/.test(r.k))for(let i=0,m=1+(R()<.5?1:0);i<m;i++)for(let t=0;t<20;t++){const x=rr(r.x0+70,r.x1-70),y=rr(r.y0+60,r.y1-50);if(fits(r,x,y,120)){B.push({k:'powder',x,y});break}}}}
const pickK=R=>{const x=R();return x<.42?'pot':x<.72?'crate':'straw'};
// buildings, lamps, trees
function dress(L,R,rr,W){const{props,solid,fire,rooms,w,h}=L,pick=a=>a[R()*a.length|0];
 const put=(n,x,y,r=0)=>{const p=[n,x,y,r];props.push(p);if(r)solid.push(p);return p};
 const clear=(r,x,y,m=92)=>!r.doors.some(d=>Math.hypot(d.x-x,(d.y-y)/KD)<m+d.hw*.4)&&!r.cuts.some(q=>x>q[0]-26&&x<q[2]+26&&y>q[1]-16&&y<q[3]+26);
 const lamp=(r,x,y)=>{if(clear(r,x,y,60)){put('p_lantern',x,y,11);fire.push([x,y,34,150,1.5])}},braz=(r,x,y)=>{if(clear(r,x,y,60)){put('p_brazier',x,y,10);fire.push([x,y,20,165,1.8])}};
 const thing=(r,n,x,y,q)=>{if(clear(r,x,y)){put(n,x,y,q);return 1}return 0};
 const hall=r=>{const y=r.y0-50;put('p_hall',r.cx,y);r.hall=[r.cx-176,r.cx+176];fire.push([r.cx-80,r.y0-18,22,120,.8,1],[r.cx+80,r.y0-18,22,120,.8,1])};
 // set pieces: what each yard is known by
 const SET={
  pagodas:r=>{for(const s of[-1,1]){thing(r,'p_pagoda',r.cx+s*rr(118,140),r.cy-r.hh*.28,27);lamp(r,r.cx+s*52,r.cy-r.hh*.42);braz(r,r.cx+s*r.hw*.78,r.cy+r.hh*.55)}},
  round:r=>{thing(r,'p_pagoda',r.cx,r.cy-10,27);for(let i=0;i<5;i++){const a=i/5*6.283+.3;(i%2?lamp:braz)(r,r.cx+Math.cos(a)*r.hw*.62,r.cy+Math.sin(a)*r.hh*.62)}},
  ruin:r=>{for(let i=-1.5;i<2;i++)for(const s of[-1,1]){const x=r.cx+i*r.hw*.42,y=r.cy+s*r.hh*.42;if(R()<.78)thing(r,'p_pillar',x,y,13);else thing(r,'p_rubble',x,y,14)}braz(r,r.cx+rr(-30,30),r.cy-r.hh*.1);lamp(r,r.cx-r.hw*.84,r.cy);lamp(r,r.cx+r.hw*.84,r.cy)},
  buddha:r=>{const x=r.cx+rr(-60,60),y=r.y0+58;if(thing(r,'p_buddha',x,y,25)){lamp(r,x-56,y+14);lamp(r,x+56,y+14)}thing(r,'p_bhead',r.cx+rr(.3,.6)*r.hw,r.cy+r.hh*.4,13);thing(r,'p_rubble',r.cx-r.hw*.55,r.cy+r.hh*.3,14);braz(r,r.cx-r.hw*.7,r.cy-r.hh*.3);braz(r,r.cx+r.hw*.75,r.cy-r.hh*.2)},
  bell:r=>{const s=R()<.5?-1:1,x=r.cx+s*r.hw*.45,y=r.cy-r.hh*.35;if(clear(r,x,y,130)){put('p_bell',x,y);L.hard.push([x-48,y-24,x+48,y+24]);fire.push([x-s*92,y+34,20,150,1.6]);put("p_brazier",x-s*92,y+34,10)}lamp(r,r.cx-s*r.hw*.6,r.cy-r.hh*.5);lamp(r,r.cx-s*r.hw*.6,r.cy+r.hh*.45);thing(r,'p_jang',r.cx+s*r.hw*.8,r.cy+r.hh*.6,8)},
  tree:r=>{thing(r,'p_tree1',r.cx+rr(-26,26),r.cy-r.hh*.12,15);for(const s of[-1,1]){thing(r,'p_jang',r.cx+s*r.hw*.7,r.cy-r.hh*.5,8);braz(r,r.cx+s*r.hw*.6,r.cy+r.hh*.35)}lamp(r,r.cx+60,r.cy-r.hh*.2)},
  lamps:r=>{for(let i=-1;i<2;i++)for(const s of[-1,1])lamp(r,r.cx+i*r.hw*.6,r.cy+s*r.hh*.52);thing(r,'p_censer',r.cx,r.cy-6,18)},
  lotus:r=>{for(const s of[-1,1]){const y=r.cy+s*r.hh*.36-10;if(clear(r,r.cx-62,y)&&clear(r,r.cx+62,y)){put('p_lotus',r.cx,y);solid.push(['',r.cx-62,y,4],['',r.cx+62,y,4]);fire.push([r.cx-30,y+6,42,130,1.1,1],[r.cx+32,y+6,42,130,1,1])}}braz(r,r.cx-r.hw*.75,r.cy);braz(r,r.cx+r.hw*.75,r.cy)},
  bare:r=>{for(const[a,b]of[[-.75,-.6],[.75,-.6],[-.75,.65],[.75,.65]])braz(r,r.cx+a*r.hw,r.cy+b*r.hh);thing(r,'p_rubble',r.cx+rr(-.5,.5)*r.hw,r.cy+rr(-.3,.3)*r.hh,14)}};
 const bag=[];const next=()=>{if(!bag.length)bag.push(...(THEME[L.f]||Object.keys(SET)).slice().sort(()=>R()-.5));return bag.pop()};
 for(const r of rooms){r.hw=(r.x1-r.x0)/2;r.hh=(r.y1-r.y0)/2;
  if(r.k==='start'){braz(r,r.cx-r.hw*.7,r.cy-r.hh*.5);braz(r,r.cx+r.hw*.7,r.cy-r.hh*.5);if(L.f<3){thing(r,'p_jang',r.cx-r.hw*.75,r.cy+r.hh*.4,8);thing(r,'p_jang',r.cx+r.hw*.75,r.cy+r.hh*.4,8)}r.set='start'}
  else if(r.k==='shrine'){r.sx=r.cx;r.sy=r.y0+62;let d=0;if(r.doors[0].sd==='N'){r.sy=r.cy+10}put('p_shrine',r.sx,r.sy);L.hard.push([r.sx-26,r.sy-14,r.sx+26,r.sy+13]);fire.push([r.sx,r.sy+22,24,150,1.5,1]);for(const s of[-1,1]){thing(r,'p_jang',r.cx+s*r.hw*.7,r.sy+20,8);lamp(r,r.cx+s*r.hw*.62,r.cy+r.hh*.5)}r.set='shrine'}
  else if(r.k==='chest'){r.sx=r.cx;r.sy=r.cy-6;r.chest=put('p_chest0',r.sx,r.sy,17);fire.push([r.sx,r.sy+20,22,110,.9,1]);thing(r,'p_rubble',r.cx-r.hw*.6,r.cy+r.hh*.4,14);thing(r,'p_tree0',r.cx+r.hw*.72,r.cy-r.hh*.5,14);braz(r,r.cx-r.hw*.66,r.cy-r.hh*.5);r.set='chest'}
  else if(r.k==='boss'){hall(r);thing(r,'p_censer',r.cx,r.y0+54,18);for(const s of[-1,1]){thing(r,'p_buddha',r.cx+s*230,r.y0+44,25);const x=r.cx+s*r.hw*.82,y=r.y0+66;put('p_bell',x,y);L.hard.push([x-48,y-24,x+48,y+24]);for(const b of[-.1,.72]){braz(r,r.cx+s*r.hw*.88,r.cy+b*r.hh)}lamp(r,r.cx+s*120,r.y0+34);put('p_lotus',r.cx+s*250,r.cy+r.hh*.80);solid.push(['',r.cx+s*250-62,r.cy+r.hh*.80,4],['',r.cx+s*250+62,r.cy+r.hh*.80,4]);fire.push([r.cx+s*250,r.cy+r.hh*.80+6,42,150,1.2,1])}r.set='boss'}
  else if(r.k==='exit'){hall(r);for(const s of[-1,1]){lamp(r,r.cx+s*76,r.y0+40);braz(r,r.cx+s*r.hw*.8,r.cy+r.hh*.45);thing(r,'p_pagoda',r.cx+s*r.hw*.66,r.cy-r.hh*.38,27)}r.set='exit'}
  else{r.set=r.k==='elite'?pick(ELITE[L.f]||['bare']):next();SET[r.set](r)}}
 // gates over lanes that lead north
 for(const l of L.lanes)if(l.ver){const x=(l.q[0]+l.q[2])/2,y=l.q[3]-22;put('p_sangate',x,y)} // its posts stand on the edge of the lane
 // walls follow whatever edge there is
 const{gw,gh}=L,wall=(x,y)=>{if(R()<.07){put('p_rubble',x-20,y+3);put('p_tree3',x+14,y-20);return}put(R()<.5?'p_wall0':'p_wall1',x,y)};
 for(let j=1;j<gh;j++)for(let i=0,s=-1;i<=gw;i++){const e=W(i,j)&&!W(i,j-1);if(e&&s<0)s=i;if(!e&&s>=0){let a=s*C,b=i*C;const y=j*C-17;const H=rooms.find(r=>r.hall&&Math.abs(r.y0-j*C)<C&&a<r.cx&&b>r.cx);const seg=(a,b)=>{const l=b-a;if(l<36)return;if(l<78){put(R()<.5?'p_rubble':'p_jang',(a+b)/2,y+4);return}const n=Math.max(1,Math.round(l/107));for(let k=0;k<n;k++)wall(a+(k+.5)*l/n,y)};if(H){seg(a,H.hall[0]);seg(H.hall[1],b)}else seg(a,b);s=-1}}
 for(const sd of[-1,1])for(let i=1;i<gw-1;i++)for(let j=0,s=-1;j<=gh;j++){const e=W(i,j)&&!W(i+sd,j);if(e&&s<0)s=j;if(!e&&s>=0){const a=s*C-10,b=j*C+4,l=b-a,x=(i+(sd>0?1:0))*C+sd*15;if(l>44){const n=Math.max(1,Math.round(l/63));for(let k=0;k<n;k++)if(R()<.06)put('p_rubble',x,a+(k+.5)*l/n);else put('p_wallv',x,a+(k+.5)*l/n)}s=-1}}
 // the near side stays low so nothing hides the fight
 for(let j=0;j<gh-1;j++)for(let i=0,s=-1;i<=gw;i++){const e=W(i,j)&&!W(i,j+1);if(e&&s<0)s=i;if(!e&&s>=0){for(let x=s*C+rr(34,80);x<i*C-34;x+=rr(100,190)){const q=R();put(q<.55?'p_fence0':q<.85?'p_rubble':'p_jang',x,(j+1)*C+(q<.55?13:16))}s=-1}}
 // woods all around
 const near=(x,y,ax,up,dn)=>{for(let v=-up;v<=dn;v+=C*2)for(let u=-ax;u<=ax;u+=C*2)if(W((x+u)/C|0,(y+v)/C|0))return 1;return 0};
 for(let y=60;y<h+40;y+=66)for(let x=-10;x<w+40;x+=92){const a=x+rr(-34,34),b=y+rr(-24,24);if(near(a,b,62,118,40))continue;if(R()<.82){const q=R();put(q<.44?'p_tree2':q<.74?'p_tree3':q<.88?'p_tree0':'p_tree1',a,b)}}
}
// the map the ground shader reads
function paint(L,R,open){const{gw,gh,rooms,lanes}=L,n=gw*gh,G=new Float32Array(n),A=new Float32Array(n),I=Float32Array.from(open);
 const box=(a,x0,y0,x1,y1,v)=>{for(let j=Math.max(0,y0/C|0);j<Math.min(gh,y1/C);j++)for(let i=Math.max(0,x0/C|0);i<Math.min(gw,x1/C);i++)a[j*gw+i]=Math.max(a[j*gw+i],v)};
 for(const r of rooms){const dirt=['tree','chest','shrine','bare'].includes(r.set);if(!dirt)box(G,r.x0+22,r.y0-10,r.x1-22,r.y1-20,.92);else if(r.set==='bare')box(G,r.cx-r.hw*.5,r.cy-r.hh*.5,r.cx+r.hw*.5,r.cy+r.hh*.5,.8);
  for(const d of r.doors){const a=d.hw*.62;if(d.sd==='N'||d.sd==='S'){box(G,d.s-a,Math.min(d.y,r.cy),d.s+a,Math.max(d.y,r.cy),1);box(G,Math.min(d.s,r.cx)-a,r.cy-a*.7,Math.max(d.s,r.cx)+a,r.cy+a*.7,1)}else{box(G,Math.min(d.x,r.cx),d.s-a*.7,Math.max(d.x,r.cx),d.s+a*.7,1);box(G,r.cx-a,Math.min(d.s,r.cy),r.cx+a,Math.max(d.s,r.cy),1)}}if(r.set==='shrine')box(G,r.sx-60,r.sy-30,r.sx+60,r.sy+50,1)}
 for(const l of lanes){const[a,b,c,d]=l.q,m=l.ver?(c-a)*.19:0,k=l.ver?0:(d-b)*.22;box(G,a+m,b+k,c-m,d-k,l.main?1:.62);box(A,a,b,c,d,1)}
 const blur=(a,r)=>{const t=new Float32Array(n);for(let j=0;j<gh;j++){let s=0;for(let i=-r;i<gw;i++){if(i+r<gw)s+=a[j*gw+i+r];if(i-r-1>=0)s-=a[j*gw+i-r-1];if(i>=0)t[j*gw+i]=s/(2*r+1)}}const o=new Float32Array(n);for(let i=0;i<gw;i++){let s=0;for(let j=-r;j<gh;j++){if(j+r<gh)s+=t[(j+r)*gw+i];if(j-r-1>=0)s-=t[(j-r-1)*gw+i];if(j>=0)o[j*gw+i]=s/(2*r+1)}}return o};
 const r1=blur(I,1),g1=blur(blur(G,1),1),b1=blur(blur(I,9),8),a1=blur(A,3),d=new Uint8Array(n*4);for(let i=0;i<n;i++){d[i*4]=r1[i]*255;d[i*4+1]=g1[i]*255;d[i*4+2]=Math.min(255,b1[i]*560);d[i*4+3]=a1[i]*255}return{w:gw,h:gh,d}}
// ---- moving about
const at=(L,x,y)=>x>=0&&y>=0&&x<L.w&&y<L.h&&L.wk[(y/C|0)*L.gw+(x/C|0)];
const ok=(L,x,y,r)=>at(L,x-r,y)&&at(L,x+r,y)&&at(L,x,y-r*KD)&&at(L,x,y+r*KD);
// carry o from (x,y) to where it now stands, sliding along edges
function slide(L,o,x,y,r){const dx=o.x-x,dy=o.y-y,n=Math.min(12,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/6));if(!n)return 0;if(!ok(L,x,y,r)){if(ok(L,o.x,o.y,r))return 0;const p=nearest(L,x,y);o.x+=(p[0]-o.x)*.25;o.y+=(p[1]-o.y)*.25;return 1}let hit=0;for(let i=0;i<n;i++){if(ok(L,x+dx/n,y,r))x+=dx/n;else hit=1;if(ok(L,x,y+dy/n,r))y+=dy/n;else hit=1}o.x=x;o.y=y;return hit}
function nearest(L,x,y){const a=x/FC|0,b=y/FC|0;let m=1e9,q=[L.rooms[0].cx,L.rooms[0].cy];for(let r=0;r<9;r++){for(let j=b-r;j<=b+r;j++)for(let i=a-r;i<=a+r;i++){if(i<0||j<0||i>=L.fw||j>=L.fh||Math.max(Math.abs(i-a),Math.abs(j-b))!==r||!L.free[j*L.fw+i])continue;const u=(i+.5)*FC,v=(j+.5)*FC,d=Math.hypot(u-x,v-y);if(d<m){m=d;q=[u,v]}}if(m<1e9)break}return q}
const see=(L,x,y,u,v)=>{const n=Math.ceil(Math.hypot(u-x,v-y)/9);for(let i=1;i<n;i++)if(!at(L,x+(u-x)*i/n,y+(v-y)*i/n))return false;return true};
// steps to (x,y) from everywhere
function flow(L,x,y,F){const{fw,fh,free}=L,n=fw*fh;if(!F||F.length!==n)F=new Uint16Array(n);F.fill(65535);let[u,v]=[x/FC|0,y/FC|0];if(!free[v*fw+u]){const p=nearest(L,x,y);u=p[0]/FC|0;v=p[1]/FC|0}const Q=new Int32Array(n);let a=0,b=0;Q[b++]=v*fw+u;F[v*fw+u]=0;while(a<b){const c=Q[a++],i=c%fw,d=F[c]+1;for(const[k,g]of[[c-1,i>0],[c+1,i<fw-1],[c-fw,c>=fw],[c+fw,c<n-fw]])if(g&&free[k]&&F[k]>d){F[k]=d;Q[b++]=k}}return F}
// direction of the next step, or null when there is no way
function step(L,F,x,y){const{fw,fh}=L,i=x/FC|0,j=y/FC|0,g=(a,b)=>a<0||b<0||a>=fw||b>=fh?65535:F[b*fw+a];let m=g(i,j),q=null;if(m===65535)m=65534;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){if(!a&&!b)continue;if(a&&b&&(g(i+a,j)===65535||g(i,j+b)===65535))continue;const v=g(i+a,j+b)+(a&&b?.4:0);if(v<m){m=v;q=[a,b]}}return q&&Math.atan2(((j+q[1]+.5)*FC-y)/KD,(i+q[0]+.5)*FC-x)}
// shut or open every way into a yard
function doors(L,r,shut){const{gw,wk}=L;if(shut){r.bar=[];for(const d of r.doors){const v=d.sd==='N'||d.sd==='S',a=v?[d.s-d.hw,d.sd==='N'?r.y0-20:r.y1+4,d.s+d.hw,d.sd==='N'?r.y0-4:r.y1+20]:[d.sd==='W'?r.x0-20:r.x1+4,d.s-d.hw,d.sd==='W'?r.x0-4:r.x1+20,d.s+d.hw];d.bar=a;for(let j=Math.round(a[1]/C);j<Math.round(a[3]/C);j++)for(let i=Math.round(a[0]/C);i<Math.round(a[2]/C);i++){const k=j*gw+i;if(wk[k]){wk[k]=0;r.bar.push(k)}}}}else if(r.bar){for(const k of r.bar)wk[k]=1;r.bar=null}refresh(L)}
const inside=(r,x,y,m=0)=>x>r.x0+m&&x<r.x1-m&&y>r.y0+m*KD&&y<r.y1-m*KD;
// a free spot in a yard, not too close to (x,y)
function spot(L,r,x,y,m=120){for(let q=0;q<60;q++){const a=r.x0+24+Math.random()*(r.x1-r.x0-48),b=r.y0+18+Math.random()*(r.y1-r.y0-34);if(!L.free[(b/FC|0)*L.fw+(a/FC|0)]||!ok(L,a,b,14))continue;if(Math.hypot(a-x,(b-y)/KD)<m*(1-q/70))continue;return[a,b]}return nearest(L,r.cx,r.cy)}
return{makeFloor,refresh,at,ok,slide,see,flow,step,doors,inside,spot,nearest,NAME:['1구역','2구역','3구역','법당'],PLACE:['절 입구','천왕문','탑 마당','목 없는 주지가 기다린다']}})();
// ---- powers that last for one run only: name, what each level does, small picture
const POW={
 wind:['칼바람',l=>`3번째 베기가 앞으로 날아가 벤다. 피해 ${20+l*14}`,'M3 12h15a5 5 0 1 0-5-5M3 18h22a4 4 0 1 1-4 5M3 24h9'],
 flame:['원혼 불꽃',l=>`죽은 요괴가 ${[0,18,28,38][l]}% 확률로 터지며 주변을 태운다`,'M16 3c2 6 9 9 9 17a9 9 0 0 1-18 0c0-4 2-6 4-8 0 3 1 4 3 5 1-5 0-9 2-14z'],
 shade:['그림자',l=>`목치기를 쓰면 그림자가 같은 길을 ${l}번 더 벤다`,'M3 24L28 7M19 6h9v9M4 14l8-5M13 28l8-5'],
 frost:['서리',l=>`맞으면 주변 요괴가 ${(1+l*.5).toFixed(1)}초 얼어붙는다`,'M16 3v26M5 9l22 14M27 9L5 23M12 5l4 4 4-4M12 27l4-4 4 4'],
 bolt:['벼락',l=>`${[0,2.6,1.9,1.3][l]}초마다 가까운 요괴에게 벼락이 떨어진다`,'M18 2L8 17h7l-3 13 12-17h-7z'],
 blood:['피의 갈증',l=>`요괴 10마리를 벨 때마다 체력 ${l*2}을 더 얻는다`,'M16 4c5 8 8 11 8 16a8 8 0 0 1-16 0c0-5 3-8 8-16z'],
 wide:['넓은 칼',l=>`베기와 칼춤이 닿는 거리 +${l*13}%`,'M4 27L22 9M14 27C24 25 28 18 27 5M4 17C5 9 11 4 19 4'],
 quick:['빠른 손',l=>`베는 속도 +${l*13}%`,'M4 9h12M4 16h16M4 23h12M18 6l10 10-10 10'],
 iron:['단단한 몸',l=>`받는 피해 -${l*12}%`,'M16 3l11 4v9c0 7-5 11-11 13C10 27 5 23 5 16V7zM11 15l4 4 7-8'],
 toll:['범종',l=>`칼춤이 끝나면 종소리가 퍼진다. 피해 ${20+l*20}`,'M8 24V14a8 8 0 0 1 16 0v10zM5 24h22M16 3v3M16 24v4'],
 vital:['급소',l=>`치명타 확률 +${l*8}%`,'M16 4v7M16 21v7M4 16h7M21 16h7M16 10a6 6 0 1 0 0 12 6 6 0 0 0 0-12z'],
 beads:['염주',l=>`구슬 ${l+1}개가 몸 주위를 돌며 때린다`,'M16 4a3 3 0 1 0 .1 0M26 10a3 3 0 1 0 .1 0M26 20a3 3 0 1 0 .1 0M16 26a3 3 0 1 0 .1 0M6 20a3 3 0 1 0 .1 0M6 10a3 3 0 1 0 .1 0']};
// the same powers in the hunter's hands, where they do something else
const POWH={
 wind:['바람살',l=>`3번째 화살마다 큰 바람살이 앞을 뚫고 나간다. 피해 ${20+l*14}`],
 shade:['범 그림자',l=>`범 부르기를 쓰면 그림자 범이 같은 곳을 ${l}번 더 덮친다`],
 wide:['큰 발톱',l=>`함께 다니는 둘이 할퀴고 꾀는 넓이 +${l*13}%`],
 quick:['빠른 손',l=>`쏘는 속도 +${l*13}%`],
 toll:['범종',l=>`몰이가 끝나면 종소리가 퍼진다. 피해 ${20+l*20}`]};
const PMAX=3;
