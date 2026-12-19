import {formFor} from './forest-escalation.ts'
import {ambush} from './forest-ambush.ts'
import {trunkRadius,type Ground} from './forest-space.ts'

type Point={x:number;z:number}
type Pine=Point&{r:number;height:number}
type Cover=Point&{tree:Pine}
type Woods={
 ground:Ground;trunks:readonly Pine[];origin:Point;yaw:number;view:number
 blocked:boolean;reduced:boolean;excluded:(x:number,z:number)=>boolean
}
export type Nightmare='observe'|'hide'|'stalk'|'freeze'|'search'|'distort'|'shift'|'chase'|'coil'|'attack'|'retreat'
const distance=(p:Point,q:Point)=>Math.hypot(p.x-q.x,p.z-q.z)
const saturate=(n:number)=>Math.max(0,Math.min(1,n))
const smooth=(n:number)=>{const a=saturate(n);return a*a*(3-2*a)}

// A trunk is not just scenery. Choose a physically reachable point on its
// far side. Use the actual shaft collision envelope including overhead lean.
function shelter(woods:Woods,trail:Point,h:number,limit:number,previous?:Pine){
 const {ground,trunks,origin}=woods
 const pad=trunkRadius(h)+.09
 let best=Infinity,spot:Cover|undefined
 for(const tree of trunks){
  if(tree===previous||tree.height<h*.68||Math.abs(tree.x-origin.x)>9||Math.abs(tree.z-origin.z)>9)continue
  const gap=distance(tree,trail)
  if(gap<limit||gap>distance(origin,trail)+1.4)continue
  const amount=(tree.r+pad+.11)/gap
  const x=tree.x+(tree.x-trail.x)*amount,z=tree.z+(tree.z-trail.z)*amount
  const cost=Math.hypot(x-origin.x,z-origin.z)+.49*gap
  if(cost>=best||!ground.open(x,z,pad,true)||woods.excluded(x,z))continue
  if(!ground.clear(origin.x,origin.z,x,z,pad,true)||ground.clear(trail.x,trail.z,x,z,.04))continue
  spot={x,z,tree};best=cost
 }
 return spot
}

// A conservative horizontal frustum test, including the body width, head
// height, camera pitch and the available field of view on wide displays.
function unseen(woods:Woods,f:Sense,q:Point,h:number){
 const dx=q.x-f.x,dz=q.z-f.z,c=Math.cos(woods.yaw),s=Math.sin(woods.yaw)
 const span=.52*h+.46,lat=Math.abs(dx*c-dz*s)
 const depth=-(dx*s+dz*c)*Math.cos(f.pitch)+span+Math.abs(Math.sin(f.pitch))*(h+1)
 return depth<0||lat-span>depth*Math.tan(woods.view)
}

// Keep a single owner of the old ambush cooldown. Lock the warned spot
// in world space. A turn, a sprint through it or a blocked escape cancels it.
function crossing(){
 const breach=ambush()
 let pending:Point|undefined
 let age=0,shift=0,delay=0,dissolve=0,side=1
 function cancel(){pending=undefined;age=shift=0;delay=3.4}
 function reset(){
  if(pending)cancel()
  dissolve=0
 }
 function step(f:Sense,w:Woods,h:number,allowed:boolean){
  const dt=f.dt
  delay=Math.max(0,delay-dt)
  if(shift>0){
   shift=Math.max(0,shift-dt)
   dissolve=smooth((shift-.08)/.74)
   if(shift)return 'shift' as const
   cancel()
  }
  const pad=trunkRadius(h)+.15
  const fits=(p:Point)=>unseen(w,f,p,h)&&distance(f,p)>3.4+.21*h&&
   w.ground.open(p.x,p.z,pad,true)&&w.ground.clear(f.x,f.z,p.x,p.z,.49,true)&&!w.excluded(p.x,p.z)
  const blocked=!allowed||f.pages<3||f.mild||w.reduced||w.blocked||delay>0||dt<=0||
   f.distance<13||!unseen(w,f,w.origin,h)||!!pending&&!fits(pending)
  const s={x:f.x,z:f.z,yaw:w.yaw+Math.PI+side*.27,
   angle:f.angle,distance:f.distance,pages:f.pages,height:h,blocked}
  const result=breach(dt,s,w.ground,(x,z)=>!fits({x,z}))
  if(result?.signal){
   pending=result.target;side*=-1;age=0
  }
  if(pending&&!result)cancel()
  if(result?.arrive&&pending){
   shift=.86;dissolve=1
   return 'shift' as const
  }
  if(pending){
   age+=dt;dissolve=smooth((age-.12)/.69)
   return 'distort' as const
  }
  dissolve=Math.max(0,dissolve-dt*3)
 }
 return {step,reset,landing:()=>pending,dissolve:()=>dissolve}
}

