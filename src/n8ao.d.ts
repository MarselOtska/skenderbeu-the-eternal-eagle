declare module 'n8ao' {
 import {Pass} from 'three/addons/postprocessing/Pass.js'
 import type {Scene,Camera} from 'three'
 export class N8AOPass extends Pass{
  constructor(scene:Scene,camera:Camera,width:number,height:number)
  configuration:{gammaCorrection:boolean;halfRes:boolean;intensity:number;aoRadius:number;aoSamples:number;denoiseSamples:number}
 }
}
