// Memory belongs to the creature, not the player. A covered, stationary player
// leaves the search anchored to the last actual sight or sound.
export type Phase='still'|'listen'|'track'|'search'|'coil'|'surge'|'strike'|'recoil'
type Sense={
 dt:number;distance:number;clear:boolean;walking:boolean;running:boolean;lit:boolean
 angle:number;pitch:number;baseY?:number;stature?:number;pages:number;mild:boolean;road:boolean
 x:number;z:number;atTrail:boolean;contact:boolean
}
export function hunter(){
 let phase:Phase='still',age=0,blind=0,heat=0,burnt=false
 let hold=0,wind=0,memory=0,breath=0,cooldown=0
 let x=0,z=0,tracks=0,entry=true
 function transition(next:Phase){
  if(phase===next)return
  phase=next;age=0;entry=true
 }
 function remember(px:number,pz:number,secs:number){
  x=px;z=pz;memory=secs;blind=0
 }
 function signal(px:number,pz:number){
  remember(px,pz,32)
  wind=0;cooldown=Math.max(cooldown,1.9);transition('track')
 }
 function step(f:Sense){
  const dt=f.dt,n=f.pages,d=f.distance
  age+=dt;blind+=dt;cooldown=Math.max(0,cooldown-dt);memory=Math.max(0,memory-dt)
  // Resolve the vertical cone against the living bundle, from the leading
  // roots to the sensor. Use the same height and ground datum as the mesh.
  const h=f.stature??3+n,y=f.baseY??-1.64
  const bottom=Math.atan2(y+Math.min(2.5,h*.55),d)
  const top=Math.atan2(y+h*.84,d)
  const lit=f.clear&&f.lit&&d<16&&Math.abs(f.angle)<.24&&f.pitch>bottom-.4&&f.pitch<top+.235
  heat=Math.max(0,heat+(lit&&!burnt?1:lit?-.46:-1.35)*dt)
  if(heat>=2.8)burnt=true
  if(heat<.13)burnt=false
  const beam=lit&&!burnt
  const sight=f.clear&&d<(f.lit?33+n*1.6:(f.walking?10:4.7)+n*.7)
  const hear=f.walking&&d<(f.running?23+n*2.35:6.7+n*.6)*(f.clear?1:.78)
  if(sight||hear||f.road)remember(f.x,f.z,6+n*.61)
  if(f.road&&phase!=='strike'&&phase!=='recoil')transition('track')
  const change=()=>{
   if(phase==='recoil'){
    if(age>(f.mild?2.45:1.55))transition(memory?'track':'still')
    return
   }
   if(!memory){transition('still');return}
   if(phase==='still'){transition('listen');hold=f.mild?1.47:1.06;return}
   if(phase==='listen'){
    if(age>=hold)transition('track')
    return
   }
   if(f.contact&&f.clear){
    if(phase!=='strike')transition('strike')
    return
   }
   if(phase==='strike'){cooldown=2.1;transition('track')}
   if((phase==='coil'||phase==='surge')&&(!f.clear||beam||blind>.67)){
    cooldown=phase==='coil'?1.5:5.75-n*.21
    transition('track')
   }
   if(blind>.67){
    if(f.atTrail||blind>1.8)transition('search')
    return
   }
   if(phase==='search'){transition('listen');hold=.46;return}
   if(phase==='coil'){
    if(age>=(f.mild?1.34:.94))transition('surge')
    return
   }
   if(phase==='surge'){
    if(age>.71+.037*n){
     cooldown=5.75-n*.21;transition('track')
    }
    return
   }
   // A clearly telegraphed burst at middle distance. A focused beam interrupts it.
   if(n&&f.clear&&d>4.5&&d<13+n&&cooldown===0&&!beam&&!f.road)transition('coil')
   else transition('track')
  }
  change()
  let hit=false
  if(f.contact&&f.clear&&phase==='strike'&&age>=(f.mild?.91:.64)){hit=true;transition('recoil')}
  if(entry&&phase==='surge')tracks++
  const scale=phase==='track'?1:phase==='search'?(f.atTrail?0:.73):phase==='surge'?2.17:phase==='strike'?.61:0
  wind+=(Number(phase==='coil'||phase==='strike')-wind)*(1-Math.exp(-dt*5.2))
  const strike=phase==='strike'?Math.min(1,age/(f.mild?.91:.64)):phase==='recoil'?Math.max(0,1-age*3.1):0
  breath+=(Math.max(0,1-d/27)-breath)*(1-Math.exp(-dt*3.5))
  const speed=(f.road?7.2:1.63+n*.51)*scale*(f.mild?.73:1)*(beam?.28:1)
  const result={phase,x,z,entry,hit,beam,spent:lit&&burnt,charge:Math.min(1,heat/2.8),speed,wind,strike,breath,blind,tracks}
  entry=false
  return result
 }
 return {step,signal,trail:()=>({x,z})}
}

// Change shoulders in the wake of the vehicle. The lateral coordinate and its
// first derivative are continuous at lap boundaries, including after a crash.
export function pursuit(){
 let pressure=0
 return function advance(time:number,dt:number,braking:boolean){
  pressure+=(Number(braking)-pressure)*(1-Math.exp(-dt*(braking?3.7:1.55)))
  const cycle=time*.97-.98
  const side=-Math.tanh(5.2*Math.sin((cycle+Math.PI*.5)*.5))
  const reach=.5+.5*Math.sin(cycle)
  const rush=reach+(1-reach)*pressure*reach*.94
  const ingress=Math.min(1,time/.81),ease=ingress*ingress*(3-2*ingress)
  const x=-1.51+(side*(5.63-rush*.33)+1.51)*ease
  const past=Math.min(1,Math.max(0,(time-.72)/1.34))
  const z=3.2+(5.44-19.32*rush)*past*past*(3-2*past)
  return {x,z,rush,turn:Math.PI+.37*side*ease}
 }
}