// Memory belongs to the creature, not the player. A covered, stationary player
// leaves the search anchored to the last actual sight or sound.
export type Phase='still'|'listen'|'track'|'search'|'coil'|'surge'|'strike'|'recoil'
type Sense={
 dt:number;distance:number;clear:boolean;walking:boolean;running:boolean;lit:boolean
 angle:number;pitch:number;baseY?:number;stature?:number;pages:number;mild:boolean;road:boolean
 x:number;z:number;atTrail:boolean;contact:boolean;woods?:Woods;pressure?:boolean
}
// From page four the creature reads a sustained lateral run during a coil.
// Commit once on release: braking or cutting back can wrong-foot it. This
// affects steering only, never the player's location, the trail or hit range.
function intercept(){
 let x=0,z=0,vx=0,vz=0,duration=0,sampling=false
 let goal:Point|undefined
 function reset(){goal=undefined;sampling=false;duration=vx=vz=0}
 function aim(f:Sense,w:Woods,h:number,phase:Phase){
  if(f.pages<4||f.pages>7||f.mild||w.reduced||w.blocked||!f.clear||f.dt<=0){
   reset();return
  }
  if(phase==='coil'&&f.walking&&f.running){
   if(sampling){
    const dx=(f.x-x)/f.dt,dz=(f.z-z)/f.dt
    // Discard discontinuities such as scripted relocations and re-entry.
    if(dx*dx+dz*dz>100||dx*vx+dz*vz<0)reset()
    else{
     const k=1-Math.exp(-f.dt*10)
     vx+=(dx-vx)*k;vz+=(dz-vz)*k;duration+=f.dt
    }
   }
   sampling=true;x=f.x;z=f.z
  }else if(phase==='surge'){
   if(sampling){
    sampling=false
    // Sample the position on the release frame. Basing the lead on the
    // previous frame would make low-refresh devices artificially easier.
    if(distance(f,{x,z})>10*f.dt){reset();return}
    x=f.x;z=f.z
    const speed=Math.hypot(vx,vz),dx=x-w.origin.x,dz=z-w.origin.z
    const lateral=Math.abs(vx*dz-vz*dx)
    if(duration>=.26&&speed>2.2&&lateral>speed*Math.hypot(dx,dz)*.34){
     const lead=Math.min(.29+.085*(f.pages-4),2.85/speed)
     const X=x+vx*lead,Z=z+vz*lead,r=trunkRadius(h)+.05
     if(!w.excluded(X,Z)&&w.ground.clear(x,z,X,Z,.33)&&w.ground.clear(w.origin.x,w.origin.z,X,Z,r,true))goal={x:X,z:Z}
    }
   }
   return goal
  }else reset()
 }
 return {aim,reset}
}
// The combat phase remains the source of truth for impact timing. The
// behaviour layer spends that motion budget on cover, stalking and withdrawal.
function intent(){
 const gap=crossing(),cut=intercept()
 let mode:Nightmare='observe',age=0,clock=0,stare=0,coverAt=0,perch=0,climb=0,distortion=0
 let cover:Cover|undefined,tree:Pine|undefined,last:Pine|undefined,escape:Point|undefined
 function reset(){
  gap.reset();cut.reset();cover=tree=last=escape=undefined;age=stare=coverAt=perch=climb=distortion=0
  mode='observe'
 }
 function direct(f:Sense,phase:Phase,trail:Point,h:number,blind:number,beam:boolean,spent:boolean,seen:boolean,speed:number){
  const w=f.woods,dt=f.dt,n=f.pages,d=f.distance
  clock+=dt
  const gaze=seen&&Math.abs(f.angle)<.44
  stare=gaze?stare+dt:0
  let next:Nightmare=phase==='strike'?'attack':phase==='coil'?'coil':phase==='recoil'?'retreat':
    phase==='search'?'search':phase==='still'||phase==='listen'?'observe':'chase'
  let target=trail
  if(w&&!f.road){
   target=cut.aim(f,w,h,phase)??trail
   const crossing=gap.step(f,w,h,phase==='track'&&blind<1.6&&!beam&&!climb&&!f.pressure)
   if(crossing){
    next=crossing;speed=0;cover=undefined
   }else if(gap.dissolve()>0){
    // A cancelled warning may still have a partially invisible body.
    // Finish rematerialising before moving or winding up an attack.
    next='observe';speed=0;cover=undefined
   }else if(phase==='recoil'){
    if(mode!=='retreat'){
     escape=undefined
     const a=Math.atan2(w.origin.x-f.x,w.origin.z-f.z)
     for(const turn of [0,.68,-.68,1.22,-1.22]){
      const x=w.origin.x+3.1*Math.sin(a+turn),z=w.origin.z+3.1*Math.cos(a+turn)
      if(!w.excluded(x,z)&&w.ground.clear(w.origin.x,w.origin.z,x,z,trunkRadius(h)+.05,true)){
       escape={x,z};break
      }
     }
    }
    if(escape){
     target=escape
     const t=mode==='retreat'?age:0
     speed=2.8*smooth((t-.11)/.26)*(1-smooth((t-1.05)/.42))
    }
   }else if((phase==='track'||phase==='search'&&cover&&blind<4.2)){
    const cautious=!f.pressure&&n<4&&d>4.5
    const limit=n===0?18.5:n===1?13:n===2?8.6:6.3
    if(blind>.67&&!cover){next='search';cover=undefined}
    else if(cautious&&n<2&&d<limit&&!cover){next='observe';speed=0}
    else if(cautious&&gaze&&(n<2||stare<1.52)&&!spent){next='freeze';speed=0}
    else if(cautious||cover||beam&&d>7&&n>=4){
     if(!cover&&clock>=coverAt){
      coverAt=clock+1.15
      cover=shelter(w,trail,h,limit,last)
      perch=0
     }
     if(cover){
      next='hide';target=cover
      const perched=distance(w.origin,cover)<.24
      if(perched){
       speed=0;perch+=dt
       if(n>=2&&perch<1.78&&!w.reduced){
        tree=cover.tree
        climb=smooth(perch/.73)*(1-smooth((perch-1.13)/.65))
       }
       if(perch>2.05){
        last=cover.tree;cover=undefined;coverAt=clock+2.6
       }
      }else speed*=n>=2?1.32:.67
     }else{
      next='stalk'
      const stride=.5+.5*Math.sin(clock*4.85+.9*n)
      speed*=d<limit?.18:n===0?.34:n===1?.59:.49+1.03*stride*stride
     }
    }else if(gaze&&n>=4&&stare<.42&&!spent&&d>6){next='freeze';speed=0}
   }
   if(next!=='hide'){
    if(next!=='freeze')cover=undefined
    climb=Math.max(0,climb-2.8*dt)
   }
   if(!climb)tree=undefined
  }
  const changed=mode!==next
  age=changed?0:age+dt;mode=next
  const distortionGoal=!w||f.road||w.reduced||f.mild?0:next==='distort'?(.28+.55*gap.dissolve()):
   next==='shift'?.72*gap.dissolve():n>=5?saturate((23-d)/19)*(seen?.87:.42)*(spent?1.1:beam?.25:1):0
  if(w?.reduced||f.mild)distortion=0
  else distortion+=(distortionGoal-distortion)*(1-Math.exp(-dt*5.7))
  return {mode,changed,age,seen,distortion,climb,tree,dissolve:gap.dissolve(),landing:gap.landing(),
   speed,x:target.x,z:target.z}
 }
 return {reset,direct}
}

