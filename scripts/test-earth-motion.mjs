// Real Three geometry and chapter controller. Replace the networked model,
// map and actor factories with stand-ins for this renderer-free test.
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import * as T from 'three'
import {earthSeam} from '../src/lib/crossing/return-earth.ts'
import {returnAtmosphere} from '../src/lib/crossing/return-atmosphere.ts'

const fixtures={
 '../catalog':'export const base="/"',
 '../awards-game':'export function award(){}',
 './visitors':'export const visitors=async()=>({actor(g){return {g:g.clone(false),limbs:[],animate(){},skull:g.clone(false)}}})',
 './night-reach':'export const consoleReach=()=>()=>{}',
 './bari-map':'export const bariMap=async()=>({route:[{x:0,z:0}]})'
}
const hook=registerHooks({resolve(name,context,next){
 if(Object.hasOwn(fixtures,name))return {url:'data:text/javascript,'+encodeURIComponent(fixtures[name]),shortCircuit:true}
 return next(/^\.\/[a-z-]+$/.test(name)?name+'.ts':name,context)
}})
const {planet}=await import('../src/lib/crossing/orbit.ts')
const {create}=await import('../src/lib/crossing/return.ts')
hook.deregister()
const requests=[]
T.TextureLoader.prototype.load=url=>{requests.push(url);return new T.Texture()}
globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})}

function budget(body){
 let draws=0,triangles=0
 body.traverseVisible(o=>{
  if(o.isMesh){draws++;triangles+=o.geometry.index.count/3}
 })
 return {draws,triangles}
}
for(const high of [false,true]){
 const seam=earthSeam(high),model=planet(new T.Group(),false,high,seam)
 const {sphere,split}=model
 const before=budget(sphere),first=requests.length
 returnAtmosphere(sphere,high,new T.Vector3(15,8,7),seam.air)
 const after=budget(sphere)
 assert.equal(requests.length,first)
 assert.equal(after.draws,before.draws-2)
 const skin=sphere.getObjectByName('Earth · surface')
 const uniforms=skin.material.uniforms
 assert.equal(uniforms.day.value.colorSpace,T.SRGBColorSpace)
 assert.equal(uniforms.cover.value.colorSpace,T.NoColorSpace)
 assert.equal(!!skin.material.defines.CLOUD_SHADOW,high)
 const sides=sphere.children.filter(o=>o.isGroup)
 const geo=seam.vapour.geometry.clone(),p=geo.attributes.position
 const arc=new T.Mesh(geo,new T.MeshBasicMaterial({side:seam.vapour.material.side}))
 for(const opening of [1,.75,.32,.05]){
  split(opening)
  sphere.updateMatrixWorld(true)
  const angle=.15*opening,c=Math.cos(angle),s=Math.sin(angle)
  const pos=seam.vapour.geometry.attributes.position
  for(let i=0;i<p.count;i++){
   const x=pos.getX(i),y=pos.getY(i),sign=geo.attributes.uv.getX(i)
   const u=x*c+sign*(opening*10+y*s),v=y*c-sign*x*s
   p.setXYZ(i,u,v,0)
   const ground=sides[i%2].getObjectByName('Earth · surface').geometry
   const k=Math.floor(i/2)*(ground.parameters.widthSegments+1)
   const endpoint=new T.Vector3().fromBufferAttribute(ground.attributes.position,k).applyMatrix4(sides[i%2].matrix)
   assert(Math.hypot(u-endpoint.x,v-endpoint.y)<.00001)
   assert(ground.attributes.cutDistance.getX(k)<.00001)
  }
  // Shoot a ray at the centre of an interior triangle from the pilot's seat.
  const k=Math.floor(p.count/4)*6
  const centre=new T.Vector3()
  for(let i=0;i<3;i++)centre.add(new T.Vector3().fromBufferAttribute(p,geo.index.getX(k+i)))
  centre.multiplyScalar(1/3)
  const eye=new T.Vector3(0,0,133)
  const ray=new T.Raycaster(eye,centre.sub(eye).normalize())
  assert(ray.intersectObject(arc).length,'the arc faces the pilot')
 }
 split(0)
 assert(!seam.vapour.visible)
 assert.equal(budget(sphere).draws,4)
 console.log('PASS ·',high?'high':'lite','arc, alignment, original maps, geometry',before,after)
}

