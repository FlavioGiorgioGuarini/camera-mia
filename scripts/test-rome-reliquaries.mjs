import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks,stripTypeScriptTypes} from 'node:module'
import * as T from 'three'
const hooks=registerHooks({
 resolve(id,context,next){
  if(id.startsWith('.')&&!/\.\w+$/.test(id))id+='.ts'
  const result=next(id,context)
  if(id.endsWith('.json'))result.importAttributes={type:'json'}
  return result
 },
 load(url,context,next){
  if(!url.endsWith('/rome-art.ts'))return next(url,context)
  const source=stripTypeScriptTypes(readFileSync(new URL(url),'utf8'),{mode:'transform'})
  return {format:'module',shortCircuit:true,source}
 }
})
const art=await import('../src/lib/crossing/rome-art.ts')
const {onRoof,doorX,handoffX,thresholdPose,exitDuration}=await import('../src/lib/crossing/rome-rooftop.ts')
const {hypogeum}=await import('../src/lib/crossing/rome-hypogeum.ts')
const {vigil}=await import('../src/lib/crossing/rome-vigil.ts')
const {vaultAudio}=await import('../src/lib/crossing/rome-foley.ts')
const {shotClock}=await import('../src/lib/crossing/rome-clock.ts')
const {rideTimeline,descent,cablePoint,wheelAngle,landing}=await import('../src/lib/crossing/rome-sling.ts')
const {retort}=await import('../src/lib/crossing/rome-retort.ts')
const {rigLine}=await import('../src/lib/crossing/rome-cable.ts')
const {thresholdTime,sealTime}=await import('../src/lib/crossing/rome-entry.ts')
hooks.deregister()
const {passage,shards,Art,along}=art

