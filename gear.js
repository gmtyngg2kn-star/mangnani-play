// Gear, loot and saved progress. Numbers here are first guesses for the prototype.
// One weapon slot for each hero, and four that everyone shares. slots() are those of the hero being played.
const SLOT={sw:'칼',bw:'활',bl:'무구',md:'방망이',ht:'갓',cl:'옷',nr:'노리개',ch:'부적'};
// There are no character levels. Gear makes the skills stronger instead: each point adds a little, and 3 and 6 points add something new.
const KIT={mang:{
 atk:{n:'베기',d:.12,a:'+1마다 피해 12%',m:['3번째 베기가 더 넓게 휩쓴다','베는 속도가 20% 빨라진다']},
 dash:{n:'목치기',d:.15,a:'+1마다 피해 15%',m:['이어서 2번 쓸 수 있다','지나간 길을 그림자가 한 번 더 벤다']},
 spin:{n:'칼춤',d:.15,a:'+1마다 피해 15%',m:['0.7초 더 돈다','도는 동안 받는 피해가 40% 대신 70% 준다']},
 pull:{n:'원혼 부르기',d:.30,a:'+1마다 피해 30%, 범위 5%',m:['덩치 큰 요괴도 1.2초 굳는다','끝날 때 원혼이 크게 터진다']},
 roll:{n:'구르기',d:0,a:'+1마다 대기 시간 6% 감소',m:['구른 뒤 2초 동안 피해가 30% 늘어난다','구르며 지나간 요괴를 벤다']},
 rage:{n:'살풀이',d:0,a:'+1마다 0.6초 더 길게',m:['쓰는 순간 체력을 절반 채운다','살풀이 중에 요괴를 벨 때마다 0.1초씩 길어진다. 최대 5초']},
 soul:{n:'깨어나는 원혼',d:.15,a:'+1마다 원혼의 피해 15%',m:['원혼 하나가 늘 깨어 있다','원혼이 더 넓게 벤다']}},
 // the same seven places, so gear found by one hero is worth something to the other
 hunt:{
 atk:{n:'속사',d:.12,a:'+1마다 피해 12%',m:['3번째에 화살 5개를 한꺼번에 쏜다','쏘는 속도가 20% 빨라진다']},
 dash:{n:'범 부르기',d:.15,a:'+1마다 피해 15%',m:['이어서 2번 쓸 수 있다','덮친 범이 옆의 떼로 한 번 더 뛴다']},
 spin:{n:'덫 놓기',d:.15,a:'+1마다 피해 15%',m:['덫을 7개 던진다','덫에 걸린 요괴가 죽으면 덫이 다시 벌어진다. 3번까지']},
 pull:{n:'몰이',d:.30,a:'+1마다 피해 30%, 범위 5%',m:['덩치 큰 요괴도 1.2초 굳는다','끝날 때 범들이 한꺼번에 할퀸다']},
 roll:{n:'뒤로 뛰기',d:0,a:'+1마다 대기 시간 6% 감소',m:['뛴 뒤 2초 동안 피해가 30% 늘어난다','뛰면서 뿌리는 화살이 9개로 는다']},
 rage:{n:'산군',d:.06,a:'+1마다 0.6초 더 길게, 범 떼의 피해 6%',m:['쓰는 순간 체력을 절반 채운다','산군 중에 요괴를 잡을 때마다 0.1초씩 길어진다. 최대 5초']},
 soul:{n:'범의 혼',d:.15,a:'+1마다 데리고 다니는 범의 피해 15%',m:['범이 30% 더 자주 덤빈다','범이 한 번에 더 넓게 할퀸다']}},
 sham:{
 atk:{n:'부적 날리기',d:.12,a:'+1마다 피해 12%',m:['3번째에 부적 5장을 한꺼번에 날린다','날리는 속도가 20% 빨라진다']},
 dash:{n:'살 날리기',d:.15,a:'+1마다 피해 15%',m:['귀신 5마리를 한꺼번에 보낸다','터진 자리에 넋이 하나 남는다']},
 spin:{n:'방울 소리',d:.15,a:'+1마다 피해 15%, 들은 요괴가 더 다치는 정도 3%',m:['느려지고 더 다치는 시간이 5초에서 8초로 는다','들은 요괴가 죽으면 그 자리에서 귀신으로 일어난다. 한 번에 4마리까지']},
 pull:{n:'넋 붙잡기',d:.15,a:'+1마다 피해 15%, 범위 5%, 귀신이 1초 더 머문다',m:['덩치 큰 요괴도 1.2초 굳는다','일어나는 귀신마다 터지며 둘레를 친다']},
 roll:{n:'작두 타기',d:0,a:'+1마다 대기 시간 6% 감소',m:['내려선 뒤 2초 동안 피해가 30% 늘어난다','뛰어오를 때도 둘레를 벤다']},
 rage:{n:'굿판',d:.06,a:'+1마다 0.6초 더 길게, 판 안에서 귀신의 피해 6%',m:['여는 순간 체력을 절반 채운다','굿판 중에 요괴가 죽을 때마다 0.1초씩 길어진다. 최대 5초']},
 soul:{n:'신내림',d:.15,a:'+1마다 귀신의 피해 15%',m:['귀신을 2마리 더 거느린다','귀신이 한 번에 둘레까지 친다']}},
 amh:{
 atk:{n:'육모방망이',d:.12,a:'+1마다 피해 12%',m:['3번째 땅 찍기가 더 넓어진다','휘두르는 속도가 20% 빨라진다']},
 dash:{n:'역마 돌진',d:.15,a:'+1마다 피해 15%',m:['이어서 2번 쓸 수 있다','내린 뒤 달리는 말이 3필로 는다']},
 spin:{n:'포박',d:.15,a:'+1마다 피해 15%, 묶인 시간 0.1초',m:['12마리까지 묶는다','풀릴 때 묶인 요괴를 한꺼번에 내동댕이친다']},
 pull:{n:'역졸 부르기',d:.15,a:'+1마다 부를 때 치는 피해 15%, 역졸이 1초 더 머문다',m:['부를 때 둘레의 요괴가 1.2초 굳는다. 덩치 큰 요괴도 굳는다','역졸이 떠날 때 저마다 크게 한 번 친다']},
 roll:{n:'잠행',d:0,a:'+1마다 대기 시간 6% 감소',m:['숨은 뒤 2초 동안 피해가 30% 늘어난다','남긴 도포가 사라질 때 터진다']},
 rage:{n:'출두야',d:.06,a:'+1마다 0.6초 더 길게, 달려오는 기마의 피해 6%',m:['외치는 순간 체력을 절반 채운다','출두 중에 요괴를 잡을 때마다 0.1초씩 길어진다. 최대 5초']},
 soul:{n:'마패',d:.15,a:'+1마다 역졸의 피해 15%',m:['요괴 여섯 대신 다섯마다 말이 한 필 돌아온다','마패에 말이 한 필 더 새겨진다. 여섯 필까지 부린다']}}};
// 망나니 calls nobody to fight for him, so what he has more of is in his own hands. The words here and the numbers in game.js (deeper, spring, drink) go together
const WAYS_M={atk:[['깊어지는 상처','같은 큰 적을 벨 때마다 5%씩 더 아프다. 10번까지 쌓이고, 4초 동안 못 베면 사라진다.'],['피 마시는 칼','3번째 베기에 맞은 요괴 한 마리마다 체력이 1% 찬다. 한 번에 6%까지.']],
 roll:[['되받아 베기','구르고 나서 0.5초 안에 베면 가까운 요괴에게 튀어나가 3번째 베기로 벤다. 그동안 다치지 않는다. 구르며 공격을 피했으면 2배로 아프다. 2배는 3초에 한 번.']]};
