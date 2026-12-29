// Renderer: pixel sprites with baked normals, lit at low resolution, then scaled up.
const KY=.5736,MAXL=48,PQ=.72,PW=792,PH=590,MC=8; // PQ: art pixels per world unit. PW, PH: size of the two baked yards. MC: world units per dungeon map cell
const GFX=(()=>{
const cv=document.getElementById('c');
const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
if(!gl)return null;
const HDR=!!gl.getExtension('EXT_color_buffer_float')||!!gl.getExtension('EXT_color_buffer_half_float');
const head='#version 300 es\nprecision highp float;precision highp int;\n';
const NOISE=`float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.55+ns(p*2.1+7.)*.3+ns(p*4.3+3.)*.15;}
`;
function prog(vs,fs){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const o=gl.createShader(t);gl.shaderSource(o,head+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}
 for(let i=0;i<4;i++)gl.bindAttribLocation(p,i,'a'+i);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i).name.replace('[0]','');u[a]=gl.getUniformLocation(p,a)}return{p,u}}
const QUAD=`const vec2 C[4]=vec2[4](vec2(0,0),vec2(1,0),vec2(0,1),vec2(1,1));\n`;
const FULL=`out vec2 uv;void main(){uv=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;gl_Position=vec4(uv*2.-1.,0,1);}`;
// a0 x,y,z,rot  a1 atlas rect  a2 anchor,flash,dissolve  a3 cut angle,cut offset,scale,tint (3 the hero's rim, 3.5 the same in amber, 5 amber embers when it dissolves, 6 and 7 deeper colours so that stripes stay dark in strong light)
const SVS=QUAD+`layout(location=0)in vec4 a0;layout(location=1)in vec4 a1;layout(location=2)in vec4 a2;layout(location=3)in vec4 a3;
uniform vec2 cam,view;uniform vec2 shear;uniform float shad;out vec2 l;flat out vec4 r,q,k;flat out float gy,zz;
void main(){vec2 c=C[gl_VertexID];l=c*a1.zw;vec2 p=l-a2.xy;float s=sin(a0.w),o=cos(a0.w);vec2 d=(shad>.5?p:mat2(o,s,-s,o)*p)*a3.z;
 if(shad>.5){d=vec2(d.x-d.y*shear.x+a0.z*shear.x,-d.y*shear.y+a0.z*shear.y);}else d.y-=a0.z;
 vec2 w=floor(a0.xy+.5)+d;r=a1;q=a2;k=a3;gy=a0.y;zz=a0.z;vec2 n=(w-cam)/view*2.-1.;gl_Position=vec4(n.x,-n.y,0,1);}`;
const SFS=`in vec2 l;flat in vec4 r,q,k;flat in float gy,zz;uniform sampler2D spr,nrm;uniform float shad;uniform vec2 cam,view;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
${NOISE}const int GB[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);
void main(){ivec2 t=ivec2(r.xy)+ivec2(clamp(l,vec2(0),r.zw-1.));vec4 a=texelFetch(spr,t,0);if(a.a<.5)discard;bool ol=a.a<.99;
 vec2 p=floor(l)-q.xy;if(k.y<900.&&dot(p-vec2(0,-14),vec2(cos(k.x),sin(k.x)))<k.y)discard;
 float dn=h1(floor(l)+r.xy)*.55+ns(l*.22+r.xy)*.45;if(dn<q.w)discard;
 if(shad>.5){if(k.w>12.5)discard;o0=vec4(1);o1=vec4(0);return;}
 vec3 n=texelFetch(nrm,t,0).rgb;float hb=floor(n.b*255.+.5);float e=step(127.5,hb);float H=(hb-e*128.)*2.*k.z+zz;
 vec3 c=a.rgb;float cut=(k.y<900.&&dot(p-vec2(0,-14),vec2(cos(k.x),sin(k.x)))<k.y+2.2)?1.:0.;c=mix(c,vec3(.55,.08,.12),cut);
 bool hr=k.w>2.5&&k.w<4.;float ed=q.w>.001?smoothstep(q.w+.13,q.w,dn):0.;c=mix(c,k.w>14.9||k.w>3.05&&k.w<3.25?vec3(.66,.84,1.):k.w>10.5||k.w>3.7&&k.w<4.?vec3(.80,.58,1.):k.w>3.25&&k.w<4.?vec3(1.,.66,.22):vec3(.45,1.,.88),ed);e=max(e,ed);c=mix(c,vec3(1),clamp(q.z,0.,1.));e=max(e,q.z*.8);
 if(k.w>0.&&k.w<.5&&!ol)c*=(.74+k.w)*mix(vec3(1.16,.98,.80),vec3(.86,1.0,1.16),k.w*2.);if(hr&&ol){c=k.w>3.7?vec3(.52,.36,.80):k.w>3.25?vec3(.72,.50,.24):k.w>3.05?vec3(.40,.54,.84):vec3(.36,.60,.58);e=max(e,.45);}if(k.w>.5)c=k.w>2.5?c:k.w<1.5?mix(c,vec3(1.,.25,.15),.35):vec3(.35,.95,.85)*(dot(c,vec3(.4))+.35);if(k.w>1.5&&k.w<2.5)e=1.;if(k.w>5.5&&k.w<8.&&e<.3)c=mix(c,c*c*1.1,k.w>6.5?.42:1.);if(k.w>12.5){}else if(k.w>11.5){if(!ol)c=mix(c,vec3(.52,.28,.95)*(dot(c,vec3(.42))+.10),.50);}else if(k.w>10.5){if(ol){c=vec3(.60,.34,1.);e=max(e,.62);}else{c=mix(c,vec3(.70,.48,1.)*(dot(c,vec3(.40))+.13),.64);e=max(e,.20);}}else if(k.w>9.5){if(ol){c=vec3(.34,.95,.82);e=max(e,.6);}else{c=mix(c,vec3(.36,.95,.84)*(dot(c,vec3(.42))+.12),.52);e=max(e,.24);}}else if(k.w>8.5){if(ol){c=vec3(.30,.58,.78);e=max(e,.42);}else if(e<.3){float lu=dot(c,vec3(.36));c=mix(c*c*.60,vec3(.40,.66,.92)*lu*lu*.95,.36);}else c=mix(c,vec3(.55,.95,1.25),.7);}
 if(k.w>12.5){ // a god: part of him is air, the more so towards the ground. 13 is gold, 14 crimson, 15 moonlight (the men of the dead stations), and what follows the point says how solid he is just now
  bool w_=k.w>14.9,m=k.w>13.9&&!w_;float s=clamp((k.w-(w_?15.:m?14.:13.))*2.,0.,1.),a_=mix(.5,1.,s)*smoothstep(0.,.42,1.-l.y/r.w+s*.32);ivec2 z=ivec2(floor(cam+vec2(gl_FragCoord.x,view.y-gl_FragCoord.y)));
  if((float(GB[(z.x&3)+(z.y&3)*4])+.5)/16.>a_)discard;vec3 g_=w_?vec3(.52,.76,1.):m?vec3(1.,.22,.30):vec3(1.,.70,.24);if(ol){c=g_*(.62+.38*s);e=max(e,.55);}else if(w_){float u_=dot(c,vec3(.36));c=mix(c*vec3(.90,.98,1.10),g_*(u_*.98+.17),k.w>15.9?.26:.52);e=max(e,.20);}else{float u_=dot(c,vec3(.36));if(!m&&c.b>c.r&&u_>.26)c=mix(c,vec3(u_)*vec3(1.12,1.02,.86),.85);c=m?mix(c*1.12,g_*(u_+.05),.10):mix(mix(c,c*c*1.2,.55),g_*(u_+.05),.22);e=max(e,m?.34:.24);}}
 float py=cam.y+view.y-gl_FragCoord.y;float g=py+H;gl_FragDepth=clamp(1.-(g*1.428+H*.7+(hr?26.:0.))/2600.,0.,1.);
 o0=vec4(c,e);o1=vec4(n.xy,min(H,255.)/255.,hr?.8:1.);}`;
