import { strict as assert } from 'node:assert'
import { Group, PerspectiveCamera, Raycaster, Vector2, Vector3 } from 'three'
import { liquidLayer, gateClock, opening, rendezvous } from '../src/lib/sluice.ts'
import { impulses } from '../src/lib/mercury.ts'
import { dropPitch, returns } from '../src/lib/mercury-audio.ts'
import { pool } from '../src/lib/portal.ts'

// A long task must never skip the approach. Release the game only after
// the last aligned frame has been rendered, including at a low refresh rate.
for (const fps of [20, 30, 60, 120]) {
  const gate = gateClock()
  let released = false
  gate.ready.then(() => released = true)
  assert.equal(gate.advance(-1), 0)
  assert(gate.advance(2) < .04)
  gate.painted()
  for (let i=0; i<fps*2 && !gate.canOpen; i++) gate.advance(1/fps)
  await Promise.resolve()
  assert(!released && gate.canOpen)
  gate.painted()
  await gate.ready
  assert(released)
  assert(gate.peel(2,.89) < .06)
  for (let i=0; i<fps*2; i++) gate.peel(1/fps,.89)
  assert.equal(gate.peel(0,.89), 1)
  gate.cancel()
  assert(!gate.canOpen)
}
// A sustained 10 fps used to stretch a 1.18 s approach to 2.7 s.
for (const fps of [10, 15, 20, 24, 60]) {
  const gate = gateClock()
  let approach=0, reveal=0, aperture=0
  while(approach<fps*3 && !gate.canOpen){ gate.advance(1/fps); approach++ }
  while(reveal<fps*3 && aperture<1){
    aperture=gate.peel(1/fps,.89); reveal++
  }
  assert(approach/fps>=1.18 && approach/fps<=1.18+2.2/fps)
  assert(reveal/fps>=.89 && reveal/fps<=.89+2.2/fps)
}
const stalled = gateClock()
for (let i=0;i<4;i++) stalled.advance(.1)
const normal=stalled.advance(.016)
assert(stalled.advance(5)-normal < .04)
const cancelled = gateClock()
cancelled.advance(.04)
cancelled.cancel()
await cancelled.ready
assert(!cancelled.canOpen)

