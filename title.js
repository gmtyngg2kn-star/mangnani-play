// The main screen: one night scene painted at low resolution on its own canvas, no game world behind it.
const HOME=(()=>{
const cv=document.getElementById('tc'),g=cv.getContext('2d'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let W=0,H=0,img=null,sky=null,fore=null,mist=[],t=0,P=null,dust=[],pix=null,souls=[];
const R=Math.random,rr=(a,b)=>a+R()*(b-a),cl=(x,a,b)=>x<a?a:x>b?b:x,B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const hash=(x,s=0)=>{const v=Math.sin(x*127.1+s*311.7)*43758.5453;return v-Math.floor(v)},vn=(x,s)=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return hash(i,s)*(1-u)+hash(i+1,s)*u},ridge=(x,s)=>vn(x,s)*.55+vn(x*2.3,s+1)*.28+vn(x*5.1,s+2)*.17;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const SKY=['#0b0a10','#111021','#17172d','#1a203b','#223050','#2d4164','#3f5671','#5a6f80'],hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const load=()=>new Promise((ok,no)=>{img=new Image;img.onload=()=>{const c=mk(img.width,img.height),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0);pix=x.getImageData(0,0,c.width,c.height);ok()};img.onerror=no;img.src=TART.img});
const put=(c,s,x,y)=>c.drawImage(img,s[0],s[1],s[2],s[3],Math.round(x-s[4]),Math.round(y-s[5]),s[2],s[3]);
// where everything stands, upright or sideways
const plan=()=>{const up=H>W,S={up};if(up){S.hx=Math.round(W*.52);S.hy=Math.round(H*.70);S.mx=W*.50;const top=Math.round(H*.058)+118;S.mr=Math.min(68,Math.round((S.hy-top)*.42));S.my=Math.max(S.hy-94,top+S.mr);S.lx=Math.round((W-219)/2)+1;S.ly=Math.round(H*.058);S.hz=S.hy-30}else{S.hx=Math.round(W*.745);S.hy=H-26;S.mx=S.hx-4;S.my=S.hy-104;S.mr=76;S.lx=Math.max(14,Math.round(W*.055));S.ly=Math.round(H*.055);S.hz=S.hy-26}return S};
function paint(){P=plan();const{hz,mx,my,mr,up}=P;sky=mk(W,H);let x=sky.getContext('2d');const d=x.createImageData(W,H),o=d.data,C=SKY.map(hex),MC=[[122,134,140],[176,184,176],[214,214,196],[240,236,214]];
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const b=(B[(i&3)+(j&3)*4]+.5)/16-.5,q=(j*W+i)*4,u=i-mx,v=j-my,r=Math.hypot(u,v);let k=cl(j/hz,0,1);k=k*k*4.6+1.0+Math.max(0,1-(r-mr)/120)*1.9+b*.95;let c=C[cl(Math.floor(k),0,7)];
  if(r<mr){ // the moon, with its old scars
   const n=ridge(i*.045,7)*.5+ridge(j*.06+i*.02,11)*.5,cr=[[-.32,-.25,.24],[.30,-.42,.15],[.12,.18,.30],[-.45,.30,.13],[.52,.12,.12],[-.05,-.60,.11]];let l=3.25-(u/mr*.35+v/mr*.45)-r/mr*.75+(n-.5)*1.5;for(const[a,e,s]of cr){const z=Math.hypot(u/mr-a,v/mr-e)/s;if(z<1)l-=.8*(1-z*z*z)}c=MC[cl(Math.floor(l+b*.8),0,3)]}
  else if(hash(i*1.7+j*91.3,3)>.9982&&j<hz*.7&&r>mr+16)c=hash(i,j)>.6?[214,214,196]:[122,134,160];
  o[q]=c[0];o[q+1]=c[1];o[q+2]=c[2];o[q+3]=255}
 x.putImageData(d,0,0);
 const range=(base,amp,sc,s,col,tree)=>{for(let i=0;i<W;i++){const h=base-ridge(i*sc,s)*amp;x.fillStyle=col;x.fillRect(i,Math.round(h),1,H);if(tree){const n=hash(i,s+5);if(n>.45)x.fillRect(i,Math.round(h-n*tree),1,tree);}}};
 range(hz+4,up?58:66,.018,21,'#2d4164',0);range(hz+14,up?46:52,.026,33,'#223050',5);
 const T=TART.spr,by=hz+6;x.fillStyle='#1a203b';for(let i=0;i<W;i++){const h=by-3-ridge(i*.03,44)*14;x.fillRect(i,Math.round(h),1,H)}
 if(up){put(x,T.hall,W*.16,by+2);put(x,T.pine2,W*.50,by-2);put(x,T.pagoda,W*.80,by+2);put(x,T.pine2,W*.93,by+3)}else{put(x,T.pine2,W*.36,by+1);put(x,T.hall,W*.555,by+2);put(x,T.pagoda,W*.875,by+2);put(x,T.pine2,W*.94,by+3)}
 // the near ground, its grass, and what stands on it
 fore=mk(W,H);x=fore.getContext('2d');const gy=i=>P.hy-1+Math.round((ridge(i*.021+3,61)-.5)*13+Math.pow((i-P.hx)/W,2)*20);P.gy=gy;
 if(up){put(x,T.lantern,W*.915,gy(W*.91|0)+6)}else{put(x,T.pine,W*.985,gy(W*.98|0)+7);put(x,T.lantern,W*.905,gy(W*.90|0)+5)}
 for(let i=0;i<W;i++){const y=gy(i);for(let j=y;j<H;j++){const k=(j-y)/34+((B[(i&3)+(j&3)*4]+.5)/16-.5)*.55,n=ridge(i*.09+j*.31,71);x.fillStyle=j-y<1?'#4a5a5a':k<.16&&n>.42?'#2a3638':k<.55?'#1c2529':k<1.3?'#12151c':'#0b0a10';x.fillRect(i,j,1,1)}}
 for(let i=0;i<W;i+=1){const n=hash(i,81);if(n<.52)continue;const y=gy(i),h=2+((n-.52)*17|0);x.fillStyle=n>.86?'#3d4f4b':'#1c2529';for(let k=0;k<h;k++)x.fillRect(i+(k>h*.5?1:0)+(k>h*.8?1:0),y-k,1,1)}
 if(up)put(x,T.rub,W*.10,gy(W*.10|0)+9);else{put(x,T.rub,W*.60,gy(W*.60|0)+9)}
 // low mist, wide enough to scroll round
 mist=[['#3f5671',.60,28,91],['#2d4164',.56,34,95]].map(([c,th,h,s])=>{const m=mk(512,h),y=m.getContext('2d');y.fillStyle=c;for(let j=0;j<h;j++)for(let i=0;i<512;i++){const a=i/512*Math.PI*2,n=ridge(Math.cos(a)*3.2+9+j*.045,s)*.5+ridge(Math.sin(a)*3.2+5+j*.02,s+4)*.5,e=1-Math.pow(Math.abs(j/h*2-1),2);if(n*e+((B[(i&3)+(j&3)*4]+.5)/16-.5)*.24>th*.72)y.fillRect(i,j,1,1)}return m});
 souls=[];dust=[];for(let i=0;i<9;i++)soul(R())}
