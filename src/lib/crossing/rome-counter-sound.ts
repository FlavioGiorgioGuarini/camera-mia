import type {World} from './api'

// 03:17. Short mechanical gestures share the game's noise, mute and limiter.
export function counterAudio(audio:World['audio']){
 const playing=new Set<()=>void>()
 const last=new Map<string,number>()
 let closed=false
 function gesture(name:string,gap:number){
  if(closed||!audio||audio.ctx.state!=='running')return
  const {ctx,fx,noise}=audio,now=ctx.currentTime
  if(now-(last.get(name)??-2)<gap)return
  last.set(name,now)
  // Each partial shares the same time origin, including delayed reflections.
  return function part(at:number,length:number,attack:number,hz:number,end:number,
   amp:number,pan:number,to=pan,band=0){
   const t=now+at,env=ctx.createGain(),p=ctx.createStereoPanner()
   p.pan.setValueAtTime(pan,t);p.pan.linearRampToValueAtTime(to,t+length)
   env.gain.setValueAtTime(0,t)
   env.gain.linearRampToValueAtTime(amp,t+attack)
   env.gain.exponentialRampToValueAtTime(.00001,t+length)
   env.connect(p).connect(fx)
   let source:AudioScheduledSourceNode,filter:BiquadFilterNode|undefined
   if(band){
    const n=ctx.createBufferSource()
    n.buffer=noise;filter=ctx.createBiquadFilter()
    filter.type='bandpass';filter.Q.value=band
    filter.frequency.setValueAtTime(hz,t)
    filter.frequency.exponentialRampToValueAtTime(end,t+length)
    n.connect(filter).connect(env)
    n.start(t,((hz*.013+at)%1)*Math.max(0,noise.duration-length));source=n
   }else{
    const o=ctx.createOscillator()
    o.frequency.setValueAtTime(hz,t)
    o.frequency.exponentialRampToValueAtTime(end,t+length)
    o.connect(env);o.start(t);source=o
   }
   function release(){
    source.onended=null
    source.disconnect();filter?.disconnect();env.disconnect();p.disconnect()
    playing.delete(stop)
   }
   function stop(){source.stop();release()}
   playing.add(stop);source.onended=release;source.stop(t+length)
  }
 }
 function take(i:number,pan:number){
  if(!Number.isInteger(i)||i<0||i>2)return
  const part=gesture('shelf',.085)
  if(!part)return
  const s=Number.isFinite(pan)?Math.min(1,Math.max(-1,pan)):0
  part(0,.176,.027,760,310,.105,s,s*.45,1.1)
  if(i===0){
   // The cold can flexes under the grip, then liquid touches the lid.
   part(.014,.146,.003,768,708,.046,s)
   part(.018,.096,.003,1783,1720,.022,s)
   part(.067,.32,.022,323,179,.048,s*.66,.09)
   part(.143,.214,.054,450,997,.118,s*.45,0,1.3)
  }else if(i===1){
   // A muted ceramic lip and a little eddy in the matcha cup.
   part(.017,.296,.006,1210,1203,.039,s)
   part(.022,.215,.005,2116,2103,.016,s)
   part(.043,.33,.079,286,558,.126,s,.05,1.45)
   part(.179,.168,.026,227,144,.034,s*.28,0)
  }else{
   // A folded triangular wrapper crinkles at each crease.
   part(.011,.331,.089,1430,3800,.077,s,s*.26,.83)
   for(const [j,t] of [.028,.071,.089,.148,.209].entries()){
    const x=s*(1-t*3)
    part(t,.056,.003,4400-391*j,941,.093-j*.009,x,x,1.23)
   }
  }
 }
 function coin(i:number){
  if(!Number.isInteger(i)||i<0||i>2)return
  const part=gesture('validator',.09)
  if(!part)return
  // The rollers draw in the last edge and a short beep confirms acceptance.
  const hz=[882,990,1176][i]
  part(0,.167,.008,2200,606,.067,.054,.035,1.24)
  part(.008,.193,.019,210,82,.046,.048)
  part(.031,.077,.003,1432,310,.068,.018,.036,.89)
  part(.109,.049,.004,319,118,.071,.036)
  part(.161,.176,.013,hz,hz,.041,.039)
  part(.162,.099,.011,hz*2,hz*2,.011,.032)
 }
 function slide(){
  const part=gesture('door',1.16)
  if(!part)return
  part(0,.135,.007,315,199,.063,0)
  part(.011,.107,.006,1930,431,.106,0,0,1.23)
  // Leaves uncouple at the centre and run out towards opposite rails.
  for(const s of [-1,1]){
   part(.051,.96,.371,542+64*s,1247,.094,.04*s,.88*s,.86)
   part(.062,.735,.213,104+2*s,211,.022,.03*s,.71*s)
   part(.663,.321,.044,197+3*s,68,.027,.6*s,.86*s)
   part(.883+.018*s,.179,.008,484,186,.064,.83*s,.83*s,1.1)
  }
  part(.923,.248,.007,138,88,.045,.02)
 }
 function tap(side:number){
  const part=gesture('print'+side,.6)
  if(!part)return
  const p=.47*side
  part(0,.141,.007,202,61,.045,p)
  part(.008,.181,.009,906,324,.048,p,p,1.4)
  part(.017,.562,.026,294+side*9,281,.012,p)
  part(.14,.81,.21,860,151,.036,p,p*.61,1.67)
 }
 function visitor(){
  const part=gesture('glass',1.28)
  if(!part)return
  // Low pressure glides behind the glass. Two detuned pane modes linger.
  part(0,1.204,.478,372,89,.106,-.83,.81,1.17)
  part(.052,1.159,.396,73,43,.046,-.66,.74)
  part(.163,.966,.329,152,113,.025,-.46,.65)
  part(.349,.701,.207,531,217,.058,-.17,.54,2.1)
  part(.496,.743,.133,184,179,.015,.16)
  part(.524,.706,.146,189,182,.013,.26)
 }
 // The mill, pump and liquid are short overlapping bursts. Time them from
 // the foreground frame clock, so pausing or skipping never leaves a loop.
 function espresso(cue:'switch'|'mill'|'water'|'valve'|'paper'|'sip'|'gulp'|'breath',i=0){
  const part=gesture('espresso/'+cue,.044)
  if(!part)return
  if(cue==='switch'){
   part(0,.068,.002,954,512,.049,.12)
   part(.036,.16,.003,1704,1704,.023,.12)
   part(.008,.127,.005,450,96,.093,.12,.09,.93)
  }else if(cue==='mill'){
   const speed=1-.047*Math.sin(1.7*i)
   part(0,.237,.054,160*speed,213*speed,.022,-.08)
   part(0,.206,.051,1150*speed,624,.16,-.08,-.03,.82)
   part(.029,.172,.028,4840,2750*speed,.074,.09,.03,2.4)
   part(.036,.072,.002,472,118,.027,.08)
  }else if(cue==='water'){
   const pitch=650+i*53
   part(0,.24,.048,96,98,.018,-.04)
   part(0,.245,.068,1930,490,.143,-.06,.08,.56)
   part(.014,.092,.008,pitch,pitch*1.41,.016,-.079)
   part(.051,.14,.006,pitch*.68,pitch*1.18,.012,.079)
  }else if(cue==='valve'){
   part(0,.368,.043,4900,2300,.17,.1,.14,1.3)
   part(.057,.147,.008,695,1040,.017,-.09)
   part(.22,.225,.006,1397,1397,.024,0)
  }else if(cue==='paper'){
   part(0,.18,.022,2850,1800,.13,.24,.09,.85)
   part(.042,.126,.012,634,476,.021,.17)
   part(.108,.077,.003,880,592,.018,.13)
  }else if(cue==='sip'){
   part(0,.43,.115,1650,3120,.165,.12,0,1.6)
   part(.096,.28,.086,496,816,.053,0,0,6)
  }else if(cue==='gulp'){
   part(0,.218,.019,320,99,.036,0)
   part(.024,.218,.041,520,215,.12,0,0,2.1)
   part(.125,.138,.016,124,201,.025,0)
  }else part(0,.55,.098,530,350,.136,0,0,1.97)
 }
 function silence(){
  for(const stop of playing)stop()
  last.clear()
 }
 function dispose(){closed=true;silence()}
 return {take,coin,tap,slide,visitor,espresso,silence,dispose}
}
