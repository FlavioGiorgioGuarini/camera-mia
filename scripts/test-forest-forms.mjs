import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import * as T from 'three'
import {formFor,lastBite,echoes} from '../src/lib/crossing/forest-escalation.ts'
import {plunge} from '../src/lib/crossing/forest-plunge.ts'
import {hunter} from '../src/lib/crossing/forest-hunt.ts'
import {Ground} from '../src/lib/crossing/forest-space.ts'
import {roofSite} from '../src/lib/crossing/forest-roof.ts'

const hooks=registerHooks({resolve(name,context,next){
 if(name==='./forest-escalation')name+='.ts'
 return next(name,context)
}})
const {aftershock}=await import('../src/lib/crossing/forest-aftershock.ts').finally(()=>hooks.deregister())

assert.deepEqual(Array.from({length:9},(_,i)=>formFor(i)),[0,0,1,1,2,2,3,3,3])
assert.equal(formFor(7,true),4)
const woods={ground:new Ground(),origin:{x:0,z:0},trunks:[],yaw:0,view:.8,blocked:false,reduced:false,excluded:()=>false}
const sample={dt:.025,x:3,z:8,distance:8,angle:0,pitch:0,lit:false,walking:false,running:false,clear:false,
 contact:false,atTrail:false,mild:false,road:false,woods}
const senses=(pages,options={})=>hunter().step({...sample,pages,...options})
assert.equal(senses(1).phase,'still')
assert.equal(senses(1,{walking:true,running:true}).phase,'listen')
assert.equal(senses(1,{clear:true,lit:true}).seen,true)
assert.equal(senses(7,{mild:true}).phase,'still')
for(const pages of [2,3,4,5,6,7]){
 const brain=hunter(),range=12+formFor(pages)*2.7
 assert.equal(senses(pages,{distance:range+.05}).phase,'still')
 assert.equal(senses(pages,{distance:range-.05}).phase,'listen')
 // A pulse gives away a motionless player but cannot enable hits through walls.
 const close={...sample,pages,distance:1,contact:true,lit:true,x:1,z:0}
 for(let i=0;i<120;i++){
  const frame=brain.step(close)
  assert(!frame.hit&&!frame.beam&&!frame.seen&&frame.phase!=='strike')
 }
 assert.deepEqual(brain.trail(),{x:1,z:0})
 const exposed={...close,clear:true,lit:false}
 assert.equal(brain.step(exposed).phase,'strike')
 for(let i=0;i<20;i++)assert(!brain.step(exposed).hit)
 assert.equal(brain.step(close).phase,'track','taking cover cancels the telegraphed bite')
 let hits=0
 for(let i=0;i<40;i++)if(brain.step(exposed).hit)hits++
 assert.equal(hits,1)
 const pursuit=hunter()
 let charged=false
 for(let i=0;i<130;i++){
  const r=pursuit.step({...sample,pages,clear:true,walking:true,running:true,angle:1.6})
  if(r.phase==='surge')charged=true
 }
 assert.equal(charged,pages>=4)
}

