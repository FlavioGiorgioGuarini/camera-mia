import * as T from 'three'
import type {World} from './api'
import {ease,group,put,random,tau,V} from './orbit'

// Fractured, ribbed metal with a hot torn edge. All pieces share one geometry.
function plating(){
 const points:number[]=[],colors:number[]=[]
 const color=new T.Color()
 function rib(x:number,y:number,width:number,depth:number,thickness:number,tint:number){
  const box=new T.BoxGeometry(width,depth,thickness).translate(x,y,0).toNonIndexed()
  const p=box.attributes.position
  color.setHex(tint)
  for(let i=0;i<p.count;i++){
   const u=p.getX(i),v=p.getY(i)
   points.push(u+.28*v,v,p.getZ(i)+.29*u*u)
   colors.push(color.r,color.g,color.b)
  }
  box.dispose()
 }
 rib(0,0,1,.48,.052,0x596174)
 rib(0,-.224,1.01,.035,.086,0xff6a24)
 rib(0,.202,1.01,.052,.095,0x27212a)
 for(const x of [-.38,-.12,.14,.4])rib(x,0,.026,.44,.105,0xc3b7a3)
 rib(-.17,.102,.58,.033,.116,0x77dddb)
 const plate=new T.BufferGeometry()
 plate.setAttribute('position',new T.Float32BufferAttribute(points,3))
 plate.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 plate.computeVertexNormals()
 return plate
}

// Taper the luminous wake in three dimensions. Sides cool from yellow to rust.
function plasma(){
 const geo=new T.CylinderGeometry(.02,1,1,7,5,true).translate(0,.5,0)
 const p=geo.attributes.position,colors:number[]=[]
 for(let i=0;i<p.count;i++){
  const t=p.getY(i)
  colors.push(1,.044+.63*(1-t)**4,.014+.24*(1-t)**6,(1-t)**2)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,4))
 return geo
}

// Small, deterministic, softly broken dust billow shared by all ejecta.
function dustMap(){
 const size=64,bytes=new Uint8Array(size*size*4),gen=random(821)
 for(let i=0;i<size*size;i++){
  const x=(i%size-31.5)/32,y=(Math.floor(i/size)-31.5)/32
  const rim=1-Math.hypot(x,y)
  const grain=.76+.12*Math.sin(13*x+Math.cos(9*y)*2)+.12*Math.sin(14*y+3*x)
  const shade=180+48*y+26*gen()
  bytes[4*i]=bytes[4*i+1]=bytes[4*i+2]=shade
  bytes[4*i+3]=255*ease(rim,.02,.66)*grain
 }
 const map=new T.DataTexture(bytes,size,size)
 map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true
 return map
}

/**
 * Call after the Mars camera is framed, with stage-local age in seconds.
 * Approach ends at 7.23 s. The crater clock restarts at zero on entry or skip.
 * Both groups belong to the chapter and are released by run.ts with its scene.
 */
