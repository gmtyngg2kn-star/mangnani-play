// What the hero is wearing. Pieces baked by tools/wear.c (망나니), tools/hunter.c (범사냥꾼), tools/shaman.c (무녀) and tools/eosa.c (암행어사) are stacked by depth into empty cells in the sprite sheet.
// Only one hero is out at a time, so all use the same cells. The pieces of the other three are files of their own, fetched when first needed.
const WEAR=(()=>{
const COS=Math.cos(35*Math.PI/180),SIN=Math.sin(35*Math.PI/180),QF=.72,LW=1024,BD_={},IDLE={mang:'h_idle',hunt:'u_idle',sham:'mu_idle',amh:'am_idle'},FILE={hunt:'art-hunt.js',sham:'art-sham.js',amh:'art-amh.js'};let now='';
const read=src=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);const d=x.getImageData(0,0,c.width,c.height).data,o=new Uint8Array(d.length>>2);for(let k=0;k<o.length;k++)o[k]=d[k*4];c.width=c.height=0;ok(o)};i.onerror=no;i.src=src});
// ---- colours. A dye maps the brightness of matching cloth onto its own dark-to-light ramp
const hex=h=>[h>>16&255,h>>8&255,h&255],mix=(a,b,t)=>[0,1,2].map(i=>a[i]+(b[i]-a[i])*t),ramp=(...c)=>{c=c.map(hex);return v=>{const t=Math.max(0,Math.min(.999,v))*(c.length-1),i=t|0;return mix(c[i],c[i+1],t-i)}};
const mx=c=>Math.max(...c),mn=c=>Math.min(...c),red=c=>c[0]>c[1]*1.55&&c[0]>c[2]*1.35,blue=c=>c[2]>c[0]*1.18&&c[2]>40,pale=c=>mx(c)-mn(c)<46&&mx(c)>120,tan=c=>c[0]>c[2]*1.12&&c[0]<c[1]*1.5;
const dye=(test,r,lo,hi)=>c=>test(c)?r((mx(c)-lo)/(hi-lo)):c,dull=(k,to=0x6a5a4c,m=.9)=>c=>mix(c,hex(to),k).map(v=>v*m),both=(...f)=>c=>f.reduce((a,g)=>g(a),c);
const TINT={
 11:[dull(.34,0x6b4632,.86),null,both(dye(tan,ramp(0x6a4a1c,0xffd36b),90,220),c=>c.map(v=>v*1.08))],
 12:[dull(.34,0x6b4632,.86),null,both(dye(tan,ramp(0x6a4a1c,0xffd36b),90,220),c=>c.map(v=>v*1.08))],
 13:[dull(.30,0x55565f,.84),null,both(dye(tan,ramp(0x6a4a1c,0xffd36b),90,220),c=>c.map(v=>v*1.08))],
 b1:[dull(.42,0x6a5a4c,.86),null,both(dye(tan,ramp(0x4a1a14,0xd9563a),30,120),dye(pale,ramp(0x8a6a2c,0xffe08a),90,240))],
 b2:[dye(tan,ramp(0x35302a,0x9a8c74),50,215),null,both(dye(tan,ramp(0x17141e,0x54506a),50,215),dye(red,ramp(0x7a5a1c,0xffd36b),60,200))],
 b3:[dull(.45,0x5a4a40,.88),null,both(dye(c=>blue(c)||pale(c),ramp(0x1c3a52,0x9fdcff),40,200),c=>c.map(v=>v*1.06))],
 s1:[dull(.40,0x6a5a4c,.86),null,both(dye(tan,ramp(0x7a4a14,0xffe27a),60,225),dye(red,ramp(0x4a1c6a,0xb060f0),40,190))],
 s2:[dull(.46,0x6a5a4c,.88),null,c=>c.map(v=>v*1.16+6)],
 s3:[dull(.36,0x55565f,.84),null,both(dye(tan,ramp(0x7a4a14,0xffe27a),60,225),dye(c=>pale(c)&&mx(c)>170,ramp(0x5a1220,0xff6a5a),90,245))],
 e1:[dye(tan,ramp(0x3a322c,0x9a8a76),50,230),null,both(dye(tan,ramp(0x5a3010,0xffc060),50,230),c=>c.map(v=>v*1.06))],
 e2:[dull(.44,0x6a5a4c,.84),null,both(dye(c=>red(c),ramp(0x12182e,0x4a68b0),30,160),dye(c=>!red(c)&&!tan(c)&&mx(c)>70,ramp(0x6a4a14,0xffe08a),50,170))],
 e3:[dull(.46,0x6a5a4c,.84),null,both(dye(c=>red(c),ramp(0x15131d,0x5a5670),30,160),dye(tan,ramp(0x7a5a1c,0xffe08a),90,230))],
 e4:[dull(.16,0x2a2022,.78),null,both(dye(c=>mx(c)<110,ramp(0x140f22,0x564a86),14,90),dye(tan,ramp(0x7a5a1c,0xffe08a),90,230))],
 e5:[dye(blue,ramp(0x2b3a58,0x93abc6),60,215),null,both(dye(blue,ramp(0x12224e,0x4e86e0),60,215),dye(c=>red(c),ramp(0x7a5a1c,0xffd977),50,190))],
 26:[dye(c=>pale(c)||mx(c)>170,ramp(0x4a4238,0xb8ab92),80,245),null,both(dye(c=>pale(c)&&mx(c)>110,ramp(0x6a5a8a,0xfff4e0),80,245),dye(blue,ramp(0x7a5a1c,0xffd977),40,190))],
 36:[dull(.42,0x6a5a4c,.86),null,both(dye(c=>red(c)&&mx(c)<150,ramp(0x1c1038,0x6a48c8),30,150),c=>c.map(v=>v*1.08))],
 21:[dye(tan,ramp(0x35302a,0x8d8370),50,215),null,dye(tan,ramp(0x5a3c16,0xf4cf72),50,215)],
 22:[dull(.30,0x51443a,1.05),null,both(dye(c=>mx(c)<110,ramp(0x120f1c,0x5a4f86),14,90),dye(tan,ramp(0x7a5a1c,0xffe08a),90,230))],
 23:[dye(red,ramp(0x2c1a1a,0x7d5a4e),40,210),null,dye(red,ramp(0x15172c,0x465c98),40,210)],
 31:[dye(tan,ramp(0x2d2a28,0x858078),30,205),null,dye(tan,ramp(0x122a2c,0x5fae97),30,205)],
 32:[dye(red,ramp(0x33201f,0x94675a),30,190),null,both(dye(red,ramp(0x10152e,0x5b86c4),30,190),dye(c=>blue(c)&&mx(c)<118,ramp(0x5a3c16,0xe2b052),30,110))],
 33:[dye(c=>pale(c)||mx(c)>170,ramp(0x35322f,0xa39c8e),80,245),null,both(dye(c=>blue(c)&&mx(c)<118,ramp(0x6a161e,0xd8413a),30,110),dye(c=>pale(c)||mx(c)>170,ramp(0x15131d,0x5a5670),80,245))],
 41:[dull(.35),null,dye(c=>c[1]>c[0]*1.2,ramp(0x1c6a4a,0xa6ffd2),50,200)],42:[dull(.3),null,dye(c=>mx(c)>150&&c[0]<c[1]*1.4,ramp(0x9a6a1c,0xffe9a0),120,235)],43:[],
 51:[dull(.32,0x6a5a4c,.88),null,both(dye(red,ramp(0x4a1c6a,0xa04ae0),60,190),dye(tan,ramp(0xb08a40,0xfff6c8),90,235))],52:[dull(.42,0x5a4a3a,.85),null,c=>c.map(v=>v*1.12)],53:[]};
