import assert from 'node:assert/strict'
import * as T from 'three'
import {paintShell,theatreHall} from '../src/lib/crossing/theatre-hall.ts'

// Cancelling an opening must not cache a half-painted panel. Only texture
// bytes are reusable, since the renderer disposes GPU textures on exit.
for(const high of [true,false]){
 const w=high?128:64,h=w*4
 const cancelled=paintShell(high)
 assert.equal(cancelled.next().done,false)
 cancelled.return()
 let map,peak=0,steps=0
 const paint=paintShell(high)
 for(;;){
  const before=performance.now(),next=paint.next()
  peak=Math.max(peak,performance.now()-before)
  if(next.done){map=next.value;break}
  steps++
  assert(steps<=h/32)
 }
 assert.equal(steps,h/32)
 assert.equal(map.byteLength,w*h*4)
 assert.equal(paintShell(high).next().value,map)
 const value=(x,y)=>map[(Math.floor(w*(1+x)*.5)+w*Math.floor(h*y))*4+1]
 // Fillets must be visible inside both pillars. The uplight grows softer
 // towards the cornice, with some detail left even at the brightest point.
 for(const side of [-1,1]){
  const at=x=>value(x*side,.55)
  assert(at(.624)>at(.71)+32)
  assert(at(.624)>at(.438)+19)
 }
 assert(value(0,.15)>value(0,.48)+60)
 assert(value(0,.48)>value(0,.74)+22)
 let clipped=0
 for(let k=1;k<map.length;k+=4){
  assert.equal(map[k+2],255)
  if(map[k]===255)clipped++
 }
 assert(clipped<w*h*.002)
 const textures=new Set()
 for(let n=0;n<2;n++){
  const scene=new T.Scene()
  theatreHall(scene,high)(0,.84,1,1)
  const panels=scene.getObjectByName('IX · Sala').children.filter(o=>o.material?.map?.name==='IX · Conchiglia acustica')
  assert.equal(panels.length,1)
  const {count,material}=panels[0]
  assert.equal(count,9)
  assert.equal(material.map.image.data,map)
  assert.equal(material.emissiveMap,material.map)
  textures.add(material.map)
  material.map.dispose()
 }
 assert.equal(textures.size,2)
 console.log('PASS · shell',{high,steps,peakMs:+peak.toFixed(2),clipped,bytes:map.byteLength})
}
