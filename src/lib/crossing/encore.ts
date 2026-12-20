import type {World} from './api'

// DOMAIN XVII · Flavio Giorgio Guarini. One book per opponent, in encounter
// order. Each page contains a theme, an ensemble and a four-bar harmonic plan.
// The IDs of the three pages are independent of the run/selection policy.
type Family='theatre'|'cinema'|'forest'|'flight'|'fishing'|'rome'
type Audio=Pick<NonNullable<World['audio']>,'musicBus'|'ctx'>
type Timbre='drum'|'snare'|'shaker'|'tom'|'reed'|'wire'|'bow'|'horn'|'bell'|'organ'|'bass'|'pulse'|'acid'|'glass'|'flute'
const modes={
 minor:[0,2,3,5,7,8,10], phrygian:[0,1,3,5,7,8,10], harmonic:[0,2,3,5,7,8,11],
 dorian:[0,2,3,5,7,9,10], major:[0,2,4,5,7,9,11], lydian:[0,2,4,6,7,9,11],
 east:[0,1,4,5,7,8,10], octaves:[0,2,3,5,6,8,9]
}
// Eighth-note pulses. K/k = stressed/light drum, S = snare, t = tom,
// h = shaker. Numbers in the bass line are diatonic offsets from the chord.
function band(lead:Timbre,pad:Timbre,low:Timbre,mode:keyof typeof modes,kit:string,bass:string,swing=0){
 return {lead,pad,low,scale:modes[mode],kit,bass,swing}
}
const bands={
 march:band('horn','bow','bass','harmonic','KhtSKhtS','0-4.0-1.'),
 siege:band('bow','horn','pulse','phrygian','K.tK.St','0.40.2.'),
 gallop:band('wire','bow','bass','dorian','KhShthSh','004.507.'),
 fugue:band('organ','horn','bass','harmonic','K.thSh','0-4.2.'),
 nocturne:band('glass','organ','bass','minor','K..ht.h.','0--.4-6.',.14),
 waltz:band('reed','organ','bass','minor','K.ht.h','0-4.2.',.055),
 tide:band('flute','bow','bass','dorian','K.hht.','0-.4-.',.105),
 breakbeat:band('pulse','glass','pulse','minor','KhShkKSh','0-.4701.',.13),
 acid:band('acid','pulse','pulse','phrygian','KhKhKhKh','0.07.404'),
 industrial:band('wire','horn','pulse','octaves','KhKSKhKS','070.4.01'),
 chase:band('bow','wire','pulse','harmonic','K.SkhtSh','0.4.0.74'),
 dance:band('bell','reed','bass','east','K.htShkh','0..40.7.',.17),
 folk:band('wire','flute','bass','major','KhtSht','0.4.0.',.043),
 clock:band('bell','organ','pulse','lydian','Kh.ShtK','0.4.17.'),
 sky:band('horn','glass','bass','lydian','K.hSKhtS','0-.407.4'),
 abyss:band('organ','glass','bass','octaves','K.th..t.','0--.3-1.')
}
type Page=[bpm:number,root:number,ensemble:keyof typeof bands,theme:string,changes:string]
type Book=[Page,Page,Page]
// In the themes a dash sustains the previous note and a dot means silence.
// The second phrase is a response. Each has exactly one bar in its own metre.
const books:Record<Family,Book[]>={
 theatre:[
  // Asterion, Gryps, Umbra, Mantis, Cernunnos, Scorpius, Draco, Abisso
  [[118,33,'march','0-421.457-62.10-','0514'],[157,32,'siege','021-4635.4021-','0135'],[169,35,'industrial','0.170.2316.4501-','0351']],
  [[141,38,'sky','4-675.749-7.6420','0254'],[126,36,'tide','0-2457674-20','0435'],[173,34,'chase','07.4621578.67034','0564']],
  [[86,32,'abyss','0--.146.3-1.0---','0153'],[113,33,'waltz','2.3-107-542-','0625'],[152,36,'breakbeat','4.21-0.7365.1-20','0412']],
  [[162,35,'siege','041503712.6103','0104'],[153,38,'acid','0.70104512.73401','0145'],[178,33,'clock','140.253764-102','0301']],
  [[108,36,'tide','03-4752-6.40','0364'],[131,38,'folk','4076.453.210','0643'],[145,35,'march','7.46310-2-75.610','0524']],
  [[150,34,'dance','01.407.162.05317','0141'],[174,36,'industrial','4.0110542.310-76','0613'],[139,32,'fugue','7620.4351-20','0421']],
  [[164,31,'chase','0475.643217-5430','0534'],[135,35,'march','704.3-17465.2-0-','0516'],[177,37,'acid','120706.431701-65','0163']],
  [[99,29,'abyss','0--4.1635--.710-','0301'],[156,30,'siege','7.4510021-3.40','0165'],[181,31,'industrial','01.6743054.62317','0451']]
 ],
 cinema:[
  // The seventeen numbered doors.
  [[126,35,'waltz','01-4.254-630','0314'],[151,34,'clock','04.21637-5.142','0526'],[172,33,'breakbeat','2.13074.65.44102','0634']],
  [[116,33,'march','0.4-267.42.1-0.4','0445'],[145,37,'siege','45.67047520.16','0354'],[166,32,'industrial','701.024.75436.10','0113']],
  [[123,36,'dance','2.34-06.523.1-40','0164'],[143,33,'gallop','024.71465301.2-0','0642'],[157,38,'clock','6.40531407.5-2','0246']],
  [[156,37,'acid','0.5721.415.3-670','0161'],[131,35,'clock','07-254.34.6012','0534'],[171,31,'breakbeat','671.04-2107.21-4','0361']],
  [[115,38,'folk','053.467.1-20','0563'],[138,33,'tide','4.60327-5.10','0245'],[161,35,'dance','21.7054-416.75.0','0321']],
  [[97,34,'nocturne','0.27--542.471-0.','0531'],[117,37,'tide','352-7074.326','0643'],[165,35,'sky','45.7-2067.429-50','0425']],
  [[131,35,'folk','7160.2435.72','0463'],[155,38,'sky','034.716-542.1074','0362'],[175,33,'gallop','713.04565420.17-','0546']],
  [[134,37,'clock','00.34157.10-36','0124'],[162,32,'chase','452.1570.1-02673','0561'],[177,35,'acid','037.141607.13204','0452']],
  [[96,31,'nocturne','3--.070.4.63-10-','0523'],[138,34,'dance','14.504.7621-51.2','0653'],[169,36,'industrial','0.7605.312-4.034','0531']],
  [[126,36,'march','1.3501.74-603-42','0415'],[147,34,'fugue','0.3156745-01','0204'],[158,32,'siege','3146.2034.5-17','0461']],
  [[122,38,'waltz','46-3.5015.42','0513'],[153,36,'clock','327.6105-204.3','0315'],[168,34,'chase','0.71345-5421.674','0421']],
  [[91,35,'abyss','0-.351-.72.043--','0532'],[137,32,'fugue','1.605403-4.2','0264'],[162,37,'breakbeat','247.3-051.4603.2','0346']],
  [[133,33,'tide','05.4623.547-','0236'],[159,34,'industrial','107.231.641.3075','0621'],[174,35,'chase','1.043761052.4-30','0435']],
  [[128,36,'dance','403.571-635.02.4','0361'],[156,37,'acid','01.562.4750120.3','0234'],[170,33,'sky','7.32465-12.46057','0625']],
  [[115,33,'fugue','315.7-642.01','0254'],[146,37,'gallop','0213.67045.72041','0631'],[163,36,'siege','57.143060.1-42','0523']],
  [[105,31,'clock','410.7253-642.6','0651'],[139,36,'waltz','054.7-620.14','0465'],[171,34,'acid','700.461.35.10624','0641']],
  [[119,32,'abyss','1-.504-3276-04.1','0135'],[152,35,'march','047.642-51.7603-','0431'],[179,33,'breakbeat','07.140.2531640.7','0471']],
  // The Controller.
  [[157,31,'siege','710.24647.1032','0541'],[172,33,'industrial','010256.47.104361','0103'],[183,32,'chase','72.314600-754.21','0165']]
 ],
 rome:[[[140,34,'dance','04.351207.264-31','0624'],[157,32,'acid','02.417605.136702','0453'],[176,36,'industrial','371.04201641.573','0132']]],
 forest:[[[96,31,'abyss','0--.510-1.45-0.3','0151'],[139,34,'siege','03.6-14541.063','0261'],[172,32,'chase','14.0365.206571.0','0624']]],
 flight:[[[129,37,'sky','47.652036.947-21','0316'],[162,34,'gallop','0247-6.53470.421','0523'],[175,36,'breakbeat','71.034650.275.14','0463']]],
 fishing:[[[92,32,'tide','0-472.53-140','0516'],[131,36,'waltz','713.204-6.51','0521'],[154,34,'dance','042.601-5.174-20','0416']]]
}