const GEND=`c=c*(1.-d.a*.62)+d.rgb*.8;gl_FragDepth=clamp(1.-w.y*1.428/2600.,0.,1.);o0=vec4(c,0);o1=vec4(mix(n.xy,vec2(.5,.91),d.a*.5),0,.5*step(.35,d.a));`;
const GFS=`in vec2 uv;uniform sampler2D g,gn,dec;uniform vec2 cam,view;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
void main(){vec2 w=cam+vec2(gl_FragCoord.x,view.y-gl_FragCoord.y);const vec2 E=vec2(${PW-1},${PH-1});ivec2 t=ivec2(clamp(min(abs(w),2.*E-w),vec2(0),E));vec3 c=texelFetch(g,t,0).rgb;vec4 d=texelFetch(dec,t,0);vec3 n=texelFetch(gn,t,0).rgb;
 ${GEND}}`;
// dungeon map texel: r inside the yard, g paved, b nearness to any yard, a trodden
const GFS3=`in vec2 uv;uniform sampler2D g,gn,dec,map;uniform vec2 cam,view,msz;uniform vec3 tint;uniform float water,time;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
${NOISE}void main(){vec2 w=floor(cam+vec2(gl_FragCoord.x,view.y-gl_FragCoord.y));vec4 m=texture(map,(w+.5)/${(MC*PQ).toFixed(3)}/msz);
 vec2 q=vec2(w.x,w.y/${KY});float n1=ns(q*.05)*.6+ns(q*.17+9.)*.4-.5,n2=ns(q*.09+31.)*.5+ns(q*.31+5.)*.5-.5;
 float pv=m.g+n2*.85-.5;bool P=pv>0.;ivec2 t=ivec2(mod(w,576.));if(!P)t.x+=576;vec3 c=texelFetch(g,t,0).rgb,n=texelFetch(gn,t,0).rgb;
 if(P&&pv<.07)c*=.62;if(!P&&pv>-.05)c*=.72;float in_=m.r+n1*.34;float out_=1.-smoothstep(.30,.56,in_);
 c*=.80+.40*ns(q*.011+3.);c=mix(c,c*vec3(1.10,1.0,.9),m.a*.6);c*=tint;float wt=0.;
 if(water>.5&&in_<.40){ // the river: slow long ripples that catch the light, wet sand along its edge
  if(in_>.33){c*=mix(.50,.86,(in_-.33)/.07);wt=.5;}
  else{vec2 rp=vec2(w.x*.034+ns(vec2(w.x*.014+3.,w.y*.05-time*.11))*2.4,w.y*.21+ns(vec2(w.x*.03,time*.17))*1.5-time*.34);float a=ns(rp)*.62+ns(rp*vec2(2.3,1.9)+vec2(-time*.23,5.))*.38,b=in_>.27+.022*sin(time*1.1+w.x*.05)?1.:0.;
   c=a>.70?vec3(.60,.69,.82):a>.60?vec3(.21,.28,.42):a>.44?vec3(.125,.175,.29):vec3(.085,.12,.215);if(b>0.)c=mix(c,vec3(.40,.44,.50),.45);n=vec3(.5+(a-.5)*.55,.62+(a-.5)*.4,0.);wt=.5;}
  c*=mix(.42,1.,smoothstep(.0,.30,m.b+n1*.12));}
 else{c*=1.-.46*out_;c*=mix(.20,1.,smoothstep(.02,.42,m.b+n1*.12));}
 vec4 d=texelFetch(dec,ivec2(max(w,vec2(0))),0);if(wt>0.&&in_<.33)d*=.0;
 ${GEND}if(wt>0.)o1.a=max(o1.a,wt);}`;
const LFS=`in vec2 uv;uniform sampler2D A,N,S;uniform vec2 cam,view;uniform vec4 lp[${MAXL}];uniform vec4 lc[${MAXL}];uniform int ln;uniform float time,rage;uniform vec3 amb;uniform vec2 wd;out vec4 o;
${NOISE}const float B[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);
void main(){ivec2 f=ivec2(gl_FragCoord.xy);vec4 a=texelFetch(A,f,0),b=texelFetch(N,f,0);float sh=texelFetch(S,f,0).r;vec2 w=cam+vec2(gl_FragCoord.x,view.y-gl_FragCoord.y);
 vec2 n2=b.xy*2.-1.;vec3 n=vec3(n2,sqrt(max(0.,1.-dot(n2,n2))));float H=b.b*255.;float gy=w.y+H;bool spr=b.a>.75;float wet=(b.a>.3&&b.a<.7)?1.:0.;
 vec3 al=a.rgb*a.rgb;ivec2 wi=ivec2(floor(w));float dith=(B[(wi.x&3)+(wi.y&3)*4]+.5)/16.-.5;
 vec3 M=normalize(vec3(-.52,.62,.36));float md=max(0.,dot(n,M));if(spr)md=floor(md*3.+.5)/3.;float moon=md*(spr?1.:1.-sh*.82);
 float ed=min(min(w.x+10.,wd.x-w.x+10.),(min(wd.y-gy+16.,gy+66.))*1.4),edge=(.25+.75*smoothstep(0.,92.,ed))*smoothstep(-120.,-6.,ed); // darker towards the end of the world, and past it nothing
 vec3 L=vec3(.040,.045,.078)*edge*(spr?1.7:1.)*(1.-sh*.25);L+=vec3(.125,.165,.26)*(spr?1.5:1.)*moon*edge;L+=amb*edge;
 vec3 fogl=vec3(.020,.026,.044);float spec=0.;
 for(int i=0;i<ln;i++){vec4 p=lp[i];float dx=p.x-w.x,dy=(p.y-gy)/${KY},dz=(p.z-H)/.8192;float d2=dx*dx+dy*dy+dz*dz;float R2=p.w*p.w;if(d2>R2)continue;float at=1.-d2/R2;at*=at;
  vec3 v=vec3(dx,-dy*${KY}+dz*.8192,dy*.8192+dz*${KY})/sqrt(d2+15.);float df=max(0.,dot(n,v)*.78+.22);if(spr)df=floor(df*4.+.5)/4.;L+=lc[i].rgb*at*df;fogl+=lc[i].rgb*at*.10;if(wet>0.)spec+=pow(max(0.,dot(normalize(v+vec3(0,0,1)),n)),26.)*at*dot(lc[i].rgb,vec3(.4));}
 float lum=dot(L,vec3(.3,.5,.2));float bn=6.;float ql=max(0.,floor(sqrt(lum)*bn+.5+dith*.22)/bn);L*=mix(1.,ql*ql/max(lum,.002),.7);
 L*=spr?1.38:.86;vec3 c=al*L*2.25+al*a.a*1.7+spec*vec3(.5,.6,.7)*.35;
 float fg=fb(vec2(w.x*.015+time*.05,gy*.026-time*.018))*fb(vec2(w.x*.032-time*.035,gy*.042+9.));fg=smoothstep(.16,.5,fg)*(1.-smoothstep(0.,45.,H));fg=floor(fg*5.+.5)/5.;c=mix(c,fogl*1.5,fg*.42);
 float g=dot(c,vec3(.3,.55,.15));c=mix(c,vec3(g)*vec3(1.05,.55,.55),rage*.55*(1.-min(1.,a.a+(spr?.35:0.))));
 o=vec4(c,1);}`;
