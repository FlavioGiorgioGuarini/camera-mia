import * as T from 'three'
import {theatreFlavio} from './theatre-players'
import {theatreCues} from './theatre-cues'
import type {World} from './api'

// An astronomer whose face is the escapement of a clock. The hands unwind
// first, followed by the celestial rings and finally the shattered masonry.
export function reversal(w:World){
 const root=new T.Group(),clock=new T.Group(),face=new T.Group(),arm=new T.Group()
 root.add(clock);clock.add(face,arm)
 const animate=theatreFlavio(root,w.high,w.reduced)
 const flavio=root.getObjectByName('IX · Flavio')!
 flavio.position.x=-.76;flavio.rotation.y=1.19
 const line=theatreCues()('incident',14.3)
 const brass=new T.MeshStandardMaterial({color:0xffc15c,roughness:.22,metalness:.65})
 const mantle=new T.MeshStandardMaterial({color:0x202043,roughness:.47,flatShading:true})
 const shine=new T.MeshBasicMaterial({color:0x96edff})
 const tau=2*Math.PI
 function part(parent:T.Group,g:T.BufferGeometry,m:T.Material,y:number,z=0){
  const o=new T.Mesh(g,m);parent.add(o);o.position.set(0,y,z);return o
 }
 clock.position.x=.83;clock.rotation.y=-1.05
 const robe=new T.LatheGeometry([new T.Vector2(.47,0),new T.Vector2(.24,1.3),new T.Vector2(.4,1.66),new T.Vector2(.1,1.78)],14)
 part(clock,robe,mantle,0)
 face.position.y=2.06;arm.position.set(-.3,1.55,0)
 part(arm,new T.CylinderGeometry(.119,.078,.68,12),brass,-.31)
 part(arm,new T.IcosahedronGeometry(.101,1),shine,-.71)
 part(face,new T.SphereGeometry(.24,28,16),mantle,0)
 part(face,new T.TorusGeometry(.244,.019,8,52),brass,0,.115)
 const iris=part(face,new T.TorusGeometry(.1,.014,7,32),shine,0,.24)
 const needle=part(face,new T.BoxGeometry(.012,.43,.01),brass,0,.268)
 const orbits=Array.from({length:7},(_,i)=>part(root,new T.TorusGeometry(2.15+i*.51,.013+i*.002,6,96),i%2?brass:shine,1.8,-1.6))
 const stars=new T.InstancedMesh(new T.OctahedronGeometry(1),shine,w.high?1100:410)
 const p=new T.Object3D()
 for(let i=0;i<stars.count;i++){
  const r=3+((i*47)%133)/7
  p.position.set(Math.sin(i*2.39)*r,Math.cos(i*2.39)*r,i%23-17)
  p.scale.set(.008,.015,.1+(i%13)*.02)
  p.updateMatrix();stars.setMatrixAt(i,p.matrix)
 }
 root.add(stars)
 const glint=new T.PointLight(0xffc176,7,9);glint.position.set(0,2,1.5);root.add(glint)
 const dark=new T.Color(0x030417)
 function tick(t:number){
  const motion=w.reduced?0:t
  const lift=T.MathUtils.smoothstep(t,2,5)
  w.scene.background=dark
  const c=w.camera
  const view=Math.max(1,.9/c.aspect)
  if(t<2.1&&!w.reduced){
   c.position.set(-.27,1.77,.68);c.lookAt(.83,2,0)
  }else if(t<4.2&&!w.reduced){
   c.position.set(.35,1.69,.75);c.lookAt(-.76,1.64,0)
  }else{
   const distance=(2.65+Math.max(0,motion-5)*.8)*view
   c.position.set(0,1.58+lift*.28,distance);c.lookAt(0,1.52,0)
  }
  animate(line,14.2+t,0,0)
  arm.rotation.x=-lift*1.76
  face.rotation.z=.2*Math.sin(motion)
  iris.scale.setScalar(1+.26*Math.cos(motion*7))
  needle.rotation.z=motion*motion*.57
  stars.rotation.z=.055*motion*motion
  orbits.forEach((o,i)=>{
   o.rotation.set(.5*Math.sin(i+motion*.4),.6*Math.cos(i-motion*.43),-motion*tau/(5+i))
   o.scale.setScalar(1+Math.pow(Math.max(0,motion-6),2)*.052)
  })
 }
 return {root,tick}
}
