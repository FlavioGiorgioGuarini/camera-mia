// Run with Node >=24.11.1. No browser, permission request or device is used.
import assert from 'node:assert/strict'
import {crc32} from 'node:zlib'
import {watchSony,requestSony} from '../src/lib/sony-hid.ts'

assert.equal(await requestSony(),false)
watchSony(()=>assert.fail())()
const tick=()=>new Promise(resolve=>setImmediate(resolve))
const emit=(target,name,fields={})=>target.dispatchEvent(Object.assign(new Event(name),fields))
const host=new EventTarget(),hid=new EventTarget(),events=[]
let pads=[],devices=[],prompts=0,choice=[],writes=0
const pad=(index,pid='09cc')=>({index,id:'Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: '+pid+')',connected:true,mapping:'standard'})
const device=(productId,vendorId=0x054c)=>Object.assign(new EventTarget(),{
 productId,vendorId,opened:false,opens:0,closes:0,
 async open(){this.opens++;this.opened=true},
 async close(){this.closes++;this.opened=false},
 sendReport(){writes++},sendFeatureReport(){writes++},receiveFeatureReport(){writes++}
})
hid.getDevices=async()=>devices
hid.requestDevice=async({filters})=>{
 prompts++
 assert.deepEqual(filters,[0x05c4,0x09cc,0x0ce6,0x0df2].map(productId=>({vendorId:0x054c,productId})))
 if(choice===null)throw new Error('cancel')
 devices=choice
 return choice
}
Object.defineProperties(globalThis,{
 window:{value:host,configurable:true},
 navigator:{value:{hid,getGamepads:()=>pads},configurable:true}
})
const publish=(index,info)=>events.push([index,info])
function expect(index,info){
 assert.deepEqual(events.splice(0),[[index,info]])
}
function report(d,id,length,offset,status,corrupt=false){
 // Assemble the whole raw packet, then hand the subscriber an offset DataView.
 const packet=Buffer.alloc(length)
 packet[0]=id
 packet[offset]=status
 if(length===78){
  packet.writeUInt32LE(crc32(Buffer.concat([Buffer.from([0xa1]),packet.subarray(0,74)])),74)
  if(corrupt)packet[6]^=1
 }
 emit(d,'inputreport',{reportId:id,data:new DataView(packet.buffer,packet.byteOffset+1,length-1)})
}
const a=device(0x09cc),foreign=device(0x09cc,0x1234),dongle=device(0x0ba0)
devices=[foreign,dongle,a]
pads=[null,null,pad(2)]
const stop=watchSony(publish)
await tick()
assert.equal(prompts,0)
assert.equal(a.opens,1)
assert.equal(foreign.opens+dongle.opens,0)
report(a,1,64,30,0x14)
expect(2,{transport:'usb',battery:45,charging:true})
for(let i=0;i<60;i++)report(a,1,64,30,0x14)
assert.equal(events.length,0)
report(a,1,64,30,0x1b)
expect(2,{transport:'usb',battery:100,charging:false})
report(a,1,64,30,0x1e)
expect(2,{transport:'usb'})
report(a,1,10,0,1)
expect(2,{transport:'bluetooth'})
report(a,0x11,78,32,0x07)
expect(2,{transport:'bluetooth',battery:75,charging:false})
report(a,0x11,78,32,0x18)
expect(2,{transport:'bluetooth',battery:85,charging:true})
report(a,0x11,78,32,0x18,true)
expect(2,null)
for(const [id,len] of [[1,63],[1,65],[0x11,77],[0x31,78],[0x11,64]])report(a,id,len,30,8)
assert.equal(events.length,0)
console.log('PASS DS4 USB, minimal/extended BT, status bins, invalid reports, CRC, deduplication')

report(a,1,64,30,0x00)
expect(2,{transport:'usb',battery:5,charging:false})
pads.push(pad(3))
emit(host,'gamepadconnected')
expect(2,null)
assert.equal(a.closes,1)
report(a,1,64,30,0x15)
assert.equal(events.length,0)
pads=[pad(0)]
emit(host,'gamepaddisconnected')
await tick()
const other=device(0x09cc)
devices=[a,other]
emit(hid,'connect',{device:other})
await tick()
assert.equal(a.opened||other.opened,false)
pads=[{...pad(0),id:'Wireless Controller'}]
devices=[a]
emit(hid,'disconnect',{device:other})
await tick()
assert.equal(a.opened,false)
assert.equal(prompts,0)
console.log('PASS ambiguous identities and reconnect')

const b=device(0x0ce6),edge=device(0x0df2),original=device(0x05c4)
pads=[{...pad(0),id:'054c-0ce6-DualSense'},pad(1,'0DF2'),{...pad(2),id:'USB VID_054C&PID_05C4'}]
choice=null
assert.equal(await requestSony(),false)
choice=[]
assert.equal(await requestSony(),false)
choice=[b,edge,original]
assert.equal(await requestSony(),true)
await tick()
assert.equal(prompts,3)
report(original,1,64,30,0x1a)
expect(2,{transport:'usb',battery:100,charging:true})
report(b,1,64,53,0x02)
expect(0,{transport:'usb',battery:25,charging:false})
report(edge,0x31,78,54,0x16)
expect(1,{transport:'bluetooth',battery:65,charging:true})
report(b,1,64,53,0x2a)
expect(0,{transport:'usb',battery:100,charging:false})
report(b,1,64,53,0xa0)
expect(0,{transport:'usb'})
report(edge,0x31,78,54,0x03,true)
expect(1,null)
devices=[original,edge]
emit(hid,'disconnect',{device:b})
expect(0,null)
await tick()
assert.equal(b.closes,1)
stop()
expect(2,null)
assert.equal(edge.closes,1)
assert.equal(original.closes,1)
console.log('PASS DualSense USB/BT, Edge, DS4 original, click-only chooser, teardown')

const pending=device(0x05c4)
let finish
pending.open=()=>new Promise(resolve=>{finish=()=>{pending.opened=true;resolve()}})
devices=[pending]
const stopLate=watchSony(publish)
await tick()
stopLate()
finish()
await tick()
assert.equal(pending.closes,1)
report(pending,1,64,30,0x18)
assert.equal(events.length,0)
const borrowed=device(0x05c4)
borrowed.opened=true
devices=[borrowed]
const stopBorrowed=watchSony(publish)
await tick()
report(borrowed,1,64,30,0x18)
expect(2,{transport:'usb',battery:85,charging:true})
stopBorrowed()
expect(2,null)
assert.equal(borrowed.closes,0)
assert.equal(writes,0)
console.log('PASS delayed open, borrowed handle, no device writes or feature requests')

