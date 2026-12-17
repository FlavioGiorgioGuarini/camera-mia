import assert from 'node:assert/strict'
import {climb} from '../src/lib/crossing/forest-climb.ts'
function point(s,r){return {x:20+4.2*s+r*Math.sin(s*.71),y:0,z:-35+r*Math.cos(.71)}}
for(const hz of [20,60,120]){
 const dt=1/hz
 function make(side,opts={}){
  let won=0,damage=0,labels=[],highest=0
  const p=point(side,3.08)
  const w={pos:p,touch:false,speed:1,hp:1200,mild:false,reduced:false,lang:'it',pitch:0,yaw:0,hud(...args){labels=args},hurt(n){damage+=n;w.hp=Math.max(0,w.hp-n)},...opts}
  const link=climb(w,()=>won++)
  const {state,sample}=link
  function frame(input={}){
   const f={dt,forward:0,right:0,use:false,pressed:false,run:false,...input}
   const x=p.x,y=p.y,z=p.z
   const active=link.tick(f)
   assert(Number.isFinite(p.x+p.y+p.z+state.danger))
   assert(Math.hypot(p.x-x,p.y-y,p.z-z)<dt*7+.0001,'continuous support')
   assert(state.grip>=0&&state.grip<=1&&state.danger>=0&&state.danger<=1)
   highest=Math.max(highest,state.danger)
   if(active){
    for(const end of [18.33,21.67])assert.deepEqual(sample(end),{y:15,z:-35,roll:0})
    if(state.phase==='bridge'){
     const floor=sample(p.x)
     assert(Math.abs(floor.z-p.z)<.289)
     assert(Math.abs(p.y-(floor.y-Math.sin(floor.roll)*(p.z-floor.z)))<1e-7)
    }
   }
   return active
  }
  function many(seconds,ops){for(let i=0;i<Math.round(seconds*hz);i++)frame(ops)}
  function walk(x,z,save=true){
   w.yaw=0
   for(let i=0;i<hz*14&&w.hp>0;i++){
    const dx=x-p.x,dz=p.z-z
    if(Math.hypot(dx,dz)<.12)return
    frame({right:dx,forward:dz,use:save&&state.phase==='bridge'})
   }
   assert(w.hp===0,'stuck '+JSON.stringify({p,x,z,state,labels}))
  }
  function ascend(){
   assert.equal(frame(),false)
   assert(link.prompt().length>0)
   frame({pressed:true,use:true})
   many(1,{use:true})
   assert.equal(state.phase,'ladder')
   const saved=p.y;many(.56,{})
   assert.equal(p.y,saved)
   w.yaw=.75;w.pitch=-.22
   many(.29,{forward:-1})
   assert(p.y<saved)
   assert.equal(w.yaw,.75);assert.equal(w.pitch,-.22)
   for(let i=0;i<hz*11&&state.phase==='ladder';i++)frame({forward:1})
   assert.equal(state.phase,'deck');assert.equal(p.y,15)
   walk(20+side*4.2,-35)
  }
  function descend(at){
   const stop=point(at,1.84)
   walk(stop.x,stop.z)
   frame({pressed:true,use:true})
   assert.equal(state.phase,'ladder')
   for(let i=0;i<hz*11&&state.phase==='ladder';i++)frame({use:true})
   assert.equal(state.phase,'ground')
   assert.deepEqual(p,point(at,3.08))
   assert(!frame())
  }
  return {state,labels:()=>labels,ascend,descend,frame,many,walk,p,w,won:()=>won,damage:()=>damage,peak:()=>highest}
 }
 const names=new Set()
 for(const lang of ['it','en','fr','es','pl','ru','uk','pt-BR','sw','ja','zh-Hans','ko','ar','he']){
  const sim=make(-1,{lang,touch:true})
  sim.frame({pressed:true,use:true})
  const hud=sim.labels()
  assert(hud.length===3&&hud.every(s=>s.length>0))
  names.add(hud[1])
 }
 assert.equal(names.size,14)
 for(const opts of [{},{touch:true},{mild:true,reduced:true}]){
  const sim=make(-1,opts)
  sim.ascend()
  assert.equal(sim.won(),0)
  sim.walk(19,-35);sim.walk(15.8,-35)
  assert.equal(sim.won(),0)
  sim.walk(24.2,-35)
  assert.equal(sim.won(),1)
  assert.equal(sim.damage(),0)
  sim.walk(15.8,-35);assert.equal(sim.won(),1)
  sim.walk(24.2,-35);assert.equal(sim.won(),1)
  sim.descend(1)
 }
 const reverse=make(1)
 reverse.ascend();reverse.walk(15.8,-35)
 assert.equal(reverse.won(),0)
 reverse.descend(-1)
 const rescue=make(-1)
 rescue.ascend()
 rescue.many(5,{right:1})
 assert(rescue.damage()>0&&rescue.won()===0&&rescue.peak()>.95)
 rescue.walk(24.2,-35)
 assert.equal(rescue.won(),1)
 const dead=make(-1,{hp:10})
 dead.ascend();dead.walk(24.2,-35,false)
 assert.equal(dead.w.hp,0);assert.equal(dead.won(),0)
 console.log('ABOVE · climb, halt, free look, decks, bridge both ways, injury, recovery, death and one award',hz,'Hz')
}
