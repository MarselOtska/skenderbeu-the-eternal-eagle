from PIL import Image,ImageOps,ImageFilter,ImageEnhance,ImageChops
from pathlib import Path
import re,random
raw=Path('production/originals')
art=Path('public/art')
flag=(raw/'flag.svg').read_text()
eagle=re.sub(r'<rect.*?/>','',flag).replace('width="700" height="500"','viewBox="160 45 380 410"').replace('#000','#f5efe0')
(art/'eagle.svg').write_text(eagle)
for name in ['portrait','chart','siege','helmet','crespi']:
 im=Image.open(raw/(name+'.jpg')).convert('RGB');im.thumbnail((1750,1900));im.save(art/(name+'.webp'),quality=92)
 if name=='portrait':
  # Contemporary, hand-directed relighting study, leaving the documented outline intact
  import numpy as np
  a=np.asarray(im).astype(float);h,w,_=a.shape; y,x=np.mgrid[0:h,0:w];x=x/w;y=y/h
  key=np.exp(-((x-.58)**2+(y-.32)**2)/.26)
  light=(.51+.65*key)*np.clip((y-.01)*15,0,1)
  surface=np.random.default_rng(59).normal(0,1.8,(h,w))+1.55*np.sin(x*w*1.83)+1.4*np.cos(y*h*1.91)
  a=a*light[:,:,None]*[1,.965,.925]+surface[:,:,None]+[5,5,4]
  Image.fromarray(a.clip(0,255).astype('uint8')).save(art/'study.webp',quality=93)
for key in ['fortress','horizon','gate','gallery','archive','object','memorial']:
 src=Path('plans',key+'.png')
 if src.exists():
  im=Image.open(src).convert('RGB');im.save(art/(key+'.webp'),quality=94)
for name,src in zip(['ashlar','floor','rib'],['medieval_blocks_03','monastery_stone_floor','castle_brick_01']):
 for tp in ['diff','nor_gl','rough']:
  im=Image.open(raw/(src+'_'+tp+'_1k.jpg')).convert('RGB')
  if tp=='diff':im=ImageEnhance.Color(im).enhance(.5)
  im.save('public/world/'+name+'-'+tp+'.webp',quality=83)