// The last polygon edge, including the straight chords, clears the corners.
for (const aspect of [320/700,393/675,1,16/9,844/390,3.1]) {
  const vertices = opening(1,aspect).slice(8,-1).split(',').map(p => {
    const [x,y] = p.split(' ').map(parseFloat)
    return [(x/50-1)*aspect,y/50-1]
  })
  assert.equal(vertices.length,112)
  for (const [i,[x,y]] of vertices.entries()) {
    const [a,b] = vertices[(i+1)%vertices.length]
    const dx = a-x, dy = b-y
    const u = Math.max(0, Math.min(1,-(x*dx+y*dy)/(dx*dx+dy*dy)))
    assert(Math.hypot(x+u*dx,y+u*dy) > Math.hypot(aspect,1))
  }
  for(const fov of [46,58,72]) {
    const half = (rendezvous(aspect,fov)+.018)*Math.tan(fov*Math.PI/360)
    assert(half<.56 && half*aspect<.306)
  }
}
const wake = impulses()
assert(wake.tap(0,0))
wake.tick(.05)
assert(!wake.tap(.02,0))
for (let i=1;i<=4;i++) {
  wake.tick(.07)
  assert(wake.tap(.21*i,0))
}
assert(wake.points.every(v => v.x > 0 && v.z <= .211))
// A tap between two 10 fps frames uses only the elapsed time since contact.
// Simulated movement stays capped while the sound and wake finish together.
{
 let now=8
 const frame=new Group(),camera=new PerspectiveCamera(60,.56,.01,200)
 const panel=pool(frame,true,false,()=>now)
 const fields=frame.children.find(m=>m.userData.liquid).material.uniforms
 camera.position.z=.8;camera.updateMatrixWorld()
 panel.tick(.06,camera)
 now+=.08
 assert(panel.touch(new Vector2(.5,.5)))
 for(let i=0;i<4;i++){
  now=8.1+i*.1
  panel.tick(.06,camera)
  assert(Math.abs(fields.wake.value[0].z-(.02+.1*i))<1e-8)
 }
 assert(fields.wake.value[0].z>returns[1]/dropPitch(.5))
 assert(Math.abs(fields.time.value-.8)<1e-8)
}
for (const still of [false,true]) {
  const frame = new Group(), camera = new PerspectiveCamera(60,.56,.01,200)
  const panel = pool(frame,true,still)
  const film = frame.children.find(m => m.userData.liquid)
  const drops = frame.children.find(m => m.isInstancedMesh)
  assert(film.layers.test(camera.layers)&&drops.layers.test(camera.layers))
  camera.layers.set(liquidLayer)
  assert(film.layers.test(camera.layers)&&drops.layers.test(camera.layers))
  assert(!frame.layers.test(camera.layers))
  camera.layers.set(0)
  const fields = film.material.uniforms
  const desk=new Group(),amber=new Group()
  desk.position.x=1.55;desk.rotation.y=-Math.PI/2
  amber.position.set(.234,.15,-.174);desk.add(amber)
  panel.light(.28,.65,.82,amber)
  assert.equal(drops.material.uniforms.studio,fields.studio)
  assert.equal(drops.material.uniforms.basis,fields.basis)
  assert.deepEqual(fields.studio.value.toArray(),[.28,.65,.82,0])
  const lamp=fields.amberSource.value
  assert(Math.abs(lamp.x-1.724)<1e-6&&Math.abs(lamp.z-.234)<1e-6)
  camera.position.z = .8
  camera.updateMatrixWorld()
  frame.updateMatrixWorld()
  panel.touch(new Vector2(.35,.8))
  panel.tick(.1,camera)
  assert.equal(fields.time.value,still ? .5 : .6)
  assert.equal(fields.wake.value[0].z,still?9:.1)
  assert.equal(drops.count,20)
  // The axis-aligned case has no cell boundary crossing in either axis.
  // The ray must also stop at the edge for a skim along the surface.
  const cast=new Raycaster(new Vector3(0,0,.8),new Vector3(0,0,-1),0,1)
  const direct=cast.intersectObject(film)
  assert.equal(direct.length,1)
  assert(direct[0].uv.distanceTo(new Vector2(.5,.5))<1e-6)
  cast.far=direct[0].distance-.0001
  assert.equal(cast.intersectObject(film).length,0)
  cast.near=direct[0].distance+.0001;cast.far=2
  assert.equal(cast.intersectObject(film).length,0)
  cast.near=0
  cast.set(new Vector3(-1,0,.038),new Vector3(1,0,0))
  assert.equal(cast.intersectObject(film).length,0)
  cast.set(new Vector3(0,0,.044),new Vector3(0,0,-1))
  assert.equal(cast.intersectObject(film).length,1)
  cast.set(new Vector3(-.2,.1,-.3),new Vector3(0,0,1))
  const back=cast.intersectObject(film)[0]
  assert(back&&back.object===film&&Math.abs(back.point.x+.2)<1e-7)
  cast.ray.origin.x=.31
  assert.equal(cast.intersectObject(film).length,0)
  panel.quality(false)
  assert.equal(drops.count,42)
  assert.equal(film.geometry.parameters.widthSegments,96)
  panel.dive(1,.31,camera.aspect)
  assert.equal(fields.studio.value.w,1)
  panel.tick(.033,camera)
  assert(drops.visible && drops.instanceMatrix.array.every(Number.isFinite))
  panel.quality(true)
  assert.equal(film.geometry.parameters.widthSegments,48)
  panel.dive(1,1,camera.aspect)
  panel.tick(.1,camera)
  assert(!drops.visible)
  const before = fields.time.value
  camera.rotation.y=Math.PI
  camera.updateMatrixWorld()
  panel.tick(.1,camera)
  assert.equal(fields.time.value,before)
}
// Follow two independent impacts in mirror-local metres. A dropped frame
// must not throw a particle farther, or delay its return to the film.
for(const lite of [true,false]){
 const frame=new Group(),camera=new PerspectiveCamera(60,.56,.01,200)
 camera.position.z=.86
 camera.updateMatrixWorld()
 const panel=pool(frame,lite,false)
 const drops=frame.children.find(m=>m.isInstancedMesh)
 const at=i=>new Vector3().fromArray(drops.instanceMatrix.array,16*i+12)
 const origin=new Vector2(.28,.65)
 const duration=returns[0]/dropPitch(origin.y)
 assert(panel.touch(origin))
 panel.tick(0,camera)
 assert(at(0).distanceTo(new Vector3(-.44*.306,.3*.56,.012))<1e-6)
 panel.tick(duration/2,camera)
 const peak=at(0)
 assert(Math.abs(peak.z-(.012+4.3*duration*duration/4))<1e-6)
 assert(panel.touch(new Vector2(.73,.43)))
 for(let i=0;i<5;i++)panel.tick((duration/2-.001)/5,camera)
 assert(at(0).z<.014&&at(1).z>.04&&at(1).x>0)
 assert(at(4).z>.025,'second return must lag the first')
 panel.tick(.7,camera)
 const idle=new Group(),control=pool(idle,lite,false)
 control.tick(duration-.001+.7,camera)
 const other=idle.children.find(m=>m.isInstancedMesh)
 assert(drops.instanceMatrix.array.every((n,i)=>Math.abs(n-other.instanceMatrix.array[i])<1e-6))
}
console.log('PASS · liquid gate timing, aperture, impulses, drop trajectories, tier switch and culling')
