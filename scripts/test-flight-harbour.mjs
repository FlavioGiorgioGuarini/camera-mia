import assert from 'node:assert/strict'
import * as T from 'three'
import {harbour,haze} from '../src/lib/crossing/flight-world.ts'

const sites=[[-43,-153],[44,-487],[38,-803]]
const m=new T.Matrix4(),v=new T.Vector3(),s=new T.Vector3(),q=new T.Quaternion()
function frustum(z,aspect,side){
 const small=aspect<.95
 const c=new T.PerspectiveCamera(small?79:68,aspect,.04,350)
 const x=8.72*side,y=4.25*side
 c.position.set(x*.77,15.76+y*.59,z+(small?20.2:15.74))
 c.lookAt(x*.44,c.position.y+1.26+.54*y,z-34)
 c.rotateZ(-.055*side);c.updateMatrixWorld()
 return new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse))
}

for(const [high,touch] of [[false,false],[true,false],[true,true]]){
 const scene=new T.Scene(),monument=new T.Group(),config={touch,reduced:false,mild:false}
 const draw=harbour(scene,high,haze(),monument,config)
 const towers=scene.getObjectByName('Manhattan'),mirror=scene.getObjectByName('Manhattan · riflesso')
 const quays=scene.getObjectByName('Banchine'),glints=scene.getObjectByName('Luci sul fiume')
 const lamps=towers.parent.children.find(o=>o.isInstancedMesh&&o.material.isMeshBasicMaterial)
 const meshes=towers.parent.children.filter(o=>o.isInstancedMesh)
 assert.equal(!!mirror,high&&!touch)
 assert(glints.material.forceSinglePass)
 assert(!towers.material.vertexShader.includes('gl_InstanceID'))
 const {weather}=towers.material.uniforms
 draw(0,1,1.8,.2,0,0,0)
 const revision=towers.instanceMatrix.version
 assert.equal(weather.value,1)
 config.reduced=true
 draw(0,4,.46,.2,0,0,0)
 assert.equal(weather.value,1)
 assert.equal(monument.position.x,14.5)
 const fort=monument.getObjectByName('Bastione')
 const image=monument.getObjectByName('Bastione · riflesso')
 assert.equal(Boolean(image),high&&!touch)
 if(image){
  assert.equal(image.geometry,fort.geometry)
  assert.equal(image.material,fort.material)
  assert.equal(image.scale.y,-1)
 }
 const rock=fort.geometry
 rock.computeBoundingBox()
 assert.equal(rock.boundingBox.min.y,0)
 assert.equal(rock.boundingBox.max.y,7,'statue contact height')
 assert(rock.index.count/3<=500)
 const {position,normal}=rock.attributes
 for(let i=0;i<position.count;i++){
  const p=new T.Vector3().fromBufferAttribute(position,i)
  const n=new T.Vector3().fromBufferAttribute(normal,i)
  assert(Math.abs(n.length()-1)<1e-5,'degenerate stone face')
  assert(Math.hypot(p.x,p.z)<=10.501)
  if(Math.abs(n.y)<.8)assert(p.x*n.x+p.z*n.z>0,'inward wall')
 }
 // No openings through the path from the edge of the fort to the plinth.
 for(let i=0;i<44;i++)for(const r of [.1,2.88,5.32,7.77]){
  const a=i/44*Math.PI*2+.023
  const ray=new T.Raycaster(new T.Vector3(Math.cos(a)*r,9,Math.sin(a)*r),new T.Vector3(0,-1,0))
  const land=ray.intersectObject(fort)[0]
  assert(land&&land.point.y>1.95)
  if(r<2.9)assert.equal(land.point.y,7)
 }
 config.reduced=false;config.mild=true
 draw(0,5,1.8,.2,0,0,0)
 assert.equal(weather.value,1.42)
 assert.equal(monument.position.x,21)
 draw(0,5,1.8,.2,0,0,0)
 assert.equal(weather.value,1.42)
 assert.equal(revision,towers.instanceMatrix.version)

 let peak=0,comparisons=0
 const union=new Map(),allLights=new Set(),piers=new Set(),boxes=meshes.map(o=>{
  o.geometry.computeBoundingBox();return o.geometry.boundingBox
 })
 function capture(z){
  draw(z,6,1.8,.2,0,0,0)
  const active=new Map(),edges=new Set()
  let triangles=0
  for(const [which,mesh] of meshes.entries()){
   assert(mesh.count<=mesh.instanceMatrix.count)
   triangles+=mesh.geometry.index.count*mesh.count/3
   for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,m)
    const key=which+'/'+m.elements.join(',')
    const box=boxes[which].clone().applyMatrix4(m)
    if(mesh===mirror)[box.min.y,box.max.y]=[-box.max.y,-box.min.y]
    active.set(key,box)
    if(mesh===towers){
     union.set(key,m.clone())
     if(mirror){
      mirror.getMatrixAt(i,m)
      assert(m.equals(union.get(key)))
     }
    }
    if(mesh===quays)piers.add(key)
    if(mesh===lamps)edges.add(m.elements.slice(12,15).join(','))
   }
  }
  for(let i=0;i<glints.count;i++){
   glints.getMatrixAt(i,m)
   allLights.add(m.elements.slice(12,15).join(','))
   assert(edges.has(m.elements.slice(12,15).join(',')),'missing source lamp')
  }

  peak=Math.max(peak,triangles)
  return active
 }
 for(let z=0;z>=-1280;z-=64){
  const before=capture(z),after=capture(z-.01)
  const lenses=[.46,2.4].flatMap(a=>[-1,1].map(side=>frustum(z,a,side)))
  for(const [a,b] of [[before,after],[after,before]])for(const [key,box] of a){
   if(b.has(key))continue
   comparisons++
   for(const lens of lenses)assert(!lens.intersectsBox(box),'visible geometry changed at '+z)
  }
 }
 assert.equal(allLights.size,piers.size*6)
 let ordinary=0,landmarks=0
 for(const matrix of union.values()){
  matrix.decompose(v,q,s)
  if(sites.some(([x,z])=>x===v.x&&z===v.z)){landmarks++;continue}
  if(s.y<4)continue // mechanical penthouse
  ordinary++
  assert(v.y-s.y/2<0,'floating tower')
  for(const [x,z] of sites)assert(Math.abs(v.x-x)>=12+s.x/2||Math.abs(v.z-z)>=10.2+s.z/2,'overlap with landmark')
 }
 assert.equal(landmarks,24)
 assert(ordinary>750&&comparisons>3000)
 assert(peak<(high?65000:36000))
 draw(-1280,8,1.8,.95,1,1,1)
 assert(!towers.parent.visible)
 console.log('PASS ·',touch?'touch':high?'high':'lite','·',ordinary,'foundations,',landmarks,'setbacks,',comparisons,'boundary checks, peak',peak,'instanced triangles')
}
