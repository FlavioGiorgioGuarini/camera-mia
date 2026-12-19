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
 closest(selector){return selector==='dialog[open]'?panel:null}
 contains(node){return node===this||!!node?.parentElement&&this.contains(node.parentElement)}
 querySelector(key){return this.selectors[key]??null}
 focus(){document.activeElement=this}
}
globalThis.HTMLElement=Element
globalThis.window=new EventTarget()
globalThis.getComputedStyle=node=>({overflowY:node===panel?'hidden':'auto'})
const panel=new Element('macCV'),root=new Element('html'),desk=new Element('retro')
const visit=new Element('visit'),game=new Element('game'),control=new Element('button',panel)
const text=new Element('cv',panel),letter=new Element('letter',panel)
const files=new Element('files',panel),index=new Element('index',panel)
const tab=new Element('button',index)
for(const page of [text,letter,files,index])page.scrollHeight=1800
const chrome=new Element('chrome')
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
studioPad(()=>undefined)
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
 panel.id='other';index.focus();measure(index)
 console.log(hz+' Hz · CV, CV from index, PDF, letter, unrelated scroller',readings)
 assert.deepEqual(readings,[280,280,280,280,280])
}
window.dispatchEvent(new Event('pagehide'))
assert.equal(tick,null)
