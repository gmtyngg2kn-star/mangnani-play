// Who goes out: the page where the hero is chosen. A small night stage of its own, painted at the size of the sprites.
const PICK=(()=>{
let cv=null,g=null,W=0,H=0,D=null,id='mang',T=0,tt=0,back=null,bk='',cache=new Map,sp=[],ar=[],still=false;
const cl=(x,a,b)=>x<a?a:x>b?b:x,rr=(a,b)=>a+Math.random()*(b-a),BY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],hash=(x,s=0)=>{const v=Math.sin(x*127.1+s*311.7)*43758.5453;return v-Math.floor(v)},vn=(x,s)=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return hash(i,s)*(1-u)+hash(i+1,s)*u},ridge=(x,s)=>vn(x,s)*.6+vn(x*2.7,s+1)*.3+vn(x*6,s+2)*.1,hex=h=>[h>>16,h>>8&255,h&255];
// each stands somewhere of his own: sky from top to horizon, moon, ground, light, and what is behind him [sprite, x from the middle, y from his feet, darkness]
const SET={
 mang:{sky:[0x0b0a10,0x17131f,0x2a1a28,0x4a2430,0x6d3234],moon:[[0xd8a080,0xf0c8a0],22],gr:[0x2a2024,0x1b161c,0x100d14],lt:[.55,.20,.10],pr:[['p_tree3',-52,-22,.52],['p_tree3',56,-26,.52],['p_fence0',-20,-19,.42],['p_fence0',28,-19,.42],['p_brazier',-37,-9,.12],['p_brazier',40,-11,.12]],fire:[[-37,-9],[40,-11]]},
 hunt:{sky:[0x0b0a10,0x10152a,0x18243c,0x274058,0x4a6a74],moon:[[0xb8c4b8,0xf0ecd4],26],gr:[0x26322e,0x18201f,0x0f1216],lt:[.34,.30,.22],pr:[['p_tree0',-46,-24,.42],['p_tree1',50,-28,.42],['p_rubble',-30,-15,.3]],fire:[]},
 sham:{sky:[0x0b0a10,0x140f22,0x281a3e,0x43295a,0x6a4470],moon:[[0xc0a8d0,0xecdcf0],20],gr:[0x2a2430,0x1c1824,0x110e18],lt:[.40,.24,.50],pr:[['p_tree2',-50,-24,.45],['p_tree0',52,-26,.45],['p_shrine',-28,-12,.2],['p_censer',34,-9,.2]],fire:[]},
 amh:{sky:[0x0b0a10,0x12141f,0x1c2433,0x33404f,0x5a6468],moon:[[0xb0b4b0,0xe4e0d0],18],gr:[0x2a2a30,0x1b1b22,0x101016],lt:[.42,.36,.22],pr:[['p_gate',0,-24,.3],['p_lantern',-40,-9,.15],['p_lantern',42,-9,.15]],fire:[]}};
