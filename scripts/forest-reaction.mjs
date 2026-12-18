import assert from 'node:assert/strict'
import {hunter} from '../src/lib/crossing/forest-hunt.ts'
import {Ground,bodyGap,follow} from '../src/lib/crossing/forest-space.ts'
function setup(fps,pages=5){
 const brain=hunter(),origin={x:0,z:24},ground=new Ground()
 const woods={origin,ground,yaw:0,view:.8,trunks:[],blocked:false,reduced:false,excluded:()=>false}
 const f={dt:1/fps,x:0,z:0,pages,angle:Math.PI,pitch:0,walking:true,running:true,clear:true,woods,road:false,mild:false,atTrail:false,lit:false}
 const next=(options={})=>{
  const sample={...f,...options}
  const distance=Math.hypot(origin.x-sample.x,origin.z-sample.z)
  return brain.step({...sample,distance,contact:distance<2.16+.121*(pages+3)})
 }
 brain.signal(0,0)
 return {brain,origin,woods,ground,f,next}
}
function alcove(fps){
 const {ground,next}=setup(fps,5)
 for(const x of [-.85,.85])ground.rect(x,-1.89,.2,2.4)
 ground.rect(0,-3.05,1.9,.2)
 let warning,shifted=false
 for(let i=0;i<7*fps;i++){
  const t=i/fps
  const p=next({z:warning?-Math.min(2.2,3.8*(t-warning)):0})
  if(p.mode==='distort'&&!warning)warning=t
  if(p.mode==='shift')shifted=true
 }
 assert(warning>4.6)
 return shifted
}
function run(fps,pages,side=1,change={}){
 const scenario=setup(fps,pages)
 const {next,origin,woods,brain}=scenario
 origin.z=11
 Object.assign(woods,change.woods??{})
 const lead=[]
 let locked
 for(let i=0;i<3.96*fps;i++){
  const x=side*(-6+4*i/fps)
  const p=next({x,...change.f})
  if(p.phase!=='surge')continue
  if(p.entry)locked=p.x
  lead.push({lead:side*(p.x-x),aim:p.x,actual:x,speed:p.speed})
  assert.equal(brain.trail().x,x)
  assert(!p.hit)
 }
 return {lead,locked}
}
for(const fps of [20,30,60,120]){
 assert.equal(alcove(fps),false)
 const sim=setup(fps)
 sim.woods.excluded=(x,z)=>Math.abs(x)<1.9
 let warning,visit
 for(let i=0;i<7*fps;i++){
  const r=sim.next({x:warning?.4:0})
  if(r.mode==='distort'&&!warning)warning=r.landing
  if(r.mode==='shift'&&r.changed)visit=r.landing
  if(r.dissolve>0)assert(!r.hit&&!r.speed&&r.phase==='track')
 }
 assert(Math.abs(warning.x)>=1.9)
 assert.deepEqual(warning,visit)
 for(const option of ['mild','reduced','blocked','turn']){
  const s=setup(fps)
  let interrupted=false,returned=false
  for(let i=0;i<6.7*fps;i++){
   const now=i>5.42*fps
   if(now&&option==='blocked')s.woods.blocked=true
   if(now&&option==='reduced')s.woods.reduced=true
   if(now&&option==='turn')s.woods.yaw=Math.PI
   const r=s.next({mild:now&&option==='mild',angle:now&&option==='turn'?0:Math.PI})
   if(!now&&r.mode==='distort')interrupted=true
   if(now&&option!=='turn'&&option!=='blocked')assert.equal(r.distortion,0)
   if(now&&r.dissolve>0)assert(!r.hit&&!r.speed&&r.phase==='track'&&r.mode==='observe')
   if(now&&r.dissolve===0)returned=true
   assert.notEqual(r.mode,'shift')
  }
  assert(interrupted&&returned)
 }
 const advance=[]
 for(let pages=0;pages<=8;pages++){
  const a=run(fps,pages,1),b=run(fps,pages,-1)
  if(pages<4){assert.equal(a.lead.length,0);continue}
  assert(a.lead.length>0)
  if(pages===8){assert(a.lead.every(s=>s.lead===0));continue}
  assert(Math.abs(a.locked+b.locked)<1e-8)
  a.lead.forEach(s=>assert.equal(s.aim,a.locked))
  const n=a.lead[0].lead
  assert(n>.89&&n<2.85&&(!advance.length||n>advance.at(-1)))
  advance.push(n)
  assert(Math.abs(n-1.16-.34*(pages-4))<.002)
  for(const opt of [{woods:{reduced:true}},{f:{mild:true}},{woods:{excluded:()=>true}},{woods:{blocked:true}},{f:{running:false,lit:true}}]){
   const safe=run(fps,pages,1,opt)
   assert(safe.lead.length>0&&safe.lead.every(s=>s.lead===0))
  }
 }
 for(const side of [-1,1]){
  const near=setup(fps,6)
  near.origin.x=side*2;near.origin.z=0
  let hits=0,first
  for(let i=0;i<2*fps;i++){
   const r=near.next({angle:side*1.52,walking:false})
   if(r.hit){hits++;first=i/fps}
  }
  assert.equal(hits,1)
  assert(Math.abs(first-.64)<1/fps+.00001)
 }
 console.log('Safe crossing, alcove cancellation, no invisible attacks, symmetric aim and hits',fps,'Hz. Lead in metres at 4 m/s',advance.map(x=>+x.toFixed(2)))
}

function dodge(fps,sgn,dodge,block=false){
 const sim=setup(fps,7)
 sim.origin.z=9
 const route=follow(sim.ground),h=10
 if(block)sim.ground.rect(sgn*6.9,.05,.22,.21)
 let x=-6,released=false,goal=0,nearest=Infinity
 for(let i=0;i<fps*3.86;i++){
  const t=i/fps
  x+=4*(released&&dodge?-1:1)/fps
  const p=sim.next({x:x*sgn})
  if(p.phase==='surge'&&!released){
   released=true
   goal=p.x
   if(block){assert.equal(p.x,x*sgn);return}
   assert(Math.abs(goal-sgn*(x+2.18))<.002)
  }
  if(!released)continue
  if(p.phase==='surge')assert.equal(p.x,goal)
  const d=Math.hypot(x*sgn-sim.origin.x,sim.origin.z)
  const travel=d>1.08+.121*h+.27?Math.min(Math.max(0,d-bodyGap(h)),p.speed/fps):0
  route.step(sim.origin,h,p.x,p.z,travel,t,p.changed||p.entry)
  const gap=Math.hypot(x*sgn-sim.origin.x,sim.origin.z)
  nearest=Math.min(nearest,gap)
  assert(gap>=bodyGap(h))
  assert(!p.hit)
 }
 assert(released)
 return nearest
}
for(const hz of [20,30,60,120]){
 const normal=dodge(hz,1,false),turned=dodge(hz,1,true)
 console.log('Close passage, sprint and counterstep',hz,normal.toFixed(2),turned.toFixed(2))
 assert(normal<3.37&&turned>3.37)
 assert(Math.abs(dodge(hz,-1,false)-normal)<.001)
 assert(Math.abs(dodge(hz,-1,true)-turned)<.001)
 dodge(hz,-1,false,true)
 dodge(hz,1,false,true)
}