// fx: a0 x,y,rot,kind  a1 sx,sy,t,seed  a2 rgba  a3 p0,p1,p2,p3
const FVS=QUAD+`layout(location=0)in vec4 a0;layout(location=1)in vec4 a1;layout(location=2)in vec4 a2;layout(location=3)in vec4 a3;uniform vec2 cam,view;uniform float flip;out vec2 u;flat out vec4 f0,f1,f2,f3;
void main(){u=C[gl_VertexID]*2.-1.;int k=int(a0.w);vec2 d=u*a1.xy;if(k==0||k==8)d=C[gl_VertexID]*a1.xy;else if(k>=4&&k<=6||k==18){float s=sin(a0.z),c=cos(a0.z);d=mat2(c,s,-s,c)*d;}f0=a0;f1=a1;f2=a2;f3=a3;vec2 n=(floor(a0.xy)+d-cam)/view*2.-1.;gl_Position=vec4(n.x,-n.y*flip,0,1);}`;
const FFS=`in vec2 u;flat in vec4 f0,f1,f2,f3;uniform sampler2D glyph,mask;uniform float time,flip;out vec4 oo;vec4 o;
${NOISE}const float PI=3.14159265;
void run(){int k=int(f0.w);float t=f1.z,sd=f1.w;vec3 c=f2.rgb;float A=f2.a;
 if(k==0){o=vec4(c,A);return;}
 if(k==18){ // the mark of a cut: a stroke of ink, thick in the middle, with a line of ember down its heart
  float x=abs(u.x),w=(1.-pow(x,1.8))*(.76+.24*ns(vec2(u.x*5.+sd*3.,sd)));if(w<.14)discard;float d=abs(u.y)/w;if(d>1.)discard;
  float q=.52*(1.-x*x*.75);if(d<q){vec3 col=mix(c,c+vec3(.35,.22,.12),step(d,q*.45)*step(x,.6));o=vec4(col*A,A);}else o=vec4(vec3(.030,.010,.016)*A,A*.94);return;}
 if(k==1){ // brush slash
  float r=length(u);if(r>1.)discard;float an=atan(u.y,u.x)-f0.z;an=mod(an+PI,2.*PI)-PI;float s=an*f3.y/f3.x+.5;if(f3.x>6.){s=fract(s);}if(s<0.||s>1.)discard;
  float hd=min(1.,t*2.6),tl=clamp((t-.22)/.78,0.,1.);tl*=tl;float q=(s-tl)/(hd-tl+.001);if(q<0.||q>1.)discard;
  float w=pow(q,.7)*sqrt(max(0.,1.-pow(q,9.)))*(1.-t*.55)*f3.z;float d=(.97-r)/max(w,.001);if(d<0.||d>1.35)discard;
  float br=ns(vec2(r*30.+sd,s*5.+sd));float br2=ns(vec2(r*70.+sd,s*9.));
  float ink=smoothstep(.30,.75,d)*step(br*.8+br2*.35,1.38-d+.12);float core=smoothstep(.42,.0,d);float mid=smoothstep(1.,.15,d)*step(d*.75,br+.28);
  float fade=1.-smoothstep(.55,1.,t);vec3 col=c*mid*.30+mix(c,vec3(1.),.7)*core*core*.95*f3.w;float a=ink*.82*fade*A;o=vec4(col*fade,clamp(a+(core*.55+mid*.30)*fade,0.,1.));return;}
 if(k==2){float r=length(u);float d=abs(r-mix(.2,.93,1.-pow(1.-t,3.)));float w=.055*(1.-t)+.008;float n=ns(vec2(atan(u.y,u.x)*7.+sd,r*6.));if(d>w*(.5+n))discard;float cr=1.-d/(w*(.5+n));cr=cr>.6?1.:cr>.3?.45:.12;o=vec4(mix(c,vec3(1),cr*.4)*(1.-t)*cr,A*(1.-t)*.7);return;}
 if(k==3){float r=length(u);if(r>1.)discard;float a=1.-r;a=floor(a*a*7.+h1(gl_FragCoord.xy)*.8)/7.;o=vec4(c*a*A,0);return;}
 if(k==4){ // wailing soul: head at +x, tail behind
  vec2 p=u;p.y+=sin(p.x*4.+time*9.+sd)*.16*(1.-p.x)*.7;float hd=length((p-vec2(.52,0))*vec2(1.25,1.));float w=.44*smoothstep(-1.,.35,p.x);float body=p.x<.52?abs(p.y)-w:hd-.44;float m=min(body,hd-.44);if(m>0.)discard;
  vec2 e=p-vec2(.6,0);float hole=min(min(length((e-vec2(0,.17))*vec2(1.,1.3)),length((e+vec2(0,.17))*vec2(1.,1.3)))-.10,length((e-vec2(-.26,0))*vec2(.75,1.))-.10);
  float a=smoothstep(-1.,.3,p.x);if(h1(floor(gl_FragCoord.xy)+floor(time*12.))>a*1.5)discard;vec3 col=mix(c,vec3(1.),smoothstep(-.12,-.42,m)*.6);if(hole<0.)col*=.05;o=vec4(col*A*a*.85,A*.5);return;}
 if(k==5){float w=(1.-abs(u.x))*.9;if(abs(u.y)>w)discard;o=vec4(c*A*(1.4-abs(u.y)),0);return;}
 if(k==6){ // long brush stroke
  float n=ns(vec2(u.x*5.+sd,u.y*16.+sd));float n2=ns(vec2(u.x*14.,u.y*34.+sd));float x=u.x*.5+.5;float w=.95*smoothstep(0.,.18,x)*smoothstep(1.,.72,x)*(1.-t*.6);if(abs(u.y)>w||n*.7+n2*.4<t*.95-.05)discard;float core=smoothstep(.38,.0,abs(u.y));float fade=1.-t;
  o=vec4((c*.42+vec3(1.)*core*.9*f3.x)*fade*(.35+.65*n),A*.75*fade*(1.-core));return;}
 if(k==7){float r=length(u);if(r>1.)discard;float an=atan(u.y,u.x);float s=sin(an*4.+log(r+.02)*7.+t*16.+sd);float n=ns(vec2(an*5.+t*5.,r*9.+t*8.));float a=step(.62,s*.6+n*.7)*smoothstep(1.,.75,r)*smoothstep(.04,.2,r)*(1.-t);if(a<.03)discard;float q=s*.6+n*.7;float lv=q<.74?0.:q<.90?.10:q<1.04?.30:.75;lv*=.55+.45*ns(vec2(an*22.,r*40.));o=vec4(c*a*lv,a*(q<.74?.75:.55)*A);return;}
 if(k==8){ivec2 t=ivec2(vec2(7,9)*clamp(u*.5+.5,0.,.999));vec4 g=texelFetch(glyph,ivec2(int(f3.x)*7+t.x,t.y),0);if(g.r+g.g<.5)discard;o=g.r>.5?vec4(c*(t.y<4?1.:.72)*A,A):vec4(0,0,0,A);return;}
 if(k==9){ // ink splat
  float r=length(u);float an=atan(u.y,u.x);float n=ns(vec2(cos(an),sin(an))*3.2+sd)*.62+ns(vec2(cos(an),sin(an))*8.+sd)*.3;float m=r-n*.85;vec2 g=floor(u*7.+sd);vec2 fr=fract(u*7.+sd)-.5;float dr=length(fr)-.32*h1(g+3.);if(h1(g)<.72||r>.95)dr=1.;if(m>0.&&dr>0.)discard;float a=A*(m<-.12?1.:.8);o=vec4(c*a,a);return;}
 if(k==10){float r=length(u);if(r>1.)discard;if(f3.x>0.){float q=atan(u.y,u.x)-f3.y;q=mod(q+PI,2.*PI)-PI;if(abs(q)>f3.x)discard;if(abs(q)>f3.x-.05/max(r,.08)*.5){o=vec4(c*A,A*.25);return;}}float a=r>.94?1.:(r<t?.30:.10);a*=.75+.25*step(.5,fract((u.x+u.y)*9.));o=vec4(c*a,a*.25);return;}
 if(k==12){ // the ground of the rite, strewn in coloured powder: a straw rope for a ring, the eight trigrams walking round, and three colours turning into one another in the middle
  float r=length(u);if(r>1.)discard;float an=atan(u.y,u.x);float gr=ns(u*vec2(26.,17.)+sd)*.6+h1(floor(u*vec2(150.,96.)))*.4;vec3 col=c*(.05+.12*smoothstep(.70,1.,r));float al=.22*smoothstep(1.02,.55,r);
  if(abs(r-.955)<.030){float q=fract((an*21.+r*46.)/PI);col=q<.12?vec3(.08,.05,.03):mix(vec3(.26,.17,.08),vec3(.60,.44,.21),step(q,.66));al=.94;}
  else if(abs(r-.880)<.006||abs(r-.545)<.006){if(gr>.22){col=c*.80;al=.5;}}
  if(r>.56&&r<.86){float a=an+f0.z,k_=floor(a/(PI/4.)+.5),la=a-k_*PI/4.,x=la*r;int id=int(mod(k_,8.));int B_=int[8](7,3,5,1,0,4,2,6)[id];for(int i=0;i<3;i++){float y=.625+float(i)*.080;if(abs(r-y)<.024&&abs(x)<.125&&(((B_>>i)&1)==1||abs(x)>.026)&&gr>.24){col=vec3(.30,.27,.33)*(.7+gr*.5);al=.72;}}}
  if(r<.42){float q=r/.42,a=mod(an-f0.z*2.4-acos(min(1.,q)),2.*PI);int z=int(a/(2.*PI/3.));if(q>.93){col=vec3(.28,.25,.32);al=.7;}else if(gr>.20){col=(z==0?vec3(.235,.024,.022):z==1?vec3(.022,.050,.165):vec3(.27,.165,.022))*(.75+gr*.6);al=.72;}}
  o=vec4(col*A,al*A);return;}
 if(k==13){ // a long white cloth thrown round her: its head runs ahead and outward, the folds follow
  float r=length(u);if(r>1.)discard;float an=atan(u.y,u.x),hd=f0.z+t*9.2,q=mod(hd-an,2.*PI)/(2.*PI*.93);if(q>1.)discard;float s=1.-q;float rc=mix(.26,.90,min(1.,t*2.3))*mix(.72,1.,s)+.030*sin(an*5.-t*26.)*s;float w=.080*smoothstep(0.,.30,s)*(1.-smoothstep(.955,1.,s))*(1.-.35*t)*(.86+.14*sin(an*8.+t*11.));
  float d=(r-rc)/max(w,.001);if(abs(d)>1.)discard;if(t>.62&&ns(vec2(an*9.,r*22.)+sd)>1.35*(1.-t)/.38)discard;float z=an*6.5-t*6.+d*.35,fo=ns(vec2(z*1.7,d*.6+sd))*.7+ns(vec2(z*4.3,d*1.3+sd))*.3;vec3 col=fo>.60?vec3(1.02,.99,1.03):fo>.40?vec3(.80,.76,.86):vec3(.56,.50,.68);if(fract(z*.55+sd)<.045)col=vec3(.36,.29,.52);if(abs(d)>.80)col=vec3(.42,.34,.60);o=vec4(col*A*.82,A);return;}
 if(k==14){ // the red mist of 마마신: it drifts, thin at the edge, with a spot of brighter red here and there
  float r=length(u);if(r>1.)discard;vec2 q=u*vec2(2.7,2.1)+vec2(sd,sd*.7);float w=ns(q*1.6+vec2(time*.34,-time*.16))*.62+ns(q*4.3-vec2(time*.42,time*.12))*.38,d=w*1.35-r*r*.86,v=d>.62?1.:d>.44?.52:d>.28?.22:0.;if(v<=0.)discard;
  float sp=step(.955,h1(floor(u*vec2(30.,19.))+floor(vec2(time*2.6+sd,sd))));o=vec4(mix(c*v*.40,vec3(1.25,.40,.32),sp*.8)*A,A*(v>.9?.44:v>.4?.34:.2));return;}
 if(k==15){ // round one who lies there: how long until he gets up again. It fills from the top, the way a clock runs
  float r=length(u);if(r>1.||r<.76)discard;float an=fract(atan(u.x,-u.y)/(2.*PI)+1.),on=step(an,t),hd=smoothstep(.07,0.,t-an)*on;if(r<.81||r>.955){o=vec4(0,0,0,.62*A*(on>.5?1.:.45));return;}o=on>.5?vec4(mix(c,vec3(1.35,.62,.30),hd*.8)*A,.96*A):vec4(c*.14*A,.55*A);return;}
 if(k==16){ // half of a hall, about to burn: the light creeps over it from one side
  float x=u.x*.5+.5;vec2 g=floor(gl_FragCoord.xy);float q=step(x,t),e=max(step(.982,abs(u.x)),step(.965,abs(u.y))),s=step(.62,fract((g.x-g.y)/18.-time*.7)),n=ns(u*vec2(9.,7.)+vec2(sd,-time*.8));float v=e>.5?.95:q>.5?.24+.14*s+.10*step(.62,n):.07+.06*s;o=vec4(c*v*A,(e>.5?.5:v*.5)*A);return;}
 if(k==17){ // a whirlwind seen from the side: nothing but streaks running round and up, near ones over far ones, torn at the top
  float h=.5-.5*u.y,w=mix(.20,.80,pow(h,1.15))*(.86+.30*ns(vec2(h*4.5-t*3.4,sd))),x=(u.x-.10*sin(h*4.6-t*7.+sd)*h)/w;if(abs(x)>1.)discard;float a=asin(x),z=a*.80+h*8.5-t*11.+sd,y=(PI-a)*.80+h*8.5-t*11.+sd;
  float n=ns(vec2(z*1.7,h*4.-t*1.4))*.66+ns(vec2(z*4.6,h*11.+sd))*.34,m=ns(vec2(y*1.7,h*4.-t*1.4))*.66+ns(vec2(y*4.6,h*11.+sd))*.34,q=.47+.34*smoothstep(.62,1.,h)+.20*smoothstep(.06,0.,h);
  float v=n>q+.13?1.:n>q+.05?.50:n>q-.02?.20:0.,b=m>q+.10?.24:m>q?.10:0.;if(v<=0.&&b<=0.){if(h>.72||n<.36)discard;o=vec4(c*.02,.16*A);return;}
  o=vec4(mix(c,vec3(1.05),v>.9?.4:0.)*max(v,b)*A,(v>.4?.58:v>0.?.40:.24)*A);return;}
 if(k==19){ // the sword dance: blades running round him on four levels, wide below and narrow above. p0 0: the far half, behind him. 1: the near half, over him
  vec2 p=u*f1.xy;float v=0.,dk=0.,wh=0.;for(int i=0;i<4;i++){float fi=float(i),R=f1.x*(.97-.19*fi),y0=f1.y-f1.x*.60-fi*f1.x*.20;vec2 q=vec2(p.x/R,(p.y-y0)/(R*.56));if((q.y>0.)!=(f3.x>.5))continue;float r=length(q);if(r>1.06||r<.5)continue;
   float an=atan(q.y,q.x),ph=fract((an-t*(11.+fi*3.))/(2.*PI)*2.+fi*.31+sd),tl=ph*ph,w=(.05+.27*tl)*(1.+.25*ns(vec2(an*9.+fi*7.,r*20.)));float d=(1.-r)/w;if(d<0.||d>1.||tl<.05)continue;float br=ns(vec2(r*34.+fi*9.,an*4.-t*9.));
   float a=tl*(1.-d*.55);v=max(v,a*(d<.72?1.:.35)*step(d*.55,br+.35));dk=max(dk,tl*.9);wh=max(wh,d<.46&&tl>.30?.35+tl*.65:0.);}
  if(dk<=0.)discard;o=vec4((mix(c*(.30+v),vec3(1.12),wh*.85)*v+c*.02)*A,(v>.10?min(.92,.45+v*.6):dk*.35)*A);return;}
 if(k==11){ // a pool on the ground: spilt poison (p0 0), the hunter's own black brew (p0 .3), or liquor burning (p0 1)
  float r=length(u),an=atan(u.y,u.x);vec2 q=vec2(cos(an),sin(an));float e=min(.985,.62+ns(q*2.1+sd)*.30+ns(q*6.+sd)*.14);if(r>e)discard;float d=(e-r)/e;
  if(f3.x<.5){float w=ns(u*4.+vec2(sd,time*.7)),b=ns(u*8.+vec2(sd+time*.25,-time*.45)),v=d<.11?1.2:w>.58?.62:.34;if(b>.82)v=2.1;if(f3.x>.1){v=d<.09?1.2:d<.15?.05:w>.62?.30:.07;if(b>.80&&d>.15)v=b>.87?2.:.95;}o=vec4(c*v*A,A*(f3.x>.1?.95:.90));}
  else{float w=ns(vec2(u.x*6.+sd,u.y*5.+time*2.6)),h=w+d*.45,v=h>.98?1.9:h>.78?1.:h>.60?.42:.05;o=vec4(mix(c,vec3(1.,.8,.34),step(1.5,v))*v*A,A*(v<.1?.60:.40));}return;}
 discard;}
void main(){o=vec4(0);run();if(flip>0.&&int(f0.w)!=8){float m=texelFetch(mask,ivec2(gl_FragCoord.xy),0).a;int k=int(f0.w);if(k==12&&m>.76)o=vec4(0);if(m>.76&&(k==10||k==7||k==15||k==16))o*=.12;else if(m>.76&&m<.85)o*=.22;}oo=o;}`;
const DFS=`in vec2 uv;uniform sampler2D s;uniform vec2 px;uniform float th;out vec4 o;void main(){vec3 c=vec3(0);for(int i=0;i<4;i++){vec2 d=vec2(i&1,i>>1)*2.-1.;c+=texture(s,uv+d*px).rgb;}c*=.25;if(th>0.){float l=max(c.r,max(c.g,c.b));c*=max(0.,l-th)/max(l,.001);}o=vec4(min(c,vec3(8)),1);}`;
const UFS=`in vec2 uv;uniform sampler2D s;uniform vec2 px;out vec4 o;void main(){vec3 c=texture(s,uv).rgb*2.;for(int i=0;i<4;i++){vec2 d=vec2(i&1,i>>1)*2.-1.;c+=texture(s,uv+d*px*1.5).rgb;}o=vec4(c/6.,1);}`;
// grade: bloom, tone, then snap every pixel to one fixed palette
const CFS=`in vec2 uv;uniform sampler2D s,b1,b2,b3,lut;uniform vec2 cam,view;uniform float hurt,rage,inv,useLut;out vec4 o;
const float B[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);
void main(){vec3 c=texelFetch(s,ivec2(gl_FragCoord.xy),0).rgb;c+=texture(b1,uv).rgb*.13+texture(b2,uv).rgb*.18+texture(b3,uv).rgb*.22;
 ivec2 w=ivec2(floor(cam+vec2(gl_FragCoord.x,view.y-gl_FragCoord.y)));float d=(B[(w.x&3)+(w.y&3)*4]+.5)/16.-.5;
 vec2 v=uv*2.-1.;float e=dot(v,v);c*=1.-dot(v*v,vec2(.30,.24))*.72;c+=vec3(.75,.02,.02)*hurt*.55*smoothstep(.95,2.1,e+d*.3);c+=vec3(.09,.005,.01)*rage*smoothstep(.9,2.1,e+d*.3);
 c=1.-exp(-c*1.4);c=sqrt(c);c=mix(vec3(dot(c,vec3(.3,.55,.15))),c,1.14);
 if(inv>0.){float l=dot(c,vec3(.35,.5,.15));c=l>.42?vec3(.92,.88,.80):c.r>c.g*1.7&&c.r>.25?vec3(.72,.12,.10):vec3(.045,.035,.06);}
 if(useLut>.5){ivec3 i=ivec3(clamp(c+d*.022,0.,1.)*31.+.5);c=texelFetch(lut,ivec2(i.r+i.b*32,i.g),0).rgb;}o=vec4(c,1);}`;
