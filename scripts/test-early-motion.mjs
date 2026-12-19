import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import * as T from 'three'
import {turnView} from '../src/lib/crossing/forest-driver.ts'
import {orbitDistance,orbitState} from '../src/lib/crossing/forest-orbit.ts'
import {roadWater} from '../src/lib/crossing/rome-water.ts'

// I. The same timing cue drives both shots, but the quiet reverse angle
// remains fixed. Its orbital framing fits even the widest split on phones.
const moving=new T.PerspectiveCamera(),still=moving.clone()
turnView(still,94,0,true)
const fixed=still.quaternion.clone()
let arc=0
for(let i=0;i<=477;i++){
  const last=moving.quaternion.clone()
  assert.equal(turnView(still,94,i/100,true),turnView(moving,94,i/100,false))
  assert(still.quaternion.equals(fixed))
  if(i)arc+=last.angleTo(moving.quaternion)
}
assert(arc>3)
for(const aspect of [.39,.73,1,1.78,2.4]){
  const peak=orbitDistance(aspect)
  assert.equal(peak,orbitState(4.79,aspect).distance)
  for(let i=0;i<=875;i++)assert(orbitState(i*.01,aspect).distance<=peak)
}

// II. Rotate at a single game timestamp: the reflection must invalidate
// immediately, then keep throttling when the view is unchanged.
for(const high of [false,true]){
  const camera=new T.PerspectiveCamera(67,1.67,.04,300),wet=new T.MeshStandardMaterial()
  camera.position.set(1,2,7);camera.lookAt(0,0,-12)
  const water=roadWater({camera,scene:new T.Scene(),high},wet)
  const old={},passes=[]
  let target=old
  const renderer={
    getRenderTarget:()=>target,setRenderTarget:t=>target=t,
    render(scene,eye){assert(!wet.visible);passes.push([target.width,target.height,eye.aspect])}
  }
  for(const aspect of [1.67,.46,.54,1.26]){
    camera.aspect=aspect;camera.updateProjectionMatrix()
    for(let i=0;i<2;i++)water.draw(renderer,3,.016,true)
    assert.equal(target,old);assert(wet.visible)
    const w=high?512:288,h=high?352:208
    assert.deepEqual(passes.at(-1),aspect<1?[h,w,aspect]:[w,h,aspect])
  }
  assert.equal(passes.length,4)
  water.dispose();wet.dispose()
}

// No WebGL, fetches or audio output. Use the actual geometry and game logic.
const hook=registerHooks({resolve(id,context,next){
  if(id==='../awards-game')return {url:'data:text/javascript,export function award(){} export function unlock(){}',shortCircuit:true}
  if(id==='./flight-cast')return {url:'data:text/javascript,export function cast(){return {ready:Promise.resolve([]),roar(){},pose(){},dispose(){}}}',shortCircuit:true}
  return next(id.startsWith('.')&&!/\.(?:ts|js|json)$/.test(id)?id+'.ts':id,context)
}})
const {theatre}=await import('../src/lib/crossing/cinema-sets.ts')
const {cinemaText}=await import('../src/lib/crossing/cinema-i18n.ts')
const {create}=await import('../src/lib/crossing/flight.ts')
hook.deregister()

// III. Still machinery must not freeze the film or the response gesture.
let paints=0
const pen=new Proxy({fillRect(){paints++},measureText(){return {width:80}}},{get(o,k){return o[k]??(()=>{})}})
globalThis.document={createElement:()=>({getContext:()=>pen})}
const settings={reduced:true,mild:false}
const room=theatre(new T.Scene(),true,true,settings,cinemaText('it',true))
const versions=()=>{
  let total=0
  room.p.traverse(o=>{if(o.isInstancedMesh)total+=o.instanceMatrix.version})
  return total
}
room.enter(2);room.animate(2,0)
const initial=versions(),start=paints
for(let i=1;i<=360;i++)room.animate(2,i/60)
assert(paints>start)
assert.equal(versions(),initial)
room.animate(2,6,1)
assert(versions()>initial)
settings.reduced=false
room.animate(2,6,1)
const paused=versions()
room.animate(2,6,1)
assert.equal(versions(),paused)
room.animate(2,6.01,1)
assert(versions()>paused)
delete globalThis.document

// IV. Stop only the decorative field. All 18 gates, steering, alignment
// changes, checkpoint sequence and the finish still run.
for(const reduced of [true,false]){
  let detail='',complete=false,fragments
  const phases=[]
  const w={scene:new T.Scene(),camera:new T.PerspectiveCamera(68,1.78,.04,350),
    pos:new T.Vector3(),lang:'it',hp:1200,high:false,mild:false,reduced,it:true,
    checkpoint:p=>phases.push(p.phase),hud:(_,line)=>detail=line,done:()=>complete=true,
    hurt:()=>assert.fail('missed gate'),sound(){}}
  const level=create(w)
  await level.ready
  w.scene.traverse(o=>{if(o.isInstancedMesh&&o.count===84&&o.material.emissive?.getHex()===0x511209)fragments=o})
  assert(fragments)
  const messages=new Set()
  let frozen=0
  for(let i=0;!complete&&i<2300;i++){
    const d=detail[0],last=fragments.instanceMatrix.version
    level.tick({dt:.05,skip:false,forward:/↗|↖/.test(d)?1:/↘|↙/.test(d)?-1:0,right:/←|↙|↖/.test(d)?-1:1})
    if(phases.length<3){
      messages.add(detail.includes('✓'))
      if(last===fragments.instanceMatrix.version)frozen++
    }
  }
  assert(complete&&messages.size===2)
  assert.deepEqual(phases,[1,2,3])
  assert(frozen>50)
  if(reduced)assert.equal(fragments.instanceMatrix.version,1)
  else assert(fragments.instanceMatrix.version>500)
  console.log('Flight debris matrix batches',{reduced,updates:fragments.instanceMatrix.version})
  level.dispose()
}
console.log('PASS · I–IV · fixed camera, rotation, still poses, live film and cues, 18 gates')
