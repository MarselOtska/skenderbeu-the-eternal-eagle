export class Sound{
 ctx?:AudioContext
 master?:GainNode
 wind?:PannerNode
 inside?:GainNode
 volume=.42
 muted=false
 playing=false
 start(){
  if(!this.ctx){
   const c=this.ctx=new AudioContext(), master=this.master=c.createGain()
   master.gain.value=0;master.connect(c.destination)
   const buf=c.createBuffer(1,c.sampleRate*5,c.sampleRate),data=buf.getChannelData(0)
   let last=0
   for(let i=0;i<data.length;i++){last=.985*last+.019*(Math.random()*2-1);data[i]=last}
   const air=c.createBufferSource(),low=c.createBiquadFilter()
   air.buffer=buf;air.loop=true;low.type='lowpass';low.frequency.value=670
   const wind=this.wind=c.createPanner();wind.distanceModel='inverse';wind.refDistance=4;wind.rolloffFactor=.95
   air.connect(low).connect(wind).connect(master);air.start()
   const inside=this.inside=c.createGain();inside.gain.value=.006;inside.connect(master)
   for(const hz of [73.42,110.12,146.97,220.3]){
    const osc=c.createOscillator(),breath=c.createOscillator(),depth=c.createGain(),v=c.createGain()
    osc.frequency.value=hz;breath.frequency.value=hz/2300;depth.gain.value=.26;v.gain.value=.5
    breath.connect(depth).connect(v.gain);osc.connect(v).connect(inside);breath.start();osc.start()
   }
  }
  void this.ctx.resume();this.playing=true;this.mix()
 }
 mix(){if(this.master&&this.ctx)this.master.gain.setTargetAtTime(this.muted||!this.playing?0:this.volume,this.ctx.currentTime,.12)}
 pause(){this.playing=false;this.mix();setTimeout(()=>{if(!this.playing)void this.ctx?.suspend()},550)}
 move(p:number){
  if(!this.wind||!this.ctx||!this.playing)return
  const t=this.ctx.currentTime
  this.wind.positionX.setTargetAtTime(Math.sin(p*18)*3,t,.3)
  this.wind.positionZ.setTargetAtTime(-3-15*Math.sin(Math.PI*p),t,.3)
  this.inside?.gain.setTargetAtTime(.006+.017*Math.sin(Math.PI*p),t,.3)
 }
}
