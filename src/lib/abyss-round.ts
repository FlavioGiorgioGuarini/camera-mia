import type {archive} from './crossing/journey'
import type {Visit} from './crossing/chapters'

// The balcony is accessible between any two chapters. Its checkpoint is
// the contiguous discoveries of THIS run, never the permanent bestiary.
export function resumeDive(r:ReturnType<typeof archive>['run']){
 if(!r||r.ending)return {visit:undefined,form:0}
 const visit:Visit={chapter:r.next,cycle:r.cycle,journey:r.id}
 let form=0
 if(r.cycle&&!r.victories.includes('fishing:0')){
  while(form<3&&r.forms.includes('fishing:0:'+form))form++
 }
 return {visit,form}
}

// The fight runs on active game time only. Aim locks shortly before the
// charge, giving a real dodge window even at low frame rates.
const clamp=(v:number)=>Math.min(1,Math.max(0,v))
const ease=(t:number)=>{const a=clamp(t);return a*a*(3-2*a)}
export const reveal=8
export function encounter(reduced=false,cycle=0,restore=0){
 const rank=Math.min(7,Math.max(0,cycle))
 let form=rank&&Number.isInteger(restore)&&restore>=1&&restore<=3?restore:0,cut=0,previousSide=0
 let age=0,phase=0,pass=0,aim=0,locked=false,hit=false
 let flank=1,streak=0,undertow=0,feint=0,delay=0
 let health=100,hull=100,charge=0,fired=0
 let over=0,player=0,dash=0,drive=0,stress=0,red=0
 const boss={x:0,y:0,z:0,yaw:0,bite:0,danger:0,injury:0}
 const origin={...boss}
 function manifest(){
  Object.assign(origin,boss)
  cut=3.65;pass=phase=0;hit=locked=false
  dash=drive=undertow=feint=delay=0
  flank=form===3&&previousSide?-previousSide:1
 }
 const status=()=>health<=0?'win':hull<=0?'loss':cut>0||age<reveal?'intro':'fight'
 function shoot(){
  if(status()!=='fight'||charge>0)return false
  charge=.49;fired++
  return true
 }
 function strike(weak:boolean){
  if(status()!=='fight')return false
  // The spiral valves deflect glancing shots until the jaws open.
  const damage=weak?8:form===1&&boss.bite<.4?2:4
  health=Math.max(0,health-damage/(form?1+rank*.056:1));boss.injury=1
  if(!health&&rank&&form<3){
   form++;manifest();health=100
   charge=.45;hull=Math.min(100,hull+18)
  }
  return true
 }
 function dodge(side:number){
  if(status()!=='fight'||dash>0)return false
  streak=previousSide===Math.sign(side)?streak+1:1
  previousSide=Math.sign(side);drive=previousSide*4.7;dash=.78
  return true
 }
 function step(dt:number){
  age+=dt
  charge=Math.max(0,charge-dt);dash=Math.max(0,dash-dt)
  boss.injury=Math.max(0,boss.injury-dt*3)
  red=Math.max(0,red-dt*1.65)
  const mode=status()
  if(mode==='win'||mode==='loss'){over+=dt;return}
  if(cut>0){
   cut=Math.max(0,cut-dt)
   const k=1-cut/3.65,arc=Math.sin(Math.PI*k),emerge=ease((k-.35)/.65)
   const settle=1-ease(k/.46),sweep=reduced?0:ease(k/.26)*arc
   player*=Math.exp(-dt*2.7)
   boss.danger=origin.danger*settle;boss.bite=origin.bite*settle+(1-settle)*arc
   boss.x=origin.x*settle+(form===2?9:form===3?-11*Math.cos(Math.PI*k):0)*sweep
   boss.y=2+(origin.y-2)*settle-(form===1?10:4)*sweep
   boss.z=origin.z+(-16-origin.z)*ease(k)-(reduced?3:12)*arc
   boss.yaw=origin.yaw*settle+(form===2?-1:1)*sweep*(1-emerge)
   return
  }
  if(mode==='intro'){
   const k=ease(age/reveal)
   // Sweep into a close pass at the crescendo before backing off.
   const passBy=Math.sin(Math.PI*ease((age-3.1)/4.85))
   boss.x=-9+9*k+3*passBy;boss.y=-6+8*k;boss.z=-56+40*k+11*passBy
   boss.yaw=-.57+.57*k+.96*passBy;boss.bite=ease((age-5.3)/1.2)*(1-ease((age-6.7)/1.3));return
  }
  stress=health<40?1:health<72?.5:0
  player+=drive*(1-Math.exp(-11*dt));drive*=Math.exp(-11*dt)
  // Release the player before the lock. A correct early dodge must not
  // drift back into a committed bite, even on a slow device.
  if(dash===0&&!(form&&locked&&!hit))player*=Math.exp(-.69*dt)
  undertow=form===2&&phase<4.2?flank*Math.sin(Math.PI*phase/4.2):0
  if(undertow&&dash===0)player+=undertow*dt*(1.65+.19*rank)
  player=Math.max(-6,Math.min(6,player))
  // Only the part of this frame past the reveal advances the attack.
  // Carry fractional steps into the next pass instead of losing one at
  // every wrap on displays whose refresh rate does not divide 8.75 s.
  const prior=phase
  phase+=Math.min(dt,age-reveal)*(1+.25*stress+(form?.036*form+.012*rank:0))
  if(phase>=8.75-1e-10){
   phase=Math.max(0,phase-8.75);pass++;locked=hit=false
   flank=form===3&&previousSide?-previousSide:pass%2===0?1:-1
   delay=form&&rank>=6&&pass%2?.34:0
  }
  const side=flank,windup=4.2+delay
  const fake=form&&rank>=2&&(pass+form)%2===1
  feint=fake?Math.sin(Math.PI*ease((phase-1.6)/1.94)):0
  if(phase<windup){
   const f=phase/windup
   boss.x=side*(form===1?12:9)*Math.sin(f*Math.PI*(form===2?2:1))
   boss.y=2+(form===3?4.7:1.9)*Math.sin(f*Math.PI*2);boss.z=-16-6*Math.sin(f*Math.PI)
   // Leave the reveal/recoil and enter the wind-up at rest. Meet the
   // original sweep at its two extrema, keeping the fast centre turn.
   const sweep=f<.25?ease(4*f):f>.75?-ease(4*(1-f)):Math.sin(f*Math.PI*2)
   boss.yaw=side*.98*sweep
   if(feint){
    boss.x*=1-.73*feint;boss.z+=6*feint
    boss.yaw*=1-feint
   }
   boss.bite=.18*Math.sin(f*Math.PI)+feint*.33;boss.danger=0
  }else if(phase<6.55){
   if(!locked){
    locked=true;aim=player
    // At the walls the inward lane always stays open. Thalassa learns
    // repeated dodges, but never changes the target after signalling.
    if(form===3){
     const predict=rank>=4&&streak>=2?previousSide:side
     aim+=1.85*(Math.abs(player)>1?Math.sign(player):predict)
    }
   }
   const wind=ease((phase-windup)/(5.45-windup)),surge=ease((phase-5.45)/1.1)
   const arc=Math.sin(Math.PI*wind)
   boss.x=aim*wind+(form===1?side*3.1*arc:0)
   boss.y=2-.65*wind+(form===2?-2.65*arc:0)
   boss.z=-16+13.8*surge
   // Sight the locked lane while lining up. The nose stays on its original
   // path and the turn ends before the lunge, even if the player dodges.
   boss.yaw=reduced||wind===1?0:ease(2*wind)*Math.atan2(aim-boss.x,-boss.z)
   boss.danger=wind;boss.bite=wind*(1-ease((phase-6.19)/.36))
  }else{
   const f=ease((phase-6.55)/2.2)
   boss.x=aim*(1-f)-side*8*Math.sin(f*Math.PI)
   boss.y=1.35+.65*f-1.6*Math.sin(f*Math.PI)
   boss.z=-2.2-13.8*f;boss.yaw=-side*1.15*Math.sin(Math.PI*f)
   boss.bite=0;boss.danger=1-ease(f*3)
  }
  if(phase>=6.38&&!hit){
   hit=true
   if(Math.abs(player-aim)>2.35+.24*form)return 'clear'
   hull=Math.max(0,hull-26-(form?rank+form:0));red=1;return 'bite'
  }
  if(prior<windup&&phase>=windup)return 'roar'
  if(fake&&prior<1.6&&phase>=1.6)return 'undertow'
 }
 return {boss,step,shoot,dodge,strike,status,skip(){if(age<reveal)age=reveal},
  rejoin(){
   if(!form||age)return
   age=reveal;boss.y=-4;boss.z=-34;manifest()
  },
  get data(){
   const escape=form&&locked&&!hit&&Math.abs(player-aim)<=2.35+.24*form?(aim>=0?-1:1):0
   return {age,form,cut,health,hull,charge,fired,over,player,red,dash,phase,locked:locked&&!hit,stress,escape,undertow,feint}
  }}
}
