// 유닛 움직임(애니메이션) 재생기. 자료: img/a/{id}/a.json(진화별 [imgcut,mamodel,이동,대기,공격,넉백]) + img/a/{id}/c{형태}.png (battlecatsinfo/img에서 복사)
// 계산 방식은 battlecatsinfo anim.min.js(MIT, BCU 이식)와 같게 맞춤. 전역 이름은 ANV 하나만 씀(common.js와 충돌 방지)
const ANV=(()=>{
const SRC='img/a/',JC={},IC={};
const ln=s=>s.split('\n').map(x=>x.trim()),nums=(s,k)=>s.split(',').slice(0,k).map(Number);
function pCut(s){const l=ln(s),n=+l[3],r=[];for(let i=0;i<n;i++)r.push(nums(l[4+i],4));return r}
function pModel(s){const l=ln(s),n=+l[2],p=[];for(let i=0;i<n;i++)p.push(nums(l[3+i],13));
  const ints=nums(l[3+n],3),m=+l[4+n]||0,cf=[];for(let i=0;i<m;i++)cf.push(nums(l[5+n+i],6));return{p,ints,cf}}
function pAnim(s){const l=ln(s),n=+l[2],ps=[];let i=3;
  for(let j=0;j<n;j++){const h=l[i++].split(','),t=+h[1],lp=+h[2],c=+l[i++],mv=[];
    for(let q=0;q<c;q++){const v=l[i++].split(',').map(Number);mv.push({f:v[0],v:v[1]<0&&t===2?0:v[1],e:v[2]||0,p:v[3]||0})}
    const off=mv.length&&lp!==1?-mv[0].f:0;for(const m of mv)m.f+=off;
    const fir=mv.length?mv[0].f:0,max=mv.length?mv.at(-1).f:0;
    ps.push({id:+h[0],t,lp,mv,off,fir,max,gm:lp!==-1?(lp>1?fir+(max-fir)*lp-off:max-off):max-Math.min(off,0)})}
  return{ps,max:Math.max(1,...ps.map(p=>p.gm))}}
// 부품 상태
function reset(M,E){const N=M.p.length;M.p.forEach((a,i)=>{const e=E[i]||(E[i]={});Object.assign(e,{par:a[0]<=-1||a[0]>=N?-1:a[0],id:a[1],img:a[2],z:a[3]*N+i,x:a[4],y:a[5],px:a[6],py:a[7],sx:a[8],sy:a[9],an:a[10],op:a[11],gl:a[12],gs:M.ints[0],hf:1,vf:1})})}
function alter(M,E,i,t,v){const e=E[i],a=M.p[i],N=E.length,I=M.ints;switch(t){
  case 0:e.par=v>=0&&v<N&&v!==i?Math.floor(v):0;break;case 1:e.id=Math.floor(v);break;case 2:e.img=Math.floor(v);break;case 3:e.z=Math.floor(v*N+i);break;
  case 4:e.x=a[4]+v;break;case 5:e.y=a[5]+v;break;case 6:e.px=a[6]+v;break;case 7:e.py=a[7]+v;break;
  case 8:e.sx=a[8]*v/I[0];e.sy=a[9]*v/I[0];break;case 9:e.sx=a[8]*v/I[0];break;case 10:e.sy=a[9]*v/I[0];break;
  case 11:e.an=a[10]+v;break;case 12:e.op=v*a[11]/I[2];break;case 13:e.hf=v===0?1:-1;break;case 14:e.vf=v===0?1:-1;break;case 53:e.gs=v;break}}
function e3(mv,j,x){let lo=j,hi=j;for(let b=j-1;b>=0&&mv[b].e===3;b--)lo=b;for(let b=j+1;b<mv.length&&mv[hi=b].e===3;b++);
  let s=0;for(let a=lo;a<=hi;a++){let g=4096*mv[a].v;for(let b=lo;b<=hi;b++)if(a!==b)g*=(x-mv[b].f)/(mv[a].f-mv[b].f);s+=g}return Math.floor(s/4096)}
function pUpd(M,E,P,D){const mv=P.mv,n=mv.length;
  for(let j=0;j<n;j++){const m=mv[j];if(D===m.f)alter(M,E,P.id,P.t,m.v);
    else if(j<n-1&&D>m.f&&D<mv[j+1].f){if(P.t>1){const q=mv[j+1];let o=(D-m.f)/(q.f-m.f);
        if(m.e===1||P.t===13||P.t===14)o=0;else if(m.e===2)o=m.p>=0?1-Math.sqrt(1-Math.pow(o,m.p)):Math.sqrt(1-Math.pow(1-o,-m.p));
        else if(m.e===3){alter(M,E,P.id,P.t,e3(mv,j,D));break}else if(m.e===4)o=m.p>0?1-Math.cos(o*Math.PI/2):m.p<0?Math.sin(o*Math.PI/2):(1-Math.cos(o*Math.PI))/2;
        const d=q.v-m.v,r=P.t===2&&d<0?Math.ceil(d*o+m.v):d*o+m.v;alter(M,E,P.id,P.t,Math.floor(r));break}
      if(P.t===0)alter(M,E,P.id,P.t,m.v)}}
  if(n&&D>mv[n-1].f)alter(M,E,P.id,P.t,mv[n-1].v)}
// f번째 프레임으로 진행(0이면 처음 상태로 되돌린 뒤 적용). 반복 재생은 f를 max+1로 나눈 나머지
function step(M,A,E,f,rot){if(rot)f%=A.max+1;if(f===0)reset(M,E);
  for(const P of A.ps){const lp=P.lp,mx=P.max,fi=P.fir,rg=mx-fi;let D;
    if(rot||lp===-1){const b=lp===-1?mx:A.max+1;D=b===0?0:(f+P.off)%b}else D=f+P.off;
    if(lp>0&&rg!==0){if(D>fi+lp*rg){if(P.mv.length)alter(M,E,P.id,P.t,P.mv.at(-1).v);continue}if(D>fi)D=D<fi+lp*rg?fi+(D-fi)%rg:mx}
    pUpd(M,E,P,D)}}
// 그리기용 행렬(BCU transform과 같은 순서)
const size=(M,E,i)=>{const e=E[i],k=1/M.ints[0],s=[e.sx*e.gs*k*k,e.sy*e.gs*k*k];if(e.par>=0){const p=size(M,E,e.par);s[0]*=p[0];s[1]*=p[1]}return s};
const opa=(M,E,i)=>{const e=E[i];if(e.op===0)return 0;const o=e.op/M.ints[2];return e.par>=0?opa(M,E,e.par)*o:o};
function base(M,E){const k=1/M.ints[0],c=M.cf[0];if(!c)return[1,1];const r=c[0];if(r===-1||r===0)return[M.p[r<0?0:r][8]*k,M.p[r<0?0:r][9]*k];
  let s=[Math.sign(M.p[r][8]),Math.sign(M.p[r][9])],p=E[r].par;while(p>=0){s[0]*=Math.sign(M.p[p][8]);s[1]*=Math.sign(M.p[p][9]);p=E[p].par}return[s[0]*M.p[r][8]*k,s[1]*M.p[r][9]*k]}
function tf(M,E,i,m){const e=E[i];if(e.par>=0)tf(M,E,e.par,m);
  if(i!==0){const s=e.par>=0?size(M,E,e.par):[1,1];m.translateSelf(s[0]*e.x,s[1]*e.y);m.scaleSelf(e.hf,e.vf)}
  else{const c=M.cf[0];if(c){const b=base(M,E);m.translateSelf(-b[0]*c[2],-b[1]*c[3])}const s=size(M,E,0);m.translateSelf(s[0]*e.px,s[1]*e.py)}
  if(e.an)m.rotateSelf(360*e.an/M.ints[1]);return m}
// 한 프레임의 그릴 목록 [{m(행렬),c(조각),x,y,w,h,o(투명도),g(빛)}]
function list(U){const{M,E,C}=U,out=[],ord=E.map((e,i)=>i).sort((a,b)=>E[a].z-E[b].z||a-b);
  for(const i of ord){const e=E[i];if(e.img<0||e.id<0||!C[e.img])continue;const o=opa(M,E,i);if(o<.002)continue;
    const s=size(M,E,i),c=C[e.img];out.push({m:tf(M,E,i,new DOMMatrix()),c,x:-e.px*s[0],y:-e.py*s[1],w:c[2]*s[0],h:c[3]*s[1],o:Math.min(1,o),g:e.gl})}return out}
function bbox(L,B){for(const d of L)for(const[x,y]of[[d.x,d.y],[d.x+d.w,d.y],[d.x,d.y+d.h],[d.x+d.w,d.y+d.h]]){const p=d.m.transformPoint({x,y});B[0]=Math.min(B[0],p.x);B[1]=Math.min(B[1],p.y);B[2]=Math.max(B[2],p.x);B[3]=Math.max(B[3],p.y)}return B}
// 빛 부품(glow 1=더하기, 3=스크린)은 게임에선 검은 바탕이 배경에 더해져 안 보이지만, 투명 캔버스에선 검은 네모로 보임
// → 밝기를 투명도로 바꾼 그림(gsheet)을 따로 만들어 씀. 불투명 배경 위에선 게임과 같은 결과
function gsheet(img){const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0);
  const d=x.getImageData(0,0,c.width,c.height),p=d.data;for(let i=0;i<p.length;i+=4){const m=Math.max(p[i],p[i+1],p[i+2]);if(!m){p[i+3]=0;continue}p[i+3]=p[i+3]*m/255;const k=255/m;p[i]*=k;p[i+1]*=k;p[i+2]*=k}x.putImageData(d,0,0);return c}
function paint(ctx,L,U,T){for(const d of L){ctx.setTransform(T.multiply(d.m));ctx.globalAlpha=d.o;ctx.globalCompositeOperation=d.g===1?'lighter':d.g===3?'screen':d.g===2?'multiply':'source-over';const img=d.g===1||d.g===3?U.gimg:U.img;
  const w=Math.abs(d.w),h=Math.abs(d.h);if(w<.01||h<.01)continue;if(d.w<0||d.h<0){ctx.translate(d.x,d.y);ctx.scale(Math.sign(d.w)||1,Math.sign(d.h)||1);ctx.drawImage(img,d.c[0],d.c[1],d.c[2],d.c[3],0,0,w,h)}else ctx.drawImage(img,d.c[0],d.c[1],d.c[2],d.c[3],d.x,d.y,w,h)}
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}
// 불러오기: 유닛 하나의 a 파일은 한 번만 받음
const getJ=id=>JC[id]||(JC[id]=fetch(SRC+id+'/a.json').then(r=>{if(!r.ok)throw new Error('없음');return r.json()}).catch(e=>{delete JC[id];throw e}));
const getI=(id,fi)=>{const k=id+'/'+fi;return IC[k]||(IC[k]=new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>{delete IC[k];no(new Error('그림 없음'))};i.src=SRC+id+'/c'+fi+'.png'}))};
async function open(id,fi){const[j,img]=await Promise.all([getJ(id),getI(id,fi)]);const r=j[fi];if(!r||r.length<6)throw new Error('없음');
  const M=pModel(r[1]),C=pCut(r[0]),A=[2,3,4,5].map(x=>pAnim(r[x]));
  // 이동·대기·넉백을 미리 돌려 보고 몸 크기를 정함(공격 이펙트는 커서 빼고, 화면에 여유를 둠). 동작을 바꿔도 크기·바닥 위치가 그대로
  const B=[1e9,1e9,-1e9,-1e9],E=[],U={M,C,E,img,A,gimg:M.p.some(a=>a[12]===1||a[12]===3)?gsheet(img):img};for(const a of [A[0],A[1],A[3]]){const n=Math.min(a.max,600);for(let f=0;f<=n;f++){step(M,a,E,f,false);bbox(list(U),B)}}
  U.B=B[0]<B[2]?B:[-50,-100,50,10];return U}
