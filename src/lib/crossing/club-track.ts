import track from './club-grid.json' with {type:'json'}

// Ferro nero · 170 BPM. Beat markers are rounded to the source sample.
// The two 20 Hz envelopes
// encode 32–140 Hz and 1.3–10 kHz energy in 4 bits per band per sample.
const {beats,kick,bass,treble,loop}=track
export const clubBeatCount=beats.length
const sample=(band:string,index:number)=>parseInt(band[index]??'0',16)/15
function level(band:string,at:number){
 const i=Math.floor(at),f=at-i
 return sample(band,i)*(1-f)+sample(band,i+1)*f
}
export function clubFrame(seconds:number){
 // Avoid returning the last pose on an exact downbeat after many wraps.
 const t=Math.max(0,seconds)%loop
 const time=t>=loop-1e-10?0:t
 let i=0,hi=beats.length
 while(i+1<hi){
  const m=(i+hi)>>>1
  if(beats[m]<=time+1e-10)i=m
  else hi=m
 }
 const next=beats[i+1]??loop
 const phase=Math.max(0,(time-beats[i])/(next-beats[i]))
 const beat=i+phase
 // The downbeat at sample zero is live. Start opening the spotlights in
 // the preceding 16 ms, including across the splice, so their size and
 // band levels stay continuous as the loop turns over.
 const lift=Math.max(0,1-(next-time)/.016)**2
 const wrap=i===beats.length-1?lift:0
 const low=level(bass,time*20)*(1-wrap)+sample(bass,0)*wrap
 const air=level(treble,time*20)*(1-wrap)+sample(treble,0)*wrap
 const hit=Math.max(kick[i]*(1-phase)**3,kick[(i+1)%kick.length]*lift)
 const drive=.18+.54*low+.24*air+.13*hit
 return {beat,low,air,hit,drive}
}
export type ClubFrame=ReturnType<typeof clubFrame>

// The same four Godot atlas cells. Settle the centre poses on the kicks.
// During a bass break stretch one cycle over four beats, rejoining in phase.
const breaks=Array.from({length:beats.length/4},(_,m)=>kick.slice(m*4,m*4+4).every(k=>k<.19))
export function danceCell(beat:number){
 const slow=breaks[Math.floor(beat/4)]
 return (Math.floor(beat*(slow?1:2)+.5)+1)%4
}
