import assert from 'node:assert/strict'
import * as T from 'three'
import {theatreAudience} from '../src/lib/crossing/theatre-audience.ts'

function checkStalls(crowd,shade){
 const ray=new T.Raycaster(),matrix=new T.Matrix4(),placements=new Set()
 const place=m=>[m.elements[12],m.elements[14]].join('/')
 for(const group of crowd.children.slice(0,4)){
  const {geometry:g}=group,mesh=new T.Mesh(g)
  const {position,finish}=g.attributes
  for(const s of [-1,1]){
   for(const dir of [-1,1]){
    ray.ray.origin.set(s*.061,.64+s*.018+dir*.06,.308)
    ray.ray.direction.set(0,-dir,0)
    const [hand]=ray.intersectObject(mesh)
    assert(hand&&finish.getX(hand.face.a)===(s<0?-5:-6),'hand facing inside out')
   }
   // Trace the audience from the stage and from both sides of the aisle.
   // The old two open tubes exposed the inside of the knee in this band.
   for(let i=0;i<=54;i++){
    const y=.024+i*.01
    for(const dir of [-1,0,1]){
     ray.ray.origin.set(dir?dir*.37:s*.111,y,dir?.329:.7)
     ray.ray.direction.set(-dir,0,dir?0:-1)
     const hit=ray.intersectObject(mesh).find(h=>h.point.x*s>0)
     assert(hit&&finish.getX(hit.face.a)===1,'open leg at '+[s,y,dir])
     if(dir===0&&y>.48)assert(hit.point.z>.36,'missing knee fold')
    }
   }
   const sole=[]
   for(let i=0;i<position.count;i++){
    const y=position.getY(i)
    assert(y>=0,'below the parquet')
    if(y===0&&s*position.getX(i)>0)sole.push(position.getZ(i))
   }
   assert(sole.length>=4&&Math.max(...sole)-Math.min(...sole)>.23,'missing heel or toe')
  }
  for(let i=0;i<group.count;i++){
   group.getMatrixAt(i,matrix)
   placements.add(place(matrix))
  }
 }
 assert.equal(placements.size,209)
 for(let i=0;i<shade.count;i++){
  shade.getMatrixAt(i,matrix)
  assert.equal(shade.instanceColor.getX(i),Number(placements.has(place(matrix))),'wrong foot shadow')
 }
}

for(const high of [false,true])for(const reduced of [false,true]){
 const scene=new T.Scene(),show=theatreAudience(scene,high,reduced)
 const get=name=>scene.getObjectByName('IX · '+name)
 const palms=[get('Mani sinistre'),get('Mani destre')],paper=get('Programmi')
 const row=scene.getObjectByName('I dodici'),crowd=scene.getObjectByName('Pubblico')
 const sleeves=get('Maniche').geometry.attributes.position
 const shader={...T.ShaderLib.standard,uniforms:{}}
 crowd.children[0].material.onBeforeCompile(shader)
 const u=shader.uniforms
 const snapshot=()=>row.children.filter(m=>m.isInstancedMesh).map(m=>m.instanceMatrix.array.slice(0,16*m.count))
 const versions=()=>[...row.children.filter(m=>m.isInstancedMesh).map(m=>m.instanceMatrix.version),sleeves.version]
 const update=(phase,t,clock=t,voice=0)=>show(phase,t,false,clock,voice)
 const pose=new T.Matrix4(),page=new T.Matrix4()
 function freeHands(){
  let count=0
  for(let i=0;i<palms[0].count;i++){
   let touching=0
   for(const [j,m] of palms.entries()){
    m.getMatrixAt(i,pose)
    paper.getMatrixAt(2*i+j,page)
    const p=pose.premultiply(page.invert()).elements
    // Each palm is 91 mm out from the page centre, in that leaf's frame.
    if(Math.abs(p[12]-(j?1:-1)*.091)<1e-5&&Math.abs(p[14]-.024)<1e-5)touching++
   }
   assert(touching>=1,'both hands lost contact with the programme')
   if(touching===1)count++
  }
  return count
 }
 update('concert',1)
 assert.equal(crowd.children.reduce((sum,m)=>sum+m.count,0),330)
 assert.equal(row.children.length+crowd.children.length,23)
 if(!reduced)checkStalls(crowd,get('Ombre delle poltrone'))
 assert.equal(freeHands(),0)
 const initial=versions()
 update('concert',9)
 if(reduced)assert.deepEqual(versions(),initial)
 update('alarm',.92)
 const alarm=freeHands(),quiet=versions()
 update('alarm',17)
 if(reduced){
  assert.deepEqual(versions(),quiet)
  assert.equal(u.startle.value+u.activity.value+u.breath.value+u.flinch.value,0)
 }
 assert.equal(alarm,reduced?0:9)
 update('incident',.1)
 const mouth=snapshot()
 update('incident',.1,.1,.76)
 assert.notDeepEqual(snapshot(),mouth)
 let peak=0
 for(let i=0;i<144;i++){
  update('incident',i/12)
  peak=Math.max(peak,freeHands())
  assert(sleeves.array.every(Number.isFinite))
 }
 assert.equal(peak,reduced?0:9)
 update('incident',12,100)
 const frozen=snapshot(),cache=versions()
 update('search',1520,1120)
 assert.deepEqual(versions(),cache)
 assert.equal(u.activity.value+u.breath.value,0)
 update('concert',1,5)
 update('search',1520,131)
 assert.deepEqual(snapshot(),frozen,'direct restore changed the frozen pose')
 assert.equal(palms[0].count,10)
 // Reusing a quiet tour must still respond to a different ending.
 show('tour',4,false,0,0,undefined,false,true)
 assert.equal(palms[0].count,10)
 show('tour',4,false,0)
 assert.equal(palms[0].count,12)
 console.log('PASS IX',{high,reduced,alarm,peak})
}
