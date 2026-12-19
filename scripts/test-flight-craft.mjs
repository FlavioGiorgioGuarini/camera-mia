import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import * as T from 'three'

const hook=registerHooks({resolve(name,context,next){
  return next(name==='./flight-world'?name+'.ts':name,context)
}})
const {aircraft}=await import('../src/lib/crossing/flight-craft.ts').finally(()=>hook.deregister())
const V=(...xyz)=>new T.Vector3(...xyz)
const edge=x=>.9+.47*(x-.33)/1.98
for(const [high,touch] of [[false,false],[true,false],[true,true]]){
  const view={high,touch,reduced:false}
  const {root,jet}=aircraft(new T.Group(),new T.Texture(),view)
  const meshes=root.children.filter(m=>m.isMesh)
  const drives=meshes.filter(m=>m.material.blending===T.AdditiveBlending)
  const halos=root.children.filter(m=>m.isSprite)
  const tabs=['L','R'].map(side=>root.getObjectByName('Elevon '+side))
  const triangles=meshes.reduce((sum,m)=>sum+m.geometry.index.count/3,0)
  assert(triangles<=(high&&!touch?2800:1500))
  assert(meshes.length<=10)
  assert.equal(halos.length,2)
  assert.equal(drives.length,2)
  root.updateMatrixWorld(true)
  for(const sign of [-1,1]){
    const ray=new T.Raycaster(V(sign*1.46,3,.43),V(0,-1,0))
    const [top]=ray.intersectObjects(meshes)
    assert(top.face.normal.y>.99,'upper wing normal points down')
    assert.equal(top.object.material.side,T.FrontSide)
    ray.set(V(sign*1.46,-3,.43),V(0,1,0))
    const [bottom]=ray.intersectObjects(meshes)
    assert(bottom.face.normal.y<-.99,'underside points up')
  }
  let clearance=1
  function pose(pitch,bank,time,boost){
    root.rotation.set(pitch,0,bank)
    jet(time,boost)
    const result=tabs.map((tab,i)=>{
      tab.updateMatrix()
      const side=i?1:-1
      const axis=V(side*1.29,-.058*1.29+.02*(edge(2.18)-edge(.89)),edge(2.18)-edge(.89))
      assert(axis.clone().applyMatrix4(tab.matrix).distanceTo(axis.add(tab.position))<1e-8,'hinge slipped')
      const attr=tab.geometry.attributes.position
      for(let j=0;j<attr.count;j++){
        const pt=V().fromBufferAttribute(attr,j).applyMatrix4(tab.matrix)
        const x=side*pt.x
        const gap=Math.min(x-.87,2.2-x,pt.z-(edge(x)-.29))
        clearance=Math.min(clearance,gap)
        assert(gap>.002,'elevon cuts through wing, gap '+gap)
      }
      const tip=V(0,0,.29)
      return tip.applyQuaternion(tab.quaternion).y
    })
    for(const drive of drives){
      assert(drive.scale.z>.6&&drive.scale.z<1.78)
      assert.equal(drive.position.z,1.36,'nozzle separation')
    }
    return result.concat(drives.map(d=>d.scale.z),halos.map(s=>s.scale.x))
  }
  const [left,right]=pose(0,-.55,0,0)
  assert(left<-.07&&right>.07,'inside wing should lose lift')
  assert(pose(.21,0,0,0).slice(0,2).every(y=>y>.055),'pull up')
  assert(pose(-.21,0,0,0).slice(0,2).every(y=>y<-.055),'push down')
  assert(pose(0,0,0,1)[2]>pose(0,0,0,0)[2]+.65)
  const frozen=pose(.13,-.14,2.1,1)
  for(let i=0;i<60;i++)assert.deepEqual(pose(.13,-.14,2.1,1),frozen,'pause drift')
  for(const fps of [20,30,60,120]){
    for(let i=0;i<fps;i++){
      const time=i/fps
      pose(.27*Math.cos(time*7),.57*Math.sin(time*7),time,1)
    }
    assert.deepEqual(pose(.13,-.14,2.1,1),frozen,'frame history changed response')
  }
  view.reduced=true
  const rest=pose(0,0,0,0)
  assert(rest[0]===0&&rest[1]===0)
  for(let i=0;i<120;i++)assert.deepEqual(pose(.27,-.14,i/60,1),rest)
  view.reduced=false
  assert.deepEqual(pose(.13,-.14,2.1,1),frozen)
  console.log('PASS ·',touch?'touch':high?'high':'lite',{triangles,meshes:meshes.length,clearance})
}
console.log('PASS · mirrored normals, pitch/roll, fixed pivots, 20/30/60/120 Hz, pause, live reduced motion')
