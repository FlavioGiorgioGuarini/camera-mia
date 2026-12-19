import {earthSeam} from './return-earth'
import {returnAtmosphere} from './return-atmosphere'
import {award} from '../awards-game'
import {visitors} from './visitors'
import {consoleReach} from './night-reach'
import * as T from 'three'
import {planet,stars,sky,ship,group,shape,line,flare,mesh,put,neon,pigment,tau,V,ease,limit} from './orbit'
import type {World,Frame} from './api'
import {bariMap} from './bari-map'
import {copy} from './beyond'

// Keep the repair responsive when the player starts late. Only an early
// continuous hold needs to wait for the pilot's line before the next scene.
function earthRepair(w:World){
 let voiceUntil=0
 return (f:Frame,age:number,charge:number,enter:boolean)=>{
  if(f.skip){
   voiceUntil=0
   w.line('',0)
  }else if(enter){
   const length=w.audio?.takeLength?.('home')
   voiceUntil=length?age+length+.12:0
   w.line('home',Math.max(5,voiceUntil))
  }
  const ceiling=age<voiceUntil?age/voiceUntil:1
  return limit(charge+f.dt*(f.use?.63:-.21),0,ceiling)
 }
}

const steeringThreshold=.22
// One luminous strip per side of the cabin. The tabs follow the same target
// direction, course and repair fraction as the controls and HUD.
function helm(attic:T.Group,s:number){
 const panel=group(attic,s*2.28,-.835,-2.14)
 panel.rotation.y=-s*.48
 const bars=new T.InstancedMesh(new T.BoxGeometry(),neon(0xffffff),35)
 const tmp=new T.Object3D(),color=new T.Color(),ice=new T.Color(0x86edf2),warm=new T.Color(0xffc890)
 panel.add(bars)
 function key(i:number,x:number,z:number,width:number,depth:number,angle=0){
  tmp.position.set(s*x,.022,z);tmp.rotation.set(0,angle*s,0)
  tmp.scale.set(width,.042,depth);tmp.updateMatrix()
  bars.setMatrixAt(i,tmp.matrix);bars.setColorAt(i,ice)
 }
 for(let i=0;i<21;i++)key(i,-1.34+.084*i,.28,.044,i%5?.101:.223)
 for(let i=0;i<8;i++){
  const a=i*tau/8
  key(21+i,-.82+.104*Math.cos(a),.544+.104*Math.sin(a),.052,.036,-a)
 }
 for(let i=0;i<6;i++)key(29+i,-.21+.068*(i%3),.52+(i<3?-1:1)*.063*(1-(i%3)*.33),.062,.04)
 let previous=-1
 return {panel,show(phase:number,dir:number,course:number,charge:number,voice:number){
  const called=phase===1&&dir===s,correct=course*s>=steeringThreshold
  const level=phase===2?Math.round(21*charge):phase===1?11+Math.round(course*s*10):Math.ceil(4+voice*16)
  const dial=phase===2?Math.ceil(charge*8):0
  const key=level*36+dial*4+Number(called)*2+Number(correct)
  if(key===previous)return
  previous=key
  for(let i=0;i<21;i++){
   const on=i<level
   bars.setColorAt(i,color.copy(called&&!correct?warm:ice).multiplyScalar(on?.81:.105))
  }
  for(let i=0;i<8;i++)bars.setColorAt(21+i,color.copy(ice).multiplyScalar(i<dial?.98:.21))
  for(let i=29;i<35;i++)bars.setColorAt(i,color.copy(correct?ice:warm).multiplyScalar(called?.95:.085))
  bars.instanceColor!.needsUpdate=true
 }}
}

