import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks,stripTypeScriptTypes} from 'node:module'
import * as T from 'three'

// Resolve the same extensionless TypeScript imports as the game.
const hooks=registerHooks({
 resolve(id,context,next){
  if(id.startsWith('.')&&!/\.\w+$/.test(id))id+='.ts'
  const result=next(id,context)
  if(id.endsWith('.json'))result.importAttributes={type:'json'}
  return result
 },
 load(url,context,next){
  if(!url.endsWith('/rome-art.ts'))return next(url,context)
  // The Track constructor uses a TypeScript parameter property.
  const source=stripTypeScriptTypes(readFileSync(new URL(url),'utf8'),{mode:'transform'})
  return {format:'module',shortCircuit:true,source}
 }
})
const {nearPanel}=await import('../src/lib/crossing/rome-basket.ts')
const {boarding}=await import('../src/lib/crossing/rome-boarding.ts')
const {canBoard,enteredAt,sill}=await import('../src/lib/crossing/rome-landing.ts')
hooks.deregister()

assert(nearPanel(2.2,3.64))
assert(nearPanel(3.7,2.65,Math.atan2(3.7-4.69,2.65-3.64)))
assert(!nearPanel(3.7,2.65,0)&&!nearPanel(0,4.92,0))
assert(!nearPanel(4.5,1.98,-Math.PI/2))
// Exercise the actual axis sliding at the narrow doorway without starting WebGL.
const engine=readFileSync(new URL('../src/lib/crossing/run.ts',import.meta.url),'utf8')
const movement=engine.match(/ function move\(f:Frame,[\s\S]+?\n \}/)?.[0]
assert(movement,'Expected the player movement function in run.ts')
const bindMove=new Function('w','sound','let step=0; return '+stripTypeScriptTypes(movement))
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' != '+b)
near(enteredAt,sill+.13)
assert(canBoard(4.7,5.81)&&!canBoard(4.7,5.82))
for(const side of [-1,1]){
 assert(canBoard(side*.679,enteredAt))
 assert(!canBoard(side*.68,sill))
}
assert(!canBoard(0,sill+.52))

function visit(reduced=false){
 const shop=new T.Group(),sounds=[],ui={dataset:{rmGarage:'call'}}
 const w={pos:new T.Vector3(4.08,0,4.92),yaw:-.12,pitch:.08,eye:1.64,speed:1,
  camera:new T.PerspectiveCamera(),ui,reduced,cinematic:true,actions:[{}],lang:'it',
  sound(name){sounds.push(name)},hud(...args){this.prompt=args}}
 w.move=bindMove(w,w)
 const origin=w.pos.clone(),{yaw,pitch}=w
 const art={ready:true,cabin(){return this.ready},dock(parent,wall,doors){
  assert.equal(parent,shop)
  assert(wall>=0&&wall<=1&&doors>=0&&doors<=1)
  this.wall=wall;this.doors=doors
 }}
 const trip=boarding(w,shop,art)
 const tick=(input={})=>trip.tick({dt:1/60,forward:0,right:0,run:false,pressed:false,skip:false,...input})
 const state=()=>ui.dataset.rmBoarding
 function restore(){
  trip.restore()
  assert.equal(state(),undefined)
  assert(w.pos.equals(origin));near(w.yaw,yaw);near(w.pitch,pitch)
 }
 return {w,art,origin,sounds,tick,state,restore}
}

for(const mode of ['ordinary','skip','reduced']){
 const {w,art,origin,sounds,tick,state,restore}=visit(mode==='reduced')
 const skip=mode==='skip'
 art.ready=false
 for(let i=0;i<180;i++)assert.equal(tick({forward:1,skip:true}),false)
 assert.equal(state(),'waiting');assert.equal(art.doors,undefined)
 assert.deepEqual(sounds,[])
 art.ready=true
 if(mode==='ordinary'){
  // The cutscene follows foreground media time, independently of physics dt.
  for(let i=1;i<=128;i++){
   assert.equal(tick({mediaDt:.02,forward:1}),false)
   if(i<=71)near(art.doors,0)
   if(i===100)assert(art.wall===1&&art.doors>0&&art.doors<1)
   if(i<128)assert.equal(state(),'waiting')
  }
 }else assert.equal(tick({forward:1,skip}),false)
 assert.equal(state(),'open');near(art.doors,1)
 assert(!w.cinematic&&!w.actions&&!w.ui.dataset.rmGarage)
 assert.deepEqual(sounds,['rush','chime'])
 for(let i=0;i<360;i++)assert.equal(tick({skip}),false)
 near(w.pos.x,0);near(w.pos.z,2.77);assert.equal(state(),'open')
 assert.equal(w.prompt[2],'Entra in ascensore')
 for(let i=0;i<240&&state()==='open';i++){
  const done=tick({forward:1})
  // Reduced motion completes the turn on the frame that crosses the sill.
  assert.equal(done,mode==='reduced'&&state()==='closing')
 }
 assert.equal(state(),'closing')
 assert(w.pos.z>=enteredAt&&Math.abs(w.pos.x)<.68&&w.cinematic)
 if(mode==='ordinary'){
  for(let i=1;i<=116;i++){
   assert.equal(tick({mediaDt:.02}),false)
   if(i<=57)near(art.doors,1)
   if(i===85)assert(art.doors>.48&&art.doors<.52)
   if(i>=114)near(art.doors,0)
  }
 }
 if(mode!=='reduced')assert.equal(tick({mediaDt:.021,skip}),true)
 near(art.doors,0)
 assert.equal(sounds.filter(s=>s==='click').length,1)
 near(w.camera.position.distanceTo(new T.Vector3(.29,1.59,sill+1.87)),0)
 restore()
}

// Cancel after walking away from the keypad, then check the exact crossing
// and the optional action just outside the sill.
{
 const {w,origin,tick,state,restore}=visit()
 tick({skip:true})
 tick({forward:1})
 assert(!w.pos.equals(origin))
 assert.equal(tick({pressed:true}),false)
 assert.equal(state(),'open')
 for(let i=0;i<150&&state()==='open';i++)tick()
 assert.equal(state(),'closing')
 restore()
}
for(const [x,z,pressed,expected] of [
 [0,enteredAt-.001,false,'open'],[0,enteredAt,false,'closing'],
 [.649,sill-.53,true,'closing'],[.65,sill-.53,true,'closing'],[0,sill-.531,true,'closing']
]){
 const {w,tick,state,restore}=visit()
 tick({skip:true})
 w.pos.set(x,0,z)
 const result=tick({pressed})
 assert.equal(result==='cancel'?result:state(),expected)
 restore()
}
console.log('PASS Rome lift: loading, idle, walk, skip, reduced motion, cancellation, sill and door timing')