// ---- 역졸: whom the horses of his 마패 bring, dearest last. c: how many horses one costs. The last three are named foes he has put to rest a hundred times; of those one each
const CREW={
 yj:{n:'포졸',c:1,b:'여럿이 흩어져 가까운 요괴를 친다.'},
 rd:{n:'기마 역졸',c:2,b:'떼를 뚫고 지나갔다가, 돌아서서 또 뚫는다.'},
 hr:{n:'형리',c:3,b:'느리다. 곤장으로 땅을 내리쳐 둘레를 띄운다. 큰 적에게 1.5배로 아프다.'},
 sr:{n:'추노꾼',c:4,nk:'chuno',b:'쇠사슬을 던져 멀리 있는 요괴 셋을 끌어온다. 큰 적은 1.2초 붙들어 둔다.'},
 se:{n:'검계 두목',c:4,nk:'geomgye',b:'가장 센 적의 등 뒤에 나타나 벤다. 큰 적에게 2배로 아프다.'},
 sn:{n:'쌍검 춤꾼',c:4,nk:'geommu',b:'춤추며 떼 속을 돌아다닌다. 둘레를 쉬지 않고 베고, 날아오는 것도 쳐 낸다.'}};
const hasCrew=k=>!!CREW[k]&&(!CREW[k].nk||ownSoul(CREW[k].nk)),crewOwned=()=>Object.keys(CREW).filter(k=>CREW[k].nk&&hasCrew(k)).length,crewCost=m=>Object.keys(CREW).reduce((a,k)=>a+(m[k]||0)*CREW[k].c,0),
 // how many horses he has room for, in what he wears
 horses=(eq=SAVE.hero==='amh'?SAVE.eq:SAVE.alt.amh||{})=>5+(skills(eq).soul>=6?1:0),
 // only what the game knows, what he owns, and no more than six horses in all
 fitCrew=m=>{const o={};let n=6;for(const k of Object.keys(CREW).reverse()){let c=Math.min(CREW[k].nk?1:6,Math.max(0,Math.floor(+(m&&m[k])||0)));if(!hasCrew(k))c=0;c=Math.min(c,n/CREW[k].c|0);if(c){o[k]=c;n-=c*CREW[k].c}}return o};
// 신: late in the game one comes down on 무녀 and every skill she has becomes his. Each is the soul of a named foe she has put to rest a hundred times.
// She hosts one at a time; opening the rite in a fight changes one for the other. sk: the name and what it does under him, m: where +3 and +6 mean something else, a: likewise for each point
const GODS={
 gen:{n:'장군신',nk:'general',own:'목 잘린 장수',b:'목을 되찾은 장수가 등 뒤에 선다. 앞에 나가 언월도로 벤다. 받는 피해가 25% 줄고, 큰 적에게는 피해가 1.5배다.',c:'언월도로 앞에서 벤다. 큰 적에게 세다.',
  sk:{atk:['언월도','꾹 누르면 장군신이 등 뒤에서 언월도를 휘두른다. 앞을 넓게 두 번 베고, 3번째는 앞을 내려찍는다. 걸으면서 벨 수 있다.'],
   dash:['돌격','장군신을 앞세워 떼를 뚫고 나간다. 신장도 나란히 내달리며 벤다. 그동안 다치지 않는다.'],
   spin:['호령','크게 외쳐 둘레의 요괴를 0.9초 굳게 한다. 들은 요괴는 5초 동안 느려지고 1.4배로 다친다. 날아오던 것은 떨어진다.'],
   pull:['신장 부르기','둘레에 남은 넋 셋이 모여 신장 하나가 된다. 신장은 3명까지 거느리고, 저마다 언월도로 앞을 크게 벤다. 남는 넋은 체력을 채워 준다.'],
   roll:['작두 내려찍기','뛰어올라 피한다. 떠 있는 동안 다치지 않고, 내려서는 자리를 언월도가 크게 내려찍는다.'],
   rage:['장군거리','살기가 가득 차면 벌인다. 9초 동안 거대한 장군신이 판 한가운데에 서서 판 안을 쉬지 않고 쓸어버린다. 신장은 2명 더 거느린다. 피해가 1.8배가 되고 받는 피해가 반으로 준다.'],
   soul:['장군 내림','죽은 요괴가 넋을 남기고, 넋 셋이 신장 하나가 된다. 신장은 24초 동안 머물고 웬만해서는 쓰러지지 않는다. 사라지기 3초 전부터 깜빡인다.']},
  a:{soul:'+1마다 신장의 피해 15%',pull:'+1마다 피해 15%, 범위 5%, 신장이 1초 더 머문다',rage:'+1마다 0.6초 더 길게, 판을 쓰는 피해 6%',spin:'+1마다 피해 15%, 들은 요괴가 더 다치는 정도 3%'},
  m:{atk:['3번째 내려찍기에 땅이 갈라지며 앞으로 뻗는다','베는 속도가 20% 빨라진다'],dash:['이어서 2번 쓸 수 있다','돌격이 끝난 자리를 크게 내려찍는다'],spin:['굳는 시간이 0.9초에서 1.5초로 는다','외칠 때 신장이 저마다 크게 한 바퀴 벤다'],pull:['덩치 큰 요괴도 1.2초 굳는다','신장이 내려설 때 땅을 내려찍는다'],soul:['신장을 1명 더 거느린다','신장이 훨씬 넓게 벤다']}},
 mama:{n:'마마신',nk:'shaman',own:'작두 무당',b:'집집마다 찾아가던 붉은 손님이 싸리말을 타고 온다. 병은 옮고, 옮고, 또 옮는다. 떼가 많을수록 세다.',c:'병을 퍼뜨린다. 떼가 많을수록 세다.',
  sk:{atk:['열꽃 부적','부적이 터진 자리의 요괴가 모두 앓는다. 앓는 요괴는 4초 동안 계속 다치고, 죽으면 가까운 둘에게 병이 옮는다. 큰 적은 병이 5번까지 겹친다.'],
   dash:['손님 보내기','귀신 3마리가 떼로 뛰어들어 터지고, 그 자리에 붉은 안개가 4초 남아 병을 옮긴다. 귀신이 없으면 신칼이 날아간다.'],
   spin:['배송 방울','방울을 3번 흔든다. 앓던 요괴는 남은 병이 한꺼번에 터진다. 들은 요괴는 5초 동안 느려지고 1.4배로 다친다.'],
   pull:['앓는 귀신','둘레에 남은 넋을 귀신으로 일으켜 15초쯤 거느린다. 귀신이 때린 요괴도 앓는다. 체력이 35%도 안 남은 작은 요괴는 산 채로 넋이 된다.'],
   roll:['작두 타기','뛰어올라 피한다. 떠 있는 동안 다치지 않고, 뛰어오른 자리에 붉은 안개가 남는다. 내려서며 둘레를 벤다.'],
   rage:['배송굿','살기가 가득 차면 벌인다. 9초 동안 마마신이 판을 돌며 병을 뿌리고, 굿이 끝나면 떼를 뚫고 떠난다. 피해가 1.8배가 되고 받는 피해가 반으로 준다.'],
   soul:['손님 내림','죽은 요괴가 넋을 남긴다. 병이 옮을 때마다 앓는 요괴가 는다. 귀신은 6마리부터 거느린다.']},
  a:{soul:'+1마다 병과 귀신의 피해 15%'},m:{}}};
