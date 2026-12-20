import assert from 'node:assert/strict'
import * as T from 'three'
import {theatreCamera} from '../src/lib/crossing/theatre-camera.ts'
import {theatrePlayers,theatreFlavio} from '../src/lib/crossing/theatre-players.ts'
import {viewport} from '../src/lib/crossing/viewport.ts'
import {codaStart} from '../src/lib/crossing/theatre-score.ts'
import {theatreAudience} from '../src/lib/crossing/theatre-audience.ts'
import {contacts,aisleTime,distanceRun,gateClock} from '../src/lib/crossing/theatre-portal.ts'
import {performanceState,budgetMs,duration} from '../src/lib/crossing/theatre-state.ts'
import {seats} from '../src/lib/crossing/theatre-map.ts'
import {articulation,theatreCues} from '../src/lib/crossing/theatre-cues.ts'
import {theatreCaptions} from '../src/lib/crossing/theatre-captions.ts'
import timing from '../src/lib/crossing/theatre-captions.json' with {type:'json'}
import {chapterDub} from '../src/lib/crossing/dub-cast.ts'
import text from '../src/lib/crossing/theatre-text.json' with {type:'json'}

assert.equal(gateClock('incident',duration.incident/1000,budgetMs),gateClock('montage',0,budgetMs))
const startClock=gateClock('montage',duration.montage/1000,budgetMs)
assert.equal(startClock,gateClock('search',0,budgetMs))
const search=performanceState({v:1,phase:'search',found:Array.from({length:22},(_,i)=>i+1)})
search.resume(10)
search.advance(100010)
const resumed=performanceState(search.snapshot(search.state.pose))
const clock=({state:s})=>gateClock(s.phase,s.age/1000,s.remaining)
assert.equal(clock(resumed),startClock+100)
assert.equal(clock(search),clock(resumed))
resumed.resume(110000)
assert.equal(resumed.advance(110090,false,23,110040),23)
assert.equal(resumed.state.phase,'resolve')
assert(Math.abs(clock(resumed)-clock(search)-.04)<1e-8)
assert.equal(gateClock('lost',0,0),gateClock('search',0,0))
const speakers=['flavio','violinist','maskLeft','maskRight','maskLeft','stalls','flavio','maskRight','violinist','flavio']
const starts=[0,9.5,13.5,24,33,0,14.2,20,28,.18]
const phases=speakers.map((_,i)=>i<5?'alarm':i===9?'resolve':'incident')
for(const [lang,{lines}] of Object.entries(text)){
 const takes=chapterDub(9,lang)?.lines,at=theatreCues(takes)
 const label=lines.map(line=>line.split(' · ')[0])
 assert.equal(new Set(label).size,5,lang)
 for(const [i,speaker] of speakers.entries()){
  const phase=phases[i],cue=at(phase,starts[i])
  assert.equal(cue.speaker,speaker)
  assert.equal(cue.key,'theatre.'+String(i+1).padStart(2,'0'))
  assert.equal(label[i],label[speakers.indexOf(speaker)],lang)
  assert.equal(at(phase,cue.end-.001),cue)
  assert.notEqual(at(phase,cue.end),cue)
  assert.equal(articulation(cue,cue.voiceEnd),0)
  if(takes)assert((cue.end-cue.start)*cue.pace>=takes[cue.key][1]+.229,lang)
 }
 assert.equal(at('incident',12),undefined)
 assert.equal(at('incident',17.5).speaker,'flavio')
 assert.equal(at('resolve',11.9).speaker,'flavio')
 assert.equal(at('won',0),undefined)
}

