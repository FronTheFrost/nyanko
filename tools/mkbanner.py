from PIL import Image,ImageDraw,ImageFont,ImageFilter
import math
F='/home/claude/fonts/pretendard-1.3.9/package/dist/public/static/Pretendard-'
def font(w,s):return ImageFont.truetype(F+w+'.otf',s)
def banner(out,sprite,title,sub,c1,c2,acc,uname):
  S=2;W,H=860*S,240*S
  bg=Image.new('RGB',(W,H),c1);px=bg.load()
  # radial gradient c2 center-right -> c1 edges
  cx,cy=W*0.72,H*0.55;R=W*0.62
  g=Image.new('L',(W//8,H//8))
  gp=g.load()
  for y in range(H//8):
    for x in range(W//8):
      d=math.hypot(x*8-cx,(y*8-cy)*1.6)/R;gp[x,y]=int(255*max(0,1-d))
  g=g.resize((W,H),Image.BILINEAR)
  bg=Image.composite(Image.new('RGB',(W,H),c2),bg,g)
  # light rays
  ray=Image.new('L',(W,H),0);rd=ImageDraw.Draw(ray)
  for i in range(18):
    a=i*2*math.pi/18;b=a+math.pi/36
    rd.polygon([(cx,cy),(cx+3000*math.cos(a),cy+3000*math.sin(a)),(cx+3000*math.cos(b),cy+3000*math.sin(b))],fill=38)
  bg=Image.composite(Image.new('RGB',(W,H),(255,255,255)),bg,ray)
  # sprite
  sp=Image.open(sprite).convert('RGBA');sp=sp.crop(sp.getbbox());pd=Image.new('RGBA',(sp.width+80,sp.height+80),(0,0,0,0));pd.paste(sp,(40,40));sp=pd
  th=int(H*1.12);sc=th/sp.height;sp=sp.resize((int(sp.width*sc),th),Image.LANCZOS)
  sx=int(W*0.70-sp.width/2);sy=H-sp.height+int(H*0.06)
  # soft glow behind sprite
  al=sp.split()[3].filter(ImageFilter.GaussianBlur(18*S//2))
  glow=Image.new('RGBA',sp.size,(255,255,255,0));glow.putalpha(al.point(lambda v:min(255,v*1.4)))
  bg=bg.convert('RGBA');bg.alpha_composite(glow,(sx,sy));bg.alpha_composite(sp,(sx,sy))
  d=ImageDraw.Draw(bg)
  # title
  ft=font('Black',int(66*S));fs=font('ExtraBold',int(26*S));fn=font('ExtraBold',int(19*S))
  tx=int(46*S);ty=int(40*S)
  d.text((tx,ty),title,font=ft,fill=(255,255,255),stroke_width=int(7*S),stroke_fill=(29,29,27))
  tb=d.textbbox((tx,ty),title,font=ft,stroke_width=int(7*S))
  # sub chip
  cw=d.textlength(sub,font=fs)+30*S;cy0=tb[3]+12*S
  d.rounded_rectangle((tx,cy0,tx+cw,cy0+44*S),radius=22*S,fill=acc,outline=(29,29,27),width=int(3.5*S))
  d.text((tx+15*S,cy0+7*S),sub,font=fs,fill=(29,29,27))
  # unit name tag bottom-left
  nw=d.textlength(uname,font=fn)+26*S;ny=cy0+44*S+12*S
  d.rounded_rectangle((tx,ny,tx+nw,ny+36*S),radius=8*S,fill=(29,29,27))
  d.text((tx+13*S,ny+6*S),uname,font=fn,fill=acc)
  # frame like game banners: black rounded border, white outside corners
  m=Image.new('L',(W,H),0);ImageDraw.Draw(m).rounded_rectangle((0,0,W-1,H-1),radius=22*S,fill=255)
  out_im=Image.new('RGBA',(W,H),(255,255,255,255));out_im.paste(bg,(0,0),m)
  ImageDraw.Draw(out_im).rounded_rectangle((2*S,2*S,W-1-2*S,H-1-2*S),radius=20*S,outline=(29,29,27),width=int(5*S))
  out_im.convert('RGB').resize((860,240),Image.LANCZOS).save(out,quality=92)
banner('million.jpeg','s89.png','밀리언 아서','콜라보','#3b1d5e','#e8b84a','#FFD43B','귀화형 니무에')
banner('dpoker.jpeg','s90.png','드래곤 포커','콜라보','#0f4a3c','#57c9a0','#FFD43B','SSS원왕')
