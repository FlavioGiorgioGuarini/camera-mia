import assert from 'node:assert/strict'
import {clubRig} from '../src/lib/crossing/club-rig.ts'
import * as T from 'three'
import {registerHooks} from 'node:module'
import {entryRig} from '../src/lib/crossing/club-preview.ts'
import {clubFrame} from '../src/lib/crossing/club-track.ts'
const base=new URL('../src/lib/crossing/',import.meta.url)
const hooks=registerHooks({resolve(name,context,next){
 if(context.parentURL?.startsWith(base.href)&&/^\.\/[a-z-]+$/.test(name))name+='.ts'
 return next(name,context)
}})
const {dance}=await import('../src/lib/crossing/club-dance.ts').finally(()=>hooks.deregister())
const pending=new Map()
globalThis.window={setTimeout}
globalThis.fetch=(url,{signal})=>new Promise((resolve,reject)=>{
 pending.set(url.split('/').pop(),resolve)
 signal.addEventListener('abort',()=>reject(signal.reason),{once:true})
})

// Evaluate the vertex shader's skin matrices against every vertex of the
// embedded production rig. No external files, renderer or network involved.
function pose(part){
 const shader={...T.ShaderLib.standard,uniforms:{}}
 part.material.onBeforeCompile(shader)
 assert.match(shader.vertexShader,/int y=int\(clubRow\)/)
 return shader.uniforms.clubPoses.value
}
function lowest(parts,data,offset){
 let lowest=Infinity
 for(const part of parts){
  const {position:p,skinIndex:index,skinWeight:weights}=part.geometry.attributes
  for(let i=0;i<p.count;i++){
   let y=0
   for(let j=0;j<4;j++){
    const a=weights.getComponent(i,j)
    if(!a)continue
    const k=offset+16*index.getComponent(i,j)
    y+=a*(data[k+1]*p.getX(i)+data[k+5]*p.getY(i)+data[k+9]*p.getZ(i)+data[k+13])
   }
   lowest=Math.min(lowest,y)
  }
 }
 return lowest
}
for(const high of [false,true]){
 const world={high,camera:new T.PerspectiveCamera(),mild:false,reduced:false}
 const stage=new T.Group()
 clubRig(stage,{put(){}},high,world)
 const floor=stage.children.find(o=>o.geometry.attributes.position.getY(0)<-3).geometry.attributes.position.getY(0)
 const root=new T.Group(),sim=dance(root,high,world)
 await sim.start()
 try{
  const parts=root.children.filter(o=>o.name.startsWith('biped · '))
  const part=parts[0],rows=part.geometry.attributes.clubRow,palette=pose(part)
  const {data,height:n}=palette.image,stride=data.length/n
  const shadow=root.children.find(o=>o.geometry?.attributes.treads)
  const feet=shadow.geometry.attributes.treads
  const m=new T.Matrix4(),foot=new T.Matrix4(),v=new T.Vector3(),w=new T.Vector3()
  const pin=[],bottom=new Float32Array(n)
  assert.equal(part.count,high?76:44)
  assert.equal(n,high?4:2)
  assert.equal(root.children.filter(o=>o.isInstancedMesh).length,4)
  let gap=0,slide=0,old=0,peak=0,edges=0
  for(let step=0;step<144;step++){
   const seconds=17+step/30,frame=clubFrame(seconds)
   sim.move(seconds,0,0,frame)
   for(let row=0;row<n;row++){
    bottom[row]=lowest(parts,data,row*stride)
    const kick=.5+.5*Math.cos(frame.beat*2*Math.PI-.35-row*.12)
    const press=kick*(.48+.38*frame.low)+frame.hit*.14
    const previous=-3.522-floor+bottom[row]-(1-Math.cos(frame.drive*(.11+.28*press)))*.72
    if(Math.abs(previous)>.01)old++
    peak=Math.max(peak,previous)
   }
   for(let i=0;i<part.count;i++){
    const row=rows.getX(i)
    part.getMatrixAt(i,m)
    gap=Math.max(gap,Math.abs(m.elements[13]-floor+bottom[row]*m.elements[5]))
    const offset=row*stride
    // Foot joints 10 and 5 in the embedded Biped.
    v.set(-.14,.001,.1).applyMatrix4(foot.fromArray(data,offset+160)).applyMatrix4(m)
    w.set(.14,.001,.1).applyMatrix4(foot.fromArray(data,offset+80)).applyMatrix4(m)
    if(!step)pin.push(v.clone())
    slide=Math.max(slide,Math.hypot(pin[i].x-v.x,pin[i].z-v.z))
    shadow.getMatrixAt(i,foot)
    assert(Math.abs(foot.elements[13]-floor-.003)<1e-6)
    const x=foot.elements[12],z=foot.elements[14]
    edges=Math.max(edges,Math.hypot(v.x-x-feet.getX(i),v.z-z-feet.getY(i)),
     Math.hypot(w.x-x-feet.getZ(i),w.z-z-feet.getW(i)))
   }
  }
  assert(gap<2e-6&&slide<3e-6&&edges<3e-6)
  assert(peak>.06&&old===n*144)
  // Stream the embedded rig twice to isolate list compaction from differences
  // in the source meshes. Unrelated bodies must not change pose or colour.
  const snapshot=part.instanceMatrix.array.slice(),colors=part.instanceColor.array.slice()
  pending.get(high?'biped.glb':'biped-lite.glb')(new Response(Uint8Array.from(atob(entryRig),c=>c.charCodeAt(0))))
  await new Promise(resolve=>setImmediate(resolve))
  const streamed=root.children.filter(o=>o.name===part.name)
  assert.equal(streamed.length,2)
  let jumps=0
  for(const body of streamed){
   const keep=Array.from({length:pin.length},(_,i)=>i).filter(i=>body===part?i%3===0:i%3!==0)
   assert.equal(body.count,keep.length)
   keep.forEach((id,i)=>{
    if(id%n!==i%n)jumps++
    assert.equal(body.geometry.attributes.clubRow.getX(i),id%n)
    assert.deepEqual(body.instanceColor.array.slice(i*3,i*3+3),colors.slice(id*3,id*3+3))
    body.getMatrixAt(i,m)
    for(let k=0;k<16;k++)assert(Math.abs(m.elements[k]-snapshot[id*16+k])<2e-6)
   })
  }
  for(const reduced of [true,false]){
   world.reduced=reduced
   const turn=reduced?0:1
   sim.move(28,turn,0,clubFrame(28))
   const versions=()=>[palette.version,feet.version,...streamed.map(o=>o.instanceMatrix.version)]
   const frozen=versions()
   for(let i=1;i<=30;i++)sim.move(28+i/30,turn,0,clubFrame(28+i/30))
   assert.deepEqual(versions(),frozen)
   world.reduced=false
   sim.move(31,0,0,clubFrame(31))
   assert(versions().every((v,i)=>v>frozen[i]))
  }
  console.log(high?'high':'lite',{poses:n*144,old,peak,gap,slide,edges,avoided:jumps,contactBytes:feet.array.byteLength})
 }finally{sim.dispose()}
}