export function hunter(){
 const action=intent()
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
  action.reset()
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
  const seen=f.clear&&Math.abs(f.angle)<(f.woods?.view??.83)&&f.pitch>bottom-.63&&f.pitch<top+.58
  const lit=f.clear&&f.lit&&d<16&&Math.abs(f.angle)<.24&&f.pitch>bottom-.4&&f.pitch<top+.235
  heat=Math.max(0,heat+(lit&&!burnt?1:lit?-.46:-1.35)*dt)
  if(heat>=2.8)burnt=true
  if(heat<.13)burnt=false
  const beam=lit&&!burnt
  const sight=f.clear&&d<(f.lit?33+n*1.6:(f.walking?10:4.7)+n*.7)
  const hear=f.walking&&d<(f.running?23+n*2.35:6.7+n*.6)*(f.clear?1:.78)
  // At two pages the pulse can be tracked even when the player is still
  // behind cover. It updates a trail, never the clear-line hit test.
  const form=f.mild||!f.woods||f.road?0:formFor(n)
  const pulse=form>0&&d<12+form*2.7
  if(sight||hear||pulse||f.road)remember(f.x,f.z,6+n*.61)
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
   if(n&&(!f.woods||n>=4)&&f.clear&&d>4.5&&d<13+n&&cooldown===0&&!beam&&!f.road)transition('coil')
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
  const speed=(f.road?7.2:1.63+n*.51+form*.22+(f.pressure?1.54:0))*scale*(f.mild?.73:1)*(beam?.28:1)
  const plan=action.direct(f,phase,{x,z},h,blind,beam,lit&&burnt,seen,speed)
  if(plan.mode==='shift'||plan.mode==='distort'||plan.dissolve>0){
   hit=false;wind=0;cooldown=Math.max(cooldown,1.3)
   if(phase!=='track')transition('track')
  }
  const result={phase,entry,hit,beam,spent:lit&&burnt,charge:Math.min(1,heat/2.8),wind,
   strike:phase==='track'?0:strike,breath,blind,tracks,...plan}
  entry=false
  return result
 }
 return {step,signal,trail:()=>({x,z})}
}