export async function create(w:World,resume?:{land?:boolean;earth?:boolean}){
 const {scene,camera:c}=w,t=copy(w.lang)
 const space=group(scene),town=group(scene),attic=group(space)
 const map=await bariMap(town,w.high)
 const a=map.route[0],view=sky(scene,town),fog=scene.fog
 scene.fog=null;scene.background=new T.Color(0x030618)
 town.visible=false
 c.far=2450;c.updateProjectionMatrix()
 stars(space,w.high)
 const detail=w.high&&!w.touch
 const seam=earthSeam(detail)
 const earth=planet(space,false,detail,seam);earth.sphere.position.set(0,0,-133);earth.split(1)
 const sun=put(space,new T.DirectionalLight(0xffead8,3),15,8,7)
 returnAtmosphere(earth.sphere,detail,sun.position,seam.air)
 put(space,new T.HemisphereLight(0xb9c9ff,0xd58455,.51))
 flare(space,0xb7d2ff,72,48,-217,158)
 const black=ship(space);black.position.set(53,0,-112)
 const shell=pigment(0x222632,.44),silver=pigment(0x74777b,.29),led=neon(0x84f6ff)
 const arch=mesh(attic,new T.TorusGeometry(3.43,.17,12,120),shell,0,0,-3.9)
 arch.scale.x=1.8
 for(const s of [-1,1]){
  line(attic,shell,.14,[[s*4,-3.2,-4],[s*4.3,1,-4],[s*2.7,3.8,-4]])
  const dash=shape(attic,shell,s*2.28,-1.62,-2.14,3.14,1.52,1.4,true);dash.rotation.y=-s*.48
 }
 const grey=await visitors()
 const hosts=[-1,1].map(s=>{
  const host=grey.actor(attic,s>0?0xc1bcb4:0xacaabf,false,s*.94)
  host.g.scale.setScalar(.91+s*.028)
  const {panel,show}=helm(attic,s)
  const tap=consoleReach(host.limbs[s>0?1:0],panel)
  return {...host,s,show,tap}
 })
 const consoleLight=put(attic,new T.PointLight(0x8ab2f7,7,5),0,.41,.13)
 const turns=[1,-1,1,-1]
 const cold=new T.Color(0x8ab2f7),whole=new T.Color(0x98f1da)
 let shoulder=0,approachAge=0,diveAge=0,flightProgress=0
 const rings=Array.from({length:7},(_,i)=>{
  const ring=mesh(space,new T.TorusGeometry(2,.032,5,50),i%2?led:silver)
  ring.visible=false // A land checkpoint skips the cockpit update.
  return ring
 })
 // Fit both separated limbs on exceptionally narrow screens. A land
 // checkpoint may enter the dive without passing through the cockpit.
 function entryDistance(){
  const slope=Math.max(.08,c.aspect*Math.tan(c.fov*Math.PI/360)*.94)
  return Math.max(c.aspect<1?201:133,50.82*Math.hypot(1,1/slope)+10/slope+7.2)
 }
 let entryZ=-entryDistance(),frameZ=c.aspect<1?2.16:.32,entrySpeed=0
 const start=resume?.land?3:resume?.earth?2:0
 let phase=start,time=0,charge=0,side=0,count=0,dodges=0,started=false
 const repair=earthRepair(w)
 w.cinematic=true
 const change=(n:number)=>{
  time=0;phase=n;started=false
  if(n===2)w.checkpoint({earth:true})
  if(n===3)w.checkpoint({land:true})
 }
 w.music(start===3?'adriatic':'repair')
 return {tick(f:Frame){
  time+=f.dt
  const enter=!started;started=true
  w.driving=phase===1
  if(phase<=3)seam.advance(f.dt,w.reduced,w.mild)
  if(phase<=2){
   if(enter&&phase===0)w.line('save',5)
   if(phase===1){
    side=limit(side+f.dt*f.right*2.26,-1,1)
    if(!w.reduced)flightProgress+=f.dt/(w.mild?14.8:10.52)
   }
   if(phase===2)charge=repair(f,time,charge,enter)
   const portrait=c.aspect<1
   const frame=portrait?2.16:.32
   c.position.set(0,0,frame);c.lookAt(0,0,-10)
   // No indefinite approach when the player puts the controls down.
   const moving=phase===2&&!w.reduced
   if(moving)approachAge+=f.dt
   const approach=Math.tanh(approachAge/12)
   entryZ=-entryDistance()+7.2*approach
   frameZ=frame
   entrySpeed=moving?.6*(1-approach*approach):0
   earth.sphere.position.z=entryZ
   earth.sphere.rotation.z=.13
   // The steering timer restarts at each cue. The ship crosses only once.
   const drift=seam.air.flow.value
   black.rotation.y=drift*.88
   black.position.z=-45;black.position.x=27-54*ease(flightProgress,0,1)
   black.position.y=8+Math.sin(drift)*2;black.scale.setScalar(phase===1?3.5:1.55)
   const dir=turns[count]??0
   shoulder=T.MathUtils.damp(shoulder,Number(phase===1),8,f.dt)
   consoleLight.color.copy(cold).lerp(whole,charge)
   consoleLight.position.x=w.reduced?0:side*.31*shoulder
   hosts.forEach(({animate,g,s,tap,show,skull},i)=>{
    const voice=w.audio?.face?.(i===0?'greyA':'greyB')
    const stress=voice?.stress??0,gain=w.reduced?0:1
    g.position.set(s*(portrait?1.03:1.55),-2.17,-2.36)
    g.rotation.y=-s*(.53+1.54*shoulder+.175*Math.sin(f.time+i)*(1-shoulder)*gain)
    g.rotation.z=.049*side*shoulder*gain
    animate(f.time*gain+i*1.72,0,voice,-s*.18+.24*dir*shoulder*gain)
    skull.rotation.x+=.12*charge-.052*stress*gain
    show(phase,dir,side,charge,stress)
    tap(-s*.82,.09+.041*(1-charge),.544,.61+.39*Math.max(charge,shoulder))
   })
   rings.forEach((g,i)=>{
    // The cockpit instruments retain the steering cue without optic flow.
    g.visible=phase===1&&!w.reduced
    if(!g.visible)return
    const u=(f.time*.59+i/7)%1
    g.position.set(Math.sin(i*2.1)*12-side*4,2*Math.cos(i),-73+u*66)
    g.scale.setScalar(1+u*4)
   })
   if(phase===0){
    w.hud(t[0],t[1])
    if(time>=6||f.pressed||f.skip){w.line('',0);change(1)}
   }else if(phase===1){
    if(!w.reduced)c.rotateZ(-.13*side)
    const span=w.mild?3.7:2.63
    w.hud(t[1]+' · '+(count+1)+'/4',(dir>0?'→':'←')+'   '+Math.max(0,span-time).toFixed(1)+' s')
    if(time>=span){
     if(side*dir<steeringThreshold){w.hurt(w.mild?130:328);w.sound('impact')}
     else{
      w.sound('rush',dir)
      if(w.hp>0)award('evade',++dodges)
     }
     time=0
     if(++count===4)change(2)
    }
   }else{
    black.visible=false
    earth.split(1-ease(charge,0,1))
    w.hud(t[2],Math.floor(charge*100)+' %',t[3])
    if(charge>=1){change(3);w.sound('chime');w.music('adriatic')}
   }
  }else if(phase===3){
   if(enter){w.line('echo',5);w.music('adriatic')}
   if(!w.reduced)diveAge+=f.dt
   const motion=diveAge,dive=ease(motion,0,4.52)
   earth.split(0);attic.visible=black.visible=false
   // Match both position and closing speed at the last frame of the repair.
   // Preserve the original arrival radius, orientation and handoff time.
   earth.sphere.position.z=T.MathUtils.lerp(entryZ,-51,dive)+entrySpeed*motion*(1-limit(motion/4.52,0,1))**2
   earth.sphere.rotation.z=.13
   earth.sphere.rotation.y=.4*ease(motion,0,1.3)+dive*.84
   sun.position.x=15+dive*7
   c.position.set(0,0,frameZ*(1-dive));c.lookAt(0,0,-1)
   if(time>4.5||f.skip)change(4)
   w.hud(t[4],'41°08′ N  ·  16°52′ E')
  }else{
   if(enter){space.visible=false;town.visible=true;scene.fog=fog}
   // Cut directly to the square in reduced motion. The subtitle, score and
   // chapter handoff remain on the same timeline as the aerial descent.
   const d=w.reduced?1:ease(time,0,12.6),h=1-(1-d)**2.82
   c.position.set(-180+(a.x+180)*h,1.72+173*(1-d)**1.39,-150+(a.z+150)*h)
   view.sky.position.copy(c.position)
   view.wind.value=w.reduced?0:f.time
   c.lookAt(-14,8*d,-14)
   w.hud('Bari  /  '+t[4],'Piazza San Nicola · '+Math.round(c.position.y)+' m')
   if(time>13.33||f.skip)w.done()
  }
 }}
}
