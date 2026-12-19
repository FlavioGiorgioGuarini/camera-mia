import * as T from 'three'
import assert from 'node:assert/strict'
import {timeStop} from '../src/lib/crossing/forest-time-stop.ts'
import {forestRungs} from '../src/lib/crossing/forest-rungs.ts'
const vec=(...a)=>new T.Vector3(...a)
const {sin,cos}=Math
function model(high,side,reduced){
 const w={pos:vec(),scene:new T.Scene(),camera:new T.PerspectiveCamera(),eye:1.64,yaw:side*.71,pitch:.34,hp:1200,high,reduced,mild:false}
 const arms=forestRungs(w),s={phase:'ladder',y:0,velocity:2.26,step:0,danger:0,grip:1,roll:0,side}
 function pose(y){
  const a=side*.71,r=3.08-.15*T.MathUtils.smoothstep(y,14.16,15)
  w.pos.set(20+side*4.2+sin(a)*r,y,-35+cos(a)*r)
  s.y=y
  arms.update({dt:1/60},s)
  w.scene.updateMatrixWorld(true)
  return w.scene.children[0]
 }
 return {w,arms,pose}
}
// Sample vertices and the middle of every glove edge longer than 3.2 mm.
function cloud(mesh){
 const g=mesh.geometry,p=g.attributes.position
 const points=Array.from({length:p.count},(_,i)=>vec().fromBufferAttribute(p,i))
 const q=g.index
 const used=new Set()
 for(let j=0;j<q.count;j+=3){
  for(let k=0;k<3;k++){
   const a=q.getX(j+k),b=q.getX(j+(k+1)%3)
   const key=a<b?a*65536+b:b*65536+a
   if(used.has(key))continue
   used.add(key)
   const x=points[a],y=points[b]
   if(x.distanceToSquared(y)>1e-5)points.push(x.clone().lerp(y,.5))
  }
 }
 return points
}
for(const side of [-1,1])for(const high of [false,true])for(const reduced of [true,false]){
 const {pose,arms,w}=model(high,side,reduced)
 const hand=pose(10).children[0]
 const data=[cloud(hand),cloud(hand.children[0])]
 let minRung=1,minPost=1,minDeck=1,maxContact=0,maxLengthError=0,poses=0
 const v=vec(),m=new T.Matrix4(),a=side*.71,ca=cos(a),sa=sin(a)
 // One full alternating cycle around the stop plus the entire transition
 // to the landing. The round bars, welds and square stringers follow works().
 for(const [lo,hi] of [[9.5,10.32],[13,15]]){
  for(let n=0;n<=Math.round((hi-lo)/.002);n++){
   const y=lo+n*.002,root=pose(y)
   let contact=Infinity
   poses++
   for(const id of [0,6]){
    const hand=root.children[id],finger=hand.children[0]
    maxLengthError=Math.max(maxLengthError,Math.abs(root.children[id+1].scale.z*.32-.342))
    let post=Infinity
    for(let i=0;i<2;i++){
     m.copy(hand.matrix);if(i)m.multiply(finger.matrix)
     for(const pt of data[i]){
      v.copy(pt).applyMatrix4(m)
      const {x,y,z}=v
      const j=T.MathUtils.clamp(Math.round((y-.34)/.41),0,35)
      if(Math.abs(x)<.365){
       const weld=high&&j%2===0&&Math.abs(x)>.274&&Math.abs(x)<.331
       const gap=Math.sqrt((y-.34-.41*j)**2+z*z)-(weld?.024:.021)
       minRung=Math.min(minRung,gap)
       contact=Math.min(contact,gap)
      }
      const dx=x-.34*Math.sign(x)
      if(y<=14.99){
       const gap=Math.max(Math.abs(dx*ca+z*sa),Math.abs(-dx*sa+z*ca))-.0275
       minPost=Math.min(minPost,gap);post=Math.min(post,gap)
      }
      if(y>=14.78&&y<=15)minDeck=Math.min(minDeck,Math.sqrt(x*x+(z+2.56)**2)-2.55)
     }
    }
    if(Math.abs(y-13.87)<.0001)assert(post<.001,'both palms should reach the rails')
    contact=Math.min(contact,post)
   }
   if(y<=13.87)maxContact=Math.max(maxContact,contact)
  }
 }
 assert(minRung>=0&&minPost>=0&&minDeck>=0,'glove intersects steel')
 assert(maxContact<.001&&maxLengthError<1e-6,'detached grip or stretched elbow')
 // Use the real camera motion with a mock skull. Stop the ladder sound,
 // including on menu pause, without deleting or animating the resting grip.
 const body=new T.Group(),skull=new T.Group()
 skull.name='skull';body.add(skull)
 const cut=timeStop(w,{body,pose(){}},new T.PointLight())
 for(const fps of [18,30,60,120]){
  const root=pose(10+2.26/fps)
  w.camera.position.copy(w.pos);w.camera.position.y+=w.eye
  w.camera.rotation.set(w.pitch,w.yaw,0,'YXZ')
  const snapshot=()=>root.children.flatMap(n=>[...n.matrixWorld.elements])
  const fixed=snapshot(),view=w.camera.quaternion.clone()
  arms.silence(true);cut.begin();w.cinematic=true
  let active=true
  for(let n=0;n<fps*4&&active;n++){
   if(n===fps)arms.silence(true)
   active=cut.tick({dt:1/fps})
   root.updateMatrixWorld(true)
   assert(root.visible)
   assert.deepEqual(snapshot(),fixed)
  }
  assert(!active&&view.angleTo(w.camera.quaternion)<1e-6)
  w.cinematic=false
 }
 arms.silence()
 assert.equal(w.scene.children[0].visible,false)
 arms.dispose()
 assert.equal(w.scene.children.length,0)
 console.log('PASS · ladder and freeze',JSON.stringify({side,high,reduced,poses,minRung,minPost,minDeck,maxContact,maxLengthError}))
}