const ROPE=both(dye(c=>blue(c)&&mx(c)<118,ramp(0x5a3a1c,0xb98a4a),30,110),dye(c=>pale(c)||mx(c)>170,ramp(0x4c3d26,0xd9c08c),80,245)),STORM=both(dye(red,ramp(0x1c3a7a,0x3f8ae0),60,190),dye(tan,ramp(0x6a8ab0,0xe4fbff),90,235)),FANG=dye(c=>mx(c)>120&&c[0]<c[1]*1.4,ramp(0x5a0f18,0xff6a4a),70,235),SHAMAN=both(dye(red,ramp(0x1c4a7a,0x4fb0ff),60,190),dye(tan,ramp(0xb0741c,0xfff0a8),90,220)),BRIGHT=c=>c.map(v=>v*1.22+10),GOD=both(dye(c=>blue(c)&&mx(c)<118,ramp(0x7a5a1c,0xffd977),30,110),dye(c=>pale(c)||mx(c)>170,ramp(0x1c4a3c,0xc9f2dc),80,245)),GOLDF=dye(c=>mx(c)>120&&c[0]<c[1]*1.4,ramp(0x8a4a10,0xffe27a),70,235),FOXB=both(dye(red,ramp(0x8a4a1c,0xffb060),60,190),dye(tan,ramp(0x1c4a8a,0xbfe8ff),90,220)),SNOWY=both(dye(red,ramp(0x5a5f78,0xc8cede),60,190),dye(tan,ramp(0x9aa0b8,0xffffff),90,220)),LOSTH=both(dye(c=>mx(c)<150,ramp(0x0e1a1c,0x4f8078),14,130),dye(tan,ramp(0x5a1a14,0xe05a3a),60,220)),GOURD=dye(c=>mx(c)>120&&c[0]<c[1]*1.4,ramp(0x7a3410,0xffb24a),70,235),SLAVER=both(dye(tan,ramp(0x3a2010,0xc07c34),40,215),dye(red,ramp(0x5a1010,0xf04a30),40,200)),POISN=both(dye(red,ramp(0x1c4a24,0x74d860),60,190),dye(tan,ramp(0x7a8a9a,0xf4fbff),90,220)),HORNY=dye(c=>mx(c)>120&&c[0]<c[1]*1.4,ramp(0x6a4a24,0xf0dcae),70,235),RING=dye(c=>c[1]>c[0]*1.2,ramp(0x1c5a70,0x9fe8ff),50,200);
// her mourning clothes: everything with a colour of its own goes white, the skirt under them too
const MOURN=both(dye(c=>mx(c)-mn(c)>=46&&mx(c)<236,ramp(0x46424e,0xe9e4dc),24,205)),TWINB=both(dye(c=>pale(c)&&mx(c)>170,ramp(0x5a1018,0xf0483c),90,245),dye(tan,ramp(0x5a3c16,0xffd98a),60,225));
// from the palace: a dark blade set with stars, a red coat with gold on it, a red bow, a petal, a thread, bone-white rods
const STARS=both(dye(c=>pale(c)||mx(c)>150&&!tan(c),ramp(0x141b3a,0x8fb4ff),70,245),dye(c=>red(c)&&mx(c)<230,ramp(0x5a3c10,0xffd36b),40,200)),DRAGON=both(dye(c=>!red(c)&&mx(c)<150,ramp(0x3a0a10,0xc8302a),14,140),dye(c=>pale(c)||tan(c),ramp(0x7a4a14,0xffd977),70,235)),ROYAL=both(dye(tan,ramp(0x3a0a10,0xd63a30),24,205),dye(c=>blue(c)||pale(c),ramp(0x8a5a1c,0xffe08a),40,240)),PETAL=both(dye(red,ramp(0x7a1e36,0xf69cb4),60,190),dye(tan,ramp(0xb43050,0xffd6e0),90,220)),THREAD=both(dye(c=>c[1]>c[0]*1.1||blue(c),ramp(0x5a0c10,0xff4a3a),40,220),dye(pale,ramp(0x8a1c1c,0xff7a5a),90,240)),RODS=both(dye(red,ramp(0x6a5030,0xf2e2bc),60,190),dye(tan,ramp(0x9a8258,0xfff6dc),90,220));
// which piece, and how it is coloured, for one item
const piece=o=>{if(!o)return null;const n=o.n;let v,f;
 if(o.s==='sw')v=o.u==='twice'?4:o.u==='stars'?1:n.includes('왜검')?3:n.includes('환도')?1:2;
 if(o.s==='bw')v=o.i===55?3:o.i-18;
 if(o.s==='bl')v={36:1,37:2,38:3,39:4,52:3}[o.i];
 if(o.s==='md')v={59:1,60:2,61:3,64:4,73:5}[o.i];
 if(o.s==='ht')v=o.u==='exec'?4:{3:1,4:2,5:3,23:5,32:2,34:1,40:6,42:7,43:8,62:4,65:5,76:6}[o.i];
 if(o.s==='cl')v=o.u==='decoy'?4:{6:1,7:2,8:3,24:4,41:6,44:7,45:6,54:2,63:4,66:5,67:6}[o.i];
 if(o.s==='nr')v={9:1,10:2,11:3,25:4,29:2,31:2,33:2,46:5,47:6,48:7,57:1,68:4,69:5,72:6,74:7}[o.i];
 if(o.s==='ch')v={12:1,13:2,14:3,26:4,27:5,28:2,30:2,35:2,49:6,50:7,51:8,56:2,58:7,70:4,71:5,75:6,77:7}[o.i];
 const k={sw:1,bw:1,bl:1,md:1,ht:2,cl:3,nr:4,ch:5}[o.s]+''+v,tk=o.s==='bw'?'b'+v:o.s==='bl'?'s'+v:o.s==='md'?'e'+v:o.i===62?'e4':o.i===63?'e5':k;f=o.u?{last:ROPE,claw:FANG,bell:SHAMAN,robe:GOD,fang:GOLDF,orb:FOXB,tusk:GOLDF,fur:SNOWY,horn:HORNY,hats:LOSTH,bottle:GOURD,chain:SLAVER,bowl:POISN,white:MOURN,twinb:TWINB,stars:STARS,dragon:DRAGON,royal:ROYAL,petal:PETAL,thread:THREAD,rods:RODS}[o.u]||null:(TINT[tk]||[])[o.r]||null;const x=n.includes('벼락 부적')?STORM:n.includes('비취')?RING:null;if(x)f=o.r===2?both(x,BRIGHT):f?both(x,f):x;return{k,t:tk,f,id:k+(o.u||o.r)+(x?'x':'')}};
