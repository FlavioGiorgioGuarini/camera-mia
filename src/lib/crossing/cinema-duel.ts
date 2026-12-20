// The letters encode the safe side, or a head-on parry. Each phrase
// ends with one vulnerable interval. Victory needs one cut per seal.
export const trials=[
 // Title on the negative, attack phrases, attack time, opening camera (yaw, height, distance), entrance, metal light.
 ['CENSOR',      ['L','R'],                1.68, -.76,.35,1.30,0,0xec6b36],
 ['METRON',      ['R','LR'],               1.50,  .86,3.8,.72,1,0x97e086],
 ['LIBRA',       ['P','RL'],               1.54, -.37,4.7,1.44,2,0xf1ad50],
 ['ECHO',        ['L','PP','R'],           1.33,  .42,2.7,.45,3,0x48cac7],
 ['CLAVIS',      ['R','LP','LR'],          1.41, -.98,.33,.84,4,0x73eaad],
 ['ABYSSUS',     ['LR','L','RP'],          1.37,  .21,.18,1.48,0,0x5da2ea],
 ['SOL NIGER',   ['P','RL','PL'],          1.32,  .74,4.9,1.08,1,0xff9638],
 ['TEMPUS',      ['L','RP','LL'],          1.26, -.62,2.9,.55,2,0xec7495],
 ['VIGIL',       ['RP','LR','PR'],         1.30,  .97,1.1,1.21,3,0x8c97ff],
 ['VOTUM',       ['LP','RL','PP'],         1.19, -.74,3.8,1.45,4,0xdec260],
 ['NORMA',       ['LL','RR','PLR'],        1.22,  .62,.19,.63,0,0x75b7d9],
 ['MUTUS',       ['PR','PL','LRP'],        1.20, -.33,3.1,.38,1,0xe68ec6],
 ['FUMUS',       ['RL','RP','PL','L'],     1.13,  .56,4.4,1.35,2,0xa0e870],
 ['SITIS',       ['LP','R','LR','PRL'],    1.16, -.92,.68,1.18,3,0x62b8ff],
 ['FORFEX',      ['LR','RL','P','RPL'],    1.08,  .38,2.9,.59,4,0xff9958],
 ['PULSUS',      ['PP','LL','RR','PLP'],   1.12, -.54,.22,.46,0,0xf54c40],
 ['ULTIMA LUX',  ['LR','PR','LPL','RRP','PLR'],1.04,.92,5.2,1.6,2,0xaa81fa],
] as const

// Ordered cuts. The exit only opens after the last two portraits have fallen.
export const thresholds=[6,12,15,17] as const
export const hunts=[
 ['I',  ['R','LP','RL'],                      1.36, -.55,3.8,1.08,0,0xe68c59],
 ['II', ['PR','LL','RP','LRP'],              1.17,  .73,.34,.68,1,0xcac580],
 ['III',['RL','LPL','PR','LRP','RPL'],       1.02, -.38,2.4,.51,2,0xc04b40],
 ['IV', ['LP','RRP','PRL','RPL','LRPP','PRLR'],.89, .32,.75,1.31,3,0xff502f],
] as const
export const encounters=[...trials,...hunts] as const

// Historical stamps are souvenirs. They don't count as kills.
export function route(data?:{cleared?:unknown;defeated?:unknown;seen?:number[]}){
 const rooms=new Set(data?.seen)
 let cleared=0,defeated=0
 const kills=data?.cleared,stages=data?.defeated
 if(typeof kills==='number'&&Number.isInteger(kills)&&kills<=17){
  while(cleared<kills&&rooms.has(cleared))cleared++
 }
 const cap=typeof stages==='number'&&Number.isInteger(stages)?stages:0
 for(const gate of thresholds)if(gate<=cleared&&defeated<cap)defeated++
 const gate=thresholds[defeated]??18
 return {cleared:Math.min(gate,cleared),defeated,due:cleared>=gate}
}

