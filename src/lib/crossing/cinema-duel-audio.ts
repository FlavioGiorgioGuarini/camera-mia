import type {World} from './api'
import type {Weapon} from './cinema-duel'

const lengths={rise:1.32,wind:.63,strike:.46,counter:.48,wound:.68,death:1.78}
type Event=keyof typeof lengths

// Print one short mono cut on demand. All timings below are fractions of that
// cut, so a prop can recur as a short impact and unravel slowly in the finale.
function print(ctx:AudioContext,noise:Float32Array,id:number,event:Event,weapon?:Weapon){
 const sr=Math.min(ctx.sampleRate,22050),length=Math.ceil(lengths[event]*sr)
 const clip=ctx.createBuffer(1,length,sr),out=clip.getChannelData(0)
 const pitch=event==='death'?.69:event==='wind'?1.17:event==='counter'?1.29:1
 let index=(id*2699+length)%noise.length
 const air=()=>{if(index===noise.length)index=0;return noise[index++]}

 // Two inharmonic modes of a struck object. The higher one damps first.
 function hit(at:number,span:number,hz:number,end:number,amp:number,mode=2.63){
  const first=Math.round(at*length),count=Math.round(span*length)
  const speed=2*Math.PI*pitch/sr,loss=Math.exp(-5/count)
  let phase=0,a=1
  for(let i=0;i<count&&first+i<length;i++){
   phase+=speed*(hz+(end-hz)*i/count)
   out[first+i]+=amp*a*Math.min(1,i/(.002*sr))*(Math.sin(phase)+a*(.36*Math.sin(phase*mode)+.18*air()))
   a*=loss
  }
 }

 // A moving resonant cavity, excited by breath or a ragged glottal pulse.
 // Zero pitch gives unvoiced friction. Flutter tears gaps in the air column.
 function rasp(at:number,span:number,hz:number,end:number,amp:number,voice=0,flutter=0){
  const first=Math.round(at*length),count=Math.round(span*length)
  const scale=2*Math.PI*pitch/sr
  let low=0,band=0,phase=0
  for(let i=0;i<count&&first+i<length;i++){
   const u=i/count,grain=air()
   const f=Math.min(.87,scale*(hz+(end-hz)*u))
   let x=grain
   if(voice){
    phase+=voice*pitch*(1.18-.49*u+.12*grain)/sr
    phase-=Math.floor(phase)
    x=.34*grain+(phase<.17?1:-.21)
   }
   low+=f*band
   band+=f*(x-low-.39*band)
   const pulse=flutter?.58+.42*Math.cos(2*Math.PI*u*flutter):1
   out[first+i]+=amp*band*pulse*Math.min(1,u*7)*(1-u*u)
  }
 }

 // The action stays legible across all reels. A drawn breath peaks just
 // before contact, a successful parry rings twice, a wound folds inwards.
 switch(event){
  case 'rise':rasp(0,.98,174,608,.047,57,3);hit(.43,.57,107,48,.048);break
  case 'wind':rasp(.02,.98,340,2350,.052);rasp(.44,.55,254,865,.076,104);break
  case 'strike':hit(0,.96,153,36,.12);rasp(0,.35,1670,146,.115);break
  case 'counter':hit(0,.76,665,574,.067);hit(.094,.9,997,902,.061,1.43);rasp(0,.24,2700,340,.075);break
  case 'wound':hit(0,.49,201,56,.099);rasp(.036,.93,998,214,.082,127,4);break
  case 'death':rasp(.01,.9,1220,142,.078,95,7);hit(.62,.38,134,42,.108);break
 }

 if(event==='counter'||event==='death'){
  // Muzzle crack, sub transient, two delayed mechanical contacts.
  const sec=(t:number)=>t/lengths[event]
  hit(0,sec(.29),221,32,.34,1.22)
  rasp(0,sec(.23),4600,94,.36)
  rasp(sec(.075),sec(.26),910,97,.14)
  for(const click of [.21,.34])hit(sec(click),sec(.08),2154,410,.095)
 }
 // In festival order. Each reel has its own material, rhythm and articulation.
 switch(id){
  case 0: // Ledger: three torn pages and a heavy seal.
   for(let j=0;j<3;j++)rasp(.11*j,.18,2240,490,.065,0,6)
   hit(.36,.6,243,92,.092,1.52)
   break
  case 1: // Marching heels, each followed by a hobnail.
   for(let j=0;j<3;j++){hit(.28*j,.39,129,67,.097);hit(.28*j+.045,.17,857,414,.046)}
   break
  case 2: // Crust cracking between two creaking pans.
   rasp(0,.82,481,226,.07,76)
   for(let j=0;j<8;j++)hit(.15+.009*j*j,.115,760-j*71,187,.044,1.79)
   break
  case 3: // Three throats almost, but never quite, in unison.
   for(let j=0;j<3;j++)rasp(.062*j,.86,391+j*361,875-j*276,.044,113+j*4,5+j)
   break
  case 4: // Loose brass keys left ringing after the lock turns.
   hit(0,.35,345,135,.071)
   for(const [at,hz] of [[.06,1271],[.108,1657],[.32,928],[.347,1483]])hit(at,.62,hz,hz*.97,.037,1.61)
   break
  case 5: // Receding surf swallowing a split foghorn.
   rasp(0,1,1120,139,.059)
   hit(.138,.86,103,71,.079,1.059);hit(.19,.8,111,93,.049,1.49)
   break
  case 6: // Rain on tin, suddenly cut back to television hiss.
   for(let j=0;j<16;j++)hit((j*7%17)*.034,.095,913+j*83,683,.026)
   rasp(.56,.36,2712,1842,.052)
   break
  case 7: // Escapement winds faster until the auction hammer falls.
   for(let j=0;j<6;j++)hit(.185*j-.015*j*j,.11,j%2?705:1235,606,.059)
   hit(.64,.36,221,97,.102)
   break
  case 8: // Motorised iris hunts, then locks.
   rasp(0,.69,530,1881,.067,172,13);rasp(.42,.39,1917,368,.047,229)
   hit(.747,.205,627,251,.068)
   break
  case 9: // The ballot slides back through the same narrow slot.
   for(const at of [0,.435]){rasp(at,.31,721,1730,.066,0,3);hit(at+.227,.315,328,108,.081)}
   break
  case 10: // Steel die: a misfit scraping between closing jaws.
   hit(0,.53,433,295,.066,1.39);rasp(.07,.55,1832,841,.063,315,7)
   hit(.503,.47,296,216,.091,1.42)
   break
  case 11: // Lips sealed mid-whisper, a second mouth answers.
   rasp(0,.28,1524,282,.074,83);rasp(.55,.45,637,1624,.08,0,2)
   break
  case 12: // A boiler coughs, then vents through a damaged valve.
   rasp(0,.35,340,213,.098,52,2);rasp(.238,.72,1781,435,.062,0,9)
   break
  case 13: // Air bubbles race up a drying pipe.
   for(let j=0;j<7;j++)hit(.16*j-.008*j*j,.193,173+j*62,655+j*148,.053,1.82)
   rasp(.56,.44,229,127,.069,66)
   break
  case 14: // A dragged film strip, sprockets skipping every fourth hole.
   rasp(0,.92,579,1384,.038)
   for(let j=0;j<15;j++)if(j%4!==3)hit(j*.06,.097,361,197,.054)
   break
  case 15: // A heartbeat missing its last return.
   for(const at of [0,.43]){hit(at,.31,102,43,.107);hit(at+.091,.24,175,59,.068)}
   rasp(.6,.4,610,175,.044,68)
   break
  case 17:case 18:case 19:case 20:{
   const phase=id-17
   rasp(0,.88,293+phase*58,103+phase*12,.09,73-phase*5,4+phase)
   const wind=event==='wind'
   if(weapon==='iris'){
    // Two bands converge as the projector charges, then drop together.
    for(const f of [371,757])rasp(.02,.94,wind?f:569,wind?569:87,.092,f/4,3)
    hit(wind?.71:0,wind?.26:.78,1783,wind?1720:304,.069,1.04)
   }else if(weapon==='claw'){
    for(const at of [0,.16]){
     rasp(at,.53,wind?731:3121,wind?2801:238,.083,0,6)
     hit(at+.22,.54,1097-at*761,363,.055,2.38)
    }
   }else if(weapon==='reel'){
    // Sprockets catch the film faster and faster.
    for(let i=0;i<9;i++)hit(i*(.157-.0075*i),.15,491+i*132,172,.081,1.39)
    rasp(.03,.94,wind?151:1690,wind?1690:151,.094,57,9)
   }else for(let j=0;j<=phase;j++)hit(.14+j*.18,.28,1101-j*114,170,.084,1.51)
   break
  }
  case 16: // The whole back row inhales. Seat springs give way.
   rasp(0,.89,189,1360,.058,61,2);rasp(.21,.76,873,179,.052,88,3)
   for(let j=0;j<4;j++)hit(.35+j*.107,.31,670-111*j,121,.057,1.31)
   break
 }

 // Two short wall reflections, no feedback. Read backwards for clean taps.
 const delay=Math.round(sr*.027)
 for(let i=length-1;i>=0;i--){
  const wet=out[i]+(i>=delay?.19*out[i-delay]:0)-(i>=delay*2?.09*out[i-delay*2]:0)
  const edge=Math.min(1,i/(sr*.003),(length-1-i)/(sr*.032))
  const swell=event==='wind'?.16+.84*i/length:event==='rise'?.32+.68*i/length:1
  out[i]=.16*Math.tanh(wet*swell/.16)*edge
 }
 return clip
}

