import {registerHooks} from 'node:module'
import assert from 'node:assert/strict'
import * as T from 'three'
import {abyssSea} from '../src/lib/abyss-sea.ts'
import './test-sea-entry.mjs'

for(const lite of [true,false]){
 function measure(make,update=false){
  const scene=new T.Scene(),water=make(scene,lite),group=scene.children[0]
  assert.equal(group.children.length,8)
  const tip=new T.Vector3(2,1.25,-15)
  const snow=group.getObjectByName('Marine snow and bioluminescence').geometry
  water.tick(.3,0,0,tip)
  const first=snow.drawRange.count
  water.tick(4,.9,1,tip)
  assert.equal(first-snow.drawRange.count,lite?72:168)
  let count=0,released=0,vertices=0
  for(const o of group.children){
   const g=o.geometry,m=o.material
   count+=g.index?.count/3*(g.instanceCount??1)||0
   vertices+=g.attributes.position.count*(g.instanceCount??1)
   if(update)assert(m.uniforms.mouth.value.equals(tip))
   for(const res of [g,m])res.addEventListener('dispose',()=>released++)
   for(const num of g.attributes.position.array)assert(Number.isFinite(num))
  }
  water.dispose();water.dispose()
  assert.equal(released,16)
  assert.equal(scene.children.length,0)
  return [count,vertices]
 }
 const after=measure(abyssSea,true)
 assert(after[0]<=(lite?35000:85000))
 console.log('PASS · abyss sea',lite,after)
}
const replacements={
 './audio':'export const switchBus=()=>globalThis.fx,scoreBus=()=>globalThis.music,playing=()=>false,toggle=()=>{},tide=(...v)=>globalThis.tides.push(v)',
 './crossing/scene-fetch':'export const sceneFetch=async ()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(16)})',
 './base':'export const base="test://"'
}
registerHooks({resolve(id,context,next){return id in replacements ? {url:'data:text/javascript,'+encodeURIComponent(replacements[id]),shortCircuit:true}:next(id,context)}})
const {abyssAudio}=await import('../src/lib/abyss-audio.ts')
let buffers=0
const sources=[],panners=[]
const param=()=>({
 value:0,
 setValueAtTime(v){assert(Number.isFinite(v));this.value=v},
 exponentialRampToValueAtTime(v){assert(v>0);this.setValueAtTime(v)},
 linearRampToValueAtTime(v){this.setValueAtTime(v)},
 setTargetAtTime(v){this.setValueAtTime(v)}
})
const node=(attrs={})=>({...attrs,connect(n){assert(n);this.out=n;return n},disconnect(){this.out=null}})
function source(type){
 const s=node({kind:type,frequency:param(),start(time,offset){assert(!this.started);this.started=true;this.offset=offset},stop(t){if(!t){this.stopped=true;this.onended?.()}}})
 sources.push(s)
 return s
}
const ctx={
 currentTime:1,sampleRate:48000,
 createBuffer(k,n,rate){buffers++;return {duration:n/rate,getChannelData:()=>new Float32Array(n)}},
 createBufferSource:()=>source('buffer'),createOscillator:()=>source('tone'),
 createGain:()=>node({gain:param()}),
 createBiquadFilter:()=>node({frequency:param()}),
 createStereoPanner(){const p=node({pan:param()});panners.push(p);return p},
 decodeAudioData:async()=>({duration:5})
}
globalThis.fx={ctx,bus:node()}
globalThis.music={ctx,bus:node()}
const ac=new AbortController(),a=abyssAudio(ac.signal)
await new Promise(r=>setImmediate(r))
assert(a.ready())
a.start();a.follow(-6,-19,.8,.1)
assert(panners[0].pan.value<0)
ctx.currentTime+=.06
a.follow(6,-19,.8,.28)
assert(panners[0].pan.value>0)
for(const sound of ['splash','fire','fire','roar','hit','bite','evade','clear','sink'])a.sound(sound,-1)
assert.equal(panners[1].pan.value,-.65)
assert.equal(buffers,3)
const call=sources.find(s=>s.buffer?.duration===1.68)
const lastCry=sources.find(s=>s.buffer?.duration===2.4)
assert(call&&lastCry&&call.out===lastCry.out&&call.out.out===panners[0])
a.sound('roar');assert.equal(sources.at(-1).buffer,call.buffer)
assert.equal(buffers,3)
a.pause(true)
assert(sources.every(s=>s.stopped&&!s.out))
assert(panners.every(s=>!s.out))
const n=sources.length
ctx.currentTime+=4;a.sound('fire');a.follow(6,-19,.8,.1)
assert.equal(n,sources.length)
a.pause(false)
assert(Math.abs(sources.at(-1).offset-.06)<1e-5)
a.follow(4,-17,1,1);a.sound('fire')
ac.abort()
assert(sources.every(s=>s.stopped&&!s.out))
assert(panners.every(s=>!s.out))
const m=sources.length
a.follow(6,-19,.8,.1);a.sound('bite')
assert.equal(m,sources.length)
globalThis.fx=globalThis.music=undefined
const end=new AbortController(),silent=abyssAudio(end.signal)
silent.start();silent.sound('fire');silent.follow(0,0,1,.1);end.abort()
assert.equal(m,sources.length)
const wake=new AbortController(),late=abyssAudio(wake.signal)
globalThis.fx={ctx,bus:node()};globalThis.music={ctx,bus:node()}
late.start();await new Promise(r=>setImmediate(r))
assert(sources.slice(m).some(s=>s.buffer?.duration===5&&s.started&&s.loop))
assert(sources.slice(m).some(s=>s.kind==='tone'))
wake.abort();globalThis.fx=globalThis.music=undefined
console.log('PASS mock Web Audio: stereo direction, single noise buffer, pause, OST offset, abort, muted case')
Object.assign(replacements,{
 './audio':replacements['./audio']+',fx=()=>{}',
 './horizon':'export const tide=1',
 './awards-game':'export const award=id=>globalThis.awards.push(id)',
 './abyss.css':'export {}',
 './abyss-rifle':'export const loadRifle=globalThis.prop',
 './abyss-reaper':'export const loadReaper=globalThis.prop'
})
const real=['./abyss','./abyss-audio','./abyss-words','./abyss-round','./abyss-sea']
registerHooks({resolve(id,context,next){return real.includes(id)?next(id+'.ts',context):next(id,context)}})
const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js')
GLTFLoader.prototype.parseAsync=async()=>{const scene=new T.Group(),fire=new T.Group();fire.name='fire';scene.add(fire);return {scene}}
globalThis.prop=async()=>({root:new T.Group(),tick(){}})
globalThis.awards=[]
function element(){
 return {
 style:{setProperty(){}},dataset:{},classList:{toggle(){}},children:[],
 focus(){},animate(){return {}},setAttribute(){},querySelectorAll(){return []},
 append(...els){for(const e of els){this.children.push(e);e.parentElement=this}},
 remove(){},getBoundingClientRect(){return {width:140,height:56,left:0,top:0}},
 get firstChild(){return {nodeValue:this.textContent}}
 }
}
globalThis.document=Object.assign(new EventTarget(),{documentElement:{lang:'it'},createElement:element})
globalThis.window=new EventTarget()
const {secret}=await import('../src/lib/abyss-launch.ts')
for(const reduced of [true,false]){
 const dialog=element(),bar=element(),fish=element(),hint=element()
 const tides=globalThis.tides=[]
 let resets=0,renders=0
 const secretFight=secret(dialog,bar,fish,hint,reduced,()=>true,()=>resets++,()=>!reduced)
 const curtain=dialog.children[0]
 assert.equal(curtain.children[0].hidden,reduced)
 let time,colour
 const eye=new T.PerspectiveCamera(),aim=new T.Vector3(),home=new T.Vector3()
 const renderer={render(scene,camera){
  const water=scene.getObjectByName('Pelagic rift')
  assert.equal(water.children.length,8)
  const tip=water.children[0].material.uniforms.mouth.value
  time=water.children[0].material.uniforms.time.value
  colour=scene.fog.color.getHex()
  const snow=water.getObjectByName('Marine snow and bioluminescence').geometry
  assert.equal(snow.attributes.position.count-snow.drawRange.count,reduced||time<2.65?0:72)
  assert(Number.isFinite(tip.x+tip.y+tip.z+camera.rotation.z))
  assert(scene.fog.density>=.044&&scene.fog.density<.053)
  renders++
 }}
 for(let i=1;i<=2;i++){secretFight.insist();assert.equal(fish.dataset.strain,String(i));assert(!secretFight.active())}
 secretFight.insist();assert(secretFight.active());assert(fish.disabled)
 for(let i=0;i<5;i++)await new Promise(r=>setImmediate(r))
 for(let i=0;i<190;i++)secretFight.fall(1/30,eye,aim,home)
 assert.equal(curtain.dataset.night,String(!reduced))
 assert.equal(curtain.style.opacity,'1')
 assert(tides.length>10&&tides.every(([name,d],i)=>name==='away'&&(!i||d>=tides[i-1][1])))
 assert.equal(tides.at(-1)[1],1)
 const keys=new Set()
 const tick=()=>assert(secretFight.render(renderer,.55,1/30,keys))
 tick()
 const ui=dialog.children.find(e=>e.id==='abyss')
 assert.equal(ui.dataset.phase,'intro')
 assert.equal(colour,reduced?0x074b61:0x022033)
 secretFight.cancel()
 const stopped=time
 for(let i=0;i<15;i++)tick()
 assert.equal(time,stopped)
 secretFight.confirm()
 for(let i=0;i<250;i++)tick()
 assert.equal(colour,0x010b13)
 assert.equal(ui.dataset.phase,'fight')
 let captured=-1
 ui.setPointerCapture=id=>captured=id
 ui.hasPointerCapture=id=>captured===id
 ui.releasePointerCapture=id=>{assert.equal(id,7);captured=-1}
 ui.onpointerdown({target:{closest:()=>false},pointerId:7,button:0,preventDefault(){},clientX:21,clientY:45})
 assert.equal(captured,7)
 window.dispatchEvent(new Event('blur'))
 document.hidden=true;document.dispatchEvent(new Event('visibilitychange'))
 assert.equal(captured,-1)
 document.hidden=false;document.dispatchEvent(new Event('visibilitychange'))
 assert.equal(ui.dataset.phase,'pause')
 secretFight.confirm()
 for(let i=0;i<1100;i++)tick()
 assert.equal(ui.dataset.phase,'loss')
 secretFight.confirm();tick()
 assert.equal(ui.dataset.phase,'fight')
 secretFight.cancel();secretFight.cancel()
 assert.equal(resets,1);assert(!fish.disabled&&!secretFight.active())
 assert.deepEqual(tides.at(-1),['balcony'])
 for(let i=0;i<3;i++)secretFight.insist()
 for(let i=0;i<42;i++)secretFight.fall(1/30,eye,aim,home)
 assert(tides.at(-1)[1]>0&&tides.at(-1)[1]<1)
 secretFight.cancel()
 assert.equal(resets,2);assert.deepEqual(tides.at(-1),['balcony'])
 console.log('PASS mock DOM, models and renderer, three presses, fall, fight, pause, defeat, retry and return',{reduced,renders})
}
