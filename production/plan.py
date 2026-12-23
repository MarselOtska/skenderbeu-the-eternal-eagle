"""Generate measured preproduction drawings, before running Blender."""
import json,math
from PIL import Image,ImageDraw,ImageFont,ImageOps
from pathlib import Path
out=Path('plans')
names=['Passage','Portrait gallery','Chart room','Treasury','Memorial']
rooms=[]; exhibits=[]; route=[[0,-2,-26,6,0,-12,4,50],[.06,-1,-13,3,0,0,2.7,49],[.12,0,0,1.7,0,9,2,52]]
for i,name in enumerate(names):
 y=i*12
 rooms.append(dict(id=i,name=name,origin=[0,y,0],width=9,length=12,height=8,wall=.72,spring=3.5,portal=dict(radius=2.1,spring=3.1,depth=.68),window=[-4.5,y+5,3.55],lights=[[-4.8,y+5,4.2,1150],[1.5,y+5.9,4.9,540 if i!=3 else 350],[0,y+9,4.8,180]]))
 if i<4:
  w,h=[(3.2,2.47),(2.32,3.11),(3.1,2.68),(2.8,2.14)][i]
  exhibits.append(dict(id=['siege','portrait','chart','helmet'][i],position=[4.28,y+7,2.35],size=[w,h],focus=[.36,y+7,2.35]))
  a,b=[(.12,.28),(.28,.44),(.44,.60),(.60,.80)][i]
  for t,x,d,tx,ty,tz,fov in [(.22,-.65,3,2.5,8,2.12,51),(.5,-.88,5.95,3.9,8.75,2.24,49),(.7,-.55,7.15,3.65,9.3,2.15,49),(.9,-.08,10,.5,16,2,52),(1,0,12,0,21,2,52)]:
   route.append([round(a+(b-a)*t,4),x,y+d,1.7,tx,y+ty,tz,fov])
route.extend([[.88,0,54,1.78,0,65,2.7,50],[.96,0,59,1.94,0,72,3,49],[1,0,61.5,2.08,0,78,3,49]])
data=dict(units='metres',axes='Blender X right, Y forward, Z up. Three X,Z,-Y.',materials={'ashlar':['medieval_blocks_03',3.2,.83,0],'floor':['monastery_stone_floor',3.6,.74,0],'rib':['castle_brick_01',2.8,.78,0],'bronze':['patina',1,.5,.88],'iron':['iron',1,.56,.94],'parchment':['fiber',1,.9,0]},rooms=rooms,exhibits=exhibits,routeFormat='progress, eye XYZ, target XYZ, vertical FOV',route=route)
Path('architecture.json').write_text(json.dumps(data,indent=2))
ink='#eee3ce';dim='#bfb49e';red='#d85e54';light='#ffcd75'
def font(s):return ImageFont.truetype('/System/Library/Fonts/Supplemental/Georgia.ttf',s)
def txt(x,y,t,s=22,c=ink):d.text((x,y),t,fill=c,font=font(s))
def line(points,c=dim,w=2):d.line(points,fill=c,width=w)
def title(n,t):
 global im,d
 im=Image.new('RGB',(1800,950),'#131c20');d=ImageDraw.Draw(im)
 for x in range(50,1760,25):line([(x,190),(x,800)],'#1d292e',1)
 for y in range(190,810,25):line([(50,y),(1750,y)],'#1d292e',1)
 txt(60,40,'SKËNDERBEU     /     STUDY    %02d'%n,22,dim);txt(60,90,t,50)
 line([(60,842),(1740,842)]);txt(60,868,'THE MOUNTAINS REMEMBER     /     Conceptual museum     •     Dimensions in metres     /     Contemporary reconstruction',23)
