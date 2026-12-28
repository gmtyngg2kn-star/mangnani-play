// The ruined temple, the valley of tigers behind it, the old execution ground by the river, and the palace. Every area is drawn anew: big yards on a grid, joined by lanes, nothing to load in between.
// makeFloor(f, seed, place) returns pure data (where one can walk, what stands where), so it can be tested without drawing.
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
function plan(f,R,M=MAIN,S=SIDE){const main=M[f],side=S[f],pick=a=>a[R()*a.length|0];
 for(let q=0;q<4000;q++){const at=new Map,key=(i,j)=>i+','+j,rooms=[],links=[];const put=(k,i,j,m)=>{const r={k,i,j,main:m,doors:[]};rooms.push(r);at.set(key(i,j),r);return r};
  let i=R()*4|0,j=2,ok=1;put('start',i,j,0);
  for(let n=1;n<main.length&&ok;n++){const D=DIR.filter(d=>i+d[0]>=0&&i+d[0]<4&&j+d[1]>=0&&j+d[1]<3&&!at.has(key(i+d[0],j+d[1]))&&!(main[n]==='exit'&&d[1]===1));if(!D.length){ok=0;break}const d=pick(D);i+=d[0];j+=d[1];const r=put(main[n],i,j,n);links.push([rooms[n-1],r,d])}
  if(!ok)continue;const ex=rooms[main.length-1];if(at.has(key(ex.i,ex.j-1)))continue; // the hall behind the gatekeeper needs the space above
  for(const k of side){const L=[];for(const r of rooms)if(r.main>0&&r!==ex)for(const d of DIR){const a=r.i+d[0],b=r.j+d[1];if(a<0||a>3||b<0||b>2||at.has(key(a,b))||a===ex.i&&b===ex.j-1)continue;if(rooms.some(s=>s.main<0&&links.some(l=>l[0]===r&&l[1]===s)))continue;L.push([r,d])}if(!L.length){ok=0;break}const[r,d]=pick(L);links.push([r,put(k,r.i+d[0],r.j+d[1],-1),d])}
  if(!ok)continue;const i0=Math.min(...rooms.map(r=>r.i)),i1=Math.max(...rooms.map(r=>r.i)),j0=Math.min(...rooms.map(r=>r.j)),j1=Math.max(...rooms.map(r=>r.j));if(i1===i0)continue;for(const r of rooms){r.i-=i0;r.j-=j0}
  return{rooms,links,cols:i1-i0+1,rows:j1-j0+1}}
 throw Error('no plan')}
// a tree is taller than the way behind it is deep: below a way north it stands far enough down for its crown to leave the mouth open
const lower=(r,n,x,y)=>/pine|tree/.test(n)?r.doors.reduce((v,d)=>d.sd==='N'&&Math.abs(d.x-x)<80?Math.max(v,d.y+192):v,y):y;
function makeFloor(f,seed,pl=0){return pl>2?makeCourt(f,seed):pl>1?makeForm(f,seed):pl?makeValley(f,seed):makeTemple(f,seed)}
const blank=(f,seed,pl,look)=>({f,seed,pl,props:[],solid:[],fire:[],hard:[],lanes:[],look});
function lay(L,R,rr,M,S){const f=L.f;let P;
 if(f<3)P=plan(f,R,M,S);else{const a={k:'start',i:0,j:1,main:0,doors:[]},b={k:'boss',i:0,j:0,main:1,doors:[]};P={rooms:[a,b],links:[[a,b,DIR[0]]],cols:1,rows:2}}
 L.rooms=P.rooms;L.w=f<3?MX*2+CW*P.cols:1360;L.h=f<3?MT+MB+CH*P.rows:1345;
 for(const r of P.rooms){const[a,b]=SIZE[r.k],big=a>500&&f<3,w=a+(big?rr(-40,36):0),h=b+(big?rr(-34,28):0);r.cx=f<3?MX+CW*(r.i+.5)+rr(-22,22):680;r.cy=f<3?MT+CH*(r.j+.5)+rr(-16,16):r.j?1020:530;r.x0=r.cx-w/2;r.x1=r.cx+w/2;r.y0=r.cy-h/2;r.y1=r.cy+h/2;r.big=a>500;r.cuts=[];r.id=L.rooms.indexOf(r)}
 for(const[a,b,d]of P.links){const ver=d[0]===0,hw=52;let s,q;
  if(ver){const lo=Math.max(a.x0,b.x0)+hw+26,hi=Math.min(a.x1,b.x1)-hw-26;s=Math.min(hi,Math.max(lo,(a.cx+b.cx)/2+(f<3?rr(-50,50):0)));const[t,u]=d[1]<0?[b.y1,a.y0]:[a.y1,b.y0];q=[s-hw,t-C,s+hw,u+C]}
  else{const lo=Math.max(a.y0,b.y0)+hw+20,hi=Math.min(a.y1,b.y1)-hw-20;s=Math.min(hi,Math.max(lo,(a.cy+b.cy)/2+rr(-40,40)));const[t,u]=d[0]>0?[a.x1,b.x0]:[b.x1,a.x0];q=[t-C,s-hw,u+C,s+hw]}
  const lane={q,ver,a,b,main:b.main>=0};L.lanes.push(lane);for(const[r,sd,o]of[[a,d[2],b],[b,d[3],a]])r.doors.push({sd,s,hw,to:o,x:sd==='E'?r.x1:sd==='W'?r.x0:s,y:sd==='S'?r.y1:sd==='N'?r.y0:s})}
}
// boxes with uneven corners, and the lanes between them: where one can walk
function corners(L,R,rr){const f=L.f;
 // uneven corners so that yards are not plain boxes
 for(const r of L.rooms)if(r.big&&f<3)for(const[u,v]of[[0,0],[1,0],[0,1],[1,1]]){if(R()<.42)continue;const w=rr(50,118),h=rr(32,66),q=[u?r.x1-w:r.x0,v?r.y1-h:r.y0,u?r.x1:r.x0+w,v?r.y1:r.y0+h];if(r.k==='exit'&&!v)continue;if(r.doors.some(d=>d.x>q[0]-d.hw-24&&d.x<q[2]+d.hw+24&&d.y>q[1]-d.hw-20&&d.y<q[3]+d.hw+20))continue;r.cuts.push(q)}
 const gw=L.gw=Math.ceil(L.w/C),gh=L.gh=Math.ceil(L.h/C),wk=L.wk=new Uint8Array(gw*gh),fill=(q,v)=>{const i0=Math.max(0,Math.round(q[0]/C)),i1=Math.min(gw,Math.round(q[2]/C)),j0=Math.max(0,Math.round(q[1]/C)),j1=Math.min(gh,Math.round(q[3]/C));for(let j=j0;j<j1;j++)wk.fill(v,j*gw+i0,j*gw+i1)};
 for(const r of L.rooms)fill([r.x0,r.y0,r.x1,r.y1],1);for(const r of L.rooms)for(const q of r.cuts)fill(q,0);for(const l of L.lanes)fill(l.q,1);const open=Uint8Array.from(wk);
 const W=(i,j)=>i>=0&&j>=0&&i<gw&&j<gh&&open[j*gw+i];
 return{open,W,fill}}
function makeTemple(f,seed){const R=rng(seed),rr=(a,b)=>a+R()*(b-a),L=blank(f,seed,0,LOOK[f]);lay(L,R,rr);
 const{open,W,fill}=corners(L,R,rr);
 dress(L,R,rr,W);for(const q of L.hard)fill(q,0);clutter(L,rng(seed^0x51f3));
 L.map=paint(L,R,open);
 coarse(L);return L}
// coarse grid for finding the way
// a long thing stands on two or three round feet. Where nobody could pass between two of them anyway the hollow is filled in, or he would stick there when he pushes against it
function even(L){const S=L.solid,n=S.length;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const a=S[i],b=S[j];if(a[0]||b[0])continue;const d=Math.hypot(a[1]-b[1],(a[2]-b[2])/KD),g=d-a[3]-b[3];if(g<=0||g>=18)continue;const t=(a[3]+g/2)/d;S.push(['',a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,Math.min(a[3],b[3])])}}
function coarse(L){even(L);const fw=L.fw=Math.ceil(L.w/FC),fh=L.fh=Math.ceil(L.h/FC);L.stone=new Uint8Array(fw*fh);for(let j=0;j<fh;j++)for(let i=0;i<fw;i++){const x=(i+.5)*FC,y=(j+.5)*FC;for(const p of L.solid)if(Math.hypot(x-p[1],(y-p[2])/KD)<p[3]+13){L.stone[j*fw+i]=1;break}}
 L.free=new Uint8Array(fw*fh);refresh(L)}
function refresh(L){const{gw,gh,wk,fw,fh}=L;for(let j=0;j<fh;j++)for(let i=0;i<fw;i++){let n=0;for(let b=0;b<3;b++)for(let a=0;a<3;a++){const x=i*3+a,y=j*3+b;if(x<gw&&y<gh&&wk[y*gw+x])n++}L.free[j*fw+i]=n>(L.pl?8:7)&&!L.stone[j*fw+i]?1:0}}
// things that break: heaps along the edges, and powder jars out in the open where a fight will be. Own dice, so yards stay as they were.
function clutter(L,R){const B=L.br=[],rr=(a,b)=>a+R()*(b-a),far=(x,y,m)=>!B.some(b=>Math.hypot(b.x-x,(b.y-y)/KD)<m),
  fits=(r,x,y,g=19)=>x>r.x0+16&&x<r.x1-16&&y>r.y0+14&&y<r.y1-14&&ok(L,x,y,15)&&!r.cuts.some(q=>x>q[0]-12&&x<q[2]+12&&y>q[1]-10&&y<q[3]+10)&&!r.doors.some(d=>Math.hypot(d.x-x,(d.y-y)/KD)<d.hw+42)&&!L.solid.some(p=>Math.hypot(p[1]-x,(p[2]-y)/KD)<p[3]+17)&&(!r.sx||Math.hypot(r.sx-x,(r.sy-y)/KD)>78)&&far(x,y,g);
  for(const r of L.rooms){const n={start:1,fight:4,lock:3,elite:3,exit:2,shrine:1,chest:2,boss:3}[r.k]||0;
   for(let i=0;i<n;i++)for(let t=0;t<24;t++){const e=R()*4|0,u=rr(.08,.92),x=e<2?r.x0+u*(r.x1-r.x0):e===2?r.x0+30:r.x1-30,y=e===0?r.y0+26:e===1?r.y1-24:r.y0+u*(r.y1-r.y0);if(!fits(r,x,y,90))continue;const kd=L.pl>2?pickC:pickK,main=kd(R),m=2+R()*4|0;B.push({k:main,x,y});for(let q=0,c=1;q<18&&c<m;q++){const a=rr(0,6.28),d=rr(23,46),X=x+Math.cos(a)*d,Y=y+Math.sin(a)*d*KD;if(fits(r,X,Y)){B.push({k:R()<.68?main:kd(R),x:X,y:Y});c++}}break}
   if(/fight|lock|elite|exit/.test(r.k))for(let i=0,m=1+(R()<.5?1:0);i<m;i++)for(let t=0;t<20;t++){const x=rr(r.x0+70,r.x1-70),y=rr(r.y0+60,r.y1-50);if(fits(r,x,y,120)&&roomy(L,x,y)){B.push({k:'powder',x,y});break}}}}
