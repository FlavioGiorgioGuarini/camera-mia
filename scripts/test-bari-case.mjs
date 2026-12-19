// Three geometry only. No renderer, network, assets or chapter state.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks,stripTypeScriptTypes} from 'node:module'
import * as T from 'three'

const file=new URL('../src/lib/crossing/bari-case.ts',import.meta.url)
const relief=new URL('./bari-relief.ts',file)
const hook=registerHooks({
 resolve(id,context,next){
  return next(context.parentURL===file.href&&id==='./bari-relief'?'./bari-relief.ts':id,context)
 },
 load(url,context,next){
  if(url!==relief.href)return next(url,context)
  return {format:'module',shortCircuit:true,source:stripTypeScriptTypes(readFileSync(relief,'utf8'),{mode:'transform'})}
 }
})
const {grain}=await import(relief)
const {reliquary}=await import(file)
hook.deregister()

const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const box=(x,y,z,w,h,d)=>new T.Box3().setFromCenterAndSize(v(x,y,z),v(w,h,d))
const near=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' vs '+b)
for(const high of [false,true]){
 const root=new T.Group(),camera=new T.PerspectiveCamera(68,837/412,.04,350)
 const texture=grain(),pose=reliquary(root,high,texture),body=root.children[0]
 const get=name=>body.getObjectByName(name)
 const pair=name=>body.children.filter(m=>m.name===name)
 const lid=get('Coperchio'),hands=get('Guanti'),tabs=pair('Fermo'),thumbs=pair('Pollice')
 assert.equal(tabs.length,2)
 assert.equal(thumbs.length,2)
 let draws=0,triangles=0
 root.traverse(m=>{
  if(!m.isMesh)return
  draws++
  triangles+=m.geometry.index.count/3
  for(const a of Object.values(m.geometry.attributes))assert(a.array.every(Number.isFinite))
  assert.equal(m.material.map,texture)
 })
 assert(draws<=9&&triangles<=(high?23000:14500))
 assert.equal(get('Pelle · dorso').material.bumpMap,high?texture:null)
 const p=v(),glove=hands.geometry.attributes.position
 const base=box(0,-.016,0,.82,.105,.514)
 let worst=0
 for(const sign of [-1,1]){
  const corner=box(sign*.375,-.018,.224,.078,.11,.078)
  const tips=[Infinity,Infinity,Infinity,Infinity]
  for(let i=0;i<glove.count;i++){
   p.fromBufferAttribute(glove,i)
   if(p.x*sign<=0)continue
   assert(!base.containsPoint(p)&&!corner.containsPoint(p),'glove entered case')
   for(let j=0;j<4;j++)if(p.y>-.081&&Math.abs(p.z-(.224-.042*j))<.021){
    tips[j]=Math.min(tips[j],base.distanceToPoint(p),corner.distanceToPoint(p))
   }
  }
  worst=Math.max(worst,...tips)
 }
 assert(worst<.002,'unsupported finger')
 const padToTab=new T.Matrix4(),lip=box(0,.066,.012,.051,.019,.016)
 let gap=0,overlap=0
 const tick=(t,reduced=false,opening=true)=>{
  const fit=pose(camera,1/60,t,opening,reduced)
  root.updateMatrixWorld(true)
  return fit
 }
 for(const reduced of [false,true]){
  let angle=0
  for(let j=0;j<=264;j++){
   const age=j/100
   tick(age,reduced)
   near(lid.position.y,.039);near(lid.position.z,-.257)
   if(age<=.21)near(lid.rotation.x,0)
   if(age>=.85)near(lid.rotation.x,-1.52)
   assert(lid.rotation.x<=angle+1e-7)
   angle=lid.rotation.x
   if(reduced)near(body.rotation.z,0)
   if(age<.05)near(tabs[1].rotation.x,0)
   if(age>=.21)for(const tab of tabs)near(tab.rotation.x,1.79)
  }
  assert(body.position.y<-1.5)
 }
 // Compare vertices with the latch's enclosing box, in its own moving
 // frame. Allow one millimetre of compression at the bevel of the glove.
 for(let hand=0;hand<2;hand++){
  const thumb=thumbs[hand],tab=tabs[hand],positions=thumb.geometry.attributes.position
  for(let j=0;j<=64;j++){
   tick(hand*.05+j*.16/64)
   padToTab.copy(tab.matrix).invert().multiply(thumb.matrix)
   let contact=Infinity
   for(let i=0;i<positions.count;i++){
    p.fromBufferAttribute(positions,i).applyMatrix4(padToTab)
    contact=Math.min(contact,lip.distanceToPoint(p))
    overlap=Math.max(overlap,Math.min(.0255-Math.abs(p.x),.0095-Math.abs(p.y-.066),.008-Math.abs(p.z-.012)))
   }
   gap=Math.max(gap,contact)
  }
 }
 assert(gap<.0036&&overlap<.00125,'thumb fit '+gap+' '+overlap)
 for(const [w,h,fov] of [[837,412,68],[390,844,79],[1280,720,68],[960,540,68],[736,337,68],[768,1024,68],[1366,768,68]]){
  camera.aspect=w/h;camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld()
  const framing=pose(camera,.016,0,false,true,h)
  root.updateMatrixWorld(true)
  near(body.position.y,framing.y)
  for(const tab of tabs){
   const q=tab.localToWorld(v(0,.066,.012)).project(camera)
   assert(Math.abs(q.x)<.85&&Math.abs(q.y)<.9)
  }
  const handle=body.localToWorld(v(0,-.044,.322)).project(camera)
  assert((1-handle.y)*h/2<h-(h<=520?64:84),'handle covered by actions at '+w+'×'+h)
  for(const s of [-1,1]){
   const rim=[]
   for(let i=0;i<glove.count;i++){
    p.fromBufferAttribute(glove,i)
    if(p.x*s>0&&p.z>.59)rim.push(hands.localToWorld(p).project(camera).clone())
   }
   assert(rim.length>=12&&(rim.every(v=>v.y< -1)||rim.every(v=>s*v.x>1)),
    'exposed sleeve at '+w+'×'+h)
  }
 }
 console.log(high?'high':'low',draws,'meshes,',triangles,'triangles, fingers within',(worst*1000).toFixed(2),
  'mm, latch box gap / compression',(gap*1000).toFixed(2),(overlap*1000).toFixed(2),'mm')
 texture.dispose()
}