// Exercise the actual number plates with a minimal canvas. Nothing is loaded.
const labels=[]
const pen={fillRect(){},strokeRect(){},fillText(s,x,y,max){
 assert.equal(this.textAlign,'center')
 assert.equal(x,this.canvas.width/2)
 assert(y>0&&y<this.canvas.height&&max>0&&max<this.canvas.width)
 labels.push(s)
},createRadialGradient(){return {addColorStop(){}}}}
globalThis.document={createElement:()=>({getContext(){return {...pen,canvas:this}}})}
const down=new T.Vector3(0,-1,0),ray=new T.Raycaster(new T.Vector3(),down,0,.8)
const m=new T.Matrix4(),v=new T.Vector3()
for(const high of [false,true]){
 labels.length=0
 const a=new Art(),route=new T.Group()
 const relics=art.reliquaries(a,route,high)
 for(const _ of a.flush()){}
 route.updateMatrixWorld(true)
 const tunnel=new T.Group()
 hypogeum(a,tunnel,high)
 const paving=tunnel.getObjectByName('Hypogeum · vault and paving')
 const shader={...T.ShaderLib.standard}
 paving.material.onBeforeCompile(shader)
 assert(shader.fragmentShader.includes('alongPath-pitch*station'))
 assert(shader.fragmentShader.includes('2.35*sin('))
 // A monotonic UV is not height. Check both spring lines and the crown
 // against the authored mesh, including stations on the sloping entry.
 const {position,uv}=paving.geometry.attributes
 let heightError=0
 for(let i=0;i<position.count;i++){
  const u=Math.abs(uv.getX(i))
  if(u<2.62)continue
  const arc=u-2.61
  const h=arc<=3.12?arc:3.12+2.35*Math.sin((arc-3.12)/2.46)
  const localHeight=position.getY(i)-passage.point(uv.getY(i)).y
  heightError=Math.max(heightError,Math.abs(h-localHeight))
 }
 assert(heightError<.00002)
 const plinths=route.children.find(o=>o.isInstancedMesh&&o.material===a.mats.wall)
 const markers=route.children.find(o=>o.isInstancedMesh&&o.material===a.mats.light)
 assert.equal(relics.length,12)
 assert.equal(markers.count,12)
 assert.deepEqual(labels,shards.map((_,i)=>String(i+1).padStart(2,'0')))
 let labelBytes=0,draws=0,triangles=0,maxGap=-Infinity,minLip=Infinity
 let offset=0,contact=0,clearance=Infinity
 const materials=new Set()
 route.traverse(o=>{
  if(!o.isMesh)return
  if(o.material.map?.isCanvasTexture){
   const {width,height}=o.material.map.image
   labelBytes+=width*height*4
   return
  }
  draws++
  triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.count??1)
 })
 for(const [i,d] of shards.entries()){
  const root=relics[i],pedestal=passage.point(d),hd=passage.heading(d)
  const base=along(pedestal,hd,0,i%2===0?1.13:-1.13)
  assert(root.position.distanceTo(base.clone().add(new T.Vector3(0,1.328,0)))<1e-6)
  // Probe all fourteen corners on the actual triangulated sloping deck.
  plinths.getMatrixAt(i*6,m)
  const verts=plinths.geometry.attributes.position
  for(let n=0;n<verts.count;n++){
   v.fromBufferAttribute(verts,n)
   if(v.y>0)continue
   v.applyMatrix4(m)
   ray.ray.origin.copy(v);ray.ray.origin.y+=.4
   const [hit]=ray.intersectObject(paving)
   maxGap=Math.max(maxGap,v.y-hit.point.y)
   minLip=Math.min(minLip,v.y+m.elements[5]-hit.point.y)
  }
  ray.ray.origin.copy(base);ray.ray.origin.y+=.4
  const [hit]=ray.intersectObject(paving)
  const centre=new T.Vector2((i%2?-1:1)*art.shardOffset,d)
  offset=Math.max(offset,centre.distanceTo(hit.uv))
  // Neither the mount nor the tunnel skin should obscure the target at
  // the existing pickup threshold, even on the first two steep stations.
  const eye=passage.point(d-2.92);eye.y+=1.6
  const sight=root.position.clone().sub(eye)
  const line=new T.Raycaster(eye,sight.clone().normalize(),0,sight.length())
  assert.equal(line.intersectObjects([paving,plinths],false).length,0)
  const socket=root.getObjectByName('socket-'+(i+1))
  const bone=root.getObjectByName('relic-'+(i+1)),cracks=root.getObjectByName('fissure-'+(i+1))
  assert.equal(cracks.parent,bone.parent)
  const label=bone.parent.parent.children.find(o=>o.material?.map?.isCanvasTexture)
  materials.add(socket.material)
  const fixed=socket.matrixWorld.clone()
  plinths.getMatrixAt(i*6+5,m)
  const top=m.elements[13]+m.elements[5]/2
  const foot=new T.Box3().setFromObject(socket,true)
  contact=Math.max(contact,Math.abs(top-foot.min.y))
  // Index line in the socket lines up with the illuminated rib on the side.
  markers.getMatrixAt(i,m)
  const rib=new T.Vector3().setFromMatrixPosition(m).sub(base)
  rib.y=0;rib.normalize()
  assert(rib.dot(new T.Vector3(1,0,0).transformDirection(fixed))>.99999)
  for(const reduced of [false,true])for(const angle of [0,.9,-2.1])for(const t of [Math.PI/2,1.5*Math.PI,0]){
   root.orient(angle,t/2.47,reduced)
   root.updateMatrixWorld(true)
   assert(socket.matrixWorld.equals(fixed))
   assert.equal(label.parent.rotation.y,angle)
   assert.equal(label.parent.rotation.z,0)
   assert(Math.abs(bone.parent.rotation.z-(reduced?0:.067*Math.sin(t)))<1e-8)
   clearance=Math.min(clearance,new T.Box3().setFromObject(bone,true).min.y-foot.max.y)
  }
 }
 console.log(high?'high':'lite',{draws,triangles,labelBytes,maxGap,minLip,offset,contact,clearance,heightError})
 assert(maxGap<0&&minLip>.019)
 assert(offset<.08&&contact<1e-6&&clearance>.04)
 assert.equal(materials.size,1)
 assert(draws<=40&&triangles<=(high?34332:22068))
 assert(labelBytes<=(high?4000000:1800000))
}
console.log('PASS · twelve plinths, paving, light and numeral alignment, tilt, comfort and draw budgets')

