import {strict as assert} from 'node:assert'
import {Box3,Group,Raycaster,Vector3} from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {nearfields} from '../src/lib/nearfield.ts'
import {inspection} from '../src/lib/inspection.ts'
import {drawCut,segments} from '../src/lib/foil.ts'

const previous=globalThis.document
globalThis.document={createElement(type){
 assert.equal(type,'canvas')
 return {setAttribute(){},getContext:()=>({fillText(){},fillRect(){},strokeRect(){},drawImage(){}})}
}}

function suspension(cabinet){
 const cone=cabinet.getObjectByName('diaphragm').geometry
 const roll=cabinet.getObjectByName('surround').geometry
 const {position,normal}=roll.attributes,flex=roll.morphAttributes.position[0]
 const bent=roll.morphAttributes.normal[0]
 const a=cone.parameters.points.length,b=roll.parameters.points.length
 let turn=0
 for(let i=0;i<position.count;i++){
  const rest=new Vector3().fromBufferAttribute(position,i)
  const peak=new Vector3().fromBufferAttribute(flex,i)
  const n=new Vector3().fromBufferAttribute(normal,i),m=new Vector3().fromBufferAttribute(bent,i)
  assert(Math.abs(n.length()-1)<1e-6&&Math.abs(m.length()-1)<1e-6)
  turn=Math.max(turn,n.angleTo(m))
  if(i%b===0)assert(rest.equals(peak),'fixed outer edge')
  if(i%b===b-1){
   const rim=new Vector3().fromBufferAttribute(cone.attributes.position,Math.floor(i/b)*a)
   assert(rest.equals(rim),'bond at rest')
   rim.z+=.0036
   assert(peak.distanceTo(rim)<1e-7,'bond at peak')
  }
 }
 assert(turn>.2&&turn<.5,'rubber normals track the excursion')
}

// Check the same material groups as studio.ts, without a WebGL context.
function geometryBudget(cabinets,moving,lite){
 let triangles=0,batches=0
 for(const cabinet of cabinets){
  const sets=new Map()
  for(const part of cabinet.children){
   const g=part.geometry
   triangles+=(g.index?.count??g.attributes.position.count)/3
   if(moving.includes(part)){batches++;continue}
   if(!sets.has(part.material))sets.set(part.material,[])
   sets.get(part.material).push(g.index?g.toNonIndexed():g)
  }
  batches+=sets.size
  for(const group of sets.values())if(group.length>1)assert(mergeGeometries(group))
 }
 assert(triangles<=(lite?13000:21000)&&batches<=24)
 console.log(lite?'lite':'full',{triangles,batches})
}

