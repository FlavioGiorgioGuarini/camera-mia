import * as T from 'three'
import assert from 'node:assert/strict'
import {flavioPortrait} from '../src/lib/crossing/theatre-portrait.ts'
import {lipTimbre} from '../src/lib/crossing/performance.ts'

for(const sampleRate of [16000,22050,24000,44100,48000,96000]){
 const seconds=1
 const pcm=new Float32Array(sampleRate*seconds)
 const audio={sampleRate,getChannelData:()=>pcm}
 for(const f of [640,2180]){
  for(let i=0;i<pcm.length/2;i++)pcm[i]=.15*Math.sin(2*Math.PI*f*i/sampleRate)
  const expected=lipTimbre(audio,.35,0,1)
  assert(f<1000?expected>.65:expected<-.65)
  assert.equal(lipTimbre(audio,.5,.5,1),0,'ignore the preceding voice')
  assert.equal(lipTimbre(audio,.35,.1,.35),0,'cue end')
  assert.equal(lipTimbre(audio,.32,.5,.9),0,'before cue')
  assert.equal(lipTimbre(audio,.89,0,1),0,'silence')
  assert.equal(lipTimbre(audio,.35,0,1),expected,'rewind')
 }
}
for(const high of [false,true]){
 const root=new T.Group(),face=new T.Group()
 const pose=flavioPortrait(root,face,high,1.58)
 const mouth=face.getObjectByName('Flavio · labiale'),head=face.getObjectByName('Flavio · lineamenti')
 const eyes=face.getObjectByName('Flavio · sguardo')
 const {opening,focus}=eyes.material.uniforms
 const gaze=(time,open,reduced=false)=>{
  pose(time,.2,open,true,false,reduced)
  assert.equal(eyes.visible,open>.001)
  assert.equal(opening.value,open)
  assert.equal(head.morphTargetInfluences[2],1-open)
  return focus.value.toArray()
 }
 const start=gaze(0,1)
 const shift=gaze(.85,.5)
 assert.notDeepEqual(shift,start)
 assert.deepEqual(gaze(2.6,0,true),start)
 assert.deepEqual(gaze(.85,.5),shift)
 assert.deepEqual(gaze(3.1,1),start)
 for(const mesh of [head,root.getObjectByName('Flavio · collo')]){
  const {uv,position}=mesh.geometry.attributes
  assert.equal(uv.count,position.count)
  assert(uv.normalized)
  let locks=0
  for(let i=0;i<uv.count;i++){
   if(uv.getX(i)<.09)continue
   locks++
   assert(position.getY(i)>-.095)
   assert(Number.isFinite(position.getZ(i)))
  }
  assert(mesh===head?locks>1000:locks===0)
 }
 const v=new T.Vector3(),box=new T.Box3()
 function sample(voice,shape,still=false){
  pose(1.35,voice,.84,false,true,still,shape)
  assert.equal(head.morphTargetInfluences[3],mouth.morphTargetInfluences[3])
  assert.equal(head.morphTargetInfluences[0],voice)
  box.makeEmpty()
  for(let i=0;i<mouth.geometry.attributes.position.count;i++)
   box.expandByPoint(mouth.getVertexPosition(i,v))
  return box.getSize(v).x
 }
 const neutral=sample(1,0)
 assert(sample(1,-1)>neutral*1.12)
 assert(sample(1,1)<neutral*.9)
 assert.equal(sample(1,-1,true),neutral)
 assert.equal(sample(0,1),neutral)
 for(let i=0;i<head.geometry.attributes.position.count;i++){
  const p=head.geometry.attributes.position
  const d=head.geometry.morphAttributes.position[3]
  assert(v.fromBufferAttribute(d,i).length()<.009)
  if(p.getY(i)>-.05||p.getZ(i)<.055)assert.equal(v.lengthSq(),0,'no eye or ear distortion')
 }
}
console.log('PASS · theatre portrait, 6 sample rates, bounded vowels, silent and reduced poses, both meshes')