const BARE={sw:{s:'sw',n:'참수도',r:0},bw:{s:'bw',n:'목궁',i:19,r:0},bl:{s:'bl',n:'방울채',i:36,r:0},md:{s:'md',n:'박달 방망이',i:59,r:0},ht:null,cl:{s:'cl',n:'베저고리',i:6,r:0},nr:null,ch:null};
// a blade or a bow forged far enough shines: gold from +10, spirit fire at +15. Its outline burns, and the places are kept for sparks to rise from
const SHINE=[null,[[255,196,92],.22,.62],[[96,255,214],.26,.95]],shineOf=o=>!o||!['sw','bw','bl','md'].includes(o.s)?0:(o.up||0)>=15?2:(o.up||0)>=10?1:0;
const outfit=(eq,h=SAVE.hero)=>{const G=BD_[h].G,wh=!!(eq.cl&&eq.cl.u==='white'),L=[{k:'00',f:wh?MOURN:null,id:h+(wh?'w':'')}];for(const s of slots(h)){const p=piece(eq[s]||BARE[s]);if(p&&(p.g=shineOf(eq[s])))p.id+='g'+p.g;if(p&&G.spr[p.k])L.push(p);else if(s==='ht')L.push({k:'20',f:null,id:'20'})}for(const p of L){const P=G.pal,t=p.pal=new Uint8Array((P.length+1)*3);P.forEach((c,i)=>{const q=p.f&&i<G.glow?p.f(c):c;for(let j=0;j<3;j++)t[(i+1)*3+j]=Math.max(0,Math.min(255,Math.round(q[j])))})}return L};
// one pose: nearest piece wins, a dark line where one stands in front of another, then an outline round it all
const N=200*200,Z=new Uint8Array(N),C=new Uint8Array(N*3),D=new Uint8Array(N),M=new Uint8Array(N),W_=new Uint8Array(N);let GLO=[];
function stack(B,L,b,d,i,cell,col,nor,W,oy){const{G,IX,NN,DD}=B;const[X,Y,w,h,ax,ay]=cell;Z.fill(255,0,w*h);GLO=[];const lit=L.some(p=>p.g);
 for(const p of L){const r=G.spr[p.k][b],a=r&&r[d]&&r[d][i];if(!a)continue;const g=G.same[p.k]?G.spr[G.same[p.k]][b][d][i]:a,ox=ax-a[4],oz=ay-a[5];for(let y=0;y<a[3];y++)for(let x=0;x<a[2];x++){const q=(g[1]+y)*LW+g[0]+x,z=DD[q];if(!z)continue;const t=(oz+y)*w+ox+x;if(z>=Z[t])continue;Z[t]=z;const c=IX[(a[1]+y)*LW+a[0]+x];C[t*3]=p.pal[c*3];C[t*3+1]=p.pal[c*3+1];C[t*3+2]=p.pal[c*3+2];M[t]=c>G.glow?1:0;D[t]=NN[q]-1;if(lit)W_[t]=p.g||0}}
 let x0=w,x1=0,y0=h,y1=0;const st=[1,-1,w,-w];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const t=y*w+x,o=((Y-oy+y)*W+X+x)*4;let s=t,al=0,r=0,g=0,u=0,e=0;
  if(Z[t]<255){al=255;r=C[t*3];g=C[t*3+1];u=C[t*3+2];e=M[t];if(lit&&W_[t]&&r+g+u>70){const[c,k]=SHINE[W_[t]],q=1-k*.5;r=Math.min(255,r*q+c[0]*k);g=Math.min(255,g*q+c[1]*k);u=Math.min(255,u*q+c[2]*k);if(W_[t]>1&&C[t*3+1]>132)e=1}if(!e)for(let k=0;k<4;k++){const n=t+st[k];if(k<2&&(x===0&&k===1||x===w-1&&k===0)||n<0||n>=w*h)continue;if(Z[n]<255&&Z[t]-Z[n]>1.8&&!M[n]){r*=.5;g*=.46;u*=.56;break}}}
  else for(let k=0;k<4;k++){const n=t+st[k];if(k<2&&(x===0&&k===1||x===w-1&&k===0)||n<0||n>=w*h)continue;if(Z[n]<255){s=n;al=250;r=20;g=15;u=26;if(lit&&W_[n]){const[c,,k]=SHINE[W_[n]];al=255;r=c[0]*k;g=c[1]*k;u=c[2]*k;e=1;GLO.push(x-ax,y-ay)}break}}
  if(!al){col[o]=col[o+1]=col[o+2]=col[o+3]=0;if(nor)nor[o]=nor[o+1]=nor[o+2]=nor[o+3]=0;continue}
  col[o]=r;col[o+1]=g;col[o+2]=u;col[o+3]=al;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
  if(nor){const v=(s/w|0)-ay,z=COS*-(v+.5)/QF-SIN*((Z[s]*3+1.5)/1.8+185-260),hb=Math.max(0,Math.min(126,z*QF*COS*.5))|0;nor[o]=Math.round((D[s]>>3)*255/7);nor[o+1]=Math.round((D[s]&7)*255/7);nor[o+2]=hb+e*128;nor[o+3]=255}}
 return[x0,y0,x1-x0+1,y1-y0+1]}
