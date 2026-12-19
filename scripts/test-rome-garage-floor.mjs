import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {garageFloor} from '../src/lib/crossing/rome-garage-floor.ts'

// Parse the original factory geometry in Node. No image decoding or renderer
// is needed to check the contacts against the actual concrete triangles.
globalThis.self=globalThis
globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}})
const data=readFileSync(new URL('../public/crossing/garage/factory.glb',import.meta.url))
const {scene}=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')
scene.rotation.y=Math.PI/2;scene.scale.setScalar(2.45);scene.position.set(3.46,0,-3.18)
scene.updateMatrixWorld(true)
const ids=['ferrari','diablo','dodge','panda','twingo']
const floor=scene.getObjectByProperty('isMesh',true).parent.children.find(o=>o.material?.name==='Material.001')
assert(floor?.isMesh,'factory floor not found')
const pose=new T.Vector3(),down=new T.Vector3(0,-1,0)
for(const high of [false,true]){
 const slots=ids.map((id,i)=>{
  const slot=new T.Group(),card=new T.Object3D()
  slot.position.x=(2-i)*5.25;slot.rotation.y=-.49
  card.name='Preview '+id;card.visible=false;slot.add(card);slot.updateMatrixWorld()
  return slot
 })
 const tick=garageFloor(scene,slots,high)
 const shader={uniforms:{},vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader}
 floor.material.onBeforeCompile(shader)
 assert.match(shader.fragmentShader,/^#define STANDARD/m,'keep the Three.js preprocessor directive on its own line')
 const {axles:{value:axles},paintTint:{value:tint},bays:{value:bays}}=shader.uniforms
 assert.equal(shader.fragmentShader.includes('#define GARAGE_DETAIL'),high)
 assert.equal(floor.material.map.anisotropy,high?4:2)
 tick()
 assert(axles.every(track=>track.x===0),'no shadow before the card becomes visible')
 for(const slot of slots)slot.children[0].visible=true
 tick()
 let n=0
 for(const [i,slot] of slots.entries()){
  const a=axles[i]
  assert(a.x>0&&a.z>0&&a.y<0&&a.w>0)
  for(const s of [-1,1])for(const front of [true,false]){
   const x=s*(front?a.x:a.z),z=front?a.y:a.w
   pose.set(x,.075,z).applyMatrix4(slot.matrixWorld)
   const hit=new T.Raycaster(pose,down,0,.2).intersectObject(scene,true)[0]
   assert.equal(hit?.object.id,floor.id);assert(Math.abs(hit.point.y)<.003)
   const bay=Math.floor((pose.x-bays.x)/bays.y+.5)
   assert.equal(bay,i)
   const dx=pose.x-(bays.x+bay*bays.y)
   assert(Math.abs(bays.z*dx-bays.w*pose.z-x)<1e-6)
   assert(Math.abs(bays.w*dx+bays.z*pose.z-z)<1e-6)
   n++
  }
 }
 assert.equal(n,20)
 assert(axles[2].w-axles[2].y>axles[3].w-axles[3].y,'distinct wheelbases')
 const model=new T.Group(),front=new T.Group(),rear=new T.Group()
 front.name='WheelFL';rear.name='WheelRL'
 front.position.set(-.791,.36,-1.388);rear.position.set(-.812,.34,1.485)
 const coat=new T.MeshStandardMaterial({color:0xaa1133});coat.name='Carpaint'
 model.add(front,rear,new T.Mesh(new T.BoxGeometry(),coat))
 slots[2].clear().add(model);tick()
 assert.deepEqual(axles[2].toArray(),[.791,-1.388,.812,1.485])
 assert(tint[2].equals(coat.color))
 coat.color.setHex(0x1155cc);tick()
 assert(tint[2].equals(coat.color))
 assert.equal(model.children.length,3)
 model.removeFromParent();tick()
 assert.equal(axles[2].x,0);assert.equal(tint[2].getHex(),0)
 assert.equal(coat.color.getHex(),0x1155cc)
 console.log('PASS · Rome garage',high?'detail':'light','· 20 floor contacts, cold cards, live hubs, paint and transfer')
}