export function duelAudio(audio:World['audio']){
 const clips=new Map<string,AudioBuffer>()
 const active=new Set<()=>void>()
 let reel=-1
 function silence(){for(const stop of active)stop()}
 function cue(id:number,event:Event,pan:number,mild:boolean,weapon?:Weapon){
  if(!audio||audio.ctx.state!=='running'||!Number.isInteger(id)||id<0||id>20)return
  const {ctx,fx,noise}=audio
  if(reel!==id){silence();clips.clear();reel=id}
  const key=event+(weapon??'')
  let clip=clips.get(key)
  if(!clip){
   clip=print(ctx,noise.getChannelData(0),id,event,weapon)
   clips.set(key,clip)
  }
  // At most three simultaneous voices, including the finishing blow.
  if(active.size>=3)active.values().next().value?.()
  const src=ctx.createBufferSource(),stereo=ctx.createStereoPanner(),gain=ctx.createGain()
  const side=Number.isFinite(pan)?Math.min(.94,Math.max(-.94,pan)):0
  stereo.pan.setValueAtTime(side,ctx.currentTime)
  if(event==='strike'||event==='counter')stereo.pan.linearRampToValueAtTime(side*.27,ctx.currentTime+clip.duration*.56)
  gain.gain.value=mild?.36:.86
  src.buffer=clip
  src.connect(stereo);stereo.connect(gain);gain.connect(fx)
  function release(){
   src.onended=null
   src.disconnect();stereo.disconnect();gain.disconnect()
   active.delete(stop)
  }
  function stop(){src.stop();release()}
  src.onended=release
  active.add(stop)
  src.start()
 }
 return {cue,silence}
}
