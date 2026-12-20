import * as T from 'three'
import {catchModel,workshop,fishId,emptyHook} from './landing'
import {floatWake,floatSite,tide} from './horizon'
import {contact,extraction,spray} from './sea-spray'

const {smoothstep,lerp}=T.MathUtils
const {sin,cos,PI}=Math
const black=0x152125,green=0x1aba89,chrome=0xc6d4d7
export const duration=3.45

function reel(holder:T.Group){
 const w=workshop()
 w.shaft(black,[0,0,.26],[0,0,-.153],.028,.021,24)
 for(let i=0;i<16;i++){
  const z=.02+i*.014
  w.shaft(i===2?green:0x26373a,[0,0,z],[0,0,z+.006],.027,.027,16)
 }
 w.shaft(chrome,[0,0,-.14],[0,0,-.81],.014,.005,16)
 w.shaft(black,[0,0,-.154],[0,0,-.806],.0146,.0051,16)
 const path=[new T.Vector3(0,-.036,-.163)]
 for(const i of [0,.3,.56,.78,1]){
  const z=-.236-i*.572,r=.016-.009*i
  w.shaft(green,[0,0,z+.01],[0,0,z-.01],r+.001)
  w.shaft(chrome,[0,0,z],[0,-r*1.6,z],.002)
  w.hoop(chrome,0,-r*2,z,r*.63,.0017)
  path.push(new T.Vector3(0,-r*2,z))
 }
 w.shaft(chrome,[0,-.08,-.06],[0,0,-.038],.011)
 w.disc(black,0,-.078,-.08,.044,.061)
 w.disc(chrome,0,-.078,-.117,.041,.018)
 w.disc(green,0,-.078,-.139,.038,.038)
 w.disc(chrome,0,-.078,-.16,.042,.006)
 const rotor=workshop()
 rotor.hoop(chrome,0,0,0,.055,.0028,.69)
 rotor.shaft(black,[.026,0,0],[.055,0,0],.006)
 rotor.shaft(black,[-.026,0,0],[-.055,0,0],.006)
 rotor.shaft(0xd0b473,[0,.037,.03],[0,.047,.038],.006)
 const bail=rotor.finish(holder,.68,.26)
 bail.position.set(0,-.078,-.111)
 w.shaft(chrome,[0,-.078,-.087],[-.062,-.078,-.087],.009)
 w.finish(holder,.56,.35)
 const handle=workshop()
 handle.shaft(chrome,[0,0,0],[0,.057,0],.006)
 handle.shaft(black,[-.052,.057,0],[0,.057,0],.012)
 const crank=handle.finish(holder)
 crank.position.set(-.062,-.078,-.087)
 return {crank,bail,path}
}