// a jar cannot be pushed over, so there is room to walk round it
const roomy=(L,x,y)=>ok(L,x,y,38)&&!L.solid.some(p=>Math.hypot(p[1]-x,(p[2]-y)/KD)<p[3]+40);
const pickK=R=>{const x=R();return x<.42?'pot':x<.72?'crate':'straw'},pickC=R=>{const x=R();return x<.52?'jar':x<.84?'soban':'crate'};
// buildings, lamps, trees
function dress(L,R,rr,W){const{props,solid,fire,rooms,w,h}=L,pick=a=>a[R()*a.length|0];
 const put=(n,x,y,r=0)=>{const p=[n,x,y,r];props.push(p);if(r)solid.push(p);return p};
 const clear=(r,x,y,m=92)=>!r.doors.some(d=>Math.hypot(d.x-x,(d.y-y)/KD)<m+d.hw*.4)&&!r.cuts.some(q=>x>q[0]-26&&x<q[2]+26&&y>q[1]-16&&y<q[3]+26);
 const lamp=(r,x,y)=>{if(clear(r,x,y,60)){put('p_lantern',x,y,11);fire.push([x,y,34,150,1.5])}},braz=(r,x,y)=>{if(clear(r,x,y,60)){put('p_brazier',x,y,10);fire.push([x,y,20,165,1.8])}};
 const thing=(r,n,x,y,q)=>{y=lower(r,n,x,y);if(clear(r,x,y)){put(n,x,y,q);return 1}return 0};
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
// ---- the valley of tigers: clearings instead of yards, crags instead of walls, and grass that stands higher than a wolf
const MAINV=[['start','fight','fight','lock','exit'],['start','fight','lock','elite','fight','exit'],['start','lock','elite','fight','lock','exit']],SIDEV=[['shrine','chest'],['shrine','chest'],['shrine','chest','chest']];
const LOOKV=[{b:1,tint:[1.08,1.01,.90],amb:[.014,.010,.002]},{b:1,tint:[.94,1.02,1.0],amb:[.002,.011,.013]},{b:1,tint:[1.10,.94,.86],amb:[.020,.006,.002]},{b:1,tint:[1.05,.95,.90],amb:[.016,.008,.008]}];
const GRASS=[.46,.38,.32,.38],THEMEV=[['open','pines','cairn','logs'],['hosik','bones','cairn','logs'],['camp','rocks','bones','pines']];
// edges by smooth noise instead of straight lines: a clearing among crags, a bank of sand in a river
function natural(L,R,rr,seed,st=0){const{rooms,lanes}=L,sx=R()*999,sy=R()*999;
 // smooth noise, 0 to 1
 const h1=(a,b)=>{let t=Math.imul(a*374761393+b*668265263+seed|0,1274126177);t=Math.imul(t^t>>>13,1103515245);return((t^t>>>16)>>>0)/4294967296},nz=(x,y)=>{x+=sx;y+=sy;const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return(h1(i,j)*(1-u)+h1(i+1,j)*u)*(1-v)+(h1(i,j+1)*(1-u)+h1(i+1,j+1)*u)*v},fb=(x,y)=>nz(x,y)*.62+nz(x*2.3+9,y*2.3)*.38;
 const gw=L.gw=Math.ceil(L.w/C),gh=L.gh=Math.ceil(L.h/C),wk=L.wk=new Uint8Array(gw*gh),way=new Float32Array(gw*gh);
 const each=(x0,y0,x1,y1,g)=>{for(let j=Math.max(1,y0/C|0);j<Math.min(gh-1,Math.ceil(y1/C));j++)for(let i=Math.max(1,x0/C|0);i<Math.min(gw-1,Math.ceil(x1/C));i++)g((i+.5)*C,(j+.5)*C,j*gw+i)};
 for(const r of rooms){r.hw=(r.x1-r.x0)/2;r.hh=(r.y1-r.y0)/2;const q=r.big?.24:.16;each(r.x0,r.y0,r.x1,r.y1,(x,y,k)=>{const u=Math.abs(x-r.cx)/r.hw,v=Math.abs(y-r.cy)/r.hh;if(Math.pow(u**3.4+v**3.4,1/3.4)<1.04-q*fb(x/84,y/60))wk[k]=1})}
 // a lane runs on into both clearings, so that no edge can close it; a trodden way winds from middle to middle
 for(const l of lanes){const[a,b,c,d]=l.q,m=(a+c)/2,n=(b+d)/2,e=l.ver?96:120;each(l.ver?a:a-e,l.ver?b-e*.8:b,l.ver?c:c+e,l.ver?d+e*.8:d,(x,y,k)=>{const o=l.ver?Math.abs(x-m):Math.abs(y-n);if(o<(st?50:52-15*fb(x/40+7,y/34)))wk[k]=1})}
 // and from every way in there is open ground to the middle
 for(const r of rooms)for(const d of r.doors){const n=Math.ceil(Math.hypot(r.cx-d.x,r.cy-d.y)/10);for(let t=0;t<=n;t++){const x=d.x+(r.cx-d.x)*t/n,y=d.y+(r.cy-d.y)*t/n;each(Math.max(r.x0,x-50),Math.max(r.y0,y-36),Math.min(r.x1,x+50),Math.min(r.y1,y+36),(X,Y,k)=>{if(Math.hypot(X-x,(Y-y)/KD)<44+6*fb(X/40,Y/30))wk[k]=1})}}
 // no thorns and no nicks along the edge to catch on
 for(let q=0;q<3;q++){const a=Uint8Array.from(wk);for(let j=2;j<gh-2;j++)for(let i=2;i<gw-2;i++){let n=0;for(let v=-2;v<3;v++)for(let u=-2;u<3;u++)n+=a[(j+v)*gw+i+u];wk[j*gw+i]=n>12?1:0}}
 const open=Uint8Array.from(wk),W=(i,j)=>i>=0&&j>=0&&i<gw&&j<gh&&open[j*gw+i];
 const trail=(x0,y0,x1,y1,w)=>{const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,n=Math.ceil(l/9),b=(R()-.5)*Math.min(90,l*.3);for(let t=0;t<=n;t++){const q=t/n,o=Math.sin(q*Math.PI)*b,x=x0+dx*q-dy/l*o,y=y0+dy*q+dx/l*o*KD;each(x-w,y-w,x+w,y+w,(X,Y,k)=>{const g=1-Math.hypot(X-x,(Y-y)/KD)/w;if(g>0)way[k]=Math.max(way[k],Math.min(1,g*2))})}};
 for(const r of rooms)for(const d of r.doors)trail(d.x,d.y,r.k==='shrine'||r.k==='chest'?r.cx:r.cx+rr(-30,30),r.cy+rr(-14,14),34);for(const l of lanes){const[a,b,c,d]=l.q;l.ver?trail((a+c)/2,b,(a+c)/2,d,34):trail(a,(b+d)/2,c,(b+d)/2,34)}
 return{open,W,fb,way,wk,each}}
function makeValley(f,seed){const R=rng(seed^0x3a17),rr=(a,b)=>a+R()*(b-a),L=blank(f,seed,1,LOOKV[f]);lay(L,R,rr,MAINV,SIDEV);
 const{open,W,fb,way,wk,each}=natural(L,R,rr,seed);
 dressValley(L,R,rr,W,fb,way);for(const q of L.hard)each(...q,(x,y,k)=>wk[k]=0);strew(L,rng(seed^0x51f3));L.map=paint(L,R,open,way);coarse(L);grass(L,R,rr,fb,way);return L}
function dressValley(L,R,rr,W,fb,way){const{props,solid,fire,rooms,w,h,gw,gh,f}=L,pick=a=>a[R()*a.length|0];
 const put=(n,x,y,r=0)=>{const p=[n,x,y,r];props.push(p);if(r)solid.push(p);return p};
 const clear=(r,x,y,m=92)=>ok(L,x,y,18)&&!r.doors.some(d=>Math.hypot(d.x-x,(d.y-y)/KD)<m+d.hw*.4)&&!solid.some(p=>Math.hypot(p[1]-x,(p[2]-y)/KD)<p[3]+34);
 const thing=(r,n,x,y,q,m)=>{y=lower(r,n,x,y);if(clear(r,x,y,m)){put(n,x,y,q);return 1}return 0},torch=(r,x,y)=>{if(clear(r,x,y,60)){put('p_torch',x,y,9);fire.push([x,y,34,168,1.9])}};
 const at_=(r,a,b)=>[r.cx+a*r.hw,r.cy+b*r.hh];
 const SET={
  open:r=>{thing(r,pick(['p_rock1','p_redpine']),...at_(r,rr(-.3,.3),rr(-.3,.1)),20);torch(r,...at_(r,-.62,-.44));torch(r,...at_(r,.62,.40))},
  pines:r=>{for(const[a,b]of[[-.52,-.34],[.5,-.40],[.12,.30],[-.36,.44]])if(R()<.85)thing(r,'p_redpine',...at_(r,a+rr(-.08,.08),b+rr(-.08,.08)),14);torch(r,...at_(r,rr(-.12,.12),-.1));torch(r,...at_(r,.72,.2))},
  cairn:r=>{thing(r,'p_cairn',...at_(r,rr(-.12,.12),-.12),25);torch(r,...at_(r,-.24,.06));torch(r,...at_(r,.24,.02));for(const s of[-1,1])thing(r,'p_jang',...at_(r,s*.62,-.36),8)},
  logs:r=>{for(const[a,b]of[[-.42,-.14],[.40,.24],[.08,-.42]])if(thing(r,'p_trunk',...at_(r,a,b),0)){const[x,y]=at_(r,a,b);solid.push(['',x-13,y,9],['',x+13,y,9])}torch(r,...at_(r,-.12,.1));torch(r,...at_(r,.66,-.36));thing(r,'p_rock0',...at_(r,-.66,.40),15)},
  hosik:r=>{const n=2+(R()*2|0);for(let i=0;i<n;i++)if(thing(r,'p_hosik',...at_(r,(i-(n-1)/2)*.62+rr(-.06,.06),-.18+(i&1)*.36),25))fire.push([...at_(r,(i-(n-1)/2)*.62,-.02+(i&1)*.36),20,104,.8,2]);thing(r,'p_bones',...at_(r,rr(-.6,.6),.5),0);torch(r,...at_(r,.74,-.34));torch(r,...at_(r,-.74,.3))},
  bones:r=>{for(const[a,b]of[[-.46,-.24],[.38,-.34],[.10,.34],[-.24,.46],[.62,.30]])if(R()<.8)put('p_bones',...at_(r,a+rr(-.06,.06),b+rr(-.06,.06)));thing(r,'p_rock1',...at_(r,rr(-.2,.2),-.04),21);torch(r,...at_(r,-.62,.2));torch(r,...at_(r,.5,-.02))},
  camp:r=>{torch(r,...at_(r,-.10,-.06));torch(r,...at_(r,.16,.10));for(const s of[-1,1])if(thing(r,'p_trunk',...at_(r,s*.30,.02),0)){const[x,y]=at_(r,s*.30,.02);solid.push(['',x-13,y,9],['',x+13,y,9])}torch(r,...at_(r,-.68,-.40));torch(r,...at_(r,.68,.36));thing(r,'p_bones',...at_(r,.5,-.4),0)},
  rocks:r=>{for(const[a,b]of[[-.44,-.26],[.42,-.30],[-.06,.18],[.56,.34],[-.58,.36]])if(R()<.8)thing(r,R()<.6?'p_rock1':'p_rock0',...at_(r,a+rr(-.06,.06),b+rr(-.06,.06)),19);torch(r,...at_(r,.1,-.36));torch(r,...at_(r,-.2,.5))}};
 // the way on: a rope between two posts, or the black mouth of the den
 const mouth=r=>{const den=f>1,x=r.cx,j0=r.cy/C|0;let j=j0;while(W(x/C|0,j-1))j--;const y=j*C;put(den?'p_den':'p_pass',x,y-(den?24:6));r.hall=den?[x-168,x+168]:[x-62,x+62];r.top=y;if(den){fire.push([x-44,y+4,24,120,1,3],[x+44,y+4,24,120,1,3]);torch(r,x-118,y+34);torch(r,x+118,y+34)}else{torch(r,x-84,y+26);torch(r,x+84,y+26)}};
 const bag=[];const next=()=>{if(!bag.length)bag.push(...(THEMEV[f]||['bones']).slice().sort(()=>R()-.5));return bag.pop()};
 for(const r of rooms){
  if(r.k==='start'){torch(r,...at_(r,-.52,-.42));torch(r,...at_(r,.52,-.42));if(f<3){thing(r,'p_jang',...at_(r,-.6,.3),8);thing(r,'p_jang',...at_(r,.6,.3),8)}r.set='start'}
  else if(r.k==='shrine'){r.sx=r.cx;r.sy=r.doors[0].sd==='N'?r.cy+6:r.cy-30;put('p_shrine',r.sx,r.sy);L.hard.push([r.sx-26,r.sy-14,r.sx+26,r.sy+13]);fire.push([r.sx,r.sy+22,24,150,1.5,1]);for(const s of[-1,1])torch(r,r.cx+s*r.hw*.56,r.cy+r.hh*.40);thing(r,'p_cairn',r.cx+r.hw*.62,r.cy-r.hh*.22,25,70);r.set='shrine'}
  else if(r.k==='chest'){r.sx=r.cx;r.sy=r.cy-6;r.chest=put('p_chest0',r.sx,r.sy,17);fire.push([r.sx,r.sy+20,22,110,.9,1]);thing(r,'p_bones',r.cx-r.hw*.5,r.cy+r.hh*.4,0,60);thing(r,'p_bones',r.cx+r.hw*.5,r.cy-r.hh*.2,0,60);torch(r,r.cx-r.hw*.58,r.cy-r.hh*.36);r.set='chest'}
  else if(r.k==='boss'){mouth(r);for(const s of[-1,1]){thing(r,'p_hosik',r.cx+s*r.hw*.62,r.cy-r.hh*.42,25);thing(r,'p_rock1',r.cx+s*r.hw*.30,r.cy+r.hh*.10,21);torch(r,r.cx+s*r.hw*.80,r.cy+r.hh*.02);torch(r,r.cx+s*r.hw*.44,r.cy+r.hh*.70);put('p_bones',r.cx+s*r.hw*.24,r.cy-r.hh*.56);put('p_bones',r.cx+s*r.hw*.70,r.cy+r.hh*.44)}r.set='boss'}
  else if(r.k==='exit'){mouth(r);for(const s of[-1,1]){torch(r,...at_(r,s*.66,.34));thing(r,f?'p_hosik':'p_redpine',...at_(r,s*.56,-.22),f?25:14);if(f>1)put('p_bones',...at_(r,s*.3,.3))}r.set='exit'}
  else{r.set=r.k==='elite'?(f>1?'bones':'hosik'):next();SET[r.set](r)}}
 for(const l of L.lanes)if(l.ver&&l.main){const x=(l.q[0]+l.q[2])/2,y=(l.q[1]+l.q[3])/2;if(!l.b.hall||l.b.k!=='exit')put('p_pass',x,y)}
 // crags along the far edge, whatever its shape; side edges get steep rock, and trees that lean over it
 const wl=[],free_=(x,y,a,b)=>!wl.some(p=>Math.abs(p[0]-x)<a&&Math.abs(p[1]-y)<b),HL=rooms.filter(r=>r.hall);
 // a crag is broader than the lane beside it: none may stand where it would paint over a way that leads on. HW: half of how wide each is drawn
 const HW={p_cliff0:64,p_cliff1:64,p_rock1:29,p_rock0:25,p_trunk:62,p_jang:18,p_redpine:52},shuts=(n,x,y)=>L.lanes.some(l=>l.ver&&Math.abs(x-(l.q[0]+l.q[2])/2)<HW[n]+46&&y>l.q[1]-150&&y<l.q[3]+96),
  crag=(x,y,N)=>{const n=N.find(n=>!shuts(n,x,y));if(n)put(n,x,y);return n};
 for(let i=2;i<gw;i+=3)for(let j=1;j<gh;j++)if(W(i,j)&&!W(i,j-1)){const x=i*C+rr(-6,6),y=j*C-17;if(HL.some(r=>Math.abs(r.top-j*C)<70&&x>r.hall[0]-18&&x<r.hall[1]+18)||!free_(x,y,58,30))continue;const pine=R()<.11,one=R()<.5?'p_cliff0':'p_cliff1';if(pine&&!shuts('p_redpine',x+16,y-16)&&!shuts('p_rock1',x-14,y+4)){wl.push([x,y]);put('p_rock1',x-14,y+4);put('p_redpine',x+16,y-16)}else if(crag(x,y,[one,'p_rock1','p_rock0']))wl.push([x,y])}
 for(const sd of[-1,1])for(let j=2;j<gh;j+=3)for(let i=1;i<gw-1;i++)if(W(i,j)&&!W(i+sd,j)){const x=(i+(sd>0?1:0))*C+sd*17,y=j*C+rr(-5,5);if(!free_(x,y,34,42))continue;wl.push([x,y]);const q=R();put(q<.62?'p_cliffv':q<.84?'p_rock1':'p_rock0',x,y)}
 for(let i=3;i<gw;i+=5)for(let j=1;j<gh-1;j++)if(W(i,j)&&!W(i,j+1)){const x=i*C+rr(-14,14),y=(j+1)*C+15;if(!free_(x,y,86,40)||R()<.3)continue;const q=R();if(crag(x,y,[q<.42?'p_rock0':q<.74?'p_trunk':'p_jang','p_rock0']))wl.push([x,y])}
 const near=(x,y,ax,up,dn)=>{for(let v=-up;v<=dn;v+=C*2)for(let u=-ax;u<=ax;u+=C*2)if(W((x+u)/C|0,(y+v)/C|0))return 1;return 0};
 for(let y=60;y<h+40;y+=62)for(let x=-10;x<w+40;x+=86){const a=x+rr(-32,32),b=y+rr(-22,22);if(near(a,b,58,124,40))continue;if(R()<.86){const q=R();put(q<.42?'p_redpine':q<.62?'p_tree2':q<.76?'p_tree1':q<.86?'p_tree0':'p_rock1',a,b)}}}
// heaps left by the hunters who went in, along the edges, and a jar or two of their powder
function strew(L,R){const B=L.br=[],rr=(a,b)=>a+R()*(b-a),edge=(x,y)=>!ok(L,x,y,44),fits=(r,x,y,g=19)=>ok(L,x,y,15)&&!r.doors.some(d=>Math.hypot(d.x-x,(d.y-y)/KD)<d.hw+46)&&!L.solid.some(p=>Math.hypot(p[1]-x,(p[2]-y)/KD)<p[3]+17)&&(!r.sx||Math.hypot(r.sx-x,(r.sy-y)/KD)>78)&&!B.some(b=>Math.hypot(b.x-x,(b.y-y)/KD)<g),kind=()=>{const x=R();return L.pl>2?x<.60?'jar':'soban':x<.52?'straw':x<.84?'crate':'pot'};
 for(const r of L.rooms){const n={start:1,fight:3,lock:3,elite:2,exit:2,shrine:1,chest:2,boss:3}[r.k]+(r.set==='camp'?2:0)||0;
  for(let i=0;i<n;i++)for(let t=0;t<60;t++){const x=rr(r.x0+20,r.x1-20),y=rr(r.y0+16,r.y1-16);if(!fits(r,x,y,90)||!edge(x,y)&&r.set!=='camp')continue;const main=kind(),m=2+R()*3|0;B.push({k:main,x,y});for(let q=0,c=1;q<18&&c<m;q++){const a=rr(0,6.28),d=rr(23,46),X=x+Math.cos(a)*d,Y=y+Math.sin(a)*d*KD;if(fits(r,X,Y)){B.push({k:R()<.68?main:kind(),x:X,y:Y});c++}}break}
  if(/fight|lock|elite|exit/.test(r.k)&&(r.set==='camp'||R()<.6))for(let t=0;t<20;t++){const x=rr(r.x0+80,r.x1-80),y=rr(r.y0+70,r.y1-60);if(fits(r,x,y,120)&&roomy(L,x,y)){B.push({k:'powder',x,y});break}}}}
// silver grass: in drifts, thicker along the edges, never on the trodden way. rg finds the clumps near a spot
const RC=32,rk=(x,y)=>(y/RC|0)*512+(x/RC|0);
function grass(L,R,rr,fb,way){const A=L.reeds=[],{gw,f}=L,put=(x,y,o)=>{const q=R();A.push({x,y,k:q<.5?0:q<.86?1:2,c:0,b:0,d:R()<.5?-1:1,o})};
 for(const r of L.rooms){const small=!r.big&&r.k!=='boss',th=1-(small?.26:GRASS[f]*(r.k==='start'?.5:r.set==='open'?1.18:r.set==='camp'?.55:1));
  for(let y=r.y0+6,n=0;y<r.y1;y+=13,n++)for(let x=r.x0+8+(n&1)*9;x<r.x1;x+=19){const X=x+rr(-6,6),Y=y+rr(-4,4);if(!ok(L,X,Y,8)||way[(Y/C|0)*gw+(X/C|0)]>.25)continue;
   const u=Math.hypot((X-r.cx)/r.hw,(Y-r.cy)/r.hh),e=r.k==='boss'?(u>.42&&u<.92?.10:-.3):(u-.62)*.34;if(fb(X/104+40,Y/70)+e<th+rr(-.05,.05))continue;
   if(r.sx&&Math.hypot(r.sx-X,(r.sy-Y)/KD)<74||L.solid.some(p=>Math.hypot(p[1]-X,(p[2]-Y)/KD)<p[3]+13)||L.br.some(b=>Math.hypot(b.x-X,(b.y-Y)/KD)<17))continue;put(X,Y,0)}}
 A.sort((a,b)=>a.y-b.y);const G=L.rg=new Map;for(const r of A){const k=rk(r.x,r.y);let c=G.get(k);if(!c)G.set(k,c=[]);c.push(r)}}
// ---- the old execution ground: banks of sand in the river, the yards before the round prison, the road where hats hang from poles, and the ground itself
const MAINF=[['start','fight','lock','fight','exit'],['start','fight','elite','lock','fight','exit'],['start','lock','fight','elite','lock','exit']];
const LOOKF=[{b:2,water:1,tint:[1.0,1.0,1.05],amb:[.012,.016,.026]},{b:2,tint:[1.03,.96,.90],amb:[.015,.008,.004]},{b:2,tint:[.93,.97,1.07],amb:[.008,.012,.024]},{b:2,tint:[1.05,.95,.91],amb:[.018,.007,.006]}];
const THEMEF=[['boat','stakes','camp','reedy'],['bench','cangue','cart','drum'],['poles','ring','drum','stakes','cart']];
function makeForm(f,seed){const R=rng(seed^0x71c5),rr=(a,b)=>a+R()*(b-a),L=blank(f,seed,2,LOOKF[f]);lay(L,R,rr,MAINF,SIDE);const N=f?null:natural(L,R,rr,seed),{open,W,fill}=N||corners(L,R,rr);
 dressForm(L,R,rr,W);const D=rng(seed^0x51f3);if(f){for(const q of L.hard)fill(q,0);clutter(L,D)}else{for(const q of L.hard)N.each(...q,(x,y,k)=>N.wk[k]=0);strew(L,D)}barriers(L,D);L.map=paint(L,R,open,f?null:Float32Array.from(open));coarse(L);if(!f)shoreGrass(L,R,rr,W);return L}
function dressForm(L,R,rr,W){const{props,solid,fire,rooms,w,h,gw,gh,f}=L,pick=a=>a[R()*a.length|0],water=!f;
 const put=(n,x,y,r=0)=>{const p=[n,x,y,r];props.push(p);if(r)solid.push(p);return p},post=(x,y,r)=>solid.push(['',x,y,r]);
 const clear=(r,x,y,m=92)=>ok(L,x,y,16)&&!r.doors.some(d=>Math.hypot(d.x-x,(d.y-y)/KD)<m+d.hw*.4)&&!r.cuts.some(q=>x>q[0]-26&&x<q[2]+26&&y>q[1]-16&&y<q[3]+26)&&!solid.some(p=>Math.hypot(p[1]-x,(p[2]-y)/KD)<p[3]+34);
 const at_=(r,a,b)=>[r.cx+a*r.hw,r.cy+b*r.hh];
 const thing=(r,n,x,y,q,m)=>{if(!clear(r,x,y,m))return 0;put(n,x,y,q);return 1},hwa=(r,x,y)=>{if(clear(r,x,y,60)){put('p_hwa',x,y,10);fire.push([x,y,27,172,1.95])}};
 // wide things stand on more than one spot
 const wide=(r,n,x,y,A,m)=>{if(!A.every(([a,b])=>clear(r,x+a,y+b,m)))return 0;put(n,x,y);for(const[a,b,q]of A)post(x+a,y+b,q);return 1};
 // (their spots stand so close that nobody walking straight at one is caught between two)
 const bench=(r,x,y)=>wide(r,'p_bench',x,y,[[-17,0,11],[0,0,11],[17,0,11]]),cangue=(r,x,y)=>thing(r,'p_cang',x,y,21),cart=(r,x,y)=>wide(r,'p_cart',x,y,[[0,0,25],[0,16,16],[0,28,11]]),boat=(r,x,y)=>wide(r,'p_boat',x,y,[[-42,0,13],[-21,1,14],[0,2,15],[21,1,14],[42,0,13]]),board=(r,x,y)=>wide(r,'p_board',x,y,[[-24,0,8],[-12,0,8],[0,0,8],[12,0,8],[24,0,8]]),
  pole=(r,x,y,m)=>thing(r,pick(['p_pole0','p_pole1','p_pole2']),x,y,8,m),flag=(r,x,y)=>thing(r,'p_flag',x,y,7,70);
 const SET={
  boat:r=>{const s=R()<.5?-1:1;boat(r,...at_(r,s*.46,-.34));hwa(r,...at_(r,s*.08,-.42));hwa(r,...at_(r,-s*.66,.22));thing(r,'p_stones',...at_(r,-s*.44,-.40),14);flag(r,...at_(r,-s*.62,-.30))},
  stakes:r=>{hwa(r,...at_(r,-.60,-.38));hwa(r,...at_(r,.60,-.38));hwa(r,...at_(r,0,.46));r.geo=4},
  camp:r=>{board(r,...at_(r,rr(-.12,.12),-.42));hwa(r,...at_(r,-.34,-.34));hwa(r,...at_(r,.36,-.30));flag(r,...at_(r,-.66,-.40));flag(r,...at_(r,.66,-.40));thing(r,'p_stones',...at_(r,.4,.42),14);r.geo=2},
  reedy:r=>{r.reeds=1;thing(r,'p_post',...at_(r,rr(-.1,.1),-.12),10);hwa(r,...at_(r,-.44,-.02));hwa(r,...at_(r,.46,.18))},
  bench:r=>{for(const[a,b]of[[-.46,-.12],[0,.18],[.46,-.12]])bench(r,...at_(r,a+rr(-.03,.03),b));hwa(r,...at_(r,-.22,-.40));hwa(r,...at_(r,.22,-.40));hwa(r,...at_(r,-.74,.40));hwa(r,...at_(r,.74,.40))},
  cangue:r=>{cangue(r,...at_(r,-.42,-.26));cangue(r,...at_(r,.38,.28));thing(r,'p_post',...at_(r,.36,-.28),10);thing(r,'p_post',...at_(r,-.30,.30),10);hwa(r,...at_(r,0,-.10));hwa(r,...at_(r,-.74,.02));hwa(r,...at_(r,.74,.02))},
  cart:r=>{cart(r,...at_(r,-.40,-.20));cart(r,...at_(r,.40,.04));hwa(r,...at_(r,0,-.36));hwa(r,...at_(r,-.70,.38));hwa(r,...at_(r,.72,-.40));thing(r,'p_stones',...at_(r,.05,.46),14)},
  drum:r=>{r.drum=at_(r,rr(-.06,.06),-.40);flag(r,...at_(r,-.26,-.52));flag(r,...at_(r,.26,-.52));hwa(r,...at_(r,-.56,-.10));hwa(r,...at_(r,.56,-.10));hwa(r,...at_(r,0,.44));r.geo=2},
  poles:r=>{for(const s of[-1,1])for(let i=0;i<4;i++)pole(r,...at_(r,s*(.62+rr(-.03,.03)),-.62+i*.40),70);hwa(r,...at_(r,-.24,-.18));hwa(r,...at_(r,.24,-.18));hwa(r,...at_(r,0,.46))},
  ring:r=>{thing(r,'p_post',...at_(r,0,-.06),10);for(let i=0;i<8;i++){const a=i/8*TAU+.2;pole(r,...at_(r,Math.cos(a)*.52,Math.sin(a)*.62-.02),64)}hwa(r,...at_(r,-.18,.10));hwa(r,...at_(r,.18,.10))}};
 const TAU=Math.PI*2,bag=[],next=()=>{if(!bag.length)bag.push(...(THEMEF[f]||['bench']).slice().sort(()=>R()-.5));return bag.pop()};
 // the top of a yard, where the way on is. Over a bank of sand its edge is wherever the water starts
 const top=r=>{if(f)return r.y0;let j=r.cy/C|0;while(W(r.cx/C|0,j-1))j--;return j*C};
 for(const r of rooms){r.hw=(r.x1-r.x0)/2;r.hh=(r.y1-r.y0)/2}
 for(const r of rooms){
  if(r.k==='start'){if(water){boat(r,...at_(r,R()<.5?-.42:.42,.52))||boat(r,...at_(r,.42,.40));hwa(r,...at_(r,-.52,-.36));hwa(r,...at_(r,.52,-.36))}else{hwa(r,...at_(r,-.66,-.44));hwa(r,...at_(r,.66,-.44));if(f<3){thing(r,f>1?'p_pole1':'p_post',...at_(r,-.72,.34),9);thing(r,f>1?'p_pole0':'p_cang',...at_(r,.72,.34),f>1?8:20)}}r.set='start'}
  else if(r.k==='shrine'){r.sx=r.cx;r.sy=r.doors[0].sd==='N'?r.cy+(water?6:10):water?r.cy-30:r.y0+62;put('p_shrine',r.sx,r.sy);L.hard.push([r.sx-26,r.sy-14,r.sx+26,r.sy+13]);fire.push([r.sx,r.sy+22,24,150,1.5,1]);for(const s of[-1,1]){hwa(r,r.cx+s*r.hw*.60,r.cy+r.hh*.44);thing(r,'p_gat',r.sx+s*rr(38,46),r.sy+rr(16,24),0,40)}r.set='shrine'}
  else if(r.k==='chest'){r.sx=r.cx;r.sy=r.cy-6;r.chest=put('p_chest0',r.sx,r.sy,17);fire.push([r.sx,r.sy+20,22,110,.9,1]);if(clear(r,r.cx,r.cy+r.hh*.5,60))put('p_shoes',r.cx,r.cy+r.hh*.5);thing(r,'p_cang',r.cx+r.hw*.56,r.cy-r.hh*.26,20,70);hwa(r,r.cx-r.hw*.60,r.cy-r.hh*.36);r.set='chest'}
  else if(r.k==='boss'){const y=r.y0+58;put('p_gama',r.cx,y);post(r.cx,y,25);post(r.cx-17,y+4,14);post(r.cx+17,y+4,14);r.gama=props[props.length-1];for(const s of[-1,1]){hwa(r,r.cx+s*92,y+12);flag(r,r.cx+s*150,r.y0+30);thing(r,'p_drum',r.cx+s*250,r.y0+52,18,40);for(let i=0;i<4;i++)pole(r,r.cx+s*r.hw*.90,r.cy-r.hh*.42+i*r.hh*.40,40);hwa(r,r.cx+s*r.hw*.72,r.cy+r.hh*.70);bench(r,r.cx+s*r.hw*.52,r.cy+r.hh*.06)}r.hall=[r.cx-10,r.cx-10];r.set='boss'}
  else if(r.k==='exit'){const y=top(r);r.top=y;if(f===1){put('p_jail',r.cx,y-8);r.hall=[r.cx-150,r.cx+150];fire.push([r.cx-33,y-6,34,120,1.1,1],[r.cx+33,y-6,34,120,1.1,1])}else if(f===2){put('p_tent',r.cx,y-16);r.hall=[r.cx-84,r.cx+84]}else{put('p_hong',r.cx,y-6);r.hall=[r.cx-64,r.cx+64]}for(const s of[-1,1]){hwa(r,r.cx+s*104,y+36);hwa(r,...at_(r,s*.72,.44));flag(r,r.cx+s*(f===1?172:122),y+20);if(f===1)bench(r,...at_(r,s*.42,.06));if(f>1)for(let i=0;i<3;i++)pole(r,...at_(r,s*.86,-.42+i*.42),50)}r.set='exit';r.geo=f?1:3}
  else if(r.k==='elite'){r.set=f===1?'court':'poles';if(f===1){const y=r.y0+44;if(!r.doors.some(d=>d.sd==='N')&&clear(r,r.cx,y,60)){put('p_tent',r.cx,y);L.hard.push([r.cx-62,y-22,r.cx+62,y+12])}bench(r,...at_(r,-.44,.02));bench(r,...at_(r,.44,.02));hwa(r,...at_(r,-.22,-.26));hwa(r,...at_(r,.22,-.26));hwa(r,...at_(r,-.76,.46));hwa(r,...at_(r,.76,.46))}else SET.poles(r)}
  else{r.set=next();SET[r.set](r)}}
 for(const l of L.lanes)if(l.ver){const x=(l.q[0]+l.q[2])/2;put('p_hong',x,water?(l.q[1]+l.q[3])/2:l.q[3]-22)}
 const HL=rooms.filter(r=>r.hall),halled=(x,y)=>HL.some(r=>Math.abs((r.top||r.y0)-y)<44&&x>r.hall[0]&&x<r.hall[1]);
 if(water){ // a stockade wherever the far edge runs straight enough for one, and otherwise the open river
  const used=[];for(let i=4;i<gw-15;i++)for(let j=1;j<gh;j++)if(W(i,j)&&!W(i,j-1)){let lo=j,hi=j,good=1;for(let k=0;k<14&&good;k++){let b=-1;for(let q=-2;q<3;q++)if(W(i+k,j+q)&&!W(i+k,j+q-1)){b=j+q;break}if(b<0)good=0;else{lo=Math.min(lo,b);hi=Math.max(hi,b)}}if(!good||hi-lo>2)continue;const x=(i+7)*C,y=lo*C-7;if(used.some(p=>Math.abs(p[0]-x)<106&&Math.abs(p[1]-y)<40)||halled(x,(lo)*C)||L.lanes.some(l=>l.ver&&Math.abs(x-(l.q[0]+l.q[2])/2)<112&&y>l.q[1]-60&&y<l.q[3]+60)||R()<.42)continue;used.push([x,y]);put(R()<.55?'p_pal0':'p_pal1',x,y)}
  for(let i=5;i<gw-5;i+=9)for(let j=2;j<gh-2;j++)if(W(i,j)&&!W(i,j+1)&&R()<.16){const x=i*C,y=(j+1)*C+10;if(!L.lanes.some(l=>l.ver&&Math.abs(x-(l.q[0]+l.q[2])/2)<90&&y>l.q[1]-60&&y<l.q[3]+60))put(R()<.6?'p_stones':'p_low1',x,y)}
  // out in the river: a boat adrift, a pole nobody took down
  const near=(x,y,ax,up,dn)=>{for(let v=-up;v<=dn;v+=C*2)for(let u=-ax;u<=ax;u+=C*2)if(W((x+u)/C|0,(y+v)/C|0))return 1;return 0};
  for(let y=70;y<h;y+=104)for(let x=30;x<w;x+=150){const a=x+rr(-50,50),b=y+rr(-36,36),q=R();if(near(a,b,84,60,64))continue;if(q<.09)put('p_boat',a,b);else if(q<.19)put(pick(['p_pole0','p_pole2']),a,b);else if(q<.30)put('p_stones',a,b)}
  return}
 // palisades follow whatever edge there is
 const wall=(x,y)=>{put(R()<.62?'p_pal0':'p_pal1',x,y)};
 for(let j=1;j<gh;j++)for(let i=0,s=-1;i<=gw;i++){const e=W(i,j)&&!W(i,j-1);if(e&&s<0)s=i;if(!e&&s>=0){const a=s*C,b=i*C,y=j*C-11,H=HL.find(r=>Math.abs(r.y0-j*C)<C&&a<r.cx&&b>r.cx),seg=(a,b)=>{const l=b-a;if(l<36)return;if(l<78){put(R()<.5?'p_stones':'p_post',(a+b)/2,y+2);return}const n=Math.max(1,Math.round(l/106));for(let k=0;k<n;k++)wall(a+(k+.5)*l/n,y)};if(H){seg(a,H.hall[0]);seg(H.hall[1],b)}else seg(a,b);s=-1}}
 for(const sd of[-1,1])for(let i=1;i<gw-1;i++)for(let j=0,s=-1;j<=gh;j++){const e=W(i,j)&&!W(i+sd,j);if(e&&s<0)s=j;if(!e&&s>=0){const a=s*C-14,b=j*C+2,l=b-a,x=(i+(sd>0?1:0))*C+sd*8;if(l>44){const n=Math.max(1,Math.round(l/54));for(let k=0;k<n;k++)put('p_palv',x,a+(k+.5)*l/n)}s=-1}}
 for(let j=0;j<gh-1;j++)for(let i=0,s=-1;i<=gw;i++){const e=W(i,j)&&!W(i,j+1);if(e&&s<0)s=i;if(!e&&s>=0){for(let x=s*C+rr(44,70);x<i*C-44;x+=rr(100,150)){const q=R();put(q<.40?'p_low0':q<.80?'p_low1':q<.92?'p_stones':'p_gat',x,(j+1)*C+14)}s=-1}}
 // what stands outside: poles with their hats, more of them the further in
 const near=(x,y,ax,up,dn)=>{for(let v=-up;v<=dn;v+=C*2)for(let u=-ax;u<=ax;u+=C*2)if(W((x+u)/C|0,(y+v)/C|0))return 1;return 0},K=[0,.20,.58,.46][f];
 for(let y=60;y<h+40;y+=70)for(let x=-10;x<w+40;x+=88){const a=x+rr(-32,32),b=y+rr(-24,24);if(near(a,b,56,124,42)||HL.some(r=>Math.abs(a-r.cx)<200&&b<r.y0&&b>r.y0-250&&f===1))continue;const q=R();if(q<K)put(pick(['p_pole0','p_pole1','p_pole2']),a,b);else if(q<K+.34)put(q<K+.2?'p_tree0':'p_tree1',a,b);else if(q<K+.40)put('p_flag',a,b);else if(q<K+.46)put('p_stones',a,b)}}
// stakes to hide a gunner behind, and the drum they march to: r.geo so many barricades, r.drum where the drum stands. Things like any other that breaks
function barriers(L,R){const B=L.br,rr=(a,b)=>a+R()*(b-a);for(const r of L.rooms){if(r.drum){const p=ok(L,r.drum[0],r.drum[1],24)?r.drum:nearest(L,...r.drum);for(let i=B.length;i--;)if(Math.hypot(B[i].x-p[0],(B[i].y-p[1])/KD)<44)B.splice(i,1);B.push(r.drum={k:'drum',x:p[0],y:p[1],r:22,hp:4})}
  if(!/fight|lock|elite|exit/.test(r.k))continue;let n=(r.geo||0)+(R()<.6?1:0);for(let t=0;t<60&&n>0;t++){const x=rr(r.x0+80,r.x1-80),y=rr(r.y0+74,r.y1-58);if(!roomy(L,x,y)||B.some(b=>Math.hypot(b.x-x,(b.y-y)/KD)<64)||r.doors.some(d=>Math.hypot(d.x-x,(d.y-y)/KD)<d.hw+66))continue;B.push({k:'geo',x,y,r:22,hp:6});n--}}}
// reeds along the water, and in some places right across the sand
function shoreGrass(L,R,rr,W){const A=L.reeds=[],put=(x,y)=>{const q=R();A.push({x,y,k:q<.5?0:q<.86?1:2,c:0,b:0,d:R()<.5?-1:1})},wet=(x,y,d)=>{for(let a=0;a<8;a++)if(!W((x+Math.cos(a*.785)*d)/C|0,(y+Math.sin(a*.785)*d*KD)/C|0))return 1;return 0},lane=(x,y)=>L.lanes.some(l=>x>l.q[0]-30&&x<l.q[2]+30&&y>l.q[1]-30&&y<l.q[3]+30),busy=(x,y)=>L.solid.some(p=>Math.hypot(p[1]-x,(p[2]-y)/KD)<p[3]+13)||L.br.some(b=>Math.hypot(b.x-x,(b.y-y)/KD)<20);
 let sd=0;for(const r of L.rooms){const s1=rr(0,99),blot=(x,y)=>Math.sin(x*.021+s1)*Math.cos(y*.034+s1*1.7)+Math.sin((x+y)*.013+s1*2.3)*.6;for(let y=r.y0-30,n=0;y<r.y1+46;y+=13,n++)for(let x=r.x0-40+(n&1)*9;x<r.x1+40;x+=19){const X=x+rr(-6,6),Y=y+rr(-4,4),q=blot(X,Y);if(lane(X,Y)||busy(X,Y)||r.sx&&Math.hypot(r.sx-X,(r.sy-Y)/KD)<74)continue;const i=at(L,X,Y);if(i?(wet(X,Y,30)?q>-.1:r.reeds&&q>.72):wet(X,Y,1)&&!wet(X,Y,0)?0:[0,1,2,3,4,5,6,7].some(a=>at(L,X+Math.cos(a*.785)*30,Y+Math.sin(a*.785)*30*KD))&&q>-.35)put(X,Y)}}
 A.sort((a,b)=>a.y-b.y);const G=L.rg=new Map;for(const r of A){const k=rk(r.x,r.y);let c=G.get(k);if(!c)G.set(k,c=[]);c.push(r)}}
// ---- the palace, where time stands still: the yard before its gate, the court with its rank stones, the garden on the pond, and the throne room
const MAINC=[['start','fight','lock','fight','exit'],['start','fight','elite','lock','fight','exit'],['start','lock','fight','elite','lock','exit']];
const LOOKC=[{b:3,tint:[.98,.99,1.07],amb:[.009,.011,.021]},{b:3,tint:[1.03,.99,1.01],amb:[.013,.011,.017]},{b:3,water:1,still:41.7,tint:[.98,1.03,1.03],amb:[.010,.014,.021]},{b:4,tint:[1.06,.97,.92],amb:[.022,.011,.008]}];
const THEMEC=[['haetae','lamps','guard','sedans'],['ranks','vessels','ranks','jars'],['plums','pav','stones','pines']];
function makeCourt(f,seed){const R=rng(seed^0x2e5b),rr=(a,b)=>a+R()*(b-a),L=blank(f,seed,3,LOOKC[f]);lay(L,R,rr,MAINC,SIDE);const N=f===2?natural(L,R,rr,seed,1):null,{open,W,fill}=N||corners(L,R,rr);
 dressCourt(L,R,rr,W);const D=rng(seed^0x51f3);if(N){for(const q of L.hard)N.each(...q,(x,y,k)=>N.wk[k]=0);strew(L,D)}else{for(const q of L.hard)fill(q,0);clutter(L,D)}
 for(const r of L.rooms)if(r.jars)for(const[x,y]of r.jars)if(ok(L,x,y,15)&&!L.solid.some(p=>Math.hypot(p[1]-x,(p[2]-y)/KD)<p[3]+16)&&!L.br.some(b=>Math.hypot(b.x-x,(b.y-y)/KD)<20))L.br.push({k:'jar',x,y});
 L.map=paint(L,R,open,N?garden(L,N):f>2?Float32Array.from(open):null);coarse(L);return L}
// paved: the way that winds through the garden, and the causeways whole
const garden=(L,N)=>{for(const l of L.lanes)N.each(l.q[0]-8,l.q[1]-8,l.q[2]+8,l.q[3]+8,(x,y,k)=>{if(N.wk[k])N.way[k]=1});return N.way};
function dressCourt(L,R,rr,W){const{props,solid,fire,rooms,w,h,gw,gh,f}=L,pick=a=>a[R()*a.length|0],pond=f===2,TAU=Math.PI*2;
 const put=(n,x,y,r=0)=>{const p=[n,x,y,r];props.push(p);if(r)solid.push(p);return p},post=(x,y,r)=>solid.push(['',x,y,r]);
 const clear=(r,x,y,m=92)=>ok(L,x,y,16)&&!r.doors.some(d=>Math.hypot(d.x-x,(d.y-y)/KD)<m+d.hw*.4)&&!r.cuts.some(q=>x>q[0]-26&&x<q[2]+26&&y>q[1]-16&&y<q[3]+26)&&!solid.some(p=>Math.hypot(p[1]-x,(p[2]-y)/KD)<p[3]+34);
 const at_=(r,a,b)=>[r.cx+a*r.hw,r.cy+b*r.hh],down=(r,n,x,y)=>/plum|gsol/.test(n)?r.doors.reduce((v,d)=>d.sd==='N'&&Math.abs(d.x-x)<86?Math.max(v,d.y+150):v,y):y;
 const thing=(r,n,x,y,q,m)=>{y=down(r,n,x,y);if(!clear(r,x,y,m))return 0;put(n,x,y,q);return 1},wide=(r,n,x,y,A,m)=>{if(!A.every(([a,b])=>clear(r,x+a,y+b,m)))return 0;put(n,x,y);for(const[a,b,q]of A)post(x+a,y+b,q);return 1};
 // a silk lantern on its pole; a stone lantern; a basin of fire on a post
 const lamp=(r,x,y,m=60)=>{if(clear(r,x,y,m)){put('p_slamp',x,y,8);fire.push([x+11,y,40,166,1.55,1])}},sdeung=(r,x,y)=>{if(clear(r,x,y,60)){put('p_sdeung',x,y,11);fire.push([x,y,32,150,1.4,1])}},basin=(r,x,y)=>{if(clear(r,x,y,60)){put('p_sotdae',x,y,10);fire.push([x,y,29,176,1.9])}};
 const cand=(r,x,y)=>{if(clear(r,x,y,30)){put('p_cand',x,y,8);fire.push([x,y,46,150,1.5,1])}},eodo=(r,x,a,b)=>{for(let y=a+30;y<b-18;y+=59)put('p_eodo',x,y)};
 const SET={
  haetae:r=>{eodo(r,r.cx,r.y0+18,r.y1-14);thing(r,'p_haet0',...at_(r,-.34,-.38),18);thing(r,'p_haet1',...at_(r,.34,-.38),18);for(const s of[-1,1]){lamp(r,...at_(r,s*.70,-.48));lamp(r,...at_(r,s*.60,.42))}},
  lamps:r=>{for(let i=-1;i<2;i++)for(const s of[-1,1])if(i||s<0)lamp(r,...at_(r,i*.58,s*.46));thing(r,'p_deo',...at_(r,-.26,.10),13);thing(r,'p_deo',...at_(r,.26,.10),13)},
  guard:r=>{thing(r,'p_drum_k',...at_(r,rr(-.06,.06),-.42),18);basin(r,...at_(r,-.42,-.30));basin(r,...at_(r,.42,-.30));basin(r,...at_(r,0,.46));thing(r,'p_deo',...at_(r,-.72,.34),13);thing(r,'p_deo',...at_(r,.72,.34),13)},
  sedans:r=>{const A=[[0,0,25],[-17,4,14],[17,4,14]];wide(r,'p_ysed',...at_(r,-.40,-.24),A);wide(r,'p_ysed',...at_(r,.38,-.30),A);wide(r,'p_ysed',...at_(r,.06,.30),A);lamp(r,...at_(r,-.02,-.36));lamp(r,...at_(r,-.70,.36));lamp(r,...at_(r,.70,.30))},
  // two rows of rank stones along the king's way, and behind each stone the one who stood there that night
  ranks:r=>{eodo(r,r.cx,r.y0+18,r.y1-14);r.rk=[];for(const s of[-1,1])for(let i=0;i<6;i++){const y=r.cy+(-.66+i*.25)*r.hh;if(clear(r,r.cx+s*60,y,46))put(R()<.12?'p_stele1':'p_stele',r.cx+s*60,y,8);for(let j=0;j<4;j++){const x=r.cx+s*(98+j*34);if(ok(L,x,y,14))r.rk.push([x,y+rr(-3,3)])}}for(const s of[-1,1]){basin(r,...at_(r,s*.82,-.50));basin(r,...at_(r,s*.82,.44))}},
  vessels:r=>{thing(r,'p_jung',...at_(r,-.42,-.28),17)&&fire.push([...at_(r,-.42,-.28),38,140,1.3,1]);thing(r,'p_jung',...at_(r,.42,-.28),17)&&fire.push([...at_(r,.42,-.28),38,140,1.3,1]);thing(r,'p_jung',...at_(r,0,.28),17)&&fire.push([...at_(r,0,.28),38,140,1.3,1]);for(const s of[-1,1]){thing(r,'p_altar',...at_(r,s*.14,-.46),14);basin(r,...at_(r,s*.76,.36))}},
  jars:r=>{r.jars=[];for(const s of[-1,1])for(let i=0;i<3;i++)for(let j=0;j<3;j++)r.jars.push([r.cx+s*(r.hw*.36+i*30),r.cy-r.hh*.34+j*19]);const S=[[-26,0,9],[-13,1,9],[0,0,9],[13,1,9],[26,0,9]];wide(r,'p_screen',...at_(r,-.52,-.50),S,50);wide(r,'p_screen',...at_(r,.52,-.50),S,50);basin(r,...at_(r,0,-.34));basin(r,...at_(r,-.70,.40));basin(r,...at_(r,.70,.40))},
  plums:r=>{for(const[a,b,n]of[[-.44,-.28,0],[.42,-.34,1],[.08,.34,0]]){const[x,y]=at_(r,a+rr(-.04,.04),b);if(thing(r,n?'p_plum1':'p_plum',x,y,11)){put('p_petals',x+rr(-26,26),y+rr(12,24));put('p_petals',x+rr(-44,44),y+rr(-6,34))}}sdeung(r,...at_(r,-.06,-.12));sdeung(r,...at_(r,.66,.20));sdeung(r,...at_(r,-.64,.30))},
  pav:r=>{const x=r.cx+rr(-14,14),y=r.cy-r.hh*.10;if(clear(r,x,y,120)){put('p_pav',x,y);post(x,y,42);fire.push([x,y+14,44,200,1.7,1])}thing(r,'p_goe',...at_(r,-.56,.36),14);thing(r,'p_goe',...at_(r,.56,-.40),14);sdeung(r,...at_(r,-.60,-.30));sdeung(r,...at_(r,.58,.34))},
  stones:r=>{for(const[a,b]of[[-.42,-.20],[.40,.22],[.04,-.42]])thing(r,'p_goe',...at_(r,a+rr(-.05,.05),b),14);thing(r,'p_plum1',...at_(r,.56,-.32),11);sdeung(r,...at_(r,-.10,.10));sdeung(r,...at_(r,-.66,.34));sdeung(r,...at_(r,.20,-.10))},
  pines:r=>{for(const[a,b]of[[-.46,-.24],[.44,.10],[-.02,.40]])thing(r,'p_gsol',...at_(r,a+rr(-.05,.05),b),15);sdeung(r,...at_(r,.04,-.24));sdeung(r,...at_(r,-.52,.36));sdeung(r,...at_(r,.60,-.36))}};
 const bag=[],next=()=>{if(!bag.length)bag.push(...(THEMEC[f]||['lamps']).slice().sort(()=>R()-.5));return bag.pop()};
 const top=r=>{if(!pond)return r.y0;let j=r.cy/C|0;while(W(r.cx/C|0,j-1))j--;return j*C};
 for(const r of rooms){r.hw=(r.x1-r.x0)/2;r.hh=(r.y1-r.y0)/2}
 for(const r of rooms){
  if(r.k==='start'){if(f>2){for(const s of[-1,1]){put('p_pil',r.cx+s*r.hw*.80,r.cy-r.hh*.30,12);cand(r,r.cx+s*r.hw*.46,r.cy-r.hh*.42);put('p_book_h',r.cx+s*r.hw*.62,r.cy+r.hh*.44)}}else if(pond){sdeung(r,...at_(r,-.56,-.36));sdeung(r,...at_(r,.56,-.36));thing(r,'p_plum',...at_(r,-.60,.42),11,60)}else{lamp(r,...at_(r,-.64,-.42));lamp(r,...at_(r,.64,-.42));thing(r,'p_deo',...at_(r,-.72,.40),13);thing(r,'p_deo',...at_(r,.72,.40),13)}r.set='start'}
  else if(r.k==='shrine'){r.sx=r.cx;r.sy=r.doors[0].sd==='N'?r.cy+(pond?6:10):pond?r.cy-30:r.y0+62;put('p_shrine',r.sx,r.sy);L.hard.push([r.sx-26,r.sy-14,r.sx+26,r.sy+13]);fire.push([r.sx,r.sy+22,24,150,1.5,1]);for(const s of[-1,1])(pond?sdeung:lamp)(r,r.cx+s*r.hw*.60,r.cy+r.hh*.42);r.set='shrine'}
  else if(r.k==='chest'){r.sx=r.cx;r.sy=r.cy-6;r.chest=put('p_chest0',r.sx,r.sy,17);fire.push([r.sx,r.sy+20,22,110,.9,1]);if(clear(r,r.cx-r.hw*.5,r.cy+r.hh*.46,50))put('p_book_h',r.cx-r.hw*.5,r.cy+r.hh*.46);(pond?sdeung:lamp)(r,r.cx-r.hw*.60,r.cy-r.hh*.36);thing(r,pond?'p_goe':'p_deo',r.cx+r.hw*.60,r.cy-r.hh*.20,13,60);r.set='chest'}
  else if(r.k==='boss'){const y=r.y0+52;r.throne=put('p_throne',r.cx,y);L.hard.push([r.cx-84,r.y0,r.cx+84,y+13]);fire.push([r.cx-34,y,70,170,1.1,1],[r.cx+34,y,70,170,1.1,1]);r.cu=[];
   for(const s of[-1,1]){for(const b of[-.52,.06,.64])put('p_pil',r.cx+s*r.hw*.88,r.cy+b*r.hh,12);put('p_pil',r.cx+s*r.hw*.40,r.y0+44,12);cand(r,r.cx+s*108,y+26);for(const b of[-.24,.36,.80])cand(r,r.cx+s*r.hw*.76,r.cy+b*r.hh);
    for(let i=0;i<4;i++)for(let j=0;j<2;j++){const x=r.cx+s*(72+j*64),yy=r.cy+(-.22+i*.29)*r.hh;put('p_cushion',x,yy);r.cu.push([x,yy])}put('p_rods',r.cx+s*rr(30,170),r.cy+rr(-.2,.7)*r.hh);put('p_book_h',r.cx+s*r.hw*.60,r.y0+46+rr(-4,6))}r.set='boss'}
  else if(r.k==='exit'){const y=top(r);r.top=y;
   if(!f){put('p_gmun',r.cx,y-6);r.hall=[r.cx-158,r.cx+158];eodo(r,r.cx,y+20,r.y1-14);fire.push([r.cx,y+4,40,120,1,1]);thing(r,'p_haet0',r.cx-116,y+60,18,40);thing(r,'p_haet1',r.cx+116,y+60,18,40)}
   else if(f===1){put('p_jeon',r.cx,y-4);r.hall=[r.cx-160,r.cx+160];eodo(r,r.cx,y+24,r.y1-14);fire.push([r.cx-70,y-20,60,150,1,1],[r.cx+70,y-20,60,150,1,1]);for(const s of[-1,1]){thing(r,'p_jung',r.cx+s*132,y+56,17,40)&&fire.push([r.cx+s*132,y+56,38,140,1.3,1]);for(let i=0;i<4;i++){const yy=y+84+i*44;if(yy<r.y1-40)put('p_stele',r.cx+s*60,yy,8)}}}
   else{put('p_hmun',r.cx,y-6);r.hall=[r.cx-80,r.cx+80];fire.push([r.cx,y+2,26,130,1.4,1]);for(const s of[-1,1]){thing(r,s<0?'p_plum':'p_plum1',r.cx+s*r.hw*.50,y+78,11,50);sdeung(r,r.cx+s*66,y+42)}}
   for(const s of[-1,1])(pond?sdeung:f?basin:lamp)(r,...at_(r,s*.72,.40));r.set='exit'}
  else if(r.k==='elite'){r.set=f===1?'vessels':f?'pav':'haetae';SET[r.set](r)}
  else{r.set=next();SET[r.set](r)}}
 // what marks a way between two yards: a pair of lanterns, or the stone rail of a causeway
 for(const l of L.lanes){const[a,b,c,d]=l.q;if(pond){if(l.ver)for(let y=b+30;y<d-4;y+=58)for(const x of[a-3,c+3])put('p_railv',x,y);else for(let x=a+50;x<c-10;x+=103){put('p_rail',x,b-2);put('p_rail',x,d+9)}}else if(l.ver)for(const x of[a-12,c+12]){put('p_slamp',x,d-20);fire.push([x+11,d-20,40,140,1.2,1])}}
 const HL=rooms.filter(r=>r.hall),near=(x,y,ax,up,dn)=>{for(let v=-up;v<=dn;v+=C*2)for(let u=-ax;u<=ax;u+=C*2)if(W((x+u)/C|0,(y+v)/C|0))return 1;return 0};
 if(pond){ // still water all round, lotus gone brown in it, and here and there a pavilion nobody rows out to
  const used=[];for(let y=70;y<h;y+=92)for(let x=30;x<w;x+=128){const a=x+rr(-44,44),b=y+rr(-32,32),q=R();if(near(a,b,64,40,56))continue;if(q<.46)put('p_lotusd',a,b);else if(q<.56&&!near(a,b,110,120,70)&&!used.some(p=>Math.hypot(p[0]-a,p[1]-b)<340)){used.push([a,b]);put('p_pav',a,b);fire.push([a,b+14,44,150,1,1])}}
  for(let i=5;i<gw-5;i+=7)for(let j=2;j<gh-2;j++)if(W(i,j)&&!W(i,j+1)&&R()<.22){const x=i*C,y=(j+1)*C+16;if(!L.lanes.some(l=>x>l.q[0]-70&&x<l.q[2]+70&&y>l.q[1]-60&&y<l.q[3]+60))put('p_lotusd',x,y)}
  return}
 // walls along whatever edge there is
 const wall=(x,y)=>{put(f>2?'p_hwall':R()<.86?'p_kwall':'p_kwall1',x,y)};
 for(let j=1;j<gh;j++)for(let i=0,s=-1;i<=gw;i++){const e=W(i,j)&&!W(i,j-1);if(e&&s<0)s=i;if(!e&&s>=0){const a=s*C,b=i*C,y=j*C-(f>2?6:9),H=HL.find(r=>Math.abs(r.y0-j*C)<C&&a<r.cx&&b>r.cx),seg=(a,b)=>{const l=b-a;if(l<36)return;if(l<78){put(f>2?'p_pil':'p_deo',(a+b)/2,y+2);return}const n=Math.max(1,Math.round(l/106));for(let k=0;k<n;k++)wall(a+(k+.5)*l/n,y)};if(H){seg(a,H.hall[0]);seg(H.hall[1],b)}else seg(a,b);s=-1}}
 for(const sd of[-1,1])for(let i=1;i<gw-1;i++)for(let j=0,s=-1;j<=gh;j++){const e=W(i,j)&&!W(i+sd,j);if(e&&s<0)s=j;if(!e&&s>=0){const a=s*C-14,b=j*C+2,l=b-a,x=(i+(sd>0?1:0))*C+sd*8;if(l>44){const n=Math.max(1,Math.round(l/52));for(let k=0;k<n;k++)put(f>2?'p_hwallv':'p_kwallv',x,a+(k+.5)*l/n)}s=-1}}
 if(f<3)for(let j=0;j<gh-1;j++)for(let i=0,s=-1;i<=gw;i++){const e=W(i,j)&&!W(i,j+1);if(e&&s<0)s=i;if(!e&&s>=0){const n=Math.floor((i-s)*C/150);for(let k=0;k<n;k++)put('p_rail',s*C+((k+.5)/n)*(i-s)*C,(j+1)*C+15);s=-1}}
 // roofs and pines beyond the wall
 if(f<3)for(let y=60;y<h+40;y+=74)for(let x=-10;x<w+40;x+=112){const a=x+rr(-38,38),b=y+rr(-24,24);if(near(a,b,70,130,48)||HL.some(r=>Math.abs(a-r.cx)<230&&b<r.y0&&b>r.y0-300))continue;const q=R();if(q<.40)put('p_gsol',a,b);else if(q<.54)put(R()<.5?'p_plum':'p_plum1',a,b);else if(q<.60)put('p_deo',a,b)}}
// ---- a place only to look at: where the story ends. 'cut' and 'sit' in the throne room, 'send' in the court outside it as day breaks. (x, y) is where the eye rests
const LOOKE={cut:{b:4,tint:[.95,.98,1.07],amb:[.012,.015,.027]},send:{b:3,tint:[1.10,1,.96],amb:[.085,.045,.042]},sit:{b:4,tint:[1.06,.97,.92],amb:[.020,.010,.008]}};
function makeStage(k){const x=700,y=680,out=k==='send',L=blank(out?1:3,7,3,LOOKE[k]),{props,fire}=L,put=(n,a,b)=>props.push([n,x+a,y+b,0]),lit=(n,a,b,z,r,v)=>{put(n,a,b);fire.push([x+a,y+b,z,r,v,1])},top=y-(out?206:262),sides=[-1,1];
 L.w=1400;L.h=1240;L.br=[];L.rooms=[{k:'start',id:0,big:1,x0:40,y0:top,x1:1360,y1:1200,cx:x,cy:y,doors:[],cuts:[],done:1,seen:1,main:0}];const gw=L.gw=Math.ceil(L.w/C),gh=L.gh=Math.ceil(L.h/C);L.wk=new Uint8Array(gw*gh);for(let j=Math.round(top/C);j<Math.round(1200/C);j++)L.wk.fill(1,j*gw+5,j*gw+gw-5);const open=Uint8Array.from(L.wk);
 if(out){put('p_dawn',0,-262);for(const s of sides)put('p_dawn1',s*420/PQ,-262);put('p_jeon',0,-210);for(const s of sides){put('p_jung',s*122,-150);for(let i=0;i<8;i++)put(i&1?'p_stele1':'p_stele',s*52,-140+i*42);for(let i=0;i<4;i++)put(i&1?'p_kwall1':'p_kwall',s*(214+i*107),-214);put('p_plum',s*330,-120);put('p_plum1',s*452,-30);put('p_gsol',s*300,-300);put('p_gsol',s*424,-318);put('p_sotdae',s*262,-60)}for(let i=0;i<8;i++)put('p_eodo',0,-160+i*59);for(const[a,b]of[[-150,-26],[-86,64],[96,-60],[140,86],[-30,120],[210,30],[-236,100],[300,120],[-330,40]])put('p_petals',a,b)}
 else{for(let i=-6;i<7;i++)put('p_hwall',i*106,-262);put('p_throne',0,-206);for(const s of sides){for(const[a,b]of[[122,-170],[146,-50],[170,80],[250,-196],[362,-196],[474,-196],[300,40],[430,40]])put('p_pil',s*a,b);put('p_screen',s*186,-190);put('p_book_h',s*306,-150);if(k==='sit'){lit('p_cand',s*92,-174,56,170,1.55);lit('p_cand',s*112,-82,56,160,1.3);lit('p_cand',s*138,46,56,150,1);lit('p_cand',s*214,-112,56,150,1);lit('p_cand',s*306,-24,56,150,1)}else for(const[a,b]of[[92,-174],[112,-82],[214,-112],[306,-24]])put('p_cand0',s*a,b)}
  if(k==='cut'){put('p_robe',-4,-104);put('p_crown',34,-78);put('p_rods',-46,-84);put('p_rods',60,-112);put('p_rods',-150,40);put('p_book_h',92,-22);put('p_book_h',-98,-30);for(const[a,b]of[[-140,-62],[-92,20],[-44,-20],[18,66],[66,6],[120,-40],[150,60],[230,-30],[-250,30],[320,70],[-340,-60]])put('p_petals',a,b)}
  else{put('p_crown',30,-92);for(const s of sides)for(let j=0;j<4;j++)put('p_cushion',s*50,-44+j*44)}}
 for(const p of props)if(p[1]<0)p[1]=0;L.map=paint(L,rng(5),open,out?null:Float32Array.from(open));coarse(L);return L}
const allReed=(L,x,y,r,f)=>{const G=L.rg;if(!G)return;const q=r*KD;for(let j=(y-q)/RC|0;j<=(y+q)/RC;j++)for(let i=(x-r)/RC|0;i<=(x+r)/RC;i++){const c=G.get(j*512+i);if(c)for(const a of c)f(a)}},eachReed=(L,x,y,r,f)=>allReed(L,x,y,r,a=>{if(!a.c)f(a)});
// how deep in the grass a spot is: the number of standing clumps around it
const hidden=(L,x,y)=>{let n=0;eachReed(L,x,y,22,a=>{const u=a.x-x,v=(a.y-y)/KD;if(u*u+v*v<484)n++});return n};
// true when grass close by was cut after this moment
const bared=(L,x,y,t)=>{let n=false;allReed(L,x,y,36,a=>{if(a.c>t&&Math.hypot(a.x-x,(a.y-y)/KD)<36)n=true});return n};
// the map the ground shader reads
function paint(L,R,open,way){const{gw,gh,rooms,lanes}=L,n=gw*gh,G=new Float32Array(n),A=new Float32Array(n),I=Float32Array.from(open);
 const box=(a,x0,y0,x1,y1,v)=>{for(let j=Math.max(0,y0/C|0);j<Math.min(gh,y1/C);j++)for(let i=Math.max(0,x0/C|0);i<Math.min(gw,x1/C);i++)a[j*gw+i]=Math.max(a[j*gw+i],v)};
 if(way)G.set(way);else{for(const r of rooms){const dirt=['tree','chest','shrine','bare'].includes(r.set);if(!dirt)box(G,r.x0+22,r.y0-10,r.x1-22,r.y1-20,.92);else if(r.set==='bare')box(G,r.cx-r.hw*.5,r.cy-r.hh*.5,r.cx+r.hw*.5,r.cy+r.hh*.5,.8);
  for(const d of r.doors){const a=d.hw*.62;if(d.sd==='N'||d.sd==='S'){box(G,d.s-a,Math.min(d.y,r.cy),d.s+a,Math.max(d.y,r.cy),1);box(G,Math.min(d.s,r.cx)-a,r.cy-a*.7,Math.max(d.s,r.cx)+a,r.cy+a*.7,1)}else{box(G,Math.min(d.x,r.cx),d.s-a*.7,Math.max(d.x,r.cx),d.s+a*.7,1);box(G,r.cx-a,Math.min(d.s,r.cy),r.cx+a,Math.max(d.s,r.cy),1)}}if(r.set==='shrine')box(G,r.sx-60,r.sy-30,r.sx+60,r.sy+50,1)}
 for(const l of lanes){const[a,b,c,d]=l.q,m=l.ver?(c-a)*.19:0,k=l.ver?0:(d-b)*.22;box(G,a+m,b+k,c-m,d-k,l.main?1:.62)}}
 for(const l of lanes)box(A,...l.q,1);
 const blur=(a,r)=>{const t=new Float32Array(n);for(let j=0;j<gh;j++){let s=0;for(let i=-r;i<gw;i++){if(i+r<gw)s+=a[j*gw+i+r];if(i-r-1>=0)s-=a[j*gw+i-r-1];if(i>=0)t[j*gw+i]=s/(2*r+1)}}const o=new Float32Array(n);for(let i=0;i<gw;i++){let s=0;for(let j=-r;j<gh;j++){if(j+r<gh)s+=t[(j+r)*gw+i];if(j-r-1>=0)s-=t[(j-r-1)*gw+i];if(j>=0)o[j*gw+i]=s/(2*r+1)}}return o};
 const r1=blur(I,1),g1=blur(blur(G,1),1),b1=blur(blur(I,9),8),a1=blur(A,3),d=new Uint8Array(n*4);for(let i=0;i<n;i++){d[i*4]=r1[i]*255;d[i*4+1]=g1[i]*255;d[i*4+2]=Math.min(255,b1[i]*560);d[i*4+3]=a1[i]*255}return{w:gw,h:gh,d}}
// ---- moving about
const at=(L,x,y)=>x>=0&&y>=0&&x<L.w&&y<L.h&&L.wk[(y/C|0)*L.gw+(x/C|0)];
const ok=(L,x,y,r)=>at(L,x-r,y)&&at(L,x+r,y)&&at(L,x,y-r*KD)&&at(L,x,y+r*KD);
// how broad one may be who stands here
const fit=(L,x,y)=>{for(const r of[12,6,4,2])if(ok(L,x,y,r))return r>6?11:r;return 0};
// carry o from (x,y) to where it now stands, sliding along edges. Whoever was put down in a spot too tight for him draws himself in until he is out of it
function slide(L,o,x,y,r){const dx=o.x-x,dy=o.y-y,n=Math.min(48,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/6));if(!n)return 0;if(!ok(L,x,y,r)){if(ok(L,o.x,o.y,r))return 0;while(r>2&&!ok(L,x,y,r))r-=2;if(!ok(L,x,y,r)){const p=nearest(L,x,y);o.x+=(p[0]-o.x)*.25;o.y+=(p[1]-o.y)*.25;return 1}}let hit=0;for(let i=0;i<n;i++){if(ok(L,x+dx/n,y,r))x+=dx/n;else hit=1;if(ok(L,x,y+dy/n,r))y+=dy/n;else hit=1}o.x=x;o.y=y;return hit}
function nearest(L,x,y){const a=x/FC|0,b=y/FC|0;let m=1e9,q=[L.rooms[0].cx,L.rooms[0].cy];for(let r=0;r<9;r++){for(let j=b-r;j<=b+r;j++)for(let i=a-r;i<=a+r;i++){if(i<0||j<0||i>=L.fw||j>=L.fh||Math.max(Math.abs(i-a),Math.abs(j-b))!==r||!L.free[j*L.fw+i])continue;const u=(i+.5)*FC,v=(j+.5)*FC,d=Math.hypot(u-x,v-y);if(d<m){m=d;q=[u,v]}}if(m<1e9)break}return q}
const see=(L,x,y,u,v)=>{const n=Math.ceil(Math.hypot(u-x,v-y)/9);for(let i=1;i<n;i++)if(!at(L,x+(u-x)*i/n,y+(v-y)*i/n))return false;return true};
// steps to (x,y) from everywhere
function flow(L,x,y,F){const{fw,fh,free}=L,n=fw*fh;if(!F||F.length!==n)F=new Uint16Array(n);F.fill(65535);let[u,v]=[x/FC|0,y/FC|0];if(!free[v*fw+u]){const p=nearest(L,x,y);u=p[0]/FC|0;v=p[1]/FC|0}const Q=new Int32Array(n);let a=0,b=0;Q[b++]=v*fw+u;F[v*fw+u]=0;while(a<b){const c=Q[a++],i=c%fw,d=F[c]+1;for(const[k,g]of[[c-1,i>0],[c+1,i<fw-1],[c-fw,c>=fw],[c+fw,c<n-fw]])if(g&&free[k]&&F[k]>d){F[k]=d;Q[b++]=k}}return F}
// direction of the next step, or null when there is no way
// (whoever stands so close to a log or a stone that his own square counts as taken must not be sent to the square on its far side)
const through=(L,x,y,u,v)=>{const ax=u-x,ay=(v-y)/KD,l=ax*ax+ay*ay||1;return L.solid.some(p=>{const bx=p[1]-x,by=(p[2]-y)/KD,t=Math.min(1,(ax*bx+ay*by)/l);return t>.02&&Math.hypot(bx-ax*t,by-ay*t)<p[3]+5})||!see(L,x,y,u,v)};
function step(L,F,x,y){const{fw,fh}=L,i=x/FC|0,j=y/FC|0,g=(a,b)=>a<0||b<0||a>=fw||b>=fh?65535:F[b*fw+a],X=a=>(i+a+.5)*FC,Y=b=>(j+b+.5)*FC,tight=g(i,j)===65535;let m=tight?65534:g(i,j),q=null,m2=m,q2=null;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){if(!a&&!b)continue;if(a&&b&&!tight&&(g(i+a,j)===65535||g(i,j+b)===65535))continue;const v=g(i+a,j+b)+(a&&b?.4:0);if(v<m2){m2=v;q2=[a,b]}if(v<m&&!(tight&&through(L,x,y,X(a),Y(b)))){m=v;q=[a,b]}}q=q||q2;return q&&Math.atan2((Y(q[1])-y)/KD,X(q[0])-x)}
// shut or open every way into a yard
function doors(L,r,shut){const{gw,wk}=L;if(shut){r.bar=[];for(const d of r.doors){const v=d.sd==='N'||d.sd==='S',a=v?[d.s-d.hw,d.sd==='N'?r.y0-20:r.y1+4,d.s+d.hw,d.sd==='N'?r.y0-4:r.y1+20]:[d.sd==='W'?r.x0-20:r.x1+4,d.s-d.hw,d.sd==='W'?r.x0-4:r.x1+20,d.s+d.hw];d.bar=a;for(let j=Math.round(a[1]/C);j<Math.round(a[3]/C);j++)for(let i=Math.round(a[0]/C);i<Math.round(a[2]/C);i++){const k=j*gw+i;if(wk[k]){wk[k]=0;r.bar.push(k)}}}}else if(r.bar){for(const k of r.bar)wk[k]=1;r.bar=null}refresh(L)}
const inside=(r,x,y,m=0)=>x>r.x0+m&&x<r.x1-m&&y>r.y0+m*KD&&y<r.y1-m*KD;
// a free spot in a yard, not too close to (x,y)
function spot(L,r,x,y,m=120){for(let q=0;q<60;q++){const a=r.x0+24+Math.random()*(r.x1-r.x0-48),b=r.y0+18+Math.random()*(r.y1-r.y0-34);if(!L.free[(b/FC|0)*L.fw+(a/FC|0)]||!ok(L,a,b,14))continue;if(Math.hypot(a-x,(b-y)/KD)<m*(1-q/70))continue;return[a,b]}return nearest(L,r.cx,r.cy)}
return{makeFloor,makeStage,refresh,at,ok,fit,slide,see,flow,step,doors,inside,spot,nearest,eachReed,hidden,bared}})();
// ---- powers that last for one run only: name, what each level does, small picture
const POW={
 wind:['칼바람',(l,z=1)=>`3번째 베기가 앞으로 날아갔다가 돌아오며 요괴를 끌고 온다. 오갈 때마다 피해 ${Math.round((16+l*11)*z)}`,'M3 12h15a5 5 0 1 0-5-5M3 18h22a4 4 0 1 1-4 5M3 24h9'],
 flame:['원혼 불꽃',(l,z=1)=>`죽은 요괴가 ${[0,18,28,38][l]}% 확률로 터지며 주변을 태운다. 피해 ${Math.round((12+l*4)*z)}`,'M16 3c2 6 9 9 9 17a9 9 0 0 1-18 0c0-4 2-6 4-8 0 3 1 4 3 5 1-5 0-9 2-14z'],
 shade:['그림자',l=>`목치기를 쓰면 그림자가 같은 길을 ${l}번 더 벤다`,'M3 24L28 7M19 6h9v9M4 14l8-5M13 28l8-5'],
 frost:['서리',l=>`맞으면 주변 요괴가 ${(1+l*.5).toFixed(1)}초 얼어붙는다`,'M16 3v26M5 9l22 14M27 9L5 23M12 5l4 4 4-4M12 27l4-4 4 4'],
 bolt:['벼락',(l,z=1)=>`${[0,2.6,1.9,1.3][l]}초마다 가까운 요괴에게 벼락이 떨어지고, 곁의 ${l}마리에게 옮겨 튄다. 피해 ${Math.round(46*z)}`,'M18 2L8 17h7l-3 13 12-17h-7z'],
 blood:['피의 갈증',l=>`요괴 10마리를 벨 때마다 체력 ${l*2}을 더 얻는다`,'M16 4c5 8 8 11 8 16a8 8 0 0 1-16 0c0-5 3-8 8-16z'],
 wide:['넓은 칼',l=>`베기와 칼춤이 닿는 거리 +${l*13}%`,'M4 27L22 9M14 27C24 25 28 18 27 5M4 17C5 9 11 4 19 4'],
 quick:['빠른 손',l=>`베는 속도 +${l*13}%`,'M4 9h12M4 16h16M4 23h12M18 6l10 10-10 10'],
 iron:['단단한 몸',l=>`받는 피해 -${l*12}%`,'M16 3l11 4v9c0 7-5 11-11 13C10 27 5 23 5 16V7zM11 15l4 4 7-8'],
 toll:['범종',(l,z=1)=>`칼춤이 끝나면 종소리가 퍼진다. 피해 ${Math.round((35+l*25)*z)}`,'M8 24V14a8 8 0 0 1 16 0v10zM5 24h22M16 3v3M16 24v4'],
 vital:['급소',l=>`치명타 확률 +${l*8}%`,'M16 4v7M16 21v7M4 16h7M21 16h7M16 10a6 6 0 1 0 0 12 6 6 0 0 0 0-12z'],
 beads:['염주',(l,z=1)=>`구슬 ${l+1}개가 저마다 날아가 가까운 요괴를 꿰뚫고 돌아온다. 피해 ${Math.round((14+l*4)*z)}, 큰 요괴는 절반. 날아오는 것도 쳐 낸다`,'M16 4a3 3 0 1 0 .1 0M26 10a3 3 0 1 0 .1 0M26 20a3 3 0 1 0 .1 0M16 26a3 3 0 1 0 .1 0M6 20a3 3 0 1 0 .1 0M6 10a3 3 0 1 0 .1 0']};
