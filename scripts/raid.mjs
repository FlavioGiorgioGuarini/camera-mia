import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {Raid,core,radius,hz,sample,clearance} from '../src/lib/crossing/raid.ts'
import data from '../src/lib/crossing/raid-patterns.json' with {type:'json'}

assert.equal(data.waves.length,8)
let reference
if(process.env.GODOT_BIN){
 const proc=spawnSync(process.env.GODOT_BIN,['--headless','--script','scripts/godot/raid.gd','--','--samples'],{encoding:'utf8',timeout:12000})
 assert.equal(proc.status,0,proc.stderr)
 reference=JSON.parse(proc.stdout.match(/^CLEARANCE (.*)$/m)[1])
}
let worst=0,n=0
for(const [i,w] of data.waves.entries()){
 assert.equal(w.frames.length,25)
 for(const [k,row] of w.frames.entries()){
  assert.ok(row.length%5===0&&row.length<=15&&row.every(Number.isInteger))
  const s=sample(i,k/24,[])
  for(let j=0;j<9;j++){
   const mm=1000*clearance((j%3-1)*2.65,(Math.floor(j/3)-1)*2.65,s)
   assert.ok(Number.isFinite(mm))
   if(reference){
    worst=Math.max(worst,Math.abs(reference[n]-mm))
    assert.equal(reference[n]>0,mm>0)
   }
   n++
  }
 }
}
if(reference){
 assert.equal(n,reference.length);assert.ok(worst<2)
 console.log('PASS Godot vs browser math',n,'samples, max deviation',worst.toFixed(3),'mm')
}
assert.ok(Math.abs(clearance(0,.27+.94,sample(0,0,[]))+.27+.94)<1e-8)
assert.ok(clearance(1.211,0,sample(0,0,[]))>0)
assert.ok(clearance(1.209,0,sample(0,0,[]))<0)
assert.deepEqual(sample(3,0,[],2,-1).slice(0,4),[2,-1,2,-1])

// Independent continuous route through every wave. No shield, teleport or
// invulnerability. The final two manoeuvres follow rotating corridors.
function drive(sim){
 const u=Math.max(0,Math.min(1,(sim.tick-sim.warn)/sim.fire))
 const turn=u*u*(3-2*u)*Math.PI
 const arc=(angle,r)=>[r*Math.cos(angle),r*Math.sin(angle)]
 return [[2.9,0],[3.3,2.2],[-2.4,0],[0,-2.8],[2.2,-3.3],[-3.1,0],
  arc(turn*.54,2.05),arc(Math.PI/3+turn*.5,2.8)][sim.round]
}
for(const mild of [false,true])for(const fps of [20,30,60,90,120,144]){
 for(const mode of ['idle','reflect','fly']){
  const sim=new Raid(mild)
  for(let i=0;i<fps*40&&!sim.done;i++){
   const [x,z]=mode==='fly'?drive(sim):[0,0]
   const press=mode==='reflect'&&sim.tick>=sim.warn-19&&sim.tick<sim.warn
   sim.advance(1/fps,(x-sim.x)*2,(sim.z-z)*2,press)
   assert.ok(Math.hypot(sim.x,sim.z)<=radius-core+1e-8)
  }
  assert.ok(sim.done)
  assert.equal(sim.hits,mode==='idle'?8:0,[fps,mild,mode,sim.hits].join(' '))
  assert.equal(sim.parries,mode==='reflect'?8:0)
 }
}
const s=new Raid()
s.advance(.001,0,0,true)
s.advance(.01,0,0,false)
assert.ok(s.shield>0)
for(let i=0;i<hz;i++)s.advance(1/hz,0,0,true)
assert.equal(s.shield,0)
assert.ok(s.cooldown>0)
assert.equal(s.hits,0)
console.log('PASS Mars VI · idle, timed deflections and flight, both modes, 20–144 Hz')