// First-person tackle is built in metres. Only its origin follows the eye.
// The float and taut line remain in world space as the player looks around.
export function tackle(scene:T.Scene,eye:T.PerspectiveCamera,frame:T.Group,reduced:boolean){
 const base=new T.Group(),rod=new T.Group()
 scene.add(base);base.add(rod)
 base.visible=false
 const low=new T.Group();rod.add(low)
 const handle=reel(low),detail=new T.Group()
 rod.add(detail);detail.visible=false
 let fallback=false
 let action:Awaited<ReturnType<typeof import('./spinning').spinning>>|undefined
 void import('./spinning').then(m=>m.spinning(detail)).then(tick=>{action=tick}).catch(()=>{low.visible=true})
 const float=workshop()
 float.shaft(0xf6f5db,[0,-.077,0],[0,.079,0],.029,.026)
 float.shaft(0x1be794,[0,.016,0],[0,.085,0],.031,.02)
 // Stepped lacquer, brass collar, graphite stem and a high-contrast tip.
 float.shaft(0x073631,[0,.085,0],[0,.157,0],.008,.005)
 float.shaft(0xd0b473,[0,-.041,0],[0,-.035,0],.0295)
 float.shaft(0x152125,[0,-.076,0],[0,-.106,0],.029,.008)
 float.shaft(0x152125,[0,.073,0],[0,.082,0],.023)
 float.shaft(0xf1ffd1,[0,.117,0],[0,.147,0],.008)
 float.shaft(0x3eebad,[0,.148,0],[0,.161,0],.008)
 float.hoop(chrome,0,.168,0,.008,.0018)
 const bobber=float.finish(base,.04)
 const feed=handle.path.length-1,vertices=new Float32Array((feed+33)*3)
 const buffer=new T.BufferGeometry()
 buffer.setAttribute('position',new T.BufferAttribute(vertices,3).setUsage(T.DynamicDrawUsage))
 const line=new T.Line(buffer,new T.LineBasicMaterial({color:0xe8fff7,transparent:true,opacity:.83,depthWrite:false}))
 line.frustumCulled=false;line.raycast=()=>{};line.layers.set(1);base.add(line)
 const wake=floatWake(frame),mist=reduced?undefined:spray(base)
 let dragSpin=0,previous=0,turns=0,wound=false
 const models=new Map<number,ReturnType<typeof catchModel>>()
 const tip=new T.Vector3(),land=new T.Vector3(),end=tip.clone(),pivot=tip.clone(),sea=tip.clone(),back=tip.clone(),aim=tip.clone()
 function relative(out:T.Vector3,x:number,y:number,d:number){
  const h=d*Math.tan(eye.fov*PI/360)/eye.zoom
  return out.set(x*h*eye.aspect,y*h,-d).applyQuaternion(eye.quaternion).add(eye.position)
 }
 const centre=frame.getWorldPosition(new T.Vector3()),slope=new T.Vector2(),axis=tip.clone(),offset=tip.clone()
 let site:ReturnType<typeof floatSite>|undefined
 let waterY=0
 function waterPan(){
  // Keep the sound with the spray. The catch and line leave the water
  // while the player can still turn through the tail of the splash.
  offset.set(land.x,waterY,land.z).applyMatrix4(eye.matrixWorldInverse)
  return T.MathUtils.clamp(offset.x/Math.max(.001,Math.hypot(offset.x,offset.z)),-.8,.8)
 }
 function target(){
  // A slow decode must not change the rod length halfway through a cast.
  fallback=!action
  // Four crank revolutions give 13.2 rotor revolutions. Carry the remaining
  // fifth turn across casts so the brass index never snaps back to zero.
  if(wound)turns=(turns+4)%20
  wound=false
  eye.getWorldDirection(land)
  land.y=0;land.normalize().multiplyScalar(11.9).add(eye.position)
  land.y=centre.y+tide
  site=floatSite(frame,land.x-centre.x,land.z-centre.z)
 }
 function paint(t:number,index:number,spin:number,fade:number,seaStep=0){
  base.visible=fade>0
  wake.w=0
  if(!base.visible)return
  const idle=index<0,complete=t>=duration
  if(idle)fallback=false
  const fitted=fallback?undefined:action
  detail.visible=!!fitted;low.visible=!fitted
  const paid=idle?0:smoothstep(t,.28,contact)
  const haul=idle?0:smoothstep(t,extraction,3.39)
  const pull=idle||reduced?0:sin(PI*smoothstep(t,0,.48))
  const flex=idle||reduced?0:sin(PI*smoothstep(t,.35,1.38))+.46*sin(PI*haul)
  const fov=Math.tan(eye.fov*PI/360)
  // Draw the rod aside as the catch comes into view on a narrow phone.
  const aside=smoothstep(t,1.85,2.7)*(idle?0:1)
  const x=lerp(Math.min(.76,.67/eye.aspect),.88,aside)
  const dip=1.6*(1-fade)
  relative(rod.position,x, (fitted?-.48:-.67)-dip,.38/fov*.58)
  relative(aim,lerp(.19-.37*pull,.86,aside),.41+.92*pull-.52*flex-dip,fitted?1.95:1.06)
  rod.lookAt(back.copy(rod.position).multiplyScalar(2).sub(aim))
  const phase=(Number(frame.userData.seaTime)||0)+seaStep
  // Line pays off a spinning reel with the bail open and crank stationary.
  const coil=reduced?0:-PI*2*(turns+4*(idle&&wound?1:haul))
  if(!idle&&complete)wound=true
  const elapsed=Math.max(0,t-2.42)
  const settle=elapsed?Math.sin(14*elapsed)*Math.exp(-4.2*elapsed):0
  const tension=reduced?0:Math.min(1,.17*pull+.18*flex+.75*sin(PI*haul)+.108*settle+.042*(1+sin(phase*1.73)))
  rod.rotateZ(-.46-.31*haul+.17*pull)
  if(fitted)fitted(tip,coil,tension)
  else {handle.crank.rotation.x=coil;handle.bail.rotation.z=-3.3*coil;tip.copy(handle.path[feed])}
  rod.updateWorldMatrix(true,false)
  tip.applyMatrix4(rod.matrixWorld)
  // The loaded mesh carries its own thread. The procedural rod uses
  // the same line draw as the leader, through all five guide centres.
  buffer.setDrawRange(fitted?feed:0,fitted?33:feed+33)
  if(!fitted)for(let i=0;i<feed;i++){
   back.copy(handle.path[i]).applyMatrix4(rod.matrixWorld)
   buffer.attributes.position.setXYZ(i,back.x,back.y,back.z)
  }
  const u=land.x-centre.x,z=land.z-centre.z
  sea.copy(land)
  const level=idle?0:site?.(phase,slope)??0
  waterY=land.y+level
  const impact=Math.max(0,t-contact)
  mist?.(idle?0:t,land,level)
  const bob=reduced?0:-.068*sin(impact*17)*Math.exp(-5.3*impact)
  sea.y+=.014+level+bob
  if(idle){
   end.copy(tip);end.y-=.162
   if(!reduced)end.x+=.016*sin(phase*1.73)
  }else{
   end.copy(tip).lerp(sea,paid)
   end.y+=2.6*sin(PI*paid)-.162*(1-paid)
  }
  bobber.position.copy(end)
  bobber.scale.setScalar(idle?.34:lerp(.34,1,paid))
  const transfer=reduced?Number(haul>0):smoothstep(t,extraction,extraction+.23)
  bobber.visible=transfer<1
  if(bobber.visible){
   // Lean along the surface normal only at contact. Positive pitch
   // turns the stem toward +Z, so a rising wave in +Z needs -pitch.
   const tilt=reduced||idle?0:.56*smoothstep(impact,0,.12)
   if(tilt)bobber.rotation.set(-tilt*slope.y,0,tilt*slope.x)
   else bobber.rotation.set(0,0,0)
   // Terminate on the eyelet rather than through the painted body.
   end.set(0,.176,0);bobber.localToWorld(end)
  }
  if(!idle&&!reduced&&paid===1){
   if(index===emptyHook&&haul>0)wake.set(u,z,t-extraction,1-haul)
   else wake.set(u,z,impact,(1-.48*smoothstep(impact,.17,.76))*(1-smoothstep(impact,1.04,1.94)))
  }
  for(const entry of models.values())entry.item.visible=false
  const dt=Math.max(0,Math.min(.075,phase-previous));previous=phase
  if(!haul)dragSpin=0
  if(haul>0){
   if(!models.has(index))models.set(index,catchModel(base,index))
   const {item,rotors}=models.get(index)!
   item.visible=true
   const sway=reduced?0:Math.exp(-5*Math.max(0,t-2.79))*Math.sin(10*(t-2.79))
   // Lower the catch with the rod before hiding the rig on the way inside.
   relative(pivot,-.095+.044*sway,(innerHeight<480?.18:.094)+.036*sway-1.35*dip,.537)
   const size=Math.min(.273,.537*fov*Math.min(.92,1.28*eye.aspect))
   item.position.lerpVectors(sea,pivot,1-Math.pow(1-haul,3))
   item.position.y+=.156*sin(PI*haul)
   item.scale.setScalar(size*(.88+.12*haul))
   item.quaternion.copy(eye.quaternion)
   dragSpin=reduced?spin:T.MathUtils.damp(dragSpin,spin,17,dt)
   item.rotateY(dragSpin+(reduced?0:(1-haul)*PI*3+.315*sin(1.63*phase)))
   item.rotateX(.13+(reduced?0:sin(phase)*.092));item.rotateZ(-.072+.102*sway)
   if(index===fishId&&!reduced){
    rotors[0].rotation.x=.64*sin(phase*14)
    item.rotateZ(.083*sin(phase*7))
   }else if(!reduced)for(const rotor of rotors)rotor.rotation.z=phase*5
   end.set(0,[.369,.148,.192,.22,.22,.06,.43,.43][index],0)
   item.localToWorld(end)
   if(transfer<1){
    // At lift-off, start the hook under the float. Take up the leader
    // progressively so the eyelet never jumps to a new endpoint.
    const length=1-transfer
    axis.set(0,1,0).applyQuaternion(bobber.quaternion)
    offset.copy(item.position).sub(end).addScaledVector(axis,-.106).multiplyScalar(length)
    item.position.add(offset);end.add(offset)
    bobber.position.copy(end).addScaledVector(axis,.106*length)
    bobber.scale.setScalar(length)
    end.addScaledVector(axis,.282*length)
   }
  }
  const sag=idle?.005:complete?.024:.065+sin(PI*paid)*.41
  const wind=reduced?0:sag*.27*sin(phase*1.14)
  for(let i=0;i<33;i++){
   const k=i/32
   buffer.attributes.position.setXYZ(feed+i,lerp(tip.x,end.x,k)+wind*4*k*(1-k),lerp(tip.y,end.y,k)-sag*4*k*(1-k),lerp(tip.z,end.z,k))
  }
  buffer.attributes.position.needsUpdate=true
 }
 return {target,paint,waterPan,hide:()=>{base.visible=false;wake.w=0}}
}