def save(s):im.save(out/(s+'.png'))
for k,f in enumerate(['floor','section','cutaway','route','lights']):
 title(k+1,['Ground plan','Longitudinal section','Isometric cutaway','Camera and sight lines','Light positions'][k])
 for i,r in enumerate(rooms):
  x=150+i*300
  txt(x+10,229,'%02d   %s'%(i+1,r['name']),22)
  if k==2:
   def iso(a,b,z):return (175+a*23+b*15,490+a*3.25-b*10-z*23)
   a=i*12
   for pts,fill in [([(a,0,0),(a+12,0,0),(a+12,9,0),(a,9,0)],'#374547'), ([(a,9,0),(a+12,9,0),(a+12,9,3.5),(a,9,3.5)],'#495452')]:d.polygon([iso(*v) for v in pts],fill,ink,2)
   for b in (a,a+12):
    line([iso(b,0,0)]+[iso(b,4.5-4.5*math.cos(j*math.pi/40),3.5+4.5*math.sin(j*math.pi/40)) for j in range(41)]+[iso(b,9,0)],ink,5)
   line([iso(a,4.5,0),iso(a+12,4.5,0)],red,3)
  elif k==1:
   d.rectangle((x,379,x+300,579),outline=ink,width=3)
   d.rectangle((x,379,x+17,449),fill=dim);d.rectangle((x+105,444,x+145,525),outline=light,width=3)
   line([(x+115,444),(x+270,579)],light,3);txt(x+170,480,'41°',20,light)
   txt(x+24,390,'2.8 spandrel',17);txt(x+28,548,'5.2 portal',18)
   line([(x,537),(x+300,537)],red,3)
  else:
   d.rectangle((x,380,x+300,605),outline=ink,width=2)
   for yy in (380,588):d.rectangle((x,yy,x+300,yy+17),fill=dim)
   for yy in (380,545):d.rectangle((x,yy,x+17,yy+60),fill=dim)
   d.rectangle((x+105,379,x+145,399),fill='#131c20')
   if i<4:line([(x+141,585),(x+209,585)],light,6)
   if k==4:
    for m,(xx,yy,zz,power) in enumerate(r['lights']):
     u=150+yy*25;v=493+xx*25;d.ellipse((u-7,v-7,u+7,v+7),fill=light);txt(u-28,v-38,f'{power} W',15,light)
   if k==0:txt(x+85,321,'←   12.00   →');txt(x+65,635,'0.72 wall',18)
 if k==1:txt(65,616,'8.00 crown    /    3.50 vault spring    /    eye 1.70    /    2.10 portal radius    /    0.68 jamb depth')
 elif k!=2:
  pts=[(150+a[2]*25,493+a[1]*25)for a in route if a[2]>=0]
  if k!=4:line(pts,red,4)
  if k==3:
   for a in route[2:]:
    u,v=150+a[2]*25,493+a[1]*25;d.ellipse((u-5,v-5,u+5,v+5),fill=ink);line([(u,v),(u+(a[5]-a[2])*9,v+(a[4]-a[1])*9)],light,2)
  txt(55,480,'9.00',20);txt(95,715,'Entry  →      60.00 axial run    /    4.20 clear portals    /    1.60 slit width    /    orange indicates '+('emitters' if k==4 else 'exhibits or sight lines'))
 else:txt(110,762,'Vault radius 4.50     /     Heavy longitudinal walls and transverse arch ribs     /     Rear wall cut away')
 save(f)
title(6,'Material schedule')
for i,(name,meta) in enumerate(data['materials'].items()):
 x=75+i*278;src=meta[0];r=meta[2]
 if i<3:t=ImageOps.fit(Image.open('production/originals/'+src+'_diff_1k.jpg'),(255,370))
 else:t=ImageOps.colorize(Image.effect_noise((255,370),20),*[(('#392817','#b18f54')),('#161819','#505456'),('#b19971','#f8edd0')][i-3])
 im.paste(t,(x,278));txt(x,678,name.title(),26);txt(x,730,f'R {r}    M {meta[3]}',19,dim)
save('materials')
