import type {World} from './api'

// One revolution, pitched by the actual number of turns in an eight-second film.
// The ratchet has one worn tooth and a heavier return at the handle's low point.
function revolution(ctx:AudioContext,noise:AudioBuffer){
 const rate=24000,loop=ctx.createBuffer(1,rate,rate)
 const x=loop.getChannelData(0),grain=noise.getChannelData(0)
 const tau=2*Math.PI
 let felt=0
 for(let i=0;i<rate;i++){
  const phase=i/rate
  felt+=.17*(grain[i]-felt)
  x[i]=felt*.029*Math.sin(Math.PI*phase)**2
 }
 for(let tooth=0;tooth<8;tooth++){
  const at=Math.round(rate*(.021+tooth/8+.004*Math.sin(tooth*1.72)))
  const weight=tooth===4?1:tooth===7?.21:.44+.15*Math.sin(tooth*2.7)
  for(let i=0;i<rate*.083;i++){
   const t=i/rate
   const tap=.031*Math.sin(tau*(824-650*t)*t)*Math.exp(-156*t)
   const wood=.024*Math.sin(tau*264*t)*Math.exp(-64*t)
   const paper=.044*grain[at+i]*Math.exp(-236*t)
   x[at+i]+=weight*Math.min(1,t*900)*(tap+wood+paper)
  }
 }
 return loop
}

// A single breath with a rising scoop, a small break and a falling reply.
// Generate it once, on the first beckon, with no external recording.
function whistle(ctx:AudioContext,noise:AudioBuffer){
 const rate=24000,call=ctx.createBuffer(1,rate*.59,rate)
 const x=call.getChannelData(0),air=noise.getChannelData(0)
 const tau=2*Math.PI
 let phase=0,breath=0
 for(let i=0;i<x.length;i++){
  const t=i/rate,first=t<.256
  const u=first?t/.256:(t-.256)/.334
  const envelope=Math.sin(Math.PI*u)**1.55
  const hz=(first?847+118*(1-Math.exp(-7*u)):810-81*u)+5*Math.sin(tau*5.2*t)
  phase+=tau*hz/rate
  breath+=.28*(air[i]-breath)
  x[i]=envelope*(.052*Math.sin(phase)+.002*Math.sin(2*phase)+.011*breath)
 }
 return call
}

export function waltz(audio:World['audio']){
 if(!audio)return
 const {ctx,noise,fx}=audio
 let spool:AudioBuffer|undefined,answer:AudioBuffer|undefined
 let reel:AudioBufferSourceNode|undefined,voice:AudioBufferSourceNode|undefined
 let panNode:StereoPannerNode|undefined,level:GainNode|undefined
 let room=-1,origin=0,raised=false
 function silence(){
  if(!level||!panNode||!reel)return
  const now=ctx.currentTime,output=level,panner=panNode
  // Close in a few milliseconds to avoid a discontinuity mid-whistle.
  output.gain.setTargetAtTime(0,now,.0018)
  const rotator=reel
  rotator.onended=()=>{rotator.disconnect();panner.disconnect();output.disconnect()}
  rotator.stop(now+.014);voice?.stop(now+.014)
  reel=voice=undefined
  level=panNode=undefined
 }
 function update(id:number,elapsed:number,playing:boolean,pan:number,distance:number,signal:number,mild:boolean){
  if(room!==id){silence();room=id;raised=false}
  if(!playing){silence();return}
  const now=ctx.currentTime,bearing=Math.max(-.91,Math.min(.91,pan))
  const speed=(6+id%4)/8
  // The reel clock is independent of frame rate. Realign to the picture on
  // resume, rewind or a dropped run of frames, without playing missed clicks.
  if(reel&&Math.abs(now-origin-elapsed)>.13)silence()
  if(!reel||!level||!panNode){
   origin=now-elapsed
   panNode=ctx.createStereoPanner();panNode.pan.value=bearing
   level=ctx.createGain();level.gain.value=0
   panNode.connect(level);level.connect(fx)
   reel=ctx.createBufferSource();reel.buffer=spool??=revolution(ctx,noise)
   reel.loop=true;reel.playbackRate.value=speed;reel.connect(panNode)
   reel.start(now,(elapsed*speed)%1)
  }
  const proximity=1/Math.hypot(1,distance/5)
  level.gain.setTargetAtTime((mild?.39:.67)*proximity,now,.026)
  panNode.pan.setTargetAtTime(bearing,now,.031)
  // A held hand (including reduced motion) gets one reply, never a loop.
  if(signal<.2)raised=false
  if(signal>=.78&&!raised){
   raised=true
   const note=ctx.createBufferSource()
   note.buffer=answer??=whistle(ctx,noise)
   note.playbackRate.value=1+(id%5-2)*.034
   note.connect(panNode)
   note.onended=()=>{note.disconnect();if(voice===note)voice=undefined}
   voice=note;note.start(now)
  }
 }
 return {update,silence}
}
