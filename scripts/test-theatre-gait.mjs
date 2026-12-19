import assert from 'node:assert/strict'
import {aisleLeg,aisleWave} from '../src/lib/crossing/theatre-gait.ts'
import * as T from 'three'
import {theatreAudience} from '../src/lib/crossing/theatre-audience.ts'

let contacts=0,poses=0
for(const fps of [30,60,120])for(const speed of [2.27,2.67])for(const s of [-1,1]){
 const leg=aisleLeg()
 let previous
 for(let i=0;i<fps*3;i++){
  const d=i*speed/fps,hip=.889+.047*aisleWave(d)**2
  const p=leg(d,s,1,1,hip)
  assert(Math.abs(Math.hypot(p.kneeZ,hip-p.kneeY)-.451)<1e-6)
  assert(Math.abs(Math.hypot(p.kneeZ-p.ankleZ,p.kneeY-p.ankleY)-.451)<1e-6)
  assert(p.ankleY-.074-.21*Math.max(0,Math.sin(p.pitch))>=-1e-8)
  const contact=p.lift===0
  if(contact&&previous!==undefined){
   assert(Math.abs(previous-(d+p.ankleZ))<1e-6)
   contacts++
  }
  previous=contact?d+p.ankleZ:undefined
  poses++
 }
}
assert(contacts>600)
for(const reduced of [false,true]){
 const scene=new T.Scene(),audience=theatreAudience(scene,false,reduced)
 const shoes=scene.getObjectByName('IX · Scarpe'),shadows=scene.getObjectByName('IX · Appoggi')
 for(const [t,n] of [[3,24],[4.3,24],[9,20],[12,20]]){
  audience('incident',t,false,t)
  assert.equal(shoes.count,n)
  assert(shadows.count<=n)
  const pose=shoes.instanceMatrix.array.slice(0,n*16)
  audience('incident',.1,false,.1)
  audience('incident',t,false,t)
  assert.deepEqual(shoes.instanceMatrix.array.slice(0,n*16),pose)
 }
}
console.log('PASS ·',poses,'leg poses,',contacts,'grounded foot pairs at 30/60/120 Hz, replay and two empty seats')
