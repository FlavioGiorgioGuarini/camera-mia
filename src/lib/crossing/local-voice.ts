type VoiceSource=Pick<SpeechSynthesis,'getVoices'|'addEventListener'|'removeEventListener'>

export function localVoiceFor(engine:VoiceSource|undefined,lang:string,waitMs=720,signal?:AbortSignal){
 if(!engine||signal?.aborted)return Promise.resolve(undefined)
 const code=lang.toLowerCase().split('-')[0]
 const find=()=>{
  try{
   const voices=engine.getVoices().filter(v=>v.localService&&v.lang.toLowerCase().split('-')[0]===code)
   return voices.find(v=>v.lang.toLowerCase()===lang.toLowerCase())??voices[0]
  }catch{return undefined}
 }
 const ready=find()
 if(ready)return Promise.resolve(ready)
 return new Promise<SpeechSynthesisVoice|undefined>(resolve=>{
  let timer:ReturnType<typeof setTimeout>|undefined
  let settled=false
  const finish=(voice?:SpeechSynthesisVoice)=>{
   if(settled)return
   settled=true
   if(timer)clearTimeout(timer)
   engine.removeEventListener('voiceschanged',changed)
   signal?.removeEventListener('abort',cancel)
   resolve(voice)
  }
  const changed=()=>{const voice=find();if(voice)finish(voice)}
  const cancel=()=>finish()
  engine.addEventListener('voiceschanged',changed)
  signal?.addEventListener('abort',cancel,{once:true})
  timer=setTimeout(()=>finish(find()),Math.max(0,waitMs))
  const latest=find()
  if(latest)finish(latest)
 })
}
