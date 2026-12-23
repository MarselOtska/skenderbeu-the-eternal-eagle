from pathlib import Path
import numpy as np,subprocess,json,struct
from PIL import Image,ImageFilter
raw=Path('production/raw');world=Path('public/world')
for f in raw.glob('gi-*.npy'):
 a=np.load(f);assert a.mean()>.001
 img=Image.fromarray((np.power(a.clip(0,1),1/2.2)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.72))
 img.save(world/(f.stem+'.webp'),quality=92)
for f in raw.glob('bay-*.glb'):
 # Degenerate bevel UVs can produce a zero-length tangent. Reconstruct only invalid basis vectors.
 data=bytearray(f.read_bytes());n=struct.unpack_from('<I',data,12)[0];doc=json.loads(data[20:20+n])
 def attr(p,name,size):
  a=doc['accessors'][p['attributes'][name]];v=doc['bufferViews'][a['bufferView']]
  return np.ndarray((a['count'],size),dtype='<f4',buffer=data,offset=28+n+v.get('byteOffset',0)+a.get('byteOffset',0),strides=(v.get('byteStride',size*4),4))
 count=0
 for p in doc['meshes'][0]['primitives']:
  t=attr(p,'TANGENT',4);normal=attr(p,'NORMAL',3)
  for j in np.where(abs(np.linalg.norm(t[:,:3],axis=1)-1)>.0001)[0]:
   v=np.cross(normal[j],(1,0,0) if abs(normal[j,0])<.9 else (0,1,0));t[j,:3]=v/np.linalg.norm(v);count+=1
 if count:f.write_bytes(data)
 print('Repaired',count)
 dest=world/f.name
 if not dest.exists() or f.stat().st_mtime>dest.stat().st_mtime:
  subprocess.run(['node_modules/.bin/gltf-transform','meshopt',str(f),str(dest),'--level','medium'],check=True)
 data=dest.read_bytes();doc=json.loads(data[20:20+struct.unpack('<I',data[12:16])[0]])
 print(f.name,[m['name'] for m in doc['materials']],doc['meshes'][0]['primitives'][0]['attributes'])
# Still views for reduced motion, narrow screens and devices without WebGL.
for f in Path('production/renders').glob('view-*.png'):
 Image.open(f).convert('RGB').save(Path('public/art')/f.name.replace('view','room').replace('.png','.webp'),quality=90)