// the same powers in the hunter's hands, where they do something else
const POWH={
 wind:['바람살',(l,z=1)=>`3번째 화살마다 바람살이 떼에 박혀 회오리로 돈다. 요괴를 빨아들이며 1초에 ${Math.round((15.6+l*3.8)*z)}씩 벤다. ${l}개까지`],
 shade:['범 그림자',l=>`범 부르기를 쓰면 그림자 범이 같은 곳을 ${l}번 더 덮친다`],
 wide:['큰 발톱',l=>`함께 다니는 둘이 할퀴고 꾀는 넓이 +${l*13}%, 피해 +${l*18}%`],
 quick:['빠른 손',l=>`쏘는 속도 +${l*13}%`],
 toll:['범종',(l,z=1)=>`몰이가 끝나면 모인 자리에서 종소리가 퍼진다. 피해 ${Math.round((35+l*25)*1.6*z)}`]};
// and in hers
const POWS={
 wind:['살바람',(l,z=1)=>`3번째 부적이나 내려찍기마다 살바람이 떼에 박혀 회오리로 돈다. 요괴를 빨아들이며 1초에 ${Math.round((15.6+l*3.8)*.75*z)}씩 벤다. ${Math.min(l,2)}개까지`],
 shade:['그림자 귀신',l=>`살을 날리거나 돌격하면 그림자가 같은 곳을 ${l}번 더 친다`],
 wide:['넓은 굿',l=>`부적이나 언월도, 방울, 귀신이 닿는 넓이 +${l*13}%`],
 quick:['빠른 손',l=>`부적을 날리고 언월도를 휘두르는 속도 +${l*13}%`],
 toll:['범종',(l,z=1)=>`방울을 흔들고 나면 종소리가 퍼진다. 피해 ${Math.round((35+l*25)*z)}`]};