const hasGod=k=>!!GODS[k]&&ownSoul(GODS[k].nk),godsOwned=()=>Object.keys(GODS).filter(hasGod).length;
// the skills as they are now: the names and steps change with the god on her. g: which god, '' for none
const kitOf=(h=SAVE.hero,g=h==='sham'?SAVE.gd:'')=>{const K=KIT[h],q=h==='sham'&&GODS[g];if(!q)return K;const o={};for(const k in K)o[k]={...K[k],n:q.sk[k][0],a:q.a[k]||K[k].a,m:q.m[k]||K[k].m};return o};
// one step means something else when 작두 무당 is in the skill, for on her blades he cannot be hurt anyway
// nor is he turning himself while the clown's shadow does it for him
const mile=(K,k,i)=>k==='spin'&&i&&K===KIT.mang&&{shaman:'끝난 뒤에도 1초 동안 다치지 않는다',clown:'칼이 떠나 있는 동안 받는 피해가 절반으로 준다'}[SAVE.nk.spin]||K[k].m[i];
let SKO=KIT.mang; // the skills of whoever is being played
const WS={mang:'sw',hunt:'bw',sham:'bl',amh:'md'},isHunt=()=>SAVE.hero==='hunt',slots=(h=SAVE.hero)=>[WS[h],'ht','cl','nr','ch'];
// weapons and relics belong to one hero, and so do the cap and the robe of a shaman and of 암행어사; everything else is for anyone
const owner=o=>o.u?UNIQ[o.u].h||'mang':o.s==='sw'?'mang':o.s==='bw'?'hunt':o.s==='bl'||o.i===40||o.i===41?'sham':o.s==='md'||o.i===62||o.i===63?'amh':'',canWear=(o,h=SAVE.hero)=>!owner(o)||owner(o)===h;
// Souls: each skill can hold one soul of someone the 망나니 beheaded, and the soul changes what the skill does.
const NK={
 clown:{k:'spin',n:'광대의 넋',t:'칼 그림자가 손을 떠나 3초 동안 회오리로 요괴를 쫓아다니고, 끝에 크게 벤다. 그동안 마음대로 움직이고 벨 수 있지만, 받는 피해는 줄지 않는다.'},
 shaman:{k:'spin',n:'무당의 넋',t:'작두 위에서 도는 동안 다치지 않는다. 넓은 곳의 요괴를 빨아들이고, 끝에 훨씬 크고 세게 벤다.'},
 killer:{k:'dash',n:'자객의 넋',t:'가까운 요괴 5마리 사이를 번쩍이며 옮겨 다닌다. 옮길 때마다 자객이 나타나 곁의 요괴까지 함께 벤다.'},
 general:{k:'dash',n:'장수의 넋',t:'길게 밀고 나가며 앞의 요괴를 몰고 간다. 끝에서 장수가 내리찍고, 둘레의 떼가 발밑에 모인 채 굳는다.'},
 rebel:{k:'pull',n:'역적의 넋',t:'끌어모으는 대신 6초 동안 홀려서 요괴끼리 싸우게 한다. 홀린 요괴가 죽으면 원한이 터지며 곁으로 옮는다.'},
 thief:{k:'pull',n:'화적의 넋',t:'끌어모으는 대신 화적 3명이 뛰어내려 둘레를 치고, 6초 동안 함께 싸운다.'}};
