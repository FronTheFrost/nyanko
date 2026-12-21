from PIL import Image,ImageDraw,ImageFont
F='/home/claude/fonts/pretendard-1.3.9/package/dist/public/static/Pretendard-Black.otf'
def banner(out,sprite,title,bgc):
  S=2;W,H=860*S,240*S
  im=Image.new('RGBA',(W,H),bgc)
  sp=Image.open(sprite).convert('RGBA');sp=sp.crop(sp.getbbox())
  th=int(H*0.96);sc=th/sp.height;sp=sp.resize((int(sp.width*sc),th),Image.LANCZOS)
  im.alpha_composite(sp,(int(W/2-sp.width/2),H-th))
  d=ImageDraw.Draw(im);ft=ImageFont.truetype(F,int(40*S))
  d.text((W/2,H-26*S),title,font=ft,fill=(255,255,255),anchor='mb',stroke_width=int(5*S),stroke_fill=(29,29,27))
  m=Image.new('L',(W,H),0);ImageDraw.Draw(m).rounded_rectangle((0,0,W-1,H-1),radius=22*S,fill=255)
  o=Image.new('RGBA',(W,H),(255,255,255,255));o.paste(im,(0,0),m)
  ImageDraw.Draw(o).rounded_rectangle((2*S,2*S,W-1-2*S,H-1-2*S),radius=20*S,outline=(29,29,27),width=int(5*S))
  o.convert('RGB').resize((860,240),Image.LANCZOS).save(out,quality=92)
banner('million.jpeg','s89.png','밀리언 아서','#c9b8e6')
banner('dpoker.jpeg','s90.png','드래곤 포커','#a9d9c4')