const soul=(u=0)=>souls.push({u,v:rr(.055,.10),s:rr(0,9),a:rr(9,26),w:rr(1.4,2.6)*(R()<.5?-1:1),n:R()<.4?1:0});
// from the blade, winding upward past the moon
const path=(o,u)=>{const e=u*u*(3-2*u),x=P.hx+44+o.s*2+(P.mx+10-P.hx-44)*e*.5+Math.sin(u*7*o.w+o.s)*o.a*u*1.5,y=P.hy-14-e*(P.hy-P.my+P.mr+34);return[x,y]};
const px=(c,x,y,w=1,h=w)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
const BIRD=[['.....##...','....##....','.#####....','#..######.','.......###'],['..........','.#..###...','#########.','.......###','..........'],['..........','.#...###..','#########.','...###..##','..##......']];
let cut=0;
// the title: whole, then cut
function title(dt){cut+=dt;const T=TART.spr,k=still?1:cl((cut-.75)/.16,0,1),e=1-Math.pow(1-k,3),sl=Math.round(e*3),a=T.logo0,b=T.logo1,lx=P.lx,ly=P.ly;put(g,b,lx-sl*.4,ly);put(g,a,lx+sl,ly-(e>.5?1:0));
 const s=cut-.62;if(!still&&s>0&&s<.5){const u=cl(s/.10,0,1),f=cl((s-.10)/.32,0,1);for(let i=-26;i<246*u;i++){if(i<246*f*1.1-26)continue;const y=ly+43.5-(i-109)*.115;px('#ffffff',lx+i,y-1,1,f<.3?3:1);if(f<.5)px('#6fe8cf',lx+i,y+2)}}}
