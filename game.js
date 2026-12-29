{
const $=i=>document.getElementById(i),R=Math.random,rr=(a,b)=>a+R()*(b-a),cl=(x,a,b)=>x<a?a:x>b?b:x,TAU=Math.PI*2,KD=.62;
const wrap=a=>{a=(a+Math.PI)%TAU;if(a<0)a+=TAU;return a-Math.PI},dirOf=a=>((Math.round(-a/(Math.PI/4))%8)+8)%8|0;
const ang=(ax,ay,bx,by)=>Math.atan2((by-ay)/KD,bx-ax),dist=(ax,ay,bx,by)=>Math.hypot(bx-ax,(by-ay)/KD);
const touch=matchMedia('(pointer:coarse)').matches,app=$('app');document.body.classList.toggle('touch',touch);
// ---- saved options
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;const OPT={fx:8,mus:6,loud:0,shake:still?0:1,vib:1,btn:1,view:1,vpc:1,txt:0,hand:0,hit:1,lay:0,gap:1,stk:0,sld:1};try{Object.assign(OPT,JSON.parse(localStorage.getItem('mang-opt')||'{}'))}catch(e){}if(OPT.dmg===undefined)OPT.dmg=OPT.num===0?0:2;
let hadOpt=false;try{hadOpt=!!localStorage.getItem('mang-opt')}catch(e){}SYNC.opt=()=>OPT;
const keep=q=>{try{localStorage.setItem('mang-opt',JSON.stringify(OPT))}catch(e){}hadOpt=true;if(!q)SYNC.mark()};
// Android: Vibration API. Older iPhones (iOS 17.4 to 26.4): the tick of a native switch. Newer iPhones offer pages nothing.
const buzz=p=>{if(!OPT.vib)return;if(navigator.vibrate){try{navigator.vibrate(p)}catch(e){}return}if(touch){const n=Array.isArray(p)?Math.ceil(p.length/2):1;for(let i=0;i<n;i++)setTimeout(()=>$('tick').click(),i*70)}};
// ---- props: name,x,y,radius
let PROPS=[['p_hall',550,182,0],['p_wall0',330,166,0],['p_wall1',224,166,0],['p_wall0',118,166,0],['p_wall1',12,166,0],['p_wall0',770,166,0],['p_wall1',876,166,0],['p_wall0',982,166,0],['p_wall1',1088,166,0],
 ['p_pagoda',338,318,27],['p_pagoda',762,318,27],['p_lantern',474,292,11],['p_lantern',626,292,11],['p_tree0',112,352,14],['p_tree1',1002,560,14],['p_buddha',968,300,24],['p_bhead',262,632,13],['p_rubble',800,560,14],['p_rubble',196,480,14],['p_rubble',910,424,12],['p_brazier',232,404,10],['p_brazier',868,664,10],['p_brazier',330,742,10],['p_jang',470,776,8],['p_jang',630,776,8],['p_tree1',60,700,14]];
let SOLID=PROPS.filter(p=>p[3]);
let FIRE=[[474,292,34,150,1.5],[626,292,34,150,1.5],[232,404,20,165,1.8],[868,664,20,165,1.8],[330,742,20,150,1.6],[470,214,22,120,.8],[630,214,22,120,.8]];
const YARD={props:PROPS,solid:SOLID,fire:FIRE};let scene=0; // 0 practice yard and title, 1 tavern, 2 temple areas
let WW=1100,WH=820,LV=null;
// ---- what the large foes share, and how the temple's guards fight: 두억시니 at every gate, the broken 사천왕상 in between.
// Whoever stands far away gets an answer too: they leap, throw, and split the ground.
const FOE=(()=>{
const mark=(x,y,r,t,w,dm,o)=>HZ.push({x,y,r,t:-t,d:w,dmg:dm,...o});
// one step in direction b; false when something is in the way
const go=(e,b,v,dt)=>{const x=e.x+Math.cos(b)*v*dt,y=e.y+Math.sin(b)*v*KD*dt;if(!LV||DGN.ok(LV,x,y,DGN.fit(LV,e.x,e.y))){e.x=x;e.y=y;return true}return false};
const rock=(x,y,r)=>SOLID.some(p=>p[3]>8&&Math.hypot(p[1]-x,(p[2]-y)/KD)<p[3]+r);
// what is being done (pt), for how long (pd), what was done last
// ga, where it will go, and gx, where it will land, start from something: the very first frame of a move is drawn too
const cast=(e,p,t)=>{e.st='cast';e.t=0;e.pt=p;e.pd=t>0?t:2;e.n=0;e.jz=0;e.ga=e.a;e.gx=undefined;e.last=p};
const landing=(e,q)=>!LV?[cl(q[0],40,WW-40),cl(q[1],245,WH-40)]:e.rm&&!DGN.inside(e.rm,q[0],q[1],20)||!DGN.ok(LV,q[0],q[1],14)?DGN.nearest(LV,q[0],q[1]):q;
const aimLeap=(e,x,y,a)=>{e.gx=x;e.gy=y;e.ox=undefined;e.a=a};
// from where it stands to where it aimed, between two moments of the cast; true when it lands
const leapTo=(e,t0,t1,h)=>{if(e.t<t0||e.gx===undefined)return false;if(e.ox===undefined){e.ox=e.x;e.oy=e.y}const u=Math.min(1,(e.t-t0)/(t1-t0)),x=e.ox+(e.gx-e.ox)*u,y=e.oy+(e.gy-e.oy)*u;e.jz=Math.sin(u*Math.PI)*h;e.x=x;e.y=y;if(u<1)return false;e.jz=0;e.gx=undefined;BEOM.mow(e.x,e.y,e.k.r+24);return true};
// walks up to `near`, round walls when it must
const stalk=(e,dt,d,a,k,near)=>{const v=e.k.sp*k,w=LV&&!DGN.see(LV,e.x,e.y,H.x,H.y)&&FF?DGN.step(LV,FF,e.x,e.y):null,b=w===null?a:w;if(d>near)go(e,b,v,dt)||go(e,b+.8,v,dt)||go(e,b-.8,v,dt)||go(e,b+1.6,v,dt)||go(e,b-1.6,v,dt);e.a+=wrap(a-e.a)*Math.min(1,dt*5);e.w+=dt*e.k.wf*(d>near?1:.35)};
const anger=(e,c)=>{e.p2=1;e.cool=Math.min(e.cool,.25);SND.play('roar');for(let i=0;i<2;i++)later(i*.14,()=>fxs(2,e.x,e.y,0,100+i*50,(100+i*50)*KD,.6,c,.85));shake(9)};
// where the hero will be if he keeps running
const ahead=s=>{const m=Math.hypot(inp.x,inp.y);return m>.2?[H.x+inp.x/m*s,H.y+inp.y/m*s*KD]:[H.x,H.y]};
// 두억시니
function ogre(e,dt,d,a){const k=e.k,hot=e.hp<e.mx*.5;if(hot&&!e.p2)anger(e,EMB);
 if(e.st==='atk'){strikeBack(e,dt,d,a);if(e.st==='walk')e.cool=hot?rr(.3,.7):rr(.6,1.1);return}
 if(e.st==='cast'){const p=e.t;e.t+=dt;const on=t=>p<t&&e.t>=t;
  // up, and down where you stand; angry, twice, and the ground bursts round it
  if(e.pt==='leap'){const n=hot?2:1,D=1.2;for(let i=0;i<n;i++){const t=i*D;if(on(t+.02)){const q=landing(e,i?ahead(46):[H.x,H.y]);mark(q[0],q[1],68,0,.94,27);aimLeap(e,q[0],q[1],ang(e.x,e.y,q[0],q[1]));SND.play('growl')}if(e.t>=t&&e.t<t+D&&leapTo(e,t+.42,t+.94,92)&&hot)for(let j=0;j<6;j++){const b=j/6*TAU+.5;mark(e.x+Math.cos(b)*98,e.y+Math.sin(b)*98*KD,30,.04,.5,14)}}}
  // the club comes down and the crack runs on
  if(e.pt==='quake'){if(on(.02))e.ga=a;if(e.t<.3){e.ga+=wrap(a-e.ga)*Math.min(1,dt*6);e.a=e.ga}if(on(.3))for(const s of hot?[-.42,0,.42]:[0])for(let i=0;i<9;i++)mark(e.x+Math.cos(e.ga+s)*(46+i*42),e.y+Math.sin(e.ga+s)*(46+i*42)*KD,31,.16+i*.06,.5,20);if(on(.72)){SND.play('slam');shake(9);puff(e.x+Math.cos(e.ga)*40,e.y+Math.sin(e.ga)*26,8)}}
  // stones, thrown to where you are and to where you are going
  if(e.pt==='hurl'){for(let i=0;i<(hot?3:2);i++)if(on(.46+i*.42)){const q=i%2?ahead(64):[H.x,H.y];e.a=ang(e.x,e.y,q[0],q[1]);mark(q[0],q[1],42,0,.86,18,{from:[e.x,e.y]});if(hot)for(const s of[-1,1])mark(q[0]+s*62,q[1]+rr(-30,30),34,0,.98,14,{from:[e.x,e.y]});SND.play('swing',2)}}
  // only when angry: round and round with the club, after you, until it is giddy
  if(e.pt==='whirl'){if(on(.05))mark(e.x,e.y,72,0,.5,0);if(e.t>.5&&e.t<2.5){if(R()<dt*9)SND.play('swing',1);go(e,a,d>16?172:0,dt)||go(e,a+.9,172,dt)||go(e,a-.9,172,dt);if(d<62)hitHero(17,a);smash(e.x,e.y,56);BEOM.mow(e.x,e.y,56);if((e.wt=(e.wt||0)-dt)<=0){e.wt=.11;fxs(1,e.x,e.y-20,rr(0,TAU),72,48,.24,EMB,1,[6.5,1,.5,.85])}}if(on(2.5)){e.st='hit';e.t=1.3;e.dz=1.3;e.cool=.5;return}}
  if(e.t>e.pd){e.st='walk';e.jz=0;e.cool=hot?rr(.25,.6):rr(.5,.95)}return}
 stalk(e,dt,d,a,hot?1.5:1.15,58);if(e.cool>0||H.st==='dead'||LV&&!e.see&&d>90)return;
 if(d<k.reach+8&&R()<.72){aimSlam(e,d,a,62);e.last='slam';return}
 const L=d<130?['quake','hurl']:['leap','leap','quake','hurl'];if(hot)L.push('whirl','leap');const p=pickOf(L.filter(x=>x!==e.last));cast(e,p,{leap:hot?2.7:1.35,quake:1.45,hurl:hot?2:1.55,whirl:3}[p])}
// 무너진 사천왕상: slow, so it makes the ground do the reaching
function statue(e,dt,d,a){const k=e.k,hot=e.hp<e.mx*.5;if(hot&&!e.p2)anger(e,CY);
 if(e.st==='atk'){strikeBack(e,dt,d,a);if(e.st==='walk')e.cool=hot?rr(.4,.9):rr(.8,1.4);return}
 if(e.st==='cast'){const p=e.t;e.t+=dt;const on=t=>p<t&&e.t>=t;
  // it stamps, and a broken pillar comes up under your feet, again and again
  if(e.pt==='pillar'){if(on(.34)){SND.play('slam');shake(7);puff(e.x,e.y,8)}for(let i=0;i<(hot?6:4);i++)if(on(.42+i*.36)){const q=i%3===2?ahead(50):[H.x,H.y];mark(q[0],q[1],38,0,.62,17,{up:1})}}
  // slides in without lifting a foot
  if(e.pt==='slide'){if(on(.02)){e.ga=a;for(let i=1;i<7;i++)mark(e.x+Math.cos(a)*i*44,e.y+Math.sin(a)*i*44*KD,28,0,.42+i*.05,0)}if(e.t>.5&&!e.n){e.a=e.ga;if(!go(e,e.ga,390,dt)||d<46)e.n=1;if(R()<.8)puff(e.x,e.y,2);smash(e.x,e.y,30);if(d<48)hitHero(16,e.ga)}if(e.n===1||on(1.35)){e.n=2;e.last='slide';aimSlam(e,d,a,62);return}}
  if(e.t>e.pd){e.st='walk';e.cool=hot?rr(.5,.9):rr(1,1.6)}return}
 stalk(e,dt,d,a,hot?1.4:1.1,60);if(e.cool>0||H.st==='dead'||LV&&!e.see&&d>90)return;
 if(d<k.reach&&R()<.8){aimSlam(e,d,a,62);e.last='slam';return}
 const L=['pillar'];if(d>110)L.push('slide','slide');const c=L.filter(x=>x!==e.last),p=pickOf(c.length?c:L);cast(e,p,{pillar:hot?2.9:2.2,slide:1.6}[p])}
// which picture goes with which moment
const OG={leap:t=>(t%=1.2)<.42?0:t<.80?1:t<.94?2:t<1.04?3:4,quake:t=>t<.36?0:t<.62?1:t<.72?2:t<.84?3:4,hurl:t=>(t=Math.max(0,t-.04)%.42)<.2?1:t<.32?2:3},ST_={pillar:t=>t<.22?0:t<.34?1:t<.5?3:4,slide:t=>t<.5?0:1};
const frame=(e,d)=>{if(e.st==='hit'&&e.dz>0)return SPR[e.k.w][d][0];if(e.st!=='cast')return null;const A=SPR[e.k.a];if(e.pt==='whirl')return e.t<.5?A[d][0]:A[(e.t*17|0)%8][3];return A[d][(e.id==='o'?OG:ST_)[e.pt](e.t)]};
return{mark,go,rock,cast,landing,aimLeap,leapTo,stalk,anger,ahead,ogre,statue,frame}})();
// ---- 범골, the valley of tigers: its art (art-beom.js, fetched only when it is needed), its beasts, its named three, its lord, and the grass
const BEOM=(()=>{
const{mark,go,rock,cast,landing,aimLeap,leapTo,stalk}=FOE;let wait=null;
// the picture sheet: frames are marked b so that the renderer takes them from the second sheet
const load=()=>wait=wait||(async()=>{if(typeof ARTB==='undefined')await new Promise((ok,no)=>{const e=document.createElement('script');e.src='art-beom.js';e.onload=ok;e.onerror=()=>{e.remove();no(Error('no art-beom'))};document.head.append(e)});
 await GFX.sheetB(ARTB);const S=ARTB.s;for(const k in S){if(k.startsWith('p_'))S[k].b=1;else for(const d of S[k])for(const f of d)f.b=1;SPR[k]=S[k]}ARTB.spr=ARTB.nrm=ARTB.gnd=ARTB.gnn=''})().catch(e=>{wait=null;throw e});
const ready=()=>GFX.hasB;
// ---- who lives here. bs: a beast, at home in the grass
const B={sou:1,m:.8,bs:1};
const KINDS={
 y:{...B,n:'늑대',hp:20,sp:116,r:8,dmg:8,reach:46,w:'y_walk',a:'y_atk',wf:13,at:[.20,.10,.16,.24]},
 w:{...B,n:'멧돼지',hp:105,sp:54,r:13,dmg:17,reach:0,w:'w_walk',a:'w_atk',wf:9,at:[.62,.9,.1,.34],m:5,sou:4},
 f:{...B,n:'여우',hp:26,sp:90,r:8,dmg:9,reach:220,w:'f_walk',a:'f_atk',wf:13,at:[.34,.16,.18,.3],sou:2},
 c:{...B,n:'창귀',hp:34,sp:48,r:8,dmg:8,reach:230,w:'C_walk',a:'C_atk',wf:7,at:[.36,.22,.24,.34],sou:2,gh:1,bs:0,vl:1},
 q:{...B,n:'허깨비',hp:1,sp:74,r:11,dmg:0,reach:0,w:'N_walk',a:'N_atk',wf:9,at:[.2,.2,.1,.2]},
 B:{...B,n:'덫을 문 곰',hp:1000,sp:36,r:24,dmg:26,reach:84,w:'B_walk',a:'B_atk',wf:6,at:[.30,.40,.10,.55],m:20,sou:10,big:1},
 A:{...B,n:'우두머리 늑대',hp:1450,sp:104,r:17,dmg:18,reach:66,w:'A_walk',a:'A_atk',wf:12,at:[.24,.14,.12,.4],m:12,sou:14,big:1},
 L:{...B,n:'산군',hp:4200,sp:58,r:30,dmg:26,reach:120,w:'L_walk',a:'L_atk',wf:7,at:[.32,.30,.14,.45],m:34,sou:20,big:1}};
// the named three: found nowhere else
const NAMED=[
 {q:'gumiho',n:'구미호',s:'아홉 꼬리마다 불을 켠다',w:'f',S:'N',hp:1050,sp:78,c:[.45,.8,1.35]},
 {q:'goldpig',n:'금돼지',s:'고을 원의 아내를 훔쳐 간 놈',w:'w',S:'P',hp:1350,sp:52,c:[1.25,.85,.2]},
 {q:'jangsan',n:'장산범',s:'아는 사람의 목소리로 부른다',w:'y',S:'J',hp:1150,sp:70,c:[.9,.95,1.15]}];
for(const x of NAMED)KINDS['n_'+x.q]={...KINDS[x.w],w:x.S+'_walk',a:x.S+'_atk',c:x.S+'_roar',gh:0,wf:9,n:x.n,hp:x.hp,sp:x.sp,r:14,dmg:16,m:9,sou:12,big:1,nm:x,reach:60,at:[.2,.25,.1,.25]};
// who comes in each area, and how many at a time
const MIX=[{y:.70,w:.15,f:.11,c:.04},{y:.45,w:.13,f:.28,c:.14},{y:.52,w:.22,f:.15,c:.11},{y:.6,c:.4}];
const WAVE={fight:f=>[36+f*4,32+f*4],lock:f=>[28+f*3,32+f*3,34+f*4],elite:f=>[24+f*3,24+f*3],exit:f=>[22+f*3,18+f*3],boss:()=>[8],chest:f=>[32+f*4]};
const PACK={y:[6,7],w:[1,2],f:[2,3],c:[1,2]}; // least, and up to how many more
const LEAD={elite:'B',exit:'A',boss:'L'};

// ---- the grass
const bent=new Set,rn=k=>SPR[(LV.pl>1?'p_rd':'p_reed')+k];
const TAN=[[.62,.52,.34],[.40,.32,.18],[.80,.74,.58]];
// a blade, an arrow, a claw goes through it
function mow(x,y,r,a,arc=9){if(!LV||!LV.rg)return 0;let n=0;DGN.eachReed(LV,x,y,r+4,q=>{const d=dist(x,y,q.x,q.y);if(d>r+4||!(arc>6||d<18||Math.abs(wrap(ang(x,y,q.x,q.y)-a))<arc/2+.12))return;q.c=T+1;bent.delete(q);
  if(n++<14){const b=d>4?ang(x,y,q.x,q.y):rr(0,TAU);for(let i=0;i<3;i++)part(q.x+rr(-8,8),q.y,rr(8,30),Math.cos(b)*rr(20,110)+rr(-20,20),Math.sin(b)*rr(12,60),rr(30,110),rr(.45,.9),TAN[R()*3|0],1,rr(1,2),150);
   if(n<7&&AF.length<110)AF.push({f:rn(q.k),x:q.x,y:q.y,z:3,t:0,half:1,ca:-Math.PI/2,cd:-2,vx:Math.cos(b)*rr(24,60),vy:Math.sin(b)*rr(14,34),vz:rr(50,96),vr:rr(-3,3),rot:0,life:rr(.4,.6),fl:0})}});
 if(n){SND.play('reap');if(LV.pl<2)SAVE.st.reed=(SAVE.st.reed||0)+n;DEEDS.soon();if(R()<n*.0012&&H.hp<ST.hp&&H.st!=='dead'){const h=Math.round(ST.hp*.08);H.hp=Math.min(ST.hp,H.hp+h);fxs(2,H.x,H.y,0,50,50*KD,.45,[.5,1.2,.5],.8);num(H.x,H.y-10,h,1);SND.play('soul')}}return n}
// whoever walks through pushes it aside
const lean=(x,y,r,k)=>DGN.eachReed(LV,x,y,r,q=>{const u=q.x-x,v=(q.y-y)/KD,d=Math.hypot(u,v);if(d>r)return;const w=(u||q.d)>0?1:-1;q.b+=(w*k*(1.25-d/r)-q.b)*.35;bent.add(q)});
function drawGrass(c){const A=LV.reeds,y0=c.y-20,y1=c.y+GFX.vh+58,x0=c.x-34,x1=c.x+GFX.vw+34;let a=0,b=A.length;while(a<b){const m=a+b>>1;A[m].y<y0?a=m+1:b=m}
 for(let i=a;i<A.length&&A[i].y<y1;i++){const q=A[i];if(q.x<x0||q.x>x1)continue;if(q.c)GFX.spr(rn('x'),q.x,q.y);else GFX.reed(rn(q.k),q.x,q.y,Math.sin(T*1.5+q.x*.021+q.y*.013)*.045+q.b,.20+.13*Math.sin(q.x*.017+q.y*.011)*Math.cos(q.x*.006-q.y*.023))}}
const inGrass=e=>{e.gt=(e.gt||0)-1;if(e.gt<0){e.gt=5+(R()*5|0);e.gr=DGN.hidden(LV,e.x,e.y)>2}return e.gr};
// a clump to wait in: not cut, in this clearing, away from the hero
function lair(r,m=120){const A=LV.reeds;for(let i=0;i<26;i++){const q=A[R()*A.length|0];if(q&&!q.c&&DGN.inside(r,q.x,q.y,14)&&dist(q.x,q.y,H.x,H.y)>m&&DGN.hidden(LV,q.x,q.y)>3)return[q.x,q.y]}return null}
// how a beast comes: out of the grass, where only its eyes were, or down over the rocks
function arrive(e,r,grassy){e.sp=1;if(e.k.big)return;if(grassy){e.gs=1;return}let b=ang(r.cx,r.cy,e.x,e.y);e.jf=[e.x+Math.cos(b)*rr(80,130),e.y+Math.sin(b)*rr(60,100)]}

// ---- moving
// so many may spring at once; the rest go round and wait their turn
const W={n:0,max:3};
function step(dt){W.n=0;for(const e of E)if((e.id==='y'||e.id==='f')&&e.st==='atk')W.n++;W.max=3+dens*2+(G.depth>>1);
 for(const q of bent){q.b*=Math.exp(-dt*4);if(Math.abs(q.b)<.02||q.c){q.b=0;bent.delete(q)}}
 if(H.st!=='dead')lean(H.x,H.y,24,1.0);let n=0;for(const e of E)if(e.k.bs&&e.sp<=0&&n<70&&inGrass(e)){n++;lean(e.x,e.y,e.k.big?34:15,e.k.big?.9:.42)}}
const seek=(e,dt,d,a)=>walk(e,dt,d,a); // out of sight: the common way round walls
const face_=(e,a,dt,k=8)=>{e.a+=wrap(a-e.a)*Math.min(1,dt*k)};
const pace=e=>e.sv*(e.ro>0?1.32:1)*(e.gr&&!e.k.big?.8:1);

// 늑대: they close in a turning ring, and spring by turns
function wolf(e,dt,d,a){const k=e.k;
 if(e.st==='atk'){e.t+=dt;if(e.t>k.at[0]&&e.t<k.at[0]+.26){if(!go(e,e.a,e.lv,dt))e.t=k.at[0]+.26;e.jz=Math.max(0,Math.sin((e.t-k.at[0])/.26*Math.PI)*15);if(!e.bit&&dist(e.x,e.y,(e.tg||H).x,(e.tg||H).y)<25){e.bit=1;hitHero(k.dmg,e.a)}}else e.jz=0;
  if(e.t>.70){e.st='walk';e.cool=rr(1.2,2.4)*(e.ro>0?.6:1);e.back=rr(.35,.6)}return}
 if(!e.see)return seek(e,dt,d,a);if(e.or===undefined)e.or=rr(48,96);const v=k.sp*pace(e);let b;
 if(e.cool<=0&&d<e.or+44&&W.n<W.max&&H.st!=='dead'){W.n++;e.st='atk';e.t=0;e.a=a;e.bit=0;e.lv=cl(d+26,60,130)/.26;SND.play('growl');return}
 if(e.back>0){e.back-=dt;b=a+Math.PI+e.sd*.7}else b=d>e.or+40?a+e.sd*.3:a+e.sd*(d<e.or-10?2.1:d>e.or+12?.85:1.5);
 if(!go(e,b,v,dt)&&!go(e,b+e.sd*.9,v,dt)){e.sd*=-1;go(e,a+Math.PI*.5*e.sd,v,dt)}face_(e,d>e.or+40?b:a,dt,7);e.w+=dt*k.wf*(e.gr?.6:1)}
// 멧돼지: paws the ground, then runs one straight line. A rock at the end of it stops the boar for good while
function boar(e,dt,d,a){const k=e.k,T0=k.at[0],T1=T0+k.at[1];
 if(e.st==='atk'){const p=e.t;e.t+=dt;if(e.t<T0){if(e.t<T0*.7)e.a+=wrap(a-e.a)*Math.min(1,dt*7);if(R()<dt*22)puff(e.x-Math.cos(e.a)*10,e.y-Math.sin(e.a)*6,1);if(p<T0*.7&&e.t>=T0*.7)for(let i=1;i<7;i++)mark(e.x+Math.cos(e.a)*i*44,e.y+Math.sin(e.a)*i*44*KD,17,0,.5+i*.05,0);return}
  if(e.t<T1){if(p<T0){SND.play('dash');e.hitd=0}const x=e.x,y=e.y,free=go(e,e.a,430,dt);mow(e.x,e.y,15);smash(e.x,e.y,14);if(R()<.7)puff(e.x,e.y,1);if(!e.hitd&&dist(e.x,e.y,H.x,H.y)<29){e.hitd=1;hitHero(k.dmg,e.a);if(H.st!=='dead'&&H.inv>0){H.vx=Math.cos(e.a)*320;H.vy=Math.sin(e.a)*320*KD}}
   for(const o of E)if(o!==e&&!o.dead&&!o.k.big&&o.sp<=0&&dist(o.x,o.y,e.x,e.y)<22){const s=wrap(ang(e.x,e.y,o.x,o.y)-e.a)>0?1:-1;o.vx+=Math.cos(e.a+s*1.2)*130*dt*8;o.vy+=Math.sin(e.a+s*1.2)*80*dt*8}
   if(!free||rock(e.x,e.y,12)){e.x=x;e.y=y;slamFx(e.x+Math.cos(e.a)*12,e.y+Math.sin(e.a)*8,34);e.st='hit';e.t=1.7;e.dz=1.7;tally('crash');if(p<T0+.15)around(e,4);e.cool=rr(.6,1.2);e.hp=Math.max(1,e.hp-e.mx*.35);e.fl=1}return}
  if(e.t>T1+k.at[2]+k.at[3]){e.st='walk';e.cool=rr(1.6,3)}return}
 if(!e.see)return seek(e,dt,d,a);if(e.cool<=0&&d<250&&H.st!=='dead'){e.st='atk';e.t=0;e.a=a;e.tg=null;SND.play('snort');return}
 const v=k.sp*pace(e),b=d<100?a+e.sd*1.7:a+e.sd*.5;if(!go(e,b,v,dt))e.sd*=-1;face_(e,b,dt,5);e.w+=dt*k.wf}
// 여우: stays away, throws fire that a blade puts out, and is gone when you reach it
function fox(e,dt,d,a){const k=e.k;e.bl=(e.bl||0)-dt;
 if(e.st==='atk'){const p=e.t,t=k.at[0]+k.at[1];e.t+=dt;if(e.t<t)e.a+=wrap(a-e.a)*Math.min(1,dt*7);if(R()<dt*30)part(e.x+rr(-9,9),e.y-3,rr(14,34),0,0,rr(20,44),.4,[.5,.9,1.6],.2,1.4,-10);
  if(p<t&&e.t>=t){const n=G.depth>5?2:1;for(let i=0;i<n;i++)shoot('fox',e.x,e.y,a+(i-(n-1)/2)*.4,104,k.dmg,3);SND.play('foxfire')}if(e.t>1){e.st='walk';e.cool=rr(1.9,3.3)*(e.ro>0?.6:1)}return}
 if(d<58&&e.bl<=0&&e.see){e.bl=5;dust(efr(e),e.x,e.y,0,40,{to:[.5,.85,1.5]});fxs(3,e.x,e.y-12,0,26,24,.25,[.5,.85,1.5],.9);for(let i=0;i<14;i++){const b=rr(0,TAU),q=[H.x+Math.cos(b)*rr(120,170),H.y+Math.sin(b)*rr(120,170)*KD];if(DGN.ok(LV,q[0],q[1],14)&&(!e.rm||DGN.inside(e.rm,q[0],q[1],14))&&DGN.see(LV,H.x,H.y,q[0],q[1])){e.x=e.lx=q[0];e.y=e.ly=q[1];break}}fxs(3,e.x,e.y-12,0,26,24,.25,[.5,.85,1.5],.9);e.cool=Math.max(e.cool,.5);return}
 if(!e.see)return seek(e,dt,d,a);if(e.cool<=0&&d<k.reach&&H.st!=='dead'){e.st='atk';e.t=0;e.a=a;return}
 const v=k.sp*pace(e),b=d<105?a+Math.PI+e.sd*.4:d>175?a+e.sd*.3:a+e.sd*1.57,s=d<105||d>175?v:v*.5;if(!go(e,b,s,dt)&&!go(e,b+e.sd,s,dt))e.sd*=-1;face_(e,d<105?b:a,dt,7);e.w+=dt*k.wf*(s/v)}
// 창귀: does no harm itself. It calls, and whatever has teeth comes quicker
const rouse=(x,y,r,no)=>{let n=0;for(const o of E)if(o!==no&&!o.dead&&o.k.bs&&!o.k.big&&dist(x,y,o.x,o.y)<r){o.ro=5;o.cool=Math.min(o.cool,rr(.1,.8));n++;for(let i=0;i<3;i++)part(o.x,o.y,rr(8,26),rr(-16,16),0,rr(30,70),.6,RED,.2,1)}fxs(2,x,y,0,r,r*KD,.6,RED,.8);return n};
function lure(e,dt,d,a){const k=e.k;
 if(e.st==='atk'){const p=e.t,t=k.at[0]+k.at[1];e.t+=dt;face_(e,a,dt);if(p<.1&&e.t>=.1){SND.play('call');fxs(2,e.x,e.y,0,60,60*KD,.5,RED,.6)}
  if(p<t&&e.t>=t){rouse(e.x,e.y,190,e);if(e.rm&&e.rm===LV.cur&&E.length<CAPS[dens]*.8)for(let i=0;i<2+dens;i++){const q=lair(e.rm,90);if(!q)break;const o=spawn('y',q[0],q[1],e.rm);arrive(o,e.rm,1);o.ro=5}}if(e.t>1.15){e.st='walk';e.cool=rr(4.6,7)}return}
 if(!e.see)return seek(e,dt,d,a);if(e.cool<=0&&d<k.reach&&H.st!=='dead'){e.st='atk';e.t=0;return}
 const v=k.sp*e.sv,b=d<120?a+Math.PI:d>180?a:a+e.sd*1.57;if(!go(e,b,v,dt)&&!go(e,b+e.sd,v,dt))e.sd*=-1;face_(e,a,dt);e.w+=dt*k.wf}
// 허깨비: a fox that is not there
function sham(e,dt,d,a){e.lf=(e.lf||0)+dt;if(e.lf>6||!E.some(o=>o.id==='n_gumiho'&&!o.dead)){e.dead=true;dust(efr(e),e.x,e.y,0,60,{to:[.5,.85,1.5]});return}go(e,d>74?a+e.sd*.3:a+e.sd*1.5,e.k.sp*e.sv,dt)||(e.sd*=-1);face_(e,a,dt);e.w+=dt*e.k.wf;if(R()<dt*8)part(e.x+rr(-14,14),e.y-4,rr(14,40),0,0,rr(16,40),.5,[.5,.9,1.6],.2,1.4,-10)}

// ---- the large ones
// 덫을 문 곰: stands up and comes down; the ground carries it on. Hurt, it does it twice, and it can run
function bear(e,dt,d,a){const k=e.k,hot=e.hp<e.mx*.5;if(hot&&!e.p2){e.p2=1;SND.play('roar');fxs(2,e.x,e.y,0,100,100*KD,.6,RED,.8);shake(8)}
 if(e.st==='atk')e.st='walk';
 if(e.st==='cast'){const p=e.t;e.t+=dt;const on=t=>p<t&&e.t>=t;
  if(e.pt==='slam'){const n=hot?2:1,D=1.18;for(let i=0;i<n;i++){const t=i*D;if(on(t+.02)){e.a=a;const q=Math.min(d,72);e.tx=e.x+Math.cos(a)*q;e.ty=e.y+Math.sin(a)*q*KD;mark(e.tx,e.ty,66,0,.8,k.dmg);for(let j=1;j<4;j++)mark(e.tx+Math.cos(a)*j*60,e.ty+Math.sin(a)*j*60*KD,42,.36+j*.1,.44,17)}if(e.t>t+.70&&e.t<t+.84)go(e,e.a,150,dt)}}
  if(e.pt==='run'){if(on(.05))SND.play('roar');if(e.t<.55)face_(e,a,dt,6);else if(e.t<1.5&&!e.n){e.a+=wrap(a-e.a)*Math.min(1,dt*1.6);if(!go(e,e.a,270,dt)||d<44)e.n=1;mow(e.x,e.y,24);if(R()<.5)puff(e.x,e.y,2);if(d<44)hitHero(18,e.a);e.w+=dt*13}if(e.n===1||on(1.5)){e.n=2;cast(e,'slam',hot?2.5:1.35);return}}
  if(e.t>e.pd){e.st='walk';e.cool=hot?rr(.6,1):rr(1.1,1.7)}return}
 stalk(e,dt,d,a,hot?1.3:1,60);if(e.cool>0||H.st==='dead')return;if(d<k.reach)cast(e,'slam',hot?2.5:1.35);else if(d>130&&d<320&&(hot||R()<dt*.8))cast(e,'run',2)}
// 우두머리 늑대: circles, leaps three times over, and then it has to breathe
function alpha(e,dt,d,a){const k=e.k,hot=e.hp<e.mx*.5;if(hot&&!e.p2){e.p2=1;e.cool=0;e.last=''}
 if(e.st==='atk')e.st='walk';
 if(e.st==='cast'){const p=e.t;e.t+=dt;const on=t=>p<t&&e.t>=t;
  if(e.pt==='leap'){const n=hot?5:3,D=.62;for(let i=0;i<n;i++){const t=i*D;if(on(t+.02)){const q=landing(e,[H.x,H.y]);mark(q[0],q[1],40,0,.52,k.dmg);aimLeap(e,q[0],q[1],ang(e.x,e.y,q[0],q[1]));SND.play('growl')}if(e.t>=t&&e.t<t+D)leapTo(e,t+.18,t+.52,30)}if(on(n*D+.05)){e.pant=1}}
  if(e.pt==='howl'){if(on(.18)){SND.play('howl');for(let i=0;i<3;i++)later(i*.16,()=>fxs(2,e.x,e.y,0,90+i*60,(90+i*60)*KD,.6,[.9,.85,.8],.6))}if(on(.7)){if(e.rm)for(let i=0;i<(hot?9:6)+dens;i++){const q=lair(e.rm,70),s=q||DGN.spot(LV,e.rm,H.x,H.y,90),o=spawn('y',s[0],s[1],e.rm);arrive(o,e.rm,!!q)}rouse(e.x,e.y,320,e);G.boss=e}}
  if(e.pt==='bite'&&on(.02))mark(e.x+Math.cos(a)*Math.min(d,40),e.y+Math.sin(a)*Math.min(d,40)*KD,42,0,.42,k.dmg);
  if(e.t>e.pd){e.st='walk';e.pant=0;e.cool=hot?rr(.5,1):rr(1,1.8)}return}
 const v=k.sp*(hot?1.15:1);if(e.sd2===undefined)e.sd2=e.sd;if(!DGN.see(LV,e.x,e.y,H.x,H.y))stalk(e,dt,d,a,1,60);else{const b=d<92?a+e.sd2*2:d>150?a+e.sd2*.3:a+e.sd2*1.5;if(!go(e,b,v,dt))e.sd2*=-1;face_(e,d>150?b:a,dt,6);e.w+=dt*k.wf}
 if(e.cool>0||H.st==='dead')return;if(e.last!=='howl'&&E.length<12+dens*8&&R()<.75)cast(e,'howl',1.15);else if(d<60&&R()<.5)cast(e,'bite',.62);else cast(e,'leap',(hot?5:3)*.62+(hot?1:1.2))}
// 산군: one-eyed, as large as a shed. It uses the grass as long as there is any; its roar raises those it has eaten
const POSE={claw:t=>t<.34?0:t<.52?1:t<.62?2:t<.96?1:t<1.08?2:3,tail:t=>t<.3?0:t<.62?3:2,leap:t=>0,roar:t=>0};
function lord(e,dt,d,a){const k=e.k,P2=e.p2;
 if(!P2&&(e.hp<e.mx*.5||cur('abbot')&&e.cool<=0)){e.p2=1;e.hid=0;e.jz=0;e.gx=undefined;cast(e,'roar',1.5);SND.play('tiger');say('산군이 피 냄새를 맡았다');for(let i=0;i<4;i++)later(i*.14,()=>fxs(2,e.x,e.y,0,120+i*40,(120+i*40)*KD,.6,RED,.8));shake(12);hs=.12;return}
 if(e.st==='atk')e.st='walk';
 if(e.st==='cast'){const p=e.t;e.t+=dt;const on=t=>p<t&&e.t>=t;
  // two blows of the paw, one from each side; angry, a third straight on
  if(e.pt==='claw'){for(const[t,s]of[[.04,-1],[.50,1]])if(on(t)){e.a=a;const b=a+s*.42;mark(e.x+Math.cos(b)*64,e.y+Math.sin(b)*64*KD,60,0,.52,k.dmg)}if(P2&&on(1.0))mark(e.x+Math.cos(a)*104,e.y+Math.sin(a)*104*KD,70,0,.55,k.dmg);if(on(.56)||on(1.02))for(const s of[-9,0,9])fxs(1,e.x+Math.cos(e.a)*38,e.y-26+Math.sin(e.a)*24+s,e.a+(p<.8?.4:-.4),66,44,.26,[1,.5,.16],1,[4,p<.8?1:-1,.5,.9]);if(e.t>.42&&e.t<1.1)go(e,a,d>58?90:0,dt)}
  // behind it is no better place
  if(e.pt==='tail'){if(on(.02))mark(e.x,e.y,106,0,.62,20);if(on(.62)){fxs(1,e.x,e.y-14,e.a+Math.PI,112,76,.32,[1,.5,.16],1,[7,1,.5,.9]);mow(e.x,e.y,104)}}
  // a leap onto where you stand. In the open once; angry, up to three times
  if(e.pt==='leap'){const n=P2?3:1,D=1.0;for(let i=0;i<n;i++){const t=i*D;if(on(t+.02)){const q=landing(e,[H.x,H.y]);mark(q[0],q[1],64,0,.84,28);aimLeap(e,q[0],q[1],ang(e.x,e.y,q[0],q[1]));SND.play('growl')}if(e.t>=t&&e.t<t+D)leapTo(e,t+.36,t+.84,64)}}
  // into the grass: only the one eye shows. It never steps out of the grass by itself; cut the grass and it is found out
  if(e.pt==='hide'){if(!e.hd){e.hd=lair(e.rm,90)||[e.x,e.y];e.hid=0;SND.play('growl')}if(!e.hid){const b=ang(e.x,e.y,e.hd[0],e.hd[1]);if(dist(e.x,e.y,e.hd[0],e.hd[1])>22&&e.t<2.4){go(e,b,250,dt)||go(e,b+.8,250,dt)||go(e,b-.8,250,dt);face_(e,b,dt,9);e.w+=dt*16}else if(DGN.hidden(LV,e.x,e.y)>2){e.hid=1;e.t=3;e.hc=T+1;SND.play('rustle')}else{e.st='walk';e.cool=.2;e.hd=null}}
   else{const bare=DGN.hidden(LV,e.x,e.y)<2;if(bare&&!DGN.bared(LV,e.x,e.y,e.hc))e.t=Math.max(e.t,4.7);else if(bare){e.hid=0;e.st='hit';e.t=1.5;e.dz=1.5;e.cool=.6;say('억새가 걷히자 산군이 드러났다');SND.play('tiger');tally('found');e.hd=e.hq=null;return}const q=e.hq;if(!q||dist(e.x,e.y,q[0],q[1])<16){let m=null;for(let i=0;i<8;i++){const c=lair(e.rm,60);if(c&&dist(e.x,e.y,c[0],c[1])<140){m=c;break}}e.hq=m||[e.x,e.y]}else{const b=ang(e.x,e.y,q[0],q[1]);DGN.hidden(LV,e.x+Math.cos(b)*14,e.y+Math.sin(b)*14*KD)>2?go(e,b,64,dt):e.hq=null}if(e.t>4.6||d<70&&e.t>3.5){e.hid=0;e.hq=e.hd=null;cast(e,'leap',P2?3.3:1.2);return}}}
  // the roar: the eaten get up
  if(e.pt==='roar'){if(on(.25)){SND.play('tiger');shake(10);for(let i=0;i<3;i++)later(i*.12,()=>fxs(2,e.x,e.y-16,0,90+i*70,(90+i*70)*KD,.55,[1,.6,.3],.7))}if(on(.6)&&e.rm){for(let i=0;i<(P2?4:3);i++){const b=rr(0,TAU),q=landing(e,[H.x+Math.cos(b)*150,H.y+Math.sin(b)*150*KD]);spawn('c',q[0],q[1],e.rm).cool=rr(.6,2)}for(let i=0;i<3+dens*2;i++){const q=lair(e.rm,90);if(!q)break;arrive(spawn('y',q[0],q[1],e.rm),e.rm,1)}G.boss=e}
   if(P2&&on(.8))for(let i=0;i<8;i++){const q=i?[H.x+rr(-170,170),H.y+rr(-110,110)]:[H.x,H.y];if(DGN.at(LV,...q))mark(q[0],q[1],44,i*.16,1,22,{fall:2})}}
  if(e.t>e.pd){e.st='walk';e.jz=0;e.hid=0;e.cool=P2?rr(.35,.8):rr(.9,1.4)}return}
 stalk(e,dt,d,a,P2?1.4:1,84);if(e.cool>0||H.st==='dead')return;
 const L=[],back=Math.abs(wrap(a-e.a))>1.7;if(d<135)L.push('claw','claw',back?'claw':'tail','tail');else L.push('leap','leap');if(LV.reeds&&lair(e.rm,60))L.push('hide');if(E.length<10)L.push('roar');if(P2)L.push('leap');
 const M=L.filter(x=>x!==e.last),p=pickOf(M.length?M:L);cast(e,p,{claw:P2?1.65:1.3,tail:1.05,leap:P2?3.3:1.3,hide:9,roar:P2?1.7:1.2}[p])}

// ---- the named three
function named2(e,dt,d,a){const k=e.k,q=k.nm.q,hot=e.hp<e.mx*.5;
 if(hot&&!e.p2){e.p2=1;SND.play('roar');fxs(2,e.x,e.y,0,110,110*KD,.6,k.nm.c,.9);shake(9)}
 // the boar bleeds what it stole
 if(q==='goldpig'&&e.hp<e.mx*(1-((e.cn||0)+1)/9)&&e.hp>0){e.cn=(e.cn||0)+1;const c=Math.round((4+G.depth*2)*DC[dens]);SAVE.coin+=c;num(e.x,e.y,c,1);SND.play('coin');for(let i=0;i<14;i++)part(e.x,e.y,rr(10,34),rr(-110,110),rr(-60,60),rr(90,220),.8,[1.4,1,.3],.6,1)}
 if(e.st==='atk')e.st='walk';
 if(e.st==='cast'){const p=e.t;e.t+=dt;const on=t=>p<t&&e.t>=t;
  if(e.pt==='blow'&&on(.02))mark(e.x+Math.cos(a)*Math.min(d,42),e.y+Math.sin(a)*Math.min(d,42)*KD,44,0,.5,18);
  // 구미호: nine fires, one from each tail. Hurt, she leaves two of herself behind first
  if(e.pt==='gumiho'){if(hot&&on(.12)){const x=e.x,y=e.y;for(let i=0;i<2;i++){const s=spawn('q',x+rr(-20,20),y+rr(-10,10),e.rm);s.sp=0;s.sd=i?1:-1}const z=DGN.spot(LV,e.rm||LV.cur||LV.rooms[0],H.x,H.y,110);dust(efr(e),x,y,0,70,{to:k.nm.c});e.x=e.lx=z[0];e.y=e.ly=z[1];fxs(3,e.x,e.y-14,0,40,38,.3,k.nm.c,1);G.boss=e}
   for(let i=0;i<9;i++)if(on(.5+i*.13)){const b=-Math.PI/2+(i-4)*.42,x=e.x+Math.cos(b)*34,y=e.y+Math.sin(b)*20;shoot('fox',x,y,ang(x,y,H.x,H.y)+rr(-.12,.12),hot?150:128,11,3);SND.play('foxfire')}}
  // 금돼지: runs until something stops it, and gold flies; hurt, it goes under the ground and comes up beneath you
  if(e.pt==='goldpig'){const D=1.12;for(let i=0;i<3;i++){const t=i*D;if(e.t>=t&&e.t<t+D){if(p<t||on(t+.02)){e.ga=a;e.n=0;SND.play('snort')}if(e.t<t+.34){e.ga+=wrap(a-e.ga)*Math.min(1,dt*9);e.a=e.ga}if(on(t+.34)){for(let j=1;j<7;j++)mark(e.x+Math.cos(e.ga)*j*46,e.y+Math.sin(e.ga)*j*46*KD,26,0,.26+j*.04,0);SND.play('dash')}
     if(e.t>t+.46&&!e.n){const x=e.x,y=e.y;e.a=e.ga;if(!go(e,e.ga,500,dt)||rock(e.x,e.y,12)){e.x=x;e.y=y;e.n=1;slamFx(e.x,e.y,56);ring(e.x,e.y,8,rr(0,1),96);SND.play('coin')}mow(e.x,e.y,20);smash(e.x,e.y,18);if(R()<.6)part(e.x,e.y,rr(4,20),0,0,rr(20,60),.4,[1.4,1,.3],.5,1);if(dist(e.x,e.y,H.x,H.y)<32)hitHero(18,e.ga)}}}}
  if(e.pt==='dig'){if(on(.05)){e.hid=1;puff(e.x,e.y,14);SND.play('slam')}if(e.t<1.5&&e.t>.05){const v=230*dt,b=ang(e.x,e.y,H.x,H.y);if(d>10){e.x+=Math.cos(b)*v;e.y+=Math.sin(b)*v*KD}if(R()<.8)puff(e.x,e.y,1)}if(on(1.5)){const z=landing(e,[e.x,e.y]);e.x=e.lx=z[0];e.y=e.ly=z[1];mark(e.x,e.y,66,0,.55,22)}if(on(2.05)){e.hid=0;ring(e.x,e.y,10,rr(0,1),104);for(let i=0;i<20;i++)part(e.x,e.y,4,rr(-120,120),rr(-70,70),rr(90,240),.8,i%2?[.3,.22,.16]:[1.4,1,.3],.7,1.6)}}
  // 장산범: gone into the dark; eyes all round, and only one pair is its own
  if(e.pt==='jangsan'){const N=hot?2:1,D=1.75;for(let i=0;i<N;i++){const t=i*D;if(on(t+.05)){e.hid=1;dust(efr(e),e.x,e.y,0,90,{to:[1,1,1.2]});SND.play('call');e.ey=[];for(let j=0;j<40&&e.ey.length<(hot?7:5);j++){const b=rr(0,TAU),z=[H.x+Math.cos(b)*rr(100,140),H.y+Math.sin(b)*rr(100,140)*KD];if(DGN.ok(LV,z[0],z[1],14)&&DGN.see(LV,H.x,H.y,z[0],z[1])&&!e.ey.some(o=>dist(o[0],o[1],z[0],z[1])<54))e.ey.push(z)}if(!e.ey.length)e.ey.push(landing(e,[H.x+90,H.y]));e.x=e.lx=e.ey[0][0];e.y=e.ly=e.ey[0][1]}
     if(on(t+.82)){e.ga=ang(e.x,e.y,H.x,H.y);e.wh=.5;SND.play('ready');for(let j=0;j<6;j++)mark(e.x+Math.cos(e.ga)*j*40,e.y+Math.sin(e.ga)*j*40*KD,24,0,.46+j*.03,0)}
     if(on(t+1.28)){e.hid=0;e.ey=null;SND.play('tiger')}if(e.t>t+1.28&&e.t<t+1.58){e.a=e.ga;go(e,e.ga,720,dt);after(efr(e),e.x,e.y);mow(e.x,e.y,22);if(dist(e.x,e.y,H.x,H.y)<34)hitHero(19,e.ga)}}}
  if(e.wh>0)e.wh-=dt;if(e.t>e.pd){e.st='walk';e.hid=0;e.ey=null;e.cool=hot?rr(.5,.9):rr(1,1.6)}return}
 stalk(e,dt,d,a,hot?1.35:1,q==='gumiho'?130:54);if(q==='gumiho'&&d<96)go(e,a+Math.PI,k.sp,dt);if(e.cool>0||H.st==='dead')return;
 if(d<76&&e.last!=='blow'&&R()<.5)cast(e,'blow',.75);else{SND.play('mok');const p=q==='goldpig'&&hot&&e.last!=='dig'&&R()<.5?'dig':q;cast(e,p,{gumiho:2,goldpig:4,dig:2.6,jangsan:hot?3.8:2}[p])}}

// ---- how they look while they do it
function frame_(e,d){const S=SPR,k=e.k;
 if(e.st==='hit'&&e.dz>0)return S[k.w][d][0];
 if(e.id==='c'&&e.st==='atk')return S.C_atk[d][Math.min(3,e.t/1.15*4|0)];
 if(e.id==='w'&&e.st==='atk')return S.w_atk[d][e.t<k.at[0]?(e.t*7|0)%2:e.t<k.at[0]+k.at[1]?2-((e.t*14|0)&1):3];
 if(e.st!=='cast')return null;const t=e.t;
 if(e.id==='B')return e.pt==='run'?t<.55?S.B_atk[d][0]:S.B_walk[d][(e.w|0)%6]:S.B_atk[d][(q=>q<.34?0:q<.70?1:q<.86?2:3)(t%1.18)];
 if(e.id==='A')return e.pt==='howl'?S.A_roar[d][(t*6|0)&1]:e.pt==='bite'?S.A_atk[d][t<.2?0:t<.42?1:2]:e.pant?S.A_roar[d][(t*5|0)&1]:S.A_atk[d][e.jz>4?1:t%.62<.18?0:3];
 if(e.id==='L'){if(e.pt==='roar')return S.L_roar[d][(t*8|0)&1];if(e.pt==='hide')return S.L_walk[d][(e.w|0)%6];if(e.pt==='leap')return S.L_atk[d][e.jz>5?1:t%1<.36?0:3];return S.L_atk[d][POSE[e.pt](t)]}
 if(k.nm){if(e.pt==='blow')return S[k.a][d][t<.2?0:t<.48?1:t<.58?2:3];if(e.pt==='goldpig')return t%1.12>.46&&!e.n?S[k.a][d][2-((t*14|0)&1)]:S[k.c][d][(t*6|0)&1];if(e.pt==='jangsan')return S[k.a][d][1];return S[k.c][d][(t*5|0)&1]}
 return null}
// eyes in the grass, or in the dark
const eyes=(x,y,z=17,s=1,c=[1.5,1.05,.25])=>{for(const u of[-3.4,3.4])GFX.fx(0,x+u*s-1,y-z,0,1.5*s,1.2*s,0,0,...c,.9);GFX.light(x,y+8,z,40,.16,.10,.03)};
// true when nothing else of it should be drawn
function hideDraw(e){
 if(e.ey){e.ey.forEach((q,i)=>eyes(q[0],q[1],26,1.5,e.wh>0&&!i?[2.2,2.2,2.4]:[1.7,.25,.12]));return true}
 if(e.hid){if(e.id==='L')eyes(e.x,e.y,46,2,[2,.7,.12]);else if(e.pt==='dig')GFX.gfx(3,e.x,e.y,0,24,15,0,0,.10,.07,.05,1);return true}
 if(e.sp>0&&!e.k.big&&(e.gs||e.jf)){if(e.gs){if(e.sp<.8)eyes(e.x,e.y);return true}const u=1-e.sp,x=e.jf[0]+(e.x-e.jf[0])*u,y=e.jf[1]+(e.y-e.jf[1])*u;GFX.spr(SPR[e.k.a][dirOf(e.a)][1]||efr(e),x,y,Math.sin(u*Math.PI)*46);return true}
 if(e.k.bs&&!e.k.big&&e.gr&&e.st==='walk'&&e.fl<.05&&e.sp<=0){eyes(e.x,e.y,17,1,e.ro>0?[1.9,.3,.12]:undefined);return true}
 return false}
function mood(e){if(e.ro>0&&e.sp<=0)GFX.gfx(2,e.x,e.y,0,15,15*KD,.45,0,1,.22,.12,.8);if(e.dz>0&&e.st==='hit')for(let i=0;i<3;i++){const b=T*5+i*TAU/3;GFX.fx(5,e.x+Math.cos(b)*13,e.y-(e.k.big?70:40)+Math.sin(b)*4,T*3+i,5,1.6,0,0,1.6,1.3,.5,1)}}
const AI={y:wolf,w:boar,f:fox,c:lure,q:sham,B:bear,A:alpha,L:lord};for(const k in AI)KINDS[k].ai=AI[k];for(const x of NAMED)KINDS['n_'+x.q].ai=named2;for(const k in KINDS)KINDS[k].fr=frame_;
return{load,ready,KINDS,NAMED,MIX,WAVE,PACK,LEAD,mow,step,drawGrass,lair,arrive,hideDraw,mood,rouse,eyes}})();
// ---- 옛 형장, the old execution ground: the living. They cover each other, do as they are told, and lose heart when the one who tells them falls.
// Its art (art-men.js) is a third sheet, fetched only when it is needed
const MEN=(()=>{
const{mark,go,rock,cast,landing,aimLeap,leapTo,stalk,ahead}=FOE;let wait=null;
const load=()=>wait=wait||(async()=>{if(typeof ARTM==='undefined')await new Promise((ok,no)=>{const e=document.createElement('script');e.src='art-men.js';e.onload=ok;e.onerror=()=>{e.remove();no(Error('no art-men'))};document.head.append(e)});
 await GFX.sheetC(ARTM);const S=ARTM.s;for(const k in S){if(k.startsWith('p_'))S[k].b=2;else for(const d of S[k])for(const f of d)f.b=2;SPR[k]=S[k]}ARTM.spr=ARTM.nrm=ARTM.gnd=ARTM.gnn=''})().catch(e=>{wait=null;throw e});
const ready=()=>GFX.hasC;
// ---- who serves here. hm: a human being. dry: ink is spilt, not blood, and nobody is cut in two
const M={sou:1,m:1,hm:1,dry:1};
const KINDS={
 p:{...M,n:'포졸',hp:25,sp:80,r:8,dmg:8,reach:31,w:'mp_w',a:'mp_a',wf:10,at:[.26,.14,.12,.26]},
 h:{...M,n:'방패수',hp:46,sp:47,r:10,dmg:10,reach:34,w:'ms_w',a:'ms_a',wf:8,at:[.26,.14,.12,.30],m:2.2,sou:2},
 u:{...M,n:'조총수',hp:24,sp:54,r:8,dmg:11,reach:245,w:'mg_w',a:'mg_a',wf:9,at:[.3,.7,.1,1.1],sou:2},
 r:{...M,n:'서리',hp:26,sp:52,r:8,dmg:0,reach:280,w:'mc_w',a:'mc_a',wf:8,at:[.4,.4,.4,.4],sou:3},
 K:{...M,n:'곤장 든 나장',hp:900,sp:42,r:22,dmg:24,reach:80,w:'mk_w',a:'mk_a',wf:7,at:[.3,.4,.1,.5],m:20,sou:10,big:1},
 D:{...M,n:'금부도사',hp:1300,sp:56,r:17,dmg:19,reach:74,w:'md_w',a:'md_a',wf:8,at:[.24,.2,.12,.4],m:12,sou:14,big:1},
 X:{...M,n:'새 망나니',hp:3700,sp:62,r:24,dmg:24,reach:110,w:'mb_w',a:'mb_a',wf:8,at:[.3,.3,.14,.4],m:30,sou:20,big:1}};
// the named three: found nowhere else
const NAMED=[
 {q:'chuno',n:'추노꾼',s:'달아난 것은 다 잡아 온다',S:'mr',hp:1050,sp:60,c:[1.15,.78,.28]},
 {q:'geomgye',n:'검계 두목',s:'흉터 없는 자는 끼워 주지 않는다',S:'me',hp:1050,sp:66,c:[.72,.48,1.3]},
 {q:'geommu',n:'쌍검 춤꾼',s:'장단이 끝나면 고개를 숙인다',S:'mn',hp:1000,sp:60,c:[1.3,.38,.42]}];
for(const x of NAMED)KINDS['n_'+x.q]={...M,w:x.S+'_w',a:x.S+'_a',c:x.S+'_x',wf:9,n:x.n,hp:x.hp,sp:x.sp,r:13,dmg:16,m:9,sou:12,big:1,nm:x,reach:60,at:[.2,.25,.1,.25]};
const WAVE={fight:f=>[34+f*3,30+f*4],lock:f=>[26+f*3,30+f*3,32+f*4],elite:f=>[22+f*3,24+f*3],exit:f=>[20+f*3,16+f*3],boss:()=>[10],chest:f=>[30+f*4]};
// They come in companies, not by lot: a mob of constables, gunners behind their shields, a clerk and those who guard him
const SQUAD=[[.52,.40,.08],[.46,.36,.18],[.40,.42,.18],[.72,.28,0]];
function squad(q,f){let x=R();const S=SQUAD[f],k=x<S[0]?0:x<S[0]+S[1]?1:2,L=k===0?[...'pppppp',...'ppppp'.slice(0,R()*6|0),...(R()<.5?'h':'')]:k===1?[...'huhu',...(R()<.6?'u':''),...'pppp'.slice(0,1+R()*3|0)]:[...'rhh',...'pppp'];return L.slice(0,q)}

// ---- small things
const pace=e=>e.sv*(e.ro>0?1.25:1),face_=(e,a,dt,k=8)=>{e.a+=wrap(a-e.a)*Math.min(1,dt*k)},turn=(e,a,dt,v)=>{const q=wrap(a-e.a);e.a+=Math.max(-v*dt,Math.min(v*dt,q))},seek=(e,dt,d,a)=>walk(e,dt,d,a);
let SH=[],FX_=[],PZ=[],RP=[],GT=[];const W={rope:0,aim:0,wr:0,club:0};
const wipe=()=>{SH=[];FX_=[];PZ=[];RP=[];GT=[];FZ=[];TG=[];BO=null;W.rope=W.aim=W.wr=W.club=W.gd=W.br=0;W.sc=0};
// what a rush leaves behind it: a few pictures of himself, crumbling into embers
const smear=(e,dt)=>{if((e.af=(e.af||0)-dt)>0)return;e.af=.045;AF.push({f:efr(e),x:e.x,y:e.y,z:e.jz||0,t:0,tn:5})};
const shout=(e,s)=>{SH=SH.filter(q=>q.e!==e);SH.push({e,s:'p_say'+s,t:0})};
const smoke=(x,y,z,n,s=1)=>{for(let i=0;i<n;i++)part(x+rr(-4,4),y+rr(-2,2),z+rr(-3,3),rr(-22,22)*s,rr(-10,10)*s,rr(6,26),rr(.7,1.5),[.30,.29,.31],1,rr(1.6,3.2)*s,-6)};
// ground that hurts whoever stands on it: spilt poison, burning liquor
const pool=(k,x,y,r,t)=>{if(PZ.length>40)PZ.shift();PZ.push({k,x,y,r,t:0,d:t,sd:R()*50})};
// how far a line runs before something stops it
const reachOf=(x,y,b,L)=>{let l=0;while(l<L){l+=12;const X=x+Math.cos(b)*l,Y=y+Math.sin(b)*l*KD;if(LV&&!DGN.at(LV,X,Y))break}return l};
// what is let go of flies off and lies a moment
const fling=(n,x,y,z,a=rr(0,TAU))=>{if(AF.length<110)AF.push({f:SPR[n],x,y,z,t:0,half:1,ca:0,cd:-99,vx:Math.cos(a)*rr(30,80),vy:Math.sin(a)*rr(18,46),vz:rr(80,160),vr:rr(-7,7),rot:0,life:rr(.9,1.4),fl:0})};

// ---- 겁: whoever led them is down, or too many fell at once. They run with their hands up, and are cut more deeply (hurt)
function panic(x,y,r,t,rm){let n=0;for(const o of E){if(!o.k.hm||o.k.big||o.dead||o.sp>0||o.fr>0||o.nf>T||rm&&o.rm!==rm||dist(x,y,o.x,o.y)>r)continue;o.fr=t*rr(.75,1.2);o.nf=T+t+7;o.cow=0;o.st='walk';o.pt='';o.hold=0;o.fw=.1+R()*.2;n++;if(n<9){if(o.id==='p')fling('p_hatp',o.x,o.y,30);if(o.id==='r')fling('p_gat',o.x,o.y,30);if(o.id!=='h')fling(o.id==='u'?'p_gunp':o.id==='r'?'p_bookp':'p_clubp',o.x,o.y,14)}}
 if(n){SND.play('scare');tally('scare',n)}return n}
// for good: over the fence, and not seen again
const scatter=r=>{for(const o of E)if(o.rm===r&&!o.dead){if(o.k.big)continue;o.sp=0;o.fr=9;o.run=.001+R()*.35;o.cow=0;o.st='walk';o.pt='';o.nf=T+20;if(o.id!=='h')fling(o.id==='u'?'p_gunp':'p_clubp',o.x,o.y,14)}SND.play('scare')};
function flee(e,dt,d,a){e.fr-=dt;
 if(e.run){e.run+=dt;if(e.run>1.25){e.dead=true;G.kills++;dust(efr(e),e.x,e.y,0,34,{to:[.3,.3,.4]});return}}
 else if(e.cow>0){e.cow-=dt;return}
 const v=e.k.sp*e.sv*.8+(e.run?100:42);if((e.fw-=dt)<0){e.fw=rr(.2,.5);e.fb=rr(-.8,.8)}const b=a+Math.PI+(e.fb||0);
 if(d<190||e.run){if(!go(e,b,v,dt)&&!go(e,b+e.sd*1.2,v,dt)&&!go(e,b-e.sd*1.2,v,dt)){e.sd*=-1;if(!e.run&&d<110&&R()<dt*5)e.cow=rr(.5,1)}face_(e,b,dt,12);e.w+=dt*13}else{face_(e,a,dt,5);e.w+=dt*7}
 if(R()<dt*5)part(e.x+rr(-6,6),e.y,rr(30,40),rr(-26,26),0,rr(26,50),.4,[.6,.8,1],1,1);if(e.fr<=0){e.fr=e.cow=0;e.cool=rr(.3,1)}}
// a blow from in front goes into the shield. 목치기, a horse at full run and the tigers he sends go through it. Nobody holds a shield with his feet off the ground
function guard(e,dm,a,o){if(!(e.sh>0)||e.fr>0||e.lz>8||e.st==='hit'||e.fz>0||e.mad>0||e.hl>T||e.st==='atk'&&e.t>.50||Math.abs(wrap(a+Math.PI-e.a))>1.2)return false;
 const thru=H.st==='dash'||H.st==='ride'||H.st==='blink'||H.st==='ram'||G.hk>0||o.thru;e.sh-=thru?1e9:dm;e.sf=1;W.gd=(W.gd||0)+1;const x=e.x+Math.cos(e.a)*12,y=e.y+Math.sin(e.a)*8;if(S.length<130)fxs(5,x,y-18,e.a+Math.PI/2,20,2.6,.09,[2.4,1.9,.9],1);for(let i=0;i<3;i++)part(x,y,rr(12,26),Math.cos(e.a+rr(-1,1))*rr(60,180),Math.sin(e.a+rr(-1,1))*rr(40,110),rr(20,90),rr(.14,.28),[1.6,1.2,.5],1,1.2,200,5);
 if(e.sh<=0){e.sh=0;W.br=1;SND.play('shbreak');tally('shld');for(const n of['p_shdp','p_shdq'])if(AF.length<120)AF.push({f:SPR[n],x,y,z:12,t:0,half:1,ca:n==='p_shdp'?.2:.2+Math.PI,cd:0,vx:Math.cos(a+(n==='p_shdp'?.7:-.7))*90,vy:Math.sin(a+(n==='p_shdp'?.7:-.7))*60,vz:rr(90,150),vr:rr(-6,6),rot:0,life:rr(.8,1.1),fl:.6});for(let i=0;i<9;i++)part(x,y,rr(8,26),Math.cos(a+rr(-1,1))*rr(50,170),Math.sin(a+rr(-1,1))*rr(30,100),rr(40,140),rr(.4,.8),i&1?[.36,.10,.10]:[.62,.46,.18],1,rr(1.2,2.4));panic(e.x,e.y,4,1.6);return!thru}
 SND.play('clank');e.vx+=Math.cos(a)*34;e.vy+=Math.sin(a)*22;return true}
// what a death here sets off
function fell(e,o){if(e.k.big){if(e.id==='X')gone();else if(e.rm&&e.lead)later(.35,()=>panic(e.x,e.y,900,3.4,e.rm))}else if(e.q)panic(e.x,e.y,150,1.8);else if(!(W.sc>T)&&G.kt.length>=14&&G.time-G.kt[G.kt.length-14]<.9){W.sc=T+9;panic(H.x,H.y,230,1.9)}
 if(e.fr>0)tally('back_');if(H.mk&&H.mk.e===e){tally('erase');unmark(1)}}
const unmark=q=>{const m=H.mk;H.mk=null;if(q){SND.play('soul');for(let i=0;i<14;i++)part(H.x+rr(-6,6),H.y,rr(52,70),rr(-30,30),0,rr(10,50),rr(.4,.8),i&1?[1.4,.5,.15]:[.5,.48,.44],.4,1.4,-10)}};
// 검은 가마: when the last of them falls, it is no longer there
function gone(){const r=LV&&LV.rooms.find(r=>r.gama);if(!r)return;later(1.1,()=>{const p=PROPS.find(p=>p[0]==='p_gama1'||p[0]==='p_gama');if(!p)return;for(let i=0;i<4;i++)later(i*.12,()=>dust(SPR.p_gama,p[1],p[2],0,150,{to:[.10,.09,.14],up:1.3}));PROPS.splice(PROPS.indexOf(p),1);SOLID.splice(0,SOLID.length,...SOLID.filter(s=>Math.hypot(s[1]-p[1],s[2]-p[2])>30));SND.play('gong');say('검은 가마가 어둠 속으로 사라졌다')})}

// ---- the small ones
const small=f=>(e,dt,d,a)=>{if(e.fr>0)return flee(e,dt,d,a);if(e.rm&&e.rm.calm){e.st='walk';if(R()<dt*.35)e.ca=e.a+rr(-1.4,1.4);if(e.ca!==undefined)face_(e,e.ca,dt,2);return}f(e,dt,d,a)};
// 포졸: a club, and now and then a red cord round the legs
function constable(e,dt,d,a){
 if(e.st==='atk'&&e.pt==='rope'){const p=e.t;e.t+=dt;if(e.t<.46){face_(e,a,dt,9);e.ga=e.a}if(p<.46&&e.t>=.46)for(let i=1;i<4;i++)mark(e.x+Math.cos(e.ga)*i*40,e.y+Math.sin(e.ga)*i*40*KD,15,0,.2,0);
  if(p<.66&&e.t>=.66){SND.play('whip');const u=Math.cos(e.ga)*(H.x-e.x)+Math.sin(e.ga)*(H.y-e.y)/KD,v=Math.abs(-Math.sin(e.ga)*(H.x-e.x)+Math.cos(e.ga)*(H.y-e.y)/KD),hit=u>0&&u<150&&v<17&&H.inv<=0&&H.st!=='roll'&&H.st!=='dead'&&!H.tie&&!e.tg;if(hit){H.tie={e,t:1.7};SND.play('hurt')}else RP.push({e,x:e.x+Math.cos(e.ga)*140,y:e.y+Math.sin(e.ga)*140*KD,t:0})}
  if(e.t>1.3&&!(H.tie&&H.tie.e===e)){e.st='walk';e.pt='';e.cool=rr(1.5,3)}return}
 // the club goes up, and he runs the last few steps in: a few at a time, the nearest first, from wherever they stand
 if(e.st==='atk'){const p=e.t;e.t+=dt;if(e.t<.26)face_(e,a,dt,9);if(e.t>.26&&e.t<.50&&d>16)go(e,e.a,205,dt);if(p<.46&&e.t>=.46&&d<k_(e)&&Math.abs(wrap(a-e.a))<1.25)hitHero(e.k.dmg,a);if(e.t>.90){e.st='walk';e.cool=rr(.6,1.4)}return}
 if(e.see&&e.cool<=0&&H.st!=='dead'){if(d<84&&W.club<clubs()){W.club++;e.st='atk';e.pt='';e.t=0;e.a=a;return}if(d>84&&d<136&&W.rope<1+dens&&!H.tie&&!e.tg&&R()<dt*1.1){W.rope++;e.st='atk';e.pt='rope';e.t=0;e.a=a;return}}
 if(e.see&&e.cool>.25&&d<96&&d>40){const v=e.k.sp*pace(e)*.6;if(!go(e,a+e.sd*1.45,v,dt))e.sd*=-1;face_(e,a,dt,8);e.w+=dt*8;return}
 const v0=e.sv;if(d>120)e.sv*=1.3;walk(e,dt,d,a);e.sv=v0}
const k_=e=>e.k.reach+9,clubs=()=>3+dens+(G.depth>>2);
// 방패수: stands between you and whoever cannot stand up for himself; turns slowly; is open for a moment after he shoves
function shieldman(e,dt,d,a){const k=e.k;if(!(e.sh>0)){if(e.st==='atk')return strikeBack(e,dt,d,a);return walk(e,dt,d,a)}e.sf=Math.max(0,(e.sf||0)-dt*6);
 if(e.st==='atk'){const p=e.t;e.t+=dt;if(e.t<.28)turn(e,a,dt,4);if(e.t>.34&&e.t<.52)go(e,e.a,205,dt);if(p<.44&&e.t>=.44){SND.play('swing',0);if(d<46&&Math.abs(wrap(a-e.a))<1.1){const h=H.hp;hitHero(k.dmg,e.a);if(H.hp<h&&!e.tg)H.kn={a:e.a,t:.16}}}if(e.t>1.2){e.st='walk';e.cool=rr(1.4,2.4)}return}
 if(!e.see){e.hold=0;return seek(e,dt,d,a)}
 if((e.wt=(e.wt||0)-dt)<=0){e.wt=rr(.4,.8);let b=null,m=240;for(const o of E)if((o.id==='u'||o.id==='r')&&!o.dead&&o.rm===e.rm&&!(o.fr>0)){const q=dist(e.x,e.y,o.x,o.y)+(o.wd&&o.wd!==e&&!o.wd.dead&&o.wd.sh>0?70:0);if(q<m){m=q;b=o}}e.wd=b;if(b)b.wd=e}
 const w=e.wd&&!e.wd.dead&&d>74?e.wd:null,b0=w?ang(w.x,w.y,H.x,H.y):0,tx=w?w.x+Math.cos(b0)*40:H.x,ty=w?w.y+Math.sin(b0)*40*KD:H.y,q=dist(e.x,e.y,tx,ty),b=ang(e.x,e.y,tx,ty),v=k.sp*pace(e)*(w?1.35:1),nr=w?8:k.reach*.8;
 e.hold=q<nr+2;if(!e.hold){go(e,b,v,dt)||go(e,b+.9*e.sd,v,dt)||(e.sd*=-1);e.w+=dt*k.wf}turn(e,a,dt,2.1);
 if(d<k.reach+5&&e.cool<=0&&H.st!=='dead'&&Math.abs(wrap(a-e.a))<.7){e.st='atk';e.t=0;SND.play('snort')}}
// 조총수: a red line follows you, holds still, and then it is too late to stand there
const LOCK=.76,AIM=1.04,maxAim=()=>2+dens+(G.depth>>3);
function gunner(e,dt,d,a){const k=e.k;
 if(e.st==='atk'){const p=e.t;e.t+=dt;if(e.t<LOCK){face_(e,a,dt,7);e.ga=e.a}if(p<LOCK&&e.t>=LOCK)SND.play('cock');if(p<AIM&&e.t>=AIM)fire(e);if(e.t>AIM+1.2){e.st='walk';e.cool=rr(1.4,2.8)}return}
 if(!e.see)return seek(e,dt,d,a);if(e.cool<=0&&d<k.reach&&d>50&&W.aim<maxAim()&&H.st!=='dead'){W.aim++;e.st='atk';e.t=0;e.a=e.ga=a;return}
 const v=k.sp*pace(e),b=d<118?a+Math.PI+e.sd*.5:d>220?a+e.sd*.3:a+e.sd*1.57,s=d<118?v*.5:d>200?v:v*.4;if(!go(e,b,s,dt)&&!go(e,b+e.sd,s,dt))e.sd*=-1;face_(e,d<90?b:a,dt,7);e.w+=dt*k.wf*(s/v)}
function fire(e){const b=e.ga,x=e.x+Math.cos(b)*24,y=e.y+Math.sin(b)*24*KD;shoot('shot',e.x+Math.cos(b)*8,e.y+Math.sin(b)*5,b,600,e.k.dmg,.75);SND.play('gun');fxs(3,x,y-16,0,34,30,.10,[2.2,1.5,.6],1);smoke(x,y,16,7);e.vx-=Math.cos(b)*40;e.vy-=Math.sin(b)*26}
// all of them at once, on his word
function volley(r,t){const L=E.filter(o=>o.id==='u'&&!o.dead&&o.rm===r&&!(o.fr>0)&&o.sp<=.3);L.forEach((o,i)=>{o.sp=0;o.jf=null;o.st='atk';o.pt='';o.t=AIM-t-i*.06;o.a=o.ga=ang(o.x,o.y,H.x,H.y);o.fz=o.hs=0});return L.length}
// 서리: writes your name down. Until he is dead, every blow goes deeper
function clerk(e,dt,d,a){const k=e.k;
 if(e.st==='atk'){e.t+=dt;face_(e,a,dt,6);if((e.br=(e.br||0)-dt)<=0){e.br=.3;SND.play('brush')}if(R()<dt*22)part(e.x+Math.cos(e.a)*9,e.y+4,24,Math.cos(a)*rr(20,70),Math.sin(a)*rr(12,40),rr(16,40),.7,[1.1,.22,.12],.6,1.3,-10);
  if(e.t>1.8){e.st='walk';e.cool=rr(6,9);if(H.st!=='dead'&&d<340&&!H.mk){H.mk={e,t:18};SND.play('mark');fxs(2,H.x,H.y,0,46,46*KD,.45,RED,.9);if(!W.said){W.said=1;say('붉은 장부에 이름이 적혔다','받는 피해가 커진다. 서리를 베면 지워진다')}}}return}
 if(!e.see)return seek(e,dt,d,a);if(e.cool<=0&&d<k.reach&&!H.mk&&!W.wr&&H.st!=='dead'){W.wr=1;e.st='atk';e.t=0;return}
 const v=k.sp*pace(e),b=d<150?a+Math.PI+e.sd*.4:d>240?a:a+e.sd*1.57,s=d<150?v*.6:v*.45;if(!go(e,b,s,dt)&&!go(e,b+e.sd,s,dt))e.sd*=-1;face_(e,d<100?b:a,dt,6);e.w+=dt*k.wf*(s/v)}

// ---- the large ones
const ired=(e,c)=>{e.p2=1;e.cool=Math.min(e.cool,.3);SND.play('roar');for(let i=0;i<2;i++)later(i*.14,()=>fxs(2,e.x,e.y,0,100+i*50,(100+i*50)*KD,.6,c,.85));shake(8)};
const line_=(e,b,n,st,r,d,s=.04)=>{for(let i=1;i<=n;i++)mark(e.x+Math.cos(b)*i*st,e.y+Math.sin(b)*i*st*KD,r,0,d+i*s,0)};
// kept inside the yard he belongs to
const yard=(e,x,y)=>e.rm?[cl(x,e.rm.x0+24,e.rm.x1-24),cl(y,e.rm.y0+34,e.rm.y1-20)]:[x,y];
const giddy=(e,t)=>{e.st='hit';e.t=e.dz=t;e.jz=0;e.gx=undefined;e.cool=.5};
// 곤장 든 나장: counts. One, two, and at three the ground gives; then he has nothing left for a while
const CNT=h=>h?[.60,1.10,1.88]:[.74,1.42,2.34];
function jailer(e,dt,d,a){const k=e.k,hot=e.hp<e.mx*.5;if(hot&&!e.p2)ired(e,EMB);if(e.st==='atk')e.st='walk';
 if(e.st==='cast'){const p=e.t;e.t+=dt;const on=t=>p<t&&e.t>=t;
  if(e.pt==='count'){const C=CNT(e.ht_);C.forEach((t,i)=>{const w=i>1?.74:.50;if(on(t-w)){e.a=a;const q=Math.min(d,i>1?74:64);e.tx=e.x+Math.cos(a)*q;e.ty=e.y+Math.sin(a)*q*KD;mark(e.tx,e.ty,[50,58,90][i],0,w,[15,18,26][i],{cn:i+1})}if(e.t>t-w&&e.t<t-.12&&d>60)go(e,a,e.ht_?165:120,dt);if(on(t)){shout(e,i+1);SND.play(i>1?'drum':'thud');e.a=ang(e.x,e.y,e.tx,e.ty);if(i>1){shake(10);for(let j=0;j<6;j++){const b=j/6*TAU+e.a;mark(e.tx+Math.cos(b)*112,e.ty+Math.sin(b)*112*KD,32,.05,.45,13)}}}});if(on(C[2]+.42))return giddy(e,e.ht_?1.3:1.7)}
  // the bench he ties them to, kicked along the ground
  if(e.pt==='kick'){if(e.t<.40){face_(e,a,dt,8);e.ga=e.a}if(on(.42))for(let i=1;i<9;i++)mark(e.x+Math.cos(e.ga)*i*44,e.y+Math.sin(e.ga)*i*44*KD,25,0,.40+i*.05,0);if(on(.82)){FX_.push({k:'bench',x:e.x+Math.cos(e.ga)*30,y:e.y+Math.sin(e.ga)*18,a:e.ga,v:500,t:0});SND.play('slam');puff(e.x,e.y,8);shake(6)}}
  if(e.t>e.pd){e.st='walk';e.cool=hot?rr(.5,.9):rr(.9,1.5)}return}
 stalk(e,dt,d,a,hot?1.5:1.2,58);if(e.cool>0||H.st==='dead'||LV&&!e.see&&d>90)return;
 if(d>128&&(e.last!=='kick'||R()<.4)&&!rock(e.x+Math.cos(a)*62,e.y+Math.sin(a)*38,17)&&!rock(e.x+Math.cos(a)*30,e.y+Math.sin(a)*18,15)){cast(e,'kick',1.35);SND.play('growl')}else if(d<210){e.ht_=hot?1:0;cast(e,'count',4)}}
// 금부도사: a bowl of poison, a sword that gives the word, and a step you do not see
function marshal(e,dt,d,a){const k=e.k,hot=e.hp<e.mx*.5;if(hot&&!e.p2){ired(e,RED);shout(e,6);const r=e.rm;if(r)for(let i=0;i<2+dens;i++){const q=edge(r);arrive(spawn('h',q[0],q[1],r),r)}G.boss=e}
 if(e.st==='atk')e.st='walk';
 if(e.st==='cast'){const p=e.t;e.t+=dt;const on=t=>p<t&&e.t>=t;
  if(e.pt==='cut'){if(on(.02)){e.a=a;const q=Math.min(d,48);mark(e.x+Math.cos(a)*q,e.y+Math.sin(a)*q*KD,54,0,.46,17)}if(on(.46))fxs(1,e.x+Math.cos(e.a)*14,e.y-24+Math.sin(e.a)*8,e.a,64,44,.24,RED,1,[2.8,1,.5,.8])}
  if(e.pt==='pour'){if(e.t<.5)face_(e,a,dt,7);if(on(.5)){SND.play('splash');const n=hot?8:5;for(let i=0;i<n;i++){const q=i?[H.x+rr(-104,104),H.y+rr(-66,66)]:[H.x,H.y];if(!LV||DGN.at(LV,...q))mark(q[0],q[1],31,i*.05,.72,8,{po:1,from:[e.x,e.y]})}}}
  // 조준, 쏴라: whoever has a gun kneels where he is, and more of them stand up along the fence
  if(e.pt==='volley'){face_(e,a,dt,5);if(on(.05)){shout(e,4);SND.play('ready');const r=e.rm;if(r){const have=E.filter(o=>o.id==='u'&&!o.dead&&o.rm===r).length;for(let i=have;i<3+dens+(hot?1:0);i++){const q=edge(r,135);const o=spawn('u',q[0],q[1],r);o.sp=0;dust(SPR.mg_w[0][0],q[0],q[1],0,20,{to:[.5,.5,.6]})}volley(r,1.45)}G.boss=e}if(on(1.40)){shout(e,5);SND.play('swing',2)}}
  if(e.pt==='lunge'){if(e.t<.38){face_(e,a,dt,9);e.ga=e.a}if(on(.40))line_(e,e.ga,5,46,26,.20);if(on(.66))SND.play('dash');if(e.t>.66&&e.t<.96&&!e.n){e.a=e.ga;smear(e,dt);if(!go(e,e.ga,720,dt))e.n=1;if(dist(e.x,e.y,H.x,H.y)<36)hitHero(18,e.ga)}if(on(.98)){mark(e.x+Math.cos(a)*30,e.y+Math.sin(a)*18,52,0,.42,15);e.a=a}if(on(1.40))fxs(1,e.x,e.y-24,e.a,64,44,.24,RED,1,[2.8,-1,.5,.8])}
  if(e.t>e.pd){e.st='walk';e.cool=hot?rr(.4,.8):rr(.8,1.4)}return}
 stalk(e,dt,d,a,hot?1.4:1.1,96);if(e.cool>0||H.st==='dead'||LV&&!e.see&&d>90)return;
 const L=['pour','volley'];if(d<78)L.push('cut','cut');else L.push('lunge','lunge');const q=L.filter(x=>x!==e.last),p=pickOf(q.length?q:L);cast(e,p,{cut:.82,pour:1.05,volley:1.9,lunge:1.75}[p])}
// 새 망나니: what became of the place you left. He has your blows, but not what stands behind them; so he drinks
const ARC=[[.52,1.2,92,17],[1.04,1.2,92,17],[1.92,2.0,128,28]];
const fan=(x,y,a,w,r,d,dm)=>HZ.push({x,y,r,t:0,d,dmg:dm,fw:w,fa:a});
function headsman(e,dt,d,a){const k=e.k,P2=e.p2,r=e.rm;
 if(!P2&&(e.hp<e.mx*.5||cur('abbot')&&e.cool<=0)){e.p2=1;e.jz=0;e.gx=undefined;e.rd=2.2;cast(e,'rage',1.7);SND.play('roar');SND.play('bell');say('검은 가마의 발이 들렸다','산가지 소리가 난다');const g=PROPS.find(p=>p[0]==='p_gama');if(g)g[0]='p_gama1';for(let i=0;i<4;i++)later(i*.14,()=>fxs(2,e.x,e.y,0,120+i*40,(120+i*40)*KD,.6,EMB,.8));if(r)scatter(r);shake(12);hs=.12;return}
 // the one in the palanquin counts, whatever the other does
 if(P2&&H.st!=='dead'&&(e.rd-=dt)<=0){e.rd=rr(7.5,10);rods()}
 e.lit=Math.max(0,(e.lit||0)-dt);if(e.lit>0&&R()<dt*50){const b=e.a-1.2;part(e.x+Math.cos(b)*rr(20,44),e.y+Math.sin(b)*rr(12,26),rr(30,64),0,0,rr(20,60),.4,EMB,.2,1.6,-20)}
 if(e.st==='atk')e.st='walk';
 if(e.st==='cast'){const p=e.t;e.t+=dt;const on=t=>p<t&&e.t>=t;
  // his three cuts, one after another. The third goes nearly all the way round
  if(e.pt==='cuts'){ARC.forEach(([t,w,R0,dm],i)=>{const q=i>1?.70:.42;if(on(t-q)){e.a=a;fan(e.x,e.y,a,w,R0,q,dm);e.sx=i&1?-1:1}if(on(t)){SND.play('swing',i);fxs(1,e.x,e.y-26,e.a,R0*1.04,R0*.72,i>1?.36:.26,e.lit>0?EMB:RED,1,[w*2,e.sx,.6,.7]);shake(i>1?10:5,e.a);if(e.lit>0)for(let j=-1;j<2;j++)pool('burn',e.x+Math.cos(e.a+j*w*.6)*R0*.7,e.y+Math.sin(e.a+j*w*.6)*R0*.7*KD,24,2.6)}});if(e.t<1.2&&e.t>.55||e.t>1.25&&e.t<1.8)go(e,a,d>70?100:0,dt)}
  // your own 목치기
  if(e.pt==='dash'){const n=P2?2:1,D=1.18;for(let i=0;i<n;i++){const t=i*D;if(e.t>=t&&e.t<t+.36){face_(e,a,dt,10);e.ga=e.a;e.n=0}if(on(t+.38)){line_(e,e.ga,6,48,30,.20,.03);SND.play('ready')}if(on(t+.70)){SND.play('dash');e.ox=undefined}if(e.t>t+.70&&e.t<t+1.02&&!e.n){e.a=e.ga;smear(e,dt);if(e.lit>0&&R()<dt*30)pool('burn',e.x,e.y,22,2.8);if(!go(e,e.ga,880,dt)||rock(e.x,e.y,16))e.n=1;smash(e.x,e.y,26);if(dist(e.x,e.y,H.x,H.y)<42)hitHero(22,e.ga)}}}
  // a mouthful of liquor, a torch, and the whole side of the yard burns. He turns after you, but not fast
  if(e.pt==='fire'){if(on(.12))SND.play('swig');if(e.t<.80){face_(e,a,dt,6);e.ga=e.a}if(on(.62)){e.ga=e.a;fan(e.x,e.y,e.ga,.52,205,.52,0)}if(on(1.14)){SND.play('flame');e.lit=10;e.wt=0;shake(7)}if(e.t>1.14&&e.t<(P2?2.75:2.25)){turn(e,a,dt,P2?1.25:.95);e.ga=e.a;breath(e,e.ga,205,dt);if((e.wt-=dt)<=0){e.wt=.16;if(d<200&&Math.abs(wrap(a-e.ga))<.48)hitHero(12,e.ga);const l=rr(60,190),b=e.ga+rr(-.4,.4),x=e.x+Math.cos(b)*l,y=e.y+Math.sin(b)*l*KD;if(!LV||DGN.at(LV,x,y))pool('burn',x,y,rr(18,27),rr(2,3.2))}}}
  if(e.pt==='leap'){const n=P2?2:1,D=1.12;for(let i=0;i<n;i++){const t=i*D;if(on(t+.02)){const q=landing(e,i?ahead(50):[H.x,H.y]);mark(q[0],q[1],74,0,.92,27);aimLeap(e,q[0],q[1],ang(e.x,e.y,q[0],q[1]));SND.play('growl')}if(e.t>=t&&e.t<t+D&&leapTo(e,t+.40,t+.92,96)&&P2)for(let j=0;j<6;j++){const b=j/6*TAU;mark(e.x+Math.cos(b)*104,e.y+Math.sin(b)*104*KD,30,.04,.48,13)}}}
  // your 칼춤, but he does not know when to stop
  if(e.pt==='dance'){if(on(.05)){mark(e.x,e.y,88,0,.55,0);SND.play('ready')}if(e.t>.55&&e.t<2.9){go(e,a,d>18?165:0,dt)||go(e,a+.9,165,dt)||go(e,a-.9,165,dt);if(d<80)hitHero(13,a);smash(e.x,e.y,70);if((e.wt=(e.wt||0)-dt)<=0){e.wt=.115;SND.play('spin',(e.t-.55)/2.35);puff(e.x+rr(-40,40),e.y+rr(-20,20),1);if(e.lit>0&&R()<.5)pool('burn',e.x+rr(-40,40),e.y+rr(-24,24),22,2.4)}}if(on(2.9))return giddy(e,1.6)}
  if(e.pt==='call'&&on(.5)&&r){SND.play('whistle');for(const i of['p','p','p','p','h','h',...(dens?['u','p','p']:[]),...(dens>1?['u','p','p']:[])]){const q=edge(r);arrive(spawn(i,q[0],q[1],r),r)}G.boss=e}
  if(e.t>e.pd){e.st='walk';e.jz=0;e.cool=P2?rr(.35,.75):rr(.8,1.3)}return}
 stalk(e,dt,d,a,P2?1.5:1.15,80);if(e.cool>0||H.st==='dead')return;
 const L=[];if(d<130)L.push('cuts','cuts');else L.push('dash','leap');L.push('fire');if(d>90)L.push('dash');if(P2)L.push('dance','leap');else if(E.length<8)L.push('call','call');
 const q=L.filter(x=>x!==e.last),p=pickOf(q.length?q:L);cast(e,p,{cuts:2.5,dash:P2?2.4:1.25,fire:P2?3.1:2.6,leap:P2?2.5:1.3,dance:4,call:1,rage:1.7}[p])}
function breath(e,b,L,dt){for(let i=0;i<Math.min(9,dt*330);i++){const q=b+rr(-.42,.42),v=rr(210,330);part(e.x+Math.cos(b)*26,e.y+Math.sin(b)*16,rr(34,42),Math.cos(q)*v,Math.sin(q)*v*KD,rr(-52,2),rr(.35,.68),R()<.3?[2.2,1.6,.6]:R()<.6?[1.6,.62,.14]:[1,.22,.06],.2,rr(2,4.6),-10)}if(R()<dt*30){const l=rr(40,150);fxs(3,e.x+Math.cos(b)*l,e.y+Math.sin(b)*l*KD-18,0,rr(26,52),rr(22,42),.24,[.95,.40,.08],.8)}}
// 산가지: lines of them, down the yard and then across it. Between two lines there is always room
function rods(){const x0=H.x,y0=H.y,sx=78,sy=74,n=dens>1?3:2,put_=(x,y,t)=>{if(LV&&!DGN.at(LV,x,y))return;mark(x,y,19,t,.95,17,{fall:3,lt:1})};SND.play('tak');later(.22,()=>SND.play('tak'));later(.5,()=>SND.play('tak'));const f=R()<.5;
 for(let k=0;k<2;k++){const down=f===(k===0),t=.35+k*1.5,o=k?rr(-.5,.5):0;if(down)for(let i=-n;i<=n;i++)for(let j=-4;j<=4;j++)put_(x0+(i+o)*sx,y0+j*34*KD*1.25,t+Math.abs(i)*.12+(j+4)*.03);else for(let j=-n;j<=n;j++)for(let i=-6;i<=6;i++)put_(x0+i*34,y0+(j+o)*sy*KD*1.1,t+Math.abs(j)*.12+(i+6)*.02)}}

// ---- the named three
function named3(e,dt,d,a){const k=e.k,q=k.nm.q,hot=e.hp<e.mx*.5;if(hot&&!e.p2)ired(e,k.nm.c);if(e.st==='atk')e.st='walk';
 if(e.st==='cast'){const p=e.t;e.t+=dt;const on=t=>p<t&&e.t>=t;
  if(e.pt==='blow'){if(on(.02))mark(e.x+Math.cos(a)*Math.min(d,42),e.y+Math.sin(a)*Math.min(d,42)*KD,46,0,.5,18);if(on(.48))fxs(1,e.x,e.y-20,e.a,56,39,.22,k.nm.c,1,[2.6,1,.5,.8])}
  // 추노꾼: the hook goes out and brings you back with it
  if(e.pt==='chuno'){const n=hot?2:1,D=1.9;for(let i=0;i<n;i++){const t=i*D;if(e.t>=t&&e.t<t+.58){face_(e,a,dt,i?12:7);e.ga=i&&hot?ang(e.x,e.y,...ahead(40)):e.a}if(on(t+.05))SND.play('whirl');if(on(t+.60)){for(let j=1;j<7;j++)mark(e.x+Math.cos(e.ga)*j*42,e.y+Math.sin(e.ga)*j*42*KD,18,0,.20+j*.02,0);e.a=e.ga}
     if(on(t+.84)){SND.play('whip');e.hk={x:e.x,y:e.y,l:0,on:0}}const h=e.hk;if(h&&e.t>t+.84&&e.t<t+D){if(!h.on){h.l+=760*dt;h.x=e.x+Math.cos(e.ga)*h.l;h.y=e.y+Math.sin(e.ga)*h.l*KD;if(dist(h.x,h.y,H.x,H.y)<24&&H.inv<=0&&H.st!=='roll'&&H.st!=='dead'){h.on=1;h.t=0;hitHero(9,e.ga+Math.PI);SND.play('clank')}else if(h.l>265||LV&&!DGN.at(LV,h.x,h.y))h.on=2}
      else if(h.on===1){h.t+=dt;const x=H.x,y=H.y,b=ang(H.x,H.y,e.x,e.y),l=dist(H.x,H.y,e.x,e.y);if(l>44&&h.t<.6&&H.st!=='roll'){H.x+=Math.cos(b)*520*dt;H.y+=Math.sin(b)*520*KD*dt;if(LV)DGN.slide(LV,H,x,y,8);H.inv=Math.max(H.inv,.06)}else{h.on=3;mark(e.x+Math.cos(a)*36,e.y+Math.sin(a)*36*KD,62,0,.55,22);SND.play('growl')}h.x=H.x;h.y=H.y}
      else if(h.on===2){h.l=Math.max(0,h.l-900*dt);h.x=e.x+Math.cos(e.ga)*h.l;h.y=e.y+Math.sin(e.ga)*h.l*KD;if(h.l<=0)e.hk=null}}else if(h&&e.t>=t+D-.02&&i===n-1)e.hk=null}}
  // 검계: he whistles, and they are all round you. They cross one after another through where you stood; he comes last
  if(e.pt==='geomgye'){const N=hot?9:7,st=hot?.20:.25;if(on(.10)){SND.play('whistle');const q=[H.x,H.y];e.gc=q;e.gg=[];const b0=rr(0,TAU);for(let i=0;i<N-1;i++){const b=b0+i*2.39996;e.gg.push({b,t:.80+i*st})}}
     const g=e.gg;if(g){for(const s of g){if(on(s.t-.42))for(let j=-3;j<4;j++)mark(e.gc[0]+Math.cos(s.b)*j*38,e.gc[1]+Math.sin(s.b)*j*38*KD,17,0,.42+(3-j)*.018,0);if(on(s.t)){SND.play('dash');s.h=0}const u=(e.t-s.t)/.17;if(u>=0&&u<=1){const X=e.gc[0]+Math.cos(s.b)*(1-2*u)*132,Y=e.gc[1]+Math.sin(s.b)*(1-2*u)*132*KD;if(!s.h&&dist(X,Y,H.x,H.y)<26){s.h=1;hitHero(12,s.b+Math.PI)}if(p-s.t<=0||R()<dt*30)fxs(6,X,Y-16,Math.atan2(-Math.sin(s.b)*KD,-Math.cos(s.b)),40,6,.24,k.nm.c,1,[1,0,0,0])}}
      const t=.80+(N-1)*st;if(on(t-.10)){e.ga=ang(e.x,e.y,H.x,H.y);e.a=e.ga;line_(e,e.ga,6,46,26,.44,.03);SND.play('ready')}if(on(t+.42))SND.play('dash');if(e.t>t+.42&&e.t<t+.76&&!e.n){e.a=e.ga;smear(e,dt);if(!go(e,e.ga,840,dt))e.n=1;if(dist(e.x,e.y,H.x,H.y)<34)hitHero(20,e.ga)}if(on(t+.80))e.gg=null}}
  // 쌍검 춤: petals round where you stood; she follows their edge, and when the measure ends she bows
  if(e.pt==='geommu'){const P=hot?5:3,T_=hot?3.1:2.5,R0=132,at=u=>{const rr0=R0*Math.cos(P*u*Math.PI),b=e.gb+u*Math.PI;return yard(e,e.gc[0]+Math.cos(b)*rr0,e.gc[1]+Math.sin(b)*rr0*KD)};if(on(.05)){e.gc=[H.x,H.y];e.gb=ang(H.x,H.y,e.x,e.y);SND.play('ready');for(let i=0;i<=P*9;i++){const u=i/(P*9),q=at(u);mark(q[0],q[1],19,Math.max(0,.72+u*T_-.60),.58,0)}}
     if(on(.10)&&e.gc){e.ox=undefined;aimLeap(e,...at(0),e.a)}if(e.t>.10&&e.t<.70)leapTo(e,.12,.66,34);if(on(.72))e.gx=undefined;if(e.t>.72&&e.t<.72+T_){const u=(e.t-.72)/T_,q=at(u),x=e.x,y=e.y;e.x=e.lx=q[0];e.y=e.ly=q[1];e.jz=5+Math.abs(Math.sin(u*P*Math.PI))*8;e.a=e.t*13;if((e.wt=(e.wt||0)-dt)<=0){e.wt=.10;SND.play('spin');fxs(1,e.x,e.y-20,e.t*15,48,33,.2,k.nm.c,1,[7,1,.42,.9])}if((e.af=(e.af||0)-dt)<=0){e.af=.09;AF.push({f:efr(e),x,y,z:e.jz,t:0,tn:5})}if(dist(e.x,e.y,H.x,H.y)<33)hitHero(13,ang(x,y,e.x,e.y))}
     if(on(.72+T_)){e.jz=0;const z=landing(e,[e.x,e.y]);e.x=e.lx=z[0];e.y=e.ly=z[1];e.a=a;if(hot)for(let j=0;j<8;j++)shoot('blade2',e.x,e.y,j/8*TAU,150,10,2.4);SND.play('bell');return giddy(e,hot?1.1:1.5)}}
  if(e.t>e.pd){e.st='walk';e.jz=0;e.hk=e.gg=null;e.cool=hot?rr(.5,.9):rr(1,1.6)}return}
 e.hk=null;stalk(e,dt,d,a,hot?1.4:1.05,q==='chuno'?110:54);if(e.cool>0||H.st==='dead'||LV&&!e.see&&d>100)return;
 if(d<76&&e.last!=='blow'&&R()<.5)cast(e,'blow',.78);else{SND.play('mok');cast(e,q,{chuno:hot?4:2.1,geomgye:hot?3.9:3.7,geommu:9}[q])}}

// ---- how they look while they do it
function frame_(e,d){const S=SPR,k=e.k,t=e.t;
 if(!k.big){if(e.fr>0||e.air)return S[k.w.slice(0,3)+'f'][d][e.cow>0?4:(e.w|0)%4];if(e.id==='h'&&!(e.sh>0)){if(e.st==='atk'){let u=t,i=0;while(i<3&&u>k.at[i])u-=k.at[i++];return S.ms_c[d][i]}return S.ms_b[d][(e.w|0)%6]}
  if(e.st!=='atk')return e.id==='h'&&e.hold&&e.st==='walk'?S.ms_x[d][0]:null;if(e.id==='p')return e.pt==='rope'?S.mp_x[d][t<.62?0:1]:S.mp_a[d][t<.26?0:t<.40?1:t<.56?2:3];if(e.id==='h')return S.ms_a[d][t<.30?0:t<.40?1:t<.56?2:3];if(e.id==='u')return S.mg_a[d][t<.16?0:t<AIM?1:t<AIM+.14?2:3];if(e.id==='r')return S.mc_a[d][(t*5.2|0)%4];return null}
 if(e.st==='hit'&&e.dz>0)return e.id==='X'?S.mb_x[d][4]:k.nm&&k.nm.q==='geommu'?S.mn_x[d][4]:S[k.w][d][0];
 if(e.st!=='cast')return null;
 if(e.id==='K'){if(e.pt==='kick')return S.mk_x[d][t<.78?0:1];const C=CNT(e.ht_);for(let i=0;i<3;i++){if(t<C[i]-.10)return S.mk_a[d][t<C[i]-.34&&i?3:(t*9|0)&1];if(t<C[i]+.05)return S.mk_a[d][2]}return S.mk_a[d][3]}
 if(e.id==='D')return e.pt==='cut'?S.md_a[d][t<.24?0:t<.42?1:t<.54?2:3]:e.pt==='pour'?S.md_x[d][t<.46?0:1]:e.pt==='volley'?S.md_x[d][t<1.40?2:3]:S.md_a[d][t<.64?t<.3?0:1:t<.98?2:t<1.34?1:t<1.46?2:3];
 if(e.id==='X'){if(e.pt==='cuts'){for(const[c]of ARC){if(t<c-.08)return S.mb_a[d][t<c-.3?0:1];if(t<c+.06)return S.mb_a[d][2]}return S.mb_a[d][3]}if(e.pt==='dash'){const u=t%1.18;return S.mb_a[d][u<.36?0:u<.68?1:u<1.02?2:3]}if(e.pt==='fire')return S.mb_x[d][t<.90?0:1];if(e.pt==='leap')return S.mb_x[d][e.jz>6?2:t%1.12<.38?2:3];if(e.pt==='dance')return t<.5?S.mb_a[d][0]:S.mb_a[(t*17|0)%8][2];if(e.pt==='call')return S.mb_x[d][2];return S.mb_x[d][(t*7|0)&1?2:0]}
 const N=S[k.c][d],q=k.nm.q;if(e.pt==='blow')return S[k.a][d][t<.22?0:t<.46?1:t<.58?2:3];
 if(q==='chuno'){const u=t%1.9,h=e.hk;return N[u<.80?0:h&&(h.on===1||h.on===3)?2:h&&h.on===2?2:1]}
 if(q==='geomgye'){const T0=.80+((e.p2?9:7)-1)*(e.p2?.20:.25);return N[t<T0-.12?0:t<T0+.42?1:t<T0+.78?2:3]}
 return t<.7?S.mn_a[d][0]:N[(t*10|0)%4]}

// ---- every moment
// pushed back, and the ground that burns or bites: the palace uses both
const shove=dt=>{if(!H.kn)return;const x=H.x,y=H.y;H.kn.t-=dt;if(H.st!=='roll'&&H.st!=='dash'){H.x+=Math.cos(H.kn.a)*260*dt;H.y+=Math.sin(H.kn.a)*260*KD*dt;DGN.slide(LV,H,x,y,8)}if(H.kn.t<=0)H.kn=null};
const pools=dt=>live(PZ,z=>{z.t+=dt;z.tk=(z.tk||0)-dt;if(z.k==='burn'){if(R()<dt*20)part(z.x+rr(-z.r,z.r)*.7,z.y+rr(-z.r,z.r)*.4,rr(0,5),rr(-6,6),0,rr(30,78),rr(.25,.55),R()<.6?EMB:[1.6,1,.3],.1,rr(1.2,2.4),-20)}else if(R()<dt*7)part(z.x+rr(-z.r,z.r)*.7,z.y+rr(-z.r,z.r)*.4,2,0,0,rr(12,30),rr(.4,.7),[.42,.95,.22],.3,1.4,-10);
  if(z.tk<=0&&z.t>.15&&z.t<z.d-.2&&H.st!=='roll'&&H.inv<=0&&dist(z.x,z.y,H.x,H.y)<z.r){z.tk=.5;hitHero(z.k==='burn'?6:5,rr(0,TAU),1)}return z.t<z.d});
function step(dt){W.rope=W.aim=W.wr=W.club=0;for(const e of E){if(e.dead||e.st!=='atk')continue;if(e.id==='p')e.pt==='rope'?W.rope++:W.club++;if(e.id==='u'&&e.t<AIM)W.aim++;if(e.id==='r')W.wr=1}
 // a yard on guard: nobody has seen anything yet
 const c=LV.cur;if(c&&c.calm&&(DGN.inside(c,H.x,H.y,8)||E.some(e=>e.rm===c&&(e.hp<e.mx||e.sh<e.sm))))alarm(c);for(const r of LV.rooms)if(r.calm&&r!==c&&E.some(e=>e.rm===r&&(e.hp<e.mx||e.sh<e.sm||e.fr>0||dist(e.x,e.y,H.x,H.y)<215&&DGN.see(LV,e.x,e.y,H.x,H.y))))alarm(r);
 // the drum
 for(const r of LV.rooms)if(r.drum&&!r.drum.gone&&r.on&&!r.done&&!r.calm){r.bt=(r.bt||0)-dt;if(r.bt<=0){r.bt=1.02;let n=0;for(const e of E)if(e.rm===r&&!e.dead&&!e.k.big){e.ro=1.5;n++}if(n){r.dk=1;if(dist(r.drum.x,r.drum.y,H.x,H.y)<420){SND.play('drum');fxs(2,r.drum.x,r.drum.y,0,70,70*KD,.5,[.9,.3,.12],.7)}}}r.dk=Math.max(0,(r.dk||0)-dt*5)}
 // stakes are in their way as well
 for(const b of LV.br)if(b.k==='geo'&&!b.gone)for(const e of E){if(e.k.big||e.dead||e.sp>0||e.run)continue;const dx=e.x-b.x,dy=(e.y-b.y)/KD,d=Math.hypot(dx,dy),m=16+e.k.r*.7;if(d<m&&d>.01){e.x=b.x+dx/d*m-dy/d*.5*e.sd;e.y=b.y+(dy/d*m+dx/d*.5*e.sd)*KD}}
 // the cord
 const q=H.tie;if(q){q.t-=dt;if(q.t<=0||q.e.dead||q.e.st!=='atk'||H.st!=='free'&&H.st!=='atk'&&H.st!=='shot'&&H.st!=='cast'&&H.st!=='whis'&&H.st!=='trap'||dist(q.e.x,q.e.y,H.x,H.y)>210){H.tie=null;for(let i=0;i<6;i++)part(H.x+rr(-9,9),H.y,rr(6,20),rr(-60,60),rr(-30,30),rr(20,80),.4,[.7,.14,.12],1,1.2)}}
 shove(dt);
 if(H.mk){H.mk.t-=dt;if(H.st==='dead'||H.mk.e.dead||H.mk.t<=0)unmark(1)}
 live(SH,s=>(s.t+=dt)<.95&&!s.e.dead);live(RP,s=>(s.t+=dt)<.34&&!s.e.dead);
 pools(dt);
 live(FX_,o=>{o.t+=dt;o.x+=Math.cos(o.a)*o.v*dt;o.y+=Math.sin(o.a)*o.v*KD*dt;if(R()<.7)puff(o.x,o.y,1);smash(o.x,o.y,20);if(!o.h&&dist(o.x,o.y,H.x,H.y)<34){o.h=1;const h=H.hp;hitHero(19,o.a);if(H.hp<h)H.kn={a:o.a,t:.2}}if(!DGN.at(LV,o.x,o.y)||SOLID.some(p=>p[3]>9&&Math.hypot(p[1]-o.x,(p[2]-o.y)/KD)<p[3]+12)||o.t>.95){SND.play('smash',1);shake(5);for(let i=0;i<14;i++)part(o.x,o.y,rr(4,20),rr(-140,140),rr(-80,80),rr(50,160),rr(.4,.8),i&1?[.42,.30,.18]:[.24,.16,.11],1,rr(1.4,3));return false}return true});
}
// A company at a time. In a yard where nobody has noticed anything they stand about; later ones come over the fence, all on one side
const guardYard=r=>{r.calm=1;r.gs=[]};
function pack(r){const f=G.floor,L=squad(Math.max(1,r.q),f),still=r.calm;let p=null;if(still){for(let i=0;i<14&&!p;i++){const q=DGN.spot(LV,r,H.x,H.y,60);if(r.gs.every(o=>dist(o[0],o[1],q[0],q[1])>(i<9?120:70)))p=q}r.gs.push(p=p||DGN.spot(LV,r,H.x,H.y,60))}else p=edge(r);const b0=ang(p[0],p[1],H.x,H.y);
 L.forEach((id,i)=>{const n=L.length,front=id==='h',back=id==='u'||id==='r',a=still?i/n*TAU:0;let x=still?p[0]+Math.cos(a)*rr(26,50):p[0]+(front?Math.cos(b0)*26:back?-Math.cos(b0)*18:0)+rr(-46,46),y=still?p[1]+Math.sin(a)*rr(16,32):p[1]+(front?Math.sin(b0)*17:back?-Math.sin(b0)*12:0)+rr(-28,28);if(!DGN.ok(LV,x,y,10)||!DGN.inside(r,x,y,12)){x=p[0]+rr(-9,9);y=p[1]+rr(-6,6)}
  const e=spawn(id,x,y,r);if(still){e.sp=0;e.a=ang(x,y,p[0],p[1])+rr(-.5,.5);e.cool=rr(.4,1.6)}else arrive(e,r);if((id==='p'||id==='h')&&R()<(CH[dens]+(cur('blood')?.01:0))*(cur('blood')?3:1))odd(e,['fast','hard','boom'][R()*3|0])});r.q-=L.length;r.t=rr(.35,.7)}
const alarm=r=>{r.calm=0;SND.play('whistle');let n=0;for(const e of E)if(e.rm===r&&!e.k.big){e.cool=rr(.1,1.1);if(n++<5)fxs(5,e.x,e.y-46,Math.PI/2,9,3,.4,[2.4,1.8,.6],1)}};
// the drum is broken: for a moment nobody knows what to do
function hush(b){tally('drums');const r=LV.rooms.find(r=>r.drum===b);say('북소리가 끊겼다');shake(6);fxs(2,b.x,b.y,0,120,120*KD,.5,[1,.5,.25],.9);if(r)for(const e of E)if(e.rm===r&&!e.dead&&e.k.hm){e.ro=0;if(!e.k.big){e.st='hit';e.t=Math.max(e.t,rr(.7,1.1));e.pt=''}}}
// where they come from: over the fence, from the side away from you
function edge(r,m=95){for(let i=0;i<40;i++){const s=R()*4|0,u=rr(.1,.9),x=s<2?r.x0+u*(r.x1-r.x0):s===2?r.x0+rr(22,46):r.x1-rr(22,46),y=s===0?r.y0+rr(22,40):s===1?r.y1-rr(20,36):r.y0+u*(r.y1-r.y0);if(DGN.ok(LV,x,y,12)&&dist(x,y,H.x,H.y)>m*(1-i/60))return[x,y]}return DGN.spot(LV,r,H.x,H.y,m)}
function arrive(e,r){e.sp=1;if(e.k.big)return;const b=ang(r.cx,r.cy,e.x,e.y);e.jf=[e.x+Math.cos(b)*rr(70,110),e.y+Math.sin(b)*rr(46,76)]}
const born=e=>{if(e.id==='h')e.sh=e.sm=e.mx*.68;if(e.id==='u')e.cool=rr(.6,2.2);if(e.id==='r')e.cool=rr(1.5,3.5)};

// ---- what he can take from this place; it works anywhere. 주인 잃은 갓: those whose hats hung there walk once more, in a row, before him
const VIO=[.62,.34,1.25];let FZ=[],BO=null,TG=[];
const callHats=(x,y,a,rows)=>{SND.play('pull');for(let j=0;j<rows;j++)for(let i=0;i<6;i++){const u=(i-2.5)*42,b=-62-j*62+(i&1?16:-8);GT.push({x:x+Math.cos(a)*b-Math.sin(a)*u,y:y+(Math.sin(a)*b+Math.cos(a)*u)*KD,a,t:-j*.18,w:R()*6,i,dm:HATD*sm('soul'),set:new Set})}},HATD=22;
const hats=n=>{if(n&&ST.u.has('hats')&&(G.gh=(G.gh||0)+1)>=(tier('hats')>1?16:25)){G.gh=0;const e=near(200,H.a,0);callHats(H.x,H.y,e?ang(H.x,H.y,e.x,e.y):H.a,tier('hats')>2?2:1)}};
// his own pools do him no harm: spirit fire out of the bottle, violet where the bowl was spilt
const own=(k,x,y,r,d,dm,g=0,dl=0)=>{if(LV&&!DGN.at(LV,x,y))return;if(FZ.length>46)FZ.shift();FZ.push({k,x,y,r,t:-dl,d,dm,g,tk:0,sd:R()*50})};
const brew=(x,y)=>{const b=big();SND.play('flame');burst(x,y,104*b,BRW*sm('spin'),CY,{kb:110,fl:1});for(let i=0;i<7;i++){const q=i/6*TAU+.3;own('burn',x+(i<6?Math.cos(q)*64*b:0),y+(i<6?Math.sin(q)*64*b*KD:0),36*b,3,BRT*sm('spin'),0,i*.02)}for(let i=0;i<26;i++){const q=rr(0,TAU),v=rr(120,260);part(x,y,rr(18,30),Math.cos(q)*v,Math.sin(q)*v*KD,rr(-20,30),rr(.3,.6),R()<.6?CY:[.8,1.2,1],.2,rr(1.6,3.4),-10)}},BRW=24,BRT=5;
const spill=(x,y,p)=>{const k=tier('bowl')>1;SND.play('splash');own('pois',x,y,(k?66:48)*(p?1.2:1),k?6:4,BWL*sm('spin'))},BWL=5.5;
const spread=(e,z)=>{if(z.k==='burn'?tier('bottle')>2&&z.g<2:tier('bowl')>2&&z.g<2)own(z.k,e.x,e.y,z.k==='burn'?24:30,z.k==='burn'?2.2:3,z.dm*.8,z.g+1)};
// 추노꾼의 패랭이: those driven together are tied together, and each that falls drags at the rest
const tieUp=(L,x,y)=>{let n=0;for(const e of L)if(!e.dead&&(!e.k.big||tier('chain')>2)){e.bo=T+4;n++}if(n){BO={x,y};SND.play('whip');fxs(2,x,y,0,96,96*KD,.4,VIO,.9)}},tug=e=>{if(TG.length<40)TG.push(e.x,e.y)},CHN=8;
function mine(dt){live(GT,g=>{g.t+=dt;if(g.t<0)return true;const v=330*dt;g.x+=Math.cos(g.a)*v;g.y+=Math.sin(g.a)*v*KD;g.w+=dt*14;let n=0;for(const e of E)if(!e.dead&&e.sp<=.2&&!g.set.has(e)&&dist(g.x,g.y,e.x,e.y)<27+e.k.r){g.set.add(e);if(hurt(e,g.dm,g.a+rr(-.4,.4),150,{pw:1.4,stun:.25}))n++}if(n){SND.play('hit',n);fxs(1,g.x,g.y-15,g.a,44,31,.2,CY,1,[2.4,g.i&1?1:-1,.5,.8])}smash(g.x,g.y,18);if(R()<dt*30)part(g.x+rr(-6,6),g.y,rr(2,34),0,0,rr(20,50),.5,CY,.2,1,-20);return g.t<1.05});
 live(FZ,z=>{z.t+=dt;if(z.t<0)return true;const bu=z.k==='burn';if(R()<dt*(bu?16:7))part(z.x+rr(-z.r,z.r)*.7,z.y+rr(-z.r,z.r)*.4,rr(0,4),rr(-4,4),0,rr(bu?26:12,bu?62:30),rr(.25,.55),bu?R()<.7?CY:[.7,1,.8]:CY,.1,rr(1,2),-20);
  if((z.tk-=dt)<=0&&z.t<z.d-.15){z.tk=.3;for(const e of E)if(!e.dead&&e.sp<=.2&&dist(z.x,z.y,e.x,e.y)<z.r+e.k.r*.6)hurt(e,z.dm,rr(0,TAU),0,{fl:1,pz:z})}return z.t<z.d});
 for(let i=0;i<3&&TG.length;i++){const x=TG.shift(),y=TG.shift();let n=0;for(const e of E)if(!e.dead&&e.bo>T){hurt(e,CHN*(tier('chain')>1?1.6:1)*sm('pull'),ang(e.x,e.y,x,y),0,{bo:1,fl:1});n++}if(n&&S.length<130)fxs(2,x,y,0,40,40*KD,.25,VIO,.8)}}
const mineGround=vis=>{let n=0;for(const z of FZ){if(z.t<0||!vis(z.x,z.y,80))continue;const q=Math.min(1,z.t*5)*cl((z.d-z.t)*2.4,0,1),bu=z.k==='burn';if(bu){GFX.gfx(3,z.x,z.y,0,z.r*1.4,z.r*.95,0,0,.05*q,.30*q,.24*q,1);GFX.gfx(11,z.x,z.y,0,z.r*1.06*q,z.r*1.06*KD*q,0,z.sd,.12,.64,.53,Math.min(1,q*1.6)*.85,1,1)}else{GFX.gfx(3,z.x,z.y,0,z.r*1.3,z.r*.86,0,0,.04*q,.20*q,.17*q,1);GFX.gfx(11,z.x,z.y,0,z.r*1.06*q,z.r*1.06*KD*q,0,z.sd,.14,.72,.60,Math.min(1,q*1.6),.3)}if(n++<6)bu?GFX.light(z.x,z.y+6,16,76,.08,.40,.34):GFX.light(z.x,z.y+6,12,66,.07,.30,.26)}};
const mineAbove=vis=>{for(const g of GT)if(g.t>=0&&vis(g.x,g.y,60)){const k=Math.min(1,g.t*7)*cl((1.05-g.t)*5,0,1);GFX.spr(SPR.v_walk[dirOf(g.a)][(g.w|0)%SPR.v_walk[0].length],g.x,g.y,0,0,0,(1-k)*.9+.04,0,999,1.12,10);if(g.i%2)GFX.light(g.x,g.y+12,26,80,.10*k,.42*k,.36*k)}
 // the cord runs from one to the next
 let p=null,n=0;for(const e of E)if(!e.dead&&e.bo>T&&n<40){if(p&&dist(p.x,p.y,e.x,e.y)<170){const x=(p.x+e.x)/2,y=(p.y+e.y)/2-14,dx=e.x-p.x,dy=e.y-p.y,l=Math.hypot(dx,dy);if(l>4)GFX.fx(5,x,y,Math.atan2(dy,dx),l/2+3,1.5,0,0,...VIO,1.2)}p=e;n++}};

// ---- drawn under everything that stands
const poolsDraw=vis=>{for(const z of PZ){if(!vis(z.x,z.y,50))continue;const q=Math.min(1,z.t*5)*cl((z.d-z.t)*2.4,0,1),po=z.k!=='burn';if(po){GFX.gfx(3,z.x,z.y,0,z.r*1.35,z.r*.9,0,0,.07*q,.20*q,.04*q,1);GFX.gfx(11,z.x,z.y,0,z.r*1.08*q,z.r*1.08*KD*q,0,z.sd,.20,.62,.11,Math.min(1,q*1.6),0)}else{GFX.gfx(3,z.x,z.y,0,z.r*1.5,z.r,0,0,.50*q,.18*q,.03*q,1);GFX.gfx(11,z.x,z.y,0,z.r*1.08*q,z.r*1.08*KD*q,0,z.sd,1.05,.36,.08,Math.min(1,q*1.6),1)}}
 let n=0;for(const z of PZ)if(n<8&&vis(z.x,z.y,60)){n++;z.k==='burn'?GFX.light(z.x,z.y+6,16,82,.62,.25,.05):GFX.light(z.x,z.y+6,12,56,.10,.28,.06)}};
function ground(vis){poolsDraw(vis);
 for(const e of E){if(e.dead||!vis(e.x,e.y,320))continue;
  // the red line
  if(e.id==='u'&&e.st==='atk'&&e.t<AIM&&e.t>.05&&!(e.fr>0)){const b=e.ga,L=reachOf(e.x,e.y,b,330),x=e.x+Math.cos(b)*26,y=e.y+Math.sin(b)*26*KD-15,l=L-26,s=Math.atan2(Math.sin(b)*KD,Math.cos(b)),lk=e.t>LOCK,f=lk?(e.t*30|0)%2?1:.5:.42*Math.min(1,e.t*3),ex=Math.cos(b)*l,ey=Math.sin(b)*l*KD,ln=Math.hypot(ex,ey);if(l>10)for(let i=0;i<4;i++){const u=(i+.5)/4;GFX.fx(5,x+ex*u,y+ey*u,s,ln/6.4,lk?1.9:1.3,0,0,1.5*f,.16*f,.10*f,1)}}
  if(e.id==='r'&&e.st==='atk'){const u=Math.min(1,e.t/1.8);for(let i=0;i<9;i++){const v=(i/9+T*.7)%1;if(v>u)continue;const x=e.x+(H.x-e.x)*v,y=e.y+(H.y-e.y)*v-24-Math.sin(v*Math.PI)*26;GFX.fx(0,x-1,y,0,1.4,2.2,0,0,1.3,.20,.12,.7)}}}}
const cord=(x0,y0,z0,x1,y1,z1,c,sag=9)=>{const n=Math.min(170,Math.max(2,Math.hypot(x1-x0,y1-y0-z1+z0)/1.35|0));for(let i=0;i<=n;i++){const u=i/n,x=x0+(x1-x0)*u,y=y0+(y1-y0)*u-(z0+(z1-z0)*u-Math.sin(u*Math.PI)*sag);GFX.fx(0,x,y+1.4,0,1,1,0,0,.03,.02,.03,1);GFX.fx(0,x,y,0,1,1,0,0,...c,1)}},RCD=[1.05,.17,.12],RPE=[.95,.76,.42];
// drawn over them
function above(vis){for(const e of E){if(e.dead||!vis(e.x,e.y,80))continue;if(e.sf>0)GFX.fx(3,e.x+Math.cos(e.a)*12,e.y+Math.sin(e.a)*8-17,0,22,26,0,0,.8*e.sf,.5*e.sf,.16*e.sf,1);
  if(e.hk){const h=e.hk;cord(e.x+Math.cos(e.a)*16,e.y+Math.sin(e.a)*10,30,h.x,h.y,16,RPE,h.on===1?0:6);GFX.spr(SPR.p_hook,h.x,h.y,10,e.ga+Math.PI/2)}
  if(e.gg)for(const s of e.gg){const u=(e.t-s.t)/.17,w=e.t-s.t;if(w<-.55||u>1.8)continue;const v=cl(u,0,1),X=e.gc[0]+Math.cos(s.b)*(1-2*v)*132,Y=e.gc[1]+Math.sin(s.b)*(1-2*v)*132*KD,dd=dirOf(s.b+Math.PI);GFX.spr(SPR.me_x[dd][u<0?1:u<1?2:3],X,Y,0,0,0,u>1?(u-1)/.8:Math.max(0,-w-.25)*3,0,999,.86,9)}}
 for(const o of FX_)GFX.spr(SPR.p_bench,o.x,o.y+8,2+Math.abs(Math.sin(o.t*22))*4);
 for(const e of E)if(e.id==='K'&&e.pt==='kick'&&e.st==='cast'&&e.t<.82)GFX.spr(SPR.p_bench,e.x+Math.cos(e.ga)*30,e.y+Math.sin(e.ga)*18+8,0,0,0,Math.max(0,1-e.t*5));
 if(H.tie){const e=H.tie.e;cord(e.x+Math.cos(e.a)*14,e.y+Math.sin(e.a)*9,26,H.x,H.y,11,RCD,3);GFX.spr(SPR.p_tie,H.x,H.y+6,1)}
 for(const s of RP){const u=s.t<.12?s.t/.12:1-(s.t-.12)/.22;cord(s.e.x,s.e.y,26,s.e.x+(s.x-s.e.x)*u,s.e.y+(s.y-s.e.y)*u,8,RCD,3)}
 for(const s of SH){const u=s.t/.95,e=s.e,f=SPR[s.s];if(f)GFX.spr(f,e.x,e.y+1,(e.k.big?e.id==='X'?104:86:50)+Math.min(1,s.t*9)*8+(e.jz||0),0,0,u>.8?(u-.8)*5:0,0,999,s.t<.07?1.3:1)}
 if(H.mk&&H.st!=='dead')GFX.spr(SPR.p_mark,H.x,H.y+1,Math.sin(T*3)*2+(sham()?14:0),0,0,H.mk.t<1?1-H.mk.t:0);
 // light where the palanquin stands
 if(LV&&LV.look.water)for(let i=0;i<2;i++)if(R()<.2){const x=cam.x+R()*GFX.vw,y=cam.y+R()*GFX.vh;if(!DGN.at(LV,x,y)&&!DGN.at(LV,x,y-20))part(x,y,0,0,0,0,rr(.2,.5),[.8,.95,1.2],.3,rr(.7,1.3),0)}}
// true when nothing else of it should be drawn: they come over the fence
function hideDraw(e){if(e.sp>0&&!e.k.big&&e.jf){const u=1-e.sp,x=e.jf[0]+(e.x-e.jf[0])*u,y=e.jf[1]+(e.y-e.jf[1])*u;GFX.spr(SPR[e.k.w][dirOf(e.a)][1],x,y,Math.sin(u*Math.PI)*44);if(e.sp<.05&&!e.ld){e.ld=1;puff(e.x,e.y,3)}return true}return false}
function mood(e){if(e.ro>0&&e.sp<=0&&!(e.fr>0)&&!e.k.big)GFX.gfx(2,e.x,e.y,0,13,13*KD,.45,0,1,.34,.12,.55);if(e.dz>0&&e.st==='hit')for(let i=0;i<3;i++){const b=T*5+i*TAU/3;GFX.fx(5,e.x+Math.cos(b)*13,e.y-(e.id==='X'?92:e.k.big?72:40)+Math.sin(b)*4,T*3+i,5,1.6,0,0,1.6,1.3,.5,1)}}
const AI={p:small(constable),h:small(shieldman),u:small(gunner),r:small(clerk),K:jailer,D:marshal,X:headsman};for(const k in AI)KINDS[k].ai=AI[k];for(const x of NAMED)KINDS['n_'+x.q].ai=named3;for(const k in KINDS)KINDS[k].fr=frame_;
return{load,ready,KINDS,NAMED,WAVE,pack,guardYard,step,wipe,born,edge,arrive,panic,scatter,guard,fell,hush,pool,ground,above,hideDraw,mood,callHats,hats,own,brew,spill,spread,tieUp,tug,mine,mineGround,mineAbove,rods,alarm,shove,pools,poolsDraw,get world(){return{SH,FX_,PZ,RP,GT,FZ,TG,BO,w:{...W}}},set world(v){({SH,FX_,PZ,RP,GT,FZ,TG,BO}=v);Object.assign(W,v.w)},get PZ(){return PZ},get W(){return W}}})();
// ---- 궁궐, the palace where time stands still. Nobody may die here: whoever is struck down lies there while a red ring fills, and gets up again with half of what he had.
// Only a finishing blow lets the soul go: the headsman's third cut or his 목치기, a tiger's teeth, a charm that bursts. Its art (art-court.js) is a sheet of its own
const COURT=(()=>{
const{mark,go,rock,cast,landing,aimLeap,leapTo,stalk,ahead}=FOE;let wait=null;
const load=()=>wait=wait||(async()=>{if(typeof ARTC==='undefined')await new Promise((ok,no)=>{const e=document.createElement('script');e.src='art-court.js';e.onload=ok;e.onerror=()=>{e.remove();no(Error('no art-court'))};document.head.append(e)});
 await GFX.sheetE(ARTC);const S=ARTC.s;for(const k in S){if(k.startsWith('p_'))S[k].b=4;else for(const d of S[k])for(const f of d)f.b=4;SPR[k]=S[k]}SPR.p_ysed=SPR.cy_w[6][0];SPR.p_sang_x=SPR.p_soban_x;for(const k of['spr','nrm','gnd','gnn','gnd2','gnn2'])ARTC[k]=''})().catch(e=>{wait=null;throw e});
const ready=()=>GFX.hasE;
// ---- who is kept here. un 1: gets up again. dry: twenty years dead, there is no blood in them. px: which pictures
const M={sou:2,m:1,dry:1,un:1};
const KINDS={
 a:{...M,px:'cm',n:'궁녀 송장',hp:24,sp:66,r:8,dmg:6,reach:36,w:'cm_w',a:'cm_a',wf:8,at:[.30,.12,.20,.40]},
 e:{...M,px:'ce',n:'내관 송장',hp:26,sp:50,r:8,dmg:10,reach:250,w:'ce_w',a:'ce_a',wf:8,at:[.32,.32,.16,.60]},
 j:{...M,px:'cs',n:'상궁 송장',hp:44,sp:46,r:9,dmg:7,reach:230,w:'cs_w',a:'cs_a',wf:7,at:[.2,.2,.2,.2],sou:3},
 i:{...M,px:'cg',n:'금군 송장',hp:54,sp:52,r:10,dmg:14,reach:100,w:'cg_w',a:'cg_a',wf:8,at:[.30,.32,.16,.52],m:1.8,sou:3},
 l:{...M,px:'cb',n:'가마꾼',hp:135,sp:62,r:9,dmg:0,reach:30,w:'cb_w',a:'cb_w',wf:9,at:[.3,.3,.3,.3],m:4,sou:3},
 U:{...M,px:'cu',n:'별운검 송장',hp:640,sp:60,r:16,dmg:19,reach:76,w:'cu_w',a:'cu_a',wf:8,at:[.24,.2,.12,.4],m:12,sou:10,big:1},
 G:{...M,un:2,px:'cy',n:'검은 가마',hp:1050,sp:70,r:29,dmg:22,reach:90,w:'cy_w',a:'cy_w',wf:6,at:[.3,.3,.14,.4],m:30,sou:16,big:1},
 R:{...M,un:2,px:'ck',n:'늙지 않는 임금',hp:2350,sp:50,r:24,dmg:24,reach:110,w:'ck_w',a:'ck_a',wf:6,at:[.3,.3,.14,.4],m:40,sou:20,big:1}};
// the named three: found nowhere else
const NAMED=[
 {q:'seja',n:'뒤주 속 세자',s:'늙지 않는 임금에게는 세자가 필요 없었다',S:'ch',hp:1000,sp:54,c:[.40,.58,1.35]},
 {q:'pansu',n:'눈먼 판수',s:'만까지 센 사람. 소리 나는 쪽을 친다',S:'cp',hp:940,sp:52,c:[1.3,.34,.20]},
 {q:'suksu',n:'수라간 대숙수',s:'넋으로 상을 차린다. 먹기 전에 상을 엎어라',S:'cq',hp:1120,sp:50,c:[.34,1.05,.92]}];
for(const x of NAMED)KINDS['n_'+x.q]={...M,px:x.S,w:x.S+'_w',a:x.S+'_a',c:x.S+'_x',wf:x.q==='seja'?6:8,n:x.n,hp:x.hp,sp:x.sp,r:x.q==='seja'?18:14,dmg:16,m:10,sou:12,big:1,nm:x,reach:60,at:[.2,.25,.1,.25]};
const WAVE={fight:f=>[f===1?44:32+f*3,28+f*4],lock:f=>[26+f*3,28+f*3,30+f*4],elite:f=>[20+f*3,22+f*3],exit:f=>[18+f*3,16+f*3],boss:()=>[12],chest:f=>[28+f*4]};
// They come by the household: maids in a crowd, the guard, and a court lady with those she keeps on their feet
const HOUSE=[[.60,.32,.08],[.46,.34,.20],[.40,.34,.26],[.70,.20,.10]];
function house(q,f){let x=R();const S=HOUSE[f],k=x<S[0]?0:x<S[0]+S[1]?1:2,L=k===0?[...'aaaaaa',...'aaaaa'.slice(0,R()*6|0),...(R()<.55?'e':'')]:k===1?[...'iii',...(R()<.5?'i':''),...'aaa',...(R()<.6?'e':'')]:[...'jia',...'aaaaa',...(R()<.5?'e':'')];return L.slice(0,q)}

// ---- small things
const face_=(e,a,dt,k=8)=>{e.a+=wrap(a-e.a)*Math.min(1,dt*k)},turn=(e,a,dt,v)=>{const q=wrap(a-e.a);e.a+=Math.max(-v*dt,Math.min(v*dt,q))},pick=L=>pickOf(L);
// DN those who lie there, TH red threads, LN lanterns in the air, HN hands out of the floor, HA halves of a hall that will burn, TB laid tables, CL a cleaver in flight, SH words, PT petals
let DN=[],TH=[],LN=[],HN=[],HA=[],TB=[],CL=[],SH=[],PT=[];const W={grab:0,lamp:0,sew:0,told:0,rk:0};
const wipe=()=>{DN=[];TH=[];LN=[];HN=[];HA=[];TB=[];CL=[];SH=[];PT=[];W.grab=W.lamp=W.sew=W.rk=0;ACT=null;if(H)H.gr=H.hide=0,H.nz=null};
const shout=(e,s)=>{SH=SH.filter(q=>q.e!==e);SH.push({e,s:'p_c'+s,t:0})},ired=(e,c)=>{e.p2=1;e.cool=Math.min(e.cool,.3);SND.play('roar');for(let i=0;i<2;i++)later(i*.14,()=>fxs(2,e.x,e.y,0,100+i*50,(100+i*50)*KD,.6,c,.85));shake(8)};
const line_=(x,y,b,n,st,r,d,s=.04)=>{for(let i=1;i<=n;i++)mark(x+Math.cos(b)*i*st,y+Math.sin(b)*i*st*KD,r,0,d+i*s,0)},fan=(x,y,a,w,r,d,dm)=>HZ.push({x,y,r,t:0,d,dmg:dm,fw:w,fa:a}),giddy=(e,t)=>{e.st='hit';e.t=e.dz=t;e.jz=0;e.gx=undefined;e.cool=.5;e.pt=''};
const smear=(e,dt,tn=9)=>{if((e.af=(e.af||0)-dt)>0)return;e.af=.045;AF.push({f:efr(e),x:e.x,y:e.y,z:e.jz||0,t:0,tn})};
const rise_=(x,y,n,c=GHO)=>{for(let i=0;i<n;i++)S.push({k:4,x:x+rr(-5,5),y:y-rr(8,20),rot:-Math.PI/2+rr(-.3,.3),sx:12,sy:7,life:rr(.55,.85),t:0,c,a:.9,p:[0,0,0,0],sd:R()*9,v:rr(60,120)})};
const flower=(x,y,n)=>{for(let i=0;i<n;i++)part(x+rr(-16,16),y+rr(-9,9),rr(4,34),rr(-34,34),rr(-20,20),rr(-4,34),rr(.6,1.2),R()<.5?[.95,.36,.50]:[1.05,.62,.72],1,rr(1.2,2),40)};
// held by the sleeves: he can hardly walk until he rolls, or it lets go
const hold_=t=>{H.gr=Math.max(H.gr||0,t);SND.play('cloth')};
// where he last made a noise
const heard=()=>H.nz&&T-H.nz.t<9?[H.nz.x,H.nz.y]:[H.x,H.y];

// ---- the rule
const ends=o=>!!(o&&(o.fin||o.nk||o.end)),HINT={mang:'3번째 베기나 목치기로 끝낸다',hunt:'범이 물면 끝난다',sham:'부적이 터지거나, 넋을 붙잡으면 끝난다',amh:'방망이나 역마로 치면 끝난다'};
// called when someone has nothing left. True: he does not die, he only lies down
function fall(e,a,o){const k=e.k;if(e.id==='R')return kneel(e);if(k.un!==1||e.done||ends(o)||!LV||sham()&&SHAM.takes(e)||eosa()&&EOSA.holds(e))return false;if((e.up_||0)>2)return false;
 e.dead=true;e.low=1;e.up=0;e.lh=e.lz>0?aloft(e):0;e.lz=e.lv=e.wz=0;e.hk=null;e.wd=e.il=null;e.mad=e.fz=0;e.jz=0;e.st='walk';e.pt='';e.fl=1;const x=e.x+Math.cos(a)*7,y=e.y+Math.sin(a)*4;if(DGN.ok(LV,x,y,8)){e.x=x;e.y=y}if(!DGN.at(LV,e.x,e.y))[e.x,e.y]=DGN.nearest(LV,e.x,e.y);
 DN.push({e,x:e.x,y:e.y,z:e.lh,t:0,D:k.big?[8,7,6][dens]:e.gm?5.5:[4,3.2,2.7][dens],rm:e.rm});SND.play('fall');if(R()<.6)puff(e.x,e.y,3);for(let i=0;i<4;i++)part(e.x,e.y,rr(4,22),rr(-60,60),rr(-36,36),rr(20,90),rr(.3,.6),DRY,1,1.5);
 if(k.big){shake(10);slow=.5;SND.play('thud');fxs(2,e.x,e.y,0,90,90*KD,.4,RED,.8);if(k.nm||!e.pr||!e.pr.low)say(`${jo(k.n,'이','가')} 쓰러졌다`,HINT[SAVE.hero]);if(G.boss===e)G.boss=E.find(q=>q!==e&&!q.dead&&q.k.big)||null}
 else if(!W.told&&!(SAVE.tut.includes('fin')&&G.floor)){W.told=1;if(!SAVE.tut.includes('fin'))SAVE.tut.push('fin');say('아직 죽지 않았다',HINT[SAVE.hero])}
 return true}
const drop_=b=>{const i=DN.indexOf(b);if(i>=0)DN.splice(i,1)};
// up again, with half
function stand(b,q=.5){drop_(b);const e=b.e;e.up_=(e.up_||0)+1;e.dead=false;e.low=0;e.mx=Math.max(1,e.mx*(e.k.big?.35:q));e.hp=e.mx;e.x=e.lx=b.x;e.y=e.ly=b.y;e.ris=e.ris0=.46;e.st='hit';e.t=.46;e.sp=0;e.vx=e.vy=0;e.hs=0;e.fl=.7;e.cool=rr(.3,.9);e.tg=null;E.push(e);if(e.k.big)G.boss=e;SND.play('bone');for(let i=0;i<5;i++)part(e.x+rr(-8,8),e.y,rr(2,20),0,0,rr(30,80),.5,RED,.2,1.4,-20);if(e.k.big){fxs(2,e.x,e.y,0,110,110*KD,.5,RED,.9);shake(8);SND.play('roar');say(`${jo(e.k.n,'이','가')} 다시 일어난다`)}}
// the soul goes
function close_(b,a,o){drop_(b);const e=b.e;e.dead=false;e.done=1;e.hp=0;kill(e,a===undefined?rr(0,TAU):a,{...o,fin:1})}
// a finishing blow over a piece of ground. Gives how many it let go
function reap(x,y,r,a,arc=9,o){if(!DN.length)return 0;let n=0;for(const b of[...DN]){const d=dist(x,y,b.x,b.y);if(d>r+b.e.k.r+5)continue;const q=ang(x,y,b.x,b.y);if(arc<6&&d>16&&Math.abs(wrap(q-a))>arc/2+.2)continue;close_(b,q,o);n++}if(n){tally('fin',n);SND.play('hit',Math.min(n,8))}return n}
// the nearest who lies there
const body=(x,y,r)=>{let b=null,m=r;for(const q of DN){const d=dist(x,y,q.x,q.y);if(d<m&&q.t>.12){m=d;b=q}}return b};
// how it looks when one of them is let go
function leave(e,a){const f=efr(e),B=e.k.big;if(e.id==='R')HZ.length=EP.length=HN.length=HA.length=LN.length=0;dust(f,e.x,e.y,0,B?170:DU.length>900?18:52,{to:CY,up:1.35,life:1.25});if(S.length<170)for(let i=0;i<(B?6:1);i++)S.push({k:4,x:e.x+rr(-4,4)*(B?5:1),y:e.y-14,rot:-Math.PI/2+rr(-.22,.22),sx:B?26:21,sy:B?14:11,life:rr(.75,1),t:0,c:GHO,a:1.1,p:[0,0,0,0],sd:R()*9,v:rr(54,92)});if(B||R()<.35)flower(e.x,e.y,B?26:3);if(e.id==='G')for(const q of[...E])if(q.gm===e&&!q.dead)later(rr(.1,.6),()=>{if(!q.dead)kill(q,rr(0,TAU),{fin:1})});
 if(e.id==='G')for(const b of[...DN])if(b.e.gm===e)close_(b)}
// red threads: cut anywhere along them, they let go
function snip(x,y,r){if(!TH.length)return;for(const t of[...TH]){const s=t.s,vx=t.b.x-s.x,vy=(t.b.y-s.y)/KD,ll=vx*vx+vy*vy+1,u=cl(((x-s.x)*vx+(y-s.y)/KD*vy)/ll,.08,.95);if(Math.hypot(x-s.x-vx*u,(y-s.y)/KD-vy*u)>r+5)continue;TH.splice(TH.indexOf(t),1);tally('snip');SND.play('snip');const cx=s.x+vx*u,cy=s.y+vy*u*KD;for(let i=0;i<9;i++)part(cx+rr(-12,12),cy+rr(-6,6),rr(8,26),rr(-80,80),rr(-40,40),rr(20,90),.5,[1.5,.18,.14],.4,1.3);if(!TH.some(q=>q.s===s)&&!s.dead){s.st='hit';s.t=.9;s.cool=rr(4,6)}}}
// how much of a blow the black sedan feels: next to nothing while it is on their shoulders
const soft=e=>e.id==='G'&&!e.gd&&!e.alone?.30:e.id==='R'&&e.st==='cast'&&e.pt==='down'?.5:1;
// the master has gone: nobody keeps the rest here any longer. They lie down, and close their eyes
const release=r=>{const go_=b=>{b.D=99;later(rr(.25,1),()=>{if(DN.includes(b))close_(b)})};for(const b of DN)if(b.rm===r)go_(b);for(const e of E)if(e.rm===r&&!e.dead&&!e.k.big)later(rr(.05,.6),()=>{if(e.dead)return;e.up_=0;if(fall(e,rr(0,TAU),{}))go_(DN[DN.length-1]);else kill(e,rr(0,TAU),{fin:1})})};
// a table is broken before he could eat from it
const spilt=b=>{tally('sang');rise_(b.x,b.y-14,3);SND.play('soul');for(let i=0;i<9;i++)part(b.x+rr(-9,9),b.y,rr(10,22),rr(-80,80),rr(-46,46),rr(40,130),.6,[.62,.64,.60],1,rr(1,2))};
const lying=(r,big)=>{let n=0;for(const b of DN)if(b.rm===r&&(!big||b.e.lead))n++;return n};

// ---- the small ones. In a yard where nobody has come for twenty years they stand where they stood
const small=f=>(e,dt,d,a)=>{if(e.rm&&e.rm.calm)return;if(e.wk>0){e.wk-=dt;if(e.wk<e.tw){if(!e.sn){e.sn=1;e.a=a;fxs(5,e.x+Math.cos(a)*4,e.y-29,0,7,1.6,.22,[1.8,1.5,.7],1)}}return}f(e,dt,d,a)};
// 궁녀: arms out, sleeves that take hold and slow him
const grabs=()=>3+dens+(G.depth>>2);
function maid(e,dt,d,a){if(e.st==='atk'){const p=e.t;e.t+=dt;if(e.t<.30)face_(e,a,dt,9);if(e.t>.30&&e.t<.54&&d>17)go(e,e.a,175,dt);if(p<.46&&e.t>=.46&&d<e.k.reach+9&&Math.abs(wrap(a-e.a))<1.25){const h=H.hp;hitHero(e.k.dmg,a);if(H.hp<h&&!e.tg)hold_(.85)}if(e.t>1.02){e.st='walk';e.cool=rr(.8,1.9)}return}
 if(e.see&&d<74&&e.cool<=0&&H.st!=='dead'){if(W.grab<grabs()){W.grab++;e.st='atk';e.t=0;e.a=a;return}e.cool=.15}
 if(e.see&&d<e.k.reach+6&&e.cool>.1){face_(e,a,dt,6);e.w+=dt*3;return}const v=e.sv;if(d>150)e.sv*=1.3;walk(e,dt,d,a);e.sv=v}
// 내관: throws the lantern he lights the way with; the oil burns where it breaks
const lamps=()=>1+dens+(G.depth>>3);
function eunuch(e,dt,d,a){const k=e.k;if(e.st==='atk'){const p=e.t;e.t+=dt;if(e.t<.55)face_(e,a,dt,7);if(p<.62&&e.t>=.62){SND.play('swing',0);const q=R()<.45?ahead(46):[H.x,H.y];if(e.tg){q[0]=e.tg.x;q[1]=e.tg.y}LN.push({x0:e.x+Math.cos(e.a)*12,y0:e.y+Math.sin(e.a)*8,x1:q[0],y1:q[1],t:0,D:.80,g:!!e.tg});mark(q[0],q[1],33,0,.80,k.dmg,{cb:h=>flare(h.x,h.y)})}if(e.t>1.5){e.st='walk';e.cool=rr(2.2,4)}return}
 if(!e.see)return walk(e,dt,d,a);if(e.cool<=0&&d<k.reach&&d>46&&W.lamp<lamps()&&H.st!=='dead'){W.lamp++;e.st='atk';e.t=0;e.a=a;return}
 const v=k.sp*e.sv,b=d<116?a+Math.PI+e.sd*.5:d>214?a:a+e.sd*1.57,s=d<116?v*.7:d>214?v:v*.4;if(!go(e,b,s,dt)&&!go(e,b+e.sd,s,dt))e.sd*=-1;face_(e,d<90?b:a,dt,6);e.w+=dt*k.wf*(s/v)}
const flare=(x,y)=>{SND.play('smash',0);SND.play('flame');MEN.pool('burn',x,y,31,[2.2,2.8,3.4][dens]);fxs(3,x,y-8,0,44,34,.2,EMB,1);for(let i=0;i<10;i++)part(x,y,rr(4,14),rr(-120,120),rr(-70,70),rr(40,130),rr(.3,.6),i&1?EMB:[.45,.12,.10],.2,rr(1.4,2.4),40)};
// 상궁: sews the fallen back on their feet. Her threads can be cut
function lady(e,dt,d,a){const k=e.k;if(e.st==='atk'){e.t+=dt;if(e.pt==='sew'){const n=TH.reduce((q,t)=>q+(t.s===e?1:0),0);if(e.t>.34&&!e.n){e.n=1;SND.play('thread');for(const b of DN.filter(b=>b.rm===e.rm&&!b.e.k.big&&dist(e.x,e.y,b.x,b.y)<250).sort((p,q)=>dist(e.x,e.y,p.x,p.y)-dist(e.x,e.y,q.x,q.y)).slice(0,3))TH.push({s:e,b,t:0})}
   if(e.n&&e.t>.5&&!n){e.st='walk';e.cool=rr(3,5);return}if(e.t>1.75){for(const t of[...TH])if(t.s===e){TH.splice(TH.indexOf(t),1);if(DN.includes(t.b)){stand(t.b,.7);tally('sewn')}}SND.play('ready');e.st='walk';e.cool=rr(5,7.5)}return}
  // nobody to sew: she throws the thread at him
  const p=e.t-dt;if(e.t<.5){face_(e,a,dt,8);e.ga=e.a}if(p<.5&&e.t>=.5)line_(e.x,e.y,e.ga,5,38,14,.20,.01);if(p<.74&&e.t>=.74){SND.play('whip');e.hl_=T+.22;const u=Math.cos(e.ga)*(H.x-e.x)+Math.sin(e.ga)*(H.y-e.y)/KD,v=Math.abs(-Math.sin(e.ga)*(H.x-e.x)+Math.cos(e.ga)*(H.y-e.y)/KD);if(u>0&&u<205&&v<16&&!e.tg){const h=H.hp;hitHero(k.dmg,e.ga);if(H.hp<h)hold_(1.1)}}if(e.t>1.3){e.st='walk';e.cool=rr(2.4,4)}return}
 if(!e.see)return walk(e,dt,d,a);if(e.cool<=0&&H.st!=='dead'){const L=DN.some(b=>b.rm===e.rm&&!b.e.k.big&&!TH.some(t=>t.b===b)&&dist(e.x,e.y,b.x,b.y)<230);if(L&&W.sew<2+(dens>1?1:0)){W.sew++;e.st='atk';e.pt='sew';e.t=0;e.n=0;e.a=a;return}if(!L&&d<195&&d>50&&R()<dt*1.4){e.st='atk';e.pt='lash';e.t=0;e.a=a;return}}
 const v=k.sp*e.sv,b=d<150?a+Math.PI+e.sd*.4:d>250?a:a+e.sd*1.57,s=d<150?v*.75:d>250?v:v*.35;if(!go(e,b,s,dt)&&!go(e,b+e.sd,s,dt))e.sd*=-1;face_(e,d<96?b:a,dt,5);e.w+=dt*k.wf*(s/v)}
// 금군: a long glaive, straight out
function guard_(e,dt,d,a){const k=e.k;if(e.st==='atk'){const p=e.t;e.t+=dt;if(e.t<.40){face_(e,a,dt,8);e.ga=e.a}if(p<.36&&e.t>=.36)line_(e.x,e.y,e.ga,3,34,16,.22,.015);if(e.t>.56&&e.t<.68)go(e,e.ga,230,dt);if(p<.62&&e.t>=.62){SND.play('swing',1);fxs(6,e.x+Math.cos(e.ga)*58,e.y+Math.sin(e.ga)*58*KD-15,Math.atan2(Math.sin(e.ga)*KD,Math.cos(e.ga)),52,6,.20,PALE,.9,[1,0,0,0]);const u=Math.cos(e.ga)*(H.x-e.x)+Math.sin(e.ga)*(H.y-e.y)/KD,v=Math.abs(-Math.sin(e.ga)*(H.x-e.x)+Math.cos(e.ga)*(H.y-e.y)/KD);if(e.tg?d<k.reach+8:u>-6&&u<k.reach+8&&v<17)hitHero(k.dmg,e.ga)}if(e.t>1.36){e.st='walk';e.cool=rr(1,2.2)}return}
 if(e.see&&e.cool<=0&&d<k.reach-4&&H.st!=='dead'){e.st='atk';e.t=0;e.a=e.ga=a;return}if(e.see&&d<72&&e.cool>.2){const v=k.sp*e.sv*.7;if(!go(e,a+Math.PI+e.sd*.8,v,dt))e.sd*=-1;face_(e,a,dt,7);e.w+=dt*6;return}walk(e,dt,d,a)}

// ---- 검은 가마 and the four who carry it
const SLOT_=[[34,-15],[34,15],[-34,-15],[-34,15]],slotOf=(g,i)=>{const[u,v]=SLOT_[i],c=Math.cos(g.a),s=Math.sin(g.a);return[g.x+c*u-s*v,g.y+(s*u+c*v)*KD]};
const born=e=>{if(e.id==='e')e.cool=rr(1,3);if(e.id==='j')e.cool=rr(1.5,3.5);if(e.id==='R'){e.lf=G.ch==='send'?0:3;e.m0=e.mx;if(G.ch==='send')e.mx=e.hp=e.m0*1.9}
 if(e.id==='G')for(let i=0;i<4;i++){const p=slotOf(e,i),q=spawn('l',p[0],p[1],e.rm);q.gm=e;q.i=i;q.sp=e.sp;q.a=e.a}};
const hands_=g=>{let n=0;for(const e of E)if(e.gm===g&&!e.dead&&e.up)n++;return n},left_=g=>E.some(e=>e.gm===g&&!e.dead)||DN.some(b=>b.e.gm===g);
function porter(e,dt,d,a){const g=e.gm;if(!g||g.dead){if(!e.dead)later(.1,()=>{if(!e.dead)kill(e,rr(0,TAU),{fin:1})});return}const[x,y]=slotOf(g,e.i),q=dist(e.x,e.y,x,y);
 if(e.up&&!g.gd){e.x=e.lx=x;e.y=e.ly=y;e.vx=e.vy=0;e.a=g.a;e.w+=dt*(g.mv_||0);return}
 e.up=0;if(q>7){const v=Math.max(150,k_sp(e));e.x+=(x-e.x)/q*v*dt;e.y+=(y-e.y)/q*v*dt;if(!DGN.at(LV,e.x,e.y)){e.x=x;e.y=y}e.a=ang(e.x,e.y,x,y);e.w+=dt*12;e.md=99}else{e.up=1;e.a=g.a;SND.play('thud')}}
const k_sp=e=>e.k.sp*e.sv;
function sedan(e,dt,d,a){const k=e.k,hot=e.hp<e.mx*.5;if(e.st==='atk')e.st='walk';const n=hands_(e);
 if(hot&&!e.p2){ired(e,RED);for(let i=0;i<5;i++)shoot('head',e.x,e.y,i/5*TAU,74,9,3.2)}
 // all four are down: it comes to the ground, and then whoever has nothing left to carry it with crawls
 if(!e.alone&&!e.gd&&!n&&e.t0_>1){e.gd=1;e.gt=0;e.jz=0;e.gx=undefined;e.st='walk';e.pt='';SND.play('slam');shake(13);puff(e.x,e.y,16);fxs(2,e.x,e.y,0,120,120*KD,.5,CY,.9);if(LV)smash(e.x,e.y,60);if(!G.gdt){G.gdt=1;say('가마가 내려앉았다','지금 베어라')}tally('sedan')}
 e.t0_=(e.t0_||0)+dt;
 if(e.gd){e.gt+=dt;e.mv_=0;if(!left_(e)){if(e.gt>3.4){e.gd=0;e.alone=1;e.hnd=1;SND.play('bone');SND.play('roar');say('가마 안에서 손이 나온다');shake(8)}}else if(n>1||n&&e.gt>4){e.gd=0;e.cool=.7;SND.play('ready')}else if(R()<dt*4)part(e.x+rr(-20,20),e.y,rr(20,50),0,0,rr(10,40),.5,CY,.2,1.4,-10);return}
 if(e.st==='cast'){const p=e.t;e.t+=dt;const on=t=>p<t&&e.t>=t;
  // straight at him with all the weight of it
  if(e.pt==='run'){const m=hot?2:1,D=1.75;for(let i=0;i<m;i++){const t=i*D;if(e.t>=t&&e.t<t+.62){face_(e,a,dt,i?9:5);e.ga=e.a;e.n=0;e.mv_=16}if(on(t+.64)){line_(e.x,e.y,e.ga,9,46,30,.24,.03);SND.play('drum')}if(on(t+.96))SND.play('dash');if(e.t>t+.96&&e.t<t+1.58&&!e.n){e.a=e.ga;e.mv_=26;if(!go(e,e.ga,(hot?640:560)*(.55+n*.12),dt)){e.n=1;SND.play('slam');shake(11);puff(e.x,e.y,10);return giddy(e,1.5)}if(R()<.7)puff(e.x,e.y,2);smash(e.x,e.y,40);if(d<46)hitHero(22,e.ga)}}}
  // round and round, the poles out
  if(e.pt==='turn'){if(on(.05)){mark(e.x,e.y,98,0,.62,0);SND.play('ready')}if(e.t>.62&&e.t<2.6){e.a+=dt*(hot?9.5:7.6);e.mv_=22;go(e,a,d>24?125:0,dt)||go(e,a+.9,125,dt)||go(e,a-.9,125,dt);if(d<92)hitHero(15,a);smash(e.x,e.y,80);if((e.wt=(e.wt||0)-dt)<=0){e.wt=.2;SND.play('spin');fxs(1,e.x,e.y-14,e.a,98,64,.26,RED,.8,[4.4,1,.35,.6])}}}
  // the blind stirs: souls, or hands along the floor
  if(e.pt==='sigh'){e.mv_=0;face_(e,a,dt,3);for(let i=0;i<(hot?3:2);i++)if(on(.5+i*.4)){SND.play('call');for(let j=-1;j<2;j++)shoot('head',e.x+Math.cos(e.a)*20,e.y+Math.sin(e.a)*12,a+j*.75,76,9,3.4)}}
  if(e.pt==='grope'){e.mv_=0;if(e.t<.5)face_(e,a,dt,7);if(on(.52))for(const s of hot?[-.7,-.35,0,.35,.7]:[-.4,0,.4])for(let i=1;i<9;i++)hand(e.x+Math.cos(e.a+s)*(22+i*34),e.y+Math.sin(e.a+s)*(22+i*34)*KD,.32+i*.075,1.5)}
  // up on all their arms, and down on him
  if(e.pt==='drop'){const m=hot?2:1,D=1.28;for(let i=0;i<m;i++){const t=i*D;if(on(t+.02)){const q=landing(e,i?ahead(46):[H.x,H.y]);mark(q[0],q[1],78,0,1.02,26);aimLeap(e,q[0],q[1],ang(e.x,e.y,q[0],q[1]))}if(e.t>=t&&e.t<t+D&&leapTo(e,t+.46,t+1.02,96)){puff(e.x,e.y,14);if(hot)ring(e.x,e.y,12,rr(0,1),104)}}}
  if(e.t>e.pd){e.st='walk';e.jz=0;e.mv_=0;e.cool=hot?rr(.4,.8):rr(.8,1.4)}return}
 const sp=e.alone?.8:.55+.14*n,s0=k.sp;stalkAs(e,dt,d,a,(hot?1.35:1.1)*sp,84);e.mv_=d>84?11*sp:3;
 if(e.cool>0||H.st==='dead'||LV&&!e.see&&d>110)return;const L=e.alone?['grope','grope','sigh','drop']:['run','sigh'];if(!e.alone&&d<150)L.push('turn','turn');if(d>150)L.push(e.alone?'drop':'run');const c=L.filter(x=>x!==e.last),q=pick(c.length?c:L);cast(e,q,{run:hot?3.5:1.8,turn:2.8,sigh:hot?1.9:1.5,grope:1.3,drop:hot?2.6:1.35}[q]);e.n=0}
const stalkAs=(e,dt,d,a,k,near)=>{const w=e.a;stalk(e,dt,d,a,k,near);e.a=w;turn(e,a,dt,2.4)};
// a hand out of the floor: it closes on whoever stands there
const hand=(x,y,t,D=2.4)=>{if(HN.length<120&&(!LV||DGN.at(LV,x,y)))HN.push({x,y,t:-t,D,ph:R()*TAU,k:R()*3|0})};

// ---- 별운검 둘: they were the king's own swords, and one never leaves the other lying
// towards a thing on the floor (one who lies there, a table). Whoever gets no nearer to it for a while lets it be and fights on
const reachFor=(e,z,v,dt)=>{const g=ang(e.x,e.y,z.x,z.y),m=dist(e.x,e.y,z.x,z.y);for(const b of[0,.8,-.8,1.6,-1.6])if(go(e,g+b,v,dt))break;face_(e,g,dt,9);if(m<(z.nd||1e9)-3){z.nd=m;z.nt=0}else if((z.nt=(z.nt||0)+dt)>.8){z.nd=z.nt=0;z.no=T+5}};
function sword(e,dt,d,a){const k=e.k,hot=e.hp<e.mx*.5||e.up_,m=e.pr,mb=m&&m.low?DN.find(b=>b.e===m):null;if(e.st==='atk')e.st='walk';
 if(mb&&e.st==='walk'&&!e.nr&&!(mb.no>T)){if(dist(e.x,e.y,mb.x,mb.y)>34){reachFor(e,mb,215,dt);e.w+=dt*15;smear(e,dt);return}cast(e,'kneel',2.5);e.k0=e.hp;SND.play('thread');say('짝을 일으킨다','때려서 막아라')}
 if(e.st==='cast'){const p=e.t;e.t+=dt;const on=t=>p<t&&e.t>=t;
  if(e.pt==='kneel'){if(!mb){e.st='walk';e.cool=.3;return}face_(e,ang(e.x,e.y,mb.x,mb.y),dt,9);mb.t=Math.min(mb.t,mb.D*.6);if(R()<dt*30)part(mb.x+rr(-14,14),mb.y+rr(-7,7),rr(0,10),0,0,rr(40,90),.5,RED,.2,1.6,-20);if(e.k0-e.hp>e.mx*.055){SND.play('snip');giddy(e,1.1);e.nr=1;later(3.4,()=>e.nr=0);return}if(on(2.4)){stand(mb);e.st='walk';e.cool=.6}return}
  // two cuts, one after the other
  if(e.pt==='cut'){[[.44,1.0,94,17,1],[1.0,1.25,100,18,-1]].forEach(([t,w,R0,dm,s],i)=>{if(on(t-.42)){e.a=a;fan(e.x,e.y,a,w,R0,.42,dm)}if(on(t)){SND.play('swing',i);fxs(1,e.x,e.y-24,e.a,R0,R0*.7,.26,RED,1,[w*2,s,.5,.8]);shake(4,e.a)}});if(e.t>.55&&e.t<.9)go(e,a,d>66?110:0,dt)}
  // drawn from a crouch: a line, and he is behind you
  if(e.pt==='draw'){const n=hot?2:1,D=1.24;for(let i=0;i<n;i++){const t=i*D+(e.dl||0);if(e.t>=t&&e.t<t+.46){face_(e,a,dt,11);e.ga=e.a;e.n=0}if(on(t+.48)){line_(e.x,e.y,e.ga,7,48,22,.18,.02);SND.play('cock')}if(on(t+.74))SND.play('dash');if(e.t>t+.74&&e.t<t+1.06&&!e.n){e.a=e.ga;smear(e,dt);if(!go(e,e.ga,1020,dt))e.n=1;if(dist(e.x,e.y,H.x,H.y)<36)hitHero(17,e.ga)}}}
  // a turn with the blade low, for whoever is close on every side
  if(e.pt==='wheel'){if(on(.02)){mark(e.x,e.y,88,0,.56,18);SND.play('ready')}if(on(.56)){fxs(1,e.x,e.y-16,e.a,94,64,.32,RED,1,[7,1,.5,.85]);SND.play('swing',2);if(hot)for(let j=0;j<8;j++)shoot('blade2',e.x,e.y,j/8*TAU,150,10,2.2)}}
  if(e.t>e.pd){e.st='walk';e.cool=hot?rr(.5,1):rr(.9,1.7)}return}
 // while the other fights he walks round behind
 const wait_=m&&!m.dead&&m.st==='cast'&&d<170;if(wait_&&e.cool>.15){const v=k.sp*1.15;if(!go(e,a+e.sd*(d<88?2:1.35),v,dt))e.sd*=-1;face_(e,a,dt,9);e.w+=dt*9;return}
 stalk(e,dt,d,a,hot?1.45:1.15,72);if(e.cool>0||H.st==='dead'||LV&&!e.see&&d>90)return;const L=d<104?['cut','cut','wheel']:['draw','draw','draw'],c=L.filter(x=>x!==e.last),q=pick(c.length?c:L);e.dl=0;
 // both at once, from two sides
 if(q==='draw'&&m&&!m.dead&&m.st==='walk'&&m.cool<1.2&&R()<.6){cast(m,'draw',m.hp<m.mx*.5?3.1:1.9);m.dl=.42;m.n=0}cast(e,q,{cut:1.55,draw:hot?2.6:1.36,wheel:1.1}[q])}

// ---- the named three
function named4(e,dt,d,a){const k=e.k,q=k.nm.q,hot=e.hp<e.mx*.5||e.up_;if(hot&&!e.p2)ired(e,k.nm.c);if(e.st==='atk')e.st='walk';
 if(e.st==='cast'){const p=e.t;e.t+=dt;const on=t=>p<t&&e.t>=t;
  if(e.pt==='blow'){if(on(.02))mark(e.x+Math.cos(a)*Math.min(d,46),e.y+Math.sin(a)*Math.min(d,46)*KD,q==='suksu'?56:48,0,.52,19);if(on(.50))fxs(1,e.x,e.y-20,e.a,60,41,.22,k.nm.c,1,[2.6,1,.5,.8])}
  // 세자: the lid goes up and his arms come out, longer than arms are. Whoever they reach is pulled in, and the lid comes down
  if(e.pt==='reach'){if(e.t<.60){face_(e,a,dt,8);e.ga=e.a}if(on(.62)){line_(e.x,e.y,e.ga,7,40,20,.20,.02);SND.play('bone')}if(on(.88)){SND.play('whip');e.hk={l:0,on:0,x:e.x,y:e.y}}const h=e.hk;
    if(h){if(!h.on){h.l+=900*dt;h.x=e.x+Math.cos(e.ga)*h.l;h.y=e.y+Math.sin(e.ga)*h.l*KD;if(dist(h.x,h.y,H.x,H.y)<26&&H.inv<=0&&H.st!=='roll'&&H.st!=='dead'){h.on=1;h.t=0;hitHero(8,e.ga+Math.PI);SND.play('cloth')}else if(h.l>280||LV&&!DGN.at(LV,h.x,h.y))h.on=2}
     else if(h.on===1){h.t+=dt;const x=H.x,y=H.y,b=ang(H.x,H.y,e.x,e.y),l=dist(H.x,H.y,e.x,e.y);if(l>40&&h.t<.62&&H.st!=='roll'){H.x+=Math.cos(b)*560*dt;H.y+=Math.sin(b)*560*KD*dt;if(LV)DGN.slide(LV,H,x,y,8);H.inv=Math.max(H.inv,.05)}else{h.on=3;h.t=0;mark(e.x+Math.cos(e.a)*26,e.y+Math.sin(e.a)*26*KD,64,0,.62,26);SND.play('growl')}h.x=H.x;h.y=H.y}
     else if(h.on===2){h.l=Math.max(0,h.l-(hot?760:420)*dt);h.x=e.x+Math.cos(e.ga)*h.l;h.y=e.y+Math.sin(e.ga)*h.l*KD;if(h.l<=0)e.hk=null}else if((h.t+=dt)>.62){SND.play('shut');e.hk=null}}}
  // it jumps, lid and all
  if(e.pt==='hop'){const n=hot?3:2,D=.98;for(let i=0;i<n;i++){const t=i*D;if(on(t+.02)){const z=landing(e,i?ahead(40):[H.x,H.y]);mark(z[0],z[1],64,0,.80,22);aimLeap(e,z[0],z[1],ang(e.x,e.y,z[0],z[1]))}if(e.t>=t&&e.t<t+D&&leapTo(e,t+.30,t+.80,72)&&hot)for(let j=0;j<6;j++){const b=j/6*TAU;hand(e.x+Math.cos(b)*92,e.y+Math.sin(b)*92*KD,.05,1.4)}}}
  if(e.pt==='weep'){face_(e,a,dt,3);for(const t of hot?[.5,.8,1.1,1.4]:[.5,.9])if(on(t)){SND.play('call');for(const s of[-1,1])shoot('head',e.x+Math.cos(e.a)*18,e.y+Math.sin(e.a)*10,a+s*rr(.3,1.1),84,10,3.4)}}
  // 판수: he counts, and for each count that many rods come down where he last heard something. Stand still, or let something else make the noise
  if(e.pt==='count'){const N=hot?7:5,st=hot?.40:.50;if(e.t<.5)face_(e,a,dt,4);if(on(.06)){SND.play('jingle');shout(e,'hear')}for(let i=0;i<N;i++)if(on(.62+i*st)){const[x,y]=heard(),n=i+1;shout(e,'n'+n);SND.play('tak');for(let j=0;j<n;j++){const b=j/n*TAU+i,r=n>1?15+n*5.6:0;mark(x+Math.cos(b)*r,y+Math.sin(b)*r*KD,18,j*.014,.86,15,{fall:3,lt:1})}}}
  // the rods in his tube, thrown out in a fan
  if(e.pt==='cast_'){if(e.t<.46)face_(e,a,dt,8);if(on(.10))SND.play('jingle');for(let i=0;i<(hot?3:2);i++)if(on(.52+i*.30)){SND.play('swing',1);const n=i&1?6:7;for(let j=0;j<n;j++)shoot('rod',e.x,e.y,e.a+(j-(n-1)/2)*.24,250,11,1.6)}}
  // 대숙수: the cleaver goes out and comes back
  if(e.pt==='throw'){if(e.t<.44){face_(e,a,dt,9);e.ga=e.a}if(on(.46))line_(e.x,e.y,e.ga,7,46,22,.18,.02);if(on(.70)){SND.play('dash');CL.push({e,x:e.x,y:e.y,a:e.ga,t:0,b:0,h:0});if(hot)for(const s of[-.5,.5])CL.push({e,x:e.x,y:e.y,a:e.ga+s,t:0,b:0,h:0})}}
  // three small tables, each with a soul in the middle bowl
  if(e.pt==='serve'){if(on(.10)){SND.play('clang');SND.play('gong');shout(e,'eat')}for(let i=0;i<3;i++)if(on(.55+i*.16)){let z=null;for(let j=0;j<8;j++){z=e.rm?DGN.spot(LV,e.rm,H.x,H.y,110):[e.x+rr(-90,90),e.y+rr(-50,50)];if(!LV||DGN.see(LV,e.x,e.y,z[0],z[1]))break}table(z[0],z[1],e)}}
  if(e.pt==='eat'){const b=e.tb;if(!b||b.gone){giddy(e,1.3);return}face_(e,ang(e.x,e.y,b.x,b.y),dt,9);if(on(.35)||on(.75))SND.play('munch');if(on(1.15)){b.gone=1;TB.splice(TB.indexOf(b),1);LV.br.splice(LV.br.indexOf(b),1);const v=e.mx*(hot?.10:.08);e.hp=Math.min(e.mx,e.hp+v);Q.push({x:e.x,y:e.y-20,z:40,v:String(Math.round(v)),t:0,big:1,hl:1});fxs(2,e.x,e.y,0,70,70*KD,.45,CY,.9);e.tb=null;e.fat=T+6;e.st='walk';e.cool=rr(.3,.6);return}}
  // the pot goes over
  if(e.pt==='boil'){if(on(.42)){SND.play('splash');for(let i=0;i<(hot?8:5);i++){const z=i?[H.x+rr(-120,120),H.y+rr(-72,72)]:[H.x,H.y];if(!LV||DGN.at(LV,...z))mark(z[0],z[1],34,i*.05,.80,11,{from:[e.x,e.y],pt_:1,cb:h=>{SND.play('splash');MEN.pool('burn',h.x,h.y,30,2.6);steam(h.x,h.y,6)}})}}}
  if(e.t>e.pd){e.st='walk';e.jz=0;e.hk=null;e.cool=hot?rr(.5,.9):rr(1,1.6)}return}
 e.hk=null;
 // he goes to eat before anything else
 if(q==='suksu'&&TB.length){let b=null,m=1e9;for(const z of TB){const w=dist(e.x,e.y,z.x,z.y);if(z.t_>.8&&!(z.no>T)&&w<m){m=w;b=z}}if(b){if(m<44){e.tb=b;cast(e,'eat',1.3);return}reachFor(e,b,k.sp*2.1,dt);e.w+=dt*13;return}}
 stalk(e,dt,d,a,hot?1.4:1.05,q==='pansu'?120:q==='seja'?86:58);if(e.cool>0||H.st==='dead'||LV&&!e.see&&d>100)return;
 if(d<82&&e.last!=='blow'&&R()<.5)return cast(e,'blow',.86);const L={seja:hot?['reach','hop','weep']:['reach','hop','reach'],pansu:hot?['count','cast_','count']:['count','count','cast_'],suksu:e.hp<e.mx*.86&&!TB.length&&!(e.sv_>T)?['serve']:['throw','boil','throw']}[q],c=L.filter(x=>x!==e.last),z=pick(c.length?c:L);if(z==='serve')e.sv_=T+13;SND.play('mok');cast(e,z,{reach:2.5,hop:hot?3.1:2.1,weep:1.8,count:hot?3.9:3.6,cast_:hot?1.6:1.2,throw:1.7,serve:1.15,boil:1.3}[z])}
const steam=(x,y,n)=>{for(let i=0;i<n;i++)part(x+rr(-14,14),y+rr(-7,7),rr(2,10),rr(-12,12),0,rr(24,60),rr(.5,1),[.42,.44,.48],1,rr(2,3.4),-14)};
const table=(x,y,e)=>{const b={k:'sang',x,y,r:15,hp:1,t_:0,o:e};TB.push(b);LV.br.push(b);puff(x,y,6);SND.play('tak');rise_(x,y,1)};

// ---- 늙지 않는 임금: ten thousand souls hold him up. Three times he is cut down and gets up; if they have been called away first, he does not
const NEW_=['','open','half','count'],HALF0=1.6,LIFE=[1,.60,.55,.50],SLV=[[.58,1.25,128,16],[1.14,1.25,128,16],[1.98,2.2,150,24]];
function kneel(e){if(e.st==='cast'&&e.pt==='down'){e.hp=1;return true}if(e.done||!(e.lf>0))return false;e.lf--;const n=3-e.lf;e.dead=false;e.jz=0;e.gx=undefined;cast(e,'down',3.4);e.mx=e.m0*LIFE[n];e.hp=1;HZ.length=0;EP.length=0;HN.length=0;HA.length=0;slow=.9;hs=.1;shake(14);punch(.10,3,1);inkFlash();SND.play('gong');SND.play('fall');say('임금이 무릎을 꿇었다',['','아직 넋이 남았다. 일어나기 전에 베어라','아직도 넋이 남았다','이제 거의 다 빠져나갔다'][n]);rise_(e.x,e.y,8);for(let i=0;i<30;i++)part(e.x,e.y,rr(10,60),rr(-200,200),rr(-120,120),rr(40,200),rr(.4,.9),i%3?DRY:CY,.6,1.6);return true}
const phase=e=>G.ch==='send'?e.hp<e.mx*.28?3:e.hp<e.mx*.52?2:e.hp<e.mx*.78?1:0:3-e.lf;
function king(e,dt,d,a){const k=e.k,r=e.rm,n=e.stg=Math.max(e.stg||0,phase(e)),fast=n>1?.86:1;if(e.st==='atk')e.st='walk';
 if(n>(e.sh_||0)){e.sh_=n;if(G.ch==='send'){ired(e,CY);e.nx=NEW_[n];say(['','임금이 용포를 푼다','해와 달이 자리를 바꾼다','산가지가 쏟아진다'][n])}}
 if(e.st==='cast'){const p=e.t;e.t+=dt;const on=t=>p<t&&e.t>=t;
  if(e.pt==='down'){e.hp=Math.min(e.mx,Math.max(1,e.hp)+e.mx/3.2*dt);if(R()<dt*40){const b=rr(0,TAU),l=rr(60,150);S.push({k:4,x:e.x+Math.cos(b)*l,y:e.y+Math.sin(b)*l*KD-10,rot:Math.atan2(-Math.sin(b)*KD,-Math.cos(b)),sx:11,sy:7,life:.5,t:0,c:GHO,a:.8,p:[0,0,0,0],sd:R()*9,v:l*1.9})}if(on(2.5))SND.play('pull');if(on(3.2)){cast(e,'up',1.15);SND.play('rage');SND.play('bell');shout(e,'up');say(['','임금이 다시 일어난다','두 번째로 일어난다','마지막으로 일어난다'][n],['','용포 안에 삼킨 넋들이 보인다','해와 달이 자리를 바꾼다','산가지를 모두 쏟는다'][n]);for(let i=0;i<4;i++)later(i*.12,()=>fxs(2,e.x,e.y,0,120+i*50,(120+i*50)*KD,.6,i&1?RED:CY,.9));shake(13);hs=.08;burstAway(e)}return}
  if(e.pt==='up'){if(on(.35))ring(e.x,e.y,n>2?22:16,rr(0,1),116);if(e.t>1.1){e.st='walk';e.cool=.5;e.nx=NEW_[n]}return}
  // his sleeves, one after the other, and then both
  if(e.pt==='sleeve'){SLV.forEach(([t0,w,R0,dm],i)=>{const t=t0*fast,q=i>1?.64:.42;if(on(t-q)){e.a=a;fan(e.x,e.y,a,w,R0,q,dm)}if(on(t)){SND.play('sleeve',i);fxs(1,e.x,e.y-26,e.a,R0*1.04,R0*.72,i>1?.40:.28,[1.5,.26,.18],1,[w*2,i&1?-1:1,.7,.45]);shake(i>1?10:5,e.a);if(i>1&&n)for(let j=-3;j<4;j++)hand(e.x+Math.cos(e.a+j*.32)*176,e.y+Math.sin(e.a+j*.32)*176*KD,.04+Math.abs(j)*.03,1.7)}});if(e.t<1.9*fast&&e.t>.5)go(e,a,d>84?104:0,dt)}
  // he counts: lines of rods down the hall and then across it; later in rings that close
  if(e.pt==='count'){if(on(.10)){SND.play('jingle');shout(e,'n1')}if(on(.42)){shout(e,n>2?'n0':'n3');if(n<2||R()<.4)MEN.rods();else rings(H.x,H.y,n)}if(n>1&&on(2.1)){shout(e,'n7');R()<.5?MEN.rods():rings(...ahead(40),n)}if(n>2&&e.t>.5&&e.t<3.4&&(e.wt=(e.wt||0)-dt)<=0){e.wt=.16;const z=R()<.4?ahead(rr(20,90)):[H.x+rr(-150,150),H.y+rr(-92,92)];if(!LV||DGN.at(LV,...z))mark(z[0],z[1],19,0,.92,16,{fall:3,lt:1})}}
  // he is not walking; many hands carry him
  if(e.pt==='glide'){const m=n>2?3:n?2:1,D=1.10*fast;for(let i=0;i<m;i++){const t=i*D;if(e.t>=t&&e.t<t+.42*fast){face_(e,a,dt,10);e.ga=e.a;e.n=0}if(on(t+.44*fast)){line_(e.x,e.y,e.ga,7,50,32,.20,.02);SND.play('bone')}if(on(t+.72*fast))SND.play('dash');if(e.t>t+.72*fast&&e.t<t+1.06*fast&&!e.n){e.a=e.ga;smear(e,dt);if((e.hw=(e.hw||0)-dt)<=0){e.hw=.06;hand(e.x+rr(-12,12),e.y+rr(-7,7),.15,2.4)}if(!go(e,e.ga,900,dt)||rock(e.x,e.y,18))e.n=1;smash(e.x,e.y,30);if(dist(e.x,e.y,H.x,H.y)<46)hitHero(22,e.ga)}}}
  // the coat falls open, and what he swallowed wants company
  if(e.pt==='open'){if(on(.05)){SND.play('pull');mark(e.x,e.y,96,0,1.72,30)}if(e.t>.3&&e.t<1.7){for(const t of[.3,.75,1.2])if(on(t))fxs(7,e.x,e.y,0,300,300*KD,.7,CY,.8,[0,0,0,0],{g:1});if(d>30&&d<440&&H.st!=='dead'&&H.st!=='roll'&&H.inv<=.3){const v=(n>2?126:104)*dt,x=H.x,y=H.y;H.x-=Math.cos(a)*v;H.y-=Math.sin(a)*v*KD;DGN.slide(LV,H,x,y,8)}if(R()<dt*30){const b=rr(0,TAU),l=rr(80,240);S.push({k:4,x:e.x+Math.cos(b)*l,y:e.y+Math.sin(b)*l*KD-12,rot:Math.atan2(-Math.sin(b)*KD,-Math.cos(b)),sx:12,sy:8,life:.5,t:0,c:CY,a:.8,p:[0,0,0,0],sd:R()*9,v:l*1.9})}}
   if(on(1.78)){SND.play('roar');ring(e.x,e.y,n>1?20:15,rr(0,1),122);for(let i=0;i<4+n;i++)shoot('head',e.x,e.y,i/(4+n)*TAU+rr(0,.5),84,12,3.8)}}
  // the sun has one half of the hall, the moon the other
  if(e.pt==='half'&&r){const m=n>2?4:3,D=1.18*fast;for(let i=0;i<m;i++)if(on(i?.35+HALF0+(i-1)*D:.35)){const s=(i+e.sd_)&1,x=s?r.cx:r.x0;SND.play(s?'bell':'ice');HA.push({x0:x,x1:x+(r.x1-r.x0)/2,y0:r.y0,y1:r.y1,t:0,D:i?D-.04:HALF0+.10,s,dm:20})}}
  // 일어나라: from every cushion one of those who used to kneel there
  if(e.pt==='call'){if(on(.12))shout(e,'up');if(on(.5)&&r){SND.play('gong');const L=[...(r.cu||[])].sort(()=>R()-.5),W_=['a','a','i','a','e','a',...(n?['j','i']:[]),...(dens?['a','i']:[]),...(dens>1?['a','a','e']:[])];W_.forEach((id,i)=>{const z=L[i%Math.max(1,L.length)]||DGN.spot(LV,r,H.x,H.y,90);if(dist(z[0],z[1],H.x,H.y)<40)return;const q=spawn(id,z[0]+rr(-3,3),z[1]+rr(-3,3),r);arrive(q,r);q.cool=rr(1,2)})}G.boss=e}
  if(e.t>e.pd){e.st='walk';e.jz=0;e.cool=n>1?rr(.3,.7):rr(.7,1.2)}return}
 stalkAs(e,dt,d,a,[1.1,1.25,1.4,1.55][n],88);turn(e,a,dt,2);if(e.cool>0||H.st==='dead')return;
 const L=['count'];if(d<150)L.push('sleeve','sleeve');else L.push('glide','glide');if(n)L.push('open');if(n>1)L.push('half','half');if(E.length<7+dens&&!(e.cl_>T))L.push('call','call');
 const c=L.filter(x=>x!==e.last),q=e.nx||pick(c.length?c:L);e.nx='';if(q==='call')e.cl_=T+14;e.sd_=H.x>(r?r.cx:e.x)?0:1;cast(e,q,{count:[2.1,2.1,3.7,4.1][n],sleeve:2.5*fast,glide:(n>2?3:n?2:1)*1.10*fast+.25,open:2.3,half:.55+HALF0+(n>2?3:2)*1.18*fast,call:1}[q])}
// rods in rings that close on him, with one way out left in each
function rings(x,y,n){SND.play('tak');for(let j=0;j<3;j++){const R0=150-j*46,m=Math.round(R0/9.5),g=rr(0,TAU);for(let i=0;i<m;i++){const b=i/m*TAU;if(Math.abs(wrap(b-g))<.42+j*.16)continue;const X=x+Math.cos(b)*R0,Y=y+Math.sin(b)*R0*KD;if(!LV||DGN.at(LV,X,Y))mark(X,Y,18,.15+j*.42,.92,16,{fall:3,lt:1})}}}
const burstAway=e=>{const d=dist(e.x,e.y,H.x,H.y);if(d<120&&H.st!=='roll')H.kn={a:ang(e.x,e.y,H.x,H.y),t:.22}};
// ---- how they look while they do it
function frame_(e,d){const S=SPR,k=e.k,p=k.px,t=e.t;if(e.id==='G')return S.cy_w[d][e.hnd||e.st==='cast'&&(e.pt==='grope'||e.pt==='sigh')?1:0];if(e.low)return S[p+'_d'][d][0];if(e.ris>0){const L=S[p+'_r'][d];return L[Math.min(L.length-1,(1-e.ris/e.ris0)*L.length|0)]}
 if(!k.big){if(e.st!=='atk')return e.rm&&e.rm.calm||e.wk>0?S[k.w][d][1]:null;if(e.id==='a')return S.cm_a[d][t<.28?0:t<.42?1:t<.62?2:3];if(e.id==='e')return S.ce_a[d][t<.30?0:t<.62?1:t<.80?2:3];if(e.id==='j')return S.cs_a[d][e.pt==='lash'?t<.30?0:t<.74?1:t<.96?2:3:t<.18?0:t<.34?1:2+((t*7|0)&1)];if(e.id==='i')return S.cg_a[d][t<.28?0:t<.60?1:t<.80?2:3];return null}
 if(e.id==='R'){if(e.st==='hit')return S.ck_d[d][0];if(e.st!=='cast')return null;if(e.pt==='down')return S.ck_d[d][0];if(e.pt==='up')return S.ck_r[d][t<.4?0:1];if(e.pt==='sleeve'){const f=e.stg>1?.86:1;for(const[c0]of SLV){const c=c0*f;if(t<c-.08)return S.ck_a[d][t<c-.3?0:1];if(t<c+.10)return S.ck_a[d][2]}return S.ck_a[d][3]}if(e.pt==='count')return S.ck_a[d][t<.42?0:(t*5|0)&1?1:0];if(e.pt==='glide')return S.ck_w[d][(t*9|0)%4];return S.ck_x[d][(t*7|0)%4]}
 if(e.id==='U'){if(e.st!=='cast')return e.dz>0&&e.st==='hit'?S.cu_x[d][2]:null;if(e.pt==='kneel')return S.cu_x[d][2];if(e.pt==='cut'){for(const c of[.44,1.0]){if(t<c-.06)return S.cu_a[d][t<c-.26?0:1];if(t<c+.08)return S.cu_a[d][2]}return S.cu_a[d][3]}if(e.pt==='wheel')return t<.5?S.cu_a[d][1]:t<.8?S.cu_a[(d+(t*30|0))%8][2]:S.cu_a[d][3];const u=(t-(e.dl||0))%1.24;return u<.72?S.cu_x[d][0]:u<1.08?S.cu_x[d][1]:S.cu_a[d][3]}
 const q=k.nm&&k.nm.q,A=S[k.a][d];if(!q)return null;if(e.st==='hit'&&e.dz>0)return q==='seja'?S.ch_a[d][3]:S[k.w][d][0];if(e.st!=='cast')return null;
 if(q==='seja'){if(e.pt==='blow')return A[t<.30?0:t<.50?1:2];if(e.pt==='reach'){const h=e.hk;return h?A[h.on===3?3:h.on?2:1]:A[t<.86?0:3]}if(e.pt==='hop')return A[e.jz>5?3:0];return A[2]}
 const X=S[k.c][d];if(e.pt==='blow')return A[t<.24?0:t<.48?1:t<.62?2:3];
 if(q==='pansu'){if(t<.58)return X[(t*9|0)&1];if(e.pt==='cast_')return X[2];const st=e.p2?.40:.50,u=(t-.62)%st;return X[u<.17&&t<.62+(e.p2?7:5)*st?2:3]}
 return e.pt==='throw'?t<.70?A[1]:X[1]:e.pt==='eat'?X[2]:e.pt==='boil'?X[3]:X[0]}

// ---- every moment
const alarm=r=>{r.calm=0;SND.play('bone');let n=0;for(const e of E)if(e.rm===r&&!e.k.big){e.wk=rr(.55,1.15);e.tw=e.wk-rr(.05,.40);e.sn=0;n++}if(r.rk&&!W.rk&&n>8){W.rk=1;SND.play('chime');say('신하들이 고개를 돌린다')}};
function step(dt){W.grab=W.lamp=W.sew=0;for(const e of E){if(e.dead)continue;if(e.ris>0)e.ris-=dt;if(e.st!=='atk')continue;if(e.id==='a')W.grab++;else if(e.id==='e'&&e.t<.7)W.lamp++;else if(e.id==='j'&&e.pt==='sew')W.sew++}
 const c=LV.cur;if(c&&c.calm&&(DGN.inside(c,H.x,H.y,c.rk?26:12)||E.some(e=>e.rm===c&&e.hp<e.mx)||DN.some(b=>b.rm===c)))alarm(c);for(const r of LV.rooms)if(r.calm&&r!==c&&(DN.some(b=>b.rm===r)||E.some(e=>e.rm===r&&(e.hp<e.mx||dist(e.x,e.y,H.x,H.y)<170&&DGN.see(LV,e.x,e.y,H.x,H.y)))))alarm(r);
 // those who lie there
 for(const b of[...DN]){b.t+=dt;if(b.z&&280*b.t*b.t>=b.z){b.z=0;puff(b.x,b.y,4)}b.e.fl=Math.max(0,b.e.fl-dt*7);if(b.t>=b.D)stand(b)}
 // when nobody is left on his feet, nobody holds the others either: they close their eyes one by one
 for(const r of LV.rooms){if(!r.on||r.done||r.calm||r.q>0)continue;const L=DN.filter(b=>b.rm===r&&!b.e.k.big&&!b.e.gm);if(!L.length){r.mc=0;continue}if(E.some(e=>e.rm===r&&!e.dead)){r.mc=0;continue}if((r.mc=(r.mc||0)+dt)>.5){r.mc=.44;close_(pick(L))}}
 if(H.gr>0){H.gr-=dt;if(H.st==='roll'||H.st==='dash'||H.st==='blink'||H.st==='ram'||H.st==='rush'||H.st==='dead')H.gr=0}
 MEN.shove(dt);MEN.pools(dt);
 live(TH,t=>{t.t+=dt;return!t.s.dead&&t.s.st==='atk'&&t.s.pt==='sew'&&DN.includes(t.b)});
 live(LN,o=>(o.t+=dt)<o.D);live(SH,s=>(s.t+=dt)<.95&&!s.e.dead);
 live(HN,h=>{h.t+=dt;if(h.t>.06&&!h.h&&h.t<h.D-.3&&H.st!=='roll'&&H.st!=='dead'&&H.inv<=0&&dist(h.x,h.y,H.x,H.y)<17){h.h=1;h.D=Math.min(h.D,h.t+.8);const q=H.hp;hitHero(7,rr(0,TAU),1);if(H.hp<q)hold_(.6)}return h.t<h.D});
 live(HA,h=>{const p=h.t;h.t+=dt;if(p<h.D&&h.t>=h.D){SND.play('flame');SND.play('slam');shake(9);const c=h.s?EMB:[.45,.75,1.4],L=[];for(let i=0;i<26;i++){const x=rr(h.x0+10,h.x1-10),y=rr(h.y0+10,h.y1-6);if(x>cam.x-30&&x<cam.x+GFX.vw+30&&y>cam.y-20&&y<cam.y+GFX.vh+40)L.push([x,y])}for(const[x,y]of L){fxs(3,x,y-10,0,rr(30,60),rr(30,64),rr(.22,.4),c,.9);for(let j=0;j<3;j++)part(x+rr(-12,12),y,rr(0,8),0,0,rr(90,230),rr(.35,.7),c,.2,rr(1.6,3),-10)}if(H.x>h.x0&&H.x<h.x1&&H.y>h.y0&&H.y<h.y1)hitHero(h.dm,rr(0,TAU))}return h.t<h.D+.25});
 for(const b of TB)b.t_+=dt;live(TB,b=>!b.gone&&LV.br.includes(b));
 live(CL,q=>{q.t+=dt;const e=q.e;if(!q.b){const v=660*(1-q.t/.62);q.x+=Math.cos(q.a)*v*dt;q.y+=Math.sin(q.a)*v*KD*dt;if(q.t>.52||!DGN.at(LV,q.x,q.y)){q.b=1;q.h=0;q.t=0}}else{const g=ang(q.x,q.y,e.x,e.y),v=Math.min(620,120+q.t*1100);q.x+=Math.cos(g)*v*dt;q.y+=Math.sin(g)*v*KD*dt;if(dist(q.x,q.y,e.x,e.y)<20||e.dead||q.t>1.4)return false}if((q.s=(q.s||0)-dt)<=0){q.s=.10;SND.play('spin')}if(!q.h&&dist(q.x,q.y,H.x,H.y)<27){q.h=1;hitHero(15,ang(q.x,q.y,H.x,H.y))}smash(q.x,q.y,16);return true});
 if(G.floor===3)hall(dt)}
// what stands on the floor of the hall while the door is still to be passed, and what was chosen there
function hall(dt){if(G.ch==='send'){H.soul=0}else if(G.ch==='sit'&&H.st!=='dead'){if(H.rage<=0){H.soul=Math.min(100,H.soul+dt*100/FILL);if(H.hp<=ST.hp*PAY+1){H.soul=Math.min(99,H.soul);if(inp.want.rage&&H.soul>=99&&!(G.ny>T)){G.ny=T+3;SND.play('dull');say('바칠 체력이 모자라다','체력이 25%보다 많아야 한다')}}}if(R()<dt*12)part(H.x+rr(-8,8),H.y,rr(6,34),0,0,rr(20,50),.5,RED,.2,1.3,-20)}
 const r=LV.rooms[1];if(!G.ch&&state==='play'&&H.st!=='dead'&&!r.on&&H.y<LV.rooms[0].y0+34)choose()}
// ---- petals: they stopped in the air on the night everything stopped. He stirs them as he goes by; when it is over they come down
function petals(dt){if(scene!==2||!SPR.p_pt0)return;const n=still?16:Math.min(84,GFX.vw*GFX.vh/2600|0);while(PT.length<n)PT.push({x:cam.x+R()*GFX.vw,y:cam.y+R()*(GFX.vh+70),z:rr(5,74),k:R()*5|0,vx:0,vy:0,vz:0,r:rr(0,TAU),g:0});const W_=GFX.vw+44,H_=GFX.vh+96,mv=Math.hypot(inp.x,inp.y)>.2||H.st!=='free'&&H.st!=='dead',F=G.pf;
 for(const p of PT){if(p.x<cam.x-22)p.x+=W_;else if(p.x>cam.x+GFX.vw+22)p.x-=W_;if(p.y<cam.y-20)p.y+=H_;else if(p.y>cam.y+GFX.vh+76)p.y-=H_;
  if(F){if(p.z>0){p.z-=dt*(22+(p.k*5))*Math.min(1,F);p.x+=(Math.sin(T*2.1+p.r)*13-7)*dt;p.y+=Math.cos(T*1.7+p.r)*3*dt}else if((p.g+=dt)>3.4){p.g=0;p.z=rr(70,150)}continue}
  if(mv){const dx=p.x-H.x,dy=(p.y-H.y)/KD,q=dx*dx+dy*dy;if(q<1500){const l=Math.sqrt(q)+4,v=(H.st==='dash'||H.st==='roll'?520:210)*dt;p.vx+=dx/l*v;p.vy+=dy/l*v*.6;p.vz+=rr(-60,90)*dt*3}}
  if(p.vx||p.vy){const f=Math.exp(-dt*2.6);p.x+=p.vx*dt;p.y+=p.vy*dt*KD;p.z=cl(p.z+p.vz*dt,4,80);p.vx*=f;p.vy*=f;p.vz*=f;if(Math.abs(p.vx)+Math.abs(p.vy)<1.5)p.vx=p.vy=p.vz=0}}
 if(F&&F<1)G.pf=Math.min(1,F+dt*.5)}

// ---- a household at a time. Those of the first hour stand where they stood; later ones get up from the floor
const guardYard=r=>{r.calm=1;r.gs=[];if(r.rk)r.rl=[...r.rk].sort((a,b)=>Math.abs(a[0]-r.cx)-Math.abs(b[0]-r.cx)||a[1]-b[1])};
const arrive=(e,r)=>{e.sp=1;e.ar=1};
function pack(r){const f=G.floor,still_=r.calm,bad=e=>{if((e.id==='a'||e.id==='i')&&R()<(CH[dens]+(cur('blood')?.01:0))*(cur('blood')?3:1))odd(e,['fast','hard','boom'][R()*3|0])};
 if(still_&&r.rl&&r.rl.length){let n=0;while(r.q>0&&r.rl.length){const[x,y]=r.rl.shift(),j=(Math.abs(x-r.cx)-98)/34+.5|0,e=spawn(!j?R()<.6?'i':'e':j===1&&R()<.14?'j':j===3&&R()<.4?'i':'a',x,y,r);e.sp=0;e.a=-Math.PI/2+rr(-.05,.05);e.cool=rr(.3,1.8);bad(e);r.q--;n++}r.t=.4;return}
 const L=house(Math.max(1,r.q),f);let p=null;if(still_){for(let i=0;i<14&&!p;i++){const q=DGN.spot(LV,r,H.x,H.y,60);if(r.gs.every(o=>dist(o[0],o[1],q[0],q[1])>(i<9?120:70)))p=q}r.gs.push(p=p||DGN.spot(LV,r,H.x,H.y,60))}else p=DGN.spot(LV,r,H.x,H.y,105);
 L.forEach((id,i)=>{const n=L.length,a=i/n*TAU;let x=p[0]+Math.cos(a)*rr(18,58),y=p[1]+Math.sin(a)*rr(11,36);if(!DGN.ok(LV,x,y,10)||!DGN.inside(r,x,y,12)){x=p[0]+rr(-9,9);y=p[1]+rr(-6,6)}const e=spawn(id,x,y,r);if(still_){e.sp=0;e.a=rr(0,TAU);e.cool=rr(.4,1.6)}else arrive(e,r);bad(e)});r.q-=L.length;r.t=rr(.35,.7)}

// ---- drawn under everything that stands
const cord=(x0,y0,z0,x1,y1,z1,c,sag=6,w=1)=>{const n=Math.min(190,Math.max(2,Math.hypot(x1-x0,y1-y0-z1+z0)/(1.35*w)|0));for(let i=0;i<=n;i++){const u=i/n,x=x0+(x1-x0)*u,y=y0+(y1-y0)*u-(z0+(z1-z0)*u-Math.sin(u*Math.PI)*sag);GFX.fx(0,x-w/2,y+1.4,0,w,w,0,0,.03,.02,.04,1);GFX.fx(0,x-w/2,y,0,w,w,0,0,...c,1)}},THR=[1.5,.16,.12];
function ground(vis){MEN.poolsDraw(vis);
 for(const b of DN){const e=b.e;if(!vis(b.x,b.y,80))continue;const u=Math.min(1,b.t/b.D),B=e.k.big,j=u>.72?rr(-1.4,1.4)*(u-.5):0,f=frame_(e,dirOf(e.a)),R0=Math.max(f[2],f[3]*1.5)/2/PQ+(B?9:7),X=b.x+(f[2]/2-f[4])/PQ,Y=b.y+(f[3]/2-f[5])/PQ+2;const z=b.z?Math.max(0,b.z-280*b.t*b.t):0;GFX.spr(f,b.x+j,b.y,z,0,e.fl*.4,0,0,999,e.q?1.3:1,0);if(!z)GFX.gfx(15,X,Y,0,R0,R0*KD,u,0,.74,.055,.045,1);if(B)GFX.light(b.x,b.y+10,24,100,.6*u,.12*u,.08*u);else if(u>.8&&R()<.3)part(b.x+rr(-9,9),b.y,2,0,0,rr(20,50),.4,RED,.2,1.2,-20)}
 for(const h of HA)if(h.t<h.D){const c=h.s?[1.25,.42,.12]:[.32,.58,1.2],w=(h.x1-h.x0)/2,g=(h.y1-h.y0)/2;GFX.gfx(16,h.x0+w,h.y0+g,0,w,g,h.t/h.D,h.s*7+1,...c,1)}
 for(const h of HN){if(!vis(h.x,h.y,30))continue;const up=h.t<0?0:Math.min(1,h.t*7)*Math.min(1,(h.D-h.t)*5);if(h.t<0){GFX.gfx(10,h.x,h.y,0,15,15*KD,1+h.t/.9,0,.7,.16,.12,1);continue}const f=SPR['p_hand'+(h.h?2:((T*5+h.ph)|0)&1)],q=(1-up)*19*PQ|0;GFX.spr(f,h.x,h.y,-q/PQ,0,0,0,-Math.PI/2,q-14)}
 for(const t of TH){const s=t.s,k=Math.min(1,t.t*5),x=s.x+Math.cos(s.a)*8,y=s.y+Math.sin(s.a)*5;for(const g of[-1,1])cord(x+g*5,y,33,x+(t.b.x-x)*k+g*3,y+(t.b.y-y)*k,33-29*k,THR,4+g*2);if(R()<.3)part(t.b.x+rr(-10,10),t.b.y,rr(2,14),0,0,rr(20,50),.4,RED,.2,1.2,-20)}
 for(const e of E){if(e.dead||!vis(e.x,e.y,240))continue;if(e.id==='j'&&e.hl_>T){const k=1-(e.hl_-T)/.22,l=195*(k<.5?k*2:2-k*2);cord(e.x+Math.cos(e.ga)*12,e.y+Math.sin(e.ga)*8,30,e.x+Math.cos(e.ga)*(12+l),e.y+Math.sin(e.ga)*(12+l)*KD,14,THR,2)}
  if(e.id==='U'&&e.pt==='kneel'&&e.st==='cast'){const b=DN.find(b=>b.e===e.pr);if(b){const u=e.t/2.4;for(let i=0;i<3;i++){const v=(T*1.6+i/3)%1;GFX.fx(3,e.x+(b.x-e.x)*v,e.y+(b.y-e.y)*v-22+v*12,0,9,8,0,0,1.2*u,.2,.14,1)}}}}
 const r=LV.rooms[1];if(G.floor===3&&r&&!r.on&&!G.ch){const y=LV.rooms[0].y0,x=r.cx;for(let i=0;i<9;i++){const b=T*.6+i*.7;GFX.fx(4,x+Math.cos(b)*(34+i*3),y-26-Math.sin(b*1.3)*18-i*3,b+Math.PI/2,12,7,0,i*3,...GHO,.75)}GFX.light(x,y+6,40,170,.12,.5,.44)}}
// an arm much too long: a dark line round it, cloth with a fold here and there, then the bare wrist
const limb=(x0,y0,z0,x1,y1,z1)=>{const ax=x0,ay=y0-z0,dx=x1-x0,dy=(y1-z1)-ay,L=Math.hypot(dx,dy)||1,n=Math.min(150,L/2|0),px=-dy/L,py=dx/L;for(const k of[0,1,2])for(let i=0;i<=n;i++){const u=i/n,b=Math.sin(u*Math.PI)*5,x=ax+dx*u+px*b,y=ay+dy*u+py*b,bare=u>.76,w=(bare?2.1:3.5-u*.7)+(u>.70&&!bare?.9:0);if(!k)GFX.fx(0,x-w/2-1.4,y-1.4,0,w+2.8,w+2.8,0,0,.03,.02,.04,1);else if(k<2){const f=(i%9)/9,c=bare?[.40,.43,.47]:f<.22?[.05,.10,.34]:[.11,.22,.66];GFX.fx(0,x-w/2,y,0,w,w,0,0,...c,1)}else GFX.fx(0,x-w/2,y,0,w*.36,w*.7,0,0,...(bare?[.62,.66,.70]:[.24,.42,.98]),1)}};
// drawn over them
function above(vis){for(const e of E){if(e.dead||!vis(e.x,e.y,300))continue;if(e.hk&&e.hk.on!==3){const h=e.hk,c=Math.cos(e.a),s=Math.sin(e.a);for(const g of[-1,1])limb(e.x+c*14-s*13*g,e.y+(s*14+c*13*g)*KD,22,h.x-s*5*g,h.y+c*5*g*KD,13);for(const g of[-1,1])GFX.spr(SPR.p_hand3,h.x-s*6*g-c*9,h.y+c*6*g*KD-s*6,13,Math.atan2(s*KD,c)+Math.PI/2)}
  if(e.id==='R'&&e.st==='cast'&&/open|half|call/.test(e.pt)){GFX.light(e.x,e.y+20,60,190,.16,.72,.62);if(R()<.4)rise_(e.x+rr(-14,14),e.y-20,1)}if(e.id==='R')GFX.light(e.x,e.y+24,60,150,.55,.20,.12)}
 for(const o of LN){const u=o.t/o.D,x=o.x0+(o.x1-o.x0)*u,y=o.y0+(o.y1-o.y0)*u,z=26*(1-u)+Math.sin(u*Math.PI)*62;GFX.spr(SPR.p_lant,x,y,z,Math.sin(u*9)*.9);GFX.light(x,y+4,z+8,110,.95,.42,.14);if(R()<.6)part(x,y,z+8,rr(-10,10),0,rr(-10,20),.35,EMB,.2,1.4,0)}
 for(const q of CL){GFX.spr(SPR.p_cleav,q.x,q.y+4,16,q.t*26+(q.b?9:0));if(R()<.5)part(q.x,q.y,16,0,0,0,.2,[.8,.85,.95],.4,1.4,0)}
 for(const b of TB)if(vis(b.x,b.y,50)){GFX.light(b.x,b.y+8,30,90,.10,.42,.36);if(R()<.12)rise_(b.x,b.y-18,1)}
 for(const s of SH){const u=s.t/.95,e=s.e,f=SPR[s.s];if(f)GFX.spr(f,e.x,e.y+1,(e.id==='R'?104:e.k.big?78:50)+Math.min(1,s.t*9)*8+(e.jz||0),0,0,u>.8?(u-.8)*5:0,0,999,s.t<.07?1.3:1)}
 if(H.gr>0&&H.st!=='dead')for(let i=0;i<3;i++){const b=T*3+i*TAU/3;GFX.fx(5,H.x+Math.cos(b)*11,H.y-5+Math.sin(b)*6,b+1.2,9,2,0,0,.45,.55,.85,.9)}
 for(const p of PT)if(p.z>0||p.g<2.6||p.g*9%1<.6)GFX.spr(SPR['p_pt'+p.k],p.x,p.y,p.z)}
// the black sedan is drawn here: higher when it is carried
const lift_=e=>e.gd?0:e.alone?3+Math.abs(Math.sin(T*6))*3:17+Math.abs(Math.sin(T*7))*1.6;
function hideDraw(e){if(e.id==='G'){const sp=Math.max(0,e.sp),t=e.t,z=(e.jz||0)+(e.z_=(e.z_===undefined?17:e.z_)+(lift_(e)-(e.z_===undefined?17:e.z_))*.25);GFX.spr(frame_(e,dirOf(e.a)),e.x+(e.jx?rr(-1.5,1.5):0),e.y,z,e.gd?0:Math.sin(T*3.4)*.012,e.fl*(e.gd||e.alone?.22:.06),sp,0,999,1,e.fz>0?2:0);if(e.wu>T&&sp<=0)gashes(e,z,frame_(e,dirOf(e.a)));GFX.light(e.x,e.y+16,40,130,e.gd?.10:.42,e.gd?.38:.10,e.gd?.34:.08);if(e.gd)GFX.gfx(2,e.x,e.y,0,52,52*KD,.45,0,...CY,.9);return true}
 if(e.sp>0&&!e.k.big&&e.ar){const u=1-e.sp,p=e.k.px,d=dirOf(e.a),L=SPR[p+'_r'][d],f=u<.45?SPR[p+'_d'][d][0]:L[Math.min(L.length-1,(u-.45)/.55*L.length|0)];GFX.spr(f,e.x,e.y,0,0,0,Math.max(0,.9-u*3.4),0,999,e.q?1.3:1,0);if(R()<.10)part(e.x+rr(-9,9),e.y,2,0,0,rr(20,50),.4,RED,.2,1.2,-20);return true}return false}
function mood(e){if(e.dz>0&&e.st==='hit')for(let i=0;i<3;i++){const b=T*5+i*TAU/3;GFX.fx(5,e.x+Math.cos(b)*13,e.y-(e.k.big?72:40)+Math.sin(b)*4,T*3+i,5,1.6,0,0,1.6,1.3,.5,1)}}
const AI={a:small(maid),e:small(eunuch),j:small(lady),i:small(guard_),l:porter,U:sword,G:sedan,R:king};for(const k in AI)KINDS[k].ai=AI[k];for(const x of NAMED)KINDS['n_'+x.q].ai=named4;for(const k in KINDS)KINDS[k].fr=frame_;
// ---- before the last door somebody asks each of them the same thing, and the answer decides how it is fought and how it ends
const ASKS={mang:['칼 속의 넋 만 개가 묻는다.','“우리를 어디에 쓰려느냐.”'],hunt:['창귀가 된 아우가 문 앞에 서 있다.','“형님, 여기까지 와서 무엇을 하시려오.”'],sham:['돌아오지 않은 큰무당이 묻는다.','“이름은 다 물었느냐. 이제 어쩔 테냐.”'],amh:['문 앞에 붉은 장부가 펼쳐져 있다. 모두 그의 글씨다.','“나리, 이번에는 무어라고 적으시겠소.”']},
 WAYS={cut:{n:{mang:'벤다',hunt:'잡는다',sham:'잠재운다',amh:'파직한다'},t:{amh:'역졸들과 함께 임금을 끌어내린다.',mang:'칼 속의 넋과 함께 임금을 벤다.',hunt:'범들과 함께 임금을 잡는다.',sham:'거느린 넋과 함께 임금을 잠재운다.'},e:'살기를 그대로 쓴다. 임금은 3번 다시 일어난다.',i:'M10 24C18 19 24 13 28 4C22 6 14 12 8 20zM5 19l8 8M8 24l-4 5',c:'#ff8a6a'},
  send:{n:{mang:'돌려보낸다',hunt:'돌려보낸다',sham:'돌려보낸다',amh:'돌려보낸다'},t:{amh:'적어 둔 이름을 불러 먼저 보내 준다.',mang:'이름을 불러 넋을 먼저 보내 준다.',hunt:'아우와 넋들을 먼저 보내 준다.',sham:'만 명의 이름을 불러 먼저 보내 준다.'},e:'살기를 쓸 수 없다. 임금은 다시 일어나지 못한다.',i:'M16 30V14M16 14c-4 0-7-3-7-7 0-3 3-5 7-5s7 2 7 5c0 4-3 7-7 7zM13 7v2M19 7v2M6 24c2-3 2-5 1-8M26 24c-2-3-2-5-1-8',c:'#9dfff0'},
  sit:{n:{mang:'대신 앉는다',hunt:'대신 앉는다',sham:'대신 앉는다',amh:'대신 앉는다'},t:{amh:'넋을 삼키고 용상에 앉아 장부를 이어 적는다.',mang:'넋을 삼키고 용상을 빼앗는다.',hunt:'넋을 삼키고 용상을 빼앗는다. 아우를 곁에 둔다.',sham:'넋을 한 몸에 받고 용상에 앉는다.'},e:{mang:'살기가 20초면 저절로 가득 찬다. 대신 살풀이를 할 때마다 체력의 25%를 바친다. 임금은 3번 다시 일어난다.',hunt:'살기가 20초면 저절로 가득 찬다. 대신 산군을 부를 때마다 체력의 25%를 바친다. 임금은 3번 다시 일어난다.',sham:'살기가 20초면 저절로 가득 찬다. 대신 굿판을 벌일 때마다 체력의 25%를 바친다. 임금은 3번 다시 일어난다.',amh:'살기가 20초면 저절로 가득 찬다. 대신 출두를 할 때마다 체력의 25%를 바친다. 임금은 3번 다시 일어난다.'},i:'M8 28V9M24 28V9M8 9l-3-4M24 9l3-4M8 9l8-5 8 5M8 19h16M8 24h16M13 13h6',c:'#ffd98a'}};
const wayN=k=>WAYS[k]?WAYS[k].n[SAVE.hero]||WAYS[k].n.mang:'';
function choose(){quiet();SND.play('gong');SND.play('call');const w=$('power'),g=$('p-l'),q=ASKS[SAVE.hero]||ASKS.mang;w.classList.add('last');fadeIn();cam.y=hold(H.y-GFX.vh*(GFX.vw>GFX.vh?.30:.24),WH-GFX.vh);$('p-h').textContent='마지막 문 앞에서';$('p-t').replaceChildren(q[0],mk('br'),q[1]);g.textContent='';
 for(const k in WAYS){const v=WAYS[k],ef=v.e[SAVE.hero]||v.e,b=mk('button','pc_ px w_'+k),d=mk('div'),seen=SAVE.ed[SAVE.hero+'.'+k];d.append(mk('strong','',wayN(k)),...(seen?[mk('small','','본 결말')]:[]),mk('span','pt',v.t[SAVE.hero]||v.t.mang),hl(ef,'ef'));b.append(pix(v.i),d);if(!touch)b.append(mk('kbd','',String(g.children.length+1)));b.onclick=()=>{if(state!=='power')return;G.ch=k;w.classList.remove('last');store();show('play');H.inv=Math.max(H.inv,.8);SND.play(k==='cut'?'rage':k==='send'?'bell':'shut');say(wayN(k),ef.split('. ')[0]);const c=k==='cut'?RED:k==='send'?CY:GOLD;for(let i=0;i<3;i++)later(i*.1,()=>fxs(2,H.x,H.y,0,70+i*40,(70+i*40)*KD,.6,c,.9));rise_(H.x,H.y,k==='send'?14:6);if(k==='send')H.soul=0;if(k==='sit')H.soul=100};g.append(b)}show('power')}

// ---- how it ends, three ways for each of them: a name, and three lines
const END={mang:{
  cut:['꽃이 지다','만 번째 목이 떨어지자, 스무 해 동안 걸려 있던 꽃잎이 한꺼번에 졌다.','궁녀도 내관도 금군도 그 자리에 무릎을 꿇고, 비로소 눈을 감았다.','칼이 가벼웠다. 그날 밤 그가 베지 못한 만 번째 목은, 처음부터 이것이었다.'],
  send:['스무 해 만의 아침','그는 칼을 세워 놓고 이름을 불렀다. 도둑도, 역적도, 우물물을 흘린 종도 있었다. 만 명이었다.','마지막 이름을 부르자 담 너머가 밝아 왔다.','빈 칼을 든 사내가 궐문을 나섰다. 아무도 그의 뒤를 따라오지 않았다.'],
  sit:['빈자리','그가 용상에 앉자, 떨어지려던 꽃잎이 다시 멈췄다.','이제 그는 늙지 않는다. 다만 늙지 않으려면, 또 베어야 한다.','그날 밤 검은 가마가 다시 길을 떠났다.']},
 hunt:{
  cut:['마지막 사냥','마지막 화살이 용포를 꿰뚫었다. 갇혀 있던 넋들이 그 구멍으로 빠져나갔다.','꽃잎이 지고, 궐 안의 사람들이 눈을 감았다. 범들이 그 곁에 엎드렸다.','그는 늘 하던 대로 눈을 감겨 주고 절을 했다. 이번에는 범이 아니라 사람에게.'],
  send:['세 번 부르면','“형님.” 세 번째 부르는 소리에, 그는 비로소 대답했다.','아우는 남은 신 한 짝을 찾아 신고 먼저 문을 나섰다. 다른 넋들이 그 뒤를 따랐다.','해가 떴다. 산에서 범이 길게 울었다. 쫓는 소리가 아니라 배웅하는 소리였다.'],
  sit:['산 아래의 범','그가 용상에 앉자 범들이 섬돌 아래 엎드렸다. 꽃잎이 다시 멈췄다.','아우는 이제 어디에도 가지 않는다. 떠나지 못하는 것과 곁에 있는 것은 똑같아 보였다.','이듬해 봄, 손이 묶인 사람들이 다시 골짜기로 들어갔다.']},
 sham:{
  cut:['큰 굿','마지막 방울 소리에 임금이 무릎을 꿇었다. 삼킨 넋들이 하나씩 흰 천에 걸려 올라왔다.','꽃잎이 졌다. 스무 해를 기다린 붉은 손님이, 그제야 대궐 담을 넘었다.','작두는 더 울지 않았다. 돌아오지 못한 이의 굿은, 이것으로 끝났다.'],
  send:['만 번째 이름','사흘 밤낮을 불렀다. 목이 쉬고 방울이 깨지고, 이름 하나가 남았다.','장부의 맨 끝에 적힌, 무당 하나. 그 이름을 부르자 담 너머로 해가 떴다.','그녀가 궐문을 나섰다. 발자국도 하나, 발소리도 하나였다.'],
  sit:['만 가지 신','만 개의 넋이 한 몸에 들었다. 그녀는 아무도 쫓지 않았고, 아무도 보내지 않았다.','꽃잎이 다시 멈췄다. 대궐은 조용하다. 아픈 사람도, 죽는 사람도 없다.','밤마다 검은 가마가 나가, 이름 없는 넋을 하나씩 데려온다.']},
 amh:{
  cut:['마지막 출두','“암행어사 출두야.” 스무 해 동안 조용하던 대궐에 말발굽 소리가 울렸다.','용상이 넘어가고 꽃잎이 졌다. 궐문마다 봉고파직 네 글자가 붙었다.','그는 장부를 펴서 마지막 줄을 적고 덮었다. 임금의 이름이었다.'],
  send:['돌려준 이름','그는 장부를 첫 장부터 폈다. 이름마다 적어 두었던 사연을 소리 내어 읽었다.','마지막 장을 넘기자 해가 떴다. 종이에는 글씨가 하나도 남아 있지 않았다.','빈 도포를 입은 사내가 남대문을 나섰다. 이번에는 열어 볼 편지가 없었다.'],
  sit:['새 장부','그가 용상에 앉자 꽃잎이 다시 멈췄다. 상 위에는 먹이 갈려 있었다.','이제 억울하다는 말은 올라오지 않는다. 적어 올릴 사람이 없으니까.','이듬해 봄, 젊은 선비 하나가 봉한 편지를 들고 남대문을 나섰다.']}};
const endOf=k=>(END[SAVE.hero]||END.mang)[k]||END.mang.cut,seenAny=k=>Object.keys(SAVE.ed).some(i=>i.endsWith('.'+k));
// what is staged for it. Each figure: pictures, which way, which one, where, when he begins to fade and how long that takes
let ACT=null;const PIC_N={cut:'꽃 지는 밤',send:'스무 해 만의 아침',sit:'멈춘 용상'};
function stage(k,home){LV=DGN.makeStage(k);const x=700,y=680,A=[],L=[],put=(n,d,i,u,v,o)=>A.push({n,d,i,x:x+u,y:y+v,...o});MEN.wipe();wipe();H.mk=H.tie=H.kn=null;G.boss=null;E=[];EP=[];FP=[];HZ=[];OB=[];P=[];S=[];AF=[];SO=[];TQ=[];Q=[];DR.length=ZN.length=DU.length=AL.length=WD.length=0;BD=null;BLOT.length=0;G.quiet=0;cam.hurt=cam.rage=0;H.rage=0;H.flash=0;H.st='free';H.jz=0;G.pf=0;useScene(2);ACT={k,home,h:SAVE.hero,t:0,A,L,x,y,cy:y-14,n:0};H.hide=k==='sit';H.x=x+(k==='cut'?6:0);H.y=y+(home?HFOOT:FOOT)[k][form()];
 if(k==='cut'){if(!home)for(let j=0;j<3;j++)for(const g of[-1,1])for(let i=0;i<4;i++)put(['cm_b','cg_b','ce_b','cm_b'][(i+j)&3],g<0?0:4,0,g*(64+i*46),-46+j*46+(i&1)*10,{t0:3.4+R()*5,D:2.2});if(!home)put('cs_b',1,0,-40,-74,{t0:7.4,D:2.4});G.pf=home?1:.02;L.push([x-30,y-150,120,330,.58,.75,1.05],[x+10,y-60,90,240,.44,.58,.80],[x,y-100,30,90,.08,.60,.50])}
 if(k==='send'){if(!home)for(const g of[-1,1])for(let j=0;j<6;j++)for(let i=0;i<5;i++)put(i===0?j%2?'cg_w':'cm_w':i===2&&j%3===1?'ce_w':'cm_w',g<0?0:4,1,g*(88+i*33),-132+j*42+(i&1)*12,{t0:1.6+R()*8,D:3.2});L.push([x,y-262,170,440,1.25,.74,.50],[x-150,y-90,140,320,1.05,.55,.43],[x+150,y-90,140,320,1.05,.55,.43],[x,y+40,130,300,.90,.56,.50]);G.pf=home?1:.02}
 if(k==='sit'){const g_=hunt()?84:62;put('cu_x',6,2,-g_,-128);put('cu_x',6,2,g_,-128);put('cs_w',7,0,-36,-96);for(let j=0;j<4;j++)for(const g of[-1,1]){put((j%2?'cg':'cm')+'_b',2,0,50*g,-42+j*44);put((j%2?'cm':'ce')+'_b',2,0,96*g,-30+j*44);put((j%2?'ce':'cm')+'_b',2,0,192*g,-30+j*47);put((j%2?'cg':'cm')+'_b',2,0,236*g,-44+j*47)}L.push([x,y-190,46,130,.09,.62,.52],[x,y-196,70,180,.72,.36,.13])}
 // what their stories tell of: the hunter's two lie down where he is, and his brother is the first one through the gate
 if(hunt()&&SPR.t_bite){const B=i=>{const c=SAVE.cats[i];return c&&c!=='tc'&&SPR[c+'_bite']?c:i?'tw':'t'},b0=B(0),b1=B(1)===b0?b0==='t'?'tw':'t':B(1),u=H.x-x,v=H.y-y;if(k==='cut'){put(b0+'_bite',1,0,u-50,v+7);put(b1+'_bite',3,0,u+50,v+7)}if(k==='sit'){put(b0+'_bite',7,0,-31,-146);put(b1+'_bite',5,0,31,-146)}if(k==='send'&&!home)put('tc_run',2,0,0,v-52,{t0:4.6,D:3.6,vy:-17,go:1})}
 if(eosa()&&SPR.yj_w){const u=H.x-x,v=H.y-y,q=(n,d,i,a,b,o)=>put(n,d,i,a,b,{tn:15.47,...o});if(k==='cut'){q('hr_w',1,0,u-62,v+12);q('hr_w',3,0,u+62,v+12);q('yj_w',1,0,u-104,v+24);q('yj_w',3,0,u+104,v+24);q('yj_w',2,0,u-34,v+34);q('yj_w',2,0,u+34,v+34)}if(k==='send'){if(home){q('hs_run',2,1,u-46,v-30);q('hs_run',2,3,u+46,v-30)}else for(const[a,b,t]of[[-46,-30,4.2],[46,-30,4.7],[0,-66,5.2]])q('rd_run',2,1,a,v+b,{t0:t,D:3.4,vy:-34,go:1})}/* on the throne he sits without them */}
 resee();snap();look_(1);if(home)for(let i=0;i<40;i++)petals(.05)}
// 무녀's own: long white cloths hang from the dark, knotted as in the rite for the dead. The knots come undone one after another, and a soul goes up from each
const CLOTH=[[-100,-104],[-58,-122],[58,-122],[100,-104]],KNOT=4,untie=(i,j)=>3.2+j*1.9+i*.45,knotZ=(i,j)=>34+j*44+i%2*13,sway=(i,h)=>Math.sin(T*.9+i*1.7+h*3.2)*7*(1-h)+Math.sin(T*2.1+i+h*7)*1.4*(1-h),
 cloths=(a,t)=>{const q=(x,y,w,h,c)=>GFX.fx(0,x,y,0,w,h,0,0,c,c*.98,c*1.06,1);CLOTH.forEach(([u,v],i)=>{const dn=a.home?1:cl((t-.2-i%3*.3)/1.6,0,1),z1=260*(1-dn*dn*(3-2*dn)),y0=a.y+v;
  for(let z=z1;z<260;z+=2.4){const h=z/260,x=a.x+u+sway(i,h),f=Math.sin(h*24+i*2+T*.6),w=Math.min(1,(z-z1+4)/10)*(4.1+f*.7),c=(.47+f*.10-.12*h)*Math.min(1,(1-h)*(a.home?2.6:5));q(x,y0-z,w+1,1.5,.05);q(x,y0-z,w,1.4,c*.62);q(x-w*.24,y0-z,w*.70,1.4,c)}
  if(!a.home&&dn>=1)for(let j=0;j<KNOT;j++){if(t>untie(i,j))continue;const z=knotZ(i,j),x=a.x+u+sway(i,z/260);for(const[d,w]of[[-5,4.6],[-2.5,6.6],[0,7.4],[2.5,6.6],[5,4.6]])q(x,y0-z-d,w+1.1,2.4,.05);for(const[d,w,c]of[[-5,4.6,.50],[-2.5,6.6,.58],[0,7.4,.52],[2.5,6.6,.40],[5,4.6,.30]]){q(x,y0-z+d,w,1.4,c*.62);q(x-w*.22,y0-z+d,w*.72,1.4,c)}}})};
// where the eye rests while it is shown
// how the picture is hung. TOP: how far above (x, y) the view begins; FOOT: where he stands. Each for an upright screen, a wide low one, a wide tall one.
// At an ending the words lie over the lower part. On the first screen (h) the title comes first: upright, the picture begins under it; wide, it stands to the right of it
const TOP={cut:[259,232,300],send:[325,330,404],sit:[293,300,336]},FOOT={cut:[30,-48,-32],send:[-34,-146,-150],sit:[-120,-120,-120]},HTOP={cut:[344,300,344],send:[424,432,474],sit:[346,338,344]},HFOOT={cut:[-52,-40,-26],send:[-148,-120,-108],sit:[-120,-120,-120]},
 form=()=>GFX.vw>GFX.vh?GFX.vh<430?1:2:0,look_=q=>{const a=ACT,i=form(),ty=a.y-(a.home?HTOP:TOP)[a.k][i]-(i?0:a.home?GFX.vh*.27:(GFX.vh-613)*.4)+Math.sin(T*.23)*5,tx=a.x-GFX.vw*(a.home&&i?.77:.5)+Math.sin(T*.17)*6;cam.x+=(hold(tx,WW-GFX.vw)-cam.x)*q;cam.y+=(hold(ty,WH-GFX.vh)-cam.y)*q};
function scene_(dt){const a=ACT;if(!a)return;a.t+=dt;H.mv=false;H.t+=dt;H.a=-Math.PI/2;look_(1-Math.exp(-dt*3));petals(dt);if(G.pf&&G.pf<1)G.pf=Math.min(1,G.pf+dt*.4);
 for(const q of a.A)if(q.t0&&!a.home){const u=a.t-q.t0;if(u>0&&!q.go){q.go=1;const f=SPR[q.n][q.d][q.i];dust(f,q.x,q.y,0,DU.length>1100?14:46,{to:CY,up:1.25,life:1.6,wait:1.4});rise_(q.x,q.y,2)}}
 if(a.k!=='sit'&&(a.n-=dt)<=0){a.n=a.k==='send'?.22:.5;const s=R()<.5?-1:1;if(a.k==='cut'&&a.h==='sham'){if(a.home){const c=pickOf(CLOTH);rise_(a.x+c[0],a.y+c[1]-rr(0,120),1)}}else rise_(a.x+s*rr(20,a.k==='send'?230:150),a.y+rr(-130,70),1)}
 if(a.k==='cut'&&a.h==='sham'&&!a.home)CLOTH.forEach(([u,v],i)=>{for(let j=0;j<KNOT;j++){const q=untie(i,j);if(a.t-dt<q&&a.t>=q){const x=a.x+u+sway(i,knotZ(i,j)/260),y=a.y+v-knotZ(i,j);for(let n=0;n<2;n++)S.push({k:4,x:x+rr(-3,3),y:y-n*7,rot:-Math.PI/2+rr(-.2,.2),sx:17,sy:10,life:rr(1.1,1.5),t:0,c:GHO,a:1.1,p:[0,0,0,0],sd:R()*9,v:rr(50,80)});SND.play('cloth');if(i===3)SND.play('jingle')}}});
 if(a.k==='sit'&&R()<dt*5)part(a.x+rr(-26,26),a.y-170,rr(30,70),0,0,rr(10,30),.8,CY,.2,1.3,-10)}
function drawAct(vis){const a=ACT,t=a.t;for(const q of a.A){const u=q.t0?a.home?.35+.3*Math.abs(Math.sin(q.x)):cl((t-q.t0)/q.D,0,1):0,f=SPR[q.n][q.d];if(u>=1||!vis(q.x,q.y,80))continue;GFX.spr(f[q.vy?(t*7|0)%f.length:q.i],q.x,q.y+(q.vy||0)*Math.max(0,t-1.2),q.vy&&!q.tn?4+Math.sin(T*3)*2:0,0,0,u,0,999,1,q.tn||0)}if(a.k==='cut'&&a.h==='sham')cloths(a,t);const w=a.k==='send'?a.home?1:cl(.30+t*.09,0,1):1;for(const l of a.L)GFX.light(l[0],l[1],l[2],l[3],l[4]*w,l[5]*w,l[6]*w);
 if(a.k==='sit'){GFX.spr(SPR['p_sit'+({hunt:1,sham:2,amh:3}[SAVE.hero]||0)],a.x,a.y-206+.5);const p=a.home?a.t%26-4:a.t-7;if(p>0&&p<14){const y=a.y-92+p*34,x=a.x,g={x,y,a:Math.PI/2};GFX.spr(SPR.cy_w[6][0],x,y,17+Math.abs(Math.sin(T*7))*1.6);for(let i=0;i<4;i++){const[u,v]=slotOf(g,i);GFX.spr(SPR.cb_w[6][(T*8+i|0)%6],u,v)}GFX.light(x,y+20,36,120,.5,.10,.08)}}
 for(const p of PT)if(p.z>0||p.g<2.6||p.g*9%1<.6)GFX.spr(SPR['p_pt'+p.k],p.x,p.y,p.z)}
// after the last blow: the words, once for each; after that only its name goes by
function ending(next){const k=G.ch||'cut',id=SAVE.hero+'.'+k,first=!SAVE.ed[id],T_=endOf(k),nw=!seenAny(k);SAVE.ed[id]=(SAVE.ed[id]||0)+1;SAVE.nw=k;SAVE.nwh=[];tally('e_'+k);store();if(!first){say(T_[0],T_[1].length<34?T_[1]:'');return later(2.2,next)}
 tell(k,()=>{next();if(nw)note(`첫 화면 그림 "${PIC_N[k]}"을 얻었어요. 설정에서 바꿀 수 있어요`,'good')})}
// the scene itself, for the first time or once more at the storyteller's
function tell(k,next){const T_=endOf(k);fadeIn();stage(k);show('fin');SND.play(k==='sit'?'shut':'bell');const b=$('fi-l'),L=[];$('fi-h').textContent=T_[0];b.textContent='';for(let i=1;i<4;i++){const p=mk('p','',T_[i]);b.append(p);L.push(p)}let n=0,tm=0;const more=()=>{clearTimeout(tm);if(n<L.length){L[n++].className='on';SND.play('brush');tm=setTimeout(more,n<L.length?4200:900)}else{$('fi-go').className='go px on'}};$('fi-go').className='go px';tm=setTimeout(more,900);
 $('fin').onclick=e=>{if(state!=='fin')return;if(e.target===$('fi-go')&&n>=L.length){clearTimeout(tm);$('fin').onclick=null;SND.play('click');fadeIn();state='play';next()}else more()}}
// the picture behind the first screen, if one was won and chosen
const homeOn=()=>{const k=SAVE.hm;return k&&PIC_N[k]&&seenAny(k)?k:''};
return{load,ready,KINDS,NAMED,WAVE,pack,guardYard,step,wipe,born,arrive,release,spilt,fall,reap,snip,body,soft,leave,lying,close:close_,stand,ground,above,hideDraw,mood,choose,ending,tell,stage,scene:scene_,drawAct,petals,homeOn,wayN,seenAny,END,PIC_N,WAYS,get DN(){return DN},get TH(){return TH},get ACT(){return ACT},set ACT(v){ACT=v;if(!v)H.hide=0},get HA(){return HA},get HN(){return HN},get TB(){return TB},get CL(){return CL},get world(){return{DN,TH,LN,HN,HA,TB,CL,SH,PT,ACT,w:{...W}}},set world(v){({DN,TH,LN,HN,HA,TB,CL,SH,PT,ACT}=v);Object.assign(W,v.w)},get W(){return W}}})();
// ---- enemy kinds
const KIND={g:{n:'원귀',hp:24,sp:40,r:8,dmg:7,reach:27,w:'g_walk',a:'g_atk',wf:9,at:[.24,.14,.12,.25],m:1,sou:1},b:{n:'역병 도적',hp:36,sp:48,r:8,dmg:10,reach:27,w:'b_walk',a:'b_atk',wf:10,at:[.22,.16,.08,.3],m:1.1,sou:1},d:{n:'들개',hp:16,sp:96,r:8,dmg:6,reach:42,w:'d_walk',a:'d_atk',wf:15,at:[.16,.08,.18,.22],m:.8,sou:1},o:{n:'두억시니',hp:1900,sp:36,r:24,dmg:34,reach:70,w:'o_walk',a:'o_atk',wf:7,at:[.3,.32,.16,.07,.2,.45],m:14,sou:14,big:1},
 v:{n:'갓 쓴 원귀',hp:34,sp:36,r:8,dmg:9,reach:27,w:'v_walk',a:'v_atk',wf:8,at:[.28,.16,.12,.28],m:1.1,sou:1,gh:1},
 k:{n:'꼭두',hp:20,sp:108,r:7,dmg:8,reach:34,w:'k_walk',a:'k_atk',wf:14,at:[.18,.1,.14,.22],m:.8,sou:1,dry:1},
 m:{n:'목탁귀',hp:30,sp:46,r:9,dmg:9,reach:235,w:'m_walk',a:'m_atk',wf:5,at:[.36,.16,.22,.35],m:.9,sou:2,gh:1},
 s:{n:'무너진 사천왕상',hp:900,sp:32,r:23,dmg:26,reach:78,w:'s_walk',a:'s_atk',wf:6,at:[.36,.36,.16,.07,.25,.5],m:20,sou:10,big:1,dry:1},
 z:{n:'목 없는 주지',hp:4700,sp:38,r:24,dmg:24,reach:110,w:'z_walk',a:'z_atk',wf:5,at:[.32,.32,.14,.07,.22,.4],m:30,sou:20,big:1,gh:1}};KIND.g.gh=1;
const CAPS=[60,140,260],DC=[.8,1,1.4],DN=['쉬움','보통','어려움'],
 // by difficulty: health, blows, luck with fine things, how many are 독 오른 요괴
 HM=[.8,1,1.4],AM=[.75,1,1.35],LK=[.6,1,1.6],CH=[0,.007,.022],
 DT=['적이 0.6배만 나오고 약해요. 엽전은 20% 적고, 명품과 신물은 덜 나와요.','적도 보상도 기본이에요. 독 오른 적이 가끔 나와요.','적이 1.5배로 나오고, 체력 40%, 공격 35% 더 세요. 독 오른 적도 자주 나와요. 대신 엽전 40% 더, 명품과 신물 확률은 1.6배예요.'];
// 독 오른 요괴: one of three natures, each to be met differently
const ODD={fast:{n:'날랜',c:[.95,.85,.25]},hard:{n:'단단한',c:[.45,.6,1.2]},boom:{n:'터지는',c:[1.2,.35,.1]}};
// Named foes: the people whose souls the 망나니 carries. One waits in each lap, in this order, and fights with what the soul does.
const NAMED=[
 {q:'clown',n:'줄 타는 광대',s:'웃으면서 칼을 던진다',w:'g',hp:700,sp:54,c:[.95,.85,.25]},
 {q:'killer',n:'그림자 자객',s:'등 뒤를 조심해라',w:'k',hp:750,sp:66,c:[.5,.55,1.1]},
 {q:'thief',n:'화적 두목',s:'제 무리를 부른다',w:'b',hp:1100,sp:44,c:[.5,1.1,.4]},
 {q:'general',n:'목 잘린 장수',s:'곧장 밀고 들어온다',w:'b',hp:1100,sp:40,c:[1.2,.45,.12]},
 {q:'rebel',n:'역적',s:'죽은 자들을 부추긴다',w:'v',hp:1100,sp:42,c:[1.2,.2,.3]},
 {q:'shaman',n:'작두 무당',s:'부르면 끌려간다',w:'g',hp:1150,sp:40,c:[.35,1.1,.95]}];
for(const x of NAMED)KIND['n_'+x.q]={...KIND[x.w],w:`nm_${x.q}_w`,a:`nm_${x.q}_a`,c:`nm_${x.q}_c`,gh:0,dry:0,wf:{killer:12,clown:10}[x.q]||8,n:x.n,hp:x.hp,sp:x.sp,r:13,dmg:16,m:9,sou:12,big:1,nm:x,at:[.2,.25,.1,.25]};
Object.assign(KIND,BEOM.KINDS,MEN.KINDS,COURT.KINDS);KIND.o.ai=FOE.ogre;KIND.s.ai=FOE.statue;KIND.o.fr=KIND.s.fr=FOE.frame;
// 원한: a burden picked on each further lap; all that were picked stay, and each brings more luck
const CU={
 rise:{n:'되살아나는 원한',t:'벤 적 다섯 가운데 하나가 다시 일어난다',l:1.25},
 rush:{n:'날뛰는 원한',t:'많이 다친 적이 70% 빨라진다',l:1.15},
 blood:{n:'독 오른 원한',t:'독 오른 적이 3배로 나온다',l:1.15},
 blind:{n:'눈먼 원한',t:'어둠이 내려 가까운 곳만 보인다',l:1.3},
 abbot:{get n(){return plc().bs+'의 원한'},get t(){return `${jo(plc().bs,'이','가')} 처음부터 거센 모습으로 싸운다`},l:1.15}};
const plc=()=>PLACES[G.pl||0],namedAt=l=>G.pl?ART_[G.pl].NAMED[(G.hj+l)%3]:NAMED[(G.hi+l)%NAMED.length],huntIx=()=>Math.max(0,NAMED.findIndex(x=>x.q===SAVE.hunt)),huntJx=pl=>{if(pl===2){const i=MEN.NAMED.findIndex(x=>x.q===SAVE.hx);return i<0?(SAVE.nx||0)%3:i}if(pl>1)return(SAVE.nz||0)%3;const i=BEOM.NAMED.findIndex(x=>x.q===SAVE.hb);return i<0?(SAVE.nj||0)%3:i};
// the places beyond the temple bring people, and pictures, of their own; each opens when the lord of the one before has been cut down once
const ART_=[null,BEOM,MEN,COURT],WON=['abbot','lord','form','king'],PLK='avxk',opened=i=>!i||(SAVE[WON[i-1]]||0)>0,drawn=i=>!i||ART_[i].ready();
const cur=k=>G.cu.includes(k),cuL=()=>G.cu.reduce((a,k)=>a*CU[k].l,1);
const odd=(e,q)=>{e.q=q;e.hp=e.mx=e.mx*4.5;if(q==='fast')e.sv*=1.55;return e};
let EP=[],FP=[],HZ=[],OB=[],FO=[];
let G,H,E=[],P=[],Q=[],S=[],AF=[],SO=[],TQ=[],cam={x:300,y:200,kt:-9,kn:0,ka:0,amp:0,lx:0,ly:0,pz:0,ca:0,ln:0,inv:0,ik:0,sp:0},BLOT=[],T=0,state='title',dens=1,hs=0,slow=0,fps=60,shown={};
const inp={x:0,y:0,atk:false,mouse:null,mx:0,my:0,want:{}};
let ST=wear(),DR=[],ZN=[],BD=null,AL=[],WD=[];
// 범사냥꾼: CT the two that walk with him, AR arrows, TR snares, LG falling logs, RK rockets, PK the herd, RG the drive
let CT=[],AR=[],TR=[],LG=[],RK=[],PK=[],RG=null,foe=null,FR=[],GP=[],GC=[],OW=[],GB=null,BI=null,HF=[];const hunt=isHunt,AMB=[1.7,.85,.2],AMD=[1.2,.5,.08];
const newMan=()=>({x:550,y:330,a:Math.PI/2,st:'free',t:0,hp:ST.hp,combo:0,ct:0,inv:0,vx:0,vy:0,rage:0,soul:0,run:0,flash:0,cd:{dash:0,spin:0,pull:0,roll:0},hits:0,ht:0});
let G0_=0;const reset=()=>{ST=wear();DR.length=ZN.length=AL.length=WD.length=0;BD=null;H=newMan();G={pl:0,depth:0,revived:0,kills:0,best:0,time:0,spawn:0,nextO:90,boss:null,cap:0,pw:{},floor:0,loop:0,bt:1,fz:0,ba:0,won:0,nb:0,nc:0,cu:[],ch:'',nf:0,nd:0,hi:huntIx(),hj:huntJx(1),hf:0,hb:0,t0:0,rk:0,kt:[]};EP=[];FP=[];HZ=[];OB=[];E=[];P=[];Q=[];S=[];AF=[];SO=[];TQ=[];FO=[];hs=slow=0;DU.length=0;MEN.wipe();COURT.wipe();if(G0_){SHAM.wipe();EOSA.wipe()}catIn()};
// ---- effects
const fxs=(k,x,y,rot,sx,sy,life,c,a,p=[0,0,0,0],o={})=>S.push({k,x,y,rot,sx,sy,life,t:0,c,a,p,sd:R()*50,...o});
const part=(x,y,z,vx,vy,vz,life,c,a,s=1,gr=260,k=0)=>{if(P.length<900)P.push({x,y,z,vx,vy,vz,life,t:0,c,a,s,gr,k})};
const RC=[[.5,.46,.4],[.2,.55,1.1],[1.2,.75,.15],[1.5,.32,.14]];
const CY=[.30,.95,.82],INK=[.035,.01,.02],BL=[.34,.02,.04],DRY=[.26,.22,.22],RED=[1,.22,.14],EMB=[1,.5,.14],PALE=[.5,.8,.95],GHO=[.34,1.15,.95];
// Shake: one short, damped push along the blow. No random jitter, no tilt, never stacked, and plain hits do not move the screen.
const SHK=[0,.42,1];
const shake=(n,a=R()*TAU)=>{const k=SHK[OPT.shake];if(!k||n<5||T-cam.kt<.24&&n<=cam.kn)return;cam.kt=T;cam.kn=n;cam.ka=a;cam.amp=Math.min(5,n*.36)*k};
const punch=(z,ca=0,ln=0)=>{const k=SHK[OPT.shake];if(z<.05)return;cam.pz=Math.max(cam.pz,z*.22*k);cam.ca=Math.max(cam.ca,ca*.4*k);cam.ln=Math.max(cam.ln,ln*(k<1?.6:1)*(k?1:0))};
// the pause on a hit. 세게 halts everything for a few frames; 약하게 halts only what was struck, and everything for two frames on the heaviest blows
let stT=0;const stop=(t,heavy)=>{if(OPT.hit===2){hs=Math.max(hs,t);return}if(!OPT.hit||!heavy||T-stT<.6)return;stT=T;hs=Math.max(hs,.03)};
const inkFlash=()=>{if(cam.ik<=0&&OPT.shake===2){cam.inv=.055;cam.ik=1.5}};
const blot=n=>{for(let i=0;i<n&&BLOT.length<9;i++){const s=R()<.5,e=R()<.5?rr(-.02,.13):rr(.87,1.02);BLOT.push({u:s?e:R(),v:s?R():e,r:rr(14,40),t:0,sd:R()*90})}};
const num=(x,y,v,big)=>{if(!big&&v<13&&Q.length>8)return;if(Q.length>24)Q.shift();Q.push({x:x+rr(-7,7),y,z:rr(34,44),v:String(Math.round(v)),t:0,big})};
const lvl=k=>G.pw[k]||0;
const splat=(x,y,s,gh)=>{const c=gh===2?[.03,.028,.034]:gh?[.02,.05,.06]:R()<.55?[.085,.006,.012]:[.02,.008,.014];GFX.decal(x,y,s,R()*90,c[0],c[1],c[2],rr(.7,.92))};
const after=(f,x,y,z=0)=>{AF.push({f,x,y,z,t:0});dust(f,x,y,z,34,{wait:.12,up:1.2,life:.9,to:sham()?H.gd==='gen'?GG:VI:eosa()?MO:H.rage>0?RED:CY})};
// body dust: single art pixels lifted off a sprite, keeping their colour, that climb and go out
let DU=[];const DMAX=1500;
const dust=(f,x,y,z,n,o={})=>{const I=GFX.pixOf(f);if(!I)return;for(let i=0;i<n&&DU.length<DMAX;i++){let u=0,v=0,q=-1;for(let t=0;t<7;t++){u=R()*f[2]|0;v=R()*f[3]|0;const j=((f[1]+v)*I.width+f[0]+u)*4;if(I.data[j+3]>0){q=j;break}}if(q>=0&&o.top&&R()<.8)while(v>0&&I.data[q-I.width*4+3]>0){v--;q-=I.width*4}if(q>=0&&I.data[q+3]<255&&v+1<f[3])q+=I.width*4;if(q<0)continue;let lx=u-f[4],ly=v-f[5];
  if(o.ca!==undefined&&lx*Math.cos(o.ca)+(ly+14)*Math.sin(o.ca)<0)continue;if(o.rot){const c=Math.cos(o.rot),s=Math.sin(o.rot),a=lx*c-ly*s;ly=lx*s+ly*c;lx=a}
  const k=I.data,g=v=>v/255*v/255*1.5+.012,L=rr(.45,1.05)*(o.life||1);DU.push({x:x+lx/PQ,y,z:z-ly/PQ,vx:(o.vx||0)*rr(.5,1)+rr(-5,5),vz:rr(16,46)*(o.up||1),t:-R()*(o.wait||0),life:L,c:[g(k[q]),g(k[q+1]),g(k[q+2])],to:o.to||CY,ph:R()*TAU})}};
// sparks that rise from a blade forged to +10 or +15
const GOLD=[1.5,.95,.30],glint=(f,x,y,z,n,g)=>{const L=f.g;if(L)while(n-->0&&DU.length<DMAX){const i=(R()*L.length/2|0)*2,c=g>1?CY:GOLD;DU.push({x:x+L[i]/PQ,y,z:z-L[i+1]/PQ,vx:rr(-4,4),vz:rr(14,g>1?44:28),t:0,life:rr(.4,g>1?1.1:.7),c,to:c,ph:R()*TAU})}},myShine=()=>WEAR.shineOf(SAVE.eq[slots()[0]]);
const later=(d,f)=>TQ.push([d,f]);
reset();
// ---- hero
// where something was last heard: a blind man in the palace strikes there
const noise_=(x,y)=>{if(G.pl===3)H.nz={x,y,t:T}};
const frame=()=>{const d=dirOf(H.a),s=H.st;if(hunt())return hframe(d,s);if(sham())return SHAM.frame(d,s);if(eosa())return EOSA.frame(d,s);
 if(s==='atk'){const A=SPR['h_a'+H.combo][d],tm=ATK[H.combo].f;let t=H.t,i=0;while(i<tm.length-1&&t>tm[i])t-=tm[i++];return A[i]}
 if(s==='spin')return H.lp>0?SPR.h_dash[d][1]:SPR.h_spin[dirOf(H.sa)][0];if(s==='dash'||s==='blink'||s==='ram')return SPR.h_dash[d][H.t<.05?0:1];if(s==='roll')return SPR.h_roll[d][Math.min(7,H.t/.055|0)];
 if(s==='cast'||s==='burst')return SPR.h_cast[d][Math.min(3,H.t/.07|0)];if(s==='dead')return SPR.h_die[d][Math.min(3,H.t/.16|0)];
 return H.mv?SPR.h_run[d][(H.run|0)%8]:SPR.h_idle[d][(T*5|0)%4]};
const ATK={1:{f:[.045,.035,.03,.035,.06,.09],hit:.08,r:62,arc:2.5,dm:15,kb:120,s:1},2:{f:[.04,.035,.03,.035,.06,.09],hit:.075,r:64,arc:2.6,dm:16,kb:120,s:-1},3:{f:[.05,.07,.05,.03,.035,.045,.07,.13],hit:.18,r:82,arc:4.6,dm:32,kb:330,s:1}};
const near=(R0,a,sp)=>{let b=null,bd=R0;for(const e of E){if(e.dead||e.sp>0)continue;const d=dist(H.x,H.y,e.x,e.y)-e.k.r*.6;if(d>bd)continue;if(sp&&Math.abs(wrap(ang(H.x,H.y,e.x,e.y)-a))>sp)continue;b=e;bd=d}return b};
const aim=()=>{if(inp.mouse&&!touch)return Math.atan2((inp.my-H.y+14)/KD,inp.mx-H.x);const mv=Math.hypot(inp.x,inp.y)>.2,a=mv?Math.atan2(inp.y/KD,inp.x):H.a;const e=near(95,a,mv?1.1:0)||near(mv?0:150,0,0)||!mv&&COURT.body(H.x,H.y,120);return e?ang(H.x,H.y,e.x,e.y):a};
// how strong a worn relic is: 0 not worn, 1, 2 from +10, 3 at +15
const tier=u=>ST.pw[u]||0,has=(k,n)=>ST.sk[k]>=n,sm=k=>1+ST.sk[k]*SKO[k].d;
const mul=()=>(H.rage>0?1.8:1)*(H.em>0?1.3:1),big=()=>(H.rage>0?1.42:1)*(1+.13*lvl('wide')),bells=()=>Math.min(2,tier('bell')),lv=()=>(H.rage>0?4:Math.max(has('soul',3)?1:0,Math.min(4,H.soul/25|0)))+bells();
const mang=()=>!hunt()&&!sham()&&!eosa(),deeper=e=>{const n=e.wu>T?e.wo:0;e.wo=Math.min(10,n+1);e.wu=T+4;if(e.wo===10&&n===9){tally('deep');SND.play('deep');fxs(2,e.x,e.y,0,70,70*KD,.4,RED,.9);fxs(3,e.x,e.y-26,0,60,54,.22,RED,1);for(let i=0;i<12;i++)part(e.x+rr(-10,10),e.y,rr(16,40),rr(-90,90),rr(-50,50),rr(30,110),rr(.35,.6),[.5,.02,.04],1,rr(1,2));shake(6)}};
// each cut leaves a stroke of ink with ember in it, for as long as it counts: the same on beast, man and stone, for no man bleeds here. Only where there is a body: of a few places for each, the first that is not air
const flesh=(f,x,z)=>{const I=GFX.pixOf(f),u=Math.round(f[4]+x*GFX.PQ),v=Math.round(f[5]-z*GFX.PQ);return!!I&&u>1&&v>1&&u<f[2]-2&&v<f[3]-2&&I.data[((f[1]+v)*I.width+f[0]+u)*4+3]>0&&I.data[((f[1]+v)*I.width+f[0]+u+(u>f[4]?2:-2))*4+3]>0};
const gashes=(e,z,f=efr(e))=>{if(!f)return;const A=Math.min(1,(e.wu-T)/.7),h=cl((e.k.r||16)/17,.9,1.6),q=e.wo>9?1.15+.35*Math.sin(T*9):.9,c=[1.5*q,.10*q,.07*q];for(let i=0;i<e.wo;i++){let x=0,y=-1;for(let k=0;k<6;k++){const a=(i*61+k*29+7)%100/100,b=(i*43+k*57+19)%100/100;x=(a-.5)*f[2]*.62/GFX.PQ;y=(.20+b*.50)*f[3]/GFX.PQ;if(flesh(f,x,y))break;y=-1}if(y<0)continue;GFX.fx(18,e.x+x,e.y-y-z,i%3===1?.30+((i*37)%100)/100*.5:-1+((i*71)%100)/100*.75,(9+i%3*2)*h,2.7*h,0,i,...c,A,0,0,0,0)}if(e.wo>9)GFX.fx(3,e.x,e.y-26*h,0,38*h,34*h,0,0,...RED,.05*q*A)};
// a drop of blood on its way to him: a round head with a wet light on it, and behind it a tail that thins out
const drop_=s=>{const x=Math.round(s.x),y=Math.round(s.y-s.z),c=Math.cos(s.a),n=Math.sin(s.a),L=s.t<0?0:Math.min(6,1+s.v*.014|0),q=s.t<0&&s.t<-.12?1:0,R_=(w,h,...k)=>GFX.fx(0,x-w/2,y-h/2,0,w,h,0,0,...k);for(let i=L;i>0;i--){const w=i<3?3:i<5?2:1,f=.95-i*.12;GFX.fx(0,x-c*(i*2.3+1)-w/2,y-n*(i*2.3+1)-w/2,0,w,w,0,0,.85*f,.008,.016,.95)}R_(6-q*2,4-q*2,.045,.001,.006,1);R_(4-q*2,6-q*2,.045,.001,.006,1);if(q){R_(2,2,1.2,.02,.03,1);return}R_(4,2,1.25,.016,.024,1);R_(2,4,1.25,.016,.024,1);GFX.fx(0,x-1,y-1,0,1,1,0,0,1.7,.75,.65,1)};
let spk=0;function hurt(e,dm,a,kb,o={}){if(e.dead||e.sp>.25||e.hid&&e.k.nm)return false;const crit=H.cr>0||R()<ST.crit+.08*lvl('vital');if(e.vu>T)dm*=1.5;if(e.k.bs&&hunt())dm*=1.12;if(e.fr>0)dm*=1.5;if(e.cu>T)dm*=1.4+.03*ST.sk.spin;if(e.lu>T)dm*=1.3;if(e.br_>T)dm*=1.4;if(e.wu>T)dm*=1+.05*e.wo;if(o.bg&&e.k.big)dm*=o.bg;dm*=rr(.88,1.14)*(crit?o.gs&&(tier('bell')>2||tier('coin')>2)?3.6:1.8:1)*mul()*ST.atk*(e.q==='hard'?.5:1);if(crit&&ST.u.has('claw'))H.cd.dash=Math.max(0,H.cd.dash-(tier('claw')>1?.5:.3));if(e.sh>0&&MEN.guard(e,dm,a,o))return true;if(e.k.un)dm*=COURT.soft(e);e.hp-=dm;e.fl=o.dot?.45:o.qt?.4:o.spin&&!e.k.big?.5:1;if(e.cu>T&&!o.mi&&ST.u.has('mirror'))SHAM.mirror(e,dm);if(o.dot){if(OPT.dmg===2||OPT.dmg&&e.k.big)num(e.x,e.y,dm,0);if(e.hp<=0)kill(e,a,o);return true}const m=e.k.m;e.vx+=Math.cos(a)*kb/m;e.vy+=Math.sin(a)*kb/m*KD;if(!e.k.big&&!(e.id==='p'&&e.st==='atk'&&!e.pt&&e.t>.2&&!o.stun)){const w_=e.st==='hit'?e.t:0;e.st='hit';e.t=Math.max(w_,.16+(o.stun||0));if(OPT.hit!==2&&!o.fl&&!(e.hs>0)&&!(e.hc>0)){e.hs=o.spin?.03:crit?.09:.06;e.hc=.2}}
 if(!o.nn){if((OPT.dmg===2||OPT.dmg&&(crit||e.k.big))&&(!o.spin||e.k.big||spk<5))num(e.x,e.y,dm,crit&&!(o.spin&&!e.k.big)||o.gd);H.hits++}H.ht=2.2;if(H.hits>G.best)G.best=H.hits;
 if(!o.fl&&lvl('bleed'))opened_(e);if(e.k.big&&!o.gs&&!o.fl&&(o.cut||o.spin||o.my)&&mang())deeper(e);
 const z=20*(e.k.big?1.7:1);if(!o.qt&&(crit&&!o.spin||spk++<4)&&S.length<130)fxs(5,e.x+rr(-4,4),e.y-z,a+rr(-.5,.5)*(KD),crit?44:27,crit?3.6:2.2,crit?.13:.09,crit?[2.4,1.9,.9]:[1.8,2,1.9],1);if(crit&&!o.qt&&!o.spin&&S.length<130)fxs(5,e.x,e.y-z,a+1.4,26,2.6,.11,[2.4,1.9,.9],1);e.jx=1;for(let i=0;i<(o.qt?1:crit?5:3);i++){const b=a+rr(-.7,.7),s=rr(130,340);part(e.x,e.y,z,Math.cos(b)*s,Math.sin(b)*s*KD,rr(20,110),rr(.10,.22),crit?[1,.95,.8]:[.8,1,.95],1,rr(1.2,2),120,5)}
 const gh=e.k.gh,DC=e.k.dry?DRY:BL;for(let i=0;i<3;i++){const b=a+rr(-.8,.8),s=rr(40,170);part(e.x,e.y,z,Math.cos(b)*s,Math.sin(b)*s*KD,rr(40,150),rr(.3,.6),gh?[.12,.4,.38]:DC,gh?.5:1,R()<.4?1.5:1)}
 if(e.hp<=0)kill(e,a,o);else if(lvl('neck')&&!o.fl&&!e.k.big&&e.hp<e.mx*[0,.12,.18,.25][lvl('neck')]){fxs(5,e.x,e.y-24,a+.2,34,3,.13,RED,1.1);kill(e,a,{...o,nk:1})}return true}
// 마르지 않는 피: a share of all the life it has, twice a second. On the small ones every cut opens it further, up to six times over
const opened_=e=>{const q=e.wd,D=[0,4,7,10][lvl('bleed')];if(q&&q.t>T){q.t=T+D;if(!e.k.big&&q.n<6)q.n++}else e.wd={t:T+D,k:T+.5,n:1}};
function bleeds(){for(const e of E){const q=e.wd;if(!q||e.dead)continue;if(q.t<T){e.wd=null;continue}if(T<q.k||e.sp>0||e.hid&&e.k.nm)continue;q.k=T+.5;const v=e.mx*(e.k.big?.0025:.005*q.n);e.hp-=v;const gh=e.k.gh;for(let i=0;i<Math.min(3,1+q.n/3);i++)part(e.x+rr(-6,6),e.y,rr(8,22),rr(-14,14),rr(-9,9),rr(0,26),.45,gh?[.12,.4,.38]:e.k.dry?DRY:BL,gh?.5:1,1.4);if(R()<.10)splat(e.x+rr(-6,6),e.y+rr(-4,4),rr(2,4.5),gh);if(e.k.big&&OPT.dmg)num(e.x,e.y,v,0);
  if(e.hp<=0)kill(e,rr(0,TAU),{dot:1})}}
function bleedOn(e){let n=0;for(const o of E)if(n<3&&o!==e&&!o.dead&&o.sp<=0&&!(o.wd&&o.wd.t>T)&&dist(e.x,e.y,o.x,o.y)<80){n++;o.wd={t:T+6,k:T+.5,n:3};if(S.length<130)fxs(5,(e.x+o.x)/2,(e.y+o.y)/2-14,Math.atan2(o.y-e.y,o.x-e.x),dist(e.x,e.y,o.x,o.y)/2,1.8,.16,RED,.9)}}
function kill(e,a,o){if(e.k.un&&COURT.fall(e,a,o))return;e.dead=true;if(e.lz>0)e.z=aloft(e);G.kills++;if(e.wd&&e.wd.t>T&&lvl('bleed')>2)bleedOn(e);if(sham())SHAM.fell(e);else if(eosa())EOSA.fell(e);if(e.k.hm)MEN.fell(e,o);if(e.mad>0&&H.st!=='dead')later(.06,()=>grudge(e));if(LV)counted(e,o);if(H.rage>0&&has('rage',6)&&H.rx<5){H.rage=Math.min(H.rm,H.rage+.1);H.rx+=.1}H.hp=Math.min(ST.hp,H.hp+(e.k.big?18:.12)+ST.leech+.2*lvl('blood'));loot(e);if(!e.k.big&&!e.rz&&LV&&e.rm&&!e.rm.fell&&cur('rise')&&R()<.2){const q=spawn(e.id,e.x,e.y,e.rm);q.rz=1;q.hp=q.mx=q.mx*.6}const fl=lvl('flame');if(fl&&!o.fl&&R()<.08+.10*fl)later(.05,()=>burst(e.x,e.y,50,(12+4*fl)*deep(),EMB,{fl:1}));if(ST.u.has('fuse')&&!o.rk&&(G.fu=(G.fu||0)+1)>=(tier('fuse')>1?10:15)){G.fu=0;later(.1,rockets)}if(ST.u.has('boom')&&(o.spin||o.cut&&tier('boom')>1||o.bl&&o.bl<5&&tier('boom')>2)&&boomOk())later(.07+.05*(o.bl||0),()=>blast(e.x,e.y,(o.bl||0)+1));if(tier('claw')>2&&!o.gs&&(H.st==='dash'||H.st==='blink'||H.st==='ram')){if(!(H.cr>0)){fxs(2,H.x,H.y,0,48,48*KD,.35,RED,.9);SND.play('ready')}H.cr=3}if(o.pz)MEN.spread(e,o.pz);if(e.bo>T)MEN.tug(e);if(o.zn&&o.zn<3&&tier('fire')>2&&ZN.length<64)for(let i=0;i<2;i++){const b=i/2*TAU+rr(0,2);flame(e.x+Math.cos(b)*rr(14,30),e.y+Math.sin(b)*rr(9,19),-i*.03,o.zn)}if(G.hk&&G.hq>0&&!e.k.big){G.hq--;AL.push({x:e.x,y:e.y,a:rr(0,TAU),t:4,c:.25,k:0,w:0,tc:1,m:.7*sm('dash')});fxs(3,e.x,e.y-14,0,30,34,.25,FIREC.tc[0],.8)}const f=efr(e),gh=e.k.gh||(e.k.dry?2:0),DC=e.k.dry?DRY:BL,B=e.k.big,cut=a+Math.PI/2+rr(-.5,.5);
 if(B){hs=.2;slow=1.2;shake(15);punch(.10,4,1);inkFlash();buzz([60,40,120]);blot(5);SND.play('roar');SND.play('slam');G.boss=E.find(q=>q!==e&&!q.dead&&q.k.big)||null;for(let i=0;i<3;i++)later(i*.12,()=>fxs(2,e.x,e.y-10,0,110+i*30,(110+i*30)*KD,.6,CY,.6));for(let i=0;i<7;i++)splat(e.x+rr(-50,50),e.y+rr(-30,30),rr(18,40),0)}
 // 떨어지는 목: the head goes one way, and what is under it stands a moment longer
 if(e.low){}else if(o.nk&&P.length<700&&AF.length<120){const v=rr(50,110);AF.push({f,x:e.x,y:e.y,z:e.z||0,t:0,half:1,ca:-Math.PI/2,cd:e.k.hm?12:7,vx:Math.cos(a)*v,vy:Math.sin(a)*v*KD,vz:rr(130,190),vr:rr(4,8)*(Math.cos(a)<0?-1:1),rot:0,life:rr(.8,1.1),fl:1},{f,x:e.x,y:e.y,z:e.z||0,t:0,half:1,ca:Math.PI/2,cd:e.k.hm?-12:-7,vx:Math.cos(a)*18,vy:Math.sin(a)*11,vz:10,vr:rr(-.8,.8),rot:0,life:rr(.7,.9),fl:1});for(let i=0;i<8;i++)part(e.x,e.y,24,rr(-30,30),rr(-18,18),rr(70,190),rr(.35,.6),gh===1?[.12,.4,.38]:DC,gh===1?.5:1,1.5)}
 else if(e.k.hm&&P.length<700&&AF.length<120){const s=(o.pw||1)*rr(60,120);AF.push({f,x:e.x,y:e.y,z:e.z||0,t:0,half:1,ca:0,cd:-999,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.62,vz:rr(70,130),vr:(Math.cos(a)<0?-1:1)*rr(1.6,3.2),rot:0,life:rr(.6,.95)*(B?1.7:1),fl:1});if(!B&&!e.fr&&(e.id==='p'||e.id==='r'))AF.push({f:SPR[e.id==='p'?'p_hatp':'p_gat'],x:e.x,y:e.y,z:30,t:0,half:1,ca:0,cd:-99,vx:Math.cos(a)*s*.7+rr(-30,30),vy:Math.sin(a)*s*.4,vz:rr(120,190),vr:rr(-6,6),rot:0,life:rr(.8,1.2),fl:0});for(let i=0;i<(B?26:6);i++){const b=a+rr(-.9,.9),v=rr(60,230);part(e.x,e.y,rr(10,30),Math.cos(b)*v,Math.sin(b)*v*KD,rr(40,170),rr(.4,.8),INK,1,R()<.4?2.4:1.4)}}
 else if(P.length<700&&AF.length<120){const s=(o.pw||1)*rr(60,130);for(const q of[1,-1]){const n=cut+(q>0?0:Math.PI);AF.push({f,x:e.x,y:e.y,z:e.z||0,t:0,half:1,ca:Math.atan2(Math.sin(n),Math.cos(n)),cd:0,vx:Math.cos(a)*s+Math.cos(n)*rr(18,50),vy:(Math.sin(a)*s*.7+Math.sin(n)*18)*KD,vz:rr(40,120)*(q>0?1:.7),vr:rr(-3.4,3.4),rot:0,life:rr(.6,.95)*(B?1.6:1),fl:1})}}
 if(e.k.un)COURT.leave(e,a);for(let i=0;i<(B?50:e.low?3:9);i++){const b=a+rr(-1,1),s=rr(50,240);part(e.x,e.y,rr(8,30),Math.cos(b)*s,Math.sin(b)*s*KD,rr(50,210),rr(.4,.8),gh===1?[.08,.32,.3]:R()<.7?DC:INK,gh===1?.4:1,R()<.35?2:1)}
 const l=rr(8,26);splat(e.x+Math.cos(a)*l,e.y+Math.sin(a)*l*KD,rr(9,17)*(B?2:1),gh);if(R()<.5)splat(e.x+Math.cos(a)*l*2.3,e.y+Math.sin(a)*l*2.3*KD,rr(4,8),gh);
 for(let i=0;i<e.k.sou&&SO.length<70;i++)SO.push({x:e.x+rr(-4,4),y:e.y,z:22,a:rr(0,TAU),t:-rr(.12,.34),v:rr(40,90)});SND.play('kill')}
function burst(x,y,r,dm,c,o={}){fxs(2,x,y,0,r,r*KD,.32,c,.8);fxs(3,x,y-12,0,r*.65,r*.58,.2,c,.8);let n=0;for(const e of E)if(!e.dead&&dist(x,y,e.x,e.y)<r+e.k.r&&hurt(e,dm,ang(x,y,e.x,e.y),o.kb||140,o))n++;smash(x,y,r*.85);if(n)SND.play('kill');return n}
// a chain of bursts runs five deep and never more than a dozen at once
const boomOk=()=>{if(G.time-(G.b0||-9)>.25){G.b0=G.time;G.bn=0}return++G.bn<13},blast=(x,y,n=1)=>{const k=tier('boom');return burst(x,y,[52,52,58,64][k],[16,16,26,36][k],CY,{bl:n})};
const flame=(x,y,t,g=0)=>ZN.push({x,y,t,tk:0,g}),flameR=()=>tier('fire')>1?25:17,flameT=()=>tier('fire')>1?6:3;
const drop=(x,y,luck,f,least)=>{if(LV&&!DGN.ok(LV,x,y,10))[x,y]=DGN.nearest(LV,x,y);const o=rollItem(G.depth,luck*LK[dens]*cuL(),f,least,G.pl||0);DR.push({o,x:cl(x,50,WW-50),y:LV?y:cl(y,245,WH-50),z:20,vz:rr(120,170),vx:rr(-40,40),vy:rr(-24,24),t:0,g:0})};
// what each foe leaves. The first abbot ever always leaves something fine; after that it is chance.
const rel=p=>R()<Math.min(.8,p*LK[dens]*cuL()*(1+.15*G.depth))?3:undefined;
// figures for the deeds
function counted(e,o){tally('kill');if(G.pl)tally('b_'+e.id);if(/^[zLXR]$/.test(e.id))G.eh=H.hp;topped('combo',G.best);if(H.st==='dash'||H.st==='blink'||H.st==='ram')tally('kdash');if(o.spin||H.st==='spin')tally('kspin');if(H.rage>0)topped('rk',++G.rk);if(e.q)tally('o_'+e.q);const K=G.kt;K.push(G.time);while(K[0]<G.time-1)K.shift();if(!o.fl)topped('burst',K.length)}
function passed(){const f=G.floor;tally(PLK[G.pl]+f);if(!G.hf)tally('clean');if(f<3)return;const l=G.loop+1;if(G.pl){const p=PLK[G.pl];topped(p+'lap',l);if(dens===2)topped(p+'hard',l);if(!G.hb)tally(p+'clean');if(G.time-G.zb<=(G.pl>2?60:30))tally(p+'fast');tally(p+SAVE.hero);return}topped('lapz',l);if(dens===2)topped('laph',l);topped('cuz',G.cu.length);if(!G.hb)tally('zclean');if(G.time-G.zb<=20)tally('zfast');if(G.time-G.t0<=300)tally('lfast');if(SAVE.meal==='mak')tally('drunk');if(l>1&&Object.values(SAVE.eq).every(o=>!o||!o.r))tally('bare');if(G.revived)tally('risen');if(G.eh<10)tally('edge')}
function loot(e){const at=(l,f,m)=>drop(e.x+rr(-20,20),e.y+rr(-6,16),l,f,m);if(e.k.big&&LV){if(e.k.nm){const b=namedFee(),c=Math.round(b*DC[dens]);G.nb+=b;G.nc++;num(e.x,e.y,c,1);SND.play('coin');at(3,undefined,1);const q=e.k.nm.q,n=SAVE.named[q]=(SAVE.named[q]||0)+1;G.nd=1;if(!G.loop)SAVE['nf'+G.pl]=-1;if(G.pl===1&&!G.loop&&!SAVE.hb)SAVE.nj=((SAVE.nj||0)+1)%3;if(G.pl===2&&!G.loop&&!SAVE.hx)SAVE.nx=((SAVE.nx||0)+1)%3;if(G.pl===3&&!G.loop)SAVE.nz=((SAVE.nz||0)+1)%3;if(G.loop>1){if(!G.hb)tally('nclean');if(G.time-(e.b0||0)<=10)tally('nfast')};if(dens===2)tally('nhard');DEEDS.soon();const sl=NK[q],gd_=sham()&&Object.values(GODS).find(x=>x.nk===q),cr_=Object.values(CREW).some(x=>x.nk===q),own_=sl||cr_||Object.values(BST).some(x=>x.nk===q),by=gd_?'sham':sl?'mang':cr_?'amh':'hunt',got=own_&&n===SOUL_NEED,who_=by===SAVE.hero?'':HEROES.find(h=>h.id===by).n+'의 ';later(.5,()=>{say(got?gd_?`${jo(gd_.n,'이','가')} 내린다`:sl?`${jo(sl.n,'을','를')} 얻었다`:cr_?`마패에 ${e.k.n}의 이름이 새겨졌다`:`${jo(e.k.n,'이','가')} 휘파람에 답한다`:jo(e.k.n,'을','를')+FELL(),got?who_+(gd_?'기술 화면에서 모실 수 있다':sl?'기술 화면에서 깃들일 수 있다':cr_?'기술 화면에서 부를 사람으로 고를 수 있다':'기술 화면에서 데려갈 수 있다'):`현상금 +${c}`+(!own_?'':', ')+(!own_?'':n<SOUL_NEED?`${gd_?gd_.n+'까지':who_+(cr_?'마패까지':'넋까지')} ${n} / ${SOUL_NEED}`:gd_?'이미 모시는 신':cr_?'이미 마패에 있는 이름':'넋은 이미 내 것'));if(got){SND.play('soul');for(let i=0;i<4;i++)later(i*.16,()=>fxs(2,H.x,H.y,0,60+i*45,(60+i*45)*KD,.7,CY,.9))}});if(n===1&&met()<=SACKS)later(2.4,()=>note('질긴 무명 한 필을 얻었어요. 보부상이 봇짐을 늘려 줘요','good'))}if(e.id==='s'||e.id==='B'||e.id==='K'||e.id==='U'&&!(e.pr&&!e.pr.done&&(!e.pr.dead||e.pr.low)))at(2,undefined,1);if(/^[oADG]$/.test(e.id)){at(2.5,undefined,1);if(R()<.2)at(1.5);const f=rel(.014);if(f)at(1,f)}if(/^[zLXR]$/.test(e.id)){SAVE[WON[G.pl]]||G.won?at(4,undefined,1):at(1,2);at(2);const f=rel(.055);if(f)at(1,f)}return}
 if(e.q){const c=3+G.depth;SAVE.coin+=c;SND.play('coin');num(e.x,e.y,c,1);for(let i=0;i<12;i++)part(e.x,e.y,rr(8,26),rr(-90,90),rr(-50,50),rr(80,190),.7,[1.4,1,.3],.6,1);if(e.q==='boom')HZ.push({x:e.x,y:e.y,r:52,t:0,d:.75,dmg:20});if(R()<.07)at(2)}if(e.k===KIND.o){for(let i=0;i<3;i++)drop(e.x+rr(-20,20),e.y+rr(-10,14),i?1.5:3);later(2.4,()=>{if(H.st==='dead'||state!=='play')return;for(const d of DR)d.g=2;later(.7,fork)});return}if(R()<.0012)drop(e.x,e.y,1)}
function gain(o){tally('got');if(o.r===2)tally('fine');o.f=1;SAVE.run.push(o);if(o.u&&!SAVE.found.includes(o.u))SAVE.found.push(o.u);store();SND.play('get',o.r);toast(o)}
let qkOn=0,lpOn=0;const LH=[];function sweep(r,arc,a,dm,kb,o){LH.length=0;let n=0;spk=0;const k0=G.kills;for(const e of E){if(e.dead)continue;const d=dist(H.x,H.y,e.x,e.y);if(d>r+e.k.r)continue;const b=ang(H.x,H.y,e.x,e.y);if(arc<6&&d>e.k.r+10&&Math.abs(wrap(b-a))>arc/2+.15)continue;if(hurt(e,dm,arc>6?b:b*.0+Math.atan2(Math.sin(b)+Math.sin(a),Math.cos(b)+Math.cos(a)),kb,o)){n++;LH.push(e)}}for(const p of EP)if(!p.dead&&dist(H.x,H.y,p.x,p.y)<r+12&&(arc>6||Math.abs(wrap(ang(H.x,H.y,p.x,p.y)-a))<arc/2+.3))cutShot(p);smash(H.x,H.y,r,a,arc);COURT.snip(H.x,H.y,r*.85);if(n)SND.play('hit',Math.min(n,8));if(G.kills-k0>=5)blot(Math.min(4,(G.kills-k0)/3|0));return n}
const slash=(a,r,arc,s,c,life,w=.55,core=1,o={})=>fxs(1,H.x,H.y-15,a,r*1.08,r*1.08*.70,life,c,1,[arc,s,w,core],{fol:.8,...o});
// how far a thing stands from the line between two places
const off_=(e,x,y,u,v)=>{const a=u-x,b=(v-y)/KD,k=cl(((e.x-x)*a+(e.y-y)/KD*b)/(a*a+b*b+1),0,1);return Math.hypot(e.x-x-a*k,(e.y-y)/KD-b*k)};
// 사인검: seven stars, first those he ran through and then whoever stands nearest to the last, and a cut along every line between them
function starLine(L){if(!ST.u.has('stars'))return;const P=(L||[]).slice(0,7).map(q=>[...q]),K=tier('stars');let[x,y]=P.length?P[P.length-1]:[H.x,H.y];while(P.length<7){let b=null,m=150;for(const e of E){if(e.dead||e.sp>0||P.some(p=>dist(p[0],p[1],e.x,e.y)<18))continue;const d=dist(x,y,e.x,e.y);if(d<m&&(!LV||DGN.see(LV,x,y,e.x,e.y))){m=d;b=e}}if(!b)break;P.push([x=b.x,y=b.y])}
 if(P.length<2)return;const dm=34*sm('dash')*(K>2?Math.min(2,1+.12*P.length):1);for(let j=0;j<(K>1?2:1);j++)later(.12+j*.30,()=>{SND.play('star');const cut_=new Set;P.forEach((p,i)=>later(i*.03,()=>{fxs(3,p[0],p[1]-14,0,24,24,.36,STC,1);if(!i)return;const q=P[i-1];fxs(5,(p[0]+q[0])/2,(p[1]+q[1])/2-14,Math.atan2(p[1]-q[1],p[0]-q[0]),Math.hypot(p[0]-q[0],p[1]-q[1])/2,2.2,.32,STC,1.2);let n=0;for(const e of E)if(!e.dead&&e.sp<=.2&&!cut_.has(e)&&off_(e,q[0],q[1],p[0],p[1])<13+e.k.r*.7){cut_.add(e);if(hurt(e,dm,rr(0,TAU),40,{pw:1.3,fin:1}))n++}COURT.reap((p[0]+q[0])/2,(p[1]+q[1])/2,dist(p[0],p[1],q[0],q[1])/2);if(n)SND.play('hit',n)}))})}
// 금돼지 엄니: all that stood along the way goes with him, and is driven into the ground
function ramDown(){const x=H.x+Math.cos(H.a)*30,y=H.y+Math.sin(H.a)*30*KD,vx=H.x-H.ox,vy=(H.y-H.oy)/KD,ll=vx*vx+vy*vy+1;let n=0;for(const e of E){if(e.dead||e.k.big||e.sp>.25)continue;const u=cl(((e.x-H.ox)*vx+(e.y-H.oy)/KD*vy)/ll,0,1.15);if(!H.set.has(e)&&Math.hypot(e.x-H.ox-vx*u,(e.y-H.oy)/KD-vy*u)>52)continue;const b=ang(e.x,e.y,x,y),v=dist(e.x,e.y,x,y)*6.4;e.vx=Math.cos(b)*v;e.vy=Math.sin(b)*v*KD;e.st='hit';e.t=.5;n++}
 later(.24,()=>{const r=tier('tusk')>1?93:62,k=tier('tusk')>2?Math.min(2,1+n*.08):1;slamFx(x,y,r);fxs(2,x,y,0,r*1.2,r*1.2*KD,.4,[1.5,1,.3],.9);for(const e of E)if(!e.dead&&dist(x,y,e.x,e.y)<r+e.k.r)hurt(e,42*k*sm('dash'),ang(x,y,e.x,e.y),170,{pw:1.7,fin:1});COURT.reap(x,y,r);smash(x,y,r)})}
function strike(){const db=H.dbl&&H.combo===3;H.dbl=0;const A=ATK[H.combo],wh=H.wh&&H.combo===3,r_=A.r*big()*(H.combo===3&&has('atk',3)?1.25:1)*(db?1.75:wh?1.65:1),r=wh||db?Math.min(230,r_):r_,dm=A.dm*(db?4.6*sm('spin'):wh?1.7*sm('spin'):sm('atk'))*(H.ln?H.sg:1),c=H.ln&&H.sg>1?GLD:H.rage>0?RED:ST.u.has('twice')?GHO:PALE,a=H.a;H.did=1;H.wh=0;if(!wh)slash(a,r,A.arc,A.s,c,H.combo===3?.36:.25,H.combo===3?.62:.52);SND.play('swing',H.combo-1);if(wh){bloom(H.x,H.y,r,a,c,A.s);shake(12);punch(.07,3.2,.8);stop(.09,1);buzz(45)}
 const end=H.combo===3?1:0,n=sweep(r,wh?7:A.arc,a,dm,A.kb*(wh?1.5:1),{pw:end?1.8:1,cut:1,fin:end,gd:H.ln&&H.sg>1});if(end){COURT.reap(H.x,H.y,r,a,wh?7:A.arc);LH.slice(0,6).forEach((e,i)=>{if(SO.length<70)SO.push({x:e.x,y:e.y,z:18,a:rr(0,TAU),t:-.20-i*.035,v:rr(50,90),bl:1})})}if(n&&ST.u.has('orb')&&(H.ob=(H.ob||0)+1)>=(tier('orb')>1?6:9)){H.ob=0;foxes(9)}if(n){const h=H.combo===3;stop((h?.095:.042)+Math.min(n,8)*.006,h);shake((h?9:3.6)+Math.min(n,8)*.35,a);punch(h?.055:.016,h?2.2:.7,h&&n>5?.4:0);if(h)buzz(18)}
 if(H.combo===3){fxs(2,H.x,H.y,0,r,r*KD,.34,c,.7);for(let i=0;i<14;i++){const b=rr(0,TAU);part(H.x+Math.cos(b)*20,H.y+Math.sin(b)*12,2,Math.cos(b)*rr(60,170),Math.sin(b)*rr(40,100),rr(20,90),rr(.3,.6),[.16,.15,.17],.9,1)}}
 if(H.ln&&H.sg>1&&n){fxs(2,H.x,H.y,0,r*1.35,r*1.35*KD,.45,GLD,.9);stop(.05,1);inkFlash()}
 if(H.combo===3)gust(a,r*.62);
 if(ST.u.has('twice')&&(tier('twice')>1?(H.tw=(H.tw||0)+1)%2===0:H.combo===3)){const W=ATK[3],R3=Math.max(r,W.r*big()*(has('atk',3)?1.25:1))*1.12,D3=Math.max(dm,W.dm*sm('atk'));later(.17,()=>{slash(a+Math.PI*.12,R3,W.arc,-A.s,c,.36,.62);SND.play('swing',2);if(sweep(R3,W.arc,a,D3*(tier('twice')>1?1:.8),W.kb*(H.combo===3?1:.5),{pw:1.8,cut:1,fin:1}))stop(.07);COURT.reap(H.x,H.y,R3,a,W.arc);if(tier('twice')>2){FP.push({x:H.x,y:H.y,a,t:0,r:62,dm:30*sm('atk'),set:new Set,c:GHO});SND.play('dash')}})}
 const L=lv();for(let i=0;i<L;i++)later(.07+i*.055,()=>{const q=a+(i%2?-1:1)*(.25+i*.12),R1=r*(1.02+i*.09)*(has('soul',6)?1.25:1);slash(q,R1,A.arc*.92,i%2?A.s:-A.s,CY,.22,.24,.10);MEN.hats(sweep(R1,A.arc*.92,q,A.dm*.3*sm('soul'),30,{gs:1}))})}
// whom he springs at: the nearest he can see, or with a mouse the one it points at. Never one he goes on pulling away from, nor one still hidden in the reeds
const quick_=R0=>{const ms=inp.mouse&&!touch,a=ms?Math.atan2((inp.my-H.y+14)/KD,inp.mx-H.x):0,mv=Math.hypot(inp.x,inp.y)>.3?Math.atan2(inp.y/KD,inp.x):null;let b=null,bd=R0;for(const e of E){if(e.dead||e.sp>0||e.hid||LV&&!e.see)continue;const d=dist(H.x,H.y,e.x,e.y)-e.k.r*.6;if(d>=bd)continue;const q=ang(H.x,H.y,e.x,e.y);if(ms&&Math.abs(wrap(q-a))>.8||mv!==null&&Math.abs(wrap(q-mv))>1.75||LV&&!DGN.see(LV,H.x,H.y,e.x,e.y))continue;bd=d;b=e}return b};
// and the sign over that one while the moment lasts: a ring closing at its feet and the point of a blade over its head. Another at his own side, for on a small screen it may stand beyond the edge
const cue_=e=>{const u=cl(H.rl/.55,0,1),f=efr(e),top=f?f[5]/GFX.PQ:40,r=(e.k.r||16)*1.3+7+u*9,g=H.dg?[1.45,1.05,.30]:[.55,1.15,1.35],a=ang(H.x,H.y,e.x,e.y),w=27+(1-u)*7;GFX.gfx(3,e.x,e.y,0,r,r*KD,0,0,...g.map(v=>v*.24),1);GFX.gfx(2,e.x,e.y,0,r*1.12,r*1.12*KD,.30,0,...g,1);GFX.fx(5,e.x,e.y-top-(e.jz||0)-7-u*8,Math.PI/2,10,3.8,0,0,...g,1.1+.3*Math.sin(T*24));GFX.fx(5,H.x+Math.cos(a)*w,H.y-13+Math.sin(a)*w*KD,Math.atan2(Math.sin(a)*KD,Math.cos(a)),12,2.8,0,0,...g,1)};
const spring=q=>{H.rl=0;H.qk=null;H.sg=H.dg?2:1;if(H.dg)H.dc=3;H.dg=0;H.combo=3;start('atk',ang(H.x,H.y,q.x,q.y));H.ln=cl((dist(H.x,H.y,q.x,q.y)-q.k.r*.6-34)/.165,240,1050);H.inv=Math.max(H.inv,.24);H.tr=0;G.spg=(G.spg||0)+1;tally('spr');SND.play('spring',H.sg);shake(5,H.a);punch(.03,1.6,.4);buzz(20);fxs(3,H.x,H.y-14,0,34,30,.16,H.sg>1?GLD:PALE,.9);puff(H.x,H.y,7)};
const start=(st,a)=>{H.st=st;H.t=0;H.did=0;H.ln=0;H.wh=0;if(a!==undefined)H.a=a;noise_(H.x,H.y)};
// a second 목치기 may be used while the first is still coming back
const snareFree=()=>hunt()?CDH.spin*ST.cd:0,dashFree=()=>has('dash',3)?(hunt()?3:sham()?H.gd==='gen'?CDS.dash:0:eosa()?EOSA.CD.dash:CDM.dash)*ST.cd:0,rollK=()=>Math.max(.5,1-.06*ST.sk.roll);
function act(){const c=H.cd,w=inp.want,mv=Math.hypot(inp.x,inp.y)>.2;if(H.st==='dead'||H.st==='burst')return;const can=H.st==='free'||H.st==='atk'&&H.did;
 if(w.rage&&H.soul>=100&&H.rage<=0){start('burst');tally('rage');G.rk=0;H.inv=1;SND.play('rage');kindle();stop(.12,1);slow=.7;shake(15);punch(.13,4,1);inkFlash();buzz([40,30,40,30,140]);const r=175;for(let i=0;i<3;i++)later(.1+i*.1,()=>{fxs(2,H.x,H.y,0,r+i*30,(r+i*30)*KD,.6,i%2?CY:RED,.8);sweep(r,9,0,34,360,{pw:2})});for(let i=0;i<16;i++)fxs(4,H.x,H.y-14,i/16*TAU,15,9,.9,i%2?CY:RED,.9,[0,0,0,0],{v:rr(150,230)});inp.want={};return}
 if(w.roll&&c.roll<=0&&H.st!=='roll'){tally('roll');start('roll',mv?Math.atan2(inp.y/KD,inp.x):H.a);c.roll=CDM.roll*ST.cd*rollK();H.dg=0;H.set=new Set;H.ox=H.x;H.oy=H.y;H.inv=.44;H.tr=0;SND.play('roll');buzz(12);w.roll=0;puff(H.x,H.y,10);return}
 if(w.dash&&c.dash<=dashFree()&&can){start('dash',aim());c.dash+=CDM.dash*ST.cd;if(SAVE.nk.dash==='killer'){const L=marks();if(L.length){H.st='blink';H.bl=L;H.bi=0;H.tk=0;H.inv=L.length*.09+.35}}else if(SAVE.nk.dash==='general'){H.st='ram';H.inv=.75}H.inv=Math.max(H.inv,.34);H.set=new Set;H.sl=[];H.ox=H.x;H.oy=H.y;SND.play('dash');shake(6,H.a);punch(.03,1.6,.5);buzz(25);w.dash=0;return}
 if(w.spin&&c.spin<=0&&can&&SAVE.nk.spin==='clown'){c.spin=6*ST.cd;w.spin=0;const a=aim();BD={x:H.x+Math.cos(a)*18,y:H.y+Math.sin(a)*12,vx:Math.cos(a)*300,vy:Math.sin(a)*190,t:has('spin',3)?3.7:3,tk:0,r:0,g:0};tally('spin');SND.play('dance');slash(a,60,3,1,CY,.25);SND.play('dash');buzz(25);return}
 if(w.spin&&c.spin<=0&&can){const q=H.rl>0?quick_(250):null,a=q?ang(H.x,H.y,q.x,q.y):0,v=q?1000:mv?170:0;H.lp=q?cl((dist(H.x,H.y,q.x,q.y)-q.k.r-14)/1000,.03,.22):0;H.wx=v*(q?Math.cos(a):inp.x);H.wy=v*(q?Math.sin(a):inp.y);if(q){H.rl=H.dg=0;H.qk=null;H.inv=Math.max(H.inv,.24);SND.play('spring');puff(H.x,H.y,7);G.lep=(G.lep||0)+1}start('spin',q?a:undefined);H.sa=H.a;H.tk=0;H.tr=0;H.wh=0;c.spin=6*ST.cd;w.spin=0;tally('spin');SND.play('dance');buzz([20,60,20,60,20]);punch(.02,1.4,.3);fxs(2,H.x,H.y,0,80,80*KD,.3,PALE,.8);return}
 if(w.pull&&c.pull<=0&&can){tally('pull');start('cast',aim());c.pull=7*ST.cd;SND.play('pull');w.pull=0;H.nk=SAVE.nk.pull;if(H.nk==='rebel')comeOut('rebel',{x:H.x,y:H.y-20,a:Math.PI/2,f:'c',v:6,D:1.5,s:1.35,z:8});if(H.nk==='thief')comeOut('thief',{x:H.x,y:H.y-20,a:Math.PI/2,f:'c',v:6,D:.8,s:1.2,z:6});buzz([15,40,15,40,30]);H.px=H.x+Math.cos(H.a)*46;H.py=H.y+Math.sin(H.a)*46*KD;if(LV&&!DGN.at(LV,H.px,H.py)){H.px=H.x;H.py=H.y}if(H.nk){H.px=H.x;H.py=H.y}fxs(7,H.px,H.py,0,170,170*KD,.95,H.nk==='rebel'?RED:CY,.9,[0,0,0,0],{g:1});return}
 if(inp.atk&&H.st==='free'){const q=H.rl>0?quick_(250):null;if(q)return spring(q);H.combo=H.ct>0?H.combo%3+1:1;start('atk',aim())}}
const rz=()=>Math.sin(cl(H.t/.44,0,1)*Math.PI)*10;
const puff=(x,y,n)=>{for(let i=0;i<n;i++){const b=rr(0,TAU);part(x,y+2,1,Math.cos(b)*rr(30,95),Math.sin(b)*rr(18,55),rr(10,44),rr(.25,.5),[.20,.18,.18],.9,rr(1.5,3),90)}};
// ---- 칼춤: he does not turn on the spot, he runs with it, and a storm of blades goes with him.
// A storm takes hold of the small ones: they leave the ground, the light ones higher than the heavy, and go round with it wherever it goes. Not those who have not shown themselves, nor those with a burden on their shoulders
const held_=e=>!(e.dead||e.k.big||e.k.nm||e.hid||e.gm||e.sp>0||e.air>T||LV&&!e.see);
function whisk(x,y,r,vx,vy,dt,far=0){for(const e of E){if(!held_(e))continue;const d=dist(x,y,e.x,e.y),held=d<r+10;if(!held&&d>far)continue;const b=ang(e.x,e.y,x,y),s=b+1.45,w=held?185:0,k=held?.92:0,v=!held?Math.max(120,d*2.1):d>r*.72?cl((d-r*.6)*4,40,230):d<r*.56?-190:0,u=e.x+(Math.cos(b)*v+Math.cos(s)*w+vx*k)*dt,q=e.y+(Math.sin(b)*v+Math.sin(s)*w+vy*k)*KD*dt;if(!LV||DGN.at(LV,u,q)){e.x=u;e.y=q}if(held){e.wz=T+.12;e.lz=Math.min(30/Math.max(1,e.k.m),(e.lz||0)+dt*46);e.lv=0}}}
// where a storm goes by itself: it stays on a large foe it has reached, else it makes for the nearest it has not got hold of yet
const seeks=(x,y,r,R)=>{let b=null,m=R;for(const e of E){if(e.dead||e.sp>0||e.hid||LV&&!e.see)continue;const d=dist(x,y,e.x,e.y);if(e.k.big&&d<r*.9)return e;if(e.wz>T||d>=m||dist(H.x,H.y,e.x,e.y)>300||LV&&!DGN.see(LV,x,y,e.x,e.y))continue;m=d;b=e}return b};
// the cut that ends a storm: it opens all the way round, and what was in the air is thrown out of it
function bloom(x,y,r,a,c,s=1){for(const e of E)if(e.lz>0&&!e.dead&&dist(x,y,e.x,e.y)<r+e.k.r){e.wz=0;e.lv=rr(70,150)}
 const at=(k,z,rot,sx,sy,l,col,al,p,o)=>fxs(k,x,y-z,rot,sx,sy,l,col,al,p,o);at(1,15,a,r*1.08,r*.756,.36,c,1,[7,s,.62,1]);at(1,15,a+Math.PI,r*.80,r*.56,.42,c,1,[7,-s,.70,1]);for(let i=0;i<3;i++)at(2,0,0,r*(1.05+i*.16),r*(1.05+i*.16)*KD,.34+i*.09,i?PALE:c,.85);
 for(let i=0;i<14;i++){const b=i/14*TAU+rr(-.12,.12);later(.03+i%3*.02,()=>fxs(5,x+Math.cos(b)*r*.86,y-12+Math.sin(b)*r*.86*KD,Math.atan2(Math.sin(b)*KD,Math.cos(b)),rr(30,56),rr(2,3.6),rr(.12,.2),i%3?PALE:c,1))}
 // what it leaves on the floor for a while: strokes of ink, all pointing away from where he stood
 const n=11,a0=rr(0,1);for(let i=0;i<n;i++){const b=a0+i/n*TAU+rr(-.16,.16),q=r*rr(.52,.80),X=x+Math.cos(b)*q,Y=y+Math.sin(b)*q*KD;if(!LV||DGN.at(LV,X,Y))fxs(18,X,Y,Math.atan2(Math.sin(b)*KD,Math.cos(b)),r*rr(.15,.27),rr(3.4,5),rr(1.2,1.9),[.17,.27,.33],1,[0,0,0,0],{g:1})}
 for(let i=0;i<26;i++){const b=rr(0,TAU);part(x+Math.cos(b)*r*.5,y+Math.sin(b)*r*.5*KD,rr(2,14),Math.cos(b)*rr(120,300),Math.sin(b)*rr(80,190),rr(30,130),rr(.4,.8),i%3?[.16,.15,.17]:c,i%3?.9:.2,rr(1.4,2.8),70)}SND.play('bloom')}
// how it is drawn: shadow and dust on the ground, the far half of the rings behind whoever stands in it, the near half before him, and a bright edge at the head of each ring
const SOFT=[.55,1.02,1.12],RAGED=[[1.5,.32,.20],[.62,.20,.14],[.50,.13,.09]];
function storm(x,y,r,q,c,g=[.47,.42,.38],l=[.27,.30,.34]){const w=r*1.04*q,h=r*.95*q,Y=y+6-h+r*.60*q;GFX.gfx(3,x,y,0,r*.9,r*.9*KD,0,0,.02,.02,.03,q);GFX.gfx(7,x,y,0,r*1.16*q,r*1.16*KD*q,.10,3-T*13,...g,.62);GFX.gfx(19,x,Y,0,w,h,T,.1,...c,1,0,0,0,0);GFX.fx(19,x,Y,0,w,h,T,.1,...c,1,1,0,0,0);GFX.light(x,y+10,30,r*1.7,...l);
 for(let i=0;i<4;i++){const R0=w*(.97-.19*i),y0=Y+h-w*.60-i*w*.20;for(let j=0;j<2;j++){const b=T*(11+i*3)+Math.PI*(j-i*.31-.1),k=Math.sin(b);if(k<-.15)continue;GFX.fx(5,x+Math.cos(b)*R0,y0+k*R0*.56,Math.atan2(Math.cos(b)*.56,-k),r*(.20-.02*i)*q,3.4-i*.4,0,0,1.25,1.3,1.3,.9*Math.min(1,k*2+.4))}}}
// Let go of the stick and it makes for whoever is nearest. Under 무당의 넋 it draws them in from afar and nothing can hurt him
const danceR=()=>Math.min(170,(H.dz||84)*big()),danceT=()=>has('spin',3)?2.2:1.5,bladeR=()=>Math.min(125,(56+24*BD.g)*big());
function dance(dt,m,ix,iy){const mu=SAVE.nk.spin==='shaman',D=danceT(),u=cl(H.t/D,0,1),c=H.rage>0?RED:PALE;H.dz=84+36*Math.pow(u,.7);const r=danceR(),top=(mu?205:250)*ST.spd*(H.tie?.42:H.gr>0?.5:1);let tx=0,ty=0;
 if(m>.15){tx=ix*top;ty=iy/KD*top*.78}else{const e=seeks(H.x,H.y,r,260);if(e){const d=dist(H.x,H.y,e.x,e.y),b=ang(H.x,H.y,e.x,e.y),v=d>r*.4?top*.72:0;tx=Math.cos(b)*v;ty=Math.sin(b)*v}}
 // the leap it may begin with runs straight and stops where it was meant to; after that the stick has him
 if(H.lp>0){H.x+=H.wx*dt;H.y+=H.wy*KD*dt;if((H.lp-=dt)<=0){H.wx*=.25;H.wy*=.25;H.tk=0;shake(6,H.a);puff(H.x,H.y,9);fxs(2,H.x,H.y,0,r*1.12,r*1.12*KD,.26,c,.9);smash(H.x,H.y,r)}}else{const k=1-Math.exp(-dt*7);H.wx+=(tx-H.wx)*k;H.wy+=(ty-H.wy)*k;H.x+=H.wx*dt;H.y+=H.wy*KD*dt}
 if(mu){H.inv=Math.max(H.inv,.12);H.dbl=1;H.vt=(H.vt||0)-dt;if(H.vt<=0){H.vt=.3;fxs(7,H.x,H.y,0,170,170*KD,.6,CY,.55,[0,0,0,0],{g:1})}}
 whisk(H.x,H.y,r,H.wx,H.wy,dt,mu?235:0);
 H.sa+=dt*24;H.tk-=dt;H.tr-=dt;if(H.tr<=0){H.tr=.055;after(frame(),H.x,H.y);puff(H.x-H.wx*.03,H.y,2);const b=rr(0,TAU),g=myShine();part(H.x+Math.cos(b)*r*.8,H.y+Math.sin(b)*r*.8*KD,rr(2,12),-Math.sin(b)*rr(90,190),Math.cos(b)*rr(60,110),rr(50,130),rr(.35,.7),R()<.4?c:[.17,.155,.16],R()<.4?.2:.9,rr(1.2,2.4),60);if(g)for(let i=0;i<2;i++){const q=rr(0,TAU);part(H.x+Math.cos(q)*r*.9,H.y+Math.sin(q)*r*.9*KD,rr(4,30),-Math.sin(q)*rr(60,130),Math.cos(q)*rr(40,80),rr(40,90),rr(.4,.8),g>1?CY:GOLD,.2,rr(1.2,2),-20)}}
 if(H.tk<=0){H.tk=.10;SND.play('spin',u);sweep(r,9,0,(mu?12:9.4)*sm('spin'),0,{pw:1.2,spin:1});const L=lv();if(L)later(.05,()=>{const q=r*(1.05+L*.06)*(has('soul',6)?1.15:1);const n=Math.min(L,4);for(let i=0;i<n;i++)slash(H.sa*.42+i*TAU/n,q,1.25,1,CY,.24,.34,.5);MEN.hats(sweep(q,9,0,2.2*L*sm('soul'),0,{spin:1,gs:1}))});if(tier('bottle')>1&&(H.bw=(H.bw||0)+1)%3===0)MEN.own('burn',H.x,H.y,30*big(),2.2,5*sm('spin'))}
 if(H.t>D||mu&&H.t>.55&&!E.some(e=>!e.dead&&e.sp<=0&&(e.see||!LV)&&dist(H.x,H.y,e.x,e.y)<240)){if(lvl('toll')){const l=lvl('toll');SND.play('bell');for(let i=0;i<3;i++)later(i*.09,()=>fxs(2,H.x,H.y,0,110+i*22,(110+i*22)*KD,.55,[1.3,.9,.3],.7));burst(H.x,H.y,135,tollDm(),[1.3,.9,.3],{kb:260,stun:.4})}if(ST.u.has('bottle'))MEN.brew(H.x,H.y);start('atk',H.sa);H.combo=3;H.t=.12;H.wh=1;if(mu&&has('spin',6))H.inv=Math.max(H.inv,1)}}
// the likeness that 피 묻은 철릭 leaves behind
function twin(x,y,a,s){after(SPR.h_spin[dirOf(a)][0],x,y);fxs(1,x,y-15,a,88,62,.32,RED,1,[7,s,.5,.9]);fxs(2,x,y,0,84,84*KD,.35,RED,.7);SND.play('swing',2);let n=0;for(const e of E)if(!e.dead&&dist(x,y,e.x,e.y)<84+e.k.r&&hurt(e,26,ang(x,y,e.x,e.y),160,{pw:1.4}))n++;smash(x,y,70);if(n)SND.play('hit',n)}
// the rage begins, and gives life back. In one who has sat down in the king's place it wells up by itself, full again in FILL seconds, and every time costs him PAY of his life
const PAY=.25,FILL=20,kindle=()=>{H.rage=H.rm=9+.6*ST.sk.rage;H.rx=0;if(G.ch!=='sit'){H.hp=Math.min(ST.hp,H.hp+(has('rage',3)?Math.max(30,ST.hp*.5):30));return}
 H.hp=Math.max(1,H.hp-ST.hp*PAY);cam.hurt=1;SND.play('reap');for(let i=0;i<44;i++){const b=rr(0,TAU),r=rr(4,16);part(H.x+Math.cos(b)*r,H.y+Math.sin(b)*r*KD,rr(2,40),Math.cos(b)*rr(10,50),Math.sin(b)*rr(6,30),rr(60,210),rr(.5,1.1),RED,.2,rr(1.2,2.2),-30)}};
function hero(dt){const fx0=H.x,fy0=H.y;H.qk=null;H.dc=Math.max(0,(H.dc||0)-dt);if(H.rl>0){H.rl-=dt;if(H.rl<=0)H.dg=0;else if(H.st==='free')H.qk=quick_(250)}if(H.rl>0&&R()<.5)part(H.x+Math.cos(H.a)*rr(8,24),H.y+Math.sin(H.a)*rr(5,14),rr(8,22),0,0,rr(20,50),.3,PALE,.2,1.3,-10);for(const k in H.cd)H.cd[k]=Math.max(0,H.cd[k]-dt);H.t+=dt;H.inv=Math.max(0,H.inv-dt);H.flash=Math.max(0,H.flash-dt*5);H.ct=Math.max(0,H.ct-dt);H.ht-=dt;H.em=Math.max(0,(H.em||0)-dt);H.cr=Math.max(0,(H.cr||0)-dt);if(H.cr>0&&R()<.4)part(H.x+rr(-9,9),H.y,rr(4,30),0,0,rr(24,50),.5,RED,.2,1.2,-20);if(H.em>0&&R()<.35)part(H.x+rr(-8,8),H.y,rr(4,28),0,0,rr(20,45),.5,PALE,.2,1,-20);if(H.ht<=0)H.hits=0;if(H.dn&&(H.dw-=dt)<=0){if(OPT.dmg)Q.push({x:H.x-4,y:H.y-4,z:40,v:String(Math.max(1,Math.round(H.dn))),t:0,hl:1});fxs(2,H.x,H.y-15,0,32,30,.3,RED,.8);SND.play('drink');tally('drk',Math.max(1,Math.round(H.dn)));H.dn=0}if(H.rage>0){H.rage-=dt;H.soul=cl(H.rage/H.rm*100,0,100);if(R()<.5)part(H.x+rr(-9,9),H.y+rr(-3,3),rr(2,34),rr(-8,8),0,rr(30,70),rr(.4,.8),R()<.5?RED:CY,.2,1,-40)}
 hunt()?hact():sham()?SHAM.act():eosa()?EOSA.act():act();let sp=0,q_,m=Math.hypot(inp.x,inp.y),ix=inp.x,iy=inp.y;if(m>1){ix/=m;iy/=m;m=1}H.mv=false;
 if(hunt()&&hmove(dt))sp=H.st==='shot'?96:0;
 else if((sham()||eosa())&&(q_=(sham()?SHAM:EOSA).move(dt))!==null)sp=q_;
 else if(H.st==='free'){sp=H.rage>0?152:128;if(m>.15){H.mv=true;H.a=Math.atan2(iy/KD,ix);H.run+=dt*13*Math.max(.6,m);if((H.run|0)%4===1&&!H.fs){H.fs=1;part(H.x,H.y,1,-ix*20,-iy*10,14,.35,[.13,.12,.14],.7,1.5,30)}if((H.run|0)%4!==1)H.fs=0}}
 else if(H.st==='atk'){const A=ATK[H.combo],tot=A.f.reduce((a,b)=>a+b),k=(H.rage>0?1.35:1.08)*(1+.13*lvl('quick'))*(has('atk',6)?1.2:1);H.t+=dt*(k-1);sp=26;const L=H.combo===3?170:115;if(H.t<A.hit+.05){const e=near(26,H.a,1);if(!e){const V=H.ln||L;H.x+=Math.cos(H.a)*V*dt;H.y+=Math.sin(H.a)*V*KD*dt;if(H.ln&&(H.tr-=dt)<=0){H.tr=.028;after(frame(),H.x,H.y);fxs(6,H.x-Math.cos(H.a)*16,H.y-15-Math.sin(H.a)*10,Math.atan2(Math.sin(H.a)*KD,Math.cos(H.a)),34,7,.22,H.sg>1?GLD:PALE,.8,[1,0,0,0])}}}if(!H.did&&H.t>=A.hit)strike();if(H.t>=tot*(inp.atk?.86:1)){H.st='free';H.ct=.4;act()}}
 else if(H.st==='dash'){const v=900;if(H.t<.17){H.x+=Math.cos(H.a)*v*dt;H.y+=Math.sin(H.a)*v*KD*dt;after(frame(),H.x,H.y);for(const p of EP)if(!p.dead&&dist(H.x,H.y,p.x,p.y)<34)cutShot(p);for(const e of E)if(!e.dead&&!H.set.has(e)&&dist(H.x,H.y,e.x,e.y)<30*big()+e.k.r){H.set.add(e);H.sl.push([e.x,e.y]);const ex=!e.k.big&&e.hp<e.mx*.6;if(hurt(e,(ex?99:38)*sm('dash'),H.a+(R()<.5?.9:-.9),150,{pw:1.6,fin:1,my:1}))SND.play('hit');stop(.03);shake(3,H.a)}COURT.reap(H.x,H.y,32*big());COURT.snip(H.x,H.y,26)}
  else if(!H.did){H.did=1;starLine(H.sl);if(ST.u.has('tusk'))ramDown();if(ST.u.has('fire'))for(let i=0;i<=8;i++)flame(H.ox+(H.x-H.ox)*i/8,H.oy+(H.y-H.oy)*i/8,-i*.02);const dx=H.x-H.ox,dy=H.y-H.oy,l=Math.hypot(dx,dy)/2+26;fxs(6,(H.x+H.ox)/2,(H.y+H.oy)/2-15,Math.atan2(dy,dx),l,17*big(),.42,H.rage>0?RED:PALE,1,[1,0,0,0]);if(H.set.size){stop(.11,1);shake(11,H.a);punch(.075,3.4,.9);buzz(45);if(H.set.size>3){inkFlash();blot(2)}}const L=lv(),o=[H.ox,H.oy,H.x,H.y],sa=H.a;for(let i=0;i<lvl('shade')+(has('dash',6)?1:0);i++)later(.26+i*.18,()=>shadeRun(o,sa));for(let i=0;i<L;i++)later(.08+i*.06,()=>{const q=(i%2?-1:1)*(10+i*5);fxs(6,(o[0]+o[2])/2,(o[1]+o[3])/2-15+q,Math.atan2(dy,dx),l,8,.36,CY,.8,[.5,0,0,0]);for(const e of E)if(!e.dead){const vx=o[2]-o[0],vy=(o[3]-o[1])/KD,ll=vx*vx+vy*vy+1,u=cl(((e.x-o[0])*vx+(e.y-o[1])/KD*vy)/ll,0,1);if(Math.hypot(e.x-o[0]-vx*u,(e.y-o[1])/KD-vy*u)<(has('soul',6)?48:38))hurt(e,9*sm('soul'),H.a,30,{gs:1})}})}
  if(H.t>.30)H.st='free'}
 else if(H.st==='spin')dance(dt,m,ix,iy);
 else if(H.st==='roll'){const v=500*(1-Math.pow(H.t/.52,2));H.x+=Math.cos(H.a)*v*dt;H.y+=Math.sin(H.a)*v*KD*dt*1.12;H.tr-=dt;if(has('roll',6))for(const e of E)if(!e.dead&&!H.set.has(e)&&dist(H.x,H.y,e.x,e.y)<26+e.k.r){H.set.add(e);if(hurt(e,24,ang(H.x,H.y,e.x,e.y),110,{pw:1.2,my:1}))SND.play('hit')}if(H.tr<=0){H.tr=.045;after(frame(),H.x,H.y,rz());part(H.x+rr(-5,5),H.y+2,1,-Math.cos(H.a)*50,-Math.sin(H.a)*28,rr(14,40),.42,[.17,.155,.16],.9,2)}if(H.t>.44){H.st='free';H.rl=.55;if(has('roll',3))H.em=2;puff(H.x,H.y,8);if(ST.u.has('decoy')){const a=H.a,L=[[H.ox,H.oy]];if(tier('decoy')>1)L.push([H.x,H.y]);L.forEach(([x,y],i)=>{for(let j=0;j<(tier('decoy')>2?2:1);j++)i+j?later(i*.08+j*.24,()=>twin(x,y,a+j*2.2,j?-1:1)):twin(x,y,a,1)})}}}
 else if(H.st==='cast'&&H.nk){if(H.t>.32){const pr=1+.05*ST.sk.pull;if(H.nk==='rebel'){for(const e of E)if(!e.dead&&e.sp<=0&&(e.see||!LV)&&dist(H.x,H.y,e.x,e.y)<190*pr+e.k.r){if(e.k.big){hurt(e,85*sm('pull'),ang(H.x,H.y,e.x,e.y),0,{pw:1.6});for(let i=0;i<8;i++)part(e.x+rr(-14,14),e.y,rr(20,50),rr(-20,20),0,rr(40,90),.6,RED,.2,1.6,-20)}else{e.mad=6;e.mt=0;e.mr=.5;e.mc=rr(.1,.4)}}reaped(H.x,H.y,190*pr);fxs(2,H.x,H.y,0,190*pr,190*pr*KD,.5,RED,.8)}else{for(let i=0;i<3;i++){const a=H.a+(i-1)*TAU/3;AL.push({x:H.x+Math.cos(a)*36,y:H.y+Math.sin(a)*22,a,t:6,c:.15+i*.12,k:0,w:i*3,gk:KIND.n_thief,nk:1});burst(H.x+Math.cos(a)*46,H.y+Math.sin(a)*28,52,18*sm('pull'),CY,{kb:120,stun:.3})}reaped(H.x,H.y,96)}if(has('pull',3))for(const e of E)if(!e.dead&&e.k.big&&dist(H.x,H.y,e.x,e.y)<200*pr)e.fz=Math.max(e.fz,1.2);if(has('pull',6))burst(H.x,H.y,112,60,CY,{kb:240,stun:.3});shake(6);buzz(35);SND.play('rage');H.st='free';H.ct=.4;H.combo=2}}
 else if(H.st==='blink')blink(dt);
 else if(H.st==='ram')ram(dt);
 else if(H.st==='cast'){const pr=1+.05*ST.sk.pull;for(const e of E){if(e.dead||e.k.big||e.sp>0)continue;const d=dist(H.px,H.py,e.x,e.y);if(LV&&!e.see&&d>60)continue;if(d<180*pr){e.st='hit';e.t=.75;const k=1-Math.exp(-dt*(d>16?7.5:0));e.x+=(H.px-e.x)*k;e.y+=(H.py-e.y)*k}}if(R()<.8){const b=rr(0,TAU),d=rr(60,165)*pr;S.push({k:4,x:H.px+Math.cos(b)*d,y:H.py+Math.sin(b)*d*KD-12,rot:Math.atan2(-Math.sin(b)*KD,-Math.cos(b)),sx:11,sy:7,life:.38,t:0,c:CY,a:.8,p:[0,0,0,0],sd:R()*9,v:d*2})}if(H.t>.55){reaped(H.px,H.py,70);sweep(200*pr,9,0,8*sm('pull'),0,{stun:.7});if(has('pull',3))for(const e of E)if(!e.dead&&e.k.big&&dist(H.px,H.py,e.x,e.y)<200*pr)e.fz=Math.max(e.fz,1.2);if(has('pull',6)){burst(H.px,H.py,112,60,CY,{kb:240,stun:.3});fxs(2,H.px,H.py,0,130,130*KD,.5,CY,.8);SND.play('slam')}fxs(2,H.px,H.py,0,60,60*KD,.3,CY,.8);shake(8);punch(.05,2.4,.4);stop(.06,1);buzz(35);H.st='free';H.ct=.4;H.combo=2}}
 else if(H.st==='burst'){if(H.t>.5)H.st='free'}
 else if(H.st==='dead'){if(H.t>1.5&&state==='play'){state='over';over()}}
 if(sp&&m>.15){sp*=ST.spd*(H.tie?.42:H.gr>0?.5:1)*(eosa()&&H.hd>T&&ST.u.has('cap')?1.3:1);H.x+=ix*sp*dt;H.y+=iy*sp*dt*.78}
 collide(H,9);if(LV){if(H.st==='dash'||H.st==='ram'||H.st==='roll'||H.st==='blink'||H.st==='rush'||H.st==='slip'||H.st==='ride')smash(H.x,H.y,16);else bump(H,dt,fx0,fy0)}if(LV){if(H.st!=='blink')DGN.slide(LV,H,fx0,fy0,8);if(H.st==='ram')H.go=Math.hypot(H.x-fx0,(H.y-fy0)/KD)/Math.max(dt,.001)}else{H.x=cl(H.x,34,WW-34);H.y=cl(H.y,232,WH-34)}}
const collide=(o,r)=>{for(const p of SOLID){const dx=o.x-p[1],dy=(o.y-p[2])/KD,d=Math.hypot(dx,dy),m=p[3]+r;if(d<m&&d>.01){o.x=p[1]+dx/d*m-dy/d*.4;o.y=p[2]+(dy/d*m+dx/d*.4)*KD}}}; // the small sideways part lets things slip around
// a blow that would have met him, had he not rolled: on him as he rolls, or on the place he rolled from. The answer to it is twice as hard (spring), but not again for three seconds, or rolling about in a crowd would be all there is to do
const dodged=()=>{if(H.st!=='roll'||H.dg||H.dc>0||!mang())return;H.dg=1;SND.play('miss');fxs(2,H.x,H.y,0,46,46*KD,.3,GLD,.9);fxs(3,H.x,H.y-14,0,36,32,.18,GLD,.7);buzz(15)};
function hitHero(dm,a,soft){if(foe&&foe.tg&&foe.tg.gk&&state==='play'){(eosa()?EOSA:SHAM).struck(foe.tg,a);return}if(!soft&&H.inv>0&&state==='play'&&!(foe&&foe.tg))dodged();if(H.inv>0||H.st==='dead'||state!=='play'||foe&&foe.tg)return;if(hunt())dm*=foe&&foe.k.gh===1?.85:G.pl?1.1:1.3;if(H.gd==='gen')dm*=.75;if(mang())dm*=.8;if(eosa())dm*=EOSA.shield();if(lvl('share')&&sham())dm*=SHAM.bear(a);if(H.mk)dm*=1.35;if(G.pl===3&&LV)dm*=1.12;H.hp-=ST.frail*dm*(H.rage>0?.5:1)*(H.st==='spin'?has('spin',6)?.3:.6:BD&&has('spin',6)?.5:1)*(LV?1+G.depth*.16:.8+G.time/300+G.depth*.2)*(1-.12*lvl('iron'))*AM[dens];const fz=lvl('frost');if(fz&&G.fz<=0){G.fz=3;SND.play('ice');fxs(2,H.x,H.y,0,125,125*KD,.4,[.7,1.1,1.5],.8);for(const e of E)if(!e.dead&&dist(H.x,H.y,e.x,e.y)<125)e.fz=(1+.5*fz)*(e.k.big?.35:1)}H.flash=1;H.inv=.3;G.hf++;G.hb++;cam.hurt=soft?.4:1;const hv=dm>20;if(!soft){shake(hv?14:7,a);punch(hv?.08:.03,hv?4:2.2,hv?.7:0);stop(hv?.12:.05,hv);buzz(hv?[90,30,60]:40);blot(hv?2:0)}SND.play('hurt');for(let i=0;i<6;i++)part(H.x,H.y,22,Math.cos(a+rr(-.8,.8))*rr(40,130),Math.sin(a+rr(-.8,.8))*70,rr(40,120),.5,[.5,.02,.04],1,1);if(H.hp<=0&&(G.revived||0)<[0,1,1,2][tier('last')]){G.revived=(G.revived||0)+1;H.hp=ST.hp*(tier('last')>1?1:.5);H.soul=100;H.inv=2;say('아직 죽을 수 없다');fxs(2,H.x,H.y,0,120,120*KD,.6,CY,.9);inkFlash();SND.play('rage');return}if(H.hp<=0){H.hp=0;H.st='dead';H.t=0;H.rage=0;slow=1.4;SND.play('gong');SND.mode(0)}}
// ---- 범사냥꾼: shoots on the move, never alone. Two companions fight by themselves, and three skills send them somewhere.
const hframe=(d,s)=>{if(s==='shot'){const go=H.t>=H.sh;return SPR.u_shot[d][H.mv?((H.run|0)%4)*2+(go?1:0):go?10:H.t<H.sh*.45?8:9]}
 if(s==='roll')return SPR.u_roll[d][Math.min(5,H.t/.44*6|0)];if(s==='whis')return SPR.u_cast[d][H.wk===1?2:H.t<.08?0:1];if(s==='trap')return SPR.u_trap[d][H.t<.14?0:1];if(s==='dead')return SPR.u_die[d][Math.min(3,H.t/.16|0)];
 return H.mv?SPR.u_run[d][(H.run*.8|0)%6]:SPR.u_idle[d][(T*5|0)%4]};
const sees=e=>!e.dead&&e.sp<=0&&!(e.hid&&e.k.nm)&&e.x>cam.x+4&&e.x<cam.x+GFX.vw-4&&e.y>cam.y+16&&e.y<cam.y+GFX.vh+4&&(!LV||e.see&&DGN.see(LV,H.x,H.y,e.x,e.y));
// the thumb steers the feet, the bow finds the nearest by itself
const quarry=(R0=300)=>{let b=null,bd=R0;for(const e of E){const d=dist(H.x,H.y,e.x,e.y)-(e.k.big?30:0);if(d<bd&&sees(e)){bd=d;b=e}}return b};
// with no foe about: the nearest thing that breaks, unless the thumb points well away from it
const thingBy=()=>{if(!LV)return null;const m=Math.hypot(inp.x,inp.y)>.2?Math.atan2(inp.y/KD,inp.x):null;let b=null,bd=210;for(const o of LV.br){if(o.gone)continue;const d=dist(H.x,H.y,o.x,o.y);if(d<bd&&(m===null||d<46||Math.abs(wrap(ang(H.x,H.y,o.x,o.y)-m))<.9)&&DGN.see(LV,H.x,H.y,o.x,o.y)){bd=d;b=o}}return b};
const haim=()=>{if(inp.mouse&&!touch)return aim();const e=quarry()||sham()&&COURT.body(H.x,H.y,260)||thingBy();return e?ang(H.x,H.y,e.x,e.y):Math.hypot(inp.x,inp.y)>.2?Math.atan2(inp.y/KD,inp.x):H.a};
// the thickest of the crowd within reach
const thick=(R0,r)=>{let b=null,bs=-1e9;const L=E.filter(e=>dist(H.x,H.y,e.x,e.y)<R0&&sees(e));for(let i=0;i<L.length;i+=1+(L.length/40|0)){const e=L[i];let n=e.k.big?4:0;for(const q of L)if(dist(e.x,e.y,q.x,q.y)<r)n++;n-=dist(H.x,H.y,e.x,e.y)/90;if(n>bs){bs=n;b=e}}return b};
// a large foe: held for a moment; caught as it leaps or runs in, it goes down. Then the snare will not hold it again for a while
const RUSH={leap:1,run:1,slide:1,whirl:1,goldpig:1,jangsan:1,thief:1,general:1,lunge:1,dash:1,dance:1},caught=e=>{if(e.nt>T)return;e.nt=T+5;if(e.st==='cast'&&RUSH[e.pt]&&!e.hid){e.st='hit';e.t=e.dz=2.1;e.jz=0;e.gx=undefined;e.cool=.7;tally('felled');SND.play('slam');shake(9);fxs(2,e.x,e.y,0,90,90*KD,.4,AMB,.9);say('덫에 걸려 넘어졌다')}else if(e.st!=='hit'){e.hs=Math.max(e.hs||0,1.1);fxs(2,e.x,e.y,0,54,54*KD,.3,AMB,.8)}};
const snares=(x,y,a,L,t=-.32,pu=0)=>{for(const[u,v]of L)TR.push({pu,x:x+Math.cos(a)*v-Math.sin(a)*u,y:y+(Math.sin(a)*v+Math.cos(a)*u)*KD,ox:H.x,oy:H.y,t,on:0,re:0})};
function hact(){const c=H.cd,w=inp.want,mv=Math.hypot(inp.x,inp.y)>.2;if(H.st==='dead')return;const can=H.st==='free'||H.st==='shot';
 if(w.rage&&H.soul>=100&&H.rage<=0){tally('rage');start('whis',haim());H.wk=1;H.inv=.8;kindle();G.rk=0;SND.play('roar');stop(.10,1);slow=.5;shake(14);punch(.12,4,1);buzz([40,30,40,30,140]);for(const g of CT)if(g.st==='f'){g.st='o';g.t=0}const nb=come();if(nb){nb.st='o';nb.t=0;beastRage(nb)}for(let i=0;i<3;i++)later(.1+i*.1,()=>fxs(2,H.x,H.y,0,120+i*50,(120+i*50)*KD,.6,i%2?AMB:RED,.8));const a=H.a;for(let i=0;i<[4,6,7,7][tier('robe')];i++)if(!nb||i%2&&nb.k!=='sj')later(.30+i*.5,()=>herd(i<4?a:H.a));inp.want={};return}
 if(w.roll&&c.roll<=0&&H.st!=='roll'){tally('roll');const e=quarry(330),f=e?ang(H.x,H.y,e.x,e.y):H.a,b=mv?Math.atan2(inp.y/KD,inp.x):f+Math.PI;start('roll',f);H.bk=b;c.roll=1.1*ST.cd*rollK();H.inv=.44;H.tr=0;H.vol=0;if(ST.u.has('horn')){const n=tier('horn')>1?5:3;SND.play('snort');for(let i=0;i<n;i++)later(.06+i*.05,()=>{const s=(i-(n-1)/2)*30;PK.push({hn:1,k:'w',x:H.x-Math.sin(f)*s,y:H.y+Math.cos(f)*s*KD,a:f+(i-(n-1)/2)*.06,v:440,t:0,w:R()*6,set:new Set})})}if(ST.u.has('petal'))halt_(H.x,H.y);if(ST.u.has('hide'))snares(H.x,H.y,f+Math.PI/2,tier('hide')>1?[[0,-24],[0,24]]:[[0,0]],-.12,tier('hide')>2?1:0);SND.play('roll');buzz(12);w.roll=0;puff(H.x,H.y,10);return}
 if(w.dash&&c.dash<=dashFree()&&can){const e=thick(300,60)||COURT.body(H.x,H.y,300);{start('whis',e?ang(H.x,H.y,e.x,e.y):H.a);H.wk=0;c.dash+=3*ST.cd;w.dash=0;call(e?e.x:H.x+Math.cos(H.a)*160,e?e.y:H.y+Math.sin(H.a)*160*KD);SND.play('ready');buzz(25);return}}
 if(w.spin&&c.spin<=snareFree()&&can){tally('snare');const e=thick(270,74),a=e?ang(H.x,H.y,e.x,e.y):haim(),D=e?Math.min(dist(H.x,H.y,e.x,e.y),230):100;start('trap',a);c.spin+=CDH.spin*ST.cd;w.spin=0;const x=e?e.x:H.x+Math.cos(a)*D,y=e?e.y:H.y+Math.sin(a)*D*KD,n=has('spin',3)?7:5,g={x,y,hit:new Map};later(.05,()=>{for(let i=0;i<n;i++){const b=i?(i-1)/(n-1)*TAU+a:0,r=i?58:0;TR.push({x:x+Math.cos(b)*r,y:y+Math.sin(b)*r*KD,ox:H.x,oy:H.y,t:-.26-i*.018,on:0,re:0,g})}SND.play('dash')});return}
 if(w.pull&&c.pull<=0&&can){tally('pull');const e=thick(260,110);w.pull=0;start('whis',e?ang(H.x,H.y,e.x,e.y):H.a);H.wk=0;c.pull=7*ST.cd;RG={x:e?e.x:H.x+Math.cos(H.a)*110,y:e?e.y:H.y+Math.sin(H.a)*110*KD,t:0,D:1.2,r:112*(1+.05*ST.sk.pull)*(CT.some(g=>g.k==='tc')?1.25:1)};if(LV&&!DGN.at(LV,RG.x,RG.y)){RG.x=H.x;RG.y=H.y}CT.forEach((g,i)=>{g.st='r';g.t=0;g.jz=0;g.r0=ang(RG.x,RG.y,g.x,g.y)+(i?0:0);g.ox=g.x;g.oy=g.y});if(CT[0].k!=='tc'&&CT[1].k!=='tc')CT[1].r0=CT[0].r0+Math.PI;const q=come();if(q){q.st='r';q.t=0;q.ox=q.x;q.oy=q.y;q.r0=CT[0].r0+Math.PI/2}SND.play('roar');buzz([15,40,15,40,30]);return}
 if(inp.atk&&H.st==='free'){start('shot',haim());H.sh=.10;H.combo=H.combo%3+1}}
const hmove=dt=>{const s=H.st;if(s==='shot'){const k=(H.rage>0?1.45:1)*(1+.13*lvl('quick'))*(has('atk',6)?1.2:1);H.t+=dt*(k-1);const m=Math.hypot(inp.x,inp.y);H.mv=m>.15;if(H.mv)H.run+=dt*9;if(!H.did&&H.t>=H.sh){H.did=1;H.a=haim();loose(H.a,H.combo===3)}if(H.t>=(H.combo===3?.30:.22)){H.st='free';if(inp.atk)hact()}return true}
 if(s==='roll'){const v=520*(1-Math.pow(H.t/.52,2));H.x+=Math.cos(H.bk)*v*dt;H.y+=Math.sin(H.bk)*v*KD*dt*1.12;H.tr-=dt;if(H.tr<=0){H.tr=.05;AF.push({f:frame(),x:H.x,y:H.y,z:rz()*1.5,t:0});part(H.x,H.y+2,1,0,0,rr(14,40),.42,[.17,.155,.16],.9,2)}if(!H.vol&&H.t>.12){H.vol=1;const n=has('roll',6)?4:2;for(let i=-n;i<=n;i++)arrow(H.a+i*(n>2?.14:.17),15,1);SND.play('swing',2)}if(H.t>.44){H.st='free';if(has('roll',3))H.em=2;puff(H.x,H.y,8)}return true}
 if(s==='whis'||s==='trap'){if(H.t>(s==='trap'?.17:H.wk?.5:.24))H.st='free';return true}return false};
const FAR=115; // further than any blade reaches
const arrow=(a,dm,n,o)=>AR.push({x:H.x+Math.cos(a)*16,y:H.y+Math.sin(a)*16*KD,a,dm:dm*sm('atk'),n,t:0,set:new Set,f:H.rage>0||ST.u.has('sun'),fu:ST.u.has('fur'),...o});
function loose(a,big3){const sun=ST.u.has('sun')&&(tier('sun')>2?(H.sn=(H.sn||0)+1)%2===0:big3);SND.play('swing',big3?2:0);const x=H.x+Math.cos(a)*18,y=H.y-15+Math.sin(a)*18*KD;fxs(3,x,y,0,big3?26:15,big3?22:13,.10,AMB,.7);
 if(big3){for(const o of has('atk',3)?[-.26,-.13,0,.13,.26]:[-.13,0,.13])arrow(a+o,18,3,o?0:{sp:sun,...(ST.u.has('royal')?{ry:1,sk:[],n:99,dm:26*sm('atk')}:{})});gust(a,46);shake(5,a);punch(.02,1,.2);H.x-=Math.cos(a)*5;H.y-=Math.sin(a)*5*KD}else arrow(a+rr(-.02,.02),19,2,{sp:sun})}
// ---- the two that walk with him. v speed, c rest between bites, dm bite, R how far it looks, r how wide it claws, sw what it swats from the air, tg how far foes turn on it
const CST={t:{v:1,c:1.0,dm:13,R:170,r:36,sw:20,tg:75},tw:{v:.9,c:1.3,dm:11,R:78,r:46,sw:44,tg:120},tl:{v:1.35,c:.66,dm:9,R:240,r:28,sw:16,tg:0},tc:{v:1.15,c:4.6,dm:0,R:0,r:0,sw:14,tg:0},
 sn:{v:1.1,c:3,dm:20,sw:20,tg:0},sp:{v:1.05,c:1.7,dm:32,sw:24,tg:0},sj:{v:1.2,c:1.9,dm:100,sw:24,tg:0}};
// 넋: the named beasts of the valley, each come to his whistle once it has been taken a hundred times
const NB={sn:'N',sp:'P',sj:'J'},NBF={idle:'_roar',run:'_walk',bite:'_atk',roar:'_roar'},WHT=[1.05,1.2,1.5],GLD=[1.5,1.02,.28];
const FIREC={t:[EMB,AMB],tw:[[.5,.85,1.5],[.7,1.1,1.6]],tl:[[1.6,1.2,.3],AMB],tc:[[.5,.85,1.5],[1.5,1.1,.4]],sn:[[.5,.9,1.7],[.8,1.2,1.7]],sp:[[1.5,1.02,.28],[1.3,.8,.2]],sj:[[1.05,1.2,1.5],[.5,.85,1.5]],w:[[1.2,.8,.35],AMB]};
const cs=(g,b)=>NB[g.k]?SPR[NB[g.k]+NBF[b]]||SPR['t_'+b]:g.k==='w'?SPR.w_walk||SPR.t_run:SPR[g.k+'_'+b],wideK=()=>(H.rage>0?1.3:1)*(1+.13*lvl('wide'));
function catIn(){AR=[];TR=[];LG=[];RK=[];PK=[];RG=null;FR=[];GP=[];GC=[];OW=[];if(G)G.dk=0;GB=hunt()&&scene===1&&SAVE.nb&&BEOM.ready()?guest():null;CT=hunt()?SAVE.cats.map((k,i)=>({k,i,x:H.x+(i?42:-42),y:H.y+(i?-10:10),a:H.a,st:'f',t:0,c:.6+i*.4,w:0,jz:0,mv:0,tn:0,ch:0,set:new Set})):[];birdIn()}
const guest=()=>({k:SAVE.nb,i:2,x:H.x,y:H.y-34,a:H.a,st:'f',t:0,c:.5,w:0,jz:0,mv:0,tn:0,ch:0,n:scene===1?9:4,go:0,hit:0,dis:1,set:new Set}),
 come=()=>{if(!SAVE.nb||!BEOM.ready())return null;if(!GB){GB=guest();dust(cframe(GB),GB.x,GB.y,0,70,{to:FIREC[GB.k][0],up:1.2});fxs(2,GB.x,GB.y,0,44,44*KD,.35,FIREC[GB.k][0],.9)}GB.set.clear();GB.jz=GB.ch=GB.go=GB.hit=0;return GB},
 fadeOff=()=>{dust(cframe(GB),GB.x,GB.y,0,130,{to:FIREC[GB.k][0],up:1.4});GB=null};
function leap(g,x,y,big,d){g.st='b';g.t=0;g.big=big;g.ox=g.x;g.oy=g.y;g.tx=x;g.ty=y;g.a=ang(g.x,g.y,x,y);g.d=d||(big?.30:.22);g.hit=0;puff(g.x,g.y,big?10:5)}
// 범 부르기: both go, each in its own way
function call(x,y){G.hq=tier('hood')>2?2:0;for(const g of CT){g.nx=x;g.ny=y;g.set.clear();g.ch=0;g.ag=has('dash',6)?1:0;g.hd=ST.u.has('hood')?1:0;if(g.k==='tc'){for(let i=0;i<2;i++)fxs(3,i?x:g.x,(i?y:g.y)-14,0,30,34,.25,FIREC.tc[0],.8);g.x=x;g.y=y;g.jz=0;if(LV&&!DGN.ok(LV,x,y,8))[g.x,g.y]=DGN.nearest(LV,x,y);g.st='l';g.t=0;g.big=1;g.D=.5}else if(g.k==='tl'){g.ch=3+2*g.ag;leap(g,x,y,1,.2)}else leap(g,x+(g.i?rr(-18,18):0),y,1,g.k==='tw'?.40:.30)}
 const q=come();if(q){q.ag=has('dash',6)?1:0;q.hd=ST.u.has('hood')?1:0;beastCall(q,x,y)}
 for(let i=0;i<lvl('shade');i++)later(.75+i*.28,()=>{const f=SPR[(CT[0].k==='tc'?'tw':CT[0].k)+'_bite'],a=rr(0,TAU);AF.push({f:f[dirOf(a)][2],x,y,z:6,t:-.08});claw(x,y,a,44,CY);fxs(2,x,y,0,64,64*KD,.3,CY,.8);SND.play('swing',2);if(bite(x,y,62*wideK(),26*sm('dash'),{kb:120}))SND.play('hit',3)})}
function herd(a){const n=6,X=-Math.sin(a),Y=Math.cos(a);SND.play('roar');shake(8);buzz(60);for(let i=0;i<n;i++){const u=(i-(n-1)/2)*62+rr(-14,14),b=-300+rr(-50,30);PK.push({k:['t','tw','tl','t'][R()*4|0],x:H.x+Math.cos(a)*b+X*u,y:H.y+(Math.sin(a)*b+Y*u)*KD,a,t:0,w:rr(0,6),set:new Set,v:rr(560,660)})}}
// 굶주린 범: v is what the whole round takes beside the rest, so that it truly comes that much more often
const hungry=(c,v)=>Math.max(.04,(c+v)/(1+[0,.20,.35,.50][lvl('hungry')])-v);
// 협공: bitten by one and then, within three seconds, by the other
function gang(e,g){if(e.dead||e.sp>0)return;const q=e.gg;if(!q||q.g===g||T-q.t>3){if(!(e.gx>T))e.gg={g,t:T};return}e.gg=null;e.gx=T+.7;const a=ang(q.g.x,q.g.y,g.x,g.y);SND.play('hit',5);fxs(5,e.x,e.y-15,.75,40,3.6,.2,RED,1.2);fxs(5,e.x,e.y-15,-.75,40,3.6,.2,FIREC[g.k]?FIREC[g.k][0]:AMB,1.2);for(let i=0;i<7;i++)part(e.x,e.y,rr(8,24),rr(-150,150),rr(-90,90),rr(40,150),.45,e.k.gh?[.12,.4,.38]:BL,e.k.gh?.5:1,1.6);hurt(e,gangDm(lvl('gang'))*deep()*sm('soul'),a,40,{pw:1.7,stun:.3,fin:1})}
function bite(x,y,r,dm,o){let n=0;for(const e of E)if(!e.dead&&dist(x,y,e.x,e.y)<r+e.k.r){const ex=o.ex&&!e.k.big&&e.hp<e.mx*.6;if(hurt(e,dm*(ex?2.6:1)*(e.hl>T?1.6:1)*(1+.18*lvl('wide')),ang(x,y,e.x,e.y)+rr(-.3,.3),o.kb,{pw:1.5,stun:o.stun||0,fin:1}))n++;if(G.cg)gang(e,G.cg)}n+=COURT.reap(x,y,r);COURT.snip(x,y,r*.8);noise_(x,y);smash(x,y,r);gnash(n,x,y);return n}
function gnash(n,x,y){if(n&&ST.u.has('fang')&&(G.fn=(G.fn||0)+n)>=(tier('fang')>1?8:12)){G.fn=0;later(.08,()=>{const R5=tier('fang')>2?165:130;SND.play('roar');shake(6);fxs(2,x,y,0,R5,R5*KD,.5,AMB,.9);for(const e of E)if(!e.dead&&e.sp<=0&&dist(x,y,e.x,e.y)<R5+e.k.r){if(tier('fang')>2)e.vu=T+4;if(e.k.big)e.fz=Math.max(e.fz,.5);else{e.st='hit';e.t=Math.max(e.t,1)}}})}}
const claw=(x,y,a,r,c=[2.4,1.7,.8])=>{for(let i=-1;i<2;i++)fxs(5,x-Math.sin(a)*i*9,y-16+Math.cos(a)*i*7,a+.5,r,3.4,.20,c,1.2)};
// the weakest near a place, for the leopard
const weak=(x,y,R0,set)=>{let b=null,bs=1e9;for(const e of E){if(set&&set.has(e)||!sees(e))continue;const d=dist(x,y,e.x,e.y);if(d>R0)continue;const s=e.hp/e.mx*180+d*.3+(e.k.big?70:0);if(s<bs){bs=s;b=e}}return b};
// what it goes for by itself
function prey(g){const c=CST[g.k];if(g.k==='tl')return weak(H.x,H.y,c.R);let b=null,bd=1e9;for(const e of E){if(!sees(e))continue;const h=dist(H.x,H.y,e.x,e.y),q=dist(g.x,g.y,e.x,e.y),d=g.k==='tw'?q:h+q*.25;if(d<(g.k==='tw'&&h<230?c.R:g.k==='tw'?0:c.R)&&d<bd){bd=d;b=e}}return b}
// where it stands when it has nothing to do: one on each side, so neither hides him or the other. The white tiger puts itself between him and them
function post(g){if(g.k==='tw'&&state==='play'){const e=quarry(230);if(e){const a=ang(H.x,H.y,e.x,e.y),d=Math.min(58,dist(H.x,H.y,e.x,e.y)*.6);return[H.x+Math.cos(a)*d,H.y+Math.sin(a)*d*KD]}}return g.i>1?[H.x-Math.cos(H.a)*10,H.y-34]:g.i?[H.x+42,H.y-10]:[H.x-42,H.y+10]}
// an animal that has gone on to something else is no longer in the middle of a jump
const offJump=g=>{if(g.jp&&g.st!=='f'&&g.st!=='v'){g.jp=null;if(g.st!=='b')g.jz=0}};
function follow(g,dt){const[x,y]=post(g),d=dist(g.x,g.y,x,y);if(d>420){g.x=x;g.y=y}
 // a wall stands between it and him: it jumps over
 if(g.jp&&T-g.jp.s<.1&&d<=420){const j=g.jp;j.s=T;j.t+=dt;const u=Math.min(1,j.t/j.d);g.x=j.ox+(x-j.ox)*u;g.y=j.oy+(y-j.oy)*u;g.jz=Math.sin(u*Math.PI)*44;g.a=ang(j.ox,j.oy,x,y);g.mv=true;g.w+=dt*7;if(u>=1){g.jp=null;g.jz=0;if(LV&&!DGN.ok(LV,g.x,g.y,8))[g.x,g.y]=DGN.nearest(LV,g.x,g.y);puff(g.x,g.y,4)}return}
 if(g.jp){g.jp=null;g.jz=0}
 if(LV&&d>50){g.vt=(g.vt||0)-dt;if(g.vt<=0){g.vt=.15;g.blk=DGN.see(LV,g.x,g.y,x,y)?0:(g.blk||0)+1;if(g.blk>1){g.blk=0;g.jp={ox:g.x,oy:g.y,t:0,d:cl(d/620,.26,.5),s:T};puff(g.x,g.y,4);return}}}
g.mv=d>(g.mv?8:26);if(g.mv){g.a+=wrap(ang(g.x,g.y,x,y)-g.a)*Math.min(1,dt*12);const v=Math.min(340,90+d*2.4)*CST[g.k].v;const ox=g.x,oy=g.y;g.x+=Math.cos(g.a)*v*dt;g.y+=Math.sin(g.a)*v*KD*dt;if(LV)DGN.slide(LV,g,ox,oy,8);g.w+=dt*v*.05}else{const up=Math.sin(H.a),b=Math.abs(Math.cos(H.a))<.5?Math.atan2(up,g.i?-1:1):H.a;g.a+=wrap(b-g.a)*Math.min(1,dt*5)}}
// a slow pull that leaves them walking
const tug=(x,y,r,dt)=>{for(const e of E){if(e.dead||e.k.big||e.sp>0||LV&&!e.see)continue;const d=dist(x,y,e.x,e.y);if(d<r&&d>14){const q=1-Math.exp(-dt*1.9);e.x+=(x-e.x)*q;e.y+=(y-e.y)*q}}if(R()<dt*9){const b=rr(0,TAU),d=rr(.5,1)*r;S.push({k:4,x:x+Math.cos(b)*d,y:y+Math.sin(b)*d*KD-8,rot:Math.atan2(-Math.sin(b)*KD,-Math.cos(b)),sx:8,sy:5,life:.45,t:0,c:AMB,a:.6,p:[0,0,0,0],sd:R()*9,v:d*1.5})}};
// the lantern: 창귀 calls the small ones to itself
const lure=(x,y,r,k,dt)=>{for(const e of E){if(e.dead||e.k.big||e.sp>0)continue;const d=dist(x,y,e.x,e.y);if(LV&&!e.see&&d>70)continue;if(d<r){e.st='hit';e.t=Math.max(e.t,.16);if(d>20){const q=1-Math.exp(-dt*k);e.x+=(x-e.x)*q;e.y+=(y-e.y)*q}}}};
// 범 머리 가죽: what the called ones kill gives something back
function called(g,k0){const n=G.kills-k0;if(!n||!ST.u.has('hood'))return;if(g.hd){for(const q of CT)q.hd=0;H.cd.dash*=.5;fxs(2,H.x,H.y,0,34,34*KD,.4,AMB,1)}if(tier('hood')>1&&H.rage<=0)H.soul=Math.min(100,H.soul+.4*n*ST.soul)}
function cat(g,dt){offJump(g);const c=CST[g.k],rg=H.rage>0,wk=wideK(),[f0,f1]=FIREC[g.k];g.t+=dt;g.c-=dt;g.tn-=dt;
 for(const p of EP)if(!p.dead&&dist(g.x,g.y,p.x,p.y)<(g.st==='f'?c.sw:44))cutShot(p); // what flies at them is swatted when it is near enough
 if(g.st==='f'){
  if(g.k==='tc'){const e=g.c<=0&&H.st!=='dead'?thick(230,90):null;if(e&&E.filter(q=>!q.dead&&!q.k.big&&dist(q.x,q.y,e.x,e.y)<100).length>2){g.st='l';g.t=0;g.big=0;g.D=1.25;g.ox=g.x;g.oy=g.y;const a=ang(H.x,H.y,e.x,e.y),d=Math.max(64,dist(H.x,H.y,e.x,e.y)-8);g.nx=H.x+Math.cos(a)*d;g.ny=H.y+Math.sin(a)*d*KD;if(LV&&!DGN.at(LV,g.nx,g.ny)){g.nx=e.x;g.ny=e.y}SND.play('pull')}else follow(g,dt)}
  else{const up=g.c<=0&&H.st!=='dead',q=up?COURT.body(H.x,H.y,215):null,e=up?q&&R()<.85?q:prey(g)||q:null;if(e)leap(g,e.x,e.y,0,g.k==='tl'?.16:.22);else follow(g,dt)}}
 else if(g.st==='b'){const u=Math.min(1,g.t/g.d);if(!g.hit){g.x=g.ox+(g.tx-g.ox)*u;g.y=g.oy+(g.ty-g.oy)*u;g.jz=Math.sin(u*Math.PI)*(g.big?g.k==='tl'?16:34:15);if(g.big&&R()<dt*40)AF.push({f:cframe(g),x:g.x,y:g.y,z:g.jz,t:0})}
  if(u>=1&&!g.hit){g.hit=1;g.jz=0;if(LV&&!DGN.ok(LV,g.x,g.y,8))[g.x,g.y]=DGN.nearest(LV,g.x,g.y);const w6=has('soul',6)?1.35:1,k0=G.kills;G.hk=g.big;G.cg=lvl('gang')?g:null;claw(g.x,g.y,g.a,g.big&&g.k!=='tl'?46:28,g.k==='tw'?[1.4,2,2.6]:undefined);
   if(!g.big){if(bite(g.x,g.y,c.r*wk*w6,c.dm*sm('soul')*(1+.6*lvl('hungry')),{ex:g.k==='tl',kb:g.k==='tw'?290:g.k==='tl'?70:190,stun:g.k==='tw'?.4:.25}))SND.play('hit',2);if(g.k==='tl'&&G.kills>k0)g.kk=1}
   else if(g.k==='tl'){const m=sm('dash');bite(g.x,g.y,32*wk,26*m,{ex:1,kb:60,stun:.3});SND.play('hit',4);shake(3,g.a)}
   else{const w=g.k==='tw',m=sm('dash')*(g.ag<0?.6:1),r=(w?88:68)*wk,n=bite(g.x,g.y,r,(w?24:38)*m,{ex:!w,kb:w?330:210,stun:w?1.2:.6});if(w)g.tn=2.5;fxs(2,g.x,g.y,0,r*1.1,r*1.1*KD,.35,f1,.9);SND.play('slam');SND.play('kill');if(n){stop(.08,1);shake(10,g.a);punch(.06,2.4,.5);buzz(35);if(n>4)blot(2)}for(let i=0;i<14;i++){const b=rr(0,TAU);part(g.x,g.y,rr(2,10),Math.cos(b)*rr(60,200),Math.sin(b)*rr(40,120),rr(40,130),.5,R()<.5?f0:[.2,.17,.15],.6,1.6)}}
   G.hk=0;G.cg=null;if(g.big)called(g,k0)}
  if(g.t>g.d+(g.big?g.ch>0?.05:.24:.16)){if(g.big&&g.k==='tl'&&g.ch>0){const e=weak(g.x,g.y,170,g.set);if(e){g.ch--;g.set.add(e);leap(g,e.x,e.y,1,.13);return}}
   if(g.big&&g.ag>0&&g.k!=='tl'){g.ag=-1;let b=null,bs=0;for(const e of E)if(sees(e)&&dist(g.x,g.y,e.x,e.y)<190&&dist(g.x,g.y,e.x,e.y)>50){let n=1;for(const q of E)if(!q.dead&&dist(e.x,e.y,q.x,q.y)<60)n++;if(n>bs){bs=n;b=e}}if(b){leap(g,b.x,b.y,1,.28);return}}
   g.st='f';g.c=hungry((rg?.3:1-.11*Math.min(4,H.soul/25|0))*c.c*(has('soul',3)?.7:1),.38);if(g.kk){g.kk=0;g.c=Math.min(g.c,.12)}}}
 else if(g.st==='l'){const r=(g.big?120:108)*wk;if(!g.big){const q=Math.min(1,g.t/.3);g.x=g.ox+(g.nx-g.ox)*q;g.y=g.oy+(g.ny-g.oy)*q;g.mv=q<1}lure(g.x,g.y,r,g.big?6:2.4,dt);if(R()<dt*16){const b=rr(0,TAU),d=rr(.5,1)*r;S.push({k:4,x:g.x+Math.cos(b)*d,y:g.y+Math.sin(b)*d*KD-12,rot:Math.atan2(-Math.sin(b)*KD,-Math.cos(b)),sx:9,sy:6,life:.45,t:0,c:f1,a:.7,p:[0,0,0,0],sd:R()*9,v:d*1.6})}
  if(g.t>=g.D){const k0=G.kills;G.hk=g.big;burst(g.x,g.y,(g.big?80:58)*wk*(has('soul',6)?1.35:1),g.big?28*sm('dash'):14*sm('soul')*(1+.6*lvl('hungry')),f0,{kb:60,stun:.35});if(lvl('gang'))for(const e of E)if(!e.dead&&dist(g.x,g.y,e.x,e.y)<(g.big?80:58)*wk+e.k.r)gang(e,g);if(g.big){SND.play('slam');shake(6)}G.hk=0;if(g.big)called(g,k0);if(g.big&&g.ag>0){g.ag=-1;g.t=.15;return}g.st='w';g.t=0;g.c=hungry(c.c*(rg?.5:1)*(has('soul',3)?.7:1),1.55)}}
 else if(g.st==='w'){if(g.t>.3)g.st='f'}
 else if(g.st==='r'){if(!RG){g.st='f';g.c=.4;return}const q=Math.min(1,g.t/.12),ox=g.x,oy=g.y;if(g.k==='tc'){g.x=g.ox+(RG.x-g.ox)*q;g.y=g.oy+(RG.y-g.oy)*q;g.a=T*9%TAU}else{const a=g.r0+g.t*11.5,rr_=RG.r*(1-.35*g.t/RG.D),x=RG.x+Math.cos(a)*rr_,y=RG.y+Math.sin(a)*rr_*KD;g.x=q<1?g.ox+(x-g.ox)*q:x;g.y=q<1?g.oy+(y-g.oy)*q:y;g.a=q<1?ang(ox,oy,x,y):a+Math.PI/2;g.w+=dt*22;if(R()<dt*24){AF.push({f:cframe(g),x:g.x,y:g.y,z:0,t:0});puff(g.x,g.y,1)}}part(g.x+rr(-14,14),g.y,rr(4,20),0,0,rr(20,60),.5,f0,.1,1.4,-20)}
 else if(g.t>.55){g.st='f';g.c=0}
 if(R()<(rg?.7:.25))part(g.x-Math.cos(g.a)*rr(-14,20),g.y-Math.sin(g.a)*rr(-6,8),rr(20,30)+g.jz,0,0,rr(20,50),rr(.35,.7),R()<.7?f0:f1,.1,1.2,-20)}
// 몰이: whatever is inside the ring is driven to its middle, and the end depends on who ran it
function drive(dt){const q=RG,in_=r=>E.filter(e=>!e.dead&&dist(q.x,q.y,e.x,e.y)<r+e.k.r);q.t+=dt;const now=q.r*(1-.35*q.t/q.D);
 for(const e of E){if(e.dead||e.k.big||e.sp>0||LV&&!e.see)continue;const d=dist(q.x,q.y,e.x,e.y);if(d<q.r+26){e.st='hit';e.t=Math.max(e.t,.2);if(d>24){const k=1-Math.exp(-dt*(d>now-14?9:2.6));e.x+=(q.x-e.x)*k;e.y+=(q.y-e.y)*k}}}
 if(q.t<q.D)return;RG=null;const C=k=>CT.some(g=>g.k===k),gg=ST.u.has('gong'),st=.8+(C('tw')?.7:0)+(gg?tier('gong')>1?2.4:1.6:0),m=sm('pull');for(const e of in_(80))hurt(e,(C('t')?13:8)*m,rr(0,TAU),0,{stun:st,fin:1});COURT.reap(q.x,q.y,96);COURT.snip(q.x,q.y,90);if(ST.u.has('chain'))MEN.tieUp(in_(96),q.x,q.y);
 if(has('pull',3))for(const e of in_(120))if(e.k.big)e.fz=Math.max(e.fz,1.2);fxs(2,q.x,q.y,0,70,70*KD,.35,AMB,.8);shake(6);SND.play('slam');if(C('tw'))SND.play('roar');
 if(gg){SND.play('gong');for(let i=0;i<3;i++)later(i*.08,()=>fxs(2,q.x,q.y,0,90+i*24,(90+i*24)*KD,.5,[1.5,1.05,.35],.9));burst(q.x,q.y,112,26*m,[1.5,1.05,.35],{kb:0,stun:st});if(tier('gong')>2)for(let j=1;j<3;j++)later(j*.5,()=>{SND.play('gong');shake(4);for(let i=0;i<2;i++)later(i*.08,()=>fxs(2,q.x,q.y,0,90+i*24+j*12,(90+i*24+j*12)*KD,.5,[1.5,1.05,.35],.8));burst(q.x,q.y,112+j*10,18*m,[1.5,1.05,.35],{kb:0,stun:.8})})}
 if(has('pull',6)){for(let i=0;i<4;i++)claw(q.x+rr(-20,20),q.y+rr(-12,12),i*.8,52);bite(q.x,q.y,104,46,{kb:220,stun:.3})}
 if(C('tl')){const s=new Set;for(let i=0;i<3;i++){const e=weak(q.x,q.y,130,s);if(!e)break;s.add(e);later(i*.09,()=>{if(!e.dead){claw(e.x,e.y,rr(0,TAU),30);hurt(e,(e.hp<e.mx*.6?78:30)*m*(e.k.big?.5:1),rr(0,TAU),60,{pw:1.5,fin:1});SND.play('hit',2)}})}}
 beastDrive(q,m);
 if(lvl('toll')){const l=lvl('toll');SND.play('bell');for(let i=0;i<3;i++)later(i*.09,()=>fxs(2,q.x,q.y,0,110+i*22,(110+i*22)*KD,.55,[1.3,.9,.3],.7));burst(q.x,q.y,135,tollDm(),[1.3,.9,.3],{kb:0,stun:1})}}

// ---- 넋으로 부르는 짐승: 구미호 lights a fire on each tail and lets the nine go, 금돼지 runs straight through, 장산범 is gone and then behind the strongest
// FR fires that fall, GP pounces out of the dark, GC coins in the air
const DIM=[.30,.38,.52],haste=()=>(H.rage>0?.35:1-.11*Math.min(4,H.soul/25|0))*(has('soul',3)?.7:1);
// where the i-th fire sits above her back
const tailAt=(g,i)=>{const b=(i-4)*.36;return[g.x-Math.cos(g.a)*11+Math.sin(b)*41,g.y-1,(g.jz||0)+27+Math.cos(b)*35+Math.sin(T*3+i*1.7)*1.6]};
const foxOut=(g,n,dm)=>{const L=E.filter(e=>sees(e)&&dist(g.x,g.y,e.x,e.y)<330).sort((a,b)=>dist(g.x,g.y,a.x,a.y)-dist(g.x,g.y,b.x,b.y)).slice(0,16);SND.play('foxfire');for(let i=0;i<n&&FO.length<60;i++){const j=i%9;FO.push({i:0,o:g,j,t:-.10-i*.045,x:g.x,y:g.y,a:-Math.PI/2+(j-4)*.33,v:190,e:L.length?L[i*3%L.length]:null,sd:R()*9,dm,bl:has('soul',6)?1:0})}};
function vixen(g,dt){follow(g,dt);const e=H.st!=='dead'&&quarry(300);if(!e)return;g.n=Math.min(9,(g.n||0)+dt*CST.sn.c/haste());if(g.n>=9){g.st='o';g.t=0;g.n=0;g.a=ang(g.x,g.y,e.x,e.y);foxOut(g,9,CST.sn.dm*sm('soul'));fxs(2,g.x,g.y,0,54,54*KD,.35,FXB,.9)}}
// what 금돼지 shakes out of them goes straight into the purse: every coin that is seen is one coin
const coins=(x,y,n)=>{for(let i=0;i<n&&GC.length<40;i++)GC.push({x,y,z:rr(12,26),vx:rr(-70,70),vy:rr(-40,40),vz:rr(110,230),t:0,ph:R()*9})};
const shed=(n,x,y)=>{if(n<1)return;G.gp=(G.gp||0)+n*(.12+.04*G.depth)*DC[dens];const c=G.gp|0;if(c<1)return;G.gp-=c;SAVE.coin+=c;tally('shed',c);coins(x,y,c);SND.play('coin')};
const gild=(x,y,a,n)=>{for(let i=0;i<n;i++)part(x-Math.cos(a)*rr(8,30),y-Math.sin(a)*rr(5,18),rr(4,26),-Math.cos(a)*rr(20,90),-Math.sin(a)*rr(10,50),rr(10,60),rr(.3,.6),R()<.6?GLD:[.24,.19,.15],.4,rr(1.2,2.4))};
function boar(g,dt){
 if(g.st==='f'){const e=g.c<=0&&H.st!=='dead'?thick(260,70):null;if(!e)return follow(g,dt);g.st='c';g.t=0;g.big=0;g.go=0;g.ch=0;g.d=.62;g.a=ang(g.x,g.y,e.x,e.y);g.set.clear();SND.play('snort');return}
 const w=g.big?.12:.24;if(g.t<w){if(R()<.7)puff(g.x-Math.cos(g.a)*20,g.y-Math.sin(g.a)*12,1);return}if(!g.go){g.go=1;SND.play('dash')}
 const v=(g.big?690:590)*dt,ox=g.x,oy=g.y,k0=G.kills;g.x+=Math.cos(g.a)*v;g.y+=Math.sin(g.a)*v*KD;g.w+=dt*26;let end=g.t>w+g.d,n=0;if(LV&&!DGN.ok(LV,g.x,g.y,12)){g.x=ox;g.y=oy;end=1;fxs(2,ox,oy,0,46,46*KD,.35,GLD,.8);SND.play('slam')}
 if(R()<dt*9)AF.push({f:cframe(g),x:ox,y:oy,z:0,t:0,tn:9});gild(g.x,g.y,g.a,2);puff(g.x-Math.cos(g.a)*22,g.y-Math.sin(g.a)*12,1);G.hk=g.big;
 for(const e of E)if(!e.dead&&e.sp<=0&&!g.set.has(e)&&dist(g.x,g.y,e.x,e.y)<(has('soul',6)?54:42)*wideK()+e.k.r){g.set.add(e);const sd=wrap(ang(g.x,g.y,e.x,e.y)-g.a)>0?1:-1;if(hurt(e,(g.big?66*sm('dash'):CST.sp.dm*sm('soul'))*(e.k.big?1.5:1),g.a+sd*.55,g.big?420:350,{pw:1.7,stun:.55,fin:1}))n++}n+=COURT.reap(g.x,g.y,44*wideK());
 if(n){SND.play('hit',Math.min(n,6));shake(5,g.a);gnash(n,g.x,g.y);shed(G.kills-k0,g.x,g.y)}smash(g.x,g.y,24);G.hk=0;if(g.big)called(g,k0);
 if(end){g.go=0;g.set.clear();if(g.big&&g.ch-->0){const e=thick(240,70);g.a=e?ang(g.x,g.y,e.x,e.y):g.a+Math.PI;g.t=0;g.d=.5;return}g.big=0;g.st='f';g.c=haste()*CST.sp.c}}
// the hardest one to bring down
const most=R0=>{let b=null,bs=-1e9;for(const e of E){if(!sees(e))continue;const d=dist(H.x,H.y,e.x,e.y);if(d>R0)continue;const v=e.hp+(e.k.big?1e4:0)-d*.05;if(v>bs){bs=v;b=e}}return b};
const bigClaw=(x,y,a)=>{for(let i=-1;i<2;i++)fxs(6,x-Math.sin(a)*i*15,y-18+Math.cos(a)*i*10,a+.5,46,6,.42,[.7,.85,1.15],1,[1,0,0,0]);fxs(2,x,y,0,56,56*KD,.34,DIM,.9);splat(x,y,26);for(let i=0;i<9;i++)part(x,y,rr(8,26),Math.cos(a+rr(-.8,.8))*rr(60,190),Math.sin(a+rr(-.8,.8))*rr(40,110),rr(30,120),.5,[.5,.02,.04],1,rr(1,1.8))};
const pounceAt=(e,b,dm,o)=>GP.push({x0:e.x+Math.cos(b)*110,y0:e.y+Math.sin(b)*110*KD,x1:e.x-Math.cos(b)*34,y1:e.y-Math.sin(b)*34*KD,a:b+Math.PI,t:-.16,e,dm,...o});
const fade_=g=>{dust(cframe(g),g.x,g.y,0,130,{to:WHT,up:1.3});SND.play('call')};
function stalker(g,dt){
 if(g.st==='f'){const e=g.c<=0&&H.st!=='dead'?most(270):null;if(!e)return follow(g,dt);fade_(g);g.st='h';g.t=0;g.e=e;return}
 let e=g.e;if(!e||e.dead)e=g.e=most(270);if(!e&&(g.st==='h'||!g.hit)){g.st='f';g.hit=g.jz=0;g.c=.5;return}
 if(g.st==='h'){if(g.t<0){g.x=H.x;g.y=H.y;return}const b=e.a+Math.PI;g.nx=e.x+Math.cos(b)*78;g.ny=e.y+Math.sin(b)*78*KD;if(LV&&!DGN.ok(LV,g.nx,g.ny,10))[g.nx,g.ny]=DGN.nearest(LV,g.nx,g.ny);if(g.t>.55){g.x=g.ox=g.nx;g.y=g.oy=g.ny;g.a=ang(g.x,g.y,e.x,e.y);g.st='p';g.t=0;g.hit=0;SND.play('tiger')}return}
 const u=Math.min(1,g.t/.17);if(!g.hit){g.x=g.ox+(e.x-g.ox)*u*.86;g.y=g.oy+(e.y-g.oy)*u*.86;g.jz=Math.sin(u*Math.PI)*22;if(R()<dt*9)AF.push({f:cframe(g),x:g.x,y:g.y,z:g.jz,t:0,tn:9})}
 if(u>=1&&!g.hit){g.hit=1;g.jz=0;if(LV&&!DGN.ok(LV,g.x,g.y,8))[g.x,g.y]=DGN.nearest(LV,g.x,g.y);bigClaw(e.x,e.y,g.a);let n=1;for(const q of E)if(q!==e&&!q.dead&&q.sp<=0&&dist(e.x,e.y,q.x,q.y)<(has('soul',6)?68:48)*wideK()+q.k.r&&hurt(q,CST.sj.dm*.42*sm('soul'),ang(e.x,e.y,q.x,q.y),230,{pw:1.4,stun:.4,fin:1}))n++;hurt(e,CST.sj.dm*sm('soul')*(e.k.big?1.7:1),g.a,170,{pw:2,stun:.6,fin:1});COURT.reap(e.x,e.y,56*wideK());gnash(n,e.x,e.y);smash(e.x,e.y,40);SND.play('kill');shake(9,g.a);stop(.06,1);punch(.05,2,.4)}
 if(g.t>.5){g.st='f';g.hit=0;g.e=null;g.c=haste()*CST.sj.c}}
function beast(g,dt){const c=CST[g.k],[f0,f1]=FIREC[g.k];g.t+=dt;g.c-=dt;g.tn-=dt;if(g.st==='f'&&H.rage<=0)return fadeOff();if(g.st==='v'){follow(g,dt);if(H.rage<=0||g.t>3){g.st='f';g.c=.6}return}
 if(g.st!=='h'){if(LV&&g.st!=='b'&&!g.jp&&!DGN.at(LV,g.x,g.y))[g.x,g.y]=DGN.nearest(LV,g.x,g.y);for(const p of EP)if(!p.dead&&dist(g.x,g.y,p.x,p.y)<c.sw)cutShot(p)}
 if(g.st==='o'){if(g.t>.5)g.st='f'}
 // up out of the ground
 else if(g.st==='u'){g.jz=Math.sin(Math.min(1,g.t/.42)*Math.PI)*46;if(g.t>.42){g.jz=0;g.st='f';g.c=.8}}
 // 구미호 called: she comes down in the thick of them, and her fires fly out
 else if(g.st==='b'){const u=Math.min(1,g.t/g.d);if(!g.hit){g.x=g.ox+(g.tx-g.ox)*u;g.y=g.oy+(g.ty-g.oy)*u;g.jz=Math.sin(u*Math.PI)*36;if(R()<dt*14)AF.push({f:cframe(g),x:g.x,y:g.y,z:g.jz,t:0,tn:9})}
  if(u>=1&&!g.hit){g.hit=1;g.jz=0;if(LV&&!DGN.ok(LV,g.x,g.y,8))[g.x,g.y]=DGN.nearest(LV,g.x,g.y);const k0=G.kills;G.hk=1;fxs(2,g.x,g.y,0,104,104*KD,.4,FXB,1);const n=burst(g.x,g.y,92*wideK(),32*sm('dash'),FXB,{kb:210,stun:.45,fin:1})+COURT.reap(g.x,g.y,92*wideK());gnash(n,g.x,g.y);SND.play('slam');shake(9);punch(.05,2,.4);foxOut(g,g.ag?15:9,20*sm('dash'));G.hk=0;called(g,k0)}if(g.t>g.d+.55)g.st='f'}
 else if(g.k==='sn')vixen(g,dt);else if(g.k==='sp')boar(g,dt);else stalker(g,dt);
 if(g.st!=='h'&&R()<(H.rage>0?.8:.35))part(g.x-Math.cos(g.a)*rr(-14,20),g.y-Math.sin(g.a)*rr(-6,8),rr(14,34)+(g.jz||0),0,0,rr(20,50),rr(.35,.7),R()<.7?f0:f1,.1,1.2,-20)}
// 범 부르기
function beastCall(g,x,y){g.go=g.hit=0;g.jz=0;if(g.k==='sn')return leap(g,x,y,1,.34);if(g.k==='sp'){g.st='c';g.t=0;g.big=1;g.ch=1+g.ag;g.a=ang(g.x,g.y,x,y);g.d=Math.max(.34,dist(g.x,g.y,x,y)/690+.16);SND.play('snort');return}
 fade_(g);g.st='h';g.t=-1;g.e=null;fxs(2,x,y,0,150,150*KD,.8,WHT,.8);const L=[];for(const e of E)if(!e.dead&&e.sp<=0&&dist(x,y,e.x,e.y)<150){L.push(e);if(!e.k.big){e.st='hit';e.t=Math.max(e.t,1.5)}}
 L.sort((a,b)=>b.hp-a.hp).slice(0,g.ag?8:5).forEach((e,i)=>later(.25+i*.13,()=>{if(!e.dead)pounceAt(e,rr(0,TAU),72*sm('dash'),{g,r:44})}))}
// 산군
function beastRage(g){
 if(g.k==='sn')for(let i=0;i<44;i++)later(.35+i*.055,()=>{if(H.st==='dead')return;const L=E.filter(sees),e=L.length&&R()<.8?L[R()*L.length|0]:null,b=rr(0,TAU),d=rr(30,150);FR.push({x:e?e.x+rr(-8,8):H.x+Math.cos(b)*d,y:e?e.y+rr(-5,5):H.y+Math.sin(b)*d*KD,t:0})});
 if(g.k==='sp'){const a=H.a;for(let j=0;j<4;j++)later(.25+j*.42,()=>{SND.play('snort');SND.play('dash');shake(8);const X=-Math.sin(a),Y=Math.cos(a);for(let i=0;i<5;i++){const u=(i-2)*56+rr(-10,10),b=-290+rr(-60,30);PK.push({k:'sp',x:H.x+Math.cos(a)*b+X*u,y:H.y+(Math.sin(a)*b+Y*u)*KD,a,t:0,w:rr(0,6),set:new Set,v:rr(560,650),gd:1})}})}
 if(g.k==='sj'){G.dk=T+3;fade_(g);g.st='v';g.t=0;for(let i=0;i<16;i++)later(.5+i*.14,()=>{const L=E.filter(sees);if(L.length&&H.st!=='dead')pounceAt(L[R()*L.length|0],rr(0,TAU),44*sm('rage'),{r:54})})}}
// 몰이: 구미호 burns what was driven together, 금돼지 comes up under it, 장산범 takes the strongest of it from every side
function beastDrive(q,m){const g=GB;if(!g)return;const k0=G.kills;
 if(g.k==='sn'){for(let i=0;i<3;i++)later(i*.08,()=>fxs(2,q.x,q.y,0,80+i*26,(80+i*26)*KD,.5,FXB,.9));gnash(burst(q.x,q.y,118,30*m,FXB,{kb:0,stun:.5}),q.x,q.y);g.x=q.x;g.y=q.y;g.st='o';g.t=0;foxOut(g,9,15*m)}
 if(g.k==='sp'){g.x=q.x;g.y=q.y;g.st='u';g.t=0;gnash(burst(q.x,q.y,116,64*m,GLD,{kb:60,stun:1.3,fin:1})+COURT.reap(q.x,q.y,116),q.x,q.y);SND.play('slam');shake(11);punch(.05,2,.4);for(let i=0;i<26;i++){const b=rr(0,TAU);part(q.x,q.y,4,Math.cos(b)*rr(40,170),Math.sin(b)*rr(24,100),rr(90,240),.7,i%2?[.28,.21,.15]:GLD,.6,rr(1.4,2.6))}shed(G.kills-k0,q.x,q.y)}
 if(g.k==='sj'){g.st='h';g.t=-.7;g.e=null;E.filter(e=>!e.dead&&e.sp<=0&&dist(q.x,q.y,e.x,e.y)<130).sort((a,b)=>b.hp-a.hp).slice(0,6).forEach((e,i)=>later(i*.09,()=>{if(!e.dead)pounceAt(e,i*1.05,54*m,{r:42})}))}}
function beasts(dt){
 live(FR,q=>{q.t+=dt;if(q.t<.42)return true;burst(q.x,q.y,50,19*sm('rage'),FXB,{kb:90,fl:1});for(let i=0;i<6;i++)part(q.x+rr(-14,14),q.y+rr(-7,7),rr(0,8),0,0,rr(50,150),rr(.35,.6),FXB,.2,rr(1.6,2.8),-10);return false});
 live(GP,q=>{q.t+=dt;if(q.t>=.17&&!q.h){q.h=1;const e=q.e,k0=G.kills;G.hk=q.g?1:0;bigClaw(e.x,e.y,q.a);gnash(burst(e.x,e.y,q.r*wideK(),q.dm,DIM,{kb:190,stun:.4,pw:1.7,fin:1})+COURT.reap(e.x,e.y,q.r*wideK()),e.x,e.y);shake(6,q.a);G.hk=0;if(q.g)called(q.g,k0)}return q.t<.42});
 live(GC,q=>{q.t+=dt;q.vz-=620*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;if(q.z<0){q.z=0;q.vz*=-.4;q.vx*=.5;q.vy*=.5}return q.t<1.1})}
const eyes_=(x,y,k)=>{for(const u of[-4,4])GFX.fx(0,x+u-1.5,y-25,0,1.7*k,1.3*k,0,0,1.7,.5,.2,1);GFX.fx(3,x,y-24,0,17*k,11*k,0,0,.5,.1,.04,1);GFX.fx(3,x,y-20,0,44*k,34*k,0,0,.10,.12,.17,1)};
const underground=g=>g.st==='h'||g.st==='v'||g.st==='r'&&(g.k==='sp'||g.k==='sj');
function drawBeasts(){
 const g=GB;if(g){if(g.k==='sn'&&(g.st==='f'||g.st==='r')){for(let i=0;i<(g.n|0);i++){const[x,y,z]=tailAt(g,i),w=1+.12*Math.sin(T*9+i*2);GFX.fx(4,x,y-z,-Math.PI/2+(i-4)*.24,10*w,7*w,0,i*3,.34,.72,1.45,.95);GFX.fx(3,x,y-z,0,11,10,0,0,.05,.11,.26,1)}GFX.light(g.x,g.y+36,44,60+(g.n||0)*7,.008*(g.n|0),.02*(g.n|0),.04*(g.n|0))}
  if(g.st==='h'&&g.nx&&g.t>.12)eyes_(g.nx,g.ny,Math.min(1,(g.t-.12)*5));
  if(g.st==='r'&&RG){if(g.k==='sj')eyes_(g.x,g.y,1);else if(g.k==='sp'){puff(g.x,g.y,1);GFX.gfx(3,g.x,g.y,0,24,14,0,0,.10,.07,.02,1)}}}
 const a=Math.atan2(230,-86);for(const q of FR){const u=cl(q.t/.42,0,1),z=(1-u)*230+8,x=q.x+(1-u)*86;GFX.fx(5,x+15,q.y-z-40,a,46,5,0,0,.22,.5,1.1,.8);GFX.fx(5,x+7,q.y-z-18,a,26,7,0,0,.5,.95,1.7,.9);GFX.fx(3,x,q.y-z,0,24,22,0,0,.22,.48,.95,1);GFX.fx(3,x,q.y-z,0,9,8,0,0,1.4,1.8,2.2,1);GFX.gfx(2,q.x,q.y,0,22,22*KD,.5,0,...FXB,.7)}FR.slice(0,5).forEach(q=>GFX.light(q.x,q.y+4,20,80,.16,.32,.66));
 for(const q of GP){if(q.t<0){eyes_(q.x0,q.y0,cl((q.t+.16)*9,0,1));continue}const u=cl(q.t/.18,0,1.1),x=q.x0+(q.x1-q.x0)*u,y=q.y0+(q.y1-q.y0)*u,f=cs({k:'sj'},'bite')[dirOf(q.a)][u<.9?1:2];GFX.spr(f,x,y,Math.sin(Math.min(1,u)*Math.PI)*20,0,0,q.t>.26?(q.t-.26)/.16:.04,0,999,.9,9);GFX.light(x,y+30,46,110,.20,.24,.32)}
 for(const q of GC){const w=Math.abs(Math.cos(q.t*13+q.ph))*2.6+.6;GFX.fx(3,q.x,q.y-q.z,0,12,12,0,0,.7,.42,.08,1);GFX.fx(0,q.x-w/2,q.y-q.z-3,0,w*.62,3,0,0,2.2,1.5,.45,q.t>.85?.3:1)}}
// 신기전: ten fire arrows go up from his back and come down on the crowd
// nine fires, each for a foe of its own. They circle once, then go
const FXB=[.5,.9,1.7],foxes=n=>{const L=E.filter(e=>!e.dead&&e.sp<=0&&(!LV||e.see)&&dist(H.x,H.y,e.x,e.y)<320).sort((a,b)=>dist(H.x,H.y,a.x,a.y)-dist(H.x,H.y,b.x,b.y));SND.play('foxfire');fxs(2,H.x,H.y,0,60,60*KD,.35,FXB,.8);for(let i=0;i<n&&FO.length<45;i++)FO.push({i:i/n*TAU,t:-.22-i*.045,x:H.x,y:H.y,a:0,v:150,e:L.length?L[i%L.length]:null,sd:R()*9})};
const foxFly=dt=>live(FO,q=>{q.t+=dt;if(q.t<0){if(q.o){const[x,y,z]=tailAt(q.o,q.j);q.x=x;q.y=y;q.z=z;return true}const b=q.i+T*5;q.x=H.x+Math.cos(b)*34;q.y=H.y+Math.sin(b)*34*KD;q.a=b+1.2;return true}if(!q.e||q.e.dead){let b=null,bd=260;for(const e of E){if(e.dead||e.sp>0)continue;const d=dist(q.x,q.y,e.x,e.y);if(d<bd){bd=d;b=e}}q.e=b}q.v=Math.min(420,q.v+dt*560);if(q.e)q.a+=wrap(ang(q.x,q.y,q.e.x,q.e.y)-q.a)*Math.min(1,dt*(6+q.t*10));q.x+=Math.cos(q.a)*q.v*dt;q.y+=Math.sin(q.a)*q.v*KD*dt;if(R()<dt*30)part(q.x,q.y,16,0,0,rr(8,24),.35,q.c||FXB,.2,1.5,-10);
 for(const e of E)if(!e.dead&&e.sp<=.25&&dist(q.x,q.y,e.x,e.y)<e.k.r+9){hurt(e,q.dm||25*sm('atk'),q.a,60,{fl:1});if(q.o)gnash(1,e.x,e.y);fxs(3,e.x,e.y-14,0,24,22,.2,q.c||FXB,.9);if(q.bl)burst(e.x,e.y,36,q.dm*.45,q.c||FXB,{fl:1,kb:40});if(tier('orb')>2)burst(e.x,e.y,44,15*sm('atk'),FXB,{fl:1,kb:60});return false}return q.t<1.9});
const foxDraw=()=>{for(const q of FO){if(q.z)q.z+=(16-q.z)*(q.t>0?.12:0);const z=q.z||16;GFX.fx(4,q.x,q.y-z,q.t<0&&q.o?-Math.PI/2+(q.j-4)*.2:Math.atan2(Math.sin(q.a)*KD,Math.cos(q.a)),q.t<0?11:15,q.t<0?8:10,0,q.sd,...(q.c||FXB),.95);GFX.fx(3,q.x,q.y-z,0,15,13,0,0,...(q.c?[.08,.32,.27]:[.10,.22,.5]),1)}FO.slice(0,4).forEach(q=>GFX.light(q.x,q.y+6,18,70,.18,.34,.66))};
// 멈춘 꽃잎: for a breath nothing round him moves, not even what was in the air
const PNK=[1.15,.42,.60];function halt_(x,y){const K=tier('petal'),L=E.filter(e=>!e.dead&&e.sp<=0&&dist(x,y,e.x,e.y)<130+e.k.r);SND.play('chime');fxs(2,x,y,0,136,136*KD,.7,PNK,.9);for(const e of L){e.fz=Math.max(e.fz,e.k.big?.45:1.2);if(K>1)e.lu=T+1.6}for(const p of EP)if(!p.dead&&dist(x,y,p.x,p.y)<170)p.hd=T+1.2;for(let i=0;i<30;i++){const b=rr(0,TAU),d=rr(20,130);part(x+Math.cos(b)*d,y+Math.sin(b)*d*KD,rr(8,54),0,0,rr(-3,3),rr(1,1.3),i%3?PNK:[1.2,.75,.85],.6,rr(1.4,2.2),0)}
 if(K>2)later(1.2,()=>{SND.play('swing',2);let n=0;for(const e of L)if(!e.dead){fxs(6,e.x,e.y-15,rr(0,TAU),30,6,.3,PNK,1,[1,0,0,0]);if(hurt(e,46*(1+.08*ST.sk.roll),rr(0,TAU),50,{pw:1.4}))n++}if(n)SND.play('hit',Math.min(n,8))})}
// 어궁: what the arrow carried along is nailed down where it ends
function pinned(q){const L=q.sk.filter(e=>!e.dead),n=L.length;if(!n)return;const x=q.x,y=q.y;SND.play('slam');shake(6,q.a);fxs(2,x,y,0,54,54*KD,.34,GOLD,.9);for(const e of L)hurt(e,30*sm('atk'),q.a,0,{pw:1.4,stun:1.4});if(tier('royal')>2){fxs(2,x,y,0,84,84*KD,.4,GOLD,1);burst(x,y,66,(16+9*n)*sm('atk'),GOLD,{kb:120,fl:1})}}
function rockets(){const e=thick(300,80);if(!e)return;SND.play('dash');SND.play('swing',2);const x=e.x,y=e.y;const n=tier('fuse')>2?20:10,w=n>10?1.35:1;for(let i=0;i<n;i++)RK.push({ox:H.x,oy:H.y,x:x+(i?rr(-74,74)*w:0),y:y+(i?rr(-46,46)*w:0),t:-i*(n>10?.035:.055)})}
function wild(dt){for(const g of CT)cat(g,dt);if(GB){GB.dis=Math.max(0,GB.dis-dt*6);GB.st==='r'?cat(GB,dt):beast(GB,dt)}beasts(dt);fly(dt);if(RG)drive(dt);
 live(TR,q=>{q.t+=dt;if(q.t<0)return true;if(q.on){if(q.re<3&&has('spin',6)&&q.t>q.on+.35&&q.held.some(e=>e.dead)){q.re++;q.on=0;q.t=.1;return true}return q.t<q.on+(has('spin',6)&&q.re<3?2.3:.9)}if(q.t<.05&&!q.l){q.l=1;puff(q.x,q.y,4);SND.play('click')}if(q.pu)tug(q.x,q.y,104,dt);
  if(E.some(e=>!e.dead&&e.sp<=0&&!(e.jz>10)&&dist(q.x,q.y,e.x,e.y)<(q.t<.1&&q.g?34:18)+e.k.r*.6)){q.on=q.t;q.held=[];SND.play('smash',1);SND.play('hit',3);shake(4);const R4=q.pu?84:54,C=q.g||q;fxs(2,q.x,q.y,0,R4,R4*KD,.28,PALE,.8);if(ST.u.has('bowl'))MEN.spill(q.x,q.y,q.pu);if(ST.u.has('log')){const a=ang(H.x,H.y,q.x,q.y);for(let i=0;i<(tier('log')>2?2:1);i++)LG.push({x:q.x+(i?rr(-34,34):0),y:q.y+(i?rr(-22,22):0),t:-.34-i*.22,a:a+(i?rr(-.5,.5):0)})}
   for(const e of E)if(!e.dead&&!(e.jz>10)&&dist(q.x,q.y,e.x,e.y)<R4+e.k.r){q.held.push(e);const n=q.g?q.g.hit.get(e)||0:0;if(q.g)q.g.hit.set(e,n+1);hurt(e,(q.pu?34:n?16:50)*sm('spin'),rr(0,TAU),0,{pw:1.3,stun:e.k.big?0:2.3});e.hl=T+2.8;if(e.k.big)caught(e);else if(!q.pu){const b=ang(e.x,e.y,C.x,C.y),v=dist(e.x,e.y,C.x,C.y)*5.4;e.vx=Math.cos(b)*v;e.vy=Math.sin(b)*v*KD}}}return q.t<11});
 live(LG,q=>{q.t+=dt;if(q.on&&q.t>.22&&q.t<.80&&tier('log')>1&&!q.st){if(!q.set){q.set=new Set;SND.play('smash',2)}const v=300*dt,x=q.x+Math.cos(q.a)*v,y=q.y+Math.sin(q.a)*v*KD;if(LV&&!DGN.at(LV,x,y))q.st=1;else{q.x=x;q.y=y;q.rl=(q.rl||0)+dt*16;if(R()<.6)puff(x,y,1);for(const e of E)if(!e.dead&&!q.set.has(e)&&dist(x,y,e.x,e.y)<36+e.k.r){q.set.add(e);if(hurt(e,30*sm('spin'),q.a,220,{pw:1.6,stun:.5}))SND.play('hit',3)}smash(x,y,30)}}if(q.t>=0&&!q.on){q.on=1;SND.play('slam');SND.play('smash',2);shake(9);punch(.03,1.4,.3);buzz(30);for(const e of E)if(!e.dead&&dist(q.x,q.y,e.x,e.y)<62+e.k.r){hurt(e,34*sm('spin'),ang(q.x,q.y,e.x,e.y),0,{pw:1.6,stun:e.k.big?0:1});if(e.k.big)e.fz=Math.max(e.fz,.7);else e.hl=T+1.6}smash(q.x,q.y,50);fxs(2,q.x,q.y,0,66,66*KD,.3,PALE,.8);for(let i=0;i<12;i++){const b=rr(0,TAU);part(q.x,q.y,rr(2,10),Math.cos(b)*rr(60,170),Math.sin(b)*rr(40,100),rr(30,110),.5,[.2,.17,.15],.8,2)}}return q.t<1.05});
 live(RK,q=>{q.t+=dt;if(q.t>.62){burst(q.x,q.y,34,(tier('fuse')>2?9:17)*sm('atk'),EMB,{kb:80,fl:1,rk:1});shake(2.5);return false}return true});
 const RY=AR.filter(q=>q.ry);live(AR,q=>{q.t+=dt;const s=780*dt;for(let j=0;j<2;j++){q.x+=Math.cos(q.a)*s/2;q.y+=Math.sin(q.a)*s/2*KD;if(LV&&!DGN.at(LV,q.x,q.y)){for(let i=0;i<4;i++)part(q.x,q.y,15,rr(-60,60),rr(-40,40),rr(20,80),.25,AMB,.6,1);return false}
   for(const p of EP)if(!p.dead&&dist(q.x,q.y,p.x,p.y)<17)cutShot(p);COURT.snip(q.x,q.y,9);
   for(const e of E)if(!e.dead&&e.sp<=.25&&!q.set.has(e)&&dist(q.x,q.y,e.x,e.y)<e.k.r*.8+(q.ry?14:9)){q.set.add(e);if(q.ry){SND.play('hit',2);if(e.k.big){hurt(e,q.dm*2.4,q.a,60,{pw:1.6});return false}hurt(e,q.dm,q.a,0,{pw:1.2,stun:.3});if(!e.dead&&q.sk.length<(tier('royal')>1?9:5))q.sk.push(e);continue}const h=e.hl>T,fa=lvl('far')&&dist(H.x,H.y,e.x,e.y)>FAR;if(fa&&S.length<110)fxs(3,e.x,e.y-15,0,26,24,.14,AMB,.9);if(hurt(e,q.dm*(h?1.6:1)*(fa?1+[0,.25,.40,.60][lvl('far')]:1),q.a,h?20:110,{pw:1.2})){SND.play('hit',h?3:1);if(q.f){for(let i=0;i<5;i++)part(e.x,e.y,rr(8,24),rr(-60,60),rr(-40,40),rr(40,120),.4,EMB,.2,1.4)}if(h)fxs(2,e.x,e.y-14,0,20,18,.16,AMB,.9);
     if(q.sp){q.sp=0;const x=q.x,y=q.y,b0=rr(0,1);fxs(3,x,y-14,0,44,40,.18,[2.2,1.5,.5],1);later(0,()=>{const n=tier('sun')>1?10:6;for(let i=0;i<n;i++)AR.push({x,y,a:b0+i/n*TAU,dm:18*sm('atk'),n:2,t:.2,set:new Set([e]),f:1})})}}if(q.fu&&(q.rb||0)<(tier('fur')>1?3:1)){let o=null,bd=140;for(const z of E){if(z.dead||z.sp>0||q.set.has(z))continue;const d=dist(q.x,q.y,z.x,z.y);if(d<bd&&d>14){bd=d;o=z}}if(o){q.rb=(q.rb||0)+1;q.a=ang(q.x,q.y,o.x,o.y);q.n++;q.t=Math.min(q.t,.24);if(tier('fur')>2)q.dm*=1.25;fxs(5,q.x,q.y-15,rr(0,TAU),15,3,.16,[1.4,1.5,1.8],1)}}if(--q.n<=0){smash(q.x,q.y,6);return false}}}
  if(q.ry)q.sk.forEach((e,i)=>{if(e.dead)return;e.x=q.x-Math.cos(q.a)*(6+i*7);e.y=q.y-Math.sin(q.a)*(6+i*7)*KD;e.vx=e.vy=0;e.st='hit';e.t=.3;e.hs=0});smash(q.x,q.y,5);if(R()<.6)part(q.x,q.y,15,0,0,rr(4,16),.25,q.f||q.ry?EMB:[.9,.75,.5],.2,q.f?1.5:1,0);return q.t<.5});for(const q of RY)if(!AR.includes(q))pinned(q);
 live(PK,q=>{const k0=G.kills;q.t+=dt;q.w+=dt*22;q.x+=Math.cos(q.a)*q.v*dt;q.y+=Math.sin(q.a)*q.v*KD*dt;let n=0;for(const e of E)if(!e.dead&&!q.set.has(e)&&dist(q.x,q.y,e.x,e.y)<30+e.k.r){q.set.add(e);if(hurt(e,q.hn?34*(1+.08*ST.sk.roll):24*sm('rage'),q.a+rr(-.5,.5),q.hn?320:260,{pw:1.7,stun:q.hn&&tier('horn')>2?1.5:0,fin:1}))n++}n+=COURT.reap(q.x,q.y,32);if(n){SND.play('hit',Math.min(n,6));if(q.gd){fxs(5,q.x,q.y-16,rr(0,TAU),24,3,.12,[2,1.6,.8],1);gild(q.x,q.y,q.a,4);shed(G.kills-k0,q.x,q.y)}else claw(q.x,q.y,q.a,30);if(tier('robe')>2&&G.kills>k0&&H.st!=='dead')H.hp=Math.min(ST.hp,H.hp+G.kills-k0)}smash(q.x,q.y,24);if(R()<dt*11)AF.push({f:cs(q,'run')[dirOf(q.a)][(q.w|0)%6],x:q.x,y:q.y,z:0,t:0});if(R()<dt*40)puff(q.x,q.y,1);part(q.x+rr(-16,16),q.y,rr(6,28),0,0,rr(20,50),.5,FIREC[q.k][0],.1,1.4,-20);return q.t<1.25})}
const cframe=g=>{const d=dirOf(g.a);if(g.st==='b')return cs(g,'bite')[d][g.hit?(g.t<g.d+.1?2:3):g.t<g.d*.18?0:1];if(g.st==='o'||g.st==='w')return cs(g,'roar')[d][(g.t*8|0)%2];if(g.st==='l'&&!g.mv||g.st==='r'&&g.k==='tc')return cs(g,'bite')[d][(g.t*7|0)%4];if(g.st==='r'||g.mv)return cs(g,'run')[d][(g.w|0)%6];if(NB[g.k]){if(g.st==='p')return cs(g,'bite')[d][g.hit?2:1];if(g.st==='c')return g.go?cs(g,'run')[d][(g.w|0)%6]:cs(g,'roar')[d][(g.t*14|0)%2];return cs(g,g.k==='sj'?'run':'idle')[d][g.k==='sj'?0:(T*1.7+g.i|0)%2]}return cs(g,'idle')[d][(T*4+g.i*2|0)%4]};
// ---- 까치 and 매: one small thing that goes along. Either fetches what has fallen; the magpie brings a persimmon when he is badly hurt,
// the hawk lifts one small foe and lets it fall on the thick of them. A help, not a third fighter
function birdIn(){HF=[];const inn=scene===1;BI=hunt()&&SPR.mag_sit?{k:SAVE.bd,st:'air',x:H.x-30,y:H.y-26,z:inn?40:110,vx:0,vy:0,a:H.a,t:0,w:rr(0,4),ph:rr(0,TAU),cm:inn?9:.4,sd:1,fr:1,po:0,pt:0,nx:rr(2,5),rs:.6}:null}
const birdSwap=()=>{if(!hunt())return;letGo();birdIn()};
// a thing it was carrying drops; a foe it had hold of comes down where it can stand
const letGo=()=>{const b=BI;if(!b)return;if(b.it){b.it.bd=0;b.it=null}b.e=null};
const goTo=(b,x,y,z,v,dt,g=5)=>{const dx=x-b.x,dy=(y-b.y)/KD,d=Math.hypot(dx,dy)||1,s=Math.min(v,d*g),k=1-Math.exp(-dt*9);b.vx+=(dx/d*s-b.vx)*k;b.vy+=(dy/d*s-b.vy)*k;b.x+=b.vx*dt;b.y+=b.vy*KD*dt;b.up=z-b.z;b.z+=(z-b.z)*(1-Math.exp(-dt*5));if(Math.hypot(b.vx,b.vy)>24)b.a+=wrap(Math.atan2(b.vy,b.vx)-b.a)*Math.min(1,dt*9);return d};
// where it sits: the magpie on a tiger's back (a yellow one before the white), the hawk on his arm. Nobody can sit on one that leaps
function seat(b){if(b.k==='mag'){const g=CT.find(g=>g.k==='t'||g.k==='tl')||CT.find(g=>g.k!=='tc');if(!g)return null;const q=H.rage>0&&scene!==1?1.25:1;return{x:g.x-Math.cos(g.a)*5,y:g.y+2,z:(26+(g.mv?Math.abs(Math.sin(g.w*Math.PI/3))*1.6:0))*q,a:g.a,ok:g.st==='f'&&!(g.jz>0)}}
 const c=Math.cos(H.a);if(Math.abs(c)>.3)b.sd=c<0?-1:1;return{x:H.x+23*b.sd,y:H.y+30,z:50+(H.mv?Math.abs(Math.sin(T*9))*1.6:0),a:H.a,ok:H.st==='free'||H.st==='atk'||scene===1}}
// something lying where he would have to walk for it: the best first, then the nearest
const lying=()=>{let b=null,bs=-1e9;for(const d of DR){if(d.g||d.bd||d.z>0||d.t<1)continue;const q=dist(H.x,H.y,d.x,d.y);if(q<58||q>640)continue;const s=d.o.r*200-q;if(s>bs){bs=s;b=d}}return b};
// the small one nearest to him, and where they stand thickest
const catch_=()=>{const L=E.filter(e=>!e.air&&sees(e)&&dist(H.x,H.y,e.x,e.y)<270),S=L.filter(e=>!e.k.big&&!e.hid&&e.id!=='w');if(!S.length)return null;let e=S[0],m=1e9;for(const q of S){const d=dist(H.x,H.y,q.x,q.y);if(d<m){m=d;e=q}}let b=null,bs=0;for(const o of L){if(o===e||LV&&!DGN.ok(LV,o.x,o.y,10))continue;let n=o.k.big?3:0;for(const q of L)if(q!==e&&dist(o.x,o.y,q.x,q.y)<62)n++;if(n>bs){bs=n;b=o}}return{e,x:b?b.x:e.x,y:b?b.y:e.y}};
const plume=(b,n)=>{for(let i=0;i<n;i++)part(b.x+rr(-7,7),b.y,b.z+rr(-4,6),rr(-34,34),rr(-20,20),rr(-6,26),rr(.6,1.1),b.k==='mag'?(i%3?[.62,.66,.74]:[.10,.12,.20]):(i%3?[.40,.26,.15]:[.70,.64,.54]),1,rr(1,1.8),46)};
const landed=e=>{e.air=0;e.jz=0;if(LV&&!DGN.ok(LV,e.x,e.y,8))[e.x,e.y]=DGN.nearest(LV,e.x,e.y);e.lx=e.x;e.ly=e.y};
function thump(q){const e=q.e,x=e.x,y=e.y,m=sm('soul');landed(e);SND.play('thud');shake(3);puff(x,y,9);fxs(2,x,y,0,62,62*KD,.34,[.75,.55,.28],.8);smash(x,y,34);for(const o of E)if(o!==e&&!o.dead&&o.sp<=0&&dist(x,y,o.x,o.y)<60+o.k.r){hurt(o,10*m,ang(x,y,o.x,o.y),o.k.big?0:70,{pw:1.2,stun:.75});if(o.k.big&&!o.dead)o.fz=Math.max(o.fz,.4)}hurt(e,34*m,rr(0,TAU),40,{pw:1.5,stun:1})}
function feed(){const h=Math.round(ST.hp*.1);H.hp=Math.min(ST.hp,H.hp+h);tally('gam');SND.play('munch');Q.push({x:H.x,y:H.y-6,z:40,v:String(h),t:0,big:1,hl:1});fxs(2,H.x,H.y,0,50,50*KD,.45,[.5,1.2,.5],.8);for(let i=0;i<14;i++)part(H.x+rr(-14,14),H.y+rr(-6,6),rr(4,30),0,0,rr(30,80),rr(.5,.9),i%3?[.5,1.2,.45]:[1.4,.62,.15],.2,rr(1,1.8),-20)}
function fly(dt){live(HF,q=>{q.t+=dt;const e=q.e,u=Math.min(1,q.t/.17);if(e.dead||!E.includes(e))return false;e.x=q.x;e.y=q.y;e.vx=e.vy=0;e.jz=q.z*(1-u*u);e.air=T+.1;if(u<1)return true;thump(q);return false});
 const b=BI;if(!b)return;const inn=scene===1,busy=!/^(sit|air|land)$/.test(b.st),up=H.st!=='dead'&&state==='play'&&!inn,mag=b.k==='mag';b.t+=dt;b.w+=dt;b.rs-=dt;b.dv=0;b.cm=!inn&&(H.st==='dead'||quarry(300))?0:b.cm+dt;const to=s=>{b.st=s;b.t=0},done=r=>{letGo();to('air');b.rs=r};
 if(!busy&&dist(b.x,b.y,H.x,H.y)>460){b.x=H.x-190*b.sd;b.y=H.y-80;b.z=130;b.vx=b.vy=0} // left far behind it comes in from the edge of the view
 if(busy&&!up)done(.5);
 else if(!busy&&up&&b.rs<=0){let q=null;
  if(mag&&H.hp<ST.hp*.5&&G.time>=(G.gm||0)){G.gm=G.time+30;b.sd=R()<.5?-1:1;to('off');SND.play('caw')}
  else if(!mag&&G.time>=(G.hw=G.hw||G.time+2.5)&&(q=catch_())){b.e=q.e;b.tx=q.x;b.ty=q.y;to('stoop');SND.play('kree')}
  else if(q=lying()){b.it=q;to('get')}}
 const d=b.it,e=b.e;
 if(b.st==='get'){if(!DR.includes(d)||d.g||b.t>5)done(.2);else{const q=goTo(b,d.x,d.y+1,9+Math.min(56,dist(b.x,b.y,d.x,d.y)*.45),450,dt,7);b.dv=q<34?2:0;if(q<14&&b.z<24){d.bd=1;d.vz=d.vx=d.vy=0;to('bring');SND.play('flap');plume(b,3)}}}
 else if(b.st==='bring'){if(!DR.includes(d)||d.g)done(.2);else{const q=goTo(b,H.x,H.y+5,66,390,dt,6);d.x=b.x+(mag?Math.cos(b.a)*9:0);d.y=b.y+(mag?Math.sin(b.a)*5:0)+1.5;d.z=Math.max(0,b.z-(mag?42:41));if(q<32||b.t>6){d.g=1;d.t=Math.max(d.t,.8);tally('fetch');done(.3)}}}
 else if(b.st==='off'){goTo(b,H.x+b.sd*200,H.y-70,190,480,dt,6);if(b.t>.62)to('gam')}
 else if(b.st==='gam'){if(goTo(b,H.x,H.y+4,42,430,dt,6)<24||b.t>4){feed();plume(b,4);done(.5)}}
 else if(b.st==='stoop'){if(e.dead||!E.includes(e)||b.t>1.4){G.hw=G.time+1;done(.2)}else{const q=goTo(b,e.x,e.y+2,(e.jz||0)+20,680,dt,13);b.dv=q<46?2:1;if(q<18&&b.z<42){b.x0=b.x;b.y0=b.y;b.z0=b.z;to('lift');plume(b,5);SND.play('flap')}}}
 else if(b.st==='lift'){if(e.dead||!E.includes(e)){G.hw=G.time+3;done(.4)}else{const u=Math.min(1,b.t/.62),s=u*u*(3-2*u),ox=b.x,oy=b.y;b.x=b.x0+(b.tx-b.x0)*s;b.y=b.y0+(b.ty-b.y0)*s;b.z=b.z0+(84-b.z0)*Math.sin(u*Math.PI/2);if(dist(ox,oy,b.x,b.y)>.4)b.a+=wrap(ang(ox,oy,b.x,b.y)-b.a)*Math.min(1,dt*10);b.vx=b.vy=0;b.up=30;e.x=b.x;e.y=b.y-1;e.vx=e.vy=0;e.jz=Math.max(0,b.z-36);e.air=T+.1;e.st='hit';e.t=.5;e.tg=null;if(u>=1){HF.push({e,t:0,x:b.tx,y:b.ty,z:e.jz});tally('hawk');G.hw=G.time+8;b.e=null;done(.6)}}}
 else{const s=seat(b);b.ok=s&&s.ok?(b.ok||0)+dt:0;if(b.st==='sit'){if(!s||!s.ok||b.cm<=0){to('air');b.vx=b.vy=0;SND.play('flap');plume(b,2)}else{b.x=s.x;b.y=s.y;b.z=s.z;b.a=s.a}}
  if(b.st==='land'){if(!s||!s.ok||b.cm<=0)to('air');else{const q=goTo(b,s.x,s.y,s.z+Math.min(26,dist(b.x,b.y,s.x,s.y)*.35),270,dt,6);b.dv=q<22?2:0;if(q<7&&Math.abs(b.z-s.z)<9){to('sit');b.nx=rr(1.2,3)}}}
  else if(b.st==='air'){b.ph+=dt*(mag?1.8:1.05);const r=mag?50:94;goTo(b,H.x+Math.cos(b.ph)*r,H.y+Math.sin(b.ph)*r*KD,mag?52+Math.sin(T*2.3)*7:88+Math.sin(T*.9)*8,mag?300:280,dt,5);if(b.cm>(inn?0:1.1)&&b.ok>.3)to('land')}}
 // which picture: sitting it looks about, and now and then calls or shakes itself; in the air it beats when it climbs and glides when it can
 if(b.st==='sit'){b.nx-=dt;b.pt-=dt;if(b.nx<=0){b.po=R()<.62?1:2;b.pt=b.po===1?rr(.7,1.6):.8;b.nx=b.pt+rr(2.2,5.5);if(b.po===2&&(inn||b.cm>3))SND.play(mag?'caw':'kree',1)}b.fr=b.pt>0?b.po===2&&mag?(b.pt*7|0)%2?2:0:b.po:0}
 else b.fr=b.dv?b.dv-1:!mag&&b.st==='air'&&!(b.up>6)&&b.w%3.1<2.2?1:(b.w*(b.st==='lift'?17:mag?12:10)|0)%4}
function drawBird(){const b=BI;if(!b)return;GFX.spr(SPR[b.k+(b.st==='sit'?'_sit':b.dv?'_dive':'_fly')][dirOf(b.a)][b.fr],b.x,b.y,b.z,0,0,0,0,999,1,3.5);GFX.light(b.x-6,b.y+18,b.z+16,58,.62,.54,.42);if(b.st==='gam')GFX.spr(SPR.p_gam,b.x+Math.cos(b.a)*11,b.y+Math.sin(b.a)*5+1.5,b.z-10)}
function drawWild(vis){const rg=H.rage>0;drawBeasts();drawBird();for(const g of GB?[...CT,GB]:CT){const nb=NB[g.k];if(nb&&underground(g))continue;const gh=g.k==='tc',co=g.k==='tw'||gh||nb&&g.k!=='sp';if(gh)g.up=(g.up||0)+((g.st==='l'||g.st==='r'?34:0)-(g.up||0))*.3;GFX.spr(cframe(g),g.x,g.y,g.jz+(gh?3+g.up+Math.sin(T*2.6)*2:0),0,0,nb?g.dis:gh&&!(g.st==='l'||g.st==='r')?.1:0,0,999,(rg?1.25:1)*(g.k==='sj'?.8:g.k==='sn'?1.12:1),nb?9:g.k==='tw'?6:gh?0:7);const k=rg?1.4:1;co?GFX.light(g.x,g.y+30,56,120,.09*k,.12*k,.18*k):GFX.light(g.x,g.y+30,52,110*k,.18*k,.14*k,.09);if(gh)GFX.light(g.x+8,g.y+10,22+g.up,90+g.up*1.5,.6,.42,.12);GFX.gfx(3,g.x,g.y,0,26,15,0,0,...(co?[.03,.06,.11]:[.24,.11,.02]),1);if(g.st==='l'){const r=(g.big?120:108)*wideK();GFX.gfx(2,g.x,g.y,0,r,r*KD,.45+.1*Math.sin(T*8),0,.8,.6,.2,.6)}}
 for(const q of TR){if(q.t<0){const u=1-q.t/-.32;GFX.spr(SPR.p_snare0,q.ox+(q.x-q.ox)*u,q.oy+(q.y-q.oy)*u,Math.sin(u*Math.PI)*42+10*(1-u),u*7);continue}GFX.spr(SPR[q.on?'p_snare1':'p_snare0'],q.x,q.y,0,0,0,q.on?cl((q.t-q.on-(has('spin',6)&&q.re<3?1.9:.5))/.4,0,1):q.t>10?q.t-10:0);GFX.gfx(2,q.x,q.y,0,q.on?46*Math.min(1,(q.t-q.on)*8):21,(q.on?46*Math.min(1,(q.t-q.on)*8):21)*KD,.4,0,...AMD,q.on?cl(1.4-(q.t-q.on)*2,0,1):1)}
 for(const q of LG){const u=q.t<0?-q.t/.34:0;GFX.spr(SPR.p_log,q.x,q.y+(q.t<0?26:14),q.rl?Math.abs(Math.sin(q.rl))*7:u*u*170,q.t<0?u*.5:q.rl?Math.sin(q.rl)*.16:0,0,q.t>.72?(q.t-.72)/.33:0);if(q.t<0)GFX.gfx(3,q.x,q.y,0,40*(1-u),24*(1-u),0,0,.02,.01,.02,1)}
 for(const e of E)if(!e.dead&&e.vu>T&&vis(e.x,e.y,40)&&R()<.16)part(e.x+rr(-8,8),e.y,rr(20,36),0,0,rr(10,26),.4,RED,.2,1.3,-10);
 for(const e of E)if(!e.dead&&e.hl>T&&vis(e.x,e.y,40)){GFX.gfx(2,e.x,e.y,0,14,14*KD,.4,0,...AMB,1);if(R()<.1)part(e.x,e.y,2,rr(-14,14),0,rr(10,30),.3,PALE,.5,1)}
 if(RG)GFX.gfx(2,RG.x,RG.y,0,RG.r,RG.r*KD,.5,0,...AMD,.6);
 for(const q of RK){if(q.t<0)continue;const u=cl(q.t/.62,0,1),at=v=>[q.ox+(q.x-q.ox)*v,q.oy+(q.y-q.oy)*v-20*(1-v)-Math.sin(v*Math.PI)*120],[x,y]=at(u),[x1,y1]=at(Math.min(1,u+.03)),a=Math.atan2(y1-y,x1-x);GFX.fx(5,x-Math.cos(a)*8,y-Math.sin(a)*8,a,17,2.6,0,0,...EMB,1);GFX.fx(5,x,y,a,7,2.6,0,0,2.4,1.9,1,1.4);if(R()<.7)part(x,y,0,rr(-8,8),rr(-8,8),0,.35,EMB,.2,1.4,0);GFX.light(x,y+14,18,56,.55,.27,.07)}
 for(const q of PK){const f=cs(q,'run')[dirOf(q.a)][(q.w|0)%6],k=Math.min(1,q.t*6)*cl((1.25-q.t)*5,0,1);GFX.spr(f,q.x,q.y,0,0,.18,(1-k)*.9+.12,0,999,1,q.gd?9:q.k==='tw'?6:7);GFX.light(q.x,q.y+22,44,90,.42*k,.27*k,.1*k)}
 for(const q of AR){const a=Math.atan2(Math.sin(q.a)*KD,Math.cos(q.a)),c=Math.cos(a),s=Math.sin(a);if(q.ry){GFX.fx(5,q.x-c*16,q.y-15-s*16,a,30,5,0,0,...GOLD,.8);GFX.fx(5,q.x-c*4,q.y-15-s*4,a,20,3.4,0,0,2.3,1.8,.9,1.4);GFX.light(q.x,q.y+10,18,70,.6,.38,.12);continue}GFX.fx(5,q.x-c*9,q.y-15-s*9,a,16,2.2,0,0,...(q.f?EMB:[1.3,1.15,.8]),.9);GFX.fx(5,q.x+c*3,q.y-15+s*3,a,7,2.4,0,0,2.2,1.9,1.2,1.4);if(q.f)GFX.light(q.x,q.y+10,16,46,.5,.24,.06)}}
// ---- things that break
const PART={pot:[[.20,.10,.07],[.30,.16,.10]],crate:[[.28,.18,.10],[.16,.10,.06]],straw:[[.42,.32,.14],[.30,.22,.10]],powder:[[.10,.10,.13],[.5,.08,.06]],geo:[[.30,.21,.15],[.20,.14,.11]],drum:[[.42,.10,.10],[.55,.46,.28]],jar:[[.16,.10,.09],[.27,.17,.14]],soban:[[.30,.14,.09],[.17,.09,.07]],sang:[[.34,.15,.09],[.62,.60,.52]]},BK=['pot','crate','straw','powder','geo','drum','jar','soban','sang'];
function smash(x,y,r,a,arc=9,stand=0){if(!LV)return;if(LV.rg&&!stand)BEOM.mow(x,y,r,a,arc);for(const b of LV.br)if(!b.gone&&Math.abs(b.x-x)<r+(b.r||12)){const d=dist(x,y,b.x,b.y);if(d<r+(b.r?b.r-4:9)&&(arc>6||d<20||Math.abs(wrap(ang(x,y,b.x,b.y)-a))<arc/2+.2))breakIt(b,d>4?ang(x,y,b.x,b.y):rr(0,TAU))}}
// a drum takes a few blows (hp), one at a time
function breakIt(b,a,hard){if(b.k==='drum'&&!hard&&b.hp>1){if(T-(b.lt||-9)<.14)return;b.lt=T;b.hp--;SND.play('drum');fxs(2,b.x,b.y,0,40,40*KD,.3,[1,.4,.2],.8);for(let i=0;i<5;i++)part(b.x+rr(-10,10),b.y,rr(20,50),rr(-80,80),rr(-40,40),rr(30,110),.4,PART.drum[i&1],1,1.6);return}b.gone=1;if(b.k==='drum')MEN.hush(b);if(b.k==='sang')COURT.spilt(b);const f=SPR['p_'+b.k],s=rr(50,100);SND.play('smash',b.k==='geo'?1:BK.indexOf(b.k)%3);
 if(P.length<700&&AF.length<120)for(const q of[1,-1]){const n=a+Math.PI/2*q;AF.push({f,x:b.x,y:b.y,z:0,t:0,half:1,ca:n,cd:0,vx:Math.cos(a)*s+Math.cos(n)*rr(15,45),vy:(Math.sin(a)*s+Math.sin(n)*20)*KD,vz:rr(50,120),vr:rr(-5,5),rot:0,life:rr(.4,.6),fl:0})}
 for(let i=0;i<(b.k==='straw'?16:11);i++){const w=a+rr(-1.2,1.2),v=rr(40,170);part(b.x+rr(-6,6),b.y,rr(4,20),Math.cos(w)*v,Math.sin(w)*v*KD,rr(40,170),rr(.4,.8),PART[b.k][R()<.6?0:1],1,rr(1,2.6),b.k==='straw'?170:300)}puff(b.x,b.y,5);
 if(b.k==='powder'){HZ.push({x:b.x,y:b.y,r:80,t:0,d:.5,dmg:15,pw:1});SND.play('click');return}
 // mostly nothing, now and then a coin or a breath of health
 const q=R();if(b.k==='geo'||b.k==='sang')return;if(b.k==='drum'||b.k!=='straw'&&q<(b.k==='crate'?.18:.12)){const c=1+(R()*(2+G.depth*.4)|0);SAVE.coin+=c;SND.play('coin');num(b.x,b.y,c,1);for(let i=0;i<5;i++)part(b.x,b.y,rr(6,16),rr(-60,60),rr(-36,36),rr(80,160),.7,[1.4,1,.3],.6,1)}
 else if(q>.965&&H.hp<ST.hp&&H.st!=='dead'){const h=Math.round(ST.hp*.08);H.hp=Math.min(ST.hp,H.hp+h);fxs(2,H.x,H.y,0,50,50*KD,.45,[.5,1.2,.5],.8);SND.play('soul')}}
// in the way of someone walking, but only for a moment: pushed on, they fall over. Powder never does.
const bump=(o,dt,x0,y0)=>{const go=Math.hypot(inp.x,inp.y)>.2;for(const b of LV.br)if(!b.gone){const dx=o.x-b.x,dy=(o.y-b.y)/KD,d=Math.hypot(dx,dy),m=b.r||17;if(d<m&&d>.01){if(go&&b.k!=='powder'&&(b.pu=(b.pu||0)+dt)>(b.r?.3:.2)){breakIt(b,Math.atan2(-dy,-dx),1);continue}
 if(go&&b.k==='powder'){if(T-(b.lt||-9)>.4){b.pu=0;b.sd=inp.y*dx<inp.x*dy?-1:1}b.lt=T;if((b.pu+=dt)>.7){b.pu=0;b.sd=-b.sd}const a=Math.atan2((y0-b.y)/KD,x0-b.x)+b.sd*110*dt/17;o.x=b.x+Math.cos(a)*17.2;o.y=b.y+Math.sin(a)*17.2*KD;continue} // round a jar on the side he leans to, and round the other when that is shut
 o.x=b.x+dx/d*m-dy/d*.4;o.y=b.y+(dy/d*m+dx/d*.4)*KD}}};
// which picture goes with which moment of a named foe's trick
const TRICK={
 clown:(t,h)=>{const L=h?[.3,.6,.9,1.2]:[.35,.75];for(let i=0;i<L.length;i++)if(t<L[i]+.13)return(i&1)*2+(t>=L[i]?1:0);return 0},
 killer:(t,h)=>{const u=(t-.1)/.55,i=Math.floor(u),f=(u-i)*.55,n=h?5:3;if(u<0)return 0;if(i<n&&f>.44)return 1+(i&1);if(i>0&&i<=n&&f<.14)return 1+((i-1)&1);return i>=n?3:0},
 thief:t=>t<.25?0:t<.95?1:t<1.58?2:3,general:t=>t<.75?0:t<1.27?1+(t*13&1):3,rebel:t=>(t*7|0)%4,shaman:t=>t<1.35?(t*6|0)%2:t<1.74?2:3};
// ---- enemies
const efr=e=>{const d=dirOf(e.a);if(e.k.fr){const f=e.k.fr(e,d);if(f)return f}if(e.st==='cast'){if(e.k.nm)return e.pt==='blow'?SPR[e.k.a][d][e.t<.2?0:e.t<.48?1:e.t<.58?2:3]:SPR[e.k.c][d][TRICK[e.k.nm.q](e.t,e.p2)];return SPR.z_cast[d][(e.t*6|0)%3]}if(e.st==='atk'){let t=e.t,i=0;while(i<e.k.at.length-1&&t>e.k.at[i])t-=e.k.at[i++];return SPR[e.k.a][d][i]}const W=SPR[e.k.w][d];return W[(e.w|0)%W.length]};
function spawn(id,x,y,rm){const k=KIND[id],hm=(LV?1+G.depth*.36:(1+G.time/150)*(1+G.depth*.45))*HM[dens];const e={id,k,rm,lt:0,see:!LV,sd:R()<.5?-1:1,bh:0,fz:0,x,y,vx:0,vy:0,a:ang(x,y,H.x,H.y),ga:0,st:'walk',t:0,w:R()*6,hp:k.hp*hm,mx:k.hp*hm,sp:1,fl:0,cool:rr(0,.6),ph:R()*TAU,sv:rr(.82,1.2),tn:rr(.05,.45)};if(k.hm)MEN.born(e);else if(k.un)COURT.born(e);E.push(e);if(k.big)G.boss=e;return e}
// ---- 무녀. What falls leaves a 넋; her cloth raises them in the shape they had, and they fight for her until they are spent or sent.
// Late in the game a god comes down on her: 장군신, who cuts, or 마마신, who spreads the sickness. She hosts one; opening the rite changes one for the other.
const sham=()=>SAVE.hero==='sham',VI=[.66,.36,1.35],VL=[1.05,.78,1.6],VS=[.40,.21,.86],GG=[1.5,.86,.24],GR=[1.35,.26,.26],PX=[1.05,.11,.20],STC=[.75,1.1,1.9];
const SHAM=(()=>{
// W 넋 left lying, GH those that follow her, BJ what flies (charms, knives, shots), BS charms that have stuck, RT the rite,
// MS what lies on the ground (red mist, burning stars), FK likenesses, DL straw dolls, TL 창귀 that lure, SR falling stars, FS generals at the flags, GO how long those still come, RD 마마신 riding away
let W=[],GH=[],BJ=[],BS=[],RT=null,MS=[],FK=[],DL=[],TL=[],SR=[],FS=[],GO=null,RD=null,wait=null;
// how the god behind her looks just now: which pictures, since when, for how long
let GV={k:'',t:0,D:0,a:0,on:0};
const gen=()=>H.gd==='gen',mama=()=>H.gd==='mama',rel=u=>ST.u.has(u);
const load=()=>wait=wait||(async()=>{if(typeof ARTS==='undefined')await WEAR.script('art-rite.js');await GFX.sheetD(ARTS);const S=ARTS.s;for(const k in S){if(k.startsWith('p_'))S[k].b=3;else for(const d of S[k])for(const f of d)f.b=3;SPR[k]=S[k]}ARTS.spr=ARTS.nrm=''})().catch(e=>{wait=null;throw e});
// how many she can hold: the small ones, and the soldiers of 장군신
const more=()=>[0,3,5,5][tier('coin')]+(has('soul',3)?2:0),cap=()=>(RT?20:6+2*Math.min(4,H.soul/25|0))+more()+lvl('hold'),capG=()=>3+(lvl('hold')>2?1:0)+(RT?2:0)+(has('soul',3)?1:0)+(rel('coin')?1:0),capNow=()=>gen()?capG():cap();
const count=()=>GH.reduce((n,g)=>n+(gen()?g.gn?1:0:1),0);
const inRite=(x,y)=>RT&&dist(x,y,RT.x,RT.y)<RT.r,takes=e=>!!inRite(e.x,e.y)||e.cu>T&&H.k6>0,curse=()=>has('spin',3)?8:5;
const near_=(x,y,r,f)=>{let b=null,bd=r;for(const e of E){if(e.dead||e.sp>0||e.hid&&e.k.nm||f&&!f(e))continue;const d=dist(x,y,e.x,e.y);if(d<bd){bd=d;b=e}}return b};
const inR=(x,y,r)=>E.filter(e=>!e.dead&&e.sp<=0&&dist(x,y,e.x,e.y)<r+e.k.r);
const wisp=(x,y,n,c,v=1)=>{for(let i=0;i<n;i++){const b=i/n*TAU+rr(-.3,.3);fxs(4,x,y-14,Math.atan2(Math.sin(b)*KD,Math.cos(b)),13,8,.5,c,.9,[0,0,0,0],{v:rr(110,190)*v})}};
const spray=(x,y,n,c,z=12)=>{for(let i=0;i<n;i++){const b=rr(0,TAU);part(x,y,rr(2,z),Math.cos(b)*rr(50,190),Math.sin(b)*rr(30,110),rr(40,150),rr(.35,.65),c,.4,rr(1.2,2))}};

// ---- her own pictures
const F=(k,d,i)=>{const L=SPR['mu_'+k][d];return L[Math.min(L.length-1,i)]};
const frame=(d,s)=>{if(s==='thr'||s==='cut')return H.combo===3?F('big',d,s==='cut'?(H.t<.18?0:H.t<.30?1:2):H.t<.09?0:H.t<.17?1:2):SPR.mu_thr[d][((H.mv?H.run|0:0)%4)*2+(H.t>=(s==='cut'?.11:H.sh)?1:0)];if(s==='roll')return F('jump',d,H.t<.06?0:H.t<.26?1:2);if(s==='land')return F('jump',d,3);if(s==='bell')return F('bell',d,H.t<.07?0:1+(H.t*11|0)%3);
 if(s==='whirl')return SPR.mu_whirl[dirOf(H.sa)][(H.t*14|0)%2];if(s==='pt'||s==='rush')return F('pt',d,H.t<.09&&s==='pt'?0:1);if(s==='rite')return SPR.mu_dance[dirOf(H.sa)][(H.t*8|0)%6];if(s==='dead')return F('die',d,Math.min(3,H.t/.16|0));return H.mv?SPR.mu_run[d][(H.run*.8|0)%6]:SPR.mu_idle[d][(T*5|0)%4]};
const show_=(k,D,a=H.a)=>{GV.k=k;GV.t=0;GV.D=D;GV.a=a};

// ---- what the buttons do
function act(){const c=H.cd,w=inp.want,mv=Math.hypot(inp.x,inp.y)>.2;if(H.st==='dead')return;const can=H.st==='free'||H.st==='thr'||H.st==='cut'&&H.did,G_=gen();
 if(w.rage&&H.soul>=100&&H.rage<=0){inp.want={};rite();return}
 if(w.roll&&c.roll<=0&&H.st!=='roll'){tally('roll');const a=mv?Math.atan2(inp.y/KD,inp.x):H.a;start('roll',a);H.bk=a;c.roll=CDS.roll*ST.cd*rollK();H.inv=.56;H.tr=0;SND.play('roll');buzz(12);w.roll=0;puff(H.x,H.y,10);if(has('roll',6))leapCut(H.x,H.y,58,18);if(mama())mist(H.x,H.y,52,3);if(rel('white'))likeness(H.x,H.y,a);return}
 if(w.dash&&c.dash<=dashFree()&&can){w.dash=0;buzz(25);if(G_){start('rush',aim());c.dash+=CDS.dash*ST.cd;H.inv=Math.max(H.inv,.50);H.set=new Set;H.ox=H.x;H.oy=H.y;show_('gg_a1',.42);SND.play('dash');SND.play('shout',1);shake(6,H.a);punch(.03,1.6,.5);GH.filter(g=>g.gn&&g.st!=='up').forEach((g,i)=>{g.st='r';g.t=-i*.04;g.a=H.a;g.set=new Set});return}
  const e=thick(300,60)||quarry(300);start('pt',e?ang(H.x,H.y,e.x,e.y):haim());c.dash=CDS.dash*ST.cd;later(.08,()=>send(e&&!e.dead?e:thick(300,60)));return}
 if(w.spin&&c.spin<=0&&can){start('bell');H.n=0;H.bt=T;H.k6=has('spin',6)?4:0;c.spin=CDS.spin*ST.cd;w.spin=0;buzz([15,30,15,30,15]);if(G_)show_('gg_call',.62);return}
 if(w.pull&&c.pull<=0&&can){tally('pull');start('whirl');H.sa=H.a;c.pull=CDS.pull*ST.cd;w.pull=0;SND.play('pull');fxs(13,H.x,H.y-13,H.a,196,196*KD*1.05,.62,VI,1);buzz([15,40,30]);return}
 if(inp.atk&&H.st==='free'){H.combo=G_&&!(H.ct>0)?1:H.combo%3+1;if(G_){start('cut',aim());show_(H.combo===3?'gg_slam':H.combo===1?'gg_a1':'gg_a2',H.combo===3?.56:.36)}else{start('thr',haim());H.sh=.10}}}
// the speed she keeps while a skill runs; null when she only walks
function move(dt){const s=H.st,m=Math.hypot(inp.x,inp.y);
 if(s==='thr'){const k=(H.rage>0?1.4:1)*(1+.13*lvl('quick'))*(has('atk',6)?1.2:1);H.t+=dt*(k-1);H.mv=m>.15;if(H.mv)H.run+=dt*9;if(!H.did&&H.t>=H.sh+(H.combo===3?.06:0)){H.did=1;H.a=haim();toss(H.a,H.combo===3)}if(H.t>=(H.combo===3?.36:.24)){H.st='free';if(inp.atk)act()}return 92}
 if(s==='cut'){const b=H.combo===3,k=(H.rage>0?1.35:1.04)*(1+.13*lvl('quick'))*(has('atk',6)?1.2:1);H.t+=dt*(k-1);GV.t+=dt*(k-1);H.mv=m>.15;if(H.mv)H.run+=dt*8;if(!H.did&&H.t>=(b?.21:.12))cut();if(H.t>=(b?.56:.36)*(inp.atk?.92:1)){H.st='free';H.ct=.4;act()}return b?36:88}
 if(s==='rush'){if(H.t<.29)rushOn(dt);else if(!H.did){H.did=1;rushEnd()}if(H.t>.42)H.st='free';return 0}
 if(s==='roll'){const u=cl(H.t/.46,0,1);H.x+=Math.cos(H.bk)*265*dt;H.y+=Math.sin(H.bk)*265*KD*dt;H.jz=Math.sin(u*Math.PI)*34;H.tr-=dt;if(H.tr<=0){H.tr=.05;AF.push({f:frame(dirOf(H.a),s),x:H.x,y:H.y,z:H.jz,t:0,tn:11})}if(gen()&&H.t>.27&&GV.k!=='gg_slam')show_('gg_slam',.42);if(u>=1){H.jz=0;landing()}return 0}
 if(s==='land'){if(H.t>.15)H.st='free';return 0}
 if(s==='bell'){if(gen()){if(!H.n&&H.t>=.17){H.n=1;shout()}if(H.t>.50)H.st='free';return 40}if(H.n<3&&H.t>=.09+H.n*.12)ring(H.n++);if(H.t>.46)H.st='free';return 56}
 if(s==='whirl'){H.sa+=dt*17;if(!H.did&&H.t>.20){H.did=1;raise(H.x,H.y,215)}if(H.t>.50)H.st='free';return 60}
 if(s==='pt'){if(H.t>.28)H.st='free';return 40}
 if(s==='rite'){H.sa+=dt*7;if(H.t>.9)H.st='free';return 0}
 return null}

// ---- 부적 날리기: it sticks, writhes, and bursts
const fling=(a,o)=>BJ.push({x:H.x+Math.cos(a)*14,y:H.y+Math.sin(a)*14*KD,a,v:470,t:0,ro:rr(0,6),...o});
function toss(a,big){SND.play('swing',big?2:0);const n=big?has('atk',3)?5:3:1,w=n>3?.22:.30;for(let i=0;i<n;i++)fling(a+(i-(n-1)/2)*w+rr(-.03,.03));if(!big)return;shake(5,a);punch(.02,1,.2);wind(a)}
const wind=a=>gust(a,46,gen()?GG:mama()?GR:VL);
const stick=(e,g=0)=>{if(BS.length<80)BS.push({e,x:e.x,y:e.y,ox:rr(-5,5),z:rr(15,27)*(e.k.big?1.6:1),t:0,D:e.dead?.12:.46,ro:rr(-.4,.4),g})};
function pop(b){const x=b.x+b.ox,y=b.y,z=b.z,M=mama(),r=(M?43:38)*wideK(),q_=b.g?.45:1;fxs(3,x,y-z*.8,0,20,20,.16,VL,.8);if(M){fxs(2,x,y,0,r,r*KD,.34,PX,.9);SND.play('kill');for(const e of inR(x,y,r)){hurt(e,9*q_*sm('atk'),ang(x,y,e.x,e.y),40,{fin:1});ill(e)}smash(x,y,r*.85)}else burst(x,y,r,13*q_*sm('atk'),VS,{kb:80,fin:1});COURT.reap(x,y,r);COURT.snip(x,y,r*.8);noise_(x,y);
 for(let i=0;i<7;i++){const b=rr(0,TAU);part(x,y,z,Math.cos(b)*rr(30,120),Math.sin(b)*rr(20,70),rr(20,100),rr(.3,.6),M?i%2?[1.5,.5,.4]:PX:R()<.5?[1.3,.95,.35]:VI,R()<.5?1:.2,1.5)}GFX.decal(x,y,rr(6,10),R()*90,.03,.012,.05,.6);if(!b.g)star();
 // 경면주사 붓: the writing walks on to the next one
 if(rel('brush')&&(b.g||0)<(tier('brush')>2?2:1)){const s=new Set([b.e]);for(let i=0;i<(tier('brush')>1?2:1);i++){const e=near_(x,y,104,q=>!s.has(q));if(!e)break;s.add(e);stick(e,(b.g||0)+1);fxs(5,(x+e.x)/2,(y+e.y)/2-18,Math.atan2(e.y-y,e.x-x),dist(x,y,e.x,e.y)/2,1.6,.16,[1.6,.5,.3],1)}}}
// 칠성방울: seven stars, in the order they stand in the sky
const DIP=[[-66,-22],[-42,-32],[-20,-22],[2,-8],[8,16],[38,24],[48,-2]];
function star(){if(!rel('seven')||(H.s7r||0)>T)return;H.s7=(H.s7||0)+1;if(H.s7<7)return;H.s7=0;H.s7r=T+(tier('seven')>1?1.5:3);const e=thick(320,80)||quarry(320);if(!e)return;SND.play('star');DIP.forEach(([u,v],i)=>SR.push({x:e.x+u,y:e.y+v,t:-.06-i*.07,sd:R()*9}))}

// ---- 언월도: the god behind her cuts
function cut(){const c=H.combo,w=wideK(),a=H.a;H.did=1;SND.play('swing',c-1);
 if(c<3){const r=90*w,k0=new Set(BS.map(b=>b.e));slash(a,r,2.75,c===1?1:-1,GG,.27,.62);const n=sweep(r,2.75,a,28*sm('atk'),150,{pw:1.4,bg:1.5});if(n){stop(.042+Math.min(n,8)*.004);shake(3.6+Math.min(n,8)*.3,a);punch(.016,.7);star();if(rel('brush')){const L=inR(H.x+Math.cos(a)*r*.5,H.y+Math.sin(a)*r*.5*KD,r*.55).filter(e=>!k0.has(e));for(let i=0;i<(tier('brush')>1?2:1)&&L.length;i++)stick(L.splice(R()*L.length|0,1)[0],0)}}return}
 const x=H.x+Math.cos(a)*58,y=H.y+Math.sin(a)*58*KD,n=downCut(x,y,74*w,54*sm('atk'),.45);if(n){star();punch(.055,2.2,n>5?.4:0);buzz(18)}wind(a);
 if(has('atk',3))for(let i=1;i<6;i++)later(i*.055,()=>{const u=x+Math.cos(a)*i*42,v=y+Math.sin(a)*i*42*KD;if(LV&&!DGN.at(LV,u,v))return;for(let j=0;j<6;j++)part(u+rr(-12,12),v+rr(-6,6),2,rr(-30,30),rr(-20,20),rr(80,200),.5,j%2?GG:[.26,.2,.16],.6,1.8);fxs(3,u,v-8,0,34,26,.2,GG,.9);for(const e of inR(u,v,34*w))hurt(e,22*sm('atk'),a,110,{pw:1.4,stun:.25});splat(u,v,16,2);smash(u,v,30)})}
// the blade comes down on one place
function downCut(x,y,r,dm,st){slamFx(x,y,r);fxs(2,x,y,0,r*1.15,r*1.15*KD,.4,GG,.9);fxs(6,x,y-14,Math.atan2(Math.sin(H.a)*KD,Math.cos(H.a)),r*.9,13,.3,GG,1,[1,0,0,0]);let n=0;spk=0;for(const e of inR(x,y,r))if(hurt(e,dm,ang(H.x,H.y,e.x,e.y),230,{pw:1.8,bg:1.5,stun:e.k.big?0:st,fin:1}))n++;n+=COURT.reap(x,y,r);COURT.snip(x,y,r*.8);smash(x,y,r);for(const p of EP)if(!p.dead&&dist(x,y,p.x,p.y)<r)cutShot(p);if(n)SND.play('hit',Math.min(n,8));return n}
// 돌격
function rushOn(dt){const v=800;H.x+=Math.cos(H.a)*v*dt;H.y+=Math.sin(H.a)*v*KD*dt;after(frame(dirOf(H.a),'rush'),H.x,H.y);AF.push({f:SPR.gg_a1[dirOf(H.a)][2],x:H.x+Math.cos(H.a)*22,y:H.y+Math.sin(H.a)*14-3,z:4,t:.05,tn:13.2});for(const p of EP)if(!p.dead&&dist(H.x,H.y,p.x,p.y)<40)cutShot(p);let n=0;
 for(const e of E)if(!e.dead&&e.sp<=0&&!H.set.has(e)&&dist(H.x,H.y,e.x,e.y)<42*wideK()+e.k.r){H.set.add(e);const s=wrap(ang(H.x,H.y,e.x,e.y)-H.a)>0?1:-1;if(hurt(e,48*sm('dash')*(e.k.big?1.35:1),H.a+s*.35,330,{pw:1.7,stun:.45,fin:1}))n++}n+=COURT.reap(H.x,H.y,44*wideK());if(n){SND.play('hit',Math.min(n,6));shake(5,H.a);stop(.03)}smash(H.x,H.y,28)}
function rushEnd(){const x=H.x+Math.cos(H.a)*34,y=H.y+Math.sin(H.a)*34*KD,o=[H.ox,H.oy,H.x,H.y],a=H.a,l=Math.hypot(o[2]-o[0],o[3]-o[1])/2+30;fxs(6,(o[0]+o[2])/2,(o[1]+o[3])/2-15,Math.atan2(o[3]-o[1],o[2]-o[0]),l,18,.42,GG,1,[1,0,0,0]);if(H.set.size)punch(.06,3,.8);if(has('dash',6)){show_('gg_slam',.40);later(.10,()=>downCut(x,y,86*wideK(),58*sm('dash'),.5))}if(rel('doll'))doll(x,y);rodRain(x+Math.cos(H.a)*40,y+Math.sin(H.a)*40*KD,H.a);
 for(let i=0;i<lvl('shade');i++)later(.26+i*.2,()=>{fxs(6,(o[0]+o[2])/2,(o[1]+o[3])/2-15,Math.atan2(o[3]-o[1],o[2]-o[0]),l,14,.36,VI,.9,[1,0,0,0]);for(let j=0;j<4;j++)AF.push({f:SPR.gg_a1[dirOf(a)][2],x:o[0]+(o[2]-o[0])*j/3,y:o[1]+(o[3]-o[1])*j/3,z:3,t:.04+j*.02,tn:11});SND.play('swing',2);const vx=o[2]-o[0],vy=(o[3]-o[1])/KD,ll=vx*vx+vy*vy+1;for(const e of E)if(!e.dead&&e.sp<=0){const u=cl(((e.x-o[0])*vx+(e.y-o[1])/KD*vy)/ll,0,1);if(Math.hypot(e.x-o[0]-vx*u,(e.y-o[1])/KD-vy*u)<40+e.k.r)hurt(e,30*sm('dash'),a,90,{pw:1.3})}})}

// ---- 작두 타기
const leapCut=(x,y,r,dm)=>{fxs(2,x,y,0,r,r*KD,.3,VL,.9);for(const q of[-1,1])slash(H.a+q*.5,r,2.9,q,q>0?VL:VI,.22);for(const e of inR(x,y,r))hurt(e,dm,ang(x,y,e.x,e.y),120,{pw:1.2});smash(x,y,r)};
function landing(){const a=H.a,G_=gen();start('land',a);H.inv=Math.max(H.inv,.12);if(has('roll',3))H.em=2;const x=H.x+Math.cos(a)*10,y=H.y+Math.sin(a)*6;
 if(G_)downCut(H.x+Math.cos(a)*22,H.y+Math.sin(a)*22*KD,94*wideK(),46,.4);
 else{for(const q of[-1,1])slash(a+q*.5,72,2.9,q,q>0?VL:VI,.24);fxs(2,x,y,0,74,74*KD,.34,VL,.9);let n=0;for(const e of inR(x,y,66))if(hurt(e,24,ang(x,y,e.x,e.y),190,{pw:1.5}))n++;smash(x,y,62);SND.play('slam');if(n)SND.play('hit',n);shake(6)}
 puff(x,y,14);for(let i=0;i<10;i++)part(x,y,3,rr(-150,150),rr(-90,90),rr(40,130),.35,[2.2,2,2.5],1,1.4,160,5);
 if(rel('white')&&tier('white')>1)likeness(H.x,H.y,a);
 // 춤꾼의 신칼: the knives fly out from under her feet, and from +15 come back
 if(rel('twinb')){SND.play('swing',2);const n=tier('twinb')>1?14:8,b=rr(0,1);for(let i=0;i<n;i++){const q=b+i/n*TAU;BJ.push({x:H.x+Math.cos(q)*16,y:H.y+Math.sin(q)*16*KD,a:q,v:520,t:0,ro:0,kn:1,set:new Set,dm:16,bk:tier('twinb')>2?1:0})}}}
// 소복: what she leaves behind draws them, and then it goes off
const likeness=(x,y,a)=>{FK.push({gk:1,fk:1,x,y,a,t:0,D:2});SND.play('soul')};

// ---- 방울 소리: three rings. What they reach is slowed and hurts more; her own run faster
function ring(n){const r=[104,146,188][n]*wideK(),M=mama(),c=M?GR:[.86,.60,.22];SND.play(n?'jingle':'bell');SND.play('jingle');fxs(2,H.x,H.y,0,r,r*KD,.5,c,.9,[0,0,0,0],{g:1});fxs(2,H.x,H.y-6,0,r*.8,r*.8*KD,.42,VS,.8,[0,0,0,0],{g:1});if(n===0)shake(5);
 for(const e of E){if(e.dead||e.sp>0||LV&&!e.see&&!e.cu||dist(H.x,H.y,e.x,e.y)>r+e.k.r)continue;const f=e.rb!==H.bt;e.rb=H.bt;e.cu=T+curse();if(!f)continue;
  // 마마신: all that was left of the sickness comes out at once
  if(M&&e.il){const dm=sick(e)*Math.max(2,e.il.t/.5)*1.3;e.il=null;fxs(3,e.x,e.y-14,0,34,32,.2,GR,.9);spray(e.x,e.y,5,PX,22);hurt(e,dm,ang(H.x,H.y,e.x,e.y),90,{stun:e.k.big?0:.4,pw:1.3});for(const q of inR(e.x,e.y,44))if(q!==e)ill(q)}
  hurt(e,6*sm('spin'),rr(0,TAU),0,{stun:e.k.big?0:.4});for(let i=0;i<4;i++)part(e.x+rr(-6,6),e.y,rr(14,34),0,0,rr(20,50),.5,VI,.2,1.4,-20)}
 if(M&&!n)SND.play('kill');hasten();if(!n)drumBeat();const p=n*2.1;for(let i=0;i<5;i++)part(H.x+rr(-6,6),H.y,rr(46,56),rr(-60,60),rr(-30,30),rr(10,60),.4,[1.6,1.2,.4],.4,1.3);if(n===2)toll()}
const hasten=()=>{for(const g of GH)g.hs=T+5};
const toll=()=>{const l=lvl('toll');if(!l)return;SND.play('bell');for(let i=0;i<3;i++)later(i*.09,()=>fxs(2,H.x,H.y,0,110+i*22,(110+i*22)*KD,.55,[1.3,.9,.3],.7));burst(H.x,H.y,135,tollDm(),[1.3,.9,.3],{kb:200,stun:.4})};
// 호령
function shout(){const r=192*wideK(),st=has('spin',3)?1.5:.9;SND.play('shout');shake(9);punch(.05,2.4,.5);buzz([40,30,60]);for(let i=0;i<3;i++)later(i*.07,()=>fxs(2,H.x,H.y,0,r*(.6+i*.2),r*(.6+i*.2)*KD,.45,GG,.9,[0,0,0,0],{g:1}));let n=0;
 for(const e of inR(H.x,H.y,r)){if(LV&&!e.see)continue;e.cu=T+curse();e.rb=H.bt;if(hurt(e,17*sm('spin'),ang(H.x,H.y,e.x,e.y),120,{stun:e.k.big?0:st}))n++;if(e.k.big&&!e.dead)e.fz=Math.max(e.fz,st*.4)}for(const p of EP)if(!p.dead&&dist(H.x,H.y,p.x,p.y)<r)cutShot(p);if(n)SND.play('hit',Math.min(n,8));
 if(has('spin',6))GH.filter(g=>g.gn&&g.st!=='up').forEach((g,i)=>later(.08+i*.07,()=>{if(!g.gone)round(g,72,30)}));hasten();drumBeat();toll()}
// one full turn of the blade by one of his soldiers
const round=(g,r,dm)=>{r*=wideK();fxs(1,g.x,g.y-15,g.a,r*1.08,r*.76,.3,GG,1,[7,1,.5,.9]);SND.play('swing',2);let n=0;for(const e of inR(g.x,g.y,r))if(hurt(e,dm*pow_(g),ang(g.x,g.y,e.x,e.y),170,{gs:1,pw:1.4,stun:.2}))n++;if(n)SND.play('hit',n);smash(g.x,g.y,r*.8)};
// 망자의 북: every one of hers strikes where it stands
function drumBeat(){if(!rel('drum'))return;const k=tier('drum');for(let j=0;j<(k>1?2:1);j++)later(.05+j*.38,()=>{SND.play('drum');GH.forEach((g,i)=>{if(g.st==='up'||g.gone)return;const r=(g.gn?64:46)*wideK();fxs(2,g.x,g.y,0,r,r*KD,.3,g.gn?GG:VI,.8);for(const e of inR(g.x,g.y,r))hurt(e,(g.gn?26:13)*pow_(g),ang(g.x,g.y,e.x,e.y),k>2?210:40,{gs:1,stun:k>2&&!e.k.big?.5:0})})})}

// ---- 넋 붙잡기: every 넋 in reach stands up again; the dying are taken alive. What she cannot hold heals her
const life=()=>15+ST.sk.pull+4*lvl('hold');
const rise=(w,i)=>{tally('gst');const g={gk:1,id:w.id,k:w.k,x:w.x,y:w.y,a:w.a===undefined?rr(0,TAU):w.a,st:'up',t:-i*.04,L:life()+rr(0,2),hp:w.id==='h'?6:w.id==='w'?5:3,w:R()*6,c:rr(.1,.4),ph:R()*TAU,r:0,sv:rr(.95,1.25),n:GH.length,fl:0,hs:0,re:w.re||0};GH.push(g);topped('gh',GH.length);return g};
// 장군신: three 넋 in one body
const KG={n:'신장',r:9,sp:100,big:0,reach:60,wf:6,dmg:30,w:'gs_idle',a:'gs_a1'};
const enlist=(L,i)=>{tally('gst',L.length);const x=L.reduce((a,w)=>a+w.x,0)/L.length,y=L.reduce((a,w)=>a+w.y,0)/L.length,p=LV&&!DGN.ok(LV,x,y,9)?DGN.nearest(LV,x,y):[x,y];for(const w of L)fxs(5,(w.x+p[0])/2,(w.y+p[1])/2-10,Math.atan2(p[1]-w.y,p[0]-w.x),dist(w.x,w.y,p[0],p[1])/2+4,2.4,.28,VL,1);GH.push({gk:1,gn:1,id:'gn',k:KG,x:p[0],y:p[1],a:H.a,st:'up',t:-.12-i*.09,L:24+ST.sk.pull+4*lvl('hold'),hp:16,w:R()*4,c:.2,ph:R()*TAU,r:0,sv:rr(.95,1.1),n:GH.length,fl:0,hs:0,re:0,s:1})};
function raise(x,y,r){r*=1+.05*ST.sk.pull;let n=0,over=0;for(const e of[...E])if(!e.dead&&e.sp<=0&&(e.see||!LV)&&!(e.hid&&e.k.nm)){const d=dist(x,y,e.x,e.y);if(e.k.big||e.k.nm){if(has('pull',3)&&d<r+e.k.r)e.fz=Math.max(e.fz,1.2)}else if(d<128+e.k.r){if(e.hp<e.mx*.35)hurt(e,e.mx*3,ang(x,y,e.x,e.y),40,{pw:1,fin:1});else hurt(e,9*sm('pull'),ang(x,y,e.x,e.y),40,{stun:.6})}}
 COURT.reap(x,y,r);const L=[];W=W.filter(w=>dist(x,y,w.x,w.y)<r?(L.push(w),false):true);L.sort((a,b)=>dist(x,y,a.x,a.y)-dist(x,y,b.x,b.y));
 if(gen()){let have=count();while(L.length&&have<capG()&&(L.length>2||!have)){enlist(L.splice(0,3),n++);have++}over=L.length;if(over)for(const g of GH)if(g.gn){g.L=Math.max(g.L,18);g.hp=16}}
 else for(const w of L)if(GH.length<cap())rise(w,n++);else over++;
 if(over)H.hp=Math.min(ST.hp,H.hp+over*.8);if(n){SND.play('rage');shake(7);punch(.05,2,.5);stop(.05,1);buzz(40)}fxs(2,x,y,0,120,120*KD,.45,gen()?GG:VS,.8,[0,0,0,0],{g:1});if(gen()?n:n>3)say(gen()?'신장이 내려선다':'일어나라',gen()?`신장 ${count()}명이 따른다`:`귀신 ${GH.length}마리가 따른다`);
 // 호식총의 가락
 if(rel('spindle')&&n+over>0)for(let i=0;i<(tier('spindle')>1?2:1);i++){TL.push({x:x+rr(-30,30),y:y+rr(-18,18),t:-.2-i*.2,D:6,r:0,ph:R()*9,a:0});SND.play('call')}}
// 살 날리기: some of hers leap into the thick of them and burst. With none to send, three ritual knives
function send(e){const x=e?e.x:H.x+Math.cos(H.a)*150,y=e?e.y:H.y+Math.sin(H.a)*150*KD,L=GH.filter(g=>!g.gn&&g.st!=='up'&&g.st!=='b').sort((p,q)=>dist(p.x,p.y,x,y)-dist(q.x,q.y,x,y)).slice(0,has('dash',3)?5:3);SND.play('dash');shake(5,H.a);rodRain(x,y,H.a);
 for(let i=0;i<lvl('shade');i++)later(.55+i*.26,()=>{wisp(x,y,4,VI,.7);fxs(2,x,y,0,72,72*KD,.36,VI,.9);SND.play('swing',2);burst(x,y,62*wideK(),28*sm('dash'),VS,{kb:120});if(mama())for(const q of inR(x,y,62))ill(q)});
 if(!L.length){for(let i=-1;i<2;i++)BJ.push({x:H.x+Math.cos(H.a)*14,y:H.y+Math.sin(H.a)*14*KD,a:H.a+i*.16,v:620,t:0,ro:0,kn:1,set:new Set,dm:24*sm('dash')});if(mama())mist(x,y,62,4);if(rel('doll'))doll(x,y);return}
 tally('sal',L.length);L.forEach((g,i)=>{const q=i/L.length*TAU,R_=i?26:0;g.st='b';g.t=-i*.07;g.ox=g.x;g.oy=g.y;g.tx=x+Math.cos(q)*R_;g.ty=y+Math.sin(q)*R_*KD;g.D=.24+dist(g.x,g.y,x,y)*.0007;g.a=ang(g.x,g.y,g.tx,g.ty);g.ld=!i})}
function boom(g){const x=g.x,y=g.y,m=sm('dash')*(g.re&&tier('crown')>2?1.5:1),M=mama();gone(g);fxs(3,x,y-14,0,44,40,.20,VL,.7);const n=burst(x,y,60*wideK(),(M?30:38)*m,M?PX:VS,{kb:190,stun:.3});if(M)for(const e of inR(x,y,66*wideK()))ill(e);fxs(2,x,y,0,84,84*KD,.42,M?GR:VI,.8);SND.play('slam');shake(n>3?9:6);if(n>2){stop(.05,1);punch(.05,2.4,.5)}wisp(x,y,5,M?GR:VI);spray(x,y,10,M?PX:VI,20);splat(x,y,rr(14,20),2);
 if(!g.ld)return;if(M)mist(x,y,64,4);if(rel('doll'))doll(x,y);if(has('dash',6))drop_({x,y,a:g.a,id:g.id,k:g.k})}
const doll=(x,y)=>{if(LV&&!DGN.ok(LV,x,y,8))[x,y]=DGN.nearest(LV,x,y);DL.push({x,y,t:0,D:tier('doll')>1?5:3});SND.play('tak');puff(x,y,6)};
const drop_=w=>{W.push({t:0,L:12,ph:R()*TAU,...w});if(W.length>40)W.shift()};
// 바리공주의 관: one that goes out leaves its 넋 again
const gone=g=>{if(g.gone)return;g.gone=1;if(!rel('crown')||(g.re||0)>=(tier('crown')>1?2:1))return;if(g.gn){for(let i=0;i<2;i++)drop_({x:g.x+rr(-14,14),y:g.y+rr(-8,8),a:g.a,id:'g',k:KIND.g,re:(g.re||0)+1})}else drop_({x:g.x,y:g.y,a:g.a,id:g.id,k:g.k,re:(g.re||0)+1})};

// ---- 마마신: the sickness. It bites twice a second, piles up on the great ones, and goes on to two more when its host dies
const ILT=4,ILD=7.5,sick=e=>ILD*(1+.34*(e.il.n-1))*sm('soul');
function ill(e,n=1){if(e.dead||e.sp>0||e.hid&&e.k.nm)return;const q=e.il;if(q){q.t=ILT;if(e.k.big)q.n=Math.min(5,q.n+n);return}e.il={t:ILT,n:1,k:rr(.12,.5)};tally('ill')}
const mist=(x,y,r,D)=>{if(MS.length>14)MS.shift();MS.push({k:'m',x,y,r:r*wideK(),t:0,D,tk:.1,sd:R()*50});SND.play('gas')};

// ---- what dies leaves its 넋; within the rite it is hers at once
const fell=e=>{if(e.il&&mama()){const s=new Set([e]);for(let i=0;i<2;i++){const o=near_(e.x,e.y,112,q=>!s.has(q)&&!q.il);if(!o)break;s.add(o);const x=e.x,y=e.y;fxs(5,(x+o.x)/2,(y+o.y)/2-16,Math.atan2(o.y-y,o.x-x),dist(x,y,o.x,o.y)/2,2.6,.2,GR,.9);later(.12,()=>ill(o))}}
 if(e.k.big||e.k.nm||e.id==='q')return;const w={x:e.x,y:e.y,a:e.a,id:e.id,k:e.k,t:0,L:e.k.gh?14:9,ph:R()*TAU},room=()=>GH.length<cap();
 if(!gen()&&(inRite(e.x,e.y)||e.cu>T&&H.k6>0&&(H.k6--,1))&&room()){later(.12,()=>room()?rise(w,0):W.push(w));return}W.push(w);if(W.length>40)W.shift()};
// whom a foe turns on instead of her: a likeness from far off, one of hers when it is nearer than she is
const bait=(e,d)=>{for(const q of FK)if(!q.gone&&q.t<q.D&&dist(e.x,e.y,q.x,q.y)<150)return q;let b=null,bd=70;for(const g of GH){if(g.st==='up'||g.st==='b'||g.st==='r'||g.gone||g.wl)continue;const q=dist(e.x,e.y,g.x,g.y);if(q<bd&&q<d-10){bd=q;b=g}}return b};
const struck=(g,a)=>{if(g.fk||g.fl>.4)return;g.fl=1;g.hp-=inRite(g.x,g.y)?.5:1;for(let i=0;i<4;i++)part(g.x,g.y,18,Math.cos(a)*rr(30,120),Math.sin(a)*rr(20,70),rr(20,80),.4,g.gn?GG:VI,.3,1.3);if(g.hp<=0)g.L=Math.min(g.L,.35)};
// 나눠 진 한: the nearest of them takes part of a blow meant for her. Gives what is left for her to bear
const bear=a=>{let b=null,bd=260;for(const g of GH){if(g.gone||g.st==='up'||g.st==='b'||g.L<.4)continue;const d=dist(g.x,g.y,H.x,H.y);if(d<bd){bd=d;b=g}}if(!b)return 1;fxs(5,(b.x+H.x)/2,(b.y+H.y)/2-16,Math.atan2(b.y-H.y,b.x-H.x),Math.hypot(b.x-H.x,b.y-H.y)/2,3,.22,VL,1.1);struck(b,a);return 1-[0,.20,.30,.40][lvl('share')]};
// 명두: what one of them suffers shows in the glass of another
const mirror=(e,dm)=>{const k=tier('mirror')>1?.45:.30,s=new Set([e]);for(let i=0;i<(tier('mirror')>2?2:1);i++){const o=near_(e.x,e.y,135,q=>q.cu>T&&!s.has(q));if(!o)return;s.add(o);o.hp-=dm*k;o.fl=1;if(S.length<110)fxs(5,(e.x+o.x)/2,(e.y+o.y)/2-18,Math.atan2(o.y-e.y,o.x-e.x),dist(e.x,e.y,o.x,o.y)/2,1.4,.10,[1.1,1.6,2.1],1);if(o.hp<=0)kill(o,ang(e.x,e.y,o.x,o.y),{mi:1})}};

// ---- 굿판
function rite(){tally('rage');start('rite');H.sa=H.a;H.inv=1.1;kindle();G.rk=0;SND.play('gong');stop(.10,1);slow=.5;shake(12);punch(.12,3,1);buzz([40,30,40,30,140]);RT={x:H.x,y:H.y,t:0,D:H.rage,r:156,p:0,s:0,n:0,g:H.gd};for(let i=0;i<3;i++)later(i*.12,()=>fxs(2,H.x,H.y,0,90+i*46,(90+i*46)*KD,.6,VS,.9,[0,0,0,0],{g:1}));for(const g of GH){g.L=Math.max(g.L,9);g.hp=Math.max(g.hp,3)}
 const o=SAVE.gs&&H.gd?Object.keys(GODS).find(k=>k!==H.gd&&hasGod(k)):'';if(o)later(.3,()=>descend(o));else if(H.gd)later(.3,()=>descend(H.gd));if(rel('gods'))GO={x:H.x,y:H.y,r:156,t:0,D:H.rage+(tier('gods')>2?5:0),n:0,k:.4}}
// a god comes down: a pillar of light, and everything she does is his
function descend(k){if(H.st==='dead')return;const nw=H.gd!==k,c=k==='gen'?GG:GR;H.gd=k;if(RT)RT.g=k;GV.on=0;GV.k='';say(GODS[k].n,k==='gen'?'목을 되찾은 장수가 내린다':'붉은 손님이 싸리말을 타고 온다');SND.play(k==='gen'?'shout':'gas');SND.play('gong');shake(9);for(let i=0;i<4;i++)later(i*.06,()=>fxs(3,H.x,H.y-30-i*42,0,34,70,.5,c,.9));fxs(2,H.x,H.y,0,130,130*KD,.6,c,1);wisp(H.x,H.y,8,c,1.2);if(nw)tally('gsw');
 // what follows her changes its shape with him
 if(nw&&k==='gen'){const L=GH.filter(g=>!g.gn&&g.st!=='b');for(let i=0;L.length&&count()<capG();i++){const q=L.splice(0,3);for(const g of q)g.gone=1;enlist(q,i)}}}
function riteEnd(){const q=RT;RT=null;if(H.st==='dead')return;if(rel('mask')&&tier('mask')>2){SND.play('tiger');shake(9);fxs(2,q.x,q.y,0,210,210*KD,.6,VL,1);for(const e of inR(q.x,q.y,215)){hurt(e,30*sm('rage'),ang(q.x,q.y,e.x,e.y),60,{stun:e.k.big?0:2});if(e.k.big)e.fz=Math.max(e.fz,.8)}}
 // 배송굿: the guest is seen off, straight through the thick of them
 if(q.g==='mama'){const g=ride(q),e=thick(420,70),a=e?ang(g.x,g.y,e.x,e.y):rr(0,TAU);RD={x:g.x,y:g.y,a,t:0,set:new Set,n:0};SND.play('call');SND.play('dash')}}
// where she rides: round and round on the straw rope
const ride=q=>{const b=-Math.PI/2+q.t*1.75;return{x:q.x+Math.cos(b)*q.r*.86,y:q.y+Math.sin(b)*q.r*.86*KD,a:b+Math.PI/2}};
const flag=(x,y,r,i)=>{const a=-Math.PI/2+(i+.5)/5*TAU;return[x+Math.cos(a)*r,y+Math.sin(a)*r*KD]};
const FLC=[[.42,.72,1.7],[1.5,.34,.24],[1.5,1.15,.30],[1.35,1.35,1.5],[.62,.42,1.1]];
function riteStep(dt){const q=RT;q.t+=dt;if(H.rage<=0)return riteEnd();q.D=q.t+H.rage;q.p-=dt;if(q.p<=0){q.p=.75;SND.play('drum');fxs(2,q.x,q.y,0,q.r,q.r*KD,.6,q.g==='gen'?GG:q.g==='mama'?PX:VS,.4,[0,0,0,0],{g:1})}for(const e of E)if(!e.dead&&e.sp<=0&&inRite(e.x,e.y))e.cu=Math.max(e.cu||0,T+.4);q.s-=dt;
 // 장군거리: he fills the ring and never stops
 if(q.g==='gen'&&q.t>.6&&q.s<=0&&q.t<q.D-.2){q.s=.62;q.n++;const d=q.n%2?1:-1,c=q.c=q.n*2.2;q.v=T;fxs(1,q.x,q.y-12,c,q.r*1.12,q.r*1.12*.68,.42,GG,1,[5.4,d,.55,1]);SND.play('swing',2);let n=0;spk=0;for(const e of inR(q.x,q.y,q.r+6)){if(hurt(e,25*sm('rage'),ang(e.x,e.y,q.x,q.y)+rr(-.4,.4),e.k.big?0:95,{pw:1.7,stun:.18}))n++}for(const p of EP)if(!p.dead&&dist(q.x,q.y,p.x,p.y)<q.r)cutShot(p);smash(q.x,q.y,q.r);if(n){SND.play('hit',Math.min(n,8));shake(6);stop(.03)}}
 if(q.g==='mama'&&q.t>.5&&q.s<=0){q.s=.34;const g=ride(q);for(const e of inR(q.x,q.y,q.r))if(R()<.5||dist(g.x,g.y,e.x,e.y)<70)ill(e);for(const e of inR(g.x,g.y,52*wideK()))if(hurt(e,20*sm('rage'),g.a,220,{pw:1.5,stun:.3}))SND.play('hit',2);for(let i=0;i<7;i++)part(g.x+rr(-12,12),g.y+rr(-6,6),rr(10,44),rr(-60,60),rr(-36,36),rr(10,60),rr(.5,.9),i%2?PX:[1.5,.5,.4],.3,1.6,60)}
 // 범굿 탈
 if(rel('mask')){q.tg=(q.tg||0)-dt;if(q.tg<=0){q.tg=.24;for(let i=0;i<(tier('mask')>1?2:1);i++){const[x,y,a]=tiger(q,i);let n=0;for(const e of inR(x,y,46*wideK()))if(hurt(e,18*sm('rage'),a,150,{pw:1.6,stun:.25}))n++;if(n){claw(x,y,a,30,VL);SND.play('hit',2)}smash(x,y,30)}}}}
const tiger=(q,i)=>{const b=q.t*2.7+i*Math.PI;return[q.x+Math.cos(b)*q.r*.72,q.y+Math.sin(b)*q.r*.72*KD,Math.atan2(Math.cos(b),-Math.sin(b))]};
// 오방신장: one after another they step out of the five flags
function flags(dt){const q=GO;q.t+=dt;q.k-=dt;if(RT&&RT.D-RT.t>q.D-q.t)q.D=q.t+RT.D-RT.t;if(q.t>q.D){GO=null;return}if(q.k>0)return;q.k=.8;const i=q.n++%5,[fx,fy]=flag(q.x,q.y,q.r,i),e=near_(fx,fy,250,o=>dist(q.x,q.y,o.x,o.y)<q.r+50);if(!e){q.k=.25;return}const a=ang(fx,fy,e.x,e.y),x=e.x,y=e.y;FS.push({x:x-Math.cos(a)*30,y:y-Math.sin(a)*30*KD,a,t:0,i});fxs(5,(fx+x)/2,(fy+y)/2-14,Math.atan2(y-fy,x-fx),dist(fx,fy,x,y)/2,2.2,.2,FLC[i],1);later(.2,()=>{burst(x,y,(tier('gods')>1?80:56)*wideK(),28*sm('rage'),FLC[i],{kb:130,stun:.25,pw:1.6});SND.play('slam');shake(5,a)})}

// ---- those that follow her
// how hard one of hers strikes
const pow_=g=>sm('soul')*(RT&&inRite(g.x,g.y)?sm('rage'):1)*(g.re&&tier('crown')>2?1.5:1);
const hop=(g,x,y)=>{g.x=x;g.y=y;if(LV&&!DGN.at(LV,x,y))[g.x,g.y]=DGN.nearest(LV,x,y)};
// The dead do not mind a wall. When one stands between a ghost and where it is going, it goes through, faint and quick, and is solid again on the other side
const walled=(g,x,y,dt)=>{if(!LV)return 0;g.vt=(g.vt||0)-dt;if(g.vt<=0){g.vt=.15;g.wl=DGN.at(LV,g.x,g.y)&&DGN.see(LV,g.x,g.y,x,y)?0:1}return g.wl};
// what both kinds do between blows: walk to their mark, keep their place about her, stay out of one another's way
function pace_(g,dt,e,rc,v){let x,y,want;if(e){x=e.x;y=e.y;want=rc}else if(RT&&!g.gn){const q=g.n/GH.length*TAU+T*.95,o=RT.r*.70;x=RT.x+Math.cos(q)*o;y=RT.y+Math.sin(q)*o*KD;want=5}else{const q=g.n*2.4+T*.22,o=(g.gn?52:40)+Math.sqrt(g.n)*21;x=H.x+Math.cos(q)*o;y=H.y+Math.sin(q)*o*KD;want=9}
 // a place beside her that lies in a wall is no place to stand
 if(LV&&!e)for(let i=0;i<4&&!DGN.at(LV,x,y);i++){x=H.x+(x-H.x)*(i<3?.55:0);y=H.y+(y-H.y)*(i<3?.55:0)}
 const d=dist(g.x,g.y,x,y),wl=walled(g,x,y,dt);g.mv=0;if(wl)want=Math.min(want,6);
 // left far behind, it sinks into the ground and rises again at her side
 if(!e&&d>400){dust(pic(g),g.x,g.y,0,GH.length>8?12:30,{to:g.gn?GG:VI,up:1.2});hop(g,x,y);g.st='up';g.t=0;g.u=1;g.wl=0;return false}
 if(d>want){g.mv=1;g.a+=wrap(ang(g.x,g.y,x,y)-g.a)*Math.min(1,dt*12);const u=Math.max(wl?300:0,Math.min(e?v:230,e?999:50+d*2.2)*g.sv),ox=g.x,oy=g.y;if(wl)g.a=ang(ox,oy,x,y);g.x+=Math.cos(g.a)*Math.min(u*dt,d);g.y+=Math.sin(g.a)*Math.min(u*dt,d)*KD;g.w+=dt*g.k.wf*1.25;if(LV&&!wl)DGN.slide(LV,g,ox,oy,7)}else if(!e)g.a+=wrap(H.a-g.a)*Math.min(1,dt*3);
 for(const o of GH)if(o!==g&&o.st!=='b'&&o.st!=='r'){const dx=g.x-o.x,dy=(g.y-o.y)/KD,q=dx*dx+dy*dy,m=g.gn||o.gn?720:320;if(q<m&&q>.01){const l=Math.sqrt(q);g.x+=dx/l*dt*46;g.y+=dy/l*dt*28}}
 {const dx=g.x-H.x,dy=(g.y-H.y)/KD,q=dx*dx+dy*dy;if(q<900&&q>.01){const l=Math.sqrt(q);g.x+=dx/l*dt*120;g.y+=dy/l*dt*74}}return d<=want&&!wl}
const born=(g,dt)=>{if(g.t>0&&!g.u){g.u=1;const c=g.gn?GG:VI;fxs(3,g.x,g.y-10,0,20,30,.25,c,.7);fxs(2,g.x,g.y,0,30,30*KD,.35,c,.8,[0,0,0,0],{g:1});SND.play('soul');if(has('pull',6))burst(g.x,g.y,(g.gn?66:44)*wideK(),(g.gn?34:16)*sm('pull'),g.gn?GG:VS,{kb:120,stun:.25})}if(g.t>0&&R()<.7)part(g.x+rr(-9,9),g.y,rr(0,8),0,0,rr(50,110),.5,g.gn?GG:VI,.2,1.4,-20);if(g.t>.42){g.st='walk';g.t=0}};
const choose=(g,R0,near,big)=>{let b=null,bd=1e9;for(const e of E){if(!sees(e))continue;const h=dist(H.x,H.y,e.x,e.y);if(h>R0)continue;let q=dist(g.x,g.y,e.x,e.y)+h*.2-(e.k.big?big:0);for(const o of GH)if(o!==g&&o.e===e)q+=e.k.big?6:near;if(q<bd){bd=q;b=e}}return b};
function ghost(g,dt){g.t+=dt;g.L-=dt;g.c-=dt;g.fl=Math.max(0,g.fl-dt*5);if(g.gn)return soldier(g,dt);const fast=(g.hs>T?1.35:1)*(H.rage>0?1.2:1);
 if(g.st==='up')return born(g,dt);
 if(g.st==='b'){if(g.t<0)return;const u=Math.min(1,g.t/g.D);g.x=g.ox+(g.tx-g.ox)*u;g.y=g.oy+(g.ty-g.oy)*u;g.jz=Math.sin(u*Math.PI)*36;if(R()<dt*50)AF.push({f:pic(g),x:g.x,y:g.y,z:g.jz,t:.06,tn:11});if(u>=1)boom(g);return}
 if((g.r-=dt)<0||!g.e||g.e.dead||g.e.sp>0){g.r=rr(.3,.5);g.e=choose(g,250,26,0)}
 const e=g.e,far=g.k.reach>120,boar=g.id==='w',rc=e?far?175:boar?112:e.k.r+20:0,dm=(5+g.k.dmg*.55)*pow_(g),hit=(o,a,kb,p)=>{if(!hurt(o,dm,a,kb,p))return false;if(mama())ill(o);if(has('soul',6)&&!far)for(const q of inR(o.x,o.y,40))if(q!==o)hurt(q,dm*.6,ang(o.x,o.y,q.x,q.y),30,{gs:1,pw:.8});return true};
 if(g.st==='atk'){const K=g.k.at,tot=K.reduce((a,b)=>a+b);g.t+=dt*(1.6*fast-1);if(boar){if(g.t>K[0]&&g.t<K[0]+K[1]){const ox=g.x,oy=g.y;g.x+=Math.cos(g.a)*290*dt;g.y+=Math.sin(g.a)*290*KD*dt;if(LV)DGN.slide(LV,g,ox,oy,9);if(R()<dt*40)AF.push({f:pic(g),x:g.x,y:g.y,z:0,t:.08,tn:11});for(const o of E)if(!o.dead&&o.sp<=0&&!g.set.has(o)&&dist(g.x,g.y,o.x,o.y)<o.k.r+17){g.set.add(o);if(hit(o,g.a,150,{gs:1,pw:1.2}))SND.play('hit',2)}}}else if(!g.did&&g.t>=K[0]+K[1]*.5){g.did=1;if(e&&!e.dead){if(far){BJ.push({x:g.x+Math.cos(g.a)*12,y:g.y+Math.sin(g.a)*12*KD,a:ang(g.x,g.y,e.x,e.y),v:560,t:0,ro:0,sh:1,dm,set:new Set});SND.play('swing',1)}else if(dist(g.x,g.y,e.x,e.y)<rc+20&&hit(e,g.a,40,{gs:1,pw:.8})){fxs(5,e.x,e.y-15,g.a+rr(-.6,.6),20,2.6,.12,VL,1);SND.play('hit',0)}}}if(g.t>=tot){g.st='walk';g.t=0;g.c=rr(.25,.5)/fast}return}
 if(pace_(g,dt,e,rc,cl(g.k.sp*1.8,140,205)*fast)&&e&&g.c<=0){g.a=ang(g.x,g.y,e.x,e.y);g.st='atk';g.t=0;g.did=0;if(boar)g.set=new Set}
 if(R()<dt*5)part(g.x+rr(-7,7),g.y,rr(8,30),0,0,rr(16,40),.6,VI,.15,1.2,-20)}
// 신장: slower than the little ones, and every blow is a wide one
function soldier(g,dt){const fast=(g.hs>T?1.3:1)*(H.rage>0?1.2:1);if(g.st==='up')return born(g,dt);
 if(g.st==='r'){if(g.t<0)return;const v=800*dt,ox=g.x,oy=g.y;g.x+=Math.cos(g.a)*v;g.y+=Math.sin(g.a)*v*KD;if(LV)DGN.slide(LV,g,ox,oy,8);if(R()<dt*60)AF.push({f:pic(g),x:g.x,y:g.y,z:0,t:.05,tn:13.2});for(const e of E)if(!e.dead&&e.sp<=0&&!g.set.has(e)&&dist(g.x,g.y,e.x,e.y)<36*wideK()+e.k.r){g.set.add(e);if(hurt(e,30*sm('dash'),g.a+rr(-.5,.5),260,{gs:1,pw:1.6,stun:.35}))SND.play('hit',2)}smash(g.x,g.y,24);if(g.t>.29){g.st='walk';g.t=0;g.c=.1}return}
 if((g.r-=dt)<0||!g.e||g.e.dead||g.e.sp>0){g.r=rr(.3,.5);g.e=choose(g,270,46,80)}const e=g.e;
 if(g.st==='atk'){g.t+=dt*(fast*(has('soul',6)?1.08:1)-1);if(!g.did&&g.t>=.20){g.did=1;const r=(has('soul',6)?88:62)*wideK(),x=g.x+Math.cos(g.a)*24,y=g.y+Math.sin(g.a)*24*KD;fxs(1,g.x,g.y-15,g.a,r*1.12,r*1.12*.70,.26,GG,1,[2.9,g.s,.52,.9]);SND.play('swing',1);let n=0;for(const o of inR(x,y,r))if(hurt(o,26*pow_(g),g.a+rr(-.4,.4),140,{gs:1,pw:1.4,bg:1.5,stun:.18}))n++;if(n){SND.play('hit',Math.min(n,6));shake(3,g.a)}smash(x,y,r*.8);for(const p of EP)if(!p.dead&&dist(x,y,p.x,p.y)<r)cutShot(p)}if(g.t>=.50){g.st='walk';g.t=0;g.c=rr(.30,.55)/fast;g.s=-g.s}return}
 if(pace_(g,dt,e,e?e.k.r+36:0,205*fast)&&e&&g.c<=0){g.a=ang(g.x,g.y,e.x,e.y);g.st='atk';g.t=0;g.did=0}
 if(R()<dt*7)part(g.x+rr(-9,9),g.y,rr(2,14),0,0,rr(20,50),.5,GG,.15,1.3,-20)}

// ---- one step of everything
function step(dt){GV.t+=dt;GV.on=Math.min(1,GV.on+dt*2.2);if(GV.k&&GV.t>GV.D)GV.k='';
 live(W,w=>(w.t+=dt)<w.L);
 live(BJ,b=>{b.t+=dt;b.ro+=dt*17;if(!b.kn&&!b.sh){let q=null,bd=150;for(const e of E){if(e.dead||e.sp>0||LV&&!e.see)continue;const d=dist(b.x,b.y,e.x,e.y);if(d<bd&&Math.abs(wrap(ang(b.x,b.y,e.x,e.y)-b.a))<1.1){bd=d;q=e}}if(q)b.a+=wrap(ang(b.x,b.y,q.x,q.y)-b.a)*Math.min(1,dt*9)}
  if(b.bk===1&&b.t>.34){b.bk=2;b.t=0;b.set.clear()}if(b.bk===2){b.a=ang(b.x,b.y,H.x,H.y);if(dist(b.x,b.y,H.x,H.y)<18)return false}
  b.x+=Math.cos(b.a)*b.v*dt;b.y+=Math.sin(b.a)*b.v*KD*dt;if(R()<.6)part(b.x,b.y,17,0,0,rr(-6,20),.28,b.sh?VL:VI,.2,1.2);if(LV&&!DGN.at(LV,b.x,b.y)){if(b.bk===1){b.t=1;b.x-=Math.cos(b.a)*b.v*dt;b.y-=Math.sin(b.a)*b.v*KD*dt;return true}return b.bk===2}
  for(const p of EP)if(!p.dead&&dist(b.x,b.y,p.x,p.y)<13){cutShot(p);if(!b.kn)return false}
  {const q=!b.set&&COURT.body(b.x,b.y,20);if(q){stick({x:q.x,y:q.y,k:q.e.k,dead:1});return false}}
  for(const e of E){if(e.dead||e.sp>0||dist(b.x,b.y,e.x,e.y)>e.k.r+9)continue;if(b.set){if(b.set.has(e))continue;b.set.add(e);hurt(e,b.dm,b.a,b.kn?110:30,{pw:1.3,gs:b.sh});if(b.sh){if(mama())ill(e);return false}continue}hurt(e,8*sm('atk'),b.a,46);stick(e);return false}
  if(LV)for(const o of LV.br)if(!o.gone&&dist(b.x,b.y,o.x,o.y)<14){if(o.k!=='geo')breakIt(o,b.a,1);if(!b.kn)return false}
  return b.t<(b.bk===2?.9:b.kn?.5:.62)});
 live(BS,b=>{b.t+=dt;if(b.e&&!b.e.dead){b.x=b.e.x;b.y=b.e.y}if(b.t<b.D)return true;pop(b);return false});
 GH.forEach((g,i)=>{g.n=i;if(!g.gone)ghost(g,dt)});live(GH,g=>{if(g.gone)return false;if(g.L<=0){dust(pic(g),g.x,g.y,0,46,{to:g.gn?GG:VI,up:1.5});gone(g);if(lvl('last')&&H.st!=='dead'){const x=g.x,y=g.y,m=g.gn?2:1;later(rr(0,.3),()=>{burst(x,y,(g.gn?72:52)*wideK(),lastDm(lvl('last'))*deep()*sm('soul')*m,VS,{kb:110,stun:.2});fxs(2,x,y,0,60*m,60*m*KD,.36,VI,.8);wisp(x,y,3,VI);SND.play('kill')})}return false}return true});
 // the sickness itself
 for(const e of E){const q=e.il;if(q&&!e.dead){q.t-=dt;q.k-=dt;if(R()<dt*(e.k.big?9:4))part(e.x+rr(-8,8),e.y,rr(8,34),rr(-8,8),0,rr(10,34),.6,R()<.5?PX:[1.4,.45,.35],.25,1.4,-10);if(q.k<=0){q.k+=.5;hurt(e,sick(e),rr(0,TAU),0,{dot:1,gs:1})}if(q.t<=0&&!e.dead)e.il=null}
  if((e.cu>T||e.th>T)&&!e.dead){if(!e.k.big&&!(e.fz>0))e.sv0=e.sv0||e.sv,e.sv=e.sv0*.5;if(e.cu>T&&R()<dt*3)part(e.x+rr(-7,7),e.y,rr(10,34),0,0,rr(12,30),.6,VI,.15,1.2,-10)}else if(e.sv0){e.sv=e.sv0;e.sv0=0}}
 live(MS,q=>{q.t+=dt;q.tk-=dt;if(q.tk<=0){q.tk=q.k==='m'?.5:.3;for(const e of inR(q.x,q.y,q.r))if(q.k==='m'){if(!e.il||e.il.n<2)ill(e);else e.il.t=ILT}else hurt(e,6*sm('atk'),rr(0,TAU),0,{fl:1,dot:1})}return q.t<q.D});
 live(FK,q=>{q.t+=dt;if(R()<dt*20)part(q.x+rr(-9,9),q.y,rr(2,34),0,0,rr(20,50),.5,VL,.2,1.3,-20);if(q.t<q.D)return true;q.gone=1;const st=tier('white')>2?1.5:.3;wisp(q.x,q.y,6,VL);fxs(3,q.x,q.y-16,0,60,56,.22,VL,.9);burst(q.x,q.y,82*wideK(),36,VL,{kb:190,stun:st});if(st>1)for(const e of inR(q.x,q.y,82))if(e.k.big)e.fz=Math.max(e.fz,.6);SND.play('slam');shake(7);return false});
 live(DL,q=>{q.t+=dt;tug(q.x,q.y,116*wideK(),dt*1.15);if(q.t<q.D)return true;if(tier('doll')>2){burst(q.x,q.y,86*wideK(),56*sm('dash'),VS,{kb:170,stun:.4});SND.play('slam');shake(7);wisp(q.x,q.y,5,VI)}puff(q.x,q.y,8);for(let i=0;i<9;i++)part(q.x,q.y,rr(4,20),rr(-70,70),rr(-40,40),rr(40,120),.5,[.42,.32,.14],1,1.6);return false});
 live(TL,q=>{q.t+=dt;if(q.t<0)return true;q.r-=dt;if(q.r<=0||!q.g){q.r=1.2;const L=TL.filter(o=>o!==q&&o.g);let b=null,bs=0;for(const e of E){if(!sees(e)||e.k.big||L.some(o=>dist(o.g.x,o.g.y,e.x,e.y)<130))continue;let n=0;for(const o of E)if(!o.dead&&!o.k.big&&dist(o.x,o.y,e.x,e.y)<80)n++;if(n>bs){bs=n;b=e}}q.g=b?{x:b.x,y:b.y}:{x:H.x+30,y:H.y-14}}const d=dist(q.x,q.y,q.g.x,q.g.y);if(d>400)hop(q,H.x,H.y);if(d>6){const a=ang(q.x,q.y,q.g.x,q.g.y),v=Math.min(170,40+d*3);q.a=a;q.x+=Math.cos(a)*v*dt;q.y+=Math.sin(a)*v*KD*dt}const r=108*wideK();tug(q.x,q.y,r,dt*.85);if(tier('spindle')>2)for(const e of inR(q.x,q.y,r))e.lu=T+.4;return q.t<q.D});
 live(SR,q=>{const p=q.t;q.t+=dt;if(p<.30&&q.t>=.30){burst(q.x,q.y,48*wideK(),30*sm('atk'),STC,{kb:120,stun:.3,fl:1});fxs(3,q.x,q.y-10,0,52,60,.2,STC,1);SND.play('bolt');spray(q.x,q.y,7,STC);if(tier('seven')>2){if(MS.length>14)MS.shift();MS.push({k:'s',x:q.x,y:q.y,r:34*wideK(),t:0,D:3,tk:.2,sd:R()*50})}}return q.t<.42});
 if(rel('thread')&&GH.length&&H.st!=='dead')threads(dt);
 live(RF,q=>{const p=q.t;q.t+=dt;if(p<.30&&q.t>=.30){SND.play('tak');puff(q.x,q.y,1);let n=0;for(const e of inR(q.x,q.y,15))if(hurt(e,24*sm('dash'),rr(0,TAU),30,{pw:1.2,stun:e.k.big?0:tier('rods')>2?1.2:.15}))n++;if(n)SND.play('hit',1);smash(q.x,q.y,10)}return q.t<.95});
 live(FS,q=>(q.t+=dt)<.62);if(GO)flags(dt);if(RT)riteStep(dt);
 if(RD){const q=RD,v=520*dt;q.t+=dt;q.x+=Math.cos(q.a)*v;q.y+=Math.sin(q.a)*v*KD;let n=0;for(const e of E)if(!e.dead&&e.sp<=0&&!q.set.has(e)&&dist(q.x,q.y,e.x,e.y)<62*wideK()+e.k.r){q.set.add(e);if(hurt(e,72*sm('rage'),q.a+rr(-.5,.5),260,{pw:1.7,stun:.5}))n++;ill(e,2)}if(n){SND.play('hit',Math.min(n,6));shake(6,q.a)}smash(q.x,q.y,34);if(R()<dt*30)AF.push({f:SPR.gm_idle[dirOf(q.a)][(q.t*12|0)%4],x:q.x,y:q.y,z:4,t:.04,tn:14.2});for(let i=0;i<2;i++)part(q.x+rr(-14,14),q.y+rr(-6,6),rr(6,50),rr(-30,30),rr(-20,20),rr(10,50),.8,i?PX:[1.5,.5,.4],.25,1.6,20);if(q.t>1.25)RD=null}}

// ---- pictures
// 붉은 실: from her to the nearest eight of hers. Whoever stands in it is cut, four times a second
let thT=0;const tied=()=>GH.filter(g=>!g.gone&&g.st!=='up'&&g.st!=='b'&&dist(g.x,g.y,H.x,H.y)<280).sort((a,b)=>dist(a.x,a.y,H.x,H.y)-dist(b.x,b.y,H.x,H.y)).slice(0,8);
function threads(dt){if((thT-=dt)>0)return;thT=.25;const K=tier('thread'),L=tied(),S_=new Set;if(!L.length)return;for(const e of E){if(e.dead||e.sp>0||S_.has(e))continue;const g=L.find(g=>off_(e,H.x,H.y,g.x,g.y)<8+e.k.r*.7);if(!g)continue;hurt(e,(g.gn?11:6)*(K>1?1.6:1)*sm('soul'),ang(H.x,H.y,g.x,g.y)+Math.PI/2,0,{gs:1,fl:1,dot:1});if(K>2)e.th=T+.6;if(S.length<110)part(e.x,e.y,rr(12,22),rr(-60,60),rr(-36,36),rr(20,80),.3,[1.5,.2,.15],.5,1.3)}}
// 산가지: bone rods, a row of them along the way she threw
let RF=[];const rodRain=(x,y,a)=>{if(!rel('rods'))return;const n=tier('rods')>1?3:1;for(let r=0;r<n;r++)for(let i=0;i<12;i++){const u=(i-5.5)*21,v=(r-(n-1)/2)*38;RF.push({x:x+Math.cos(a)*u-Math.sin(a)*v,y:y+(Math.sin(a)*u+Math.cos(a)*v)*KD,t:-.12-i*.022-r*.14})}if(RF.length>90)RF.splice(0,RF.length-90)};
const pic=g=>{if(g.gn){const d=dirOf(g.a);if(g.st==='atk'||g.st==='r')return SPR[g.s>0||g.st==='r'?'gs_a1':'gs_a2'][d][g.st==='r'?2:g.t<.13?0:g.t<.20?1:g.t<.34?2:3];return SPR.gs_idle[d][(g.w|0)%4]}const o={...g,st:g.st==='atk'?'atk':'walk'};try{return efr(o)}catch(_){return SPR[g.k.w][dirOf(g.a)][0]}};
const wipe=()=>{W=[];GH=[];clear_();H.gd=sham()&&hasGod(SAVE.gd)?SAVE.gd:''};
// a new area: what lay on the ground stays behind, those that follow her come along
const clear_=()=>{RF=[];BJ=[];BS=[];RT=GO=RD=null;MS=[];FK=[];DL=[];TL=[];SR=[];FS=[];GV={k:'',t:0,D:0,a:0,on:0}},moved=()=>{W=[];clear_();for(const g of GH){g.st='walk';g.t=0;g.e=null;g.jz=0;const b=rr(0,TAU);hop(g,H.x+Math.cos(b)*46,H.y+Math.sin(b)*28)}};
// the god that stands behind her. More solid while he strikes, and when nothing is near he fades back
function drawGod(){const g=H.gd,c=g==='gen'?GG:GR,d=dirOf(GV.k?GV.a:H.a),rt=RT&&RT.g===g&&RT.t>.3;if(!g||H.st==='dead'||!SPR.gg_idle)return;
 if(g==='gen'&&rt){const u=T-(RT.v||-9),k=RT.n%2?'gg_a1':'gg_a2',i=u<.10?1:u<.26?2:u<.46?3:0,q=Math.min(1,(RT.t-.3)*2.5)*Math.min(1,(RT.D-RT.t)*2);GFX.spr(SPR[k][dirOf(RT.c||H.a)][i],RT.x,RT.y-2,10+Math.sin(T*2)*2,0,0,(1-q)*.9,0,999,2,13.36);GFX.light(RT.x,RT.y+30,70,260,.62*q,.34*q,.08*q);return}
 if(g==='mama'&&(rt||RD))return;
 const S=GV.k?SPR[GV.k][d]:SPR[g==='gen'?'gg_idle':'gm_idle'][d],i=GV.k?Math.min(S.length-1,GV.k==='gg_call'?(GV.t*9|0)%2:GV.t/GV.D*S.length|0):(T*(g==='gen'?3.4:4.2)|0)%4;G.gn=GV.k?1:Math.max(.0,(G.gn||0)-.02);
 const s=.10+.38*(G.gn||0),x=H.x-Math.cos(H.a)*(g==='gen'?5:9),y=H.y-(g==='gen'?9:15);GFX.spr(S[i],x,y,(g==='gen'?11:20)+(H.jz||0)*.7+Math.sin(T*2.3)*1.8,0,0,(1-GV.on)*.95,0,999,1,(g==='gen'?13:14)+s);GFX.light(H.x,H.y+16,46,120,c[0]*.17,c[1]*.17,c[2]*.17)}
function draw(vis){
 for(const q of MS)if(vis(q.x,q.y,q.r)){const k=Math.min(1,q.t*4)*Math.min(1,(q.D-q.t)*1.6);if(q.k==='m'){GFX.gfx(14,q.x,q.y,0,q.r*1.12,q.r*1.12*KD,0,q.sd,...PX,k);GFX.light(q.x,q.y+4,20,q.r*1.5,.18*k,.03*k,.05*k)}else{GFX.gfx(3,q.x,q.y,0,q.r,q.r*KD,0,0,.10*k,.20*k,.42*k,1);for(let i=0;i<4;i++){const u=(T*1.3+i*.25+q.sd)%1,b=q.sd+i*1.7;GFX.fx(0,q.x+Math.cos(b)*q.r*.5,q.y+Math.sin(b)*q.r*.3-u*20,0,1.2*(1-u)+.5,2.4*(1-u)+.6,0,0,STC[0]*k,STC[1]*k,STC[2]*k,.2)}}}
 if(RT){const q=Math.min(1,RT.t*3)*Math.min(1,(RT.D-RT.t)*1.6),c=RT.g==='gen'?[.70,.40,.13]:RT.g==='mama'?[.56,.09,.17]:VS;GFX.gfx(12,RT.x,RT.y,T*.22,RT.r*q,RT.r*KD*q,0,3,...c,1);GFX.gfx(3,RT.x,RT.y,0,RT.r*1.25,RT.r*KD*1.25,0,0,c[0]*.3*q,c[1]*.24*q,c[2]*.3*q,1);GFX.light(RT.x,RT.y+10,40,230,c[0]*.6*q,c[1]*.6*q,c[2]*.6*q);GFX.spr(SPR.p_otable,RT.x,RT.y-RT.r*KD+4,0,0,0,1-q);
  for(let i=0;i<5;i++){const a=-Math.PI/2+(i+.5)/5*TAU,x=RT.x+Math.cos(a)*RT.r,y=RT.y+Math.sin(a)*RT.r*KD;GFX.spr(SPR['p_oflag'+i+((T*7+i*1.3|0)%4)],x,y,0,0,0,1-q);const b=a+TAU/10,u=RT.x+Math.cos(b)*RT.r,v=RT.y+Math.sin(b)*RT.r*KD;if(i<4){GFX.spr(SPR['p_ocdl'+((T*9+i|0)%2)],u,v,0,0,0,1-q);if(i%2)GFX.light(u,v+5,18,64,.5*q,.26*q,.10*q)}}
  if(RT.g==='mama'&&RT.t>.4){const g=ride(RT);GFX.spr(SPR.gm_cast[dirOf(g.a)][(T*7|0)%4],g.x,g.y,6+Math.abs(Math.sin(T*7))*5,0,0,1-q,0,999,1,14.30);GFX.light(g.x,g.y+20,46,130,.72*q,.13*q,.16*q)}
  if(rel('mask'))for(let i=0;i<(tier('mask')>1?2:1);i++){const[x,y,a]=tiger(RT,i);GFX.spr(SPR.t_run[dirOf(a)][(T*13|0)%6],x,y,0,0,0,(1-q)*.9+.06,0,999,1.25,11);GFX.light(x,y+22,40,100,.24*q,.14*q,.5*q)}}
 else if(GO)for(let i=0;i<5;i++){const[x,y]=flag(GO.x,GO.y,GO.r,i);GFX.spr(SPR['p_oflag'+i+((T*7+i*1.3|0)%4)],x,y,0,0,0,cl(1-(GO.D-GO.t)*1.6,0,1))}
 for(const q of FS){const u=q.t,i=u<.12?0:u<.2?1:u<.36?2:3;GFX.spr(SPR.gs_a1[dirOf(q.a)][i],q.x,q.y,Math.max(0,(.2-u))*60,0,u<.1?.5:0,u<.1?.5-u*5:cl((u-.38)/.24,0,1),0,999,1,13.3);GFX.light(q.x,q.y+16,34,90,FLC[q.i][0]*.4,FLC[q.i][1]*.4,FLC[q.i][2]*.4)}
 if(RD){const q=RD,k=cl(q.t/1.25,0,1);GFX.spr(SPR.gm_cast[dirOf(q.a)][(q.t*12|0)%4],q.x,q.y,6+Math.abs(Math.sin(q.t*14))*7,0,0,k>.75?(k-.75)*4:0,0,999,1,14.45);GFX.light(q.x,q.y+20,46,150,.8,.15,.18)}
 for(const w of W)if(vis(w.x,w.y,30)){const q=Math.min(1,w.t*4)*Math.min(1,(w.L-w.t)*1.2),b=Math.sin(T*3.4+w.ph)*2.5;GFX.spr(SPR['p_hon'+((T*9+w.ph*3|0)%4)],w.x,w.y,9+b,0,0,1-q);GFX.gfx(3,w.x,w.y,0,17,10,0,0,.16*q,.07*q,.34*q,1)}for(let i=0;i<W.length&&i<30;i+=5)GFX.light(W[i].x,W[i].y+6,18,62,.26,.13,.55);
 for(const q of FK)GFX.spr(SPR.mu_dance[dirOf(q.a+q.t*4)][(q.t*8|0)%6],q.x,q.y,0,0,q.t>q.D-.3?(T*20|0)%2*.7:0,q.t<.2?1-q.t*5:.14,0,999,1,11);
 for(const q of DL){const u=Math.min(1,q.t*6);GFX.spr(SPR.p_doll,q.x+(q.D-q.t<.5?rr(-1.5,1.5):0),q.y,Math.sin(u*Math.PI)*10,Math.sin(q.t*5)*.07);GFX.gfx(2,q.x,q.y,0,116*wideK()*(1-(q.t*.9%1)),116*wideK()*(1-(q.t*.9%1))*KD,.2,0,...VS,.5);GFX.light(q.x,q.y+6,20,70,.3,.12,.4)}
 for(const q of TL)if(q.t>0){const k=Math.min(1,q.t*4)*Math.min(1,(q.D-q.t)*2);GFX.spr(SPR.tc_bite[dirOf(q.a)][(q.t*7|0)%4],q.x,q.y,6+Math.sin(T*2.6+q.ph)*2,0,0,1-k*.96,0,999,1,0);GFX.light(q.x+8,q.y+12,40,110,.6*k,.42*k,.12*k);GFX.gfx(2,q.x,q.y,0,108*wideK(),108*wideK()*KD,.45,0,.8,.6,.2,.35*k)}
 GH.forEach((g,i)=>{if(!vis(g.x,g.y,60)||g.st==='up'&&g.t<0)return;const f=pic(g),up=g.st==='up'?1-g.t/.42:0,out=g.L<.35?1-g.L/.35:Math.max(g.wl?.42:0,g.L<3&&(g.L*(g.L<1?10:5)|0)%2?.6:0); // it blinks for its last three seconds
  if(g.gn){GFX.spr(f,g.x,g.y,(g.jz||0)+up*26+3+Math.sin(T*3+g.ph)*1.6,0,g.fl*.35,Math.max(up*.9,out),0,999,1,13.48);if(i<8)GFX.light(g.x,g.y+14,30,84,.44,.25,.07);return}
  GFX.spr(f,g.x,g.y,(g.jz||0)-up*7+(g.st==='up'?0:1.5+Math.sin(T*4+g.ph)*1.5),0,g.fl*.35,Math.max(up,out)*1.0,0,999,inRite(g.x,g.y)?1.22:1,11);if(i%3===0&&i<18)GFX.light(g.x,g.y+12,22,64,.20,.11,.44)});
 for(const e of E)if(e.il&&!e.dead&&vis(e.x,e.y,40)){const n=e.k.big?e.il.n:1,q=Math.min(1,e.il.t*2);GFX.gfx(3,e.x,e.y,0,e.k.r+11,(e.k.r+11)*KD,0,0,.30*q,.03,.05,1);for(let i=0;i<2+n;i++){const b=T*2.2+i*TAU/(2+n)+e.ph,w=e.k.r*.8+3;GFX.fx(0,e.x+Math.cos(b)*w-1,e.y-(e.k.big?30:18)+Math.sin(b*1.3)*7,0,1.6,1.6,0,0,1.6*q,.36*q,.30*q,1)}}
 for(const q of SR)if(q.t>-.02){const u=cl(q.t/.30,0,1);if(u<1){const z=(1-u)*250,x=q.x+(1-u)*90;for(let i=0;i<3;i++)GFX.fx(5,x+i*9,q.y-z-i*24,Math.atan2(250,-90),30-i*7,3.4-i*.8,0,0,STC[0],STC[1],STC[2],1.1-i*.3);GFX.fx(3,x,q.y-z,0,20,20,0,0,...STC,.6);GFX.gfx(2,q.x,q.y,0,26,26*KD,.45,0,...STC,.8)}}
 for(const b of BJ){if(b.sh){GFX.fx(5,b.x,b.y-17,Math.atan2(Math.sin(b.a)*KD,Math.cos(b.a)),15,2.6,0,0,...VL,1.4);continue}if(b.kn){GFX.fx(5,b.x,b.y-16,Math.atan2(Math.sin(b.a)*KD,Math.cos(b.a)),20,3.4,0,0,1.9,1.7,2.3,1.5);continue}GFX.spr(SPR.p_bj0,b.x,b.y,17,b.ro);GFX.fx(3,b.x,b.y-16,0,11,11,0,0,...(mama()?GR:VI),.35)}
 for(const b of BS){const q=b.t/b.D;GFX.spr(SPR[q>.45?'p_bj1':'p_bj0'],b.x+b.ox,b.y+1,b.z,b.ro+Math.sin(T*30)*q*.25,q>.8?.7:0);if(q>.4)GFX.fx(3,b.x+b.ox,b.y-b.z*.8,0,8+q*14,8+q*14,0,0,...(mama()?GR:VL),(q-.4)*1.1)}
 if(rel('thread')&&H.st!=='dead')for(const g of tied()){const x=H.x+Math.cos(H.a)*7,y=H.y-20,u=g.x,v=g.y-15,mx=(x+u)/2,my=(y+v)/2+5;for(const[a,b,c,d]of[[x,y,mx,my],[mx,my,u,v]]){const l=Math.hypot(c-a,d-b)/2+1,w=Math.atan2(d-b,c-a);GFX.fx(5,(a+c)/2,(b+d)/2+1.4,w,l,1.3,0,0,.05,.01,.02,1);GFX.fx(5,(a+c)/2,(b+d)/2,w,l,1.5,0,0,1.35,.16,.12,1)}}
 for(const q of RF){if(q.t<0)continue;const u=cl(q.t/.30,0,1),z=(1-u)*230,k=q.t>.7?1-(q.t-.7)/.25:1;if(u<1)GFX.gfx(3,q.x,q.y,0,12*u,7*u,0,0,.03,.02,.03,1);if(k<1&&(q.t*40|0)%2)continue;GFX.fx(5,q.x+1,q.y-12-z,-Math.PI/2,14,2.5,0,0,.13,.06,.05,1);GFX.fx(5,q.x,q.y-12-z,-Math.PI/2,13,1.7,0,0,1.15,.95,.62,1);GFX.fx(5,q.x,q.y-23-z,-Math.PI/2,3,1.9,0,0,1.3,.2,.14,1.2)}
 // the stars lit on her bells
 if(H.s7&&H.st!=='dead')for(let i=0;i<H.s7;i++){const b=-Math.PI/2+(i-3)*.30;GFX.fx(0,H.x+Math.cos(b)*25-1,H.y-34+Math.sin(b)*17-(H.jz||0),0,1.5,1.5,0,0,1.2,1.6,2.3,1)}
 if(H.gd)drawGod();if(H.st!=='dead')GFX.light(H.x,H.y+10,34,90,.12,.05,.26)}
return{load,ready:()=>GFX.hasD,frame,act,move,step,draw,fell,takes,bait,struck,bear,mirror,wipe,moved,raise,rise,send,ring,ill,descend,rite,cap:capNow,count,get W(){return W},get GH(){return GH},get BJ(){return BJ},get BS(){return BS},get RT(){return RT},get MS(){return MS},get FK(){return FK},get DL(){return DL},get TL(){return TL},get SR(){return SR},get FS(){return FS},get GO(){return GO},get RD(){return RD},get GV(){return GV}}})();
function director(dt){G.time+=dt;G.spawn-=dt;const cap=CAPS[dens],want=Math.min(cap,14+G.time*(cap/38)+G.kills*.12);if(G.kills>=G.nextO&&!G.boss){G.nextO=G.kills+190;const a=rr(0,TAU);const x=cl(H.x+Math.cos(a)*130,90,WW-90),y=cl(H.y+Math.sin(a)*90,270,WH-70);spawn('o',x,y);SND.play('roar');shake(6);say('두억시니가 나타났다')}
 if(G.spawn<=0&&E.length<want){G.spawn=rr(.10,.32);const n=Math.min(want-E.length,2+R()*(3+dens*4)|0),id=R()<.4?'g':R()<.55?'b':'d';const a=rr(0,TAU),rad=Math.max(GFX.vw,GFX.vh)*rr(.42,.62)+20;let x=cl(H.x+Math.cos(a)*rad,40,WW-40),y=cl(H.y+Math.sin(a)*rad*.62,240,WH-40);if(dist(x,y,H.x,H.y)<90)return;for(let i=0;i<n;i++)spawn(R()<.75?id:'gbd'[R()*3|0],cl(x+rr(-62,62),36,WW-36),cl(y+rr(-40,40),236,WH-36))}}
const grid=new Map;let FF=null,ffT=0;
// an enemy lost behind walls follows FF, the map of steps to the hero.
// So does one that sees him past a corner it cannot get its shoulders through
const around=(e,t)=>{e.bt=0;e.blk=T+t;e.see=false;e.lt=.2};
function enemies(dt){grid.clear();for(const e of E){const k=(e.x/26|0)*211+(e.y/17|0);let c=grid.get(k);if(!c)grid.set(k,c=[]);c.push(e)}
 if(LV){ffT-=dt;if(ffT<=0){ffT=.3;FF=DGN.flow(LV,H.x,H.y,FF)}if(LV.rg)BEOM.step(dt);if(LV.pl>1)ART_[LV.pl].step(dt)}
 for(const e of E){const k=e.k,ox=e.lx===undefined?e.x:e.lx,oy=e.ly===undefined?e.y:e.ly;e.fl=Math.max(0,e.fl-dt*9);if(e.sp>0){e.sp-=dt*(k.big?.9:1.8);continue}
  if(e.air){if(e.air>T){e.lx=e.x;e.ly=e.y;continue}landed(e)} // in the hawk's claws
  if(e.ro>0)e.ro-=dt;if(e.dz>0)e.dz-=dt;e.jx=0;if(e.lz>0&&!(e.wz>T)){e.lv=(e.lv||0)-dt*560;e.lz+=e.lv*dt;if(e.lz<=0){e.lz=e.lv=0;puff(e.x,e.y,3)}}if(!e.rs&&!e.k.big&&e.hp<e.mx*.6&&cur('rush')){e.rs=1;e.sv*=1.7}e.hc-=dt;if(e.hs>0){e.hs-=dt;e.jx=1;continue}e.x+=e.vx*dt;e.y+=e.vy*dt;const fr=Math.exp(-dt*7);e.vx*=fr;e.vy*=fr;e.cool-=dt;e.bh-=dt;let d=dist(e.x,e.y,H.x,H.y),a=ang(e.x,e.y,H.x,H.y);
  // small foes take a companion when it is the nearer one; it cannot be hurt. The white tiger draws them from further off
  if(CT.length&&!k.big){if(e.st!=='atk'){let b=null,bd=1e9;for(const g of CT){const R0=g.tn>0?170:CST[g.k].tg;if(!R0||g.jz>0)continue;const q=dist(e.x,e.y,g.x,g.y);if(q<R0&&q<bd&&q<d+(g.k==='tw'?26:-14)){b=g;bd=q}}e.tg=b}if(e.tg){d=dist(e.x,e.y,e.tg.x,e.tg.y);a=ang(e.x,e.y,e.tg.x,e.tg.y)}}
  if((sham()||eosa())&&!k.big){if(e.st!=='atk'&&e.st!=='cast')e.tg=(sham()?SHAM:EOSA).bait(e,d);if(e.tg){if(e.tg.gone)e.tg=null;else{d=dist(e.x,e.y,e.tg.x,e.tg.y);a=ang(e.x,e.y,e.tg.x,e.tg.y)}}}
  if(LV){e.lt-=dt;if(e.lt<=0){e.lt=rr(.2,.4);e.see=!(e.blk>T)&&DGN.see(LV,e.x,e.y,H.x,H.y)}}
  if(e.fz>0){e.fz-=dt;if(R()<dt*4)part(e.x+rr(-7,7),e.y,rr(4,26),0,0,8,.5,[.7,1,1.2],.2,1,-10)}
  else if(e.mad>0&&e.st!=='hit')mad(e,dt);
  else if(e.st==='hit'){if(e.sl>0){e.sl-=dt;const k=1-Math.exp(-dt*11);e.x+=(e.sx-e.x)*k;e.y+=(e.sy-e.y)*k}if(e.mad>0)calm(e,dt);e.t-=dt;if(e.t<=0)e.st='walk'}
  else if(e.k.ai){foe=e;e.k.ai(e,dt,d,a);foe=null}
  else if(e.k.nm)named(e,dt,d,a);
  else if(e.id==='z')abbot(e,dt,d,a);
  else if(e.st==='atk'){foe=e;strikeBack(e,dt,d,a);foe=null}
  else walk(e,dt,d,a);
  const gx=e.x/26|0,gy=e.y/17|0;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const c=grid.get((gx+i)*211+gy+j);if(c)for(const o of c){if(o===e||e.gm===o||o.gm===e)continue;const dx=e.x-o.x,dy=(e.y-o.y)/KD,q=dx*dx+dy*dy,m=e.k.r+o.k.r+3;if(q<m*m&&q>.01){const l=Math.sqrt(q),f=(m-l)/l*.36*(o.k.m/(o.k.m+e.k.m));e.x+=dx*f;e.y+=dy*f*KD}}}
  // the hero's body holds them off, gently: one that lands on him or runs through him is nudged, never flung
  const up=e.k.big&&e.gx!==undefined&&e.jz>6,m=e.k.r+14,d1=dist(e.x,e.y,H.x,H.y);if(!up&&d1<m&&d1>.01&&H.st!=='dash'&&H.st!=='roll'){const f=Math.min((m-d1)*.6,240*dt)/d1;e.x+=(e.x-H.x)*f;e.y+=(e.y-H.y)*f}
  if(!up)collide(e,e.k.r*.8);if(LV){if(e.k.big&&!(e.jz>8))smash(e.x,e.y,e.k.r+4,0,9,e.k.bs);if(!up)DGN.slide(LV,e,ox,oy,Math.min(10,e.k.r*.7));e.md=Math.hypot(e.x-ox,(e.y-oy)/KD);e.lx=e.x;e.ly=e.y;if(e.rm&&e.rm.shut&&!e.rm.done&&!e.run&&!DGN.inside(e.rm,e.x,e.y,-8)){if((e.out=(e.out||0)+dt)>2.5){const p=DGN.spot(LV,e.rm,H.x,H.y,90);e.x=e.lx=p[0];e.y=e.ly=p[1];e.sp=.6;e.out=e.jz=0;e.gx=undefined;if(e.st==='cast')e.st='walk'}}else e.out=0;
   if(e.see&&e.st==='walk'&&d>k.reach+30&&!(e.fz>0||e.mad>0)&&e.md<k.sp*e.sv*dt*.2){if((e.bt=(e.bt||0)+dt)>.7)around(e,1.5)}else e.bt=0}else{e.x=cl(e.x,24,WW-24);e.y=cl(e.y,226,WH-22)}}
 let n=0;for(const e of E)if(!e.dead)E[n++]=e;E.length=n}
// ---- 암행어사. He goes in rags so that nobody knows him. When he holds up the brass 마패, the dead of the post stations ride again.
const eosa=()=>SAVE.hero==='amh',MO=[.58,.84,1.42],MD=[.24,.40,.95],BR=[1.5,1.02,.36],RO=[1.5,.26,.16];
// which colours are added to the palettes while each of them is out
const vioOf=()=>sham()?1:eosa()?2:0;
const EB={atk:['방망이','M5 27L17 13M14 10l8-8 8 8-8 8zM20 8l4 4'],dash:['역마','M4 25c0-7 3-9 8-9h7l3-9 5 5-1 6-3 1v6M10 24v5M22 24v5'],spin:['포박','M16 4a9 6 0 1 0 .1 0M16 10a9 6 0 1 0 .1 0M8 20l-4 8M24 20l4 8'],pull:['역졸','M9 12a4 4 0 1 0 .1 0M23 12a4 4 0 1 0 .1 0M16 5a4 4 0 1 0 .1 0M3 29c0-8 12-8 12 0M17 29c0-8 12-8 12 0'],roll:['잠행','M3 13h26M10 13c0-9 12-9 12 0M8 19c4 4 12 4 16 0M12 28l2-4M20 28l-2-4'],rage:['출두야','M7 28V6l18 5-18 6M3 28h12M20 22l3 3 6-7'],soul:['마패','M16 9a10 10 0 1 0 .1 0M16 3v5M11 21c1-4 3-5 6-5l2-3 2 2-1 7M12 20v4M19 20v4']};
const EOSA=(()=>{
// YJ those who came, HR horses that run through and are gone, RP foes tied together, BW foes sent flying, DC robes left standing, SE the seal, CG collars of wood coming down, LT letters on their way, CH 출두, MP the 마패 held up, LS where he was last seen
let YJ=[],HR=[],RP=[],BW=[],DC=[],SE=[],CG=[],LT=[],CH=null,MP=null,LS=null,wait=null;
const CD={roll:.95,dash:3.2,spin:5.5,pull:1.6},PI_2=Math.PI/2;
// how fast each of them goes and how many blows he stands. ti is the tiger that stays behind
const YK={yj:{sp:176,hp:6},rd:{sp:330,hp:9},hr:{sp:112,hp:16},sr:{sp:138,hp:24},se:{sp:250,hp:20},sn:{sp:196,hp:20},ti:{sp:300,hp:40}},cost=k=>CREW[k]?CREW[k].c:0,capH=()=>5+(has('soul',6)?1:0);
const load=()=>wait=wait||(async()=>{await WEAR.script('art-eosa.js');await GFX.sheetG(ARTE);const S=ARTE.s;for(const k in S){if(k.startsWith('p_'))S[k].b=5;else for(const d of S[k])for(const f of d)f.b=5;SPR[k]=S[k]}ARTE.spr=ARTE.nrm=''})().catch(e=>{wait=null;throw e});
// who comes for n horses: the dearest he has chosen, as far as the horses reach, and 포졸 for the rest
const plan=n=>{const L=[];for(const k of Object.keys(CREW).reverse())if(k!=='yj')for(let i=0;i<((SAVE.mx||{})[k]||0);i++)if(hasCrew(k)&&cost(k)<=n){L.push(k);n-=cost(k)}while(n-->0)L.push('yj');return L};
const inR=(x,y,r)=>E.filter(e=>!e.dead&&e.sp<=0&&!(e.hid&&e.k.nm)&&dist(x,y,e.x,e.y)<r+e.k.r);
const tied=e=>e.rp_&&!e.rp_.off;
// one blow, his own or that of one of his men. Whoever is on the same rope feels half of it, twice at most for one swing
const bat=(e,dm,a,kb,o={})=>{const r=tied(e)?e.rp_:null;if(!hurt(e,dm,a,r?0:kb,o))return false;if(r&&!o.rp){if(r.tt!==T){r.tt=T;r.c=0}let n=0;const w=tier('knot')>2?1:.5;if(++r.c<3)for(const q of r.L)if(q!==e&&!q.dead){const h=q.hp;if(hurt(q,dm*w,rr(0,TAU),0,{fl:1,rp:1,gs:1,nn:1,fin:o.fin}))n+=h-Math.max(0,q.hp)}if(n>0&&OPT.dmg){r.sum=(r.sum||0)+n;r.st=.07}}return true};
const toss=(e,h,dm=0)=>{if(!e.k.big&&!e.dead&&!tied(e)){e.tj_={t:0,D:.46,h,dm};e.st='hit';e.t=Math.max(e.t,.62)}};
const grit=(x,y,n,v=1)=>{for(let i=0;i<n;i++){const b=rr(0,TAU);part(x,y,2,Math.cos(b)*rr(60,190)*v,Math.sin(b)*rr(36,110)*v,rr(50,170),rr(.35,.7),[.20,.18,.19],1,rr(1,2.4))}};
let st_=-9,sn_=0;const star_=(x,y,z=18)=>{if(T-st_>.12){st_=T;sn_=0}if(++sn_>4)return;const k=sn_<2?1:.72;fxs(3,x,y-z,0,17*k,16*k,.09,[1.6,1.4,.9],.8);for(let i=0;i<4;i++)fxs(5,x,y-z,i*PI_2+.4,19*k,2.2,.12,[2.2,1.8,1],1)};
// marked: for a while every blow, whoever strikes it, hurts this one 1.4 times as much
const mark_=(e,t)=>{e.br_=Math.max(e.br_||0,T+t)};
const men=R0=>{let n=0;for(const g of YJ)if(g.st!=='in'&&dist(g.x,g.y,H.x,H.y)<R0)n++;return n};
// 만인의 도포: the more of them stand by him, the less he feels
const shield=()=>{const q=tier('names');return q?1-Math.min(q>1?.36:.24,(q>1?.06:.04)*men(230)):1},lead=()=>{const l=lvl('lead');return l?1+[0,.04,.07,.10][l]*Math.min(8,men(260)):1};

// ---- how he looks
const F=(k,d,i)=>{const L=SPR['am_'+k][d];return L[Math.min(L.length-1,i)]},BT=[0,[.05,.05,.055,.15],[.05,.05,.055,.15],[.07,.12,.05,.11,.08]];
const frame=(d,s)=>{if(s==='bat'){let t=H.t,i=0;const L=BT[H.combo];while(i<L.length-1&&t>L[i])t-=L[i++];return F('a'+H.combo,d,i)}
 if(s==='slip')return F('slip',d,H.t<.06?0:H.t<.26?1:2);if(s==='ride')return F('ride',d,(H.t*17|0)%6);if(s==='rope')return F('rope',d,H.t<.12?0:H.t<.26?1:2);
 if(s==='cast'||s==='chul')return F('cast',d,H.t<.08?0:1+((H.t*7|0)&1));if(s==='dead')return F('die',d,Math.min(3,H.t/.16|0));return H.mv?F('run',d,(H.run*.8|0)%6):F('idle',d,(T*5|0)%4)};
// what he sits on: a white horse of the post, or with 범 안장 a tiger
const tig=()=>ST.u.has('saddle'),steed=d=>SPR[tig()?'t_run':'hs_run'][d][(H.t*17|0)%6];

// ---- what the buttons do
const rideD=()=>tig()?.84:.62;
function act(){const c=H.cd,w=inp.want,mv=Math.hypot(inp.x,inp.y)>.2;if(H.st==='dead')return;const can=H.st==='free'||H.st==='bat'&&H.did;
 if(w.rage&&H.soul>=100&&H.rage<=0){inp.want={};chul();return}
 if(w.roll&&c.roll<=0&&H.st!=='slip'&&H.st!=='ride'){tally('roll');start('slip',mv?Math.atan2(inp.y/KD,inp.x):H.a);c.roll=CD.roll*ST.cd*rollK();H.inv=.46;H.tr=0;SND.play('cloth');SND.play('roll');buzz(12);w.roll=0;slip();return}
 if(w.dash&&c.dash<=dashFree()&&can){start('ride',aim());c.dash+=CD.dash*ST.cd;H.inv=Math.max(H.inv,rideD()+.18);H.set=new Set;H.tr=0;H.ox=H.x;H.oy=H.y;SND.play('dash');SND.play(tig()?'growl':'snort');shake(6,H.a);punch(.03,1.6,.5);buzz(25);w.dash=0;mist(H.x,H.y,18);const q=tier('shoe');if(q)for(const s of q>1?[-1,1,-2,2]:[-1,1])HR.push({k:'hs_run',fo:1,sd:s*33,bk:Math.abs(s)*13,x:H.x,y:H.y,a:H.a,t:0,D:rideD()+.34,v:600,w:rr(0,6),set:new Set,dm:22*sm('dash'),stun:q>2?1:0});return}
 if(w.spin&&c.spin<=0&&can){start('rope',haim());c.spin=CD.spin*ST.cd;w.spin=0;SND.play('whirl');buzz([15,30,40]);return}
 if(w.pull&&c.pull<=0&&can){w.pull=0;c.pull=CD.pull;if((H.ma|0)<1){say('부를 말이 없다','요괴를 잡으면 말이 돌아온다');SND.play('dull');return}tally('pull');start('cast');SND.play('pull');buzz([15,40,30]);return}
 if(inp.atk&&H.st==='free'){H.combo=H.ct>0?H.combo%3+1:1;start('bat',aim())}}
function move(dt){const s=H.st,m=Math.hypot(inp.x,inp.y);
 if(s==='bat'){const c=H.combo,L=BT[c],D=L.reduce((a,b)=>a+b),k=(H.rage>0?1.32:1.04)*(1+.13*lvl('quick'))*(has('atk',6)?1.2:1);H.t+=dt*(k-1);const at=c===3?.20:.105;
  if(H.t<at+.03){const e=near(30,H.a,1);if(!e){const v=c===3?210:120;H.x+=Math.cos(H.a)*v*dt;H.y+=Math.sin(H.a)*v*KD*dt}}H.jz=c===3?Math.sin(cl((H.t-.05)/.16,0,1)*Math.PI)*20:0;
  if(!H.did&&H.t>=at){H.jz=0;c===3?slam():blow()}if(H.t>=D*(inp.atk?.90:1)){H.st='free';H.jz=0;H.ct=.45;act()}return c===3?14:30}
 if(s==='slip'){const v=560*(1-Math.pow(H.t/.44,2));if(v>0){H.x+=Math.cos(H.a)*v*dt;H.y+=Math.sin(H.a)*v*KD*dt*1.1}H.tr-=dt;if(H.tr<=0){H.tr=.04;AF.push({f:frame(dirOf(H.a),s),x:H.x,y:H.y,z:0,t:.05,tn:15.05});mist(H.x,H.y,2)}if(H.t>.38){H.st='free';if(has('roll',3))H.em=2}return 0}
 if(s==='ride'){const ti=tig();if(H.t<rideD()){if(m>.15)H.a+=cl(wrap(Math.atan2(inp.y/KD,inp.x)-H.a),-3*dt,3*dt);const v=ti?660:600;H.jz=ti?-TZ:0;H.x+=Math.cos(H.a)*v*dt;H.y+=Math.sin(H.a)*v*KD*dt;const d=dirOf(H.a);if(gallop(H,dt,steed(d),2))AF.push({f:frame(d,s),x:H.x,y:H.y,z:ti?-TZ:0,t:.07,tn:15.02});const n=trample(H.x,H.y,H.a,(ti?38:25)*sm('dash'),H.set,40*wideK(),0,ti,1);if(n)stop(.02);smash(H.x,H.y,26)}
  else unride(ti);return 0}
 if(s==='rope'){if(!H.did&&H.t>=.14){H.did=1;lasso()}if(H.t>.44)H.st='free';return 26}
 if(s==='cast'){if(!H.did&&H.t>=.16){H.did=1;call()}if(H.t>.40)H.st='free';return 46}
 if(s==='chul'){if(H.t>.95)H.st='free';return 0}
 return null}
const TZ=6; // a tiger's back is that much lower than a horse's
// he is down, and what carried him runs on by itself
function unride(ti){const a=H.a,o=[H.ox,H.oy],q=tier('saddle');if(q>2){YJ=YJ.filter(g=>g.k!=='ti');come('ti',0,1,{x:H.x,y:H.y,a,L:5,xt:1,st:'go'})}else for(const s of has('dash',6)?[0,-1,1]:[0])HR.push({k:ti?'t_run':'hs_run',x:H.x-Math.sin(a)*s*32,y:H.y+Math.cos(a)*s*32*KD,a,t:0,D:.75,v:640,w:s,set:s?new Set:H.set,dm:(ti?27:18)*sm('dash'),ti});
 if(q>1){SND.play('roar');for(let i=0;i<3;i++)later(i*.07,()=>fxs(2,H.x,H.y,0,90+i*40,(90+i*40)*KD,.42,i&1?MO:BR,.9));shake(9);for(const e of inR(H.x,H.y,180)){if(e.k.big)e.fz=Math.max(e.fz,1.5);else{e.st='hit';e.t=Math.max(e.t,1.5)}}}
 // 그림자 말: the same road once more, without him
 for(let i=0;i<lvl('shade');i++)later(.24+i*.2,()=>{SND.play('dash');HR.push({k:'hs_run',x:o[0],y:o[1],a,t:0,D:rideD()+.12,v:640,w:i*2,set:new Set,dm:25*sm('dash'),tn:15.12})});
 H.st='free';H.jz=0;H.ct=.45;H.combo=2;mist(H.x,H.y,8);H.inv=Math.max(H.inv,.15)}
const mist=(x,y,n)=>{for(let i=0;i<n;i++){const b=rr(0,TAU);part(x+rr(-10,10),y+rr(-5,5),rr(0,6),Math.cos(b)*rr(14,70),Math.sin(b)*rr(8,40),rr(8,50),rr(.4,.8),R()<.6?MO:MD,.2,rr(1.3,2.4),-10)}};
const gallop=(q,dt,f,n)=>{q.tr=(q.tr||0)-dt;if(q.tr>0)return false;q.tr=.05;AF.push({f,x:q.x,y:q.y,z:0,t:.07,tn:q.tn||15.02});for(let i=0;i<n;i++)part(q.x+rr(-9,9),q.y+rr(-3,4),1,-Math.cos(q.a)*rr(20,90),-Math.sin(q.a)*rr(12,50),rr(20,70),rr(.3,.55),i?MD:[.22,.20,.22],i?.3:1,rr(1.4,2.6));return true};
// hooves: whoever is in the way is thrown to one side. A tiger bites as it passes
function trample(x,y,a,dm,set,r,stun=0,ti=0,fin=0){let n=0;for(const e of E)if(!e.dead&&e.sp<=0&&!set.has(e)&&dist(x,y,e.x,e.y)<r+e.k.r){set.add(e);const s=wrap(ang(x,y,e.x,e.y)-a)>0?1:-1;if(bat(e,dm*(e.k.big?1.3:1),a+s*.8,430,{pw:1.6,stun:.45+stun,thru:1,fin})){n++;toss(e,rr(14,30));if(stun){if(e.k.big)e.fz=Math.max(e.fz,.6);else e.t=Math.max(e.t,1)}if(ti&&n<5)claw(e.x,e.y,a+rr(-.4,.4),28,CY)}}if(n)SND.play('hit',Math.min(n,6));return n}

// ---- 육모방망이: it does not cut, it sends them flying, and whoever they fly into goes down too
// struck out of hiding: twice as hard, or three times. Then he is seen, unless 도깨비감투 takes him back
const hiddenK=()=>H.hd>T?tier('cap')>1?3:2:1,seen=k0=>{if(!(H.hd>T))return;H.hd=0;if(G.kills>k0)tally('hid',G.kills-k0);if(tier('cap')>2&&G.kills>k0&&!(H.rh_>T)){H.rh_=T+3;H.hd=T+4;mist(H.x,H.y,10);SND.play('cloth')}};
const ruled=e=>{if(ST.u.has('ruler'))e.ru_=(e.ru_||0)+1},rule=e=>{const q=tier('ruler');return q&&e.ru_?1+Math.min(q>2?2:1,(q>1?.08:.04)*e.ru_):1};
function blow(){const c=H.combo,a=H.a,w=wideK(),r=76*w,hk=hiddenK(),k0=G.kills,dm=25*sm('atk')*hk*lead();H.did=1;noise_(H.x,H.y);slash(a,r,2.3,c===1?1:-1,H.rage>0?BR:MO,.22,.74,.7);SND.play('swing',c-1);let n=0;spk=0;for(const e of inR(H.x,H.y,r)){const d=dist(H.x,H.y,e.x,e.y),b=ang(H.x,H.y,e.x,e.y);if(d>e.k.r+12&&Math.abs(wrap(b-a))>1.3)continue;const q=Math.atan2(Math.sin(b)+Math.sin(a)*1.4,Math.cos(b)+Math.cos(a)*1.4);if(!bat(e,dm,q,640,{pw:1.7,stun:.22,fin:1}))continue;n++;ruled(e);star_(e.x,e.y);if(!e.k.big&&!tied(e)&&BW.length<40){BW.push({x:e.x,y:e.y,vx:Math.cos(q)*560,vy:Math.sin(q)*560*KD,t:0,D:.30,set:new Set([e]),g:tier('bone')>2?5:2,dm:18*sm('atk')*lead()});if(!e.dead)e.tj_={t:0,D:.30,h:9}}}
 n+=COURT.reap(H.x,H.y,r);smash(H.x,H.y,r,a,2.3);COURT.snip(H.x,H.y,r*.85);for(const p of EP)if(!p.dead&&dist(H.x,H.y,p.x,p.y)<r+10&&Math.abs(wrap(ang(H.x,H.y,p.x,p.y)-a))<1.5)cutShot(p);if(n){seen(k0);SND.play('hit',Math.min(n,8));SND.play('thud');stop(.05+Math.min(n,8)*.005);shake(4+Math.min(n,8)*.4,a);punch(.02,1)}}
// the third comes down on the ground, and the ground answers
function slam(){const x=H.x+Math.cos(H.a)*36,y=H.y+Math.sin(H.a)*36*KD,r=(has('atk',3)?122:100)*wideK(),k0=G.kills,m=hiddenK()*lead()*sm('atk');H.did=1;noise_(x,y);slamFx(x,y,r*.7);fxs(2,x,y,0,r,r*KD,.42,H.rage>0?BR:MO,.95);later(.06,()=>fxs(2,x,y,0,r*1.18,r*1.18*KD,.40,MD,.7));grit(x,y,16);let n=0;spk=0;for(const e of inR(x,y,r)){const d=dist(x,y,e.x,e.y);if(bat(e,(d<44?58:38)*m,ang(x,y,e.x,e.y),230,{pw:1.6,stun:.5,fin:1,thru:1})){n++;ruled(e);toss(e,rr(20,38)*(1.2-d/r*.6))}}n+=COURT.reap(x,y,r);COURT.snip(x,y,r*.8);smash(x,y,r*.9);for(const p of EP)if(!p.dead&&dist(x,y,p.x,p.y)<r)cutShot(p);if(n){seen(k0);SND.play('hit',Math.min(n,8));stop(.07,n>4);punch(.055,2.2,n>5?.4:0);buzz(18)}
 for(let i=0;i<5;i++){const b=H.a+(i-2)*.62+rr(-.1,.1);for(let j=1;j<4;j++)splat(x+Math.cos(b)*j*r*.24,y+Math.sin(b)*j*r*.24*KD,rr(3,7)*(1.3-j*.2),2)}
 gust(H.a,46,MO);
 const q=tier('jujube');if(q)thunder(x,y,q>1?6:3,q>2)}
// 벽조목: the wood was struck by lightning once, and has not forgotten how it goes
function thunder(x,y,n,on){const L=inR(x,y,200).filter(e=>e.see||!LV).sort((a,b)=>dist(x,y,a.x,a.y)-dist(x,y,b.x,b.y)),s=new Set;for(let i=0;i<L.length&&s.size<n;i++)s.add(L[i]);if(!s.size)return;SND.play('bolt');[...s].forEach((e,i)=>later(.05+i*.035,()=>{const ex=e.x,ey=e.y;let u=ex,v=ey-8;for(let j=0;j<6;j++){const p=u+rr(-12,12),q=v-24;fxs(5,(u+p)/2,(v+q)/2,Math.atan2(v-q,p-u),15,3.2,.15,[1.7,2,2.4],1);u=p;v=q}fxs(3,ex,ey-10,0,44,40,.14,[.8,1,1.4],1);const D=30*sm('atk');for(const o of inR(ex,ey,22))bat(o,D,rr(0,TAU),50,{stun:.25,gs:1});if(on){const w=E.filter(o=>!o.dead&&o.sp<=0&&!s.has(o)&&(o.see||!LV)&&dist(ex,ey,o.x,o.y)<130)[0];if(w){s.add(w);later(.06,()=>{zig(ex,ey-14,w.x,w.y-14,3,5);if(!w.dead)bat(w,D*.8,rr(0,TAU),40,{stun:.25,gs:1})})}}}))}
// 범뼈: where one meets another it bursts. Six times for one swing at most
let bo_=-9,bn_=0;const boneBoom=(x,y)=>{if(T-bo_>.35){bo_=T;bn_=0}if(++bn_>6)return;const r=44*(tier('bone')>1?1.5:1)*wideK();fxs(2,x,y,0,r,r*KD,.28,BR,.9);fxs(3,x,y-12,0,r*.7,r*.6,.14,[1.4,1,.5],.8);SND.play('bone');grit(x,y,5,.8);for(const e of inR(x,y,r))bat(e,13*sm('atk'),ang(x,y,e.x,e.y),150,{fl:1,stun:.2,gs:1})};
// ---- 잠행: a robe is left standing, and he is somewhere else. Until he strikes or two seconds pass, nobody is sure where
const robe=(x,y)=>DC.push({x,y,a:H.a,t:0,D:1.7,gk:1,fk:1,fl:0}),slip=()=>{mist(H.x,H.y,8);H.hd=T+(ST.u.has('cap')?4:1.7);LS={x:H.x,y:H.y,gk:1,fk:1};if((H.dk||0)>T)return;H.dk=T+4;const L=[[0,0]];if(ST.u.has('rags')){const b=H.a+PI_2;L.push([Math.cos(b)*62,Math.sin(b)*62*KD],[-Math.cos(b)*62,-Math.sin(b)*62*KD])}for(const[u,v]of L){let x=H.x+u,y=H.y+v;if(LV&&!DGN.at(LV,x,y))[x,y]=DGN.nearest(LV,x,y);robe(x,y);if(u)mist(x,y,6)}};
// whom a foe turns on instead of him
const bait=(e,d)=>{let c=null,cd=210;for(const q of DC)if(!q.gone&&q.t<q.D){const u=dist(e.x,e.y,q.x,q.y);if(u<cd){cd=u;c=q}}if(c)return c;let b=null,bd=84;for(const g of YJ){if(g.st==='in'||g.gone||g.st==='van')continue;const q=dist(e.x,e.y,g.x,g.y);if(q<bd&&(q<d-8||H.hd>T)){bd=q;b=g}}return b||(H.hd>T&&LS&&d>40?LS:null)};
const struck=(g,a)=>{if(g.fl>.4)return;g.fl=1;for(let i=0;i<4;i++)part(g.x,g.y,18,Math.cos(a)*rr(30,120),Math.sin(a)*rr(20,70),rr(20,80),.4,MO,.3,1.3);if(g.fk){if(g!==LS&&tier('rags')>1&&foe&&!foe.dead){const e=foe;fxs(5,(g.x+e.x)/2,(g.y+e.y)/2-16,Math.atan2(e.y-g.y,e.x-g.x),24,3,.14,MO,1);later(0,()=>{if(!e.dead&&hurt(e,30*deep(),ang(g.x,g.y,e.x,e.y),160,{gs:1,stun:.3}))SND.play('hit',1)})}return}g.hp--;if(g.hp<=0)g.L=Math.min(g.L,.3)};
// ---- 포박: one red rope round as many as it will hold. Strike one of them and all of them are struck
const roped=(r,e)=>{e.rp_=r;e.tj_=null;e.jz=0;const i=r.n_++,q=i*2.39996+r.ph,R0=r.n0<2?0:Math.min(34,9+Math.sqrt(i+.5)*9);e.rx_=Math.cos(q)*R0;e.ry_=Math.sin(q)*R0*KD};
function lasso(){const a=H.a,L=[];SND.play('whip');shake(4,a);const x0=H.x+Math.cos(a)*72,y0=H.y+Math.sin(a)*72*KD,[x,y]=LV&&!DGN.at(LV,x0,y0)?DGN.nearest(LV,x0,y0):[x0,y0];for(const e of E){if(e.dead||e.sp>0||e.hid&&e.k.nm||LV&&!e.see)continue;const d=dist(H.x,H.y,e.x,e.y),q=Math.abs(wrap(ang(H.x,H.y,e.x,e.y)-a));if(d<250*wideK()&&(q<.85||d<64))L.push([d,e])}if(!L.length){H.cd.spin=Math.min(H.cd.spin,.7);return}L.sort((p,q)=>p[0]-q[0]);const S_=L.filter(q=>!q[1].k.big&&!tied(q[1])).slice(0,has('spin',3)?12:8).map(q=>q[1]),B=L.map(q=>q[1]).filter(e=>e.k.big),cg=tier('cangue');
 for(const e of B){e.fz=Math.max(e.fz,.9);bat(e,14*sm('spin'),a,0,{});line(H.x,H.y-22,e.x,e.y-20,.45);if(cg>2)collar(e.x,e.y,e)}if(!S_.length)return;const r={L:S_,t:0,D:2.6+.1*ST.sk.spin,x,y,ph:rr(0,TAU),n_:0,n0:S_.length,kn:0};RP.push(r);S_.forEach((e,i)=>{line(H.x,H.y-22,e.x,e.y-14,.22);roped(r,e);hurt(e,10*sm('spin'),a,0,{stun:.3,rp:1})});SND.play('hit',Math.min(S_.length,6));punch(.04,1.6,.3);later(.22,()=>{if(r.off)return;SND.play('thread');fxs(2,r.x,r.y,0,56,56*KD,.3,RO,.9);shake(6);grit(r.x,r.y,8)});tally('tie',S_.length);if(cg){later(.12,()=>collar(r.x,r.y,null,r));if(cg>1)later(1.0,()=>{if(!r.off)collar(r.x,r.y,null,r)})}}
const line=(x,y,u,v,D)=>fxs(5,(x+u)/2,(y+v)/2,Math.atan2(v-y,u-x),Math.hypot(u-x,v-y)/2,2.2,D,RO,1);
// 큰칼: the plank that went round the neck of the condemned comes down on them flat
const collar=(x,y,e,r)=>{CG.push({x,y,e,r,t:0});SND.play('whirl')},collarStep=(q,dt)=>{const p=q.t;q.t+=dt;if(q.e&&!q.e.dead){q.x=q.e.x;q.y=q.e.y+4}else if(q.r&&!q.r.off&&q.t<.34){q.x=q.r.x;q.y=q.r.y}if(p<.34&&q.t>=.34){const R0=66*wideK();slamFx(q.x,q.y,R0);SND.play('crack');fxs(2,q.x,q.y,0,R0,R0*KD,.4,RO,.9);grit(q.x,q.y,12);for(const e of inR(q.x,q.y,R0)){const own=q.e===e||tied(e);if(own)mark_(e,q.e?1.5:Math.max(.3,q.r?q.r.D-q.r.t:.5));bat(e,(own?48:30)*sm('spin'),ang(q.x,q.y,e.x,e.y),own?0:160,{pw:1.7,stun:.5,gs:1,rp:q.r?1:0,fin:1});if(q.e===e&&!e.dead)e.fz=Math.max(e.fz,1.5)}smash(q.x,q.y,R0)}return q.t<1.05};
// the rope comes loose
const loose_=r=>{r.off=1;for(const e of r.L){e.rp_=null;e.t=Math.min(e.t,.25)}const l=lvl('toll');if(l){SND.play('bell');for(let i=0;i<3;i++)later(i*.09,()=>fxs(2,r.x,r.y,0,110+i*22,(110+i*22)*KD,.55,[1.3,.9,.3],.7));burst(r.x,r.y,135,tollDm(),[1.3,.9,.3],{kb:200,stun:.4})}
 if(has('spin',6)&&r.L.length){SND.play('slam');shake(8);fxs(2,r.x,r.y,0,84,84*KD,.42,RO,.95);grit(r.x,r.y,14);r.L.forEach((e,i)=>{if(e.dead)return;const b=i/r.L.length*TAU+r.ph;if(hurt(e,46*sm('spin'),b,420,{pw:1.8,stun:.7,gs:1,fin:1})){star_(e.x,e.y);toss(e,rr(24,40))}})}};
// ---- 역졸 부르기
function call(){const n=H.ma|0,L=plan(n),sp=tier('sprig');H.ma-=n;tally('crew',L.length);MP={t:0,D:1.05};SND.play('gong');SND.play('drum');shake(7);punch(.05,2,.4);for(let i=0;i<3;i++)later(i*.09,()=>fxs(2,H.x,H.y,0,60+i*44,(60+i*44)*KD,.55,i?MD:MO,.9,[0,0,0,0],{g:1}));
 {const hd=has('pull',3);for(const e of inR(H.x,H.y,132)){bat(e,(8+4*n)*sm('pull'),ang(H.x,H.y,e.x,e.y),260,{stun:hd?1.2:.35,gs:1,pw:1.3});if(hd&&e.k.big&&!e.dead)e.fz=Math.max(e.fz,1.2)}COURT.snip(H.x,H.y,120);smash(H.x,H.y,110)}
 L.forEach((k,i)=>come(k,i,L.length));const M=sp?16:10;let c=YJ.reduce((a,g)=>a+(g.xt?0:cost(g.k)),0);for(const g of YJ){if(c<=M)break;if(!g.xt){c-=cost(g.k);g.L=Math.min(g.L,.4)}}
 const q=tier('letter');if(q){const B=E.filter(e=>!e.dead&&e.sp<=0&&(e.see||!LV)&&!(e.hid&&e.k.nm)&&dist(H.x,H.y,e.x,e.y)<340).sort((a,b)=>(b.k.big?1:0)-(a.k.big?1:0)||b.hp-a.hp).slice(0,q>1?3:1);B.forEach((e,i)=>LT.push({x:H.x,y:H.y,e,t:-i*.07,D:.38}))}}
function come(k,i,n,o={}){const q=i/n*TAU+rr(-.2,.2)+H.a,K=YK[k],L=(16+ST.sk.pull)*(ST.u.has('sprig')?2:1);let x=o.x===undefined?H.x+Math.cos(q)*rr(46,64):o.x,y=o.y===undefined?H.y+Math.sin(q)*rr(46,64)*KD:o.y;const g={k,K,t:-i*.07,w:rr(0,6),st:'in',L,hp:K.hp,mhp:K.hp,c:rr(.1,.4),fl:0,r:0,n:YJ.length,sv:rr(.94,1.12),s:1,gk:1,ag:0,...o};if(k==='rd'){const e=i&1?1:-1;if(o.x===undefined){x=H.x+e*(GFX.vw/2+50);y=H.y+rr(-60,60)}g.st='gal';g.a=ang(x,y,H.x,H.y);g.set=new Set;g.go=o.x===undefined?.9:.1}else{if(LV&&!DGN.ok(LV,x,y,9))[x,y]=DGN.nearest(LV,x,y);if(o.a===undefined)g.a=H.a}g.x=x;g.y=y;YJ.push(g);return g}
// how hard his men strike
const pow_=(g,e)=>sm('soul')*(H.rage>0?1.2:1)*(tier('sprig')>2?1+Math.min(.5,.02*g.ag):1)*(e?rule(e):1);
const choose=(g,R0,big=30)=>{let b=null,bd=1e9;for(const e of E){if(!sees(e))continue;const h=dist(H.x,H.y,e.x,e.y);if(h>R0)continue;let q=dist(g.x,g.y,e.x,e.y)+h*.2-(e.k.big?big:0)-(e.lt_>T?400:0);for(const o of YJ)if(o!==g&&o.e===e)q+=e.k.big||e.lt_>T?6:34;if(q<bd){bd=q;b=e}}return b};
const hop=(g,x,y)=>{g.x=x;g.y=y;if(LV&&!DGN.at(LV,x,y))[g.x,g.y]=DGN.nearest(LV,x,y)};
function walk_(g,dt,x,y,want,v){const d=dist(g.x,g.y,x,y);g.vt=(g.vt||0)-dt;if(LV&&g.vt<=0){g.vt=.15;g.wl=DGN.at(LV,g.x,g.y)&&DGN.see(LV,g.x,g.y,x,y)?0:1}g.mv=0;if(d>want||g.wl&&d>6){g.mv=1;const a=ang(g.x,g.y,x,y);g.a+=wrap(a-g.a)*Math.min(1,dt*12);const u=Math.max(g.wl?300:0,v*g.sv),q=g.wl?a:g.a,ox=g.x,oy=g.y;g.x+=Math.cos(q)*Math.min(u*dt,d);g.y+=Math.sin(q)*Math.min(u*dt,d)*KD;g.w+=dt*u*.055;if(LV&&!g.wl)DGN.slide(LV,g,ox,oy,7)}
 for(const o of YJ)if(o!==g&&o.k!=='rd'){const dx=g.x-o.x,dy=(g.y-o.y)/KD,q=dx*dx+dy*dy,m=g.k==='hr'||o.k==='hr'?900:380;if(q<m&&q>.01){const l=Math.sqrt(q);g.x+=dx/l*dt*50;g.y+=dy/l*dt*30}}{const dx=g.x-H.x,dy=(g.y-H.y)/KD,q=dx*dx+dy*dy;if(q<1000&&q>.01){const l=Math.sqrt(q);g.x+=dx/l*dt*120;g.y+=dy/l*dt*74}}return d<=want&&!g.wl}
// with nobody to fight they walk round him; one left too far behind is simply there again
const idle_=(g,dt,v)=>{const q=g.n*2.4+T*.2,o=46+(g.n%5)*9,x=H.x+Math.cos(q)*o,y=H.y+Math.sin(q)*o*KD;if(dist(g.x,g.y,x,y)>420){mist(g.x,g.y,8);hop(g,x,y);g.st='in';g.t=0;g.u=0;return}walk_(g,dt,x,y,9,v);if(!g.mv)g.a+=wrap(H.a-g.a)*Math.min(1,dt*3)};
function man(g,dt){g.t+=dt;g.L-=dt;g.c-=dt;g.ag+=dt;g.fl=Math.max(0,g.fl-dt*5);const big=g.k==='hr';
 if(g.st==='in'){if(g.t>0&&!g.u){g.u=1;const w=big||cost(g.k)>3;fxs(2,g.x,g.y,0,w?46:28,(w?46:28)*KD,.35,MO,.8,[0,0,0,0],{g:1});mist(g.x,g.y,w?10:5);SND.play(big?'thud':'soul')}if(g.t>.42){g.st='go';g.t=0}return}
 if(g.k==='sr')return chaser(g,dt);if(g.k==='se')return shade_(g,dt);if(g.k==='sn')return dancer(g,dt);if(g.k==='ti')return tiger(g,dt);
 // a rider never stands: he goes through them, turns, and comes again
 if(g.st==='gal'){const v=(YK.rd.sp+90)*(H.rage>0?1.15:1);g.go-=dt;if(!g.e||g.e.dead||(g.r-=dt)<0){g.r=.4;g.e=choose(g,300)}const e=g.e,far=dist(g.x,g.y,H.x,H.y);let ta=g.a;if(g.go<=0){if(e){ta=ang(g.x,g.y,e.x,e.y);if(dist(g.x,g.y,e.x,e.y)<30)g.go=rr(.34,.5)}else ta=far>90?ang(g.x,g.y,H.x,H.y):ang(g.x,g.y,H.x,H.y)+1.5}if(far>420&&g.go<=0)ta=ang(g.x,g.y,H.x,H.y);g.a+=cl(wrap(ta-g.a),-6.4*dt,6.4*dt);const u=e?v:v*.62;g.x+=Math.cos(g.a)*u*dt;g.y+=Math.sin(g.a)*u*KD*dt;g.w+=dt*u*.036;g.lo=e&&dist(g.x,g.y,e.x,e.y)<130;gallop(g,dt,pic(g),1);g.tk=(g.tk||0)-dt;if(g.tk<=0){g.tk=.55;g.set.clear()}if(trample(g.x,g.y,g.a,17*pow_(g,e),g.set,26))shake(3,g.a);smash(g.x,g.y,18);if(far>700)hop(g,H.x+rr(-60,60),H.y+rr(-40,40));return}
 if((g.r-=dt)<0||!g.e||g.e.dead||g.e.sp>0){g.r=rr(.3,.5);g.e=choose(g,260,big?90:30)}const e=g.e;
 if(g.st==='atk'){const at=big?.40:.17,tot=big?.86:.42;if(!g.did&&g.t>=at){g.did=1;if(big){const x=g.x+Math.cos(g.a)*34,y=g.y+Math.sin(g.a)*34*KD,r=62*wideK();slamFx(x,y,r*.8);fxs(2,x,y,0,r,r*KD,.36,MO,.9);grit(x,y,8,.8);let n=0;for(const o of inR(x,y,r))if(bat(o,46*pow_(g,o)*(o.k.big?1.5:1),ang(g.x,g.y,o.x,o.y),240,{gs:1,pw:1.7,stun:.6,thru:1,fin:1})){n++;toss(o,rr(18,30))}if(n)SND.play('hit',Math.min(n,6));smash(x,y,r)}else if(e&&!e.dead&&dist(g.x,g.y,e.x,e.y)<e.k.r+44){if(bat(e,17*pow_(g,e),g.a,170,{gs:1,pw:1.1,stun:.12})){star_(e.x,e.y);SND.play('hit',0)}for(const o of inR(e.x,e.y,20))if(o!==e)bat(o,9*pow_(g,o),g.a,120,{gs:1})}}if(g.t>=tot){g.st='go';g.t=0;g.c=big?rr(.4,.6):rr(.2,.4)}return}
 if(!e)return idle_(g,dt,g.K.sp);if(walk_(g,dt,e.x,e.y,e.k.r+(big?40:24),g.K.sp*(H.rage>0?1.2:1))&&g.c<=0){g.a=ang(g.x,g.y,e.x,e.y);g.st='atk';g.t=0;g.did=0;if(big)SND.play('whirl')}}
// 추노꾼: nobody gets away. Three of them are hauled in on his chain, and what is large stands still while it holds
function chaser(g,dt){if(g.st==='thr'){for(const h of g.hk){const e=h.e;if(e.dead){h.off=1;continue}if(h.off)continue;if(!h.on&&g.t<.40){h.l=cl((g.t-.20)/.13,0,1);if(h.l>=1){h.on=1;SND.play('clank');bat(e,22*pow_(g,e),ang(e.x,e.y,g.x,g.y),0,{gs:1,stun:1.2});if(e.k.big)e.fz=Math.max(e.fz,1.2);else{e.tj_=null;h.a=rr(-.6,.6)}}}else if(!h.on)h.off=1;else if(!e.k.big&&!tied(e)){const x=g.x+Math.cos(g.a+h.a)*26,y=g.y+Math.sin(g.a+h.a)*26*KD,d=dist(e.x,e.y,x,y),k=Math.min(1,620*dt/Math.max(d,1));e.x+=(x-e.x)*k;e.y+=(y-e.y)*k;e.st='hit';e.t=Math.max(e.t,.5);e.jz=Math.min(8,d*.1)}}if(g.t>.20&&!g.did){g.did=1;SND.play('whip');shake(3,g.a)}if(g.t>.74){for(const h of g.hk)if(!h.e.dead&&!h.e.tj_)h.e.jz=0;const got=g.hk.some(h=>h.on);g.hk=null;g.st=got?'blow':'go';g.t=0;g.did=0;if(!got)g.c=.5}return}
 if(g.st==='blow'){if(!g.did&&g.t>=.20){g.did=1;const x=g.x+Math.cos(g.a)*28,y=g.y+Math.sin(g.a)*28*KD,r=50*wideK();slamFx(x,y,r*.7);fxs(2,x,y,0,r,r*KD,.34,MO,.9);let n=0;for(const o of inR(x,y,r))if(bat(o,40*pow_(g,o),ang(g.x,g.y,o.x,o.y),260,{gs:1,pw:1.6,stun:.5,fin:1})){n++;toss(o,rr(16,28))}if(n)SND.play('hit',Math.min(n,6));smash(x,y,r)}if(g.t>.55){g.st='go';g.t=0;g.c=rr(1.0,1.5)}return}
 if((g.r-=dt)<0||!g.e||g.e.dead||g.e.sp>0){g.r=rr(.3,.5);g.e=choose(g,300,60)}const e=g.e;if(!e)return idle_(g,dt,g.K.sp);
 if(g.c<=0){const L=E.filter(o=>sees(o)&&!tied(o)&&dist(g.x,g.y,o.x,o.y)<250&&(!LV||DGN.see(LV,g.x,g.y,o.x,o.y))),far=o=>dist(g.x,g.y,o.x,o.y);L.sort((p,q)=>(q.lt_>T?1:0)-(p.lt_>T?1:0)||(q.k.big?1:0)-(p.k.big?1:0)||far(q)-far(p));if(L.length){g.hk=L.slice(0,3).map(o=>({e:o,l:0}));g.a=ang(g.x,g.y,g.hk[0].e.x,g.hk[0].e.y);g.st='thr';g.t=0;g.did=0;SND.play('whirl');return}}
 walk_(g,dt,e.x,e.y,90,g.K.sp)}
// 검계 두목: he is behind the strongest of them before it has seen him
const strongest=R0=>{let b=null,bs=-1;for(const e of E){if(!sees(e)||dist(H.x,H.y,e.x,e.y)>R0)continue;const s=(e.lt_>T?1e9:0)+(e.k.big?1e6:0)+e.hp;if(s>bs){bs=s;b=e}}return b};
function shade_(g,dt){if(g.st==='van'){if(g.t>=.16){const e=g.e&&!g.e.dead?g.e:strongest(300);if(!e){g.st='go';g.t=0;return}const b=ang(H.x,H.y,e.x,e.y),D=e.k.r+26;hop(g,e.x+Math.cos(b)*D,e.y+Math.sin(b)*D*KD);g.a=ang(g.x,g.y,e.x,e.y);g.e=e;g.st='cut';g.t=0;g.did=0;mist(g.x,g.y,6)}return}
 if(g.st==='cut'){const e=g.e;if(!g.did&&g.t>=.16){g.did=1;if(e&&!e.dead){const b=g.a;fxs(6,e.x,e.y-16,Math.atan2(Math.sin(b)*KD,Math.cos(b)),58,9,.34,[1.2,1.5,2.1],1,[1,0,0,0]);SND.play('swing',2);if(bat(e,84*pow_(g,e)*(e.k.big?2:1),b,200,{gs:1,pw:2,stun:.4,fin:1}))SND.play('hit',4);for(const o of inR(e.x,e.y,38))if(o!==e)bat(o,38*pow_(g,o),b,160,{gs:1,stun:.3,fin:1});const x=g.x,y=g.y;hop(g,e.x+Math.cos(b)*(e.k.r+24),e.y+Math.sin(b)*(e.k.r+24)*KD);AF.push({f:SPR.se_x[dirOf(b)][2],x,y,z:0,t:.02,tn:15.05},{f:SPR.se_x[dirOf(b)][2],x:(x+g.x)/2,y:(y+g.y)/2,z:0,t:.05,tn:15.05})}}if(g.t>.52){g.st='go';g.t=0;g.c=rr(.7,1)}return}
 const e=strongest(300);if(!e)return idle_(g,dt,g.K.sp);if(g.c<=0){g.e=e;g.st='van';g.t=0;SND.play('cloth');mist(g.x,g.y,8);return}walk_(g,dt,e.x,e.y,e.k.r+58,g.K.sp*.6)}
// 쌍검 춤꾼: she goes wherever they stand thickest and does not stop turning
function dancer(g,dt){if((g.r-=dt)<0||!g.e||g.e.dead){g.r=.6;const e=thick(280,70);g.e=e}const e=g.e;g.sp_=0;if(!e)return idle_(g,dt,g.K.sp);const d=dist(g.x,g.y,e.x,e.y);g.o_=(g.o_||0)+dt*2.6;walk_(g,dt,e.x+Math.cos(g.o_)*24,e.y+Math.sin(g.o_)*24*KD,5,g.K.sp*(H.rage>0?1.2:1));if(d>150)return;g.sp_=1;g.w2=(g.w2||0)+dt*15;for(const p of EP)if(!p.dead&&dist(g.x,g.y,p.x,p.y)<58)cutShot(p);g.tk=(g.tk||0)-dt;if(g.tk<=0){g.tk=.2;const r=52*wideK();let n=0;for(const o of inR(g.x,g.y,r))if(bat(o,10.5*pow_(g,o),ang(g.x,g.y,o.x,o.y)+1.2,60,{gs:1,spin:1,fin:1}))n++;if(n)SND.play('hit',0);fxs(1,g.x,g.y-16,g.w2,r*.98,r*.68,.19,(g.v_=!g.v_)?[1.7,.62,.5]:[.8,1.3,1.5],.95,[6.2,1,.36,.8]);if(R()<.7)SND.play('spin');smash(g.x,g.y,r*.8)}}
// the tiger that carried him stays to hunt
function tiger(g,dt){if((g.r-=dt)<0||!g.e||g.e.dead){g.r=.35;g.e=choose(g,300,40)}const e=g.e;if(g.st==='bite'){if(!g.did&&g.t>.10){g.did=1;if(e&&!e.dead){const r=36*wideK();claw(e.x,e.y,g.a,34,CY);let n=0;for(const o of inR(e.x,e.y,r))if(bat(o,26*sm('dash'),g.a,130,{gs:1,pw:1.5,stun:.2}))n++;if(n)SND.play('hit',2)}}if(g.t>.34){g.st='go';g.t=0;g.c=.18}return}
 if(!e)return idle_(g,dt,g.K.sp);if(walk_(g,dt,e.x,e.y,e.k.r+20,g.K.sp)&&g.c<=0){g.a=ang(g.x,g.y,e.x,e.y);g.st='bite';g.t=0;g.did=0;if(R()<.4)SND.play('growl')}}
// one goes back where he came from
const leave=g=>{dust(pic(g),g.x,g.y,0,44,{to:MO,up:1.4});mist(g.x,g.y,4);g.gone=1;if(g.k==='ti')return;
 if(has('pull',6)){const r=58*wideK();fxs(2,g.x,g.y,0,r,r*KD,.36,BR,.9);SND.play('thud');for(const e of inR(g.x,g.y,r))if(bat(e,(24+14*cost(g.k))*pow_(g,e),ang(g.x,g.y,e.x,e.y),260,{gs:1,pw:1.5,stun:.4}))toss(e,rr(12,24))}
 if(tier('sprig')>1){const r=74*wideK();SND.play('swing',1);for(let i=0;i<16;i++){const b=i/16*TAU;part(g.x,g.y,rr(8,30),Math.cos(b)*rr(70,150),Math.sin(b)*rr(44,94),rr(10,70),rr(.5,.9),i&1?[1.5,.55,.72]:[1.5,1.25,1.2],.3,rr(1.6,2.6),30)}fxs(1,g.x,g.y-12,rr(0,TAU),r,r*.7,.26,[1.5,.6,.75],.8,[7,1,.4,.8]);for(const e of inR(g.x,g.y,r))bat(e,20*pow_(g,e),ang(g.x,g.y,e.x,e.y),90,{gs:1})}
 if(tier('names')>2&&H.st!=='dead')H.hp=Math.min(ST.hp,H.hp+3)};
// ---- 출두야: he holds it up, and from every side they come
const SEALT=()=>[[1.5],[1.5,2.7,3.9],[1.5,2.4,3.3,4.2,5.1]][Math.min(2,tier('seal'))];
function chul(){tally('rage');tally('chul');start('chul');H.inv=1.3;kindle();G.rk=0;H.hd=0;MP={t:0,D:.46};CH={t:0,k:.55,n:0,a:rr(0,TAU),s:0,L:SEALT()};H.ma=capH();SND.play('gong');SND.play('rage');SND.play('shout',1);stop(.12,1);slow=.75;shake(13);punch(.12,3.4,1);inkFlash();buzz([40,30,40,30,140]);for(let i=0;i<4;i++)later(i*.1,()=>fxs(2,H.x,H.y,0,90+i*56,(90+i*56)*KD,.6,i&1?BR:MO,.9,[0,0,0,0],{g:1}));for(const e of inR(H.x,H.y,210))bat(e,16*sm('rage'),ang(H.x,H.y,e.x,e.y),300,{stun:e.k.big?0:1.1});later(.5,()=>{for(let i=0;i<8;i++)come('yj',i,8,{L:8.4,xt:1})})}
function chulStep(dt){const q=CH;q.t+=dt;q.k-=dt;if(q.t<4.6&&q.k<=0){q.k=.24;const n=q.n++,a=[0,Math.PI,.62,Math.PI+.62,-.62,Math.PI-.62,PI_2,-PI_2][n%8]+rr(-.08,.08),Rr=Math.max(GFX.vw*.5,Math.abs(Math.sin(a))*GFX.vh*.85)+70,off=rr(-70,70);for(let j=-1;j<2;j++){const u=off+j*44,x=H.x-Math.cos(a)*(Rr+Math.abs(j)*34)-Math.sin(a)*u,y=H.y+(-Math.sin(a)*(Rr+Math.abs(j)*34)+Math.cos(a)*u)*KD;HR.push({k:R()<.45?'rd_low':R()<.8?'rd_run':'hs_run',x,y,a,t:0,D:(Rr*2+60)/660,v:660,w:rr(0,6),set:new Set,dm:29*sm('rage')})}SND.play(n%2?'drum':'dash');if(n%4===0)shake(6,a)}
 while(q.s<q.L.length&&q.t>q.L[q.s]){const i=q.s++,B=G.boss&&!G.boss.dead&&dist(G.boss.x,G.boss.y,H.x,H.y)<340?G.boss:null,e=B&&!(i&1)?B:thick(300,80)||B;const x=e?e.x:H.x+Math.cos(H.a+i*1.9)*70,y=e?e.y+6:H.y+Math.sin(H.a+i*1.9)*70*KD;SE.push({x,y,t:0,e});SND.play('whirl')}if(q.t>5&&q.s>=q.L.length)CH=null}
// 봉고파직: the seal of the court comes down on the greatest of them
function sealStep(q,dt){const p=q.t;q.t+=dt;if(q.t<.42&&q.e&&!q.e.dead){q.x=q.e.x;q.y=q.e.y+6}if(p<.42&&q.t>=.42){const r=128*wideK();SND.play('slam');SND.play('crack');SND.play('gong');stop(.12,1);slow=.5;shake(15);punch(.12,3.4,1);inkFlash();buzz([60,30,120]);grit(q.x,q.y,30,1.4);for(let i=0;i<3;i++)later(i*.07,()=>fxs(2,q.x,q.y,0,r+i*34,(r+i*34)*KD,.5,i?BR:RO,.95));for(const e of inR(q.x,q.y,r)){if(bat(e,130*sm('rage')*(e.k.big?1.4:1),ang(q.x,q.y,e.x,e.y),340,{pw:2,stun:1,fin:1}))toss(e,rr(26,44));if(!e.dead&&tier('seal')>2)mark_(e,8);if(e.k.big&&!e.dead){e.fz=Math.max(e.fz,2);e.vu=T+5}}COURT.reap(q.x,q.y,r);smash(q.x,q.y,r)}return q.t<3.4}

function step(dt){const reg=H.rage>0?.5:1/([10,7,5,3.5][lvl('relay')]*(1-.12*lv()));if(H.st!=='dead'){const o=H.ma|0,c=capH();H.ma=Math.min(c,(H.ma||0)+reg*dt);if((H.ma|0)>o)back()}if(MP&&(MP.t+=dt)>MP.D)MP=null;if(CH)chulStep(dt);live(SE,q=>sealStep(q,dt));live(CG,q=>collarStep(q,dt));
 live(LT,q=>{q.t+=dt;if(q.e.dead)return false;if(q.t<q.D)return true;const e=q.e;e.lt_=T+6;e.lk_=0;mark_(e,6);SND.play('mark');fxs(2,e.x,e.y,0,40,40*KD,.36,BR,.9);for(const g of YJ)g.r=0;return false});
 for(const g of YJ)man(g,dt);YJ.forEach((g,i)=>g.n=i);live(YJ,g=>{if(g.L>0)return true;leave(g);return false});
 live(HR,q=>{q.t+=dt;q.w+=dt*17;if(q.fo&&H.st==='ride'){q.a=H.a;q.x=H.x-Math.sin(H.a)*q.sd-Math.cos(H.a)*q.bk;q.y=H.y+(Math.cos(H.a)*q.sd-Math.sin(H.a)*q.bk)*KD}else{q.x+=Math.cos(q.a)*q.v*dt;q.y+=Math.sin(q.a)*q.v*KD*dt}gallop(q,dt,SPR[q.k][dirOf(q.a)][(q.w|0)%6],1);if(trample(q.x,q.y,q.a,q.dm,q.set,34*wideK(),q.stun,q.ti,1))shake(4,q.a);smash(q.x,q.y,20);return q.t<q.D});
 // whoever a flying one meets
 live(BW,b=>{b.t+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;const f=Math.exp(-dt*5);b.vx*=f;b.vy*=f;for(const e of E){if(e.dead||e.sp>0||b.set.has(e)||e.bw_>T||dist(b.x,b.y,e.x,e.y)>e.k.r+17)continue;b.set.add(e);e.bw_=T+.45;/* once for each swing, however many fly */const a=Math.atan2(b.vy/KD,b.vx);if(!bat(e,b.dm,a+rr(-.5,.5),260,{fl:1,stun:.5,pw:1.2,fin:1}))continue;star_(e.x,e.y);SND.play('tak');toss(e,rr(10,18));tally('bowl');if(ST.u.has('bone'))boneBoom(e.x,e.y);b.vx*=.72;b.vy*=.72;if(b.g>1&&BW.length<60&&!e.k.big)BW.push({x:e.x,y:e.y,vx:b.vx*.8,vy:b.vy*.8,t:0,D:.22,set:b.set,g:b.g-1,dm:b.dm*.8})}return b.t<b.D});
 for(const e of E){const q=e.tj_;if(!q)continue;q.t+=dt;if(e.dead||q.t>=q.D){e.tj_=null;e.jz=0;if(!e.dead)grit(e.x,e.y,2,.4);if(q.dm){fxs(2,e.x,e.y,0,34,34*KD,.24,MO,.7);let n=0;for(const o of inR(e.x,e.y,36))if(bat(o,q.dm,ang(e.x,e.y,o.x,o.y),o===e?0:90,{fl:1,gs:1,stun:.2}))n++;if(n)SND.play('hit',0)}continue}e.jz=Math.sin(q.t/q.D*Math.PI)*q.h;if(e.st==='hit')e.t=Math.max(e.t,.2)}
 live(RP,r=>{r.t+=dt;if(r.sum&&((r.st-=dt)<=0||r.t>=r.D||r.L.every(e=>e.dead))){Q.push({x:r.x,y:r.y,z:58,v:String(Math.round(r.sum)),t:0,rd:1});r.sum=0;fxs(2,r.x,r.y,0,34,34*KD,.16,RO,.8)}r.L=r.L.filter(e=>!e.dead);if(r.t>=r.D||!r.L.length){loose_(r);return false}const k=1-Math.exp(-dt*(r.t<.22?14:9));for(const e of r.L){e.st='hit';e.t=.3;e.vx=e.vy=0;const wx=Math.sin(T*23+e.ph)*1.2;e.x+=(r.x+e.rx_+wx-e.x)*k;e.y+=(r.y+e.ry_-e.y)*k}return true});
 live(DC,q=>{q.t+=dt;q.fl=Math.max(0,q.fl-dt*5);if(q.t<q.D)return true;q.gone=1;dust(SPR.p_robe1,q.x,q.y,0,40,{to:MO});if(has('roll',6)){const r=84*wideK();SND.play('gas');shake(5);fxs(2,q.x,q.y,0,r,r*KD,.4,MO,.95);grit(q.x,q.y,10);for(const e of inR(q.x,q.y,r))if(bat(e,42*deep(),ang(q.x,q.y,e.x,e.y),260,{pw:1.5,stun:.5,gs:1}))toss(e,rr(14,28))}if(tier('rags')>2&&YJ.length<26)come('yj',0,1,{x:q.x,y:q.y,L:6,xt:1});return false})}
const back=()=>{fxs(2,H.x,H.y-14,0,34,34,.35,BR,.7);SND.play('chime');if((H.ma|0)===capH())say(capH()>5?'여섯 필이 다 돌아왔다':'다섯 필이 다 돌아왔다','역졸을 부를 수 있다')},gain_=n=>{const o=H.ma|0;H.ma=Math.min(capH(),(H.ma||0)+n);if((H.ma|0)>o)back()};
// every six that fall give a horse back; every five at +3. And what else a death does
const fell=e=>{const N=has('soul',3)?5:6;H.fl_=(H.fl_||0)+(e.k.big?6:1);while(H.fl_>=N){H.fl_-=N;gain_(1)}if(e.lt_>T&&tier('letter')>2&&!e.lk_){e.lk_=1;gain_(1)}
 const r=tied(e)?e.rp_:null;if(r){const l=lvl('guilt'),k=tier('knot');if(l&&r.L.length>1){const x=e.x,y=e.y;later(.09,()=>{let n=0;for(const q of r.L)if(!q.dead){if(n<6)fxs(5,(x+q.x)/2,(y+q.y)/2-14,Math.atan2(q.y-y,q.x-x),dist(x,y,q.x,q.y)/2+4,2.6,.16,RO,1);if(hurt(q,guiltDm(l)*deep(),rr(0,TAU),0,{fl:1,rp:1,gs:1,nn:1}))n++}if(n)SND.play('snip')})}
  if(k&&r.kn<(k>1?12:6)){let b=null,bd=170;for(const q of E){if(q.dead||q===e||q.k.big||q.sp>0||tied(q)||q.hid||LV&&!q.see)continue;const d=dist(r.x,r.y,q.x,q.y);if(d<bd){bd=d;b=q}}if(b){r.kn++;line(e.x,e.y-14,b.x,b.y-14,.26);roped(r,b);r.L.push(b);if(r.D-r.t<1)r.D=r.t+1;SND.play('thread')}}}
 const q=tier('ledger');if(q&&LV&&(H.ld_=(H.ld_||0)+1)>=(q>1?25:40)){H.ld_=0;SND.play('drum');const n=q>2?2:3,x=H.x,y=H.y;fxs(2,x,y,0,80,80*KD,.5,MO,.8,[0,0,0,0],{g:1});for(let i=0;i<n;i++)come(q>2?'rd':'yj',i,n,{L:10,xt:1})}};
const pic=g=>{const d=dirOf(g.a),S=SPR;if(g.k==='rd')return S[g.lo?'rd_low':'rd_run'][d][(g.w|0)%6];if(g.k==='ti')return g.st==='bite'?S.t_bite[d][Math.min(3,g.t/.085|0)]:S[g.mv?'t_run':'t_idle'][d][g.mv?(g.w*1.4|0)%6:(T*5|0)%4];
 if(g.k==='sr'&&g.st==='thr')return S.sr_x[d][g.t<.20?0:g.t<.34?1:2];if(g.k==='sr'&&g.st==='blow')return S.sr_a[d][g.t<.10?0:g.t<.20?1:g.t<.32?2:3];if(g.k==='se'&&(g.st==='van'||g.st==='cut'))return S.se_x[d][g.st==='van'?0:g.t<.16?1:g.t<.30?2:3];if(g.k==='sn'&&g.sp_)return S.sn_x[dirOf(g.a)][(g.w2*.7|0)%4];
 const n=g.k+'_';if(g.st==='atk')return S[n+'a'][d][g.k==='hr'?g.t<.18?0:g.t<.40?1:g.t<.52?2:3:g.t<.08?0:g.t<.17?1:g.t<.27?2:3];return S[n+'w'][d][g.mv||g.st==='in'?(g.w|0)%6:0]};
// a length of chain between two points, sagging while it is loose
const chain=(x,y,z,u,v,w,k)=>{const n=Math.max(4,Math.hypot(u-x,v-y)/7|0);for(let i=0;i<n;i++){const s=(i+.5)/n,X=x+(u-x)*s,Y=y+(v-y)*s-(z+(w-z)*s)+Math.sin(s*Math.PI)*k;GFX.fx(5,X,Y,Math.atan2(v-y-w+z,u-x)+(i&1?.5:-.5),4.4,i&1?2.1:3,0,0,.70,.92,1.42,1)}};
function draw(vis){const G_=15.47;
 if(H.st==='ride'){const d=dirOf(H.a);GFX.spr(steed(d),H.x,H.y,0,0,H.flash*.6,0,0,999,1,3.12);GFX.light(H.x,H.y+12,30,110,.20,.30,.5)}
 for(const b of BW)if(b.g>1&&vis(b.x,b.y,40)){const k=1-b.t/b.D;GFX.fx(5,b.x-b.vx*.030,b.y-b.vy*.030-17,Math.atan2(b.vy,b.vx),Math.max(7,Math.hypot(b.vx,b.vy)*.034),3*k+.8,0,0,MO[0]*k,MO[1]*k,MO[2]*k,.75)} // the wind behind one that flies
 for(const q of SE){if(q.t>=.42){const k=q.t>2.6?(q.t-2.6)/.8:0;GFX.spr(SPR.p_bong,q.x,q.y,0,0,0,k*1.02,0,999,1,q.t>.95?7:q.t>.72?6:0);GFX.light(q.x,q.y+6,20,130,.7*(1-k)*Math.max(.3,1-(q.t-.42)),.12,.08)}if(q.t<.95){const u=q.t/.42,z=u<1?320*(1-u*u):0,k=q.t>.70?(q.t-.70)/.25:0;GFX.gfx(3,q.x,q.y,0,60*Math.min(1,u),60*KD*Math.min(1,u),0,0,.6,.08,.05,1);GFX.spr(SPR.p_seal,q.x,q.y+2,z,0,0,k)}}
 for(const q of CG){const u=q.t/.34,z=u<1?210*(1-u*u):0,k=q.t>.78?(q.t-.78)/.27:0;GFX.gfx(3,q.x,q.y,0,44*Math.min(1,u),44*KD*Math.min(1,u),0,0,.5,.07,.05,1);GFX.spr(SPR.p_kal,q.x,q.y+10,z+10,0,u>1&&u<1.25?.5:0,k)}
 for(const q of LT)if(q.t>=0){const u=q.t/q.D,x=q.x+(q.e.x-q.x)*u,y=q.y+(q.e.y-q.y)*u-Math.sin(u*Math.PI)*34;GFX.spr(SPR.p_bs1,x,y+26,46,Math.sin(q.t*26)*.5);GFX.light(x,y,30,60,.5,.4,.2)}
 for(const e of E)if(e.lt_>T&&!e.dead&&vis(e.x,e.y,60)){const z=(e.k.big?84:50)+Math.sin(T*4)*2+(e.jz||0);GFX.spr(SPR.p_bs0,e.x,e.y+2,z,0,(e.lt_-T<1&&(T*8|0)&1)?.5:0);GFX.fx(3,e.x,e.y-z,0,16,16,0,0,.42,.30,.10,1)}
 for(const q of DC)if(vis(q.x,q.y,50)){const o=q.t>q.D-.28;GFX.spr(SPR[o?'p_robe1':'p_robe0'],q.x+(q.fl>0?rr(-2,2):0),q.y,0,0,q.fl*.4,0,0,999,1,3.12);GFX.light(q.x,q.y+10,24,70,.20,.30,.5)}
 let nl=0;for(const g of YJ)if(g.t>-.02&&vis(g.x,g.y,70)){const k=g.st==='in'?Math.max(0,1-g.t/.42):g.st==='van'?Math.min(1,g.t/.12):g.st==='cut'&&g.t<.10?1-g.t/.10:g.L<.4?1-g.L/.4:0,bl=!g.xt&&g.L<3&&(T*7|0)%2;GFX.spr(pic(g),g.x,g.y,0,0,g.fl*.3+(bl?.18:0),k,0,999,1,g.k==='ti'?0:cost(g.k)>3?NT:G_);if(nl++<9)GFX.light(g.x,g.y+12,30,g.k==='yj'?64:92,.14,.22,.42);if(g.hk)for(const h of g.hk)if(!h.off&&g.t>.18){const e=h.e,u=h.on?1:h.l;chain(g.x+Math.cos(g.a)*12,g.y+Math.sin(g.a)*8,26,g.x+(e.x-g.x)*u,g.y+(e.y-g.y)*u,16+(e.jz||0),h.on?0:7)}}
 for(const q of HR)if(vis(q.x,q.y,80)){const k=Math.max(0,1-(q.D-q.t)/.22,q.fo?0:1-q.t/.10);GFX.spr(SPR[q.k][dirOf(q.a)][(q.w|0)%6],q.x,q.y,0,0,0,Math.min(1,k),0,999,1,q.tn||(q.ti?0:G_));if(nl++<14)GFX.light(q.x,q.y+12,30,84,.16,.25,.48)}
 // the rope: twice round all of them
 for(const r of RP){if(!r.L.length)continue;const cx=r.L.reduce((a,e)=>a+e.x,0)/r.L.length,cy=r.L.reduce((a,e)=>a+e.y,0)/r.L.length,m=r.L.length,P_=[];for(let i=0;i<12;i++){const b=i/12*TAU;let d=9;for(const e of r.L){const u=(e.x-cx)*Math.cos(b)+(e.y-cy)/KD*Math.sin(b)+9;if(u>d)d=u}P_.push([cx+Math.cos(b)*d,cy+Math.sin(b)*d*KD])}const o=r.t<.2?.5:1;for(let j=0;j<(m>1?3:2);j++){const z=9+j*6;for(let i=0;i<12;i++){const p=P_[i],q=P_[(i+1)%12];if((p[1]+q[1])/2<cy-3)continue;GFX.fx(5,(p[0]+q[0])/2,(p[1]+q[1])/2-z+Math.sin(i*2+j)*.8,Math.atan2(q[1]-p[1],q[0]-p[0]),Math.hypot(q[0]-p[0],q[1]-p[1])/2+1.5,2.1,0,0,RO[0]*o,RO[1]*o,RO[2]*o,1)}}}
 // the 마패 over his head, turning the moon on them
 if(MP&&H.st!=='dead'){const u=MP.t,k=Math.min(1,u/.12),e=u>MP.D-.2?(u-MP.D+.2)/.2:0,z=62+18*k+Math.sin(u*5)*2;GFX.spr(SPR.p_mapae,H.x,H.y+30,z+44,0,Math.max(0,.5-u*2.4),e,0,999,1);GFX.fx(3,H.x,H.y-z-4,0,56*k,52*k,0,0,.34*(1-e),.42*(1-e),.72*(1-e),1);for(let i=0;i<8;i++){const b=i/8*TAU+u*.9;GFX.fx(5,H.x+Math.cos(b)*(36+6*(i&1)),H.y-z-4+Math.sin(b)*(36+6*(i&1)),b,9+5*(i&1),1.8,0,0,...(i&1?BR:MO),1-e)}GFX.light(H.x,H.y+10,90,230,.5*(1-e),.62*(1-e),1.0*(1-e))}
 if(CH&&CH.t<1.75){const u=CH.t,e=u>1.5?(u-1.5)/.25:0;if(u>.05)GFX.spr(SPR.p_ch0,H.x,H.y+170,268-Math.min(1,(u-.05)*9)*6,0,Math.max(0,.6-(u-.05)*5),e);if(u>.32){const q=u-.32,s=q<.05?3:q<.10?2:1;GFX.spr(SPR.p_ch1,H.x+(q<.25?rr(-1.4,1.4):0),H.y+170,216,0,Math.max(0,.9-q*5),e,0,999,s)}}}
const NT=16.47; // the three from the execution ground keep more of their own colours
const wipe=()=>{YJ=[];HR=[];RP=[];BW=[];DC=[];SE=[];CG=[];LT=[];CH=MP=LS=null;H.ma=eosa()?capH():5;H.hd=H.fl_=H.dk=H.ld_=H.rh_=0},moved=()=>{HR=[];RP=[];BW=[];DC=[];SE=[];CG=[];LT=[];CH=MP=LS=null;for(const g of YJ){const b=rr(0,TAU);hop(g,H.x+Math.cos(b)*50,H.y+Math.sin(b)*30);g.e=null;g.hk=null;if(g.k!=='rd')g.st='go'}H.jz=0};
return{load,toss,ready:()=>GFX.hasG,holds:e=>!!tied(e),CD,frame,act,move,step,draw,fell,bait,struck,shield,wipe,moved,come,chul,plan,cap:capH,men,hides:()=>H.hd>T,TZ,tig,get YJ(){return YJ},get HR(){return HR},get RP(){return RP},get BW(){return BW},get DC(){return DC},get SE(){return SE},get CG(){return CG},get LT(){return LT},get CH(){return CH}}})();
// ---- souls: what they do in a fight
// whoever sits in the blade steps out of it while his skill lasts
const comeOut=(q,o)=>{OW.push({q,t:0,D:.4,s:1,f:'w',v:10,z:0,...o});const w=OW[OW.length-1];dust(ownF(w),w.x,w.y,w.z,40,{up:1.2,to:CY})},ownF=w=>{const F=SPR['nm_'+w.q+'_'+w.f][dirOf(w.a)];return F[w.i!==undefined?Math.min(w.i,F.length-1):(w.t*w.v|0)%F.length]};
function drawOwners(){for(const w of OW)if(w.t>=0)GFX.spr(ownF(w),w.x,w.y,w.z,0,0,Math.max(0,1-w.t*9)*.9+(w.t>w.D*.6?(w.t-w.D*.6)/(w.D*.4)*.95:.04),0,999,w.s,10);for(const w of OW)if(w.t>=0)GFX.light(w.x,w.y+14,34,100,.12,.42,.38);
 if(BD){const d=dirOf(BD.r*.55),h=Math.abs(Math.sin(T*8))*9;GFX.spr(SPR.nm_clown_a[d][(T*11|0)%4],BD.x,BD.y,h,0,0,.05,0,999,1.12,10)}
 if(H.st==='spin'&&SAVE.nk.spin==='shaman'&&!hunt())for(let i=0;i<4;i++){const b=T*1.7+i*TAU/4,x=H.x+Math.cos(b)*(danceR()+34),y=H.y+Math.sin(b)*(danceR()+34)*KD;GFX.spr(SPR.nm_shaman_c[dirOf(b+Math.PI)][(T*9+i|0)%4],x,y,Math.abs(Math.sin(T*7+i))*6,0,0,.06,0,999,1,10);GFX.light(x,y+10,26,80,.10,.36,.32)}
 if(H.st==='ram'){const x=H.x+Math.cos(H.a)*44,y=H.y+Math.sin(H.a)*44*KD;GFX.spr(SPR.nm_general_a[dirOf(H.a)][H.t<.12?1:2],x,y,3,0,0,.02,0,999,1.45,10);GFX.light(x,y+16,40,120,.14,.5,.44)}}
// 자객: up to five to leap between, each in sight of the one before; a big one may be struck again
function marks(){const L=[];let x=H.x,y=H.y,R0=200;for(let i=0;i<5;i++){let b=null,bd=R0;for(const e of E){if(e.dead||e.sp>0||L.includes(e)&&!e.k.big)continue;const d=dist(x,y,e.x,e.y)+(L.includes(e)?80:0);if(d<bd&&(!LV||DGN.see(LV,x,y,e.x,e.y))){bd=d;b=e}}if(!b)break;L.push(b);x=b.x;y=b.y;R0=170}return L}
function trail(ox,oy){if(ST.u.has('fire'))for(let i=0;i<=4;i++)flame(ox+(H.x-ox)*i/4,oy+(H.y-oy)*i/4,-i*.02)}
function blink(dt){H.tk-=dt;if(H.tk>0)return;const e=H.bl[H.bi++];if(!e){H.st='free';H.ct=.4;H.combo=2;starLine(H.sl);if(has('dash',6)||lvl('shade'))for(const q of new Set(H.bl))later(.2,()=>{if(!q.dead){fxs(6,q.x,q.y-15,rr(0,TAU),34,9,.35,CY,.9,[1,0,0,0]);hurt(q,30*sm('dash'),rr(0,TAU),60,{pw:1.2})}});return}
 H.tk=.085;H.sl.push([e.x,e.y]);const ox=H.x,oy=H.y,a=ang(ox,oy,e.x,e.y);AF.push({f:frame(),x:ox,y:oy,z:0,t:0});{const b=a+(H.bi%2?1.5:-1.5);comeOut('killer',{x:e.x-Math.cos(b)*30,y:e.y-Math.sin(b)*30*KD,a:b,f:'a',i:2,D:.62,s:1.25});fxs(6,e.x,e.y-15,Math.atan2(Math.sin(b)*KD,Math.cos(b)),46,7,.32,CY,1,[1,0,0,0]);for(const q of E)if(q!==e&&!q.dead&&q.sp<=0&&dist(e.x,e.y,q.x,q.y)<50*big()+q.k.r)hurt(q,26*sm('dash'),b+rr(-.5,.5),110,{pw:1.2,fin:1});COURT.reap(e.x,e.y,50*big());COURT.snip(e.x,e.y,44)}let nx=e.x+Math.cos(a)*(e.k.r+14),ny=e.y+Math.sin(a)*(e.k.r+14)*KD;if(LV&&!DGN.ok(LV,nx,ny,10)){nx=e.x;ny=e.y;if(!DGN.ok(LV,nx,ny,8)){nx=ox;ny=oy}}H.x=nx;H.y=ny;H.a=a;trail(ox,oy);
 fxs(6,(ox+H.x)/2,(oy+H.y)/2-15,Math.atan2(H.y-oy,H.x-ox),Math.hypot(H.x-ox,H.y-oy)/2+18,11*big(),.34,H.rage>0?RED:PALE,1,[1,0,0,0]);fxs(3,e.x,e.y-14,0,30,28,.14,PALE,.9);
 if(!e.dead){const ex=!e.k.big&&e.hp<e.mx*.6;hurt(e,(ex?99:46)*sm('dash'),a+rr(-.8,.8),90,{pw:1.6,fin:1,my:1})}SND.play('hit',2);SND.play('swing',H.bi%3);stop(.035);shake(5,a);buzz(12)}
// 장수: a long shove that carries what it meets, then a stamp
function ram(dt){if(!H.tk||H.t<=dt*1.5){H.tk=1;H.go=600}const v=620;H.x+=Math.cos(H.a)*v*dt;H.y+=Math.sin(H.a)*v*KD*dt;if(R()<.22)after(frame(),H.x,H.y);puff(H.x-Math.cos(H.a)*10,H.y,2);if(R()<.5)slash(H.a,46,2.2,R()<.5?1:-1,EMB,.12,.5);
 for(const p of EP)if(!p.dead&&dist(H.x,H.y,p.x,p.y)<40)cutShot(p);
 for(const e of E){if(e.dead||e.sp>0)continue;const d=dist(H.x,H.y,e.x,e.y),b=Math.abs(wrap(ang(H.x,H.y,e.x,e.y)-H.a));if(d<44*big()+e.k.r&&(b<1.7||d<16)){if(!H.set.has(e)){H.set.add(e);H.sl.push([e.x,e.y]);hurt(e,44*sm('dash'),H.a,0,{pw:1.2,fin:1,my:1});SND.play('hit');shake(3,H.a)}if(!e.k.big&&!e.dead){e.hs=0;e.st='hit';e.t=.35;e.vx=Math.cos(H.a)*v*.95;e.vy=Math.sin(H.a)*v*.95*KD}}}
 COURT.reap(H.x,H.y,44*big());COURT.snip(H.x,H.y,34);if(H.t>.38||H.t>.08&&H.go<240){const x=H.x+Math.cos(H.a)*30,y=H.y+Math.sin(H.a)*30*KD,o=[H.ox,H.oy,H.x,H.y],a=H.a;starLine(H.sl);comeOut('general',{x,y,a,f:'a',i:3,D:.7,s:1.3});for(const e of H.set)if(!e.k.big)e.vx=e.vy=0;trail(H.ox,H.oy);slamFx(x,y,88*big());for(const e of E){if(e.dead||e.sp>0||LV&&!e.see&&!H.set.has(e))continue;const own=H.set.has(e),d=dist(x,y,e.x,e.y);if(d<(own?120:100*big())+e.k.r)hurt(e,(e.k.big?230:own?155:130)*sm('dash'),ang(x,y,e.x,e.y),0,{pw:1.6,stun:1.2,fin:1});if(!e.k.big&&!e.dead&&d<165){e.st='hit';e.t=Math.max(e.t,1.2);e.sl=.26;e.sx=x+rr(-22,22);e.sy=y+rr(-13,13)}}fxs(7,x,y,0,165,165*KD,.7,CY,.8,[0,0,0,0],{g:1});smash(x,y,72);COURT.reap(x,y,100*big());shake(12,a);punch(.06,2.4,.5);stop(.09,1);buzz([40,20,60]);for(let i=0;i<lvl('shade')+(has('dash',6)?1:0);i++)later(.2+i*.18,()=>shadeRun(o,a));H.st='free';H.ct=.4;H.combo=2}}
// 저승사자의 갓: the weak among those just called die on the spot, whichever soul does the calling
function reaped(x,y,r){if(!ST.u.has('exec'))return;COURT.reap(x,y,r);const X=tier('exec');for(const e of E)if(!e.dead&&!e.k.big&&e.sp<=0&&(e.see||!LV)&&e.hp<e.mx*(X>1?.6:.5)&&dist(x,y,e.x,e.y)<r){hurt(e,9999,rr(0,TAU),40,{pw:1.2,fin:1});if(X>2&&e.dead&&AL.length<6)AL.push({x:e.x,y:e.y,a:rr(0,TAU),t:6,c:.2+AL.length*.08,k:0,w:R()*6,gk:e.k})}}
// 역적: turns on its own kind
function mad(e,dt){calm(e,dt);if((e.mr=(e.mr||0)-dt)<=0){e.mr=.5;hurt(e,9*sm('pull'),rr(0,TAU),0,{fl:1});if(e.dead)return}e.mc-=dt;e.mt-=dt;if(e.mt<=0||!e.mo||e.mo.dead){e.mt=.4;let b=null,bd=190;for(const q of E){if(q===e||q.dead||q.sp>0)continue;const d=dist(e.x,e.y,q.x,q.y)+(q.mad>0?70:0);if(d<bd){bd=d;b=q}}e.mo=b}
 if(R()<dt*16)part(e.x+rr(-5,5),e.y,rr(24,34),0,0,rr(20,40),.4,RED,.2,1.4,-20);const q=e.mo;if(!q)return;const a=ang(e.x,e.y,q.x,q.y),d=dist(e.x,e.y,q.x,q.y);e.a=a;
 if(d>e.k.r+q.k.r+7){const v=e.k.sp*e.sv*1.7+30;e.x+=Math.cos(a)*v*dt;e.y+=Math.sin(a)*v*KD*dt;e.w+=dt*11}
 else if(e.mc<=0){e.mc=.4;fxs(1,e.x,e.y-14,a,34,24,.2,RED,.9,[2.2,1,.5,.8]);hurt(q,17*sm('pull'),a,90,{fl:1});if(!q.mad&&!e.dead)hurt(e,5,a+Math.PI,30,{fl:1})}}
// what is left of it bursts out when the spell is over
function calm(e,dt){e.mad-=dt;if(e.mad<=0&&!e.dead){e.mad=0;later(rr(0,.25),()=>{if(!e.dead&&H.st!=='dead'){hurt(e,36*sm('pull'),rr(0,TAU),40,{fl:1});grudge(e,1)}})}}
// one that dies with it in him bursts, and the grudge leaps to two more
function grudge(e,end){if(G.time-(G.q0||-9)>.05){G.q0=G.time;G.qn=0}if(++G.qn>7)return later(rr(.05,.12),()=>grudge(e,end)); // a few at a time, or a slow phone would stumble
 fxs(2,e.x,e.y,0,58,58*KD,.35,RED,.9);fxs(3,e.x,e.y-14,0,34,32,.2,RED,.9);const L=E.filter(q=>q!==e&&!q.dead&&q.sp<=0&&dist(e.x,e.y,q.x,q.y)<88).sort((a,b)=>dist(e.x,e.y,a.x,a.y)-dist(e.x,e.y,b.x,b.y));for(const q of L)if(!(q.gb>T)&&dist(e.x,e.y,q.x,q.y)<54+q.k.r){q.gb=T+.35;hurt(q,24*sm('pull'),ang(e.x,e.y,q.x,q.y),70,{fl:1})}let n=end?0:2;for(const q of L)if(n&&!q.dead&&!q.k.big&&!(q.mad>0)){n--;q.mad=Math.max(2,e.mad);q.mt=0;q.mc=rr(.1,.3)}}
// 광대 and 화적: things that fight on their own
function free(dt){// 늙지 않는 용포: while the rage lasts, what the king had swallowed comes out of the sleeves
 if(H.rage>0&&H.st!=='dead'&&ST.u.has('dragon')&&(H.dg=(H.dg||0)-dt)<=0){H.dg=.55;const K=tier('dragon'),L=E.filter(e=>!e.dead&&e.sp<=0&&(!LV||e.see)&&dist(H.x,H.y,e.x,e.y)<330);SND.play('soul');for(let i=0;i<(K>1?6:3)&&FO.length<48;i++)FO.push({i:R()*TAU,t:-.08-i*.05,x:H.x,y:H.y,a:0,v:170,e:L.length?L[R()*L.length|0]:null,sd:R()*9,dm:24*sm('soul'),bl:K>2?1:0,c:GHO})}
 if(lvl('roam')&&LV&&H.st!=='dead'){let n=0;for(const g of AL)if(g.rm){n++;if(dist(g.x,g.y,H.x,H.y)>380){g.x=H.x;g.y=H.y}}for(;n<lvl('roam');n++)AL.push({x:H.x+rr(-12,12),y:H.y+rr(-8,8),a:rr(0,TAU),t:9e9,c:.4+n*.14,k:0,w:R()*6,m:1.35*sm('soul'),rm:1})}
 live(OW,w=>(w.t+=dt)<w.D);if(BD){const b=BD;b.t-=dt;b.tk-=dt;b.r+=dt*20;b.g=Math.min(1,b.g+dt/1.8);const r=bladeR(),q=seeks(b.x,b.y,r,240),c=q||{x:H.x+Math.cos(T*3)*46,y:H.y+Math.sin(T*3)*28},a=Math.atan2(c.y-b.y,c.x-b.x),v=q?dist(b.x,b.y,c.x,c.y)>r*.35?1:.12:E.some(e=>e.wz>T)?0:1;b.vx+=(Math.cos(a)*270*v-b.vx)*Math.min(1,dt*5);b.vy+=(Math.sin(a)*180*v-b.vy)*Math.min(1,dt*5);b.x+=b.vx*dt;b.y+=b.vy*dt;whisk(b.x,b.y,r,b.vx,b.vy/KD,dt);
  if(b.tk<=0){b.tk=.10;SND.play('spin',b.g);let n=0;spk=0;for(const e of E)if(!e.dead&&dist(b.x,b.y,e.x,e.y)<r+e.k.r&&hurt(e,8*sm('spin'),ang(b.x,b.y,e.x,e.y),0,{pw:1.2,spin:1}))n++;for(const p of EP)if(!p.dead&&dist(b.x,b.y,p.x,p.y)<r)cutShot(p);smash(b.x,b.y,r);COURT.snip(b.x,b.y,r*.85);if(n)SND.play('hit',Math.min(n,6))}
  if(b.t<=0){const R1=Math.min(170,r*1.55),C=H.rage>0?RED:PALE;bloom(b.x,b.y,R1,b.r,C);shake(8);spk=0;for(const e of E)if(!e.dead&&dist(b.x,b.y,e.x,e.y)<R1+e.k.r)hurt(e,40*sm('spin'),ang(b.x,b.y,e.x,e.y),240,{pw:1.7,cut:1,fin:1});COURT.reap(b.x,b.y,R1);smash(b.x,b.y,R1);const l=lvl('toll');if(l){SND.play('bell');fxs(2,b.x,b.y,0,120,120*KD,.55,[1.3,.9,.3],.7);burst(b.x,b.y,135,tollDm(),[1.3,.9,.3],{kb:260,stun:.4})}for(let i=0;i<8;i++)SO.push({x:b.x,y:b.y,z:18,a:i/8*TAU,t:-.05,v:120});if(ST.u.has('bottle'))MEN.brew(b.x,b.y);BD=null}}
 live(AL,g=>{g.t-=dt;g.c-=dt;g.k=Math.max(0,g.k-dt);g.w+=dt*11;if(!g.e||g.e.dead||(g.r-=dt)<0){g.r=.6;g.e=pick2(g.x,g.y,270,AL.filter(o=>o!==g).map(o=>o.e))||pick2(g.x,g.y,270)}const e=g.e,x=e?e.x:H.x+Math.cos(g.w)*30,y=e?e.y:H.y+18,d=dist(g.x,g.y,x,y);g.a=ang(g.x,g.y,x,y);g.mv=d>(e?26+e.k.r*.6:16);if(g.mv&&g.k<=0){g.x+=Math.cos(g.a)*215*dt;g.y+=Math.sin(g.a)*215*KD*dt}
  if(e&&!g.mv&&g.c<=0){g.c=.42;g.k=.2;fxs(1,g.x,g.y-15,g.a,54,38,.22,CY,1,[2.6,R()<.5?1:-1,.5,.8]);let n=0;for(const q of E)if(!q.dead&&dist(g.x,g.y,q.x,q.y)<46+q.k.r&&Math.abs(wrap(ang(g.x,g.y,q.x,q.y)-g.a))<1.5&&hurt(q,9*(g.m||sm('pull')),g.a,70,{pw:1.1})){n++;if(g.rm&&q.dead)for(let i=0;i<2&&SO.length<70;i++)SO.push({x:q.x+rr(-6,6),y:q.y,z:26,a:rr(0,TAU),t:-rr(.1,.3),v:rr(60,110)})}if(n)SND.play('hit',n)}
  if(R()<dt*24)part(g.x+rr(-6,6),g.y,rr(2,30),0,0,rr(20,45),.5,CY,.2,1,-20);if(g.t<=0)for(let i=0;i<10;i++)part(g.x+rr(-7,7),g.y,rr(2,32),0,0,rr(30,60),.6,CY,.2,1,-20);return g.t>0})}
const pick2=(x,y,r,no)=>{let b=null,bd=r;for(const e of E){if(e.dead||no&&no.includes(e)||e.sp>0||LV&&!e.see||dist(H.x,H.y,e.x,e.y)>300)continue;const d=dist(x,y,e.x,e.y);if(d<bd){bd=d;b=e}}return b};
let slT=-9;const slamFx=(x,y,r)=>{SND.play('slam');shake(8);if(T-slT>.35){slT=T;stop(.04,1)}fxs(2,x,y,0,r,r*KD,.45,EMB,.9);splat(x,y,30,2);for(let i=0;i<24;i++){const b=rr(0,TAU);part(x,y,2,Math.cos(b)*rr(50,220),Math.sin(b)*rr(30,130),rr(60,200),rr(.4,.9),[.2,.18,.19],1,rr(1,2.5))}};
const aimSlam=(e,d,a,m)=>{e.st='atk';e.t=0;e.a=a;e.tx=e.x+Math.cos(a)*Math.min(d,m);e.ty=e.y+Math.sin(a)*Math.min(d,m)*KD};
function strikeBack(e,dt,d,a){const k=e.k,p=e.t;e.t+=dt;const hitT=k.at[0]+k.at[1]+(k.big?k.at[2]:0);
 if((e.id==='d'||e.id==='k')&&e.t>k.at[0]&&e.t<k.at[0]+.22){e.x+=Math.cos(e.a)*210*dt;e.y+=Math.sin(e.a)*210*KD*dt}
 if(p<hitT&&e.t>=hitT){
  if(k.big){slamFx(e.tx,e.ty,74);if(dist(e.tx,e.ty,H.x,H.y)<66)hitHero(k.dmg,ang(e.tx,e.ty,H.x,H.y));
   if(e.id==='s')for(let i=1;i<4;i++)HZ.push({x:e.tx+Math.cos(e.a)*i*62,y:e.ty+Math.sin(e.a)*i*62*KD,r:42,t:-.10*i,d:.46,dmg:18}); // the ground splits onward
   if(e.id==='z'&&e.p2)ring(e.tx,e.ty,8,e.a,115)}
  else if(e.id==='m'){SND.play('mok');for(let i=-1;i<2;i++)if(!i||G.depth>1)shoot('ring',e.x,e.y,a+i*.32,96,k.dmg,2.8);fxs(2,e.x,e.y-14,0,30,28,.3,CY,.7)}
  else if(d<k.reach+7&&Math.abs(wrap(a-e.a))<1.1)hitHero(k.dmg,a)}
 if(e.t>k.at.reduce((x,y)=>x+y)){e.st='walk';e.cool=e.id==='m'?rr(1.8,3):e.id==='k'?rr(1,2):rr(.5,1.3)*(k.big?1.2:1)}}
function walk(e,dt,d,a){const k=e.k;let go=a,v=k.sp*e.sv,mv=1;
 if(!e.see){const q=FF?DGN.step(LV,FF,e.x,e.y):null;if(q===null||e.md<v*dt*.15){e.lost=(e.lost||0)+dt;if(e.lost>2.5&&e.rm&&e.rm===LV.cur){const p=DGN.spot(LV,e.rm,H.x,H.y,90);e.x=e.lx=p[0];e.y=e.ly=p[1];e.sp=1;e.lost=0;return}}else e.lost=0;if(q===null)mv=0;else go=q}
 e.a+=wrap((e.see?a:go)-e.a)*Math.min(1,dt*8);
 if(e.see&&d<k.reach&&e.cool<=0&&H.st!=='dead'){if(k.big)aimSlam(e,d,a,62);else{e.st='atk';e.t=0;e.a=a;if(e.id==='m')SND.play('mok')}return}
 if(e.see&&e.id==='k'){ // circles, then darts at the back
  if(e.cool>.12&&d<165){go=a+e.sd*(d<78?2.1:d>112?.85:1.5)}else{const bx=H.x-Math.cos(H.a)*26,by=H.y-Math.sin(H.a)*26*KD;go=d>46?ang(e.x,e.y,bx,by):a;v*=1.2;mv=d>k.reach*.7}}
 else if(e.see&&e.id==='m'){if(d<112)go=a+Math.PI;else if(d<185){go=a+e.sd*1.57;v*=.45}}
 else if(e.see){mv=d>k.reach*.72;go+=e.id==='g'||e.id==='v'?Math.sin(T*2+e.ph)*.5:e.id==='d'?Math.sin(T*3+e.ph)*.35:0}
 if(mv){e.x+=Math.cos(go)*v*dt;e.y+=Math.sin(go)*v*KD*dt;e.w+=dt*k.wf}else e.w+=dt*k.wf*.4}
// ---- the named: one plain blow, one trick of their own
function named(e,dt,d,a){const k=e.k,q=k.nm.q,hot=e.hp<e.mx*.5,cast=(p,t)=>{e.st='cast';e.t=0;e.pt=p;e.pd=t;e.n=0;e.ga=e.a=a},go=(b,v)=>{const x=e.x+Math.cos(b)*v*dt,y=e.y+Math.sin(b)*v*KD*dt;if(!LV||DGN.ok(LV,x,y,DGN.fit(LV,e.x,e.y))){e.x=x;e.y=y;return true}return false},mark=(x,y,r,t,w,dm)=>HZ.push({x,y,r,t:-t,d:w,dmg:dm});
 if(hot&&!e.p2){e.p2=1;SND.play('roar');fxs(2,e.x,e.y,0,110,110*KD,.6,k.nm.c,.9);shake(9)}
 if(e.st==='atk')e.st='walk';
 if(e.st==='cast'){const p=e.t;e.t+=dt;const on=t=>p<t&&e.t>=t;
  if(e.pt==='blow'){if(on(.02))mark(e.x+Math.cos(a)*Math.min(d,42),e.y+Math.sin(a)*Math.min(d,42)*KD,44,0,.5,18)}
  // 광대: blades that turn after you; they can be cut down
  if(e.pt==='clown')for(const t of hot?[.3,.6,.9,1.2]:[.35,.75])if(on(t)){shoot('blade',e.x,e.y,a+rr(-.9,.9),95,11,4.2);SND.play('dash')}
  // 자객: vanishes, and strikes where you stood, again and again
  if(e.pt==='killer'){const st=.55;for(let i=0;i<(hot?5:3);i++){if(on(.1+i*st)){e.mx_=H.x;e.my_=H.y;mark(H.x,H.y,38,0,.46,13);after(efr(e),e.x,e.y)}if(on(.56+i*st)&&e.mx_!==undefined){const ok=!LV||DGN.ok(LV,e.mx_,e.my_,12)&&(!e.rm||DGN.inside(e.rm,e.mx_,e.my_,12));if(ok){fxs(6,(e.x+e.mx_)/2,(e.y+e.my_)/2-15,Math.atan2(e.my_-e.y,e.mx_-e.x),Math.hypot(e.mx_-e.x,e.my_-e.y)/2+12,11,.32,k.nm.c,1,[1,0,0,0]);e.x=e.lx=e.mx_;e.y=e.ly=e.my_;SND.play('dash')}}}}
  // 화적 두목: calls the band, then leaps in
  if(e.pt==='thief'){if(on(.4)){SND.play('roar');if(e.rm)for(let i=0;i<(hot?8:5);i++){const s=DGN.spot(LV,e.rm,H.x,H.y,70);spawn('b',s[0],s[1],e.rm)}G.boss=e}if(on(.9)){mark(H.x,H.y,62,0,.7,22);FOE.aimLeap(e,H.x,H.y,a)}FOE.leapTo(e,.98,1.6,52)}
  // 장수: a marked line, then the charge along it
  if(e.pt==='general'){if(on(.02)){e.ga=a;for(let i=1;i<6;i++)mark(e.x+Math.cos(a)*i*52,e.y+Math.sin(a)*i*52*KD,30,0,.8+i*.02,0)}if(e.t>.75&&e.t<1.25&&!e.stop){e.a=e.ga;if(!go(e.ga,560))e.stop=1;after(efr(e),e.x,e.y);puff(e.x,e.y,2);if(dist(e.x,e.y,H.x,H.y)<34)hitHero(18,e.ga)}if(on(1.27)){e.stop=0;slamFx(e.x,e.y,80);if(dist(e.x,e.y,H.x,H.y)<70)hitHero(13,a);if(hot&&e.n++<1){e.t=0;e.ga=a}}}
  // 역적: the dead around him rage
  if(e.pt==='rebel'){if(on(.5)){SND.play('rage');fxs(2,e.x,e.y,0,190,190*KD,.6,RED,.9);if(e.rm)for(let i=0;i<(hot?7:4);i++){const s=DGN.spot(LV,e.rm,H.x,H.y,70);spawn(i%2?'v':'g',s[0],s[1],e.rm)}for(const o of E)if(o!==e&&!o.dead&&!o.k.big&&!o.rs&&dist(e.x,e.y,o.x,o.y)<230){o.rs=1;o.sv*=1.6;for(let i=0;i<5;i++)part(o.x,o.y,rr(8,30),rr(-20,20),0,rr(30,70),.6,RED,.2,1)}G.boss=e}if(on(.9))for(let i=0;i<(hot?6:4);i++){const b=i/(hot?6:4)*TAU;mark(H.x+Math.cos(b)*58,H.y+Math.sin(b)*58*KD,34,i*.07,.75,16)}}
  // 무당: draws you in, and the blade falls where you end
  if(e.pt==='shaman'){if(e.t>.3&&e.t<1.5&&d>26&&H.st!=='dead'&&H.inv<=.3){const v=(hot?118:96)*dt,x=H.x-Math.cos(a)*v,y=H.y-Math.sin(a)*v*KD;if(!LV||DGN.ok(LV,x,y,10)){H.x=x;H.y=y}}for(const t of[.3,.7,1.1])if(on(t))fxs(7,e.x,e.y,0,190,190*KD,.6,k.nm.c,.7,[0,0,0,0],{g:1});if(on(.95))mark(e.x,e.y,86,0,.8,21);if(on(1.7)&&hot)ring(e.x,e.y,14,rr(0,1),105)}
  if(e.t>e.pd){e.st='walk';e.cool=hot?rr(.5,.9):rr(1,1.6)}return}
 e.a+=wrap(a-e.a)*Math.min(1,dt*6);e.w+=dt*k.wf;const lost=LV&&!DGN.see(LV,e.x,e.y,H.x,H.y),v=k.sp*(hot?1.4:1);if(lost||d>(q==='clown'?120:52)){const w=lost&&FF?DGN.step(LV,FF,e.x,e.y):null,b=w===null?a:w;go(b,v)||go(b+.8,v)||go(b-.8,v)||go(b+1.6,v)||go(b-1.6,v)}else if(q==='clown'&&d<90)go(a+Math.PI,k.sp);
 if(e.cool>0||H.st==='dead')return;
 if(d<75&&e.last!=='blow'&&R()<.6){e.last='blow';cast('blow',.75)}else{e.last=q;SND.play('mok');cast(q,{clown:1.5,killer:hot?3.4:2.3,thief:2,general:1.6,rebel:1.9,shaman:2}[q])}}
// ---- 목 없는 주지
function abbot(e,dt,d,a){const k=e.k,P2=e.p2,cast=(p,t)=>{e.st='cast';e.t=0;e.pt=p;e.pd=t;e.n=0;e.ga=e.a};
 if(!P2&&(e.hp<e.mx*.5||cur('abbot')&&e.cool<=0)){e.p2=1;cast('call',1.5);SND.play('roar');SND.play('bell');say('내 목을 찾아다오');for(let i=0;i<4;i++)later(i*.14,()=>fxs(2,e.x,e.y,0,120+i*40,(120+i*40)*KD,.6,CY,.8));shake(12);hs=.12;return}
 if(e.st==='atk'){strikeBack(e,dt,d,a);if(e.st==='walk')e.cool=P2?rr(.5,.9):rr(.9,1.4);return}
 if(e.st==='cast'){const p=e.t;e.t+=dt;const on=t=>p<t&&e.t>=t;e.a+=wrap(a-e.a)*Math.min(1,dt*4);
  if(e.pt==='beads')for(const t of[.55,.95,1.35])if(on(t)){ring(e.x,e.y,P2?16:12,e.n++*.13+e.ph,P2?128:108);SND.play('mok')}
  if(e.pt==='spiral'){if(on(.05)){e.ga=rr(0,TAU);e.sg=R()<.5?1:-1;SND.play('mok');fxs(2,e.x,e.y,0,90,90*KD,.5,CY,.8)}if(e.t>.5&&e.t<2.7&&(e.wt=(e.wt||0)-dt)<=0){e.wt=.115;e.ga+=.30*e.sg;const n=P2?4:3;for(let i=0;i<n;i++)shoot('bead',e.x,e.y,e.ga+i/n*TAU,P2?112:98,11,3.4);if(R()<.3)SND.play('mok')}}
  if(e.pt==='heads'&&on(.6)){SND.play('roar');for(let i=0;i<(P2?5:3);i++)shoot('head',e.x,e.y,a+(i-(P2?2:1))*.7,70,15,5.5)}
  if(e.pt==='fall'&&on(.3))for(let i=0;i<(P2?9:6);i++){const q=i?[H.x+rr(-170,170),H.y+rr(-110,110)]:[H.x,H.y];if(DGN.at(LV,...q))HZ.push({x:q[0],y:q[1],r:46,t:-i*.17,d:1,dmg:22,fall:1})}
  if(e.pt==='call'&&on(.7)&&e.rm)for(let i=0;i<(P2?12:9);i++){const q=DGN.spot(LV,e.rm,H.x,H.y,80);spawn(i%4===3?'k':i%2?'g':'v',q[0],q[1],e.rm)}
  if(e.pt==='call')G.boss=e;
  if(e.t>e.pd){e.st='walk';e.cool=P2?rr(.4,.9):rr(.9,1.5)}return}
 e.a+=wrap(a-e.a)*Math.min(1,dt*5);e.w+=dt*k.wf;if(d>84){e.x+=Math.cos(a)*k.sp*(P2?1.35:1)*dt;e.y+=Math.sin(a)*k.sp*(P2?1.35:1)*KD*dt}
 if(e.jump){e.jump=0;aimSlam(e,d,a,96);return}
 if(e.cool>0||H.st==='dead')return;
 const L=['beads','heads','fall','spiral'];if(d<150)L.push('slam','slam');else L.push('warp');if(E.length<8)L.push('call');if(P2)L.push('warp','fall');const p=pickOf(L.filter(x=>x!==e.last));e.last=p;
 if(p==='slam')aimSlam(e,d,a,96);
 else if(p==='warp'){dust(efr(e),e.x,e.y,0,130,{to:CY,up:1.3});fxs(2,e.x,e.y,0,60,60*KD,.4,CY,.8);SND.play('dash');const b=rr(0,TAU);let q=[H.x+Math.cos(b)*70,H.y+Math.sin(b)*70*KD];if(!DGN.ok(LV,q[0],q[1],18)||!DGN.inside(e.rm,q[0],q[1],30))q=DGN.spot(LV,e.rm,H.x,H.y,60);e.x=e.lx=q[0];e.y=e.ly=q[1];e.sp=.62;e.jump=1}
 else cast(p,{beads:1.8,heads:1.2,fall:1.1,call:1.3,spiral:3}[p])}
// ---- things that fly, and marked ground
const shoot=(k,x,y,a,v,dmg,life)=>{if(EP.length<140)EP.push({k,x:x+Math.cos(a)*14,y:y+Math.sin(a)*14*KD,a,v,dmg,life,t:0,sd:R()*9})};
const ring=(x,y,n,o,v)=>{for(let i=0;i<n;i++)shoot('bead',x,y,o+i/n*TAU,v,12,3)};
const cutShot=p=>{p.dead=1;if(LV)tally(p.k==='shot'?'cutb':'cut');if(p.k==='shot'){SND.play('clank');fxs(5,p.x,p.y-15,rr(0,TAU),26,3,.12,[2.4,1.9,.9],1)}for(let i=0;i<5;i++)part(p.x,p.y,16,rr(-70,70),rr(-40,40),rr(20,90),.3,p.k==='bead'?[1.2,.8,.25]:CY,.3,1);H.soul=H.rage>0?H.soul:Math.min(100,H.soul+.4)};
// 바람: what it is depends on whose hands let it loose. From the bow and the charms it meets them, stays there and turns, drawing in whoever stands round it (1).
// From the sword it comes back to him and brings them along (2). Under the club the ground splits before it and throws them up (3)
const gust=(a,r,c)=>{if(!lvl('wind'))return;const w=hunt()||sham()?1:eosa()?3:2;FP.push({x:H.x,y:H.y,a,t:0,r,dm:w===1?(19+2*lvl('wind'))*deep():windDm(),set:new Set,c,w});if(w===3){const u=Math.cos(a),v=Math.sin(a)*KD,q=Math.atan2(v,u);for(let i=0;i<4;i++)later(i*.10,()=>fxs(6,H.x+u*(34+i*54),H.y+v*(34+i*54)-3+(i&1?4:-4),q+(i&1?.16:-.16),38,7,.50,c,1,[1,0,0,0]));SND.play('crack')}SND.play('dash')};
function gusted(p,e){if(p.w===1){if(p.dn||WD.length>=Math.min(lvl('wind'),sham()?2:3))return;p.dn=1;WD.push({x:e.x+Math.cos(p.a)*14,y:e.y+Math.sin(p.a)*9,a:p.a,t:0,k:.1,r:whirlR(),D:(1.4+.2*lvl('wind'))*(sham()?.75:1),dm:whirlDm(),c:p.c||[.80,1.08,1.0],s:rr(0,9)});SND.play('whirl')}
 else if(e.dead||e.k.big)return;else if(p.w===3)EOSA.toss(e,rr(24,42),windDm()*.6);
 else if(p.bk){const b=ang(e.x,e.y,H.x,H.y),v=Math.min(230,Math.max(0,dist(e.x,e.y,H.x,H.y)-42))*6.4;e.vx=Math.cos(b)*v;e.vy=Math.sin(b)*v*KD;e.st='hit';e.t=Math.max(e.t,.4)}}
function whirl(w,dt){w.t+=dt;w.k-=dt;{const x=w.x+Math.cos(w.a)*52*dt,y=w.y+Math.sin(w.a)*52*KD*dt;if(!LV||DGN.at(LV,x,y)){w.x=x;w.y=y}}const r=w.r*Math.min(1,w.t*6);for(const e of E){if(e.dead||e.k.big||e.sp>0||LV&&!e.see)continue;const d=dist(w.x,w.y,e.x,e.y);if(d>r+12)continue;const b=ang(e.x,e.y,w.x,w.y),v=d>12?cl(d*3.4,64,200):0,s=b+1.45;e.x+=(Math.cos(b)*v+Math.cos(s)*74)*dt;e.y+=(Math.sin(b)*v+Math.sin(s)*74)*KD*dt;e.wz=T+.12}
 if(w.k<=0){w.k+=.25;let n=0,q=0;for(const e of E)if(!e.dead&&e.sp<=0&&dist(w.x,w.y,e.x,e.y)<r+e.k.r){const h=e.hp;if(hurt(e,w.dm,rr(0,TAU),0,{spin:1,pw:1.1,nn:1,qt:1})){n++;q+=h-Math.max(0,e.hp)}}smash(w.x,w.y,r*.7);if(n){SND.play('hit',0);H.hits+=n;w.q=(w.q||0)+q}if((w.j=(w.j||0)+1)%2===0&&w.q>0){if(OPT.dmg)num(w.x+rr(-6,6),w.y-w.r*.9,w.q,0);w.q=0}}
 for(let i=0;i<2;i++){const b=rr(0,TAU),q=r*rr(.35,1);part(w.x+Math.cos(b)*q,w.y+Math.sin(b)*q*KD,rr(0,8),-Math.sin(b)*rr(70,130),Math.cos(b)*rr(44,80),rr(70,170),rr(.35,.7),R()<.6?[.34,.32,.29]:w.c,R()<.6?1:.4,rr(1.2,2.6),-10)}return w.t<w.D}
// those it holds are off their feet, one a little higher than the next
const aloft=e=>(e.wz>T?7+4*Math.sin(T*9+e.ph):0)+(e.lz||0);
function whirlDraw(w){const q=Math.min(1,w.t*6,(w.D-w.t)*4);if(q<=0)return;const r=w.r,h=r*1.12*(.55+.45*q),c=w.c;GFX.gfx(3,w.x,w.y,0,r*.7,r*.7*KD,0,0,.02,.02,.03,q);GFX.gfx(7,w.x,w.y,0,r*1.08*q,r*1.08*KD*q,.16,w.s-T*11,...c,.95);GFX.fx(17,w.x,w.y+4-h*.5,0,r*.74*(.5+.5*q),h*.5,T,w.s,...c,q);GFX.light(w.x,w.y+12,30,140,.26*c[0],.42*c[1],.46*c[2])}
function shots(dt){if(FO.length)foxFly(dt);
 live(EP,p=>{if(p.dead)return false;if(p.hd>T)return true;p.t+=dt;if(p.k==='fox'){p.a+=wrap(ang(p.x,p.y,H.x,H.y)-p.a)*Math.min(1,dt*(p.t<1.3?1.15:.2));p.v+=dt*16}if(p.k==='head'||p.k==='blade'){p.a+=wrap(ang(p.x,p.y,H.x,H.y)-p.a)*Math.min(1,dt*(p.k==='blade'?2.3:1.7));p.v+=dt*(p.k==='blade'?22:9)}p.x+=Math.cos(p.a)*p.v*dt;p.y+=Math.sin(p.a)*p.v*KD*dt;if(LV&&!DGN.at(LV,p.x,p.y))return false;if(p.k==='shot')for(const b of LV?LV.br:[])if(!b.gone&&(b.k==='geo'||b.k==='crate'||b.k==='drum')&&dist(p.x,p.y,b.x,b.y)<(b.r||13)){for(let i=0;i<5;i++)part(p.x,p.y,16,rr(-70,70),rr(-40,40),rr(20,90),.3,PART[b.k][i&1],1,1.4);if(b.k==='geo'&&--b.hp<1||b.k==='crate')breakIt(b,p.a,1);else SND.play('thud');return false}if(H.inv<=0&&H.st!=='dead'&&dist(p.x,p.y,H.x,H.y)<(p.k==='blade'||p.k==='blade2'?20:p.k==='head'?17:14)){hitHero(p.dmg,p.a);return false}return p.t<p.life});
 live(FP,p=>{p.t+=dt;const v=p.bk?600:430;if(p.bk){p.a=ang(p.x,p.y,H.x,H.y);if(H.st==='dead'||dist(p.x,p.y,H.x,H.y)<34)return false}p.x+=Math.cos(p.a)*v*dt;p.y+=Math.sin(p.a)*v*KD*dt;
  if(p.w===2&&!p.bk&&(p.t>=.5||LV&&!DGN.at(LV,p.x,p.y))){p.bk=1;p.t=0;p.set=new Set;SND.play('swing',1);return true}if(LV&&!p.bk&&!DGN.at(LV,p.x,p.y))return false;
  let n=0;for(const e of E)if(!e.dead&&!p.set.has(e)&&dist(p.x,p.y,e.x,e.y)<p.r*.7+e.k.r){p.set.add(e);if(hurt(e,p.dm,p.a,p.w===2?p.bk?0:40:110,{pw:1.3})){n++;gusted(p,e)}}
  if(p.w===3&&(p.sp=(p.sp||0)-dt)<=0){p.sp=.055;splat(p.x,p.y,rr(5,9),2);fxs(3,p.x,p.y-10,0,20,26,.2,MO,.8);for(let i=0;i<8;i++)part(p.x+rr(-12,12),p.y+rr(-6,6),2,rr(-60,60),rr(-36,36),rr(120,250),rr(.4,.7),i<3?MO:[.30,.27,.27],i<3?.4:1,rr(1.6,3.4))}
  smash(p.x,p.y,p.r*.6);if(n)SND.play('hit',n);return p.t<(p.bk?1.1:.5)});
 live(WD,w=>whirl(w,dt));
 live(HZ,h=>{const b=h.t;h.t+=dt;if(!h.dmg)return h.t<h.d;if(b<h.d&&h.t>=h.d){if(H.st==='roll'&&dist(h.x,h.y,H.ox,H.oy)<h.r&&(!h.fw||Math.abs(wrap(ang(h.x,h.y,H.ox,H.oy)-h.fa))<h.fw))dodged();if(h.fw){if(LV)smash(h.x,h.y,h.r,h.fa,h.fw*2);if(dist(h.x,h.y,H.x,H.y)<h.r&&Math.abs(wrap(ang(h.x,h.y,H.x,H.y)-h.fa))<h.fw)hitHero(h.dmg,ang(h.x,h.y,H.x,H.y));return false}if(h.lt){SND.play('tak');puff(h.x,h.y,2);if(R()<.3)shake(5)}else if(h.po){SND.play('splash');MEN.pool('pois',h.x,h.y,h.r,5);for(let i=0;i<8;i++)part(h.x,h.y,4,rr(-80,80),rr(-46,46),rr(40,120),.5,[.42,.95,.22],.4,1.5)}else if(h.cb)h.cb(h);else slamFx(h.x,h.y,h.r+6);if(LV)smash(h.x,h.y,h.r);if(h.pw){SND.play('bolt');fxs(3,h.x,h.y-12,0,h.r,h.r*.9,.25,EMB,1);burst(h.x,h.y,h.r+8,60*(1+G.depth*.36),EMB,{kb:280,stun:.4,fl:1})}if(dist(h.x,h.y,H.x,H.y)<h.r){const hp=H.hp;hitHero(h.dmg,ang(h.x,h.y,H.x,H.y));if(h.cn&&H.hp<hp){H.cn=h.cn<2?1:H.cn===h.cn-1?h.cn:0;if(H.cn>2&&H.st!=='dead')tally('three')}}}return h.t<h.d+(h.up?.6:h.fall===3?.9:0)})}
// while talking upright, the panel hides the lower part, so the view may pass the edge of the map
const LEAN=v=>Math.min(v,56);
// standing far back in a wide window the eye can see past the end of a small yard: then the yard stays in the middle, and what lies beyond is night
const hold=(v,m)=>m<0?m/2:cl(v,0,m);
const maxX=()=>WW-GFX.vw*(state==='talk'&&GFX.vh<GFX.vw?.5:1);
const maxY=()=>WH-GFX.vh*(state==='talk'&&GFX.vh>=GFX.vw?.34:1);
// ---- step
const spd=()=>H.st==='slip'||H.st==='ride'||H.st==='roll'||H.st==='dash'||H.st==='rush'||H.st==='blink'||H.st==='ram';
let fadeT=0;
const live=(A,f)=>{let n=0;for(const x of A)if(f(x))A[n++]=x;A.length=n};
function step(dt){T+=dt;fadeT-=dt;if(fadeT<=0){fadeT=.5;GFX.fade(.055)}let sd=dt;if(slow>0){slow-=dt;sd=dt*.32}if(hs>0){hs-=dt;sd=dt*.04}
 if(state==='play'||state==='over'){hero(sd);if(state==='play'&&H.st!=='dead'){if(LV){temple(sd);powers(sd)}else director(sd)}free(sd);if(hunt())wild(sd);if(sham())SHAM.step(sd);if(eosa())EOSA.step(sd);enemies(sd);shots(sd)}
 if(scene===1){innLife(dt);if(state==='inn')innStep(dt);else H.mv=false}
 if(COURT.ACT)COURT.scene(dt);else if(LV&&LV.pl===3)COURT.petals(sd);
 const q=[];for(const t of TQ){t[0]-=sd;if(t[0]<=0)q.push(t[1]);}TQ=TQ.filter(t=>t[0]>0);for(const f of q)f();
 const pd=Math.max(sd,dt*.25);
 live(S,s=>{s.t+=pd;if(s.fol){const k=s.fol;s.x+=(H.x-s.x)*k;s.y+=(H.y-15-s.y)*k}if(s.v){s.x+=Math.cos(s.rot)*s.v*pd;s.y+=Math.sin(s.rot)*s.v*pd}return s.t<s.life});
 live(P,p=>{p.t+=pd;p.x+=p.vx*pd;p.y+=p.vy*pd;p.z+=p.vz*pd;p.vz-=p.gr*pd;if(p.z<0){p.z=0;if(p.a>=1&&p.s>1.9&&R()<.35)splat(p.x,p.y,rr(2,4.5),0);p.vx=p.vy=0;p.vz=0;p.t+=pd*3}return p.t<p.life});
 live(AF,p=>{p.t+=pd;if(!p.half)return p.t<.22;p.x+=p.vx*pd;p.y+=p.vy*pd;p.z+=p.vz*pd;p.vz-=430*pd;if(p.z<0){p.z=0;p.vz*=-.3;p.vx*=.45;p.vy*=.45;p.vr*=.3}p.rot+=p.vr*pd;p.fl=Math.max(0,p.fl-pd*9);if(p.t>p.life*.3){const n=(DU.length<700?85:30)*pd;let k=n|0;if(R()<n-k)k++;if(k)dust(p.f,p.x,p.y,p.z,k,{ca:p.ca,rot:p.rot,vx:p.vx*.15})}return p.t<p.life});
 live(DR,d=>{d.t+=pd;if(d.bd)return true;if(d.vz||d.z>0){d.z+=d.vz*pd;d.vz-=420*pd;d.x+=d.vx*pd;d.y+=d.vy*pd;if(d.z<=0){d.z=0;d.vz=d.vz<-70?-d.vz*.35:0;if(!d.vz)d.vx=d.vy=0}}const q=dist(H.x,H.y,d.x,d.y);if(d.t>.6&&(q<48||d.g)&&H.st!=='dead'){if(!d.g)d.g=1;const v=(260+d.t*60)*pd/Math.max(q,1);d.x+=(H.x-d.x)*Math.min(1,v);d.y+=(H.y-d.y)*Math.min(1,v);if(q<14){gain(d.o);return false}}return true});
 MEN.mine(pd);
 live(ZN,z=>{z.t+=pd;if(z.t<0)return true;z.tk-=pd;if(R()<pd*22)part(z.x+rr(-9,9),z.y+rr(-4,4),rr(0,4),rr(-5,5),0,rr(26,60),rr(.25,.55),R()<.7?CY:[.7,1,.8],.05,1,-20);if(z.tk<=0){z.tk=.3;for(const e of E)if(!e.dead&&dist(z.x,z.y,e.x,e.y)<flameR()+e.k.r)hurt(e,tier('fire')>1?4:5,rr(0,TAU),12,{zn:z.g+1})}return z.t<flameT()});
 live(DU,d=>{d.t+=pd;if(d.t<0)return true;d.z+=d.vz*pd;d.vz+=34*pd;d.x+=(d.vx+Math.sin(d.t*7+d.ph)*7)*pd;d.vx*=1-pd*1.5;return d.t<d.life});
 if(!H.hide&&(H.st!=='dead'||H.t<2.2)){const n=(H.st==='dead'?80:H.rage>0?230:H.st==='roll'||H.st==='dash'?40:34+lv()*34)*pd;let k=n|0;if(R()<n-k)k++;if(k)dust(frame(),H.x,H.y,H.st==='roll'?rz():0,k,{top:1,life:H.rage>0?1.35:1.15,up:H.rage>0?1.35:.9,to:sham()?H.gd==='gen'?GG:H.gd==='mama'&&R()<.6?GR:VI:eosa()?H.rage>0&&R()<.5?BR:MO:H.rage>0?(R()<.6?RED:hunt()?AMD:CY):hunt()?AMD:CY});const g=myShine();if(g&&H.st!=='dead'){const n=(g>1?30:7)*pd;let k=n|0;if(R()<n-k)k++;if(k)glint(frame(),H.x,H.y,H.st==='roll'?rz():0,k,g)}}
 live(SO,s=>{s.t+=pd;if(s.t<0){s.z+=pd*26;return true}const dx=H.x-s.x,dy=H.y-s.y,d=Math.hypot(dx,dy);s.v+=pd*620;const a=Math.atan2(dy,dx);s.a+=wrap(a-s.a)*Math.min(1,pd*(s.bl?8+s.t*46:5+s.t*14));s.x+=Math.cos(s.a)*s.v*pd;s.y+=Math.sin(s.a)*s.v*pd;s.z+=(20-s.z)*pd*5;if(d<12||s.t>1.6){if(s.bl){if(H.st!=='dead'){if(H.hp<ST.hp){const v=Math.min(ST.hp-H.hp,ST.hp*.01);H.hp+=v;H.dn=(H.dn||0)+v}H.dw=.13;fxs(3,H.x,H.y-16,0,24,22,.14,RED,.6)}return false}if(H.rage<=0&&H.st!=='dead'){const o=H.soul;H.soul=Math.min(100,H.soul+.6*ST.soul);if((o/25|0)<(H.soul/25|0)){fxs(2,H.x,H.y-14,0,46,46,.4,CY,.6);if(H.soul>=100){SND.play('ready');say(kitNow().rage.n+' 준비')}}}SND.play('soul');return false}return true});
 live(Q,n=>{n.t+=dt;return n.t<.62});
 if(R()<dt*26){const c=cam;part(c.x+R()*GFX.vw,c.y+R()*GFX.vh+20,rr(0,40),rr(-16,-4),rr(-3,3),rr(4,16),rr(1.4,3),R()<.5?[.5,.2,.06]:[.10,.32,.3],.1,1,-2)}
 for(const f of FIRE)if(f[2]<30&&!f[5]&&(!LV||Math.abs(f[0]-H.x)<520&&Math.abs(f[1]-H.y)<420)&&R()<dt*9)part(f[0]+rr(-6,6),f[1],f[2]-2,rr(-9,5),0,rr(26,52),rr(.5,1.2),EMB,.05,1,-12);
 // camera
 // follows the feet and eases toward the walking direction only; aiming never swings the view
 if(COURT.ACT){cam.hurt=cam.rage=0;SND.mode(COURT.ACT.home?0:10);return}
 const vw=GFX.vw,vh=GFX.vh,ti=state==='title',lk=1-Math.exp(-dt*1.6);cam.lx+=((H.mv?inp.x*12:0)-cam.lx)*lk;cam.ly+=((H.mv?inp.y*8:0)-cam.ly)*lk;
 {const b=state==='play'&&LV&&G.boss&&!G.boss.dead&&dist(H.x,H.y,G.boss.x,G.boss.y)<330?G.boss:null,q=1-Math.exp(-dt*1.8);cam.bx=(cam.bx||0)+((b?cl((b.x-H.x)*.35,-LEAN(vw*.14),LEAN(vw*.14)):0)-(cam.bx||0))*q;cam.by=(cam.by||0)+((b?cl((b.y-H.y)*.55,-LEAN(vh*.17),LEAN(vh*.10)):0)-(cam.by||0))*q}
 const tk=state==='talk'&&whoT,wd=vw>vh,tx=tk?(H.x+whoT.x)/2-vw*(wd?.25:.5):H.x-vw/2+cam.lx+(cam.bx||0),ty=tk?(H.y+whoT.y)/2-22-vh*(wd?.5:.19):H.y-vh/2-(ti?vh*.10:12)+cam.ly+(cam.by||0)+(touch&&!ti&&!wd?vh*(scene===1?.02:.07):0),k=1-Math.exp(-dt*(spd()?4:5.5));cam.x+=(hold(tx,maxX())-cam.x)*k;cam.y+=(hold(ty,maxY())-cam.y)*k;cam.pz*=Math.exp(-dt*13);cam.ca*=Math.exp(-dt*10);cam.ln=Math.max(0,cam.ln-dt*4.5);cam.inv-=dt;cam.ik-=dt;const low=state==='play'&&H.hp<ST.hp*.3&&H.hp>0?.30+.18*Math.sin(T*7):0;cam.hurt=Math.max(low,(cam.hurt||0)-dt*2.8);live(BLOT,b=>(b.t+=dt)<1.5);cam.rage=(cam.rage||0)+((H.rage>0?1:0)-(cam.rage||0))*Math.min(1,dt*5);
 SND.mode(scene===1?3:state!=='play'&&state!=='power'||H.st==='dead'?0:H.rage>0||LV&&G.floor===3&&G.boss?[2,5,7,9][G.pl]:[1,4,6,8][G.pl])}
// ---- draw
let dkOn=0,dkOp=1;const dark=()=>{const on=state!=='title'&&scene===2&&(cur('blind')||G.dk>T)&&H.st!=='dead',op=cur('blind')?1:.62;if(on!==dkOn){dkOn=on;$('dark').hidden=!on}if(on){if(dkOp!==op){dkOp=op;$('dark').style.opacity=op}const x=(H.x-cam.x)/GFX.vw*100,y=(H.y-16-cam.y)/GFX.vh*100;$('dark').style.transform=`translate(${(x-50).toFixed(1)}%,${(y-50).toFixed(1)}%)`}};
function draw(){if(actV!==!!COURT.ACT)resee();dark();const c={x:cam.x,y:cam.y},K=OPT.shake,kt=T-cam.kt;if(K&&kt<.4){const q=cam.amp*Math.exp(-kt*11)*Math.cos(kt*38);c.x+=Math.cos(cam.ka)*q;c.y+=Math.sin(cam.ka)*q*.8}c.x=hold(c.x,maxX());c.y=hold(c.y,maxY());const vis=(x,y,m)=>x>c.x-m&&x<c.x+GFX.vw+m&&y>c.y-m&&y<c.y+GFX.vh+m*1.6;
 for(const p of PROPS)if(vis(p[1],p[2],200))GFX.spr(SPR[p[0]],p[1],p[2]);if(LV)for(const b of LV.br)if(vis(b.x,b.y,40)){if(!b.gone){GFX.spr(SPR['p_'+b.k],b.x,b.y);if(b.k==='powder'){GFX.light(b.x+2,b.y+4,24,46,.5,.24,.07);if(R()<.06)part(b.x+3,b.y,24,rr(-10,10),0,rr(14,34),.4,[1.6,.8,.2],.1,1,40)}}else if(b.k!=='powder')GFX.spr(SPR['p_'+b.k+'_x'],b.x,b.y-(b.k==='drum'?0:3))}if(LV&&LV.rg)BEOM.drawGrass(c);if(scene===1)drawInn(vis);if(COURT.ACT)COURT.drawAct(vis);else if(LV)drawTemple(vis);
 const sw=H.rage>0?1:lv()/4,hv=dirOf(H.a);if(H.hide){}else if(sham())GFX.light(H.x,H.y+12,30,124+sw*36,.38+sw*.08,.30+sw*.04,.50+sw*.22);else if(eosa())GFX.light(H.x,H.y+12,30,128+sw*36,.32+sw*.06,.38+sw*.08,.56+sw*.20);else GFX.light(H.x+Math.cos(H.a)*16,H.y+10,30,124+sw*40,.34+sw*.12+(H.rage>0?.8:0),.60+sw*.45-(H.rage>0?.1:0),.62+sw*.38-(H.rage>0?.1:0));
 if(myShine()>1&&H.st!=='dead')GFX.light(H.x+Math.cos(H.a)*20,H.y+8,16,66,.10,.46,.38);
 for(const f of FIRE)if(vis(f[0],f[1],f[3])){const k=f[4]*(.86+.14*Math.sin(T*11+f[0])*Math.sin(T*7.3+f[1]));GFX.light(f[0],f[1]+7,f[2],f[3],k*1.25,k*.62,k*.22)}
 MEN.mineGround(vis);MEN.mineAbove(vis);
 for(const z of ZN)if(z.t>0&&vis(z.x,z.y,30)){const k=Math.min(1,(flameT()-z.t)*2)*(tier('fire')>1?Math.max(.2,.5-ZN.length*.004):1),w=flameR()+3;GFX.gfx(3,z.x,z.y,0,w,w*.6,0,0,.08*k,.5*k,.4*k,1)}for(let i=0;i<ZN.length;i+=5)GFX.light(ZN[i].x,ZN[i].y+6,18,70,.1,.5,.42);
 for(const d of DR){const c=RC[d.o.r],b=Math.sin(T*4+d.x)*2;if(d.bd){GFX.spr(SPR[WEAR.pic(d.o)],d.x,d.y,d.z);GFX.gfx(3,d.x,d.y,0,18,11,0,0,c[0]*.3,c[1]*.3,c[2]*.3,1);continue}GFX.spr(SPR[WEAR.pic(d.o)],d.x,d.y,d.z+8+(d.z<=0?b+2:0));GFX.gfx(3,d.x,d.y,0,22,13,0,0,c[0]*.5,c[1]*.5,c[2]*.5,1);if(d.o.r)for(let i=0;i<(d.o.r>2?26:d.o.r>1?17:9);i++)GFX.gfx(0,d.x-1,d.y-22-i*5,0,d.o.r>2?1.6:1,2.6,0,0,c[0]*(1-i/28),c[1]*(1-i/28),c[2]*(1-i/28),.25);if(d.o.r>1)GFX.light(d.x,d.y+8,20,64,c[0]*.6,c[1]*.6,c[2]*.6)}
 let nl=0;for(const s of S){if((s.k===1||s.k===6||s.k===2)&&nl<8){const q=1-s.t/s.life;nl++;GFX.light(s.x+(s.k===1?Math.cos(s.rot)*s.sx*.5:0),s.y+20,22,s.sx*1.4+30,s.c[0]*q*.55,s.c[1]*q*.55,s.c[2]*q*.55)}}
 for(const e of E){if(!vis(e.x,e.y,e.k.big?90:60))continue;if(e.k.ai){const Q=e.k.un?COURT:e.k.hm?MEN:BEOM;Q.mood(e);if(Q.hideDraw(e))continue}const o=e.k.big;const sp=Math.max(0,e.sp);const z=e.jz?e.jz:e.wz>T||e.lz>0?aloft(e):(e.id==='d'||e.id==='k')&&e.st==='atk'?Math.max(0,Math.sin(cl((e.t-.14)/.26,0,1)*Math.PI)*11):0;GFX.spr(efr(e),e.x+(e.jx?rr(-2,2):0),e.y,z-(sp>0?sp*8:0),e.lz>0?Math.sin(T*7+e.ph*3)*Math.min(.9,e.lz*.035):0,e.fl*(o?.12:.5),sp>0?sp*1.02:0,0,999,e.q?1.3:1,e.st==='atk'&&e.t<e.k.at[0]&&(e.t*18|0)%2===0?1:e.fz>0?2:e.cu>T?12:e.tn);if(o&&e.wu>T&&sp<=0)gashes(e,z);if(sp>0)GFX.gfx(3,e.x,e.y,0,o?60:16,(o?60:16)*KD,0,0,.05,.3,.28,sp);if((e.q||e.k.nm)&&sp<=0){const c=e.k.nm?e.k.nm.c:ODD[e.q].c,w=.8+.2*Math.sin(T*6+e.ph);GFX.gfx(3,e.x,e.y,0,32*w,32*w*KD,0,0,...c,1);GFX.gfx(2,e.x,e.y,0,25,25*KD,.45,0,...c,1);GFX.fx(3,e.x,e.y-20,0,20,27,.2,0,...c,e.k.nm?.05:.32+.12*Math.sin(T*6+e.ph));for(let i=0;i<3;i++){const b=T*2.6+e.ph+i*TAU/3;GFX.fx(4,e.x+Math.cos(b)*17,e.y-18+Math.sin(b)*7,-Math.PI/2,9,6,0,e.ph+i,...c,.95)}GFX.light(e.x,e.y+(e.k.nm?26:12),e.k.nm?46:24,e.k.nm?100:70,...c.map(v=>e.k.nm?.34+v*.10:v*.7));if(R()<.4)part(e.x+rr(-9,9),e.y,rr(2,34),0,0,rr(25,50),.5,c,.2,1,-20)}if(e.mad>0&&(e.mad>1||(e.mad*10|0)%2)){const b=Math.sin(T*7+e.ph);GFX.fx(4,e.x,e.y-39+b,-Math.PI/2,9,6,0,e.ph*3,...RED,.95);GFX.gfx(3,e.x,e.y,0,17,10,0,0,.5,.06,.03,1)}if(o){if(sp<=0)e.id==='z'?GFX.light(e.x,e.y+16,70,130,.16,.62,.54):e.id==='L'?GFX.light(e.x,e.y+26,80,170,.62,.36,.13):e.k.hm?GFX.light(e.x,e.y+24,64,130,.50,.30,.16):e.k.un?GFX.light(e.x,e.y+24,64,130,.34,.32,.42):GFX.light(e.x,e.y+20,50,90,.55,.12,.08);const ht=e.k.at[0]+e.k.at[1]+e.k.at[2];if(e.st==='atk'&&e.t<ht+.02)GFX.gfx(10,e.tx,e.ty,0,66,66*KD,cl(e.t/ht,0,1),0,.9,.12,.06,1)}}
 for(const g of AL)if(vis(g.x,g.y,60)){const d=dirOf(g.a);const f=g.tc?SPR[g.k>0?'tc_bite':'tc_run'][d][g.k>0?2:(g.w|0)%6]:g.gk?g.k>0?SPR[g.gk.a][d][Math.min(3,SPR[g.gk.a][d].length-1)]:SPR[g.gk.w][d][(g.w|0)%SPR[g.gk.w][d].length]:g.k>0?SPR.h_a1[d][3]:g.mv?SPR.h_run[d][(g.w|0)%8]:SPR.h_idle[d][0];GFX.spr(f,g.x,g.y,g.tc?3:0,0,.12,g.t<.4?1-g.t/.4:g.nk?.05:.22,0,999,1,g.nk?10:g.tc?0:2);GFX.light(g.x,g.y+12,24,70,.1,.5,.45)}if(BD)storm(BD.x,BD.y,bladeR(),Math.min(1,BD.g*12,BD.t*8),...(H.rage>0?RAGED:[SOFT]));for(const e of E)if(e.pt==='dance'&&e.st==='cast'&&e.t>.55&&e.t<2.9&&vis(e.x,e.y,120))storm(e.x,e.y,90,Math.min(1,(e.t-.55)*7,(2.9-e.t)*7),...RAGED)
 if(!COURT.ACT){drawOwners();if(hunt())drawWild(vis);if(sham())SHAM.draw(vis);if(eosa())EOSA.draw(vis)}
 for(const p of AF){if(!vis(p.x,p.y,60))continue;if(p.half){const q=cl((p.t/p.life-.35)/.65,0,1);GFX.spr(p.f,p.x,p.y,p.z,p.rot,p.fl*.25,q*1.02+.002,p.ca,p.cd)}else GFX.spr(p.f,p.x,p.y,p.z,0,0,.25+p.t/.22*.8,0,999,1,p.tn||(hunt()?5:2))}
 if(H.qk&&!H.qk.dead)cue_(H.qk);if(H.st==='spin'&&mang())storm(H.x,H.y,danceR(),Math.min(1,H.t*7),...(H.rage>0?RAGED:[SOFT]))
 if(!H.hide)GFX.spr(frame(),H.x,H.y,sham()||eosa()?H.jz||0:H.st==='roll'?rz()*(hunt()?1.5:1):H.st==='atk'&&H.combo===3?Math.max(0,Math.sin(cl(H.t/.2,0,1)*Math.PI)*12):0,0,H.flash*.6,eosa()&&H.hd>T&&H.st!=='slip'?.46:0,0,999,1,hunt()?3.5:sham()?3.9:eosa()?H.rage>0?3.5:3.12:3);
 for(const s of S){const t=s.t/s.life;(s.g?GFX.gfx:GFX.fx)(s.k,s.x,s.y,s.rot,s.sx,s.sy,t,s.sd,s.c[0],s.c[1],s.c[2],s.k===4?s.a*(1-t):s.k===18?s.a*Math.min(1,(1-t)*3):s.a,...s.p)}
 for(const p of P){const q=p.t/p.life;if(p.k===5)GFX.fx(5,p.x,p.y-p.z,Math.atan2(p.vy-p.vz*.82,p.vx),9*(1-q)+2,p.s*.8,0,0,...p.c,1.6*(1-q));else{const f=p.a<.5?(1-q)*1.5:1,h=Math.max(.5,p.s*(p.a<.5?1:1-q*.4))*.5;GFX.fx(0,p.x,p.y-p.z,0,h,h,0,0,p.c[0]*f,p.c[1]*f,p.c[2]*f,p.a)}}
 for(const d of DU){if(d.t<0||!vis(d.x,d.y-d.z,8))continue;const q=d.t/d.life,m=Math.min(1,q*1.5),f=q>.72?(1-q)/.28*.8+.2:1;GFX.fx(0,d.x,d.y-d.z,0,.5,.5,0,0,(d.c[0]*(1-m)+d.to[0]*.8*m)*f,(d.c[1]*(1-m)+d.to[1]*.8*m)*f,(d.c[2]*(1-m)+d.to[2]*.8*m)*f,q>.72?.5:1)}
 for(const s of SO)if(s.bl)drop_(s);else GFX.fx(4,s.x,s.y-s.z,s.t<0?-Math.PI/2:s.a,s.t<0?7:10,s.t<0?5:6,0,s.v%9,...(eosa()?MO:CY),.75);
 const L=hunt()||sham()||eosa()||H.hide?0:lv();for(let i=0;i<L;i++){const a=T*2.1+i/L*TAU,x=H.x+Math.cos(a)*27,y=H.y-24+Math.sin(a)*13+Math.sin(T*3+i)*2;if(H.st!=='dead')GFX.fx(4,x,y,Math.atan2(Math.cos(a)*13,-Math.sin(a)*27),11,7,0,i*3,...(H.rage>0&&i%2?RED:CY),Math.sin(a)<-.2?.45:.85)}
 for(const f of FIRE){if(!vis(f[0],f[1],70))continue;const k=.5+.1*Math.sin(T*9+f[0]),fl=LV?!f[5]:f[1]>220;if(f[2]<30&&fl)for(let i=0;i<9;i++){const u=(T*1.5+i*.137+f[0])%1,w=5.5*(1-u)+.6;GFX.fx(0,f[0]+Math.sin(i*2.4+T*3)*5*(1-u*.7),f[1]-15-u*21,0,w*.5,w*.6,0,0,1.5*(1-u*.3),.72*(1-u*.85),.18*(1-u),.2)}if(fl)GFX.fx(3,f[0],f[1]-f[2]*.8,0,52,46,0,0,.42*k,.18*k,.05*k,1)}
 for(const n of Q){const q=n.t/.62,z=n.z+22*(1-Math.pow(1-q,3)),pop=n.t<.05&&n.big?3:n.big?2:1;if(q>.8&&(n.t*40|0)%2)continue;n.hl?GFX.num(n.x,n.y-z-8,n.v,pop,.55,1.5,.6,1):n.rd?GFX.num(n.x,n.y-z,n.v,n.t<.05?3:2,1.9,.42,.30,1):GFX.num(n.x,n.y-z-(n.big?8:0),n.v,pop,n.big?1.7:1.1,n.big?1.05:1.1,n.big?.28:1,1)}
 for(const b of BLOT)GFX.fx(9,c.x+b.u*GFX.vw,c.y+b.v*GFX.vh+b.t*b.t*9,0,b.r,b.r,0,b.sd,.10,.004,.012,Math.min(.93,(1.5-b.t)*1.6));
 if(scene===1)tags(c);
 GFX.vio=COURT.ACT&&!eosa()?0:vioOf();GFX.render({cx:c.x,cy:c.y,t:T,rage:cam.rage||0,hurt:cam.hurt||0,fx:cl((H.x-c.x)/GFX.vw,.1,.9),fy:cl((H.y-20-c.y)/GFX.vh,.1,.9),punch:K?cam.pz:0,ang:0,ca:K?cam.ca:0,lines:K?cam.ln:0,inv:cam.inv>0?1:0})}
// ---- interface
let sayT=0;const say=(t,b='')=>{$('say1').textContent=t;$('say2').textContent=b;$('say').className='on';sayT=b?2:1.3};
const set=(id,k,v)=>{if(shown[id+k]===v)return;shown[id+k]=v;if(k==='text')$(id).textContent=v;else if(k==='cls')$(id).className=v;else if(k==='data-two')$(id).dataset.two=v;else $(id).style.setProperty(k,v)};
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const CDM={roll:.8,dash:2.4,spin:6,pull:7},CDH={roll:1.1,dash:3,spin:5,pull:7},CDS={roll:1.15,dash:3,spin:6,pull:6},cdOf=()=>hunt()?CDH:sham()?CDS:eosa()?EOSA.CD:CDM;
// a sprite frame drawn into its own canvas
const icon=(f,c=mk('canvas'),pad=0)=>{const w=f[2]+pad*2,h=f[3]+pad*2;c.width=w;c.height=h;const x=c.getContext('2d'),d=x.createImageData(f[2],f[3]),I=GFX.pixOf(f);for(let j=0;j<f[3];j++){const a=((f[1]+j)*I.width+f[0])*4;d.data.set(I.data.subarray(a,a+f[2]*4),j*f[2]*4)}for(let i=3;i<d.data.length;i+=4)if(d.data[i])d.data[i]=255;x.putImageData(d,pad,pad);return c};
// the crack that a failed blow leaves: a dark line with embers showing through it
const RIFT=[[0,1],[-1,1],[0,1],[-1,0],[-1,1],[0,1],[1,1],[0,1],[-1,1],[-1,0],[0,1],[-1,1],[0,1],[-1,1]],rift=c=>{const x=c.getContext('2d'),L=[];let X=c.width*.62|0,Y=c.height*.14|0;for(const[a,b]of RIFT){L.push([X,Y]);X+=a;Y+=b}L.push([X,Y]);const p=L[4],q=L[9],br=[[p[0]+1,p[1]+1],[p[0]+2,p[1]+2],[p[0]+3,p[1]+2],[q[0]-1,q[1]+1],[q[0]-2,q[1]+1]],put=(A,k)=>{x.fillStyle=k;for(const[a,b]of A)x.fillRect(a,b,1,1)};put([...L.map(([a,b])=>[a+1,b]),...br.map(([a,b])=>[a,b+1])],'#ff7d4a');put([...L,...br],'#0a0710')};
const itemIcon=o=>{const c=icon(SPR[WEAR.pic(o)]),x=c.getContext('2d'),d=x.getImageData(0,0,c.width,c.height);WEAR.tint(o,d.data);x.putImageData(d,0,0);if(o.ck)rift(c);return c};
const toast=o=>{const t=mk('div','toast');t.style.color=RAR[o.r].c;t.append(itemIcon(o),o.n);if(better(o))t.append(mk('i','up','▲'));const w=$('toasts');w.prepend(t);while(w.children.length>3)w.lastChild.remove();setTimeout(()=>t.remove(),2600)};
function hud(dt){kitUI();if(sham())set('ghn','text',`${SHAM.count()}/${SHAM.cap()}`);else if(eosa())set('ghn','text',`${H.ma|0}/${EOSA.cap()}`);set('hp','--v',(H.hp/ST.hp).toFixed(2));set('hp','cls',H.hp<ST.hp*.3?'bar px low':'bar px');set('hpn','text',`${Math.max(0,Math.ceil(H.hp))} / ${ST.hp}`);tips(dt);set('soul','--v',(H.soul/100).toFixed(2));set('kills','text',String(G.kills));set('combo','text',H.hits>4?H.hits+' 연속':'');set('loot','text',String(SAVE.run.length));
 for(const k in CDM){const f=k==='dash'?dashFree():k==='spin'?snareFree():0,c=Math.max(0,H.cd[k]-f);set('b-'+k,'--c',Math.min(1,c/cdOf()[k]/ST.cd/(k==='roll'?rollK():1)).toFixed(2));set('b-'+k,'data-two',!f||c>0?'':H.cd[k]>0?'1':'2');set('b-'+k+'-n','text',c>.95?String(Math.ceil(c)):'')}for(const k in SKO)if(k!=='soul')set('b-'+k+'-l','text',ST.sk[k]?'+'+ST.sk[k]:'');
 set('b-rage','--c',(1-H.soul/100).toFixed(2));set('b-rage','cls',(H.soul>=100&&H.rage<=0?'sk ready':'sk')+(TP.k&&TP.k[5]==='b-rage'?' hint':''));const b=G.boss;set('boss','cls',b&&state==='play'?'on':'');if(LV)hudTemple();if(b){set('bossn','text',b.k.n);set('bossl','--n',b.id==='R'&&b.lf>0?b.lf:0)}if(b)set('bosshp','--v',Math.max(0,b.hp/b.mx).toFixed(2));set('bossw','--n',b&&b.wu>T?b.wo:0);{const k=H.qk?H.dg?2:1:0;if(k!==qkOn){qkOn=k;const L=$('b-atk').classList;L.toggle('go',k>0);L.toggle('gd',k>1)}const l=k&&H.cd.spin<=0&&SAVE.nk.spin!=='clown'?1:0;if(l!==lpOn){lpOn=l;$('b-spin').classList.toggle('go',l>0)}}if(sayT>0){sayT-=dt;if(sayT<=0)$('say').className=''}}
const atHome=()=>state==='title'||state==='menu'&&from==='title';
// behind the first screen: the painted night, or, once a story has been brought to its end, the place where it ended. That comes in when its pictures have
const homeLive=()=>!!(COURT.ACT&&COURT.ACT.home),homePic=()=>{if(!window.GAME||!GAME.ready)return;const k=atHome()?COURT.homeOn():'';if(!k){if(homeLive())COURT.ACT=null;app.classList.remove('live');return}
 if(!COURT.ready()){COURT.load().then(homePic,()=>{});return}const a=COURT.ACT;if(!a||!a.home||a.k!==k||a.h!==SAVE.hero)COURT.stage(k,1);app.classList.add('live')};
// pages that jump up during a fight wait a moment, so that a finger still hammering the attack button cannot choose for you
let holdT=0;const show=s=>{state=s;if(s!=='menu')LOOK.shut();if(window.GAME&&GAME.ready)dHold();$('note').className='';if(s==='power'||s==='fork'||s==='over'){app.classList.add('hold');clearTimeout(holdT);holdT=setTimeout(()=>app.classList.remove('hold'),420)}document.body.dataset.s=s;app.classList.toggle('home',atHome());homePic();if(window.GAME&&(s==='play'||s==='inn'))goOn();if(SYNC.found)twoSaves();if(s==='title')homeText()};
// the account and this device answer: show it, and redraw whatever page is open
const refresh=()=>{if(!WEAR.has(SAVE.hero)&&window.GAME&&GAME.ready){WEAR.load(SAVE.hero).then(()=>{GFX.vio=vioOf();refresh()},()=>note('그림을 불러오지 못했어요. 연결을 확인하고 게임을 다시 열어 주세요','bad'));return}ST=wear();WEAR.dress(SAVE.eq);kitUI();if(GFX&&lw)layout();if(state==='title')homeText();else if(state==='inn')innHud();else if(state==='talk')leave();else if(state==='menu'&&from!=='run')drawMenu();else if(state==='pick'){if(pkFrom==='new'&&hasProgress(SAVE))show('title');else{pkId=SAVE.hero;PICK.clear();PICK.to(pkId);drawPick()}}};
const twoSaves=()=>{if(askNo||!SYNC.found||!['title','inn'].includes(state))return;const d=SYNC.found.save,L=x=>`${x.runs||0}판, ${won(x.coin||0)}`;ask('저장이 두 개 있어요',`계정에 있는 것: ${L(d)}. 이 기기에 있는 것: ${L(SAVE)}. 어느 쪽으로 이어서 할까요?`,'계정에 있는 것',()=>{SYNC.choose(true)},'이 기기에 있는 것',()=>{SYNC.choose(false)})};
// ---- older records, the save code, beginning again: in the settings, but not in the middle of a fight
const when=t=>{const d=new Date(t),n=new Date(),h=`${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}`;return d.toDateString()===n.toDateString()?`오늘 ${h}`:`${d.getFullYear()!==n.getFullYear()?d.getFullYear()+'년 ':''}${d.getMonth()+1}월 ${d.getDate()}일 ${h}`},
 brief=s=>`${(HEROES.find(h=>h.id===s.hero)||HEROES[0]).n}, ${s.runs||0}판, ${won(s.coin||0).replace(' ','\u00a0')}${s.now?', 싸우던 중':''}`,WHY={other:'다른 기기에 있던 기록',pick:'고르지 않은 기록'};
let bkN=0,bkWait=false;function drawKeep(){const B=$('bk'),n=++bkN;bkWait=false;B.textContent='';if(from==='run'){B.append(mk('p','dim','지난 기록과 저장 코드는 주막이나 첫 화면에서 쓸 수 있어요.'));return}
 const list=mk('div'),wait=mk('p','dim','불러오는 중이에요.');list.append(wait);B.append(mk('h4','','지난 기록'),mk('p','dim','날마다 처음 켤 때 하나씩, 3개까지 저절로 남아요.'),list);
 const row=(d,t,sm,sp)=>{const r=mk('div','bkr'+(sp?' sp':'')),x=mk('div'),b=mk('button','alt px',sp?'되찾기':'되돌리기');x.append(mk('strong','',t),mk('small','',sm));b.setAttribute('aria-label',`${t}, ${sm}, ${b.textContent}`);b.onclick=()=>{SND.play('click');takeBack(d,sp)};r.append(x,b);return r};
 SYNC.past().then(({days,spare})=>{if(n!==bkN)return;wait.remove();if(spare)list.append(row(spare,WHY[spare.why]||'바꾸기 전 기록',`${when(spare.t)}. ${brief(spare.save)}`,1));for(const d of days)list.append(row(d,when(d.t),brief(d.save)));if(!spare&&!days.length)list.append(mk('p','dim','아직 남은 기록이 없어요.'))},()=>{if(n!==bkN)return;bkWait=true;wait.textContent=SYNC.st==='wait'?'계정에 연결되면 보여요.':'지난 기록을 불러오지 못했어요. 연결을 확인하고 다시 열어 주세요.'});
 const g=mk('div','two2'),a=mk('button','alt px','저장 코드 꺼내기'),b=mk('button','alt px','저장 코드 넣기'),z=mk('button','alt px','처음부터 다시 하기'),old=hasProgress(SAVE);z.id='o-new';a.disabled=z.disabled=!old;a.onclick=()=>{SND.play('click');codeOut()};b.onclick=()=>{SND.play('click');codeIn()};z.onclick=()=>{SND.play('click');ask('처음부터 다시 할까요?','장비, 엽전, 업적이 모두 없어지고 인물 고르기부터 시작해요. 소리와 화면 설정은 그대로예요. 지금 기록은 "바꾸기 전 기록"으로 남아서 되찾을 수 있어요.','처음부터 한다',()=>swapTo(null,'reset',()=>'처음부터 다시 시작해요'),'그만둔다')};
 g.append(a,b);B.append(mk('h4','','저장 코드'),mk('p','dim','기록을 글자로 꺼내 두었다가, 다른 계정이나 기기에서 넣을 수 있어요.'),g,z)}
// nothing can be pressed while the record is being changed; then everything begins again from the first screen
async function swapTo(d,why,say){askMust=true;askNo=()=>{};$('q-t').textContent='기록을 바꾸는 중이에요';$('q-d').textContent='잠시만 기다려 주세요.';$('ask').classList.add('busy');$('ask').hidden=false;const r=await SYNC.swap(d,why);$('ask').hidden=true;$('ask').classList.remove('busy');askNo=null;askMust=false;
 if(!r){SND.play('click');note('계정에 연결되지 않아서 바꾸지 않았어요. 잠시 뒤에 다시 해 주세요','bad');return}fadeIn();HOME.replay();show('title');refresh();SND.play('gong');note(say()+(r.gone?`. 깨졌거나 녹인 장비 ${r.gone}개는 돌아오지 않았어요`:''),'good')}
const takeBack=(d,sp)=>{const t=when(d.t);ask(sp?'이 기록을 되찾을까요?':`${t} 기록으로 되돌릴까요?`,`${sp?t+'. ':''}${brief(d.save)}. ${hasProgress(SAVE)?'지금 기록은 "바꾸기 전 기록"으로 남아요. ':''}벼리다 생긴 금과 깨진 장비는 되돌려도 그대로예요.`,sp?'되찾는다':'되돌린다',()=>swapTo(d,sp?'back':'day',()=>`${t} 기록으로 바꿨어요`),'그만둔다')};
let codeOn=null;const codeBox=(h,d,y,out)=>{const t=$('c-t');$('c-h').textContent=h;$('c-d').textContent=d;$('c-y').textContent=y;$('c-m').textContent='';$('c-m').className='';t.value='';t.readOnly=out;t.placeholder=out?'':'여기를 길게 눌러 붙여넣기';$('code').hidden=false;codeOn=out?'out':'in'},codeSay=(t,c)=>{$('c-m').textContent=t;$('c-m').className=c};
const codeShut=()=>{if(!codeOn)return;const was=codeOn;codeOn=null;$('c-t').blur();$('c-t').value='';$('code').hidden=true;scrollTo(0,0);if(was==='in')setTimeout(()=>dispatchEvent(new Event('resize')),350)}; // the keyboard of the phone goes down slowly
async function codeOut(){codeBox('저장 코드',`${brief(SAVE)}. 복사해서 메모장 같은 곳에 붙여 두세요.`,'복사하기',true);$('c-y').disabled=true;const s=await CODE.make();if(codeOn!=='out')return;$('c-t').value=s;$('c-y').disabled=false;codeSay(`모두 ${s.length.toLocaleString()}자예요.`,'')}
const codeIn=()=>{codeBox('저장 코드 넣기','복사해 둔 코드를 붙여 주세요. 바꾸기 전에 어떤 기록인지 먼저 보여 줘요.','확인하기',false);$('c-y').disabled=false};
const BADC={none:'저장 코드가 아니에요. MANG로 시작하는 글자를 처음부터 끝까지 붙여 주세요.',cut:'코드가 중간에 잘렸거나 바뀌었어요. 처음부터 끝까지 다시 복사해 주세요.',old:'이 기기의 브라우저가 오래돼서 이 코드를 풀지 못해요. 업데이트한 뒤 다시 해 주세요.',odd:'코드는 맞는데 안에 든 기록을 읽지 못했어요.'};
$('c-n').onclick=()=>{SND.play('click');codeShut()};$('code').onclick=e=>{if(e.target===$('code')&&codeOn==='out')codeShut()};
$('c-t').onfocus=()=>{if(codeOn==='out')$('c-t').select()};$('c-t').onblur=()=>scrollTo(0,0);$('c-t').oninput=()=>codeSay('','');
$('c-y').onclick=async()=>{const t=$('c-t');if(codeOn==='out'){let ok=false;try{await navigator.clipboard.writeText(t.value);ok=true}catch(e){try{t.focus();t.select();t.setSelectionRange(0,t.value.length);ok=document.execCommand('copy')}catch(_){}}SND.play(ok?'coin':'click');return codeSay(ok?'복사했어요. 메모장에 붙여 두세요.':'자동 복사가 막혀 있어요. 위 글자를 길게 눌러 전체 선택하고 복사해 주세요.',ok?'ok':'warn')}
 SND.play('click');$('c-y').disabled=true;const d=await CODE.read(t.value);if(codeOn!=='in')return;$('c-y').disabled=false;if(d.bad)return codeSay(t.value.trim()?BADC[d.bad]:'먼저 코드를 붙여 주세요.','warn');codeShut();
 ask('이 기록으로 바꿀까요?',`${d.t?when(d.t)+'. ':''}${brief(d.save)}.${hasProgress(SAVE)?` 지금 기록은 ${brief(SAVE)}. "바꾸기 전 기록"으로 남아서 되찾을 수 있어요.`:''}`,'바꾼다',()=>swapTo(d,'code',()=>'저장 코드의 기록으로 바꿨어요'),'그만둔다')};
const saveText=()=>{const t=new Date(SYNC.at),h=`${t.getHours()}:${String(t.getMinutes()).padStart(2,'0')}`;$('o-save').textContent={wait:'계정에 연결하는 중이에요.',ok:SYNC.at?`계정에 저장됐어요. 마지막 저장 ${h}`:'계정에 연결됐어요. 지금부터 자동으로 저장돼요.',bad:'계정에 저장하지 못해 다시 시도하고 있어요. 그동안은 이 기기에 저장돼요.',none:'이 기기에만 저장돼요. 앱이나 브라우저가 지우면 사라질 수 있어요.'}[SYNC.st];$('o-save').className=SYNC.st==='ok'?'ok':SYNC.st==='wait'?'dim':'warn'};
SYNC.change=()=>{if(!GAME.ready)return;saveText();if(bkWait&&SYNC.st==='ok'&&state==='menu'&&tab==='set')drawKeep();if(SYNC.took){const o=SYNC.took;SYNC.took=null;if(!hadOpt){Object.assign(OPT,o);keep(true);paint();layout()}refresh()}if(SYNC.moved){SYNC.moved=false;refresh();note('다른 기기에서 이어서 한 저장을 불러왔어요','good')}if(SYNC.found)twoSaves();else if(state==='title'&&!going)homeText()};
const homeText=()=>{const old=hasProgress(SAVE),n=SAVE.now,np=PLACES[n&&n.pl||0];$('go').textContent=old?'이어하기':'시작하기';$('h-s').textContent=n?`${HEROES[hix()].n}, ${np.n} ${np.area[n.f]}에서 싸우던 중`:old?`${HEROES[hix()].n}, ${SAVE.runs}판 다녀옴, ${won(SAVE.coin)}`:SYNC.st==='wait'?'저장을 확인하는 중':'';const b=HOME.box;if(b){app.style.setProperty('--ty',Math.round((b.ly+(b.up?95:94))*b.k/zoom)+'px');app.style.setProperty('--tx',Math.round((b.lx+2)*b.k/zoom)+'px')}};
// ---- a run: three areas of the temple, then the abbot
// what is needed to go on with a run after the app was closed: the area starts over, everything gathered stays
let inRun=false;beforeStore=()=>{if(inRun)SAVE.now={pl:G.pl,f:G.floor,loop:G.loop,pw:{...G.pw},kills:G.kills,best:G.best,time:Math.round(G.time),won:G.won,nb:G.nb,nc:G.nc,cu:G.cu,nf:G.nf,nd:G.nd,hi:G.hi,hj:G.hj,gd:H.gd||'',t0:Math.round(G.t0),ch:G.ch||'',revived:G.revived,id0:G.id0,hp:Math.max(0,Math.round(H.hp)),soul:Math.round(H.soul),dens,fork:state==='fork'||state==='fin',dead:state==='over'}};
function resume(){const n=SAVE.now;SND.init();reset();boarArt();G.pl=n.pl||0;for(const k of['loop','kills','best','time','won','nb','nc','revived','id0'])G[k]=n[k]||0;G.cu=(n.cu||[]).filter(k=>CU[k]);G.pw={};for(const k in n.pw)if(POW[k]||OWNK[k])G.pw[k]=n.pw[k];dens=n.dens??1;const d=$('d'+dens);if(d)d.checked=true;BLOT.length=0;$('toasts').textContent='';drawPws();goFloor(n.f);if(n.nf!==undefined){G.nf=n.nf;G.nd=n.nd;G.hi=n.hi||0;if(n.hj>=0)G.hj=n.hj%3;G.t0=n.t0||0}if(n.f===3&&COURT.WAYS[n.ch])G.ch=n.ch;H.hp=Math.min(ST.hp,Math.max(n.hp,ST.hp*.4));H.soul=n.soul||0;if(sham()&&n.gd!==undefined)H.gd=hasGod(n.gd)?n.gd:'';if(n.dead)over();else if(n.fork)fork()}
const newRun=()=>{SND.init();inRun=false;SAVE.now=null;SAVE.bag.push(...SAVE.run);SAVE.run=[];home_();trim();store();reset();G.id0=SAVE.next-1;BLOT.length=0;$('toasts').textContent=$('pws').textContent='';if(document.activeElement)document.activeElement.blur()};
const ways=()=>PLACES.filter((p,i)=>i&&opened(i)).length,begin=()=>{newRun();boarArt();const i=SAVE.pl||0;G.pl=opened(i)&&drawn(i)?i:0;if(G.pl>1)G.hj=huntJx(G.pl);goFloor(0)};
// the pictures of the places beyond the temple come in files of their own
const fetchPlace=async i=>{if(drawn(i))return true;try{await ART_[i].load();return true}catch(e){console.error(e);note(`${jo(PLACES[i].n,'을','를')} 불러오지 못했어요. 잠시 뒤에 다시 눌러 주세요`,'bad');return false}};
// the old single yard, kept for practice and for tests
function arena(){newRun();useScene(0);GFX.clearDecals();show('play');for(let i=0;i<14;i++){const a=i/14*TAU;spawn(i%3?'g':'b',cl(550+Math.cos(a)*rr(110,150),60,1040),cl(400+Math.sin(a)*rr(70,120),245,700))}H.y=400;snap();say('요괴 떼를 베어라')}
const whereAmI=()=>`${plc().n} ${plc().area[G.floor]}${G.loop?`, ${G.loop+1}바퀴째`:''}`;
function goFloor(f,seed=Math.random()*1e9|0){LV=DGN.makeFloor(f,seed,G.pl);G.floor=f;G.depth=(G.loop+plc().up)*3+Math.min(f,2);const nk='nf'+G.pl;MEN.wipe();COURT.wipe();G.ch='';H.mk=H.tie=H.kn=null;G.boss=null;E=[];EP=[];FP=[];HZ=[];OB=[];P=[];S=[];AF=[];SO=[];TQ=[];Q=[];DR.length=ZN.length=DU.length=AL.length=WD.length=0;BD=null;if(!f){if(G.loop)G.nf=R()*3|0;else{if(!(SAVE[nk]>=0))SAVE[nk]=R()*3|0;G.nf=SAVE[nk]}G.nd=0;G.t0=G.time;topped('lap',G.loop+1)}G.hf=0;FF=null;ffT=0;gd=null;G.quiet=0;G.ga=undefined;G.nd_=null;useScene(2);mapT=0;
 const s=LV.rooms[0];s.seen=s.done=1;H.x=s.cx;H.y=s.cy+34;catIn();if(sham())SHAM.moved();if(eosa())EOSA.moved();inRun=true;H.a=-Math.PI/2;H.st='free';H.inv=1;H.vx=H.vy=0;if(f||G.loop)H.hp=Math.min(ST.hp,H.hp+ST.hp*.35);quiet();snap();fadeIn();show('play');say(plc().area[f],plc().sub[f]);if(f===G.nf&&!G.nd)later(3.2,()=>{if(state==='play'&&!G.nd)say(namedAt(G.loop).n,'이 구역 어딘가에 있다')});store()}
// who lives in each area, and how likely
const MIX=[{g:.50,v:.26,k:.20,m:.04},{g:.36,v:.27,k:.23,m:.14},{g:.28,v:.28,k:.27,m:.17},{g:.4,v:.35,k:.25}],DM=[.6,1,1.5];
const WAVE={fight:f=>[46+f*4,38+f*4],lock:f=>[34+f*3,38+f*4,42+f*5],elite:f=>[30+f*3,28+f*3],exit:f=>[26+f*3,20+f*3],boss:()=>[10],chest:f=>[38+f*5]};
const roll=f=>{const M=(G.pl===1?BEOM.MIX:MIX)[f];let x=R();for(const k in M){x-=M[k];if(x<0)return k}return G.pl?'y':'g'};
// a pack rises together, and mostly of one kind
// (in the valley out of the grass, or down over the rocks when there is none left)
function pack(r){if(G.pl>1)return ART_[G.pl].pack(r);const id=roll(G.floor),V=G.pl&&BEOM.PACK[id],n=Math.min(r.q,V?V[0]+R()*V[1]|0:5+R()*7|0),gr=G.pl?BEOM.lair(r,105):null,p=gr||DGN.spot(LV,r,H.x,H.y,130);for(let i=0;i<n;i++){let x=p[0]+rr(-52,52),y=p[1]+rr(-34,34);if(!DGN.ok(LV,x,y,10)||!DGN.inside(r,x,y,12))[x,y]=p;const e=spawn(R()<.72?id:roll(G.floor),x+rr(-3,3),y+rr(-3,3),r);if(e.k.bs)BEOM.arrive(e,r,gr&&DGN.hidden(LV,x,y)>2);if(e.id==='m')e.cool=rr(1,3);else if(R()<(CH[dens]+(cur('blood')?.01:0))*(cur('blood')?3:1))odd(e,['fast','hard','boom'][R()*3|0])}r.q-=n;r.t=rr(.10,.30)}
function wake(r){r.on=1;r.w=(G.pl?ART_[G.pl].WAVE:WAVE)[r.k](Math.min(G.floor,2)).map(n=>Math.round(n*DM[dens]));r.wi=0;r.q=r.w[0];r.t=0}
function shut(r){r.shut=1;DGN.doors(LV,r,1);ffT=0;SND.play('shut');shake(5);
 const lead=(id,x,y)=>{const e=spawn(id,x,y,r);e.lead=1;e.cool=1.2;return e};
 if(r.k==='lock'){if(G.floor===G.nf&&!G.nd&&!r.nm){r.nm=1;const x=namedAt(G.loop),p=DGN.spot(LV,r,H.x,H.y,150),e=lead('n_'+x.q,p[0],p[1]);e.cool=1.6;e.b0=G.time;G.hb=0;SND.play('roar');SND.play('bell');say(x.n,x.s)}else say('갇혔다')}
 const LD=plc().lead[r.k];
 if(r.k==='elite'){const n=G.floor===2||G.pl===3?2:1,L=[];for(let i=0;i<n;i++){const p=DGN.spot(LV,r,H.x,H.y,170);L.push(lead(LD[0],p[0],p[1]))}if(G.pl===3){[L[0].pr,L[1].pr]=[L[1],L[0]];L[1].cool=2.2}SND.play('roar');say(LD[1])}
 if(r.k==='exit'){const p=G.pl?DGN.nearest(LV,r.cx,r.y0+84):[r.cx,r.y0+62];lead(LD[0],p[0],p[1]);SND.play(['roar','howl','gong','drum'][G.pl]);say(LD[1])}
 if(r.k==='boss'){const p=G.pl?DGN.nearest(LV,r.cx,r.y0+130):[r.cx,r.y0+118],e=lead(LD[0],p[0],p[1]);e.cool=2;G.zb=G.time;G.hb=0;SND.play(['roar','tiger','drum','gong'][G.pl]);SND.play('bell');say(plc().boss,plc().line)}}
const FELL=()=>({hunt:' 잡았다',sham:' 잠재웠다'}[SAVE.hero]||' 베었다'),bossDown=()=>jo(plc().bs,'을','를')+FELL();
// where the soul waits with its gift: the middle of the yard, or the nearest place that can be walked up to from every side
const giftAt=r=>{const free=(x,y)=>DGN.inside(r,x,y,30)&&DGN.ok(LV,x,y,14)&&LV.solid.every(p=>Math.hypot(p[1]-x,(p[2]-y)/KD)>p[3]+42);const X=r.cx,Y=r.cy+20;if(free(X,Y))return[X,Y];for(let d=24;d<170;d+=12)for(let i=0;i<16;i++){const a=Math.PI/2+(i%2?-1:1)*Math.ceil(i/2)*Math.PI/8,x=X+Math.cos(a)*d,y=Y+Math.sin(a)*d*KD;if(free(x,y))return[x,y]}return[X,Y]};
function cleared(r){r.done=1;if(r.shut){DGN.doors(LV,r,0);ffT=0}gd=null;H.hp=Math.min(ST.hp,H.hp+ST.hp*.05);SND.play(r.k==='fight'?'ready':'bell');
 if(r.k==='lock'||r.k==='elite'){say('문이 열렸다');const[x,y]=giftAt(r);OB.push({x,y,t:0});}
 if(r.k==='exit'||r.k==='boss'){passed();if(r.k==='boss'){G.won++;say(bossDown())}later(2.2,()=>{if(H.st==='dead'||state!=='play')return;for(const d of DR)d.g=2;later(.8,r.k==='boss'&&G.pl===3?()=>COURT.ending(fork):fork)})}}
let gd=null,gdT=0,GF=null;
function temple(dt){G.time+=dt;if((G.sv=(G.sv||0)+dt)>6){G.sv=0;store()}const L=LV;L.cur=null;for(const r of L.rooms){
  if(DGN.inside(r,H.x,H.y)){L.cur=r;r.seen=1}if(r.done)continue;
  if(r.k==='shrine'){if(dist(H.x,H.y,r.sx,r.sy+24)<54){r.done=1;tally('shrine');H.hp=Math.min(ST.hp,H.hp+ST.hp*.3);fxs(2,r.sx,r.sy+10,0,80,80*KD,.6,CY,.8);offer('사당의 힘')}continue}
  if(r.k==='chest'&&!r.open){if(dist(H.x,H.y,r.sx,r.sy)<52){r.open=1;tally('chest');r.chest[0]='p_chest1';SND.play('coin');const lk=R()<.6,cn=Math.round((lk?8:20)*(1+G.depth*.5)*DC[dens]);SAVE.coin+=cn;if(lk)drop(r.sx+rr(-30,30),r.sy+34,1.5);else{num(r.sx,r.sy+10,cn,1);for(let i=0;i<16;i++)part(r.sx,r.sy,rr(8,20),rr(-80,80),rr(-20,60),rr(90,200),.8,[1.4,1,.3],.6,1)}if(R()<.4){wake(r);shut(r);tally('trap');say('함정이다')}else r.done=1}continue}
  if(r.k==='fight'&&!r.on&&DGN.inside(r,H.x,H.y,G.pl>1?-235:-110)){wake(r);if(G.pl>1)ART_[G.pl].guardYard(r);while(r.q>0)pack(r)}
  if(/lock|elite|exit|boss/.test(r.k)&&!r.on&&DGN.inside(r,H.x,H.y,40)){wake(r);shut(r);r.t=r.k==='boss'?3:.8}
  if(!r.on)continue;let n=0,ld=0;for(const e of E)if(e.rm===r&&!e.dead){n++;if(e.lead)ld++}if(G.pl===3){n+=COURT.lying(r);ld+=COURT.lying(r,1)}r.t-=dt;
  if(r.shut&&/exit|boss/.test(r.k)&&!ld&&!r.fell&&r.t<20){r.fell=1;r.q=0;r.wi=99;if(G.pl>2)COURT.release(r);else if(G.pl>1)MEN.scatter(r);else for(const e of E)if(e.rm===r&&!e.dead)later(rr(.1,.7),()=>{e.sp=0;hurt(e,9999,rr(0,TAU),60,{fl:1})})} // the rest fall with their master
  if(r.q>0&&r.t<=0&&(r.shut||L.cur===r)&&E.length<CAPS[dens])pack(r);
  if(r.q<=0&&r.t<=0){if(r.wi+1<r.w.length){if(n-ld<=r.w[r.wi]*.3){r.wi++;r.q=r.w[r.wi];r.t=.5}}else if(!n)cleared(r)}}
 for(let i=OB.length;i--;){const o=OB[i];o.t+=dt;if(o.t>.7&&dist(H.x,H.y,o.x,o.y)<30){OB.splice(i,1);offer('원혼이 건네는 힘')}}
 // a soul shows the way when it is quiet
 gdT-=dt;if(!gd||gd.done||gd===L.cur)gd=L.rooms.find(r=>r.main>0&&!r.done)||null,GF=gd?DGN.flow(L,gd.cx,gd.cy,GF):null;
 let q=1;for(const e of E)if(dist(H.x,H.y,e.x,e.y)<300){q=0;break}G.quiet=q&&gd&&gd!==L.cur?Math.min(1,(G.quiet||0)+dt):Math.max(0,(G.quiet||0)-dt*3);
 if(GF&&G.quiet>0){const a=DGN.step(L,GF,H.x,H.y);if(a!==null)G.ga=(G.ga===undefined?a:G.ga+wrap(a-G.ga)*Math.min(1,dt*4))}}
// ---- powers of this run
function shadeRun(o,a){const dx=o[2]-o[0],dy=o[3]-o[1],l=Math.hypot(dx,dy)/2+24;for(let i=0;i<5;i++)after(SPR.h_dash[dirOf(a)][1],o[0]+dx*i/4,o[1]+dy*i/4);fxs(6,(o[0]+o[2])/2,(o[1]+o[3])/2-15,Math.atan2(dy,dx),l,13,.4,CY,.9,[1,0,0,0]);SND.play('swing',2);let n=0;const vx=dx,vy=dy/KD,ll=vx*vx+vy*vy+1;for(const e of E)if(!e.dead){const u=cl(((e.x-o[0])*vx+(e.y-o[1])/KD*vy)/ll,0,1);if(Math.hypot(e.x-o[0]-vx*u,(e.y-o[1])/KD-vy*u)<34+e.k.r&&hurt(e,30*sm('dash'),a,90,{pw:1.3,fin:1}))n++}for(let i=0;i<6;i++)COURT.reap(o[0]+dx*i/5,o[1]+dy*i/5,34);if(n)SND.play('hit',n)}
// what a power does by itself grows a little with every area, or it would mean nothing further in
const deep=()=>1+.08*G.depth,tollDm=()=>(35+25*lvl('toll'))*(hunt()?1.6:1)*deep(),beadDm=q=>(14+4*q)*deep(),boltDm=()=>46*deep(),windDm=()=>(16+11*lvl('wind'))*deep(),whirlR=()=>66+8*lvl('wind'),whirlDm=()=>(3.9+.95*lvl('wind'))*(sham()?.75:1)*deep();
const nut=(x,y,k)=>{for(const[a,c,m,n]of[[5.6,3.6,.03,.02],[3.6,5.6,.03,.02],[4.2,2.8,.75,.40],[2.8,4.2,.75,.40]])GFX.fx(0,x-a*k,y-c*k,0,a*k,c*k,0,0,m,n,n*.4,1);if(k>.6)GFX.fx(0,x-2.4*k,y-3*k,0,1.5*k,1.5*k,0,0,1.6,1.2,.6,1)};
const zig=(x,y,u,v,w,n)=>{let a=x,b=y;for(let i=1;i<=n;i++){const k=i/n,c=i<n?x+(u-x)*k+rr(-9,9):u,d=i<n?y+(v-y)*k+rr(-7,7):v;fxs(5,(a+c)/2,(b+d)/2,Math.atan2(d-b,c-a),Math.hypot(c-a,d-b)/2+3,w,.16,[1.7,2,2.4],1);a=c;b=d}};
// 염주: they go round him, and one after another each flies out at somebody near, straight through, and comes back. Whatever is thrown at him they knock down
function beads(q,dt){const n=q+1,B=G.nd_=G.nd_||[];while(B.length<n)B.push({st:0,c:.3+B.length*.25,x:H.x,y:H.y,a:0,t:0,D:0,set:new Set});G.ba=(G.ba+dt*3)%TAU;const dm=beadDm(q);
 B.forEach((b,i)=>{const a=G.ba+i/n*TAU,ox=H.x+Math.cos(a)*48,oy=H.y+Math.sin(a)*48*KD;for(const p of EP)if(!p.dead&&dist(b.x,b.y,p.x,p.y)<22)cutShot(p);
  if(!b.st){b.x=ox;b.y=oy;b.c-=dt;for(const e of E)if(!e.dead&&!(e.bh>0)&&e.sp<=0&&dist(ox,oy,e.x,e.y)<e.k.r+13){e.bh=.45;hurt(e,dm*.6,ang(H.x,H.y,e.x,e.y),70,{bg:.5})}
   if(b.c<=0){const L=E.filter(e=>!e.dead&&e.sp<=0&&(e.see||!LV)&&!(e.hid&&e.k.nm)&&dist(H.x,H.y,e.x,e.y)<215);if(!L.length){b.c=.15;return}const e=L[R()*L.length|0];b.st=1;b.t=0;b.a=ang(ox,oy,e.x,e.y);b.D=(dist(ox,oy,e.x,e.y)+70)/700;b.set.clear();SND.play('swing',0)}return}
  b.t+=dt;if(b.st===2){b.a=ang(b.x,b.y,ox,oy);if(dist(b.x,b.y,ox,oy)<22||b.t>1.2){b.st=0;b.c=[0,1.1,.95,.8][q];return}}
  b.x+=Math.cos(b.a)*700*dt;b.y+=Math.sin(b.a)*700*KD*dt;if(b.st===1&&(b.t>b.D||LV&&!DGN.at(LV,b.x,b.y))){b.st=2;b.t=0;for(const e of b.set)if(!e.k.big)b.set.delete(e)}
  for(const e of E)if(!e.dead&&e.sp<=.25&&!b.set.has(e)&&dist(b.x,b.y,e.x,e.y)<e.k.r+12){b.set.add(e);if(hurt(e,dm,b.a+rr(-.3,.3),90,{pw:1.2,bg:.5}))SND.play('hit',1)}smash(b.x,b.y,8);if(R()<dt*45)part(b.x,b.y,15,rr(-10,10),rr(-6,6),rr(0,24),.35,GOLD,.2,1.3,-10)})}
function powers(dt){G.fz-=dt;if(lvl('bleed'))bleeds();const b=lvl('bolt'),q=lvl('beads');
 if(b){G.bt-=dt;if(G.bt<=0){const L=E.filter(e=>!e.dead&&e.sp<=0&&e.see&&dist(H.x,H.y,e.x,e.y)<250);if(L.length){G.bt=[0,2.6,1.9,1.3][b];const e=pickOf(L);let x=e.x,y=e.y-8;for(let i=0;i<7;i++){const u=x+rr(-13,13),v=y-24;fxs(5,(x+u)/2,(y+v)/2,Math.atan2(v-y,u-x),16,3.4,.16,[1.7,2,2.4],1);x=u;y=v}fxs(3,e.x,e.y-10,0,60,54,.16,[.8,1,1.4],1);SND.play('bolt');
  // it leaps on to as many more as the power has steps
  {const s=new Set([e]);let f=e;for(let j=0;j<b;j++){let o=null,bd=150;for(const w of E){if(w.dead||w.sp>0||s.has(w)||!w.see)continue;const d=dist(f.x,f.y,w.x,w.y);if(d<bd){bd=d;o=w}}if(!o)break;s.add(o);const x0=f.x,y0=f.y;later(.06*(j+1),()=>{zig(x0,y0-14,o.x,o.y-14,3,5);fxs(3,o.x,o.y-10,0,40,38,.14,[.8,1,1.4],1);burst(o.x,o.y,30,boltDm()*.75,[.8,1.1,1.6],{kb:50,stun:.25})});f=o}}
  burst(e.x,e.y,38,boltDm(),[.8,1.1,1.6],{kb:60,stun:.25})}else G.bt=.3}}
 if(q)beads(q,dt)}
const powOf=(k,h=SAVE.hero)=>({hunt:POWH,sham:POWS,amh:POWA}[h]||{})[k]||POW[k]||OWNK[k],pwN=k=>powOf(k)[0],pwT=(k,l)=>powOf(k)[1](l,deep());
const pwIcon=k=>pix((POW[k]||OWNK[k])[2]),powCard=(k,l,n)=>{const d=mk(n?'button':'div',(n?'pc_ px':'')+(OWNK[k]?' own_':'')),q=mk('div');q.append(mk('strong','',pwN(k)),mk('small','',n&&l===1?'새 힘':`${l}단계`),hl(pwT(k,l),'pt'));d.append(pwIcon(k),q);return d};
const takePower=k=>{G.pw[k]=lvl(k)+1;drawPws();if(inRun)store()},drawPws=()=>{const w=$('pws');w.textContent='';for(const p in G.pw){const e=mk('span',OWNK[p]?'own_':'');e.append(pwIcon(p),mk('i','',String(G.pw[p])));w.append(e)}};
function offer(t){const L=Object.keys(POW).filter(k=>lvl(k)<PMAX).sort(()=>R()-.5),own=L.find(k=>lvl(k));let pick=L.slice(0,3);if(own&&!pick.some(k=>lvl(k))&&R()<.6)pick[2]=own;if(!pick.length){SAVE.coin+=20;return}quiet();SND.play('power');$('p-t').textContent='하나를 골라 주세요. 이번 판이 끝나면 사라져요.';$('p-h').textContent=t;const g=$('p-l');g.textContent='';for(const k of pick){const b=powCard(k,lvl(k)+1,1);if(!touch)b.append(mk('kbd','',String(g.children.length+1)));b.onclick=()=>{if(state!=='power')return;takePower(k);show('play');H.inv=Math.max(H.inv,.8);say(pwN(k));SND.play('ready');fxs(2,H.x,H.y,0,70,70*KD,.5,CY,.8)};g.append(b)}show('power')}
// ---- temple picture: barred ways, shots, marks, the guiding soul
function drawTemple(vis){const fc=G.pl>2?[1.35,.16,.13]:G.pl>1?[1.5,.55,.13]:[.16,1,.86],lc_=G.pl>2?[.60,.10,.08]:G.pl>1?[.62,.27,.07]:[.12,.62,.54];if(G.pl>1)ART_[G.pl].ground(vis);for(const r of LV.rooms)if(r.bar)for(const d of r.doors){if(!vis(d.x,d.y,120))continue;const v=d.sd==='N'||d.sd==='S',n=v?13:11;for(let i=0;i<n;i++){const u=(i+.5)/n*2-1,x=v?d.x+u*d.hw:d.x+(d.sd==='E'?12:-12),y=v?d.y+(d.sd==='S'?12:-12):d.y+u*d.hw;for(let j=0;j<6;j++){const h=(T*1.3+i*.37+j/6)%1,w=4.4*(1-h)+.6;GFX.fx(0,x+Math.sin(i*2.4+j+T*3)*4,y-h*34,0,w*.6,w*.75,0,0,fc[0]*(1-h*.5),fc[1]*(1-h*.55),fc[2]*(1-h*.4),.25)}}GFX.light(d.x,d.y+10,24,150,...lc_)}
 let n0=0;for(const p of EP){if(!vis(p.x,p.y,30))continue;const q=Math.min(1,(p.life-p.t)*3);GFX.gfx(3,p.x,p.y,0,11,7,0,0,.02,.02,.02,1);if(p.k==='bead'){GFX.fx(3,p.x,p.y-15,0,15,14,0,0,.7*q,.42*q,.1*q,1);GFX.fx(0,p.x-2.6,p.y-17.6,0,2.6,2.6,0,0,1.5,.95,.3,1);GFX.fx(0,p.x-1.2,p.y-17.6,0,1.2,1.2,0,0,2,1.8,1.2,1)}else if(p.k==='blade'){const c=[1.5,1.35,.5];GFX.fx(1,p.x,p.y-14,p.t*16,26,19,.18+p.t%.2*.3,0,...c,1,6.5,1,.5,.85);for(let i=0;i<2;i++)GFX.fx(5,p.x,p.y-14,p.t*16+i*1.57,14,i?1.6:3,0,0,...c,1.3);GFX.light(p.x,p.y+8,18,60,.5,.42,.12)}else if(p.k==='fox'){GFX.fx(4,p.x,p.y-16,Math.atan2(Math.sin(p.a)*KD,Math.cos(p.a)),16,11,0,p.sd,.5,.9,1.7,.95);GFX.fx(3,p.x,p.y-16,0,17,15,0,0,.12*q,.26*q,.55*q,1);if(n0++<6)GFX.light(p.x,p.y+6,18,64,.16,.32,.62)}else if(p.k==='shot'){const a=Math.atan2(Math.sin(p.a)*KD,Math.cos(p.a)),c=Math.cos(a),s=Math.sin(a);GFX.fx(5,p.x-c*16,p.y-15-s*16,a,24,2.4,0,0,1.6,.62,.16,1);GFX.fx(5,p.x,p.y-15,a,8,3,0,0,2.6,2.1,1.2,1.4);GFX.light(p.x,p.y+8,16,60,.6,.32,.1)}else if(p.k==='blade2'){const c=[1.5,.5,.55];GFX.fx(1,p.x,p.y-14,p.t*18,20,15,.18+p.t%.2*.3,0,...c,1,6.5,1,.5,.85);GFX.fx(5,p.x,p.y-14,p.t*18,11,2.4,0,0,...c,1.3);if(n0++<6)GFX.light(p.x,p.y+8,16,50,.5,.14,.16)}else if(p.k==='rod'){const a=Math.atan2(Math.sin(p.a)*KD,Math.cos(p.a)),c=Math.cos(a),s=Math.sin(a);GFX.fx(5,p.x,p.y-15,a,15,2.6,0,0,.16,.05,.04,1);GFX.fx(5,p.x,p.y-15.6,a,14,1.7,0,0,1.25,.95,.55,1);GFX.fx(5,p.x+c*9,p.y-15.6+s*9,a,4,1.9,0,0,1.3,.18,.12,1.2)}else if(p.k==='head')GFX.fx(4,p.x,p.y-17,Math.atan2(Math.sin(p.a)*KD,Math.cos(p.a)),20,14,0,p.sd,1.1,.42,.26,.95);else{const s=8+p.t*5;for(let i=0;i<10;i++){const b=i/10*TAU+p.t*2;GFX.fx(0,p.x+Math.cos(b)*s-1,p.y-14+Math.sin(b)*s*.9,0,1.5,1.5,0,0,.5*q,1.5*q,1.3*q,.6)}GFX.fx(3,p.x,p.y-14,0,s*1.6,s*1.5,0,0,.06*q,.34*q,.3*q,1)}}
 if(G.pl>1)ART_[G.pl].above(vis);
 let n=0;for(const p of EP)if(n<5&&vis(p.x,p.y,10)&&p.k==='head'){n++;GFX.light(p.x,p.y+6,18,60,.5,.2,.12)}
 for(const w of WD)if(vis(w.x,w.y,110))whirlDraw(w);
 for(const p of FP){if(p.w===3){GFX.fx(3,p.x,p.y-6,0,26,18,0,0,...MO,.7);GFX.light(p.x,p.y+12,20,80,.3,.4,.6);continue}GFX.fx(1,p.x-Math.cos(p.a)*p.r*.5,p.y-15-Math.sin(p.a)*p.r*.5*KD,p.a,p.r,p.r*.74,.30+p.t*.5,3,...(p.c||PALE),1,1.9,1,.62,.8);GFX.light(p.x,p.y+16,20,90,.3,.5,.55)}
 if(FO.length)foxDraw();
 for(const h of HZ){if(h.t<0)continue;const q=h.t/h.d;if(q>=1){if(h.fall===3)GFX.spr(SPR.p_rod,h.x,h.y,0,0,0,cl((h.t-h.d-.5)/.4,0,1));if(h.up){const u=h.t-h.d,k=Math.round(44*(1-(u<.07?u/.07:u<.40?1:Math.max(0,1-(u-.40)/.2))));GFX.spr(SPR.p_pillar,h.x,h.y,-k/PQ,0,0,0,-Math.PI/2,k-14)}continue}GFX.gfx(10,h.x,h.y,0,h.r,h.r*KD,q,0,.9,.12,.06,1,h.fw||0,h.fa||0);if(h.fall===3){if(q>.74)GFX.spr(SPR.p_rod,h.x,h.y,(1-q)/.26*230)}else if(h.fall&&q>.6)GFX.spr(h.fall===2?SPR.p_rock0:SPR.p_bhead,h.x,h.y,(1-q)/.4*260);if((h.po||h.pt_)&&h.from){const wt=h.pt_;const x=h.from[0]+(h.x-h.from[0])*q,y=h.from[1]+(h.y-h.from[1])*q-34*(1-q)-Math.sin(q*Math.PI)*56;GFX.fx(3,x,y,0,17,15,0,0,...(wt?[.5,.52,.58]:[.25,.7,.12]),1);GFX.fx(0,x-2.6,y-2.6,0,2.6,2.6,0,0,...(wt?[1.1,1.15,1.25]:[.7,1.5,.4]),1);GFX.fx(0,x-5,y+3,0,1.4,1.4,0,0,...(wt?[1,1.05,1.15]:[.6,1.4,.3]),1)}else if(h.from)GFX.spr(SPR.p_bhead,h.from[0]+(h.x-h.from[0])*q,h.from[1]+(h.y-h.from[1])*q,30*(1-q)+Math.sin(q*Math.PI)*88,q*7);}
 for(const o of OB){const z=20+Math.sin(T*3)*3;GFX.gfx(3,o.x,o.y,0,40,25,0,0,.05,.4,.34,1);for(let i=0;i<3;i++){const b=T*2.4+i*2.09;GFX.fx(4,o.x+Math.cos(b)*13,o.y-z+Math.sin(b)*7,Math.atan2(Math.cos(b)*7,-Math.sin(b)*13),12,8,0,i*3,...CY,.9)}GFX.light(o.x,o.y+10,24,130,.25,.9,.78);for(let i=0;i<14;i++)GFX.gfx(0,o.x-1,o.y-20-i*6,0,1.2,3,0,0,.2*(1-i/14),.8*(1-i/14),.7*(1-i/14),.2)}
 const q=lvl('beads');if(q&&H.st!=='dead'&&G.nd_)G.nd_.forEach((b,i)=>{const x=b.x,y=b.y-15;if(b.st){const w=Math.atan2(Math.sin(b.a)*KD,Math.cos(b.a)),c=Math.cos(w),s=Math.sin(w);for(let j=1;j<4;j++)GFX.fx(5,x-c*j*11,y-s*j*11,w,13,4-j*.8,0,0,1.5/j,.95/j,.3/j,1);GFX.light(x,y+23,18,66,.55,.35,.1);for(let j=3;j;j--)nut(x-c*(5+j*8),y-s*(5+j*8),.86-j*.13)}else{const a=G.ba+i/(q+1)*TAU;for(let j=3;j;j--)nut(H.x+Math.cos(a-j*.2-.06)*48,H.y-15+Math.sin(a-j*.2-.06)*48*KD,.8-j*.13)}GFX.gfx(3,x,b.y,0,12,7,0,0,.02,.02,.02,1);GFX.fx(3,x,y,0,24,22,0,0,.5,.3,.08,1);nut(x,y,1.25)});
 if(G.quiet>0&&G.ga!==undefined&&state==='play'){const d=50+Math.sin(T*3)*5,x=H.x+Math.cos(G.ga)*d,y=H.y+Math.sin(G.ga)*d*KD-20;GFX.fx(4,x,y,Math.atan2(Math.sin(G.ga)*KD,Math.cos(G.ga)),15,10,0,2,...CY,.9*G.quiet);GFX.light(x,y+30,20,60,.1*G.quiet,.4*G.quiet,.35*G.quiet)}}
// ---- small map
let mapT=0;function hudTemple(){if(state!=='play')return;const n=whereAmI().slice(plc().n.length+1);set('mapn','text',n);if(--mapT>0)return;mapT=9;const c=$('map'),L=LV,k=(app.classList.contains('short')?96:112)/Math.max(L.w-160,1200),w=Math.round((L.w-160)*k),h=Math.round((L.h-260)*k);if(c.width!==w||c.height!==h){c.width=w;c.height=h;c.style.width=w+'px'}const x=c.getContext('2d'),X=v=>Math.round((v-80)*k),Y=v=>Math.round((v-150)*k);x.clearRect(0,0,w,h);const near=r=>r.seen||r.doors.some(d=>d.to.seen);
 for(const l of L.lanes)if(l.a.seen||l.b.seen){x.fillStyle='#5b5058';const q=l.q;l.ver?x.fillRect(X((q[0]+q[2])/2)-1,Y(q[1]),3,Y(q[3])-Y(q[1])):x.fillRect(X(q[0]),Y((q[1]+q[3])/2)-1,X(q[2])-X(q[0]),3)}
 for(const r of L.rooms){if(!near(r))continue;const a=X(r.x0),b=Y(r.y0),u=X(r.x1)-a,v=Y(r.y1)-b;x.fillStyle=r===L.cur?'#e9e0cd':r.done?'#8a7f70':r.seen?'#b09a80':'#3d3640';x.fillRect(a,b,u,v);const m={shrine:'#4fd0b6',chest:'#ffc24a',exit:'#e2584b',boss:'#e2584b',elite:'#e08a3a'}[r.k];if(m&&!(r.done&&r.k!=='exit')){x.fillStyle='#0b0a10';x.fillRect(a+(u>>1)-3,b+(v>>1)-3,7,7);x.fillStyle=m;x.fillRect(a+(u>>1)-2,b+(v>>1)-2,5,5)}}
 x.fillStyle='#0b0a10';x.fillRect(X(H.x)-2,Y(H.y)-2,5,5);x.fillStyle='#ff5a48';x.fillRect(X(H.x)-1,Y(H.y)-1,3,3)}
// what he would be paid, line by line, and what is at stake if he goes on
const foeW=()=>LV&&plc().foe?plc().foe[0]:'요괴';
const payTable=()=>{const p=purse(),d=$('f-d'),row=(a,b,c)=>{const r=mk('div',c);r.append(mk('span','',a),mk('span','',b));d.append(r)};d.textContent='';
 if(p.lord||p.named){row(`${foeW()} ${num_(G.kills)}${plc().foe?plc().foe[1]:'마리'}`,num_(p.foes),'k');if(p.lord)row(plc().bs+(G.won>1?` ${G.won}번`:''),num_(p.lord),'k');if(p.named)row(`이름난 적 ${G.nc}명`,num_(p.named),'k');d.append(mk('i'))}
 row('지금 돌아가면',won(p.all),'g');if(halved())row('더 가다 쓰러지면',won(p.half),'r');else d.append(mk('small','','주지를 처음 잡기 전에는 쓰러져도 다 받아요'))};
const forkText=()=>{payTable();if(!LV){$('f-h').textContent='갈림길';$('f-t').textContent='';return}const f=G.floor;$('f-h').textContent=f<3?`${plc().area[f]}을 지났다`:bossDown();$('f-t').textContent=f<2?`다음은 ${plc().area[f+1]} ${plc().next[f+1]}. ${jo(foeW(),'이','가')} 더 세지고 좋은 장비가 더 잘 나와요.`:f===2?`다음은 ${plc().last}.`:(G.cu.length<Object.keys(CU).length?'더 들어가려면 원한을 하나 안고 가야 해요. ':'')+`${G.loop+2}바퀴에는 ${jo(namedAt(G.loop+1).n,'이','가')} 기다려요. 얻은 힘은 그대로예요.`};
// ---- small helpers for every page
const hl=(t,c)=>{const e=mk('span',c);t.split(/([+-]?\d(?:[\d,.]*\d)?(?:%|초|번|배|개|마리)?)/).forEach((x,i)=>e.append(i%2?mk('b','n',x):x));return e}; // figures stand out
const num_=n=>n.toLocaleString('ko-KR'),won=n=>`엽전 ${num_(n)}`,wonL=n=>won(n)+('2459'.includes(String(n).slice(-1))?'를':'을');
let noteT=0;const note=(t,c='')=>{const e=$('note');e.textContent=t;e.className='on '+c;clearTimeout(noteT);noteT=setTimeout(()=>e.className='',2400)};
// a question that needs a clear yes; the safe answer is the second button, and a tap outside also means no
let askNo=null,askMust=false;const ask=(t,d,y,f,no='아니요',f2=null)=>{askMust=!!f2;$('q-t').textContent=t;$('q-d').textContent=d;$('q-y').textContent=y;$('q-n').textContent=no;$('ask').hidden=false;askNo=()=>{$('ask').hidden=true;askNo=null};$('q-y').onclick=()=>{askNo();f()};$('q-n').onclick=()=>{SND.play('click');askNo();if(f2)f2()}};$('ask').onclick=e=>{if(e.target===$('ask')&&askNo&&!askMust)askNo()};
// how good a thing is, by its figures alone: used for the green mark and for dressing at once
const WT={atk:.2,crit:.36,hp:.09,spd:.30,soul:.08,cd:.30,leech:.6},score=o=>o?Object.keys(o.st).reduce((a,k)=>a+sv(o,k)*WT[k],0)+(o.u?1+2*tierOf(o):0):0;
// a whole outfit: every point of a skill counts, and reaching 3 or 6 counts more, so a build is not broken by accident
const whole=eq=>{let t=0;for(const o of Object.values(eq))t+=score(o);const n=skills(eq);for(const k in n)t+=n[k]*1.6+(n[k]>=3?2.4:0)+(n[k]>=6?3.4:0);return t},better=o=>canWear(o)&&whole({...SAVE.eq,[o.s]:o})>whole(SAVE.eq)+.05;
const chip=(o,f)=>{const b=mk(f?'button':'span','it px');b.style.setProperty('--b',RAR[o.r].c);b.append(itemIcon(o));if(o.up)b.append(mk('em','',`+${o.up}`));b.setAttribute('aria-label',o.n+', '+RAR[o.r].n+(o.ck?', 금 감':''));if(f)b.onclick=()=>f(o,b);return b};
const mark=(c,o)=>{if(SAVE.eq[o.s]!==o&&better(o)){c.append(mk('s'));c.setAttribute('aria-label',c.getAttribute('aria-label')+', 지금보다 좋음')}return c};
const srt=L=>[...L].sort((a,b)=>canWear(b)-canWear(a)||b.r-a.r||b.id-a.id),ownN=o=>(HEROES.find(h=>h.id===owner(o))||{n:''}).n;
// ---- end of a run: keep one, half of the rest is lost
let kept=null;
const over=()=>{show('over');G.end='쓰러짐';$('r-f').textContent=LV?whereAmI():'';$('r-k').textContent=num_(G.kills);$('r-c').textContent=num_(G.best);const s=G.time|0;$('r-t').textContent=(s/60|0)+'분 '+s%60+'초';$('r-b').textContent=num_(bounty());$('r-bt').textContent=halved()?'현상금 절반':'현상금';const L=srt(SAVE.run);kept=L[0]||null;const g=$('r-l');g.textContent='';$('r-w').hidden=!L.length;for(const o of L){const c=chip(o,()=>{kept=o;for(const x of g.children)x.classList.toggle('sel',x===c);const n=$('r-n');n.textContent='';const q=mk('strong','',o.n);q.style.color=RAR[o.r].c;n.append(q,stats(o))});mark(c,o);g.append(c)}if(L.length)g.firstChild.click();if(inRun)store()};
const settle=()=>{tally('dead');const rest=SAVE.run.filter(o=>o!==kept).sort(()=>R()-.5),save=rest.slice(0,Math.floor(rest.length/2));if(kept)save.push(kept);SAVE.lost=rest.filter(o=>!save.includes(o)).sort((a,b)=>b.r-a.r).slice(0,6);SAVE.bag.push(...save);SAVE.run=[];kept=null;endRun()};
$('again').onclick=()=>{settle();if(SAVE.bag.length>bagMax()){goInn();tooFull();return}begin()};$('o-home').onclick=()=>{settle();goInn()};
// ---- one more lap: a burden is picked first, while any is left
const goLap=()=>{G.loop++;goFloor(0)};
// before every lap but the first: one of the three that are the hero's own
function ownPick(){const L=Object.keys(OWN[SAVE.hero]||{}).filter(k=>lvl(k)<PMAX);if(!L.length)return goLap();$('p-h').textContent=HEROES[hix()].n+'만의 힘';$('p-t').textContent='바퀴를 넘을 때마다 하나를 골라요. 이번 판이 끝나면 사라져요.';const g=$('p-l');g.textContent='';for(const k of L){const b=powCard(k,lvl(k)+1,1);if(!touch)b.append(mk('kbd','',String(g.children.length+1)));b.onclick=()=>{if(state!=='power')return;G.pw[k]=lvl(k)+1;if(k==='hold')for(const q of SHAM.GH)q.L+=4;drawPws();SND.play('ready');goLap()};g.append(b)}SND.play('power');show('power')}
function nextLap(){const L=Object.keys(CU).filter(k=>!cur(k)).sort(()=>R()-.5).slice(0,3);if(!L.length)return ownPick();$('p-h').textContent='안고 갈 원한';$('p-t').textContent='하나를 골라야 더 들어갈 수 있어요. 이번 판 내내 쌓이고, 그만큼 명품과 신물이 더 잘 나와요.';const g=$('p-l');g.textContent='';for(const k of L){const b=mk('button','pc_ px cu'),q=mk('div');q.append(mk('strong','',CU[k].n),hl(CU[k].t,'pt'),hl(`명품과 신물 확률 +${Math.round((CU[k].l-1)*100)}%`,'cl'));b.append(pix(IC.soul),q);if(!touch)b.append(mk('kbd','',String(g.children.length+1)));b.onclick=()=>{if(state!=='power')return;G.cu.push(k);topped('cu',G.cu.length);SND.play('gong');ownPick()};g.append(b)}show('power')}
// ---- the fork after each area
const fork=()=>{if(state!=='play'||H.st==='dead')return;quiet();show('fork');$('f-n').textContent=SAVE.run.length;const g=$('f-l');g.textContent='';for(const o of srt(SAVE.run))g.append(mark(chip(o),o));forkText();if(inRun)store()};
$('f-out').onclick=()=>{SAVE.bag.push(...SAVE.run);SAVE.run=[];SAVE.depth=Math.max(SAVE.depth,G.depth+1);G.end='돌아옴';endRun();goInn();SND.play('coin')};
$('f-in').onclick=()=>{SND.play('gong');if(LV){G.floor<3?goFloor(G.floor+1):nextLap();return}G.depth++;G.nextO=G.kills+190;show('play');say('더 깊은 곳으로')};
// ---- menu: this run, gear, skills, records, help, settings
let tab='gear',from='title',pickd=null,kind='',lastT=0;const TABS=['run','gear','skill','log','help','set'];
const openMenu=(t,f='title')=>{from=f;tab=t;pickd=null;kind='';show('menu');$('m-run').hidden=f!=='run';$('m-close').hidden=f==='run';$('m-home').hidden=f!=='inn';for(const b of document.querySelectorAll('#tabs [data-t]'))b.hidden=b.dataset.t==='run'?f!=='run':b.dataset.t==='log'?f==='run':false;drawMenu()};
const pause=()=>{if(state!=='play')return;quiet();openMenu('run','run');SND.mode(0)};
const unpause=()=>{if(state!=='menu')return;if(askNo){if(askMust)return;askNo()}if(from==='run'){show('play');SND.wake()}else if(from==='inn'){show('inn');innHud()}else show('title')};
// the pictures won so far; the painted night is always there
// ---- the picture that opens over the buttons: the first screen as it will be, small and moving. It is another place, set up beside the one being played.
// That one is put by whole while the other is stepped and drawn, so a fight left waiting stands where it stood, to the last drop on the floor
const placeNow=()=>({LV,E,EP,FP,HZ,OB,FO,P,S,AF,SO,TQ,Q,DR,ZN,DU,BD,AL,WD,BLOT,H,G,T,cam,scene,PROPS,SOLID,FIRE,WW,WH,actV,hs,slow,fadeT,men:MEN.world,court:COURT.world,gl:GFX.place,snd:SND.now()}),
 placeBe=w=>{({LV,E,EP,FP,HZ,OB,FO,P,S,AF,SO,TQ,Q,DR,ZN,DU,BD,AL,WD,BLOT,H,G,T,cam,scene,PROPS,SOLID,FIRE,WW,WH,actV,hs,slow,fadeT}=w);MEN.world=w.men;COURT.world=w.court;GFX.place=w.gl;SND.mode(w.snd)},
 beside=(w,f)=>{const o=placeNow();placeBe(w);try{f()}finally{Object.assign(w,placeNow());placeBe(o)}};
const LOOK=(()=>{const el=mk('div','px'),cv=mk('canvas'),nm=mk('b'),tail=mk('i'),x=cv.getContext('2d');el.id='o-look';el.append(cv,nm,tail);el.setAttribute('role','status');let on=null,w=null,ac=0,gap=0;
 const shut=()=>{if(on===null)return;on=null;el.remove();if(w){GFX.forget(w.gl);w=null}},real=()=>{app.classList.toggle('temple',scene===2);app.style.setProperty('--dk',(1/GFX.k).toFixed(4)+'px')};
 // the title is on a canvas of its own, and so is all of the moonlit night
 const paint=dt=>{const a=cv.width,b=cv.height,t=$('tc');x.imageSmoothingQuality='high';if(on){beside(w,()=>{step(dt/2);step(dt/2);draw();x.drawImage(GFX.cv,0,0,a,b)});HOME.logo(dt)}else if(!atHome()||homeLive())HOME.draw(dt);x.drawImage(t,0,0,a*parseFloat(t.style.width)/lw,b*parseFloat(t.style.height)/lh)};
 const open=()=>{el.classList.remove('wait');if(on){w={...placeNow(),E:[],EP:[],FP:[],HZ:[],OB:[],FO:[],P:[],S:[],AF:[],SO:[],TQ:[],Q:[],DR:[],ZN:[],DU:[],AL:[],WD:[],BLOT:[],BD:null,H:Object.assign(newMan(),{gd:H.gd,ma:H.ma}),G:{...G},cam:{...cam},hs:0,slow:0,gl:null};try{beside(w,()=>COURT.stage(on,1))}finally{real()}}paint(.05);ac=0;gap=0};
 // as large as fits between the top of the page and the buttons, in the shape of the screen itself
 const fit=()=>{const box=$('o-hm'),B=$('body'),up=lh>=lw;let y=0,e=box;for(;e&&e!==B;e=e.offsetParent)y+=e.offsetTop;if(!e)y-=B.offsetTop;const h=Math.max(90,Math.min(up?400:260,Math.min(y,B.clientHeight-box.offsetHeight)-62,Math.min(box.clientWidth*(up?.62:.92),440)*lh/lw)),v=h*lw/lh,k=zoom*Math.min(devicePixelRatio||1,2.5);cv.width=Math.round(v*k);cv.height=Math.round(h*k);cv.style.width=v+'px';cv.style.height=h+'px';return y};
 // the words and buttons of the first screen lie over the picture as they do there: the same ones, copied small. They cannot be pressed
 const face=()=>{homeText();const t=$('title').cloneNode(true),f=mk('div',on?'lkf pic':'lkf'),A=$('title').querySelectorAll('canvas');f.inert=true;f.setAttribute('aria-hidden','true');t.querySelectorAll('canvas').forEach((c,i)=>c.getContext('2d').drawImage(A[i],0,0));f.append(t);f.style.cssText=`width:${lw/zoom}px;height:${lh/zoom}px;transform:scale(${parseFloat(cv.style.width)*zoom/lw})`;return f};
 const show=(k,i)=>{shut();on=k;const box=$('o-hm'),b=box.children[i],B=$('body');nm.textContent=k?COURT.PIC_N[k]:'달밤';box.parentNode.append(el);const y=fit();el.replaceChildren(cv,face(),nm,tail);const c=b.offsetLeft+b.offsetWidth/2,v=el.offsetWidth,l=cl(c-v/2,3,box.clientWidth-v-3);el.style.left=l+'px';tail.style.left=c-l+'px';tail.hidden=b.offsetTop>8;const top=Math.max(0,y-el.offsetHeight-22),low=y+box.offsetHeight+4-B.clientHeight,to=Math.min(top,Math.max(low,B.scrollTop));if(to!==B.scrollTop)B.scrollTo({top:to,behavior:'smooth'});
  if(k&&!COURT.ready()){el.classList.add('wait');x.clearRect(0,0,cv.width,cv.height);COURT.load().then(()=>{if(on===k)open()},()=>{if(on===k){shut();note('그림을 불러오지 못했어요. 연결을 확인하고 다시 눌러 주세요','bad')}})}else open()};
 // a dozen times a second, or less often when it costs the device too much
 const tick=dt=>{if(on===null||on&&!w)return;ac+=dt;if(ac<gap)return;const t=performance.now();paint(Math.min(ac,.12));ac=0;gap=still?1e9:cl((performance.now()-t)/1000*5,.075,.5)};
 document.addEventListener('click',e=>{if(on!==null&&!$('o-hm').contains(e.target))shut()},true);
 return{show,shut,tick,get on(){return on},get w(){return w}}})();
const drawHm=()=>{const L=Object.keys(COURT.PIC_N).filter(COURT.seenAny),w=$('o-hm'),now=COURT.homeOn();$('o-hm-w').hidden=!L.length;w.textContent='';if(!L.length)return;['',...L].forEach((k,i)=>{const b=mk('button','',k?COURT.PIC_N[k]:'달밤');b.setAttribute('aria-pressed',now===k);b.onclick=()=>{const was=LOOK.on===k;SND.play('click');if(SAVE.hm!==k){SAVE.hm=k;store()}drawHm();homePic();was?LOOK.shut():LOOK.show(k,i)};w.append(b)})};
const drawMenu=()=>{LOOK.shut();for(const b of document.querySelectorAll('#tabs [data-t]'))b.setAttribute('aria-selected',b.dataset.t===tab);for(const t of TABS)$('t-'+t).hidden=t!==tab;$('body').className='sc '+tab;$('body').scrollTop=0;({run:drawRun,gear:drawGear,skill:drawSkill,log:drawLog,help:drawHelp,set:()=>{drawKeep();drawHm()}}[tab]||(()=>{}))()};
document.querySelectorAll('#tabs [data-t]').forEach(b=>b.onclick=()=>{tab=b.dataset.t;SND.play('click');drawMenu()});
const reST=()=>{const r=H.hp/ST.hp;ST=wear();boarArt();H.hp=ST.hp*r;WEAR.dress(SAVE.eq);store()};
// only what was picked up in this run (f) is ever at stake: what he came in with goes to the bag when it is taken off, whatever replaces it
const swap=o=>{const src=SAVE.bag.includes(o)?SAVE.bag:SAVE.run,old=SAVE.eq[o.s];src.splice(src.indexOf(o),1);if(old)(old.f?SAVE.run:SAVE.bag).push(old);SAVE.eq[o.s]=o};
const wearIt=o=>{if(!canWear(o))return note(`${ownN(o)}만 쓸 수 있어요`);swap(o);pickd=o;lastS=performance.now();SND.play('wear');reST();drawGear();note(`${jo(o.n,'을','를')} 입었어요`,'good')};
const wearBest=()=>{const was={...SAVE.eq},val=o=>whole({...SAVE.eq,[o.s]:o});for(let i=0;i<3;i++)for(const s of slots()){const cur=SAVE.eq[s];if(cur&&cur.u)continue;const b=[...SAVE.bag,...SAVE.run].filter(o=>o.s===s&&better(o)).sort((a,b)=>val(b)-val(a))[0];if(b)swap(b)}const n=slots().filter(s=>SAVE.eq[s]!==was[s]).length;pickd=null;if(n){SND.play('wear');reST()}else SND.play('click');drawGear();note(n?`${n}곳을 더 좋은 것으로 바꿨어요`:'지금 입은 것이 가장 좋아요',n?'good':'')};
const sellNow=o=>{for(const L of[SAVE.bag,SAVE.run]){const i=L.indexOf(o);if(i>=0){L.splice(i,1);SAVE.coin+=worth(o);tally('sold')}}if(pickd===o)pickd=null;lastS=performance.now();SND.play('coin');store();drawGear();note(`${wonL(worth(o))} 받았어요`)};
const sell=o=>o.r>1||o.up?ask('정말 판매하시겠습니까?',`${nameOf(o)}, ${RAR[o.r].n}${jo(RAR[o.r].n,'이에요','예요').slice(RAR[o.r].n.length)}. 팔면 되돌릴 수 없어요.`,`${won(worth(o))}에 판다`,()=>sellNow(o)):sellNow(o);
// one line per figure, with the change against what is worn
const stats=(o,cmp=canWear(o))=>{const cur=SAVE.eq[o.s],on=cur===o,ul=mk('ul','sts');for(const k in SKO){const v=skv(o,k),c=cmp&&!on?skv(cur,k):v;if(!v&&!c)continue;const li=mk('li',v?'skl':'skl dim',SKO[k].n+' ');li.append(mk('b','',v?'+'+v:'없음'));if(v!==c)li.append(mk('i',v>c?'up':'dn2',v>c?`▲${v-c}`:`▼${c-v}`));ul.append(li)}const ks=new Set([...Object.keys(o.st),...(cmp&&!on&&cur?Object.keys(cur.st):[])]);for(const k of ks){const v=sv(o,k),c=cur&&!on?sv(cur,k):on?v:0,li=mk('li',v?'':'dim',STAT[k][0]+' ');li.append(mk('b','n',v?`${STAT[k][3]?'-':'+'}${v}${STAT[k][1]}`:'없음'));if(cmp&&v!==c){const d=v-c;li.append(mk('i',d>0?'up':'dn2',d>0?`▲${d}`:`▼${-d}`))}ul.append(li)}return ul};
// what is won or lost when a change of gear passes 3 or 6 points
// what a relic does now, and the next thing that forging would add
const relicSays=(o,all)=>{const L=[hl(UNIQ[o.u].t,'uq')],n=tierOf(o);UNIQ[o.u].p.forEach((t,i)=>{if(i<n-1||all||i===n-1&&(o.up||0)>=5){const e=mk('span','uq p'+(i+1)+(i<n-1?'':' dim'));e.append(mk('b','',i?'+15':'+10'),' '+t);L.push(e)}});return L};
const steps=(a,b)=>{const L=[];for(const k in SKO)[3,6].forEach((n,i)=>{if(a[k]<n&&b[k]>=n)L.push([`${SKO[k].n} +${n} 얻음: ${mile(kitNow(),k,i)}`,'good']);if(a[k]>=n&&b[k]<n)L.push([`${SKO[k].n} +${n} 잃음: ${mile(kitNow(),k,i)}`,'warn'])});return L};
function detail(){const d=$('g-info'),A=$('g-act'),o=pickd;d.textContent=A.textContent='';$('t-gear').classList.toggle('pk',!!o);if(!o)return bulk(A);
 d.style.setProperty('--b',RAR[o.r].c);const can=canWear(o),on=SAVE.eq[o.s]===o,cur=SAVE.eq[o.s],h=mk('div','ih'),nm=mk('strong','',nameOf(o)),off=mk('button','','✕');nm.style.color=RAR[o.r].c;h.append(nm,mk('small','',`${RAR[o.r].n}, ${SLOT[o.s]}${o.ck?', 금 감':''}${on?', 입고 있음':SAVE.run.includes(o)?', 이번 판에 주움':''}`));off.id='g-off';off.setAttribute('aria-label','설명 닫기');off.onclick=()=>{SND.play('click');pickd=null;if(on)kind='';drawGear()};d.append(h,off);
 const m=mk('div','im sc');if(!can)m.append(mk('p','warn',`${ownN(o)}만 쓸 수 있어요.`));if(!on&&can)for(const[t,c]of steps(skills(SAVE.eq),skills({...SAVE.eq,[o.s]:o})))m.append(mk('p',c,t));// what it does now and how it compares first, what it may become later below that
 const R_=o.u?relicSays(o):[],yet=R_.filter(e=>e.classList.contains('dim'));m.append(...R_.filter(e=>!yet.includes(e)),stats(o));if(!on&&can&&cur&&cur.u&&cur.u!==o.u)m.append(mk('p','warn',`바꾸면 ${cur.n}의 힘이 사라져요.`));m.append(...yet);d.append(m);
 if(on)bulk(A);else{const w=mk('button','go px','입기'),x=mk('button','alt px','팔기');x.append(mk('small','',won(worth(o))));w.disabled=!can;w.onclick=()=>wearIt(o);x.onclick=()=>sell(o);A.append(w,x)}const more=()=>m.classList.toggle('more',m.scrollHeight-m.scrollTop>m.clientHeight+6);m.onscroll=more;more()}
// nothing picked: the two things that go for the whole bag. They sit where 입기 and 팔기 were, so a hurried second tap after wearing or selling does nothing
let lastS=0;const bulk=A=>{const any=[...SAVE.run,...SAVE.bag].some(better),b=mk('button','alt px best'+(any?'':' none'),'한 번에 입기');b.append(mk('small','',any?'더 좋은 것으로':'지금이 가장 좋아요'));b.onclick=()=>{if(performance.now()-lastS>450)wearBest()};A.append(b);
 const J=SAVE.bag.filter(o=>!o.r&&!o.up),v=J.reduce((a,o)=>a+worth(o),0);if(!J.length)return;const x=mk('button','alt px','헌것 팔기');x.id='g-junk';x.append(mk('small','',`${J.length}개, ${won(v)}`));x.onclick=()=>{if(performance.now()-lastS<450)return;SAVE.coin+=v;tally('sold',J.length);SAVE.bag=SAVE.bag.filter(o=>!J.includes(o));SND.play('coin');store();drawGear();note(`헌것 ${J.length}개를 팔아 ${wonL(v)} 받았어요`)};A.append(x)};
// the figure in the gear page: turns when tapped, and tries on whatever is picked
let dollD=6,dollF=0;const doll=()=>{const o=pickd,t=o&&canWear(o)&&SAVE.eq[o.s]!==o;WEAR.still(t?{...SAVE.eq,[o.s]:o}:SAVE.eq,$('g-me'),dollD,dollF);$('g-try').textContent=t?'입어 본 모습':''};
$('g-sk').onclick=()=>{tab='skill';who=hix();SND.play('click');drawMenu()};$('g-turn').onclick=()=>{dollD=(dollD+7)%8;tally('turn');SND.play('click');doll()};setInterval(()=>{if(state==='menu'&&tab==='gear'&&!still){dollF=(dollF+1)%4;doll()}},200);
const totals=w=>[['공격력',w.atk*100,'%'],['체력',w.hp,''],['치명타',w.crit*100,'%'],['이동',w.spd*100,'%'],['살기',w.soul*100,'%'],['대기',w.cd*100,'%',1]];
function drawGear(){const all=[...SAVE.run,...SAVE.bag],e=$('g-eq');e.textContent='';
 {const b=mk('button','slot'+(kind?'':' on')),c=mk('span','it px all');c.append(pix('M6 11h20v17H6zM11 11c0-8 10-8 10 0M6 18h20'));b.append(c,mk('small','','전체'));b.setAttribute('aria-pressed',!kind);b.onclick=()=>{SND.play('click');kind='';pickd=null;drawGear()};e.append(b)}
 for(const s of slots()){const o=SAVE.eq[s],b=mk('button','slot'+(kind===s?' on':'')),c=mk('span','it px');if(o){c.style.setProperty('--b',RAR[o.r].c);c.append(itemIcon(o));if(o.up)c.append(mk('em','',`+${o.up}`))}if(all.some(x=>x.s===s&&better(x)))c.append(mk('s'));b.append(c,mk('small','',SLOT[s]));if(o&&o===pickd)c.classList.add('sel');b.setAttribute('aria-label',`${SLOT[s]}, ${o?nameOf(o):'비어 있음'}`);b.onclick=()=>{SND.play('click');if(kind===s&&pickd===(o||null)){kind='';pickd=null}else{kind=s;pickd=o||null}drawGear()};e.append(b)}
 doll();const t=pickd&&canWear(pickd)&&SAVE.eq[pickd.s]!==pickd,A=totals(wear()),B=t?totals(wear({...SAVE.eq,[pickd.s]:pickd})):A,T2=$('g-st');T2.textContent='';A.forEach(([k,v,u,inv],i)=>{const a=Math.round(v),b=Math.round(B[i][1]),q=mk('div');q.append(mk('dt','',k),mk('dd',a===b?'':(b>a)!==!!inv?'up':'dn2',b+u));T2.append(q)});
 const S1=skills(SAVE.eq),S2=t?skills({...SAVE.eq,[pickd.s]:pickd}):S1,Z=$('g-sk');Z.textContent='';for(const k in SKO){const q=mk('span',S2[k]>S1[k]?'up':S2[k]<S1[k]?'dn2':S2[k]?'':'zero');q.append(pix(ICO(SAVE.hero,k)),mk('b','','+'+S2[k]));Z.append(q)}Z.setAttribute('aria-label','기술 강화: '+Object.keys(SKO).map(k=>`${SKO[k].n} +${S2[k]}`).join(', '));
 const g=$('g-bag'),y=g.scrollTop;g.textContent='';let n=0;const add=(L,run)=>{for(const o of srt(L)){if(kind&&o.s!==kind)continue;n++;const c=chip(o,()=>{const now=performance.now(),two=pickd===o&&now-lastT<420;lastT=now;if(two)return wearIt(o);pickd=o;SND.play('click');drawGear()});if(o===pickd)c.classList.add('sel');if(run)c.classList.add('fresh');if(!canWear(o))c.classList.add('off');g.append(mark(c,o))}};add(SAVE.run,1);add(SAVE.bag);if(!n)g.append(mk('p','dim',kind?`${SLOT[kind]} 칸에 넣을 다른 장비가 없어요.`:'비어 있어요.'));g.scrollTop=y;
 $('g-bagn').textContent=`봇짐 ${SAVE.bag.length}/${bagMax()}`;$('g-bagn').className=SAVE.bag.length>=bagMax()-4?'warn':'';$('g-coin').textContent=won(SAVE.coin);
 $('g-hint').textContent=SAVE.run.length?`흰 점 ${SAVE.run.length}개는 안 입으면 잃을 수 있어요`:all.length?'장비를 누르면 설명이 나와요':'아직 챙겨 온 장비가 없어요. 갈림길에서 돌아오면 챙길 수 있어요.';detail()}
// ---- this run
function drawRun(){const s=G.time|0,D=$('u-n');D.textContent='';for(const[k,v]of[['처치',num_(G.kills)],['최고 연속',num_(G.best)],['시간',`${s/60|0}분 ${s%60}초`],['현상금',num_(purse().all)]]){const q=mk('div');q.append(mk('dt','',k),mk('dd','',String(v)));D.append(q)}$('u-w').textContent=LV?whereAmI():'연습 마당';$('u-b').textContent=halved()?'쓰러지거나 포기하면 현상금은 절반만 받아요.':'주지를 처음 잡기 전에는 쓰러져도 현상금을 다 받아요.';const g=$('g-pw');g.textContent='';for(const k of G.cu){const d=mk('div','cu'),q=mk('div');q.append(mk('strong','',CU[k].n),hl(CU[k].t,'pt'));d.append(pix(IC.soul),q);g.append(d)}const P=Object.keys(G.pw);for(const k of P)g.append(powCard(k,G.pw[k]));if(!P.length)g.append(mk('p','dim','아직 얻은 힘이 없어요. 사당이나 문이 막힌 마당을 지나면 고를 수 있어요.'));const m=$('u-m');m.textContent='';m.append(mk('span','',SAVE.meal?`${MEALS[SAVE.meal][0]} `:'먹은 음식 없음'));if(SAVE.meal)m.append(hl(MEALS[SAVE.meal][1]));const L=$('u-l');L.textContent='';for(const o of srt(SAVE.run))L.append(mark(chip(o,()=>{tab='gear';pickd=o;drawMenu()}),o));if(!SAVE.run.length)L.append(mk('p','dim','아직 주운 장비가 없어요.'));$('u-ln').textContent=SAVE.run.length?`${SAVE.run.length}개, 쓰러지면 일부를 잃어요`:''}
// ---- what the hero can do
// which soul sits in a skill, and how far the others are. A foe met once can be hunted: it then waits in the first lap.
const soulRow=(q,nm,own,t,key,where,pic)=>{const n=SAVE.named[q]||0,w=mk('div',pic?'be':''),bar=mk('div','ab'),f=mk('i'),on=SAVE[key]===q,b=mk('button','',n?on?'쫓는 중':'쫓기':where),d=mk('div'),h=hl(t,'tx');f.style.width=n/SOUL_NEED*100+'%';bar.append(f);b.disabled=!n;b.setAttribute('aria-pressed',on);
 b.onclick=()=>{SAVE[key]=on?'':q;SND.play('click');store();const y=$('body').scrollTop;drawSkill();$('body').scrollTop=y;note(on?key==='hunt'?'이제 광대부터 차례로 나와요':'이제 셋이 차례로 나와요':`다음 판부터 ${jo(own,'이','가')} ${{hb:'범골 ',hx:'옛 형장 '}[key]||''}첫 바퀴에 나와요`)};
 if(pic){if(!n)pic.className='un';w.append(pic)}d.append(mk('b','',nm));if(own!==nm)d.append(mk('span','',own));w.append(d,b,bar,mk('span','ct',`${n} / ${SOUL_NEED}`),h);return w};
const soulPick=(k,L)=>{const d=mk('div','nk'),r=mk('div','sg'),own=L.filter(ownSoul),not=L.filter(x=>!ownSoul(x)),Y=mk('div','nkl');for(const x of own.length?['',...own]:[]){const b=mk('button','',x?NK[x].n:'넋 없음');b.setAttribute('aria-pressed',(SAVE.nk[k]||'')===x);b.onclick=()=>{if(x)SAVE.nk[k]=x;else delete SAVE.nk[k];SND.play(x?'soul':'click');store();const y=$('body').scrollTop;drawSkill();$('body').scrollTop=y};r.append(b)}d.append(r);if(SAVE.nk[k])d.append(hl(NK[SAVE.nk[k]].t,'nt'));
 for(const x of not){const i=NAMED.findIndex(q=>q.q===x);Y.append(soulRow(x,NK[x].n,NAMED[i].n,NK[x].t,'hunt',`${i+1}바퀴에 있음`))}if(not.length)d.append(Y);return d};
// the hunter's buttons
const HB={atk:['속사','M7 4C20 8 24 20 28 26M7 4L4 28L28 26M4 28L22 10M15 9l8 0l0 8'],dash:['범 부르기','M6 6l4 6M26 6l-4 6M6 12h20v8l-5 6h-10l-5-6zM11 16v2M21 16v2M14 23h4'],spin:['덫 놓기','M3 22a13 9 0 0 1 26 0zM8 16V9M13 14V7M19 14V7M24 16V9M3 27h26'],pull:['몰이','M16 5a11 11 0 1 0 11 11M27 5v11h-10M16 13v6M13 16h6'],roll:['뒤로 뛰기','M28 24c0-12-8-17-19-13M14 4L7 11l8 6M4 29h22'],rage:['산군','M4 27l7-15 5 8 5-13 8 20zM11 12l0-7M21 7V3'],soul:['범의 혼','M10 26a6 5 0 0 1 12 0 4 3 0 0 1-6 1 4 3 0 0 1-6-1zM5 15v2M11 8v3M21 8v3M27 15v2']};
// 무녀's, and what they become when a god is on her
const SB={atk:['부적','M10 3h13v26H10zM13 9h7M16 9v14M13 15h7M13 21l3 3 4-4'],dash:['살 날리기','M4 27L20 11M12 9h10v10M4 14l5 5M17 27l-4-4M24 4l4 4'],spin:['방울','M16 30V19M9 13a5 5 0 1 0 .1 0M23 13a5 5 0 1 0 .1 0M16 3a5 5 0 1 0 .1 0M10 30h12'],pull:['넋 붙잡기','M16 3c5 6 7 9 7 13a7 7 0 0 1-14 0c0-4 2-6 4-9M4 26c7 4 17 4 24 0'],roll:['작두','M3 27h26M4 20c8-5 16-5 24 0M12 13V5M20 13V5M16 11V3'],rage:['굿판','M5 29V4l9 4-9 5M19 29V4l9 4-9 5M2 29h28'],soul:['신내림','M16 13a6 6 0 1 0 .1 0M16 2v6M6 6l4 4M26 6l-4 4M4 30c3-5 21-5 24 0']},
 SG={gen:{atk:['언월도','M4 28L19 13M16 15C16 7 21 3 28 3c-1 7-5 12-12 12zM12 12l8 8'],dash:['돌격','M3 16h20M15 7l9 9-9 9M28 5v22'],spin:['호령','M4 12v8h5l9 7V5l-9 7zM22 11c2 3 2 7 0 10M26 7c4 5 4 13 0 18'],pull:['신장','M7 21a9 9 0 0 1 18 0zM16 12V4M4 21h24M9 21v7M23 21v7M13 4h6'],roll:['내려찍기','M16 2v17M8 12l8 8 8-8M4 28h24M8 24l-3 4M24 24l3 4'],rage:['장군거리','M16 3v26M8 8h16M10 8v7a6 6 0 0 0 12 0V8M4 29h24M4 21l6 3M28 21l-6 3'],soul:['장군 내림','M8 17a8 8 0 0 1 16 0v4H8zM16 9V3M5 21h22M12 25v4M20 25v4']},
  mama:{atk:['열꽃','M16 12a4 4 0 1 0 .1 0M16 4a4 4 0 1 0 .1 0M24 11a4 4 0 1 0 .1 0M21 20a4 4 0 1 0 .1 0M11 20a4 4 0 1 0 .1 0M8 11a4 4 0 1 0 .1 0'],dash:['손님','M5 24c0-6 3-8 7-8h9l4-7 3 2-2 5v8M10 24v5M22 24v5M12 16c0-6 2-10 5-12'],spin:['배송 방울','M16 30V19M9 13a5 5 0 1 0 .1 0M23 13a5 5 0 1 0 .1 0M16 3a5 5 0 1 0 .1 0M4 26l5-3M28 26l-5-3'],pull:['앓는 귀신','M7 28V14a9 9 0 0 1 18 0v14l-5-4-4 4-4-4zM12 12l2 2M14 12l-2 2M18 12l2 2M20 12l-2 2'],rage:['배송굿','M3 22c4-8 8-10 13-10h6l5-7 2 3-3 6v8M9 22v7M23 22v7M3 29h26'],soul:['손님 내림','M9 28V13a7 7 0 0 1 14 0v15M6 28h20M9 17h14M16 6V2']}};
let who=0;const IC={};const pix=(p,c=mk('canvas'))=>{c.width=c.height=20;const x=c.getContext('2d',{willReadFrequently:true});x.scale(20/32,20/32);x.lineWidth=3.1;x.lineCap='square';x.strokeStyle='#fff';x.stroke(new Path2D(p));const d=x.getImageData(0,0,20,20),o=x.createImageData(20,20),on=(i,j)=>i>=0&&j>=0&&i<20&&j<20&&d.data[(j*20+i)*4+3]>120;for(let j=0;j<20;j++)for(let i=0;i<20;i++){const q=(j*20+i)*4,f=on(i,j),s=on(i,j-1)||on(i-1,j)||on(i+1,j)||on(i,j+1);if(f||s){const v=f?(on(i,j+1)?[246,236,212]:[196,168,132]):[11,10,16];o.data.set([...v,255],q)}}x.putImageData(o,0,0);return c};
document.querySelectorAll('.sk').forEach(b=>{IC[b.id.slice(2)]=b.dataset.i;b.prepend(pix(b.dataset.i));b.dataset.n=[...b.childNodes].find(n=>n.nodeType===3).nodeValue;const l=mk('i','sl');l.id=b.id+'-l';b.append(l)});IC.soul='M16 5a8 8 0 0 1 8 8v13l-4-3-4 3-4-3-4 3V13a8 8 0 0 1 8-8zM13 13v2M19 13v2M4 8v4M28 8v4';
const godNow=()=>!sham()?'':inRun?H.gd||'':SAVE.gd,kitNow=()=>kitOf(SAVE.hero,godNow()),sb=(k,g=godNow())=>(SG[g]||{})[k]||SB[k],ICO=(h,k,g)=>h==='hunt'?HB[k][1]:h==='sham'?sb(k,g)[1]:h==='amh'?EB[k][1]:IC[k],SHOWN={},hix=()=>Math.max(0,HEROES.findIndex(h=>h.id===SAVE.hero));
// names and pictures on the fighting buttons
const goText=()=>({hunt:'사냥하러 간다',sham:'굿하러 간다',amh:'암행하러 간다'}[SAVE.hero]||'베러 간다'),kitUI=()=>{const key=SAVE.hero+(sham()?H.gd||'':'');if(SHOWN.h===key)return;SHOWN.h=key;const g=H.gd||'';$('gh').hidden=!sham()&&!eosa();if(eosa())pix(EB.soul[1],$('ghi'));if(sham())pix(g==='gen'?'M16 2v6M7 21v-4a9 9 0 0 1 18 0v4zM4 22h24M9 28h14':'M6 28V14a10 10 0 0 1 20 0v14l-5-4-5 4-5-4zM12 13v3M20 13v3',$('ghi'));for(const b of document.querySelectorAll('.sk')){const k=b.id.slice(2),n=[...b.childNodes].find(n=>n.nodeType===3);n.nodeValue=hunt()?HB[k][0]:sham()?sb(k,g)[0]:eosa()?EB[k][0]:b.dataset.n;pix(ICO(SAVE.hero,k,g),b.querySelector('canvas'))}$('d-go').textContent=goText();$('g-turn').setAttribute('aria-label',HEROES[hix()].n+' 돌려 보기')};
const known=()=>new Set([...SAVE.found,...[...allWorn(),...SAVE.bag,...SAVE.run,...SAVE.lost].map(o=>o&&o.u).filter(Boolean)]);
// a small picture of a hero in what he wears; the old plain picture until his art has come
const FIRST={},heroEq=id=>id===SAVE.hero?SAVE.eq:SAVE.alt[id]||KIT[id]&&(FIRST[id]=FIRST[id]||starter(id,()=>0))||{},face=(id,spr)=>{if(!WEAR.has(id))return SPR[spr]&&spr[0]==='c'?icon(SPR[spr][6][0]):mk('canvas');const c=mk('canvas');WEAR.still(heroEq(id),c,6,0,id);const x=c.getContext('2d'),d=x.getImageData(0,0,c.width,c.height).data;let a=99,b=0,e=99,f=0;for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++)if(d[(j*c.width+i)*4+3]){a=Math.min(a,i);b=Math.max(b,i);e=Math.min(e,j);f=Math.max(f,j)}const o=mk('canvas');o.width=b-a+1;o.height=f-e+1;o.getContext('2d').drawImage(c,-a,-e);return o};
// the two that walk with the hunter
const catSwap=()=>{if(hunt())CT.forEach((g,i)=>{if(g.k!==SAVE.cats[i]){g.k=SAVE.cats[i];g.st='f';g.t=0;g.jz=0;g.c=1}})};
const cool=c=>{const x=c.getContext('2d'),d=x.getImageData(0,0,c.width,c.height),a=d.data;for(let i=0;i<a.length;i+=4)if(a[i]>222&&a[i+1]>52&&a[i+1]<150&&a[i+2]<115){a[i]=150;a[i+1]=236;a[i+2]=255}x.putImageData(d,0,0);return c};
const catBox=(f,sm)=>{const d=mk('div',sm?'cb sm4':'cb');for(const k in CATS){const i=SAVE.cats.indexOf(k),b=mk('button',i<0?'':'on'),q=mk('div');b.append(icon(SPR[k+'_idle'][7][0]));q.append(mk('strong','',CATS[k].n));if(!sm)q.append(mk('span','',CATS[k].b));b.append(q);b.setAttribute('aria-pressed',i>=0);b.onclick=()=>{if(i>=0)return note('둘은 꼭 데려가요. 바꾸려면 다른 것을 누르세요');SAVE.cats=[SAVE.cats[1],k];SND.play(k==='tc'?'soul':'roar');catSwap();store();f()};d.append(b)}if(!sm)return d;const w=mk('div'),t=mk('div','cl');for(const x of SAVE.cats){const e=mk('div');e.append(mk('b','',CATS[x].n),hl(CATS[x].b));t.append(e)}w.append(d,t);return w};
// the named beasts: one is kept in mind, and comes when a skill calls it. Those not yet his show how far they are
const bstPic=k=>{if(!BEOM.ready())return mk('canvas');const c=icon(SPR[NB[k]+'_walk'][7][0]);return hasBst(k)?cool(c):c};
const birdBox=(f,sm)=>{const w=mk('div'),d=mk('div',sm?'cb sm4':'cb bst');if(!sm)w.append(mk('p','dim','한 마리를 데려가요. 어느 쪽이든 떨어진 장비를 주워다 줘요.'));for(const k in BIRD){const on=SAVE.bd===k,b=mk('button',on?'on':''),q=mk('div');b.append(icon(SPR[k+'_sit'][7][0]));q.append(mk('strong','',BIRD[k].n));if(!sm)q.append(hl(BIRD[k].b,'','span'));b.append(q);b.setAttribute('aria-pressed',on);b.onclick=()=>{if(on)return;SAVE.bd=k;SND.play(k==='mag'?'caw':'kree');birdSwap();store();f()};d.append(b)}w.append(d);if(sm){const t=mk('div','cl'),e=mk('div');e.append(mk('b','',BIRD[SAVE.bd].n),hl('떨어진 장비를 주워다 준다. '+BIRD[SAVE.bd].b));t.append(e);w.append(t)}return w};
// 신: which one is on her, how far the others are, and whether the rite changes one for the other. In a fight only the rite can do that
const godPic=k=>GFX.hasD?icon(SPR[k==='gen'?'gg_idle':'gm_idle'][7][0]):mk('canvas');
const godBox=(f,sm)=>{const w=mk('div'),K=Object.keys(GODS),own=K.filter(hasGod),no=K.filter(k=>!hasGod(k)),run=inRun,now=run?H.gd||'':SAVE.gd;
 if(!sm)w.append(mk('p','dim','이름난 적을 100번 잠재우면 그 넋이 신이 되어 내려요. 신은 하나만 모실 수 있고, 모신 신에 따라 기술이 모두 바뀌어요.'));
 if(own.length){const o=mk('div',sm?'cb sm4 gd':'cb bst gd');for(const k of['',...own]){const on=now===k,b=mk('button',on?'on':''),q=mk('div');b.append(k?godPic(k):face('sham','c_sham'));q.append(mk('strong','',k?GODS[k].n:'신 없이'));if(!sm)q.append(hl(k?GODS[k].b:'귀신 여럿을 거느리고 부적과 저주로 싸운다.'));b.append(q);b.setAttribute('aria-pressed',on);b.onclick=()=>{if(on)return;if(run)return note('싸우는 동안에는 굿판을 벌여야 신이 바뀌어요');SAVE.gd=k;H.gd=k;SND.play(k?'gong':'click');kitUI();store();f()};o.append(b)}w.append(o);
  if(sm){const t=mk('div','cl'),e=mk('div');e.append(mk('b','',now?GODS[now].n:'신 없이'),hl(now?GODS[now].c:'귀신 여럿을 거느리고 부적과 저주로 싸운다.'));t.append(e);w.append(t)}
  if(own.length>1){const b=mk('button','sw_','굿판을 벌이면 다른 신으로 바꿔 모시기');b.setAttribute('role','switch');b.setAttribute('aria-checked',!!SAVE.gs);b.onclick=()=>{SAVE.gs=SAVE.gs?0:1;SND.play('click');store();f()};w.append(b)}}
 if(!sm&&no.length){const Y=mk('div','nkl');for(const k of no){const i=NAMED.findIndex(q=>q.q===GODS[k].nk);Y.append(soulRow(GODS[k].nk,GODS[k].n,GODS[k].own,GODS[k].b,'hunt',`${i+1}바퀴에 있음`,godPic(k)))}w.append(Y)}return w};
// 역졸: who comes when he holds up the 마패. A press brings one more of them; when the horses do not reach, others stay at home. Whatever is left over 포졸 ride
const crewPic=k=>GFX.hasG?icon(SPR[k==='rd'?'rd_run':k+'_w'][7][0]):mk('canvas'),crewMax=k=>CREW[k].nk?1:horses()/CREW[k].c|0,crewTap=k=>{const m={...SAVE.mx},N=horses(),c=(m[k]||0)+1;m[k]=c>crewMax(k)?0:c;let t=crewCost(m);for(const q of Object.keys(CREW).reverse())while(t>N&&q!==k&&m[q]){m[q]--;t-=CREW[q].c}SAVE.mx=fitCrew(m)};
const crewBox=(f,sm)=>{const w=mk('div'),N=horses(),K=Object.keys(CREW).filter(k=>k!=='yj'),own=K.filter(hasCrew),no=K.filter(k=>!hasCrew(k)),L=EOSA.plan(N),n=k=>L.filter(x=>x===k).length;if(!GFX.hasG)EOSA.load().then(f,()=>{});
 if(!sm)w.append(mk('p','dim',`마패에 말이 ${N}필 있어요. 누르면 한 명씩 늘고, 더 태울 말이 없으면 다른 사람이 빠져요. 남는 말에는 포졸이 와요.`));
 if(!sm){const r=mk('div','cw');for(const k of L){const e=mk('span');e.append(crewPic(k),mk('i','','말 '+CREW[k].c));r.append(e)}w.append(r)}
 const o=mk('div',sm?'cb sm4 mnl':'cb bst mnl');for(const k of own){const c=n(k),b=mk('button',c?'on':''),q=mk('div');b.append(crewPic(k));q.append(mk('strong','',CREW[k].n+(c>1?' '+c:'')));q.append(mk('small','',`말 ${CREW[k].c}필`));if(!sm)q.append(hl(CREW[k].b));b.append(q);b.setAttribute('aria-pressed',c>0);b.onclick=()=>{crewTap(k);SND.play(n(k)?'soul':'click');store();f()};o.append(b)}w.append(o);
 {const c=n('yj'),t=mk('div','cl mnl');if(sm)for(const k of own)if(n(k)){const e=mk('div');e.append(mk('b','',CREW[k].n),hl(CREW[k].b));t.append(e)}const e=mk('div');e.append(mk('b','',c?`포졸 ${c}명`:'포졸'),hl(c?'남는 말에 타고 온다. '+CREW.yj.b:'남는 말이 없어서 오지 않는다. 말이 모자랄 때는 대신 온다.'));t.append(e);w.append(t)}
 if(sm||!no.length)return w;w.append(mk('p','dim',(opened(2)?'':'옛 형장은 산군을 잡으면 열려요. ')+'옛 형장의 이름난 적을 100번 베면 마패에 이름이 새겨져요. 그 뒤로는 말 4필로 부를 수 있어요.'));
 if(opened(2)){const Y=mk('div','nkl');for(const k of no)Y.append(soulRow(CREW[k].nk,CREW[k].n,CREW[k].n,CREW[k].b,'hx','아직 못 만남',crewPic(k)));w.append(Y)}return w};
const bstSwap=()=>{if(hunt())GB=scene===1&&SAVE.nb&&BEOM.ready()?guest():null};
const bstBox=(f,sm)=>{const w=mk('div'),K=Object.keys(BST),own=K.filter(hasBst),no=K.filter(k=>!hasBst(k));if((own.length||opened(1)&&!sm)&&!BEOM.ready())BEOM.load().then(f,()=>{});
 if(!sm)w.append(mk('p','dim',(!opened(1)?'범골은 폐사찰 주지를 잡으면 열려요. ':'')+'범골의 이름난 짐승을 100번 잡으면 휘파람에 답해요. 하나를 골라 두면 범 부르기와 몰이를 쓸 때 나타나 돕고, 산군을 쓰면 끝날 때까지 함께 싸워요.'));
 if(own.length){const o=mk('div',sm?'cb sm4':'cb bst');for(const k of own){const on=SAVE.nb===k,b=mk('button',on?'bl on':'bl'),q=mk('div');b.append(bstPic(k));q.append(mk('strong','',BST[k].n));if(!sm)q.append(mk('span','',BST[k].b));b.append(q);b.setAttribute('aria-pressed',on);b.onclick=()=>{SAVE.nb=on?'':k;SND.play(on?'click':'soul');bstSwap();store();f()};o.append(b)}w.append(o)}
 if(sm){if(SAVE.nb){const t=mk('div','cl bl'),e=mk('div');e.append(mk('b','',BST[SAVE.nb].n),hl(BST[SAVE.nb].b));t.append(e);w.append(t)}return w}
 if(no.length&&opened(1)){const Y=mk('div','nkl');for(const k of no)Y.append(soulRow(BST[k].nk,BST[k].n,BST[k].n,BST[k].b,'hb','아직 못 만남',bstPic(k)));w.append(Y)}return w};
function drawSkill(){const t=$('s-who');t.textContent='';HEROES.forEach((h,i)=>{const b=mk('button',i===who?'hw on':'hw');b.append(face(h.id,h.spr),mk('span','',h.n));if(!h.ok)b.append(mk('small','cs_','SOON'));b.setAttribute('aria-pressed',i===who);b.onclick=()=>{who=i;SND.play('click');drawSkill()};t.append(b)});
 const h=HEROES[who],F=known(),EQ=heroEq(h.id),SV=skills(EQ),gd_=h.id==='sham'?h.id===SAVE.hero?godNow():hasGod(SAVE.gd)?SAVE.gd:'':'',K=kitOf(h.id,gd_),hu=h.id==='hunt',sh_=h.id==='sham',am_=h.id==='amh',U=wear(EQ).u,cdk=wear(EQ).cd;$('s-g').hidden=!h.ok;$('s-g').textContent='레벨은 없어요. 장비에 붙은 기술 강화가 모여서 세져요. +3과 +6에서 새 효과가 생겨요. '+(hu?'함께 다닐 둘을 바꾸면 범 부르기와 몰이가 달라져요. 넋으로 부르는 짐승은 거기에 산군까지 거들어요.':sh_?'신을 모시면 기술 일곱이 모두 그 신의 것으로 바뀌어요. 강화는 그대로 이어져요.':am_?'마패를 들었을 때 올 사람을 미리 짜 둘 수 있어요.':'칼춤, 목치기, 원혼 부르기에는 넋을 하나씩 깃들일 수 있어요. 넋은 그 주인인 이름난 적을 100번 베면 얻어요.');$('s-k').hidden=!h.g;if(h.g)$('s-k').replaceChildren(mk('strong','',h.g[0]),mk('span','',h.g[1]));$('s-n').textContent=h.n;$('s-tag').textContent=h.ok?'':'COMING SOON';$('s-b').textContent=h.b;$('s-p').textContent=h.p;
 const C=$('s-c');C.textContent='';C.hidden=!hu&&!sh_&&!am_;if(hu||sh_||am_){const re=()=>{if(state!=='menu'&&state!=='pause'&&$('s-c').offsetParent===null)return;const y=$('body').scrollTop;drawSkill();$('body').scrollTop=y};if(sh_)C.append(mk('h3','','모실 신'),godBox(re));else if(am_)C.append(mk('h3','','부를 역졸'),crewBox(re));else C.append(mk('h3','','함께 다닐 둘'),catBox(re),mk('h3','','함께 다닐 새'),birdBox(re),mk('h3','','넋으로 부르는 짐승'),bstBox(re))}const L=$('s-l');L.textContent='';let hid=0;
 for(const[k,n0,d0,c]of h.sk){const[n,d]=gd_?GODS[gd_].sk[k]:[n0,d0];const li=mk('li');if(h.ok)li.append(pix(ICO(h.id,k,gd_)));const q=mk('div'),tl=mk('div','sn');tl.append(mk('strong','',n));if(h.ok)tl.append(mk('b',SV[k]?'pt':'pt zero','+'+SV[k]));if(c)tl.append(mk('small','',typeof c==='number'?`대기 ${+(c*cdk*(k==='roll'?Math.max(.5,1-.06*SV.roll):1)).toFixed(1)}초`:c));q.append(tl,hl(d,'sd'));
  if(hu&&(k==='dash'||k==='pull'||k==='rage'&&SAVE.nb)){const u=mk('div','cl'),f={dash:'d',pull:'p',rage:'r'}[k],add=(n,t,c)=>{const e=mk('div',c);e.append(mk('b','',n),hl(t));u.append(e)};if(k!=='rage')for(const x of SAVE.cats)add(CATS[x].n,CATS[x][f]);if(SAVE.nb)add(BST[SAVE.nb].n,BST[SAVE.nb][f],'bl');q.append(u)}
  if(h.id==='mang'&&WAYS_M[k]){const u=mk('div','cl');for(const[a,b]of WAYS_M[k]){const e=mk('div');e.append(mk('b','',a),hl(b));u.append(e)}q.append(u)}
  if(h.ok){const from=Object.values(EQ).filter(o=>skv(o,k)).map(o=>`${o.n} +${skv(o,k)}`).join(', '),g=mk('div','ms');g.append(hl(K[k].a));if(from)g.append(mk('em','',from));const nks=h.id!=='mang'?[]:Object.keys(NK).filter(x=>NK[x].k===k);if(nks.length)q.append(soulPick(k,nks));[3,6].forEach((x,i)=>{const e=mk('span',SV[k]>=x?'on':'');e.append(mk('b','','+'+x),mk('span','',mile(K,k,i)));g.append(e)});q.append(g);
   for(const u in UNIQ)if((UNIQ[u].h||'mang')===h.id&&UNIQ[u].k===k){if(!F.has(u)){hid++;continue}const on=U.has(u),p=mk('div',on?'su on':'su');p.append(mk('strong','',UNIQ[u].n+(on?', 입고 있음':'')),hl(UNIQ[u].t));const tn=on?tier(u):0;UNIQ[u].p.forEach((t,i)=>{const e=mk('span','pq'+(tn>i+1?' got':''));e.append(mk('b','',i?'+15':'+10'),' '+t);p.append(e)});q.append(p)}}li.append(q);L.append(li)}
 $('s-h').textContent=h.ok&&hid?`기술을 바꾸는 신물이 ${hid}개 더 있어요. 찾으면 여기에 나와요.`:''}
// ---- runs gone by, and help
let logV='deed',dcat=-1;const dIcon=()=>pix('M9 5h14v7a7 7 0 0 1-14 0zM9 7H4v2a5 5 0 0 0 5 5M23 7h5v2a5 5 0 0 1-5 5M16 19v5M10 27h12');
document.querySelectorAll('#l-s button').forEach(b=>b.onclick=()=>{logV=b.dataset.v;SND.play('click');$('body').scrollTop=0;drawLog()});
const fmt=n=>Math.floor(n).toLocaleString('ko-KR');
function drawDeeds(){const D=DEEDS.list,n=DEEDS.done(),K=$('a-k'),g=$('a-l');$('a-b').style.width=n/D.length*100+'%';K.textContent=g.textContent='';
 for(const c of DEEDS.ORD){const A=D.filter(d=>c<0||d.c===c),b=mk('button','',c<0?'전체':DEEDS.CAT[c]);b.append(mk('small','',`${A.filter(d=>SAVE.ach[d.id]).length}/${A.length}`));b.setAttribute('aria-pressed',c===dcat);b.onclick=()=>{dcat=c;SND.play('click');drawDeeds()};K.append(b)}
 // the nearest to done come first, the finished ones last
 const A=D.filter(d=>dcat<0||d.c===dcat).map(d=>({d,ok:!!SAVE.ach[d.id],p:Math.min(1,d.v()/d.g)})).sort((a,b)=>a.ok-b.ok||(a.d.c===5)-(b.d.c===5)||b.p-a.p);
 for(const{d,ok,p}of A){const x=mk('div',ok?'dd ok':'dd'),hid=d.c===5&&!ok;x.append(mk('strong','',hid?'???':d.n),mk('span','w',ok?'이룸':`엽전 ${d.w}`),mk('p','',hid?'해내면 이름과 내용이 보여요.':''));if(!hid)x.lastChild.append(hl(d.t));if(!ok&&!hid&&d.g>1){const b=mk('div','ab'),i=mk('i');i.style.width=p*100+'%';b.append(i);x.append(b,mk('span','p',`${fmt(Math.min(d.v(),d.g))} / ${fmt(d.g)}`))}g.append(x)}}
// a deed done: one line at the top left, one after another; many at once are told together
// only over the yard and the tavern: on any other page it would cover something, so it waits
const dq=[];let dqT=0,dqX=null;const dOk=()=>state==='play'||state==='inn',dNext=()=>{const e=$('deed');dqX=null;e.hidden=true;if(!dq.length){dqT=0;return}if(!dOk()){dqT=setTimeout(dNext,400);return}const x=dqX=dq.shift();e.hidden=true;void e.offsetWidth;const q=mk('div');q.append(mk('small','','업적'),mk('strong','',x[0]));e.replaceChildren(dIcon(),q,mk('em','',`엽전 +${x[1]}`));e.hidden=false;SND.play('ready');dqT=setTimeout(dNext,2800)};
const dHold=()=>{if(dqX&&!dOk()){dq.unshift(dqX);clearTimeout(dqT);dNext()}};
// coins came in while a page is open: what it says one has must follow
const paid_=()=>{if(state==='inn')innHud();if(state==='menu'&&tab==='gear')$('g-coin').textContent=won(SAVE.coin);if(state==='menu'&&tab==='log')drawLog();if(state==='talk')$('k-coin').textContent=won(SAVE.coin)};
DEEDS.back=v=>{dq.push(['이야기 보상이 올라 차액을 받았어요',v]);if(!dqT)dNext();paid_()};
DEEDS.show=N=>{const w=N.reduce((a,d)=>a+d.w,0);if(N.length>3)dq.push([`${N.length}가지를 이뤘어요`,w]);else for(const d of N)dq.push([d.n,d.w]);if(!dqT)dNext();paid_()};
function drawLog(){for(const b of document.querySelectorAll('#l-s button'))b.setAttribute('aria-pressed',b.dataset.v===logV);$('l-d').hidden=logV!=='deed';$('l-r').hidden=logV!=='runs';$('a-c').textContent=`${DEEDS.done()}/${DEEDS.list.length}`;if(logV==='deed')return drawDeeds();const L=SAVE.hist,g=$('l-l'),D=$('l-n');g.textContent=D.textContent='';for(const[k,v]of[['다녀온 판',SAVE.runs],['벤 적',SAVE.sum],['주지',SAVE.abbot],['산군',SAVE.lord||0],['새 망나니',SAVE.form||0],...(opened(3)?[['임금',SAVE.king||0]]:[]),['최고 기록',L.reduce((a,x)=>Math.max(a,x.k),0)]]){const q=mk('div');q.append(mk('dt','',k),mk('dd','',v.toLocaleString('ko-KR')));D.append(q)}
 if(!L.length){g.append(mk('p','dim','아직 다녀온 판이 없어요. 한 판 다녀오면 여기에 남아요.'));return}for(const x of L){const d=mk('div','lr '+(x.e==='쓰러짐'?'bad':'')),h=mk('div','lh'),t=new Date(x.t);h.append(mk('strong','',x.e),mk('span','',(x.h&&x.h!=='mang'?(HEROES.find(h=>h.id===x.h)||HEROES[0]).n+', ':'')+x.f+(x.d===undefined?'':', '+DN[x.d])+(x.cu?`, 원한 ${x.cu}개`:'')),mk('small','',`${t.getMonth()+1}/${t.getDate()} ${t.getHours()}:${String(t.getMinutes()).padStart(2,'0')}`));const b=mk('div','lb');b.append(hl(`${x.k}마리, ${x.s/60|0}분 ${x.s%60}초, 엽전 ${x.c}`));const p=mk('div','lp');for(const k in x.p){const s=mk('span');s.append(pwIcon(k),mk('i','',String(x.p[k])));s.title=powOf(k,x.h)[0];p.append(s)}d.append(h,b);if(p.children.length)d.append(p);if(x.i){const i=mk('p','li',x.i[0]);i.style.color=RAR[x.i[1]].c;d.append(i)}g.append(d)}}
function drawHelp(){const g=$('e-l');if(g.children.length)return;for(const[t,s,L]of HELP){const d=mk('details'),m=mk('summary');m.append(mk('strong','',t),mk('span','',s));const u=mk('ul');for(const x of L)u.append(Array.isArray(x)?hlLi(x[1],x[0]):hlLi(x));d.append(m,u);g.append(d)}}
const hlLi=(t,c)=>{const l=mk('li',c);l.append(hl(t));return l};
// the version, on the first screen and in the settings: opens what each patch changed. A red mark until the newest has been looked at
const verSeen=v=>{try{if(v)localStorage.setItem('mang-ver',v);return localStorage.getItem('mang-ver')}catch(e){return VER}};$('ver').textContent=$('o-ver').textContent=`v${VER} 패치 기록`;$('ver').classList.toggle('new',verSeen()!==VER);$('o-ver').onclick=$('ver').onclick=()=>{SND.init();SND.play('click');verSeen(VER);$('ver').classList.remove('new');const g=$('n-l');g.textContent='';for(const[v,d,L]of PATCH){const s=mk('section'),h=mk('h3','','v'+v+' ');h.append(mk('small','',d));const u=mk('ul');for(const x of L)u.append(mk('li','',x));s.append(h,u);g.append(s)}$('notes').hidden=false;g.scrollTop=0};$('n-x').onclick=()=>{$('notes').hidden=true};
$('m-close').onclick=unpause;$('cont').onclick=unpause;$('quit').onclick=()=>ask('이번 판을 포기할까요?',`쓰러진 것과 같아요. 주운 장비 중 하나를 지키고, 나머지는 절반만 건져요.${halved()?' 현상금도 절반만 받아요.':''}`,'포기한다',()=>{SND.wake();over()},'계속 싸운다');
// starting waits a moment for the account's save, so that nobody begins from nothing by mistake
let going=false;const enter=async()=>{const n=SAVE.now;if(n&&n.pl&&!drawn(n.pl)){going=true;$('go').textContent=PLACES[n.pl].n+' 불러오는 중';const ok=await fetchPlace(n.pl);if(state!=='title')return;homeText();if(!ok){going=false;return}}going=false;SAVE.now?resume():hasProgress(SAVE)||SAVE.tut.length?goInn():openPick('new')};$('go').onclick=async()=>{if(going)return;SND.init();if(SYNC.st==='wait'){going=true;$('go').textContent='저장 불러오는 중';await Promise.race([SYNC.ready,new Promise(r=>setTimeout(r,8000))]);if(state!=='title'||SYNC.found){going=false;if(state==='title')homeText();return}}enter()};$('m-home').onclick=()=>{SND.play('click');fadeIn();HOME.replay();show('title')};document.querySelectorAll('.nav button').forEach(b=>b.prepend(pix(b.dataset.i)));$('pz').onclick=pause;for(const t of['gear','skill','set'])$('t2-'+t).onclick=()=>{SND.init();if(t==='skill')who=hix();openMenu(t)};$('t2-who').onclick=()=>{SND.init();SND.play('click');openPick('title')};
document.querySelectorAll('[name=dens]').forEach(r=>r.onchange=()=>{dens=+r.value;$('d-r').textContent=DT[dens]});
// ---- first steps: one line at a time, gone as soon as it has been done
const TIP=[
 ['move','왼쪽을 끌어서 움직여요','WASD로 움직여요',()=>1,()=>TP.d>110,'stick'],
 ['atk','베기를 꾹 누르면 이어서 베요','마우스 왼쪽을 꾹 눌러 베요',()=>E.some(e=>e.see&&dist(e.x,e.y,H.x,H.y)<230),()=>H.hits>2,'b-atk'],
 ['roll','구르면 피할 수 있어요. 구르는 동안 안 다쳐요','스페이스로 굴러서 피해요. 구르는 동안 안 다쳐요',()=>G.kills>4,()=>H.st==='roll','b-roll'],
 ['dash','목치기로 요괴를 뚫고 지나가요','Q 목치기로 요괴를 뚫고 지나가요',()=>G.kills>14&&E.length>2,()=>H.st==='dash','b-dash'],
 ['spin','둘러싸이면 칼춤','둘러싸이면 E 칼춤',()=>G.kills>26&&E.length>5,()=>H.st==='spin','b-spin'],
 ['pull','원혼을 부르면 요괴가 한곳에 모여요','R로 원혼을 부르면 요괴가 한곳에 모여요',()=>G.kills>44&&E.length>5,()=>H.st==='cast','b-pull'],
 ['spr','구른 직후에 베면 요괴에게 튀어나가요','스페이스로 구른 직후에 베면 요괴에게 튀어나가요',()=>mang()&&G.kills>9&&SAVE.tut.includes('roll')&&E.some(e=>e.see&&dist(e.x,e.y,H.x,H.y)<200),()=>G.spg>0,'b-roll'],
 ['lep','구른 직후에 칼춤을 쓰면 떼로 뛰어들어요','스페이스로 구른 직후에 E를 누르면 떼로 뛰어들어요',()=>mang()&&SAVE.nk.spin!=='clown'&&SAVE.tut.includes('spin')&&SAVE.tut.includes('spr')&&H.cd.spin<=0&&E.filter(e=>e.see&&dist(e.x,e.y,H.x,H.y)<230).length>5,()=>G.lep>0,'b-spin'],
 ['wnd','큰 적은 벨수록 더 아파요. 막대 아래 붉은 칸이 벤 횟수예요','큰 적은 벨수록 더 아파요. 막대 아래 붉은 칸이 벤 횟수예요',()=>mang()&&G.boss&&G.boss.wu>T&&G.boss.wo>2,()=>TP.t>5,''],
 ['drk','3번째 베기로 여럿을 베면 체력이 차요','3번째 베기로 여럿을 베면 체력이 차요',()=>mang()&&H.hp<ST.hp*.6&&E.filter(e=>e.see&&dist(e.x,e.y,H.x,H.y)<150).length>3,()=>H.dn>0||TP.t>7,'b-atk'],
 ['way','푸른 원혼을 따라가면 다음 길이에요','푸른 원혼을 따라가면 다음 길이에요',()=>G.quiet>.6,()=>TP.t>5||G.quiet<=0&&TP.t>1.5,''],
 ['rage','살기가 가득 찼어요. 살풀이를 눌러요','살기가 가득 찼어요. F 살풀이',()=>H.soul>=100&&H.rage<=0,()=>H.rage>0,'b-rage'],
 ['shd','방패는 앞에서 온 공격을 막아요. 옆으로 돌거나 목치기로 뚫어요','방패는 앞에서 온 공격을 막아요. 옆으로 돌거나 Q 목치기로 뚫어요',()=>MEN.W.gd>2&&!MEN.W.br,()=>MEN.W.br>0,'b-dash'],
 ['gun','붉은 선이 멎으면 바로 쏴요. 선 밖으로 비켜요','붉은 선이 멎으면 바로 쏴요. 선 밖으로 비켜요',()=>MEN.W.aim>0,()=>TP.t>5,''],
 ['clk','서리가 이름을 적고 있어요. 다 적기 전에 베요','서리가 이름을 적고 있어요. 다 적기 전에 베요',()=>MEN.W.wr>0,()=>TP.t>1.5&&!MEN.W.wr,''],
 ['cgr','소매에 붙잡히면 느려져요. 구르면 풀려요','소매에 붙잡히면 느려져요. 스페이스로 구르면 풀려요',()=>H.gr>.3,()=>TP.t>1&&!(H.gr>0),'b-roll'],
 ['cth','붉은 실이 송장을 일으켜요. 실을 끊거나 상궁부터 잡아요','붉은 실이 송장을 일으켜요. 실을 끊거나 상궁부터 잡아요',()=>COURT.TH.length>0,()=>TP.t>2&&!COURT.TH.length,''],
 ['cgm','가마꾼 넷부터 쓰러뜨려요. 가마가 내려앉으면 쳐요','가마꾼 넷부터 쓰러뜨려요. 가마가 내려앉으면 쳐요',()=>E.some(e=>e.id==='G'&&!e.dead&&!e.gd&&e.st==='cast'),()=>!E.some(e=>e.id==='G'&&!e.dead&&!e.gd),''],
 ['sld','공격 버튼을 누른 채 옆 버튼으로 밀어도 기술이 나가요','',()=>touch&&OPT.sld&&G.kills>30&&E.length>2,()=>slid>0||TP.t>9,'']];
// the hunter's own lines; the rest are the same for everyone
const TIPH={cgr:['소매에 붙잡히면 느려져요. 뒤로 뛰면 풀려요','소매에 붙잡히면 느려져요. 스페이스로 뛰면 풀려요'],shd:['방패는 앞에서 온 화살을 막아요. 범 부르기로 뚫거나 덫으로 묶어요','방패는 앞에서 온 화살을 막아요. Q 범 부르기로 뚫거나 E 덫으로 묶어요'],atk:['속사를 꾹 누르면 스스로 겨눠 쏴요. 걸으면서도 쏴요','마우스 왼쪽을 꾹 눌러 쏴요. 쏘면서 걸을 수 있어요'],roll:['뒤로 뛰면서 화살을 뿌려요. 뛰는 동안 안 다쳐요','스페이스로 뒤로 뛰어요. 뛰는 동안 안 다쳐요'],dash:['범 부르기로 둘을 떼 한가운데로 보내요','Q 범 부르기로 둘을 떼 한가운데로 보내요',()=>H.cd.dash>0],spin:['덫은 던지면 바로 닫혀요. 묶인 요괴는 더 아파요','E 덫. 던지면 바로 닫히고, 묶인 요괴는 더 아파요',()=>H.cd.spin>0],pull:['몰이로 한곳에 몰고 덫이나 범 부르기를 써요','R 몰이로 한곳에 몰고 덫이나 범 부르기를 써요',()=>H.cd.pull>0],rage:['살기가 가득 찼어요. 산군을 눌러요','살기가 가득 찼어요. F 산군']};
const TIPA={cgr:['소매에 붙잡히면 느려져요. 잠행으로 벗어나요','소매에 붙잡히면 느려져요. 스페이스 잠행으로 벗어나요'],shd:['방패를 든 적은 방망이로 날리거나 역마 돌진으로 뚫어요','방패를 든 적은 방망이로 날리거나 Q 역마 돌진으로 뚫어요'],atk:['방망이를 꾹 누르면 이어 쳐요. 날아간 요괴가 다른 요괴와 부딪혀요','마우스 왼쪽을 꾹 눌러 이어 쳐요. 날아간 요괴가 다른 요괴와 부딪혀요'],roll:['잠행은 빈 도포를 남기고 숨어요. 숨어서 치면 2배로 아파요','스페이스 잠행. 빈 도포를 남기고 숨어요. 숨어서 치면 2배로 아파요'],
 pull:['마패를 들면 역졸이 와요. 요괴 여섯을 잡으면 말이 한 필 돌아와요','R로 마패를 들면 역졸이 와요. 요괴 여섯을 잡으면 말이 한 필 돌아와요',()=>H.cd.pull>0],dash:['역마 돌진으로 떼를 뚫어요. 내려서 바로 치면 땅을 찍어요','Q 역마 돌진으로 떼를 뚫어요. 내려서 바로 치면 땅을 찍어요',()=>H.cd.dash>0],spin:['포박으로 한데 묶고 하나만 때려요. 나머지도 절반을 맞아요','E 포박으로 한데 묶고 하나만 때려요. 나머지도 절반을 맞아요',()=>H.cd.spin>0],rage:['살기가 가득 찼어요. 출두야를 외쳐요','살기가 가득 찼어요. F 출두야']};
const TIPS={cgr:['소매에 붙잡히면 느려져요. 뛰어오르면 풀려요','소매에 붙잡히면 느려져요. 스페이스로 뛰어오르면 풀려요'],shd:['방패는 앞에서 온 부적을 막아요. 귀신을 보내 터뜨리거나 방울로 굳혀요','방패는 앞에서 온 부적을 막아요. Q로 귀신을 보내거나 E 방울로 굳혀요'],atk:['부적을 꾹 누르면 스스로 겨눠 날려요. 붙은 부적은 잠시 뒤 터져요','마우스 왼쪽을 꾹 눌러 부적을 날려요. 붙은 부적은 잠시 뒤 터져요'],roll:['작두를 타고 뛰어올라 피해요. 떠 있는 동안 안 다쳐요','스페이스로 뛰어올라 피해요. 떠 있는 동안 안 다쳐요'],
 pull:['죽은 요괴가 보랏빛 넋을 남겨요. 넋 붙잡기로 귀신을 일으켜요','죽은 요괴가 보랏빛 넋을 남겨요. R로 귀신을 일으켜요',()=>H.cd.pull>0,()=>SHAM.W.length>2],dash:['살 날리기로 귀신을 떼 한가운데로 보내 터뜨려요','Q로 귀신을 떼 한가운데로 보내 터뜨려요',()=>H.cd.dash>0,()=>SHAM.GH.length>2&&E.length>3],spin:['방울을 흔들면 요괴가 느려지고 더 아프게 맞아요','E 방울. 요괴가 느려지고 더 아프게 맞아요',()=>H.cd.spin>0],rage:['살기가 가득 찼어요. 굿판을 벌여요','살기가 가득 찼어요. F 굿판']},TIPO={hunt:['h_',TIPH],sham:['m_',TIPS],amh:['e_',TIPA]};
let TP={k:null,t:0,d:0,x:0,y:0};function tips(dt){if(state!=='play'||!LV){return}if(!TP.k){for(const t0 of TIP){const w=TIPO[SAVE.hero],q=w&&w[1][t0[0]],t=q?[w[0]+t0[0],q[0],q[1],q[3]||t0[3],q[2]||t0[4],t0[5]]:t0;if(!SAVE.tut.includes(t[0])&&t[3]()){TP={k:t,t:0,d:0,x:H.x,y:H.y};$('tip').textContent=t[touch?1:2];$('tip').className='on';if(t[5]&&t[5]!=='stick')$(t[5]).classList.add('hint');break}}return}
 TP.t+=dt;TP.d+=Math.hypot(H.x-TP.x,H.y-TP.y);TP.x=H.x;TP.y=H.y;const d=TP.k[4]();if(TP.t>.5&&d||TP.t>14){SAVE.tut.push(TP.k[0]);store();const id=TP.k[5];if(id&&id!=='stick')$(id).classList.remove('hint');$('tip').className='';TP={k:null,t:0,d:0,x:0,y:0}}}
// ---- the tavern
let near_=null,go_=null,whoT=null,smithSel=null,hamT=0,hamF=0;
const fadeIn=()=>{const f=$('fade');f.className='';void f.offsetWidth;f.className='on'};
function useScene(n){if(n!==2&&COURT.ACT){COURT.ACT=null;app.classList.remove('live')}if(scene===n&&n!==2)return;scene=n;if(n===2){[PROPS,SOLID,FIRE]=[LV.props.filter(p=>p[0]),LV.solid,LV.fire];WW=LV.w;WH=LV.h;GFX.world(WW,WH,LV.map,LV.look)}else{LV=null;[PROPS,SOLID,FIRE]=n?[INN.props,[],INN.fire]:[YARD.props,YARD.solid,YARD.fire];WW=1100;WH=820;GFX.world(WW,WH)}GFX.scene(n);GFX.clearDecals();app.classList.toggle('temple',n===2)}
const snap=()=>{cam.x=hold(H.x-GFX.vw/2,WW-GFX.vw);cam.y=hold(H.y-GFX.vh*.55,WH-GFX.vh);cam.lx=cam.ly=0};
// the horn's boars are drawn on the valley's sheet
const boarArt=()=>{if((ST.u.has('horn')||hunt()&&SAVE.nb)&&!BEOM.ready())BEOM.load().then(()=>{if(scene===1&&!GB)bstSwap()}).catch(()=>{})};
function goInn(){setTimeout(()=>DEEDS.owed(),900);SND.init();inRun=false;SAVE.now=null;reset();BLOT.length=0;useScene(1);H.x=550;H.y=556;H.a=-Math.PI/2;catIn();near_=go_=null;snap();$('toasts').textContent='';fadeIn();show('inn');innHud();boarArt();if(document.activeElement)document.activeElement.blur()}
// The bounty is paid at the inn: so much a head, more for the lord of the place, and for whoever has a name.
// Whoever falls brings home half of it. Not before the first lord has ever been cut down: a beginner falls often enough.
const namedFee=()=>50+20*G.depth,halved=()=>SAVE.abbot+(SAVE.lord||0)+(SAVE.form||0)+(SAVE.king||0)+G.won>0;
const purse=()=>{const k=DC[dens],foes=Math.round(G.kills*(.07+.025*G.depth)*k),named=Math.round(G.nb*k);let l=0;for(let i=0;i<G.won;i++)l+=120+80*(i+(LV?plc().up:0));const lord=Math.round(l*k),all=foes+lord+named;return{foes,lord,named,all,half:halved()?Math.round(all/2):all}};
const bounty=()=>{const p=purse();return G.end==='쓰러짐'?p.half:p.all};
const endRun=()=>{inRun=false;SAVE.now=null;home_();const best=srt([...SAVE.bag.slice(-40)].filter(o=>o.id>(G.id0||0)))[0];SAVE.hist.unshift({t:Date.now(),h:SAVE.hero,e:G.end||'돌아옴',f:LV||G.floor?whereAmI():'연습 마당',d:dens,cu:G.cu.length,k:G.kills,s:G.time|0,c:bounty(),p:{...G.pw},i:best?[best.n,best.r]:null});SAVE.hist.length=Math.min(SAVE.hist.length,30);SAVE.sum+=G.kills;{const k=WON[G.pl],q=PLACES[G.pl+1];if(q&&!SAVE[k]&&G.won&&G.pl===2){SAVE.nw='pal';SAVE.nwh=[]}if(q&&!SAVE[k]&&G.won)setTimeout(()=>note(`${q.n}${/[골궐]$/.test(q.n)?'로':'으로'} 가는 길이 열렸어요. 길 떠나기에서 고를 수 있어요`,'good'),1200);SAVE[k]=(SAVE[k]||0)+G.won}SAVE.rn[SAVE.hero]=(SAVE.rn[SAVE.hero]||0)+1;{const b=bounty(),fell=G.end==='쓰러짐'&&halved();SAVE.coin+=b;if(b)note(fell?`쓰러져서 현상금은 절반, ${won(b)}만 받았어요`:`현상금 ${wonL(b)} 받았어요`,fell?'':'good')}SAVE.runs++;SAVE.meal=null;SAVE.stock=null;SAVE.tale=Math.min(TALES.length,SAVE.runs+1);const c0=SAVE.coin,sold=trim();const ov=SAVE.bag.length-bagMax();if(ov>0)setTimeout(()=>note(`봇짐이 ${ov}개 넘쳤어요. 떠나기 전에 정리해 주세요`),500);else if(sold)setTimeout(()=>note(`봇짐이 넘쳐서 낮은 장비 ${sold}개를 팔고 ${wonL(SAVE.coin-c0)} 받았어요`),500);store()};
// what is good is never sold unasked, so the bag can be over full: then it has to be put in order before one sets out
const tooFull=()=>{const n=SAVE.bag.length-bagMax();if(n<1)return false;ask('봇짐이 넘쳐요',`${n}개를 팔거나, 녹이거나, 봇짐을 늘려야 떠날 수 있어요.`,'봇짐 열기',()=>openMenu('gear','inn'),'나중에');return true};
const innHud=()=>{$('i-coin').textContent=won(SAVE.coin);const m=$('i-meal');m.textContent='';if(SAVE.meal){m.append(MEALS[SAVE.meal][0]+' ');m.append(hl(MEALS[SAVE.meal][1]))}else m.textContent='아직 안 먹음';$('i-menu').classList.toggle('dot',SAVE.bag.some(better));const g=$('i-go');if(!g.children.length){for(const n of NPC){const b=mk('button'),c=mk('span','fc');c.append(icon(SPR[n.spr][6][n.id==='smith'?0:1]));b.append(c,mk('span','',n.n));b.dataset.n=n.id;b.onclick=()=>{fadeIn();go_=null;H.x=n.x+(n.id==='smith'?-34:30);H.y=n.y+(n.id==='pedd'||n.id==='reap'?46:26);talk(n);snap()};g.append(b)}const b=mk('button','out'),c=mk('span','fc');c.append(pix('M5 28V12l11-7 11 7v16M12 28v-9h8v9M3 12h26'));b.append(c,mk('span','','길 떠나기'));b.onclick=()=>{H.x=550;H.y=640;depart()};g.append(b)}NPC.forEach((n,i)=>g.children[i].classList.toggle('dot',fresh(n)));g.lastChild.classList.toggle('dot',ways()>(SAVE.vs||0))};
const fresh=n=>n.id==='tell'?Object.keys(TELL).some(unheard):n.id==='jumo'?!SAVE.meal:n.id==='reap'?SAVE.lost.length>0:n.id==='pedd'?!stocked():n.id==='smith'?!!SAVE.eng:false;
function innStep(dt){H.t+=dt;H.mv=false;for(const g of GB?[...CT,GB]:CT){g.st='f';follow(g,dt)}if(GB)GB.dis=0;fly(dt);if(state!=='inn')return;let ix=inp.x,iy=inp.y,m=Math.hypot(ix,iy);
 if(m>.15)go_=null;else if(go_){go_.t+=dt;const tx=go_.n?go_.n.x+go_.dx:go_.x,ty=go_.n?go_.n.y+go_.dy:go_.y,d=dist(H.x,H.y,tx,ty);if(go_.n&&dist(H.x,H.y,go_.n.x,go_.n.y)<(go_.n.far||62)-8){const n=go_.n;go_=null;talk(n);return}if(d<6||go_.t>5){go_=null}else{const a=Math.atan2(ty-H.y,tx-H.x);ix=Math.cos(a);iy=Math.sin(a);m=1}}
 if(m>1){ix/=m;iy/=m;m=1}
 if(m>.15){H.mv=true;H.a=Math.atan2(iy/KD,ix);H.run+=dt*11*Math.max(.6,m);H.x+=ix*118*dt;H.y+=iy*118*dt*.78}
 for(const r of INN.rects){const p=8,q=5;if(H.x>r[0]-p&&H.x<r[2]+p&&H.y>r[1]-q&&H.y<r[3]+q){const L=[H.x-r[0]+p,r[2]+p-H.x,(H.y-r[1]+q)*1.5,(r[3]+q-H.y)*1.5],k=L.indexOf(Math.min(...L));if(k===0)H.x=r[0]-p;else if(k===1)H.x=r[2]+p;else if(k===2)H.y=r[1]-q;else H.y=r[3]+q}}
 for(const n of NPC){const d=dist(H.x,H.y,n.x,n.y);if(d<17&&d>.1){H.x=n.x+(H.x-n.x)/d*17;H.y=n.y+(H.y-n.y)/d*17}}
 const gate=Math.abs(H.x-550)<34;H.x=cl(H.x,gate&&H.y>632?524:306,gate&&H.y>632?576:796);H.y=cl(H.y,240,gate?664:628);
 if(H.y>650){go_=null;H.y=648;depart();return}
 near_=null;let b=1;for(const n of NPC){const d=dist(H.x,H.y,n.x,n.y)/(n.far||62);if(d<b){b=d;near_=n}}
 set('act','cls',near_?'go px on':'go px');if(near_)set('act','text',near_.n+'에게 말 걸기')}
function innLife(dt){ // things that move by themselves
 if(R()<dt*20)part(378+rr(-8,8),288,rr(22,28),rr(-5,7),0,rr(12,26),rr(1,2),[.20,.19,.18],.3,rr(1.5,3),-6);
 if(R()<dt*7)part(734+rr(-6,6),290,rr(70,80),rr(-6,6),0,rr(16,30),rr(1,2.4),[.10,.09,.10],.4,rr(2,3.4),-4);
 hamT-=dt;if(hamT<=0){hamF=(hamF+1)%4;hamT=[.5,.16,.10,.42][hamF];if(hamF===2){for(let i=0;i<9;i++)part(716,334,16,rr(-70,70),rr(-10,30),rr(30,110),rr(.2,.5),[2.2,1.2,.35],.05,1,240);if(state==='inn'&&dist(H.x,H.y,716,331)<230)SND.play('clang',1-dist(H.x,H.y,716,331)/250)}}
 if(R()<dt*5)part(735+rr(-12,12),519,rr(4,30),rr(-4,4),0,rr(8,18),rr(.8,1.6),[.05,.02,.06],.9,1,-6)}
function drawInn(vis){for(const n of NPC){if(!vis(n.x,n.y,60))continue;const f=n.id==='smith'?hamF:(T*(n.id==='jumo'?4:2.6)+n.x)%4|0,look=!n.fix&&dist(H.x,H.y,n.x,n.y)<74&&state!=='title';GFX.spr(SPR[n.spr][look?dirOf(ang(n.x,n.y,H.x,H.y)):n.d][f],n.x,n.y,n.z||0,0,0,0,0,999,1,.26)}}
function tags(c){const L=$('tags');if(!L.children.length)for(const n of NPC){const e=mk('div');e.append(mk('i'),mk('span','',n.n));L.append(e)}
 NPC.forEach((n,i)=>{const e=L.children[i],x=(n.x-c.x)/GFX.k,y=(n.y-(n.z||0)-48-c.y)/GFX.k,on=x>-40&&x<lw+40&&y>40&&y<lh-20;e.style.display=on?'':'none';if(!on)return;e.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px) translate(-50%,-100%)`;const f=fresh(n)?'new':'';if(e.className!==f)e.className=f})}
// ---- talking
const btn=(t,c,f,off)=>{const b=mk('button',c+' px',t);b.onclick=f;b.disabled=!!off;return b};
const line=t=>{$('k-line').textContent=t};
const pay=c=>{if(SAVE.coin<c){note('엽전이 모자라요','bad');line(whoT.id==='reap'?'값이 모자란다. 저승도 외상은 없다.':'엽전이 모자라네.');SND.play('click');return false}SAVE.coin-=c;SND.play('coin');return true};
function talk(n){if(!n)return;quiet();if(n.id==='reap'&&ST.u.has('exec'))tally('hat');whoT=n;smithSel=null;smithTab=SAVE.eng?'cut':'up';meltIx=0;warned.clear();show('talk');H.a=ang(H.x,H.y,n.x,n.y);icon(SPR[n.spr][6][n.id==='smith'?0:1],$('k-me'));$('k-n').textContent=n.n;{const nw=SAVE.nw;if(nw&&!SAVE.nwh.includes(n.id)){SAVE.nwh.push(n.id);store();line(nw==='pal'?n.pal:n.aft[nw])}else line(pickOf([...n.say,...(opened(2)?[...n.more,...n.sea]:[]),...(n.fin&&n.aft[nw]?[n.fin]:[]),...(opened(3)?[n.pal]:[]),...(n.aft[nw]?[n.aft[nw]]:[])]))}SND.play('talk');if(n.id==='pedd'){if(!stocked()){SAVE.stock=stockUp();store()}for(const w of SAVE.stock)w.p=askOf(w.o)}body(n);$('k-body').scrollTop=0}
const leave=()=>{if(state!=='talk')return;show('inn');innHud();whoT=null};
const card=(o,r)=>{const d=mk('div','ware'),q=mk('div','wi'),nm=mk('strong','',nameOf(o));nm.style.color=RAR[o.r].c;q.append(nm,mk('small','',`${RAR[o.r].n}, ${SLOT[o.s]}`),stats(o));if(o.u)q.append(...relicSays(o));d.append(mark(chip(o),o),q);if(r)d.append(r);return d};
// a price button is grey, and says so, when the purse is too light
const cost=(c,f,t)=>{const b=btn('', 'alt',f,0);b.append(t||won(c));if(SAVE.coin<c){b.classList.add('poor');b.append(mk('small','',`${(c-SAVE.coin).toLocaleString('ko-KR')} 모자람`))}return b};
// his bundle, drawn here because it is the only place it is seen
const SACK=['......kk....kk......','.....krrk..krrk.....','.....krrrkkrrrk.....','......kdrrrrdk......','.......kdrrdk.......','....kkkkrrrrkkkk....','..kkhaakdrrdkaabkk..','.khaaaabkddkbaaabbk.','.khaaabbbbbbbbaabbk.','khaaaabbbaabbbbabbck','khaaabbaaaaabbbbbbck','kaaabbaaaaaabbbbbcck','kaabbbaaaaabbbbbbcck','kabbbbbaabbbbbbbccck','.kbbbbbbbbbbbbbccck.','.kcbbbbbbbbbbccccck.','..kkccccccccccccck..','....kkkkkkkkkkkk....'],SC_={k:'#120d14',a:'#cfa56c',b:'#a9793f',c:'#7c5228',r:'#d9563a',d:'#8f2f24',h:'#efd2a0'};
const sackIcon=()=>{const c=mk('canvas','sack');c.width=20;c.height=18;const x=c.getContext('2d');SACK.forEach((r,j)=>[...r].forEach((k,i)=>{if(SC_[k]){x.fillStyle=SC_[k];x.fillRect(i,j,1,1)}}));return c};
// ---- the smith's page: what is on the anvil, its odds, and the bag under it
const oddsBar=q=>{const d=mk('div','odd'),b=mk('div','br'),l=mk('div','lg');for(const[n,v,c]of q.ok===100?[['반드시 성공',100,'#7be08c']]:[['성공',q.ok,'#7be08c'],['그대로',q.stay,'#8b8090'],['금 감',q.crack,'#ff9d5c'],['깨짐',q.gone,'#ff3b30']]){if(!v)continue;const i=mk('i');i.style.cssText=`flex:${v} 0 0;background:${c}`;b.append(i);const s=mk('span'),k=mk('i');k.style.background=c;s.append(k,`${n} ${v}%`);l.append(s)}d.append(b,l);return d};
// told once for each thing on each visit, before the first blow that may crack it; the line under the odds stays
const warned=new Set();
// where the page is low the two tabs take the place of what he says
const tight=()=>app.classList.contains('short')||app.classList.contains('low');
let forgeT=0,smithTab='up',meltIx=0;const ro=w=>{const k=(w.charCodeAt(w.length-1)-44032)%28;return w+(k&&k!==8?'으로':'로')};
function smithy(B,n,y0=0){if(SAVE.eng){const q=thingOf(SAVE.eng.id);if(!q)SAVE.eng=null;else if(!lineOf(q))cutTake(true)}const tb=mk('div','th tb');for(const[k,t]of[['up','벼리기'],['cut','새기기']]){const b=btn(t,'alt',()=>{if(performance.now()<forgeT||smithTab===k)return;SND.play('click');smithTab=k;meltIx=0;body(n)});b.classList.toggle('now',smithTab===k);b.classList.toggle('unh',k==='cut'&&!!SAVE.eng&&smithTab!==k);b.setAttribute('aria-pressed',smithTab===k);tb.append(b)}tight()?$('k-t').append(tb):B.append(tb);if(smithTab==='cut')return cutting(B,n,y0);
 const W=slots().map(k=>SAVE.eq[k]).filter(Boolean),L=[...W,...srt(SAVE.bag.filter(o=>o.r>0))];if(!smithSel||!L.includes(smithSel))smithSel=L[0]||null;const o=smithSel;
 if(o){const up=o.up||0,mx=upMax(o),c=forgeCost(o),d=mk('div','fg px'),h=mk('div','ih'),tt=mk('div'),nm=mk('strong','',nameOf(o));d.style.setProperty('--b',RAR[o.r].c);nm.style.color=RAR[o.r].c;if(o.ck)nm.append(mk('span','ck','금 감'));const pp=mk('div','pip');for(let i=0;i<mx;i++)pp.append(mk('i',(i<up?'on ':'')+(i>9?'r ':'')+(i===7||i===10?'g ':'')+(i===up?'nx':'')));tt.append(nm,pp);const ic=chip(o);ic.querySelector('em')?.remove();h.append(ic,tt);d.append(h);
  const ul=mk('ul','sts');for(const k in SKO){const v=skv(o,k);if(!v)continue;const li=mk('li','skl',SKO[k].n+' ');li.append(mk('b','','+'+v));if(up===4)li.append(mk('i','up','▶ +'+(v+1)));ul.append(li)}for(const k in o.st){const g=t=>`${STAT[k][3]?'-':'+'}${t}${STAT[k][1]}`,li=mk('li','',STAT[k][0]+' ');li.append(mk('b','n',g(sv(o,k))));if(up<mx)li.append(mk('i','up','▶ '+g(sv(o,k,up+1))));ul.append(li)}d.append(ul);
  const nx=o.sk&&up<5?['+5','기술 강화가 1 더 붙어요.']:o.u&&up<10?['+10',UNIQ[o.u].p[0]]:o.u&&up<15?['+15',UNIQ[o.u].p[1]]:null;if(nx){const p=mk('p','nx2');p.append(mk('b','',nx[0]),' '+nx[1]);d.append(p)}
  if(up<mx){const q=forgeOdds(o);d.append(oddsBar(q));if(q.crack||q.gone){const w=mk('p','wn');w.append(mk('span','',q.gone?'깨지면 ':'금이 가면 '),'지난 기록을 불러와도 못 되돌려요.');d.append(w)}const hit=()=>{if(performance.now()<forgeT)return;if(!pay(c))return;strikeIt(o,d,n)},go=cost(c,()=>{if(performance.now()<forgeT)return;if(SAVE.coin<c||!q.crack&&!q.gone||q.crack&&warned.has(o.id))return hit();const y=`${won(c)} 내고 두드린다`,kept='결과는 바로 저장돼서, 지난 기록을 불러와도 되돌릴 수 없어요.';SND.play('click');if(q.gone)return ask('금 간 채로 두드릴까요?',`깨질 확률이 ${q.gone}%예요. 깨지면 ${jo(o.n,'은','는')} 영영 사라져요. ${kept}`,y,hit,'그만둔다');ask('여기부터는 금이 갈 수 있어요',`금이 갈 확률이 ${q.crack}%예요. 금 간 채로 또 두드리면 깨져서 사라질 수 있어요. ${kept}`,y,()=>{warned.add(o.id);hit()},'그만둔다')},'');
   if(o.ck){const tw=twinOf(o),r=mk('div','two2'),a=btn('때우기',tw.length?'go':'alt',()=>{if(performance.now()<forgeT)return;const x=twinOf(o)[0];if(!x){SND.play('click');line(o.u?`${jo(o.n,'이','가')} 하나 더 있어야 메우지. 다른 쇠는 안 붙어.`:'');return}ask(`${jo(nameOf(x),'을','를')} 녹일까요?`,`녹인 신물은 사라지고, ${nameOf(o)}의 금이 없어져요.`,'녹여서 때운다',()=>{SAVE.bag.splice(SAVE.bag.indexOf(x),1);delete o.ck;scar(x,2);scar(o,3);tally('mend');store();SND.play('mend');note(`${nameOf(o)}의 금을 때웠어요`,'good');line('쇠가 쇠를 알아보는군. 감쪽같아.');body(n)})});a.append(mk('small','',tw.length?`같은 신물 1개 (${tw.length}개 있음)`:'같은 신물이 없어요'));go.firstChild.nodeValue='그냥 두드리기';const poor=go.querySelector('small');if(!poor)go.append(mk('small','',won(c)));r.append(a,go);d.append(r)}
   else{go.firstChild.nodeValue='벼리기 ';go.firstChild.after(mk('span','',won(c)));go.className=go.className.replace('alt','go');d.append(go)}}
  else d.append(mk('p','ok','끝까지 벼렸어요.'));B.append(d)}else B.append(mk('p','dim','벼릴 장비가 없어요.'));
 if(L.length){const g=mk('div','grid sc');for(const x of L){const c=chip(x,()=>{smithSel=x;SND.play('click');body(n)});if(x===o)c.classList.add('sel');if(W.includes(x))c.classList.add('worn');g.append(c)}B.append(g);g.scrollTop=y0}}
// ---- 새기기: pick a thing, see what will be melted for it, and then choose between the old letters and the new
const skn=(o,k)=>(KIT[owner(o)]||SKO)[k].n,skT=(o,k,v)=>`${skn(o,k)} +${v+((o.up||0)>=5?1:0)}`;
const cutHead=o=>{const d=mk('div','fg px ct'),h=mk('div','ih'),t=mk('div'),nm=mk('strong','',nameOf(o)),c=chip(o);d.style.setProperty('--b',RAR[o.r].c);nm.style.color=RAR[o.r].c;c.querySelector('em')?.remove();t.append(nm,mk('small','',`${RAR[o.r].n}, ${SLOT[o.s]}`));h.append(c,t);d.append(h);return d};
function cutting(B,n,y0){if(SAVE.eng)return cutPick(B,n);const W=slots().map(k=>SAVE.eq[k]).filter(canCut),L=[...W,...srt(SAVE.bag.filter(canCut))];if(!smithSel||!L.includes(smithSel))smithSel=L[0]||null;const o=smithSel;
 if(!o){B.append(mk('p','dim','명품과 신물에만 새길 수 있어요. 지금은 하나도 없어요.'));return}
 const d=cutHead(o),w=lineOf(o),v=w?o.sk[w]:0,g=mk('div','eng'),row=(a,b,c,q)=>{const r=mk('div',c);r.append(mk('span','skl',a));if(q)r.append(mk('span','q','▶ ?'));r.append(mk('small','',b));g.append(r)};
 if(ownSk(o)&&o.sk&&o.sk[ownSk(o)])row(skT(o,ownSk(o),o.sk[ownSk(o)]),'신물의 기술, 그대로','');row(w?skT(o,w,v):'빈 자리',w?'여기를 다시 새겨요':'여기에 하나 더 새겨요','e2',1);
 d.append(g,mk('p','od',`${cutPool(o).map(k=>skn(o,k)).join(', ')} 가운데 하나가 나와요. ${v<CUTMAX?'다섯 번에 한 번은 1 더 깊게 새겨져요.':'이미 가장 깊어서 기술만 바뀌어요.'}`));
 const M=meltOf(o),m=M[meltIx%Math.max(1,M.length)],c=cutCost(o);
 if(m){const r=mk(M.length>1?'button':'div','mel'),q=mk('div'),sk=lineOf(m);{const a=mk('small','','녹일 명품'),i=meltIx%M.length;if(M.length>1)a.append(mk('span','l',` (${M.length}개 중 ${i?i+1+'번째':'가장 싼 것'})`),mk('span','s',` ${i+1}/${M.length}`));q.append(a,mk('strong','',nameOf(m)))}if(sk)q.append(mk('span','skl',skT(m,sk,m.sk[sk])));r.append(itemIcon(m),q);if(M.length>1){r.append(mk('u','','바꾸기'));r.onclick=()=>{if(performance.now()<forgeT)return;SND.play('click');meltIx=(meltIx+1)%M.length;body(n)}}d.append(r)}
 else{const r=mk('div','mel no');r.append(mk('div','','녹일 명품이 없어요. 던전에서 줍거나 보부상에게서 살 수 있어요.'));d.append(r)}
 const go=cost(c,()=>{if(performance.now()<forgeT)return;if(!m){SND.play('click');line('명품 하나는 녹여야 글자가 먹지. 보부상이 하나씩 지고 다니던데.');return}if(SAVE.coin<c)return void pay(c);const f=()=>{if(pay(c))carve(o,m,d,n)};m.up?ask(`${jo(nameOf(m),'을','를')} 녹일까요?`,'벼려 둔 명품이에요. 녹이면 사라져요.','녹인다',f,'그만둔다'):f()},'');go.firstChild.nodeValue='새기기 ';go.firstChild.after(mk('span','',won(c)));go.className=go.className.replace('alt','go');if(!m)go.classList.add('off');d.append(go);B.append(d);
 const gr=mk('div','grid sc');for(const x of L){const q=chip(x,()=>{if(performance.now()<forgeT)return;smithSel=x;meltIx=0;SND.play('click');body(n)});if(x===o)q.classList.add('sel');if(W.includes(x))q.classList.add('worn');gr.append(q)}B.append(gr);gr.scrollTop=y0}
// the new letters are cut; he keeps the old ones or takes the new
function cutPick(B,n){const e=SAVE.eng,o=thingOf(e.id),w=lineOf(o),d=cutHead(o),vs=mk('div','vs'),a={...SAVE.eq,[o.s]:o},b={...SAVE.eq,[o.s]:withLine(o,e.k,e.v)},can=canWear(o),on=SAVE.eq[o.s]===o,A=can?skills(a):null,Z=can?skills(b):null,one=(t,k,v,sum,c,x)=>{const q=mk('div',c);q.append(mk('small','',t),mk('strong','',skT(o,k,v)));if(sum)q.append(mk('span','',`${on?'모두 합쳐':'입으면 합쳐'} +${sum[k]}`));q.append(mk('i','',x||''));vs.append(q)};
 one('지금 것',w,o.sk[w],A,'');one('새로 나온 것',e.k,e.v,Z,'nw',e.deep?'깊게 새겨짐!':'');d.append(vs);if(can)for(const[t,c]of steps(A,Z))d.append(mk('p','st '+c,t));
 const r=mk('div','two2'),end=yes=>{if(performance.now()<forgeT||!SAVE.eng)return;const x=cutTake(yes);SND.play(yes?'mend':'click');reST();SYNC.flush();line(pickOf(SMITHY[yes?'take':'keep']));note(yes?`${nameOf(x)}, 이제 ${skT(x,e.k,e.v)}`:'본디 기술을 그대로 뒀어요',yes?'good':'');body(n)};
 r.append(btn('그대로 둔다','alt',()=>end(false)),btn('새 것으로','go',()=>end(true)));d.classList.add('cpk');d.append(r);B.append(d,mk('p','dim','고르기 전에 나가도 사라지지 않아요. 다음에 와서 고르면 돼요.'))}
// paid, melted and settled before anything is shown. An empty place takes the letters at once: there is nothing to choose
function carve(o,m,d,n){forgeT=1/0;SAVE.bag.splice(SAVE.bag.indexOf(m),1);meltIx=0;const had=!!lineOf(o),e=SAVE.eng=cutOnce(o);tally('etch');if(e.deep)tally('etchd');if(!had)cutTake(true);reST();SYNC.flush();$('k-coin').textContent=won(SAVE.coin);
 anvil(d,n,{ic:itemIcon(o),hits:[.10,.24,.38,.52,.66],T1:.86,T2:e.deep?2.5:1.9,C:e.deep?'#ffd36b':'#7ff0d8',big:!!e.deep,txt:skT(o,e.k,e.v),sub:e.deep?'깊게 새겨졌다!':had?'글자가 새로 나왔어요':'빈 자리에 새겨졌어요',r:'ok',said:e.deep?'deep':'cut',tool:'chisel',mark:ICO(owner(o)||SAVE.hero,e.k)})}
// The blow itself. What comes of it is settled and saved first; the anvil then only shows it. A tap goes straight to the end.
const SMITHY={ok:['좋아, 소리가 맑아졌어.','봐, 쇠가 웃잖아.','이 맛에 망치를 놓지를 못해.'],stay:['쇠가 고집이 세네. 멀쩡하긴 해.','헛손질이야. 물건은 안 상했어.'],crack:['금이 갔어. 또 치면 장담 못 해.'],gone:['…미안하게 됐네. 쇠도 갈 때가 있는 법이야.'],m10:['열 번을 넘긴 쇠는 스스로 빛나지.'],m15:['더는 못 벼려. 이 이상은 쇠가 아니라 귀신이야.'],cut:['됐어. 글자가 살아 있구먼.','칼은 두들기고, 이름은 파는 거지.'],deep:['이거 봐, 글자가 깊게 먹었어.'],take:['좋아. 이제 이 쇠는 그쪽으로 기울 거야.','이름값을 하겠지. 두고 보라고.'],keep:['그래, 본디 것이 나을 때도 있지.']};
function strikeIt(o,d,n){forgeT=1/0;const u0=o.up||0,worn=SAVE.eq[o.s]===o,ic=itemIcon(o),name=nameOf(o),st0={};for(const k in o.st)st0[k]=sv(o,k);const r=forgeOnce(o),up=o.up||0;tally('forge');if(r==='ok'){if(up===5)tally('forged');if(up===10)tally('f10');if(up===15){tally('f15');if(o.ck){delete o.ck;scar(o,3)}}}
 let left=null;if(r==='gone'){tally('broke');if(worn){delete SAVE.eq[o.s];left=SAVE.bag.filter(b=>b.s===o.s&&canWear(b)).sort((a,b)=>score(b)-score(a))[0]||null;if(left)SAVE.bag.splice(SAVE.bag.indexOf(left),1);else if(o.s===slots()[0])left=Object.values(starter(SAVE.hero)).find(b=>b.s===o.s);if(left)SAVE.eq[o.s]=left}else SAVE.bag.splice(SAVE.bag.indexOf(o),1)}
 reST();SYNC.flush();$('k-coin').textContent=won(SAVE.coin);
 const big=r==='ok'&&(up===10||up===15),easy=u0<7,H_=easy?[.16]:[.26,.62,1.02],T1=easy?.24:r==='ok'?1.14:1.30,T2=T1+(easy?.62:big&&o.u?3.2:r==='ok'?1.1:r==='stay'?.95:2.4);
 const C=r==='ok'?big?up>14?'#7ff0d8':'#ffd36b':'#8fe0a0':r==='stay'?'#c9bda8':r==='crack'?'#ff9d5c':'#ff5a4a',txt=r==='ok'?up===15?'끝까지 벼렸다 +15':`성공! +${up}`:r==='stay'?u0?`그대로 +${u0}`:'그대로':r==='crack'?'쩍! 금이 갔다':'깨졌다';
 const sub=r==='ok'?big&&o.u?UNIQ[o.u].p[up>14?1:0]:Object.keys(o.st).slice(0,1).map(k=>`${STAT[k][0]} ${statText(k,st0[k]).slice(STAT[k][0].length+1)} ▶ ${statText(k,sv(o,k)).slice(STAT[k][0].length+1)}`).join(''):r==='stay'?'장비는 멀쩡해요':r==='crack'?'능력은 그대로예요':left?`${ro(left.n)} 갈아입었어요`:'다시 돌아오지 않아요';
 anvil(d,n,{ic,hits:H_,T1,T2,C,big,txt,sub,r,said:up===15&&r==='ok'?'m15':up===10&&r==='ok'?'m10':r,easy,hi:up>14})}
// What is shown over the card: the tool falls at the times in hits, and at T1 it is told what came of it. r: ok, stay, crack, gone. tool: the hammer, or the chisel that leaves glowing letters.
function anvil(d,n,{ic,hits:H_,T1,T2,C,big,txt,sub,r,said,easy=false,hi=false,tool='hammer',mark=''}){const cut=tool==='chisel',G_=[];if(cut){const q=pix(mark).getContext('2d').getImageData(0,0,20,20).data;for(let j=0;j<20;j++)for(let i=0;i<20;i++)if(q[(j*20+i)*4]>150)G_.push([i,j]);G_.sort((a,b)=>a[1]*1.6+a[0]-b[1]*1.6-b[0])}
 const v=mk('div','anv'),cv=mk('canvas'),m=mk('div','am');m.append(mk('strong','',txt),mk('p','',sub));m.style.setProperty('--c',C);v.append(cv,m);d.append(v);v.setAttribute('role','status');SND.init();
 const z=3,cw=cv.width=Math.max(60,Math.round(v.clientWidth/z)),ch=cv.height=Math.max(36,Math.round(v.clientHeight/z)),x=cv.getContext('2d'),ax=cw/2|0,ay=Math.min(ch-15,Math.max(ic.height+8,ch*.66|0)),P_=[],em=(X,Y,n,c,s,g=170)=>{for(let i=0;i<n;i++){const a=rr(-Math.PI,0),k=rr(.3,1)*s;P_.push({x:X+rr(-4,4),y:Y,vx:Math.cos(a)*k,vy:Math.sin(a)*k,t:0,l:rr(.25,.7),c:c[R()*c.length|0],g})}};
 const SPK=['#fff4d0','#ffd36b','#ff9d3c','#ff6a2a'],hm=mk('canvas');hm.width=30;hm.height=13;{const h=hm.getContext('2d'),q=(c,...a)=>{h.fillStyle=c;h.fillRect(...a)};q('#120d14',0,5,22,4);q('#8a5a30',1,6,20,2);q('#b98349',1,6,20,1);q('#120d14',19,0,10,13);q('#4b4a58',20,1,8,11);q('#8d8c9c',20,1,8,3);q('#c9c8d4',20,1,8,1);q('#2c2b36',20,10,8,2)}
 let sh=0,fl=0,i=0,t0=performance.now(),over=false,shown=false,bits=null,raf=0;const me=$('k-me'),pose=f=>icon(SPR.n_smith[6][f],me);
 const end=()=>{if(over)return;over=true;cancelAnimationFrame(raf);forgeT=performance.now()+320;pose(0);if(whoT===n&&state==='talk')body(n)};
 const reveal=()=>{if(shown)return;shown=true;m.classList.add('on');line(pickOf(SMITHY[said]));if(r==='ok'){SND.play('forged',big?1:0);em(ax,ay-6,big?70:26,hi||cut&&!big?['#eafff8','#7ff0d8','#35c9a8']:big?['#fff8dc','#ffd36b','#ffb03c']:SPK,big?120:85,big?60:150);fl=1;buzz(big?[30,40,30,40,120]:30)}else if(r==='stay')SND.play('dull');else if(r==='crack'){SND.play('crack');sh=3;rift(ic);em(ax,ay-8,14,['#ff9d5c','#ff6a2a','#5a3a30'],70);buzz([60,30,60])}
  else{SND.play('shatter');sh=4;buzz([90,40,140]);const q=ic.getContext('2d').getImageData(0,0,ic.width,ic.height).data;bits=[];for(let b=0;b<ic.height;b++)for(let a=0;a<ic.width;a++){const k=(b*ic.width+a)*4;if(q[k+3]>99){const g=((a+b*.7)/7|0)*1.9+(b/8|0);bits.push({x:a,y:b,c:`rgb(${q[k]},${q[k+1]},${q[k+2]})`,vx:Math.sin(g)*38+rr(-7,7),vy:-46-Math.cos(g*1.7)*32+rr(-8,8),t:0})}}em(ax,ay-8,24,['#8b8798','#5a5668','#ff6a2a'],90)}};
 v.onclick=()=>{const t=(performance.now()-t0)/1000;if(t<.12)return;if(!shown){t0=performance.now()-T1*1000;while(i<H_.length)i++;reveal()}else if((performance.now()-t0)/1000>T1+.22)end()};
 let last=t0;const fr=now=>{if(over)return;if(!v.isConnected){over=true;forgeT=now+200;return}const t=(now-t0)/1000,dt=Math.min(.04,(now-last)/1000);last=now;while(i<H_.length&&t>=H_[i]){if(cut){SND.play('chisel',i);sh=1;const[a,b]=G_[Math.min(G_.length-1,G_.length*(i+1)/H_.length|0)];em(ax-10+a,ay-ic.height/2-6+b,7,['#eafff8','#7ff0d8','#ffd36b'],46);buzz(8)}else{SND.play('anvil',i+(easy?1:0));sh=i===2?3:2;fl=.6;em(ax,ay-7,9+i*7,SPK,60+i*22);buzz(12+i*10)}pose(2);i++}
  if(t>=T1)reveal();if(i<H_.length&&H_[i]-t<.14)pose(1);else if(i&&t-H_[i-1]>.10&&t<H_[i-1]+.2)pose(3);
  sh=Math.max(0,sh-dt*16);fl=Math.max(0,fl-dt*4);const ox=OPT.shake?Math.round(rr(-1,1)*sh*.5):0,oy=OPT.shake?Math.round(rr(-1,1)*sh*.5):0;
  x.setTransform(1,0,0,1,0,0);x.fillStyle='#120d14';x.fillRect(0,0,cw,ch);['#1b1218','#26161a','#341d1b','#44271c'].forEach((c,k)=>{x.fillStyle=c;const w=cw*(.92-k*.2),h=ch*(.62-k*.13);x.fillRect((cw-w)/2|0,ch-h|0,w|0,h|0)});x.translate(ox,oy);
  {const q=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(ax+a,ay+b,w,h)};q('#0c0a10',-24,-1,46,8);q('#0c0a10',-11,6,22,6);q('#0c0a10',-16,11,32,6);q('#3c3a48',-23,0,44,6);q('#6d6a7d',-23,0,44,2);q('#a5a2b5',-14,0,34,1);q('#2a2834',-10,6,20,6);q('#3c3a48',-15,12,30,4);q('#565366',-15,12,30,1)}
  if(!bits){const k=shown&&r==='ok'?Math.max(0,1-(t-T1)*2.4):0,y=ay-ic.height+4-Math.round(k*3)+(i&&!shown&&t-H_[i-1]<.06?1:0);if(shown&&r==='ok'&&big||fl>.05){x.globalAlpha=shown&&big?.30+.12*Math.sin(t*9):fl*.5;x.fillStyle=shown&&big?C:'#ff9d3c';const R0=ic.width*.5+(shown&&big?9+Math.sin(t*7)*1.5:5);for(let a=0;a<3;a++){const r=R0-a*4;for(let b=-r|0;b<=r;b++){const w=Math.sqrt(Math.max(0,r*r-b*b))|0;x.fillRect(ax-w,y+ic.height/2+b|0,w*2,1)}}x.globalAlpha=1}x.drawImage(ic,ax-ic.width/2|0,y);if(fl>.5&&!shown){x.globalCompositeOperation='lighter';x.globalAlpha=.4;x.drawImage(ic,ax-ic.width/2|0,y);x.globalAlpha=1;x.globalCompositeOperation='source-over'}}
  if(cut){const N=shown?G_.length:Math.round(G_.length*i/H_.length),X=ax-10,Y=ay-ic.height/2-6-(shown?Math.round(Math.max(0,1-(t-T1)*2.4)*3):0)|0,on=shown&&big?'#ffd36b':'#7ff0d8';if(N){x.fillStyle='#08110f';for(let k=0;k<N;k++)x.fillRect(X+G_[k][0]-1,Y+G_[k][1]-1,3,3);for(let k=0;k<N;k++){x.fillStyle=!shown&&k>=N-G_.length/H_.length&&t-H_[i-1]<.09||shown&&(k*7+(t*22|0))%23===0?'#ffffff':on;x.fillRect(X+G_[k][0],Y+G_[k][1],1,1)}}
   if(!shown&&i<H_.length){const[a,b]=G_[Math.min(G_.length-1,G_.length*(i+.5)/H_.length|0)],tx=X+a,ty=Y+b;for(let k=0;k<14;k++){x.fillStyle='#120d14';x.fillRect(tx+k-1,ty-k-1,4,3)}for(let k=0;k<14;k++){x.fillStyle=k<9?k%2?'#c9c8d4':'#8d8c9c':'#8a5a30';x.fillRect(tx+k,ty-k,2,1)}}}
  if(bits)for(const b of bits){b.t+=dt;b.vy+=190*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;const Y=Math.min(ay+14,ay-ic.height+4+b.y);if(b.t<1.5){x.fillStyle=b.c;x.fillRect(ax-ic.width/2+b.x|0,Y|0,1,1)}}
  if(!shown){const nx=i<H_.length?H_[i]:9,pv=i?H_[i-1]:-9,up_=t-pv<.07?0:cl(Math.min((t-pv-.07)/.16,1),0,1),dn=nx-t<.08?cl((nx-t)/.08,0,1):1,a=-(cut?.6:1.15)*Math.min(up_,dn),gp=cut?G_[Math.min(G_.length-1,G_.length*(i+.5)/H_.length|0)]:null;x.save();cut?x.translate(ax-10+gp[0]+37,ay-ic.height/2-6+gp[1]-14):x.translate(ax+ic.width/2+12,ay-6);x.rotate(-a);x.scale(-1,1);x.imageSmoothingEnabled=false;x.drawImage(hm,2-0,-7);x.restore()}
  for(let k=P_.length;k--;){const p=P_[k];p.t+=dt;if(p.t>p.l){P_.splice(k,1);continue}p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;x.fillStyle=p.c;x.fillRect(p.x|0,p.y|0,1,1)}if(shown&&big&&R()<dt*40)P_.push({x:ax+rr(-14,14),y:ay-rr(2,14),vx:rr(-4,4),vy:-rr(14,34),t:0,l:rr(.5,1.1),c:C,g:0});
  if(t>T2)return end();raf=requestAnimationFrame(fr)};raf=requestAnimationFrame(fr)}
function body(n){const B=$('k-body'),y0=B.querySelector('.grid')?.scrollTop||0;B.textContent='';$('k-t').querySelector('.tb')?.remove();const sm=n.id==='smith';$('talk').classList.toggle('smi',sm);B.classList.toggle('fix',sm&&!(smithTab==='cut'&&SAVE.eng));$('k-coin').textContent=won(SAVE.coin);
 if(n.id==='jumo'){B.append(mk('p','dim',SAVE.meal?`이미 ${jo(MEALS[SAVE.meal][0],'을','를')} 먹었어요. 다음 판이 끝날 때까지 힘이 남아요.`:'한 판에 한 가지만 먹을 수 있어요. 힘은 다음 판이 끝날 때까지 남아요.'));for(const k in MEALS){const[a,t,c]=MEALS[k],free=!SAVE.ate&&k==='guk',d=mk('div','ware'),q=mk('div','wi');q.append(mk('strong','',a),hl(t,'sd'));d.append(q,SAVE.meal===k?mk('span','ok','먹음'):cost(free?0:c,()=>{if(!pay(free?0:c))return;SAVE.meal=k;SAVE.ate=1;tally('m_'+k);reST();H.hp=ST.hp;store();note(`${a}: ${t}`,'good');line(k==='mak'?'천천히 마셔. 칼 든 사람이 취하면 내가 곤란해.':'그래, 많이 먹어. 갚을 생각 말고 살아서 와.');body(n)},free?'첫 그릇은 공짜':''));if(SAVE.meal&&SAVE.meal!==k)d.lastChild.disabled=true;B.append(d)}}
 if(n.id==='smith')smithy(B,n,y0);
 if(n.id==='pedd'){const k=SAVE.sack||0;if(k<SACKS){const d=mk('div','exp px'),t=mk('div','t'),p=mk('p','dim'),q=mk('div','pip'),c=sackCost(),h=cloth();d.style.setProperty('--b','#ffd98a');p.append('질긴 무명 1필 ',mk('b',h>0?'n':'warn',h>0?`(${h}필 있음)`:'(없음)'));for(let i=0;i<SACKS;i++)q.append(mk('i',i<k?'on':''));t.append(mk('strong','',`봇짐 ${bagMax()}칸 ▶ ${bagMax(k+1)}칸`),p,q);const b=cost(c,()=>{if(cloth()<1){SND.play('click');line('무명이 있어야 깁지. 이름난 놈들이 한 필씩 두르고 다닌다오.');return}if(!pay(c))return;SAVE.sack=k+1;SND.play('wear');store();note(`봇짐이 ${bagMax()}칸이 됐어요`,'good');line('튼튼하게 기웠소. 이제 욕심껏 담으시오.');body(n)});if(h<1)b.classList.add('off');d.append(sackIcon(),t,b);B.append(d);if(h<1)B.append(mk('p','dim','네임드를 처음 잡을 때마다 질긴 무명이 한 필씩 나와요.'))}for(const w of SAVE.stock){const d=card(w.o,w.sold?mk('span','dim','팔림'):cost(w.p,()=>{if(!pay(w.p))return;w.sold=1;SAVE.bag.push(w.o);tally('buy');if(w.o.u)tally('buyu');if(w.o.r===2)tally('fine');if(w.o.u&&!SAVE.found.includes(w.o.u))SAVE.found.push(w.o.u);trim();store();note(`${jo(w.o.n,'을','를')} 샀어요`,'good');line('좋은 눈이오! 무르기는 없소.');body(n)}));if(w===SAVE.stock[0]&&w.o.r===2)d.querySelector('small').append(mk('b','tg','오늘의 명품'));B.append(d)}const j=SAVE.bag.filter(o=>!o.r),v=j.reduce((a,o)=>a+worth(o),0);if(j.length)B.append(btn(`헌것 ${j.length}개 팔고 ${won(v)} 받기`,'alt wide1',()=>{SAVE.coin+=v;tally('sold',j.length);SAVE.bag=SAVE.bag.filter(o=>o.r);store();SND.play('coin');line('쯧, 고철값은 쳐 드리리다.');body(n)}));B.append(mk('p','dim','헌것은 안 팔아요. 명품은 하나씩 꼭 있어요. 한 판 다녀오면 물건이 바뀌어요.'))}
 if(n.id==='tell'){let who=TELL[SAVE.hero]&&unheard(SAVE.hero)?SAVE.hero:Object.keys(TELL).find(unheard)||(TELL[SAVE.hero]?SAVE.hero:'mang');
  const again=async z=>{if(!COURT.ready()&&!await fetchPlace(3)||state!=='talk')return;leave();COURT.tell(z,()=>{goInn();H.x=n.x+30;H.y=n.y+30;snap();talk(n)})},es=Object.keys(COURT.PIC_N);
  const showT=(i,z)=>{const W=TELL[who],L=W.L,N=W.open(),Z=COURT.END[who];i=Math.max(0,Math.min(N-1,i));B.textContent='';const tb=mk('div','th t4');for(const h in TELL){const b=btn('','alt',()=>{SND.play('talk');who=h;showT(TELL[h].told())});b.append(face(h,HEROES.find(q=>q.id===h).spr),mk('span','',HEROES.find(q=>q.id===h).n));b.classList.toggle('now',h===who);b.classList.toggle('unh',h!==who&&unheard(h));b.setAttribute('aria-pressed',h===who);tb.append(b)}
   if(z){B.append(tb,mk('h3','',Z[z][0]));for(let j=1;j<4;j++)B.append(mk('p','tale',Z[z][j]));B.append(who===SAVE.hero?btn('장면 다시 보기','alt wide1',()=>{SND.play('click');again(z)}):mk('p','dim',`장면은 ${ro(HEROES.find(h=>h.id===who).n)} 나선 뒤에 다시 볼 수 있어요.`))}else B.append(tb,mk('h3','',`${i+1}. ${L[i][0]}`),mk('p','tale',L[i][1]));if(!z&&i>=W.told()){W.hear(i+1);store();DEEDS.soon()}const r=mk('div','tl'),nh=W.told();L.forEach((t,q)=>{const b=btn(String(q+1),'alt',()=>{SND.play('talk');showT(q)},q>=N);if(q===i&&!z)b.classList.add('now');r.append(b)});
   const pr=mk('p','tw_');pr.append(hl(nh<L.length?`여덟 토막을 다 들으면 엽전 1,000을 받아요. ${nh}/${L.length}`:'이야기를 다 들어 엽전 1,000을 받았어요.'));B.append(r,pr,mk('p','dim',N<L.length?who==='mang'?'한 판 다녀오면 다음 토막을 들을 수 있어요.':`${ro(HEROES.find(h=>h.id===who).n)} 한 판 다녀오면 다음 토막을 들을 수 있어요.`:'여기까지가 지금 아는 이야기예요.'));
   if(Z&&(opened(3)||es.some(q=>SAVE.ed[who+'.'+q]))){const q=mk('div','te');for(const e of es){const has=!!SAVE.ed[who+'.'+e],b=btn(has?Z[e][0]:'아직 못 본 끝','alt',()=>{SND.play('talk');showT(i,e)},!has);if(e===z)b.classList.add('now');q.append(b)}r.before(mk('h3','th3','이야기'));B.append(mk('h3','th3','궁궐에서 갈리는 세 가지 끝'),q)}$('k-body').scrollTop=0};showT(TELL[who].told())}
 if(n.id==='reap'){if(!SAVE.lost.length)B.append(mk('p','dim','쓰러져서 잃은 장비가 이 사람에게 와요. 지금은 없어요.'));else{B.append(mk('p','dim','하나만 돌려받을 수 있어요. 고르면 나머지는 영영 사라져요.'));for(const o of SAVE.lost)B.append(card(o,cost(worth(o)*3,()=>{const go=()=>{if(!pay(worth(o)*3))return;SAVE.bag.push(o);SAVE.lost=[];tally('back');trim();store();note(`${jo(o.n,'을','를')} 되찾았어요`,'good');line('가져가라. 나머지는 강을 건넜다.');body(n)};SAVE.lost.length>1&&SAVE.coin>=worth(o)*3?ask(`${jo(o.n,'을','를')} 되찾을까요?`,`나머지 ${SAVE.lost.length-1}개는 영영 사라져요.`,`${won(worth(o)*3)} 낸다`,go):go()})))}}
}
$('k-x').onclick=$('k-x2').onclick=leave;$('act').onclick=()=>talk(near_);
// ---- the gate
const PLF=[()=>SPR.p_bhead,()=>SPR.t_roar[7][0],()=>SPR.i_32,()=>SPR.i_56],drawPlaces=()=>{const g=$('d-pl');if(!opened(SAVE.pl||0))SAVE.pl=0;g.textContent='';PLACES.forEach((p,i)=>{const now=(SAVE.pl||0)===i,no=!opened(i),b=mk('button',now?'plc_ now':'plc_'),q=mk('div');b.setAttribute('aria-pressed',now);b.disabled=no;q.append(mk('strong','',p.n),mk('small','',no?`${jo(PLACES[i-1].bs,'을','를')} 잡으면 열려요`:p.of));b.append(icon(PLF[i]()),q);if(i&&!no&&!SAVE.st[PLK[i]+'0'])b.append(mk('i','nw_','새로 열림'));b.onclick=()=>{SND.play('click');SAVE.pl=i;store();drawPlaces()};g.append(b)});const p=PLACES[SAVE.pl||0];$('d-t').replaceChildren(mk('b','','보스 '+p.bs),p.t);if(ways()>(SAVE.vs||0)){SAVE.vs=ways();store()}if(!drawn(SAVE.pl||0))fetchPlace(SAVE.pl)};
const depart=()=>{quiet();show('gate');drawPlaces();{const q=mk('span');q.append(mk('b','',HEROES[hix()].n),mk('em','','바꾸기'));$('d-w').replaceChildren(face(SAVE.hero,HEROES[hix()].spr),q)}$('d-r').textContent=DT[dens];const m=$('d-m'),ate=SAVE.meal,q=mk('small');q.append(ate?hl(MEALS[ate][1]):'빈속이에요. 한 판 동안 힘이 돼요');m.replaceChildren(mk('b','',ate?MEALS[ate][0]:'밥 먹고 가기'),q);$('d-e').disabled=!!ate};
$('d-go').onclick=async()=>{const b=$('d-go');if(b.disabled||tooFull())return;if(SAVE.pl&&!drawn(SAVE.pl)){b.disabled=true;b.textContent=PLACES[SAVE.pl].n+' 불러오는 중';const ok=await fetchPlace(SAVE.pl);b.disabled=false;b.textContent=goText();if(!ok||state!=='gate')return}fadeIn();begin()};$('d-ch').onclick=()=>{SND.play('click');openPick('gate')};$('d-e').onclick=()=>{show('inn');innHud();$('i-go').firstChild.click()};$('d-no').onclick=()=>{H.y=572;H.a=-Math.PI/2;show('inn')};
$('i-menu').onclick=()=>{quiet();openMenu('gear','inn')};$('i-menu').prepend(pix('M6 11h20v17H6zM11 11c0-8 10-8 10 0M6 18h20'));
const tapAt=p=>{const x=cam.x+p.x*GFX.k,y=cam.y+p.y*GFX.k;let b=44,n=null;for(const q of NPC){const d=Math.hypot(q.x-x,q.y-(q.z||0)-22-y);if(d<b){b=d;n=q}}if(n){const a=ang(n.x,n.y,H.x,H.y);go_={n,dx:0,dy:n.id==='pedd'||n.id==='reap'?50:24,t:0};if(dist(H.x,H.y,n.x,n.y)<(n.far||62)){go_=null;talk(n)}}else go_={x,y,t:0}};
// ---- settings
let zoom=1,unit=1,b0=1,rot=false,lw=0,lh=0;const pt=e=>rot?{x:e.clientY,y:innerWidth-e.clientX}:{x:e.clientX,y:e.clientY};
// Where the fighting buttons stand: from the corner to the middle of each, on a tall screen (p) and on a wide one (l). The four used all the time lie in a fan close round the attack, one short move of the thumb away (in v0.26 they stood too far off); what keeps a finger from the wrong one is that the nearest is taken. The second set is how it was up to v0.25. stk is where the ring waits. GAP draws them all nearer to the attack or further from it
const BTN=['atk','roll','dash','spin','pull','rage'],GAP=[.9,1,1.16],SPOT=[{p:{atk:[68,92],roll:[154,60],dash:[154,132],spin:[48,180],pull:[120,204],rage:[192,204],stk:[92,151]},l:{atk:[70,80],roll:[156,48],dash:[156,120],spin:[50,168],pull:[122,192],rage:[194,192],stk:[112,104]}},{p:{atk:[63,65],roll:[150,46],dash:[146,116],spin:[78,152],pull:[216,84],rage:[146,186],stk:[84,124]}}];SPOT[1].l=SPOT[1].p;
let MID=[],RST=[0,0];const side=()=>lw>lh?'l':'p',mine=()=>{const m=OPT.my&&OPT.my[side()];return m&&[...BTN,'stk'].every(k=>m[k]&&isFinite(m[k][0])&&isFinite(m[k][1]))?m:null},spots=()=>{const q=OPT.lay===2&&mine()||SPOT[OPT.lay===1?1:0][side()],f=GAP[OPT.gap]||1,o={},[x,y]=q.atk;for(const k in q)o[k]=k==='atk'||k==='stk'?[...q[k]]:[x+(q[k][0]-x)*f,y+(q[k][1]-y)*f];return o},btnS=k=>OPT.lay===1?k==='atk'?86:56:OPT.lay===2&&mine()&&!OPT.my.v?k==='atk'?92:60:k==='atk'?88:58; // places set by hand before v0.27 keep the size they were set with
// MID: name, middle and half side of each button in the points of the screen; every finger is measured against it
const applyBtn=()=>{const bs=[.86,1,1.16][OPT.btn]||1;app.style.setProperty('--bs',bs);app.classList.toggle('lefty',!!OPT.hand);if(!lw)return;b0=unit*bs;const q=spots(),low=lh-$('sb').offsetHeight;
 MID=BTN.map(k=>{const s=btnS(k),t=$('b-'+k).style,x=cl(q[k][0],s/2+4,lw/b0-s/2-4),y=cl(q[k][1],s/2+3,low/b0-s/2-4);t.setProperty('--x',x);t.setProperty('--y',y);t.setProperty('--s',s);return[k,OPT.hand?x*b0:lw-x*b0,low-y*b0,s/2*b0]});RST=[OPT.hand?lw-q.stk[0]*unit:q.stk[0]*unit,low-q.stk[1]*unit];ringAt();
 // upright, the hints stand above the ring and beside the buttons, or above them all where there is no room; what was picked up is told above the buttons
 if(lh>=lw){const y0=low-Math.max(206,q.stk[1]+72)*unit,F=MID.map(([k,x,y,r])=>{const m=k==='rage'?r*1.12:r;return[OPT.hand?lw-x-m:x-m,y-m,y+m]}),over=L=>lh-Math.min(lh,...L.map(f=>f[1]))+12,w=Math.min(lw*.86,...F.filter(f=>f[1]<y0&&f[2]>y0-84).map(f=>f[0]-20)),by=w>=150;for(const[k,v]of[['tl',by?w:lw*.86],['tb',by?lh-y0:over(F)],['tt',Math.max(236*unit+14,over(F.filter(f=>f[0]<205*unit)))]])app.style.setProperty('--'+k,v.toFixed(1))}};
// How far away the eye is: art pixels along the short side of the screen. A monitor is large and near the face, so it stands well back, or the ground rushes by.
const VIEW=[[.87,1,1.14],[.84,1,1.2]],eye=()=>{const up=lh>=lw,big=Math.min(lw,lh)>=600,h=up?COURT.ACT||hunt()?1.22:sham()?1.12:eosa()?1.08:1:1;return Math.round(touch?up?(big?300:232)*h:big?330:262:up?300*h:365)},far=()=>COURT.ACT?1:VIEW[touch?0:1][OPT[own('view')]];
// an ending is seen from the same distance whoever it is about
let actV=false;const resee=()=>{actV=!!COURT.ACT;if(!GFX||!lw)return;GFX.size(lw,lh,eye(),touch?0:.5,far());app.style.setProperty('--dk',(1/GFX.k).toFixed(4)+'px');if(!actV)snap()};
// the settings travel with the record, but a phone and a monitor each keep their own choice of view
const own=k=>k==='view'&&!touch?'vpc':k;
const setShake=v=>{OPT.shake=v;keep();paint()};
const SEG={shake:['끔','약하게','보통'],hit:['끔','약하게','세게'],btn:['작게','보통','크게'],gap:['좁게','보통','넓게'],lay:['새 배치','예전 배치','내 배치'],stk:['손 닿는 곳','한 자리'],view:['가까이','보통','멀리'],dmg:['끔','큰 것만','전부'],txt:['보통','크게','더 크게'],hand:['오른쪽','왼쪽']},SWT=['vib','loud','sld'];
const paint=()=>{for(const k in SEG)document.querySelectorAll(`#o-${k} button`).forEach((b,i)=>b.setAttribute('aria-pressed',OPT[own(k)]===i));for(const k of SWT)$('o-'+k).setAttribute('aria-checked',OPT[k]?'true':'false');for(const k of['fx','mus']){$('o-'+k).value=OPT[k];$('o-'+k+'-v').textContent=OPT[k]?OPT[k]*10+'%':'끔'}SND.vol(OPT.fx/10,OPT.mus/10);applyBtn()};
for(const k in SEG)SEG[k].forEach((n,i)=>{const b=mk('button','',n);b.onclick=()=>{if(k==='lay'&&i===2&&!mine())return openLay();OPT[own(k)]=i;keep();paint();if(k==='txt'||k==='view')layout()};$('o-'+k).append(b)});
for(const k of SWT)$('o-'+k).onclick=()=>{OPT[k]=OPT[k]?0:1;keep();paint();if(k==='vib')buzz(40);if(k==='loud')SND.loud(OPT.loud)};
for(const k of['fx','mus'])$('o-'+k).oninput=e=>{OPT[k]=+e.target.value;keep();paint()};
$('o-test').onclick=()=>{SND.init();const m=$('o-msg');if(!OPT.fx&&!OPT.mus){m.textContent='효과음과 음악이 모두 꺼져 있어요.';return}SND.play('test');setTimeout(()=>{const run=SND.state()==='running';m.textContent=run?'북소리를 냈어요. 안 들리면 폰의 무음 모드와 음량을 확인해 주세요.':'브라우저가 소리를 막고 있어요. 한 번 더 눌러 주세요.'},450)};
if(!(OPT.shake in SHK))OPT.shake=1;for(const k of['view','vpc'])if(!(OPT[k]in VIEW[0]))OPT[k]=1;SND.loud(OPT.loud);paint();
// ---- moving the buttons by hand: a copy of them on a page of its own, dragged about, and kept apart for a phone held upright and one held sideways
let Y=null,yd=null;const yRad=k=>k==='stk'?52*unit:btnS(k)/2*b0,yMid=k=>{const s=k==='stk'?unit:b0,near=k==='stk'?!OPT.hand:OPT.hand,low=lh-$('sb').offsetHeight;return[near?Y[k][0]*s:lw-Y[k][0]*s,low-Y[k][1]*s]};
const yPut=(k,x,y)=>{const r=yRad(k),s=k==='stk'?unit:b0,near=k==='stk'?!OPT.hand:OPT.hand,low=lh-$('sb').offsetHeight;x=cl(x,r+5,lw-r-5);y=cl(y,(lw>lh?.24:.3)*lh+r,low-r-2);Y[k]=[+((near?x:lw-x)/s).toFixed(1),+((low-y)/s).toFixed(1)]};
const yDraw=()=>{for(const b of $('y-b').children){const k=b.dataset.k,t=b.style;t.setProperty('--x',Y[k][0]);t.setProperty('--y',Y[k][1]);t.setProperty('--s',btnS(k));b.classList.toggle('dn',!!yd&&yd.k===k)}const[x,y]=yMid('stk');$('y-s').style.transform=`translate(${x-62*unit}px,${y-62*unit}px)`};
function openLay(){SND.play('click');const q=spots(),g=$('y-b'),z=$('y-s');Y={};for(const k in q)Y[k]=[...q[k]];g.textContent='';for(const k of BTN){const b=mk('div','sk'+(k==='atk'?' atk':''));b.dataset.k=k;b.append(pix(ICO(SAVE.hero,k,godNow())),[...$('b-'+k).childNodes].find(n=>n.nodeType===3).nodeValue);g.append(b)}z.textContent='';for(const i of['ring','nub']){const c=mk('canvas');c.width=c.height=31;c.getContext('2d').drawImage($(i),0,0);z.append(c)}$('lay').hidden=false;yDraw()}
const shutLay=()=>{$('lay').hidden=true;Y=yd=null};
$('y-g').addEventListener('pointerdown',e=>{e.preventDefault();if(yd)return;const p=pt(e);let b=null,bd=1e9;for(const k in Y){const[x,y]=yMid(k),d=Math.hypot(p.x-x,p.y-y);if(d<yRad(k)+20*unit&&d<bd){bd=d;b=k}}if(!b)return;try{$('y-g').setPointerCapture(e.pointerId)}catch(_){}const[x,y]=yMid(b);yd={k:b,id:e.pointerId,dx:x-p.x,dy:y-p.y,was:[...Y[b]]};yDraw()});
$('y-g').addEventListener('pointermove',e=>{if(!yd||e.pointerId!==yd.id)return;const p=pt(e);yPut(yd.k,p.x+yd.dx,p.y+yd.dy);yDraw()});
// let go on top of another, it steps aside; with no room for that, it goes back
for(const n of['pointerup','pointercancel'])$('y-g').addEventListener(n,e=>{if(!yd||e.pointerId!==yd.id)return;const k=yd.k,was=yd.was;let bad=1;for(let i=0;i<60&&bad;i++){bad=0;for(const o in Y)if(o!==k){const a=yMid(k),b=yMid(o),dx=a[0]-b[0]||.5,dy=a[1]-b[1]||.5,d=Math.hypot(dx,dy),m=yRad(k)+yRad(o)+6*unit;if(d<m){bad=1;yPut(k,a[0]+dx/d*(m-d+1),a[1]+dy/d*(m-d+1))}}}if(bad)Y[k]=was;yd=null;SND.play('click');yDraw()});
$('o-mv').onclick=openLay;$('y-x').onclick=()=>{SND.play('click');shutLay()};$('y-0').onclick=()=>{SND.play('click');const q=SPOT[0][side()];for(const k in q)Y[k]=[...q[k]];yDraw()};$('y-ok').onclick=()=>{OPT.my={...(OPT.my||{}),[side()]:Y,...(OPT.lay!==2?{v:1}:{})};OPT.lay=2;OPT.gap=1;shutLay();keep();paint();SND.play('ready');note('버튼 자리를 저장했어요','good')};
// ---- screen: portrait, landscape, and a turned layout for phones whose rotation is locked
function layout(){if(Y)shutLay();const w=innerWidth,h=innerHeight,o=lw+'x'+lh;lw=rot?h:w;lh=rot?w:h;if(o!==lw+'x'+lh)LOOK.shut();app.style.cssText=rot?`width:${lw}px;height:${lh}px;transform:translate(${w}px,0) rotate(90deg)`:`width:${lw}px;height:${lh}px`;const m=Math.min(lw,lh);unit=+cl(m/390,.82,touch?1.3:1.6).toFixed(3);app.style.setProperty('--u',unit);zoom=(lw>lh&&lh>=500?cl(Math.min(lh/600,lw/1000),1,1.7):lh>=lw&&lw>=560?cl(Math.min(lw/560,lh/820),1,1.6):1)*(lh<500||lh<680&&lh>=lw?[1,1.06,1.12]:[1,1.1,1.2])[OPT.txt]*(lh>=lw?cl(lw/350,.9,1):1);if(lh>=lw)zoom=Math.min(zoom,lw/315);app.style.setProperty('--z',zoom.toFixed(3));app.classList.toggle('slim',lh>=lw&&lw/zoom<350);applyBtn();HOME.size(lw,lh,devicePixelRatio||1);if(state==='title')homeText();app.classList.toggle('wide',lw>lh);app.classList.toggle('short',lh<500);if(state==='pick')pickSize();app.classList.toggle('low',lh/zoom<(lh>=lw?680:640)&&lh>=500);app.style.setProperty('--rl',cl(Math.floor((lh/zoom-518)/62),2,6)*62+48+'px');$('turn').textContent=lw>lh?'세로로 보기':'가로로 보기';if(GFX){GFX.size(lw,lh,eye(),touch?0:.5,far());app.style.setProperty('--dk',(1/GFX.k).toFixed(4)+'px');cam.x=hold(H.x-GFX.vw/2,WW-GFX.vw);cam.y=hold(H.y-GFX.vh*.55,WH-GFX.vh)}if(state==='talk'&&whoT&&whoT.id==='smith'&&performance.now()>forgeT)body(whoT)}
// nothing but the lists inside may scroll: a browser bringing something into view must not push the whole page up
addEventListener('scroll',e=>{const t=e.target===document?document.scrollingElement:e.target;if(t&&(t===app||t===document.body||t===document.documentElement||t.id==='menu')&&(t.scrollTop||t.scrollLeft))t.scrollTop=t.scrollLeft=0},true);
let ow=innerWidth>innerHeight;addEventListener('resize',()=>{if(codeOn==='in')return;const n=innerWidth>innerHeight;if(n!==ow){ow=n;rot=false}layout()});
$('turn').onclick=()=>{rot=!rot;layout()};if(!touch)$('turn-w').hidden=true;
// ---- who goes out
const TRAIT={mang:[['거리',1],['맷집',5],['떼 사냥',4],['소환',2]],hunt:[['거리',5],['맷집',2],['떼 사냥',4],['소환',4]],sham:[['거리',3],['맷집',2],['떼 사냥',4],['소환',5]],amh:[['거리',1],['맷집',3],['떼 사냥',5],['소환',4]]};
let pkFrom='title',pkId='mang',pkBusy=false;
PICK.init({cv:$('w-c'),icon,hero:id=>HEROES.find(h=>h.id===id),eq:heroEq,key:id=>id+Object.values(heroEq(id)).map(o=>o&&o.id+'.'+(o.up||0)).join(),cats:()=>SAVE.cats,bird:()=>SAVE.bd,beast:()=>SAVE.nb&&BEOM.ready()?{k:SAVE.nb,L:cs({k:SAVE.nb},'run'),fx:cool}:null,god:()=>hasGod(SAVE.gd)&&GFX.hasD?SAVE.gd:'',crew:()=>GFX.hasG?EOSA.plan(horses()):[],up:()=>lh>=lw,name:()=>{const a=$('w-n').getBoundingClientRect(),b=$('w-c').getBoundingClientRect();return rot?(b.right-a.right)/b.width:(a.top-b.top)/b.height}});
const pickSize=()=>{const r=$('w-st'),z=1;PICK.size(r.offsetWidth*z,r.offsetHeight*z,Math.min(devicePixelRatio||1,2.5))};
function openPick(f){if(SAVE.nb&&!BEOM.ready())BEOM.load().then(()=>{if(state==='pick'){PICK.clear();drawPick()}},()=>{});pkFrom=f;pkId=SAVE.hero;fadeIn();show('pick');PICK.clear();PICK.to(pkId);drawPick();pickSize();for(const h in KIT)if(!WEAR.has(h))WEAR.load(h).then(()=>{if(state==='pick'){PICK.clear();drawPick()}},()=>{if(state==='pick')note('그림을 불러오지 못했어요. 연결을 확인해 주세요','bad')})}
function drawPick(){const h=HEROES.find(x=>x.id===pkId),L=$('w-l'),busy=!!SAVE.now&&pkId!==SAVE.hero;L.textContent='';for(const x of HEROES){const b=mk('button',(x.id===pkId?'hw on':'hw')+(x.ok?'':' no'));b.append(face(x.id,x.spr),mk('span','',x.n));if(!x.ok)b.append(mk('small','cs_','SOON'));if(x.id===SAVE.hero&&pkFrom!=='new')b.append(mk('i','now'));b.setAttribute('role','radio');b.setAttribute('aria-checked',x.id===pkId);b.onclick=()=>{if(pkId===x.id)return;pkId=x.id;SND.play('click');PICK.to(x.id);drawPick();$('w-b').scrollTop=0};L.append(b)}
 $('w-n').textContent=h.n;$('w-s').textContent=h.p;const B=$('w-b');B.textContent='';const d=mk('dl');for(const[k,v]of TRAIT[h.id]){const q=mk('div'),p=mk('dd');for(let i=0;i<5;i++)p.append(mk('i',i<v?'on':''));p.setAttribute('aria-label',v+' / 5');q.append(mk('dt','',k),p);d.append(q)}B.append(d);
 if(h.id==='hunt'){const re=()=>{if(state!=='pick')return;const y=B.scrollTop;PICK.clear();drawPick();B.scrollTop=y};B.append(mk('h3','','함께 다닐 둘'),catBox(re,1),mk('h3','','함께 다닐 새'),birdBox(re,1));if(beastsOwned())B.append(mk('h3','','넋으로 부르는 짐승'),bstBox(re,1))}
 if(h.id==='sham'&&godsOwned()){const re=()=>{if(state!=='pick')return;const y=B.scrollTop;PICK.clear();drawPick();B.scrollTop=y};B.append(mk('h3','','모실 신'),godBox(re,1))}
 if(h.id==='amh'){const re=()=>{if(state!=='pick')return;const y=B.scrollTop;PICK.clear();drawPick();B.scrollTop=y};B.append(mk('h3','','부를 역졸'),crewBox(re,1))}
 B.append(mk('p','',h.b));
 if(h.ok&&pkFrom!=='new'){const E=Object.values(heroEq(h.id)).filter(Boolean),n=Object.values(skills(heroEq(h.id))).reduce((a,b)=>a+b,0);B.append(mk('p','dim',E.length&&(SAVE.alt[h.id]||h.id===SAVE.hero)?`입은 장비 ${E.length}개, 기술 강화 합계 +${n}. 장비는 저마다 따로 입고, 봇짐과 엽전은 함께 써요.`:`처음 나설 때 쓸 ${{hunt:'활과',sham:'방울채와',amh:'방망이와'}[h.id]||'칼과'} 옷을 가지고 있어요. 장비는 저마다 따로 입고, 봇짐과 엽전은 함께 써요.`))}
 if(!h.ok){const u=mk('ul');for(const q of h.sk){const l=mk('li');l.append(mk('strong','',q[1]+' '),hl(q[2]));u.append(l)}B.append(u)}
 const g=$('w-go');g.disabled=!h.ok||busy;g.textContent=!h.ok?'COMING SOON':busy?'싸우던 판을 끝낸 뒤에':pkFrom==='new'?`${h.n}${(h.n.charCodeAt(h.n.length-1)-44032)%28?'으로':'로'} 시작한다`:h.id===SAVE.hero?`${h.n} 그대로`:`${h.n}${(h.n.charCodeAt(h.n.length-1)-44032)%28?'으로':'로'} 바꾼다`;
 // a fade at the foot while there is more below
 const m=B.onscroll=()=>B.classList.toggle('mr',B.scrollTop+B.clientHeight<B.scrollHeight-10);m()}
async function pickHero(id){if(id===SAVE.hero&&WEAR.has(id))return true;try{await WEAR.load(id)}catch(e){note('그림을 불러오지 못했어요. 연결을 확인하고 다시 눌러 주세요','bad');return false}setHero(id);SHAM.wipe();EOSA.wipe();GFX.vio=vioOf();who=hix();pickd=null;ST=wear();H.hp=ST.hp;WEAR.dress(SAVE.eq);kitUI();if(GFX&&lw)layout();catIn();TP={k:null,t:0,d:0,x:0,y:0};$('tip').className='';layout();store();return true}
const pickOut=()=>{fadeIn();if(pkFrom==='gate'){H.x=550;H.y=640;depart()}else if(pkFrom==='new'){show('title')}else show('title')};
$('w-x').onclick=()=>{SND.play('click');pickOut()};$('w-go').onclick=async()=>{if(pkBusy)return;pkBusy=true;const same=pkId===SAVE.hero;$('w-go').textContent='불러오는 중';const ok=await pickHero(pkId);pkBusy=false;if(state!=='pick')return;if(!ok)return drawPick();SND.play({hunt:'roar',sham:'gong',amh:'drum'}[pkId]||'rage');if(pkFrom==='new')goInn();else{pickOut();if(!same)note(`이제 ${jo(HEROES[hix()].n,'이','가')} 나서요`,'good')}};
// ---- keep the browser out of the way: no text selection, magnifier, callout or zoom; only .sc areas scroll
const tapOk=e=>e.target.closest&&e.target.closest('[data-tap]');
for(const k of['touchstart','touchend'])document.addEventListener(k,e=>{if(!tapOk(e))e.preventDefault()},{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches.length>1||!(e.target.closest&&e.target.closest('.sc')))e.preventDefault()},{passive:false});
for(const k of['gesturestart','gesturechange','gestureend','selectstart','dragstart','contextmenu','dblclick'])document.addEventListener(k,e=>{if(e.target!==$('c-t')||k[0]==='g')e.preventDefault()},{passive:false});
document.addEventListener('wheel',e=>{if(e.ctrlKey)e.preventDefault()},{passive:false});
document.addEventListener('pointerdown',()=>SND.wake(),true);
// ---- controls
const press=(id,f,u)=>{const b=$(id);b.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;e.preventDefault();e.stopPropagation();try{b.setPointerCapture(e.pointerId)}catch(_){}b.classList.add('dn');f()});for(const k of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(k,e=>{if(e.pointerType!=='mouse')return;b.classList.remove('dn');u&&u()})};
const want=k=>{inp.want[k]=1;clearTimeout(want[k]);want[k]=setTimeout(()=>inp.want[k]=0,260)};
press('b-atk',()=>inp.atk=true,()=>inp.atk=false);for(const k of['roll','dash','spin','pull','rage'])press('b-'+k,()=>want(k));
const stick=$('stick'),nub=$('nub'),pad=$('pad');
const mouse=e=>{const p=pt(e);inp.mouse=true;inp.mx=cam.x+p.x*GFX.k;inp.my=cam.y+p.y*GFX.k};
pad.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||state!=='play'&&state!=='inn')return;e.preventDefault();if(state==='inn'){tapAt(pt(e));return}if(e.button===0){inp.atk=true;mouse(e)}else if(e.button===2)want('dash')});
pad.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')mouse(e)});for(const k of['pointerup','pointercancel'])pad.addEventListener(k,e=>{if(e.pointerType==='mouse')inp.atk=false});
// ---- fingers. Each is followed by itself. One on the steering half of the screen steers; any other means the button nearest to it, so that the gaps between them are never empty
// FG: x y now, s steers, bx by the middle of its ring, k the button under it, ax ay where it came upon that button, atk it holds the attack, off the page changed under it
const FG=new Map,ownHalf=p=>OPT.hand?p.x>lw/2:p.x<lw/2,steers=()=>[...FG.values()].find(f=>f.s);let slid=0;
// seconds until a skill can be used
const waits=k=>k==='atk'?0:k==='rage'?H.soul<100||H.rage>0?9:0:Math.max(0,H.cd[k]-(k==='dash'?dashFree():k==='spin'?snareFree():0));
// which button a finger means: the one it lies on, or else the nearest within m. One that cannot be used yet gives way a little to one that can
const btnAt=(p,m)=>{let b=null,bs=1e9;for(const[k,x,y,r]of MID){const u=Math.abs(p.x-x),v=Math.abs(p.y-y),d=Math.hypot(u,v),on=u<=r&&v<=r;if(!on&&d>r+m*b0)continue;const q=on?d*d-1e5:d*d+(waits(k)<.27?0:(k==='rage'?4900:2400)*b0*b0);if(q<bs){bs=q;b=k}}return b};
const glow=(k,on)=>{const b=$('b-'+k);clearTimeout(b.t_);if(on)b.classList.add('dn');else b.t_=setTimeout(()=>b.classList.remove('dn'),80)},holds=()=>{inp.atk=[...FG.values()].some(f=>f.atk&&!f.off)};
const pushOn=(f,k,sl)=>{if(f.k&&f.k!==k)glow(f.k,0);f.k=k;f.ax=f.x;f.ay=f.y;glow(k,1);if(k==='atk')f.atk=1;else{want(k);if(sl)slid++;else if(waits(k)>.27){const b=$('b-'+k);b.classList.remove('no');void b.offsetWidth;b.classList.add('no')}}holds()};
// the ring is always drawn where its middle really is, and comes along when the thumb goes further than its edge; so turning round takes one short move, and full speed is reached early
const ringAt=f=>{const o=f||{bx:RST[0],by:RST[1]},h=62*unit;stick.style.transform=`translate(${o.bx-h}px,${o.by-h}px)`;stick.className=f?'on':'';if(!f)nub.style.transform=''};
const steer=f=>{const m=34*unit,a=5*unit;let dx=f.x-f.bx,dy=f.y-f.by,l=Math.hypot(dx,dy);if(l>m){const k=m/l;if(OPT.stk!==1){f.bx+=dx*(1-k);f.by+=dy*(1-k)}dx*=k;dy*=k;l=m}const q=l<a?0:Math.min(1,.45+.55*(l-a)/(12*unit));inp.x=q?dx/l*q:0;inp.y=q?dy/l*q:0;ringAt(f);nub.style.transform=`translate(${dx}px,${dy}px)`};
const steerBy=f=>{for(const o of FG.values())o.s=0;f.s=f.s0=1;const still=OPT.stk===1&&state==='play';f.bx=still?RST[0]:f.x;f.by=still?RST[1]:f.y;steer(f)};
const lift=id=>{const f=FG.get(id);if(!f)return;FG.delete(id);if(f.k)glow(f.k,0);if(f.s){inp.x=inp.y=0;ringAt();const o=[...FG.values()].reverse().find(o=>o.s0);if(o&&!o.off)steerBy(o)}if(f.atk)holds()};
const fdown=e=>{if(e.pointerType==='mouse')return;e.preventDefault();e.stopPropagation();if(state!=='play'&&state!=='inn')return;try{e.currentTarget.setPointerCapture(e.pointerId)}catch(_){}
 const p=pt(e),f={x:p.x,y:p.y,x0:p.x,y0:p.y,t:performance.now()},o=steers();FG.set(e.pointerId,f);if(state==='inn'){if(!o)steerBy(f);return}
 const h=ownHalf(p),k=btnAt(p,h?0:40);if(k)pushOn(f,k);else if(h||!o&&p.y<Math.min(...MID.map(b=>b[2]-b[3]))-20*unit)steerBy(f)}; // above the buttons one may steer too, for a single hand; the edge of a palm in the corner below them does nothing
const fmove=e=>{const f=FG.get(e.pointerId);if(!f)return;const p=pt(e);f.x=p.x;f.y=p.y;if(f.off){if(state!=='play'&&state!=='inn')return;goOn()}
 if(f.s)steer(f);else if(f.k&&OPT.sld&&state==='play'){const k=btnAt(p,8);if(k&&k!==f.k&&Math.hypot(p.x-f.ax,p.y-f.ay)>30*unit)pushOn(f,k,1)}};
const fup=e=>{const f=FG.get(e.pointerId);if(!f)return;const p=pt(e),tap=state==='inn'&&e.type==='pointerup'&&performance.now()-f.t<320&&Math.hypot(p.x-f.x0,p.y-f.y0)<10;lift(e.pointerId);if(tap)tapAt(p)};
for(const b of[pad,...BTN.map(k=>$('b-'+k))]){b.addEventListener('pointerdown',fdown);b.addEventListener('pointermove',fmove);for(const k of['pointerup','pointercancel'])b.addEventListener(k,fup)}
// should the end of a touch ever be missed: when the glass is empty, or one finger has just come down on it, nothing older can still be there
for(const k of['touchend','touchcancel'])document.addEventListener(k,e=>{if(e.touches&&!e.touches.length)for(const id of[...FG.keys()])lift(id)},true);
document.addEventListener('touchstart',e=>{if(e.touches&&e.touches.length===1)for(const[id,f]of[...FG])if(performance.now()-f.t>60)lift(id)},true);
// a page that opened over the fight has gone again: fingers still on the glass go on where they were
function goOn(){if(!FG.size)return;for(const f of FG.values())if(f.off){f.off=0;if(f.s)steerBy(f);if(f.atk)glow('atk',1)}holds()}
// the ring and its nub, dot by dot
{const D=31,put=(c,f)=>{c.width=c.height=D;const x=c.getContext('2d'),d=x.createImageData(D,D);for(let j=0;j<D;j++)for(let i=0;i<D;i++){const q=f(i-15,j-15,Math.hypot(i-15,j-15));if(q)d.data.set(q,(j*D+i)*4)}x.putImageData(d,0,0)};
 put($('ring'),(x,y,r)=>r>13.6?0:r>12.4?[11,10,16,200]:r>11?[233,224,205,170]:r>10.2?[11,10,16,130]:Math.min(Math.abs(x),Math.abs(y))+Math.max(Math.abs(x),Math.abs(y))<=9.4&&Math.max(Math.abs(x),Math.abs(y))>=7&&Math.min(Math.abs(x),Math.abs(y))<=9-Math.max(Math.abs(x),Math.abs(y))?[233,224,205,120]:[11,10,16,78]);
 put(nub,(x,y,r)=>r>6.6?0:r>5.5?[11,10,16,230]:y>2.4?[156,141,120,235]:x+y<-3.4&&r<4.6?[255,248,230,245]:[233,224,205,235])}
const key={},SK={Space:'roll',ShiftLeft:'dash',KeyQ:'dash',KeyE:'spin',KeyR:'pull',KeyF:'rage'};
const mv=()=>{if(steers())return;inp.x=(key.KeyD||key.ArrowRight?1:0)-(key.KeyA||key.ArrowLeft?1:0);inp.y=(key.KeyS||key.ArrowDown?1:0)-(key.KeyW||key.ArrowUp?1:0)};
addEventListener('keydown',e=>{if(codeOn){if(e.code==='Escape'){e.preventDefault();codeShut()}return}if(e.repeat)return;if(LOOK.on!==null&&e.code==='Escape'){LOOK.shut();return}if(askNo){if(e.code==='Escape'){e.preventDefault();if(!askMust)askNo()}return}if(!$('notes').hidden){if(e.code==='Escape')$('notes').hidden=true;return}if(state==='power'&&/^Digit[1-3]$/.test(e.code)&&!app.classList.contains('hold')){const b=$('p-l').children[+e.code[5]-1];if(b)b.click();return}if(e.code==='Escape'||e.code==='KeyI'||e.code==='Tab'&&state==='play'){if(state==='play'){e.preventDefault();pause()}else if(state==='menu')unpause();else if(state==='talk')leave();else if(state==='inn')$('i-menu').click();return}if(state==='inn'&&/^(Space|Enter|KeyE|KeyF)$/.test(e.code)&&near_){e.preventDefault();talk(near_);return}if(state!=='play'&&state!=='inn'||e.ctrlKey||e.metaKey)return;if(SK[e.code]||/^Key[WASDJ]$|^Arrow/.test(e.code))e.preventDefault();key[e.code]=1;if(SK[e.code])want(SK[e.code]);if(e.code==='KeyJ'){inp.mouse=null;inp.atk=true}mv()});
addEventListener('keyup',e=>{key[e.code]=0;if(e.code==='KeyJ')inp.atk=false;mv()});
const quiet=()=>{for(const k in key)key[k]=0;inp.atk=false;inp.x=inp.y=0;for(const f of FG.values()){f.off=1;if(f.k)glow(f.k,0)}ringAt()};addEventListener('blur',quiet);
let awayT=0,lt=performance.now();document.addEventListener('visibilitychange',()=>{if(document.hidden){awayT=Date.now();if(state==='play')pause();else SND.pause();if(inRun)store();SYNC.flush()}else{SND.wake();lt=performance.now();if(Date.now()-awayT>20000&&(state==='title'||state==='inn'))SYNC.check()}});addEventListener('pagehide',()=>{if(inRun)store();SYNC.flush()});
const held=()=>state==='fork'||state==='power'||state==='menu'&&from==='run';
// One bad frame must not end the game. It is noted in the record and the next one goes on; only when nothing has worked for a second and a half does the game stop, and say so.
let ill=0;const oops=(e,quiet)=>{const m=String(e&&e.message||e).slice(0,120)+' @ '+((String(e&&e.stack||'').match(/[\w-]+\.js[^\s):]*:\d+:\d+/g)||[]).slice(0,3).join(' < ').replace(/\?[^:]*/g,'')),L=SAVE.oops=(SAVE.oops||[]).filter(o=>o.v===VER),o=L.find(o=>o.m===m);if(o){o.n++;o.t=Date.now()}else{L.unshift({m,v:VER,t:Date.now(),n:1});L.length=Math.min(L.length,6);console.warn(e);try{store()}catch(_){}}if(!quiet&&++ill===90){SND.pause();HALT('ill',m)}};
addEventListener('error',e=>{if(e.error&&/\/(game|gear|gfx|dungeon|inn|wear|sound|save|deeds|title|pick|notes)\.js/.test(e.filename||''))oops(e.error,1)});
let slowT=0;const loop=n=>{if(ill>89)return;requestAnimationFrame(loop);const raw=(n-lt)/1000;lt=n;try{if(raw>0&&raw<1&&!held()){fps+=(1/raw-fps)*.05;if(state==='play'&&LV&&LV.rg&&!GFX.thin){slowT=fps<46?slowT+raw:Math.max(0,slowT-raw*2);if(slowT>3)GFX.thin=1}}if(!window.__hold){const dt=cl(raw,0,.034);if(state==='menu')LOOK.tick(dt);if(state==='pick')PICK.draw(dt);else if(atHome()){if(homeLive()){step(dt);draw();HOME.logo(dt)}else HOME.draw(dt)}else{if(!held())step(dt);draw();hud(dt)}SND.tick();if(state==='menu')set('fps','text',`요괴 ${E.length}마리, 초당 ${Math.round(fps)}장`);ill=0}}catch(e){oops(e)}};
G0_=1;window.GAME={ready:false,LOOK,placeNow,BEOM,MEN,COURT,SHAM,EOSA,opened,get PROPS(){return PROPS},gain,purse,bounty,get who(){return SAVE.hero},pickHero,openPick,catSwap,call,get CT(){return CT},get GB(){return GB},get BI(){return BI},get AR(){return AR},get TR(){return TR},get LG(){return LG},get RK(){return RK},get PK(){return PK},get RG(){return RG},get AL(){return AL},smash,giftAt,FOE,oops,NAMED,namedAt,huntJx,DEEDS,passed,CU,nextLap,get hs(){return hs},hurt,hitHero,odd,setShake,step,draw,hud,begin,arena,goFloor,offer,takePower,pwT,btnAt,FG,get MID(){return MID},useScene,get LV(){return LV},get EP(){return EP},get HZ(){return HZ},get FP(){return FP},get WD(){return WD},get OB(){return OB},inp,want,spawn,layout,pause,fork,openMenu,goInn,talk,tapAt,NPC,get near(){return near_},get scene(){return scene},drop,ST:()=>ST,reST,DR,ZN,get H(){return H},get E(){return E},get G(){return G},get cam(){return cam},get S(){return S},set dens(v){dens=v},get state(){return state},get size(){return[lw,lh,rot]},get n(){return[P.length,S.length,AF.length,SO.length,BLOT.length,DU.length]}};
(async()=>{if(!GFX)return HALT('gl');GFX.cv.addEventListener('webglcontextlost',e=>{e.preventDefault();if(state==='play')pause();if(inRun)store();SND.pause();HALT('lost')});try{await Promise.all([...Object.entries(ART).map(([k,v])=>GFX.load(k,v)),HOME.load(),WEAR.load(SAVE.hero)]);SHAM.wipe();EOSA.wipe();GFX.vio=vioOf();WEAR.dress(SAVE.eq);kitUI();GAME.ready=true;layout();HOME.ready();show('title');HALT_OFF();SYNC.change();requestAnimationFrame(loop)}catch(e){HALT('net');console.error(e)}})();
}