// Only instrument waveforms are shared. Percussion is one-shot. Pitched
// waves have integer cycle counts over one second so they can be held.
const banks=new WeakMap<AudioContext,Map<Timbre,AudioBuffer>>()
const percussion={drum:.46,tom:.34,shaker:.15,snare:.26}
const tau=2*Math.PI
function print(ctx:AudioContext,kind:Timbre){
 let bank=banks.get(ctx)
 if(!bank){bank=new Map();banks.set(ctx,bank)}
 const cached=bank.get(kind)
 if(cached)return cached
 const rate=Math.min(16000,ctx.sampleRate)
 const length=kind in percussion?percussion[kind as keyof typeof percussion]:1
 const buffer=ctx.createBuffer(1,Math.round(length*rate),rate)
 const out=buffer.getChannelData(0),{sin,exp,tanh}=Math
 let seed=3819,previous=0
 for(let i=0;i<out.length;i++){
  const t=i/rate,x=tau*t,a=x*220,v=a+.216*sin(x*5)
  let value=0
  if(kind in percussion){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   const noise=seed/2147483648-1
   const air=noise-previous
   previous=noise
   switch(kind){
    case 'drum':{
     const phase=x*49+tau*2.88*(1-exp(-t*51))
     value=tanh((sin(phase)+.29*sin(phase*2))*1.72)*exp(-9*t)+.21*air*exp(-190*t)
     break
    }
    case 'tom':{
     const phase=x*103+tau*1.63*(1-exp(-t*33))
     value=(.79*sin(phase)+.36*sin(phase*1.471))*exp(-12*t)+.34*noise*exp(-98*t)
     break
    }
    case 'snare':
     value=.66*sin(x*188+1.62*(1-exp(-95*t)))*exp(-24*t)+.69*noise*exp(-17*t)
     break
    case 'shaker':
     value=(.39*air+.23*sin(x*3517+.82*sin(x*1817))+.13*sin(x*5263))*exp(-27*t)
     break
   }
   value*=Math.min(1,(out.length-i)/96)
  }else{
   switch(kind){
    case 'bass':value=.774*sin(x*55)+.166*sin(x*110)+.055*sin(x*165);break
    case 'pulse':value=.76*tanh(1.47*sin(x*55)+.39*sin(x*110))+.095*sin(x*275);break
    case 'acid':value=.59*tanh(2.83*sin(a+.68*sin(a*2)))+.18*sin(a*3+sin(x*4));break
    case 'organ':value=.54*sin(a)+.246*sin(a*2)+.152*sin(a*3)+.048*sin(a*4);break
    case 'reed':value=.65*sin(v-.19*sin(2*v))+.174*sin(3*v)+.086*sin(5*v);break
    case 'wire':value=.57*sin(a+.46*sin(a*2))+.23*sin(a*2)+.12*sin(x*881);break
    case 'bell':value=.51*sin(a)+.266*sin(329*x)+.118*sin(564*x)+.078*sin(1147*x);break
    case 'glass':value=.59*sin(a+.15*sin(x*7))+.22*sin(x*443)+.134*sin(x*988);break
    case 'flute':value=.74*sin(v)+.129*sin(2*v+.33*sin(x*2))+.048*sin(3*v);break
    case 'bow':value=.38*sin(v)+.26*sin(x*219)+.161*sin(2*v)+.10*sin(v*3)+.071*sin(4*v);break
    case 'horn':value=.58*sin(v-.465*sin(v))+.28*sin(2*v)+.115*sin(3*v);break
   }
  }
  out[i]=Math.max(-1,Math.min(1,value))
 }
 bank.set(kind,buffer)
 return buffer
}