// and in those of 암행어사
const POWA={
 wind:['땅 울림',(l,z=1)=>`땅을 찍을 때마다 땅이 갈라지며 뻗고, 그 위의 요괴가 솟구쳤다 떨어지며 둘레까지 친다. 피해 ${Math.round((16+l*11)*z)}`],
 shade:['그림자 말',l=>`역마 돌진을 하면 그림자 말이 같은 길을 ${l}번 더 달린다`],
 wide:['넓은 호령',l=>`방망이, 오랏줄, 말발굽, 역졸이 닿는 넓이 +${l*13}%`],
 quick:['빠른 손',l=>`방망이를 휘두르는 속도 +${l*13}%`],
 toll:['범종',(l,z=1)=>`오랏줄이 풀리면 묶은 자리에서 종소리가 퍼진다. 피해 ${Math.round((35+l*25)*z)}`]};
const PMAX=3;
// What only one hero can have. These are not among the twelve: from the second lap on, one of the hero's own three is taken at the start of every lap
const OWN={
 mang:{
  bleed:['마르지 않는 피',l=>`벤 요괴가 ${[0,4,7,10][l]}초 피를 흘린다. 작은 요괴는 벨수록 심하다.${l>2?' 죽으면 옆으로 번진다':''}`,'M11 4c4 6 6 8 6 12a6 6 0 0 1-12 0c0-4 2-6 6-12zM24 12v6M24 23v4M19 27v1'],
  neck:['떨어지는 목',l=>`체력이 ${[0,12,18,25][l]}%도 안 남은 작은 요괴는 베는 즉시 목이 떨어진다`,'M16 3a6 6 0 1 0 .1 0M4 23L28 14M8 29c1-4 15-4 16 0'],
  roam:['떠도는 원혼',l=>`원혼 ${l}마리가 곁을 떠나 혼자 요괴를 찾아 벤다. 원혼이 죽이면 살기가 더 많이 찬다`,'M5 28V13a7 7 0 0 1 14 0v15l-3-3-4 3-4-3zM10 13v1M14 13v1M22 6h6v6M28 6l-6 6']},
 hunt:{
  hungry:['굶주린 범',l=>`함께 다니는 둘이 ${[0,20,35,50][l]}% 더 자주 덤비고, 무는 피해 +${l*60}%`,'M4 6h24M7 6l3 7 3-7M13 6l3 7 3-7M19 6l3 7 3-7M4 27h24M9 27l3-6 3 6M17 27l3-6 3 6'],
  gang:['협공',(l,z=1)=>`둘이 같은 요괴를 잇달아 물면 크게 찢는다. 피해 ${Math.round(gangDm(l)*z)}`,'M4 6l10 20M10 4l8 17M28 6L18 26M22 4l-8 17'],
  far:['먼 살',l=>`멀리 있는 요괴에게 쏜 화살은 피해 +${[0,25,40,60][l]}%`,'M3 29L21 11M21 11V5l7-2-2 7-5 1M3 21v8h8']},
 sham:{
  hold:['붙드는 넋',l=>`귀신과 신장이 ${[0,4,8,12][l]}초 더 머문다. 귀신을 ${l}마리${l>2?', 신장을 1명':''} 더 거느린다`,'M8 4h16M8 28h16M10 4c0 9 12 15 12 24M22 4c0 9-12 15-12 24'],
  last:['마지막 한',(l,z=1)=>`귀신이 사라질 때 그 자리에서 터진다. 피해 ${Math.round(lastDm(l)*z)}, 신장은 2배`,'M16 3v7M16 22v7M3 16h7M22 16h7M7 7l4 4M21 21l4 4M25 7l-4 4M11 21l-4 4'],
  share:['나눠 진 한',l=>`귀신이 곁에 있으면 받는 피해의 ${[0,20,30,40][l]}%를 귀신이 대신 받는다`,'M9 4a4 4 0 1 0 .1 0M23 4a4 4 0 1 0 .1 0M3 28c0-10 12-10 12 0M17 28c0-10 12-10 12 0']},
 amh:{
  relay:['쉬지 않는 역참',l=>`가만히 있어도 말이 ${[0,7,5,3.5][l]}초에 한 필씩 돌아온다. 본래는 10초`,'M3 25c0-6 3-8 7-8h7l3-8 5 4-1 6-3 1v5M9 23v5M20 23v5M26 4v5h5'],
  guilt:['연좌',(l,z=1)=>`묶인 요괴가 하나 죽을 때마다 함께 묶인 나머지가 다친다. 피해 ${Math.round(guiltDm(l)*z)}`,'M8 5a4 4 0 1 0 .1 0M24 5a4 4 0 1 0 .1 0M16 19a4 4 0 1 0 .1 0M12 9h8M10 13l4 6M22 13l-4 6M5 28h22'],
  lead:['앞장',l=>`곁에 있는 역졸 한 명마다 내 방망이의 피해 +${[0,4,7,10][l]}%. 8명까지`,'M16 3v26M16 4h11l-4 5 4 5H16M4 29v-6M9 29v-9M23 29v-9M28 29v-6']}};
