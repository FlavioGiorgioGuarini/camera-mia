// Exercise the actual chapter controllers and Three.js cameras under Node 25.
// Replace external art, network and platform services. No storage or WebGL.
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import * as T from 'three'

const fixture=import.meta.url+'?art'
const art=`
 import {Group} from 'three'
 const idle=()=>{}, still={update:idle,read:idle,tick:idle}
 export const base='',award=idle,unlock=idle,consoleReach=()=>idle
 export const pressureSuit=()=>still,folio=()=>({...still,mesh:new Group()}),transit=()=>still
 export const visitors=()=>({actor:()=>({g:new Group(),limbs:[{},{}],skull:new Group(),iris:new Group(),animate:idle})})
 export const pilot=idle,appearances=idle,arena=()=>({root:new Group()})
 export const surface=()=>({crater:()=>new Group()}),temple=()=>idle
 export const meetings=()=>({reset:idle,tick:idle}),assembly=()=>idle,interceptor=()=>({hull:new Group()})
 export const rider=()=>still,nebula=()=>still
 export const bariMap=()=>({route:[{x:0,z:0},{x:0,z:1000}],distance:1000,roads:[]})
 export const bronzeFigure=idle,grain=idle,reliquary=idle,traffic=()=>({tick:idle,dispose:idle})
`
const external=new Set(['../awards-game','../catalog','./visitors','./night-reach','./ether-art',
 './mars-raid','./mars-guests','./mars-meeting','./mars-surface','./mars-art','./mars-road','./mars-temple',
 './bari-map','./bari-bronze','./bari-case','./bari-relief','./bari-traffic'])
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

async function crossing(reduced){
 const {w,camera,frame,advance}=await loadChapter('ether',reduced,{pages:Array.from({length:17},(_,i)=>i)})
 w.pos.set(0,2,-138);w.yaw=Math.PI;w.pitch=0
 frame({pressed:true})
 assert(w.cinematic)
 const from=camera.quaternion.clone()
 advance(1.3)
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