// Check every phrase with its own recording or local voice, then with the
// Italian fallback where relevant. Seek into each page in a fresh player.
let phrases=0
for(const [lang,{lines}] of Object.entries(text)){
 for(const dub of chapterDub(9,lang)?[lang]:[lang,'it']){
  const at=theatreCues(chapterDub(9,dub)?.lines)
  for(const [i,phase] of phases.entries()){
   const cue=at(phase,starts[i]),title=lines[i].split(' · ')[0]+' · '
   const pages=[],audio=[]
   const player=()=>theatreCaptions({lang,
    line:(key,secs,offset,caption)=>{if(key){audio.push(offset);pages.push(caption)}},
    say:(caption,secs,key)=>{assert.equal(key,cue.key);pages.push(caption)}
   },lines)
   const stream=player()
   stream.speak(cue,cue.start)
   const cuts=[0,...timing[lang][i].filter((_,j)=>j%2),1000]
   for(let j=1;j<cuts.length;j++){
    const span=(cuts[j]-cuts[j-1])*.001*(cue.voiceEnd-cue.start)*cue.pace
    assert(span>.75,`${lang} ${dub} ${cue.key} ${j} ${span}`)
    const t=cue.start+(cue.voiceEnd-cue.start)*(cuts[j-1]+cuts[j])*.0005
    stream.speak(cue,t)
    stream.speak(cue,t)
    assert.equal(pages.length,j)
    const caption=pages.at(-1)
    assert(caption.startsWith(title)&&caption.length>title.length)
    player().speak(cue,t)
    assert.equal(pages.pop(),caption)
    assert(Math.abs(audio.pop()-(t-cue.start)*cue.pace)<.001)
    if(lang===dub)phrases++
   }
   stream.clear()
   assert.deepEqual(audio,[0])
   const compact=s=>s.replace(/\s/gu,'')
   assert.equal(compact(pages.map(c=>c.slice(title.length)).join('')),compact(lines[i].slice(title.length)))
  }
 }
}
console.log('PASS · theatre caption seek, single voice and complete script',{phrases})

// Use the deformed palms and the same camera as the shot. Check the
// mouth ray throughout the plea, including the release of each wrist.
let poses=0
for(const high of [false,true]){
 const scene=new T.Scene(),render=theatreFlavio(scene,high,false)
 const cue=theatreCues(chapterDub(9,'it').lines)('incident',15)
 const head=scene.getObjectByName('Flavio · volto'),iris=scene.getObjectByName('Flavio · sguardo')
 const palms=['destra','sinistra'].map(side=>scene.getObjectByName('Flavio · '+side))
 const mouth=new T.Vector3(),v=new T.Vector3(),ray=new T.Raycaster()
 for(const [width,height] of [[320,960],[320,568],[568,320],[390,844],[844,390],[1440,900]]){
  const camera=viewport().create(width,height)
  for(let n=0;n<=100;n++){
   const u=n/100,age=cue.start+(cue.voiceEnd-cue.start)*u
   theatreCamera({camera,reduced:false},cue.phase,age,cue)
   camera.updateMatrixWorld()
   render(cue,age,.4,.25,camera.position)
   scene.updateMatrixWorld(true)
   const gaze=iris.material.uniforms.focus.value
   assert(gaze.length()<.006)
   mouth.set(0,-.093,.099).applyMatrix4(head.matrixWorld)
   ray.set(camera.position,v.copy(mouth).sub(camera.position).normalize())
   assert.equal(ray.intersectObjects(palms).length,0)
   assert(mouth.project(camera).y>.04)
   for(const palm of palms){
    if(n===0||n===100)assert.equal(palm.morphTargetInfluences[0],1)
    if(n===(palm===palms[0]?18:31))assert.equal(palm.morphTargetInfluences[0],0)
    if(n<31||n>64)continue
    for(let i=0;i<palm.geometry.attributes.position.count;i++){
     palm.getVertexPosition(i,v).applyMatrix4(palm.matrixWorld).project(camera)
     assert(Math.abs(v.x)<.96&&Math.abs(v.z)<1)
    }
   }
   poses++
  }
 }
}
console.log('PASS · Flavio gaze, palms, articulation and sightlines',{poses})

