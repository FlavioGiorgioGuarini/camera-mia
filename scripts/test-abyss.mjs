import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {encounter,reveal} from '../src/lib/abyss-round.ts'
import {abyssWords} from '../src/lib/abyss-words.ts'
import {harpoonTrigger} from '../src/lib/abyss-trigger.ts'
const expected={
 'reaper.glb':'9f375d202c2f20e110af0a1487adf9f3986a060508eb87d3d02437e026dd21ec',
 'rifle.glb':'d093b6958bd2fde93e119a9f1f736ef0652c115f388664a8ecb59a04f98892fb',
 'bullet.glb':'da76b7ae8c1ee98db56bc0cd79978c55f2909fe61f0444a3854cac47cdbaaa31',
 'horror-trailer-576252.mp3':'2ce0e37a8868e5409201389096491680747e0e56c9dcf29cfe55ee92de80009b'
}
for(const [file,hash] of Object.entries(expected)){
 const input=readFileSync('public/abyss/'+file)
 assert.equal(createHash('sha256').update(input).digest('hex'),hash,file)
}
for(const fps of [18,30,60,120]){
 const fight=encounter(),dt=1/fps
 assert(!fight.shoot()&&!fight.dodge(1)&&!fight.strike(true))
 for(let i=0;i<fps*(reveal-.5);i++)fight.step(dt)
 assert.equal(fight.status(),'intro')
 fight.skip()
 assert(fight.shoot()&&!fight.shoot())
 let landed=0
 for(let i=0;i<fps*50;i++)if(fight.step(dt)==='bite')landed++
 assert.equal(landed,4);assert.equal(fight.status(),'loss')
 assert(!fight.strike(true)&&!fight.shoot())
 const evade=encounter()
 evade.skip()
 let dodged=0,locked=false
 for(let i=0;i<fps*26;i++){
  const cue=evade.step(dt)
  if(evade.data.locked&&evade.data.phase>5.33&&!locked){
   locked=true;assert(evade.dodge(dodged%2?1:-1));assert(!evade.dodge(1))
  }
  if(cue==='clear'){locked=false;dodged++}
 }
 assert.equal(dodged,3);assert.equal(evade.data.hull,100)
 assert(evade.strike(false));assert.equal(evade.data.health,96)
 for(let i=0;i<12;i++)assert(evade.strike(true))
 assert.equal(evade.status(),'win')
 for(let i=0;i<fps*16;i++)evade.step(dt)
 assert.equal(evade.data.hull,100);assert(!evade.shoot())
}
for(const lang of ['it','en','fr','pt-BR','es','uk','ru','sw','ko','ja','ar','he','pl','zh-Hans']){
 const words=abyssWords(lang)
 assert.equal(Object.keys(words).length,16)
 assert(Object.values(words).every(s=>s.trim().length))
}
console.log('PASS · Abyss bundle, 14 locales, shot cooldown, dodges, defeat and victory at 18–120 fps')

// Commitments cannot be retargeted mid-dodge. Check both wall positions,
// early and late inputs, and the fastest version of the delayed rush.
let evaded=0,fastest=Infinity
for(const cycle of [1,2,3,4,5,6,7,8,212])for(const form of [1,2,3]){
 for(const fps of [18,30,60,120])for(const wall of [-1,1])for(const wait of [0,.82]){
  const game=encounter(false,cycle,form)
  game.skip()
  let at=-1,escaped=false,replies=0,fakes=0,flow=0
  for(let f=0;f<fps*30&&replies<3;f++){
   const cue=game.step(1/fps),{escape,hull,phase,locked,undertow}=game.data
   if(cue==='undertow'){assert(!locked);fakes++}
   if(cue==='roar'){assert(escape);at=f;escaped=false}
   if(phase<2.8&&!locked)game.dodge(wall)
   if(escape&&!escaped&&f-at>=wait*fps){
    assert(game.dodge(escape))
    escaped=true
   }
   if(cue==='clear'){
    assert(escaped)
    fastest=Math.min(fastest,(f-at)/fps)
    evaded++;replies++
   }
   flow=Math.max(flow,Math.abs(undertow))
   assert.equal(hull,100,[cycle,form,fps,wall,wait,phase,escape].join('/'))
  }
  assert.equal(replies,3)
  assert.equal(fakes>0,cycle>=2)
  assert.equal(flow>.8,form===2)
 }
}
assert(fastest>1.16)
console.log('PASS ·',evaded,'telegraphed evasions, min window',fastest.toFixed(3),'seconds')

const original=globalThis.window
try{
 for(const capture of ['granted','denied','ignored']){
  globalThis.window=new EventTarget()
  const life=new AbortController(),ui=new EventTarget()
  let owner,button=false,ready=false,aim,buffer
  ui.closest=()=>button
  ui.setPointerCapture=id=>{
   if(capture==='denied')throw new DOMException('Denied','NotFoundError')
   if(capture==='granted')owner=id
  }
  ui.hasPointerCapture=id=>owner===id
  ui.releasePointerCapture=id=>{assert.equal(id,owner);owner=undefined}
  const trigger=harpoonTrigger(ui,life.signal,()=>ready,e=>{aim=e.clientX},t=>{buffer=t})
  const send=(el,type,id=1,x=12,pointerType='touch',buttons=1)=>el.dispatchEvent(Object.assign(new Event(type),{
   button:0,buttons,pointerId:id,clientX:x,pointerType,touches:[]
  }))
  const press=()=>send(ui,'pointerdown')
  press();assert(!trigger.held())
  ready=true;button=true;press();assert(!trigger.held());button=false
  press();assert(trigger.held());assert.equal(aim,12)
  send(ui,'pointerdown',2,45);send(window,'pointerup',2);assert(trigger.held());assert.equal(aim,12)
  send(window,'pointermove',1,21);assert.equal(aim,21)
  send(window,'pointerup');assert(!trigger.held());assert.equal(buffer,.12)
  for(const name of ['pointercancel','lostpointercapture','touchcancel','orientationchange']){
   press();send(name==='lostpointercapture'?ui:window,name)
   assert(!trigger.held(),name);assert.equal(buffer,0);assert.equal(owner,undefined)
  }
  press();send(window,'touchend');assert(!trigger.held());assert.equal(buffer,.12)
  send(ui,'pointerdown',1,20,'mouse');send(window,'pointermove',1,40,'mouse',0)
  assert(!trigger.held());assert.equal(buffer,0)
  press();trigger.cancel();assert(!trigger.held())
  press();life.abort();press();assert(!trigger.held());assert.equal(owner,undefined)
 }
}finally{if(original===undefined)delete globalThis.window;else globalThis.window=original}
console.log('PASS · harpoon taps, independent dodge finger, capture failure, lost releases and remount')
