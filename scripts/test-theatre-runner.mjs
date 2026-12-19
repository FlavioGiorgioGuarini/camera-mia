import assert from 'node:assert/strict'
import * as T from 'three'
import {theatreHall} from '../src/lib/crossing/theatre-hall.ts'
import {aperture,gateClock,theatrePortal} from '../src/lib/crossing/theatre-portal.ts'
import {budgetMs} from '../src/lib/crossing/theatre-state.ts'

for(const high of [false,true]){
 const scene=new T.Scene(),render=theatreHall(scene,high)
 const portal=theatrePortal(scene,high,false),iris=scene.getObjectByName('IX · Soglia')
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
   if(iris.visible){
    assert.equal(u.value.x,iris.scale.y)
    assert.equal(u.value.y,iris.material.uniforms.age.value)
   }else assert.equal(u.value.x,0)
  }
 }
 console.log('PASS · theatre runner',high,samples,'supports, 155 lighting poses, one surface')
}
