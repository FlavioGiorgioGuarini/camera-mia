import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import * as T from 'three'
import {encounter,reveal} from '../src/lib/abyss-round.ts'
import {metamorphosis} from '../src/lib/abyss-morph.ts'

for(const fps of [18,30,60,120]){
 const dt=1/fps
 for(const skip of [false,true]){
  const game=encounter(),late=[]
  if(skip)game.skip()
  const start=skip?0:reveal
  let roars=0
  for(let i=1;i<=fps*(start+33);i++){
   const cue=game.step(dt)
   if(cue==='roar')roars++
   if(cue==='bite'){
    const lag=i*dt-(start+6.38+8.75*late.length)
    assert(lag>=-1e-8&&lag<=dt+1e-8,'bite timing drift '+lag+' @ '+fps)
    late.push(lag)
   }
  }
  assert.equal(roars,4)
  assert.equal(game.status(),'loss')
  assert.equal(late.length,4)
  if(!skip)console.log('PASS ·',fps,'Hz · bite lag (ms)',late.map(x=>+(1000*x).toFixed(2)))
 }
 // Carry the actual fraction of the intro frame even when health
 // changes later and the attack clock accelerates.
 const mixed=encounter()
 mixed.step(reveal-.013)
 mixed.step(.037)
 assert(Math.abs(mixed.data.phase-.024)<1e-8)
 for(let i=0;i<8;i++)assert(mixed.strike(true))
 for(let i=0;i<fps*19;i++)mixed.step(dt)
 assert(Math.abs(mixed.data.phase-(.024+19*1.25)%8.75)<1e-8)
}

// Compare the angular velocities either side of the reveal, roar and
// alternating passes. The skeleton loop alone cannot detect root snaps.
const h=1e-5
let worst=0
for(const reduced of [false,true])for(const blows of [0,4,8]){
 for(const seam of [0,4.2,8.75,12.95]){
  if(!seam&&blows)continue
  const game=encounter(reduced)
  if(seam)game.skip()
  for(let i=0;i<blows;i++)assert(game.strike(true))
  let time=(seam?seam/(1+blows/32):reveal)-h
  while(time>1){game.step(1);time--}
  game.step(time)
  const prev=game.boss.yaw
  game.step(h)
  const mid=game.boss.yaw
  game.step(h)
  const jump=Math.abs(game.boss.yaw-2*mid+prev)/h
  assert(jump<.0001,'yaw jump '+jump+' at phase '+seam)
  worst=Math.max(worst,jump)
 }
}
for(const side of [-1,1]){
 const game=encounter(),still=encounter(true)
 const step=dt=>{
  const cue=game.step(dt)
  assert.equal(still.step(dt),cue)
  assert.deepEqual(still.data,game.data)
  assert.deepEqual({...game.boss,yaw:still.boss.yaw},still.boss)
  return cue
 }
 game.skip();still.skip()
 step(3.83)
 for(const g of [game,still])assert(g.dodge(side))
 assert.equal(step(.37),'roar')
 const locked=game.data.player
 assert(side*locked>4)
 step(.625)
 const {boss}=game
 const sight=()=>boss.x-boss.z*Math.tan(boss.yaw)
 assert(Math.abs(sight()-locked)<1e-8)
 assert.equal(still.boss.yaw,0)
 for(const g of [game,still])assert(g.dodge(-side))
 step(.125)
 assert(Math.abs(game.data.player-locked)>2.35)
 assert(Math.abs(sight()-locked)<1e-8)
 step(.5)
 assert.equal(boss.yaw,0)
 assert.equal(step(.94),'clear')
 for(const g of [game,still]){
  for(let i=0;i<13;i++)assert(g.strike(true))
  assert.equal(g.status(),'win')
 }
}
console.log('PASS · boss turn, fixed aim, reduced, win · max yaw speed jump',worst.toFixed(6),'rad/s')

