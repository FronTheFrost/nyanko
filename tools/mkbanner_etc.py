from PIL import Image,ImageDraw,ImageFont,ImageOps
F='/home/claude/fonts/pretendard-1.3.9/package/dist/public/static/Pretendard-Black.otf'
S=2;W,H=860*S,240*S
im=Image.new('RGBA',(W,H),'#9a9a9a')
def put(p,flip,h,cx,bottom):
  s=Image.open(p).convert('RGBA')
  if flip:s=ImageOps.mirror(s)
  bb=s.split()[3].point(lambda a:255 if a>140 else 0).getbbox()
  sc=h/(bb[3]-bb[1]);s=s.resize((int(s.width*sc),int(s.height*sc)),Image.LANCZOS)
  bx=(bb[0]+bb[2])/2*sc;by=bb[3]*sc
  L=Image.new('RGBA',im.size,(0,0,0,0));L.paste(s,(int(cx-bx),int(bottom-by)));im.alpha_composite(L)
put('b53.png',True,H*0.98,W*0.28,H*0.99)      # 필리버스터: 왼쪽, 오른쪽을 보게 뒤집음
put('b836.png',False,H*0.94,W*0.70,H*0.99)   # 냥코 킹: 오른쪽, 왼쪽을 봄
d=ImageDraw.Draw(im);ft=ImageFont.truetype(F,int(40*S))
d.text((W/2,H-26*S),'기타',font=ft,fill=(255,255,255),anchor='mb',stroke_width=int(5*S),stroke_fill=(29,29,27))
m=Image.new('L',(W,H),0);ImageDraw.Draw(m).rounded_rectangle((0,0,W-1,H-1),radius=22*S,fill=255)
o=Image.new('RGBA',(W,H),(255,255,255,255));o.paste(im,(0,0),m)
ImageDraw.Draw(o).rounded_rectangle((2*S,2*S,W-1-2*S,H-1-2*S),radius=20*S,outline=(29,29,27),width=int(5*S))
o.convert('RGB').resize((860,240),Image.LANCZOS).save('etc.jpeg',quality=92)
