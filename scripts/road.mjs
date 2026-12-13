import assert from 'node:assert/strict'
import * as T from 'three'
import {gearbox,lanes,detour,roadEnd} from '../src/lib/crossing/forest-road.ts'
import {rearView} from '../src/lib/crossing/forest-rear.ts'
import {driver} from '../src/lib/crossing/forest-driver.ts'
import {windscreen} from '../src/lib/crossing/forest-wind.ts'
import {detours} from '../src/lib/crossing/forest-detour.ts'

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
console.log('Salt Road · both profiles, 7 detours, brake timing, mirror lifecycle and cockpit geometry OK')
