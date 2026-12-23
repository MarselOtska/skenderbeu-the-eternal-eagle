"""blender -b --factory-startup -t 5 -P production/museum.py
SLICE=1 builds only the portrait gallery. RENDER and BAKE default on."""
import bpy as b, bmesh, json, os, math, sys, time
from pathlib import Path
from mathutils import Vector
from math import sin,cos,pi
P=Path.cwd();raw=P/'production/raw';dest=P/'public/world'
spec=json.loads((P/'architecture.json').read_text())
sliceOnly=os.getenv('SLICE')=='1'
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene;s.render.engine='CYCLES';s.cycles.samples=10;s.cycles.max_bounces=4;s.cycles.use_denoising=True
s.render.resolution_x=1280;s.render.resolution_y=760;s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG';s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
s.world=b.data.worlds.new('Cool open sky')
sky=s.world.node_tree.nodes.get('Background');sky.inputs[0].default_value=(.51,.64,.82,1);sky.inputs[1].default_value=.48
def collection(name):
 c=b.data.collections.new(name);s.collection.children.link(c);return c
static=collection('01 • Masonry');dyn=collection('02 • Exhibition');lights=collection('03 • Illumination');cams=collection('04 • Route')
def active(o):
 b.ops.object.select_all(action='DESELECT');o.select_set(True);b.context.view_layer.objects.active=o
def material(key,color,rough=.8,metal=0):
 m=b.data.materials.new(key);m.diffuse_color=(*color,1)
 tree=m.node_tree;nodes=tree.nodes;bs=nodes.get('Principled BSDF')
 bs.inputs['Base Color'].default_value=(*color,1);bs.inputs['Roughness'].default_value=rough;bs.inputs['Metallic'].default_value=metal
 def connect(a,x,z,y):tree.links.new(a.outputs[x],z.inputs[y])
 def image(path,linear=False):
  t=nodes.new('ShaderNodeTexImage');t.image=b.data.images.load(str(path),check_existing=True)
  if linear:t.image.colorspace_settings.name='Non-Color'
  uv=nodes.new('ShaderNodeUVMap');uv.uv_map='Surface';connect(uv,0,t,0);return t
 if key in ['floor','ashlar','rib']:
  code=spec['materials'][key][0]
  for tp in ['diff','nor_gl','rough']:
   t=image(P/'production/originals'/(code+'_'+tp+'_1k.jpg'),tp!='diff')
   if tp=='nor_gl':
    norm=nodes.new('ShaderNodeNormalMap');norm.uv_map='Surface';norm.inputs[0].default_value=.68;connect(t,0,norm,1);connect(norm,0,bs,'Normal')
   else:connect(t,0,bs,'Base Color' if tp=='diff' else 'Roughness')
 elif key in ['bronze','iron','parchment']:
  n=nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=58
  ramp=nodes.new('ShaderNodeValToRGB');ramp.color_ramp.elements[0].color=(*[x*.38 for x in color],1);ramp.color_ramp.elements[1].color=(*color,1)
  connect(n,0,ramp,0);connect(ramp,0,bs,0)
  bump=nodes.new('ShaderNodeBump');bump.inputs['Distance'].default_value=.002;connect(n,0,bump,'Height');connect(bump,0,bs,'Normal')
  span=nodes.new('ShaderNodeMapRange');span.inputs[3].default_value=rough-.12;span.inputs[4].default_value=rough+.1;connect(n,0,span,0);connect(span,0,bs,'Roughness')
 elif key.startswith('Art'):
  t=image(P/'production/originals'/(key[3:]+'.jpg'));connect(t,0,bs,0);connect(t,0,bs,'Emission Color');bs.inputs['Emission Strength'].default_value=.24
 return m
mats={k:material(k,c,*spec['materials'][k][2:])for k,c in dict(ashlar=(.36,.33,.31),floor=(.21,.2,.17),rib=(.48,.44,.37),bronze=(.45,.24,.085),iron=(.09,.088,.08),parchment=(.83,.72,.55)).items()}
# Mesh construction with metric surface UVs. Extrude each true arch rather than intersecting a rectangular doorway.
def mesh(name,verts,faces,key,coll=static,flip=False):
 data=b.data.meshes.new(name);data.from_pydata(verts,[],faces);data.update()
 o=b.data.objects.new(name,data);coll.objects.link(o);data.materials.append(mats[key])
 if coll==static:parts.append(o)
 if len(faces)>1:
  bm=bmesh.new();bm.from_mesh(data);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(data);bm.free()
 uv=data.uv_layers.new(name='Surface');scale=spec['materials'].get(key,[0,1])[1]
 for face in data.polygons:
  axis=max(range(3),key=lambda j:abs(face.normal[j]))
  for j in face.loop_indices:
   x,y,z=data.vertices[data.loops[j].vertex_index].co
   u,v=[(y,z),(x,z),(x,y)][axis];uv.data[j].uv=(u/scale,v/scale)
 return o
