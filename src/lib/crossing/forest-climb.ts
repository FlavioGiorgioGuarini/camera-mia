import type {World,Frame} from './api'

// Platform, ladder up/down, instructions, exit, bridge, warning, grab, clear.
type Labels=[string,string,string,string,string,string,string,string,string]
const copy:Record<string,Labels>={
 it:['Cisterna','Sali','Scendi','↑ Sali · ↓ Scendi · Rilascia per fermarti','Lascia la scala','Passerella','La fune si tende. Afferra il parapetto o arretra.','Aggrappati','Ora attraversa.'],
 en:['Silo','Climb','Descend','↑ Climb · ↓ Descend · Release to stop','Step off','Footbridge','The cable is tightening. Grab the rail or back away.','Grab rail','Cross now.'],
 es:['Silo','Subir','Bajar','↑ Sube · ↓ Baja · Suelta para parar','Soltar la escalera','Pasarela','El cable se tensa. Agárrate a la barandilla o retrocede.','Agarrarse','Cruza ahora.'],
 fr:['Silo','Monter','Descendre','↑ Montez · ↓ Descendez · Relâchez pour arrêter','Quitter l’échelle','Passerelle','Le câble se tend. Accrochez-vous à la rambarde ou reculez.','S’agripper','Traversez maintenant.'],
 uk:['Силос','Вгору','Вниз','↑ Вгору · ↓ Вниз · Відпустіть, щоб зупинитися','Зійти з драбини','Місток','Трос натягується. Вхопіться за поруччя або відступіть.','Схопитися','Переходьте.'],
 ru:['Силос','Подняться','Спуститься','↑ Вверх · ↓ Вниз · Отпустите, чтобы остановиться','Сойти с лестницы','Мостик','Трос натягивается. Хватайтесь за перила или отступайте.','Схватиться','Переходите сейчас.'],
 pl:['Silos','Wejdź','Zejdź','↑ W górę · ↓ W dół · Puść, by się zatrzymać','Opuść drabinę','Kładka','Lina się napina. Chwyć poręcz lub się cofnij.','Chwyć poręcz','Teraz przejdź.'],
 'pt-BR':['Silo','Subir','Descer','↑ Subir · ↓ Descer · Solte para parar','Sair da escada','Passarela','O cabo está esticando. Segure o corrimão ou recue.','Segurar','Atravesse agora.'],
 ar:['الصومعة','اصعد','انزل','↑ اصعد · ↓ انزل · اترك الزر للتوقف','اترك السلّم','الجسر','الحبل يشتدّ. تمسّك بالسياج أو تراجع.','تمسّك','اعبر الآن.'],
 he:['ממגורה','עלייה','ירידה','↑ עלייה · ↓ ירידה · שחררו כדי לעצור','עזיבת הסולם','גשר','הכבל נמתח. אחזו במעקה או חזרו לאחור.','אחיזה','עברו עכשיו.'],
 ja:['サイロ','登る','降りる','↑ 登る · ↓ 降りる · 離すと止まる','はしごを離れる','連絡橋','ケーブルが張っている。手すりをつかむか、引き返せ。','つかむ','今だ、渡れ。'],
 ko:['사일로','올라가기','내려가기','↑ 오르기 · ↓ 내려가기 · 손을 떼면 정지','사다리 놓기','연결 다리','케이블이 팽팽해진다. 난간을 잡거나 물러서라.','난간 잡기','지금 건너라.'],
 'zh-Hans':['筒仓','攀爬','下爬','↑ 向上 · ↓ 向下 · 松开即停','离开梯子','栈桥','缆绳绷紧了。抓住栏杆或后退。','抓紧栏杆','趁现在过桥。'],
 sw:['Silo','Panda','Shuka','↑ Panda · ↓ Shuka · Achia ili usimame','Ondoka kwenye ngazi','Daraja','Kamba inakaza. Shika reli au rudi nyuma.','Shika reli','Vuka sasa.']
}

