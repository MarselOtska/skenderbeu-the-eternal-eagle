// Synthesised fifteenth-century atmosphere: lahuta, war drum, distant bell, torch fire, wordless chant.
// An impression, not a recording or a transcription of period music.
export function era(c:BaseAudioContext,out:AudioNode){
 const noise=(seconds:number,shape:(i:number,n:number)=>number)=>{
  const b=c.createBuffer(1,c.sampleRate*seconds|0,c.sampleRate),d=b.getChannelData(0)
  for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*shape(i,d.length)
  return b
 }
 // stone hall
 const hall=c.createConvolver(),wet=c.createGain()
 hall.buffer=noise(2.6,(i,n)=>Math.pow(1-i/n,3));wet.gain.value=.3;hall.connect(wet).connect(out)
 const bus=()=>{const g=c.createGain();g.gain.value=0;g.connect(out);g.connect(hall);return g}
 const lahuta=bus(),drum=bus(),bell=bus(),fire=bus(),choir=bus()
 const envelope=(to:AudioNode,t:number,peak:number,attack:number,length:number)=>{
  const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+attack)
  g.gain.exponentialRampToValueAtTime(.0001,t+length);g.connect(to);return g
 }
 const tone=(type:OscillatorType,hz:number,to:AudioNode,t:number,length:number)=>{
  const o=c.createOscillator();o.type=type;o.frequency.setValueAtTime(hz,t);o.connect(to);o.start(t);o.stop(t+length);return o
 }
 // one bowed string with a narrow range, as the lahuta has
 const bow=(hz:number,t:number,length:number)=>{
  const body=c.createBiquadFilter();body.type='bandpass';body.frequency.value=720;body.Q.value=1.1
  body.connect(envelope(lahuta,t,.5,.12,length))
  const o=tone('sawtooth',hz*.97,body,t,length);o.frequency.exponentialRampToValueAtTime(hz,t+.09)
  const depth=c.createGain();depth.gain.value=hz*.012;depth.connect(o.frequency);tone('sine',5.4,depth,t,length)
 }
 const beat=(t:number,force:number)=>{
  const o=tone('sine',96,envelope(drum,t,force,.008,.9),t,.9);o.frequency.exponentialRampToValueAtTime(46,t+.3)
  const skin=c.createBufferSource(),low=c.createBiquadFilter();low.type='lowpass';low.frequency.value=380
  skin.buffer=noise(.15,(i,n)=>1-i/n);skin.connect(low).connect(envelope(drum,t,force*.6,.004,.15));skin.start(t)
 }
 const toll=(t:number)=>{
  for(const [ratio,level,length] of [[1,.3,7],[2.0,.16,5],[2.4,.12,4],[3.0,.08,3],[4.2,.05,2]])
   tone('sine',196*ratio,envelope(bell,t,level,.01,length),t,length)
 }
 const spark=noise(.02,(i,n)=>Math.pow(1-i/n,4))
 const crackle=(t:number)=>{
  const s=c.createBufferSource(),high=c.createBiquadFilter(),g=c.createGain()
  s.buffer=spark;s.playbackRate.value=.6+Math.random();high.type='highpass';high.frequency.value=1500
  g.gain.value=Math.random()**3;s.connect(high).connect(g).connect(fire);s.start(t)
 }
 // wordless men's voices: one melody over a held drone (iso), as in Albanian polyphony
 const sing=(hz:number,t:number,length:number,force:number,vowel:number[])=>{
  const g=c.createGain();g.connect(choir);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(force,t+Math.min(.9,length*.3))
  g.gain.setValueAtTime(force,t+length*.7);g.gain.linearRampToValueAtTime(0,t+length)
  const throat=vowel.map((f,i)=>{const b=c.createBiquadFilter(),v=c.createGain();b.type='bandpass';b.frequency.value=f;b.Q.value=[5,8,11][i];v.gain.value=[1,.5,.16][i];b.connect(v).connect(g);return b})
  for(const cents of [-9,0,8]){
   const o=c.createOscillator(),depth=c.createGain();o.type='sawtooth';o.frequency.value=hz;o.detune.value=cents
   depth.gain.value=9;depth.connect(o.detune);tone('sine',4.6+cents*.04,depth,t,length);throat.forEach(b=>o.connect(b));o.start(t);o.stop(t+length)
  }
 }
 const chant=[[0,3,2],[3,1.5,3],[4.5,2,1],[6.5,3.5,0],[10.5,2,4],[12.5,1.5,3],[14,1.5,2],[15.5,4,0]]
 const phrase=[0,2,3,2,1,0,-1,-1,2,3,4,3,2,3,-1,-1,4,3,2,1,2,1,0,-1,0,1,0,0,-1,-1,-1,-1]
 const scale=[146.83,155.56,174.61,196,220]
 const every=(step:number,offset:number,from:number,to:number,play:(t:number,n:number)=>void)=>{
  for(let n=Math.max(0,Math.ceil((from-offset)/step));offset+n*step<to;n++)play(offset+n*step,n)
 }
 return {
  // queue everything that starts in [from, to)
  schedule(from:number,to:number){
   every(.75,1,from,to,(t,n)=>{const i=phrase[n%phrase.length];if(i>=0)bow(scale[i],t,phrase[(n+1)%phrase.length]<0?1.9:.85)})
   every(3,.5,from,to,t=>{beat(t,.8);beat(t+.5,.45)})
   every(14,2.5,from,to,toll)
   every(24,2,from,to,t=>{sing(73.42,t,21,.4,[430,900,2500]);sing(146.83,t+.4,20,.3,[430,1700,2500])})
   chant.forEach(([at,length,note])=>every(24,3+at,from,to,t=>sing(scale[note],t,length+.3,.5,[520,950,2600])))
   every(.14,0,from,to,t=>{if(Math.random()<.6)crackle(t+Math.random()*.12)})
  },
  // p is the progress of the walk; the gate is at .12
  move(p:number,t:number){
   const ramp=(a:number,b:number)=>Math.max(0,Math.min(1,(p-a)/(b-a)))
   const inside=ramp(.08,.16),war=ramp(.44,.5)*(1-ramp(.78,.84)),end=ramp(.8,.86)
   lahuta.gain.setTargetAtTime(.5*inside*(1-.4*end),t,.6)
   drum.gain.setTargetAtTime(.3*inside*(1-end)+.5*war,t,.6)
   bell.gain.setTargetAtTime(.1+.18*inside+.4*end,t,.8)
   choir.gain.setTargetAtTime(.3*inside+.35*end,t,.8)
   fire.gain.setTargetAtTime(.4*inside*(1-end),t,.6)
  }
 }
}
