import {strict as assert} from 'node:assert'
import * as T from 'three'
import {theatrePlayers} from '../src/lib/crossing/theatre-players.ts'

const matrices=mesh=>Array.from({length:mesh.count},(_,i)=>{
 const m=new T.Matrix4()
 mesh.getMatrixAt(i,m)
 return m
})
const point=(m,...xyz)=>new T.Vector3(...xyz).applyMatrix4(m)
for(const high of [false,true])for(const reduced of [false,true]){
 const scene=new T.Scene(),render=theatrePlayers(scene,high,reduced)
 const get=name=>scene.getObjectByName(name)
 const pins=get('Puntali')
 render(4.17,'concert',4.17,true)
 const live=matrices(pins),before=matrices(get('Archetti'))
 assert.equal(live.length,12)
 render(0,'tour',0,false)
 const racks=matrices(pins)
 const instruments=[...matrices(get('Archi · tavola armonica')),...matrices(get('Archi'))]
 const bows=matrices(get('Archetti'))
 assert.equal(racks.length,live.length*8)
 const picked=new Set(),hanging=new Set()
 let worst=0
 for(const [i,pin] of live.entries()){
  const [base,post,arm,pad,stem,peg,stop]=racks.slice(live.length+7*i)
  const foot=point(pin,0,-.5,0),tip=point(pin,0,.5,0)
  assert(foot.distanceTo(point(base,0,-.5,0))<1e-5)
  assert(Math.abs(foot.y-point(post,0,-.5,0).y)<1e-5)
  assert(point(post,0,.5,0).distanceTo(point(pad))<1e-5)
  assert(point(arm,0,.5,0).distanceTo(point(stem,0,-.5,0))<1e-5)
  const body=instruments.find(m=>point(m,0,-.37,0).distanceTo(tip)<.009)
  assert(body,'no instrument seated on this endpin')
  picked.add(body)
  const cradle=point(body,0,0,-.065)
  const gap=Math.abs(cradle.distanceTo(point(pad))-.015)
  assert(gap<.00001)
  worst=Math.max(worst,gap)
  // The brass peg fits between the ribbon and the stick. Its retaining
  // cap is beyond the frog, which rests 4 mm above the peg centre.
  const pegAxis=point(peg,0,-.26,0)
  const bow=bows.find(m=>point(m,.048,0,.0068).distanceTo(pegAxis)<.0002)
  assert(bow,'bow must be hung on the rack')
  assert(point(bow,.69,0,0).y>foot.y+.09)
  assert(point(stop).distanceTo(point(bow,.048,0,.0068))>.01)
  hanging.add(bow)
 }
 assert.equal(picked.size,12)
 assert.equal(hanging.size,12)
 render(4.17,'concert',4.17,true)
 assert.deepEqual(matrices(pins),live)
 assert.deepEqual(matrices(get('Archetti')),before)
 console.log('PASS · low strings, floor, cradle, bow hooks and return',{high,reduced,mm:worst*1000})
}