type Side=-1|1
export type ClimbState={
 phase:'ground'|'ladder'|'deck'|'bridge';side:Side
 y:number;velocity:number;step:number;danger:number;roll:number;grip:number
}
const left=18.33,right=21.67,top=15,rail=16.22
const clamp=(x:number,l:number,h:number)=>Math.max(l,Math.min(x,h))
const smooth=(v:number)=>{const a=clamp(v,0,1);return a*a*(3-2*a)}
function end(side:Side,r:number){
 const a=side*.71
 return {x:20+side*4.2+Math.sin(a)*r,z:-35+Math.cos(a)*r}
}
const distance=(p:{x:number;z:number},q:{x:number;z:number})=>Math.hypot(p.x-q.x,p.z-q.z)
const sign=(v:number):Side=>v<20?-1:1
const wrap=(a:number)=>Math.atan2(Math.sin(a),Math.cos(a))

export function climb(w:World,onCross:()=>void){
 const p=w.pos
 const [silo,up,down,how,off,bridge,warning,grab,go]=copy[w.lang??(w.it?'it':'en')]??copy.en
 const state:ClimbState={phase:'ground',side:-1,y:0,velocity:0,step:0,danger:0,roll:0,grip:0}
 let align=0,fromX=0,fromZ=0,fromYaw=0,fromPitch=0,look=false
 let along=0,direction:Side=1,departedLeft=false,awarded=false
 let balance=0,lean=0,shake=0,settle=0,clock=0,latched=false
 let warned=0,hold=0,push=0,from:Side=-1
 const number=(side:Side)=>side<0?'01':'02'
 const name=()=>silo+' '+number(state.side)
 function prompt(){
  const side=sign(p.x)
  return distance(p,end(side,3.08))<1.12?up+' · '+number(side):''
 }
 // The ends stay pinned even during the impact. A damped first bending
 // mode carries the moving weight and a shorter torsional mode rolls the rail.
 function sample(x:number){
  if(x<=left||x>=right)return {y:top,z:-35,roll:0}
  const u=(x-left)/(right-left),k=Math.sin(Math.PI*u)**2
  const soft=w.reduced?.14:w.mild?.47:1
  const gust=.018*Math.sin(clock*1.17+.6*u)*(.72+.28*Math.sin(.53*clock))
  const twist=soft*k*(gust+lean+.046*balance*Math.sin(5.3*clock))
  return {y:top-k*(.048+balance*soft),z:-35+twist,roll:twist*.81}
 }
 function physics(dt:number){
  clock+=dt
  const loading=state.phase==='bridge'?Math.sin(Math.PI*(p.x-left)/(right-left))**2:0
  const foot=Math.sin(state.step*Math.PI)
  const weight=loading*(.122+.019*Math.abs(state.velocity)*foot+.19*state.danger)
  const tilt=loading*(.028*foot+.095*state.danger*Math.sin(14*clock))
  // Substep springs on slower phones so the rails cannot blow up after a pause.
  const steps=Math.max(1,Math.ceil(dt*120)),h=dt/steps
  for(let i=0;i<steps;i++){
   shake+=((weight-balance)*205-shake*7.7)*h;balance+=shake*h
   settle+=((tilt-lean)*183-settle*6.2)*h;lean+=settle*h
  }
 }
 function bind(side:Side,way:Side){
  state.phase='ladder';state.side=side;direction=way
  state.velocity=0;state.step=0
  along=way===1?0:rail
  align=0;fromX=p.x;fromZ=p.z;fromYaw=w.yaw;fromPitch=w.pitch;look=false
  if(way===1)departedLeft=false
 }
 function ladder(f:Frame){
  const dt=f.dt,side=state.side
  const input=clamp(f.forward,-1,1)
  if(Math.abs(input)>.12)direction=input>0?1:-1
  const control=Math.abs(input)>.12?input:f.use?direction:0
  const a=align
  align=Math.min(1,align+dt/(w.reduced?.16:.36))
  if(f.looking)look=true
  if(a<1&&!look){
   const b=smooth(align)
   w.yaw=fromYaw+b*wrap(side*.71-fromYaw)
   w.pitch=fromPitch+b*((direction>0?.34:-.38)-fromPitch)
  }
  const old=along
  if(a===1)along=clamp(along+dt*control*(f.run?3.05:2.26),0,rail)
  state.velocity=dt?(along-old)/dt:0
  const rim=smooth((along-top)/(rail-top))
  const point=end(side,3.08-.15*smooth((along-14.16)/.84)-1.09*rim)
  p.x=fromX+(point.x-fromX)*smooth(align)
  p.z=fromZ+(point.z-fromZ)*smooth(align)
  p.y=state.y=Math.min(top,along)+.055*Math.sin(Math.PI*rim)
  state.step=(Math.min(top,along)-.34)/.41
  if(a===1&&along===0&&control<0){
   state.phase='ground';state.velocity=0;state.step=0
   return
  }
  if(a===1&&along===rail&&control>0){
   state.phase='deck';state.velocity=0;state.step=0
   departedLeft=side===-1
   return
  }
  w.hud(name()+'   '+Math.round(state.y)+' / 15 m',how,along===0&&direction<0?off:direction===1?up:down)
 }
 function surface(x:number,z:number){
  const onPlatform=(x-(20+4.2*sign(x)))**2+z*z<=2.26**2
  return onPlatform||x>=15.8&&x<=24.2&&Math.abs(z)<=.288
 }
 function clearSpan(){
  latched=false;warned=hold=push=0
  state.grip=state.danger=0
 }
 function deck(f:Frame){
  const dt=f.dt,side=state.side
  const exit=state.phase==='deck'&&distance(p,end(side,1.84))<.96
  if(exit&&f.pressed){bind(side,-1);ladder(f);return}
  const strength=Math.max(1,Math.hypot(f.forward,f.right))
  const pace=dt*(f.run?3.3:2.17)*clamp(w.speed,.5,1.4)/strength
  const c=Math.cos(w.yaw),s=Math.sin(w.yaw)
  const x=p.x,z=p.z-sample(x).z
  let dx=(c*f.right-s*f.forward)*pace,dz=(-s*f.right-c*f.forward)*pace
  if(state.phase==='bridge'&&!latched&&push<=0&&(from*(x-20)<.78||f.pressed&&from*(x-20)<1.36)){
   warned+=dt
   const timeout=w.mild||w.reduced||w.touch?2.45:1.75
   state.danger=smooth(warned/timeout)
   if(f.use||f.pressed)hold+=dt
   else hold=Math.max(0,hold-1.6*dt)
   state.grip=clamp(hold/.37,0,1)
   if(state.grip===1||f.pressed){
    latched=true;state.grip=1;state.danger=Math.max(.71,state.danger)
   }else if(warned>=timeout){
    w.hurt(w.mild?88:320);push=.68
   }else if(from*(x+dx-20)<0)dx=20-x
  }
  if(push>0){
   const step=Math.min(dt,push)
   dx=from*step*3.1;dz=0
   push-=step
   if(!push)clearSpan()
  }
  if(latched)state.danger=Math.max(0,state.danger-1.7*dt)
  if(surface(x+dx,z+dz)){p.x=x+dx;dz+=z}
  else if(surface(x+dx,z)){p.x=x+dx;dz=z}
  else if(surface(x,z+dz))dz+=z
  else dz=z
  const length=Math.hypot(p.x-x,dz-z)
  state.step+=length/.61
  state.velocity=dt?length/dt:0
  if(p.x>left&&p.x<right){
   if(state.phase==='deck'){from=side;state.phase='bridge';clearSpan()}
   if(from*(p.x-20)>.93&&!latched&&push<=0)clearSpan()
  }else{
   if(state.phase==='bridge'){
    const across=sign(p.x)
    if(from===-1&&across===1&&latched&&departedLeft)arrived=true
    state.side=across;state.phase='deck';clearSpan()
   }
   if(arrived&&p.x>=22&&w.hp>0&&!awarded){
    awarded=true;onCross()
   }
  }
  physics(dt)
  const support=sample(p.x)
  p.z=support.z+dz
  p.y=state.y=support.y-Math.sin(support.roll)*dz
  state.roll=support.roll
  if(state.phase==='bridge'){
   const near=from*(p.x-20)<1.36
   w.hud(bridge+'   '+number(from)+' → '+number(from===1?-1:1),latched?go:near?warning:'',!latched&&near?grab:'')
  }else w.hud(name(),bridge+' · '+number(state.side===1?-1:1),exit?down:'')
 }
 let arrived=false
 function tick(f:Frame){
  if(state.phase==='ground'){
   if(!f.pressed||!prompt()||w.hp<=0)return false
   arrived=false;bind(sign(p.x),1)
  }
  if(state.phase==='ladder')ladder(f)
  else deck(f)
  return true
 }
 return {state,sample,tick,prompt}
}