// Check the projected faces using the actual close-up and audience geometry.
// The mask centres are stage marks. The canvas logo needs a browser.
const at=theatreCues(chapterDub(9,'it').lines)
for(const reduced of [false,true]){
 const scene=new T.Scene(),players=theatrePlayers(scene,false,reduced),crowd=theatreAudience(scene,false,reduced)
 const flavio=scene.getObjectByName('IX · Flavio'),face=scene.getObjectByName('Flavio · volto')
 const violin=scene.getObjectByName('Primo violino'),stalls=scene.getObjectByName('I dodici')
 const matrix=new T.Matrix4(),target=new T.Vector3()
 for(const [i,speaker] of speakers.entries()){
  const phase=phases[i],cue=at(phase,starts[i])
  for(const time of [cue.start+.01,(cue.start+cue.end)/2,cue.end-.01]){
   const voice=articulation(cue,time)
   players(15,phase,time,true,cue,voice)
   crowd(phase,time,false,time,speaker==='stalls'?voice:0)
   scene.updateMatrixWorld(true)
   assert.equal(flavio.visible,speaker==='flavio',cue.key)
   if(flavio.visible)face.getWorldPosition(target)
   else if(speaker==='violinist'||speaker==='stalls'){
    const actor=speaker==='violinist'?violin:stalls.children[1]
    if(reduced&&speaker==='violinist'){
     const pose=new T.Mesh(violin.geometry)
     violin.getMorphAt(0,pose)
     assert.deepEqual(pose.morphTargetInfluences.slice(1),[0,0,0])
    }
    actor.getMatrixAt(0,matrix)
    target.setFromMatrixPosition(matrix)
   }else target.set(speaker==='maskLeft'?-3.2:3.2,2.92,-13.38)
   for(const [fov,aspect] of [[68,16/9],[79,390/844]]){
    const camera=new T.PerspectiveCamera(fov,aspect,.04,350)
    theatreCamera({camera,reduced},phase,time,cue)
    camera.updateMatrixWorld()
    const {x,y,z}=target.clone().project(camera)
    assert(Math.abs(x)<.16&&y>0&&y<.38&&Math.abs(z)<1,cue.key)
    if(speaker!=='flavio')continue
    const ray=new T.Raycaster(camera.position,target.clone().sub(camera.position).normalize(),.04,1.25)
    const meshes=[]
    scene.traverseVisible(object=>{if(object.isMesh)meshes.push(object)})
    assert.equal(ray.intersectObjects(meshes,false)[0]?.object.parent?.name,face.name,cue.key)
   }
  }
 }
 players(0,'tour',0,true)
 assert.equal(flavio.visible,false)

 // Looking back towards the foyer must skip the orchestra, but returning
 // must immediately restore its absolute pose and all guest colours.
 const lens=new T.PerspectiveCamera(68,16/9,.04,350)
 lens.position.set(0,1.64,4)
 const view=z=>{
  lens.lookAt(0,1.64,z)
  lens.updateMatrixWorld()
  return new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(lens.projectionMatrix,lens.matrixWorldInverse))
 }
 const back=view(32),front=view(-16)
 const hands=scene.getObjectByName('Mani'),cast=scene.getObjectByName('Interpreti')
 const rev=violin.instanceMatrix.version,colors=hands.instanceColor.version
 players(9,'concert',9,true,undefined,0,back)
 assert.equal(violin.instanceMatrix.version,rev)
 players(10,'concert',10,true,undefined,0,front)
 assert.equal(violin.instanceMatrix.version,rev+1)
 assert.equal(hands.instanceColor.version,colors)
 const reference=violin.instanceMatrix.array.slice()
 players(0,'tour',0,false,undefined,0,front)
 assert.equal(cast.visible,false)
 players(4,'concert',4,true,undefined,0,back)
 players(0,'tour',0,false,undefined,0,front)
 assert.equal(cast.visible,false)
 players(10,'concert',10,true,undefined,0,front)
 assert.equal(cast.visible,true)
 assert.deepEqual(violin.instanceMatrix.array,reference)
 assert.equal(hands.instanceColor.version,colors+2)
 const patrons=scene.getObjectByName('Pubblico')
 const counts=()=>patrons.children.map(m=>m.count)
 const initial=counts()
 for(const m of patrons.children){
  assert(m.count>0&&m.count<=m.instanceMatrix.count)
  assert(m.count<=m.geometry.getAttribute('complexion').count)
 }
 crowd('tour',4,false,4,0,back)
 assert(patrons.children.some(m=>!m.visible))
 crowd('tour',5,true,5,0,front)
 assert.equal(patrons.visible,false)
 crowd('tour',6,false,6,0,front)
 assert.equal(patrons.visible,true)
 assert(patrons.children.some(m=>m.visible))
 assert.deepEqual(counts(),initial)

 // Check the two actual intersections instead of inferring deaths from a
 // chapter number, and replay the aftermath directly from saved phases.
 const coats=scene.getObjectByName('IX · Lettori'),paper=scene.getObjectByName('IX · Programmi')
 const stain=scene.getObjectByName('IX · Tracce'),gate=scene.getObjectByName('IX · Soglia')
 const through=new Set()
 for(let frame=0;frame<12*60;frame++){
  const t=frame/60
  for(let i=0;i<12;i++){
   const z=seats[Math.floor(i/2)].z-.274+distanceRun(i,aisleTime(i,t))
   if(z>=8.83)through.add(i)
  }
 }
 assert.deepEqual([...through],[11,10])
 for(const [t,count] of [[contacts[1]-.1,12],[contacts[1]+.3,11],[contacts[0]+.3,10],[12,10]]){
  crowd('incident',t,false,t)
  assert.equal(coats.count,count)
  assert.equal(paper.count,24)
  assert.equal(stain.visible,!reduced&&count<12)
  assert.equal(gate.visible,true)
  assert.equal(gate.material.uniforms.age.value,reduced?0:t)
  for(const node of [...stalls.children,stain])if(node.isInstancedMesh){
   assert(node.count<=node.instanceMatrix.count)
   assert(node.instanceMatrix.array.every(Number.isFinite))
  }
 }
 const upload=coats.instanceMatrix.version
 const marksUpload=stain.instanceMatrix.version
 crowd('search',1,false,0)
 crowd('search',1500,false,0,0,undefined,false,false,startClock+1500)
 assert.equal(gate.material.uniforms.age.value,reduced?0:startClock+1500)
 assert.equal(stain.instanceMatrix.version,marksUpload)
 if(!reduced)for(let i=0;i<stain.count;i++){
  stain.getMatrixAt(i,matrix)
  assert(Math.abs(matrix.elements[13]-.003)<1e-6,'settled on the floor')
 }
 assert.equal(coats.instanceMatrix.version,upload,'frozen poses must not upload every frame')
 crowd('search',1500,false,0,0,undefined,true)
 assert.equal(stain.visible,false,'low-intensity mode')
 const aftermath=()=>{
  crowd('won',0,false,0)
  assert.equal(gate.visible,false)
  assert.equal(coats.count,10)
  assert.equal(stain.visible,!reduced)
  for(let i=0;i<coats.count;i++){
   coats.getMatrixAt(i,matrix)
   assert(Math.abs(matrix.elements[14]-seats[5].z)>.2,'a victim reappeared')
  }
 }
 aftermath()
 const marks=stain.instanceMatrix.array.slice()
 crowd('incident',contacts[1]+.26,false,5)
 aftermath()
 assert.deepEqual(stain.instanceMatrix.array,marks,'absolute event time survives seeking')
 crowd('tour',5,false,0,0,undefined,false,true)
 assert.equal(coats.count,10)
 crowd('tour',5,false,0)
 assert.equal(coats.count,12,'standalone tour')
 assert.equal(stain.visible,false)
}
console.log('PASS · theatre portal, ten survivors, two empty chairs, search caching, comfort, seek and standalone tour')
console.log('PASS · theatre speakers, 14 languages, portrait and landscape, reduced motion and reverse shots')

