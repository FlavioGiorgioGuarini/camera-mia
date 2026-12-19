import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import * as T from 'three'
import {canShop,nearPanel,panel} from '../src/lib/crossing/rome-basket.ts'
import {markGarageTransfer,takeGarageTransfer} from '../src/lib/crossing/recovery.ts'

// Run the actual shop state machine and garage digit actions. Stub expensive
// scenery and fail at the very first lift allocation, before boarding starts.
globalThis.window=new EventTarget()
globalThis.history={state:{other:17},replaceState(state){this.state=state}}
globalThis.document={createElement:()=>({setAttribute(){},append(){},remove(){}})}
globalThis.HTMLCanvasElement=class {}
globalThis.THREE=T
const fixtures={
 '../base':'export const base=""',
 '../awards-game':'export const award=()=>{}',
 './rome-garage.css?inline':'export default ""',
 './rome-hud.json':'export default {en:{}}',
 './rome-art':`
  export const pi=Math.PI,tau=pi*2,clamp=THREE.MathUtils.clamp,vec=(...a)=>new THREE.Vector3(...a),
   street={size:3000,heading:()=>0,point:()=>vec()},riding=street,passage=street,prng=()=>()=>0,
   group=p=>{const g=new THREE.Group();p.add(g);return g},city=function*(){return ()=>{}},
   halo=()=>{},sign=0,amphitheatre=0,district=0,rung=0,shards=[],yaw=0,along=p=>p
  export class Art{mats={};box(){}*flush(){}}
 `,
 './rome-encore':'export const encore=()=>({active:()=>false})',
 './rome-foley':'export const vaultAudio=()=>({})',
 './rome-retort':'export const retort=()=>({})',
 './rome-water':'export const roadWater=()=>({})',
 './rome-street':'export const bellsAt=[],createRide=function*(){return {mount(){},tick:()=>({s:0,bell:-1})}}',
 './staging':'export const portion=steps=>steps.next().done',
 './rome-checkout':`
  export function* nightShop(w,a,g,text,save){
   const map=new THREE.CanvasTexture({})
   w.evicted=0
   map.addEventListener('dispose',()=>w.evicted++)
   g.add(new THREE.Mesh(new THREE.PlaneGeometry(),new THREE.MeshBasicMaterial({map})))
   w.buy=save
   return {*prepare(){},tick:(f,food,ready,cups,near)=>({food,panel:near(),leave:f.leave})}
  }
 `,
 './rome-garage-art':'export const doorHold=0,rideEnd=0,garageArt=()=>{throw Error("lift interrupted")}',
 './rome-lift':'export const cabinFile=()=>({dispose(){}})',
 './rome-pin-pad':'export const pinLights=()=>()=>{},entryPad=()=>({press(){},dispose(){},blur(){}})'
}
const hooks=registerHooks({resolve(id,context,next){
 if(Object.hasOwn(fixtures,id))return {url:'data:text/javascript,'+encodeURIComponent(fixtures[id]),shortCircuit:true}
 if(id.startsWith('.')&&!/\.\w+$/.test(id))return next(id+'.ts',context)
 return next(id,context)
}})
const {create}=await import('../src/lib/crossing/rome.ts').finally(()=>hooks.deregister())

function start(data){
 const saves=[]
 const w={lang:'en',hp:1200,pos:new T.Vector3(),scene:new T.Scene(),camera:new T.PerspectiveCamera(),
  say(){},music(){},sound(){},hud(a,b,c){w.verb=c},checkpoint:d=>saves.push(JSON.parse(JSON.stringify(d)))}
 const level=create(w,data)
 for(const _ of level.opening){}
 const step=(pressed=false,leave=false)=>level.tick({dt:1/60,time:leave?.2:0,pressed,leave})
 return {w,saves,step}
}
const old={area:'store',food:5,meters:0,count:0,bells:0,cups:2,hp:734,encore:true}
for(const data of [undefined,old,...[1,'true',false,{}].map(garageUnlocked=>({...old,garageUnlocked})),
 {...old,area:'other',garageUnlocked:true}]){
 const {w}=start(data)
 assert.deepEqual(w.pos.toArray(),[0,0,4.92])
 assert.equal(w.yaw,0)
}
const original=start(old)
original.w.pos.set(panel.x-1.6,0,panel.z)
original.step(true)
const digit=d=>original.w.actions.find(a=>a.label===d).run()
for(const d of '00000014110')digit(d)
assert.equal(original.saves.length,0)
assert.deepEqual(history.state,{other:17})
assert.throws(()=>digit('3'),/lift interrupted/)
assert.deepEqual(original.saves,[{...old,garageUnlocked:true}])
assert.equal(takeGarageTransfer(),true)
assert.equal(takeGarageTransfer(),false)
assert.deepEqual(history.state,{other:17})