// a hero's pieces, once
const wait={},script=src=>new Promise((ok,no)=>{const e=document.createElement('script');e.src=src;e.onload=ok;e.onerror=()=>{e.remove();no(new Error('no '+src))};document.head.append(e)});
const load=(h='mang')=>wait[h]=wait[h]||(async()=>{if(FILE[h]&&!GEAR[h])await script(FILE[h]);if(h==='sham')await GAME.SHAM.load();if(h==='amh')await GAME.EOSA.load();const G=FILE[h]?GEAR[h]:GEAR,[IX,NN,DD]=await Promise.all([read(G.ix),read(G.nn),read(G.dd)]),poses=[];G.ix=G.nn=G.dd='';for(const b in G.spr['00'])SPR[b].forEach((d,k)=>d.forEach((f,i)=>poses.push({b,d:k,i,f,cell:[...f]})));BD_[h]={G,IX,NN,DD,poses}})().catch(e=>{delete wait[h];throw e});
const has=h=>!!BD_[h];
// dress him; does nothing when the outfit is the same
function dress(eq,h=SAVE.hero){const B=BD_[h];if(!B||!GFX.pix)return false;const L=outfit(eq,h),id=L.map(p=>p.id).join();if(id===now)return false;now=id;const I=GFX.pix,W=I.width,y0=GEAR.y0,H_=I.height-y0,col=I.data.subarray(y0*W*4),nor=new Uint8Array(W*H_*4);col.fill(0);
 for(const p of B.poses){const c=p.cell,t=stack(B,L,p.b,p.d,p.i,c,col,nor,W,y0),f=p.f;f[0]=c[0]+t[0];f[1]=c[1]+t[1];f[2]=t[2];f[3]=t[3];f[4]=c[4]-t[0];f[5]=c[5]-t[1];f.g=GLO.length?GLO:null}
 GFX.patch(y0,H_,col,nor);return true}
