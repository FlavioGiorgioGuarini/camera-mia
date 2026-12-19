import assert from 'node:assert/strict'
import * as T from 'three'
import {theatrePlayers} from '../src/lib/crossing/theatre-players.ts'
import {pit,tripod,kettleFeet,pianoFeet} from '../src/lib/crossing/theatre-instruments.ts'

const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),origin=new T.Vector3()
const p=new T.Vector3(),m=new T.Matrix4()
for(const high of [false,true])for(const reduced of [false,true]){
 const scene=new T.Scene(),render=theatrePlayers(scene,high,reduced)
 render(5.93,'concert',5.93,true)
 scene.updateMatrixWorld(true)
 const stage=scene.getObjectByName('Orchestra · D A E F'),get=name=>stage.getObjectByName(name)
 const decks=stage.children.filter(o=>o.isMesh&&!o.isInstancedMesh)
 assert.equal(decks.length,2)
 // The hall supplies the flat stage. Trace the actual steps and podium.
 function gap(point){
  ray.set(origin.copy(point).addScaledVector(down,-1),down)
  return point.y-(ray.intersectObjects(decks,false)[0]?.point.y??pit)
 }
 const shade=get('Ombra di contatto'),occupied=shade.count
 const shoes=get('Interpreti').children.filter(o=>o.name==='Pantaloni e scarpe')
 const shoeCount=shoes.reduce((n,o)=>n+o.count,0)
 // Advancing the tread must leave the preceding row free of the fascia.
 for(const mesh of [get('Sedie'),...shoes]){
  const pos=mesh.geometry.attributes.position
  for(let i=0;i<mesh.count;i++){
   mesh.getMatrixAt(i,m)
   for(let j=0;j<pos.count;j++)if(pos.getY(j)<.002){
    assert(Math.abs(gap(p.fromBufferAttribute(pos,j).applyMatrix4(m)))<.0011)
   }
  }
 }
 let worst=0,feet=0
 const contacts=[]
 for(const [name,anchors] of [['Leggii',tripod],['Timpani',kettleFeet]]){
  const mesh=get(name),pos=mesh.geometry.attributes.position
  assert.equal(mesh.count,name==='Leggii'?23:4)
  for(let i=0;i<mesh.count;i++)for(const [x,z] of anchors){
   mesh.getMatrixAt(i,m)
   const centre=new T.Vector3(x,0,z).applyMatrix4(m)
   contacts.push(centre)
   let points=0
   for(let j=0;j<pos.count;j++){
    p.fromBufferAttribute(pos,j)
    if(p.y>.03||Math.hypot(p.x-x,p.z-z)>.025)continue
    worst=Math.max(worst,Math.abs(gap(p.applyMatrix4(m))))
    points++
   }
   assert(points>=6)
   feet++
  }
 }
 assert.equal(feet,85)
 assert(worst<.00001,'tilted sole or unsupported brace')
 const pins=get('Puntali')
 for(let i=0;i<pins.count;i++){
  pins.getMatrixAt(i,m)
  contacts.push(new T.Vector3(0,-.5,0).applyMatrix4(m))
 }
 const piano=get('Pianoforte · lacca nera')
 for(const [x,z] of pianoFeet)contacts.push(new T.Vector3(x,0,z).applyMatrix4(piano.matrixWorld))
 assert.equal(contacts.length,100)
 const centres=[]
 for(let i=0;i<occupied;i++){
  shade.getMatrixAt(i,m)
  centres.push(new T.Vector3().setFromMatrixPosition(m))
  // The soft perimeter must not float above a lower tread.
  for(let j=0;j<16;j++){
   const a=j*Math.PI/8
   assert(gap(p.set(.49*Math.cos(a),0,.49*Math.sin(a)).applyMatrix4(m))<.011)
  }
 }
 render(0,'tour',0,false)
 assert.equal(occupied-shade.count,shoeCount+9)
 for(const point of contacts){
  assert(Math.abs(gap(point))<.00001)
  assert(centres.slice(0,shade.count).some(c=>c.distanceTo(point)<.006))
 }
 render(5.93,'concert',5.93,true)
 assert.equal(shade.count,occupied)
 const meshes=stage.children.filter(o=>o.isMesh)
 assert.equal(meshes.length,16)
 assert(meshes.reduce((sum,o)=>sum+o.count*o.geometry.index.count/3,0)<=(high?81408:53364))
 if(!reduced)console.log({high,feet,contacts:contacts.length,occupied,worstMm:worst*1000})
}
console.log('PASS · orchestra feet, riser edges, contact shadows and empty-house tours')
