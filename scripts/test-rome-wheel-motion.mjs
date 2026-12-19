import assert from 'node:assert/strict'
import {createReadStream,readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import {Readable} from 'node:stream'
import {createGunzip} from 'node:zlib'
import * as T from 'three'
import {wheelMotion} from '../src/lib/crossing/rome-wheel-motion.ts'
import {rideLine} from '../src/lib/crossing/rome-line.ts'

const garage=process.argv[2]??fileURLToPath(new URL('../public/crossing/garage/',import.meta.url))
const tags=['FL','FR','RL','RR']
const near=(x,y,eps=1e-8)=>assert(Math.abs(x-y)<eps,`${x} vs ${y}`)
const up=new T.Vector3(0,1,0),axle=new T.Vector3(1,0,0)

// Read only tyre positions from the actual GLBs. Stream the multipart
// models without loading textures or retaining the entire inflated file.
async function* parts(id){
 for(const i of [1,2])yield* createReadStream(join(garage,'full-'+id+'.glb.gz.part0'+i))
}
function locate(json,start){
 const {nodes,meshes,materials,accessors,bufferViews}=json
 return tags.map(tag=>{
  const root=nodes.find(n=>n.name==='Wheel'+tag),chunks=[]
  function visit(n,parent){
   const matrix=parent.clone()
   if(n!==root)matrix.multiply(n.matrix?new T.Matrix4().fromArray(n.matrix):new T.Matrix4().compose(
    new T.Vector3(...(n.translation??[])),new T.Quaternion(...(n.rotation??[])),new T.Vector3(...(n.scale??[1,1,1]))))
   for(const p of meshes[n.mesh]?.primitives??[]){
    if(!/tyre|tire|twingo-rigwheel/i.test(materials[p.material].name))continue
    const a=accessors[p.attributes.POSITION],b=bufferViews[a.bufferView],stride=b.byteStride??12
    assert.equal(a.componentType,5126)
    chunks.push({matrix,stride,offset:start+(b.byteOffset??0)+(a.byteOffset??0),data:Buffer.alloc((a.count-1)*stride+12)})
   }
   for(const child of n.children??[])visit(nodes[child],matrix)
  }
  visit(root,new T.Matrix4())
  assert(chunks.length,root.name)
  const wheel=new T.Object3D()
  wheel.name=root.name;wheel.position.fromArray(root.translation)
  const caliper=nodes.some(n=>n.name==='Brake'+tag)?new T.Object3D():null
  if(caliper)caliper.name='Brake'+tag
  return {wheel,caliper,chunks,rest:wheel.position.clone()}
 })
}
async function fixture(id){
 const stream=['dodge','ferrari'].includes(id)?Readable.from(parts(id)).pipe(createGunzip()):createReadStream(join(garage,id+'.glb'))
 let header,end=0,corners,ranges
 for await(const buf of stream){
  header??=Buffer.alloc(buf.readUInt32LE(12)+28)
  if(!ranges)buf.copy(header,end)
  end+=buf.length
  if(end<header.length)continue
  if(!ranges){
   corners=locate(JSON.parse(header.toString('utf8',20,header.length-8)),header.length)
   ranges=corners.flatMap(c=>c.chunks)
  }
  for(const {offset,data} of ranges){
   const begin=offset-end+buf.length
   if(begin<buf.length&&begin+data.length>0)buf.copy(data,Math.max(0,-begin),Math.max(0,begin))
  }
  if(ranges.every(r=>end>=r.offset+r.data.length))break
 }
 assert(ranges.every(r=>end>=r.offset+r.data.length))
 const car=new T.Group()
 for(const c of corners){
  car.add(c.wheel)
  if(c.caliper)car.add(c.caliper)
  const points=[]
  for(const {matrix,stride,data} of c.chunks)for(let i=0;i<data.length;i+=stride){
   const v=new T.Vector3(data.readFloatLE(i),data.readFloatLE(i+4),data.readFloatLE(i+8)).applyMatrix4(matrix)
   points.push(v.x,v.y,v.z)
  }
  c.xyz=new Float32Array(points)
  c.radius=-bottom(c.xyz,new T.Matrix4())
 }
 return {car,corners,motion:wheelMotion(car,id)}
}
function bottom(xyz,matrix){
 const e=matrix.elements
 let y=Infinity
 for(let i=0;i<xyz.length;i+=3)y=Math.min(y,e[1]*xyz[i]+e[5]*xyz[i+1]+e[9]*xyz[i+2]+e[13])
 return y
}

// Apply the same braking / bank / bob envelope at standstill, without
// moving the road. Compare the old first-order compensation on the same
// GLB vertices, including both comfort multipliers and the straight pose.
function contacts({car,corners,motion}){
 const oldHub=new T.Object3D()
 let before=0,after=0,drift=0,poseCount=0
 const heading=1.27
 for(const quiet of [0,.42,1])for(const side of [-1,1])for(const load of [-.017,.012]){
  const bank=quiet*side*.036,pitch=quiet*load,bob=quiet*side*.0061
  const steer=.34*side
  car.position.set(0,bob,0);car.rotation.set(pitch,heading,bank,'YXZ')
  motion.step(heading,steer,bob);car.updateMatrixWorld(true)
  const angles=[]
  for(const [i,c] of corners.entries()){
   const {wheel,caliper,rest,xyz,radius}=c
   oldHub.position.copy(rest);oldHub.position.y+=rest.z*pitch-rest.x*bank-bob
   oldHub.rotation.y=i<2?steer:0;oldHub.updateMatrix()
   const old=new T.Matrix4().multiplyMatrices(car.matrixWorld,oldHub.matrix)
   const ideal=new T.Vector3(rest.x,radius,rest.z).applyAxisAngle(up,heading)
   const current=wheel.getWorldPosition(new T.Vector3())
   drift=Math.max(drift,new T.Vector3().setFromMatrixPosition(old).distanceTo(ideal))
   near(current.distanceTo(ideal),0,.00001)
   const dir=axle.clone().transformDirection(wheel.matrixWorld).applyAxisAngle(up,-heading)
   near(dir.y,0)
   angles.push(Math.atan2(-dir.z,dir.x))
   if(caliper)near(caliper.position.distanceTo(wheel.position),0)
   before=Math.max(before,Math.abs(bottom(xyz,old)))
   after=Math.max(after,Math.abs(bottom(xyz,wheel.matrixWorld)))
   poseCount++
  }
  assert(Math.abs(angles[side>0?0:1])>Math.abs(angles[side>0?1:0]))
  near(angles[2],0);near(angles[3],0)
 }
 assert(after<.00001)
 return {poseCount,oldGapMm:+(1000*before).toFixed(3),newGapMm:+(1000*after).toFixed(3),oldDriftMm:+(1000*drift).toFixed(3)}
}

const {route}=JSON.parse(readFileSync(new URL('../src/lib/crossing/rome-osm.json',import.meta.url),'utf8'))
const pts=[]
for(let i=0;i<route.length;i+=2)pts.push(new T.Vector3(route[i]/10,0,route[i+1]/10))
pts.push(new T.Vector3(122),new T.Vector3(97.5))
const lengths=[0]
for(let i=1;i<pts.length;i++)lengths[i]=lengths[i-1]+pts[i-1].distanceTo(pts[i])
const street=rideLine({pts,lengths,size:lengths.at(-1)})
const runway=rideLine({pts:[new T.Vector3(),new T.Vector3(0,0,-5000)],lengths:[0,5000],size:5000})

function straight({car,corners,motion},id,hz){
 const cameo=id==='twingo',frames=cameo?7*hz:hz
 const line=cameo?street:runway
 let s=0,speed=3000,odometer=0
 motion.reset()
 for(let n=0;n<=frames;n++){
  const t=n/hz
  if(cameo){
   s=18*t+Math.min(16,t*t)
   speed=600*Math.min(1,t/6)
  }else if(n){
   const next=line.garageStep(s,speed,1/hz,1,0,false,3000,0)
   s=next.metres;speed=next.speed
  }
  if(n)odometer+=speed/(3.6*hz)
  car.position.copy(line.point(s,cameo?1.22*T.MathUtils.smoothstep(t,0,.8):0))
  const heading=line.heading(s)
  car.rotation.set(0,heading,0,'YXZ')
  motion.step(heading,0,0)
  for(const c of corners){
   const goal=new T.Quaternion().setFromAxisAngle(axle,-s/c.rest.y)
   near(Math.abs(c.wheel.quaternion.dot(goal)),1)
  }
 }
 near(s,cameo?142:230)
 assert(odometer>3*s)
 return {hz,metres:+s.toFixed(3),oldMetres:+odometer.toFixed(3)}
}

// A circular bend crossing ±π, then an arbitrary parking teleport. The
// fixed caliper cannot spin with the rim. Inside and outside arcs differ.
function arc({car,corners,motion}){
 const angle=.19,r=16,start=Math.PI-.08
 motion.reset()
 for(const a of [0,angle]){
  const h=start+a
  car.rotation.set(0,h>Math.PI?h-Math.PI*2:h,0,'YXZ')
  car.position.set(r*Math.cos(h),0,-r*Math.sin(h))
  motion.step(car.rotation.y,0,0)
  for(const c of corners){
   const goal=new T.Quaternion().setFromAxisAngle(axle,-a*(r+c.rest.x)/c.rest.y)
   near(Math.abs(c.wheel.quaternion.dot(goal)),1)
   if(c.caliper)near(Math.abs(c.caliper.quaternion.w),1)
  }
 }
 const phases=corners.map(c=>c.wheel.quaternion.clone())
 motion.reset();car.position.set(103.2,.018,-.63);car.rotation.set(0,2.1,0,'YXZ')
 motion.step(2.1,0,0)
 corners.forEach((c,i)=>near(Math.abs(c.wheel.quaternion.dot(phases[i])),1))
}
// Preserve each GLB's polygonal tread. A rigid tyre can still show a
// sub-facet gap as it rolls, even with perfectly stable hub height.
function rolling({car,corners},id){
 for(const c of corners)c.wheel.position.copy(c.rest)
 const motion=wheelMotion(car,id)
 let before=0,after=0,oldSum=0,newSum=0
 const oldHub=new T.Object3D()
 for(const side of [-1,1])for(let n=0;n<=72;n++){
  const metres=n*Math.PI*2*.37/72,bob=.0061
  car.position.set(0,bob,-metres)
  car.rotation.set(-.017,0,.036*side,'YXZ')
  motion.step(0,.055*side,bob);car.updateMatrixWorld(true)
  for(const [i,c] of corners.entries()){
   const {wheel,rest,xyz}=c
   oldHub.position.copy(rest);oldHub.position.y-=rest.z*.017+rest.x*.036*side+bob
   oldHub.rotation.set(-metres/(id==='ferrari'&&i>=2?.362:rest.y),i<2?.055*side:0,0,'YXZ')
   oldHub.updateMatrix()
   const old=new T.Matrix4().multiplyMatrices(car.matrixWorld,oldHub.matrix)
   const b=Math.abs(bottom(xyz,old)),a=Math.abs(bottom(xyz,wheel.matrixWorld))
   before=Math.max(before,b);after=Math.max(after,a)
   oldSum+=b;newSum+=a
  }
 }
 assert(newSum<oldSum&&after<before&&after<.0036)
 return {oldMeanMm:+(oldSum*1000/(73*8)).toFixed(3),newMeanMm:+(newSum*1000/(73*8)).toFixed(3),oldRollingMm:+(1000*before).toFixed(3),newRollingMm:+(1000*after).toFixed(3)}
}
for(const id of ['diablo','dodge','ferrari','panda','twingo']){
 const f=await fixture(id)
 console.log(id,JSON.stringify({...contacts(f),...rolling(f,id)}))
 if(id==='diablo')arc(f)
 if(id==='panda'||id==='twingo')for(const hz of [20,30,60,120]){
  for(const c of f.corners)c.wheel.position.copy(c.rest)
  const result=straight({...f,motion:wheelMotion(f.car,id)},id,hz)
  console.log(id,JSON.stringify(result))
 }
}