const PFS=`in vec2 uv;uniform sampler2D s;uniform vec2 res,view,frac,ctr;uniform float scale,punch,ang,ca,lines,time;out vec4 o;
float h1(float p){p=fract(p*.1031);p*=p+33.33;return fract(p*p*2.);}
vec3 g(vec2 p){vec2 i=floor(p),f=p-i,q=i+clamp(f*scale,0.,.5)+clamp((f-1.)*scale+.5,0.,.5);return texture(s,clamp(q,vec2(.5),view-.5)/view).rgb;}
void main(){vec2 a=gl_FragCoord.xy-ctr*res;float sn=sin(ang),cs=cos(ang);a=mat2(cs,sn,-sn,cs)*a*(1.-punch);vec2 p=(a+ctr*res)/scale+vec2(frac.x,-frac.y)+1.;vec3 c=g(p);
 vec2 q=((floor(gl_FragCoord.xy/scale)+.5)*scale-ctr*res)/min(res.x,res.y);float r=length(q);
 if(ca>.01){vec2 d=q/max(r,.01)*ca*smoothstep(.05,.6,r);c.r=g(p+d).r;c.b=g(p-d).b;}
 if(lines>.01){float k=floor((atan(q.y,q.x)+3.1416)*30.);float n=h1(k+floor(time*24.)*17.);float in0=mix(.62,.30,lines)+h1(k*3.+1.)*.22;if(n>.62&&r>in0){float t=fract((atan(q.y,q.x)+3.1416)*30.)-.5;if(abs(t)<.42*smoothstep(in0,in0+.45,r))c=n>.82?mix(c,vec3(.93,.90,.82),.85):mix(c,vec3(.03,.02,.05),.9);}}
 o=vec4(c,1);}`;
