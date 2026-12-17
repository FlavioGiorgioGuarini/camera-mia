import {follow} from '../src/lib/look.ts'
import {BoxGeometry,Group,Mesh,MeshBasicMaterial,PerspectiveCamera,Vector3} from 'three'
import {passenger,lanternTargets} from '../src/lib/crossing/ferry-look.ts'
import {ferry} from '../src/lib/crossing/ferry.ts'
import {strict as assert} from 'node:assert'
import {labels} from '../src/lib/crossing/messages.ts'
const editions='ar en es fr he it ja ko pl pt-BR ru sw uk zh-Hans'.split(' ').map(labels)
for(const key of ['startSea','restartSea','lock']){
 const words=editions.map(e=>e[key])
 assert(words.every(Boolean)&&new Set(words).size===14,key)
}
// Spanish and Brazilian Portuguese share the heading “Capítulos”.
assert(editions.every(e=>e.chapters&&e.names[0]&&e.prologue&&e.startSea!==e.restartSea))
assert.equal(labels('it').chapters,'Capitoli')
const c = new PerspectiveCamera()
for(const x of [-55,55])for(const y of [-55,55])for(const view of ['room','archive','domain']){
 const d=follow(x,y,1,view==='domain'?-1:1)
 if(view==='room') c.lookAt(Math.cos(d.yaw)*Math.cos(d.pitch),Math.sin(d.pitch),Math.sin(d.yaw)*Math.cos(d.pitch))
 else c.rotation.set(d.pitch,view==='domain'?d.yaw:-d.yaw,0,'YXZ')
 const dir=c.getWorldDirection(new Vector3())
 assert.equal(Math.sign(view==='room'?dir.z:dir.x),Math.sign(x))
 assert.equal(Math.sign(dir.y),-Math.sign(y))
}
console.log('12/12 directional camera projections')

// Project from a rolling boat rather than a fixed world-space camera.
const rest=()=>c.rotation.set(.16,-.21,.13,'YXZ')
for(const hz of [30,60,120])for(const reduced of [true,false]){
 rest()
 const base=c.quaternion.clone(),head=passenger()
 const tick=(t,active)=>{rest();head.face(c,t,1/hz,active,reduced)}
 tick(0,false)
 assert(c.quaternion.equals(base))
 const move=follow(160,-90,1,-1)
 head.turn(move.yaw,move.pitch)
 for(let i=0;i<2*hz;i++)tick(8+i/hz,true)
 const dir=c.getWorldDirection(new Vector3()).applyQuaternion(base.clone().invert())
 assert(dir.x>.48&&dir.y>.29,'drag up and right relative to the moving camera')
 for(let i=0;i<5*hz;i++)tick(10+i/hz,false)
 if(!reduced)assert(c.quaternion.angleTo(base)<.001,'return to guide')
 head.turn(-400,200)
 for(let i=0;i<hz;i++)tick(63+i/hz,true)
 assert(c.quaternion.angleTo(base)<1.6,'bounded angle')
 for(let i=0;i<=4*hz;i++)tick(64+i/hz,true)
 assert(c.quaternion.equals(base),'no head offset at wave')
}
const lamp=new Group(),mast=new Group(),guide=new Group()
const wall=new Mesh(new BoxGeometry(1,1,.2),new MeshBasicMaterial())
guide.add(wall)
c.rotation.set(0,0,0)
const hit=lanternTargets(c,lamp,mast,guide)
for(const [width,height] of [[320,568],[393,735],[810,1080],[1440,900],[844,390]]){
 c.aspect=width/height;c.fov=width<height?83:55;c.updateProjectionMatrix()
 lamp.position.set(-.3,0,-1);mast.position.set(0,0,-20)
 wall.position.z=-2;guide.updateMatrixWorld()
 assert(!hit.hit(width/2,height/2,width,height),'solid guide occludes mast light')
 wall.material.opacity=.6
 assert(hit.hit(width/2+21,height/2,width,height),'touch target survives portrait and rotation')
 wall.material.opacity=1
 mast.position.z=20
 assert(!hit.hit(width/2,height/2,width,height),'behind camera')
 mast.position.set(70,0,-20)
 assert(!hit.hit(width-1,height/2,width,height),'outside screen')
 mast.position.set(7,0,-20)
 assert(hit.pan(lamp)<0&&hit.pan(mast)>0)
 c.rotation.y=-.62
 assert(hit.pan(mast)<0,'sound follows the passenger’s point of view')
 c.rotation.y=0
 lamp.position.x=0
 assert(hit.hit(width/2,height/2,width,height),'near lantern')
 lamp.position.x=-.3
}
const hints='ar en es fr he it ja ko pl pt-BR ru sw uk zh-Hans'.split(' ').map(lang=>ferry(lang).look)
assert(hints.every(Boolean)&&new Set(hints).size===14)
console.log('Ferry · head turns at 30/60/120 Hz, five viewports, signals, stereo and localized hints')
