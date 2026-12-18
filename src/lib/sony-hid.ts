// Read-only WebHID side channel. Gameplay always stays on the Gamepad API.
// Layouts and battery conventions: drivers/hid/hid-playstation.c in Linux
// https://github.com/torvalds/linux/blob/master/drivers/hid/hid-playstation.c
type Telemetry={transport?:'usb'|'bluetooth';battery?:number;charging?:boolean}
type Publish=(index:number,info:Telemetry|null)=>void
type Filter={vendorId:number;productId:number}
type Device=EventTarget&Filter&{opened:boolean;open():Promise<void>;close():Promise<void>}
type Bus=EventTarget&{
 getDevices():Promise<Device[]>
 requestDevice(options:{filters:Filter[]}):Promise<Device[]>
}
const filters=[0x05c4,0x09cc,0x0ce6,0x0df2].map(productId=>({vendorId:0x054c,productId}))
const sony=(d:Filter)=>filters.some(f=>f.vendorId===d.vendorId&&f.productId===d.productId)
function bus(){
 try{
  if(typeof navigator!=='undefined'&&globalThis.isSecureContext!==false)
   return (navigator as Navigator&{hid?:Bus}).hid
 }catch{/* Blocked by browser policy. */}
}

// A WebHID DataView excludes the report ID. The BT checksum includes the
// input prefix 0xa1 and that ID. CRC detects corruption, not device identity.
let table:Uint32Array|undefined
function intact(id:number,data:DataView){
 const lut=table??=Uint32Array.from({length:256},(_,c)=>{
  for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0)
  return c
 })
 let crc=(0xffffffff>>>8)^lut[0xff^0xa1]
 crc=(crc>>>8)^lut[(crc^id)&255]
 for(let i=0;i<73;i++)crc=(crc>>>8)^lut[(crc^data.getUint8(i))&255]
 return (~crc>>>0)===data.getUint32(73,true)
}
function decode(ds4:boolean,id:number,data:DataView):Telemetry|null{
 const size=data.byteLength
 // The minimal DS4 Bluetooth report has controls but no battery byte.
 if(ds4&&id===1&&size===9)return {transport:'bluetooth'}
 const usb=id===1&&size===63
 if(!usb&&(id!==(ds4?0x11:0x31)||size!==77||!intact(id,data)))return null
 const info:Telemetry={transport:usb?'usb':'bluetooth'}
 // status[0] in the common section: DS4 +29, DualSense +52.
 // Two extra BT bytes on DS4, one on DualSense. Cable state is not transport.
 const status=data.getUint8(ds4?(usb?29:31):(usb?52:53))
 const level=status&15,state=status>>4
 const full=ds4?!!(status&16)&&level===11:state===2&&level<=10
 if(full)return {...info,battery:100,charging:false}
 if(level>10||(!ds4&&state>1))return info
 // Reported bins are ten points wide. Use the same midpoint as Linux.
 info.battery=Math.min(100,level*10+5)
 info.charging=ds4?!!(status&16):state===1
 return info
}

function product(pad:Gamepad){
 if(!pad.connected||pad.mapping!=='standard')return
 // Only explicit VID/PID pairs. Never guess from "Wireless Controller".
 const m=pad.id.match(/\bvendor\s*:\s*054c\s+product\s*:\s*([0-9a-f]{4})\b/i)
  ??pad.id.match(/^054c-([0-9a-f]{4})(?:-|$)/i)
  ??pad.id.match(/\bvid_054c&pid_([0-9a-f]{4})(?:[^0-9a-f]|$)/i)
 if(m)return parseInt(m[1],16)
}

let refresh:(()=>void)|undefined
// This is the only permission path. Invoke synchronously from a user click.
export async function requestSony():Promise<boolean>{
 try{
  const hid=bus()
  if(!hid||!(await hid.requestDevice({filters})).some(sony))return false
  refresh?.()
  return true
 }catch{return false}
}

export function watchSony(setPadTelemetry:Publish):()=>void{
 const hid=bus()
 if(!hid||typeof window==='undefined'||typeof navigator.getGamepads!=='function')return ()=>{}
 type Link={index:number;remove:()=>void}
 const links=new Map<Device,Link>()
 let devices:Device[]=[],generation=0,stopped=false
 function attach(d:Device,index:number){
  const ds4=d.productId===0x05c4||d.productId===0x09cc
  let last:Telemetry|null=null,disposed=false,owns=false
  function input(e:Event){
   const {reportId,data}=e as Event&{reportId:number;data:DataView}
   const info=decode(ds4,reportId,data)
   if(info?.transport===last?.transport&&info?.battery===last?.battery&&info?.charging===last?.charging)return
   last=info
   setPadTelemetry(index,info)
  }
  const close=()=>{if(owns&&d.opened)void d.close().catch(()=>{})}
  links.set(d,{index,remove(){
   disposed=true
   d.removeEventListener('inputreport',input)
   close()
   if(last)setPadTelemetry(index,null)
  }})
  async function listen(){
   if(!d.opened){await d.open();owns=true}
   if(disposed){close();return}
   d.addEventListener('inputreport',input)
  }
  void listen().catch(()=>{if(!disposed)links.delete(d)})
 }
 function pair(){
  const wanted=new Map<Device,number>()
  try{
   const pads=Array.from(navigator.getGamepads())
   for(const d of devices){
    if(devices.some(other=>other!==d&&other.productId===d.productId))continue
    const hits=pads.filter(p=>p&&product(p)===d.productId)
    if(hits.length===1&&hits[0])wanted.set(d,hits[0].index)
   }
  }catch{/* A blocked Gamepad API invalidates any stale association. */}
  for(const [d,link] of links)if(wanted.get(d)!==link.index){
   links.delete(d)
   link.remove()
  }
  for(const [d,index] of wanted)if(!links.has(d))attach(d,index)
 }
 async function scan(){
  const token=++generation
  let connected:Device[]=[]
  try{connected=(await hid!.getDevices()).filter(sony)}catch{/* No access. */}
  if(!stopped&&token===generation){devices=connected;pair()}
 }
 function disconnect(e:Event){
  const device=(e as Event&{device:Device}).device
  devices=devices.filter(d=>d!==device)
  pair()
  void scan()
 }
 refresh=scan
 hid.addEventListener('connect',scan)
 hid.addEventListener('disconnect',disconnect)
 window.addEventListener('gamepadconnected',pair)
 window.addEventListener('gamepaddisconnected',pair)
 window.addEventListener('focus',pair)
 void scan()
 return ()=>{
  stopped=true
  if(refresh===scan)refresh=undefined
  hid.removeEventListener('connect',scan)
  hid.removeEventListener('disconnect',disconnect)
  window.removeEventListener('gamepadconnected',pair)
  window.removeEventListener('gamepaddisconnected',pair)
  window.removeEventListener('focus',pair)
  for(const link of links.values())link.remove()
  links.clear()
 }
}

