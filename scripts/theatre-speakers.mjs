import assert from 'node:assert/strict'
import * as T from 'three'
import {theatreCamera} from '../src/lib/crossing/theatre-camera.ts'
import {theatrePlayers} from '../src/lib/crossing/theatre-players.ts'
import {theatreAudience} from '../src/lib/crossing/theatre-audience.ts'
import {articulation,theatreCues} from '../src/lib/crossing/theatre-cues.ts'
import {chapterDub} from '../src/lib/crossing/dub-cast.ts'
import text from '../src/lib/crossing/theatre-text.json' with {type:'json'}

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
}
console.log('PASS · theatre speakers, 14 languages, portrait and landscape, reduced motion and reverse shots')
