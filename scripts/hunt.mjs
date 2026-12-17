import './forest-space.mjs'
import './rear.mjs'
import './elm.mjs'
import './booth.mjs'
import './fibre.mjs'
import './road.mjs'
import assert from 'node:assert/strict'
import * as T from 'three'
import {hunter,pursuit} from '../src/lib/crossing/forest-hunt.ts'
import {roots} from '../src/lib/crossing/forest-grip.ts'
import {ambush,landing} from '../src/lib/crossing/forest-ambush.ts'
import {Ground} from '../src/lib/crossing/forest-space.ts'

const sight={x:0,z:0,yaw:0,distance:36,angle:Math.PI,height:7,pages:4,blocked:false}
const clearing=new Ground(),bunker=new Ground()
bunker.rect(0,-2,18,.6,0,0,true)
assert(!landing(bunker,sight,1),'no landing under a roof')
for(const hz of [30,60,120]){
 const tick=ambush(),never=()=>false
 let cue=-1,visits=0
 for(let i=0;i<hz*14;i++){
  const cut=tick(1/hz,sight,clearing,never)
  if(cut?.signal)cue=i/hz
  if(cut?.arrive){
   visits++
   assert(cue>4.7&&i/hz-cue>=.82)
   assert(Math.hypot(cut.arrive.x,cut.arrive.z)>5)
  }
 }
 assert.equal(visits,1)
 for(const skip of [{blocked:true},{pages:0},{distance:7},{angle:0}]){
  const watch=ambush()
  for(let i=0;i<hz*10;i++)assert(!watch(1/hz,{...sight,...skip},clearing,never))
 }
}

for (const fps of [30,60,120]){
 const dt=1/fps
 const senses={dt,clear:true,walking:false,running:false,lit:false,distance:11,angle:0,pitch:0,
  mild:false,road:false,x:0,z:13,pages:1,atTrail:false,contact:false}
 function run(ai,n,options={}){
  let r
  for(let i=0;i<Math.round(fps*n);i++)r=ai.step({...senses,...options})
  return r
 }
 const a=hunter()
 assert.equal(run(a,3).phase,'still')
 assert.equal(run(a,.24,{walking:true,running:true,clear:false}).phase,'listen')
 const quiet={x:2,z:33,clear:false}
 assert.equal(run(a,2,quiet).phase,'search')
 assert.deepEqual(a.trail(),{x:0,z:13})
 assert.equal(run(a,.4,{...quiet,atTrail:true}).speed,0)
 assert.equal(run(a,6,quiet).phase,'still')
 const b=hunter()
 b.signal(0,13)
 const light={lit:true}
 assert.equal(run(b,1,light).beam,true)
 assert.equal(run(b,2,light).spent,true)
 assert.equal(run(b,.1,{...light,angle:.5}).beam,false)
 run(b,2.4)
 assert.equal(run(b,.2,light).beam,true)
 for(const cancel of [{clear:false},light]){
  const c=hunter()
  const heard={walking:true,running:true}
  c.signal(0,13)
  assert.equal(run(c,2,heard).phase,'coil')
  assert.equal(run(c,1,heard).phase,'surge')
  assert.equal(c.step({...senses,...heard,...cancel}).phase,'track')
 }
 for(const mild of [true,false]){
  const d=hunter()
  const contact={distance:1.75,contact:true,mild}
  d.signal(0,13)
  assert.equal(run(d,.55,contact).phase,'strike')
  const gone=run(d,.5,{...contact,clear:false})
  assert(!gone.hit&&gone.phase!=='strike')
  let hits=0,first
  for(let i=0;i<fps*2;i++){
   const f=d.step({...senses,...contact})
   if(f.hit){hits++;first=i/fps}
  }
  assert.equal(hits,1)
  assert(Math.abs(first-(mild?.91:.64))<dt*1.1)
 }
 // A late-game heart and its sensor rise far above the lower cable bundle.
 // Reproduce the 9 m creature on sloping terrain and interrupt a burst.
 for(const rise of [-.7,0,1.3]){
  const tall=hunter()
  const pos={distance:5,pages:6,baseY:rise-1.64,x:0,z:5}
  tall.signal(0,5)
  assert.equal(run(tall,1.95,pos).phase,'coil')
  const core={...pos,lit:true,pitch:Math.atan2(pos.baseY+9*.623,5)}
  const stopped=run(tall,.08,core)
  assert(stopped.beam,'The torch must reach the visible heart on page 6')
  assert.equal(stopped.phase,'track')
  assert(run(tall,.15,{...core,pitch:Math.atan2(pos.baseY+9*.81,5)}).beam)
  for(const off of [{pitch:1.35},{pitch:-.65},{clear:false},{angle:.52},{lit:false}]){
   assert(!run(tall,.08,{...core,...off}).beam)
  }
  assert(run(tall,3,core).spent)
 }
 const pace=(pages,mild)=>{
  const e=hunter()
  e.signal(1,1)
  return run(e,.3,{pages,mild}).speed
 }
 for(let n=1;n<=8;n++){
  assert(pace(n,false)>pace(n-1,false))
  assert(pace(n,true)<pace(n,false))
 }
 const follow=pursuit()
 let previous=follow(0,dt,false)
 let crossings=0
 for(let i=1;i<=26*fps;i++){
  const t=i/fps,now=follow(t,dt,t%2<.83)
  assert(Math.abs(now.x-previous.x)<17*dt)
  assert(Math.abs(now.z-previous.z)<35*dt)
  if(now.x*previous.x<0){assert(now.z>6);crossings++}
  if(Math.abs(now.z)<2.6)assert(Math.abs(now.x)>4.85)
  previous=now
 }
 assert(crossings>=3)
 const body=new T.Group(),feet=roots(),floor=(x,z)=>.16*x+.22*z
 body.scale.setScalar(4)
 const pins=()=>feet(body,dt,4,false,floor,false).map(p=>body.localToWorld(p.clone()))
 const initial=pins()
 for(let i=0;i<2*fps;i++){
  body.rotation.y=3.12*i/fps
  pins().forEach((p,k)=>assert(p.distanceTo(initial[k])<1e-6))
 }
 console.log('Hunt, cover, flare, contact, gait and overtake OK at simulated',fps,'Hz')
}

import {memories,imprints} from '../src/lib/crossing/forest-memories.ts'
import gameText from '../src/domain-text.json' with {type:'json'}
assert.equal(imprints.length,8)
assert.deepEqual(Object.keys(memories).sort(),Object.keys(gameText).sort())
for(const [locale,notes] of Object.entries(memories)){
 assert(notes.turn.trim(),locale)
 const words=[...notes.front,...notes.back]
 assert.equal(notes.front.length,8,locale)
 assert.equal(notes.back.length,8,locale)
 assert.equal(new Set(words).size,16,locale)
 assert(words.every(s=>s.trim().length>0),locale)
}
console.log('Eight illustrated sheets and reverse captions in',Object.keys(memories).length,'locales')
