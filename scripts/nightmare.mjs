import assert from 'node:assert/strict'
import {hunter} from '../src/lib/crossing/forest-hunt.ts'
import {Ground,follow,trunkRadius} from '../src/lib/crossing/forest-space.ts'
for(const fps of [20,60,120]){
 const dt=1/fps
 function trial(n,options={}){
  const ai=hunter(),ground=new Ground(),origin={x:0,z:16}
  const woods={ground,origin,trunks:[],yaw:0,view:.8,blocked:false,reduced:false,excluded:()=>false}
  const f={dt,woods,x:0,z:0,distance:16,angle:Math.PI,pitch:0,lit:true,clear:true,walking:true,running:true,
   pages:n,mild:false,road:false,atTrail:false,contact:false,...options}
  ai.signal(0,0)
  function run(t,ops={}){
   let r
   for(let i=0;i<Math.round(fps*t);i++)r=ai.step({...f,...ops})
   return r
  }
  return {ai,ground,origin,woods,f,run}
 }
 assert.equal(trial(0).run(1).mode,'observe')
 assert.equal(trial(1,{angle:0}).run(.6).mode,'freeze')
 assert.equal(trial(2).run(.4).mode,'stalk')
 const hide=trial(2)
 hide.ground.rect(3,13,0,0,.43)
 hide.woods.trunks.push({x:3,z:13,r:.43,height:14})
 const route=follow(hide.ground)
 let climbed=0,hid=0
 for(let i=0;i<3.6*fps;i++){
  const p=hide.origin,d=Math.hypot(p.x,p.z)
  const r=hide.run(dt,{distance:d,clear:hide.ground.clear(p.x,p.z,0,0,.12)})
  if(r.mode==='hide')hid++
  route.step(p,5,r.x,r.z,r.speed*dt,i*dt,r.changed)
  assert(hide.ground.open(p.x,p.z,trunkRadius(5),true))
  if(r.climb>0){assert.equal(r.tree,hide.woods.trunks[0]);climbed=Math.max(climbed,r.climb)}
 }
 assert(hid>0&&climbed>.92,'A real trunk supports a climb')
 for(const n of [3,4,5,6,7]){
  const sim=trial(n,{distance:24});sim.origin.z=24
  let warning=-1,arrived=0
  for(let i=0;i<fps*11;i++){
   const r=sim.run(dt)
   if(r.changed&&r.mode==='distort')warning=i*dt
   if(r.changed&&r.mode==='shift'){
    arrived++
    assert(warning>4.6&&i*dt-warning>=.81)
    assert(r.landing.z>4&&r.dissolve===1)
    assert(sim.ground.open(r.landing.x,r.landing.z,trunkRadius(n+3),true))
   }
   if(['shift','distort'].includes(r.mode))assert(!r.hit&&r.speed===0)
  }
  assert.equal(arrived,1,'one safe shift '+n)
 }
 for(const opt of [{angle:0},{mild:true},{pages:2},{distance:7}]){
  const sim=trial(3)
  for(let i=0;i<fps*7;i++)assert.notEqual(sim.run(dt,opt).mode,'shift')
 }
 const sim=trial(3)
 assert.equal(sim.run(5.1).mode,'distort')
 sim.woods.yaw=Math.PI
 const cancelled=sim.run(1,{angle:0})
 assert(!cancelled.landing&&cancelled.dissolve===0)
 const charge=trial(4,{distance:10,lit:false})
 assert.equal(charge.run(2).mode,'coil')
 assert.equal(charge.run(1).phase,'surge')
 assert.equal(charge.run(dt,{lit:true,angle:0}).phase,'track')
 const dusk=trial(5,{distance:9,angle:0})
 assert(dusk.run(.85).distortion>.05)
 const hurt=trial(6,{distance:2,contact:true,lit:false})
 hurt.origin.z=2
 let hits=0,retreated=false
 for(let i=0;i<2*fps;i++){
  const r=hurt.run(dt)
  if(r.hit)hits++
  if(r.mode==='retreat'&&r.speed>0&&r.z>2)retreated=true
 }
 assert.equal(hits,1);assert(retreated)
 const evade=trial(6,{distance:2,contact:true,lit:false})
 evade.run(.35)
 assert(!evade.run(.4,{clear:false}).hit)
 console.log('NIGHTMARE · cover, climb, noise, beam, warning, blind transfer, cancellation and recoil',fps,'Hz')
}