// Exercise the real instanced batches, independent of GPU speed.
delete globalThis.document
for(const high of [false,true]){
 const a=new Art(),scene=new T.Group(),build=art.amphitheatre(a,scene,high)
 let step=build.next()
 while(!step.done)step=build.next()
 const {route,fragment,door,sightlines}=step.value
 for(const _ of a.flush()){}
 scene.updateMatrixWorld(true)
 const tube=route.getObjectByName('Hypogeum · vault and paving')
 const camera=new T.PerspectiveCamera(67,1,.04,500)
 const count=at=>{
  sightlines(camera,at)
  let triangles=0
  scene.traverseVisible(mesh=>{
   if(mesh.isMesh)triangles+=(mesh.geometry.index?.count??mesh.geometry.attributes.position.count)/3*
    (mesh.isInstancedMesh?mesh.count:1)
  })
  assert(door.visible&&route.visible&&fragment.every(x=>x.visible))
  return Math.round(triangles)
 }
 const all=count(0)
 const roofScene=new T.Group(),roof=art.amphitheatre(a,roofScene,high,true)
 let ready=roof.next()
 while(!ready.done)ready=roof.next()
 for(const _ of a.flush()){}
 assert.equal(ready.value.fragment.length,0)
 assert(!roofScene.getObjectByName('Hypogeum · vault and paving'))
 let rooftop=0
 roofScene.traverseVisible(mesh=>{
  if(mesh.isMesh)rooftop+=(mesh.geometry.index?.count??mesh.geometry.attributes.position.count)/3*
    (mesh.isInstancedMesh?mesh.count:1)
 })
 assert(rooftop<all*.9)
 console.log('Rome rooftop restore · static triangles before frustum culling',{high,all,rooftop:Math.round(rooftop)})
 const portal=ready.value.terrace
 for(const side of [-1,1]){
  assert(!onRoof(doorX-4,6.28*side))
  assert(!onRoof(doorX-1.48,5*side))
  assert(onRoof(doorX-4,8.2*side))
  assert(onRoof(doorX-6.1,6.28*side))
 }
 assert(onRoof(doorX+.47,0)&&!onRoof(doorX+.44,0))
 const leaves=['L','R'].map(id=>portal.root.getObjectByName('CINE XVII · '+id))
 portal.move(0)
 assert(leaves.every(o=>o.rotation.y===0))
 assert(thresholdPose(.345).left>0&&thresholdPose(.345).right===0)
 for(let i=0;i<=120;i++){
  const {step,centre}=portal.move(exitDuration*i/120)
  const forward=(.46+centre)*(1-step)+(handoffX-doorX)*step
  if(forward>.19||forward< -1.65)continue
  assert.equal(centre,1)
  for(const node of leaves)assert(1.31*(1-Math.cos(node.rotation.y))>.36,'camera clearance')
 }
 assert(leaves[0].rotation.y>1.46&&leaves[1].rotation.y< -1.46)
 for(const aspect of [390/844,1.5,2.4]){
  camera.aspect=aspect
  camera.updateProjectionMatrix()
  camera.position.copy(passage.point(16))
  camera.position.y+=1.64
  camera.lookAt(passage.point(24))
  const inward=count(16)
  camera.position.set(85.1,1.37,.17)
  camera.lookAt(89.6,2.16,0)
  const turn=count(16)
  assert(inward<all*.24&&turn>inward&&turn<all*.5)
  const arc=count(art.rung/2)
  assert(arc>inward&&arc<all*.33)
  assert.equal(count(art.rung),all)
  assert.equal(count(0),all)
  if(aspect===1.5)console.log('Rome static triangles before frustum culling',{high,all,inward,turn})
 }
 // Rays from both sides of the path to the top, spring and foot of each
 // hidden opening must hit the lining first, even at the cutover distances.
 for(const d of [8.9,16,40,45,68,85,art.rung/2,art.rung-56]){
  for(const side of [-1.92,1.92]){
   const eye=along(passage.point(d),passage.heading(d),0,side)
   eye.y+=1.64
   for(const end of d<=40?[74,art.rung+8.8]:d<68?[art.rung+8.8]:[0,art.rung+8.8]){
    for(const edge of [-2.61,0,2.61])for(const y of [.018,3.12,5.47]){
     const to=along(passage.point(end),passage.heading(end),0,edge)
     to.y+=y
     ray.far=eye.distanceTo(to)
     ray.set(eye,to.sub(eye).normalize())
     assert(ray.intersectObject(tube,false).length>0,'uncovered portal at '+[d,side,end,edge,y])
    }
   }
  }
 }
}
console.log('PASS · hidden stands, east gate, ascent and both tunnel bends')

