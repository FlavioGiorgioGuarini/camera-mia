// Node + Three. Evaluate the live garment, page tessellation and pressureSuit
// animation. Only the 2D text canvas is a stand-in. No GL or browser needed.
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import * as T from 'three'
const hook=registerHooks({resolve(id,context,next){return next(id==='./ether-glove'?'./ether-glove.ts':id,context)}})
const {pressureSuit}=await import('../src/lib/crossing/ether-art.ts')
const {suitDepth}=await import('../src/lib/crossing/ether-glove.ts')
hook.deregister()
globalThis.document={createElement(){const canvas={};const ctx=new Proxy({canvas,measureText:()=>({width:8})},{get:(target,name)=>target[name]??(()=>{})});canvas.getContext=()=>ctx;return canvas}}
const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const matrix=new T.Matrix4()
function digit(group,i,position=v(0,81.5,-2.3)){
 const mesh=group.children[0],hinges=mesh.geometry.attributes.flexion
 const {x,y}=position
 for(const [h,a] of [[56,hinges.getY(i)],[32,hinges.getX(i)]]){
  const angle=a*T.MathUtils.smoothstep(y,h-8,h+8),c=Math.cos(angle),s=Math.sin(angle)
  const r=position.y-h
  position.set(x,c*r-s*position.z+h,s*r+c*position.z)
 }
 mesh.getMatrixAt(i,matrix)
 return position.applyMatrix4(matrix).applyMatrix4(mesh.matrixWorld)
}
function rig(w,h,high,reduced){
 const camera=new T.PerspectiveCamera(w<660?79:68,w/h,.04,350)
 const suit=pressureSuit({camera,high,reduced},{lines:['x','y'],lang:'it'})
 const [left,right,sheet]=camera.children
 return {camera,suit,left,right,sheet}
}

