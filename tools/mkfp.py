# 사이트 아이콘(img/u) → 비교용 지문 data/icon_fp.json
# 회색 20x15(평균 빼고 길이 1로 맞춘 뒤 ×127 정수) + 색 8x6 RGB 평균(0~255). base64로 묶음
import cv2,numpy as np,json,os,base64
import sys;R=sys.argv[1] if len(sys.argv)>1 else '.'
U=json.load(open(f'{R}/data/units.json'))
GW,GH,CW,CH=20,15,8,6
def load(p):
  ic=cv2.imread(p,cv2.IMREAD_UNCHANGED)
  if ic is None:return None
  if ic.ndim==2: ic=cv2.cvtColor(ic,cv2.COLOR_GRAY2BGR)
  if ic.shape[2]==4: a=ic[:,:,3:4]/255.;ic=(ic[:,:,:3]*a+255*(1-a)).astype(np.uint8)
  return ic[3:-3,3:-3]
def gfp(bgr):
  g=cv2.cvtColor(bgr,cv2.COLOR_BGR2GRAY);g=cv2.resize(g,(GW,GH),interpolation=cv2.INTER_AREA).astype(np.float32).ravel();g-=g.mean();g/=np.linalg.norm(g)+1e-6
  return np.clip(np.round(g*127*4),-127,127).astype(np.int8)  # 값이 작아서 4배 키움(비교엔 상관없음)
def cfp(bgr):
  c=cv2.resize(cv2.cvtColor(bgr,cv2.COLOR_BGR2RGB),(CW,CH),interpolation=cv2.INTER_AREA);return c.astype(np.uint8).ravel()
ids=[];G=[];C=[]
for u in U:
  for k in sorted(u['forms'],key=int):
    im=load(f"{R}/img/u/{u['id']}/{int(k)-1}.png")
    if im is None:continue
    ids.append([u['id'],int(k)]);G.append(gfp(im));C.append(cfp(im))
G=np.stack(G);C=np.stack(C)
out={"v":1,"gw":GW,"gh":GH,"cw":CW,"ch":CH,"ids":ids,"g":base64.b64encode(G.tobytes()).decode(),"c":base64.b64encode(C.tobytes()).decode()}
json.dump(out,open(f'{R}/data/icon_fp.json','w'),separators=(',',':'))
print(len(ids),os.path.getsize(f'{R}/data/icon_fp.json'))
