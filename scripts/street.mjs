import './road-water.mjs'
import './entry.mjs'
import './rome-line.mjs'
import './vigil.mjs'
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {Group,PerspectiveCamera,Scene} from 'three'
import {traffic} from '../src/lib/crossing/bari-traffic.ts'
import {relics} from '../src/lib/crossing/rome-relics.ts'
import {descent,duration,landing,cablePoint} from '../src/lib/crossing/rome-sling.ts'

const {roads}=JSON.parse(readFileSync('public/bari/bari.json'))
for(const high of [false,true]){
 const scene=new Scene(),fleet=traffic({scene,camera:new PerspectiveCamera(),high},roads)
 const [panda,panda2,twingo,twingo2]=scene.children
 assert.equal(panda.name,'Panda Classic · 169')
 assert.equal(twingo.name,'Twingo I')
 const wheels=car=>car.children.filter(o=>o.isGroup)
 fleet.tick(1/60,163)
 assert(!scene.children.some(car=>car.visible))
 fleet.tick(1/60,613)
 assert(panda.visible&&twingo.visible)
 const start=panda.position.clone()
 fleet.tick(.04,613)
 assert(panda.position.x<start.x&&panda.position.distanceTo(start)>.4)
 for(let i=0;i<27*60;i++){
  const d=703+i*8.45/60
  fleet.tick(1/60,d)
  if(d<791)assert(!panda2.visible&&!twingo2.visible)
  for(const car of scene.children.filter(car=>car.visible)){
   assert.equal(wheels(car).length,4)
   assert(wheels(car).every(wheel=>Number.isFinite(wheel.rotation.x)&&wheel.rotation.x>0))
   assert(car.position.y===0&&Math.abs(car.rotation.y)<.2)
   for(const other of scene.children)if(other!==car&&other.visible)assert(car.position.distanceTo(other.position)>4)
  }
 }
 assert(scene.children.every(car=>car.visible))
 fleet.dispose()
 assert(scene.children.every(car=>!car.visible))
 const make=relics(high),forms=new Set()
 for(let n=0;n<12;n++){
  const group=new Group()
  make(group,n)
  const pos=group.children[0].geometry.attributes.position.array
  assert(pos.every(Number.isFinite))
  forms.add(createHash('sha256').update(pos).digest('hex'))
 }
 assert.equal(forms.size,12)
}
for(const still of [false,true])for(const aspect of [.46,1,1.8]){
 let previous=0
 for(let i=0;i<=600;i++){
  const r=descent(duration(still)*(i/600),still,aspect)
  assert(r.at>=previous&&r.at<=1&&r.foot.distanceTo(cablePoint(r.s))<1e-6)
  if(still)assert(!r.lean&&!r.pitch&&!r.grip)
  if(i===600)assert(r.done&&r.eye.distanceTo(landing)<1e-6)
  previous=r.at
 }
}
console.log('PASS · Bari traffic, 12 relics, line and landing')