// Use the actual two triangles in the hit cell, including the coarse right
// edge when the page turns. A planar approximation misses the paper bow.
function paperHeight(leaf,x,y){
 const p=leaf.geometry.attributes.position
 const n=p.count/3-1
 const a=n*(x/.75+.5),b=(.5-y)*2
 const i=Math.min(n-1,Math.floor(a)),j=Math.min(1,Math.floor(b))
 const u=a-i,w=b-j
 const k=j*(n+1)+i
 const l=p.getZ(k),r=p.getZ(k+1),d=p.getZ(k+n+1),e=p.getZ(k+n+2)
 return u+w<=1?l+(r-l)*u+(d-l)*w:e+(d-e)*(1-u)+(r-e)*(1-w)
}
function support(hand,leaf,i){
 let min=Infinity,max=-Infinity,xmin=Infinity,top=0
 const g=hand.children[0],mesh=g.children[0],p=mesh.geometry.attributes.position
 const inv=new T.Matrix4().copy(leaf.matrixWorld).invert(),vtx=v()
 for(let n=0;n<p.count;n++){
  const q=digit(g,i,vtx.fromBufferAttribute(p,n)).applyMatrix4(inv)
  if(Math.abs(q.x)>.375||Math.abs(q.y)>.5)continue
  const gap=(q.z-paperHeight(leaf,q.x,q.y))*leaf.scale.x*1000
  min=Math.min(min,gap);max=Math.max(max,gap);xmin=Math.min(xmin,Math.abs(q.x))
  if(gap>0)top++
 }
 return {min,max,xmin,top}
}
let maxError=0,minMargin=1,count=0
function checkGrip(hand,leaf){
 const index=support(hand,leaf,0),thumb=support(hand,leaf,4)
 assert(index.min<-2&&thumb.max>2,'index behind, thumb in front')
 assert(index.top<10&&thumb.top>20,'the fingertips must straddle the page')
 const error=Math.max(Math.abs(index.max),Math.abs(thumb.min))
 assert(error<1.3,'contact gap or penetration '+error+' mm')
 maxError=Math.max(error,maxError)
 // The print area is 486 px across on the 600 px wide page.
 const margin=thumb.xmin-.375*486/600
 assert(margin>0,'thumb covers print')
 minMargin=Math.min(minMargin,margin)
 count++
}
const fingerSnapshot=hand=>{
 const m=hand.children[0].children[0]
 return [...m.instanceMatrix.array,...m.geometry.attributes.flexion.array]
}
const poses=[]
for(const [w,h,high] of [[960,540,true],[390,844,false],[360,780,true],[1366,800,false]]){
 for(const reduced of [false,true]){
  const {camera,suit,left,right,sheet}=rig(w,h,high,reduced)
  const hands=[left,right]
  const shader={vertexShader:T.ShaderLib.basic.vertexShader}
  sheet.material.onBeforeCompile(shader)
  assert(shader.vertexShader.includes(suitDepth)&&sheet.material.depthTest)
  for(const hand of hands){
   let triangles=0,draws=0
   hand.traverse(mesh=>{
    if(!mesh.isMesh)return
    assert(mesh.material.vertexShader.includes(suitDepth))
    assert(mesh.material.depthWrite)
    assert(mesh.geometry.attributes.position.array.every(Number.isFinite))
    triangles+=(mesh.geometry.index.count/3)*(mesh.count??1)
    draws++
   })
   assert.equal(draws,3)
   assert.equal(triangles,high?6860:4820)
  }
  let time=0
  function frame(dt,show=true,power=0,kept=0){
   time+=dt
   suit.update(reduced?0:time,show,power,kept)
   camera.updateMatrixWorld(true)
  }
  frame(0)
  const start=hands.map(fingerSnapshot)
  assert.notDeepEqual(start[0],start[1],'identical resting poses')
  for(let i=0;i<60;i++){
   frame(1/60,true,i/59)
   for(const hand of hands)for(let k=0;k<5;k++){
    const q=digit(hand.children[0],k).project(camera)
    assert(Math.abs(q.x)<1&&Math.abs(q.y)<1&&Math.abs(q.z)<1,'finger off screen')
   }
  }
  if(reduced)assert.deepEqual(hands.map(fingerSnapshot),start)
  else assert.notDeepEqual(hands.map(fingerSnapshot),start)
  suit.read(0)
  for(let i=0;i<60;i++)frame(1/60,true,0,1)
  for(const hand of hands)checkGrip(hand,sheet)
  const fixed=hands.map(hand=>hand.matrix.toArray())
  suit.read(1)
  for(let i=0;i<24;i++){
   frame(1/60,true,0,2)
   for(const hand of hands)checkGrip(hand,sheet)
  }
  if(reduced)assert.deepEqual(hands.map(hand=>hand.matrix.toArray()),fixed)
  for(const hand of hands){
   const tally=hand.children[0].children[1]
   const enabled=Array.from({length:17},(_,i)=>{const c=new T.Color();tally.getColorAt(i,c);return c.g>.75})
   assert.equal(enabled.filter(Boolean).length,2)
  }
  suit.read(-1)
  for(let i=0;i<60;i++)frame(1/60,true,.5,2)
  assert(!sheet.visible&&left.visible&&right.visible)
  suit.read(0)
  for(let i=0;i<60;i++)frame(1/60,true,0,2)
  for(const hand of hands)checkGrip(hand,sheet)
  suit.read(-1);frame(1/60,false)
  assert(!sheet.visible&&!left.visible&&!right.visible)
 }
}
for(const hz of [30,60,120]){
 const {camera,suit,left,right,sheet}=rig(960,540,true,false)
 suit.update(0,true,0,0)
 suit.read(0)
 for(let i=1;i<=hz;i++)suit.update(i/hz,true,0,1)
 camera.updateMatrixWorld(true)
 for(const hand of [left,right])checkGrip(hand,sheet)
 poses.push(left.matrix.toArray())
}
for(const pose of poses)pose.forEach((v,i)=>assert(Math.abs(v-poses[0][i])<1e-6))
console.log('PASS ·',count,'paired contacts, max error',maxError.toFixed(2),'mm, min text margin',
 (minMargin/.75*600).toFixed(1),'canvas px, 30/60/120 Hz, reduced motion, 3 meshes per glove, 4820/6860 triangles')
