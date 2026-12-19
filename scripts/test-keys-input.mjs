// Node 25. Exercise the actual studio poll, instrument card, playback state
// and MIDI decoder. Only the DOM, input hardware, clock and renderer are fakes.
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {profiles} from '../src/lib/profiles.ts'
import {keysCopy} from '../src/lib/keys-copy.ts'
import {controlsFor,surface} from '../src/lib/keys-controls.ts'
import {noteName} from '../src/lib/keys-play.ts'

const stub={
 './pad-status':'export function padStatus(){} export function setPadTelemetry(){}',
 './sony-hid':'export function requestSony(){} export function watchSony(){}',
 './keys-stage':'export const keysStage=host=>globalThis.createStage(host)'
}
const hook=registerHooks({resolve(id,context,next){
 const text=stub[id]??(id.includes('.css')?'export default ""':undefined)
 if(text)return {url:'data:text/javascript,'+encodeURIComponent(text),shortCircuit:true}
 return next(id.startsWith('.')&&!id.endsWith('.ts')?id+'.ts':id,context)
}})
const {studioPad}=await import('../src/lib/studio-pad.ts')
const {keysCard}=await import('../src/lib/keys-card.ts')
hook.deregister()

class Element extends EventTarget{
 constructor(tag,parent){
  super();this.tag=tag;this.children=[];this.dataset={};this.attrs={};this.tabIndex=0
  this.className='';this.classList={contains:()=>false};parent?.append(this)
 }
 append(node){this.children.push(node);node.parent=this}
 replaceChildren(...nodes){this.children=[];for(const n of nodes)this.append(n)}
 remove(){this.parent.children=this.parent.children.filter(c=>c!==this)}
 get childElementCount(){return this.children.length}
 contains(n){return n===this||this.children.some(c=>c.contains(n))}
 descendants(){return this.children.flatMap(n=>[n,...n.descendants()])}
 focus(){document.activeElement=this;this.onfocus?.()}
 click(){if(!this.disabled)this.onclick?.()}
 hasAttribute(k){return k==='data-studio-pad'&&'studioPad' in this.dataset}
 setAttribute(k,v){this.attrs[k]=String(v)}
 getClientRects(){return !this.hidden&&(!this.parent||this.parent.getClientRects().length)?[1]:[]}
 matches(s){return s===this.tag||s==='input[type=range]'&&this.type==='range'||s==='.'+this.className}
 closest(s){
  if(this.matches(s)||s==='dialog[open]'&&this.tag==='dialog'&&this.open)return this
  return this.parent?.closest(s)??null
 }
 querySelectorAll(s){
  if(s==='button')return this.descendants().filter(n=>n.tag==='button')
  if(s.startsWith('button:enabled'))return this.descendants().filter(n=>!n.disabled&&['button','input','select'].includes(n.tag))
  throw Error(s)
 }
 querySelector(s){
  if(s.startsWith('#'))return chrome
  return this.descendants().find(n=>n.matches(s))
 }
}
class Select extends Element{
 constructor(){super('select');this.selectedIndex=0}
 get options(){return this.children}
 add(o){this.append(o)}
}
class Input extends Element{}
globalThis.Element=globalThis.HTMLElement=Element
globalThis.HTMLSelectElement=Select
globalThis.HTMLInputElement=Input
globalThis.Option=class extends Element{
 constructor(text,value){super('option');this.textContent=text;this.value=value}
}
globalThis.getComputedStyle=()=>({visibility:'visible'})
globalThis.window=Object.assign(new EventTarget(),{isSecureContext:true})
const chrome=new Element('div'),dialog=new Element('dialog'),body=new Element('div',dialog)
const visit=new Element('dialog'),game=new Element('dialog'),root=new Element('html')
dialog.open=visit.open=true
dialog.requestClose=()=>{dialog.open=false}
globalThis.document=Object.assign(new EventTarget(),{
 documentElement:root,body:new Element('body'),hasFocus:()=>true,
 createElement:t=>t==='select'?new Select():t==='input'?new Input(t):new Element(t),
 querySelector:s=>s==='#visit'?visit:game
})
const pad={index:0,id:'DualSense',connected:true,mapping:'standard',axes:[0,0,0,0],
 buttons:Array.from({length:16},()=>({pressed:false,value:0}))}
Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]})
const port=Object.assign(new EventTarget(),{id:'one',name:'LX88',state:'connected',connection:'open'})
const access=Object.assign(new EventTarget(),{inputs:new Map([[port.id,port]])})
Object.defineProperty(navigator,'requestMIDIAccess',{value:async()=>access})
const midi=(...data)=>port.dispatchEvent(Object.assign(new Event('midimessage'),{data:new Uint8Array(data)}))
let id=0,time=0
const queue=new Map()
globalThis.requestAnimationFrame=fn=>{queue.set(++id,fn);return id}
globalThis.cancelAnimationFrame=key=>queue.delete(key)
function frame(buttons=[],x=0,y=0){
 pad.buttons.forEach((b,i)=>b.pressed=buttons.includes(i))
 pad.axes=[0,0,x,y];time+=20
 assert.equal(queue.size,1,'only the studio reads the controller')
 for(const [key,fn] of [...queue])if(queue.delete(key))fn(time)
}
const tap=i=>{frame([i]);frame()}
const focused=()=>document.activeElement
const orbits=[]
const stage={active:new Map(),cc:new Map(),update(){},instrument(){this.active.clear();this.cc.clear()},
 view(){},padMap(){},orbit:(...xy)=>orbits.push(xy),close(){this.closed=true}}
