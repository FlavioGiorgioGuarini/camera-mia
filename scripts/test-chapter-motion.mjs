// Exercise the actual chapter controllers and Three.js cameras under Node 25.
// Replace external art, network and platform services. No storage or WebGL.
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {buildSpace} from '../src/lib/crossing/ether-space.ts'
import {profiles,lightScene} from '../src/lib/crossing/quality.ts'

const fixture=import.meta.url+'?art'
const route=JSON.parse(readFileSync(new URL('../public/bari/bari.json',import.meta.url))).route.map(([x,z])=>({x,z}))
const art=`
 import {Group} from 'three'
 const idle=()=>{}, still={update:idle,read:idle,tick:idle}
 export const base='',award=idle,unlock=idle,consoleReach=()=>idle
 export const pressureSuit=()=>still,folio=()=>({...still,mesh:new Group()})
 export {transit} from '../src/lib/crossing/ether-art.ts'
 export const visitors=()=>({actor:()=>({g:new Group(),limbs:[{},{}],skull:new Group(),iris:new Group(),animate:idle})})
 export const pilot=idle,appearances=idle,arena=()=>({root:new Group()})
 export const surface=()=>({crater:()=>new Group()}),temple=()=>idle
 export const meetings=()=>({reset:idle,tick:idle}),assembly=()=>idle,interceptor=()=>({hull:new Group()})
 export const rider=()=>still,nebula=()=>still
 export const bariMap=()=>({route:${JSON.stringify(route)},distance:1000,roads:[]})
 export const bronzeFigure=idle,reliquary=idle,traffic=()=>({tick:idle,dispose:idle})
`
const external=new Set(['../awards-game','../catalog','./visitors','./night-reach','./ether-art',
 './mars-raid','./mars-guests','./mars-meeting','./mars-surface','./mars-art','./mars-road','./mars-temple',
 './bari-map','./bari-bronze','./bari-case','./bari-traffic'])
const hooks=registerHooks({
 resolve(id,context,next){
  if(context.parentURL?.includes('/src/lib/crossing/')){
   if(external.has(id))return {url:fixture,shortCircuit:true}
   if(/^\.\/[\w-]+$/.test(id))return next(id+'.ts',context)
  }
  return next(id,context)
 },
 load(url,context,next){
  return url===fixture?{format:'module',source:art,shortCircuit:true}:next(url,context)
 }
})
const levels={}
for(const id of ['ether','mars','return','bari'])levels[id]=(await import('../src/lib/crossing/'+id+'.ts')).create
hooks.deregister()
const oldDocument=globalThis.document,load=T.TextureLoader.prototype.load
globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},createRadialGradient:()=>({addColorStop(){}})})})}
T.TextureLoader.prototype.load=()=>new T.Texture()

async function loadChapter(id,reduced,data,hz=30,clock=0){
 const camera=new T.PerspectiveCamera(68,reduced?390/844:16/9,.04,350)
 const scene=new T.Scene(),lines=[],saves=[],sounds=[]
 const w={lang:reduced?'it':'ja',camera,scene,reduced,high:false,mild:false,pos:new T.Vector3(),hp:1200,
  hud(){},say(){},line(name){if(name)lines.push(name)},sound(s){sounds.push(s)},music(){},move(){},
  checkpoint(s){saves.push(s)},hurt(n){this.hp-=n},done(){this.finished=true}}
 scene.add(camera)
 const level=await levels[id](w,data)
 const frame=(overrides={})=>level.tick({dt:1/hz,time:clock+=1/hz,forward:0,right:0,...overrides})
 const advance=seconds=>{for(let i=0;i<Math.round(seconds*hz);i++)frame()}
 return {camera,scene,w,level,frame,advance,lines,saves,sounds}
}

