import {phrase} from './theatre-phrases.ts'

export const gates=[3,6,9,12,15,18,21,23]
export const earned=(n:number)=>gates.filter(g=>n>=g).length
export function guardians(n:number,input:unknown){
 const saved=(input as {wardens?:number})?.wardens
 const done=earned(n)
 // Honour old saves. Only new saves can have a fight in progress.
 return typeof saved==='number'&&Number.isInteger(saved)&&saved>=0?Math.min(done,saved):done
}
type State='arrival'|'wind'|'strike'|'recoil'|'evolve'|'hush'|'loss'|'fall'
type Sound='parry'|'hit'|'hurt'|'launch'|'roar'|'shield'|'victory'
const patterns=['LRR','RLRL','LLRL','RLLRR','LRRLLR','RRLRL','RLRRLL','LRLLRRLR']
export function trial(id:number,cycle:number,assist:boolean,fx:(s:Sound)=>void,initialPhase=0){
 const final=id===7,original=final?3:1,stages=original+(cycle>0?3:0)
 const difficulty=Math.min(7,Math.max(0,cycle))
 const max=(i:number)=>final?2+i%3:2+Math.floor(id/3)+(i?0:1)
 let phase=Number.isInteger(initialPhase)&&initialPhase>=0&&initialPhase<stages?initialPhase:0
 let life=max(phase),hearts=3,shield=true,turn=0,clock=0,side=1,harm=false
 let step:State='arrival',duration=phase?1.14:final?6.6:2.1,choice=0,lash=0
 let chain=0,memorised=0,early=false,retry=false,gesture=-1,length=1
 const form=()=>Math.max(0,phase+1-original)
 const changeTime=()=>form()?(form()===1?2.16:1.49)+(id%4)*.123:final?2.45:1.1
 // Checkpoints are written on the first frame of a manifestation.
 // Replay the reveal on reload, never the first arrival or a later form.
 if(form())enter('evolve',changeTime())
 function enter(s:State,seconds:number){
  step=s;clock=0;duration=seconds
 }
 const factor=()=>Math.max(.5,1-difficulty*.043-phase*.065)*(assist?1.32:1)
 function wind(){
  const p=patterns[id],extra=form()
  const cue=extra?phrase(id,extra,difficulty,assist,max(phase)-life,chain,memorised,early):undefined
  side=cue?.side??(p[(turn+id+phase+difficulty)%p.length]==='L'?-1:1)
  length=cue?.length??1
  gesture=cue?.gesture??-1
  turn++;choice=0;harm=false;lash=0;early=false
  const gap=(1.75-id*.069)*factor()
  enter('wind',cue?.interval??(assist?Math.max(.963,gap):Math.max(.518,gap)))
 }
 function injure(){
  if(shield){shield=false;fx('shield')}
  else {hearts--;fx('hurt')}
  chain=0;harm=true
  enter(hearts?'recoil':'loss',hearts?.68:1.75)
 }
 function evolve(){
  phase++;life=max(phase);chain=memorised=0;early=retry=false;fx('roar')
  if(form()){gesture=-1;choice=lash=0;side=1}
  enter('evolve',changeTime())
 }
 function advance(dt:number,input?:number){
  clock+=dt
  if(step==='wind'&&input){choice=input;early=clock<duration*.54}
  if(step==='strike'&&input===0){
   life--;lash=1;fx(final?'launch':'hit')
   enter('recoil',final?.79:.51)
  }
  if(clock<duration)return false
  switch(step){
   case 'arrival': case 'evolve':wind();break
   case 'wind':
    if(side===choice){
     fx('parry');memorised=side
     if(++chain<length)wind()
     else {chain=0;enter('strike',1.64*factor())}
    }else injure()
    break
   case 'strike':injure();break
   case 'loss':
    life=max(phase);hearts=3;shield=true;turn=chain=memorised=0;harm=false;retry=true
    if(form()){gesture=-1;choice=lash=0;early=false;side=1}
    enter('evolve',1.35);break
   case 'recoil':
    if(life)wind()
    else if(phase+1===stages){fx('victory');enter('fall',final?6:1.95)}
    else if(phase+1===original){fx('hit');enter('hush',final?2.91:1.95)}
    else evolve()
    break
   case 'hush':evolve();break
   case 'fall':return true
  }
  return false
 }
 return {advance,get frame(){
  return {step,phase,stages,original,extra:form(),chain,retry,life,max:max(phase),hearts,shield,side,choice,harm,clock,lash,gesture,u:Math.min(1,clock/duration)}
 }}
}
