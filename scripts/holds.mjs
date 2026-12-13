import {strict as assert} from 'node:assert'
import {hold} from '../src/lib/hold.ts'
const before={window:globalThis.window,document:globalThis.document}
globalThis.window=new EventTarget()
globalThis.document=new EventTarget()
function button(){
 const node=new EventTarget()
 node.setPointerCapture=id=>node.id=id
 node.hasPointerCapture=id=>node.id===id
 node.contains=t=>t===node
 node.dataset={}
 node.removeAttribute=()=>delete node.dataset.held
 node.getBoundingClientRect=()=>({left:0,right:44,top:0,bottom:44})
 const reset=hold(node,()=>node.active=true,()=>node.active=false)
 const event=(type,id=1)=>Object.assign(new Event(type),{pointerId:id,button:0,pointerType:'touch'})
 return {node,reset,event,down:(id=1)=>node.onpointerdown(event('pointerdown',id))}
}
try{
 const walk=button(),side=button()
 walk.down();side.down(2)
 window.dispatchEvent(walk.event('pointerup'))
 assert(!walk.node.active&&side.node.active)
 window.dispatchEvent(Object.assign(new Event('touchend'),{touches:[]}))
 assert(!side.node.active)
 for(const event of ['pointercancel','lostpointercapture','blur','pagehide','orientationchange','resize','visibilitychange','contextmenu','selectstart','outside']){
  walk.down()
  assert(walk.node.active)
  if(event==='lostpointercapture')walk.node.dispatchEvent(walk.event(event))
  else if(event==='outside')walk.node.dispatchEvent(Object.assign(walk.event('pointermove'),{clientX:104,clientY:20}))
  else if(event==='contextmenu'||event==='selectstart')walk.node['on'+event](new Event(event))
  else (event==='visibilitychange'?document:window).dispatchEvent(walk.event(event))
  assert(!walk.node.active,event)
 }
 walk.node.setPointerCapture=()=>{throw Error('expired')}
 walk.down()
 assert(!walk.node.active)
 console.log('PASS · independent pointers, cancellation, app changes, selection and failed capture')
}finally{Object.assign(globalThis,before)}
