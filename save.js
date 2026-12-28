// Keeping progress. The browser's own storage can be emptied by the app, so the real copy lives in the player's account (one private document);
// the browser keeps a second copy for when there is no connection. For a store version only this file has to change.
let saveT=0,beforeStore=null; // time of the last change; 0 means nothing worth keeping yet
const LOCAL='mang-save',readLocal=()=>{try{return JSON.parse(localStorage.getItem(LOCAL)||'null')}catch(e){return null}},writeLocal=()=>{try{localStorage.setItem(LOCAL,JSON.stringify({...SAVE,t:saveT}))}catch(e){}};
const hasProgress=d=>!!d&&(d.runs>0||d.coin>0||(d.bag||[]).length>0||!!d.now);
const newId=()=>Math.random().toString(36).slice(2,10); // every game begun has a name of its own, so that two different ones are never mixed ('' for those begun before 0.19)
// take a whole saved record, from either place
function adopt(d,t){for(const k in SAVE)delete SAVE[k];Object.assign(SAVE,BLANK(),JSON.parse(JSON.stringify(d||{})));delete SAVE.t;saveT=t||0;
 // runs by hero were not counted before v0.20: the last thirty tell
 if(!Object.keys(SAVE.rn).length&&SAVE.runs){const h=SAVE.hist.filter(x=>x&&x.h==='hunt').length;SAVE.rn={mang:Math.max(0,SAVE.runs-h),hunt:h}}
 if(!d||!d.eq)SAVE.rid=newId();if(!KIT[SAVE.hero])SAVE.hero='mang';SKO=KIT[SAVE.hero];SAVE.cats=[...new Set(SAVE.cats.filter(c=>CATS[c])),'t','tw'].filter((c,i,L)=>L.indexOf(c)===i).slice(0,2);if(!BIRD[SAVE.bd])SAVE.bd='mag';if(!hasBst(SAVE.nb))SAVE.nb='';if(!Object.values(BST).some(x=>x.nk===SAVE.hb))SAVE.hb='';SAVE.mx=fitCrew(SAVE.mx);if(!Object.values(CREW).some(x=>x.nk&&x.nk===SAVE.hx))SAVE.hx='';for(const k in SAVE.nk)if(!NK[SAVE.nk[k]]||NK[SAVE.nk[k]].k!==k||!ownSoul(SAVE.nk[k]))delete SAVE.nk[k];
 const all=()=>[...allWorn(),...SAVE.bag,...SAVE.run,...SAVE.lost,...(SAVE.stock||[]).map(w=>w.o)].filter(Boolean);
 for(const o of all()){if(o.n)o.n=o.n.replace(/^금 간 /,'빛바랜 ');if(o.up>upMax(o))o.up=upMax(o)} // 'cracked' is a state of its own now, not a name
 if(!SAVE.now){SAVE.bag.push(...SAVE.run);SAVE.run=[];home_();trim()}else for(const o of SAVE.run)o.f=1;
 for(const o of all())if(o.r>1&&!o.sk)points(o,o.lv||0); // things found before gear carried skill points
 if(!SAVE.st.v){const st=SAVE.st;st.v=1;st.kill=Math.max(st.kill||0,SAVE.sum||0);st.a3=Math.max(st.a3||0,SAVE.abbot||0);const h=SAVE.hist||[];st.dead=Math.max(st.dead||0,h.filter(x=>x.e==='쓰러짐').length);if(st.a3)st.a0=st.a1=st.a2=st.a3,st.lapz=Math.max(st.lapz||0,1);st.got=Math.max(st.got||0,Math.max(0,SAVE.next-3));st.fine=Math.max(st.fine||0,[...Object.values(SAVE.eq),...SAVE.bag].filter(o=>o&&o.r===2).length);if(SAVE.ate)st.m_guk=1} // figures from before deeds were counted
 if(!SAVE.seen){SAVE.seen=1;if(SAVE.hero==='mang')SAVE.eq=starter('mang')}}