const Ps=prog(SVS,SFS),Pg=prog(FULL,GFS),Pt=prog(FULL,GFS3),Pl=prog(FULL,LFS),Pf=prog(FVS,FFS),Pd=prog(FULL,DFS),Pu=prog(FULL,UFS),Pp=prog(FULL,PFS),Pc=prog(FULL,CFS);
const tex=(w,h,i,f,t,flt,data)=>{const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,i,w,h,0,f,t,data||null);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,flt],[gl.TEXTURE_MAG_FILTER,flt],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);return x};
const fbo=(...t)=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);t.forEach((x,i)=>gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,x,0));gl.drawBuffers(t.map((_,i)=>gl.COLOR_ATTACHMENT0+i));return f};
const F=HDR?[gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT]:[gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE],U8=[gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE];
// blood and ink stains live in a texture as big as the current place
let pw=PW,ph=PH,dec=tex(pw,ph,...U8,gl.NEAREST),decF=fbo(dec);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
let map=null,msz=[1,1],look={tint:[1,1,1],amb:[0,0,0]};
function world(w,h,m,lk){const a=Math.round(w*PQ),b=Math.round(h*PQ);if(a!==pw||b!==ph){gl.deleteTexture(dec);gl.deleteFramebuffer(decF);pw=a;ph=b;dec=tex(pw,ph,...U8,gl.NEAREST);decF=fbo(dec)}clearDecals();if(map){gl.deleteTexture(map);map=null}if(m){gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);map=tex(m.w,m.h,...U8,gl.LINEAR,m.d);msz=[m.w,m.h];look=lk}}
// 5x7 bitmap digits with an outline
const DG=['01110100011001110101110011000101110','00100011000010000100001000010001110','01110100010000100010001000100011111','11111000100010000010000011000101110','00010001100101010010111110001000010','11111100001111000001000011000101110','00110010001000011110100011000101110','11111000010001000100010000100001000','01110100011000101110100011000101110','01110100011000101111000010001001100'];
const gd=new Uint8Array(70*9*4);DG.forEach((b,n)=>{const on=(x,y)=>x>=0&&y>=0&&x<5&&y<7&&b[y*5+x]==='1';for(let y=0;y<9;y++)for(let x=0;x<7;x++){const i=(y*70+n*7+x)*4;if(on(x-1,y-1))gd[i]=255;else for(let a=-1;a<2;a++)for(let c=-1;c<2;c++)if(on(x-1+a,y-1+c))gd[i+1]=255}});
const glyph=tex(70,9,...U8,gl.NEAREST,gd);
// palette lookup
let lutOn=0;const lutX={},palX={},lutV={},VIOL=[0x3d1a78,0x6a34bd,0x9558f2,0xc096ff,0xe4d2ff],MOON=[0x4a80f4,0x86b6ff,0xcfe4ff];let vio=0;const lutOf=pal=>{const lut=tex(1024,32,...U8,gl.NEAREST),P=pal.map(h=>[h>>16,h>>8&255,h&255]),d=new Uint8Array(1024*32*4);for(let b=0;b<32;b++)for(let g=0;g<32;g++)for(let r=0;r<32;r++){const R=r*255/31,G=g*255/31,B=b*255/31;let m=1e9,q=P[0];for(const p of P){const x=R-p[0],y=G-p[1],z=B-p[2],k=x*x*.9+y*y*1.6+z*z*.7;if(k<m){m=k;q=p}}const i=(g*1024+b*32+r)*4;d[i]=q[0];d[i+1]=q[1];d[i+2]=q[2];d[i+3]=255}gl.bindTexture(gl.TEXTURE_2D,lut);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1024,32,0,gl.RGBA,gl.UNSIGNED_BYTE,d);return lut},lut=typeof PAL!=='undefined'?(lutOn=1,lutOf(PAL)):tex(1,1,...U8,gl.NEAREST);
const NI=4000,mk=n=>{const d=new Float32Array(n*16),b=gl.createBuffer(),va=gl.createVertexArray();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d.byteLength,gl.DYNAMIC_DRAW);for(let i=0;i<4;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,64,i*16);gl.vertexAttribDivisor(i,1)}return{d,b,va,n:0,max:n}};
const sb=mk(1400),sB=mk(1800),sR=mk(1200),sC=mk(1400),sD=mk(900),sE=mk(1500),sG=mk(900),fb_=mk(NI),db=mk(400),gb=mk(420),empty=gl.createVertexArray();
const put=(B,a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p)=>{if(B.n>=B.max)return;const D=B.d;let q=B.n++*16;D[q++]=a;D[q++]=b;D[q++]=c;D[q++]=d;D[q++]=e;D[q++]=f;D[q++]=g;D[q++]=h;D[q++]=i;D[q++]=j;D[q++]=k;D[q++]=l;D[q++]=m;D[q++]=n;D[q++]=o;D[q]=p};
const up=B=>{gl.bindVertexArray(B.va);gl.bindBuffer(gl.ARRAY_BUFFER,B.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,B.d,0,B.n*16)},draw=B=>{if(B.n){gl.bindVertexArray(B.va);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,B.n)}},full=()=>{gl.bindVertexArray(empty);gl.drawArrays(gl.TRIANGLES,0,3)};
const bind=(u,i,t)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(u,i)};
let T={},vw=0,vh=0,scale=3,W=0,H=0,R=null,DPR=1;
let BASE='';
// base: how many art pixels the short side of the screen shows. step: a monitor keeps whole or half steps of size, a phone's pixels are too fine for that to matter.
// far: how much further than that the player likes to stand. On a monitor it is measured from the step really taken, and falls back to quarter steps, so that no two choices ever look the same
const fit=(s,q)=>Math.max(1,Math.round(s/q)*q);
function size(lw,lh,base,step=0,far=1){
 const dpr=Math.min(devicePixelRatio||1,2.5),w=Math.max(1,Math.round(lw*dpr)),h=Math.max(1,Math.round(lh*dpr));if(w===W&&h===H&&base+'x'+far===BASE)return;BASE=base+'x'+far;if(w!==W||h!==H){W=cv.width=w;H=cv.height=h}DPR=dpr;
 const m=Math.min(w,h);if(step){scale=fit(m/base,step);if(far!==1){const t=scale/far,u=fit(t,step);scale=u!==scale&&Math.abs(Math.log(u/t))<.08?u:fit(t,step/2)}}else{const s=m/base/far,r=Math.round(s);scale=Math.max(1,Math.abs(r-s)<s*.04?r:s)}scale=Math.max(scale,w/PW/1.5,h/PH/1.5);vw=Math.ceil(w/scale)+2;vh=Math.ceil(h/scale)+2;
 if(R)for(const x of R.t)gl.deleteTexture(x);if(R)for(const x of R.f)gl.deleteFramebuffer(x);const N=gl.NEAREST,Li=gl.LINEAR;
 const A=tex(vw,vh,...U8,N),Nn=tex(vw,vh,...U8,N),S=tex(vw,vh,...U8,N),L=tex(vw,vh,...F,Li);const fg=fbo(A,Nn);const rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,vw,vh);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);
 const Cc=tex(vw,vh,...U8,Li);const fs=fbo(S),fl=fbo(L),fc=fbo(Cc),b=[];for(let i=1;i<=4;i++){const x=Math.max(2,vw>>i),y=Math.max(2,vh>>i),t=tex(x,y,...F,Li),t2=tex(x,y,...F,Li);b.push({x,y,t,f:fbo(t),t2,f2:fbo(t2)})}
 R={A,Nn,S,L,Cc,fg,fs,fl,fc,b,t:[A,Nn,S,L,Cc,...b.flatMap(o=>[o.t,o.t2])],f:[fg,fs,fl,fc,...b.flatMap(o=>[o.f,o.f2])]}}
