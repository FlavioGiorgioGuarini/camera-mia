import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {Patience,stock,waste} from '../src/lib/arcade-rules.ts'
import {cardCopy} from '../src/lib/arcade-copy.ts'

// Real polling, gamepad edges, session lifetime and game rules. Only the
// DOM, canvas drawing, telemetry and animation clock are stand-ins.
const stub={
 './pad-status':'export function padStatus(){} export function setPadTelemetry(){}',
 './sony-hid':'export function requestSony(){} export function watchSony(){}',
 './arcade-paint':'export function screen(canvas,model){canvas.model=model;return ()=>{}}'
}
const hook=registerHooks({resolve(id,context,next){
 const text=stub[id]??(id.includes('.css')?'export default ""':undefined)
 if(text)return {url:'data:text/javascript,'+encodeURIComponent(text),shortCircuit:true}
 return next(id.startsWith('.')&&!id.endsWith('.ts')?id+'.ts':id,context)
}})
const {studioPad}=await import('../src/lib/studio-pad.ts')
const {mountArcade}=await import('../src/lib/arcade-mac.ts')
hook.deregister()

class Element extends EventTarget{
 constructor(tag='div',parent){
  super();this.tag=tag;this.children=[];this.dataset={};this.style={};this.attrs={}
  this.classList={add(){}};this.className=''
  parent?.append(this)
 }
 append(node){this.children.push(node);node.parent=this}
 replaceChildren(){if(this.contains(document.activeElement))document.activeElement=document.body;this.children=[]}
 contains(node){return node===this||this.children.some(n=>n.contains(node))}
 remove(){}
 setPointerCapture(){}
 get parentElement(){return this.parent}
 focus(){document.activeElement=this;this.onfocus?.()}
 scrollIntoView(options){assert.equal(options.block,'nearest');this.revealed=true}
 click(){if(!this.disabled)this.onclick?.({detail:0})}
 hasAttribute(name){return name==='data-studio-pad'&&'studioPad' in this.dataset}
 setAttribute(name,value){this.attrs[name]=value}
 getClientRects(){return !this.hidden&&(!this.parent||this.parent.getClientRects().length)?[1]:[]}
 closest(selector){
  if(selector==='dialog'||selector==='dialog[open]')return panel
  return null
 }
 matches(selector){return this.tag===selector}
 descendants(){return this.children.flatMap(n=>[n,...n.descendants()])}
 querySelectorAll(){return this.descendants().filter(n=>n.tag==='button'&&!n.disabled)}
 querySelector(selector){
  if(selector==='header strong')return title
  if(selector==='#macArcade')return panel
  if(selector.startsWith('#'))return chrome
  if(selector==='button:enabled')return this.querySelectorAll()[0]
  return this.descendants().find(n=>n.className===selector.slice(1))
 }
}
globalThis.window=new EventTarget()
Object.defineProperty(globalThis,'localStorage',{value:{getItem(){return null},setItem(){}}})
globalThis.HTMLSelectElement=class{}
globalThis.HTMLInputElement=class{}
globalThis.getComputedStyle=()=>({visibility:'visible'})
const panel=new Element('dialog'),title=new Element('strong',panel),app=new Element('div',panel)
const chrome=new Element(),visit=new Element('dialog'),game=new Element('dialog')
panel.open=visit.open=true
panel.requestClose=()=>{panel.open=false}
const root=new Element('html')
root.dataset.arriving='desktop'
globalThis.document=Object.assign(new EventTarget(),{
 documentElement:root,body:new Element('body'),hasFocus:()=>true,
 createElement:t=>new Element(t),querySelector:s=>s==='#visit'?visit:game
})
const pad={index:0,id:'DualSense',connected:true,mapping:'standard',axes:[0,0,0,0],
 buttons:Array.from({length:16},()=>({pressed:false,value:0}))}
Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]})
let id=0,time=0
Object.defineProperty(performance,'now',{value:()=>time})
const queue=new Map()
globalThis.requestAnimationFrame=fn=>{queue.set(++id,fn);return id}
globalThis.cancelAnimationFrame=key=>queue.delete(key)
function frame(button=-1,x=0,y=0,ms=20){
 pad.buttons.forEach((b,i)=>b.pressed=button===i)
 pad.axes=[x,y,0,0]
 time+=ms
 for(const [key,fn] of [...queue])if(queue.delete(key))fn(time)
}
const tap=i=>{frame(i);frame()}
const life=new AbortController()
mountArcade(app,'en',life.signal,()=>{})
studioPad(()=>undefined)
const cover=()=>app.querySelector('.arc-cover')
const machine=()=>app.querySelector('.arc-screen').model
const focused=()=>document.activeElement
assert.equal(focused().dataset.machine,'chords')
tap(0);tap(0)
const chords=machine(),start=chords.x
assert(cover().hidden)
for(let i=0;i<5;i++)frame(14)
assert.equal(chords.x,start-1)
assert.equal(focused().className,'arc-pause')
const elapsed=chords.elapsed
frame(-1,0,0,250)
assert(Math.abs(chords.elapsed-elapsed-.25)<1e-8,'4 Hz frame must retain 250 milliseconds')
tap(0);assert.equal(chords.turn,1)
tap(2);assert.equal(chords.drops,1)
frame(1);frame(1);frame()
assert(panel.open&&!cover().hidden)
assert.equal(focused().className,'arc-play')
tap(9);assert(cover().hidden&&machine()===chords)
tap(9);tap(1)
assert.equal(focused().dataset.machine,'chords')
tap(15);tap(0)
assert.equal(app.dataset.arcade,'patience')
assert.equal(focused().textContent,'24')
// Capture the live model once using its public tap entry point.
const originalTap=Patience.prototype.tap
let cards
Patience.prototype.tap=function(...args){cards=this;return originalTap.apply(this,args)}
try{tap(0)}finally{Patience.prototype.tap=originalTap}
assert.equal(focused().textContent,'23')
tap(2);assert.equal(focused().textContent,'24')
const board=app.querySelector('.arc-cards')
const pile=n=>board.children.find(p=>p.dataset.pile===String(n)).children
for(let n=0;n<24;n++)pile(stock)[0].click()
assert.match(pile(stock)[0].attrs['aria-label'],/Turn over the waste · 24/)
pile(stock)[0].click()
assert.equal(focused().textContent,'24')
// Select a run, not the top card, and keep keyboard focus on its head.
cards.piles=Array.from({length:13},()=>[])
cards.hidden.fill(0)
cards.piles[0]=[11,23,9]
cards.piles[1]=[25]
cards.piles[stock]=Array.from({length:52},(_,i)=>i).filter(i=>![11,23,9,25].includes(i))
pile(stock)[0].click()
pile(0)[0].click()
assert.equal(focused(),pile(0)[0])
assert.match(focused().attrs['aria-label'],/Queen · Spades/)
assert.match(pile(1)[0].attrs['aria-label'],/Valid destination/)
focused().click()
assert.equal(focused(),pile(0)[0])
assert.equal(focused().attrs['aria-pressed'],'false')
focused().click()
pile(1)[0].click()
assert.deepEqual(cards.piles[1],[25,11,23,9])
// Six hidden cards and a complete alternating run in one compact column.
const run=Array.from({length:13},(_,i)=>12-i+13*(i%2))
const neighbour=run.map(n=>n+26)
const rest=Array.from({length:52},(_,i)=>i).filter(i=>!run.includes(i)&&!neighbour.includes(i))
cards.piles=Array.from({length:13},()=>[])
cards.hidden[6]=6
cards.piles[5]=neighbour
cards.piles[6]=rest.splice(0,6).concat(run)
cards.piles[stock]=rest
pile(stock)[0].click()
assert.equal(pile(6).length,19)
const head=pile(6)[6],next=pile(6)[7]
assert(pile(6).every(card=>!card.style.top),'playable cards must use separate rows')
const navigate=key=>{
 const event=Object.assign(new Event('keydown',{cancelable:true}),{key})
 board.dispatchEvent(event)
 assert(event.defaultPrevented)
}
head.focus();navigate('End')
assert.equal(focused(),pile(6).at(-1))
assert(focused().revealed)
navigate('ArrowUp')
assert.equal(focused(),pile(6).at(-2))
navigate('Home');assert.equal(focused(),head)
navigate('ArrowDown');assert.equal(focused(),next)
tap(13);assert.equal(focused(),pile(6)[8])
const selected=pile(6)[12]
selected.parent.scrollTop=96
pile(5)[0].parent.scrollTop=128
selected.click()
assert.equal(focused(),pile(6)[12])
assert.equal(focused().parent.scrollTop,96)
assert.equal(pile(5)[0].parent.scrollTop,128)
assert(focused().revealed)
pile(6)[6].click()
pile(0)[0].click()
assert.deepEqual(cards.piles[0],run)
assert.equal(cards.hidden[6],5)
assert.equal(focused(),pile(0).at(-1))
tap(2)
assert.deepEqual(cards.piles[6].slice(6),run)
assert.equal(cards.hidden[6],6)
assert.equal(new Set(cards.piles.flat()).size,52)
assert.equal(cards.score,0)
console.log('PASS · 19-card tableau, independent scrolling, keyboard and controller focus, 13-card move and undo')
cards.hidden.fill(0)
// Last draw, win, undo by button, win again, undo by controller.
cards.piles=Array.from({length:13},()=>[])
for(let i=0;i<51;i++)cards.piles[7+Math.floor(i/13)].push(i)
cards.piles[stock]=[51]
pile(stock)[0].click()
for(const undo of [()=>app.querySelector('.arc-undo').click(),()=>tap(2)]){
 pile(waste)[0].click();pile(10)[0].click()
 assert.equal(cards.score,52)
 assert(board.inert&&!cover().hidden)
 undo()
 assert.equal(cards.score,51)
 assert(!board.inert&&cover().hidden,'undo must uncover the game')
 assert.equal(new Set(cards.piles.flat()).size,52)
}
tap(1);assert.equal(focused().dataset.machine,'patience')
tap(15);tap(0);tap(0)
const snake=machine()
frame(-1,0,-1)
for(let i=0;i<11;i++)frame()
assert.equal(snake.direction,'up')
tap(1);tap(1)
assert.equal(focused().dataset.machine,'wire')
tap(15);tap(0);tap(0)
const rally=machine()
for(const type of ['keydown','keyup']){
 panel.dispatchEvent(Object.assign(new Event(type),{key:'ArrowUp'}))
}
frame(-1,0,0,100)
assert.equal(rally.player,76,'short key tap between frames')
rally.player=100;rally.target=undefined
for(let i=0;i<6;i++)frame(13)
assert(rally.player>120)
frame()
const held=rally.player
for(let i=0;i<4;i++)frame()
assert.equal(rally.player,held)
for(let i=0;i<3;i++)frame(-1,0,-1)
assert(rally.player<held)
pad.connected=false;frame()
assert(panel.open&&!cover().hidden)
pad.connected=true;window.dispatchEvent(new Event('gamepadconnected'))
frame(0);frame(0);frame()
assert(!cover().hidden,'held confirmation must not resume a disconnected controller')
tap(0)
assert(cover().hidden&&machine()===rally)
window.dispatchEvent(new Event('blur'))
assert(!cover().hidden)
window.dispatchEvent(new Event('focus'))
frame(0);frame()
assert(!cover().hidden)
tap(0)
assert(cover().hidden)
tap(1);tap(1)
assert.equal(focused().dataset.machine,'rally')
// Model the button's Enter default action only for uncancelled keydowns.
function enter(repeat=false){
 const event=Object.assign(new Event('keydown',{cancelable:true}),{key:'Enter',repeat})
 if(app.dispatchEvent(event))focused().click()
}
app.descendants().find(n=>n.dataset.machine==='patience').focus()
enter()
for(let i=0;i<5;i++)enter(true)
assert.equal(focused().textContent,'24','holding Enter on the launcher must not draw cards')
enter()
assert.equal(focused().textContent,'23','a fresh press draws once')
app.querySelector('.arc-back').click()
for(const name of ['chords','wire','rally']){
 app.descendants().find(n=>n.dataset.machine===name).click()
 enter()
 const key=name==='rally'?'ArrowUp':'ArrowLeft'
 const arrow=(repeat=false)=>panel.dispatchEvent(Object.assign(new Event('keydown'),{key,repeat}))
 arrow()
 const first=machine().x
 arrow(true)
 if(name==='chords')assert.equal(machine().x,first-1,'normal horizontal repeat')
 tap(9)
 const pausedX=machine().x
 arrow(true)
 assert(!cover().hidden,name+' stale arrow after controller pause')
 tap(9)
 arrow(true)
 if(name==='chords')assert.equal(machine().x,pausedX,name+' stale arrow after resume')
 const button=app.querySelector('.arc-pad').children[0]
 const touch={button:0,pointerId:4,detail:1,pointerType:'touch'}
 const release=(type='pointerup')=>(type==='lostpointercapture'?button:window).dispatchEvent(Object.assign(new Event(type),touch))
 button.onpointerdown?.(touch)
 tap(9)
 release()
 button.onclick({...touch,pointerType:'mouse',pointerId:1})
 assert(!cover().hidden,name+' touch released after controller pause')
 tap(9)
 button.onpointerdown?.(touch)
 window.dispatchEvent(new Event('blur'))
 document.hidden=true
 const hiddenX=machine().x
 arrow()
 assert(!cover().hidden&&machine().x===hiddenX,name+' hidden command must not steer or start play')
 document.hidden=false
 window.dispatchEvent(new Event('focus'))
 release('lostpointercapture')
 button.onclick(touch)
 assert(!cover().hidden,name+' touch released after focus change')
 if(name==='rally')assert.equal(machine().target,undefined)
 button.onpointerdown?.(touch)
 release('lostpointercapture')
 button.onclick({...touch,pointerType:'mouse',pointerId:1})
 assert(cover().hidden,name+' fresh tap starts play')
 if(name==='rally'){
  const player=machine().player
  assert.equal(machine().target,player-24)
  button.onpointerdown(touch)
  frame(-1,0,0,150)
  release()
  button.onclick(touch)
  release('lostpointercapture')
  const afterHold=machine().player
  assert(afterHold<player-24)
  frame()
  assert.equal(machine().player,afterHold,'long touch ends without drift or an extra tap')
  button.setPointerCapture=()=>{throw new DOMException('Denied','NotFoundError')}
  for(const name of ['pointercancel','touchcancel','orientationchange','pointerup']){
   machine().player=100
   button.onpointerdown(touch)
   frame(-1,0,0,120)
   assert(machine().player<100)
   if(name==='touchcancel')window.dispatchEvent(Object.assign(new Event(name),{touches:[]}))
   else release(name)
   const stopped=machine().player
   frame()
   assert.equal(machine().player,stopped,'drift after '+name)
  }
 }
 app.querySelector('.arc-back').click()
 frame()
}
tap(1)
assert(!panel.open,'normal dialog close is restored on the launcher')
life.abort()
panel.open=true
for(const [lang,names] of Object.entries(cardCopy)){
 const lifetime=new AbortController()
 mountArcade(app,lang,lifetime.signal,()=>{})
 app.descendants().find(n=>n.dataset.machine==='patience').click()
 const zone=app.querySelector('.arc-cards')
 const label=n=>zone.children.find(p=>p.dataset.pile===String(n)).children.at(-1).attrs['aria-label']
 for(let i=0;i<4;i++)assert.equal(label(7+i),names[9]+' · '+names[11]+' · '+names[i])
 assert(label(2).includes(names[10]+' 3')&&label(2).endsWith(names[14]+' 2'))
 focused().click()
 assert(label(waste).startsWith(names[8]))
 lifetime.abort()
}
console.log('PASS · Macintosh controller routing, 4 Hz frame, quick keyboard tap, card labels and run focus, undo after win, paddle, pause, disconnect, blur, held keys, delayed touch and exit')