def prism(poly,a,b1,key='ashlar'):
 n=len(poly);verts=[(x,y,z)for y in (a,b1)for x,z in poly]
 return mesh(key,verts,[tuple(range(n)),tuple(range(n,2*n))]+[(j,(j+1)%n,(j+1)%n+n,j+n)for j in range(n)],key)
def box(x,y,z,w,l,h,key='ashlar'):
 return prism([(x-w/2,z-h/2),(x+w/2,z-h/2),(x+w/2,z+h/2),(x-w/2,z+h/2)],y-l/2,y+l/2,key)
def arch(d,r,spring,thick,depth,key,count=22,cap=None):
 if key=='ashlar':
  # Continuous masonry. Separate wedges would each be bevelled, scoring false grooves across the wall.
  ring=lambda radius:[(radius*cos(j*pi/count),spring+radius*sin(j*pi/count))for j in range(count+1)]
  prism(ring(r)+([(-r,cap),(r,cap)] if cap else ring(r+thick)[::-1]),d-depth/2,d+depth/2,key);return
 for j in range(count):
  a=j*pi/count;t=(j+1)*pi/count
  pt=lambda u,h:(h*cos(u),spring+h*sin(u))
  outer=lambda u:pt(u,r+thick) if cap is None else (r*cos(u),cap)
  prism([pt(a,r),pt(t,r),outer(t),outer(a)],d-depth/2,d+depth/2,key)
def frame(y,z,w,h,x=4.34):
 for n,(depth,border,key) in enumerate([(.14,.16,'iron'),(.09,.052,'bronze'),(.04,.023,'bronze')]):
  pad=[.09,.16,.017][n]
  for side in (-1,1):
   box(x-.04*n,y+side*(w/2+pad),z,depth,border,h+2*pad+border,key)
   box(x-.04*n,y,z+side*(h/2+pad),depth,w+2*pad,border,key)
def panel(e):
 x,y,z=e['position'];w,h=e['size'];key='Art'+e['id'];mats[key]=material(key,(.4,.3,.2),.84)
 o=mesh(key,[(x,y+w/2,z-h/2),(x,y-w/2,z-h/2),(x,y-w/2,z+h/2),(x,y+w/2,z+h/2)],[(0,1,2,3)],key,dyn)
 for j,uv in enumerate([(0,0),(1,0),(1,1),(0,1)]):o.data.uv_layers[0].data[j].uv=uv
 frame(y,z,w,h)
def area(name,pos,target,power,size,color):
 l=b.data.lights.new(name,'AREA');l.energy=power*.46;l.shape='DISK';l.size=size;l.color=color
 o=b.data.objects.new(name,l);lights.objects.link(o);o.location=pos;o.rotation_euler=(Vector(target)-Vector(pos)).to_track_quat('-Z','Y').to_euler()
def room(i,r):
 global parts
 parts=[];y=r['origin'][1]
 box(0,y+6,-.18,10.45,12,.36,'floor')
 box(4.86,y+6,1.76,.72,12,3.52)
 box(4.86,y+6,5.75,.72,12,4.5)
 for center,length in [(2.1,4.2),(8.9,6.2)]:box(-4.86,y+center,4,.72,length,8)
 for z,h in [(1.025,2.05),(6.525,2.95)]:box(-4.86,y+5,z,.72,1.6,h)
 box(-4.82,y+5,2.03,1,1.94,.18,'rib')
 arch(y+6,4.5,3.5,.32,12,'ashlar',32)
 # Transverse portal, raised surrounds and individual voussoirs
 for sign in (-1,1):
  box(sign*3.3,y,4,2.4,.68,8)
  for j in range(8):box(sign*2.31,y,(j+.5)*3.1/8,.44,1,.384,'rib')
 arch(y,2.1,3.1,.5,.68,'ashlar',24,8)
 arch(y,2.08,3.1,.44,1,'rib',21)
 for d in (1.1,10.7):
  arch(y+d,4.15,3.5,.37,.45,'rib',26)
  for sign in [-1,1]:
   box(4.33*sign,y+d,1.75,.44,.47,3.5,'rib')
   for z,h,w in [(.22,.44,.76),(.49,.1,.64),(3.36,.24,.75),(3.15,.09,.63)]:box(4.33*sign,y+d,z,w,w,h,'rib')
 for sign in [-1,1]:
  box(4.44*sign,y+6,.22,.21,12,.44,'rib');box(4.44*sign,y+6,.47,.29,12,.07,'rib')
  box(4.43*sign,y+6,3.5,.22,12,.13,'rib') if sign<0 else None
 if i<4:panel(spec['exhibits'][i])
 if i==3:
  for z,w,h,k in [(.1,1.8,.2,'iron'),(.53,1.54,.8,'ashlar'),(.98,1.74,.12,'bronze')]:box(3.54,y+7,z,1.32,w,h,k)
 if i==4:
  for sign in (-1,1):box(sign*3.55,y+12,4,1.9,.8,8)
  arch(y+12,2.6,3.6,.6,.8,'ashlar',24,8);arch(y+12,2.58,3.6,.47,1.1,'rib')
  box(0,y+14,-.2,9,4,.4,'floor')
 if i==0:
  box(0,-6,-.21,6,12,.42,'floor')
  for sign in [-1,1]:
   box(sign*6,-.7,5.4,4.6,5,10.8)
   for j in range(5):box(sign*6+(j-2)*.95,-3,11.3,.55,.55,1,'rib')
   box(sign*2.9,-6,.36,.48,12,.72,'rib')
 for j,(xx,yy,zz,w) in enumerate(r['lights']):
  target=[(1,y+7,.1),(4.36,y+7,2.2),(0,y+4,0)][j]
  area(str(i)+'_'+str(j),(xx,yy,zz),target,w,[2.8,1.75,3.2][j],[(1,.72,.46),(1,.81,.62),(.56,.68,.94)][j])
 active(parts[0])
 for a in parts:a.select_set(True)
 b.ops.object.join();o=b.context.object;o.name='Bay'+str(i)
 # Unwrap before bevel to preserve large continuous islands.
 lm=o.data.uv_layers.new(name='Irradiance');o.data.uv_layers.active=lm
 b.ops.object.mode_set(mode='EDIT');b.ops.mesh.select_all(action='SELECT')
 b.ops.uv.smart_project(angle_limit=math.radians(65),island_margin=.0035,margin_method='ADD',scale_to_bounds=True)
 b.ops.object.mode_set(mode='OBJECT');o.data.uv_layers[0].active_render=True
 bev=o.modifiers.new('Worn arrises','BEVEL');bev.width=.022;bev.segments=2;bev.harden_normals=True
 # Tangent export needs triangles or quads.
 tri=o.modifiers.new('Triangulate slabs','TRIANGULATE');tri.min_vertices=5
 return o