const PIXN={spr:'pix',sprB:'pixB',sprC:'pixC',sprD:'pixD',sprE:'pixE',sprG:'pixG'},load=(k,src)=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>{if(PIXN[k]){const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);api[PIXN[k]]=x.getImageData(0,0,c.width,c.height);c.width=c.height=0}gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);T[k]=tex(1,1,...U8,gl.NEAREST);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);ok()};i.onerror=no;i.src=src});
// the valley comes as a second sheet with its own ground and colours. Its frames are marked b, and are drawn in a turn of their own: depth sorts the two
// So do the people of the execution ground, as a third (marked 2)
const extra=(k,o)=>Promise.all([load('spr'+k,o.spr),load('nrm'+k,o.nrm),load('gnd'+k,o.gnd),load('gnn'+k,o.gnn)]).then(()=>{palX[k]=o.pal;lutX[k]=lutOf(o.pal)}),sheetB=o=>extra('B',o),sheetC=o=>extra('C',o),sheetD=o=>Promise.all([load('sprD',o.spr),load('nrmD',o.nrm)]).then(()=>{lutX.D=1}),
 // those whom 암행어사 calls (marked 5), pictures only, like the shaman's (3)
 sheetG=o=>Promise.all([load('sprG',o.spr),load('nrmG',o.nrm)]).then(()=>{lutX.G=1}),
 // the palace (marked 4) has two floors, the yard and the throne room (F), and one set of colours for both
 sheetE=o=>Promise.all([load('gndF',o.gnd2),load('gnnF',o.gnn2)]).then(()=>extra('E',o)),
 // the palettes have no violet of their own; with the shaman five are added to each
 vlut=k=>lutV[vio+k]=lutV[vio+k]||lutOf([...(k?palX[k]:PAL),...(vio>1?MOON:VIOL)]);
