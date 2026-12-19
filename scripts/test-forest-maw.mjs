import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {fetchSkin,unwired} from '../src/lib/crossing/unwired.ts'
import {roadEnd} from '../src/lib/crossing/forest-road.ts'

// Resolve the same local TypeScript dependencies as the browser bundle.
registerHooks({resolve(id,context,next){
 if(context.parentURL?.includes('/src/lib/crossing/')&&/^\.\/forest-[\w-]+$/.test(id))id+='.ts'
 return next(id,context)
}})
const {roadside}=await import('../src/lib/crossing/forest-maw.ts')
const {places}=await import('../src/lib/crossing/forest-land.ts')
const [sheetX,sheetZ]=places[7]
const count=(cues,name)=>cues.filter(s=>s===name).length
const near=(x,y)=>assert(Math.abs(x-y)<1e-5,`${x} expected near ${y}`)

// Keep the successful channels when another image fails. Use the same
// actual GLB and material as the pursuit, replacing just the network.
async function skinChannels(){
 const getModel=GLTFLoader.prototype.loadAsync,getImage=T.TextureLoader.prototype.loadAsync
 const data=readFileSync('public/crossing/night/unwired-lite.glb')
 const names=['dermis','grain','pores']
 try{
  GLTFLoader.prototype.loadAsync=()=>new GLTFLoader().parseAsync(Uint8Array.from(data).buffer,'')
  for(const high of [true,false])for(const missing of [null,...names])for(const unavailable of [false,true]){
   if(unavailable&&(!high||!missing))continue
   const requests=[]
   T.TextureLoader.prototype.loadAsync=async url=>{
    const file=url.split('/').pop()
    requests.push(file)
    if(missing&&(file===missing+'.webp'||((!high||unavailable)&&file===missing+'-lite.webp')))throw Error('503')
    return Object.assign(new T.Texture(),{name:file})
   }
   const asset=await fetchSkin('/',high)
   unwired(new T.Group(),new T.Texture(),high,false,asset)
   let skin
   asset.model.traverse(o=>{if(o.isSkinnedMesh)skin=o.material})
   assert.equal(requests.length,3+Number(high&&!!missing))
   assert.equal(new Set(requests).size,requests.length)
   for(const [i,t] of [skin.map,skin.normalMap,skin.roughnessMap].entries()){
    const name=names[i]
    if(name===missing&&(!high||unavailable)){assert.equal(t,null);continue}
    assert.equal(t.name,name+(high&&name!==missing?'':'-lite')+'.webp')
    assert.equal(t.flipY,false)
    assert.equal(t.colorSpace,i?T.NoColorSpace:T.SRGBColorSpace)
   }
   assert.equal(skin.aoMap,skin.roughnessMap)
   assert.equal(skin.roughness,skin.roughnessMap?1:.59)
  }
 }finally{
  GLTFLoader.prototype.loadAsync=getModel
  T.TextureLoader.prototype.loadAsync=getImage
 }
}
await skinChannels()
console.log('PASS · independent hunter maps, compact fallback, 11 load scenarios')

