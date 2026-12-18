import type {Factory} from './api'
import {T,world,craft,group,material,lamp,mesh,pi,tau,seed,haze} from './tide-kit'
import {printShift,instant,station,mark,smooth,clamp} from './tide-state'
import {tideText} from './tide-copy'
import {soundscape} from './tide-sound'

export const create:Factory=(w,raw)=>{
 const {scene,pos,camera,high}=w
 const {s,step}=printShift(raw),score=soundscape(w,1)
 const {press:text,titles}=tideText(w.lang??(w.it?'it':'en'))
 const {hemi,sun,eye}=world(w,0x59748b,0x394857,.026,0x9dcbff,0x523b4a)
 const {unit,batch,keeper,cube,rod,globe}=craft(high)
 const hall=batch(scene),dice=seed(111071)
 const iron=0x1e2b34,cream=0xe6d7b4,green=0x215349,bronze=0xad7649,lit=0xffe6a1
 const leaf=material(0xffefd7,.03,.87),bright=lamp(0xffdf7c),off=material(0x86513d),live=lamp(0xc0fff0)
 const rim=material(0x977342,.42,.335)
 // Two parallel bays of enamelled rotary presses under wrought iron trusses.
 hall.add(0x383338,0,-.17,-9,14,.32,37)
 for(let i=0;i<36;i++)for(let x=-1;x<=1;x++){
  const z=8-i
  hall.add(x===0?0x49484a:i%2?0x645449:0x56493f,x*4,-.01,z,3.985,.022,.988)
  if(x)hall.add(0xd0b376,1.31*x,.008,z,.054,.009,.91)
 }
 hall.add(0x362b32,0,9.3,-9,15,.55,37)
 hall.add(0x604441,0,4.55,7.17,14,9.1,.4)
 for(const d of [-1,1]){
  hall.add(0x7d6157,d*6.86,4.55,-10,.42,9.1,35)
  for(let i=0;i<=6;i++){
   const z=6-5*i
   hall.add(iron,6.1*d,4.56,z,.28,9.12,.28)
   hall.add(iron,3.15*d,7.94,z,6.49,.18,.18,0,d*-.282)
   hall.add(iron,3.15*d,6.78,z,6.49,.13,.13)
   hall.add(0xa18562,4.1*d,7.45,z,.089,2.38,.089,0,d*1.03)
   hall.add(iron,1.59*d,7.95,z,.086,2.55,.086)
   hall.add(0x30516c,6.61*d,4.54,z-2.44,.095,3.9,3.73)
   for(let q=-1;q<=1;q++){
    hall.add(0x779faf,6.53*d,4.5,z-2.44+q*1.17,.094,3.62,1.08,0,0,cube,true)
    hall.add(iron,6.4*d,4.5+q,z-2.44,.11,.08,3.8)
   }
   if(!i)for(let c=0;c<5;c++)hall.add(c%2?bronze:0x665e4e,d*(3.61+.28*c),6.47,-9,.19,32,.19,0,0,rod,false,pi/2)
  }
 }
 for(let i=0;i<7;i++){
  const z=5-5*i
  hall.add(iron,0,7.53,z,.041,3.1,.042)
  hall.add(iron,0,5.97,z,.8,.25,.8,0,0,rod)
  hall.add(lit,0,5.81,z,.647,.18,.647,0,0,rod,true)
  haze(scene,lit,0,5.73,z,2.1)
 }
 // Sunlit city behind the paper wall.
 const day=new T.Color(0xf0b989),night=new T.Color(0x46628a)
 for(let i=0;i<24;i++){
  const x=(i%12-5.5)*3.73,z=i>11?-51:-39,h=5+dice()*12
  hall.add(i%3?0xcb9b78:0xb6aea1,x,h/2-6,z,3.62,h,4)
  hall.add(cream,x,h-5.95,z,3.79,.22,4.4)
  for(let j=0;j<h/2.39;j++)for(const d of [-1,1])
   hall.add(dice()>.69?lit:0x274251,x+d*.79,h-7.22-j*2.39,z+2.01,.75,1.38,.12)
 }
 hall.add(0xe5ac85,0,10,-70,127,82,.65,0,0,cube,true)
 hall.add(lit,3.7,10,-56,6.7,6.7,6.7,0,0,globe,true)
 const windows:{d:number,page:T.Group,i:number}[]=[]
 for(let i=0;i<3;i++){
  const x=(i-1)*4.5
  for(const d of [-1,1]){
   const page=group(scene,x+d*2.19,3.52,-26.91)
   const ink=batch(page)
   ink.add(cream,-d*1.09,0,0,2.18,6.93,.035)
   ink.add(iron,-d*1.09,2.78,.036,1.72,.408,.019)
   for(let k=0;k<19;k++){
    const width=1.53+dice()*.31
    ink.add(k===7?0x6a2a27:0x595353,-d*1.09,2.22-k*.28,.033,width,k===7?.173:.083,.019)
   }
   ink.finish()
   windows.push({d,page,i})
   hall.add(iron,x+d*2.22,3.52,-26.91,.083,7.06,.16)
  }
 }
 hall.add(iron,0,8,-26.93,14,2.1,.23)
 hall.finish()
 const machines=Array.from({length:4},(_,i)=>{
  const at=station(i),d=Math.sign(at.x),bay=group(scene,d*4.48,0,at.z)
  const b=batch(bay)
  b.add(iron,0,.225,0,3.21,.45,4.65)
  for(const z of [-1.57,1.57]){
   b.add(green,0,1.44,z,2.91,2.45,.3)
   b.add(bronze,0,2.63,z,3.08,.12,.39)
   b.add(iron,0,1.44,z,1.85,.319,1.85,0,0,rod,false,pi/2)
   for(const x of [-1.18,1.18])for(const y of [.65,2.1])
    b.add(0xa88e60,x,y,z,.139,.41,.139,0,0,rod,false,pi/2)
  }
  for(const y of [.76,1.85,2.4])b.add(0x778387,0,y,0,.62,3.14,.62,0,0,rod,false,pi/2)
  b.add(cream,-d*.61,1.41,.03,1.39,.022,2.33)
  b.add(iron,-d*1.46,1.22,0,.34,.19,3.7)
  const rotor=group(bay,0,1.44,1.81),fly=batch(rotor)
  for(let k=0;k<8;k++)fly.add(0xc19d65,0,0,0,1.62,.056,.09,0,k*pi/8)
  fly.add(0xc59469,0,0,0,.273,.3,.273,0,0,rod,false,pi/2)
  fly.finish()
  mesh(rotor,new T.TorusGeometry(.87,.094,8,36),rim)
  const head=group(bay,-1.19*d,1.8,0),piston=batch(head)
  piston.add(bronze,0,.46,0,.13,1.28,.13,0,0,rod)
  piston.add(green,0,0,0,.94,.18,2.2);piston.finish()
  b.finish()
  const stand=group(scene,at.x,1.56,at.z-.38),base=batch(stand)
  base.add(iron,0,-.86,0,.126,1.4,.126,0,0,rod)
  base.add(green,0,0,0,1.157,.19,1.157,0,0,rod,false,pi/2)
  base.add(0x11232a,0,0,.091,1.04,.026,1.04,0,0,rod,false,pi/2)
  for(let k=0;k<30;k++){
   const a=tau*k/30
   base.add(cream,.468*Math.sin(a),.468*Math.cos(a),.12,.013,k%5?.038:.068,.027,0,-a)
  }
  base.finish()
  const arc=mesh(stand,new T.RingGeometry(.265,.425,35,1,pi/2-tau*.144,tau*.288),bright,0,0,.13)
  const hand=group(stand,0,0,.16)
  const needle=unit(hand,live,0,.182,0,.037,.427,.02)
  const status=unit(stand,off,0,.72,0,.201,.201,.201,globe)
  const crew=keeper(scene,d*2.42,0,at.z-1.42,[0x614844,0x465569,0x805038,0x435f4a][i])
  const sheet=unit(bay,leaf,-d*1.42,1.56,0,.58,.019,.78)
  return {at,d,rotor,head,arc,hand,status,needle,crew,sheet}
 })
 pos.set(0,0,s.count<4?station(s.count).z+4.4:-18)
 w.yaw=0;w.pitch=-.069
 let ending=0,stamp=3,blend=0,last=.5,finished=false
 const origin=pos.clone();origin.y+=w.eye
 return {tick(f){
  const dt=f.dt,t=f.time
  if(s.count<4){
   w.move(f,(x,z)=>Math.abs(x)<1.17&&z> -24.55&&z<4.96,2.95,4.65)
   const at=station(s.count),dx=at.x-pos.x,dz=at.z-pos.z
   const distance=Math.hypot(dx,dz),near=distance<2.92
   const view=Math.atan2(dx,-dz)+w.yaw
   const arrow=['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(view*4/pi)%8+8)%8]
   const {match,aligned,outcome}=step(dt,near,f.pressed,w.mild||w.reduced)
   if(outcome){
    score.wind(.41,dx>0?.48:-.48,1804)
    if(outcome==='stamp'){
     w.checkpoint(mark(11,s.count));score.tone(65+s.count,1.81);stamp=0
     w.say('＋ 60 min',1.8)
     if(s.count===4){origin.copy(pos);origin.y+=w.eye}
    }else if(outcome==='miss'){w.say(text[4],1.22);score.tone(33,.87)}
    else score.tone(50,.52)
   }
   const window=Array.from({length:13},(_,i)=>i===Math.round(s.phase*12)?'◆':Math.abs(i-6)<2?'▨':'·').join('')
   const prompt=!near?text[0]+' '+arrow+' '+Math.round(distance)+' m':!match?text[1]:aligned?text[3]:text[2]
   w.hud(titles[1]+'   '+s.count+' / 4   '+(s.clock?'15:17':'03:17'),prompt+(near&&match?'   ⁦'+window+'⁩':''),near&&aligned&&match?text[3]:text[1])
   if(last>s.phase)score.wind(.24,0,220)
   last=s.phase
  }
  stamp+=dt
  blend=w.reduced?s.clock:blend+(s.clock-blend)*(1-Math.exp(-dt*5.7))
  const end=s.count===4
  if(end){
   if(!ending&&dt>0){
    if(w.line)w.line('tide.dawn',6.3)
    else w.say(text[5],6.3)
    score.wind(2.4,0,1630);score.tone(62,3)
   }
   w.cinematic=true;ending+=dt
   const u=smooth(ending/6)
   camera.position.copy(origin).lerp(new T.Vector3(0,2.27,-24.12),w.reduced?.6:u)
   camera.lookAt(0,2.8,-39)
   for(const {page,d,i} of windows)page.rotation.y=d*1.48*smooth((ending-.55-i*.35)/3.2)
   w.hud(titles[1],'＋ 240 min')
   if(!finished&&(ending>=8||ending>4.65&&f.skip)){finished=true;w.finishChapter?.();w.done()}
  }
  const warmth=Math.max(blend,smooth(ending/4))
  hemi.color.copy(night).lerp(day,warmth)
  hemi.intensity=2.2+warmth;sun.intensity=.66+warmth*1.83
  eye.position.copy(pos);eye.position.y=2.56
  score.tick(dt,s.count)
  for(const [i,m] of machines.entries()){
   const seen=i<s.count,current=i===s.count,hot=instant(i)===s.clock
   const phase=current?s.phase:(t*.2+i*.41)%1
   const turn=phase*tau
   m.hand.rotation.z=pi-turn
   m.arc.material=seen?live:current?bright:off
   m.status.material=seen?live:current?(hot?bright:live):off
   m.needle.material=current&&hot?live:off
   if(!w.reduced){
    m.rotor.rotation.z+=dt*(hot?2.54:-1.85)
    m.head.position.y=1.94+.224*Math.cos(turn)
    m.sheet.position.x=-m.d*(1.34+.188*Math.sin(turn))
   }
   // The workers wait by their press, turn to collect the freed shift,
   // then walk out of the bay and watch the windows open.
   const free=!seen?0:i===s.count-1?smooth(stamp/2.23):1
   const {person,arms}=m.crew
   person.position.z=m.at.z-1.52-free*2.07
   person.rotation.y=m.d*.96-free*2.73*m.d
   const reach=free<1&&free>0?Math.sin(free*pi):0
   arms[0].rotation.x=.34+reach*1.24
   arms[1].rotation.x=.34+(hot&&!seen?.33*Math.cos(turn):0)
  }
 },pause:score.pause,resume:score.resume,dispose:score.dispose}
}
