import assert from 'node:assert/strict'
import {padFamily,padSummary,currentPad} from '../src/lib/pad-status.ts'
import {gamepad,onPadSlot} from '../src/lib/crossing/gamepad.ts'

const families=new Map([
 ['Wireless Controller','Gamepad'],
 ['Bluetooth Gamepad','Gamepad'],
 ['Unknown private identifier','Gamepad'],
 ['Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)','DUALSHOCK 4'],
 ['054C-05C4-Wireless Controller','DUALSHOCK 4'],
 ['USB VID_054C&PID_0CE6','DualSense'],
 ['Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0df2)','DualSense'],
 ['Vendor: 1234 Product: 054c','Gamepad'],
 ['Vendor: 1234 Product: 09cc','Gamepad'],
 ['DualSense Edge Wireless Controller','DualSense Edge'],
 ['Xbox Wireless Controller','Xbox'],
 ['Xbox One Controller','Xbox One'],
 ['Nintendo Switch Pro Controller','Switch Pro']
])
for(const [id,family] of families){
 assert.equal(padFamily(id),family,id)
 assert.equal(padSummary(padFamily(id)),family,'device name cannot provide transport or battery')
}
assert.equal(padSummary('DualSense',{transport:'usb',battery:0}),'DualSense · USB · ≈0%')
assert.equal(padSummary('DualSense',{transport:'bluetooth',battery:70,charging:true}),'DualSense · Bluetooth · ≈70% · ⚡')
assert.equal(padSummary('DualSense',{transport:'usb',battery:100,charging:false}),'DualSense · USB · ≈100%')
for(const battery of [undefined,null,Infinity,-20,110,'90',NaN]){
 assert.equal(padSummary('Xbox',{battery,transport:'wireless'}),'Xbox')
}
const make=(id,index)=>({id,index,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false,value:0}))})
const one=make('DUALSHOCK 4',0),two=make('Xbox Wireless Controller',1)
let slot=-1
onPadSlot(index=>{slot=index})
assert.equal(currentPad([],slot),undefined)
assert.equal(currentPad([{...one,mapping:''},null],slot),undefined)
assert.equal(currentPad([{...one,connected:false}],slot),undefined)
assert.deepEqual(currentPad([null,two],slot),{index:1,family:'Xbox'})
assert.equal(currentPad([one,two],slot),undefined)
const input=gamepad()
one.buttons[0].pressed=true
assert(input.read([one,two]).pressed)
assert.deepEqual(currentPad([one,two],slot),{index:0,family:'DUALSHOCK 4'})
input.release(true);one.buttons[0].pressed=false
input.read([one,two])
two.axes[0]=-.9
assert(input.read([one,two]).right<0)
assert.deepEqual(currentPad([one,two],slot),{index:1,family:'Xbox'})
assert.deepEqual(currentPad([one,null],slot),{index:0,family:'DUALSHOCK 4'})
assert.equal(currentPad([null,null],slot),undefined)
console.log('PASS model names, explicit telemetry only, valid battery boundaries, multi-pad handoff and disconnect')
