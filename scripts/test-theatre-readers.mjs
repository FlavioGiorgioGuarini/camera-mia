import assert from 'node:assert/strict'
import * as T from 'three'
import {theatreAudience} from '../src/lib/crossing/theatre-audience.ts'
import {theatreCamera} from '../src/lib/crossing/theatre-camera.ts'
import {viewport} from '../src/lib/crossing/viewport.ts'
import {contacts,firstLost,reverseShot,rewindEnd} from '../src/lib/crossing/theatre-portal.ts'

for(const high of [false,true]){
 const scene=new T.Scene(),audience=theatreAudience(scene,high)
 const row=scene.getObjectByName('I dodici')
 const heads=row.children.filter(m=>m.name.startsWith('IX · Volto '))
 assert.equal(heads.length,6)
 const jackets=scene.getObjectByName('IX · Lettori')
 const shirt=jackets.material
 const shader={...T.ShaderLib.standard,uniforms:{}}
 shirt.onBeforeCompile(shader)
 const opening=shader.uniforms.opening
 const channels=[jackets,...heads]
 for(const m of channels){
  assert.equal(m.material,shirt)
  const {weave,position}=m.geometry.attributes
  assert.equal(weave.count,position.count)
  if(m===jackets)assert(weave.array.every(n=>n<0))
  else{
   assert(weave.array.some(n=>n>0))
   for(let i=0;i<position.count;i++){
    if(position.getZ(i)>.025)assert.equal(weave.getX(i),0)
   }
  }
 }
 let peak=0,batches=0
 const frame=(phase,t,expected)=>{
  audience(phase,t,false,t)
  const jobs=row.children.filter(m=>m.visible&&m.isMesh&&m.count!==0)
  for(const mesh of jobs)if(mesh.isInstancedMesh)assert(mesh.count<=mesh.instanceMatrix.count,'instance buffer overflow')
  peak=Math.max(peak,jobs.reduce((sum,m)=>sum+(m.count??1)*m.geometry.index.count/3,0))
  batches=Math.max(batches,jobs.length)
  assert.equal(jackets.count,expected)
  assert.equal(heads.reduce((sum,m)=>sum+m.count,0),expected)
  assert.equal(heads[1].count,1,'only one speaking patron')
 }
 frame('concert',2,12)
 assert.equal(opening.value,0)
 frame('incident',.5,12)
 assert(opening.value>0&&opening.value<1)
 frame('incident',4,12)
 assert.equal(opening.value,1)
 frame('incident',8,10)
 frame('search',0,10)
 assert.equal(opening.value,1)
 frame('resolve',2,10)
 assert(opening.value>0&&opening.value<1)
 frame('won',0,10)
 assert.equal(opening.value,0)
 assert(batches<=16)
 assert(peak<(high?90000:52000))
 console.log('PASS ·',high?'high':'lite',{batches,peak})

 // Check the actual surface seen by the camera, with Three's stored
 // instance weights. A moving jaw alone cannot guarantee an open mouth.
 const reader=heads[1],face=new T.Mesh(reader.geometry)
 const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,0,-1))
 const colour=new T.Color(),paint=reader.geometry.attributes.color
 function speech(voice,timbre,time=.9){
  audience('incident',time,false,time,voice,undefined,false,false,time,timbre)
  reader.getMorphAt(0,face)
  const [jaw,brows,lids,round]=face.morphTargetInfluences
  assert(Math.abs(jaw-voice)<1e-6&&brows>0)
  const surface=[]
  for(let mm=78;mm<=98;mm+=.5){
   ray.ray.origin.set(0,-mm/1000,.3)
   const [hit]=ray.intersectObject(face)
   assert(hit,'gap at the lip line')
   surface.push(colour.fromBufferAttribute(paint,hit.face.a).getHex())
  }
  const gap=surface.filter(c=>c===0x652c2a||c===0x36191b).length
  const teeth=surface.filter(c=>c===0xd8b598||c===0xaa7d69).length
  return {gap,teeth,lids,round}
 }
 const shut=speech(0,1),open=speech(1,-1)
 assert(shut.gap<5&&shut.teeth===0&&shut.round===0)
 assert(open.gap>12&&open.teeth>=4&&open.round===-1)
 assert(speech(.74,1).round===1)
 assert(speech(0,0,Math.PI/.894-2.42).lids>.8&&open.lids===0)
 assert.deepEqual(speech(1,-1),open)
 const live=reader.instanceMatrix.array.slice()
 audience('incident',.9,false,87,1,undefined,false,false,.9,-1)
 assert.deepEqual(reader.instanceMatrix.array,live)
 reader.getMorphAt(0,face)
 assert.equal(face.morphTargetInfluences[2],open.lids)
 // The setting retains the same contact point through turns, the approach
 // to the gate and the reversed stride, even with a scaled-down torso.
 const pins=scene.getObjectByName('IX · Articolazioni')
 const inverse=new T.Matrix4(),pin=new T.Matrix4(),center=new T.Vector3()
 for(let i=0;i<120;i++){
  audience('incident',i/10,false,10)
  for(let k=0;k<jackets.count;k++){
   jackets.getMatrixAt(k,inverse)
   pins.getMatrixAt(k*6+1,pin)
   center.setFromMatrixPosition(pin.premultiply(inverse.invert()))
   assert(Math.hypot(center.x-.065,center.y-.411,center.z-.119)<1e-5)
  }
 }
 audience('search',0,false,5)
 const frozen=reader.morphTexture.version
 audience('search',500,false,505)
 reader.getMorphAt(0,face)
 assert.equal(face.morphTargetInfluences[0],0)
 assert.equal(reader.morphTexture.version,frozen)
 const still=new T.Scene()
 theatreAudience(still,high,true)('incident',.1,false,0,.75,undefined,false,false,.1,1)
 still.getObjectByName('IX · Volto 1').getMorphAt(0,face)
 assert.deepEqual(face.morphTargetInfluences,[.75,0,0,0])
 console.log('PASS · stalls speech, teeth, blink, seek, freeze and reduced motion')

 // Sample the rendered eye surface in each reader's local head space.
 // A floating eye can survive triangle budgets and front-view snapshots.
 const eyes=row.getObjectByName('IX · Sguardi')
 const lens=new T.Mesh(eyes.geometry),shells=heads.map(m=>new T.Mesh(m.geometry))
 const styles=[1,0,5,4,3,2,4,0,5,4,3,2]
 const local=new T.Matrix4(),seen=new Set()
 let checked=0,minGap=Infinity,maxGap=-Infinity
 for(const [phase,t] of [['incident',.72],['incident',3.3],['incident',5.51],['seat',1.14],['resolve',7.4],['concert',12.22]]){
  audience(phase,t,false,t)
  const next=Array(heads.length).fill(0)
  assert.equal(eyes.count,heads.reduce((sum,m)=>sum+m.count,0))
  for(let i=0;i<eyes.count;i++){
   const k=styles[i]
   heads[k].getMatrixAt(next[k]++,inverse)
   eyes.getMatrixAt(i,local)
   local.premultiply(inverse.invert())
   if(local.elements[5]<.75)continue // blinking
   seen.add(k)
   for(const side of [-1,1])for(let q=-6;q<=6;q++){
    const u=q/8
    ray.ray.origin.set(side*(.033+.0164*u),.00112*u,.2)
    const [eye]=ray.intersectObject(lens)
    assert(eye,'missing eye surface')
    const p=eye.point.applyMatrix4(local)
    ray.ray.origin.set(p.x,p.y,.2)
    const [skin]=ray.intersectObject(shells[k])
    assert(skin,'missing socket')
    const gap=(p.z-skin.point.z)*1000
    assert(gap>=0&&gap<7.3,`face ${k}, ${phase} ${t}, eye ${side}, sample ${q}, gap ${gap} mm`)
    minGap=Math.min(minGap,gap)
    maxGap=Math.max(maxGap,gap)
    checked++
   }
  }
 }
 assert.equal(seen.size,heads.length)
 console.log('PASS · eye sockets in mm',{checked,minGap,maxGap})
}

