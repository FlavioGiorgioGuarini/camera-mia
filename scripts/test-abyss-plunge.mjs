import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import * as T from 'three'
import {horizon,tide,waterline} from '../src/lib/horizon.ts'
import {plunge,splashAt} from '../src/lib/abyss-plunge.ts'

const vec=(...a)=>new T.Vector3(...a),home=vec(.6,1.53,-2.36)
let peakGap=0,peakAngle=0,oldGap=0,oldAngle=0,velocityJump=0,clearance=Infinity
assert.equal(splashAt,1.48)
for(const lite of [true,false]){
 const frame=new T.Group(),root=new T.Group()
 frame.position.copy(home);frame.add(root)
 horizon(root,lite,new T.Texture())
 // Deform a copy of the actual sea grid and intersect it independently
 // of the production triangle sampler.
 const g=root.children.find(o=>o.renderOrder===3).geometry.clone()
 const p=g.attributes.position
 const sea=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide}))
 sea.position.copy(home);sea.position.y+=tide;sea.updateMatrixWorld()
 for(const phase of [0,.78,23.5]){
  frame.userData.seaTime=phase
  for(let i=0;i<p.count;i++)p.setY(i,waterline(p.getX(i),p.getZ(i),phase+splashAt))
  g.computeBoundingSphere()
  for(const yaw of [-.62,0,.62])for(const lean of [-.49,0,.34]){
   const eye=new T.PerspectiveCamera(),aim=vec()
   eye.position.copy(home).add(vec(-.42*Math.sin(yaw),.059+lean*.11,-1.495))
   eye.rotation.set(-.21+lean,yaw,0,'YXZ')
   const initial=eye.getWorldDirection(vec()),y=eye.position.y
   const move=plunge(eye,home,frame)
   move(1/18,aim)
   peakAngle=Math.max(peakAngle,initial.angleTo(aim.clone().sub(eye.position)))
   oldAngle=Math.max(oldAngle,Math.abs(-.21+lean+Math.atan(.2)))
   // Top rail from terrace() in landing.ts, measured from the glazing.
   for(let i=0;i<120;i++){
    move(i/120,aim)
    if(Math.abs(eye.position.z-home.z+2.24)<=.045)
     clearance=Math.min(clearance,eye.position.y-home.y+.583-.037/2)
   }
   move(splashAt,aim)
   const ray=new T.Raycaster(eye.position.clone().add(vec(0,1,0)),vec(0,-1,0))
   const hit=ray.intersectObject(sea)[0]
   assert(hit)
   peakGap=Math.max(peakGap,Math.abs(eye.position.y-hit.point.y))
   const u=T.MathUtils.smoothstep(splashAt,.22,1.79)
   oldGap=Math.max(oldGap,y+.78*Math.sin(Math.PI*u)+(home.y+tide-y)*((splashAt-.38)/1.44)**2-hit.point.y)
   for(const at of [.22,.42,splashAt]){
    const dt=1e-5
    move(at-dt,aim);const a=eye.position.clone()
    move(at,aim);const b=eye.position.clone()
    move(at+dt,aim)
    const jump=eye.position.clone().sub(b).sub(b).add(a).length()/dt
    velocityJump=Math.max(velocityJump,jump)
   }
  }
 }
 g.dispose();sea.material.dispose()
}
assert(peakAngle<1e-6&&peakGap<1e-6&&velocityJump<.001)
assert(Number.isFinite(clearance)&&clearance>.75)
console.log('PASS · 54 entries',{oldGap,peakGap,oldAngle:oldAngle*180/Math.PI,peakAngle,velocityJump,clearance})

const mocks={
 './abyss-audio':'export const abyssAudio=()=>globalThis.mix',
 './abyss':'export const dive=()=>globalThis.pending',
 './abyss-words':'export const abyssWords=()=>({depth:"Depth"})',
 './awards-game':'export const award=id=>globalThis.awards.push(id)',
 './audio':'export const tide=(_,x)=>globalThis.depth=x,fx=()=>{}',
 './abyss.css':'export {}'
}
const hooks=registerHooks({resolve(id,c,next){
 if(id in mocks)return {url:'data:text/javascript,'+encodeURIComponent(mocks[id]),shortCircuit:true}
 return next(id,c)
}})
const {secret}=await import('../src/lib/abyss-launch.ts')
function element(){
 return {style:{},dataset:{},children:[],append(...items){this.children.push(...items)},
  focus(){},setAttribute(){},remove(){},querySelectorAll(){return []},animate(){return {}},
  getBoundingClientRect:()=>({width:140,height:56,left:0,top:0})}
}
globalThis.document={documentElement:{lang:'it'},createElement:element}
const wait=()=>new Promise(resolve=>setImmediate(resolve))
for(const reduced of [true,false])for(const fps of [18,30,60,120]){
 let latest=0
 for(const delayed of [false,true]){
  const dt=1/fps,eye=new T.PerspectiveCamera(),aim=vec(),dialog=element(),ui=element()
  const shots=[],keys=new Set()
  let release
  globalThis.pending=new Promise(resolve=>{release=()=>resolve({
   ui,open(){ui.dataset.phase='intro'},render(){}
  })})
  globalThis.mix={ready:()=>true,start(){},sound:e=>shots.push(e)}
  globalThis.awards=[]
  const game=secret(dialog,element(),element(),element(),reduced,()=>true,()=>{},()=>delayed)
  const cover=dialog.children[0],[sheet,read]=cover.children
  for(let i=0;i<3;i++)game.insist()
  if(!delayed)release()
  await wait()
  eye.position.copy(home)
  for(let n=1;n<=(delayed?4:2)*fps;n++){
   game.fall(dt,eye,aim,home)
   if(n/fps>=splashAt&&!reduced)assert.equal(cover.style.opacity,'1')
   if(reduced)assert(eye.position.equals(home)&&aim.lengthSq()===0&&sheet.hidden)
   if(n/fps<splashAt)assert.equal(shots.length,0)
  }
  assert.deepEqual(globalThis.awards,['abyss.dive'])
  assert.deepEqual(shots,['splash'])
  assert.equal(globalThis.depth,1)
  assert.equal(cover.dataset.night,String(delayed))
  if(delayed){
   assert.match(read.textContent,/15 m$/)
   assert(!game.render(null,1,dt,keys))
   release();await wait();game.fall(dt,eye,aim,home)
  }
  assert(game.render(null,1,dt,keys))
  assert(!cover.hidden&&cover.style.opacity==='1'&&cover.style.pointerEvents==='none')
  let opacity=1
  for(let i=0;i<fps;i++){
   if(i===2){
    ui.dataset.phase='pause';game.render(null,1,4,keys)
    assert.equal(+cover.style.opacity,opacity)
    ui.dataset.phase='intro'
   }
   game.render(null,1,dt,keys)
   const next=+cover.style.opacity
   assert(next<=opacity)
   latest=Math.max(latest,opacity-next)
   opacity=next
  }
  assert(cover.hidden&&opacity===0)
  game.release()
  assert.equal(cover.style.pointerEvents,'')
  assert.equal(sheet.style.transform,'')
 }
 assert(latest<.14)
 console.log('PASS · immediate and delayed entry',{fps,reduced,largestRevealStep:latest})
}
hooks.deregister()
