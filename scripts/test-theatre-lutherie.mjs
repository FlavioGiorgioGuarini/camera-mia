import assert from 'node:assert/strict'
import * as T from 'three'
import {bowed,stringZ,wireRadius} from '../src/lib/crossing/theatre-instruments.ts'

const v=(...p)=>new T.Vector3(...p)
const ray=new T.Raycaster(v(0,0,.25),v(0,0,-1))
for(const high of [false,true])for(const solo of [false,true]){
 const geometry=bowed(high,solo),wood=new T.Mesh(geometry,new T.MeshBasicMaterial({side:T.DoubleSide}))
 const triangles=geometry.index.count/3
 const bytes=Object.values(geometry.attributes).reduce((sum,a)=>sum+a.array.byteLength,geometry.index.array.byteLength)
 const previous=solo?(high?[3846,180468]:[3654,158580]):(high?[996,60264]:[708,43848])
 assert(triangles<=previous[0]&&bytes<previous[1])
 for(const name of ['position','normal','color'])assert(geometry.attributes[name].array.every(Number.isFinite))
 const hits=(x,y)=>{
  ray.ray.origin.set(x*.001,y*.001,.25)
  const depths=ray.intersectObject(wood).map(h=>h.point.z*1000)
  return depths.filter((z,i)=>!i||depths[i-1]-z>1e-5)
 }
 // The foot just beds into the table. Probe inside both edges of each
 // foot on the actual rendered surfaces, independent of vertex order.
 let seat=0,probes=0,relief=0
 for(const sign of [-1,1]){
  for(let i=0;i<11;i++)for(let j=0;j<5;j++){
   ray.ray.origin.set(sign*(26.2+2.25*i)*.001,(-69.7+2.85*j)*.001,.25)
   // Near the outside edge the sloping top of the foot can also be hit.
   const [board,foot]=ray.intersectObject(wood).filter(h=>h.point.z>.075).slice(-2)
   assert(board&&foot&&board.face.normal.z>0&&foot.face.normal.z<0,'bridge floating clear of table')
   seat=Math.max(seat,(board.point.z-foot.point.z)*1000)
   assert(seat<.5,'bridge buried')
   probes++
  }
  for(const [x,y] of [[68,58],[71,54],[75,-28],[82,-60],[104,-98],[97,-102]]){
   const h=hits(sign*x,y)
   assert(h.length>=3&&h[1]>66,'missing shaped sound hole')
   relief=Math.max(relief,h[0]-h[1])
   assert(h[0]-h[1]<1.6,'raised pipe on spruce')
  }
 }
 for(const s of [-1,-1/3,1/3,1]){
  const z=1000*(stringZ(-.064,s)-wireRadius*.5)
  const crown=hits(24.5*s,-64)
  assert(crown.some(height=>Math.abs(height-z)<.001),'course not seated on bridge')
 }
 console.log('PASS · string body and bridge',{high,solo,triangles,bytes,seatMm:seat,reliefMm:relief,probes})
}
