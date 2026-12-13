import type {Reach} from './forest-space'
import * as T from 'three'

// Eight fibre roots use independent stance and swing intervals. The anchor lives
// in world coordinates, so a change of heading doesn't turn it into a skate.
export function roots(){
 const foot=Array.from({length:8},(_,id)=>({
  source:new T.Vector3(),at:new T.Vector3(),goal:new T.Vector3(),
  swing:1,delay:(id%3)*.035,ready:false
 }))
 const target=new T.Vector3(),last=new T.Vector3(),velocity=new T.Vector3(),heading=new T.Vector3()
 const local=foot.map(()=>new T.Vector3())
 let warm=false,beat=0
 function update(body:T.Group,dt:number,h:number,moving:boolean,floor:(x:number,z:number)=>number,road:boolean,limit?:Reach){
  const pos=body.position,c=Math.cos(body.rotation.y),s=Math.sin(body.rotation.y)
  function constrain(point:T.Vector3){
   if(!limit)return false
   const x=point.x-pos.x,z=point.z-pos.z,k=limit(x,z,.04*h)
   if(k>=1)return false
   point.x=pos.x+x*k;point.z=pos.z+z*k
   return true
  }
  const reset=!warm||pos.distanceTo(last)>h
  if(reset){last.copy(pos);velocity.set(0,0,0);warm=true}
  const dt1=Math.max(dt,.001)
  velocity.lerp(target.subVectors(pos,last).multiplyScalar(1/dt1),1-Math.exp(-dt*12))
  last.copy(pos)
  const speed=velocity.length(),period=T.MathUtils.clamp(h*.22/(.44+speed),.133,.3)
  heading.copy(velocity).multiplyScalar(period*.77).clampLength(0,h*.172)
  if(moving)beat+=dt/period
  let lifted=foot.filter(f=>f.swing<1).length
  for(let i=0;i<8;i++){
   const k=foot[i],phase=i*(Math.PI/4+.01),reach=.225+.033*(i%5)
   const x=Math.cos(phase)*reach*h,z=Math.sin(phase)*reach*h
   target.set(pos.x+c*x+s*z,0,pos.z+c*z-s*x)
   if(moving)target.add(heading)
   constrain(target)
   target.y=road?0:floor(target.x,target.z)
   if(reset||!k.ready){
    k.at.copy(target);k.ready=true;k.swing=1;k.goal.copy(target)
   }
   const error=k.at.distanceTo(target)/h
   k.delay-=dt
   if(moving&&k.swing>=1&&k.delay<=0&&error>.095&&
      (error>.33||lifted<4&&Math.sin(beat*2.7+i*2.93)>.13)){
    k.source.copy(k.at);k.goal.copy(target);k.swing=0;lifted++
   }
   if(k.swing<1){
    k.swing=Math.min(1,k.swing+dt/period)
    k.at.lerpVectors(k.source,k.goal,k.swing*k.swing*(3-2*k.swing))
    k.at.y+=Math.sin(Math.PI*k.swing)*h*(.049+.008*(i%3))
    if(k.swing>=1)k.delay=period*(.24+.09*(i%3))
   }
   if(constrain(k.at)){
    const ground=road?0:floor(k.at.x,k.at.z)
    k.at.y=ground+(k.swing<1?Math.sin(k.swing*Math.PI)*.052*h:0)
   }
   const dx=k.at.x-pos.x,dz=k.at.z-pos.z
   local[i].set((c*dx-s*dz)/h,(k.at.y-pos.y+.027)/h,(s*dx+c*dz)/h)
  }
  return local
 }
 return update
}

// Sweep shared rings along the animated centreline. Parallel transport prevents
// the seam of a bent sheath from snapping when its tangent crosses world up.
export function sheaths(count:number,segments:number,sides:number){
 const stride=sides+1,length=(segments+1)*stride*count
 const geo=new T.BufferGeometry()
 const attribute=(dimension:number)=>new T.BufferAttribute(new Float32Array(length*dimension),dimension)
 const pos=attribute(3).setUsage(T.DynamicDrawUsage),normal=attribute(3).setUsage(T.DynamicDrawUsage)
 const uv=attribute(2),colour=attribute(3),indices:number[]=[]
 const palette=[0x141721,0x36231e,0x2a1815,0x101215,0x655643,0x181216].map(c=>new T.Color(c))
 const rim=Array.from({length:stride},(_,k)=>{
  const angle=k*2*Math.PI/sides
  return [Math.cos(angle),Math.sin(angle)]
 })
 for(let j=0;j<count;j++){
  const c=palette[j%palette.length]
  for(let i=0;i<=segments;i++)for(let k=0;k<stride;k++){
   const a=(j*(segments+1)+i)*stride+k,b=a+stride
   if(i<segments&&k<sides)indices.push(a,a+1,b,b,a+1,b+1)
   uv.setXY(a,k/sides,i/segments*5)
   const band=k===2?1.6:i%6===0?.73:1
   colour.setXYZ(a,c.r*band,c.g*band,c.b*band)
  }
 }
 geo.setAttribute('position',pos);geo.setAttribute('normal',normal)
 geo.setAttribute('uv',uv);geo.setAttribute('color',colour);geo.setIndex(indices)
 const points=Array.from({length:segments+1},()=>new T.Vector3())
 const axis=new T.Vector3(),binormal=new T.Vector3(),radius=new T.Vector3()
 const frames=Array.from({length:count},()=>new T.Vector3(1,0,0))
 function sweep(j:number){
  radius.copy(frames[j])
  for(let i=0;i<=segments;i++){
   axis.subVectors(points[Math.min(i+1,segments)],points[Math.max(0,i-1)])
   if(axis.lengthSq()<1e-10)axis.set(0,1,0)
   axis.normalize()
   if(Math.abs(radius.dot(axis))>.999)radius.set(Math.abs(axis.x)<.8?1:0,Math.abs(axis.x)<.8?0:1,0)
   binormal.crossVectors(axis,radius).normalize()
   radius.crossVectors(binormal,axis)
   if(!i)frames[j].copy(radius)
   const p=points[i],r=(j<8?.025:.014)*(1.14-.77*i/segments)
   const start=(j*(segments+1)+i)*stride
   for(let k=0;k<stride;k++){
    const [u,v]=rim[k]
    const x=u*radius.x+v*binormal.x,y=u*radius.y+v*binormal.y,z=u*radius.z+v*binormal.z
    pos.setXYZ(start+k,p.x+x*r,p.y+y*r,p.z+z*r)
    normal.setXYZ(start+k,x,y,z)
   }
  }
  if(j===count-1)pos.needsUpdate=normal.needsUpdate=true
 }
 return {geo,sweep,points}
}