for(const hz of [20,30,60,120]){
 const dt=1/hz
 for(const [mild,touch,duration] of [[false,false,1.55],[false,true,1.95],[true,false,3.6]]){
  const clock=lastBite(),advance=(press=false)=>clock(dt,press,mild,touch)
  // Pressing before or on the opening frame cannot release the driver.
  let state
  for(let i=0;i<2*hz&&!state?.open;i++)state=advance(true)
  assert(state.open&&state.released===-1&&state.age>=1.64&&state.age<1.64+dt+.0001)
  assert.deepEqual(clock(0,false,mild,touch),state)
  const opening=state.age
  for(let i=0;i<4*hz&&!state.lost;i++)state=advance()
  assert(state.lost&&!state.open&&state.age-opening>=duration-.0001&&state.age-opening<duration+dt+.0001)
  assert.deepEqual(advance(true),state,'late presses do not undo a loss')
  const escape=lastBite()
  for(let i=0;i<Math.floor((1.64+duration-.1)*hz);i++)escape(dt,false,mild,touch)
  assert.equal(escape(dt,true,mild,touch).released,0)
  const survived=escape(dt,true,mild,touch)
  assert(!survived.lost&&!survived.open&&survived.released===dt)
 }
 for(const i of [2,3])for(const mode of ['stay','dodge','cover']){
  const site=roofSite(i),origin={x:2,z:5},dive=plunge(i,site,origin)
  origin.x=99
  let collapse=0,land=0,hits=0,time=0
  const cues=[]
  for(let frame=1;frame<=4*hz;frame++){
   time=frame*dt
   const player=mode==='dodge'&&time>1.3?{x:site.x+3,z:site.z}:site
   const {shot,broken,finished}=dive.step(dt,player,hz===20,mode!=='cover')
   assert.equal(shot.mark,site)
   if(broken&&!collapse){
    collapse=time
    assert(shot.rise<=site.y&&shot.rise>0)
   }
   if(shot.cue)cues.push(shot.cue)
   if(shot.cue==='impact'){
    land=time
    assert.equal(shot.move,site)
    assert(!shot.ghost&&shot.rise===0)
   }
   if(shot.hit)hits++
   if(finished){assert.deepEqual(shot.move,{x:2,z:5});break}
  }
  assert.deepEqual(cues,['launch','impact','blink'])
  assert(collapse>1&&collapse<land&&land>=1.94-.0001&&land<1.94+dt+.0001)
  assert(time>=3.57&&time<3.57+dt+.0001)
  assert.equal(hits,mode==='stay'?1:0)
 }
 for(const phase of [1,2,3])for(const mode of ['stay','dodge','cover','mild']){
  const sounds=[],damage=[],root=new T.Group(),field=new Ground()
  field.floor=()=>0
  if(mode==='cover')field.rect(.5,0,.1,3)
  const pos={x:0,z:0}
  const effect=aftershock({pos,mild:mode==='mild',reduced:hz===20,sound:s=>sounds.push(s),hurt:d=>damage.push(d)},root,field)
  const [ring,teeth]=root.children
  const hit=mode==='stay',enabled=phase>=2&&mode!=='mild'
  const impact={cue:'impact',mark:{x:0,z:0}}
  for(let frame=0;frame<2*hz;frame++){
   const e=effect.step(dt,phase,frame===0?impact:undefined,true)
   if(!frame){
    assert.equal(ring.visible,enabled)
    assert.equal(teeth.visible,enabled&&hz!==20)
    if(enabled)assert(e.begin&&!e.roots&&e.reach===4.7)
    pos.x=mode==='dodge'?5:1
   }
   if(e?.strike)assert(Math.abs(e.t-1)<dt/.94+.0001)
  }
  assert.deepEqual(sounds,enabled?['pulse','impact']:[])
  assert.deepEqual(damage,enabled&&hit?[102]:[])
  assert(!ring.visible&&!teeth.visible)
  // The third form retains the landing shock and can then mark the player.
  pos.x=0
  for(let i=0;i<4*hz;i++){
   const e=effect.step(dt,phase,undefined,true)
   if(e?.begin){
    assert(e.roots&&e.reach===2.16)
    pos.x=mode==='dodge'?2.3:1
    assert.equal(e.mark.x,0)
   }
  }
  assert.deepEqual(sounds,enabled?phase===3?['pulse','impact','growl','rush']:['pulse','impact']:[])
  assert.deepEqual(damage,enabled&&hit?phase===3?[102,156]:[102]:[])
  effect.reset()
  assert(!ring.visible&&!teeth.visible)
 }
}
const casts=echoes(),point={x:1,z:1}
const cast=(dt,enabled)=>casts.step(dt,3,point,undefined,enabled,()=>true)
for(let i=0;i<200;i++)assert.equal(cast(.05,false),undefined)
for(let i=0;i<63;i++)assert.equal(cast(.05,true),undefined)
assert.equal(cast(0,true),undefined)
assert((cast(.05,true)??cast(.05,true)).begin)
casts.reset()
assert.equal(cast(.05,true),undefined)
console.log('PASS · forms, hearing and cover, roof jumps, cumulative shocks, escape deadlines at 20–120 Hz')
