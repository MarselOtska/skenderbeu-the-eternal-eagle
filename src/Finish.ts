import {Vector2,WebGLRenderer,Scene,PerspectiveCamera} from 'three'
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js'
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js'
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js'
import {N8AOPass} from 'n8ao'
import fragmentShader from './Film.glsl?raw'
export class Finish{
 composer:EffectComposer
 film:ShaderPass
 constructor(renderer:WebGLRenderer,scene:Scene,camera:PerspectiveCamera){
  this.composer=new EffectComposer(renderer)
  const ao=new N8AOPass(scene,camera,innerWidth,innerHeight)
  Object.assign(ao.configuration,{gammaCorrection:false,halfRes:true,aoRadius:.31,intensity:.65,aoSamples:6,denoiseSamples:4})
  this.composer.addPass(ao)
  this.film=new ShaderPass({uniforms:{tDiffuse:{value:null},pixel:{value:new Vector2(1/innerWidth,1/innerHeight)},edgeFocus:{value:0}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader})
  this.composer.addPass(this.film)
  this.composer.addPass(new OutputPass())
 }
 size(dpr:number){
  this.composer.setPixelRatio(dpr);this.composer.setSize(innerWidth,innerHeight)
  this.film.uniforms.pixel.value.set(1/(innerWidth*dpr),1/(innerHeight*dpr))
 }
 render(focus:number){this.film.uniforms.edgeFocus.value=focus;this.composer.render()}
 dispose(){this.composer.passes.forEach(p=>p.dispose());this.composer.dispose()}
}
