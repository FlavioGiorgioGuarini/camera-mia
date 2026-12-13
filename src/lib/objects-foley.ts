// Mono contact and tape synthesis. All excitation is generated here.
const tau=2*Math.PI
function smooth(u:number){
 return u<=0?0:u>=1?1:u*u*(3-2*u)
}
function bench(seconds:number,rate:number,seed:number){
 const pcm=new Float32Array(Math.round(rate*seconds))
 function noise(){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  return seed/2147483648-1
 }
 // Excite one mode of the object. Decay is the time to fall by a factor e.
 function mode(at:number,hz:number,decay:number,amp:number){
  if(hz>.45*rate)return
  const start=Math.round(at*rate),length=Math.min(pcm.length-start,Math.ceil(7*decay*rate))
  const phase=tau*hz/rate,loss=Math.exp(-1/(rate*decay))
  for(let n=0;n<length;n++){
   pcm[start+n]+=amp*Math.sin(n*phase)*Math.min(1,n/(.00074*rate))
   amp*=loss
  }
 }
 // Two cutoffs move together as the hand closes over the material.
 function brush(at:number,duration:number,hz:number,amp:number){
  const first=Math.round(at*rate),length=Math.min(pcm.length-first,Math.round(duration*rate))
  const f=1-Math.exp(-tau*hz/rate)
  let fast=0,slow=0
  for(let n=0;n<length;n++){
   const u=n/(length-1),k=f*(1-.45*u),white=noise()
   fast+=k*(white-fast);slow+=k*.17*(white-slow)
   pcm[first+n]+=amp*(fast-slow)*Math.sin(Math.PI*u)**2
  }
 }
 function wood(t:number,a:number){
  mode(t,173,.022,a);mode(t,392,.012,a*.51);mode(t,706,.007,a*.24)
  brush(t,.014,1650,a*1.2)
 }
 function catchPin(t:number,a:number){
  mode(t,684,.008,a);mode(t,1306,.006,a*.72);mode(t,2523,.003,a*.41)
  brush(t,.008,4440,a*1.36)
 }
 function finish(){
  // A single, fixed transfer curve preserves contrast between the objects.
  const fade=.006*rate
  for(let i=0;i<pcm.length;i++){
   const edge=smooth(Math.min(i,pcm.length-1-i)/fade)
   pcm[i]=.625*Math.tanh(1.65*pcm[i])*edge
  }
  return pcm
 }
 return {pcm,noise,mode,brush,wood,catchPin,finish}
}

export function handling(kind:'ring'|'tape',rate:number):Float32Array<ArrayBuffer>{
 const {mode,brush,wood,catchPin,finish}=bench(.88,rate,kind==='ring'?571:592)
 if(kind==='ring'){
  function silver(t:number,a:number,d:number){
   // The irregular signet splits two close modes of the band.
   mode(t,1731,d,a);mode(t,1746,d*.74,a*.46)
   mode(t,3053,d*.35,a*.34);mode(t,4247,d*.16,a*.19)
  }
  wood(.016,.054);brush(.011,.096,2700,.108)
  silver(.038,.059,.022);silver(.118,.042,.083)
  brush(.166,.492,900,.056)
  silver(.26,.018,.137);brush(.285,.172,3190,.036)
  // A fingernail catches the engraving as the face turns away.
  brush(.459,.018,5100,.147);silver(.465,.063,.071)
  brush(.557,.128,1560,.06)
  wood(.755,.128);silver(.758,.13,.033)
  wood(.794,.054);silver(.796,.064,.021)
 }else{
  brush(.009,.12,2460,.205);wood(.028,.071)
  mode(.061,492,.022,.119);catchPin(.094,.091)
  brush(.105,.068,1230,.21);mode(.119,319,.039,.127)
  brush(.196,.487,868,.109);brush(.341,.151,2240,.083)
  // Slack in the two hubs takes up at different angles under gravity.
  for(const [t,hz,a] of [[.224,820,.045],[.317,976,.073],[.364,749,.086],
   [.389,893,.043],[.458,757,.084],[.539,918,.041],[.657,731,.033]]){
   mode(t,hz,.009,a);mode(t,hz*2.15,.004,a*.46)
   brush(t,.012,3630,a);mode(t+.009,hz*.79,.008,a*.51)
  }
  brush(.608,.116,1270,.135)
  wood(.755,.235);mode(.761,473,.022,.123)
  catchPin(.77,.084);wood(.788,.072);brush(.79,.081,1610,.116)
 }
 return finish()
}

