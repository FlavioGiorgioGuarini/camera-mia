import assert from 'node:assert/strict'
import * as T from 'three'
import {theatreHall} from '../src/lib/crossing/theatre-hall.ts'
import {aperture,contacts,gateClock,theatrePortal} from '../src/lib/crossing/theatre-portal.ts'
import {budgetMs,performanceState} from '../src/lib/crossing/theatre-state.ts'

for(const remaining of [0,24000]){
 const game=performanceState({v:1,phase:'lost',remaining})
 game.resume(500)
 game.advance(5500)
 const snapshot=game.snapshot(game.state.pose)
 const restored=performanceState(snapshot)
 const clock=s=>gateClock(s.phase,s.age/1000,s.remaining)
 assert.equal(clock(restored.state),clock(game.state))
 assert.equal(restored.state.age,5000)
 restored.resume(80000)
 restored.advance(80300,true)
 assert.equal(restored.state.phase,'lost')
 assert.equal(restored.state.age,5300)
 restored.retry()
 assert.equal(restored.state.phase,'search')
 assert.equal(restored.state.remaining,budgetMs)
 assert.equal(restored.state.age,0)
}

for(const high of [false,true]){
 const still=new T.Scene()
 theatrePortal(still,high,true)('incident',contacts[0],false,false)
 assert(!still.getObjectByName('IX · Foglia d’oro'))
 const scene=new T.Scene(),render=theatreHall(scene,high)
 const portal=theatrePortal(scene,high,false),iris=scene.getObjectByName('IX · Soglia')
 const flecks=scene.getObjectByName('IX · Foglia d’oro')
 const {age,pull,opening}=flecks.material.uniforms
 assert.equal(age,iris.material.uniforms.age)
 assert.equal(flecks.visible,false)
 assert.equal(flecks.geometry.instanceCount,high?128:56)
 assert.equal(flecks.geometry.attributes.seed.count,flecks.geometry.instanceCount)
 assert(flecks.geometry.attributes.seed.array.every(Number.isFinite))
 for(const lane of [1,0,1]){
  portal('incident',contacts[lane],true,false)
  assert.equal(iris.material.uniforms.strike.value,0)
  assert.equal(pull.value.getComponent(lane),1)
  assert.equal(pull.value.getComponent(1-lane),0)
  assert(flecks.visible)
  assert.equal(opening.value,1)
 }
 portal('lost',5,false,true,gateClock('lost',5,0))
 assert.equal(pull.value.length(),0)
 const hall=scene.getObjectByName('IX · Sala')
 const floor=hall.children.find(o=>o.geometry?.type==='ShapeGeometry'&&o.material.roughness===.47)
 assert.equal(floor.count,1)
 const shader={...T.ShaderLib.standard,uniforms:{}}
 floor.material.onBeforeCompile(shader)
 const source=shader.fragmentShader
 for(const [hook,code] of [['color','float textile='],['roughnessmap','roughnessFactor=mix('],
  ['normal_fragment_maps','nonPerturbedNormal,textile'],['emissivemap','vec3 pool=spill']]){
  const marker='#include <'+hook+(hook.endsWith('maps')?'':'_fragment')+'>'
  assert(source.includes(marker)&&source.indexOf(marker)<source.indexOf(code),hook)
 }
 // No raised plane between shoes and boards, even on the curved apron.
 scene.updateMatrixWorld(true)
 const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0))
 const floorSamples=[-.967,-.897,-.455,0,.455,.897,.967]
 let samples=0
 for(const x of floorSamples)for(let z=-9;z<=11;z+=.25){
  ray.ray.origin.set(x,.22,z)
  const [hit]=ray.intersectObject(floor,false)
  assert(hit&&Math.abs(hit.point.y)<1e-6,'runner support')
  samples++
 }
 // Closing and seeking must change both the portal and its contact glow.
 const u=shader.uniforms.thresholdLight
 for(const phase of ['incident','montage','search','resolve','won']){
  for(let i=0;i<31;i++){
   const t=i/7,clock=gateClock(phase,t,budgetMs-2100)
   render(t,0,aperture(phase,t),clock)
   portal(phase,t,false,false,clock)
   assert.equal(flecks.visible,aperture(phase,t)>.24)
   if(iris.visible){
    assert.equal(u.value.x,iris.scale.y)
    assert.equal(u.value.y,iris.material.uniforms.age.value)
   }else assert.equal(u.value.x,0)
  }
 }
 console.log('PASS · theatre runner',high,samples,'supports, 155 lighting poses, one surface')
}