// Drive the real rig across a long GPU frame, manual pause, system audio
// interruption and skip. Neither skipped frames nor a sleeping tab should
// cause the three cue clusters to fire together on the next animation frame.
for(const reduced of [false,true]){
 const events=[]
 const param=()=>({setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}})
 const node=()=>({gain:param(),pan:{},frequency:param(),Q:{},connect(to){this.output=to;return to},
  start(t,offset){events.push(this);this.at=t;this.seek=offset},stop(t){this.stopAt=t??0},disconnect(){}})
 const ctx={currentTime:10,state:'running',createGain:node,createOscillator:node,
  createStereoPanner:node,createBufferSource:node,createBiquadFilter:node}
 const audio={ctx,fx:node(),narrator:node(),linePower:key=>{assert.equal(key,'legion');return .6},lineTimbre:()=>.12}
 const w={pos:passage.point(16),camera:new T.PerspectiveCamera(67,reduced?.5:1.75,.04,500),
  reduced,high:false,audio,line(){},hud(){},say(){}}
 const sfx=vaultAudio(audio),stage=new T.Group(),a=new Art()
 const build=vigil(w,stage,a,sfx,{},new T.PointLight(),new T.PointLight())
 let step=build.next()
 while(!step.done)step=build.next()
 const guard=step.value
 const frame=(now,skip=false)=>({now,skip,time:.05,dt:.05,mediaDt:.25})
 // Gate leaves, footsteps and bolts share a single timeline. Freeze
 // between two layers of the left bolt and keep the pending right bolt.
 const entry=shotClock(ctx)
 entry.start(frame(0),sfx.fireDoors)
 const hits=events.map(x=>Math.round((x.at-10)*1000))
 assert(hits.includes(160)&&hits.includes(255))
 entry.pause(601)
 assert(events.every(x=>x.stopAt===0))
 events.length=0
 entry.resume(2000)
 assert.deepEqual(events.map(x=>Math.round((x.at-10)*1000)),hits.filter(t=>t>601).map(t=>t-601))
 entry.finish(true)
 events.length=0
 entry.start(frame(1000),sfx.threshold)
 const cues=events.map(x=>Math.round((x.at-10)*1000)).sort((a,b)=>a-b)
 assert.equal(cues.length,40)
 assert.equal(cues[0],370)
 assert.equal(cues.at(-1),4686)
 assert.equal(entry.read(frame(2200)),1.2)
 ctx.currentTime=11.3
 if(reduced)ctx.state='suspended'
 entry.pause(reduced?9100:2300)
 assert(events.every(n=>n.stopAt===0))
 ctx.currentTime=72;ctx.state='running'
 entry.resume(100000);entry.resume(100000)
 const pending=events.slice(40).map(x=>Math.round((x.at-72)*1000)).sort((a,b)=>a-b)
 assert.deepEqual(pending,cues.filter(at=>at>1300).map(at=>at-1300))
 assert(entry.read(frame(103899))<thresholdTime)
 assert.equal(entry.read(frame(103900)),thresholdTime)
 assert(Math.abs(entry.read(frame(105550))-thresholdTime-sealTime)<1e-8)
 entry.finish()
 entry.start(frame(106000),sfx.threshold)
 entry.finish(true)
 assert(events.slice(-40).every(n=>n.stopAt===0))
 events.length=0;ctx.currentTime=10
 guard.begin(frame(3000))
 guard.awaken(frame(3000))
 assert.deepEqual(events.map(x=>Math.round((x.at-10)*1000)),[450,473,490,1360,1396,1360,2870,2891,2882,2998])
 guard.awaken(frame(3750))
 ctx.currentTime=11
 if(reduced)ctx.state='suspended'
 guard.pauseWake(reduced?5700:4000)
 assert(events.every(n=>n.stopAt===0))
 ctx.currentTime=42;ctx.state='running'
 guard.resumeWake(124000)
 guard.resumeWake(124000)
 assert.equal(events.length,17)
 assert.equal(events[10].at,42.36)
 guard.awaken(frame(127199))
 assert(guard.playing()&&w.cinematic)
 assert(w.camera.position.toArray().every(Number.isFinite))
 guard.awaken(frame(127200))
 assert(!guard.playing()&&!w.cinematic)
 assert(events.at(-1).stopAt>44)
 guard.begin(frame(130000))
 guard.awaken(frame(130030,true))
 assert(!guard.playing()&&events.slice(17).every(n=>n.stopAt===0))
 ctx.state='suspended'
 guard.begin(frame(131000))
 guard.awaken(frame(135200))
 assert.equal(events.length,27)
 assert(!guard.playing()&&!w.cinematic)
 // Exercise the real moving rig and a long interruption during the line.
 const plan=rideTimeline(reduced),captions=[]
 const reply=retort({...w,say:(...args)=>captions.push(args)},'FUCK YOU!')
 const line=rigLine(w,new T.Group())
 const {camera}=w
 camera.position.copy(passage.point(passage.size));camera.position.y+=1.64
 camera.rotation.set(.02,Math.PI/2,0,'YXZ')
 camera.zoom=1.13
 const from=camera.position.clone(),q=camera.quaternion.clone()
 line.ready()
 const mount=line.update(plan.elapsed(plan.cut-.005),reduced,false)
 if(reduced)assert(camera.position.equals(from)&&camera.quaternion.equals(q))
 else assert(mount.grip>.99)
 let arc=0,maxSlip=0
 for(let i=1;i<=200;i++){
  const s=.008+.971*i/200
  arc+=cablePoint(s).distanceTo(cablePoint(s-.971/200))
  maxSlip=Math.max(maxSlip,Math.abs(arc+wheelAngle(s)*.059))
 }
 assert(maxSlip<.00001)
 for(const [i,t] of plan.seams.entries()){
  assert(Math.abs(descent(plan.elapsed(t),reduced,1).at-(i+1)/10)<1e-8)
 }
 assert(Math.abs(descent(plan.elapsed(plan.brake),reduced,1).at-.975)<1e-8)
 events.length=0;ctx.state='running';ctx.currentTime=20
 const schedule=offset=>sfx.travel(plan,offset)
 const ride=shotClock(ctx)
 ride.start(frame(1000),schedule)
 assert.equal(events.length,20)
 const queued=events.filter(n=>n.seek===.19).map(n=>n.at-20)
 assert(plan.seams.every(t=>queued.some(x=>Math.abs(x-t)<1e-8)))
 const elapsed=plan.word+.34
 ride.pause(1000+elapsed*1000)
 assert(events.every(n=>n.stopAt===0))
 ctx.currentTime=104;events.length=0
 ride.resume(85000)
 assert(events.every(n=>n.at>=104))
 assert(Math.abs(ride.read(frame(85000+1000*(plan.end-elapsed)))-plan.end)<1e-8)
 ride.finish(true)
 assert(events.every(n=>n.stopAt===0))
 const originalFetch=globalThis.fetch
 try{
  events.length=0
  const pcm=Float32Array.from({length:11200},(_,i)=>i<5000?.1*Math.sin(i*.5):0)
  ctx.decodeAudioData=async()=>({duration:1.4,sampleRate:8000,getChannelData:()=>pcm})
  globalThis.fetch=async()=>new Response(new Uint8Array([0]))
  reply.prime()
  reply.schedule(plan,0)
  ctx.currentTime+=reduced?plan.word+.21:.05
  await new Promise(resolve=>setImmediate(resolve))
  assert.equal(events.length,1)
  assert.equal(events[0].output,audio.narrator)
  assert(Math.abs(events[0].at-(104+plan.word+(reduced?.21:0)))<1e-6)
  assert(Math.abs(events[0].seek-(reduced?.21:0))<1e-6)
  assert(reply.voice(.23).power>.4&&reply.voice(.93).power===0)
  reply.pause()
  assert.equal(events[0].stopAt,0)
  ctx.currentTime=203
  reply.schedule(plan,elapsed)
  assert.equal(events[1].at,203)
  assert(Math.abs(events[1].seek-.34)<1e-6)
 }finally{globalThis.fetch=originalFetch}
 let limit=0
 for(const aspect of [.44,.56,1,1.77,2.4]){
  camera.aspect=aspect
  for(const t of [.86,1.16,1.53,1.87,2.39]){
   const {face,tip,hand}=guard.taunt(t,{power:.72,timbre:.3},reduced)
   reply.show(t,t-.84,face,reduced)
   camera.updateMatrixWorld(true)
   for(const p of [face,hand,tip]){
    const ndc=p.clone().project(camera)
    assert(ndc.z>0&&ndc.z<1)
    limit=Math.max(limit,Math.abs(ndc.x),Math.abs(ndc.y))
   }
  }
 }
 console.log('Rome cable · stationary, maximum framing, rolling slip in metres',reduced,limit,maxSlip)
 assert(limit<.97)
 assert.equal(captions.length,1)
 assert.equal(captions[0][2],'legion')
 assert(reply.end())
 assert.equal(events[1].stopAt,0)
 assert.equal(captions.at(-1)[0],'')
 assert.equal(camera.zoom,1.13)
 line.update(Infinity,reduced,true)
 assert(camera.position.distanceTo(landing)<1e-6)
 assert(camera.getWorldDirection(new T.Vector3()).x<-.99999)
 reply.dispose()
 sfx.dispose()
}
console.log('PASS · legion wake occupies 4.2 active seconds, independent of frame rate, sound output and pause')
for(const hz of [2,5,10,20,30,60,120]){
 const silent=shotClock()
 silent.start({now:200})
 let frames=0
 while(frames<1000&&silent.read({now:200+frames*1000/hz,dt:Math.min(.05,1/hz)})<thresholdTime)frames++
 assert(frames/hz>=thresholdTime&&frames/hz<=thresholdTime+1/hz)
}
console.log('PASS · XII gate, 40 sound layers, delayed interruption, skip and silent 2–120 Hz')