const SKP={sw:['atk','dash','spin','rage'],bw:['atk','dash','spin','rage'],bl:['atk','dash','spin','rage'],md:['atk','dash','spin','rage'],ht:['pull','rage','soul','roll'],cl:['roll','spin','rage','atk'],nr:['dash','atk','soul','pull'],ch:['pull','soul','spin','dash','roll']},SKMAX=10;
// points one thing gives; forging it all the way adds one more
const skv=(o,k,u=o&&o.up||0)=>o&&o.sk&&o.sk[k]?o.sk[k]+(u>=5?1:0):0;
const skills=eq=>{const t={};for(const k in SKO){t[k]=0;for(const o of Object.values(eq))t[k]+=skv(o,k);t[k]=Math.min(SKMAX,t[k])}return t};
const RAR=[{n:'헌것',c:'#b9b0a2',l:[.62,.58,.5]},{n:'쓸 만한 것',c:'#8cc6ff',l:[.26,.55,1]},{n:'명품',c:'#ffd36b',l:[1,.62,.13]},{n:'신물',c:'#ff8a6a',l:[1,.18,.08]}];
const STAT={atk:['공격력','%',[4,8]],crit:['치명타 확률','%',[2,4]],hp:['최대 체력','',[8,14]],spd:['이동 속도','%',[2,4]],soul:['살기 획득','%',[6,11]],cd:['기술 대기 시간','%',[2,4],-1],leech:['10마리 처치마다 체력','',[1,2]]};
const POOL={sw:['atk','crit','leech'],bw:['atk','crit','leech'],bl:['atk','crit','leech'],md:['atk','crit','leech'],ht:['crit','cd','soul'],cl:['hp','spd','leech'],nr:['atk','soul','crit','spd'],ch:['cd','soul','hp']};
// icon number and plain names for each slot
const BASE={sw:[[0,'환도'],[1,'참수도'],[0,'왜검']],bw:[[19,'목궁'],[20,'각궁'],[21,'철궁']],bl:[[36,'방울채'],[37,'오색부채'],[38,'신칼']],md:[[59,'박달 방망이'],[60,'육모방망이'],[61,'편곤']],ht:[[3,'패랭이'],[4,'갓'],[5,'전립']],cl:[[6,'베저고리'],[7,'철릭'],[8,'무명 두루마기']],nr:[[9,'옥 노리개'],[10,'짐승 이빨'],[9,'비취 고리']],ch:[[12,'액막이 부적'],[13,'놋방울'],[12,'벼락 부적']]};
const PRE=[['녹슨','해진','낡은','빛바랜'],['손때 묻은','단단한','벼린','질긴'],['이름난','서슬 퍼런','대물림한','궁에서 나온']];
// what only a shaman puts on, and what only 암행어사 does
const HERS={sham:{ht:[40,'고깔'],cl:[41,'무복']},amh:{ht:[62,'흑립'],cl:[63,'도포']}},PREM=[['낡은','빛바랜','닳은','볼품없는'],['손때 묻은','단단한','잘 다듬은','질긴'],['이름난','묵직한','대물림한','궁에서 나온']],PRES=[['낡은','빛바랜','닳은','때 탄'],['손때 묻은','잘 간수한','단단한','질긴'],['이름난','신들린','대물림한','궁에서 나온']];
const PREB=[['낡은','빛바랜','닳은','휜'],['손때 묻은','단단한','잘 휜','질긴'],['이름난','팽팽한','대물림한','궁에서 나온']];
// s slot, i picture, t what it does, k the skill it changes, h whose it is (망나니 unless it says)
const UNIQ={
 twice:{s:'sw',i:2,n:'만인참',t:'3번째 베기가 반대로 한 번 더 휩쓴다.',p:['2번째 베기마다 휩쓴다.','휩쓸 때 검기가 앞으로 날아간다.'],k:'atk'},
 exec:{s:'ht',i:4,n:'저승사자의 갓',t:'원혼 부르기에 끌려온 요괴 중 체력이 절반도 안 남은 것은 바로 죽는다.',p:['절반 대신 60%만 남아도 죽는다.','죽은 요괴가 원혼이 되어 6초 동안 함께 싸운다.'],k:'pull'},
 decoy:{s:'cl',i:7,n:'피 묻은 철릭',t:'구르기를 시작한 자리에 분신이 남아 주변을 크게 벤다.',p:['구르기가 끝난 자리에도 분신이 남는다.','분신이 2번씩 벤다.'],k:'roll'},
 last:{s:'cl',i:8,n:'상여꾼의 베옷',t:'한 판에 한 번, 죽을 피해를 입으면 체력 절반과 가득 찬 살기로 일어난다.',p:['일어날 때 체력이 가득 찬다.','한 판에 2번 일어난다.'],k:'rage'},
 fire:{s:'nr',i:11,n:'도깨비불 노리개',t:'목치기가 지나간 길에 도깨비불이 남아 계속 태운다.',p:['불길이 더 넓고 2배 오래 남는다.','불에 타 죽은 요괴가 불길을 옆으로 퍼뜨린다.'],k:'dash'},
 claw:{s:'nr',i:10,n:'식인범의 송곳니',t:'치명타가 날 때마다 목치기 대기 시간이 0.3초 줄어든다.',p:['0.3초 대신 0.5초 줄어든다.','목치기로 죽이면 3초 동안 치명타만 나온다.'],k:'dash'},
 boom:{s:'ch',i:14,n:'원귀의 칼집',t:'칼춤으로 죽인 요괴가 터지면서 옆 요괴까지 때린다.',p:['베기로 죽인 요괴도 터진다.','터져서 죽은 요괴가 또 터진다.'],k:'spin'},
 bell:{s:'ch',i:13,n:'만신의 방울',t:'함께 베어 주는 원혼이 하나 더 늘어난다.',p:['원혼이 하나 더 늘어난다.','원혼의 치명타는 피해가 2배가 된다.'],k:'atk'},
 sun:{h:'hunt',s:'bw',i:22,n:'해를 쏜 활',t:'속사의 3번째 화살이 맞은 자리에서 불화살 6개가 사방으로 퍼진다.',p:['불화살이 6개에서 10개로 는다.','2번째 화살마다 퍼진다.'],k:'atk'},
 hood:{h:'hunt',s:'ht',i:23,n:'범 머리 가죽',t:'범 부르기로 요괴를 죽이면 남은 대기 시간이 반으로 준다.',p:['죽일 때마다 살기도 찬다.','죽은 자리에서 창귀가 일어나 4초 동안 싸운다.'],k:'dash'},
 hide:{h:'hunt',s:'cl',i:24,n:'호피 갖옷',t:'뒤로 뛰기를 쓰면 뛰어오른 자리에 덫이 하나 남는다.',p:['덫이 2개 남는다.','남은 덫이 요괴를 끌어당겨 한꺼번에 문다.'],k:'roll'},
 robe:{h:'hunt',s:'cl',i:8,n:'산신의 도포',t:'산군을 쓰면 범 떼가 2번 더 달려온다.',p:['범 떼가 3번 더 달려온다.','범 떼가 죽인 요괴마다 체력이 1씩 찬다.'],k:'rage'},
 log:{h:'hunt',s:'nr',i:25,n:'벼락틀 고리',t:'덫이 닫히면 그 위로 돌을 얹은 통나무가 떨어진다.',p:['통나무가 앞으로 구르며 한 번 더 친다.','통나무가 2개 떨어진다.'],k:'spin'},
 fang:{h:'hunt',s:'nr',i:10,n:'산군의 어금니',t:'범이 요괴를 12번 물 때마다 크게 울어 둘레의 요괴를 1초 굳게 한다.',p:['12번 대신 8번 물 때마다 운다.','울음을 들은 요괴는 4초 동안 피해를 50% 더 입는다.'],k:'soul'},
 gong:{h:'hunt',s:'ch',i:26,n:'몰이꾼의 징',t:'몰이가 끝날 때 징이 울려, 모인 요괴를 때리고 1.6초 더 굳게 한다.',p:['굳는 시간이 1.6초에서 2.4초로 는다.','징이 3번 이어서 울린다.'],k:'pull'},
 fuse:{h:'hunt',s:'ch',i:27,n:'신기전 통',t:'요괴 15마리를 잡을 때마다 신기전 10발이 떼 위로 쏟아진다.',p:['15마리 대신 10마리마다 쏟아진다.','신기전이 10발에서 20발로 는다.'],k:'atk'},
 // pl: found in the valley of tigers only
 orb:{pl:1,s:'ch',i:28,n:'여우구슬',t:'베기가 맞을 때마다 여우불이 모인다. 9번째에 여우불 9개가 저마다 요괴를 찾아 날아간다.',p:['9번 대신 6번마다 날아간다.','여우불이 닿은 자리가 터져 옆 요괴까지 태운다.'],k:'atk'},
 tusk:{pl:1,s:'nr',i:29,n:'금돼지 엄니',t:'목치기로 지나간 길의 요괴를 모두 끝자리로 밀고 가 한꺼번에 내리찍는다.',p:['내리찍는 자리가 1.5배로 넓어진다.','밀고 간 요괴 하나마다 피해가 8% 늘어난다. 2배까지.'],k:'dash'},
 fur:{h:'hunt',pl:1,s:'ch',i:30,n:'장산범의 흰 털',t:'화살이 요괴를 맞히면 가까운 다른 요괴에게 한 번 더 튄다.',p:['2번 더 튄다.','튈 때마다 피해가 25%씩 세진다.'],k:'atk'},
 horn:{h:'hunt',pl:1,s:'nr',i:31,n:'멧돼지 뿔피리',t:'뒤로 뛰기를 쓰면 멧돼지 혼 3마리가 앞으로 내달리며 들이받는다.',p:['멧돼지 혼이 5마리로 는다.','들이받힌 요괴가 1.5초 굳는다.'],k:'roll'},
 // on the old execution ground only
 hats:{pl:2,s:'ht',i:32,n:'주인 잃은 갓',t:'함께 베는 원혼이 25번 벨 때마다, 갓 쓴 혼 6명이 한 줄로 앞을 쓸고 지나간다.',p:['25번 대신 16번마다 지나간다.','한 줄이 뒤따라 더 지나간다.'],k:'soul'},
 bottle:{pl:2,s:'nr',i:33,n:'새 망나니의 술병',t:'칼춤이 끝날 때 혼불을 뿜어 둘레를 태운다. 땅은 3초 더 탄다.',p:['칼춤을 추는 동안 지나간 자리도 탄다.','불에 타 죽은 요괴가 불을 옆으로 옮긴다.'],k:'spin'},
 chain:{h:'hunt',pl:2,s:'ht',i:34,n:'추노꾼의 패랭이',t:'몰이로 모은 요괴를 한 줄로 4초 동안 묶는다. 묶인 하나가 죽을 때마다 나머지도 다친다.',p:['나머지가 다치는 피해가 1.6배가 된다.','큰 요괴도 함께 묶인다.'],k:'pull'},
 bowl:{h:'hunt',pl:2,s:'ch',i:35,n:'사약 그릇',t:'덫이 닫힌 자리에 사약이 4초 동안 고여, 밟은 요괴를 녹인다.',p:['더 넓게, 6초 동안 고인다.','사약에 죽은 요괴도 그 자리에 사약을 남긴다.'],k:'spin'},
 // in the palace only
 stars:{pl:3,s:'sw',i:53,n:'사인검',t:'목치기로 지나간 요괴부터 별 7개를 잇는다. 이은 선에 닿은 요괴가 모두 베인다.',p:['이은 선이 한 번 더 벤다.','이은 요괴 하나마다 피해가 12% 늘어난다. 2배까지.'],k:'dash'},
 dragon:{pl:3,s:'cl',i:54,n:'늙지 않는 용포',t:'살풀이를 하는 동안 삼켜진 넋이 쏟아져 나와 요괴에게 날아든다.',p:['쏟아지는 넋이 2배로 는다.','넋이 닿은 자리가 터진다.'],k:'rage'},
 royal:{h:'hunt',pl:3,s:'bw',i:55,n:'어궁',t:'3번째 화살이 요괴를 5마리까지 꿰어 끌고 가 박는다.',p:['5마리 대신 9마리까지 꿴다.','박힌 자리가 크게 터진다. 꿴 수만큼 세다.'],k:'atk'},
 petal:{h:'hunt',pl:3,s:'ch',i:56,n:'멈춘 꽃잎',t:'뒤로 뛰면 둘레의 시간이 1.2초 멈춘다. 날아오던 것도 허공에 선다.',p:['멈춘 요괴는 30% 더 다친다.','시간이 다시 흐를 때 멈췄던 요괴가 모두 베인다.'],k:'roll'},
 // 무녀's own. Each is written so that it holds whichever god is on her
 seven:{h:'sham',s:'bl',i:39,n:'칠성방울',t:'부적이 터지거나 언월도가 맞을 때마다 별이 하나 켜진다. 7개가 켜지면 북두칠성이 떼 위로 떨어지고 3초 쉰다.',p:['3초 대신 1.5초만 쉰다.','별이 떨어진 자리가 3초 동안 탄다.'],k:'atk'},
 crown:{h:'sham',s:'ht',i:42,n:'바리공주의 관',t:'귀신이 사라지면 넋으로 돌아가, 한 번 더 일으킬 수 있다.',p:['2번 더 일으킬 수 있다.','다시 일어난 귀신은 피해가 50% 세다.'],k:'pull'},
 white:{h:'sham',s:'cl',i:45,n:'소복',t:'작두에 뛰어오른 자리에 허깨비가 남는다. 요괴가 허깨비에게 몰려들고, 2초 뒤 터진다.',p:['내려선 자리에도 허깨비가 남는다.','터질 때 둘레의 요괴가 1.5초 굳는다.'],k:'roll'},
 gods:{h:'sham',s:'cl',i:44,n:'오방신장의 전복',t:'굿판의 다섯 깃발에서 신장이 나와 돌아가며 판 안을 내려친다.',p:['더 넓게 내려친다.','굿이 끝나도 5초 동안 더 남아 싸운다.'],k:'rage'},
 mirror:{h:'sham',s:'nr',i:46,n:'신어머니의 명두',t:'방울이나 호령을 들은 요괴끼리 아픔을 나눈다. 하나가 다치면 피해의 30%가 가까운 다른 하나에게도 비친다.',p:['30% 대신 45%가 비친다.','가까운 둘에게 비친다.'],k:'spin'},
 doll:{h:'sham',s:'nr',i:47,n:'제웅',t:'살을 날린 자리나 돌격이 끝난 자리에 짚 인형이 3초 동안 서서 요괴를 끌어당긴다.',p:['3초 대신 5초 동안 서 있다.','사라질 때 끌려온 요괴를 크게 친다.'],k:'dash'},
 brush:{h:'sham',s:'ch',i:49,n:'경면주사 붓',t:'부적이 터지면 곁의 다른 요괴에게 부적이 옮겨 붙는다. 옮긴 부적은 절반쯤 아프다. 언월도에 베인 요괴에게도 하나 붙는다.',p:['2장씩 붙는다.','옮겨 붙은 부적이 한 번 더 옮는다.'],k:'atk'},
 coin:{h:'sham',s:'ch',i:50,n:'저승 노잣돈',t:'귀신을 3마리 더 거느린다. 신장은 1명 더 거느린다.',p:['귀신을 3마리 대신 5마리 더 거느린다.','귀신과 신장의 치명타는 피해가 2배가 된다.'],k:'soul'},
 mask:{h:'sham',pl:1,s:'ht',i:43,n:'범굿 탈',t:'굿판을 벌이면 산군의 넋이 판 둘레를 돌며 할퀸다.',p:['두 마리가 함께 돈다.','굿이 끝날 때 크게 울어 둘레의 요괴를 2초 굳게 한다.'],k:'rage'},
 spindle:{h:'sham',pl:1,s:'ch',i:51,n:'호식총의 가락',t:'넋을 붙잡으면 창귀 하나가 함께 일어나 6초 동안 요괴를 꾀어 한곳에 모은다.',p:['창귀가 둘 일어난다.','꾀인 요괴는 30% 더 다친다.'],k:'pull'},
 twinb:{h:'sham',pl:2,s:'bl',i:52,n:'춤꾼의 신칼',t:'작두에서 내려설 때 신칼 8자루가 사방으로 날아간다.',p:['신칼이 8자루에서 14자루로 는다.','날아간 신칼이 되돌아오며 한 번 더 벤다.'],k:'roll'},
 drum:{h:'sham',pl:2,s:'nr',i:48,n:'망자의 북',t:'방울을 흔들거나 호령하면, 거느린 귀신이 모두 그 자리에서 크게 한 번 친다.',p:['2번씩 친다.','맞은 요괴가 밀려나며 0.5초 굳는다.'],k:'spin'},
 thread:{h:'sham',pl:3,s:'nr',i:57,n:'상궁의 붉은 실',t:'거느린 귀신과 그녀를 붉은 실이 잇는다. 실에 닿은 요괴는 계속 베인다.',p:['실에 베이는 피해가 1.6배가 된다.','실에 닿은 요괴가 느려진다.'],k:'soul'},
 rods:{h:'sham',pl:3,s:'ch',i:58,n:'임금의 산가지',t:'살을 날린 자리나 돌격이 끝난 자리에 산가지 12개가 줄지어 떨어진다.',p:['두 줄이 더 떨어진다.','산가지에 맞은 요괴가 1.2초 굳는다.'],k:'dash'},
 // 암행어사's own
 jujube:{h:'amh',s:'md',i:64,n:'벽조목 방망이',t:'땅을 찍으면 둘레의 요괴 3마리에게 벼락이 떨어진다.',p:['3마리 대신 6마리에게 떨어진다.','벼락이 옆 요괴에게 한 번 더 튄다.'],k:'atk'},
 cap:{h:'amh',s:'ht',i:65,n:'도깨비감투',t:'잠행으로 숨는 시간이 1.7초에서 4초로 는다. 숨은 동안 걸음이 30% 빨라진다.',p:['숨어서 친 첫 방이 2배 대신 3배로 아프다.','첫 방으로 요괴를 잡으면 바로 다시 숨는다. 3초에 한 번.'],k:'roll'},
 names:{h:'amh',s:'cl',i:66,n:'만인의 도포',t:'곁에 있는 역졸 한 명마다 받는 피해가 4%씩 준다. 24%까지.',p:['4% 대신 6%씩, 36%까지 준다.','역졸이 떠날 때마다 체력이 3 찬다.'],k:'soul'},
 rags:{h:'amh',s:'cl',i:67,n:'거지 왕초의 도롱이',t:'잠행하면 도포가 3벌 흩어져 요괴를 나누어 꾄다.',p:['도포를 때린 요괴가 도리어 다친다.','도포가 사라진 자리마다 포졸이 한 명 나와 6초 동안 싸운다.'],k:'roll'},
 ruler:{h:'amh',s:'nr',i:68,n:'유척',t:'내가 때린 적은 맞을 때마다 역졸에게 4%씩 더 다친다. 2배까지.',p:['4% 대신 8%씩 더 다친다.','3배까지 더 다친다.'],k:'soul'},
 shoe:{h:'amh',s:'nr',i:69,n:'죽은 말의 편자',t:'역마 돌진을 하면 양옆에서 말 2필이 나란히 달린다.',p:['4필이 나란히 달린다.','말발굽에 채인 요괴가 1초 굳는다.'],k:'dash'},
 letter:{h:'amh',s:'ch',i:70,n:'봉서',t:'역졸을 부르면 편지가 가장 센 적에게 날아가 붙는다. 6초 동안 역졸이 그 적부터 노리고, 그 적은 1.4배로 다친다.',p:['3명에게 붙는다.','편지가 붙은 적이 죽으면 말이 한 필 돌아온다.'],k:'pull'},
 knot:{h:'amh',s:'ch',i:71,n:'풀리지 않는 오라',t:'묶인 요괴가 죽으면 가까운 다른 요괴가 그 자리에 묶인다. 한 번에 6마리까지.',p:['6마리 대신 12마리까지 이어 묶는다.','묶인 요괴가 절반 대신 똑같이 아픔을 나눈다.'],k:'spin'},
 saddle:{h:'amh',pl:1,s:'nr',i:72,n:'범 안장',t:'말 대신 범을 타고 돌진한다. 더 멀리 달리고, 스친 요괴를 물어뜯는다.',p:['내릴 때 범이 울어 둘레의 요괴가 1.5초 굳는다.','내린 뒤에도 범이 5초 동안 남아 함께 싸운다.'],k:'dash'},
 bone:{h:'amh',pl:1,s:'md',i:73,n:'범뼈 방망이',t:'날아간 요괴가 다른 요괴와 부딪힌 자리가 터져 둘레까지 때린다.',p:['터지는 자리가 1.5배로 넓어진다.','부딪힌 요괴도 날아가 또 부딪힌다. 5번까지.'],k:'atk'},
 cangue:{h:'amh',pl:2,s:'nr',i:74,n:'나장의 큰칼',t:'요괴를 묶으면 하늘에서 큰칼이 떨어져 짓누른다. 눌린 요괴는 묶인 동안 1.4배로 다친다.',p:['한 번 더 떨어진다.','큰 적에게도 떨어져 1.5초 짓누른다.'],k:'spin'},
 ledger:{h:'amh',pl:2,s:'ch',i:75,n:'서리의 장부',t:'요괴를 40마리 잡을 때마다 포졸 3명이 말 없이 나와 10초 동안 싸운다.',p:['40마리 대신 25마리마다 나온다.','포졸 대신 기마 역졸 2명이 나온다.'],k:'soul'},
 sprig:{h:'amh',pl:3,s:'ht',i:76,n:'시들지 않는 어사화',t:'역졸이 2배로 오래 머문다.',p:['역졸이 떠날 때 꽃잎이 흩날려 둘레의 요괴를 벤다.','머무는 동안 역졸의 피해가 1초마다 2%씩 세진다. 1.5배까지.'],k:'pull'},
 seal:{h:'amh',pl:3,s:'ch',i:77,n:'깨진 옥새',t:'출두야의 봉고파직 도장이 3번 떨어진다.',p:['3번 대신 5번 떨어진다.','도장이 찍힌 적은 8초 동안 1.4배로 다친다.'],k:'rage'}};
