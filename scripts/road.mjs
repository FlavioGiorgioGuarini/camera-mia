import assert from 'node:assert/strict'
import * as T from 'three'
import {gearbox,lanes,detour,roadEnd} from '../src/lib/crossing/forest-road.ts'
import {rearView} from '../src/lib/crossing/forest-rear.ts'
import {driver} from '../src/lib/crossing/forest-driver.ts'
import {windscreen} from '../src/lib/crossing/forest-wind.ts'
import {detours} from '../src/lib/crossing/forest-detour.ts'
import {vision} from '../src/lib/crossing/mars-beast.ts'
import {placeWitness} from '../src/lib/crossing/mars-launch.ts'

// Sample the rendered figure against the full width of the riding lanes.
// The first gate can be cleared even when the entire view is obscured.
for(const high of [false,true]){
 const {lady,animate}=vision(new T.Group(),high)
 const bounds=new T.Box3()
 const approach=new T.Box3(new T.Vector3(-4,0,-12),new T.Vector3(4,2.5,2.2))
 for(const reduced of [false,true]){
  for(let i=0;i<=120;i++){
   const distance=i/6
   animate(distance/18,.91)
   placeWitness(lady,true,distance,reduced)
   if(reduced)assert(!lady.visible)
   if(!lady.visible)continue
   bounds.setFromObject(lady,true)
   assert(!bounds.containsPoint(new T.Vector3(0,1.72,1.97)))
   if(distance>=5)assert(!bounds.intersectsBox(approach),'Launch view obstructed at '+distance)
  }
  placeWitness(lady,false,0,reduced)
  assert(lady.visible&&lady.position.y===0&&lady.position.z===-10)
 }
}

// Use the same seven arrow cues as a player. A single input at the last
// board, a late tap, assistance and a missed stop have different outcomes.
for(const fps of [15,30,60,120]){
 function trip(mode){
  const step=gearbox(),dt=1/fps
  let next=0,z=94,loss=0,passed=0,hit=0,braked=false
  const mild=mode==='assist'
  for(let n=0;n<fps*40;n++){
   const last=next===lanes.length
   const press=mode==='tap'&&last&&!braked
   const right=mode==='straight'?0:lanes[next]??0
   const s=step(dt,right,mode==='back'&&last?-1:0,press,mild)
   assert.ok(s.z<=z&&s.z>=roadEnd&&Math.abs(s.x)<=3.4)
   if(s.hit!==-1)assert.equal(s.hit,hit++)
   if(s.pass!==-1)assert.equal(s.pass,passed++)
   if(braked)assert.ok(s.stopping)
   if(mild&&s.next===7)assert.ok(s.stopping)
   if(mode==='edge'&&s.next===6&&s.z-detour[6]<=2.18+14.1*dt){
    const edge=step(dt,right,0,true,false)
    assert.equal(edge.pass,6)
    assert.ok(edge.stopping)
    return
   }
   next=s.next;z=s.z;braked=s.stopping;loss+=s.damage
   if(s.done){
    assert.equal(z,roadEnd)
    assert.equal(next,7)
    if(mode==='straight'){assert.equal(hit,7);assert.ok(loss>1200)}
    else{
     assert.equal(passed,7)
     assert.equal(loss,mode==='miss'?260:0)
     assert.equal(s.rolling<6,mode!=='miss')
    }
    return
   }
  }
  assert.fail('Road never ended')
 }
 for(const mode of ['tap','back','assist','miss','straight','edge'])trip(mode)
}
for(const high of [false,true]){
 const scene=new T.Scene(),car=new T.Group(),wheel=new T.Group()
 scene.add(car);car.add(wheel)
 const camera=new T.PerspectiveCamera(65,393/852,.02,256)
 camera.position.set(-.382,1.315,-.074)
 const mirror=rearView({high,scene,camera},car)
 const hands=driver(wheel,high),rain=windscreen(car,high)
 const gates=detours(scene,new T.Texture(),detour,lanes,high)
 gates.update(0,.01,94,false)
 assert.ok(gates.barriers[0].visible&&!gates.barriers[6].visible)
 gates.hit(0,1,true)
 assert.equal(gates.barriers[0].visible,false)
 gates.hit(1,-1,false)
 for(const dir of [-1,0,1]){
  wheel.rotation.z=-dir*.71
  hands.update(dir,.8,4,false)
  rain.update(1+dir,35,false)
  gates.update(1,.15,42,false)
  scene.updateMatrixWorld(true)
  scene.traverse(o=>{
   assert.ok(o.matrixWorld.elements.every(Number.isFinite))
   if(o.isMesh)assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
  })
 }
 let active,draws=0,target,released=false
 const r={
  initRenderTarget(t){target=t;t.addEventListener('dispose',()=>{released=true})},
  getRenderTarget(){return active},
  setRenderTarget(t){active=t},
  compile(){assert.equal(active,target)},
  render(s,c){
   assert.equal(s,scene);assert.equal(c.aspect,3)
   assert.equal(active,target)
   s.traverseVisible(o=>assert.notEqual(o.material?.map,target.texture))
   if(++draws===1)throw Error('interrupted pass')
  }
 }
 const prior=active={}
 mirror.warmup(r)
 assert.equal(active,prior)
 assert.equal(target.width,high?480:288)
 assert.equal(target.texture.repeat.x,-1)
 mirror.update(1,.016,-1,4,false)
 assert.throws(()=>mirror.draw(r),/interrupted pass/)
 assert.equal(active,prior)
 mirror.update(2,.016,1,7,true,1)
 mirror.draw(r);mirror.draw(r)
 assert.equal(draws,2)
 camera.aspect=852/393
 mirror.update(2,.016,1,7,true,1)
 mirror.draw(r)
 mirror.idle();mirror.draw(r)
 assert.equal(draws,3)
 assert.equal(active,prior)
 mirror.dispose();assert.ok(released)
}
// Project every point of the housing through the chase camera, including
// the braking extremes. Leave the centre lane clear on wide displays.
const scene=new T.Scene(),car=new T.Group()
scene.add(car)
const camera=new T.PerspectiveCamera()
const rear=rearView({scene,camera,high:true},car)
const panel=car.getObjectByName('Rear glass').children[0].children[0]
for(const [width,height] of [[1440,900],[1920,1080],[390,844],[820,1180],[854,392],[1280,960]]){
 const bounds=new T.Box3()
 camera.aspect=width/height;camera.fov=width<660?79:68;camera.updateProjectionMatrix()
 for(const steer of [-1,0,1])for(const bob of [-.026,0,.026]){
  camera.position.set(-.382,1.315+bob,-.074)
  camera.lookAt(.69*steer,1.57,-18);camera.updateMatrixWorld()
  rear.update(1,.016,-1,4,false)
  scene.updateMatrixWorld()
  const a=panel.geometry.attributes.position
  for(let i=0;i<a.count;i++)bounds.expandByPoint(new T.Vector3().fromBufferAttribute(a,i).applyMatrix4(panel.matrixWorld).project(camera))
 }
 assert.ok(bounds.min.x>-.98&&bounds.max.x<.98,'mirror cropped sideways on '+width)
 assert.ok(bounds.min.y>.10&&bounds.max.y<.85,'mirror clips roof or horizon on '+width)
 if(width/height>=1.55)assert.ok(bounds.min.x>.12,'mirror crosses the approach on '+width)
}
rear.dispose()
console.log('Salt Road · both profiles, 7 detours, brake timing, mirror lifecycle and cockpit geometry OK')