export function impact(w:World,voids:T.Group,hall:T.Group){
 const flight=group(voids),ground=group(hall),full=w.high&&!w.touch
 const gen=random(621),pose=new T.Object3D(),axis=V(0,1,0),wake=V()
 function batch<M extends T.Material>(root:T.Group,geometry:T.BufferGeometry,material:M,count:number){
  const parts=put(root,new T.InstancedMesh(geometry,material,count))
  parts.frustumCulled=false
  parts.instanceMatrix.setUsage(T.DynamicDrawUsage)
  return parts
 }
 function stamp(batch:T.InstancedMesh,index:number){
  pose.updateMatrix();batch.setMatrixAt(index,pose.matrix)
 }
 const fragments=batch(flight,plating(),new T.MeshStandardMaterial({vertexColors:true,metalness:.34,roughness:.58,flatShading:true}),full?12:7)
 const trails=batch(flight,plasma(),new T.MeshBasicMaterial({transparent:true,vertexColors:true,depthWrite:false,blending:T.AdditiveBlending}),full?112:48)
 const shards=Array.from({length:trails.count},(_,i)=>({
  theta:2.4*i-.54+gen()*.45,delay:gen()*.32,depth:gen(),spin:(gen()-.5)*3,
  size:i<fragments.count?.072+.23*gen()**2:.003+.014*gen(),length:.22+.55*gen()
 }))
 const rocks=batch(ground,new T.DodecahedronGeometry(1),new T.MeshStandardMaterial({flatShading:true,roughness:1}),full?72:31)
 const dust=batch(ground,new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:dustMap(),transparent:true,depthWrite:false}),full?32:16)
 const ejecta=Array.from({length:rocks.count+dust.count},(_,i)=>{
  const mist=i>=rocks.count,side=i%2?1:-1
  const tint=new T.Color(mist?(i%3?0xe18b55:0xffac66):(i%5?0x4d302a:0xb46643))
  const target=mist?dust:rocks
  target.setColorAt(mist?i-rocks.count:i,tint.multiplyScalar(.52+.48*gen()))
  return {side,delay:.19*gen(),size:gen(),speed:.41+gen()*1.62,vy:2.3+gen()*4.1,z:.48-gen()*2.75,angle:tau*gen()}
 })
 function approach(age:number){
  const heat=ease(age,2.1,5.86),drift=w.mild?.42:1
  const c=w.camera,half=Math.tan(c.fov*Math.PI/360)
  // Keep debris in front of the approaching radius-50 planet even at the cut.
  const clearance=118-117*ease(age,0,7.44)
  const reach=Math.min(14,clearance*.79)
  fragments.material.emissive.setHex(0xf33b08).multiplyScalar(heat*(w.mild?.08:.29))
  trails.material.opacity=heat*(w.mild?.38:.93)
  trails.visible=heat>0
  for(let i=0;i<shards.length;i++){
   if(!trails.visible&&i>=fragments.count)break
   const p=shards[i],metal=i<fragments.count
   const phase=metal?ease(age,p.delay*5,7.62-p.delay):((p.delay*3+age*(.39+p.depth*.38)*drift)%1)
   const theta=p.theta+drift*(.42*phase+.3*heat)
   const radius=metal?.35+.39*p.depth+.92*phase**2:.19+1.28*phase**1.5
   const depth=reach*(.52+.46*p.depth)*(1-.44*phase)
   const x=Math.cos(theta)*radius*c.aspect*half,y=Math.sin(theta)*radius*half
   const span=depth*p.size*Math.min(1,c.aspect)
   pose.position.set(depth*x,depth*y,-depth)
   if(metal){
    pose.rotation.set(p.theta+age*p.spin*drift,.55*age*p.spin*drift,theta+phase*p.spin)
    pose.scale.setScalar(span*ease(age,p.delay*5,.8+p.delay*5));stamp(fragments,i)
   }
   if(!trails.visible)continue
   const intensity=metal?1:ease(phase,0,.19)*(1-ease(phase,.77,1))
   wake.set(.32*x+.045*drift*p.spin,.32*y+.06,1).normalize()
   pose.quaternion.setFromUnitVectors(axis,wake)
   const radius0=span*(metal?.19:1)*intensity
   pose.scale.set(radius0,depth*p.length*intensity*heat,radius0)
   stamp(trails,i)
  }
  fragments.instanceMatrix.needsUpdate=true
  if(trails.visible)trails.instanceMatrix.needsUpdate=true
 }
 function touchdown(age:number){
  const roll=w.mild?.53:1
  dust.material.opacity=(w.mild?.27:.49)*(1-ease(age,.43,2.34))
  for(let i=0;i<ejecta.length;i++){
   const p=ejecta[i],t=Math.max(0,age-p.delay),mist=i>=rocks.count
   const x=p.side*(.76+p.speed*t*roll)
   if(mist){
    const rise=1-Math.exp(-1.64*t)
    pose.position.set(x*(1+.37*rise),.19+rise*p.vy*.74,p.z-.7*t)
    pose.quaternion.copy(w.camera.quaternion);pose.rotateZ(p.angle+.29*t)
    pose.scale.setScalar((1.22+2.16*p.size)*rise)
    stamp(dust,i-rocks.count)
   }else{
    // One ballistic hop at Martian gravity. Fade each fragment as it lands.
    const y=t*(p.vy-1.855*t)
    const size=(.021+.102*p.size**3)*ease(y,0,.19)
    pose.position.set(x,y,p.z-t*p.speed)
    pose.rotation.set(p.angle+5*t*roll,p.angle-3*t*roll,p.side*4*t*roll)
    pose.scale.set(1.43*size,size,.71*size);stamp(rocks,i)
   }
  }
  rocks.instanceMatrix.needsUpdate=dust.instanceMatrix.needsUpdate=true
 }
 return (stage:number,age:number)=>{
  flight.visible=stage===0&&!w.reduced
  ground.visible=stage===1&&!w.reduced&&age<3.7
  if(flight.visible)approach(age)
  if(ground.visible)touchdown(age)
 }
}