// who walks with the hunter. He takes two; every one of them answers his skills in its own way.
const CATS={
 t:{n:'산범',b:'둘레의 요괴를 세게 문다.',d:'떼 한가운데를 할퀸다. 체력이 60%보다 적은 요괴에게 훨씬 아프다.',p:'바깥을 돌며 몰아넣는다.'},
 tw:{n:'백호',b:'앞을 막아선다. 요괴가 백호에게 먼저 덤비고, 날아오는 것도 쳐 낸다.',d:'묵직하게 내려앉아 크게 밀치고 1.2초 굳게 한다.',p:'바깥을 돌고, 끝에 울어서 더 오래 굳게 한다.'},
 tl:{n:'표범',b:'빠르다. 체력이 적은 요괴부터 쫓아가 문다.',d:'요괴 4마리를 이어서 문다.',p:'바깥을 돌고, 끝에 가장 약한 셋을 문다.'},
 tc:{n:'창귀',b:'등불로 요괴를 꾀어 한곳에 모은다. 무는 힘은 없다.',d:'떼 한가운데에 나타나 둘레의 요괴를 끌어당기고 불로 태운다.',p:'가운데에 서서 불러, 더 멀리 있는 요괴까지 끌려온다.'}};
// 넋: the named beasts of 범골. One that he has taken a hundred times answers his whistle. He keeps one in mind; it comes when he uses a skill, does its part and goes, and stays by him while 산군 lasts
const BST={
 sn:{n:'구미호',nk:'gumiho',b:'여우불을 켜고 떼를 태우는 짐승.',d:'떼 한가운데에 내려앉아 불을 터뜨리고, 여우불 9개를 날린다.',p:'끝에 모인 떼를 태우고 여우불 9개를 날린다.',r:'하늘에서 여우불이 비처럼 쏟아진다. 곁에서는 꼬리불 9개가 찰 때마다 날려 보낸다.'},
 sp:{n:'금돼지',nk:'goldpig',b:'떼를 뚫고 달리는 짐승. 받혀 죽은 요괴는 가끔 엽전을 흘린다.',d:'부른 자리를 뚫고 지나갔다가, 돌아서서 한 번 더 들이받는다.',p:'땅속으로 왔다가, 끝에 모인 떼 한가운데에서 솟구친다.',r:'금돼지 떼가 범 떼와 함께 달린다. 곁에서는 떼를 골라 들이받는다.'},
 sj:{n:'장산범',nk:'jangsan',b:'사라졌다가 가장 센 요괴를 덮치는 짐승. 큰 적에게 훨씬 아프다.',d:'목소리로 떼를 멈칫하게 하고, 5마리를 번갈아 덮친다.',p:'눈빛만 돌다가, 끝에 가장 센 6마리를 사방에서 덮친다.',r:'어둠이 내리고, 사방에서 번갈아 덮친다. 곁에서는 가장 센 요괴의 등 뒤를 노린다.'}},
 hasBst=k=>!!BST[k]&&ownSoul(BST[k].nk),beastsOwned=()=>Object.keys(BST).filter(hasBst).length;
