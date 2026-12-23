import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import spec from '../architecture.json'
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js'
import type {Finish} from './Finish'
import fog from './Atmosphere.glsl?raw'

const vector=([x,y,z]:number[])=>new T.Vector3(x,z,-y)
const clamp=T.MathUtils.clamp
const route=spec.route
const path=new T.CatmullRomCurve3(route.map(a=>vector(a.slice(1))),false,'centripetal')
const look=new T.CatmullRomCurve3(route.map(a=>vector(a.slice(4))),false,'centripetal')
path.arcLengthDivisions=(route.length-1)*80
const lengths=path.getLengths(path.arcLengthDivisions)
export function pose(p:number){
 const i=clamp(route.findIndex(a=>a[0]>=p)-1,0,route.length-2)
 const t=(p-route[i][0])/(route[i+1][0]-route[i][0])
 const f=t*t*(3-2*t)
 const u=T.MathUtils.lerp(lengths[i*80],lengths[(i+1)*80],t)/lengths.at(-1)!
 return {eye:path.getPointAt(u),target:look.getPoint((i+t)/(route.length-1)),fov:T.MathUtils.lerp(route[i][7],route[i+1][7],f)}
}
export class World{
 scene=new T.Scene()
 camera=new T.PerspectiveCamera(49,1,.05,160)
 renderer:T.WebGLRenderer
 manager=new T.LoadingManager()
 loader=new GLTFLoader(this.manager).setMeshoptDecoder(MeshoptDecoder)
 images=new T.TextureLoader(this.manager)
 requests:Promise<void>[]=[]
 cache=new Map<string,T.Texture>()
 panels:T.Mesh[]=[]
 bays=new Map<number,T.Group>()
 mist:T.ShaderMaterial
 ray=new T.Raycaster()
 finish?:Finish
 ktx?:KTX2Loader
 normals=new Map<string,T.Texture>()
 ready=false
 disposed=false
 constructor(canvas:HTMLCanvasElement,private fail:()=>void,select:(i:number)=>void){
  this.renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
  this.renderer.toneMapping=T.ACESFilmicToneMapping
  this.renderer.toneMappingExposure=1.05
  this.scene.background=new T.Color(0x909799)
  this.scene.fog=new T.FogExp2(0xafa695,.021)
  this.manager.onError=fail
  this.mist=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,
   uniforms:{time:{value:0},density:{value:.26}},
   vertexShader:'varying vec3 worldPoint; varying vec2 tex; void main(){tex=uv;vec4 p=modelMatrix*vec4(position,1.);worldPoint=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
   fragmentShader:fog
  })
  for(const z of [8,3,-.8,-59]){
   const plane=new T.Mesh(new T.PlaneGeometry(24,7),this.mist);plane.position.set(0,2,z);this.scene.add(plane)
  }
  let x=0,y=0
  canvas.onpointerdown=e=>{x=e.clientX;y=e.clientY}
  canvas.onpointerup=e=>{
   if(Math.hypot(e.clientX-x,e.clientY-y)>6||e.button!==0)return
   const hit=this.pick(e);if(hit)select(hit.userData.index)
  }
  canvas.onpointermove=e=>canvas.style.cursor=this.pick(e)?'zoom-in':'default'
  canvas.addEventListener('webglcontextlost',fail)
  this.resize()
 }
 pick(e:PointerEvent){
  this.ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),this.camera)
  const hit=this.ray.intersectObjects(this.panels,false)[0]
  if(hit&&hit.distance<9&&hit.object.parent?.visible)return hit.object
 }
 texture(url:string,srgb=true){
  if(this.cache.has(url))return this.cache.get(url)!
  let settle!:()=>void;this.requests.push(new Promise<void>(resolve=>settle=resolve))
  const m=this.images.load(url,()=>settle(),undefined,()=>settle());m.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;m.anisotropy=4
  this.cache.set(url,m);return m
 }
 async bay(i:number){
  const gi=this.texture('/world/gi-'+i+'.webp');gi.channel=1;gi.flipY=false
  const group=(await this.loader.loadAsync('/world/bay-'+i+'.glb')).scene
  if(this.disposed)return
  group.traverse(o=>{
   if(!(o instanceof T.Mesh))return
   const key=o.material.name.replace(/^web[-_]/,'').split('.')[0]
   const m=new T.MeshStandardMaterial({lightMap:gi,lightMapIntensity:8.6})
   if(['ashlar','floor','rib'].includes(key)){
    const tex=(suffix:string)=>{const a=this.texture('/world/'+key+'-'+suffix+'.webp',suffix==='diff');a.wrapS=a.wrapT=T.RepeatWrapping;a.flipY=false;return a}
    m.map=tex('diff');m.normalMap=this.normals.get(key)??tex('nor_gl');m.normalScale.set(.65,.65);m.roughnessMap=tex('rough')
   }else{
    m.color.set(key==='bronze'?0xb89154:0x434044);m.metalness=key==='bronze'?.79:.7;m.roughness=.51
    m.emissive.copy(m.color).multiplyScalar(.16)
   }
   o.material.dispose();o.material=m
  })
  const e=spec.exhibits[i]
  if(e){
   const mat=new T.MeshBasicMaterial({map:this.texture('/art/'+e.id+'.webp'),toneMapped:false})
   const panel=new T.Mesh(new T.PlaneGeometry(...e.size),mat);panel.rotation.y=-Math.PI/2
   panel.position.copy(vector(e.position));panel.userData.index=i;this.panels.push(panel);group.add(panel)
  }
  this.scene.add(group);this.bays.set(i,group)
 }
 async init(slice=false){
  if(new URLSearchParams(location.search).get('quality')==='cinema'){
   const {Finish}=await import('./Finish')
   this.finish=new Finish(this.renderer,this.scene,this.camera)
   this.ktx=new KTX2Loader().setTranscoderPath('/basis/').detectSupport(this.renderer)
   await Promise.all(['floor','ashlar','rib'].map(async key=>{
    try{
     const normal=await this.ktx!.loadAsync('/world/'+key+'-nor_gl.ktx2')
     normal.wrapS=normal.wrapT=T.RepeatWrapping
     this.normals.set(key,normal)
    }catch{/* WebP fallback below */}
   }))
  }
  if(!slice){
   const pano=this.texture('/art/horizon.webp')
   const backdrop=new T.Mesh(new T.PlaneGeometry(138,82),new T.MeshBasicMaterial({map:pano,toneMapped:false,fog:false}))
   backdrop.position.set(0,3,-102);this.scene.add(backdrop)
   const left=backdrop.clone();left.rotation.y=Math.PI/2;left.position.set(-24,4,-28);this.scene.add(left)
   const env=this.texture('/art/fortress.webp');env.mapping=T.EquirectangularReflectionMapping;this.scene.environment=env
   this.scene.environmentIntensity=.085
  }
  await this.bay(slice?1:0)
  if(!slice)for(let i=1;i<5&&!this.disposed;i++)await this.bay(i)
  await Promise.all(this.requests)
  // Upload one texture per frame and compile ahead, so entering the gate never stalls input.
  for(const t of [...this.cache.values(),...this.normals.values()]){
   if(this.disposed)return
   this.renderer.initTexture(t)
   await new Promise(requestAnimationFrame)
  }
  await this.renderer.compileAsync(this.scene,this.camera)
  if(this.disposed)return
  this.ready=true
  this.render(.12,0,0,0)
 }
 resize(){
  this.camera.aspect=innerWidth/innerHeight;this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,Math.sqrt(2950000/(innerWidth*innerHeight))))
  this.renderer.setSize(innerWidth,innerHeight,false);this.finish?.size(this.renderer.getPixelRatio())
 }
 render(p:number,focus:number,selected:number,clock:number){
  if(!this.ready||this.disposed)return
  const {eye,target,fov}=pose(p), e=spec.exhibits[selected]
  if(e&&focus){eye.lerp(vector(e.focus),focus);target.lerp(vector(e.position),focus)}
  this.camera.position.copy(eye);this.camera.lookAt(target)
  this.camera.fov=fov+Math.max(0,1.6-this.camera.aspect)*13
  this.camera.updateProjectionMatrix()
  for(const [i,b]of this.bays)b.visible=i*12+15>-eye.z&&i*12<-eye.z+41
  this.mist.uniforms.time.value=clock
  this.mist.uniforms.density.value=.26+.55*Math.exp(-((p-.087)**2)/.00055)
  if(this.finish)this.finish.render(focus);else this.renderer.render(this.scene,this.camera)
 }
 dispose(){
  this.disposed=true
  this.scene.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();o.material.dispose()}})
  this.finish?.dispose();this.ktx?.dispose();this.normals.forEach(m=>m.dispose());this.cache.forEach(m=>m.dispose());this.renderer.dispose()
 }
}
