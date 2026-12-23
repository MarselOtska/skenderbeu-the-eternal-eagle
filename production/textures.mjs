import {encodeToKTX2} from 'ktx2-encoder'
import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs'
import sharp from 'sharp'
mkdirSync('public/basis',{recursive:true})
for(const f of ['basis_transcoder.js','basis_transcoder.wasm','README.md'])copyFileSync('node_modules/three/examples/jsm/libs/basis/'+f,'public/basis/'+f)
for(const name of ['ashlar','floor','rib']){
 const url='public/world/'+name+'-nor_gl'
 const data=await encodeToKTX2(readFileSync(url+'.webp'),{isUASTC:true,isNormalMap:true,isPerceptual:false,isSetKTX2SRGBTransferFunc:false,generateMipmap:true,imageDecoder:async input=>{
 const {data,info}=await sharp(input).ensureAlpha().raw().toBuffer({resolveWithObject:true})
 return {data,width:info.width,height:info.height}
 }})
 writeFileSync(url+'.ktx2',data)
 console.log(url,data.length)
}
