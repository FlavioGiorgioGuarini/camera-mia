import * as T from 'three'
import {canBoard,enteredAt,sill} from './rome-landing'
import type {World,Frame} from './api'
import type {garageArt} from './rome-garage-art'

const instructions:Record<string,string>={
 it:'Entra in ascensore',en:'Step into the lift',es:'Entra en el ascensor',fr:'Entre dans l’ascenseur',
 'pt-BR':'Entre no elevador',pl:'Wejdź do windy',uk:'Зайди в ліфт',ru:'Войди в лифт',
 ja:'エレベーターに乗る','zh-Hans':'走进电梯',ko:'엘리베이터에 타세요',ar:'ادخل المصعد',he:'היכנס למעלית',sw:'Ingia kwenye lifti'
}
const {smoothstep,lerp}=T.MathUtils
const arrows=['↑','↖','←','↙','↓','↘','→','↗']

export function boarding(w:World,shop:T.Object3D,art:ReturnType<typeof garageArt>,back:string){
 const {pos,camera,ui}=w
 const origin=pos.clone(),yaw=w.yaw,pitch=w.pitch
 const initial=camera.position.clone(),q=camera.quaternion.clone()
 const destination=new T.Vector3(),goal=new T.Quaternion()
 const label=instructions[w.lang??'']??instructions.en
 const bearing=()=>Math.atan2(pos.x,pos.z-sill)
 let age=0,mode:'reveal'|'walk'|'close'='reveal'
 function marker(v:string){if(ui)ui.dataset.rmBoarding=v}
 marker('waiting')
 function invite(){
  w.cinematic=false;w.actions=undefined
  if(ui)delete ui.dataset.rmGarage
  mode='walk';marker('open');w.sound('chime')
 }
 function board(){
  mode='close';marker('closing');age=0
  w.cinematic=true
  initial.copy(pos);initial.y+=w.eye
  q.setFromEuler(new T.Euler(w.pitch,w.yaw,0,'YXZ'))
  // The hero takes the last step and turns toward the closing shop doors.
  destination.set(.29,1.59,sill+1.87)
  camera.position.copy(destination);camera.lookAt(1.6,1.96,sill)
  goal.copy(camera.quaternion)
  w.hud('')
 }
 function tick(f:Frame){
  if(!art.cabin())return false
  const dt=f.mediaDt??f.dt
  const first=age===0
  age+=dt
  if(mode==='reveal'){
   const t=w.reduced||f.skip?3:age
   if(first){
    w.yaw=bearing();w.pitch=-.079
    destination.copy(pos);destination.y+=w.eye
    goal.setFromEuler(new T.Euler(w.pitch,w.yaw,0,'YXZ'))
    w.sound('rush',-.34)
   }
   const pan=smoothstep(t,0,1.11)
   camera.position.lerpVectors(initial,destination,pan)
   camera.quaternion.slerpQuaternions(q,goal,pan)
   art.dock(shop,smoothstep(t,.53,1.64),T.MathUtils.clamp((t-1.42)/1.13,0,1))
   if(t<2.55)return false
   invite()
   // Never carry a movement key through a skip on the same frame.
   return false
  }
  if(mode==='walk'){
   w.move(f,canBoard,2.7,4.1)
   const d=Math.hypot(pos.x,pos.z-sill)
   const delta=bearing()-w.yaw
   const arrow=arrows[(8+Math.round(Math.atan2(Math.sin(delta),Math.cos(delta))*4/Math.PI))%8]
   const near=Math.abs(pos.x)<.65&&pos.z>=sill-.53
   w.hud(label,arrow+'   '+d.toFixed(1)+' m   ·   B / 02',near?'↓  GARAGE':back)
   if(pos.z>=enteredAt||near&&f.pressed)board()
   else if(f.pressed)return 'cancel'
   else return false
  }
  const t=w.reduced||f.skip?2.36:age
  const stride=smoothstep(t,0,1.12)
  camera.position.lerpVectors(initial,destination,stride)
  camera.position.y+=w.reduced?0:Math.sin(stride*Math.PI*4)*.021
  camera.quaternion.slerpQuaternions(q,goal,smoothstep(t,.39,1.45))
  const shut=T.MathUtils.clamp((t-1.14)/1.13,0,1)
  art.dock(shop,1,lerp(1,0,shut))
  if(t<2.34)return false
  w.sound('click')
  return true
 }
 function restore(){
  if(ui)delete ui.dataset.rmBoarding
  pos.copy(origin);w.yaw=yaw;w.pitch=pitch
 }
 return {tick,restore}
}