const BLANK=()=>({hero:'mang',alt:{},cats:['t','tw'],bd:'mag',eq:{},bag:[],run:[],coin:0,depth:0,seen:0,next:1,runs:0,sack:0,meal:null,ate:0,lost:[],stock:null,tale:1,told:0,hist:[],found:[],tut:[],sum:0,abbot:0,now:null,nk:{},named:{},st:{},ach:{},hunt:'',hb:'',nb:'',nf0:-1,rid:'',re:0,brk:{},pl:0,lord:0,vs:0,nf1:-1,nj:0,form:0,nf2:-1,nx:0,king:0,nf3:-1,nz:0,ed:{},hm:'',nw:'',nwh:[],rn:{},tl:{},oops:[],eng:null,gd:'',gs:1,mx:{hr:1,rd:1},hx:''}),SAVE=BLANK();
// what a hero has on when he is first chosen
const starter=(h,nx=()=>SAVE.next++)=>h==='amh'?{md:{id:nx(),s:'md',i:59,n:'볼품없는 박달 방망이',r:0,lv:0,st:{atk:4}},cl:{id:nx(),s:'cl',i:63,n:'빛바랜 도포',r:0,lv:0,st:{hp:8}},ht:{id:nx(),s:'ht',i:62,n:'낡은 흑립',r:0,lv:0,st:{crit:2}}}:h==='sham'?{bl:{id:nx(),s:'bl',i:36,n:'빛바랜 방울채',r:0,lv:0,st:{atk:4}},cl:{id:nx(),s:'cl',i:41,n:'낡은 무복',r:0,lv:0,st:{hp:8}},ht:{id:nx(),s:'ht',i:40,n:'낡은 고깔',r:0,lv:0,st:{crit:2}}}:h==='hunt'?{bw:{id:nx(),s:'bw',i:19,n:'빛바랜 목궁',r:0,lv:0,st:{atk:4}},cl:{id:nx(),s:'cl',i:6,n:'해진 베저고리',r:0,lv:0,st:{hp:8}},ht:{id:nx(),s:'ht',i:5,n:'낡은 전립',r:0,lv:0,st:{crit:2}}}:{sw:{id:nx(),s:'sw',i:1,n:'이 빠진 참수도',r:0,lv:0,st:{atk:4}},cl:{id:nx(),s:'cl',i:7,n:'빛바랜 철릭',r:0,lv:0,st:{hp:8}}};
// each hero keeps his own five pieces; the bag, the coins and the deeds are shared
const setHero=h=>{if(!KIT[h]||h===SAVE.hero)return false;SAVE.alt[SAVE.hero]=SAVE.eq;SAVE.eq=SAVE.alt[h]||starter(h);delete SAVE.alt[h];SAVE.hero=h;SKO=KIT[h];return true};
const allWorn=()=>[SAVE.eq,...Object.values(SAVE.alt)].flatMap(e=>Object.values(e)).filter(Boolean);
// the bag: 48 places, and 8 more each time the pedlar sews in a length of cloth. Every named foe carries one, the first time.
const SACKS=6,bagMax=(k=SAVE.sack||0)=>48+8*Math.min(SACKS,k),met=()=>Object.keys(SAVE.named).filter(q=>SAVE.named[q]>0).length,cloth=()=>Math.min(SACKS,met())-(SAVE.sack||0),sackCost=()=>300*((SAVE.sack||0)+1);
// ---- the smith. Up to +7 never fails. From +8 it may; from +11 a failure may leave a crack, and only cracked gear can break.
// Fine things stop at +10, relics at +15. A relic grows stronger at +10 and again at +15.
const upMax=o=>o.r===3?15:10,UPP={8:90,9:80,10:70,11:60,12:50,13:40,14:30,15:20},UPC={11:25,12:30,13:35,14:40,15:45};
// out of 100: it works, nothing happens, it cracks, it breaks
// what the smith asks, by grade: a relic costs him twenty times the iron of a good blade
const FEE=[3,12,48,240];
function forgeOdds(o){const t=(o.up||0)+1,ok=UPP[t]||100,f=100-ok,bad=o.ck?Math.round(f/2):Math.round(f*(UPC[t]||0)/100);return{ok,stay:f-bad,crack:o.ck?0:bad,gone:o.ck?bad:0}}
// one blow; what comes of it is settled here, before anything is shown
// What happened to a thing at the smith: 1 cracked, 2 gone, 3 whole again. Kept by number, so that taking back an older record cannot undo it.
const scar=(o,k)=>{const B=SAVE.brk;B[o.id]=[k,Date.now()];const L=Object.keys(B);if(L.length>300)delete B[L.sort((a,b)=>B[a][1]-B[b][1])[0]]};
function forgeOnce(o,x=Math.random()*100){const q=forgeOdds(o);if(x<q.ok){o.up=(o.up||0)+1;return'ok'}x-=q.ok;if(x<q.stay)return'stay';if(q.crack){o.ck=1;scar(o,1);return'crack'}scar(o,2);return'gone'}
// the same relic, melted down to close a crack: the least worked one in the bag
const twinOf=o=>SAVE.bag.filter(b=>b!==o&&b.u&&b.u===o.u).sort((a,b)=>(a.up||0)-(b.up||0)||(b.ck||0)-(a.ck||0)||a.id-b.id);
// ---- 새기기: one skill line is cut anew. On a relic it is the second one, or the empty place for it, and the skill that is its own stays; on a fine thing the only one.
// It costs a fine thing, melted down, and coins. One time in five the letters go one deeper, up to CUTMAX, and depth once won is never lost.
const CUTMAX=2,CUTDEEP=.2,canCut=o=>!!o&&o.r>1,ownSk=o=>o.u?UNIQ[o.u].k:'',lineOf=o=>Object.keys(o.sk||{}).find(k=>k!==ownSk(o)&&o.sk[k]>0)||'';
const cutPool=o=>SKP[o.s].filter(k=>k!==ownSk(o)&&k!==lineOf(o)),cutCost=o=>(o.r===3?200:100)+(o.r===3?40:20)*(o.lv||0);
// what can be melted for it: fine things in the bag, the cheapest first and those worked on last
const meltOf=o=>SAVE.bag.filter(b=>b!==o&&b.r===2).sort((a,b)=>(a.up||0)-(b.up||0)||worth(a)-worth(b)||a.id-b.id);
// The outcome belongs to the thing and to how often it has been cut, so taking back an older record brings up the very same letters.
const dice=(...a)=>{let h=2166136261;for(const c of a.join('|'))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822519);h^=h>>>13;h=Math.imul(h,3266489917);return((h^h>>>16)>>>0)/4294967296};
function cutOnce(o){const P=cutPool(o),n=o.en||0,w=lineOf(o),d=Math.max(1,w?o.sk[w]:0),k=P[dice(SAVE.rid,o.id,n,'k')*P.length|0],deep=d<CUTMAX&&dice(SAVE.rid,o.id,n,'d')<CUTDEEP?1:0;o.en=n+1;return{id:o.id,k,v:d+deep,deep}}
// The new letters wait in SAVE.eng until he says which to keep, so closing the game in between loses nothing.
const thingOf=id=>[...allWorn(),...SAVE.bag,...SAVE.run].find(o=>o.id===id)||null;
const withLine=(o,k,v)=>{const sk={...o.sk},w=lineOf(o);if(w)delete sk[w];sk[k]=v;return{...o,sk}};
function cutTake(yes){const e=SAVE.eng,o=e&&thingOf(e.id);SAVE.eng=null;if(o&&yes)o.sk=withLine(o,e.k,e.v).sk;return o}
const tierOf=o=>!o||!o.u?0:(o.up||0)>=15?3:(o.up||0)>=10?2:1;
const worth=o=>Math.round([3,9,30,120][o.r]*(1+(o.lv||0)*.25)*(1+.2*(o.up||0))*(1+.12*Object.values(o.sk||{}).reduce((a,b)=>a+b,0)));
const sv=(o,k,u=o.up||0)=>o.st[k]?Math.max(o.st[k]+u,Math.round(o.st[k]*(1+.14*u))):0,nameOf=o=>o.up?`${o.n} +${o.up}`:o.n,forgeCost=o=>Math.round((8+FEE[o.r]*(1+(o.lv||0)*.2))*(.8+.55*(o.up||0)));
const jo=(w,a,b)=>w+((w.charCodeAt(w.length-1)-44032)%28?a:b);
const pickOf=a=>a[Math.random()*a.length|0];
// Chances out of 100 on an ordinary drop: 75.4 plain, 22 good, 2.5 fine, 0.14 relic. luck multiplies the last two, and so does going deeper.
// There is no safety net for relics: they come by chance alone. One not owned yet comes before a second of the same,
// and a cracked one counts as not owned until there is another to mend it with.
const odds=(depth=0,luck=1)=>{const k=luck*(1+.15*depth),w=[Math.max(20,75.36-depth*4),22,2.5*k,.14*k],t=w.reduce((a,b)=>a+b);return w.map(v=>v/t)};
// pl: where it is found; the pedlar gives none, and has everything
function rollItem(depth=0,luck=1,force,least=0,pl){let x=Math.random(),r;const w=odds(depth,luck);for(r=0;r<3&&x>w[r];r++)x-=w[r];r=Math.max(r,least);if(force!==undefined)r=force;
 const o={id:SAVE.next++,r,lv:depth,st:{}};let s,base;if(r===3){const ks=Object.keys(UNIQ).filter(k=>(UNIQ[k].h||'mang')===SAVE.hero&&(!UNIQ[k].pl||(pl===undefined?SAVE[['','lord','form','king'][UNIQ[k].pl]]>0:UNIQ[k].pl<=pl))),all=[...SAVE.bag,...SAVE.run,...allWorn()],own=new Set(all.filter(e=>!(e.ck&&all.filter(b=>b.u===e.u).length<2)).map(e=>e.u)),fresh=ks.filter(k=>!own.has(k));const near=pl&&Math.random()<.6?fresh.filter(k=>UNIQ[k].pl===pl):[];o.u=pickOf(near.length?near:fresh.length?fresh:ks);s=UNIQ[o.u].s;o.i=UNIQ[o.u].i;o.n=UNIQ[o.u].n}else{s=pickOf(slots());const hs=HERS[SAVE.hero],own=hs&&hs[s]&&Math.random()<.5;base=own?hs[s]:pickOf(BASE[s]);o.i=base[0];o.n=pickOf((s==='bw'?PREB:s==='md'||own&&SAVE.hero==='amh'?PREM:s==='bl'||own?PRES:PRE)[r])+' '+base[1]}
 o.s=s;const pool=[...POOL[s]].sort(()=>Math.random()-.5),n=[1,2,3,2][r],m=[1,1.5,2.1,2.4][r]*(1+depth*.18);for(const k of pool.slice(0,n)){const[a,b]=STAT[k][2];o.st[k]=Math.max(1,Math.round((a+Math.random()*(b-a))*m*(k==='leech'?.7:1)))}
 return points(o,depth)}
