import assert from 'node:assert/strict'
import * as T from 'three'
import {theatrePlayers} from '../src/lib/crossing/theatre-players.ts'
import {noteZ} from '../src/lib/crossing/theatre-instruments.ts'
import {quarter,pianoNote,codaStart} from '../src/lib/crossing/theatre-score.ts'
import {theatreCamera} from '../src/lib/crossing/theatre-camera.ts'
import {viewport} from '../src/lib/crossing/viewport.ts'

const keyMatrix=(keys,note)=>{
 const m=new T.Matrix4()
 keys.getMatrixAt(note-21,m)
 return m
}
const at=(m,x,y=0,z=0)=>new T.Vector3(x,y,z).applyMatrix4(m)
let contact=0,alignment=0,hinge=0,clearance=Infinity,poses=0
for(const high of [false,true])for(const reduced of [false,true]){
 const scene=new T.Scene(),render=theatrePlayers(scene,high,reduced)
 const piano=scene.getObjectByName('Pianoforte · lacca nera')
 const [keys,body,cipher,timer]=piano.children
 assert.equal(piano.children.length,4)
 assert.equal(keys.count,88)
 assert(body.geometry.index.count/3<=(high?3724:1688))
 const {position,normal,color,finish}=body.geometry.attributes
 assert(finish.array instanceof Uint8Array)
 assert.deepEqual(new Set(finish.array),new Set([0,1,2,3]))
 const shader={...T.ShaderLib.standard}
 body.material.onBeforeCompile(shader)
 assert.match(shader.vertexShader,/vGlaze=reflect/)
 assert.match(shader.fragmentShader,/fwidth\(vCase/)
 assert.match(shader.fragmentShader,/house\*irradiance/)
 assert.equal(body.material.map,null)
 let rim=-Infinity,board=-Infinity,lid=0
 for(let i=0;i<position.count;i++){
  const y=position.getY(i)
  if(finish.getX(i)===1&&normal.getY(i)>.99&&y<1)rim=Math.max(rim,y)
  if(finish.getX(i)===3)board=Math.max(board,y)
  if(finish.getX(i)!==2)continue
  assert(normal.getZ(i)>.87&&normal.getY(i)<-.48)
  assert(color.getX(i)>.15&&color.getY(i)>.03)
  lid++
 }
 assert(lid>12&&Number.isFinite(rim)&&board-rim>.007&&board<.996)
 const rest=[]
 for(let midi=21;midi<=108;midi++){
  const m=keyMatrix(keys,midi)
  assert(Math.abs(m.elements[14]-noteZ(midi))<1e-6)
  if(midi>21)assert(noteZ(midi)>noteZ(midi-1))
  rest[midi]=m
 }
 const hands=[]
 scene.traverse(m=>{if(m.name==='Diteggiatura')hands.push(m)})
 const finishShader={...T.ShaderLib.standard,uniforms:{}}
 keys.material.onBeforeCompile(finishShader)
 const shadows=finishShader.uniforms.palmZ.value
 const cuffs=scene.getObjectByName('Polsini'),sleeve=new T.Matrix4()
 const m=new T.Matrix4(),point=new T.Vector3(),tip=new T.Vector3()
 for(let beat=0;beat<25;beat++)for(const fraction of [.08,.32,.55,.72,.83,.951]){
  const t=beat+fraction,version=keys.instanceMatrix.version
  if(beat<20)render(t*quarter,'concert',t*quarter,true)
  else render(0,'resolve',codaStart+(t-20)*quarter,true)
  poses++
  if(fraction===.32)assert.equal(keys.instanceMatrix.version,version)
  const note=pianoNote(t),pressed=keyMatrix(keys,note),inv=pressed.clone().invert()
  const down=beat===19||beat===24?1:1-T.MathUtils.smoothstep(fraction,.38,.72)
  hinge=Math.max(hinge,at(pressed,.5).distanceTo(at(rest[note],.5)))
  assert(Math.abs(at(rest[note],-.5).y-at(pressed,-.5).y-.009*down)<1e-6)
  for(let n=21;n<=108;n++)if(n!==note)assert(keyMatrix(keys,n).equals(rest[n]))
  // Both hands must clear every other white key and stay ahead of the sharps.
  let found=0
  tip.y=Infinity
  for(const hand of hands)for(let i=0;i<hand.count;i++){
   hand.getMatrixAt(i,m)
   if(Math.abs(m.elements[12]-piano.position.x)>.1)continue
   found++
   const side=hands.indexOf(hand)
   assert(Math.abs(shadows.getComponent(side)+piano.position.z-m.elements[14])<1e-6)
   cuffs.getMatrixAt(6+side,sleeve)
   const setback=at(sleeve,0,.506).distanceTo(at(m,0))
   assert(setback>.027&&setback<.033,'shirt must end at the heel of the palm')
   const vertices=hand.geometry.attributes.position
   for(let j=0;j<vertices.count;j++){
    point.fromBufferAttribute(vertices,j).applyMatrix4(m).sub(piano.position)
    assert(point.x<.094||point.y>.777)
    if(Math.abs(point.z-noteZ(note))>.0122)clearance=Math.min(clearance,point.y-.751)
    if(point.y<tip.y)tip.copy(point)
   }
  }
  assert.equal(found,2)
  if(down>0){
   alignment=Math.max(alignment,Math.abs(tip.z-noteZ(note)))
   contact=Math.max(contact,Math.abs(tip.applyMatrix4(inv).y-.5)*.042)
   assert(Math.abs(tip.x)<.5)
  }
 }
 // Both attacks, the release and the change of register. A projected
 // point alone would not detect a cuff hiding a hand or an intervening lid.
 if(!reduced)for(const size of [[320,960],[390,844],[874,402],[768,1024],[1440,900]]){
  const camera=viewport().create(...size)
  for(const time of [12,12.39,12.725,12.75,13.19]){
   render(time,'concert',time,true)
   scene.updateMatrixWorld(true)
   theatreCamera({camera,reduced},'concert',time)
   camera.updateMatrixWorld()
   function visible(target,mesh,id){
    const q=target.clone().project(camera)
    assert(Math.max(Math.abs(q.x),Math.abs(q.y))<.9&&Math.abs(q.z)<1)
    const ray=new T.Raycaster(camera.position,target.sub(camera.position).normalize())
    const hit=ray.intersectObjects([cuffs,...hands,piano],true).find(h=>h.object.visible)
    assert(hit?.object===mesh&&hit.instanceId===id,'obstruction at '+time+' / '+size)
   }
   const note=pianoNote(time/quarter)
   visible(at(keyMatrix(keys,note),-.12,.5).add(piano.position),keys,note-21)
   for(const hand of hands)for(let i=0;i<hand.count;i++){
    hand.getMatrixAt(i,m)
    if(Math.abs(m.elements[12]-piano.position.x)<.1)visible(at(m,0).add(new T.Vector3(.048,-.039,0)),hand,i)
   }
  }
 }
 render(0,'stand',1,true)
 assert(cipher.visible&&!timer.visible)
 const pos=cipher.position.clone()
 render(0,'stand',2,true)
 assert.equal(cipher.position.equals(pos),reduced)
 render(0,'alarm',38,true)
 assert(timer.visible&&!cipher.visible)
 const depth=p=>(p.z+.716)*Math.sin(1.06)-(p.y-.984)*Math.cos(1.06)
 assert(depth(timer.position)>.06&&depth(cipher.position)>.06)
 render(0,'tour',0,false)
 assert(shadows.toArray().every(z=>Math.abs(z)>1),'empty stage keeps hand shadows')
 assert(!timer.visible&&!cipher.visible)
 for(let midi=21;midi<=108;midi++)assert(keyMatrix(keys,midi).equals(rest[midi]))
}
console.log({poses,contactMm:contact*1000,alignmentMm:alignment*1000,pivotMm:hinge*1000,clearanceMm:clearance*1000})
assert(contact<.0003&&alignment<.0005&&hinge<1e-6&&clearance>0)