// A head can be in frame but hidden by another row. Check the first hit
// at each story beat, excluding the brief overlap while the actors turn.
for(const reduced of [false,true]){
 const scene=new T.Scene(),show=theatreAudience(scene,!reduced,reduced)
 const row=scene.getObjectByName('I dodici'),eyes=scene.getObjectByName('IX · Sguardi')
 const paper=scene.getObjectByName('IX · Programmi'),m=new T.Matrix4(),ray=new T.Raycaster()
 let faces=0,leaves=0
 for(const size of [[320,960],[390,844],[874,402],[768,1024],[1440,900]]){
  const camera=viewport().create(...size)
  let previous,cut
  for(const t of [contacts[1],contacts[0],reverseShot,8.6,9,9.43,11.5,rewindEnd,13.94]){
   show('incident',t,false,t)
   scene.updateMatrixWorld(true)
   theatreCamera({camera,reduced},'incident',t)
   camera.updateMatrixWorld()
   const label=[size.join('x'),t,reduced?'still':'moving'].join(' ')
   const shot=t<reverseShot?0:t<rewindEnd?1:2
   if(reduced&&previous)assert.equal(camera.matrixWorld.equals(previous),shot===cut,label)
   previous=camera.matrixWorld.clone()
   cut=shot
   if(shot===2){
    for(let i=2*firstLost;i<2*(firstLost+2);i++){
     paper.getMatrixAt(i,m)
     const p=new T.Vector3().setFromMatrixPosition(m).project(camera)
     assert(Math.abs(p.x)<.95&&Math.abs(p.y)<.9&&Math.abs(p.z)<1,`leaf ${i} ${label} ${p.toArray()}`)
     leaves++
    }
    continue
   }
   const end=shot===1?firstLost:t===contacts[1]?firstLost+2:firstLost+1
   assert(eyes.count>=end,label)
   for(let i=shot===1?0:firstLost;i<end;i++){
    eyes.getMatrixAt(i,m)
    const p=new T.Vector3(0,0,-.093).applyMatrix4(m)
    const screen=p.clone().project(camera)
    assert(Math.abs(screen.x)<.94&&Math.abs(screen.y)<.86&&Math.abs(screen.z)<1,`framing ${i} ${label} ${screen.toArray()}`)
    ray.set(camera.position,p.clone().sub(camera.position).normalize())
    const hit=ray.intersectObject(row,true).find(h=>h.object.visible)
    assert(hit&&hit.point.distanceTo(p)<.29,`occlusion ${i} ${label} ${hit?.object.name}`)
    faces++
   }
  }
 }
 console.log('PASS · threshold framing',{reduced,faces,leaves})
}