// 캔버스 c에 U의 a번 동작 f프레임을 그림. 배경 투명
// v={z:배율, x,y:화면 폭·높이 대비 이동, ux·uy:그림 좌표 단위 이동(넉백)} — 없으면 기본 맞춤. 확대는 몸 가운데를 기준으로
function draw(c,U,a,f,v){const A=U.A[a];if(f===0||U.la!==a||U.lf!==f-1){for(let i=0;i<=f;i++)step(U.M,A,U.E,i,true)}else step(U.M,A,U.E,f,true);U.la=a;U.lf=f;
  const ctx=c.getContext('2d'),[x0,y0,x1,y1]=U.B,pd=8,s=Math.min(3*c.width/360,.62*Math.min((c.width-pd*2)/(x1-x0),(c.height-pd*2)/(y1-y0)));
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,c.width,c.height);
  const z=v&&v.z||1,cx=c.width/2+(v&&v.x||0)*c.width+(v&&v.ux||0)*s*z,cy=c.height-pd-(y1-y0)/2*s+(v&&v.y||0)*c.height+(v&&v.uy||0)*s*z,S=s*z;
  const T=new DOMMatrix().translate(cx-(x0+x1)/2*S,cy-(y0+y1)/2*S).scale(S);paint(ctx,list(U),U,T);
  // 돌려주는 값: 유닛 위치(그림 원점 = 게임 속 유닛 좌표)의 캔버스 좌표와 배율. 넉백의 위아래(uy)는 빼서 땅 높이로
  return{ox:cx-(x0+x1)/2*S,oy:cy-(y0+y1)/2*S-(v&&v.uy||0)*s*z,S}}
return{open,draw,len:(U,a)=>U.A[a].max+1,size:U=>[U.B[2]-U.B[0],U.B[3]-U.B[1]]}})();
