import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {buildBari,theatreFront,theatreDoors} from '../src/lib/crossing/bari-map.ts'
import {floor} from '../src/lib/crossing/theatre-map.ts'

const city=JSON.parse(readFileSync(process.argv[2]??new URL('../public/bari/bari.json',import.meta.url)))
const glassName='Teatro Petruzzelli · Serramenti'
const openings=[]
for(const side of [-1,1])for(const x of [12.83,17.28]){
 openings.push([side*x,.57,-.816,1.115,4.765],[side*x,8.52,-1.15,.895,12.815])
}
for(const x of [-4.86,0,4.86]){
 openings.push([x,3.01,.54,1.41,4.701],[x,8.46,.206,1.27,14.914])
}
function budget(group){
 let draws=0,tri=0
 group.traverse(o=>{
  if(!o.geometry)return
  draws++
  tri+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.count??1)
 })
 return {draws,tri}
}
const close=(a,b)=>Math.abs(a-b)<.0001
function survey(group,day){
 group.updateMatrixWorld(true)
 const glass=group.getObjectByName(glassName)
 const house=group.children.filter(o=>o.name.startsWith('Teatro Petruzzelli'))
 const shader={...T.ShaderLib.standard,uniforms:{}}
 glass.material.onBeforeCompile(shader)
 if(day)assert.equal(shader.uniforms.uFoyerDay,day)
 else assert.equal(shader.uniforms.uFoyerDay.value,1)
 assert(shader.fragmentShader.includes('totalEmissiveRadiance+=(reflection+glow)'))
 assert(!glass.material.transparent&&glass.material.depthWrite)
 const geo=glass.geometry
 const bytes=Object.values(geo.attributes).reduce((n,a)=>n+a.array.byteLength,geo.index.array.byteLength)
 assert(bytes<36000)
 const ray=new T.Raycaster(),base=glass.matrixWorld
 const normal=new T.Vector3(0,0,-1).transformDirection(base)
 function hit(x,y,objects=house){
  ray.set(new T.Vector3(x,y,3).applyMatrix4(base),normal)
  return ray.intersectObjects(objects,false)[0]
 }
 let bars=0,bead=Infinity,handles=0
 for(const [x,sill,z,r,spring] of openings){
  const y=sill+.313*(spring-sill)
  // Look between the bars and above the spring. From the street the
  // reveal must be proud of both panes even on the rotated city model.
  for(const height of [y,spring+r*.52]){
   const h=hit(x+.588,height)
   assert.equal(h?.object?.name,glassName,'blocked pane at '+[x,height])
   assert(close(3-h.distance,z),'uneven pane at '+[x,height])
  }
  // The fluted shafts overlap the outer bead at the three balcony windows.
  for(const sign of [-1,1]){
   const h=hit(x+sign*(r-.012),y,[glass])
   assert.equal(h?.object?.name,glassName)
   bead=Math.min(bead,3-h.distance-z)
  }
  const rail=hit(x+.32,spring)
  assert.equal(rail.object.name,'Teatro Petruzzelli box metal')
  assert(3-rail.distance-z>.11)
  bars++
 }
 assert(bead>.08&&bars===14)
 for(const x of (day?[-4.86,4.86]:[-4.86,0,4.86])){
  for(const sign of [-1,1]){
   const leaf=hit(x+.704*sign,.88)
   assert.equal(leaf.object.name,glassName)
   const handle=hit(x+.091*sign,1.41)
   assert.equal(handle.object.name,'Teatro Petruzzelli box metal')
   assert(leaf.distance-handle.distance>.09)
   handles++
  }
 }
 return {bars,beadMm:Math.round(bead*1000),handles,bytes}
}
for(const high of [false,true]){
 const cityScene=new T.Group(),street=new T.Group(),doors=new T.Group(),day={value:0}
 buildBari(cityScene,city,high,undefined,true)
 theatreFront(street,high,day)
 const swing=theatreDoors(doors,high)
 const viii=survey(cityScene),ix=survey(street,day)
 day.value=1
 assert.deepEqual(survey(street,day),ix)
 const ray=new T.Raycaster()
 ray.far=3.55
 // Check the pulls on both faces throughout the actual 1.54 radian swing.
 let clearance=Infinity,pulls=0
 for(let i=0;i<=36;i++){
  swing(i/36)
  doors.updateMatrixWorld(true)
  for(const leaf of doors.children){
   const size=new T.Box3().setFromObject(leaf)
   const side=Math.sign(leaf.position.x)
   assert(close(leaf.rotation.y,-side*i/36*1.54))
   for(const face of [-1,1]){
    const fittings=leaf.children.find(o=>o.material.metalness>.3)
    const direction=new T.Vector3(0,0,-face).transformDirection(leaf.matrixWorld)
    ray.set(leaf.localToWorld(new T.Vector3(-side*1.333,1.41,.3*face)),direction)
    const hits=ray.intersectObject(fittings,false)
    assert(close(hits[0].distance,.1385),'pull left the latch stile')
    assert(hits.some(h=>close(h.distance,.207)),'missing escutcheon')
    pulls++
   }
   if(i===36)clearance=Math.min(clearance,Math.abs(size.min.x),Math.abs(size.max.x))
   assert(size.min.y>0&&size.max.y<2.8)
  }
 }
 assert(clearance>1.17&&pulls===148)
 let probes=0
 for(let i=-6;i<=6;i++){
  const x=i*1.06/6
  assert.equal(floor(x,31.42,0),0)
  for(const y of [.39,.87,1.41,2.1,2.78]){
   ray.set(new T.Vector3(x,y,33.2),new T.Vector3(0,0,-1))
   assert(!ray.intersectObjects([street,doors],true).length,'obstructed at '+[x,y])
   probes++
  }
 }
 const front=budget(street),leaves=budget(doors),cityBudget=budget(cityScene)
 assert.equal(front.draws+leaves.draws,19)
 assert(front.tri+leaves.tri<=(high?33472:11048))
 assert.equal(cityBudget.draws,high?161:150)
 assert(cityBudget.tri<=(high?384164:212718))
 console.log({high,viii,ix,clearance,probes,pulls,front,leaves,cityBudget})
}