export type NightmareFrame=ReturnType<ReturnType<typeof hunter>['step']>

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

// Apply inertia in the car's frame. The raw pass still drives the warning
// cue, including a change of pace when the driver hits a barrier.
export function windshieldPass(){
 const runner=pursuit()
 const pose={x:-1.51,z:3.2,grip:0,turn:0,reach:0},prior={...pose}
 let decay=1,average=1
 // Exact first-order response to a target moving linearly over this step.
 // Braking can change its velocity sharply without snapping the pose.
 function follow(key:keyof typeof pose,target:number){
  pose[key]=pose[key]*decay+prior[key]*(average-decay)+target*(1-average)
  prior[key]=target
  return pose[key]
 }
 return (time:number,dt:number,braking:boolean,carX:number,remaining:number,mild:boolean,reduced:boolean)=>{
  const pass=runner(time,dt,braking)
  const k=dt/.062
  decay=Math.exp(-k);average=k?-Math.expm1(-k)/k:1
  const lead=-pass.z,ahead=smooth((lead-4.6)/5.6)
  // Sweep in from the shoulder over 4.4 metres. Nesting a second easing
  // inside the last part of the turn compressed the whole grab to a few frames.
  const allowed=mild||reduced?0:smooth((remaining-16)/8)
  const grip=allowed?smooth((lead-5.8)/4.4):0
  const snatch=follow('grip',grip)*allowed
  const pull=ahead*(mild?.21:.73)+.21*grip*allowed
  const x=follow('x',pass.x*(1-.82*pull)+carX*.77*pull)
  const z=follow('z',pass.z+2.6*pull+4.4*grip*allowed)
  const reach=follow('reach',pull),twist=follow('turn',smooth((lead-1.3)/7.7))
  const face=Math.atan2(carX-.382-x,-z),arc=face-pass.turn
  const turn=pass.turn+twist*Math.atan2(Math.sin(arc),Math.cos(arc))
  return {x,z,turn,reach,twist,ahead,snatch,rush:Math.max(pass.rush,ahead)}
 }
}