async function attempt({high,mild,reduced,touch,hz},retry){
 const dt=1/hz,window=mild?3.6:touch?1.95:1.55
 const data=readFileSync('public/crossing/night/unwired'+(high?'':'-lite')+'.glb')
 const {scene:model}=await new GLTFLoader().parseAsync(Uint8Array.from(data).buffer,'')
 const actor=unwired(new T.Group(),new T.Texture(),high,mild,{model,maps:[]})
 const head=model.getObjectByName('skull'),hooks=model.getObjectByName('Occipital fibres').geometry
 actor.evolve(3)
 actor.pose(dt,6,false,0,0,false,false,5)
 const previous=hooks.drawRange.count
 actor.evolve(4)
 const camera=new T.PerspectiveCamera(touch?79:68,touch?9/19:16/9,.04,350)
 const title='E · LIBERATI',sounds=[],cries=[],marks=[]
 let caption=[],ready=0,escaped=0,arrived=false,time=0
 const w={camera,mild,reduced,touch,eye:1.64,pos:new T.Vector3(),hp:740,driving:true,
  hud(...args){caption=args},hurt(hp){this.hp-=hp},sound(cue){sounds.push(cue)}}
 const lamp=new T.PointLight(),fill=new T.PointLight()
 const car={body:new T.Group(),update(){}}
 const note=new T.Group(),post=new T.Mesh()
 note.position.set(sheetX,0,sheetZ)
 note.add(post)
 const sheets=[-1,1].map(s=>{
  const sheet=new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:new T.Texture()}))
  sheet.position.set(0,1.346,s*.057)
  if(s<0)sheet.rotation.y=Math.PI
  note.add(sheet)
  return sheet
 })
 const step=roadside(w,actor,car,{play:s=>cries.push(s)},{update(dt,shot){if(shot)marks.push(shot.mark)}},
  lamp,fill,note,['','','','','',title],'Foglio')
 const mouth=new T.Vector3(),local=new T.Vector3()
 let held=false
 for(let i=0;i<10*hz&&!arrived&&w.hp>0;i++){
  const before=time
  time+=dt
  // A press on arrival, a held brake and a press in the first frame of the
  // prompt cannot release the driver. On retry press again late in the window.
  const fresh=retry&&ready>0&&!escaped&&time-ready>=window*.78
  const down=before<1.64?i===0||time>=1.64:!retry||fresh
  const pressed=down&&!held
  held=down
  if(fresh)escaped=time
  arrived=step({dt,time,pressed,use:down,skip:true},{update(){}})
  camera.updateMatrixWorld()
  assert(camera.matrixWorld.elements.every(Number.isFinite))
  assert(camera.position.y>1)
  if(caption[2]===title){
   if(!ready)ready=time
   assert.equal(hooks.drawRange.count,hooks.index.count)
   assert(hooks.drawRange.count>previous)
   head.localToWorld(mouth.set(-.02,.081,.138))
   assert(mouth.distanceTo(camera.position)>.84)
   head.worldToLocal(local.copy(camera.position))
   assert(local.z>.33,'camera crossed the mouth hooks')
   mouth.project(camera)
   assert(Math.abs(mouth.x)<.05&&Math.abs(mouth.y)<.05&&Math.abs(mouth.z)<1)
   assert.equal(caption[1].length,14)
  }
  if(!escaped){
   near(car.body.position.z,roadEnd)
   assert(!arrived)
   assert(!sounds.includes('chime'))
   near(sheets[0].position.z,-.057)
   near(sheets[1].position.z,.057)
  }
 }
 assert(ready>=1.64&&ready<1.64+dt+.0001)
 assert.equal(marks.length,1)
 assert.equal(count(cries,'impact'),1)
 assert.equal(count(sounds,'pulse'),1)
 assert.equal(arrived,retry)
 assert.equal(count(cries,'hurt'),retry?0:1)
 assert.equal(count(sounds,'chime'),retry?1:0)
 assert.equal(w.hp,retry?740:0)
 if(!retry){
  assert(Math.abs(time-ready-window)<=dt+.0001)
  return
 }
 assert(escaped>ready&&Math.abs(time-escaped-3.12)<=dt+.0001)
 assert(!w.driving&&lamp.intensity===0&&fill.intensity===0)
 near(car.body.position.z,sheetZ+2.35)
 near(camera.position.x,-.382)
 near(camera.position.y,1.315)
 near(camera.position.z,car.body.position.z-.074)
 for(const sheet of sheets){
  assert(sheet.position.y>1.4&&sheet.position.z>1.3&&sheet.rotation.x<0)
 }
 assert(post.position.length()===0)
}

for(const options of [
 {high:false,mild:false,reduced:false,touch:false,hz:20},
 {high:true,mild:false,reduced:false,touch:true,hz:60},
 {high:false,mild:true,reduced:false,touch:true,hz:30},
 {high:true,mild:false,reduced:true,touch:false,hz:120}
]){
 await attempt(options,false)
 await attempt(options,true)
}
console.log('PASS · phase IV, both skeletons, 20–120 Hz, early/held E, death, retry, release, camera and two-sided pickup')
