import type {World} from './api'

type Cue='wake'|'release'
export const elmRate=24000

// Damped wood and string modes driven by a single stick-slip excitation.
// The upper cable pair bends towards the fifth heard on the VISIONOIR page.
export function elmPCM(key:Cue,mild=false):[Float32Array,Float32Array]{
 const release=key==='release',rate=elmRate
 const n=Math.round((release?1.67:1.26)*rate)
 const l=new Float32Array(n),r=new Float32Array(n)
 let seed=release?9719:6011
 const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648)-1
 const k=Math.PI*2/rate
 // A tapering split travels along the grain in short, uneven jumps.
 const drive=new Float32Array(n)
 let at=.013
 for(let j=0;j<(release?26:19);j++){
  const u=j/(release?26:19)
  const start=Math.floor(at*rate),length=Math.round((.009+.004*noise())*rate)
  const intensity=(.84+.16*noise())*(.28+u)*(mild ? .58 : 1)
  for(let i=0;i<length;i++){
   const a=1-i/length
   drive[start+i]+=intensity*a*a*(i===0?1:noise()*.53)
  }
  at+=(.024+.036*(release?u:1-u))*(1+.58*noise())
 }
 function ring(hz:number,seconds:number,volume:number,side:number){
  const decay=Math.exp(-1/(seconds*rate)),c=2*decay*Math.cos(k*hz),d=decay*decay
  const gain=volume*Math.sin(k*hz),left=1-side,right=1+side
  let prev=0,last=0
  for(let i=0;i<n;i++){
   const a=c*last-d*prev+drive[i]*gain
   prev=last;last=a
   l[i]+=a*left;r[i]+=a*right
  }
 }
 ring(89,.063,.019,-.07)
 ring(183,.038,.018,.14)
 ring(326,.029,.012,-.24)
 ring(675,.016,.009,.29)
 ring(1784,.006,mild ? .001 : .005,-.32)
 // Two bowed strands wind out of tune as the trunk opens. The return
 // answers lower, with a snag and a long shudder as the strands recoil.
 let a=0,b=0,hiss=0,slip=0
 for(let i=0;i<n;i++){
  const t=i/rate,u=i/n
  const bow=Math.sin(Math.PI*u)**2
  hiss+=.13*(noise()-hiss);slip+=.0023*(hiss-slip)
  const bend=release?1.22-.57*u+.11*Math.exp(-840*(t-.46)**2):.7+.3*u+.03*Math.sin(13*t)
  a+=k*(release?110:165)*(bend+.39*slip)
  b+=k*(release?164.7:247.5)*(bend-.32*slip+.007*Math.sin(26*t))
  const dry=.03*Math.sin(a)+.012*Math.sin(2.013*a+4*hiss)
  const wet=.018*Math.sin(b)+.007*Math.sin(3.018*b+2*hiss)
  const breath=bow*(1+.29*hiss)
  l[i]+=breath*(dry+.63*wet)
  r[i]+=breath*(.79*dry+wet)
 }
 // A pair of contacts on the rebound, with the smaller one lagging as
 // the lower root settles. Only the return carries this weight.
 if(release){
  for(const [at,pitch,weight] of [[.31,92,.065],[.57,145,.029]]){
   const start=Math.floor(at*rate)
   let phase=0
   for(let i=0;i<rate*.6;i++){
    const t=i/rate
    phase+=k*pitch*(.8+.65*Math.exp(-t*27))
    const y=weight*Math.min(1,t*150)*Math.exp(-t*10.4)*(Math.sin(phase)+.42*Math.sin(2.42*phase))
    l[start+i]+=y
    r[start+9+i]+=y
   }
  }
 }
 // Remove the static bias of the uneven impulses before the reflections.
 let dl=0,dr=0
 for(let i=0;i<n;i++){
  dl+=.0052*(l[i]-dl);dr+=.0052*(r[i]-dr)
  l[i]-=dl;r[i]-=dr
 }
 // Asymmetric early reflections inside the hollow. Keep a quiet tail at
 // the end of the buffer and a soft ceiling before the common effects bus.
 for(let i=n-1;i>=0;i--){
  const left=l[i]+(i>427 ? .24*r[i-427] : 0)-(i>1409 ? .12*l[i-1409] : 0)
  const right=r[i]+(i>629 ? .23*l[i-629] : 0)-(i>1237 ? .13*r[i-1237] : 0)
  const level=(mild ? .53 : 1)*Math.min(1,(n-i-1)/1440)
  l[i]=level*left/(1+Math.abs(left)*2.5)
  r[i]=level*right/(1+Math.abs(right)*2.5)
 }
 return [l,r]
}

export function elmSound(audio:World['audio']){
 const clips=new Map<string,AudioBuffer>()
 let closed=false
 let active:{stop:(immediate:boolean)=>void}|undefined
 let tail:typeof active
 function silence(){
  if(!active)return
  tail?.stop(true)
  tail=active;active=undefined
  tail.stop(false)
 }
 function play(key:Cue,pan:number,mild=false){
  if(closed||!audio)return
  const {ctx,fx}=audio
  if(ctx.state==='closed')return
  const id=key+(mild?'-soft':'')
  let clip=clips.get(id)
  if(!clip){
   const pcm=elmPCM(key,mild)
   clip=ctx.createBuffer(2,pcm[0].length,elmRate)
   for(let ch=0;ch<2;ch++)clip.getChannelData(ch).set(pcm[ch])
   clips.set(id,clip)
  }
  silence()
  const src=ctx.createBufferSource(),stereo=ctx.createStereoPanner(),gain=ctx.createGain()
  src.buffer=clip
  stereo.pan.value=Math.min(.87,Math.max(-.87,Number.isFinite(pan)?pan:0))
  src.connect(stereo).connect(gain).connect(fx)
  function clear(){
   src.onended=null
   src.disconnect();stereo.disconnect();gain.disconnect()
   if(active===voice)active=undefined
   if(tail===voice)tail=undefined
  }
  const voice={stop(immediate:boolean){
   if(immediate){src.stop();clear();return}
   const now=ctx.currentTime
   gain.gain.setValueAtTime(1,now)
   gain.gain.linearRampToValueAtTime(0,now+.03)
   src.stop(now+.031)
  }}
  active=voice;src.onended=clear;src.start()
 }
 function dispose(){
  closed=true;active?.stop(true);tail?.stop(true);clips.clear()
 }
 return {play,silence,dispose}
}
