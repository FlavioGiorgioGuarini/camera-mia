// Short, original arpeggios. Each character is a scale degree in the
// pentatonic scale. Indexes match permanent shelf IDs, including future slots.
export const motifs=[
 // Milestones and chapters
 '0257','0476','0315','0516','0427','0246','0158','0358','0569','0649','0579','0268',
 '0135','0326','0467','0528','0416','0538','0178','0349','0657','0259',
 '0379','0518','0729','0648','0237','0618','0359','0479',
 // Studio, fishing and collections
 '0124','0215','0245','0136','0325','0316','0415','0425','0456','0365',
 '0156','0356','0235','0526','0435','0165','0567','0367','0216','0145',
 '0126','0346','0627','0637','0768','0438','0539','0369','0147','0617',
 // Pads, objects and secrets
 '0236','0247','0629','0457','0547','0758','0769','0157','0728','0517','0347','0568',
 // Theatre
 '0137','0148','0417','0426','0679','0279','0469','0759','0719','0127','0217','0548',
 // Challenges
 '0327','0318','0647','0458','0168','0487','0578','0638','0138','0437','0689','0789',
 // Beyond the theatre
 '0179','0129','0348','0319','0219','0239','0619','0459','0739','0819','02579','04689',
 // Cable bridge, espresso and Diablo
 '05279','03757','07469',
 // Keys, lens, window, fan, jade, bells, speed, bows and orbital evasion
 '01235','04842','02568','03630','02469','07474','01369','05268','06429',
 // Deep dive, torpedo, Reaper, unscathed, factory, schematic, Twingo, club, zipline, skyfall
 '08630','03851','02479','09579','03268','01635','03689','04264','06359','07542',
 // Suspended time, the visitor and the escape
 '06360','07031','03179',
 // A short descending answer to the greeting in Rome
 '07531',
 // NG to NG+8, then a return to the opening note for the hidden ending.
 '01358','03531','02649','07426','08421','01375','09743','02468','03679','057950',
 // New form, final defeat and complete campaign bestiary.
 '03172','03789','027589'
]
const pentatonic=[0,2,4,7,9]
const minor=[0,3,5,7,10]
const turn=2*Math.PI
export function fanfare(id:number,rarity:number,chapter:number,rate=24000){
 const score=motifs[id]
 if(!score)throw new RangeError('Missing medal score')
 const abyss=id>=120&&id<=123
 const night=abyss||chapter===1||chapter===2||id===68
 const scale=night?minor:pentatonic
 const fish=id>=50&&id<=56,keys=id>=60&&id<=66||id===111||id===127,brass=id===110||id>=124&&id<=126
 const root=abyss?196:brass?130.81:fish?392:keys?293.66:night?220:chapter===9?261.63:329.63
 const step=id===109?.057:brass?.11:.069+Math.min(rarity,4)*.009
 const out=new Float32Array(Math.ceil((step*score.length+.75)*rate))
 // Sub impact and air, then resonant strikes with a soft stereo-ready tail.
 let seed=id+27,air=0
 for(let i=0;i<rate*.22;i++){
  const t=i/rate
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  air+=(seed/2147483648-1-air)*(.08+t*.86)
  const thump=Math.sin(turn*((brass?58:93)*t+4*(1-Math.exp(-45*t))))
  out[i]=(1-Math.exp(-800*t))*(thump*.34*Math.exp(-32*t)+air*.24*Math.exp(-24*t))
 }
 for(let n=0;n<score.length;n++){
  const degree=Number(score[n]),last=n===score.length-1
  const f=root*2**(Math.floor(degree/5)+scale[degree%5]/12)
  const at=Math.round((.03+n*step+(n===2&&!keys?.017:0))*rate)
  const decay=last?8:16,metal=abyss?2.012:fish?2.002:brass?1.496:chapter===9?2.71:2.39
  for(let i=at;i<out.length;i++){
   const t=(i-at)/rate,x=t*turn*f
   const body=Math.sin(x+(fish?-.75:.34)*Math.exp(-t*48))
   const gleam=.38*Math.sin(metal*x)+.21*Math.sin(3.017*x)
   const sustain=last?.18*Math.sin(x*.5)+.2*Math.sin(x*1.004):0
   const envelope=Math.min(1,t*260,(out.length-i-1)*65/rate)*Math.exp(-t*decay)
   out[i]+=envelope*(body+sustain+gleam*Math.exp(-t*23))*(last?.34:.24)
  }
 }
 // A pair of quiet early reflections gives the last interval space to ring.
 const a=Math.round(rate*.071),b=Math.round(rate*.117)
 for(let i=out.length-1;i>=b;i--)out[i]+=.087*out[i-a]+.065*out[i-b]
 return out
}
