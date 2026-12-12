import {surface} from './mars-surface'
import {visitors} from './visitors'
import * as T from 'three'
import {planet,stars,ship,group,mesh,pigment,neon,shape,flare,line,ease,limit,V,random,tau,put} from './orbit'
import {assembly,nebula} from './mars-art'
import {rider} from './mars-road'
import {temple} from './mars-temple'
import type {World,Frame} from './api'
import {copy} from './beyond'

// 0 approach, 1 first contact, 2 walk, 3 metamorphosis, 4 concert,
// 5 incursion, 6 vision, 7 course, 8 supernova.
export async function create(w:World,raw?:{stage?:number;song?:number}){
 const c=w.camera,s=w.scene,t=copy(w.lang)
 const voids=group(s),court=group(s),wastes=group(s),hall=group(s),limbo=group(s)
 c.far=2900;c.near=.04;c.updateProjectionMatrix()
 stars(voids,w.high)
 const globe=planet(voids,true,w.high)
 const sun=put(s,new T.DirectionalLight(0xffcab0,2.7),54,69,20)
 const ambient=put(s,new T.HemisphereLight(0xffcfb2,0x6a4650,1.33))
 const [model,soil]=await Promise.all([visitors(),surface(w.high)])
 const updateHall=temple(court,w.high),dance=assembly(court,w.high,model)
 const visitor=model.actor(hall,0xb6beb5)
 const friend=model.actor(court,0xb5b39a,false,-.86);friend.g.position.set(-2.28,0,-6.8)
 const apparitionBody=model.actor(court,0x928ba5,true,1.15)
 const extra=apparitionBody.g
 extra.scale.set(.74,.725,.68)
 const pulse=put(court,new T.PointLight(0x24e6e1,56,35),0,4,-6)
 const counter=put(court,new T.PointLight(0xe64924,70,37),6,9,2)
 const shield=mesh(court,new T.SphereGeometry(3.47,44,24),new T.MeshBasicMaterial({transparent:true,opacity:.18,color:0x65feeb,wireframe:true}),0,1,-9)
 const ark=ship(court);ark.scale.setScalar(2.23)
 const arc=neon(0xff9f64)
 const beam=mesh(court,new T.CylinderGeometry(.13,.13,1,8),arc)
 const target=mesh(court,new T.TorusGeometry(1.7,.079,6,40),arc);target.rotation.x=-1.571
 const flash=flare(court,0xff621c,0,2,-9,9)
 const road=rider(wastes,w.high,soil)
 const cosmos=nebula(limbo,w.high)
 const veil=soil.crater(hall)
 const fire=flare(voids,0xf55c33,0,0,-2.36,5)
 const haze=new T.FogExp2(0x9d665b,.00046)
 const a=V(),b=V(),up=V(0,1,0)
 let age=0,stage=-1,index=0,song=0,beatTime=0,effect=0,apparition=false,attack=0,lane=0,side=0
 let charge=0,reported=0,called=-1,travel=0,round=0
 const seek=Object.hasOwn(raw??{},'stage')&&[1,2,4,5,6,7,8].includes(raw!.stage??-1)?raw!.stage!:0
 function cue(i:number){
  song=i;beatTime=0
  w.music('acid'+String(song+1).padStart(2,'0'))
 }
 function enter(n:number){
  stage=n;age=0;index=0;called=-1
  w.cinematic=n!==2&&n!==4;w.driving=n===5||n===7
  w.trip=w.mach=undefined;w.actions=undefined
  effect=0;apparition=false;extra.visible=false;shield.visible=ark.visible=beam.visible=target.visible=flash.visible=false
  voids.visible=n===0||n===8;globe.sphere.visible=n===0;fire.visible=n===0
  hall.visible=n===1;court.visible=n>=2&&n<=5;wastes.visible=n===6||n===7;limbo.visible=n===8
  s.fog=n===6||n===7?haze:n===1?new T.FogExp2(0xb26549,.045):null
  s.background=new T.Color(n===0||n===8?0x030419:n===1?0xab6851:n>=6?0xa66050:0x17142a)
  sun.intensity=court.visible?.61:2.55;ambient.intensity=court.visible?.75:.71
  sun.position.set(n===1?-82:54,69,n===1?52:20)
  if(n===1){
   put(hall,new T.PointLight(0xbde5f9,19,6),1.46,3.54,-1.23)
   put(hall,new T.PointLight(0xef7355,3.8,6),-.93,1.96,2)
  }
  if(n===0)w.music('descent')
  if(n===1){w.sound('impact');w.music('temple')}
  if(n===2){w.pos.set(0,0,17);w.yaw=0;w.pitch=-.04;w.music('temple');w.say(t[14]+'   ↑',4)}
  if(n===3){w.line('gift',3.8);w.sound('pulse')}
  if(n===4){
   w.pos.set(0,0,-3.9);w.yaw=0;w.pitch=0
   cue(limit(Number.isInteger(raw?.song)?raw!.song!:0,0,11))
   const offer=(smoke:boolean)=>{
    if(stage!==4)return
    effect=smoke?11:8;apparition=smoke
    if(smoke)w.line('mirror',3.5)
    w.sound('rush',smoke?-.8:.8)
   }
   w.actions=[{label:t[18],run:()=>cue((song+1)%12)},{label:t[20],run:()=>offer(false)},{label:t[21],run:()=>offer(true)},{label:t[19],run:()=>enter(5)}]
  }
  if(n===5){cue(12);w.sound('growl');side=0;round=0;ark.visible=shield.visible=true}
  if(n===6){w.line('way',2.4);w.sound('growl');cue(15)}
  if(n===7){side=0;w.mach=0;reported=0;travel=0;charge=0;round=0;cue(15)}
  if(n===8){w.music('nova');w.sound('rush')}
  if([2,4,5,6,7,8].includes(n))w.checkpoint({stage:n})
 }
 enter(seek)
 function teleport(i:number){w.say('',0);enter(i)}
 const contact=['tongue','haze','reply','open','third','pineal']
 const starts=[.87,5.08,9.79,13.69,18.16,22.94,30.77]
 const lanes=[-1,1,-1,1,1,-1,-1,1,-1,1]
 return {tick(f:Frame){
  const dt=f.dt;age+=dt;beatTime+=dt
  const beat=Math.exp(-((beatTime*170/60)%1)*6)
  if(stage===0){
   const fall=ease(age,0,7.44)
   globe.sphere.position.set(6*(1-fall),-9+fall*8.6,-168+fall*117)
   globe.sphere.rotation.set(.16,.33+fall*.71,.29)
   c.position.set(0,0,0);c.lookAt(0,0,-1)
   fire.material.opacity=.88*ease(age,4.4,6.8)
   w.hud('Mars   /   06',t[12])
   if(f.skip||age>7.23)enter(1)
  }else if(stage===1){
   const wake=ease(age,0,3.8),reach=ease(age,7.54,9.67)*(1-ease(age,9.73,11.38))
   const y=1.69-(w.reduced?0:1.04*(1-wake))
   const close=ease(age,1.37,5.75)*(1-ease(age,7.21,9.23))+.8*ease(age,12,16)*(1-ease(age,24,30))
   const framing=Math.min(1,c.aspect*1.52)
   veil.position.x=w.reduced?0:Math.sin(age*.17)*5
   c.position.set(-.19*close,y+.51*close,2.24-.4*reach-.96*close+(1-framing)*.93)
   c.lookAt(0,2.19+.26*close,.19)
   if(!w.reduced)c.rotateZ(-.32*(1-wake))
   visitor.animate(age,reach,index===1||index===3||index===5||index===6)
   visitor.g.position.set(0,0,.41*reach);const awakening=ease(age,9,10)
   visitor.iris.visible=awakening>.01
   visitor.iris.scale.y=awakening
   if(index<6&&age>starts[index]){
    w.line(contact[index],starts[index+1]-starts[index]-.09);index++
   }
   if(reach>.91&&called<0){called=1;w.sound('chime')}
   w.trip=w.mild?0:reach*.42
   w.hud(t[13],'Mars')
   if(f.skip||age>starts[6])teleport(2)
  }else if(stage<=5){
   const beatScale=w.mild?.08:.36
   updateHall(age,stage>=4?beat*beatScale:0)
   dance(f.time,stage===2?0:stage===3?ease(age,.62,4.13):1,beat*beatScale,w.reduced)
   friend.animate(f.time,.19,false)
   friend.g.rotation.y=Math.atan2(w.pos.x+2.28,w.pos.z+6.8)
   pulse.intensity=55+66*beat*beatScale;counter.intensity=55+42*beat*beatScale
   counter.position.x=5*Math.sin(.84*f.time)
   if(stage===2||stage===4){
    w.move(f,(x,z)=>Math.abs(x)<11.88&&z<18.6&&z> -8,4,7)
    if(stage===2){
     const d=Math.hypot(w.pos.x,w.pos.z+8)
     w.hud(t[14],(d>=6?'↑  '+Math.ceil(d)+' m':t[15]),d<6?t[15]:'')
     if(d<6&&f.pressed)enter(3)
    }else{
     if(beatTime>=64*60/170||f.pressed){
      if(song===11){enter(5);return}
      cue(song+1)
     }
     effect=Math.max(0,effect-dt)
     w.trip=ease(effect,0,1.4)*(w.mild?.14:.86)
     extra.visible=apparition&&effect>0
     if(extra.visible){
      apparitionBody.animate(age,.31,effect>8,Math.sin(age*4.5)*.24)
      apparitionBody.iris.scale.y=1
      const range=1.61+.28*Math.sin(age*2.35)
      extra.position.set(w.pos.x-range*Math.sin(w.yaw),.08+.056*Math.sin(age*3),w.pos.z-range*Math.cos(w.yaw))
      extra.rotation.y=w.yaw
     }
     w.hud(t[17]+'   /   '+String(song+1).padStart(2,'0')+' · 12','170 BPM  ·  '+t[28],t[18])
    }
   }else if(stage===3){
    const k=ease(age,0,4.45)
    c.position.set(w.reduced?0:Math.sin(k*3)*2.1,2.42+k*.52,-4.5-2*k)
    c.lookAt(0,1.22,-9.6);w.hud(t[16])
    if(f.skip||age>4.67)teleport(4)
   }else{
    const span=w.mild?3.4:2.83
    const phase=limit(age/span,0,1)
    if(song!==12+Math.floor(round/2))cue(12+Math.floor(round/2))
    lane=lanes[round]
    side=limit(side+f.right*dt*2.08,-1,1)
    c.position.set(side*3.86,2.45,7);c.lookAt(0,2.58,-6.7)
    ark.position.set(3.8*Math.sin(f.time),9.38,-4.14);ark.rotation.y=f.time
    a.copy(ark.position);b.set(-lane*3.34,.1,3.3)
    if(round===0&&phase<.51)b.set(.1,2.9,-8.5)
    target.visible=beam.visible=flash.visible=true
    target.position.copy(b);target.scale.setScalar(1.5-.82*phase)
    beam.position.lerpVectors(a,b,.5)
    const length=a.distanceTo(b),thick=.24+1.24*ease(phase,.56,.95)
    beam.scale.set(thick,length,thick)
    beam.quaternion.setFromUnitVectors(up,a.subVectors(a,b).normalize())
    flash.position.copy(b);flash.material.opacity=phase**2*(w.mild?.21:.64)
    w.hud(t[22]+'  '+(round+1)+' / 8',(lane>0?'→':'←')+'   '+(span-age).toFixed(1)+' s   /   '+(song+1)+' · 16')
    if(phase===1){
     if(side*lane<.19){w.hurt(w.mild?90:182);w.sound('impact')}else w.sound('rush',lane)
     if(w.hp<=0)return
     if(++round===8){enter(6);return}
     age=0
    }
   }
  }else if(stage===6){
   c.position.set(0,2.43,3.9);c.lookAt(0,4.97,-13)
   road.tick(age,false,0,1,0,0,0,w.reduced)
   w.hud(t[23],t[25],t[24])
   if(f.pressed||f.skip)enter(7)
  }else if(stage===7){
   const span=w.mild?3.16:2.48
   const lap=age/span,exit=ease(lap,10,10.96)
   lane=lanes[Math.min(9,round)]
   side=limit(side+dt*f.right*2.19,-1,1)
   const phase=limit(lap-round,0,1)
   w.mach=Math.min(10,lap)
   travel+=dt*(18+10*w.mach)
   road.tick(age,true,travel,lane,side,phase,exit,w.reduced)
   const lean=side*3.48
   c.position.set(lean,1.72,1.97);c.lookAt(lean*.81,1.26,-7)
   if(!w.reduced)c.rotateZ(-.063*side)
   w.hud(t[25],round<10?(lane>0?'→':'←')+'  '+Math.max(.1,(1-phase)*span).toFixed(1)+' s':t[27])
   if(lap>=round+1&&round<10){
    if(side*lane<.15){w.hurt(w.mild?78:172);w.sound('impact')}else w.sound('rush',lane)
    if(w.hp<=0)return
    round++;reported=round;w.line('mach'+reported,1.44)
    if(round===10){w.sound('growl');w.sound('chime')}
   }
   if(exit>=1)enter(8)
  }else{
   w.hud(t[26]);cosmos.tick(age)
   c.position.set(0,0,0);c.lookAt(0,0,-1)
   if(age>8.6||f.skip)w.done()
  }
 },dispose(){w.actions=undefined;w.trip=w.mach=undefined}}
}