// alone, over a picture that the game itself draws
function logo(dt){if(!P||!img)return;g.clearRect(0,0,W,H);title(dt)}
function draw(dt){if(!P||!img)return;t+=still?0:dt;const T=TART.spr,F=still?0:(t*7|0)%8,h=T.hero[F],hx=P.hx,hy=P.hy+1;
 g.drawImage(sky,0,0);
 // crows cross the moon now and then
 const c=t%19-4;if(c>0&&c<11)for(let i=0;i<4;i++){const x=P.mx+P.mr+46-c*26+i*17+Math.sin(i*5)*8,y=P.my-34+c*2+Math.sin(i*3+1)*15+Math.sin(t*2+i)*2,b=BIRD[[0,1,2,1][(t*9+i*1.7|0)%4]];g.fillStyle='#0b0a10';b.forEach((r,j)=>{for(let k=0;k<r.length;k++)if(r[k]==='#')g.fillRect((x|0)+k,(y|0)+j,1,1)})}
 const roll=(m,y,v)=>{let x=-((t*v)%512);for(;x<W;x+=512)g.drawImage(m,Math.round(x),Math.round(y))};
 roll(mist[0],P.my+P.mr*.30,3.2);roll(mist[1],P.hz-14,5.5);
 for(const o of souls){if(!still)o.u+=o.v*dt*(1+o.u);const q=Math.min(1,o.u*6)*Math.min(1,(1-o.u)*4);if(q<=0)continue;for(let k=9;k>=0;k--){const u=o.u-k*.012;if(u<0)continue;const[x,y]=path(o,u),z=k<3?3:k<6?2:1;if(k>5&&(k+(t*12|0))%2)continue;if(q<.5&&(k+F)%2)continue;px(k<2?'#c9fff2':k<5?'#6fe8cf':'#23806f',x-z/2,y-z/2,z)}if(o.n&&q>.5){const[x,y]=path(o,o.u);px('#0b0a10',x-1,y-1);px('#0b0a10',x+1,y-1)}}
 for(let i=souls.length;i--;)if(souls[i].u>=1){souls.splice(i,1);soul()}
 g.drawImage(fore,0,0);
 // lamp light breathes
 const fl=.5+.5*Math.sin(t*9)*Math.sin(t*5.3);if(fl>.62){const x=P.up?W*.915:W*.905,y=P.gy(x|0)+(P.up?6:5)-T.lantern[5];px('#fff0b0',x-3,y+35,6,5)}
 // shadow, then the man himself
 for(let j=0;j<4;j++)for(let i=-30;i<50;i++)if((i+j)%2&&Math.hypot((i-14)/38,(j-1.5)/2.6)<1)px('#0b0a10',hx+i,hy+j-1);
 put(g,h,hx,hy);
 // pixels lifting off him, as in the fight
 if(!still){let n=46*dt;while(R()<n--){for(let k=0;k<6;k++){const u=R()*h[2]|0,v=R()*h[3]*.8|0,q=((h[1]+v)*pix.width+h[0]+u)*4;if(pix.data[q+3]&&pix.data[q]+pix.data[q+1]+pix.data[q+2]>90){dust.push({x:hx-h[4]+u,y:hy-h[5]+v,t:0,l:rr(1,2.4),c:`rgb(${pix.data[q]},${pix.data[q+1]},${pix.data[q+2]})`,s:rr(0,6),v:rr(9,24)});break}}}}
 for(let i=dust.length;i--;){const d=dust[i];d.t+=dt;if(d.t>d.l){dust.splice(i,1);continue}d.y-=d.v*dt;d.x+=(7+Math.sin(d.t*4+d.s)*7)*dt;const q=d.t/d.l;if(q>.75&&(t*20|0)%2)continue;px(q<.35?d.c:q<.7?'#6fe8cf':'#23806f',d.x,d.y)}
 title(dt)}
function size(lw,lh,dpr){const w=lw*dpr,h=lh*dpr,s=Math.max(1,h>w?Math.floor(w/234):Math.round(h/226)),a=Math.ceil(w/s),b=Math.ceil(h/s);cv.style.width=a*s/dpr+'px';cv.style.height=b*s/dpr+'px';if(a===W&&b===H)return;W=cv.width=a;H=cv.height=b;g.imageSmoothingEnabled=false;if(img)paint()}
return{load,size,draw,logo,replay(){cut=0},ready(){if(W&&!P)paint()},get box(){return P&&{k:parseFloat(cv.style.width)/W,ly:P.ly,lx:P.lx,up:P.up,hy:P.hy}}}})();
// show the night scene at once, while the bigger files are still on their way
HOME.load().then(()=>{HOME.size(innerWidth,innerHeight,devicePixelRatio||1);HOME.ready();let l=performance.now();const f=n=>{if(window.GAME&&GAME.ready)return;HOME.draw(Math.max(0,Math.min(.05,(n-l)/1000)));l=n;requestAnimationFrame(f)};if(!window.__hold)requestAnimationFrame(f);else HOME.draw(0)}).catch(()=>{});