// skill points by grade; a relic always strengthens the skill it changes
function points(o,depth=0){const s=o.s,r=o.r,add=(k,n)=>{o.sk=o.sk||{};o.sk[k]=(o.sk[k]||0)+n},any=()=>pickOf(SKP[s].filter(k=>!o.sk||!o.sk[k])),y=Math.random();
 if(r===1&&y<.35)add(any(),1);if(r===2)add(any(),y<.30+depth*.06?2:1);if(r===3){add(UNIQ[o.u].k,2);if(y<.35+depth*.05)add(any(),1)}return o}
const statText=(k,v)=>`${STAT[k][0]} ${STAT[k][3]?'-':'+'}${v}${STAT[k][1]}`;
// totals from everything worn
function wear(eq=SAVE.eq){const t={atk:0,crit:0,hp:0,spd:0,soul:0,cd:0,leech:0},u=new Set,pw={};for(const o of Object.values(eq)){if(!o)continue;for(const k in o.st)t[k]+=sv(o,k);if(o.u){u.add(o.u);pw[o.u]=tierOf(o)}}const M=SAVE.meal;if(M==='guk')t.hp+=35;if(M==='jeon')t.atk+=12;if(M==='su'){t.spd+=10;t.cd+=8}if(M==='mak')t.soul+=45;t.cd=Math.min(50,t.cd);return{atk:1+t.atk/100,crit:.12+t.crit/100,hp:100+t.hp,spd:1+t.spd/100,soul:1+t.soul/100,cd:1-t.cd/100,leech:t.leech/10,raw:t,u,pw,sk:skills(eq),frail:M==='mak'?1.1:1}}
// back at the tavern everything is his own
const home_=()=>{for(const o of[...allWorn(),...SAVE.bag,...SAVE.lost])if(o)delete o.f};
const trim=()=>{let n=0;SAVE.bag.sort((a,b)=>b.r-a.r||(b.up||0)-(a.up||0)||b.id-a.id);for(let i=SAVE.bag.length;i--&&SAVE.bag.length>bagMax();){const o=SAVE.bag[i];if(o.r>1||o.up)continue;SAVE.coin+=worth(o);SAVE.bag.splice(i,1);n++}return n}; // 명품, 신물 and what was forged are never sold unasked
// ---- the bird that goes with the hunter
const BIRD={mag:{n:'까치',b:'체력이 절반 아래로 떨어지면 감을 물어 온다. 먹으면 체력이 10% 차고, 30초에 한 번이다.'},hwk:{n:'매',b:'8초마다 작은 요괴 하나를 채어 올려 떼 위에 떨어뜨린다. 둘레의 요괴가 잠깐 멈칫한다.'}};
// ---- characters and their skills
const HEROES=[
 {id:'mang',n:'망나니',spr:'h_idle',ok:1,b:'임금 곁을 지키던 별운검이었다. 만 명이 넘는 목을 벤 뒤, 칼에 붙은 원혼들이 그를 따라다닌다.',p:'떼 한가운데로 파고들어 쓸어버리는 근접. 맷집이 좋아 받는 피해가 20% 적다',sk:[
  ['atk','베기','꾹 누르면 3번 이어 벤다. 3번째는 크게 휩쓸며 밀쳐낸다.','대기 없음'],
  ['dash','목치기','적을 뚫고 지나가며 벤다. 체력이 60%보다 적게 남은 요괴에게는 피해가 훨씬 크다.',2.4],
  ['spin','칼춤','1.5초 동안 칼 회오리로 떼 속을 달린다. 작은 요괴는 떠올라 함께 돌고, 끝에 크게 베어 날린다. 도는 동안 받는 피해가 40% 적다. 구른 직후에 쓰면 가까운 요괴에게 뛰어든다.',6],
  ['pull','원혼 부르기','원혼들이 넓은 곳의 요괴를 한 점으로 끌어모으고 잠깐 굳게 한다. 덩치 큰 요괴는 끌려오지 않는다.',7],
  ['roll','구르기','굴러서 피한다. 구르는 동안 다치지 않고, 베는 중에도 쓸 수 있다.',.8],
  ['rage','살풀이','살기가 가득 차면 쓴다. 9초 동안 피해가 1.8배가 되고, 더 넓게 베고, 받는 피해가 반으로 준다.','살기 100'],
  ['soul','깨어나는 원혼','타고난 힘. 벨수록 살기가 차고, 네 칸이 찰 때마다 원혼이 하나씩 깨어나 함께 벤다.','항상']]},
 {id:'hunt',n:'범사냥꾼',spr:'c_hunt',ok:1,b:'잡은 범만 수천 마리. 죽은 범들의 혼이 그의 휘파람에 답한다. 귀신의 힘이 잘 통하지 않는다.',p:'멀리서 몰아넣고 터뜨리는 원거리',sk:[
  ['atk','속사','꾹 누르면 가까운 요괴를 스스로 겨눠 이어 쏜다. 쏘면서 걸을 수 있고, 3번째에는 화살 3개를 함께 쏜다.','대기 없음'],
  ['dash','범 부르기','휘파람을 불면 데려온 둘이 가장 많이 모인 곳을 덮친다. 누구를 데려왔느냐에 따라 하는 일이 다르다.',3],
  ['spin','덫 놓기','쇠덫 5개를 던진다. 떨어진 자리의 요괴를 물어 한가운데로 모으고 2.3초 묶는다. 묶인 요괴는 화살과 범에게 1.6배로 다친다. 큰 적도 붙잡고, 달려들다 밟으면 넘어진다. 2번까지 모아 둔다.',5],
  ['pull','몰이','데려온 둘이 떼의 바깥을 돌며 한가운데로 몰아넣는다. 덩치 큰 요괴는 몰리지 않는다.',7],
  ['roll','뒤로 뛰기','물러나면서 화살 5개를 흩뿌린다. 뛰는 동안 다치지 않는다.',1.1],
  ['rage','산군','살기가 가득 차면 쓴다. 죽은 범들이 4번 떼 지어 달려간다. 9초 동안 피해가 1.8배가 되고 받는 피해가 반으로 준다.','살기 100'],
  ['soul','범의 혼','타고난 힘. 범 두 마리가 곁에서 스스로 싸운다. 살기가 찰수록 더 자주 덤비고, 귀신에게 받는 피해는 35% 적다.','항상']]},
 {id:'sham',n:'무녀',spr:'c_sham',ok:1,b:'귀신을 쫓는 대신 달래고 부린다. 원한이 깊은 귀신일수록 그녀의 굿판에서 더 크게 춤춘다.',p:'귀신 여럿을 거느리고 저주를 거는 소환',sk:[
  ['atk','부적 날리기','꾹 누르면 가까운 요괴를 스스로 겨눠 이어 날린다. 부적은 붙었다가 잠시 뒤 터져 둘레까지 다치게 한다. 걸으면서 날릴 수 있고, 3번째에는 3장을 함께 날린다.','대기 없음'],
  ['dash','살 날리기','귀신 3마리가 가장 많이 모인 곳으로 뛰어들어 터진다. 거느린 귀신이 없으면 신칼 3자루가 날아간다.',3],
  ['spin','방울 소리','방울을 3번 흔든다. 들은 요괴는 5초 동안 느려지고 1.4배로 다친다. 내 귀신은 더 빨라진다.',6],
  ['pull','넋 붙잡기','흰 천을 휘둘러 둘레에 남은 넋을 귀신으로 일으킨다. 귀신은 15초쯤 함께 싸우고, 사라지기 3초 전부터 깜빡인다. 체력이 35%도 안 남은 작은 요괴는 산 채로 넋이 된다. 더 거느릴 수 없으면 넋이 체력을 채워 준다.',6],
  ['roll','작두 타기','뛰어올라 피한다. 떠 있는 동안 다치지 않고, 내려서며 둘레를 벤다.',1.15],
  ['rage','굿판','살기가 가득 차면 벌인다. 9초 동안 판 안에서 죽은 요괴는 바로 귀신이 되고, 귀신을 20마리까지 거느린다. 피해가 1.8배가 되고 받는 피해가 반으로 준다.','살기 100'],
  ['soul','신내림','타고난 힘. 죽은 요괴가 넋을 남긴다. 귀신을 6마리 거느리고, 살기가 한 칸 찰 때마다 2마리씩 더 거느린다. 요괴가 귀신에게 먼저 덤빈다.','항상']]},
 {id:'amh',n:'암행어사',spr:'c_amh',ok:1,b:'임금의 명으로 지방 관리를 몰래 살피는 벼슬이다. 낡은 도포로 얼굴을 가리고 다닌다. 마패를 들면 죽은 역참의 사람들이 다시 말을 달린다.',p:'날리고 묶고, 역졸 떼를 불러 휩쓰는 근접',sk:[
  ['atk','육모방망이','꾹 누르면 3번 이어 친다. 맞은 요괴는 날아가고, 부딪힌 요괴까지 기절한다. 3번째는 뛰어올라 땅을 찍는다.','대기 없음'],
  ['dash','역마 돌진','말을 타고 떼를 뚫는다. 달리는 동안 다치지 않는다. 내린 뒤에도 말은 혼자 더 달리고, 바로 이어서 치면 땅 찍기가 나간다.',3.2],
  ['spin','포박','붉은 오랏줄로 앞의 요괴를 8마리까지 한데 묶어 2.6초 붙든다. 하나를 때리면 묶인 나머지도 절반을 맞는다. 큰 적은 0.9초 붙든다.',5.5],
  ['pull','역졸 부르기','마패를 들어 짜 둔 역졸을 부른다. 드는 순간 둘레의 요괴도 다치고, 말을 많이 쓸수록 더 아프다. 역졸은 16초쯤 싸우고, 떠나기 3초 전부터 깜빡인다. 말이 모자라면 그만큼 포졸이 온다.',1.6],
  ['roll','잠행','빈 도포를 남기고 1.7초 숨는다. 요괴는 도포를 때리고, 숨어서 친 첫 방은 2배로 아프다. 도포는 4초에 하나 남는다.',.95],
  ['rage','출두야','살기가 가득 차면 외친다. 9초 동안 역졸 떼가 사방에서 달려들고, 가장 센 적 위로 봉고파직 도장이 떨어진다. 피해가 1.8배가 되고 받는 피해가 반으로 준다.','살기 100'],
  ['soul','마패','타고난 힘. 마패에 말이 다섯 필 있고, 역졸을 부르면 말을 쓴다. 요괴 여섯을 잡으면 한 필이 돌아오고, 가만히 있어도 10초에 한 필씩 찬다. 살기가 찰수록 더 빨리 찬다.','항상']]}];