export type Move=-1|0|1
export type Beat='intro'|'ready'|'wind'|'strike'|'open'|'cut'|'miss'|'death'|'won'
type Effect='rise'|'wind'|'strike'|'counter'|'wound'|'death'
export type Weapon='punch'|'iris'|'claw'|'reel'
export const direction=(letter:string):Move=>letter==='L'?-1:letter==='R'?1:0
export function phrasesFor(id:number,cycle=0){
 const base=encounters[id][1]
 return cycle?[...base,'LRP','RPLR',cycle%2?'PRLLP':'LLPRR']:base
}
export function duel(id:number,from:number,assisted:boolean,reduced:boolean,
 cue:(effect:Effect,pan:number,weapon?:Weapon)=>void,hurt:(damage:number)=>void,save:(round:number)=>void,cycle=0){
 const phrases=phrasesFor(id,cycle),tempo=encounters[id][2]*(1-cycle*.034)
 const total=phrases.length
 let round=Number.isInteger(from)&&from>=0&&from<total?from:0
 let index=0,age=0,time=0,duration=from===round&&round>0?.6:reduced?.87:id>=17?3.46+.21*(id-17):2.1+(id%4)*.19
 let phase:Beat='intro',response:Move|undefined,success=false
 // A seal is a checkpoint. Learn only within it. Losing a life or resuming
 // replays the original opening and never advances the saved score.
 let mirrored=false,lean:Move=0,early=false,expected:Move=0,weapon:Weapon='punch'
 const pressure=()=>id===20&&!assisted?Math.min(1,round/(total-1)):0
 function reset(retry:boolean){
  index=0;lean=0;early=false
  mirrored=retry&&!assisted&&id>=18&&!mirrored
 }
 function start(next:Beat,seconds:number){
  phase=next;age=0;duration=seconds
 }
 function wind(){
  response=undefined;success=false
  const side=direction(phrases[round][index])
  expected=mirrored&&side?(side===1?-1:1):side
  // The shears cross to catch a premature dodge. A late step buys a
  // different return. Freeze the cue BEFORE showing it, never during it.
  if(!assisted&&id>=19&&side&&lean)expected=early?(lean===1?-1:1):lean
  weapon=id===20&&index===phrases[round].length-1?'reel':
   id>=18&&!side?'iris':id>=19?'claw':'punch'
  start('wind',(assisted?Math.max(1.75,tempo*1.45):tempo*(1-.12*pressure()))*(index?.9:1))
  cue('wind',-expected*.82,id>=17?weapon:undefined)
 }
 cue('rise',encounters[id][3]*.54)
 function tick(delta:number,move:Move|undefined,skip=false){
  // Never consume an attack in a stalled frame. The player's input on
  // the last rendered cue still counts, independent of input device.
  const dt=Math.max(0,Math.min(.1,delta))
  age+=dt;time+=dt
  switch(phase){
   case 'intro':
    if(skip||age>=duration)start('ready',reduced?.34:.53)
    break
   case 'ready':
    if(age>=duration)wind()
    break
   case 'wind':
    if(move!==undefined&&move!==response){
     response=move
     if(move===expected&&move){lean=move;early=age<duration*.55}
    }
    if(age>=duration){
     success=response===expected
     cue('strike',-expected*.65,id>=17?weapon:undefined)
     start('strike',.39)
    }
    break
   case 'strike':
    if(age<duration)break
    if(!success){
     cue('wound',-expected*.56)
     hurt(Math.round((id<17?68+id*3:112+(id-17)*24)*(assisted?.38:1)))
     reset(true);start('miss',.8)
    }else if(++index<phrases[round].length)wind()
    else start('open',assisted?2.45:Math.max(.92,1.55-id*.023-.16*pressure()))
    break
   case 'open':
    if(move===0){
     round++;reset(false)
     if(round===total){
      cue('death',0);start('death',reduced?.45:id>=17?2.36:1.39)
     }else{
      save(round);cue('counter',round%2?.34:-.34);start('cut',.66)
     }
    }else if(age>=duration){
     reset(true);start('ready',.36)
    }
    break
   case 'cut':case 'miss':
    if(age>=duration)wind()
    break
   case 'death':
    if(age>=duration||skip)start('won',1)
    break
  }
  return {phase:phase as Beat,time,fraction:Math.min(1,age/duration),round,total,index,
   expected,response,success,weapon,chain:phrases[round]?.length??0}
 }
 return tick
}
export type DuelFrame=ReturnType<ReturnType<typeof duel>>
