// Run the actual desktop controller and gamepad polling on a synthetic clock.
// The visible dialog is fixed, only the inner page or file list can scroll.
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'

const stub={
 './pad-status':'export function padStatus(){} export function setPadTelemetry(){}',
 './sony-hid':'export function requestSony(){} export function watchSony(){}'
}
const hook=registerHooks({resolve(id,context,next){
 const text=stub[id]??(id.endsWith('.css')?'export default ""':undefined)
 if(text)return {url:'data:text/javascript,'+encodeURIComponent(text),shortCircuit:true}
 return next(id.startsWith('.')&&!id.endsWith('.ts')?id+'.ts':id,context)
}})
const {studioPad}=await import('../src/lib/studio-pad.ts')
hook.deregister()

class Element extends EventTarget{
 dataset={};selectors={};clientHeight=300;scrollHeight=300;top=0
 constructor(id,parent){super();this.id=id;this.parentElement=parent}
 get scrollTop(){return this.top}
 set scrollTop(value){this.top=Math.max(0,Math.min(this.scrollHeight-this.clientHeight,value))}
 hasAttribute(name){return name==='data-studio-pad'&&'studioPad' in this.dataset}
 closest(selector){return selector==='dialog[open]'?layer:null}
 contains(node){return node===this||!!node?.parentElement&&this.contains(node.parentElement)}
 querySelector(key){return this.selectors[key]??null}
 focus(){document.activeElement=this}
}
globalThis.HTMLElement=Element
globalThis.HTMLSelectElement=class extends Element{}
globalThis.HTMLInputElement=class extends Element{}
globalThis.window=new EventTarget()
globalThis.getComputedStyle=node=>({overflowY:node===panel?'hidden':'auto',visibility:'visible'})
const panel=new Element('macCV'),root=new Element('html'),desk=new Element('retro')
const visit=new Element('visit'),game=new Element('game'),control=new Element('button',panel)
let layer=panel
visit.classList={contains:()=>false}
visit.querySelectorAll=()=>[]
const text=new Element('cv',panel),letter=new Element('letter',panel)
const files=new Element('files',panel),index=new Element('index',panel)
const tab=new Element('button',index)
for(const page of [text,letter,files,index])page.scrollHeight=1800
const chrome=new Element('chrome',desk)
desk.parentElement=visit
chrome.getClientRects=()=>[1]
desk.querySelectorAll=()=>[chrome]
root.dataset.arriving='desktop'
visit.selectors={'#retro':desk,'#macWake':chrome,'#menu':chrome,'#toDomain':chrome}
desk.selectors={'#macArcade':new Element('macArcade'),'#cameraFile':chrome}
panel.selectors={'.paperText':text,'.letterBody':letter}
globalThis.document=Object.assign(new EventTarget(),{
 documentElement:root,body:new Element('body'),hasFocus:()=>true,
 querySelector:key=>key==='#visit'?visit:game
})
control.focus()
const pad={index:0,id:'DualSense',connected:true,mapping:'standard',axes:[0,0,0,0],
 buttons:Array.from({length:16},()=>({pressed:false,value:0}))}
Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]})
let now=0,tick
globalThis.requestAnimationFrame=fn=>{tick=fn;return 1}
globalThis.cancelAnimationFrame=()=>{tick=null}
let movement,confirmations=0,steps=0
const room={
 padMotion(p){movement=p;if(p)steps++},
 padConfirm(){confirmations++},
 cancelView(){return true}
}
studioPad(()=>room)
function scroll(direction,hz=60){
 pad.axes[3]=direction
 for(let i=0;i<hz/2;i++)tick(now+=1000/hz)
}
for(const hz of [20,60,120]){
 const readings=[]
 function measure(el){
  const origin=document.activeElement
  scroll(1,hz);readings.push(Math.round(el.scrollTop))
  for(const other of [panel,text,letter,files,index])if(other!==el)assert(other.scrollTop<.001)
  scroll(0,hz);assert.equal(Math.round(el.scrollTop),readings.at(-1))
  scroll(-1,hz);assert(el.scrollTop<.001)
  assert.equal(document.activeElement,origin)
 }
 panel.id='macCV';control.focus();measure(text)
 tab.focus();measure(text)
 control.focus();panel.selectors['details[open] .resFiles']=files
 measure(files);delete panel.selectors['details[open] .resFiles']
 panel.id='macLetter';measure(letter)
 panel.id='macOmar';panel.selectors.article=letter;measure(letter)
 panel.id='other';index.focus();measure(index)
 console.log(hz+' Hz · CV, CV from index, PDF, letter, Omar, unrelated scroller',readings)
 assert.deepEqual(readings,[280,280,280,280,280,280])
}
function frame(button=-1,left=0,right=0){
 pad.buttons.forEach((b,i)=>b.pressed=button===i)
 pad.axes=[0,left,0,right]
 tick(now+=1000/60)
}
// Leave a dialog using B while the right stick is still scrolling.
// Neither the camera nor the selection under the reticle should change.
frame()
delete root.dataset.arriving
panel.requestClose=()=>{layer=visit;visit.focus()}
frame(-1,0,.8)
frame(1,0,.8)
assert.equal(layer,visit)
for(let i=0;i<30;i++)frame(-1,0,.8)
console.log('camera updates from held scroll',steps)
assert.equal(steps,0)
assert(root.hasAttribute('data-studio-pad')&&!('padAim' in root.dataset))
frame();frame(-1,0,.8)
assert(movement.lookY>0)
frame()
// The same visit dialog hosts the desktop and room. Moving the menu
// stick while entering the room must never start a walk.
root.dataset.arriving='desktop'
chrome.click=()=>{delete root.dataset.arriving;visit.focus()}
chrome.focus()
frame(0,-.52)
assert.equal(root.dataset.arriving,undefined)
const before=steps
for(let i=0;i<30;i++)frame(-1,-.52)
console.log('walking updates from held menu stick',steps-before)
assert.equal(steps,before)
frame();frame(-1,-.52)
assert(movement.forward>0)
// A launcher remains usable with D-pad buttons alone. No held press may
// become an extra confirmation after the screen changes.
frame()
root.dataset.arriving='desktop';chrome.focus()
for(let i=0;i<30;i++)frame(13)
frame()
for(let i=0;i<30;i++)frame(0)
assert.equal(root.dataset.arriving,undefined)
assert.equal(confirmations,0)
frame();frame(-1,0,.8);assert(movement.lookY>0)
// A disconnect clears any live motion. No confirmation on reconnect,
// returning from a level, or regaining focus until the button is released.
pad.connected=false
window.dispatchEvent(Object.assign(new Event('gamepaddisconnected'),{gamepad:pad}))
assert.equal(movement,undefined)
frame()
pad.connected=true
window.dispatchEvent(Object.assign(new Event('gamepadconnected'),{gamepad:pad}))
for(const transition of ['reconnect','chapter','focus']){
 if(transition==='chapter'){
  game.open=true;frame(0)
  game.open=false;game.dispatchEvent(new Event('close'))
 }else if(transition==='focus'){
  window.dispatchEvent(new Event('blur'));window.dispatchEvent(new Event('focus'))
 }
 const start=confirmations
 for(let i=0;i<30;i++)frame(0)
 assert.equal(confirmations,start,transition+' held confirm')
 frame();frame(0);frame(0)
 assert.equal(confirmations,start+1,transition+' new confirm')
}
console.log('PASS · neutral sticks across dialog and desktop, disconnect, chapter and focus')
window.dispatchEvent(new Event('pagehide'))
assert.equal(tick,null)
