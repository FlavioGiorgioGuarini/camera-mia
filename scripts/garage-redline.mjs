// Redline — 16 bars of original F minor electro for the Old Factory.
// Offline authoring only: node scripts/garage-redline.mjs (requires ffmpeg).
// Synthesized from oscillators + seeded noise, no samples or network.
import {spawnSync} from 'node:child_process'
import {strict as assert} from 'node:assert'
import {statSync} from 'node:fs'

const sr=44100,bpm=128,beat=60/bpm,step=beat/4,length=sr*beat*64
const {PI,sin,cos,exp,tanh}=Math,tau=2*PI
const hz=note=>440*2**((note-69)/12)
const stereo=()=>[new Float32Array(length),new Float32Array(length)]
const drums=stereo(),bass=stereo(),lead=stereo(),air=stereo()
let seed=0x141103
const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1)
const clamp=x=>Math.max(0,Math.min(x,1))
// Wrap tails rather than flushing the delay line at the bar-16 boundary.
function voice(bus,when,duration,level,pan,sample){
 const start=Math.round((when*step+(when%2?.006:0))*sr)+length
 const left=level*Math.sqrt(1-pan),right=level*Math.sqrt(1+pan)
 for(let i=0;i<duration*sr;i++){
  const t=i/sr,n=(start+i)%length
  const x=sample(t)*clamp(i/14)*clamp((duration-t)*130)
  bus[0][n]+=x*left;bus[1][n]+=x*right
 }
}
function kick(at,gain=1){
 voice(drums,at,.43,.84*gain,0,t=>{
  const phase=tau*(48*t+3.06*(1-exp(-t*48))+.49*(1-exp(-t*325)))
  return tanh(1.7*sin(phase)+.42*exp(-t*640)*noise())*exp(-t*6.2)
 })
}
function snare(at,level=1){
 for(const side of [-1,1]){
  let low=0,mid=0
  voice(drums,at+(side>0?.034:0),.24,.19*level,.46*side,t=>{
   const white=noise()
   low+=.063*(white-low);mid+=.62*(white-mid)
   const slap=exp(-28*t)+.64*exp(-Math.abs(t-.014)*225)+.54*exp(-Math.abs(t-.027)*210)
   return 1.84*(mid-low)*slap+.57*sin(tau*(185*t+.49*(1-exp(-t*65))))*exp(-t*26)
  })
 }
}
function cymbal(at,duration,level,pan){
 let low=0
 voice(drums,at,duration,level,pan,t=>{
  const n=noise()
  low+=.68*(n-low)
  const metal=sin(tau*6683*t+2.7*sin(tau*2542*t))+.55*sin(tau*9074*t)
  return (2.1*(n-low)+.14*metal)*exp(-4.3*t/duration)
 })
}
function growl(at,note,duration,accent=1){
 const f=hz(note)
 voice(bass,at,duration*step,.59*accent,0,t=>{
  const p=tau*f*t+.44*(1-exp(-23*t))
  const snap=exp(-12*t),body=sin(p)
  const grit=tanh((1.3+2*snap)*(sin(2*p+.43*sin(p))+.38*sin(3*p)+.29*sin(4*p*1.004)))
  return (.77*body+.43*grit+.18*snap*sin(6*p))*clamp(360*t)*(.69+.31*exp(-4*t))
 })
}
function pluck(at,note,level,span,pan){
 const f=hz(note)
 voice(lead,at,span,.135*level,pan,t=>{
  const p=tau*f*t,pluck=exp(-16*t)
  const a=sin(p+.53*sin(2*p)*pluck)
  const b=sin(p*1.005)+.46*sin(2*p*1.005)+.18*sin(3*p)
  return (a+.56*b+.33*pluck*sin(4*p))*clamp(285*t)*exp(-2.8*t/span)
 })
}
// Acceleration, two upshifts and a short pressure release before the drop.
function rev(at,bars){
 const seconds=bars*16*step
 let p=0,airflow=0
 voice(air,at,seconds,.135,0,t=>{
  const u=t/seconds,up=clamp((u-.35)*30)+clamp((u-.68)*30)
  const rpm=1400+7650*u-1360*up
  p+=rpm*tau/(60*sr)
  airflow+=.13*(noise()-airflow)
  return (tanh(1.2*sin(4*p)+.45*sin(6*p)+.21*sin(11*p+sin(p)))+.27*sin(26*p)+airflow)*sin(PI*u)**2
 })
 cymbal(at+16*bars-.5,.49,.12,.17)
}
const roots=[29,27,25,24] // F, Eb, Db, C
const voicing=[[56,60,67],[55,58,65],[53,60,65],[52,58,67]]
const phrases=[
 [[0,72],[3,68],[6,77],[9,75],[12,72],[14,68]],
 [[2,67],[6,70],[10,75],[13,70]],
 [[0,77],[3,72],[6,68],[11,65],[14,68]],
 [[2,67],[4,64],[7,67],[10,70],[12,72],[15,76]]
]
for(let bar=0;bar<16;bar++){
 const at=16*bar,k=bar%4,root=roots[k],breakdown=bar>=8&&bar<12
 const fill=k===3,final=bar>=12
 for(const s of (breakdown?[0,10]:[0,4,8,12])){
  if(!(fill&&s>=10))kick(at+s)
 }
 for(const s of breakdown?[8]:[4,12])snare(at+s)
 if(fill){
  for(const s of [11,13,14,15])snare(at+s,.23+.095*(s-11))
  if(bar!==11)kick(at+14,.72)
 }
 for(let s=0;s<16;s++){
  if(s%4===2)cymbal(at+s,.205,breakdown?.047:.093,(s%8===2?.29:-.32))
  if(!breakdown&&(s%4===3||final&&s%4===1))cymbal(at+s,.059,.044,s%4===3?-.52:.53)
 }
 const pattern=breakdown?[[0,0,6],[10,12,2]]:[[0,0,3.8],[5,0,1.8],[7,12,.9],[8,0,2.7],[11,7,.9],[13,0,1.8],[15,12,.8]]
 for(const [s,n,dur] of pattern)if(!fill||s<12)growl(at+s,root+n,dur,n===12?.68:1)
 for(const s of (breakdown?[0,7]:[2,6,11,14])){
  voicing[k].forEach((n,i)=>pluck(at+s,n,breakdown?.51:.32,breakdown?1.26:.34,(i-1)*.52))
 }
 if(bar>=4&&!breakdown||bar===3){
  for(const [s,n] of phrases[k]){
   pluck(at+s,n,.93,.35,-.12)
   if(final)pluck(at+s,n-12,.68,.44,.28)
  }
 }
 if(bar===0||bar===4||bar===12)cymbal(at,1.05,.116,.16)
}
rev(-.25,1);rev(8*16,3.94);rev(15*16,.95)
const pcm=new Float32Array(2*length)
let peak=0,power=0
for(let n=0;n<length;n++){
 const pump=1-.81*exp(-15*((n/sr)%beat))
 for(let i=0;i<2;i++){
  const delay=lead[1-i][(length+n-Math.round(3*step*sr))%length]*.27+
              lead[i][(length+n-Math.round(6*step*sr))%length]*.13
  const x=drums[i][n]+pump*(bass[i][n]+air[i][n])+(lead[i][n]+delay)*(.57+.43*pump)
  const s=.45*tanh(x)
  pcm[n*2+i]=s;peak=Math.max(peak,Math.abs(s));power+=s*s
 }
}
const rms=Math.sqrt(power/pcm.length)
assert(peak<.5&&rms>.095&&rms<.19)
const path='public/crossing/garage-redline.mp3'
const args=['-y','-loglevel','error','-f','f32le','-ar',String(sr),'-ac','2','-i','pipe:0',
 '-threads','1','-c:a','libmp3lame','-b:a','144k','-metadata','title=Redline','-metadata','album=Camera Mia',path]
const {status,stderr}=spawnSync('ffmpeg',args,{input:Buffer.from(pcm.buffer)})
assert.equal(status,0,stderr.toString())
const bytes=statSync(path).size
assert(bytes>400000&&bytes<625000)
console.log({bpm,seconds:length/sr,peak,rms,bytes})
