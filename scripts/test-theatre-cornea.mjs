import assert from 'node:assert/strict'
import * as T from 'three'
import {theatreCamera} from '../src/lib/crossing/theatre-camera.ts'
import {theatrePlayers} from '../src/lib/crossing/theatre-players.ts'

const vec=()=>new T.Vector3(),mat=(mesh,i=0)=>{
 const a=new T.Matrix4()
 mesh.getMatrixAt(i,a)
 return a
}
const ray=new T.Raycaster(),p=vec(),forward=vec().set(0,0,-1)
for(const high of [false,true])for(const reduced of [false,true]){
 const scene=new T.Scene(),render=theatrePlayers(scene,high,reduced),get=n=>scene.getObjectByName(n)
 const camera=new T.PerspectiveCamera(68,1220/740,.04,350)
 const faces=['Primo violoncello','Direttore','Secondo violoncello'].map(get)
 const irises=get('Iridi'),lids=get('Palpebre')
 const eye=new T.Mesh(irises.geometry),lid=new T.Mesh(lids.geometry),head=new T.Mesh()
 function frame(time){
  render(time,'concert',time,true)
  scene.updateMatrixWorld(true)
  theatreCamera({camera,reduced},'concert',time)
  camera.updateMatrixWorld(true)
 }
 function prep(k,s){
  const inv=mat(faces[k]).invert()
  head.geometry=faces[k].geometry
  eye.matrixWorld.multiplyMatrices(inv,mat(irises,k*2+s))
  lid.matrixWorld.multiplyMatrices(inv,mat(lids,k*2+s))
  return camera.position.clone().applyMatrix4(inv)
 }

 // Sample the area around the former raised catchlight, including both
 // sides of each globe at every closure during the 15 second concert.
 let probes=0,clearance=1,leaks=0
 const times=[[0,223,501,704],[170,378,625,883],[59,281,505,783]]
 for(const [k,list] of times.entries())for(const t of list){
  frame(t/60)
  for(const s of [0,1]){
   prep(k,s)
   const centre=vec().set(-.0022,.0023,.01375).applyMatrix4(eye.matrixWorld)
   for(let y=-7;y<=7;y++)for(let x=-7;x<=7;x++){
    ray.set(p.set(centre.x+x*.00025,centre.y+y*.00025,.134),forward)
    const e=ray.intersectObject(eye,false)[0],l=ray.intersectObject(lid,false)[0]
    assert(e&&l)
    const d=e.distance-l.distance
    probes++
    clearance=Math.min(clearance,d)
    if(d<0)leaks++
   }
  }
 }
 assert.equal(probes,5400)
 assert.equal(leaks,0)
 assert(clearance>.0008)
 // Inspect the entire opening from the camera, not only the central chord.
 let apertures=0
 if(!reduced)for(const k of [0,2])for(const time of [times[k][1]/60,4.17]){
  frame(time)
  for(const s of [0,1]){
   const origin=prep(k,s)
   let visible=0
   for(let y=-10;y<=10;y++)for(let x=-18;x<=18;x++){
    p.set((s?.034:-.034)+x*.001,-.009+y*.001,.099)
    ray.set(origin,p.sub(origin).normalize())
    const e=ray.intersectObject(eye,false)[0]
    if(!e)continue
    const l=ray.intersectObject(lid,false)[0]
    if(l&&l.distance<e.distance)continue
    const h=ray.intersectObject(head,false)[0]
    if(!h||h.distance>e.distance)visible++
   }
   assert(time===4.17?visible>=120&&visible<=250:visible===0)
   apertures++
  }
 }
 // Trace the two sight lines to a common depth in the head's frame.
 // Reject a pair that meets behind the head or at different heights.
 let focusError=0,fixations=0
 for(let k=0;k<=60;k++){
  frame(k*.25)
  for(const i of [0,1,2]){
   const inv=mat(faces[i]).invert()
   const axes=[0,1].map(s=>{
    const transform=mat(irises,2*i+s).premultiply(inv)
    const dir=vec().setFromMatrixColumn(transform,2)
    return {origin:vec().setFromMatrixPosition(transform),slope:dir.divideScalar(dir.z)}
   })
   const [a,b]=axes
   const depth=(b.origin.x-a.origin.x)/(a.slope.x-b.slope.x)
   assert(depth>.45&&depth<3.51,'divergent gaze')
   a.origin.addScaledVector(a.slope,depth)
   b.origin.addScaledVector(b.slope,depth)
   focusError=Math.max(focusError,a.origin.distanceTo(b.origin))
   fixations++
  }
 }
 assert(focusError<.00001)
 const shader={...T.ShaderLib.standard}
 irises.material.onBeforeCompile(shader)
 assert(shader.fragmentShader.includes('fwidth(p.x)')&&shader.fragmentShader.includes('totalEmissiveRadiance+='))
 assert.equal(irises.count,6)
 assert.equal(lids.count,6)
 const triangles=6*(irises.geometry.index.count+lids.geometry.index.count)/3
 assert(triangles<=(high?1644:1116))
 console.log({high,reduced,probes,apertures,leaks,clearanceMm:+(1000*clearance).toFixed(3),
  fixations,focusErrorMm:+(1000*focusError).toFixed(4),triangles})
}