globalThis.createStage=host=>{stage.canvas=new Element('canvas',host);return stage}
class Key extends Event{get target(){return focused()}}
function down(key,code=key,repeat=false){
 const e=Object.assign(new Key('keydown',{cancelable:true}),{key,code,repeat})
 dialog.dispatchEvent(e)
 return e.defaultPrevented
}
const up=code=>window.dispatchEvent(Object.assign(new Key('keyup',{cancelable:true}),{code}))
const button=text=>body.querySelectorAll('button').find(b=>b.textContent===text)
const mode=name=>body.querySelectorAll('button').find(b=>b.dataset.view===name)
const notes=()=>body.querySelector('.kl-notes').children
const selected=()=>notes().filter(b=>b.tabIndex===0)
const sounding=()=>[...stage.active.keys()].sort((a,b)=>a-b)

const locales=['it','en','fr','pt-BR','es','ja','zh-Hans','ar','he','ko','sw','pl','ru','uk']
assert.equal(new Set(locales.map(l=>keysCopy(l).navigate)).size,14)
const close=keysCard(body,'it','m',false,()=>undefined)
const picker=body.querySelector('.kl-cc-pick'),amount=body.querySelector('.kl-cc-value')
const canvas=stage.canvas
canvas.clientWidth=720;canvas.clientHeight=270;canvas.setPointerCapture=()=>{}
let hit
stage.pick=()=>hit
const pointer=(type,x=0,y=0,pointerType='touch',pointerId=3)=>{
 // Node has no DOM tree. Direct each event to the listener that owns
 // that phase of the gesture, without simulating a change of input mode.
 const event=Object.assign(new Event(type,{cancelable:true,bubbles:true}),{
  pointerId,button:0,buttons:type==='pointerdown'||type==='pointermove'?1:0,pointerType,clientX:x,clientY:y
 })
 return (type==='pointerdown'?canvas:window).dispatchEvent(event)
}
const near=(actual,expected)=>assert(Math.abs(actual-expected)<1e-8,actual+' vs '+expected)
studioPad(()=>undefined)
for(const [device,p] of Object.entries(profiles)){
 body.querySelectorAll('button').find(b=>b.dataset.device===device).click()
 assert.equal(picker.options.length,device==='m'?0:device==='rise'?5:19)
 if(device!=='lx'){
  const c=p.firstNote,read=()=>body.querySelector('.kl-display').textContent
  const finger=(type,id,n)=>{
   const u=device==='m'?(n*.5+.5)/14:(n*.5+1)/30
   hit={note:c+n,wave:true,u,v:.33}
   pointer('pointer'+type,u*720,100,'touch',id)
  }
  // Two fingers on C and E meet on D and swap without retriggering.
  finger('down',1,0);finger('down',2,4)
  finger('move',1,2);finger('move',2,2)
  assert.deepEqual(sounding(),[c+2])
  assert.equal(read(),noteName(c+2))
  finger('move',1,4);finger('move',2,0)
  assert.equal(read(),noteName(c+4)+' · '+noteName(c))
  if(device==='rise'){
   // The XY offset and sensitivity affect both glides, even the still one.
   hit={cc:113,ccY:114,kind:'xy',u:1,v:.5}
   pointer('pointerdown');pointer('pointerup')
   finger('move',2,0)
   assert.equal(read(),noteName(c+5)+' · '+noteName(c+1))
   hit={cc:107,kind:'slider',v:.25}
   pointer('pointerdown');pointer('pointerup')
  }
  finger('up',2,0)
  assert.deepEqual(sounding(),[c+4])
  assert.equal(read(),noteName(c+(device==='rise'?2:4)))
  finger('cancel',1,4)
  assert.deepEqual(sounding(),[])
  console.log('PASS ·',device,'two crossing fingers, unison, release and cancellation')
 }
 if(device==='rise'){
  for(const cc of [107,109,111]){
   hit={cc,kind:'slider',...surface(device,'slider',{x:0,z:-7.8},1,2)}
   pointer('pointerdown');near(stage.cc.get(cc),.75)
   pointer('pointermove',0,23);near(stage.cc.get(cc),.5)
   pointer('pointerup')
  }
  hit={cc:113,ccY:114,kind:'xy',...surface(device,'xy',{x:0,z:0},2,2)}
  pointer('pointerdown')
  pointer('pointermove',29,22)
  near(stage.cc.get(113),.75);near(stage.cc.get(114),.25)
  pointer('pointerup')
 }
 if(device==='lx'){
  for(const [i,c] of controlsFor(device).entries()){
   const kind=i<9?'slider':i<17?'knob':'wheel'
   hit={cc:c.cc,kind,...surface(device,kind,{x:0,z:0},1,1)}
   const span=hit.spanY??100
   const before=stage.cc.get(c.cc)
   pointer('pointerdown',0,0,'mouse')
   pointer('pointermove',3,0,'mouse')
   assert.equal(stage.cc.get(c.cc),before,'zero vertical travel')
   pointer('pointermove',3,-.05*span,'mouse')
   near(stage.cc.get(c.cc),c.rest+.05)
   assert.equal(picker.selectedIndex,i)
   pointer('pointercancel')
   if(c.cc===128)near(stage.cc.get(128),.5)
  }
 }
 for(const [i,c] of controlsFor(device).entries()){
  picker.selectedIndex=i;picker.onchange()
  amount.value='53';amount.oninput()
  near(stage.cc.get(c.cc),53/Number(amount.max))
  assert(amount.attrs['aria-label'].includes(c.cc===128?'PB':'CC '+c.cc))
  amount.dispatchEvent(new Event('keyup'))
  if(c.cc===128)near(stage.cc.get(128),.5)
 }
 assert.equal(notes().length,p.keyCount)
 assert.equal(selected().length,1)
 selected()[0].focus()
 const anchor=device==='m'?48:60
 assert.equal(Number(focused().value),anchor)
 assert.equal(focused().attrs['aria-keyshortcuts'],'A')
 for(const [key,n] of [['Home',p.firstNote],['ArrowLeft',p.firstNote],['ArrowUp',p.firstNote+12],
    ['ArrowRight',p.firstNote+13],['ArrowDown',p.firstNote+1],['End',p.firstNote+p.keyCount-1]]){
  assert(down(key))
  assert.equal(Number(focused().value),n)
  assert.deepEqual(selected(),[focused()])
  assert(focused().attrs['aria-label'].endsWith('MIDI '+n))
 }
 assert(down(' ','Space'))
 down(' ','Space',true)
 assert.deepEqual(sounding(),[p.firstNote+p.keyCount-1])
 up('Space');assert.deepEqual(sounding(),[])
 down('Home')
 tap(5);assert.equal(Number(focused().value),p.firstNote+12)
 assert.match(body.descendants().find(n=>n.id==='kl-note-help').children[0].textContent,/L1 \/ R1 ±12/)
 tap(4);assert.equal(Number(focused().value),p.firstNote)
 tap(15);assert.equal(Number(focused().value),p.firstNote+1)
 tap(12);assert(!notes().includes(focused()),'vertical movement must leave the row')
 tap(13);assert.equal(focused(),selected()[0])
 frame([0])
 for(let i=0;i<34;i++)frame([0])
 assert.deepEqual(sounding(),[p.firstNote+1])
 frame([0,15]);assert.deepEqual(sounding(),[p.firstNote+2])
 frame();assert.deepEqual(sounding(),[])
}
button(keysCopy('it').connect).click()
await new Promise(resolve=>setImmediate(resolve))
picker.selectedIndex=0;picker.onchange()
midi(0xb0,73,109)
assert.equal(amount.value,'109')
hit={cc:73,kind:'slider',spanY:127}
pointer('pointerdown');pointer('pointermove',0,4)
near(stage.cc.get(73),105/127);assert.equal(amount.value,'105')
pointer('pointerup')
picker.selectedIndex=18;picker.onchange()
for(const [lo,hi,value] of [[0,0,0],[0,64,.5],[127,127,1]]){
 midi(0xe0,lo,hi)
 near(stage.cc.get(128),value)
 assert.equal(+amount.value,value*128)
}
midi(0xe1,0,0)
near(stage.cc.get(128),1)
amount.dispatchEvent(new Event('blur'))
near(stage.cc.get(128),1)
midi(0xb0,121,0)
near(stage.cc.get(128),.5)
console.log('PASS · 19 LX controls, 5 RISE axes, touch, mouse, native ranges, pitch return and MIDI takeover')
midi(0x90,66,100)
down('a','KeyA')
frame([0])
assert.deepEqual(sounding(),[23,60,66])
pad.connected=false;frame()
assert.deepEqual(sounding(),[60,66])
up('KeyA');assert.deepEqual(sounding(),[66])
midi(0x80,66,0);assert.deepEqual(sounding(),[])
pad.id='Xbox';pad.connected=true;window.dispatchEvent(new Event('gamepadconnected'))
frame([0]);assert.deepEqual(sounding(),[])
frame()
for(const name of ['inspect','explode','cover']){
 mode(name).click()
 const higher=button('↑')
 assert(!higher.hidden&&!higher.disabled)
 higher.focus();higher.click()
 assert(orbits.at(-1)[1]>0)
 frame([],1,-1)
 assert.match(body.descendants().find(n=>n.id==='kl-note-help').children[0].textContent,/LB \/ RB ±12/)
 assert(orbits.at(-1).every(n=>n>0))
 assert(!down('a','KeyA'))
}
mode('play').click()
assert(button('↑').hidden)
selected()[0].focus()
frame([0]);assert.deepEqual(sounding(),[23])
frame([1]);assert(!dialog.open)
close()
midi(0x90,69,100)
assert.deepEqual(sounding(),[])
assert(stage.closed)
assert.equal(body.children.length,0)
console.log('PASS · 14 languages, one tab stop per 24/49/88 keys, octave jumps, Space, controller hold, MIDI overlap, disconnect guard, orbit and close')
