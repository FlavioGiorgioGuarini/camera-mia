import assert from 'node:assert/strict'
import {gamepad,gamepadMenu} from '../src/lib/crossing/gamepad.ts'
const make=(index=0)=>({index,mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false,value:0}))})
const ctrl=gamepad(),p=make(2)
function read(held=[],axes=[0,0,0,0]){
 p.axes=axes
 p.buttons.forEach((b,i)=>b.pressed=held.includes(i))
 return ctrl.read([null,null,p])
}
assert.equal(read(),undefined)
assert.equal(read([],[.13,.13,.09,-.09]),undefined)
p.mapping=''
assert.equal(read([0],[1,1]),undefined)
p.mapping='standard'
p.connected=false
assert.equal(read([0]),undefined)
p.connected=true
let frame=read([0,7,3],[1,-1,.91,-.76])
assert(frame.run&&frame.pressed&&frame.use&&frame.light&&!frame.skip)
assert(Math.abs(Math.hypot(frame.right,frame.forward)-1)<1e-6&&frame.forward>0&&frame.right>0)
assert(Math.abs(Math.hypot(frame.lookX,frame.lookY)-1)<1e-6&&frame.lookY<0)
assert(ctrl.active(2)&&!ctrl.active(1))
for(let i=0;i<60;i++){
 frame=read([0,7,3])
 assert(frame.use&&!frame.pressed&&!frame.light&&frame.run&&!frame.skip)
}
assert(!read().use)
assert(read([9]).pause)
ctrl.release()
for(let i=0;i<10;i++)assert.equal(read([9,0]),undefined)
for(let i=0;i<10;i++)assert.equal(read([],[0,.22,.21,.03]),undefined)
assert.equal(read(),undefined)
assert(read([9]).pause)
assert(!read([9]).pause)
read()
assert(read([1,2,5]).choose)
assert.equal(read([1,2,5]).choice,0)
assert.equal(read([4]).choice,-1)
assert.equal(read([15]).choice,1)
assert.equal(read([12]).menuY,-1)
assert.equal(read([],[0,1]).menuY,1)
assert.equal(read([],[0,1]).menuY,0)
assert.equal(read([],[0,1]).choice,0)
const gentle=read([],[.32,0,.32,0])
assert(gentle.right>0&&gentle.right<.3&&gentle.lookX>0&&gentle.lookX<gentle.right)
assert.equal(read([],[.11,-.11,.1,-.1]).right,0)
assert.equal(read([],[NaN,0,Infinity,0]).lookX,0)
assert(read([10]).run)
assert(read([0]).use)
assert.equal(ctrl.read([null,null,null]),undefined)
assert(!ctrl.active())
assert.equal(read([0]),undefined)
read()
assert(read([0]).pressed)
ctrl.release(true)
assert(!ctrl.active())
assert.equal(read([0]),undefined)
read()
assert.equal(read(),undefined)
console.log('PASS standard layout, radial motion, precise look, one-shot events, continuous use, controller takeover and rearming')
class Control extends EventTarget{
 clicks=0
 focus(){document.activeElement=this}
 getClientRects(){return [1]}
 click(){this.clicks++}
}
class Input extends Control{
 type='range';value=0
 stepUp(n){this.value+=n}
 stepDown(n){this.value-=n}
}
class Select extends Control{selectedIndex=0;options=[1,2]}
globalThis.HTMLSelectElement=Select
globalThis.HTMLInputElement=Input
globalThis.document={activeElement:null}
const resume=new Control(),range=new Input(),select=new Select(),exit=new Control()
const panel={querySelectorAll:()=>[resume,range,select,exit]}
let slides=0,changes=0
range.addEventListener('input',()=>slides++)
select.addEventListener('change',()=>changes++)
function nav(i){read();gamepadMenu(panel,read([i]))}
nav(0)
assert.equal(document.activeElement,resume)
assert.equal(resume.clicks,0)
nav(13)
nav(15)
assert.equal(range.value,5)
nav(14)
assert.equal(range.value,0)
assert.equal(slides,2)
nav(13)
nav(15)
assert.equal(changes,1)
assert.equal(select.selectedIndex,1)
nav(13)
assert.equal(document.activeElement,exit)
nav(1)
nav(9)
nav(13)
assert.equal(exit.clicks,0)
nav(0)
assert.equal(exit.clicks,1)
console.log('PASS native focus, range, select, explicit menu exit')
