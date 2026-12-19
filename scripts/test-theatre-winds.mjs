import assert from 'node:assert/strict'
import * as T from 'three'
import {theatrePlayers} from '../src/lib/crossing/theatre-players.ts'
import {quarter,codaStart} from '../src/lib/crossing/theatre-score.ts'

const matrix=(mesh,i)=>{
 assert(i>=0&&i<mesh.count)
 const m=new T.Matrix4();mesh.getMatrixAt(i,m)
 assert(m.determinant()>0)
 return m
}
const at=(m,x=0,y=0,z=0)=>new T.Vector3(x,y,z).applyMatrix4(m)
const near=(a,b)=>a.distanceTo(b)
const families=[
 ['Flauti',30,[0,.148,-.016]],
 ['Oboi',34,[0,0,0]],
 ['Ottoni',38,[0,0,-.013]]
]
// Compare palm vertices against the actual tube and valve triangles.
function clearance(palm,instrument,matrix){
 const {position}=instrument.attributes,indices=instrument.index.array
 const q=new T.Vector3(),v=new T.Vector3(),tri=new T.Triangle()
 let gap=Infinity
 for(let i=0;i<palm.attributes.position.count;i++){
  v.fromBufferAttribute(palm.attributes.position,i).applyMatrix4(matrix)
  for(let j=0;j<indices.length;j+=3){
   tri.setFromAttributeAndIndices(position,indices[j],indices[j+1],indices[j+2])
   gap=Math.min(gap,near(v,tri.closestPointToPoint(v,q)))
  }
 }
 return gap
}
let lip=0,hand=0,heel=0,stick=0,impact=0,grip=0,samples=0
for(const high of [false,true])for(const reduced of [false,true]){
 const scene=new T.Scene(),render=theatrePlayers(scene,high,reduced)
 const get=name=>scene.getObjectByName(name)
 const sticks=get('Bacchette'),felt=get('Feltri'),heads=get('Timpani')
 const mouths=get('Labiale'),hands=get('Mani'),cuffs=get('Polsini')
 // Chair 1 has her own articulated mouth, before all the wind desks.
 const lipsOf=player=>matrix(mouths,player-1)
 const front=Math.max(...Array.from({length:mouths.geometry.attributes.position.count},(_,i)=>mouths.geometry.attributes.position.getZ(i)))
 const {position,finish}=heads.geometry.attributes
 let skin=0
 for(let i=0;i<position.count;i++)if(finish.getX(i)===1)skin=Math.max(skin,position.getY(i))
 const shader={...T.ShaderLib.standard}
 heads.material.onBeforeCompile(shader)
 assert(shader.fragmentShader.includes('irradiance*diffuseColor'))
 function pose(beat){
  if(beat<20)render(beat*quarter,'concert',beat*quarter,true)
  else render(0,'resolve',codaStart+(beat-20)*quarter,true)
 }
 pose(17)
 const items=[sticks,felt,heads,...families.map(([name])=>get(name))]
 let triangles=0,bytes=0
 for(const mesh of items){
  const g=mesh.geometry
  triangles+=mesh.count*g.index.count/3
  bytes+=Object.values(g.attributes).reduce((sum,a)=>a.array.byteLength+sum,0)+g.index.array.byteLength
 }
 assert(triangles<=(high?21576:14664))
 assert(bytes<=(high?175412:109748))
 if(!reduced)console.log(high?'high':'lite',{triangles,bytes})
 for(const beat of [8,9,10.5,11,12,14,16,16.75,17,18,18.5,19.65,20,22,23]){
  pose(beat)
  for(const [name,index,contact] of families){
   const wind=get(name)
   assert.equal(wind.material,heads.material)
   if(beat<16&&name==='Ottoni')continue
   for(let i=0;i<wind.count;i++){
    const player=index+i+(name==='Ottoni'&&i>=3?2:0)
    const instrument=matrix(wind,i)
    lip=Math.max(lip,near(at(lipsOf(player),0,0,front),at(instrument,...contact)))
    for(let s=0;s<2;s++){
     const palm=matrix(hands,36+2*(player-30)+s)
     heel=Math.max(heel,near(at(palm),at(matrix(cuffs,player*2+s),0,.5)))
     if(beat===17&&i===0)hand=Math.max(hand,clearance(hands.geometry,wind.geometry,instrument.clone().invert().multiply(palm)))
    }
   }
  }
 }
 function drums(striking,tour=false){
  for(let i=0;i<8;i++){
   const player=[41,42,50,51][i>>1]
   const shaft=matrix(sticks,i+Number(tour)),tip=matrix(felt,i),drum=matrix(heads,i>>1)
   const gap=at(tip,0,-.027).y-at(drum,0,skin).y
   assert(gap>-.000002)
   if(tour||i%2===striking)impact=Math.max(impact,Math.abs(gap))
   else if(striking>=0)assert(gap>.12)
   stick=Math.max(stick,Math.abs(.41-near(at(shaft,0,-.5),at(shaft,0,.5))),near(at(shaft,0,.5),at(tip)))
   const footprint=at(tip).applyMatrix4(drum.clone().invert())
   assert(Math.hypot(footprint.x,footprint.z)<.32)
   if(tour){
    const butt=at(shaft,0,-.5)
    assert(Math.abs(butt.y-.009-at(drum,0,skin).y)<.00001)
   }else{
    const palm=matrix(hands,36+2*(player-30)+i%2)
    grip=Math.max(grip,near(at(palm),at(shaft,0,.5-.286/.41)))
   }
   samples++
  }
 }
 for(const [beat,s] of [[16,0],[18.5,1],[22,0]]){
  for(let frame=-60;frame<=30;frame++){
   pose(beat+frame/(quarter*120))
   drums(frame===0?s:-1)
  }
 }
 render(0,'tour',0,false)
 assert.equal(hands.count,0)
 drums(-1,true)
 render(0,'alarm',4,true)
 assert(near(at(lipsOf(30),0,0,front),at(matrix(get('Flauti'),0),...families[0][2]))>.2)
}
console.log('Maximum distances in mm',Object.fromEntries(Object.entries({lip,hand,heel,stick,impact,grip}).map(([k,v])=>[k,v*1000])))
assert(lip<.000003&&hand<.002&&heel<.00151)
assert(stick<.000003&&impact<.000002&&grip<.000003)
console.log('PASS · wind embouchures, grips, sleeves, notes, rigid mallets, coda, alarm and tour ·',samples,'mallet poses')
