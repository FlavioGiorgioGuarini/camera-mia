import * as T from 'three'
import {echoes} from './forest-escalation'
import type {World} from './api'
import type {Terrain} from './forest-land'
import type {Breach} from './forest-breach'

export function aftershock(w:World,root:T.Group,ground:Terrain){
 const clock=echoes()
 const ring=new T.Mesh(new T.RingGeometry(.958,1,64),new T.MeshBasicMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,color:0xff9d60}))
 ring.rotation.x=-Math.PI/2
 const teeth=new T.InstancedMesh(new T.ConeGeometry(1,1,6),new T.MeshStandardMaterial({
  color:0x25191b,emissive:0x441711,roughness:.65}),32)
 teeth.frustumCulled=false
 teeth.instanceMatrix.setUsage(T.DynamicDrawUsage)
 const temp=new T.Object3D()
 root.add(ring,teeth)
 function reset(){clock.reset();ring.visible=teeth.visible=false}
 reset()
 const clear=(a:{x:number,z:number},b:{x:number,z:number})=>ground.clear(a.x,a.z,b.x,b.z,.06)
 function step(dt:number,phase:number,shot:Breach|undefined,allowed:boolean){
  if(w.mild){reset();return}
  const e=clock.step(dt,phase,w.pos,shot?.cue==='impact'?shot.mark:undefined,allowed&&!shot,clear)
  if(!e){ring.visible=teeth.visible=false;return}
  const {mark,roots,reach,begin,strike,hit,t}=e
  if(begin)w.sound(roots?'growl':'pulse')
  if(strike){
   w.sound(roots?'rush':'impact')
   if(hit)w.hurt(roots?156:102)
  }
  ring.visible=t<1
  if(ring.visible){
   ring.position.set(mark.x,ground.floor(mark.x,mark.z)+.105,mark.z)
   ring.material.color.setHex(roots?0xff6543:0xffbe80)
   ring.scale.setScalar(reach);ring.material.opacity=.4+.53*t
  }
  const height=t<1?.06+.16*t:Math.max(0,1-(t-1)*2.1)*(roots?1.95:.66)
  teeth.visible=height>0&&!w.reduced
  if(teeth.visible){
   const radius=roots?reach:reach*Math.min(1,.25+t*.75)
   for(let i=0;i<teeth.count;i++){
    const a=2*Math.PI*i/teeth.count,dx=Math.sin(a),dz=Math.cos(a)
    const r=radius*(roots&&i%2?.46:.96)
    const x=mark.x+dx*r,z=mark.z+dz*r
    const h=height*(.84+.16*Math.sin(i*17))
    temp.position.set(x,ground.floor(x,z)+h*.44,z)
    temp.rotation.set(-dz*.32,a*.31,dx*.32,'ZXY')
    temp.scale.set(.075+.074*h,h,.09+.05*h)
    temp.updateMatrix();teeth.setMatrixAt(i,temp.matrix)
   }
   teeth.instanceMatrix.needsUpdate=true
  }
  return e
 }
 return {step,reset}
}
