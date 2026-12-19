import assert from 'node:assert/strict'
import * as T from 'three'
import {gearbox,lanes,detour,roadEnd} from '../src/lib/crossing/forest-road.ts'
import {pursuit,windshieldPass} from '../src/lib/crossing/forest-hunt.ts'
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

// Measure Artela's final root relative to the moving car, after the
// windshield approach. The shoulder path alone misses this recoil.
let peak=0,oldPeak=0,peakGrip=0,previousGrip=0,frames=0,closest=Infinity,side=Infinity,maxAngular=0
for(const fps of [15,18,30,60,120])for(const profile of ['normal','mild','reduced']){
 const dt=1/fps,mild=profile==='mild',reduced=profile==='reduced'
 for(const steer of [0,-1,1,'gates']){
  const drive=gearbox(),pass=windshieldPass(),raw=pursuit()
  let prev,next=0,lunged=false
  for(let i=1;i<=fps*35;i++){
   const car=drive(dt,steer==='gates'?lanes[next]??0:steer,0,next===lanes.length,mild)
   next=car.next
   const brake=car.brake>0,remaining=car.z-roadEnd,r=raw(i/fps,dt,brake)
   const p=pass(i/fps,dt,brake,car.x,remaining,mild,reduced)
   const ease=T.MathUtils.smoothstep,ahead=ease(-r.z,4.6,10.2)
   assert(Math.abs(ahead-p.ahead)<1e-12,'warning cue shifted')
   if(mild||reduced||remaining<=16)assert.equal(p.snatch,0)
   if(p.snatch>.97)lunged=true
   if(Math.abs(p.z)<2.6)side=Math.min(side,Math.abs(p.x))
   closest=Math.min(closest,Math.hypot(p.x-car.x+.382,p.z+.074))
   // Previous nested easing used the last part of the turn for the full attack.
   const grab=mild||reduced?0:ease(ahead,.72,1)*ease(remaining,16,24)
   const reach=ahead*(mild?.21:.73)+.21*grab
   const x=r.x*(1-.82*reach)+car.x*.77*reach,z=r.z+2.6*reach+4.4*grab
   if(prev&&remaining>19){
    frames++
    oldPeak=Math.max(oldPeak,fps*Math.hypot(x-prev.x,z-prev.z))
    peak=Math.max(peak,fps*Math.hypot(p.x-prev.p.x,p.z-prev.p.z))
    previousGrip=Math.max(previousGrip,fps*Math.abs(grab-prev.grab))
    peakGrip=Math.max(peakGrip,fps*Math.abs(p.snatch-prev.p.snatch))
    const turn=p.turn-prev.p.turn
    maxAngular=Math.max(maxAngular,Math.abs(Math.atan2(Math.sin(turn),Math.cos(turn)))*fps)
   }
   prev={x,z,p,grab}
   if(car.done)break
  }
  assert.equal(lunged,!mild&&!reduced)
 }
}
assert(peak<25&&peak<.4*oldPeak&&peakGrip<5&&peakGrip<.4*previousGrip)
assert(closest>1.6&&side>5&&maxAngular<9)
console.log('Salt Road pass',{frames,oldPeak,peak,previousGrip,peakGrip,closest,side,maxAngular})
// No collisions or steering here, so all rates see the same continuous path.
const series=hz=>{
 const pass=windshieldPass(),samples=[]
 for(let i=1;i<=16*hz;i++){
  const p=pass(i/hz,1/hz,false,0,100,false,false)
  if(i%(hz/3)===0)samples.push(p)
 }
 return samples
}
const reference=series(120)
let error=0,peakYaw=0,gripError=0
for(const hz of [15,18,30,60]){
 const poses=series(hz)
 poses.forEach((p,i)=>{
  const ref=reference[i]
  error=Math.max(error,Math.hypot(p.x-ref.x,p.z-ref.z))
  gripError=Math.max(gripError,Math.abs(p.snatch-ref.snatch))
  peakYaw=Math.max(peakYaw,Math.abs(p.turn-ref.turn))
 })
}
assert(error<.03&&peakYaw<.013&&gripError<.007)
console.log('Overtake, 15–60 vs 120 Hz',{error,peakYaw,gripError})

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
