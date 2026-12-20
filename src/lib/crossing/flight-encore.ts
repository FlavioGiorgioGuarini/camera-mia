import * as T from 'three'
import {attach,block,lamp,piece,TAU} from './flight-world'
import type {World} from './api'

// Arrows are absolute stick positions. Each group is one attack, with a
// separate collision for each pulse. The player can see the next direction
// before the current pulse passes the wing.
const routes=[
 ['↘','↖','←','↙','↗','→'],
 ['↖↘','↗↙','↘↖','↙↗','↖↘'],
 ['↗↖↙','↘↗↖','↙↘↗','↖↙↘','↗↘↙']
]
const titles:Record<string,string[]>={
 it:['Vento di fuoco','Specchio di ghiaccio','Collasso gravitazionale'],
 en:['Firestorm','Ice mirror','Gravitational collapse'],
 fr:['Vent de feu','Miroir de glace','Effondrement gravitationnel'],
 es:['Viento de fuego','Espejo de hielo','Colapso gravitatorio'],
 de:['Feuersturm','Eisspiegel','Gravitationskollaps'],
 ja:['灼熱の風','氷の鏡','重力崩壊'],
 uk:['Вогняний вітер','Крижане дзеркало','Гравітаційний колапс'],
 ru:['Огненный ветер','Ледяное зеркало','Гравитационный коллапс'],
 pl:['Ognisty wiatr','Lodowe lustro','Zapaść grawitacyjna'],
 'pt-BR':['Vento de fogo','Espelho de gelo','Colapso gravitacional'],
 ar:['رياح نارية','مرآة الجليد','الانهيار الجاذبي'],
 he:['רוח אש','מראת קרח','קריסה כבידתית'],
 'zh-Hans':['火焰风暴','冰镜','引力坍缩'],
 ko:['불바람','얼음 거울','중력 붕괴'],
 sw:['Upepo wa moto','Kioo cha barafu','Kuporomoka kwa nguvu ya uvutano']
}

export function course(w:World,id:number){
 const attacks=routes[id]
 const path=attacks.join('')
 const name=(titles[w.lang??'']??(w.it?titles.it:titles.en))[id]
 // Higher cycles accelerate the approach, never beyond the steering time
 // required to reverse both axes on a 20 Hz touch screen.
 const pressure=Math.min(1,Math.max(0,((w.cycle??1)-1)/6))
 const span=[2.64,1.81,1.55][id]*(1-pressure*.17)
 return {path,name,group:attacks[0].length,span}
}

const colors=[0xff783b,0x88e9ff,0xd990ff]
const {sin,cos}=Math
const {smoothstep}=T.MathUtils
// Three silhouettes assembled on the existing flight rig. The luminous
// fragments and incoming wave use one instanced draw each. No shadow pass.
export function storm(w:Pick<World,'high'|'reduced'>,world:T.Group,boss:T.Group){
 const count=w.high?42:24
 const crown=block(boss,0,.49,0)
 const wake=block(world)
 crown.name='Flight · crown'
 wake.name='Flight · shock front'
 const core=new T.OctahedronGeometry(1,0)
 const fire=new T.MeshStandardMaterial({color:0xffffff,emissive:0xffffff,metalness:.49,roughness:.27})
 const light=lamp(colors[0])
 const shards=attach(crown,new T.InstancedMesh(core,fire,count))
 const sparks=attach(wake,new T.InstancedMesh(core,light,count))
 shards.frustumCulled=sparks.frustumCulled=false
 const belt=new T.TorusGeometry(.426,.009,5,w.high?72:40)
 const rings=[piece(crown,belt,light),piece(crown,belt,light)]
 const reflection=block(wake)
 const red=lamp(0xff3f46)
 const seam=new T.BoxGeometry(.061,2.1,.059)
 piece(reflection,new T.TorusGeometry(1,.031,5,36),red)
 for(const dir of [-1,1])piece(reflection,seam,red).rotation.z=dir*.81
 const marker=new T.Object3D()
 let active=-1
 function set(id:number){
  active=id
  crown.visible=wake.visible=false
  if(id<0)return
  fire.color.setHex(colors[id]);fire.emissive.setHex(colors[id]);light.color.setHex(colors[id])
  reflection.visible=id===1
  rings[0].visible=id!==0
  rings[1].visible=id===2
 }
 function shape(time:number,growth:number,charge:number){
  if(active<0)return
  const clock=w.reduced?0:time
  crown.visible=growth>.002
  crown.scale.setScalar(Math.max(.001,growth))
  fire.emissiveIntensity=w.reduced?.56:.41+charge*.51
  const mirror=active===1,voidForm=active===2
  for(let n=0;n<rings.length;n++){
   const side=n===0?1:-1
   rings[n].rotation.set(side*(mirror?.67:1.04),.19*sin(clock*.63),side*.59)
  }
  for(let i=0;i<count;i++){
   const p=i/count,angle=p*TAU
   if(mirror){
    // Two rows of ice blades angle out from the shoulders.
    const side=i%2?1:-1,h=Math.floor(i/2)/(count/2-1)
    marker.position.set(side*(.127+.361*h),.088+.22*h+.051*sin(h*9),.012*cos(i*3))
    marker.rotation.set(-.22,0,-side*(.35+.73*h))
    marker.scale.set(.032,.118+.11*h+.03*sin(i*1.7),.027)
   }else if(voidForm){
    const t=angle+clock*(i%2?.46:-.7)
    const r=.42+.032*sin(3*angle+clock)
    marker.position.set(r*cos(t),r*sin(t)*.46,.24*sin(t)*(i%2?1:-1))
    marker.rotation.set(.16,.42,t)
    marker.scale.set(.021,.071,.013)
   }else{
    const h=.097+.061*cos(angle*8+clock*2)
    marker.position.set(.352*cos(angle),.28+.132*sin(angle),.29*sin(angle))
    marker.rotation.set(.21,0,-.8*cos(angle))
    marker.scale.set(.043,h+.034*charge,.032)
   }
   marker.updateMatrix();shards.setMatrixAt(i,marker.matrix)
  }
  shards.instanceMatrix.needsUpdate=true
 }
 function attack(time:number,u:number,x:number,y:number,z:number,rx:number,ry:number,altitude:number){
  wake.visible=true
  wake.position.set(x,y,z)
  wake.scale.set(rx,ry,1)
  reflection.position.set(-2*x/rx,2*(altitude-y)/ry,0)
  const clock=w.reduced?0:time,fall=1-smoothstep(u,.78,1)
  for(let i=0;i<count;i++){
   const t=i/count*TAU+(active===2?clock*.92:0)
   const r=1.09+(active===0?.39:active===1?.24:1.35*fall)+.067*sin(5*t+clock)
   marker.position.set(r*cos(t),r*sin(t),-1.6-.81*cos(t*3))
   marker.rotation.set(0,0,t+(active===2?.8:0))
   marker.scale.set(active===0?.36:.119,.027,active===0?2.54:.95)
   marker.updateMatrix();sparks.setMatrixAt(i,marker.matrix)
  }
  sparks.instanceMatrix.needsUpdate=true
 }
 set(-1)
 return {set,shape,attack}
}