const spr=(k,f,dk=0,fx)=>{const n=k+dk;let c=cache.get(n);if(!c){c=D.icon(f);if(fx)fx(c);if(dk){const x=c.getContext('2d');x.globalCompositeOperation='source-atop';x.fillStyle=`rgba(11,10,20,${dk})`;x.fillRect(0,0,c.width,c.height)}cache.set(n,c)}return c};
const put=(x,k,f,X,Y,dk,fx)=>x.drawImage(spr(k,f,dk,fx),Math.round(X-f[4]),Math.round(Y-f[5]));
const feet=()=>Math.round(H*(D.up()?.735:.80)),mid=()=>Math.round(W/2);
function paint(){const S=SET[id],n=id+W+'x'+H;if(bk===n)return;bk=n;back=document.createElement('canvas');back.width=W;back.height=H;const x=back.getContext('2d'),d=x.createImageData(W,H),o=d.data,hz=feet()-20,C=S.sky.map(hex),mx=mid()+(D.up()?0:4),my=Math.max(S.moon[1]+6,feet()-58),mr=S.moon[1],M=S.moon[0].map(hex);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const b=(BY[(i&3)+(j&3)*4]+.5)/16-.5,q=(j*W+i)*4,r=Math.hypot(i-mx,j-my);let c=C[cl(Math.floor(cl(j/hz,0,1)**1.5*3.4+Math.max(0,1-(r-mr)/46)*1.3+b*.9+.4),0,4)];if(r<mr){const u=(ridge(i*.11,7)+ridge(j*.13+i*.04,9))*.5;c=M[u+b*.3-r/mr*.25+(mx-i)/mr*.12>.28?1:0]}else if(hash(i*1.7+j*91.3,3)>.996&&j<hz*.7)c=[150,154,168];o[q]=c[0];o[q+1]=c[1];o[q+2]=c[2];o[q+3]=255}
 const far=(base,amp,sc,s,c)=>{x.fillStyle=c;for(let i=0;i<W;i++)x.fillRect(i,Math.round(base-ridge(i*sc,s)*amp),1,H)},css=c=>`rgb(${c.map(v=>v|0).join()})`;
 // the image first, then hills over it
 x.putImageData(d,0,0);far(hz+6,34,.03,21,css(C[2].map((v,i)=>v*.8+C[3][i]*.15)));far(hz+9,22,.05,33,css(C[1].map((v,i)=>v*.6+C[2][i]*.4)));
 const gy=i=>feet()-13+Math.round((ridge(i*.06+3,61)-.5)*5),G=S.gr;for(let i=0;i<W;i++)for(let j=gy(i);j<H;j++){const b=(BY[(i&3)+(j&3)*4]+.5)/16-.5,k=(j-gy(i))/20+b*.6,l=Math.max(0,1-Math.hypot((i-mid())/42,(j-feet())/15)),c=hex(G[cl(Math.floor(k),0,2)]);x.fillStyle=css(c.map((v,z)=>v+l*S.lt[z]*(70+b*60)));x.fillRect(i,j,1,1)}
 for(const p of S.pr){const f=SPR[p[0]];if(f)put(x,p[0],f,mid()+p[1]*Math.max(1,W/112),feet()+p[2],p[3])}
 x.fillStyle=css(hex(G[0]).map(v=>v*1.35));for(let i=0;i<W;i++){const n=hash(i,81);if(n>.6)x.fillRect(i,gy(i)-((n-.6)*7|0),1,1+((n-.6)*7|0))}}
// ---- what they do while you look: [pose, direction, frames, seconds a frame, sound of it]
const PLAY={mang:[['h_idle',6,[0,1,2,3,0,1,2,3],.2],['h_a1',7,[0,1,2,3,4,5],.05,'s1'],['h_a2',7,[0,1,2,3,4,5],.05,'s2'],['h_a3',7,[0,1,2,3,4,5,6,7],.07,'s3'],['h_idle',7,[0,1,2,3],.2],['h_idle',6,[0,1,2,3],.2],['h_cast',6,[0,1,2,3,3,3,3],.1,'soul']],
 hunt:[['u_idle',6,[0,1,2,3,0,1,2,3],.2],['u_shot',7,[8,9,9,10],.07,'a1'],['u_shot',7,[8,9,9,10],.07,'a1'],['u_shot',7,[8,9,9,10,10],.08,'a3'],['u_idle',7,[0,1,2,3],.2],['u_cast',6,[0,1,1,1,1,1],.12,'call'],['u_idle',6,[0,1,2,3],.2]]};