const gangDm=l=>24+20*l,lastDm=l=>14+12*l,guiltDm=l=>16+14*l,OWNK=Object.assign({},...Object.values(OWN));
// ---- where one can go. up: how many laps ahead of the temple the first lap here is
const PLACES=[
 {n:'폐사찰',of:'귀신',area:['1구역','2구역','3구역','법당'],sub:['절 입구','천왕문','탑 마당','목 없는 주지가 기다린다'],next:['','천왕문이에요','탑 마당이에요'],last:'주지가 기다리는 법당이에요',boss:'목 없는 주지',bs:'주지',line:'불타 버린 절의 마지막 주인',up:0,
  lead:{elite:['s','무너진 사천왕상'],exit:['o','두억시니가 길을 막는다'],boss:['z']},t:'무너진 절. 원귀와 꼭두가 떼로 나오고, 길은 갈 때마다 바뀌어요.'},
 {n:'범골',of:'짐승',area:['1구역','2구역','3구역','범굴'],sub:['산어귀 억새밭','호식총 골짜기','범굴 앞','산군이 기다린다'],next:['','호식총 골짜기예요','범굴 앞이에요'],last:'산군이 기다리는 범굴이에요',boss:'산군',bs:'산군',line:'사람을 먹고 커진 외눈 범',up:1,
  lead:{elite:['B','덫을 문 곰'],exit:['A','우두머리 늑대가 길을 막는다'],boss:['L']},t:'짐승이 억새에 숨어요. 폐사찰 2바퀴째만큼 세고, 장비도 그만큼 잘 나와요.'},
 {n:'옛 형장',of:'산 사람',area:['1구역','2구역','3구역','참형장'],sub:['강나루 모래밭','둥근 옥 앞','갓 걸린 장대 길','새 망나니가 기다린다'],next:['','둥근 옥 앞이에요','갓 걸린 장대 길이에요'],last:'새 망나니가 기다리는 참형장이에요',boss:'새 망나니',bs:'새 망나니',line:'빈자리를 이은 사내',up:2,
  lead:{elite:['K','곤장 든 나장'],exit:['D','금부도사가 길을 막는다'],boss:['X']},t:'산 사람들이 서로 지키며 싸워요. 범골 2바퀴째만큼 세고, 장비도 그만큼 잘 나와요.',foe:['졸개','명']},
 {n:'궁궐',of:'산송장',area:['1구역','2구역','3구역','정전'],sub:['궐문 앞','품계석 마당','멈춘 후원','용상에 누가 앉아 있다'],next:['','품계석 마당이에요','멈춘 후원이에요'],last:'늙지 않는 임금이 앉아 있는 정전이에요',boss:'늙지 않는 임금',bs:'임금',line:'산가지 세던 손이 멈춘다',up:3,
  lead:{elite:['U','별운검 송장 둘'],exit:['G','검은 가마가 길을 막는다'],boss:['R']},t:'쓰러뜨려도 다시 일어나요. 마무리로 끝내야 해요. 옛 형장 2바퀴째만큼 세고, 장비도 그만큼 잘 나와요.',foe:['송장','구']}];
