export const gates=[3,6,9,12,15,18,21,23]
export const earned=(n:number)=>gates.filter(g=>n>=g).length
export function guardians(n:number,input:unknown){
 const saved=(input as {wardens?:number})?.wardens
 const done=earned(n)
 // Honour old saves. Only new saves can have a fight in progress.
 return typeof saved==='number'&&Number.isInteger(saved)&&saved>=0?Math.min(done,saved):done
}
type State='arrival'|'wind'|'strike'|'recoil'|'evolve'|'loss'|'fall'
type Sound='parry'|'hit'|'hurt'|'launch'|'roar'|'shield'|'victory'
const patterns=['LRR','RLRL','LLRL','RLLRR','LRRLLR','RRLRL','RLRRLL','LRLLRRLR']
export function trial(id:number,cycle:number,assist:boolean,fx:(s:Sound)=>void){
 const final=id===7, stages=(final?3:1)+(cycle>0?3:0)
 const max=(i:number)=>final?2+i%3:2+Math.floor(id/3)+(i?0:1)
 let phase=0,life=max(0),hearts=3,shield=true,turn=0,clock=0,side=1,harm=false
 let step:State='arrival',duration=final?6.6:2.1,choice=0,lash=0
 function enter(s:State,seconds:number){
  step=s;clock=0;duration=seconds
 }
 const factor=()=>Math.max(.5,1-cycle*.043-phase*.065)*(assist?1.32:1)
 function wind(){
  const p=patterns[id]
  side=p[(turn+id+phase+cycle)%p.length]==='L'?-1:1
  turn++;choice=0;harm=false;lash=0
  enter('wind',(1.75-id*.069)*factor())
 }
 function injure(){
  if(shield){shield=false;fx('shield')}
  else {hearts--;fx('hurt')}
  harm=true
  enter(hearts?'recoil':'loss',hearts?.68:1.75)
 }
 function advance(dt:number,input?:number){
  clock+=dt
  if(step==='wind'&&input)choice=input
  if(step==='strike'&&input===0){
   life--;lash=1;fx(final?'launch':'hit')
   enter('recoil',final?.79:.51)
  }
  if(clock<duration)return false
  switch(step){
   case 'arrival': case 'evolve':wind();break
   case 'wind':
    if(side===choice){fx('parry');enter('strike',1.64*factor())}
    else injure()
    break
   case 'strike':injure();break
   case 'loss':
    life=max(phase);hearts=3;shield=true;turn=0
    enter('evolve',1.35);break
   case 'recoil':
    if(life)wind()
    else if(phase+1<stages){
     phase++;life=max(phase);fx('roar');enter('evolve',final?2.45:1.1)
    }else{fx('victory');enter('fall',final?6:1.95)}
    break
   case 'fall':return true
  }
  return false
 }
 return {advance,get frame(){
  return {step,phase,stages,life,max:max(phase),hearts,shield,side,choice,harm,clock,lash,u:Math.min(1,clock/duration)}
 }}
}
