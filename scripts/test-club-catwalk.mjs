import assert from 'node:assert/strict'
import * as T from 'three'
import {registerHooks} from 'node:module'
const hooks=registerHooks({resolve(name,context,next){
 if(/^\.\/[a-z-]+$/.test(name))name+='.ts'
 return next(name,context)
}})
const {club}=await import('../src/lib/crossing/cinema-sets.ts').finally(()=>hooks.deregister())
// Canvas lettering and streamed dancers are separate from the gantry.
globalThis.document={createElement(type){
 assert.equal(type,'canvas')
 const canvas={width:0,height:0}
 const ctx=new Proxy({canvas},{get:(target,key)=>target[key]||(()=>{})})
 canvas.getContext=()=>ctx
 return canvas
}}
const V=(...xyz)=>new T.Vector3(...xyz)
for(const high of [false,true]){
 const camera=new T.PerspectiveCamera(),scene=new T.Scene()
 const show=club(scene,high,{camera,mild:false,reduced:!high})
 const deck=show.p.getObjectByName('CINE · Passerella')
 const material=deck.material,map=material.map,{data,width,height}=map.image
 assert.equal(map.wrapT,T.RepeatWrapping)
 assert(map.generateMipmaps)
 assert(data.byteLength<=(high?500000:190000))
 const shader={...T.ShaderLib.basic}
 material.onBeforeCompile(shader)
 assert.equal(shader.vertexShader.includes('cameraPosition.y-.013'),high)
 assert.equal(shader.fragmentShader.includes('vec2 glow='),high)
 let draws=0,triangles=0
 show.p.traverse(m=>{
  if(!m.isMesh)return
  draws++
  triangles+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3*(m.count??1)
 })
 assert(draws<50)
 assert(triangles<(high?35572:31678))
 const batch=show.p.children.filter(m=>m.isInstancedMesh&&m.instanceMatrix.count===1100)
 const boxes=batch.find(m=>m.geometry.type==='BoxGeometry'&&m.material.isMeshToonMaterial)
 const tubes=batch.find(m=>m.geometry.type==='CylinderGeometry')
 const matrix=new T.Matrix4(),point=V()
 const feet=[]
 for(let i=0;i<boxes.count;i++){
  boxes.getMatrixAt(i,matrix)
  if(Math.abs(matrix.elements[0]-.164)<1e-5)feet.push(point.set(0,-.5,0).applyMatrix4(matrix).clone())
 }
 assert.equal(feet.length,27)
 function sample(x,z){
  const [tile]=new T.Raycaster(V(x,1,z),V(0,-1,0)).intersectObject(deck)
  assert(Math.abs(tile.point.y-.013)<1e-6&&tile.face.normal.y>.99)
  const k=4*(Math.floor(tile.uv.y%1*height)*width+Math.floor(tile.uv.x*width))
  return data.slice(k,k+3)
 }
 for(const p of feet){
  assert(Math.abs(p.y-.013)<1e-6&&Math.abs(p.x+1.69)<1e-6)
  const dark=sample(p.x,p.z),lit=sample(p.x,p.z+.22)
  assert(dark[2]<lit[2]*.4,'unshadowed rail support')
  assert(lit[2]>lit[0]+28)
  const right=sample(1.69,p.z+.22)
  assert(right[0]>right[1]+35)
 }
 const ray=new T.Raycaster(V(.96,1.64,-1),V(-1,0,0))
 assert.equal(ray.intersectObjects([tubes,deck,boxes]).filter(hit=>hit.distance<12).length,0,'obstructed dance view')
 ray.set(V(.96,1.64,-1),V(-.96,0,-18).normalize())
 assert.equal(ray.intersectObjects([tubes,deck,boxes]).filter(hit=>hit.distance<17.99).length,0,'obstructed exit')
 ray.set(V(.96,1.64,-1),V(1,0,0))
 const [wall]=ray.intersectObject(deck)
 assert(wall.face.normal.x<-.99&&wall.point.x>1.784&&wall.point.x<1.81)
 const revision=map.version
 show.animate(0,0,1,0)
 show.animate(4,.97,1,0,.4)
 assert(material.color.r<.05)
 show.animate(0,0,1,0)
 assert.equal(material.color.r,1)
 assert.equal(map.version,revision)
 const disposed=[]
 for(const resource of [deck.geometry,material,map,boxes])resource.addEventListener('dispose',()=>disposed.push(resource))
 show.dispose()
 show.dispose()
 assert.equal(disposed.length,4)
 assert.equal(new Set(disposed).size,4)
 assert.equal(show.p.parent,null)
 assert.equal(show.p.children.length,0)
 console.log('PASS · gantry before streaming',{high,draws,triangles,feet:feet.length,mapBytes:data.byteLength})
}