// The master, dialogue ducking and player volume belong to the shared mixer.
// This player owns only its stems and clock. No wall timers or network reads.
export function encore(audio:Audio,family:Family,boss:number,extra:number){
 const {ctx,musicBus}=audio
 const book=books[family][boss]??books[family][0]
 const [bpm,root,ensemble,theme,changes]=book[extra]??book[0]
 const {lead,pad,low,scale,kit,bass,swing}=bands[ensemble]
 const step=30/bpm,meter=kit.length
 const pitch=(degree:number)=>root+scale[degree%7]+12*Math.floor(degree/7)
 const active=new Map<AudioBufferSourceNode,GainNode>()
 let left:StereoPannerNode|undefined,right:StereoPannerNode|undefined
 let warm=false,playing=false,disposed=false,origin=0,elapsed=0,next=0
 let cadence=Infinity,remember=false
 function prepare(){
  for(const kind of [lead,pad,low,'drum','shaker','tom','snare'] as const)print(ctx,kind)
  if(typeof ctx.createStereoPanner==='function'){
   left=ctx.createStereoPanner();right=ctx.createStereoPanner()
   left.pan.value=-.34;right.pan.value=.31
   left.connect(musicBus);right.connect(musicBus)
  }
  warm=true
 }
 function forget(source:AudioBufferSourceNode){
  const voice=active.get(source)
  if(!voice)return
  source.onended=null
  source.disconnect()
  voice.disconnect()
  active.delete(source)
 }
 function note(kind:Timbre,at:number,duration:number,key:number,level:number,side=0){
  const now=ctx.currentTime,start=Math.max(now,at),end=at+duration
  if(end-start<.009||active.size>=32)return
  const shot=kind in percussion
  const pluck=kind==='glass'||kind==='bell'||kind==='wire'||kind==='acid'
  const slow=kind==='flute'||kind==='bow'||kind==='horn'||kind==='organ'
  const base=(kind==='bass'||kind==='pulse')?33:57
  const rate=shot?1:2**((key-base)/12)
  const offset=(start-at)*rate
  const buffer=print(ctx,kind)
  if(shot&&offset>=buffer.duration-.006)return
  const source=ctx.createBufferSource(),voice=ctx.createGain(),gain=voice.gain
  source.buffer=buffer
  source.loop=!shot
  source.playbackRate.setValueAtTime(rate,start)
  const span=end-start,rise=Math.min(span*.26,shot?.0016:slow?.049:.006)
  const fade=Math.min(span*.36,shot?.013:pluck?.081:.059)
  const volume=level*(pluck?Math.exp(-2.7*(start-at)):1)
  gain.setValueAtTime(0,start)
  gain.linearRampToValueAtTime(volume,start+rise)
  gain.linearRampToValueAtTime(volume*(pluck?.14:slow?.79:.93),end-fade)
  gain.linearRampToValueAtTime(0,end)
  source.connect(voice).connect((side<0?left:side>0?right:undefined)??musicBus)
  active.set(source,voice)
  source.onended=()=>forget(source)
  source.start(start,offset%buffer.duration)
  source.stop(end+.001)
 }
 function pulse(n:number,at:number){
  const k=n%meter,bar=Math.floor(n/meter)%16
  // Resolve on the first unscheduled eighth. Keep the same voices and
  // transport through the last hit. A resumed tail must not start a new bar.
  if(n>=cadence){
   const offset=n-cadence
   if(offset===0){
    note('drum',at,.41,0,.273)
    note(low,at,step*2.65,pitch(0),.192)
    note(pad,at+.013,step*2.72,pitch(11),.108,1)
   }
   if(offset<3){
    const degree=Number(theme.replace(/\D/g,'')[offset]??0)
    note(lead,at+.006,step*(offset===2?1.32:.94),pitch(14+(offset===2?0:degree)),.124,offset%2?1:-1)
   }
   return
  }
  const section=Math.floor(bar/4),reply=bar%2,half=Math.floor(meter/2)
  const lift=section===1,rest=section===2,rush=section===3
  const degree=Number(changes[(bar+(rest?2:0))%4])
  const down=k===0,hit=kit[k],turn=bar%4===3
  if(!rest||down||bar===11){
   if(hit==='K'||hit==='k')note('drum',at,.46,0,hit==='K'?.338:.221)
   if(hit==='S')note('snare',at,.26,0,.207,-1)
   if(hit==='t')note('tom',at,.34,0,.212,1)
   if(hit==='h'||rush&&k%2)note('shaker',at,.15,0,.131,1)
   if((lift||rush)&&k%2===1)note('shaker',at+step*.5,.13,0,.086,-1)
   if(turn&&k>=meter-2&&bar!==15)note('tom',at+step*.5,.25,0,.142,-1)
  }
  const bassNote=bass[k]
  if(bassNote!=='.'&&bassNote!=='-'&&(!rest||down||k===half)){
   let count=1
   while(bass[k+count]==='-')count++
   const duration=step*(rest?2.45:count-.045)
   note(low,at,duration,pitch(degree+Number(bassNote)),down?.216:.171)
  }
  if(down||k===half&&!rest){
   const length=step*(rest?meter-.29:half-.21)
   const top=(bar%4===2||rush&&reply)?4:2
   note(pad,at+.009,length,pitch(degree+7),.093,1)
   note(pad,at+.021,length,pitch(degree+7+top),.075,-1)
  }
  // Statements, inverted answer, stripped-down bridge, octave counterpoint.
  const index=(reply+(rest?1:0))%2*meter+k
  const ch=theme[index]
  // In the Singularity the preceding measure returns in reverse as a
  // quiet answer in the opposite channel, without changing tempo.
  if(remember&&bar%4===1&&k%2===0){
   const echo=theme[meter-1-k]
   if(echo!=='.'&&echo!=='-')note(pad,at+.5*step,1.3*step,pitch(7+degree+Number(echo)),.076,1)
  }
  if(ch==='.'||ch==='-'||rest&&k%2&&bar!==11)return
  let tied=1
  while(k+tied<meter&&theme[index+tied]==='-')tied++
  const figure=Number(ch),interval=lift?9-figure:figure
  const key=pitch(14+degree+interval)
  const length=step*(tied-(turn?.12:.037))*(rest?1.31:1)
  const velocity=down?.135:reply?.112:.121
  note(lead,at+.006,length,key,velocity,-1)
  if(rush&&k%2===0)note(pad,at+.5*step,.478*step,key-12,.088,1)
  else if((rest||turn)&&k<meter-1)note(lead,at+.755*step,.83*length,key,.049,1)
 }
 function stop(){
  for(const source of active.keys()){
   source.stop(ctx.currentTime)
   forget(source)
  }
 }
 function pause(){
  if(!playing)return
  elapsed=Math.max(0,ctx.currentTime-origin)
  playing=false
  stop()
 }
 function tick(resolve=false,cycle=0){
  if(disposed)return
  if(ctx.state!=='running'||musicBus.gain.value===0){pause();return}
  if(!warm)prepare()
  const now=ctx.currentTime
  if(!playing){
   origin=now+.012-elapsed
   next=Math.max(0,Math.floor(elapsed/step)-meter)
   playing=true
  }
  // A slow frame may lose a transient, but never replay the entire absence.
  // Rebuild only the current measure's surviving tails after a long gap.
  next=Math.max(next,Math.floor((now-origin)/step)-meter)
  remember=cycle>=8
  if(resolve&&!Number.isFinite(cadence))cadence=Math.max(next,Math.ceil((now-origin)/step))
  if(next>cadence+2)return
  while(origin+next*step<now+.185){
   pulse(next,origin+(next+(next%2?swing:0))*step)
   next++
  }
 }
 function dispose(){
  if(disposed)return
  disposed=true
  pause()
  left?.disconnect();right?.disconnect()
 }
 return {tick,pause,dispose,beat:()=>playing?Math.max(0,ctx.currentTime-origin)/(step*2):undefined}
}
