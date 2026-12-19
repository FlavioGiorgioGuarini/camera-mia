// Input only. MPE lower zone by default, standard MIDI channels for LX.
// Channel indices below are zero based. Pitch is always in semitones.
import type {InstrumentId} from './profiles.ts'
export type Tone={key:number,velocity:number,pressure:number,bend:number,slide:number,gain:number}
export type Notes={
 on:(id:string,tone:Tone,channelIndex?:number)=>void
 change:(id:string,tone:Tone)=>void
 off:(id:string,lift:number,panic?:boolean)=>void
 cutTails?:(channelIndex?:number)=>void
 wheel?:(channelIndex:number,bend:number)=>void
 batch?:(apply:()=>void)=>void
}
type Finger={channel:number,key:number,velocity:number,pressed?:number,held?:number,
 sustained?:Pick<Tone,'bend'|'pressure'|'slide'>}
const centre=(n:number)=>(n-8192)/(n>=8192?8191:8192)
const channel=(range:number)=>({pressure:0,wheel:0,slide:.5,gain:1,expression:1,pedal:false,
 param:127,fine:127,range,cents:0})
type Channel=ReturnType<typeof channel>
const bend=(c:Channel)=>c.wheel*(c.range+c.cents*.01)

export function midiKeyboard(mpe:boolean,notes:Notes,control?:(ch:number,cc:number,value:number)=>void){
 const defaults=(i:number)=>channel(mpe&&i!==0?48:2)
 const channels=Array.from({length:16},(_,i)=>defaults(i))
 const active=new Map<string,Finger>()
 function tone(f:Finger):Tone{
  const c=channels[f.channel],master=mpe&&f.channel!==0?channels[0]:undefined
  return {key:f.key,velocity:f.velocity,slide:f.sustained?.slide??c.slide,pressure:f.sustained?.pressure??f.pressed??c.pressure,
   gain:c.gain*c.expression*(master?master.gain*master.expression:1),
   bend:(f.sustained?.bend??bend(c))+(master?bend(master):0)}
 }
 const applies=(i:number,f:Finger)=>i===f.channel||mpe&&i===0
 function release(id:string,velocity:number,panic=false){
  if(active.delete(id))notes.off(id,velocity,panic)
 }
 function lift(id:string,velocity:number){
  const f=active.get(id)
  if(!f)return
  const c=channels[f.channel]
  if(!c.pedal&&!(mpe&&channels[0].pedal)){release(id,velocity);return}
  if(f.held!==undefined)return
  f.held=velocity
  // An MPE member channel can be reassigned as soon as the finger lifts.
  // Hold its last touch, but leave the zone wheel and expression live.
  if(mpe&&f.channel!==0)f.sustained={bend:bend(c),slide:c.slide,pressure:f.pressed??c.pressure}
 }
 function reset(){
  notes.cutTails?.()
  for(const id of active.keys())release(id,0,true)
  for(let i=0;i<16;i++){
   if(channels[i].wheel)notes.wheel?.(i,0)
   channels[i]=defaults(i)
  }
 }
 function read(data:ArrayLike<number>){
  const status=data[0],op=status>>4,i=status&15,a=data[1],b=data[2]
  if(status===255){reset();return}
  if(op<8||op>14||op===12||data.length<(op===13?2:3)||a>127||b>127)return
  const c=channels[i],id='m'+i+'.'+a
  if(op===8||op===9&&!b){lift(id,op===8?b/127:0);return}
  if(op===9){
   release(id,0,true)
   const f={channel:i,key:a,velocity:b/127}
   active.set(id,f);notes.on(id,tone(f),i);return
  }
  if(op===10){
   const f=active.get(id)
   if(f&&!f.sustained){f.pressed=b/127;notes.change(id,tone(f))}
   return
  }
  if(op===13)c.pressure=a/127
  if(op===14){
   c.wheel=centre(a+(b<<7))
   notes.wheel?.(i,c.wheel)
  }
  if(op===11){
   control?.(i,a,b)
   switch(a){
    case 64:c.pedal=b>=64;break
    // Omni, Mono and Poly mode changes include All Notes Off. Like
    // ordinary key releases they respect both pedals. All Sound Off
    // also cuts already released tails on the addressed channel/zone.
    case 120:case 123:case 124:case 125:case 126:case 127:
     if(a===120)notes.cutTails?.(mpe&&i===0?undefined:i)
     for(const [k,f] of active)if(applies(i,f)){
      if(a===120)release(k,0,true)
      else lift(k,0)
     }
     return
    case 121:
     if(c.wheel)notes.wheel?.(i,0)
     channels[i]=defaults(i);break
    case 7:c.gain=b/127;break
    case 11:c.expression=b/127;break
    case 74:c.slide=b/127;break
    case 101:c.param=b;return
    case 100:c.fine=b;return
    case 99:case 98:c.param=c.fine=127;return
    case 6:case 38:
     if(c.param!==0||c.fine!==0)return
     if(a===6)c.range=b
     else c.cents=Math.min(b,99)
     break
    default:return
   }
  }
  for(const [k,f] of active)if(applies(i,f)){
   if(op===11&&a===121&&f.channel===i)delete f.pressed
   if(f.held!==undefined&&!channels[f.channel].pedal&&!(mpe&&channels[0].pedal))release(k,f.held)
   else if(!f.sustained||i===0||op===11&&(a===7||a===11||a===121))notes.change(k,tone(f))
  }
 }
 const batch=notes.batch
 return batch?{read:(data:ArrayLike<number>)=>batch(()=>read(data)),reset:()=>batch(reset)}:{read,reset}
}

