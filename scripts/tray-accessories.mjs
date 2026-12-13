import {strict as assert} from 'node:assert'
import {Box3,Group} from 'three'
import {drawerMotion,trayAccessories} from '../src/lib/tray-accessories.ts'
import {ergonomic} from '../src/lib/mouse.ts'

for(const lite of [true,false]){
 const tray=new Group()
 const controls=trayAccessories(tray,lite)
 assert.equal(controls.remote.userData.id,'lamp')
 assert.equal(controls.power.parent,controls.remote)
 const items=[...tray.children]
 assert.equal(items.length,3)
 const finishes=new Set()
 tray.traverse(m=>{
  if(!m.isMesh)return
  finishes.add(m.material)
  const {position,normal,uv,color}=m.geometry.attributes
  for(const a of [position,normal,uv,color]){
   assert.equal(a.count,position.count)
   assert(a.array.every(Number.isFinite))
  }
 })
 assert.equal(finishes.size,3)
 const mouse=new Group()
 tray.add(mouse)
 ergonomic(mouse,lite)
 const bounds=g=>new Box3().setFromObject(g,true)
 const surface=-.086-.026+.022/2
 let clearance=Infinity
 // Check the 290 mm of runner travel and the full mouse rotation in both
 // directions. Conservative world boxes include the corners of rotated packs.
 for(let i=0;i<=58;i++){
  const t=i/58
  tray.position.set(0,-.086,.16+.29*t)
  tray.updateMatrixWorld(true)
  const [remote,green,white]=items.map(bounds)
  for(const [j,b] of [remote,green,white].entries()){
   assert(Math.abs(b.min.y-surface)<1e-7,items[j].name+' is off the tray')
   assert(b.max.y<-.020,'Desktop collision')
   assert(b.min.z>tray.position.z-.170&&b.max.z<tray.position.z+.168,'Beyond tray lip')
   assert(b.min.x>-.654&&b.max.x<.654,'Runner collision')
  }
  assert(remote.max.x<-.223&&green.min.x>.223,'Keyboard collision')
  clearance=Math.min(clearance,white.min.x-green.max.x)
  mouse.rotation.y=.74*t
  mouse.position.set(.357,.01,.015)
  mouse.updateMatrixWorld(true)
  assert(Math.abs(bounds(mouse).min.y-surface)<1e-7,'Mouse feet')
  assert(bounds(mouse).max.x<green.min.x,'Mouse strikes packaging')
 }
 assert(clearance>.005,'Less than 5 mm of space between packages')
 console.log(lite?'Light':'Detailed','· remote and both sleeves on tray, minimum gap ≥',(1000*clearance).toFixed(2),'mm')
}

for(const fps of [20,30,60,120]){
 const slide=drawerMotion()
 for(let n=0;n<fps;n++){
  const position=slide(n<.2*fps||n>.5*fps,1/fps,false)
  assert(position>=.16&&position<=.45)
 }
 const extension=slide(true,.5,false)
 assert(extension>.4499)
 assert.equal(slide(false,0,true),.16)
 assert.equal(slide(true,0,true),.45)
 assert(Math.abs(slide(false,.18,false)-(.16+.29*(1+13*.18)*Math.exp(-13*.18)))<1e-8)
}
