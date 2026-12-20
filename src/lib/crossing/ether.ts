import {award} from '../awards-game'
import * as T from 'three'
import type {Factory,Frame} from './api'
import {etherText} from './ether-copy'
import {buildSpace} from './ether-space'
import {folio, pressureSuit, transit} from './ether-art'
import {sling} from './ether-sling.ts'
import {etherFoley} from './ether-foley.ts'

const {sin,cos,hypot,atan2,exp}=Math
const clip=T.MathUtils.clamp
const valid=(i:unknown):i is number=>Number.isSafeInteger(i)&&Number(i)>=0&&Number(i)<17
const count=(n:number)=>String(n).padStart(2,'0')
const arrows=['↑','↗','→','↘','↓','↙','←','↖']
// Positions are in metres. The page ribbon weaves between the inhabited cells.
const bends=[
  [0,0],[3,1],[4,4],[.5,6],[-4,4],[-5,0],[-2,-3],[2,-4],[5,-1],
  [4,3],[0,6],[-4,4],[-5,-1],[-2,-4],[2,-5],[4,-2],[2,1],[0,2]
]
const points=bends.map(([x,y],i)=>new T.Vector3(x,y,-5-i*8))

export const create:Factory=(w,resume)=>{
  const t=etherText(w.lang,w.it)
  const {scene,pos,camera}=w,portal=points[17]
  const kept=new Set<number>(Array.isArray(resume?.pages)?resume.pages.filter(valid):[])
  const velocity=new T.Vector3(),v=new T.Vector3(),line=new T.Vector3()
  const gateOpen=()=>kept.size===17
  const space=buildSpace(w,points)
  const pages=points.slice(0,17).map((point,id)=>folio(scene,id,point,w.high))
  const suit=pressureSuit(w,t)
  const gate=transit(w,portal,space.field),foley=etherFoley(w)
  const race=sling(w,resume)
  w.guiding=false
  let reading=-1,bookEdge=false,aim=0,flight=-1
  function display(id:number){
    reading=id;suit.read(id)
    w.ui?.toggleAttribute('data-folio',id>=0)
  }
  let lastYaw=0,lastPitch=0,started=false,announced=-1
  const origin=new T.Vector3(),through=new T.Vector3(),oldRotation=new T.Quaternion(),newRotation=new T.Quaternion()
  const onSave=()=>w.checkpoint({type:'margin',pages:[...kept],open:reading,...race.saved()})
  w.music(gateOpen()?'white':'fold')
  w.eye=0;w.cinematic=false;pos.set(0,0,0);w.yaw=0;w.pitch=0
  for(const id of kept)pages[id].mesh.visible=false
  if(kept.size){
    const previous=Array.from(kept).at(-1)!
    pos.copy(points[previous]);pos.z+=1.92
    if(valid(resume?.open)&&kept.has(resume.open)){
      display(resume.open)
    }
  }
  function nearest(){
    if(gateOpen())return 17
    let best=-1,distance=Infinity
    for(let i=0;i<17;i++)if(!kept.has(i)){
      const d=pos.distanceToSquared(points[i])
      if(d<distance){best=i;distance=d}
    }
    return best
  }
  function lookAt(i:number){
    line.subVectors(points[i],pos)
    const raw=atan2(-line.x,-line.z)
    const yaw=atan2(sin(raw-w.yaw),cos(raw-w.yaw))
    // Match the shell pitch limit, even if a loose sheet is directly overhead.
    const pitch=clip(atan2(line.y,hypot(line.x,line.z)),-1.35,1.35)-w.pitch
    return {yaw,pitch,d:line.length()}
  }
  function approach(f:Frame){
    const dt=f.dt,stopping=w.guiding&&f.pressed
    if(w.guiding&&(f.forward||f.right||Math.abs(lastYaw-w.yaw)+Math.abs(lastPitch-w.pitch)>.0005)){
      w.guiding=false;velocity.set(0,0,0)
    }
    if(!w.guiding)aim=nearest()
    const {d,yaw,pitch}=lookAt(aim)
    const boost=race.track(f,aim,points[aim],d)
    if(w.guiding){
      const blend=1-exp(-dt*(w.reduced?11:6.3))
      w.yaw+=yaw*blend;w.pitch+=pitch*blend
      const clearance=aim===17?3.16:1.89
      const travel=Math.min(Math.max(0,d-clearance),dt*8.15*boost,Math.max(0,d-clearance)*(1-exp(-dt*5.7*boost)))
      pos.addScaledVector(line.normalize(),travel)
      if(d-clearance<.06&&Math.abs(yaw)+Math.abs(pitch)<.1)w.guiding=false
    }else{
      // Six-direction travel via forward gaze, strafe and reverse. Thrusters damp
      // rapidly on release to make stopping with a thumbstick as easy as a key.
      const ax=cos(w.yaw),az=sin(w.yaw),up=sin(w.pitch),look=cos(w.pitch)
      v.set(-az*look*f.forward+ax*f.right,up*f.forward,-ax*look*f.forward-az*f.right)
      v.multiplyScalar((f.run?10.3:5.35)*Math.min(1.7,boost)/Math.max(1,v.length()))
      velocity.lerp(v,w.reduced?1:1-exp(-dt*(v.lengthSq()?8:13)))
      pos.addScaledVector(velocity,dt)
      pos.x=clip(pos.x,-27,27);pos.y=clip(pos.y,-22,22);pos.z=clip(pos.z,portal.z-13,15)
    }
    lastYaw=w.yaw;lastPitch=w.pitch
    const here=pos.distanceTo(points[aim])
    const range=aim===17?4.7:2.55,near=here<range
    // Keep the interaction radius precise. Only the sound needs a margin
    // against repeated boundary crossings or a close-range spawn.
    if(here>range+.55)announced=-1
    if(near&&announced!==aim){
      announced=aim
      if(started&&(!f.pressed||w.guiding))foley.beacon(points[aim],aim)
    }
    started=true
    const arrow=here<.25||hypot(yaw,pitch)<.13?'◎':arrows[(Math.round(atan2(-yaw,pitch)*4/Math.PI)+8)%8]
    const destination=aim===17?t.mars:t.paper+' '+count(aim+1)
    w.hud(t.title+'   '+kept.size+' / 17'+race.badge(),
      arrow+'   '+destination+'   ·   '+Math.ceil(here)+' '+t.metre+'   ·   '+(w.guiding?t.tracking:near?t.near:t.pilot),
      w.guiding?t.stop:near?(aim===17?t.cross:t.read):t.guide)
    if(!f.pressed)return
    // A tap on Stop in the arrival frame must not collect the page.
    if(stopping){w.guiding=false;return}
    if(!near){
      velocity.set(0,0,0);w.guiding=true;w.sound('pulse');return
    }
    velocity.set(0,0,0);foley.hush()
    if(aim<17){
      race.bank(aim);kept.add(aim);pages[aim].mesh.visible=false;display(aim)
      if(w.hp>0)award('sheets',kept.size)
      bookEdge=true;w.sound('chime');onSave()
      if(kept.size===1)w.line('margin',3.9)
      if(gateOpen()){w.music('white');w.line('erasure',5.2)}
    }else{
      w.cinematic=true;flight=0
      origin.copy(pos)
      through.copy(portal).sub(origin)
      if(through.lengthSq()<.03)through.set(0,0,-1)
      through.normalize()
      oldRotation.setFromEuler(new T.Euler(w.pitch,w.yaw,0,'YXZ'))
      const target=new T.Matrix4().lookAt(origin,v.copy(origin).add(through),camera.up)
      newRotation.setFromRotationMatrix(target)
      camera.position.copy(origin);camera.quaternion.copy(oldRotation)
      w.sound('rush');w.say(t.leave,3.8)
    }
  }
  function read(f:Frame){
    if(f.pressed){
      display(-1);foley.close()
      w.guiding=false;aim=nearest();onSave()
      return
    }
    const axis=f.right>.54?1:f.right<-.54?-1:0
    const step=(f.pageTurns||(!bookEdge?axis:0))%kept.size
    if(step){
      const order=[...kept].sort((a,b)=>a-b)
      display(order[(order.indexOf(reading)+step+order.length)%order.length])
      onSave();foley.turn(step,reading)
    }
    bookEdge=!!axis
    const progress=kept.size+' / 17'
    const rtl=w.lang==='ar'||w.lang==='he'
    w.hud(t.paper+' '+count(reading+1)+'   ·   '+(rtl?'\u2066'+progress+'\u2069':progress),
      t.lines[reading]+(kept.size>1?'\n'+t.archive:''),t.next)
  }
  aim=nearest()
  if(kept.size){
    const d=lookAt(aim);w.yaw+=d.yaw;w.pitch+=d.pitch
  }
  return {pause:foley.pause,resume:foley.resume,dispose(){
    w.guiding=false;race.dispose();foley.dispose();w.ui?.removeAttribute('data-folio')
  },tick(f:Frame){
    if(flight>=0){
      flight+=f.dt
      const k=clip(flight/4.5,0,1)
      // Interaction works from any direction. Keep the chosen view during
      // the reduced-motion fade, even if the gate is behind the reader.
      if(!w.reduced){
        camera.quaternion.copy(oldRotation).slerp(newRotation,1-(1-clip(k*4,0,1))**3)
        camera.position.copy(origin).lerp(portal,clip(k*1.85,0,1)**2).addScaledVector(through,Math.max(0,k-.54)**2*54)
      }
      w.hud(t.mars,t.leave)
      if(f.skip||flight>=(w.reduced?1.8:4.5)){w.done();return}
    }else if(reading>=0)read(f)
    else approach(f)
    const gaze=w.cinematic?camera.position:pos
    const time=w.reduced?0:f.time
    space.update(gaze,time)
    for(let i=0;i<17;i++)if(!kept.has(i))pages[i].update(gaze,time,i===aim)
    gate.update(gaze,time,gateOpen(),flight)
    suit.update(time,flight<0,w.guiding?1:velocity.length()/10,kept.size)
  }}
}
