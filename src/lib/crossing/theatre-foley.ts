import type {World} from './api'
import {contacts} from './theatre-portal.ts'

// The dolly looks down +Z. The right-hand aisle in the plan is on
// the left of the picture. Keep the two hits separate, even after a seek.
const hz=24000,begin=contacts[1]-.65,span=2.86
const tau=Math.PI*2
export function foldBuffer(ctx:BaseAudioContext){
 const buffer=ctx.createBuffer(2,Math.ceil(hz*span),hz)
 const left=buffer.getChannelData(0),right=buffer.getChannelData(1)
 let seed=23
 const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648)-1
 for(const side of [0,1]){
  const at=Math.round((contacts[side]-begin)*hz)
  const main=side?left:right,opposite=side?right:left
  let high=0,low=0,angle=0
  // Tension in the wood, downward body resonance and a brittle crack.
  for(let i=-Math.floor(hz*.63);i<hz*.94;i++){
   const t=i/hz,u=Math.max(0,t),index=i+at
   const n=noise()
   low+=.032*(n-low);high+=.46*(n-high)
   angle+=tau*(t<0?107+84*t:48+side*7+99*Math.exp(-32*t))/hz
   const tension=t<0?(1+t/.63)**3:Math.exp(-u*16)
   const thud=t<0?0:Math.min(1,370*t)*Math.exp(-6*t)
   const snap=t<0?0:Math.min(1,2200*t)*Math.exp(-66*t)
   const sample=tension*(low*.25+.045*Math.sin(angle*2.03))+
    thud*(.243*Math.sin(angle)+.23*low)+snap*.293*(high-low)
   main[index]+=sample
   opposite[index+7]+=sample*.54
  }
  // A scatter of short, increasingly sparse contacts on the runner.
  for(let k=0;k<16;k++){
   const start=at+Math.round(hz*(.086+.37*(1+noise())**1.25))
   const phase=tau*(1150+noise()*630)/hz
   const amp=.014+.013*noise()
   for(let j=0;j<1100;j++){
    const v=amp*Math.exp(-j*.006)*Math.sin(j*phase/(1+.001*j))
    main[start+j]+=v;opposite[start+j+5]+=v*.58
   }
  }
 }
 // Two early reflections off opposite galleries and a diffuse return.
 for(let i=1902;i<left.length;i++){
  left[i]+=.2*right[i-607]+.106*left[i-1879]
  right[i]+=.21*left[i-691]+.102*right[i-1901]
 }
 return buffer
}

export function theatreFoley(w:World){
 let buffer:AudioBuffer|undefined,source:AudioBufferSourceNode|undefined
 let origin=0,disposed=false
 function pause(){
  if(!source)return
  source.stop();source.disconnect();source=undefined
 }
 function tick(phase:string,t:number){
  const audio=w.audio
  if(disposed||phase!=='incident'||!audio||w.mild||w.reduced||t>=begin+span){
   pause();buffer=undefined;return
  }
  const {ctx,fx}=audio
  // No dialogue overlaps this window. Prepare ahead of the first suction.
  if(t>2.7&&!buffer)buffer=foldBuffer(ctx)
  if(!buffer||t<begin-.12){pause();return}
  const now=ctx.currentTime,offset=t-begin
  if(source&&Math.abs(now-origin-offset)<.12)return
  pause()
  source=ctx.createBufferSource()
  source.buffer=buffer
  origin=now-offset
  source.connect(fx)
  source.start(Math.max(origin,now),Math.max(0,offset))
 }
 return {tick,pause,dispose(){pause();buffer=undefined;disposed=true}}
}