const noop=()=>{}
async function chapter(aspect,profile,resume){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(aspect<1?79:68,aspect,.04,350)
 const saves=[],hits=[]
 let time=0,completed=false
 const w={scene,camera,lang:'it',high:true,reduced:false,mild:false,touch:false,...profile,
  hp:1200,music:noop,sound:noop,line:noop,hud:noop,checkpoint:p=>saves.push(p),hurt:x=>hits.push(x),done:()=>completed=true}
 const stage=await create(w,resume)
 const surface=scene.getObjectByName('Earth · surface'),body=surface.parent.parent
 const flow=surface.material.uniforms.flow
 function tick(frame={}){
  time+=.05
  stage.tick({dt:.05,time,right:0,...frame})
  scene.updateMatrixWorld(true)
 }
 return {w,camera,saves,hits,body,tick,flow,finished:()=>completed}
}
for(const aspect of [280/920,390/844,1,16/9]){
 const {w,camera,body,flow,tick,saves,finished}=await chapter(aspect,{touch:aspect<1},{earth:true})
 tick()
 const spot=new T.Vector3()
 let width=0
 body.traverse(mesh=>{
  if(mesh.name!=='Earth · limb')return
  const p=mesh.geometry.attributes.position
  for(let i=0;i<p.count;i++){
   spot.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld).project(camera)
   width=Math.max(width,Math.abs(spot.x))
  }
 })
 assert(width<.945,'both limbs fit within the screen')
 const reference=body.position.z,phase=flow.value
 w.reduced=true
 for(let i=0;i<16;i++)tick()
 assert.equal(body.position.z,reference)
 assert.equal(flow.value,phase)
 w.reduced=false
 tick()
 assert(Math.abs(body.position.z-reference)<.031)
 assert(Math.abs(flow.value-phase-.05)<1e-8)
 for(let i=0;i<40;i++)tick({use:true})
 assert.deepEqual(saves,[{land:true}])
 w.reduced=true
 const position=body.position.z,rotation=body.rotation.y,eye=camera.position.z
 for(let i=0;i<18;i++)tick()
 assert.equal(body.position.z,position)
 assert.equal(body.rotation.y,rotation)
 assert.equal(camera.position.z,eye)
 tick({skip:true});tick({skip:true})
 assert(finished())
}
{
 const {w,tick,saves,hits}=await chapter(16/9,{})
 const panels=[]
 w.scene.traverse(o=>{if(o.isInstancedMesh&&o.count===35)panels.push(o)})
 assert.equal(panels.length,2)
 tick({skip:true})
 for(let i=0;i<3;i++)tick({right:.23/(.15*2.26)})
 const indicator=new T.Color()
 panels[1].getColorAt(29,indicator)
 assert(indicator.b>indicator.r,'right-hand indicator matches a successful .23 correction')
 const revision=panels[1].instanceColor.version
 tick()
 assert.equal(panels[1].instanceColor.version,revision)
 for(let i=4;i<4*53;i++){
  const cue=Math.floor(i/53)
  tick({right:cue===0?0:cue%2?-1:1})
 }
 assert.deepEqual(hits,[])
 assert.deepEqual(saves,[{earth:true}])
}
{
 const {w,saves,tick,finished,body}=await chapter(390/844,{reduced:true,mild:true,touch:true},{land:true})
 tick()
 assert(!body.getObjectByName('Recombination arc').visible)
 const start=body.position.z
 for(let i=0;i<92;i++)tick()
 assert.equal(body.position.z,start)
 assert.equal(w.camera.position.y,1.72)
 tick({skip:true})
 assert(finished())
 assert.deepEqual(saves,[])
}
{
 const {w,tick,body}=await chapter(16/9,{})
 tick({skip:true})
 for(let i=0;i<100;i++)tick()
 const ship=body.parent.children.find(o=>o.isGroup&&o.position.z===-45)
 const prior=ship.position.clone()
 w.mild=true
 tick()
 assert(ship.position.distanceTo(prior)<.41,'comfort switch must not reverse the ship by metres')
 const pause=ship.position.clone()
 w.reduced=true
 for(let i=0;i<10;i++)tick()
 assert(ship.position.equals(pause))
}
console.log('PASS · four screen ratios, live comfort changes, steering threshold, both checkpoints, arrival in Bari')