// Fictional movement only, in seconds. A has isolated brittle shocks and
// aftershocks. B builds a long tremor, loses pressure and swells again.
// Each tuple is [peak time, rise, decay, magnitude].
const activity=[
 [[.73,.11,.44,.28],[1.24,.043,.77,.94],[1.49,.031,.24,.21],[2.12,.07,.45,.34],
  [2.91,.068,.92,.78],[3.16,.025,.21,.29],[3.52,.046,.33,.31],[4.47,.1,.76,.62],[4.89,.054,.46,.32]],
 [[1.14,.76,.81,.24],[2.17,1.12,1.13,.53],[2.98,.91,.65,.82],[3.42,.27,.25,.58],
  [4.17,.23,.47,.29],[4.89,.57,.45,.73],[5.16,.084,.32,.28]]
] as const
export function trace(side:0|1,t:number):number{
 if(t<=0||t>=6)return 0
 let v=.085
 for(const [peak,rise,decay,amp] of activity[side]){
  const u=t-peak
  if(u> -rise&&u<decay)v+=amp*smooth(1-Math.abs(u)/(u<0?rise:decay))
 }
 const flutter=.89+.079*Math.sin(t*(side?31:46))+.058*Math.sin(t*82+.61)
 return Math.min(1,v*flutter*smooth((t-.18)/.28)*smooth((5.72-t)/.37))
}

export function passage(side:0|1,rate:number):Float32Array<ArrayBuffer>{
 const {pcm,noise,mode,brush,catchPin,finish}=bench(6,rate,side?7591:2743)
 catchPin(.026,.189);mode(.033,217,.025,.128)
 brush(.041,.094,1530,.146);catchPin(.117,.115)
 // Sample the same envelope as the visual trace at control rate. Linear
 // interpolation keeps the carrier continuous between adjacent controls.
 const block=Math.max(1,Math.round(rate/400)),rad=tau/rate
 let envelope=0,phase=0,shaft=0,body=0,dust=0
 let low=0,band=0
 const hiss=1-Math.exp(-rad*5600),dark=1-Math.exp(-rad*1130)
 for(let start=0;start<pcm.length;start+=block){
  const end=Math.min(pcm.length,start+block),t=start/rate
  const next=trace(side,end/rate),dv=(next-envelope)/(end-start)
  const speed=smooth((t-.12)/.245)*smooth((5.79-t)/.237)
  const wow=1+.0068*Math.sin(10.49*t)+.0021*Math.sin(52.4*t+.38)+.0013*Math.sin(91*t)
  const rotor=rad*speed*wow,centre=(side?167:122)+89*envelope
  // A resonant bed of loose stone, driven by pressure rather than pitch alone.
  const f=2*Math.sin(.5*rad*centre),norm=Math.sqrt(.16/f)
  for(let n=start;n<end;n++){
   const white=noise()
   dust+=hiss*(white-dust);body+=dark*(white-body)
   low+=f*band;band+=f*(white-low-.39*band)
   phase+=rotor*((side?57:43)+envelope*(side?15:31)+.9*norm*low)
   shaft+=rotor*91.3
   const rumble=.196*Math.sin(phase)+.083*Math.sin(phase*1.986+.46*low)
   const gravel=.19*norm*band+.16*envelope*body
   const tape=speed*(.013*Math.sin(shaft)+.032*(dust-body))
   pcm[n]+=tape+envelope*(rumble+gravel)
   envelope+=dv
  }
  envelope=next
 }
 brush(5.682,.133,2070,.107);catchPin(5.773,.164)
 mode(5.786,196,.033,.146);catchPin(5.837,.086)
 return finish()
}