async function etherSpace(){
 const actual=await loadChapter('ether',false)
 const ribbon=actual.scene.getObjectByName('Etere / page ribbon')
 const path=ribbon.geometry.attributes.position
 const aperture=actual.scene.getObjectByName('Etere / Mars aperture')
 assert.equal(aperture.material.uniforms.field.value,actual.scene.getObjectByName('Etere / firmament').material.uniforms.field.value)
 assert(!ribbon.material.depthWrite&&ribbon.material.blending===T.AdditiveBlending)
 actual.frame()
 assert.equal(aperture.material.uniforms.uGate.value,0)
 const waypoints=Array.from({length:18},(_,i)=>new T.Vector3().fromBufferAttribute(path,i*16))
 const variants=new Set()
 for(const mobile of [false,true])for(const mode of profiles){
  const high=!lightScene(mode,mobile)
  if(mobile)assert(!high)
  variants.add(high)
 }
 assert.equal(variants.size,2)
 for(const high of variants)for(const reduced of [false,true]){
  const scene=new T.Scene(),space=buildSpace({scene,high,reduced,mild:reduced},waypoints)
  const glass=scene.getObjectByName('Etere / prisms')
  const dust=scene.getObjectByName('Etere / suspended light')
  const sky=scene.getObjectByName('Etere / firmament')
  assert.equal(sky.geometry.index.count,6)
  assert(!sky.frustumCulled&&!sky.material.depthWrite)
  assert(sky.material.uniforms.field.value.generateMipmaps)
  assert.equal(dust.geometry.attributes.position.count,(high?4100:1540)+17)
  assert.equal(dust.material.uniforms.contrast.value,reduced?.65:1)
  assert.equal(scene.children.filter(o=>o.isMesh||o.isPoints).length,10)
  const rooms=scene.children.filter(m=>m.name.startsWith('Studio / '))
  assert.equal(rooms.length,4)
  const immutable=rooms.map(m=>[m.instanceMatrix.array.slice(),m.instanceColor.array.slice()])
  const budgets=[]
  const matrix=new T.Matrix4(),center=new T.Vector3()
  for(const gaze of [...waypoints,...waypoints.toReversed()]){
   space.update(gaze,2.4)
   const versions=rooms.map(m=>m.instanceMatrix.version)
   space.update(gaze,2.4)
   assert.equal(dust.material.uniforms.time.value,reduced?0:2.4)
   assert.deepEqual(rooms.map(m=>m.instanceMatrix.version),versions)
   let distance=51*51
   for(let i=0;i<glass.count;i++){
    glass.getMatrixAt(i,matrix)
    const squared=center.setFromMatrixPosition(matrix).distanceToSquared(gaze)
    assert(squared<=distance+.001)
    distance=squared
   }
   for(const [i,m] of rooms.entries()){
    const source=immutable[i],shader={vertexShader:(m.material.isMeshBasicMaterial?T.ShaderLib.basic:T.ShaderLib.standard).vertexShader,uniforms:{}}
    m.material.onBeforeCompile(shader)
    assert(shader.vertexShader.includes('smoothstep(cellRange.x'))
    const radius=shader.uniforms.cellRange.value.y+4
    const z=Math.round(gaze.z/8)*8
    let lo=0,hi=m.instanceMatrix.count
    while(lo<hi&&source[0][16*lo+14]<z-radius)lo++
    while(hi>lo&&source[0][16*(hi-1)+14]>=z+radius)hi--
    assert.equal(m.count,hi-lo)
    assert.deepEqual(m.instanceMatrix.array.subarray(0,m.count*16),source[0].subarray(lo*16,hi*16))
    assert.deepEqual(m.instanceColor.array.subarray(0,m.count*3),source[1].subarray(lo*3,hi*3))
   }
   const tris=scene.children.reduce((sum,m)=>sum+(m.isMesh?m.geometry.index?.count/3*(m.count??1)||m.geometry.attributes.position.count/3*(m.count??1):0),0)
   budgets.push(tris)
  }
  assert(Math.max(...budgets)<(high?181000:95000))
  const average=Math.round(budgets.reduce((s,n)=>s+n,0)/budgets.length)
  assert(average<(high?173000:84000))
  if(!reduced)console.log('PASS · Etere geometry, depth order, return path, stable buffers',{high,average,peak:Math.max(...budgets)})
 }
}
async function crossing(reduced){
 const {w,camera,scene,frame,advance}=await loadChapter('ether',reduced,{pages:Array.from({length:17},(_,i)=>i)})
 w.pos.set(0,2,-138);w.yaw=Math.PI;w.pitch=0
 frame({pressed:true})
 assert(w.cinematic)
 const from=camera.quaternion.clone()
 const portal=scene.getObjectByName('Etere / Mars aperture').material.uniforms
 assert.equal(portal.uGate.value,1)
 const before=portal.uTime.value
 advance(1.3)
 assert.equal(portal.uTime.value===before,reduced)
 const turn=from.angleTo(camera.quaternion)
 assert(reduced?turn<1e-7:turn>3)
 frame({skip:true})
 assert(w.finished)
 return turn
}
async function contact(reduced){
 const {w,camera,frame,advance,lines,saves}=await loadChapter('mars',reduced,{stage:1})
 frame()
 const eye=camera.position.clone()
 advance(6)
 const travel=eye.distanceTo(camera.position)
 assert(reduced?travel<1e-7:travel>1)
 advance(24.9)
 assert.deepEqual(lines,['tongue','haze','reply','open','third','pineal'])
 assert.deepEqual(saves,[{stage:2}])
 w.pos.set(0,0,-6);frame({pressed:true});frame()
 const stage=camera.position.clone()
 advance(2)
 assert.equal(stage.equals(camera.position),reduced)
 frame({skip:true})
 assert.deepEqual(saves.at(-1),{stage:4})
 assert.equal(w.actions.length,4)
 return travel
}
async function arrival(reduced){
 const {w,scene,camera,frame,advance,lines}=await loadChapter('return',reduced,{land:true})
 frame()
 let rings=0
 scene.traverse(m=>{
  if(m.geometry?.type==='TorusGeometry'&&m.geometry.parameters.radius===2){
   rings++;assert.equal(m.visible,false)
  }
 })
 assert.equal(rings,7)
 const orbit=camera.position.clone()
 advance(3)
 assert.equal(orbit.equals(camera.position),reduced)
 advance(1.6)
 const altitude=camera.position.y
 advance(12.8)
 const descent=altitude-camera.position.y
 assert(reduced?Math.abs(descent)<1e-7:descent>170)
 assert.deepEqual(lines,['echo'])
 advance(.7)
 assert(w.finished)
 return descent
}
async function strike(reduced,hz,time){
 const {frame,camera,sounds}=await loadChapter('bari',reduced,{at:100},hz,time)
 const shard=camera.getObjectByProperty('type','PointLight').parent.children.find(m=>m.geometry?.type==='OctahedronGeometry')
 frame({forward:-1})
 const start=shard.rotation.x
 let previous=start,delta=0
 for(let i=0;i<hz;i++){
  frame({forward:-1,pressed:i===0})
  const angle=shard.rotation.x
  delta=Math.max(delta,Math.abs(angle-previous))
  previous=angle
 }
 assert.equal(sounds.filter(x=>x==='rush').length,1)
 assert(delta<=(reduced?0:1.4/hz+1e-9))
 const sweep=previous-start
 assert(Math.abs(sweep-(reduced?0:.4+1/5.4))<1e-9)
 return delta
}
// Measure the scooter in the street frame, not relative to the moving camera.
async function scooters(hz,mild,steer=false){
 const {scene,w,frame,sounds}=await loadChapter('bari',mild,{at:0},hz)
 w.mild=mild
 let torus
 scene.traverse(m=>{if(m.geometry?.type==='TorusGeometry'&&m.geometry.parameters.radius===.211)torus=m})
 const wheel=torus.parent, bike=wheel.parent,body=bike.parent.parent
 const prev=new T.Vector3(),forward=new T.Vector3()
 let active=false,angle=0,back=0,slip=0,count=0,poses=0,peakStep=0
 let direction=0
 for(let i=0;i<145*hz&&!w.finished;i++){
  frame({forward:1,right:steer?direction:0})
  if(!body.visible){active=false;continue}
  if(!active){
   direction=count%3===0?1:-1
   count++
  }else{
   const step=prev.subVectors(body.position,prev)
   back=Math.min(back,step.dot(forward)*hz)
   const travel=((wheel.rotation.x-angle+2*Math.PI)%(2*Math.PI))*.278
   slip=Math.max(slip,Math.abs(step.length()-travel))
   peakStep=Math.max(peakStep,step.length()*hz)
   poses++
  }
  prev.copy(body.position);angle=wheel.rotation.x;active=true
  forward.set(0,0,1).applyQuaternion(body.quaternion)
 }
 console.log('street',hz,mild,steer,{count,poses,back,slip,peakStep})
 assert(w.finished)
 assert.equal(sounds.filter(x=>x==='growl').length,18)
 assert.equal(count,18)
 assert.equal(w.hp,1200-(steer?0:18*(mild?108:249)))
 assert(back>=-1e-6&&slip<.00001&&peakStep<19)
}
async function stoppedRider(hz){
 const {scene,w,frame,sounds}=await loadChapter('bari',false,{at:904},hz)
 const contact=scene.getObjectByName('Bari · scooter contact')
 const body=contact.parent.parent
 const prev=new T.Vector3(),forward=new T.Vector3()
 let clear=false
 for(let i=0;i<3*hz;i++){
  frame({forward:i<hz?-1:1,pressed:i===hz})
  if(i===0)assert(body.visible)
  if(!body.visible){clear=true;continue}
  if(i>0)assert(prev.subVectors(body.position,prev).dot(forward)>=-1e-6,'scooter reversed')
  prev.copy(body.position)
  forward.set(0,0,1).applyQuaternion(body.quaternion)
  assert(contact.material.map.image.data.length===64*64*4)
 }
 assert(clear&&w.hp===1200)
 assert.deepEqual(sounds.filter(s=>['impact','rush','growl'].includes(s)),['growl','rush','impact'])
}
async function theatreDoor(reduced){
 const {camera,w,frame,advance}=await loadChapter('bari',reduced,{at:1000})
 frame();frame()
 const start=camera.position.clone()
 advance(4.5)
 assert.equal(start.equals(camera.position),reduced)
 frame({skip:true})
 assert(w.finished)
}

try{
 await etherSpace()
 for(const [hz,mild,steer] of [[30,false,false],[18,true,true],[60,false,true],[120,true,false]])await scooters(hz,mild,steer)
 for(const hz of [18,60,120])await stoppedRider(hz)
 for(const reduced of [false,true]){
  const yaw=await crossing(reduced),mars=await contact(reduced),descent=await arrival(reduced)
  await theatreDoor(reduced)
  for(const hz of [30,60,120])for(const offset of [0,120,1200])await strike(reduced,hz,offset)
  console.log('PASS · chapters V–VIII', {reduced,yaw,mars,descent})
 }
}finally{
 T.TextureLoader.prototype.load=load
 if(oldDocument===undefined)delete globalThis.document
 else globalThis.document=oldDocument
}