// a picture of him in any outfit, for trying things on. Always the same size so he does not jump about
const PW_=88,PH_=84,BW=132,AX=66,AY=58,MID={};
function still(eq,cv,d=6,i=0,h=SAVE.hero){const B=BD_[h],x=cv.getContext('2d');cv.width=PW_;cv.height=PH_;if(!B)return;const L=outfit(eq,h),o=x.createImageData(BW,PH_),put=i=>stack(B,L,IDLE[h],d,i,[0,0,BW,PH_,AX,AY],o.data,null,BW,0);const m=L.map(p=>p.id).join()+d;if(MID[m]===undefined){const t=put(0);MID[m]=Math.round(t[0]+t[2]/2-PW_/2)}put(i);for(let k=3;k<o.data.length;k+=4)if(o.data[k])o.data[k]=255;x.putImageData(o,-MID[m],0)}
// any pose, on a small canvas of its own with his feet at (70,84)
function shot(eq,h,b,d,i){const B=BD_[h];if(!B)return null;const c=document.createElement('canvas');c.width=140;c.height=120;const x=c.getContext('2d'),o=x.createImageData(140,120);stack(B,outfit(eq,h),b,d,i,[0,0,140,120,70,84],o.data,null,140,0);for(let k=3;k<o.data.length;k+=4)if(o.data[k])o.data[k]=255;x.putImageData(o,0,0);return c}
// item pictures wear the same colours
const PIC={'왜검':15,'비취':16,'벼락 부적':17,'피 묻은':18},pic=o=>{for(const k in PIC)if(o.n.includes(k))return'i_'+PIC[k];return'i_'+o.i};
const tint=(o,d)=>{const p=piece(o),f=p&&(o.n.includes('비취')||o.n.includes('벼락 부적')?o.r===2?BRIGHT:(TINT[p.t]||[])[o.r]:p.f);if(f)for(let k=0;k<d.length;k+=4)if(d[k+3]&&!(d[k+1]>200&&d[k+2]>170&&d[k]<190)){const q=f([d[k],d[k+1],d[k+2]]);if(d[k]+d[k+1]+d[k+2]>70)for(let j=0;j<3;j++)d[k+j]=Math.max(0,Math.min(255,q[j]))}};
return{shineOf,script,load,has,dress,still,shot,pic,tint,piece,get now(){return now}}})();
