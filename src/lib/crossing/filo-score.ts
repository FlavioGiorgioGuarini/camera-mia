import {beatLength,suite,type ReturnMemory} from './filo-memory'

// Original plucked metal, felt hammers, air and bowed glass. Each voice passes
// through the engine's existing music bus and follows pause and volume changes.
const pitches=[146.8324,220,329.6276,349.2282]
export function instruments(audio?:{ctx:AudioContext;musicBus:GainNode}){
 const active=new Set<OscillatorNode>()
 function tone(freq:number,duration:number,volume:number,type:OscillatorType,pan:number,attack=.012,offset=0){
  if(!audio||audio.ctx.state!=='running')return
  const {ctx,musicBus}=audio,now=ctx.currentTime+offset
  const osc=ctx.createOscillator(),gain=ctx.createGain(),p=ctx.createStereoPanner()
  osc.type=type
  osc.frequency.setValueAtTime(freq*1.004,now)
  osc.frequency.linearRampToValueAtTime(freq,now+.03)
  p.pan.value=pan
  gain.gain.setValueAtTime(.00001,now)
  gain.gain.linearRampToValueAtTime(volume,now+attack)
  gain.gain.exponentialRampToValueAtTime(.00001,now+duration)
  osc.connect(gain);gain.connect(p);p.connect(musicBus)
  active.add(osc)
  osc.onended=()=>{active.delete(osc);osc.disconnect();gain.disconnect();p.disconnect()}
  osc.start(now);osc.stop(now+duration+.01)
 }
 function strike(index:number,pan=0,choir=false,offset=0){
  const hz=pitches[index]
  tone(hz,2,.128,index===1?'triangle':'sine',pan,index===3?.08:.009,offset)
  tone(hz*[2.002,4.23,3.98,1.999][index],index===1?.37:1.04,.037,'sine',pan,.012,offset)
  tone(hz*.5,1.48,.052,'sine',pan,.012,offset)
  if(choir)for(const d of [-1,1]){
   tone(hz*(d<0?.75:1.5)*(1+.003*d),2.52,.058,'triangle',d*.54,.22,offset)
   tone(hz*(d<0?2.002:1.996),2.8,.028,'sine',d*.63,.34,offset)
  }
 }
 let count=0,next=0
 function bed(dt:number,tempo:number,chapter:number){
  next-=dt
  if(next>0)return
  const dark=chapter===16,root=dark?[55,55,51.91,49]:[73.416,65.41,58.27,55]
  const bass=root[count++%4]
  tone(bass,3.8,.074,'sine',0,.36)
  tone(bass*(dark?3.007:3),3.7,.023,'triangle',-.26,.41)
  tone(bass*(dark?4.241:4.004),3.4,.015,'sine',.34,.73)
  next=180/tempo
 }
 function hush(){
  for(const node of active){try{node.stop()}catch{}}
  active.clear()
  next=0
 }
 return {strike,bed,hush}
}

export function replay(memory:ReturnMemory,ctx:AudioContext,bus:GainNode){
 const voices=instruments({ctx,musicBus:bus})
 let at=.025
 for(const [i,key] of suite(memory).entries()){
  voices.strike(key,(key-1.5)*.24,memory.ending==='choir',at)
  at+=beatLength(memory,i)
 }
 return voices.hush
}
