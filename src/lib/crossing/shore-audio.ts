// Two finite tapes. The second can enter anywhere over the first, even if
// the forest was already cached. No timer or loop waits on the network.
const hz=12000,turn=Math.PI*2
// A damped sine from two previous samples. Keep trigonometry and decay
// setup outside the longest sample loops during a cold forest load.
function partial(note:number,loss:number){
 const omega=turn*note/hz,fall=Math.exp(-loss/hz)
 const a=2*fall*Math.cos(omega),b=fall*fall
 let previous=-Math.sin(omega)/fall,current=0
 return ()=>{
  const y=current
  current=a*y-b*previous;previous=y
  return y
 }
}
function render(ctx:BaseAudioContext,answered:boolean,awake:boolean){
 const length=awake?3.2:6.4
 const buffer=ctx.createBuffer(2,length*hz,hz)
 const left=buffer.getChannelData(0),right=buffer.getChannelData(1)
 let salt=awake?83751:39720
 const rand=()=>((salt=Math.imul(salt,1664525)+1013904223>>>0)/4294967296)
 function put(start:number,duration:number,pan:number,amp:number,osc:(t:number)=>number){
  const first=Math.round(start*hz),last=Math.min(left.length,first+Math.round(duration*hz))
  const l=amp*Math.sqrt(.5-.5*pan),r=amp*Math.sqrt(.5+.5*pan)
  for(let i=first;i<last;i++){
   const t=(i-first)/hz
   const x=osc(t)*Math.min(1,t*710,(last-i-1)/100)
   left[i]+=x*l;right[i]+=x*r
  }
 }
 // The narrow rumble fans out into air drawn past wet lips. Two short
 // inhalations, a catch, then a slower, lower exhalation.
 for(const side of [-1,1]){
  let low=0,mid=0
  put(0,length,.61*side,awake?.168:.21,t=>{
   const air=awake?Math.min(1,t*2.9):0
   mid+=(rand()*2-1-mid)*(.105+air*(.48-.12*t))
   low+=(mid-low)*(.028+air*.14)
   const phase=awake?t-.009*side:t
   const env=awake
    ?.26*Math.exp(-phase*3)+.82*Math.exp(-((phase-.39)**2)*22)+.39*Math.exp(-((phase-.78)**2)*57)+.38*Math.exp(-((phase-1.6)**2)*3.1)
    :(.68+.24*Math.sin(4.5*t+side))*Math.min(1,(length-t)*.48)
   return (mid-low)*env*Math.min(1,t*29)
  })
 }
 // Ring the same brass cage as the dive. The answering fifth arrives
 // from the far bank, with a much fainter detuned echo.
 function ring(at:number,note:number,pan:number,amp:number){
  const base=partial(note,2.51),rim=partial(2.009*note,2.51),core=partial(3.037*note,2.51)
  const echo=partial(note*1.004,2.96)
  put(at,2.4,pan,amp,t=>Math.min(t*19,1)*(base()+.36*rim()+.14*core()))
  put(at+.118,1.77,-pan,.32*amp,t=>Math.min(t*8,1)*echo())
 }
 if(awake){
  ring(.21,220,-.32,.04)
  ring(.74,answered?659.26:442,.44,.037)
  ring(1.43,answered?886:330,-.12,.021)
 }else{
  ring(.018,220,-.21,.046)
  ring(.28,answered?659.26:442,.48,.026)
  ring(1.65,answered?442:165,-.36,.026)
  ring(3.87,220,.32,.022)
 }
 // The damp crackle of escaping air separates into individual drops.
 for(const time of awake?[.11,.16,.29,.61,1.1,1.17,1.89,2.7]:[.06,.22,.33,.79,1.46,2.41,3.8,4.2]){
  const pan=1.62*rand()-.81,pitch=(awake?490:252)+rand()*583
  const amp=awake?.039:.023
  put(time,.045,pan,amp,t=>(rand()*2-1)*Math.exp(-133*t))
  put(time+.006,.16,pan,amp,t=>Math.sin(turn*pitch*t*(.81+3.1*t))*Math.exp(-41*t))
 }
 return buffer
}

export function landfallSound(ctx:AudioContext,target:AudioNode,answered:boolean){
 let submerged:AudioBuffer|undefined=render(ctx,answered,false)
 let ashore:AudioBuffer|undefined=render(ctx,answered,true)
 let awake=false,paused=false,closed=false,offset=0
 type Track={node:AudioBufferSourceNode,gain:GainNode,start:number}
 let active:Track|undefined,tail:Track|undefined
 function fadeOut({node,gain}:Track,seconds:number){
  const now=ctx.currentTime
  gain.gain.cancelScheduledValues(now)
  gain.gain.setTargetAtTime(0,now,seconds/6)
  node.stop(now+seconds)
 }
 function stop(fade:number,crossfade=false){
  // Pausing immediately after waking must also silence the dying surf.
  if(tail){fadeOut(tail,.018);tail=undefined}
  if(!active)return
  offset+=Math.max(0,ctx.currentTime-active.start)
  fadeOut(active,fade)
  if(crossfade)tail=active
  active=undefined
 }
 function play(){
  const buffer=awake?ashore:submerged
  if(!buffer||closed||paused||active||offset>=buffer.duration)return
  const node=ctx.createBufferSource(),gain=ctx.createGain(),start=ctx.currentTime
  node.buffer=buffer
  node.connect(gain);gain.connect(target)
  gain.gain.value=0;gain.gain.setTargetAtTime(1,start,.004)
  node.onended=()=>{
   node.disconnect();gain.disconnect()
   if(tail?.node===node)tail=undefined
   if(active?.node!==node)return
   active=undefined
   if(awake)ashore=undefined
   else submerged=undefined
  }
  active={node,gain,start}
  node.start(start,offset)
 }
 play()
 return {
  wake(){
   if(closed||awake)return
   stop(.38,true);submerged=undefined;awake=true;offset=0;play()
  },
  pause(){paused=true;stop(.018)},
  resume(){paused=false;play()},
  dispose(){closed=true;stop(.024);submerged=ashore=undefined}
 }
}