const pose=()=>{const L=PLAY[id];let q=tt;const all=L.reduce((a,p)=>a+p[2].length*p[3],0);q%=all;for(const p of L){const d=p[2].length*p[3];if(q<d)return{b:p[0],d:p[1],i:p[2][q/p[3]|0],u:q/d,e:p[4]||'',k:p};q-=d}return{b:L[0][0],d:6,i:0,u:0,e:'',k:L[0]}};
const crescent=(x,y,r,a0,a1,w,c)=>{g.fillStyle=c;for(let a=a0;a<a1;a+=.035){const q=(a-a0)/(a1-a0),t=w*Math.sin(q*Math.PI)**.7*(.3+q*.7);for(let k=0;k<t;k++)g.fillRect(Math.round(x+Math.cos(a)*(r-k)),Math.round(y+Math.sin(a)*(r-k)*.62),1,1)}};
function draw(dt){if(!W||!D)return;T+=dt;const was=tt;if(!still)tt+=dt;paint();g.drawImage(back,0,0);const X=mid(),Y=feet(),h=D.hero(id),S=SET[id],on=WEAR.has(id),P=PLAY[id]&&on?pose():null;
 for(const[a,b]of S.fire){const x=X+a*Math.max(1,W/112),y=Y+b-15;for(let i=0;i<8;i++){const u=(T*1.6+i*.13)%1;g.fillStyle=u<.3?'#ffe9a8':u<.6?'#ff9a3a':'#b8402a';const w=u<.5?3:u<.8?2:1;g.fillRect(Math.round(x-w/2+Math.sin(i*2.4+T*4)*3*(1-u*.5)),Math.round(y-u*15),w,w)}}
 // the light on him breathes a little
 const L=[];const shade=(x,y,w)=>{g.fillStyle='rgba(6,5,10,.45)';for(let j=-3;j<4;j++){const q=Math.round(w*Math.sqrt(1-j*j/12.5));g.fillRect(Math.round(x-q),Math.round(y+j),q*2,1)}};
 if(P){const f=WEAR.shot(D.eq(id),id,P.b,P.d,P.i);let key=D.key(id)+P.b+P.d+'_'+P.i,c=cache.get(key);if(!c)cache.set(key,c=f);L.push([Y,()=>{shade(X,Y,13);g.drawImage(c,X-70,Y-84)}])}
 else{const s=SPR[h.spr],f=s&&s[6][(T*4|0)%s[6].length];if(f)L.push([Y,()=>{shade(X,Y,13);put(g,h.spr+(T*4|0)%s[6].length,f,X,Y,h.ok?0:.55)}])}
 if(id==='hunt')D.cats().forEach((k,i)=>{const call=P&&P.e==='call'&&P.u>.25,b=call?k==='tc'?'bite':'roar':'idle',L2=SPR[k+'_'+b][i?5:7],n=call?(T*8|0):(T*4+i*2|0),f=L2[n%L2.length],x=X+(i?36:-36),y=Y+(i?-7:3)-(k==='tc'?3+Math.sin(T*2.6)*2:0);L.push([Y+(i?-7:3),()=>{shade(x,Y+(i?-7:3),16);put(g,k+b+(i?5:7)+n%L2.length,f,x,y)}])});
 // the bird: on the back of the nearer one, or on his arm
 if(id==='hunt'&&D.bird){const k=D.bird(),q=T%5.2,n=q>4.5?(k==='mag'?(q*7|0)%2*2:2):q>2.9&&q<3.9?1:0,f=SPR[k+'_sit'],mg=k==='mag',c=D.cats(),yl=c.findIndex(q=>q==='t'||q==='tl'),j=yl<0?c.findIndex(q=>q!=='tc'):yl,d=mg&&j?5:7,x=mg?X+(j?39:-39):X+21,y=mg?Y+(j?-7:3)-26:Y-19;if(f)L.push([Y+(mg?j?-6.5:3.5:.5),()=>put(g,k+'_sit'+d+n,f[d][n],x,y)])}
 // the beast that answers him looms behind, half there
 const B=id==='hunt'&&D.beast();if(B){const f=B.L[6][0],y=Y-30;L.push([y-40,()=>{g.globalAlpha=.86+.1*Math.sin(T*1.7);put(g,B.k+'g',f,X,y-Math.round(Math.sin(T*1.7)*1.4),0,B.fx);g.globalAlpha=1}]);if(Math.random()<dt*26)sp.push({x:X+rr(-22,22),y:y-rr(0,46),vy:-rr(10,24),t:0,l:rr(.5,1),c:Math.random()<.6?'#7fd8ff':'#c8f4ff'})}
 L.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());
 if(P&&id==='mang'){const s=P.e;if(s==='s1'||s==='s2'||s==='s3'){const big=s==='s3',u=cl((P.u-.25)/.6,0,1);if(u>0&&u<1){const r=big?34:26,a=s==='s2'?[2.3-u*2.6,2.3]:[-.9,-.9+u*(big?4.4:2.6)];crescent(X,Y-14,r,Math.min(...a),Math.max(...a),(big?8:6)*(1-u*.6),u<.6?'#f4fff4':'#7fe8d0');crescent(X,Y-14,r-3,Math.min(...a)+.2,Math.max(...a),3*(1-u*.6),'#3fb8a0')}}
  for(let i=0;i<4;i++){const a=T*1.7+i*Math.PI/2,R=P.e==='soul'?20+P.u*8:20,x=Math.round(X+Math.cos(a)*R),y=Math.round(Y-20+Math.sin(a)*R*.45+Math.sin(T*3+i)*2);if(P.e!=='soul'&&i>1)continue;g.fillStyle='#2f9c88';g.fillRect(x-1,y-1,3,3);g.fillStyle='#b6fff0';g.fillRect(x,y,1,2);if(Math.random()<dt*20)sp.push({x,y,vy:-12,t:0,l:.5,c:'#4fd0b6'})}}
 if(P&&id==='hunt'&&(P.e==='a1'||P.e==='a3')&&P.i===10&&!P.k.go){P.k.go=1;for(const o of P.e==='a3'?[-.16,0,.16]:[0])ar.push({x:X+12,y:Y-15,a:.42+o,t:0})}if(P)for(const p of PLAY[id])if(p!==P.k)p.go=0;
 ar=ar.filter(q=>{q.t+=dt;q.x+=Math.cos(q.a)*230*dt;q.y+=Math.sin(q.a)*230*dt*.7;const c=Math.cos(q.a),s=Math.sin(q.a)*.7;for(let i=0;i<11;i++){g.fillStyle=i<3?'#ffb04a':'#f3ead6';g.fillRect(Math.round(q.x-c*i),Math.round(q.y-s*i),1,1)}if(Math.random()<.5)sp.push({x:q.x-c*8,y:q.y-s*8,vy:-6,t:0,l:.3,c:'#ff8a30'});return q.x<W+14});
 if(id==='hunt'&&Math.random()<dt*9)sp.push({x:X+rr(-46,46),y:Y-rr(0,16),vy:-rr(10,22),t:0,l:rr(.5,1),c:Math.random()<.6?'#ff8a30':'#ffd860'});if(S.fire.length&&Math.random()<dt*10)sp.push({x:X+S.fire[Math.random()*2|0][0]*Math.max(1,W/112)+rr(-3,3),y:Y-30,vy:-rr(12,26),t:0,l:rr(.6,1.2),c:'#ff8a4a'});if(id==='sham'&&Math.random()<dt*8)sp.push({x:X+rr(-46,46),y:Y-rr(0,20),vy:-rr(6,14),t:0,l:1.2,c:'#c89aff'});
 sp=sp.filter(p=>{p.t+=dt;p.y+=p.vy*dt;if(p.t<p.l){g.fillStyle=p.c;g.globalAlpha=p.t/p.l>.7?.5:1;g.fillRect(Math.round(p.x),Math.round(p.y),1,1);g.globalAlpha=1}return p.t<p.l});
 if(P&&was<.18&&tt>0){g.globalAlpha=1-Math.min(1,tt/.18);g.fillStyle='#0b0a10';g.fillRect(0,0,W,H);g.globalAlpha=1}}
return{init(d){D=d;cv=d.cv;g=cv.getContext('2d');still=matchMedia('(prefers-reduced-motion:reduce)').matches},
 // sprites are drawn at a whole number of screen dots, so they stay sharp
 size(w,h,dpr){const px=Math.max(1,Math.round(w*dpr)),py=Math.max(1,Math.round(h*dpr)),k=Math.max(1,Math.round(Math.min(px/114,py/96)));W=cv.width=Math.ceil(px/k);H=cv.height=Math.ceil(py/k);cv.style.width=W*k/dpr+'px';cv.style.height=H*k/dpr+'px';bk='';g.imageSmoothingEnabled=false},
 to(x){if(x!==id){sp=[];ar=[]}id=x;tt=0;for(const k in PLAY)for(const p of PLAY[k])p.go=0},clear(){cache.clear();bk=''},draw,get id(){return id},set tt(v){tt=v}}})();
