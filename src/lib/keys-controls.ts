import {lxPresets,profiles,roliMPE,type InstrumentId} from './profiles.ts'

// Resting positions in the LX top view are independent of transmitted CCs.
// In particular, do not send these visual defaults to the synth on startup.
export const lxFaderRest=[.14,.39,.47,.74,.92,.72,.54,.32,.13]
export const lxKnobRest=.32
const {faders,knobs}=lxPresets[0]
const lx=[
 ...faders.map((cc,i)=>({cc,name:'F'+(i+1),rest:lxFaderRest[i]})),
 ...knobs.map((cc,i)=>({cc,name:'K'+(i+1),rest:lxKnobRest})),
 {cc:1,name:'',rest:0},{cc:128,name:'PB',rest:.5}
]
const rise=[
 ...roliMPE.midiModeExampleCC.map((cc,i)=>({cc,name:['Glide','Slide','Press'][i],rest:i===0?1:i===1?.5:.32})),
 ...roliMPE.xyCC.map((cc,i)=>({cc,name:i?'Y':'X',rest:.5}))
]
export const controlsFor=(id:InstrumentId)=>id==='lx'?lx:id==='rise'?rise:[]
export const controlRest=(id:InstrumentId,cc:number)=>controlsFor(id).find(c=>c.cc===cc)?.rest??.5
export const controlLabel=(c:typeof lx[number])=>c.cc===128?c.name:(c.name?c.name+' · ':'')+'CC '+c.cc
export const ribbon={center:-30.8,end:-4.1,length:46,width:58,depth:44}
const clamp=(v:number)=>Math.max(0,Math.min(v,1))

const diatonic=[0,2,4,5,7,9,11]
export const noteAt=(i:number)=>12*Math.floor(i/7)+diatonic[i%7]
export const keyUnits=(id:'m'|'rise',u:number)=>id==='m'?u*14:u*30-.5

// Interpolate between natural key centres. The raised semitones are
// halfway between them, while E–F and B–C span a full natural's width.
// Ignore depth so a vertical Slide cannot detune a held note.
export function keywavePitch(id:'m'|'rise',u:number){
 const x=keyUnits(id,u)-.5
 const i=Math.max(0,Math.floor(x)),start=noteAt(i)
 return start+(x-i)*(noteAt(i+1)-start)
}

// Geometry is in mm. In play mode the orthographic camera looks straight
// along the instrument, so both axes have a fixed pixel scale during a drag.
export function surface(id:InstrumentId,kind:string,point:{x:number,z:number},px:number,py:number){
 if(id==='rise'&&kind==='slider'){
  return {v:clamp((ribbon.end-ribbon.center-point.z)/ribbon.length),spanY:ribbon.length*py}
 }
 if(id==='rise'&&kind==='xy'){
  return {u:clamp(.5+point.x/ribbon.width),v:clamp(.5-point.z/ribbon.depth),
   spanX:ribbon.width*px,spanY:ribbon.depth*py}
 }
 if(id==='lx'&&kind==='slider')return {spanY:44*profiles.lx.depthMM/315*py}
 return {}
}
