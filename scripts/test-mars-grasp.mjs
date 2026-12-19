import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import * as T from 'three'

// Load the real meeting, costumes, joint solver, cut stone and paper.
// Stand in for the streamed skeleton, cameo, audio and translation only.
const hooks=registerHooks({resolve(name,context,next){
 if(name==='../catalog')return {url:'data:text/javascript,export const base=""',shortCircuit:true}
 if(name==='./mars-lines')return {url:'data:text/javascript,export const encounterText=()=>({})',shortCircuit:true}
 return next(/^\.\/[a-z-]+$/.test(name)?name+'.ts':name,context)
}})
const {meetings}=await import('../src/lib/crossing/mars-meeting.ts').finally(()=>hooks.deregister())

function actor(parent){
 const g=new T.Group(),skull=new T.Group(),arm=new T.Group(),elbow=new T.Group(),hand=new T.Group()
 g.add(skull,arm);arm.add(elbow);elbow.add(hand);hand.position.set(.03,1.58,.65)
 parent.add(g)
 return {g,skull,limbs:[{arm,elbow,hand}],iris:new T.Group(),animate(){}}
}
function start(high,reduced){
 const court=new T.Group(),done=[]
 const camera=new T.PerspectiveCamera(54,high?1.78:.46,.04,100)
 const w={lang:'it',camera,pos:new T.Vector3(),high,reduced,say(){},line(){},sound(){},hud(){}}
 const process=meetings(court,w,{actor},()=>({reset(){},display(){}}),time=>done.push(time))
 const root=court.children[0]
 const glove=root.children.find(c=>c.isGroup&&c.children[0]?.scale.x===.001)
 const fingers=glove.children[0].children.slice(1,3).map(o=>o.children[0].children[0])
 const offers=['Prismatic heart','Ash and paper'].map(name=>court.getObjectByName(name))
 function tick(dt,skip=false){
  process.tick({dt,skip});court.updateMatrixWorld(true)
 }
 function invite(smoke,wait,yes=true){
  process.begin(smoke);tick(2.68)
  assert.equal(w.actions.length,2)
  tick(wait);w.actions[yes?0:1].run()
  assert(!w.actions)
 }
 return {root,glove,fingers,offers,tick,invite,done}
}

function budget({root,glove},high){
 let bytes=0,triangles=0,meshes=0
 for(const g of [root.children[0],root.children[2],glove])g.traverse(m=>{
  if(!m.isMesh)return
  const {attributes,index}=m.geometry
  assert(index)
  for(const a of Object.values(attributes)){
   assert(a.array.every(Number.isFinite))
   bytes+=a.array.byteLength
  }
  assert(index.array.every(i=>i<attributes.position.count))
  bytes+=index.array.byteLength
  triangles+=index.count/3
  meshes++
 })
 assert.equal(meshes,56)
 assert.equal(triangles,high?73408:43420)
 assert(bytes<=(high?2040000:1330000))
 return {bytes,triangles,meshes}
}

const q=new T.Vector3(),p=new T.Vector3(),u=new T.Vector3()
function triangles(item,smoke){
 const g=item.children[0].geometry,a=g.attributes.position
 const result=[]
 for(let i=0;i<(g.index?.count??a.count);i+=3){
  const tri=new T.Triangle().setFromAttributeAndIndices(a,...[0,1,2].map(j=>g.index?g.index.getX(i+j):i+j))
  if(smoke&&Math.min(tri.a.x,tri.b.x,tri.c.x)>.016)continue
  result.push(tri)
 }
 return result
}
// Gap between the raised tactile ridges and the triangles of the prop.
// Once these matrices stop changing, the complete grasp stays rigid.
function padGap(tip,matrix,i,faces,scale){
 let gap=Infinity
 for(const m of tip.children.filter(o=>o.isMesh)){
  const a=m.geometry.attributes.position
  for(let j=0;j<a.count;j++){
   p.fromBufferAttribute(a,j)
   if(Math.abs(p.x+(i?23:17))>4||Math.abs(p.z)>5||p.y*(i?1:-1)<(i?10.3:9.1))continue
   p.applyMatrix4(matrix)
   for(const tri of faces){
    tri.closestPointToPoint(p,q)
    gap=Math.min(gap,p.distanceToSquared(q))
   }
  }
 }
 return Math.sqrt(gap)*1000*scale
}
for(const high of [false,true])for(const reduced of [false,true]){
 const f=start(high,reduced),{offers,fingers,tick,invite,done,glove}=f
 const stats=budget(f,high),gaps=[]
 let samples=0
 for(const smoke of [false,true]){
  const item=offers[+smoke],faces=triangles(item,smoke)
  let seated
  for(const [hz,wait] of [[20,0],[60,5.75],[120,17.42]]){
   invite(smoke,wait)
   for(let k=1;k<=Math.floor(4.3*hz);k++){
    tick(1/hz)
    if(k/hz<1.32||k/hz>3.1)continue
    assert(item.visible&&glove.visible)
    const inv=item.matrixWorld.clone().invert()
    const pose=fingers.map(tip=>new T.Matrix4().multiplyMatrices(inv,tip.matrixWorld))
    if(!seated){
     seated=pose
     for(const [i,tip] of fingers.entries()){
      const gap=padGap(tip,pose[i],i,faces,item.scale.x)
      assert(gap<.15,'gap '+gap)
      gaps.push(+gap.toFixed(4))
     }
    }
    for(const [i,m] of pose.entries()){
     assert(m.elements.every((x,j)=>Math.abs(x-seated[i].elements[j])<1e-8))
     samples++
    }
   }
   assert(!item.visible&&!glove.visible)
   tick(3)
   assert.equal(done.at(-1),smoke?6:8)
  }
  invite(smoke,0,false);tick(1.1)
  assert(!item.visible&&!glove.visible&&done.at(-1)===0)
  invite(smoke,0);tick(1.2);tick(0,true)
  assert(!item.visible&&!glove.visible&&done.at(-1)===0)
 }
 console.log(JSON.stringify({high,reduced,samples,gaps,...stats}))
}
