import fs from 'node:fs'
import {validateBytes} from 'gltf-validator'
import {MeshoptDecoder} from 'meshoptimizer'
import {NodeIO} from '@gltf-transform/core'
import {ALL_EXTENSIONS} from '@gltf-transform/extensions'
import sharp from 'sharp'
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder})
await MeshoptDecoder.ready
const manifest={units:'metres',axis:'Three.js Y up, route toward -Z',scenes:[],textures:[]},reports={}
for(let i=0;i<5;i++){
 const path='public/world/bay-'+i+'.glb',bytes=fs.readFileSync(path)
 const direct=await validateBytes(new Uint8Array(bytes),{uri:path,maxIssues:32})
 const doc=await io.read(path)
 for(const ext of doc.getRoot().listExtensionsUsed())if(ext.extensionName==='EXT_meshopt_compression')ext.dispose()
 const decoded=await validateBytes(await io.writeBinary(doc),{uri:path,maxIssues:32})
 reports[path]={compressed:direct.issues,decoded:decoded.issues}
 const prim=doc.getRoot().listMeshes().flatMap(m=>m.listPrimitives())
 const triangles=prim.reduce((a,p)=>a+p.getIndices().getCount()/3,0)
 console.log(path,triangles,direct.issues.numErrors,decoded.issues.numErrors,decoded.issues.numWarnings)
 if(decoded.issues.numErrors||prim.some(p=>!p.getAttribute('TEXCOORD_1')||!p.getAttribute('TANGENT')))process.exitCode=1
 manifest.scenes.push({path,triangles,downloadBytes:bytes.length,compression:'EXT_meshopt_compression',license:'Original museum geometry',historicalSource:'Artistic reconstruction',lightmap:'world/gi-'+i+'.webp',uvSet:1,linearRange:3})
}
for(const dir of ['art','world'])for(const f of fs.readdirSync('public/'+dir)){
 const path='public/'+dir+'/'+f
 if(!/\.(webp|ktx2|png)$/.test(f))continue
 const k=f.endsWith('.ktx2'),{width,height}=k?{width:1024,height:1024}:await sharp(path).metadata()
 const record=({portrait:'Cristofano dell’Altissimo, Uffizi',chart:'Bartolomeo Pareto',helmet:'Jebulon, KHM A127',crespi:'Crespi Castoldi',siege:'Polona 1578',study:'After Cristofano dell’Altissimo'})[f.split('.')[0]]
 const mat=/^(ashlar|floor|rib)/.test(f)
 manifest.textures.push({path,width,height,compression:k?'KTX2 UASTC':f.split('.').at(-1),downloadBytes:fs.statSync(path).size,estimatedGPUMipBytes:Math.ceil(width*height*(k?1:4)*4/3),license:mat||/^helmet|^study/.test(f)?'CC0':record?'Public domain':'Original exhibition production',historicalSource:record||(mat?'Poly Haven':'Contemporary reconstruction')})
}
fs.writeFileSync('ASSET_MANIFEST.json',JSON.stringify(manifest,null,2))
fs.writeFileSync('qa/validation.json',JSON.stringify(reports,null,2))
