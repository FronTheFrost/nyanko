const $=s=>document.querySelector(s);
/* 테마(밝게/어둡게): 저장값 nyk_theme, 없으면 기기 설정을 따름 */
const thmGet=()=>{try{const t=localStorage.getItem('nyk_theme');if(t==='dark'||t==='light')return t}catch(e){}return matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'};
const thmSet=t=>{document.documentElement.dataset.theme=t;document.querySelectorAll('.thm').forEach(b=>{b.textContent=t==='dark'?'☀️':'🌙';b.title=t==='dark'?'밝은 화면으로':'어두운 화면으로'})};
const thmTog=()=>{const t=thmGet()==='dark'?'light':'dark';try{localStorage.setItem('nyk_theme',t)}catch(e){}thmSet(t)};
thmSet(thmGet());
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const n=v=>Math.round(v).toLocaleString('ko-KR');
const TR={red:'빨간 적',floating:'떠있는 적',black:'검은 적',metal:'메탈',angel:'천사',alien:'에일리언',zombie:'좀비',relic:'고대종',aku:'악마',traitless:'무속성',witch:'마녀',eva:'사도'};
const AF={chance:v=>`확률 ${v}%`,duration_frames:v=>`${(v/30).toFixed(1)}초`,boost_percent:v=>`+${v}%`,threshold_percent:v=>`체력 ${v}% 이하`,hit_count:v=>`${v}연타`,level:v=>`Lv ${v}`,attack_limit:v=>`${v}회 제한`,production_percent:v=>`생산 ${v}%`,attack_to_percent:v=>`공격력 ${v}%로`,dodge_chance:v=>`회피 ${v}%`,dodge_duration_frames:v=>`회피 ${(v/30).toFixed(1)}초`,damage_multiplier:v=>`피해 ${v}배`,received_damage_multiplier:v=>`받는 피해 ${v}배`,current_hp_reduction_percent:v=>`현재 체력 ${v}% 감소`};
const lastK=u=>String(Math.max(...Object.keys(u.forms)));
const sec=f=>f.attackCycleFrames/(f.fps||30);
const mult=(L,c)=>{let p=100;for(let i=2;i<=L;i++)p+=+c[Math.min((i-1)/10|0,c.length-1)]||0;return p/100};
const TREAS=2.5;
function stats(f,b,p,G,cb){const m=mult(b+p,f.levelCurve),sc=v=>Math.floor(Math.round(v*m)*TREAS+1e-9),
  hits=(G?G.atk:f.rawAttacks).map(a=>a>0?Math.trunc(sc(a)*(100+(cb?.[0]||0))/100):0),atk=hits.reduce((a,x)=>a+x,0),s=(G?G.cyc:f.attackCycleFrames)/(f.fps||30);
  return{hp:Math.trunc(sc(G?G.hp:f.rawHitpoints)*(100+(cb?.[1]||0))/100),hits,atk,dps:atk&&s?atk/s:0}}
const abil=a=>{const x=Object.entries(a).filter(([k,v])=>AF[k]&&typeof v==='number'&&v>0).map(([k,v])=>AF[k](v));if(a.txt)x.push(a.txt);
  return`<b>${esc(a.label_ko)}</b>`+(x.length?` <i>${x.join(' · ')}</i>`:'')+(a.src?` <span class="tag r">${a.src==='ultra'?'초본능':'본능'}</span>`:'')};
let LOADU=null;
async function load(){try{if(!LOADU)LOADU=fetch('data/units.json').then(r=>{if(!r.ok)throw 0;return r.json()});return await LOADU}
  catch(e){LOADU=null;const c=$('#cnt');if(c)c.textContent='data/units.json을 불러오지 못했어요. GitHub Pages 같은 웹 주소로 열어야 해요.';return null}}

const TT={33:'red',34:'floating',35:'black',36:'metal',37:'angel',38:'alien',39:'zombie',40:'relic',41:'traitless',57:'aku'};
const TK={55:'surge_immune',48:'wave_immune',29:'curse_immune',49:'warp_immune',47:'knockback_immune',46:'slow_immune',44:'weaken_immune',45:'freeze_immune',53:'toxic_immune',69:'explosion_immune',14:'zombie_killer',15:'barrier_breaker',58:'shield_piercer',59:'soulstrike',60:'curse',63:'colossus_slayer',64:'behemoth_slayer',66:'sage_slayer',1:'weaken',2:'freeze',3:'slow',8:'knockback',11:'survive',51:'dodge',5:'strong',6:'resistant',7:'massive_damage',16:'double_bounty',68:'counter_surge',72:'production_speed'};
const SP={colossus:['초생명체','colossus_slayer',1.6],behemoth:['초수','behemoth_slayer',2.5],sage:['초현자','sage_slayer',1.2],villain:['괴인','villain_slayer',2.5],witch:['마녀','witch_killer',5],eva:['사도','eva_killer',5]};
const FR=['red','floating','black','metal','angel','alien','zombie'];
const tkey=t=>t.kind+t.group;
const tfmt=(id,v)=>[1,2,3,51,60].includes(id)?`확률 ${v[0]}% · ${(v[1]/30).toFixed(1)}초`:[8,11,15,58].includes(id)?`확률 ${v[0]}%`:[18,19,20,21,22,30,52,54].includes(id)?`${v[0]}% 경감`:'';
function derive(u,k,f,st){
  const lh=f.lastHitFrame||0,bk=(f.attackAnimationFrames||0)-lh;
  const g={hp:f.rawHitpoints,atk:f.rawAttacks.slice(),cost:f.cost,cd:f.cooldownFrames,spd:f.speed,tba:Math.max(0,2*f.rawAttackInterval-1),lh,bk,cyc:f.attackCycleFrames,ab:f.abilities.map(a=>({...a})),tr:[...f.traits],trsrc:{},mod:{}};
  const get=x=>g.ab.find(a=>a.key===x),up=(key,label,p,src)=>{let a=get(key);if(!a)g.ab.push(a={key,label_ko:label});Object.assign(a,p);a.src=src};
  if(+k>=3)for(const t of u.talents||[]){
    const l=(t.kind==='ultra'?st.TU:st.TN)?(st.TL[tkey(t)]??t.maxLevel):0;if(!l)continue;
    const v=t.levels[l].values,id=t.abilityId,s=t.kind,mk=x=>g.mod[x]=(s==='ultra'||g.mod[x]==='ultra')?'ultra':'normal';
    if(id===32||id===71){g.hp*=1+v[0]/100;mk('hp')}
    else if(id===31||id===70){g.atk=g.atk.map(a=>a*(1+v[0]/100));mk('atk')}
    else if(id===25)g.cost=Math.max(0,g.cost-v[0]*1.5);
    else if(id===26)g.cd=Math.max(60,g.cd-v[0]);
    else if(id===27)g.spd+=v[0];
    else if(id===61){const t0=g.tba;g.tba=2*Math.max(1,Math.floor(f.rawAttackInterval*(100-v[0])/100))-1;g.cyc=f.attackAnimationAvailable?lh+Math.max(bk,g.tba):g.cyc-(t0-g.tba)}
    else if(id===10){const a=get('strengthen');up('strengthen','공격력 업',{threshold_percent:v[0]>0?v[0]:(a?.threshold_percent||0),boost_percent:(a?.boost_percent||0)+v[1]},s)}
    else if(id===13)up('critical','크리티컬',{chance:(get('critical')?.chance||0)+v[0]},s);
    else if(id===50){const a=get('savage_blow');up('savage_blow','혼신의 일격',{chance:(a?.chance||0)+v[0],boost_percent:v[1]>0?v[1]:(a?.boost_percent||0)},s)}
    else if(id===17)up('wave','파동 공격',{chance:v[0],level:v[1]},s);
    else if(id===62)up('mini_wave','소파동',{chance:v[0],level:v[1]},s);
    else if(id===56)up('surge','열파 공격',{chance:v[0],level:v[1],anchor:v[2]/4,span:v[3]/4},s);
    else if(id===65)up('mini_surge','소열파',{chance:v[0],level:v[1],anchor:v[2]/4,span:v[3]/4},s);
    else if(id===67)up('explosion','폭파 공격',{chance:v[0],anchor:v[1]/4,span:0,damage_bands_percent:[100,70,40],band_widths:[150,100,100]},s);
    else if([1,2,3,51,60].includes(id)){const key=TK[id],a=get(key),p={chance:(a?.chance||0)+v[0],duration_frames:(a?.duration_frames||0)+v[1]};if(id===1&&!a)p.attack_to_percent=100-v[2];up(key,t.label,p,s)}
    else if(id===72)up('production_speed',t.label,{production_percent:v[0]},s);
    else if(id===64)up('behemoth_slayer',t.label,{dodge_chance:v[0],dodge_duration_frames:v[1]},s);
    else if([8,11,15,58].includes(id)){const key=TK[id];up(key,t.label,{chance:(get(key)?.chance||0)+v[0]},s)}
    else if(TT[id]){if(!g.tr.includes(TT[id])){g.tr.push(TT[id]);g.trsrc[TT[id]]=s}}
    else up(TK[id]||'t'+id,t.label,{txt:tfmt(id,v),pct:[18,19,20,21,22,30,52,54].includes(id)?v[0]:undefined},s);
  }
  const cb=st.CB||{};
  if(cb[2])g.spd=Math.trunc(g.spd*2*(100+cb[2])/100)/2;
  const cr0=get('critical');if(cb[24]&&cr0)cr0.chance+=cb[24];
  const sg0=get('strengthen');if(cb[21]&&sg0)sg0.boost_percent+=cb[21];
  if(cb[25]&&!get('villain_slayer'))up('villain_slayer','괴인 특효',{},'combo');
  if(cb[26]&&!get('wave_immune'))up('wave_immune','파동 데미지 무효',{},'combo');
  if(cb[28]&&!get('surge_immune'))up('surge_immune','열파 데미지 무효',{},'combo');
  return g
}
function mkctx(G,EN,strOn,cb,orb){cb=cb||{};orb=orb||[];
  const has=x=>G.ab.some(a=>a.key===x),A=x=>G.ab.find(a=>a.key===x),cr=A('critical'),sv=A('savage_blow'),st=A('strengthen');
  let m=1,r=1;const hit=G.tr.filter(t=>EN.has(t)),hs=new Set(hit);
  const oSum=(cid,vi,ks)=>orb.filter(o=>o.c===cid&&o.a.traitKeys.some(t=>ks.has(t))).reduce((s,o)=>s+(o.v[vi]||0),0),opct=oSum(0,0,EN),ored=oSum(1,0,EN),o10=orb.find(o=>o.c===10),o18=orb.find(o=>o.c===18);
  if(hit.length){const fr=hit.some(t=>FR.includes(t));m*=has('insane_damage')?(fr?6:5):has('massive_damage')?(fr?4:3)+oSum(3,0,hs)/300:has('strong')?(fr?1.8:1.5)+oSum(2,0,hs)/1000:1;r=has('insanely_tough')?(fr?1/7:1/6):has('resistant')?(fr?1/5:1/4):has('strong')?(fr?.4:.5):1;
    m*=has('insane_damage')?1:has('massive_damage')?(100+(cb[15]||0))/100:has('strong')?(100+(cb[14]||0))/100:1;
    r*=has('insanely_tough')?1:has('resistant')?(100-(cb[16]||0))/100:has('strong')?(100-(cb[14]||0))/100:1;
    r*=has('insanely_tough')?1:has('resistant')?(100-oSum(4,0,hs))/100:has('strong')?(100-oSum(2,1,hs))/100:1}
  r*=Math.max(0,100-ored)/100;if(EN.has('colossus')&&o10){m*=o10.v[0]/100;r*=o10.v[1]/100}
  for(const[e,[,key,x]]of Object.entries(SP))if(EN.has(e)&&has(key)&&!(e==='colossus'&&o10)){const q=e==='witch'?cb[22]||0:e==='eva'?cb[23]||0:0;m*=x*(100+q)/100;if(q)r*=(5-Math.trunc(q/100))/5}
  if(EN.has('sage')&&has('sage_slayer'))r*=A('sage_slayer').received_damage_multiplier??1;
  return{m,r,metal:EN.has('metal'),str:(strOn&&st?1+st.boost_percent/100:1)*(o18?1+o18.v[0]/100:1),oadd:G.atk.map(a=>a>0?Math.floor(a*opct/100+1e-9):0),cc:cr?cr.chance/100:0,sc:sv?sv.chance/100:0,sb:sv?sv.boost_percent/100:0}
}
function ehit(att,ap,adj,c,add){add=add||0;
  const b=att*c.m*c.str,norm=c.metal?1:b*(adj&&ap?1+c.sc*c.sb:1)+add;
  return adj&&ap&&c.cc?(1-c.cc)*norm+c.cc*(b*2*(1+c.sc*c.sb)+add):norm
}
function rangeX(f,G){let x=Math.max(1,...f.actualRanges.map(r=>r.maximum));
  for(const a of G.ab){if(/wave$/.test(a.key))x=Math.max(x,332.5+200*((a.level||1)-1));if(/surge$/.test(a.key)&&a.anchor!=null)x=Math.max(x,a.anchor+a.span+125);
    if(a.key==='explosion'){const b=a.band_widths;x=Math.max(x,a.anchor+a.span+b[0]/2+b[1]+b[2])}}
  return Math.ceil(x)}
function rangeMin(f,G){let x=Math.min(0,...f.actualRanges.map(r=>r.minimum));
  for(const a of G.ab){if(/wave$/.test(a.key))x=Math.min(x,-67.5);if(/surge$/.test(a.key)&&a.anchor!=null)x=Math.min(x,a.anchor-250);
    if(a.key==='explosion'){const b=a.band_widths;x=Math.min(x,a.anchor-b[0]/2-b[1]-b[2])}}
  return Math.floor(x)}
function dps(f,G,S,d,adj,c){
  const A=x=>G.ab.find(a=>a.key===x),ah=A('multi_hit')?.ability_hits||null,ap=h=>!ah||ah.includes(h);
  let t=0;for(const r of f.actualRanges)if(d>=r.minimum&&d<=r.maximum)t+=ehit(S.hits[r.hit-1]||0,ap(r.hit),adj,c,(c.oadd||[])[r.hit-1]||0);
  if(adj)S.hits.forEach((h,i)=>{if(!h||!ap(i+1))return;const ad=(c.oadd||[])[i]||0;
    for(const[key,m]of[['wave',1],['mini_wave',.2]]){const a=A(key);if(a&&d>-67.5&&d<=332.5+200*((a.level||1)-1))t+=ehit(h*m,1,1,c,ad)*a.chance/100}
    for(const[key,m]of[['surge',1],['mini_surge',.2]]){const a=A(key);if(!a)continue;
      const lo=a.anchor,hi=lo+a.span,cnt=Math.max(1,Math.round(a.span*4)),pos=a.span>0?Math.max(0,Math.min(hi,d+250)-Math.max(lo,d-125))*4:(lo>=d-125&&lo<d+250?1:0);
      t+=ehit(h*m,1,1,c,ad)*(a.chance/100)*(a.level||1)*pos/cnt}
    const x=A('explosion');if(x){const lo=x.anchor,hi=lo+x.span,cnt=Math.max(1,Math.round(x.span*4)),bw=x.band_widths,e0=bw[0]/2,e1=e0+bw[1],e2=e1+bw[2],ov=(a,b)=>Math.max(0,Math.min(hi,b)-Math.max(lo,a));let w;
      if(x.span>0)w=[ov(d-e0,d+e0),ov(d-e1,d-e0)+ov(d+e0,d+e1),ov(d-e2,d-e1)+ov(d+e1,d+e2)].map(v=>v*4);
      else{const q=Math.abs(d-lo);w=[q<=e0?1:0,q>e0&&q<=e1?1:0,q>e1&&q<=e2?1:0]}
      w.forEach((n2,j)=>{if(n2)t+=ehit(h*x.damage_bands_percent[j]/100,1,1,c,ad)*(x.chance/100)*n2/cnt})}});
  return t/(G.cyc/(f.fps||30))
}

const ICON={"debuff_up":"dbu","strong":"203","weaken":"195","critical":"201","knockback":"207","weaken_immune":"213","zombie_killer":"260","survive":"199","warp_immune":"262","mini_wave":"293","slow":"198","knockback_immune":"216","barrier_breaker":"264","freeze":"197","freeze_immune":"214","curse_immune":"116","resistant":"204","wave_blocker":"218","massive_damage":"206","wave_immune":"210","double_bounty":"205","wave":"208","slow_immune":"215","strengthen":"196","counter_surge":"315","colossus_slayer":"297","behemoth_slayer":"302","attack_only":"202","sage_slayer":"319","dodge":"231","surge":"239","base_destroyer":"200","soulstrike":"300","curse":"289","toxic_immune":"237","explosion":"335","explosion_immune":"337","surge_immune":"243","mini_surge":"310","savage_blow":"229","shield_piercer":"296","production_speed":"396","t20":"47","t19":"45","t18":"43","t22":"51","t21":"49","t30":"109","t52":"235","t54":"241","single":"217","area":"211","omni_strike":"112","eva_killer":"110","insane_damage":"114","insanely_tough":"122","metal":"209","long_distance":"212","witch_killer":"258","conjure":"317","metal_killer":"321","drain_immune":"391"};
const ICONID={"1":"195","2":"197","3":"198","4":"202","5":"203","6":"204","7":"206","8":"207","9":"266","10":"196","11":"199","12":"200","13":"201","14":"260","15":"264","16":"205","17":"208","18":"43","19":"45","20":"47","21":"49","22":"51","23":"218","24":"53","29":"116","30":"109","44":"213","45":"214","46":"215","47":"216","48":"210","49":"262","50":"229","51":"231","52":"235","53":"237","54":"241","55":"243","56":"239","58":"296","59":"300","60":"289","62":"293","63":"297","64":"302","65":"310","66":"319","67":"335","68":"315","69":"337","72":"396","33":"219","34":"220","35":"221","36":"222","37":"223","38":"224","39":"225","40":"226","57":"294","41":"227","25":"92","26":"94","27":"96","31":"118","32":"120","61":"305","71":"393","70":"392"};

const SM={colossus_slayer:1.6,behemoth_slayer:2.5,witch_killer:5,eva_killer:5},DUR=['weaken','freeze','slow','curse'],MR={strong:[1.5,1.8],massive_damage:[3,4],insane_damage:[5,6]};
const rg=(v,f,d)=>{const lo=Math.min(...v),hi=Math.max(...v);return lo===hi?f(lo):d?f(hi)+'~'+f(lo):f(lo)+'~'+f(hi)},fx=(a,b,p)=>a+(b-a)*p/300;
// 과실 보정: 대상 속성마다 과실 0(없음)~300(최대). 선택한 속성이 있으면 그 속성만, 없으면 유닛의 대응 속성 전체
const FPof=(G,EN)=>{const R=EN.size?G.tr.filter(t=>EN.has(t)):G.tr;return R.length?R.map(t=>FR.includes(t)?300:0):[0]};
function det(a,P,cb){if(a.txt)return a.txt;if(a.key==='debuff_up')return a._ref;const x=[],ch=a.chance??a.dodge_chance,du=a.duration_frames??a.dodge_duration_frames;
  if(ch>0)x.push(`확률 ${ch}%`);
  if(du>0)x.push((DUR.includes(a.key)?rg(P.map(p=>Math.trunc(Math.floor(du*(1500+p)/1500)*(100+((cb||{})[{slow:18,freeze:19,weaken:20}[a.key]]||0))/100)),v=>+(v/30).toFixed(1)):+(du/30).toFixed(1))+'초');
  if(MR[a.key])x.push(rg(P.map(p=>fx(MR[a.key][0],MR[a.key][1],p)),v=>+v.toFixed(2))+'배');
  else if(a.key==='resistant')x.push('받는 피해 '+rg(P.map(p=>fx(1/4,1/5,p)),v=>'1/'+Math.round(1/v),1));
  else if(a.key==='insanely_tough')x.push('받는 피해 '+rg(P.map(p=>fx(1/6,1/7,p)),v=>'1/'+Math.round(1/v),1));
  else{const m=SM[a.key]??a.damage_multiplier??(a.boost_percent?1+a.boost_percent/100:a.attack_to_percent?a.attack_to_percent/100:0);if(m)x.push(`${+(+m).toFixed(2)}배`)}
  if(a.level>0&&/wave|surge/.test(a.key))x.push(`Lv.${a.level}`);
  if(/surge|explosion/.test(a.key)&&a.anchor!=null)x.push('생성 '+(a.span>0?`${a.anchor}~${a.anchor+a.span}`:a.anchor));return x.join(' · ')}
const header=q=>`<header><div class="bar"><a class="brand" href="index.html">냥코<span>연구소</span></a><form class="sf" action="index.html"><input name="q" type="search" value="${esc(q||'')}" placeholder="유닛 이름 검색" autocomplete="off"></form><button type="button" class="thm" onclick="thmTog()" title="${thmGet()==='dark'?'밝은 화면으로':'어두운 화면으로'}">${thmGet()==='dark'?'☀️':'🌙'}</button></div></header>`;
const TXT={multi_hit:'연',boss_wave_immune:'보',limited_attacks:'1',texp:'폭'};
const SPID={colossus:324,behemoth:325,sage:326,villain:384,witch:327,eva:328};

const nz=s=>String(s).toLowerCase().replace(/\s+/g,''),pad3=id=>String(id).padStart(3,'0');
// 이름 검색(초성 포함): nhas('드래곤','ㄷㄹㄱ')·nhas(이름,'드ㄹ곤') 모두 참. q 글자가 초성(ㄱ~ㅎ)이면 이름 글자의 첫소리와 비교
const CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const JONG=' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ';
function nhas(s,q){s=nz(s);q=nz(q);if(!q||s.includes(q))return true;
  // 입력 중인 마지막 글자의 받침은 다음 글자 첫소리일 수 있음('드랙' → '드래'+'ㄱ')
  const z=q.charCodeAt(q.length-1)-0xAC00;if(z>=0&&z<11172&&z%28){const j=JONG[z%28].trim();if(CHO.includes(j)&&nhas1(s,q.slice(0,-1)+String.fromCharCode(0xAC00+z-z%28)+j))return true}
  return nhas1(s,q)}
function nhas1(s,q){if(s.includes(q))return true;const a=[...s],b=[...q],n=b.length,sy=x=>{const k=x.charCodeAt(0)-0xAC00;return k>=0&&k<11172?k:-1};
  const lz=sy(b[n-1]),open=lz>=0&&lz%28===0;if(!/[ㄱ-ㅎ]/.test(q)&&!open)return false;
  // 글자 비교: 같음 / q가 초성이면 첫소리 같음 / 마지막 글자가 받침 없으면 받침만 다른 글자('드래고'→'드래곤')
  const eq=(x,y,last)=>{if(x===y)return true;const k=sy(x);if(k<0)return false;if(CHO.includes(y))return CHO[Math.floor(k/588)]===y;return last&&open&&k-k%28===lz};
  for(let i=0;i+n<=a.length;i++){let ok=true;for(let j=0;j<n;j++)if(!eq(a[i+j],b[j],j===n-1)){ok=false;break}if(ok)return true}return false}
const tAbs=u=>{const s=new Set(),tr=new Set();for(const t of u.talents||[]){const id=t.abilityId;if(TT[id])tr.add(TT[id]);
  else if(![32,71,31,70,25,26,27,61].includes(id))s.add(({10:'strengthen',13:'critical',50:'savage_blow',17:'wave',62:'mini_wave',56:'surge',65:'mini_surge',67:'explosion'})[id]||TK[id]||'t'+id)}return{s,tr}};
let UP=null;const getU=()=>UP||(UP=fetch('data/units.json').then(r=>r.json()).catch(()=>[]));
function attachSuggest(inp){
  const wrap=inp.closest('.sf'),box=document.createElement('div');box.className='sg';box.hidden=true;wrap.appendChild(box);let k=0;
  inp.addEventListener('input',async()=>{const q=nz(inp.value),my=++k;if(!q){box.hidden=true;return}
    const U=await getU();if(my!==k)return;const L=[];
    for(const u of U){const e=Object.entries(u.forms).find(([,f])=>nhas(f.name,q));if(e)L.push([u,e[1],e[0]])}
    box.innerHTML=L.slice(0,8).map(([u,f,k])=>`<a href="unit.html?id=${u.id}&f=${k}"><div class="pt">${u.id}<img src="img/u/${u.id}/${k-1}.png" alt="" onerror="this.remove()"></div><b>${esc(f.name)}</b><small>#${pad3(u.id)}</small></a>`).join('')+(L.length>8?`<a class="mo" href="index.html?q=${encodeURIComponent(inp.value)}">전체 ${L.length}건 보기</a>`:'')||'<div class="no">결과 없음</div>';
    box.hidden=false});
  inp.addEventListener('focus',()=>{if(box.innerHTML&&inp.value)box.hidden=false});
  document.addEventListener('click',e=>{if(!wrap.contains(e.target))box.hidden=true});
}
const getC=()=>fetch('data/combos.json').then(r=>r.json()).catch(()=>[]);
const cbTotals=(sel,list,uid)=>{const r={};for(const c of list)if(sel.has(c.id)&&(!c.x||c.x.includes(uid)))r[c.e]=(r[c.e]||0)+c.v;return r};
const getO=()=>fetch('data/orbs.json').then(r=>r.json()).catch(()=>null);
const orbSlots=u=>u.orbs?u.orbs.slotCount:((u.talents||[]).some(t=>t.kind==='ultra')?2:(u.talents||[]).length?1:0);

// 유닛 아이콘: 최종 진화 그림이 없으면 이전 진화 그림으로 차례대로 대체 (티어표 등에서 사용)
const uimg=(u,t,k)=>{const ks=Object.keys(u.forms).map(Number).sort((a,b)=>b-a),f=k?+k:ks[0],o=[f,...ks.filter(x=>x!==f)];
  return`<div class="pt">${t??u.id}<img src="img/u/${u.id}/${o[0]-1}.png" data-k="${o.slice(1).map(k=>k-1).join(',')}" alt="" loading="lazy" draggable="false" onerror="nextImg(this,${u.id})"></div>`};
function nextImg(el,id){const a=(el.dataset.k||'').split(',').filter(Boolean);if(!a.length){el.remove();return}el.dataset.k=a.slice(1).join(',');el.src=`img/u/${id}/${a[0]}.png`}
// 티어표 공통
const TIER_C={SSS:'#6c5ce7',SS:'#b82323',S:'#b8621b',A:'#b89d1b',B:'#337d33',C:'#236ab8',D:'#555'};
// 티어표 배지: Legend는 레전드 레어면 자동, Temp·New는 tiers.json "tags"{"유닛번호":["temp","new"]}에서 사이트 주인이 고름
// 순서 = 화면에 보이는 우선순위(Legend 다음). 아이콘을 가리지 않게 한 유닛에 최대 2개만 보임
const TRTAG=[['e3','3rd'],['e4','4th'],['tal','Talent'],['new','New'],['temp','Temp']];
const trBd=(u,tags)=>{const t=(tags&&tags[u.id])||[],L=[];if(u.forms[lastK(u)]?.rarity==='레전드 레어')L.push(['lr','Legend']);for(const[k,n]of TRTAG)if(t.includes(k))L.push([k,n]);return L.slice(0,2)};
// 티어표 업데이트 내역 한 줄 {d,id,a:이전 티어|null,b:새 티어|null,s:시리즈키} (예전 메모 {d,m}도 보여 줌)
const trT=t=>`<i class="tr-tp" style="background:${TIER_C[t]||'#555'}">${esc(t)}</i>`;
const trChg=x=>x.m!=null?`<em class="tr-cg m">${esc(x.m)}</em>`:x.a==null?`<em class="tr-cg">${trT(x.b)}</em>`:x.b==null?`<em class="tr-cg">${trT(x.a)}→<i class="tr-tp rm">제외</i></em>`:`<em class="tr-cg">${trT(x.a)}→${trT(x.b)}<b class="${TRK(x.b)<TRK(x.a)?'tr-au':'tr-ad'}">${TRK(x.b)<TRK(x.a)?'▲':'▼'}</b></em>`;
const TRK=t=>['SSS','SS','S','A','B','C','D'].indexOf(t);
const trBdH=(u,tags)=>{const L=trBd(u,tags);return L.length?`<i class="tr-bd">${L.map(([k,n])=>`<b class="b-${k}">${n}</b>`).join('')}</i>`:''};
const getTiers=()=>fetch('data/tiers.json?t='+Date.now(),{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('tiers.json '+r.status);return r.json()});

// ===== 가이드 페이지(육성·범용덱·기타순위표) 공통: data/guides.json =====
const getG=()=>fetch('data/guides.json?t='+Date.now(),{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('guides.json '+r.status);return r.json()});
const GTRID={red:33,floating:34,black:35,metal:36,angel:37,alien:38,zombie:39,relic:40,traitless:41,aku:57};
const GTR=['red','floating','black','metal','angel','alien','zombie','relic','aku','traitless'];
const gTrait=t=>`<span class="gd-tr"><img src="img/i/${ICONID[GTRID[t]]}.png" alt="" onerror="this.remove()">${esc(TR[t]||t)}</span>`;
// 그룹 제목: 직접 쓴 제목 > 냥콤보 이름 / 속성 아이콘
function gdHead(g,CM){const cs=(g.combos||[]).map(i=>CM.get(i)).filter(Boolean);
  const name=g.label||cs.map(c=>c.n).join(' & '),eff=cs.map(c=>c.t).join(' & ');
  return(g.trait?gTrait(g.trait):'')+(name?`<b>${esc(name)}</b>`:'')+(eff?`<small>${esc(eff)}</small>`:'')}
// 가이드 항목: 숫자면 최종 진화, [번호, 진화단계]면 그 단계
const gid=x=>Array.isArray(x)?x[0]:x,gfk=(u,x)=>Array.isArray(x)&&u.forms[x[1]]?String(x[1]):lastK(u);
const gdFace=(u,k)=>`${uimg(u,undefined,k)}<span>${esc(u.forms[k].name)}</span>`;
function gdCard(UM,x,rk,alts){const u=UM.get(gid(x));if(!u)return'';const k=gfk(u,x);
  return alts&&alts.length>1?`<button class="gd-c sw" data-alts="${alts.map(a=>gid(a)+':'+(Array.isArray(a)?a[1]:'')).join(',')}" data-i="0">${gdFace(u,k)}<i class="gd-sw">🔄</i></button>`
    :`<a class="gd-c" href="unit.html?id=${u.id}&f=${k}">${rk?`<i class="gd-rk${rk<=3?' m'+rk:''}">${rk}위</i>`:''}${gdFace(u,k)}</a>`}
// 본능 아이콘(유닛 상세 tIcon과 같은 규칙) — 육성 '추천 우선 본능' 섹션용
const TKEY2={10:'strengthen',13:'critical',50:'savage_blow',17:'wave',62:'mini_wave',56:'surge',65:'mini_surge',67:'explosion'};
function tIco(t){const id=t.abilityId,k=TKEY2[id]||TK[id]||'t'+id;return ICONID[id]?[`img/i/${ICONID[id]}.png`,`img/ability/${k}.png`]:ICON[k]?[`img/i/${ICON[k]}.png`,`img/ability/${k}.png`]:[`img/ability/${k}.png`,'']}
// 추천 우선 본능 한 줄: 순서 번호 + 유닛 카드 + 고른 본능(고른 순서대로) — guides.json 섹션 type:'talent', groups:[{ids:[유닛],tal:[tkey...]}]
function gdTal(UM,g,n){const x=g.ids[0],u=UM.get(gid(x));if(!u)return'';const M=new Map((u.talents||[]).map(t=>[tkey(t),t]));
  const ch=(g.tal||[]).map(k=>M.get(k)).filter(Boolean).map((t,j)=>{const [a,b]=tIco(t);return`<span class="gd-tk${t.kind==='ultra'?' u':''}"><b>${j+1}</b><img src="${a}" data-f="${b}" alt="" onerror="if(this.dataset.f){this.src=this.dataset.f;this.removeAttribute('data-f')}else this.remove()">${esc(t.label)}${t.kind==='ultra'?'<em>초본능</em>':''}</span>`}).join('');
  return`<div class="gd-trw"><i class="gd-tn">${n}</i>${gdCard(UM,x)}<div class="gd-tt">${ch||'<span class="gd-e">본능 준비 중</span>'}</div></div>`}
function gdRender(P,UM,CM){return`${P.sections.map(s=>`<section class="gd-s"><h2>${esc(s.title)}</h2>${s.desc?`<p class="gd-d">${esc(s.desc)}</p>`:''}${
  s.type==='rank'?`<div class="gd-cs">${(s.groups[0]?.ids||[]).map((id,i)=>gdCard(UM,id,i+1)).join('')}</div>`
  :s.type==='talent'?`<div class="gd-tl">${s.groups.filter(g=>g.ids&&g.ids.length).map((g,i)=>gdTal(UM,g,i+1)).join('')||'<span class="gd-e">준비 중이에요.</span>'}</div>`
  :s.type==='deck'?`<div class="gd-deck">${s.groups.map(g=>g.ids.length?gdCard(UM,g.ids[0],0,g.ids):'<div class="gd-c"></div>').join('')}</div>`
  :s.groups.map(g=>`<div class="gd-g"><div class="gd-gh">${gdHead(g,CM)}</div><div class="gd-cs">${g.ids.map(id=>gdCard(UM,id)).join('')||'<span class="gd-e">-</span>'}</div></div>`).join('')}</section>`).join('')}`}
// 덱 카드 눌러서 대체 캐릭터로 바꾸기
function gdSwap(e){const b=e.target.closest('.gd-c.sw');if(!b)return;const a=b.dataset.alts.split(','),i=(+b.dataset.i+1)%a.length,[id,f]=a[i].split(':'),u=GUM.get(+id);if(!u)return;
  b.dataset.i=i;b.innerHTML=`${gdFace(u,f&&u.forms[f]?f:lastK(u))}<i class="gd-sw">🔄</i>`;b.classList.toggle('alt',i>0)}
let GUM=new Map();
// 가이드 보기 페이지 한 번에 그리기: gdPage('growth', '#gd')
async function gdPage(key,sel){const [U,G,C]=await Promise.all([load(),getG(),getC()]);if(!U)return;U.forEach(u=>GUM.set(u.id,u));
  const CM=new Map(C.map(c=>[c.id,c])),P=G.pages[key];if(!P){$(sel).innerHTML='<p>내용이 아직 없어요.</p>';return}
  $(sel).innerHTML=`<div class="tr-top"><h1 class="rk-h">${esc(P.title)}</h1><span>${G.updated?G.updated+' 업데이트':''}</span></div>${P.desc?`<p class="tr-help">${esc(P.desc)}</p>`:''}${gdRender(P,GUM,CM)}`;
  $(sel).addEventListener('click',gdSwap)}

// ===== GitHub 저장 공통 (편집 페이지용). 토큰은 브라우저 localStorage에만 =====
const GH={repo:'FronTheFrost/nyanko',
  tok(){try{return localStorage.getItem('nyk_tok')||''}catch(e){return''}},
  setTok(v){try{v?localStorage.setItem('nyk_tok',v):localStorage.removeItem('nyk_tok')}catch(e){}},
  api(p){return`https://api.github.com/repos/${this.repo}/contents/${p}`},
  h(){return{Authorization:'Bearer '+this.tok(),Accept:'application/vnd.github+json'}},
  b64(s){const b=new TextEncoder().encode(s);let o='';for(let i=0;i<b.length;i+=8192)o+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(o)},
  async raw(p){const r=await fetch(this.api(p)+'?ref=main&t='+Date.now(),{headers:{...this.h(),Accept:'application/vnd.github.raw+json'},cache:'no-store'});if(!r.ok)throw r.status;return r.text()},
  async put(p,b64,msg){const g=await fetch(this.api(p)+'?ref=main&t='+Date.now(),{headers:this.h(),cache:'no-store'});let sha;if(g.ok)sha=(await g.json()).sha;else if(g.status!==404)throw g.status;
    const r=await fetch(this.api(p),{method:'PUT',headers:this.h(),body:JSON.stringify({message:msg,content:b64,sha,branch:'main'})});if(!r.ok)throw r.status},
  err:{401:'토큰이 틀렸거나 기한이 지났어요. ⚙에서 토큰을 다시 넣어 주세요.',403:'토큰에 쓰기 권한이 없어요. nyanko 저장소에 Contents 읽기/쓰기 권한을 줬는지 확인해 주세요.',404:'저장소를 찾지 못했어요. 토큰의 저장소 선택에 nyanko가 들어 있는지 확인해 주세요.',409:'다른 저장과 겹쳤어요. 한 번 더 눌러 주세요.',422:'GitHub가 요청을 거절했어요. 한 번 더 눌러 주세요.'},
  setupHtml(){return`<b>GitHub 저장 설정 (처음 한 번만)</b>
<ol><li><a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener" style="color:var(--ac)!important;text-shadow:none!important">GitHub 토큰 만들기 페이지</a>를 여세요.</li>
<li><b>Token name</b>: 아무 이름. <b>Expiration</b>: 원하는 기간(예: 1년).</li>
<li><b>Repository access</b> → <code>Only select repositories</code> → <code>nyanko</code> 선택.</li>
<li><b>Permissions</b> → Repository permissions → <code>Contents</code>를 <code>Read and write</code>로.</li>
<li><b>Generate token</b> → 나온 <code>github_pat_…</code> 글자를 복사해서 아래에 붙여 넣으세요.</li></ol>
<input id="tk" type="password" placeholder="github_pat_..." value="${esc(this.tok())}" autocomplete="off">
<p style="font-size:12px;color:var(--mu)">토큰은 이 기기의 브라우저에만 저장되고 사이트에는 올라가지 않아요. 티어표 편집과 같은 토큰을 써요.</p>`}};

// ===== 끌어서 옮기기 공통: 상자(.zd-z) 안의 카드(.zd-c)를 마우스는 바로, 터치는 꾹 누른 뒤 끌기 =====
function ZD(root,{onDrop,onTap}){let P=null,G=null,LX=0,LY=0,RAF=0;
  root.addEventListener('contextmenu',e=>{if(e.target.closest('.zd-c'))e.preventDefault()});
  root.addEventListener('pointerdown',e=>{const c=e.target.closest('.zd-c');if(!c||e.button>0)return;P={c,x:e.clientX,y:e.clientY,touch:e.pointerType==='touch',drag:false};LX=e.clientX;LY=e.clientY;
    if(P.touch)P.timer=setTimeout(()=>{if(P&&!P.drag)begin()},280)});
  addEventListener('pointermove',e=>{if(!P)return;LX=e.clientX;LY=e.clientY;
    if(!P.drag){if(Math.hypot(LX-P.x,LY-P.y)>8){if(P.touch){clearTimeout(P.timer);P=null}else begin()}return}
    e.preventDefault();G.style.left=LX+'px';G.style.top=LY+'px';place()});
  addEventListener('pointerup',()=>{if(!P)return;clearTimeout(P.timer);if(P.drag)end();else onTap&&onTap(P.c);P=null});
  addEventListener('pointercancel',()=>{if(!P)return;clearTimeout(P.timer);if(P.drag)end();P=null});
  document.addEventListener('touchmove',e=>{if(P&&P.drag)e.preventDefault()},{passive:false});
  function begin(){P.drag=true;G=P.c.cloneNode(true);G.className='te-ghost';G.style.left=LX+'px';G.style.top=LY+'px';document.body.appendChild(G);
    P.c.classList.add('drag');document.body.classList.add('te-dragging');try{navigator.vibrate&&navigator.vibrate(15)}catch(e){}
    const loop=()=>{if(!P||!P.drag)return;const m=90;if(LY<m)scrollBy(0,-Math.ceil((m-LY)/6));else if(LY>innerHeight-m)scrollBy(0,Math.ceil((LY-innerHeight+m)/6));place();RAF=requestAnimationFrame(loop)};RAF=requestAnimationFrame(loop)}
  function place(){const el=document.elementFromPoint(LX,LY),z=el&&el.closest('.zd-z');root.querySelectorAll('.zd-over').forEach(r=>r.classList.remove('zd-over'));if(!z||!root.contains(z))return;z.classList.add('zd-over');
    const cs=[...z.querySelectorAll('.zd-c:not(.drag)')],bf=cs.find(k=>{const r=k.getBoundingClientRect();return LY<r.top||(LY<r.bottom&&LX<r.left+r.width/2)})||null;
    if(P.c.nextSibling!==bf||P.c.parentNode!==z)z.insertBefore(P.c,bf)}
  function end(){cancelAnimationFrame(RAF);G&&G.remove();G=null;P.c.classList.remove('drag');document.body.classList.remove('te-dragging');root.querySelectorAll('.zd-over').forEach(r=>r.classList.remove('zd-over'));onDrop&&onDrop()}}
// 사이트 맨 아래 작은 표기(모든 페이지 자동). 게임 그림 권리는 PONOS, 데이터 출처 battlecatsinfo는 MIT 라이선스 조건이라 빼지 말 것(전문은 NOTICE.md)
addEventListener('DOMContentLoaded',()=>{if(!document.querySelector('.sitef'))document.body.insertAdjacentHTML('beforeend','<footer class="sitef">냥코연구소 · 비공식 팬 사이트<br>게임 그림 © PONOS Corp. · 데이터 <a href="https://github.com/battlecatsinfo" target="_blank" rel="noopener">battlecatsinfo</a></footer>')});
// 이미지 저장·공유(2026-12-20): 휴대폰에서 '지원하지 않는 형식'으로 저장이 안 되던 문제 → 파일 이름은 영문(nyanko-...png), 공유는 파일만(제목·글 안 붙임),
// 저장은 공유 창 대신 내려받기. 카카오톡 같은 앱 안 브라우저는 내려받기가 막혀 있을 수 있어서 미리보기 창에 그림을 띄워 '길게 눌러 저장'도 되게 함(imgSheet)
const imgName=(k,x='png')=>{const d=new Date(),z=v=>String(v).padStart(2,'0');return`nyanko-${k}-${d.getFullYear()}${z(d.getMonth()+1)}${z(d.getDate())}.${x}`};
// blob: 주소는 일부 휴대폰 브라우저(앱 안 브라우저 등)에서 '지원하지 않는 파일 형식'으로 거부돼서, 휴대폰은 data: 주소로 내려받고 미리보기 그림도 data: 주소로(길게 눌러 저장이 되게)
const imgData=b=>new Promise(ok=>{const f=new FileReader();f.onload=()=>ok(f.result);f.readAsDataURL(b)});
const isMob=()=>/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||isIOS();
const imgDown=async(b,fn)=>{const a=document.createElement('a'),m=isMob();a.href=m?await imgData(b):URL.createObjectURL(b);a.download=fn;a.type=b.type||'image/png';document.body.append(a);a.click();a.remove();if(!m)setTimeout(()=>URL.revokeObjectURL(a.href),60000)};
async function imgShr(b,fn){const f=new File([b],fn,{type:b.type||'image/png'});if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});return true}catch(e){return e.name==='AbortError'}}return false}
function isIOS(){return(/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1))}
async function imgSheet(b,fn,title){document.querySelector('.ims')?.remove();const mob=isMob(),u=mob?await imgData(b):URL.createObjectURL(b);
  document.body.insertAdjacentHTML('beforeend',`<div class="ims"><div class="ims-b"><div class="ims-h"><b>${esc(title||'이미지')}</b><button type="button" class="ims-x" aria-label="닫기">✕</button></div><img src="${u}" alt=""><p class="ims-t">${mob?'저장이 안 되면 그림을 <b>길게 눌러</b> 저장하세요.':''}</p><div class="ims-r">${navigator.canShare?'<button type="button" class="ims-s mn-ckb">공유하기</button>':''}<button type="button" class="ims-d mn-shb">${isIOS()?'사진에 저장':'이미지 저장'}</button></div></div></div>`);
  const m=document.querySelector('.ims'),cl=()=>{m.remove();if(!mob)URL.revokeObjectURL(u)};m.onclick=async e=>{if(e.target===m||e.target.closest('.ims-x'))return cl();
    if(e.target.closest('.ims-s'))await imgShr(b,fn);
    if(e.target.closest('.ims-d')){if(isIOS()){if(!await imgShr(b,fn))imgDown(b,fn)}else imgDown(b,fn)}}}

// ===== 스탯 비교(도감 → compare.html) 공통: 고른 캐릭 [[유닛 번호,진화,본능]...] 최대 3, localStorage nyk_cmp =====
const CMPMAX=3;
const cmpGet=()=>{try{const a=JSON.parse(localStorage.getItem('nyk_cmp'));return Array.isArray(a)?a.filter(x=>Array.isArray(x)&&x.length>=2).slice(0,CMPMAX).map(([i,k,m])=>[+i,String(k),String(m??'0')]):[]}catch(e){return[]}};
const cmpSet=a=>{try{localStorage.setItem('nyk_cmp',JSON.stringify(a))}catch(e){}};
const cmpUrl=a=>'compare.html#u='+a.map(x=>x.join('.')).join('_');