bays={i:room(i,r) for i,r in enumerate(spec['rooms']) if not sliceOnly or i==1}
def camera(name,a):
 cam=b.data.cameras.new(name);o=b.data.objects.new(name,cam);cams.objects.link(o)
 o.location=a[1:4];o.rotation_euler=(Vector(a[4:7])-o.location).to_track_quat('-Z','Y').to_euler()
 cam.sensor_fit='VERTICAL';cam.angle_y=math.radians(a[7]);return o
views={i:camera('View '+str(i),min(spec['route'],key=lambda a:abs(a[0]-[.2,.36,.52,.7,.88][i]))) for i in bays}
views[5]=camera('Gate',[0,-1,-10,2,0,1,3,53])
s.camera=views[next(iter(bays))]
b.ops.wm.save_as_mainfile(filepath=str(P/'production'/('slice.blend' if sliceOnly else 'Fortress.blend')))
if os.getenv('RENDER','1')=='1':
 for i,cam in views.items():
  if sliceOnly and i!=1:continue
  s.camera=cam;s.render.filepath=str(P/'production/renders'/f'view-{i}.png');b.ops.render.render(write_still=True)
def bake(o,i,res,samples,tag):
 active(o);s.cycles.samples=samples
 img=b.data.images.new('GI'+str(i)+tag,width=res,height=res,float_buffer=True)
 img.colorspace_settings.name='Linear Rec.709'
 for m in o.data.materials:
  nodes=m.node_tree.nodes;t=nodes.new('ShaderNodeTexImage');t.image=img;nodes.active=t
 o.data.uv_layers.active_index=1
 b.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},margin=3,uv_layer='Irradiance')
 import numpy as np
 pixels=np.empty(res*res*4,dtype=np.float32);img.pixels.foreach_get(pixels);pixels=pixels.reshape(-1,4);pixels[:,:3]/=3
 print('IRRADIANCE',pixels[:,:3].max(),pixels[:,:3].mean(),flush=True);np.save(raw/f'gi-{i}{tag}.npy',pixels[:,:3].reshape(res,res,3)[::-1])
 img.filepath_raw=str(dest/f'gi-{i}{tag}.png');img.file_format='PNG';img.save()
for i,o in bays.items():
 if os.getenv('BAKE','1')=='1':
  if sliceOnly:bake(o,i,512,2,'-draft')
  bake(o,i,1024,6,'')
 active(o);o.data.uv_layers.active_index=0
 for slot in o.material_slots:
  orig=slot.material;stub=b.data.materials.new('web-'+orig.name);stub.diffuse_color=orig.diffuse_color;slot.material=stub
 b.ops.export_scene.gltf(filepath=str(raw/f'bay-{i}.glb'),use_selection=True,export_apply=True,export_texcoords=True,export_normals=True,export_tangents=True,export_materials='EXPORT',export_image_format='NONE')
 print('EXPORTED',i,flush=True)
