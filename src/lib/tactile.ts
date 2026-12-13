// Short, original contact sounds. A filtered friction bed and decaying metal,
// plastic or pad resonances. No files, microphone, or network activity.
type Contact='chair'|'phone'|'fan'|'mic'|'ath'|'aiaiai'|'buds'|'desk'
export function movement(kind:Contact,opening:boolean,hz:number){
 const result=new Float32Array(Math.ceil(hz*(kind==='fan'?1.68:kind==='phone'?.23:kind==='buds'?.36:kind==='mic'?.62:.87)))
 let seed=kind.charCodeAt(1)*287+(opening?78:45)
 const noise=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1}
 function hit(at:number,freq:number,decay:number,level:number){
  const start=Math.floor(at*hz)
  for(let i=0;i<Math.min(hz*decay*9,result.length-start);i++){
   const t=i/hz,x=t*freq*2*Math.PI
   const body=Math.sin(x)+.57*Math.sin(x*2.35)+.32*Math.sin(x*4.11)
   result[i+start]+=level*(body+.85*noise()*Math.exp(-t*680))*Math.min(1,t*4800)*Math.exp(-t/decay)
  }
 }
 function rub(at:number,duration:number,level:number,roughness:number){
  let fast=0,slow=0
  const start=Math.floor(at*hz)
  for(let i=0;i<duration*hz;i++){
   const t=i/hz,u=t/duration,n=noise()
   fast+=roughness*(n-fast);slow+=.022*(n-slow)
   const pressure=Math.sin(Math.PI*u)**1.4*(.81+.12*Math.sin(121*t)+.07*Math.sin(437*t))
   result[i+start]+=(fast-slow)*pressure*level
  }
 }
 if(kind==='chair'){
  // Two sets of casters travel over the joints in the boards, then settle.
  rub(.001,.51,.33,.15);rub(.071,.49,.18,.28)
  const times=opening?[.04,.115,.187,.269,.382,.546]:[.022,.182,.307,.4,.47,.534]
  for(const at of times){
   hit(at,128,.014,.055);hit(at+.031,193,.012,.032)
  }
  hit(.625,opening?82:104,.022,.069)
 }else if(kind==='fan'){
  // A short motor spin-up or coast-down. Never hold a live audio source.
  hit(.001,opening?1335:976,.007,.102)
  let a=0,air=0,bearing=0
  for(let i=0;i<result.length;i++){
   const t=i/hz,speed=opening?1-Math.exp(-4.3*t):Math.exp(-2.2*t)
   a+=2*Math.PI*(23+50*speed)/hz
   air+=.104*(noise()-air);bearing+=.016*(air-bearing)
   const env=Math.min(1,18*t)*speed*Math.min(1,Math.max(0,(1.67-t)*1.66))
   result[i]+=env*(.038*Math.sin(a)+.014*Math.sin(2.04*a)+.17*(air-bearing)*(.8+.2*Math.sin(a*4)))
  }
 }else if(kind==='phone'){
  // Rocker press, the rebound of the silicone rim and a short chassis buzz.
  rub(.001,.036,.042,.3)
  hit(.014,opening?2031:1750,.0029,.088)
  hit(.022,702,.005,.052)
  hit(.045,opening?176:137,.024,.069)
 }else if(kind==='buds'){
  hit(0,opening?1455:1040,.004,.094)
  const end=opening?.205:.12
  rub(.012,end,.09,.38)
  hit(end,opening?1890:1200,.006,.14);hit(end+.008,opening?910:510,.012,.081)
 }else if(kind==='mic'){
  hit(.02,295,.022,.066);rub(.008,.39,.24,.14)
  for(let j=0;j<7;j++)hit(.044+j*j*.008,(opening?457:376)-9*j,.012,.016)
  hit(.34,162,.038,.077)
 }else if(kind==='desk'){
  rub(0,.35,.47,.12)
  for(let i=0;i<12;i++)hit(i*.011+i*i*.001,80+i*4,.014,.028)
  hit(.332,opening?120:82,.038,.11);hit(.345,605,.017,.041)
 }else{
  const time=opening?.018:.735
  rub(opening?.02:.17,.55,.18,.32)
  hit(time,opening?253:142,.036,opening?.066:.091)
  hit(time+.022,kind==='ath'?812:558,.009,.05)
  rub(time,.105,.32,.11)
 }
 for(let i=0;i<result.length;i++)result[i]=.43*Math.tanh(result[i]*1.55)
 return result
}