// Must be called directly from a click. Never request SysEx, open outputs,
// send messages to the controller or write port identifiers into storage.
export async function connectKeys(mpe:boolean,notes:Notes,ports:HTMLSelectElement,
 status:(state:'connected'|'missing'|'blocked'|'unsupported')=>void,
 signal:AbortSignal,control?:(channel:number,cc:number,value:number)=>void,
 options:{profile?:InstrumentId;waiting?:string;focusConnect?:()=>void}={}){
 if(signal.aborted)return
 if(!navigator.requestMIDIAccess||!window.isSecureContext){status('unsupported');return}
 let access:MIDIAccess
 try{access=await navigator.requestMIDIAccess({sysex:false})}
 catch{if(!signal.aborted)status('blocked');return}
 if(signal.aborted)return
 const decoder=midiKeyboard(mpe,notes,control)
 const message=(e:MIDIMessageEvent)=>{if(e.data&&!document.hidden)decoder.read(e.data)}
 type Link={port:MIDIInput;owned:boolean;ready:boolean}
 let link:Link|undefined,preferred:string|undefined,list:MIDIInput[]|undefined
 function close(port:MIDIInput){
  try{void port.close().catch(()=>{})}catch{/* Already disconnected. */}
 }
 function detach(){
  const old=link
  link=undefined
  if(old?.ready){
   old.port.removeEventListener('midimessage',message)
   if(old.owned)close(old.port)
  }
  decoder.reset()
 }
 async function choose(next?:MIDIInput){
  if(signal.aborted||next&&next===link?.port)return
  detach()
  if(!next){status('missing');return}
  preferred=next.id
  const current:Link={port:next,owned:next.connection==='closed',ready:false}
  link=current
  if(current.owned){
   status('missing')
   try{await next.open()}
   catch{
    if(current===link){link=undefined;status('missing')}
    return
   }
   if(link!==current){
    if(link?.port!==next)close(next)
    return
   }
  }
  current.ready=true
  next.addEventListener('midimessage',message)
  status('connected')
 }
 function sync(){
  const connected=Array.from(access.inputs.values()).filter(p=>p.state==='connected')
  // Opening a port and changes on outputs also fire statechange. Leave the
  // native picker alone if the available inputs did not actually change.
  if(list&&connected.length===list.length&&connected.every((port,i)=>list?.[i]===port))return
  list=connected
  const {profile,waiting='MIDI',focusConnect}=options
  const family=mpe?/seaboard|roli|rise/i:/nektar|impact|lx88/i
  const exact=profile==='rise'?/\brise(?:\b|\d)/i:profile==='m'?/seaboard[ _-]*(m\b|block)/i:profile==='lx'?/lx\s*88/i:family
  // Once bound, never switch to a different device on removal. The user
  // can explicitly pick another input while the preferred one is absent.
  const first=preferred!==undefined?list.find(p=>p.id===preferred):
    list.find(p=>exact.test(p.name??''))??list.find(p=>family.test(p.name??''))??(list.length===1?list[0]:undefined)
  const choices=list.map((p,i)=>{
   const duplicate=p.name&&connected.some(other=>other!==p&&other.name===p.name)
   const label=p.name&&!duplicate?p.name:[p.name,'MIDI '+(i+1)].filter(Boolean).join(' · ')
   const option=new Option(label,String(i),false,first===p)
   option.dir='auto'
   return option
  })
  if(!first&&list.length){
   const blank=new Option(waiting,'',false,true)
   blank.disabled=true
   choices.unshift(blank)
  }
  if(!list.length&&document.activeElement===ports)focusConnect?.()
  ports.replaceChildren(...choices)
  ports.hidden=!list.length
  return choose(first)
 }
 ports.addEventListener('change',()=>{
  const port=ports.value===''?undefined:list?.[Number(ports.value)]
  if(port?.state==='connected')void choose(port)
 },{signal})
 access.addEventListener('statechange',sync,{signal})
 signal.addEventListener('abort',detach,{once:true})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)decoder.reset()},{signal})
 window.addEventListener('blur',decoder.reset,{signal})
 await sync()
}