function audition(pair,cabinets,cones,update){
 pair.userData.id='adam'
 let stage
 const renderer={domElement:{width:800,height:600},getPixelRatio:()=>1,getViewport(){},
  setViewport(){},setScissor(){},setScissorTest(){},render(scene){stage=scene}}
 const view=inspection(renderer,pair,'Monitors',false)
 for(const fps of [20,60,120])for(const channel of [0,1]){
  const off=1-channel,levels=[1,1]
  update(.25,levels,false)
  view.draw(.25,null)
  for(let n=1;n<=fps/20;n++){
   levels[off]=Math.exp(-n/fps/.125) // readStereo peak decay
   update(1/fps,levels,false,channel?'right':'left')
   view.draw(1/fps,null)
  }
  assert(Math.abs(cones[off].position.z-.0036*Math.exp(-.05/.009))<1e-9)
  assert(cones[channel].position.z>.00359)
  for(const [i,box] of cabinets.entries()){
   const copy=stage.getObjectByName(box.name)
   assert.equal(copy.getObjectByName('diaphragm').position.z,cones[i].position.z)
   const roll=copy.getObjectByName('surround')
   assert.equal(roll.geometry,box.getObjectByName('surround').geometry)
   assert.equal(roll.morphTargetInfluences[0],cones[i].position.z/.0036)
  }
  update(.016,levels,true)
  view.draw(.016,null)
  for(const box of cabinets)assert.equal(stage.getObjectByName(box.name).getObjectByName('surround').morphTargetInfluences[0],0)
 }
}
try{
 for(const lite of [true,false]){
  const pair=new Group()
  const {cabinets,cones,update,moving}=nearfields(pair,lite)
  assert.equal(cabinets.length,2)
  geometryBudget(cabinets,moving,lite)
  for(const cabinet of cabinets){
   cabinet.rotation.y=0
   const bounds=new Box3().setFromObject(cabinet,true)
   const size=bounds.getSize(new Vector3())
   assert(Math.abs(size.x-.2)<.0001&&Math.abs(size.y-.337)<.0001&&Math.abs(size.z-.28)<.001)
   assert(Math.abs(.3575+bounds.min.y-.189)<.0001)
   const front=(x,y)=>new Raycaster(new Vector3(cabinet.position.x+x,y,.31),new Vector3(0,0,-1)).intersectObject(cabinet,true)[0]
   assert.equal(front(0,-.034).object.name,'diaphragm')
   assert(front(0,.098).point.z<.11)
   assert(front(0,.0618).point.z>.136)
   for(const x of [-.06,.06])assert(front(x,-.142).point.z<.1)
   suspension(cabinet)
   const x=.0862*Math.sin(Math.PI/8),y=.0862*Math.cos(Math.PI/8)-.034
   assert(Math.abs(front(x+.00165,y).point.z-front(x,y).point.z-.00044)<1e-7)
   const rear=(x,y)=>new Raycaster(new Vector3(cabinet.position.x+x,y,-.31),new Vector3(0,0,1)).intersectObject(cabinet,true)[0].point.z
   assert(Math.abs(rear(.079,0)-rear(.08065,0)-.00044)<1e-7)
   assert(rear(-.046,-.024)-rear(-.034,-.03)>.0017)
   const ribbon=cabinet.getObjectByName('ribbon')
   for(let j=0;j<42;j++){
    const cy=.098+(j-20.5)*.00181/2
    const ray=new Raycaster(new Vector3(cabinet.position.x+.007,cy,.31),new Vector3(0,0,-1))
    const [hit]=ray.intersectObject(ribbon)
    assert(hit&&Math.abs(hit.point.z-.10397)<1e-6,'continuous pleats')
   }
  }
  for(const channel of [0,1]){
   const side=channel?'right':'left'
   update(.016,channel?[0,1]:[1,0],false,side)
   const z=cones[channel].position.z
   assert(z>0&&z<=.0036)
   assert.equal(cones[1-channel].position.z,0)
   assert.equal(cabinets[channel].getObjectByName('surround').morphTargetInfluences[0],z/.0036)
   assert.equal(cabinets[1-channel].getObjectByName('lamp').material.color.getHex(),0x4ea2ff)
   update(.016,[1,1],true)
   assert(cones.every(c=>c.position.z===0))
  }
  audition(pair,cabinets,cones,update)
 }
}finally{
 if(previous)globalThis.document=previous
 else delete globalThis.document
}

// A stopped take and its shorter snapshot must engrave identical ticks.
function impression(cut,length){
 const marks=[]
 const ctx={save(){},restore(){},rotate(){},moveTo(){},beginPath(){},stroke(){},arc(){},
  lineTo(x,y){assert(Number.isFinite(y));marks.push(y)}}
 drawCut(ctx,'lilac',cut,length)
 return marks
}
const cut=Float32Array.from({length:segments},(_,i)=>i/segments)
for(const n of [0,1,69,segments]){
 const marks=impression(cut,n)
 assert.equal(marks.length,n?segments:0)
 assert.deepEqual(marks,impression(cut.slice(0,n)))
 if(n&&n<segments)assert.equal(marks[n],-116)
}
console.log('Stereo monitors, cabinet apertures, independent drivers and vinyl impressions passed')
