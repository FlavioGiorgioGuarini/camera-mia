export type Role='visitor'|'prism'|'smoke'|'greyA'|'greyB'|'dj'
const cast:Record<string,Role>={
 tongue:'visitor',reply:'visitor',third:'visitor',pineal:'visitor',gift:'dj',
 first:'prism',afterFirst:'prism',second:'smoke',afterSecond:'smoke',save:'greyA',home:'greyB'
}
export type Expression={open:number;round:number;stress:number}
export type Cue=[number,string]
export type Track=Record<string,Cue[]>

// Jaw excursion and labial projection. X rests, A seals, G tucks the lower lip.
const shapes:Record<string,[number,number]>={
 X:[0,0],A:[0,.13],B:[.17,-.55],C:[.57,-.28],D:[1,0],
 E:[.45,.64],F:[.24,1],G:[.095,-.17],H:[.34,-.16]
}
export function faceFile(chapter:number,lang:string,recorded:boolean){
 if(chapter===6)return '6-'+(recorded?lang:'alien')
 if(chapter===7&&recorded)return '7-'+lang
}
export function validatedTrack(data:unknown):Track{
 const result:Track={}
 if(data&&typeof data==='object')for(const [key,cues] of Object.entries(data)){
  if(!Object.hasOwn(cast,key)||!Array.isArray(cues)||!cues.length||cues.length>320)continue
  if(cues.every((c,i)=>Array.isArray(c)&&Number.isInteger(c[0])&&c[0]>=0&&c[0]<16000&&
    (!i||c[0]>cues[i-1][0])&&typeof c[1]==='string'&&Object.hasOwn(shapes,c[1])))result[key]=cues
 }
 return result
}

// Coarticulate around the consonant boundary, never crossing another cue.
// Follow the sound clock even after a pause or a long render frame.
export function expression(track:Track,key:string,actor:Role,ms:number,energy:number):Expression|undefined{
 if(cast[key]!==actor||ms<0||!Number.isFinite(ms))return
 const cues=track[key]
 if(!cues)return
 let i=0
 while(i+1<cues.length&&cues[i+1][0]<=ms)i++
 const here=cues[i],next=cues[i+1]
 if(ms<here[0])return
 const a=shapes[here[1]],b=next?shapes[next[1]]:a
 const phase=next?Math.max(0,1-(next[0]-ms)/Math.min(58,next[0]-here[0])):0
 const f=phase*phase*(3-2*phase),stress=Math.max(0,Math.min(1,energy))
 const open=(a[0]+(b[0]-a[0])*f)*(.62+.38*stress)
 return {open,round:a[1]+(b[1]-a[1])*f,stress}
}

export function intensity(buffer:AudioBuffer,seconds:number){
 const samples=buffer.getChannelData(0),rate=buffer.sampleRate
 const at=Math.floor(seconds*rate)
 const from=Math.max(0,at-Math.round(.08*rate))
 const end=Math.min(samples.length,at+Math.round(.04*rate))
 let sum=0
 for(let i=from;i<end;i+=12)sum+=samples[i]*samples[i]
 return Math.min(1,7*Math.sqrt(12*sum/Math.max(1,end-from)))
}

// A signed expression hint, not phoneme recognition. Compare a dark vowel
// with a brighter articulation using two damped resonators. The window is
// centred on the recording clock, so a seek needs no analyser history.
export function lipTimbre(buffer:AudioBuffer,seconds:number,start:number,stop:number){
 const sr=buffer.sampleRate
 if(sr<8000||seconds<start||seconds>=stop)return 0
 const pcm=buffer.getChannelData(0)
 const radius=Math.round(.034*sr),mid=Math.round(seconds*sr)
 const from=Math.max(0,mid-radius,Math.ceil(start*sr)),to=Math.min(pcm.length,mid+radius,Math.floor(stop*sr))
 const pole=Math.exp(-Math.PI*470/sr),decay=pole*pole
 const bass=2*pole*Math.cos(2*Math.PI*640/sr),treble=2*pole*Math.cos(2*Math.PI*2180/sr)
 let l1=0,l2=0,h1=0,h2=0,lo=0,hi=0,last=0,prev=0
 for(let i=from;i<to;i++){
  const x=pcm[i]-prev
  prev=last;last=pcm[i]
  const low=x+bass*l1-decay*l2,high=x+treble*h1-decay*h2
  const w=1-Math.abs(i-mid)/radius
  lo+=low*low*w;hi+=high*high*w
  l2=l1;l1=low;h2=h1;h1=high
 }
 return (lo-3.5*hi)/(lo+3.5*hi+radius*.002)
}