const lp=new Float32Array(MAXL*4),lc=new Float32Array(MAXL*4);let ln=0;
function light(x,y,z,r,cr,cg,cb){if(ln>=MAXL)return;lp.set([x*PQ,y*PQ,z*PQ,r*PQ],ln*4);lc.set([cr,cg,cb,1],ln*4);ln++}
const KX=['','B','C','E','F'],KL=['','B','C','E','E'];const vready=()=>{if(!vio||!lutOn)return;gl.activeTexture(gl.TEXTURE0);for(const k of KL)if(!lutV[vio+k]&&(!k||palX[k]))vlut(k)};
function render(s){vready();const X=s.cx*PQ,Y=s.cy*PQ,cx=Math.floor(X),cy=Math.floor(Y);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);
 up(sb);up(sB);up(sR);up(sC);up(sD);up(sE);up(sG);up(fb_);up(db);up(gb);
 const view=u=>{gl.uniform2f(u.cam,cx-1,cy-1);gl.uniform2f(u.view,vw,vh)};
 if(db.n){gl.bindFramebuffer(gl.FRAMEBUFFER,decF);gl.viewport(0,0,pw,ph);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(Pf.p);gl.uniform2f(Pf.u.cam,0,0);gl.uniform2f(Pf.u.view,pw,ph);gl.uniform1f(Pf.u.flip,-1);gl.uniform1f(Pf.u.time,s.t);bind(Pf.u.glyph,0,glyph);bind(Pf.u.mask,1,T.gnn);draw(db);gl.disable(gl.BLEND)}
 gl.viewport(0,0,vw,vh);
 gl.bindFramebuffer(gl.FRAMEBUFFER,R.fs);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(Ps.p);view(Ps.u);bind(Ps.u.spr,0,T.spr);bind(Ps.u.nrm,1,T.nrm);gl.uniform2f(Ps.u.shear,.62,.30);gl.uniform1f(Ps.u.shad,1);draw(sb);if(sB.n&&T.sprB){bind(Ps.u.spr,0,T.sprB);bind(Ps.u.nrm,1,T.nrmB);draw(sB)}if(sC.n&&T.sprC){bind(Ps.u.spr,0,T.sprC);bind(Ps.u.nrm,1,T.nrmC);draw(sC)}if(sD.n&&T.sprD){bind(Ps.u.spr,0,T.sprD);bind(Ps.u.nrm,1,T.nrmD);draw(sD)}if(sE.n&&T.sprE){bind(Ps.u.spr,0,T.sprE);bind(Ps.u.nrm,1,T.nrmE);draw(sE)}if(sG.n&&T.sprG){bind(Ps.u.spr,0,T.sprG);bind(Ps.u.nrm,1,T.nrmG);draw(sG)}
 gl.bindFramebuffer(gl.FRAMEBUFFER,R.fg);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearDepth(1);gl.clear(gl.DEPTH_BUFFER_BIT);
 const G_=sc_===2?Pt:Pg;gl.useProgram(G_.p);view(G_.u);const vb=sc_===2&&look.b&&T['gnd'+KX[look.b]];bind(G_.u.g,0,vb||[T.gnd,T.gnd2,T.gnd3][sc_]);bind(G_.u.gn,1,vb?T['gnn'+KX[look.b]]:[T.gnn,T.gnn2,T.gnn3][sc_]);bind(G_.u.dec,2,dec);if(sc_===2){bind(G_.u.map,3,map);gl.uniform2f(G_.u.msz,...msz);gl.uniform3f(G_.u.tint,...look.tint);gl.uniform1f(G_.u.water,look.water?1:0);gl.uniform1f(G_.u.time,look.still||s.t%900)}full();
 gl.useProgram(Ps.p);bind(Ps.u.spr,0,T.spr);bind(Ps.u.nrm,1,T.nrm);gl.uniform1f(Ps.u.shad,0);draw(sb);if(sB.n+sR.n&&T.sprB){bind(Ps.u.spr,0,T.sprB);bind(Ps.u.nrm,1,T.nrmB);draw(sB);draw(sR)}if(sC.n&&T.sprC){bind(Ps.u.spr,0,T.sprC);bind(Ps.u.nrm,1,T.nrmC);draw(sC)}if(sD.n&&T.sprD){bind(Ps.u.spr,0,T.sprD);bind(Ps.u.nrm,1,T.nrmD);draw(sD)}if(sE.n&&T.sprE){bind(Ps.u.spr,0,T.sprE);bind(Ps.u.nrm,1,T.nrmE);draw(sE)}if(sG.n&&T.sprG){bind(Ps.u.spr,0,T.sprG);bind(Ps.u.nrm,1,T.nrmG);draw(sG)}gl.disable(gl.DEPTH_TEST);
 gl.bindFramebuffer(gl.FRAMEBUFFER,R.fl);gl.useProgram(Pl.p);view(Pl.u);bind(Pl.u.A,0,R.A);bind(Pl.u.N,1,R.Nn);bind(Pl.u.S,2,R.S);gl.uniform4fv(Pl.u.lp,lp);gl.uniform4fv(Pl.u.lc,lc);gl.uniform1i(Pl.u.ln,ln);gl.uniform1f(Pl.u.time,s.t);gl.uniform1f(Pl.u.rage,s.rage);gl.uniform3f(Pl.u.amb,...(sc_===2?look.amb:sc_?[.050,.034,.014]:[0,0,0]));gl.uniform2f(Pl.u.wd,pw,ph);full();
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(Pf.p);view(Pf.u);gl.uniform1f(Pf.u.flip,1);gl.uniform1f(Pf.u.time,s.t);bind(Pf.u.glyph,0,glyph);bind(Pf.u.mask,1,R.Nn);draw(gb);draw(fb_);gl.disable(gl.BLEND);
 gl.useProgram(Pd.p);let src=R.L,sx=vw,sy=vh;R.b.forEach((b,i)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,b.f);gl.viewport(0,0,b.x,b.y);bind(Pd.u.s,0,src);gl.uniform2f(Pd.u.px,.5/sx,.5/sy);gl.uniform1f(Pd.u.th,i?0:.7);full();src=b.t;sx=b.x;sy=b.y});
 gl.useProgram(Pu.p);for(const b of R.b){gl.bindFramebuffer(gl.FRAMEBUFFER,b.f2);gl.viewport(0,0,b.x,b.y);bind(Pu.u.s,0,b.t);gl.uniform2f(Pu.u.px,1/b.x,1/b.y);full()}
 gl.bindFramebuffer(gl.FRAMEBUFFER,R.fc);gl.viewport(0,0,vw,vh);gl.useProgram(Pc.p);view(Pc.u);bind(Pc.u.s,0,R.L);bind(Pc.u.b1,1,R.b[0].t2);bind(Pc.u.b2,2,R.b[1].t2);bind(Pc.u.b3,3,R.b[2].t2);{const q=sc_===2&&look.b&&lutX[KL[look.b]]?KL[look.b]:'';bind(Pc.u.lut,4,vio&&lutOn?vlut(q):q?lutX[q]:lut)}gl.uniform1f(Pc.u.hurt,s.hurt);gl.uniform1f(Pc.u.rage,s.rage);gl.uniform1f(Pc.u.inv,s.inv);gl.uniform1f(Pc.u.useLut,lutOn);full();
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.useProgram(Pp.p);bind(Pp.u.s,0,R.Cc);gl.uniform2f(Pp.u.res,W,H);gl.uniform2f(Pp.u.view,vw,vh);{const q=Number.isInteger(scale)?v=>Math.round(v*scale)/scale:v=>v;gl.uniform2f(Pp.u.frac,q(X-cx),q(Y-cy))}gl.uniform2f(Pp.u.ctr,s.fx,1-s.fy);gl.uniform1f(Pp.u.scale,scale);gl.uniform1f(Pp.u.punch,s.punch);gl.uniform1f(Pp.u.ang,s.ang);gl.uniform1f(Pp.u.ca,s.ca);gl.uniform1f(Pp.u.lines,s.lines);gl.uniform1f(Pp.u.time,s.t%60);full();
 sb.n=sB.n=sR.n=sC.n=sD.n=sE.n=sG.n=fb_.n=db.n=gb.n=0;ln=0}
