import assert from 'node:assert/strict'
import * as T from 'three'
import {registerHooks} from 'node:module'
import {basin,sampleBed} from '../src/lib/crossing/mars-soil.ts'

// Isolate the actual opening and stage cut from streamed performers and music.
const mocks={
 '../catalog':'export const base=""','../awards-game':'export const award=()=>{}',
 './mars-raid':'export const pilot=()=>null,arena=()=>({root:{}})',
 './mars-guests':'export const appearances=()=>null',
 './mars-meeting':'export const meetings=()=>({reset(){}})',
 './mars-lines':'export const encounterText=()=>({})',
 './mars-surface':'export const surface=()=>({crater(){}})',
 './visitors':'export const visitors=()=>({actor:()=>({animate(){},g:{position:{set(){}}},iris:{scale:{}}})})',
 './mars-art':'export const assembly=()=>null,interceptor=()=>({hull:{}}),nebula=()=>null',
 './mars-road':'export const rider=()=>null','./mars-temple':'export const temple=()=>null',
 './beyond':'export const copy=()=>[]'
}
const hooks=registerHooks({resolve(name,context,next){
 if(name in mocks)return {url:'data:text/javascript,'+encodeURIComponent(mocks[name]),shortCircuit:true}
 return next(/^\.\/[a-z-]+$/.test(name)?name+'.ts':name,context)
}})
const {impact}=await import('../src/lib/crossing/mars-impact.ts')
const {create}=await import('../src/lib/crossing/mars.ts').finally(()=>hooks.deregister())

const triangles=m=>m.count*(m.geometry.index?.count??m.geometry.attributes.position.count)/3
for(const [high,touch] of [[false,false],[true,false],[true,true]]){
 const full=high&&!touch,voids=new T.Group(),hall=new T.Group()
 const camera=new T.PerspectiveCamera(68,touch?.46:16/9,.04,2900)
 const bed=basin(high,(x,z)=>.106*Math.sin(x*2+z*4.9)),height=sampleBed(bed)
 const floor=new T.Mesh(bed);floor.name='Mars / basin';hall.add(floor)
 const w={camera,high,mild:touch,touch,reduced:false}
 const play=impact(w,voids,hall)
 const [flight]=voids.children,ground=hall.children[1]
 const [metal,trail]=flight.children,[rocks,dust]=ground.children
 const mat=new T.Matrix4(),v=new T.Vector3()
 const peak=triangles(metal)+triangles(trail)
 assert(peak<=(full?6528:2112))
 let skyCount=0,landCount=0
 for(let i=0;i<7.23*60;i++){
  const t=i/60,clearance=118-117*T.MathUtils.smoothstep(t,0,7.44)
  play(0,t)
  for(const m of [metal,trail]){
   assert.equal(m.visible,m.count>0)
   skyCount+=triangles(m)
   for(let j=0;j<m.count;j++){
    m.getMatrixAt(j,mat)
    assert(mat.determinant()>0)
    const p=m.geometry.attributes.position
    for(let k=0;k<p.count;k++){
     v.fromBufferAttribute(p,k).applyMatrix4(mat)
     assert(v.z>=-clearance&&v.z<-.04,'plasma or hull clips the camera or planet')
    }
   }
  }
 }
 for(let i=0;i<3.7*60;i++){
  play(1,i/60)
  assert(!dust.visible||dust.material.opacity>0)
  landCount+=triangles(rocks)+triangles(dust)
  for(let j=0;j<rocks.count;j++){
   rocks.getMatrixAt(j,mat)
   assert(mat.determinant()>0)
   const pos=rocks.geometry.attributes.position
   for(let k=0;k<pos.count;k++){
    v.fromBufferAttribute(pos,k).applyMatrix4(mat)
    assert(v.y>=height(v.x,v.z)-.0001,'ejecta entered the crater surface')
   }
  }
 }
 const snapshot=()=>[metal,trail,rocks,dust].map(m=>[m.count,
  m.instanceMatrix.array.slice(0,16*m.count),m.instanceColor?.array.slice(0,3*m.count)])
 play(0,3);play(1,1.5)
 const ref=snapshot()
 for(const fps of [18,30,60,120]){
  for(let i=0;i<=fps*3;i++)play(0,i/fps)
  for(let i=0;i<=fps*1.5;i++)play(1,i/fps)
  assert.deepEqual(snapshot(),ref)
 }
 w.reduced=true
 play(0,3);assert(!flight.visible)
 play(1,1);assert(!ground.visible)
 assert.deepEqual(snapshot(),ref)
 console.log('PASS ·',touch?'touch':high?'high':'lite',{peak,skyCount,landCount})
}

// Render-independent stage timing, including the frame that previously
// entered the crater with the camera still at the planet's origin.
T.TextureLoader.prototype.load=()=>new T.Texture()
globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})}
for(const reduced of [false,true])for(const skip of [false,true]){
 const camera=new T.PerspectiveCamera(68,16/9),scene=new T.Scene(),cues=[]
 const level=await create({camera,scene,reduced,high:false,mild:false,
  sound:s=>cues.push(s),music(){},hud(){},line(){}})
 const air=scene.children[0].children[1].children[0].children[1]
 assert(Math.abs(air.material.uniforms.sunward.value.length()-1)<1e-8)
 const tick=()=>level.tick({dt:1/30,time:0,skip:false})
 if(skip)level.tick({dt:1/30,time:0,skip:true})
 else for(let j=0;j<217;j++)tick()
 assert.deepEqual(cues,['impact'])
 assert(camera.position.distanceTo(new T.Vector3(0,reduced?1.69:.65,2.24))<1e-7)
 const bounce=scene.children[3].children.find(o=>o.isPointLight&&o.color.getHex()===0xef7355)
 let last=bounce.intensity
 for(let j=0;j<120;j++){
  tick();assert(bounce.intensity<=last);last=bounce.intensity
 }
 assert.equal(last,3.8)
 level.dispose()
}
console.log('PASS · 18–120 Hz, zero clipping, direct seek, reduced motion, skip, fade and cut')
