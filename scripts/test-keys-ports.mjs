// Synthetic Web MIDI only. No audio device, network, storage or real ports.
import assert from 'node:assert/strict'
import {getEventListeners} from 'node:events'
import {keysPlay} from '../src/lib/keys-play.ts'
import {keysCopy} from '../src/lib/keys-copy.ts'

globalThis.window=Object.assign(new EventTarget(),{isSecureContext:true})
globalThis.document=Object.assign(new EventTarget(),{hidden:false})
globalThis.Option=class {
 constructor(text,value,_,selected){Object.assign(this,{text,value,selected})}
}
const listeners=p=>getEventListeners(p,'midimessage').length
let access,requests=0
Object.defineProperty(navigator,'requestMIDIAccess',{value:async config=>{
 requests++
 assert.deepEqual(config,{sysex:false})
 return access
}})
function setup(id,waiting='MIDI'){
 access=Object.assign(new EventTarget(),{inputs:new Map()})
 Object.defineProperty(access,'outputs',{get:()=>assert.fail('read MIDI outputs')})
 const inputs=access.inputs,status=[]
 const sync=()=>access.dispatchEvent(new Event('statechange'))
 function port(id,name,connection='closed'){
  const p=Object.assign(new EventTarget(),{
   name,id:'private-'+id,connection,state:'connected',opens:0,closes:0,
   async open(){this.opens++;this.connection='open';sync();return this},
   async close(){this.closes++;this.connection='closed';sync();return this},
   send(){assert.fail('unexpected output')},
   emit(...data){this.dispatchEvent(Object.assign(new Event('midimessage'),{data}))}
  })
  inputs.set(p.id,p)
  return p
 }
 const selector=Object.assign(new EventTarget(),{
  changes:0,
  replaceChildren(...options){
   this.options=options;this.changes++
   this.value=options.find(o=>o.selected)?.value??''
   assert(!options.some(o=>o.value.includes('private-')),'port IDs in DOM')
  },
  choose(n){this.value=String(n);this.dispatchEvent(new Event('change'))}
 })
 const stage={active:new Map(),cc:new Map(),updates:0,update(){this.updates++}}
 const play=keysPlay(id,()=>undefined,stage,()=>{},0)
 let returned=0
 const connect=()=>play.plug(selector,x=>status.push(x),waiting,()=>returned++)
 return {inputs,port,selector,stage,sync,status,play,connect,returned:()=>returned}
}
const settle=()=>new Promise(resolve=>setImmediate(resolve))
const models={m:'ROLI Seaboard M',rise:'ROLI Seaboard RISE 2',lx:'Nektar Impact LX88+'}
for(const lang of ['it','en','fr','pt-BR','es','ja','zh-Hans','ar','he','ko','sw','pl','ru','uk']){
 const copy=keysCopy(lang)
 for(const id of Object.keys(models)){
  const {inputs,port,selector,stage,sync,status,play,connect,returned}=setup(id,copy.waiting)
  const other=port('pedals','Pedal board')
  const devices=Object.fromEntries(Object.entries(models).map(([k,name])=>[k,port(k,name)]))
  const chosen=devices[id]
  const before=requests
  await connect()
  assert.equal(requests,before+1)
  assert.equal(status.at(-1),'connected')
  assert.equal(listeners(chosen),1)
  assert.equal([...inputs.values()].filter(p=>p.opens).length,1)
  assert.equal(chosen.opens,1)
  const original=selector.changes
  sync();sync()
  assert.equal(selector.changes,original,'connection notifications must not replace the focusable selector')
  for(let n=0;n<12;n++)chosen.emit(0x91+n,48+n,110)
  assert.equal(play.visible.size,12)
  const count=stage.updates
  chosen.emit(0xe0,127,127)
  assert.equal(stage.updates-count,1,'manager pitch or physical wheel changes must redraw once')
  if(id==='lx'){
   assert.equal(stage.cc.get(128),1,'global LX wheel must move even with no global notes')
   assert([...play.active.values()].every(t=>t.bend===0),'other LX channels keep their own pitch')
  }
  chosen.state='disconnected';sync()
  assert.equal(status.at(-1),'missing')
  assert.equal(chosen.closes,1)
  if(id==='lx')assert.equal(stage.cc.get(128),.5,'wheel recentres on disconnect')
  assert(!play.visible.size&&!listeners(chosen))
  assert.equal(selector.value,'')
  assert.equal(selector.options[0].text,copy.waiting)
  assert(selector.options[0].disabled)
  for(const p of inputs.values())p.emit(0x90,44,96)
  assert(!play.visible.size,'unselected device must not start playing')
  chosen.state='connected';sync();await settle()
  assert.equal(listeners(chosen),1)
  chosen.emit(0x91,60,106)
  assert(play.visible.has(60))
  selector.choose(0);await settle()
  assert.equal(listeners(chosen),0)
  assert.equal(listeners(other),1)
  assert.equal(play.visible.size,0)
  other.emit(0x92,65,112)
  document.hidden=true;document.dispatchEvent(new Event('visibilitychange'))
  assert(!play.visible.size)
  other.emit(0x92,65,112)
  assert(!play.visible.size)
  document.hidden=false
  other.emit(0x92,65,112)
  window.dispatchEvent(new Event('blur'))
  assert(!play.visible.size)
  document.activeElement=selector
  inputs.clear();sync()
  assert.equal(returned(),1)
  assert(selector.hidden)
  assert.equal(listeners(other),0)
  assert.equal(other.closes,1)
  document.activeElement=undefined
  play.close()
  assert.equal(getEventListeners(access,'statechange').length,0)
  assert.equal(getEventListeners(selector,'change').length,0)
 }
}
console.log('PASS · 14 languages × 3 profiles, port choice, hot-plug, no fallback, focus, 12-note wheel updates, cleanup')
{
 const {port,selector,connect,play}=setup('m')
 const first=port('1',models.m),second=port('2',models.m,'open')
 await connect()
 assert.notEqual(selector.options[0].text,selector.options[1].text)
 selector.choose(1)
 assert.equal(listeners(second),1)
 assert.equal(first.closes,1)
 play.close()
 assert.equal(second.closes,0,'do not close a previously open input')
 assert.equal(listeners(second),0)
}
{
 const {port,selector,connect,play,status}=setup('rise')
 const pending=port('pending',models.rise),selected=port('next',models.lx)
 const deferred=Promise.withResolvers()
 pending.open=()=>deferred.promise
 const opening=connect()
 await settle()
 selector.choose(1)
 await settle()
 deferred.resolve(pending)
 await opening
 assert.equal(pending.closes,1)
 assert.equal(listeners(pending),0)
 assert.equal(listeners(selected),1)
 assert.equal(status.at(-1),'connected')
 play.close()
}
{
 const {port,connect,play,status}=setup('lx')
 const selected=port('opening',models.lx)
 const deferred=Promise.withResolvers()
 selected.open=()=>deferred.promise
 const opening=connect()
 await settle()
 play.close();deferred.resolve(selected)
 await opening
 assert.equal(listeners(selected),0)
 assert.equal(selected.closes,1)
 assert(!status.includes('connected'))
}
{
 const {port,connect,play,status}=setup('lx')
 const selected=port('denied',models.lx)
 selected.open=async()=>{throw Error('port busy')}
 await connect()
 assert.equal(listeners(selected),0)
 assert.equal(status.at(-1),'missing')
 play.close()
}
console.log('PASS · duplicate labels, pre-opened port, selection and closure during open, unavailable input')
{
 const {connect,play,status}=setup('m')
 window.isSecureContext=false
 const before=requests
 await connect()
 assert.equal(requests,before)
 assert.deepEqual(status,['unsupported'])
 window.isSecureContext=true
 play.close()
}
{
 const {connect,play,status}=setup('rise')
 const deferred=Promise.withResolvers()
 access=deferred.promise
 const attempt=connect()
 deferred.reject(new Error('permission denied'))
 await attempt
 assert.deepEqual(status,['blocked'])
 play.close()
}
{
 const {port,connect,play,status}=setup('lx')
 const device=port('deferred',models.lx)
 const original=access,deferred=Promise.withResolvers()
 access=deferred.promise
 const attempt=connect()
 play.close()
 deferred.resolve(original)
 await attempt
 assert.equal(device.opens,0)
 assert.deepEqual(status,[])
}
console.log('PASS · insecure context, denied permission and permission returned after closing')