const Pz=prog(FULL,'uniform float a;out vec4 o;void main(){o=vec4(0,0,0,a);}');
function fade(a){gl.bindFramebuffer(gl.FRAMEBUFFER,decF);gl.viewport(0,0,pw,ph);gl.enable(gl.BLEND);gl.blendFunc(gl.ZERO,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(Pz.p);gl.uniform1f(Pz.u.a,a);full();gl.disable(gl.BLEND)}
let sc_=0;const scene=n=>sc_=n;
function clearDecals(){gl.bindFramebuffer(gl.FRAMEBUFFER,decF);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)}
// replace some rows of the sprite sheet: colours and shapes
function patch(y,h,col,nor){gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);for(const[t,d]of[[T.spr,col],[T.nrm,nor]]){gl.bindTexture(gl.TEXTURE_2D,t);gl.texSubImage2D(gl.TEXTURE_2D,0,0,y,api.pix.width,h,gl.RGBA,gl.UNSIGNED_BYTE,d instanceof Uint8Array?d:new Uint8Array(d.buffer,d.byteOffset,d.length))}}
const dot=(k,v)=>k===0?Math.max(1,Math.round(v*2*PQ)):v*PQ;
const SBUF=[sb,sB,sC,sD,sE,sG],PXN=['pix','pixB','pixC','pixD','pixE','pixG'];
const api={PQ,cv,gl,load,sheetB,sheetC,sheetD,sheetE,sheetG,set vio(v){vio=v},get hasD(){return!!lutX.D},get hasG(){return!!lutX.G},get hasB(){return!!lutX.B},get hasC(){return!!lutX.C},get hasE(){return!!lutX.E},pixOf:f=>api[PXN[f.b|0]],size,render,light,clearDecals,fade,scene,world,patch,get vw(){return(vw-2)/PQ},get vh(){return(vh-2)/PQ},get k(){return DPR/scale/PQ},
 spr:(f,x,y,z=0,rot=0,flash=0,dis=0,ca=0,cd=999,sc=1,tint=0)=>put(SBUF[f.b|0],x*PQ,y*PQ,Math.round(z*PQ),rot,f[0],f[1],f[2],f[3],f[4],f[5],flash,dis,ca,cd,sc,tint),
 // a clump of grass; when the device cannot keep up (thin) it casts no shadow
 // all that belongs to the place being shown. Another can stand in for a moment (null: an empty one), and the first comes back as it was, stains and all
 get place(){return{pw,ph,dec,decF,map,msz,look,sc_,vw,vh,scale,R,BASE}},set place(v){({pw,ph,dec,decF,map,msz,look,sc_,vw,vh,scale,R,BASE}=v||{pw:0,ph:0,dec:null,decF:null,map:null,msz:[1,1],look,sc_:0,vw:0,vh:0,scale:3,R:null,BASE:''})},
 forget:v=>{for(const t of[v.dec,v.map,...(v.R?v.R.t:[])])gl.deleteTexture(t);for(const f of[v.decF,...(v.R?v.R.f:[])])gl.deleteFramebuffer(f)},
 thin:0,reed:(f,x,y,rot,tint)=>put(f.b>1?sC:api.thin?sR:sB,x*PQ,y*PQ,0,rot,f[0],f[1],f[2],f[3],f[4],f[5],0,0,0,999,1,tint),
 fx:(k,x,y,rot,sx,sy,t,sd,r,g,b,a,p0=0,p1=0,p2=0,p3=0)=>put(fb_,x*PQ,y*PQ,rot,k,dot(k,sx),dot(k,sy),t,sd,r,g,b,a,p0,p1,p2,p3),
 gfx:(k,x,y,rot,sx,sy,t,sd,r,g,b,a,p0=0,p1=0,p2=0,p3=0)=>put(gb,x*PQ,y*PQ,rot,k,dot(k,sx),dot(k,sy),t,sd,r,g,b,a,p0,p1,p2,p3),
 num:(x,y,v,s,r,g,b,a)=>{let X=Math.round(x*PQ-v.length*3*s);const Y=Math.round(y*PQ);for(let i=0;i<v.length;i++){put(fb_,X,Y,0,8,7*s,9*s,0,0,r,g,b,a,+v[i],0,0,0);X+=6*s}},
 decal:(x,y,s,sd,r,g,b,a)=>put(db,x*PQ,y*PQ,0,9,Math.max(1.5,s*PQ),Math.max(1,s*.62*PQ),0,sd,r,g,b,a,0,0,0,0)};
return api;
})();