const {w,step,saves}=start(original.saves[0])
assert.equal(w.hp,old.hp)
assert(canShop(w.pos.x,w.pos.z)&&nearPanel(w.pos.x,w.pos.z,w.yaw))
assert(Math.abs(w.pos.z-panel.z)<.001&&Math.abs(w.yaw+Math.PI/2)<.001)
step()
assert.equal(w.verb,'GARAGE')
assert(!w.cinematic)
assert.equal(saves.length,0)
assert.throws(()=>step(true),/lift interrupted/)
assert.equal(saves.length,0,'retry must not create another checkpoint or require digits')
assert(Number.isSafeInteger(history.state.cmGarageAt))
markGarageTransfer(false)
assert.equal(takeGarageTransfer(),false)
for(const at of [Date.now()-360000,Date.now()+60000,'bad',null]){
 history.state.cmGarageAt=at
 assert.equal(takeGarageTransfer(),false)
 assert.deepEqual(history.state,{other:17})
}
const write=history.replaceState
history.replaceState=()=>{throw Error('storage disabled')}
markGarageTransfer(true)
assert.equal(takeGarageTransfer(),false)

// A tab reload can preserve storage without retaining history.state.
const tab=new Map(),key='cm.garage.transfer.1'
globalThis.location={pathname:'/camera-mia/en/'}
globalThis.sessionStorage={getItem:k=>tab.get(k)??null,setItem:(k,v)=>tab.set(k,v),removeItem:k=>tab.delete(k)}
const nav={type:'reload'}
const originalEntries=performance.getEntriesByType
performance.getEntriesByType=()=>[nav]
markGarageTransfer(true)
assert.match(tab.get(key),/^\d+\|\/camera-mia\/en\/$/)
assert.equal(takeGarageTransfer(),true)
assert.equal(takeGarageTransfer(),false)
for(const bad of ['bad',Date.now()-300001,Date.now()+60000]){
 tab.set(key,bad+'|'+location.pathname)
 assert.equal(takeGarageTransfer(),false)
 assert(!tab.has(key))
}
markGarageTransfer(true)
location.pathname='/camera-mia/it/'
assert.equal(takeGarageTransfer(),false,'another language')
nav.type='navigate'
markGarageTransfer(true)
assert.equal(takeGarageTransfer(),false,'new visit')
document.wasDiscarded=true
markGarageTransfer(true)
assert.equal(takeGarageTransfer(),true)
markGarageTransfer(true)
markGarageTransfer(false)
assert.equal(takeGarageTransfer(),false,'normal departure')
history.replaceState=write
for(const bad of [Date.now()-360000,Date.now()+60000,'bad',null]){
 history.state.cmGarageAt=bad
 history.replaceState=()=>{throw Error('history write denied while boarding')}
 markGarageTransfer(true)
 history.replaceState=write
 assert.equal(takeGarageTransfer(),true,'old history hid a fresh same-tab transfer')
 assert.equal(takeGarageTransfer(),false)
 assert.deepEqual(history.state,{other:17})
 assert(!tab.has(key))
}
markGarageTransfer(true)
assert.equal(takeGarageTransfer(),true)
assert(!tab.has(key))
assert.deepEqual(history.state,{other:17})
Object.defineProperty(globalThis,'sessionStorage',{configurable:true,get(){throw Error('storage denied')}})
markGarageTransfer(true)
assert.equal(takeGarageTransfer(),true)
assert.equal(takeGarageTransfer(),false)
delete globalThis.sessionStorage
performance.getEntriesByType=originalEntries

const checkout=start(original.saves[0])
checkout.w.buy(7)
assert.equal(checkout.w.evicted,0,'keep labels visible during checkout')
assert.deepEqual(checkout.saves[0],{...old,food:7,garageUnlocked:true})
checkout.step(false,true)
assert.equal(checkout.w.evicted,1,'release labels when leaving without the lift')
assert.equal(checkout.saves.at(-1).area,'street')
assert(!('garageUnlocked' in checkout.saves.at(-1)))
console.log('Rome PIN checkpoint passed: legacy, malformed, wrong PIN, interrupted lift, explicit retry, checkout')