// An older record of the same game is taken back. What the smith has cracked, broken or melted since then stays so: otherwise nothing could ever break.
// was: {rid,next,brk} of the record that was in use. Returns how many things did not come back.
function rejoin(was){if(was.rid!==SAVE.rid)return 0;SAVE.next=Math.max(SAVE.next,was.next);for(const k in was.brk){const a=SAVE.brk[k],b=was.brk[k];if(!a||b[1]>=a[1])SAVE.brk[k]=b}
 const mark=o=>o&&SAVE.brk[o.id]?SAVE.brk[o.id][0]:0;let n=0;const good=o=>{const m=mark(o);if(m===1)o.ck=1;if(m===3)delete o.ck;if(m===2)n++;return m!==2};
 for(const k of['bag','run','lost'])SAVE[k]=SAVE[k].filter(good);if(SAVE.stock)SAVE.stock=SAVE.stock.filter(w=>good(w.o));
 for(const h of[SAVE.hero,...Object.keys(SAVE.alt)]){const e=h===SAVE.hero?SAVE.eq:SAVE.alt[h];for(const s in e)if(e[s]&&!good(e[s]))delete e[s];if(!e[WS[h]])e[WS[h]]=starter(h)[WS[h]]}return n}
const store=()=>{if(beforeStore)beforeStore();saveT=Math.max(Date.now(),saveT+1);writeLocal();SYNC.mark();DEEDS.soon()};
const SYNC=(()=>{
 // st: wait (looking for the account), ok, busy, bad (will try again), none (only this device)
 const me={st:window.claude&&claude.use?'wait':'none',at:0,found:null,opt:()=>({}),change(){},ready:null,mark,flush,check,choose,past,swap};
 let ref=null,box=null,dirty=false,busy=false,tm=0,last=0,base=0;
 const set=s=>{me.st=s;me.change()},body=()=>JSON.parse(JSON.stringify({v:1,t:saveT,save:SAVE,opt:me.opt()})),wait=ms=>new Promise(r=>setTimeout(r,ms)),limit=(p,ms)=>Promise.race([p,wait(ms).then(()=>{throw new Error('timeout')})]);
 const plan=ms=>{if(!tm)tm=setTimeout(()=>{tm=0;push()},ms)};
 // the device keeps the very same letters: both copies carry one time, so they must not differ by a coin
 async function push(){if(!ref||busy||!dirty||me.found)return;busy=true;dirty=false;last=Date.now();const b=body();writeLocal();try{await limit(ref.set(b),15000);me.at=Date.now();same(b.t);set('ok')}catch(e){dirty=true;set('bad')}busy=false;if(dirty)plan(me.st==='bad'?8000:1500)}
 // changes are gathered: at most one write every few seconds, and at once when the page is put away
 function mark(){dirty=true;if(ref)plan(Math.max(1200,5000-(Date.now()-last)))}
 function flush(){if(dirty){clearTimeout(tm);tm=0;push()}}
 // an answer from a cache does not prove that nothing is saved, so ask until the account itself has answered
 async function read(tries,doc=ref0){for(let i=0;i<tries;i++){try{const s=await limit(doc.get(),10000);if(!s.metadata||!s.metadata.fromCache)return s.exists?JSON.parse(JSON.stringify(s.data())):null}catch(e){}await wait(1500*(i+1))}throw new Error('no answer')}
 let ref0=null;
 // which change of this device the account is known to hold: if it is the last one, nothing here can be lost by taking a newer record
 const OK='mang-ok',same=t=>{try{localStorage.setItem(OK,t)}catch(e){}},safe=()=>{try{return+localStorage.getItem(OK)===saveT}catch(e){return false}};
 // ---- older records: p0 to p2, one for each day played, and 'spare', the one before the last big change. In the account; without one, in the browser.
 const lost=()=>!box&&me.st!=='none',get=k=>lost()?Promise.reject(Error('no account')):box?read(2,box(k)):Promise.resolve().then(()=>JSON.parse(localStorage.getItem('mang-'+k)||'null')),put=async(k,v)=>{if(lost())throw Error('no account');v=JSON.parse(JSON.stringify(v));if(box)await limit(box(k).set(v),15000);else localStorage.setItem('mang-'+k,JSON.stringify(v))};
 const dayOf=t=>{const d=new Date(t);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`},DAYS=['p0','p1','p2'];
 let today='',swapping=false;
 // d: a record as it was found, before this version has touched it. The first one seen each day is kept, in place of the oldest.
 async function daily(d){const day=dayOf(Date.now());if(today===day||!d||!d.t||!hasProgress(d.save))return;today=day;try{const L=await Promise.all(DAYS.map(k=>get(k)));if(L.some(x=>x&&(x.day===day||x.t===d.t)))return;let i=L.findIndex(x=>!x);if(i<0)i=L.reduce((a,x,j)=>x.day<L[a].day?j:a,0);await put(DAYS[i],{v:1,day,t:d.t,save:d.save})}catch(e){today=''}}
 // newest first; throws if the account does not answer
 async function past(){const[s,...L]=await Promise.all(['spare',...DAYS].map(k=>get(k)));return{days:L.filter(x=>x&&x.save).sort((a,b)=>b.t-a.t),spare:s&&s.save&&hasProgress(s.save)?s:null}}
 // Take another record in place of this one (d.save), or begin again (null). This one is put aside first; if that fails, nothing is changed.
 async function swap(d,why){if(swapping||me.found)return null;swapping=true;try{for(let t=-1;hasProgress(SAVE)&&t!==saveT;){t=saveT;await put('spare',{...body(),why,at:Date.now()})}}catch(e){return null}finally{swapping=false}
  const was={rid:SAVE.rid,next:SAVE.next,brk:SAVE.brk};adopt(d&&d.save,saveT);let gone=0;if(d)gone=rejoin(was);else SAVE.re=Date.now();store();flush();return{gone}}
 function link(t){ref=ref0;if(saveT>0&&(saveT===1||saveT<=t))saveT=Math.max(Date.now(),t+1);if(saveT>0){dirty=true;push()}else set('ok')}
 // d: what the account holds. An empty device takes it; an untouched device takes whichever is newer; anything unclear is the player's choice.
 function weigh(d){const t=d&&d.t||0,began=s=>hasProgress(s)||!!(s&&s.re),theirs=!!d&&began(d.save),mine=began(SAVE),still=saveT===base;
  daily(d); // a game begun again on purpose (re) counts as one, or another device would bring the old one back
  if(!theirs)return d&&d.save&&!mine&&still?take(d):link(t); // not played yet, but settings and choices are worth keeping
  if(!mine)return take(d);
  if(still&&base>1){if(t<base)return link(t);if(t===base){ref=ref0;me.at=t;same(t);return set('ok')}if(!safe())put('spare',{...body(),why:'other'}).catch(()=>{});return take(d)}
  if(base>1&&t<=base)return link(t);
  me.found=d;me.change()}
 function take(d){adopt(d.save,d.t);writeLocal();me.took=d.opt||{};me.at=d.t;same(d.t);ref=ref0;dirty=false;set('ok')}
 // the one not chosen is kept aside in the account
 function choose(cloud){const d=me.found;me.found=null;put('spare',{...(cloud?body():d),why:'pick'}).catch(()=>{});cloud?take(d):link(d.t)}
 // back from another device: pick up what was played there
 async function check(){if(!ref||dirty||busy)return;try{const was=saveT,d=await read(1);daily(d);if(d&&d.t>saveT&&saveT===was&&!dirty){adopt(d.save,d.t);writeLocal();same(d.t);me.at=d.t;me.moved=true;me.change()}}catch(e){}}
 me.start=d=>{base=saveT;const none=()=>{set('none');daily(d&&{t:base,save:d})};if(me.st==='none'){none();return me.ready=Promise.resolve()}return me.ready=(async()=>{try{const db=await claude.use('db'),user=db&&await claude.use('user'),id=user&&await user.id();if(!id)return none();ref0=db.doc(`data/users/${id}/save`);box=k=>db.doc(`data/users/${id}/${k}`)}catch(e){return none()}
  for(let n=0;;n++){let d;try{d=await read(4)}catch(e){set('bad');await wait(10000);continue}return weigh(d)}})()};
 return me})();
// ---- a record as text, to keep in a note or carry to another account: MANG1.<packed>.<check>, or MANG0 where the browser cannot pack
const CODE=(()=>{
 const sum=s=>{let h=0x811c9dc5;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return(h>>>0).toString(36).padStart(7,'0')};
 const pack=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},unpack=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
 const pipe=async(u,S)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(S)).arrayBuffer());
 async function make(){const j=new TextEncoder().encode(JSON.stringify({t:saveT,save:SAVE}));let k='0',u=j;try{u=await pipe(j,new CompressionStream('deflate-raw'));k='1'}catch(e){}const b=pack(u);return`MANG${k}.${b}.${sum(k+b)}`}
 // only what the game knows: a thing it cannot draw or wear would stop it later
 const thing=o=>!!o&&typeof o==='object'&&Number.isFinite(o.id)&&!!SLOT[o.s]&&[0,1,2,3].includes(o.r)&&typeof o.n==='string'&&Number.isFinite(o.i)&&!!o.st&&typeof o.st==='object'&&Object.keys(o.st).every(k=>STAT[k]&&Number.isFinite(o.st[k]))&&(o.r===3?!!UNIQ[o.u]:!o.u);
 const dress=e=>{for(const s in e)if(!thing(e[s])||e[s].s!==s)delete e[s];return e};
 function fit(s){if(!s||typeof s!=='object'||!KIT[s.hero]||!s.eq||typeof s.eq!=='object'||!Array.isArray(s.bag)||!Number.isFinite(s.coin)||!Number.isFinite(s.next))return null;
  const b=BLANK();for(const k in b)if(s[k]===undefined||b[k]!==null&&(typeof s[k]!==typeof b[k]||Array.isArray(s[k])!==Array.isArray(b[k])))s[k]=k==='rid'?'':b[k];
  s.coin=Math.max(0,Math.floor(s.coin));dress(s.eq);for(const h in s.alt)if(KIT[h]&&h!==s.hero)dress(s.alt[h]);else delete s.alt[h];for(const k of['bag','run','lost'])s[k]=s[k].filter(thing);if(!MEALS[s.meal])s.meal=null;if(s.eng&&!(Number.isFinite(s.eng.id)&&KIT.mang[s.eng.k]&&(s.eng.v===1||s.eng.v===2)))s.eng=null;if(s.now&&!(Number.isInteger(s.now.f)&&s.now.f>=0&&s.now.f<4))s.now=null;s.hist=s.hist.filter(x=>x&&(!x.h||KIT[x.h])&&Number.isFinite(x.t));s.stock=Array.isArray(s.stock)?s.stock.filter(w=>w&&thing(w.o)):null;return s}
 // returns {t,save}, or {bad: none | cut | old | odd}
 async function read(text){const m=/MANG([01])\.([\w-]*)(?:\.([0-9a-z]{7}))?/.exec(String(text).replace(/[\s\u200b-\u200d\ufeff]+/g,''));if(!m)return{bad:'none'};if(!m[3]||sum(m[1]+m[2])!==m[3])return{bad:'cut'};
  let u;try{u=unpack(m[2])}catch(e){return{bad:'cut'}}if(m[1]==='1'){if(!window.DecompressionStream)return{bad:'old'};try{u=await pipe(u,new DecompressionStream('deflate-raw'))}catch(e){return{bad:window.CompressionStream?'cut':'old'}}}
  try{const d=JSON.parse(new TextDecoder().decode(u)),s=fit(d.save);return s?{t:+d.t||0,save:s}:{bad:'odd'}}catch(e){return{bad:'odd'}}}
 return{make,read}})();
{const d=readLocal(),ok=d&&d.eq;adopt(ok?d:null,ok?d.t||(hasProgress(d)?1:0):0);SYNC.start(ok?d:null)}
