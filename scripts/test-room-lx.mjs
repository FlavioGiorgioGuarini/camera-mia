import assert from 'node:assert/strict'
import * as T from 'three'
import {roomLX} from '../src/lib/room-lx.ts'
import {buildLX} from '../src/lib/keys-lx.ts'
import {lxFaderRest} from '../src/lib/keys-controls.ts'

// Probe the actual detail model, including its nonuniform accidental offsets.
// No canvas, scene renderer, synth or input handler should be needed here.
const detail=buildLX()
detail.tick(0,new Map(),0,0,new Map(),0)
detail.root.updateMatrixWorld(true)
const keys=detail.root.getObjectByName('keys')
const positions=new Map(), matrix=new T.Matrix4()
for(const mesh of keys.children)mesh.userData.notes.forEach((note,i)=>{
  mesh.getMatrixAt(i,matrix)
  positions.set(note,{x:matrix.elements[12],black:matrix.elements[13]>40})
})
assert.equal(positions.size,88)
const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0))
function hit(model,x,z){
  ray.ray.origin.set(x*.001,.18,z*.001)
  return ray.intersectObject(model,true)[0]
}
function close(actual,expected,label){
  assert(Math.abs(actual-expected)<.01,label+' '+actual+' mm, expected '+expected+' mm')
}
const X=u=>(u-750)*1276/1468,Z=v=>(v-573.5)*279/315
for(const lite of [false,true]){
  const room=roomLX(lite)
  const bounds=new T.Box3().setFromObject(room)
  assert.equal(room.name,detail.root.name)
  for(const [axis,d] of [['x',638],['z',139.5]]){
    close(bounds.min[axis]*1000,-d,axis+' min')
    close(bounds.max[axis]*1000,d,axis+' max')
  }
  close(bounds.min.y*1000,0,'feet')
  close(bounds.max.y*1000,88,'knobs')
  let triangles=0,draws=0
  room.traverse(o=>{
    if(!o.isMesh)return
    assert(!o.castShadow && o.material.vertexColors)
    assert(o.geometry.attributes.position.array.every(Number.isFinite))
    assert(o.geometry.attributes.normal.array.every(Number.isFinite))
    draws++
    triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3
  })
  assert.equal(draws,2)
  assert(triangles<9000)
  const height=(x,z)=>hit(room,x,z).point.y*1000
  let sharps=0
  for(let note=21;note<=108;note++){
    const {x,black}=positions.get(note)
    const z=black?10:103
    const ref=hit(keys,x,z)
    assert.equal(ref.object.userData.notes[ref.instanceId],note)
    close(height(x,z),ref.point.y*1000,'note '+note)
    if(!black)continue
    sharps++
    for(const side of [-1,1]){
      const gap=x+side*7.5,edge=x+side*8.9
      assert.equal(hit(keys,gap,10),undefined)
      assert(height(gap,10)<37,'obstructed notch '+note)
      close(height(edge,10),hit(keys,edge,10).point.y*1000,'notch shoulder '+note)
    }
  }
  assert.equal(sharps,36)
  for(const u of [1057,1101,1144,1187])for(const v of [451,494]){
    close(height(X(u),Z(v)),72.15,'pad')
    assert(hit(room,X(u)+15.6,Z(v)).object.material.isMeshBasicMaterial)
  }
  for(const [i,u] of [413,441,470,499,528,557,585,614,643].entries()){
    close(height(X(u),Z(479-44*lxFaderRest[i])),74.34,'fader '+i)
  }
  for(const [i,u] of [870,904,939,974,887,922,957,991].entries()){
    close(height(X(u),Z(i<4?435:467)),87.9,'knob '+i)
  }
  for(const u of [211,258])assert(height(X(u),Z(472))>71,'recessed wheel')
  console.log({lite,draws,triangles,notes:positions.size,notchEdges:sharps*2,pads:8,faders:9,knobs:8,wheels:2})
}
detail.dispose()