// All chin rays follow -Z in instrument space. Keep each original triangle
// in every XY cell its bounds touch, then let Three test the exact surface.
function soundboardCells({attributes:{position},index}){
 const cells=new Map(),cell=x=>Math.floor(x/.02),triangle=new T.Triangle()
 for(let i=0;i<index.count;i+=3){
  const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2)
  triangle.setFromAttributeAndIndices(position,a,b,c)
  const {min,max}=new T.Box3().setFromPoints([triangle.a,triangle.b,triangle.c])
  for(let x=cell(min.x);x<=cell(max.x);x++)for(let y=cell(min.y);y<=cell(max.y);y++){
   const key=x+','+y
   if(!cells.has(key))cells.set(key,[])
   cells.get(key).push(a,b,c)
  }
 }
 const meshes=new Map()
 for(const [key,indices] of cells){
  const geometry=new T.BufferGeometry().setAttribute('position',position).setIndex(indices)
  meshes.set(key,new T.Mesh(geometry))
 }
 return ({x,y})=>meshes.get(cell(x)+','+cell(y))
}

// Inspect the rendered surfaces, including the actual deformed mouth. A
// changing morph weight alone would not reveal a sealed lip or a floating head.
for(const high of [false,true]){
 const scene=new T.Scene(),render=theatrePlayers(scene,high)
 const face=scene.getObjectByName('Primo violino'),eyes=scene.getObjectByName('Primo violino · sguardo')
 const jacket=scene.getObjectByName('Primo violino · seta'),instrument=scene.getObjectByName('Archi · tavola armonica')
 for(const a of Object.values(jacket.geometry.attributes))assert(a.array.every(Number.isFinite),'finite lapels')
 const skin=new T.Mesh(face.geometry),tableAt=soundboardCells(instrument.geometry)
 const head=new T.Matrix4(),torso=new T.Matrix4(),body=new T.Matrix4()
 const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,0,-1)),c=new T.Color()
 function teeth(){
  let count=0
  for(let mm=78;mm<=98;mm+=.5){
   ray.ray.origin.set(0,-mm/1000,.3)
   const [hit]=ray.intersectObject(skin)
   assert(hit)
   const pigment=c.fromBufferAttribute(skin.geometry.attributes.color,hit.face.a).getHex()
   if(pigment===0xd8b598||pigment===0xaa7d69)count++
  }
  return count
 }
 function separation(){
  face.getMatrixAt(0,head)
  jacket.getMatrixAt(0,torso)
  instrument.getMatrixAt(1,body)
  const nape=new T.Vector3(0,-.214,-.013).applyMatrix4(head).applyMatrix4(torso.invert())
  assert(nape.distanceTo(new T.Vector3(0,1.032,.02))<1e-5,'neck moved out of the collar')
  const chin=new T.Vector3(0,-.127,.064).applyMatrix4(head)
  return chin.distanceTo(new T.Vector3(.095,-.351,.0747).applyMatrix4(body))
 }
 const points=face.geometry.attributes.position,chin=[]
 for(let i=0;i<points.count;i++){
  const v=new T.Vector3().fromBufferAttribute(points,i)
  if(v.y<=-.108&&v.y>=-.128&&v.z>=.017)chin.push(v)
 }
 const gaps=[],q=new T.Vector3()
 for(let f=0;f<=120;f++){
  const t=f/8
  render(t,'concert',t,true)
  assert(separation()<1e-5)
  const rel=body.invert().multiply(head)
  let gap=Infinity
  for(const p of chin){
   q.copy(p).applyMatrix4(rel)
   if(q.y>=-.1)continue
   const table=tableAt(q)
   if(!table)continue
   ray.ray.origin.set(q.x,q.y,.3)
   const [hit]=ray.intersectObject(table)
   if(hit)gap=Math.min(gap,(q.z-hit.point.z)*466)
  }
  assert(gap>=0&&gap<2.5,'chin to soundboard at '+t+' s: '+gap+' mm')
  gaps.push(gap)
 }
 for(const [phase,t] of [['alarm',10],['incident',29]]){
  const cue=at(phase,t)
  const say=()=>render(15,phase,t,true,cue,1,undefined,-1)
  say()
  assert(separation()>.14)
  face.getMorphAt(0,skin)
  const [jaw,brow,lid,round]=skin.morphTargetInfluences
  assert(jaw===1&&brow>.3&&round===-1)
  assert(Math.abs(eyes.material.uniforms.opening.value+lid-1)<1e-6)
  assert(teeth()>3,'teeth visible through open lips')
  const version=face.morphTexture.version
  say()
  assert.equal(face.morphTexture.version,version)
  for(const [fov,aspect] of [[68,16/9],[79,390/844]]){
   const camera=new T.PerspectiveCamera(fov,aspect,.04,350)
   theatreCamera({camera,reduced:false},phase,t,cue)
   camera.updateMatrixWorld()
   const bridge=new T.Vector3(0,-.064,.15).applyMatrix4(body).project(camera)
   assert(Math.abs(bridge.x)<1&&bridge.y>-.2&&bridge.y<1&&Math.abs(bridge.z)<1,'bridge behind subtitles')
  }
  render(15,phase,t,true,cue,0)
  face.getMorphAt(0,skin)
  assert.equal(teeth(),0)
 }
 render(15,'search',4,true)
 assert(separation()>.14)
 render(15,'resolve',codaStart+1.32,true)
 assert(separation()<1e-5,'instrument ready for the reprise')
 console.log('PASS · first violin',high?'high':'low',gaps.length,'poses, chin clearance (mm)',Math.min(...gaps).toFixed(2),Math.max(...gaps).toFixed(2))
}