const hook=registerHooks({resolve(name,context,next){
 return next(['./base','./crossing/scene-fetch','./crossing/scene-glb'].includes(name)?name+'.ts':name,context)
}})
const {loadReaper}=await import('../src/lib/abyss-reaper.ts').finally(()=>hook.deregister())
// Real mesh, skin weights and clip. Only image decoding is stubbed.
const source=readFileSync('public/abyss/reaper.glb')
const fetchBlob=globalThis.fetch
globalThis.self=globalThis
globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}})
globalThis.fetch=async url=>{
 if(String(url.url??url).startsWith('blob:'))return fetchBlob(url)
 assert(String(url).endsWith('/abyss/reaper.glb'))
 return new Response(source)
}
const v=()=>new T.Vector3(),tips=['fingLeft_midMid_end','fingRight_midMid_end']
const jaws=['LT_mandable1_end','RT_mandable1_end']
const tail='tail_rightNail_end'
for(const reduced of [false,true]){
 const controller=new AbortController()
 const {root,tick,dispose}=await loadReaper(controller.signal,reduced)
 const skin=root.getObjectByName('Reaper_Leviathan_geo'),anchor=root.getObjectByName('ReaperAnchor')
 const bone=name=>skin.skeleton.getBoneByName(name).getWorldPosition(v())
 const span=pair=>bone(pair[0]).distanceTo(bone(pair[1]))
 function pose(t,chase=0,open=0,phase=0,over=0){
  tick(t,chase,open,phase,over)
  root.updateMatrixWorld(true)
  const tip=skin.getVertexPosition(anchor.userData.nose,v()).applyMatrix4(skin.matrixWorld)
  assert(tip.distanceTo(root.position)<1e-6,'animated rostrum moved off its collision path')
  return bone(tail)
 }
 let previous,peak=0,seam=0
 for(let i=0;i<=120*20;i++){
  const p=pose(i/120)
  if(previous)peak=Math.max(peak,p.distanceTo(previous)*120)
  previous=p
 }
 for(let i=1;i<=3;i++){
  const t=i*6.25/(reduced?.48:1)
  seam=Math.max(seam,pose(t-.00001).distanceTo(pose(t)))
 }
 assert(seam<.00015,'clip loop jumps at its missing first frame')
 assert(peak<(reduced?4:9),'implausible peak speed in idle swim')
 pose(14)
 const cruise=span(tips),rest=span(jaws)
 const attack=pose(14,1,1,6)
 const charge=span(tips),gape=span(jaws)
 assert(charge<cruise*(reduced?.97:.72))
 assert(gape>rest+1.6,'visible jaw warning must survive reduced motion')
 for(let i=0;i<20;i++)assert(pose(14,1,1,6).distanceTo(attack)<1e-7,'paused pose drift')
 pose(40)
 assert(pose(14,1,1,6).distanceTo(attack)<1e-6,'seek changed the pose')
 assert(pose(16.75,0,0,8.75).distanceTo(pose(16.75,0,0,0))<1e-7,'tail snaps at pass seam')
 root.position.set(-2,1.3,-4);root.rotation.set(.16,.67,.32,'YXZ')
 const settled=pose(17,1,1,6,3)
 assert(settled.distanceTo(pose(48,1,1,6,34))<1e-6,'body still propelling after defeat')
 assert(skin.material.emissiveIntensity<.4)
 pose(14,1,1,6)
 assert(skin.material.emissiveIntensity>8,'animation did not wake up on rewind')
 assert(settled.distanceTo(pose(17,1,1,6,3))<1e-6)
 tick(0,0,0)
 const original=new Set()
 root.traverse(o=>original.add(o))
 const rig=metamorphosis(root,reduced,reduced,controller.signal)
 const geometries=new Map(),parts=[]
 for(let stage=0;stage<3;stage++){
  for(const time of [0,.5,1.3,2.4,4.2,6.1]){
   const amount=Math.min(1,time/3.65),danger=time>4?1:0
   rig.pose(stage,time,amount,danger)
   tick(time,danger,danger);root.updateMatrixWorld(true)
   let count=0,area=0
   root.traverseVisible(o=>{
    if(original.has(o)||!o.isMesh)return
    count++
    const g=o.geometry
    if(!geometries.has(g)){
     geometries.set(g,0)
     g.addEventListener('dispose',()=>geometries.set(g,geometries.get(g)+1))
     for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite))
    }
    if(o.morphTargetInfluences)assert(o.morphTargetInfluences.every(x=>x>=0&&x<=1))
    area+=Math.abs(o.matrixWorld.determinant())
    assert(o.getWorldPosition(v()).length()<14,'detached from jaw')
   })
   if(time===4.2){parts.push(count);assert(area>1)}
  }
 }
 assert.deepEqual(parts,[4,6,38])
 assert.equal(geometries.size,6)
 let releases=0
 skin.geometry.addEventListener('dispose',()=>releases++)
 controller.abort();dispose()
 assert.equal(releases,1)
 for(const count of geometries.values())assert.equal(count,1)
 root.traverse(o=>assert(original.has(o),'socket still attached'))
 console.log('PASS · shell, morph fins, jaw chains and exactly-once disposal',parts)
 console.log('PASS · swim',{reduced,peak,seam,cruise,charge,rest,gape})
}
globalThis.fetch=fetchBlob
