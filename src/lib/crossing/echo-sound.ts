import type {World} from './api'
// Three short original scores. The transport follows simulation time, including pause.
export function score(w:World,chapter:13|14|15){
  const audio=w.audio
  w.music('')
  if(!audio)return {tick:(_time:number,_mode:number)=>{},cue:(_key:number,_length?:number)=>{},pause:()=>{},dispose:()=>{}}
  const {ctx,musicBus}=audio
  const master=ctx.createGain()
  master.gain.value=.64
  master.connect(musicBus)
  const playing=new Set<OscillatorNode>()
  let last=-1,closed=false
  const tone=(midi:number,duration:number,level:number,type:OscillatorType,attack=.016,detune=0)=>{
    if(closed||playing.size>=32||ctx.state!=='running')return
    const osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime
    osc.type=type;osc.frequency.value=440*2**((midi-69)/12);osc.detune.value=detune
    gain.gain.setValueAtTime(0,t)
    gain.gain.linearRampToValueAtTime(level,t+attack)
    gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
    osc.connect(gain);gain.connect(master)
    playing.add(osc)
    osc.onended=()=>{playing.delete(osc);osc.disconnect();gain.disconnect()}
    osc.start(t);osc.stop(t+duration+.01)
  }
  const cue=(key:number,length=1.6)=>{
    if(chapter===15){
      const root=[50,57,62][key]
      for(const j of [0,7,12]){
        tone(root+j,length+.7,j===0?.077:.049,'triangle',.38,j-5)
        tone(root+j+12,length+.35,.026,'sine',.24,6-j)
      }
    }else{
      const k=(chapter===13?62:59)+[0,5,9][key]
      tone(k,length,.105,'sine')
      tone(k+12,length*.7,.053,'sine',.004,4)
      tone(k+19,length*.48,.029,'sine')
    }
  }
  const tick=(time:number,mode:number)=>{
    const step=Math.floor(time/(chapter===13?.39:chapter===14?.32:.71))
    if(step===last)return
    last=step
    if(chapter===13){
      const j=step%7,bass=[38,41,43,33][Math.floor(step/7)%4]
      if(j===0||j===4)tone(bass,3.8,.098,'triangle',.19)
      const n=[62,69,64,74,67,65,57][(j+mode)%7]
      if(j!==5)tone(n,1.67,.065,'sine')
      if(j===2||j===6)tone(n+12,.7,.02,'triangle')
    }else if(chapter===14){
      const j=step%10,k=[35,31,38,33][Math.floor(step/10)%4]
      if(j===0)tone(k,4.9,.13,'sine',.24)
      if(j%2===0)tone(91-(j===0?0:7),.092,.035,'triangle',.003)
      if(mode&&j%3===0)tone(k+24+[0,7,12,14][j/3],1.2,.049,'sine')
      if(mode===2&&j%2)tone(k+19,1.1,.043,'triangle')
    }else{
      if(step%4===0)tone([38,33,36,31][Math.floor(step/4)%4],5.7,.106,'sine',.5)
      if(step%4===2)tone(57+mode%3*5,2.1,.033,'triangle',.38)
    }
  }
  const pause=()=>{
    for(const osc of playing){osc.stop();osc.disconnect()}
    playing.clear();last=-1
  }
  return {tick,cue,pause,dispose(){closed=true;pause();master.disconnect()}}
}
