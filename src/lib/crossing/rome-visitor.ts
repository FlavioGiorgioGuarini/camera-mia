import * as T from 'three'
import {foundry,mount} from './rome-horde'
import {ease} from './rome-basket'
import {prng} from './rome-art'
import type {World} from './api'

// A figure assembled from the copper strands in the street. Everything behind
// the panes uses shop coordinates. Only the wet prints slide with the glass.
export function* visitor(w:World,shop:T.Group,panes:T.Group[]){
 const cast=foundry(w.high),random=prng(317)
 const bone=0xb49883,skin=0x9c4644,coal=0x140b13,vein=0x490f19,raw=0x951729
 const figure=mount(shop,.319,1.803,-6.29),face=mount(figure),m=cast(face)
 figure.visible=false
 m.body(coal,0,.052,-.026,.196,.254,.177)
 m.body(vein,-.017,.053,.025,.184,.236,.153)
 // Two unequal eye sockets. A single articulated eye looks down at the till.
 for(const side of [-1,1]){
  const x=side*.085,y=.053+side*.012
  m.body(coal,x,y,.169,.078,.073,.043,-side*.22)
  m.cable(bone,[[side*.166,y-.067,.091],[side*.151,y-.039,.185],[side*.067,y-.078,.197],[side*.037,y-.119,.18]],.019,.008)
  m.cable(skin,[[0,y+.021,.16],[x*.75,y+.073,.206],[x*1.52,y+.094,.166],[side*.164,y+.064,.082]],.034,.018)
  for(let i=0;i<6;i++){
   const h=i*.012
   m.cable(i%2?raw:skin,[[x*1.58,y-.06,.172],[side*(.138-h*.52),-.082,.154+h*.52],[side*(.104-h),-.168-random()*.057,.13]],.009,.002)
  }
  for(let i=0;i<10;i++){
   const d=i*.019
   m.cable([skin,bone,vein,coal][i%4],[[side*d,.12+.024*random(),.196-d*.33],[side*d,(.202+.073*random())-d*.24,.123],[side*(d+.048),(.23+.19*random()),-.19],[side*(.25+random()*.15),.19-d*4,-.54]],.008,.015)
  }
  yield
 }
 for(let n=0;n<15;n++){
  const side=n%2?1:-1,d=.129+.005*n
  m.cable(n%3?coal:vein,[[side*.034,.212,.098],[side*d,.129,.124],[side*(d+.012),-.081,.13],[side*(d+.06),-.47-random()*.26,-.013]],.009,.002)
 }
 m.body(vein,-.004,.003,.189,.033,.077,.034,.18)
 for(const x of [-.018,.016])m.body(coal,x,-.044,.217,.007,.018,.006)
 m.body(coal,.006,-.104,.129,.117,.127,.072)
 for(let i=-5;i<=5;i++){
  const x=i*.016
  m.cable(bone,[[x,-.061+x*x*2,.193],[x*.96,-.095+.019*random(),.215]],.009,.003)
 }
 // A dark braid has been pulled tight over the second socket.
 for(let i=0;i<9;i++){
  const h=i/9
  m.cable(i%3?coal:raw,[[.031,.057+h*.059,.191],[.09,.016+h*.115,.217],[.17,.029+.065*h,.144]],.006,.003)
 }
 m.finish()
 yield
 const eye=mount(face,-.085,.042,.183),iris=cast(eye)
 iris.body(0xdac6a7,0,0,0,.047,.045,.047)
 iris.body(0x94421c,0,0,.044,.023,.023,.006)
 iris.body(0x0d070a,0,0,.046,.019,.02,.007,0,true)
 iris.body(0xd6fffb,.007,.008,.056,.005,.005,.002,0,true)
 iris.finish()
 const jaw=mount(face,0,-.071,.153),teeth=cast(jaw)
 teeth.cable(vein,[[-.128,.028,-.045],[-.086,-.073,.04],[0,-.097,.064],[.097,-.078,.028],[.122,.027,-.058]],.024,.018)
 for(let i=-6;i<=6;i++){
  const x=i*.014
  teeth.cable(bone,[[x,-.089+x*x*2,.057-3*x*x],[x*.94,-.042+random()*.015,.05-2*x*x]],.008,.002)
 }
 teeth.finish()
 yield
 const trunk=cast(figure)
 trunk.body(0x0e0a13,0,-.616,-.35,.336,.53,.221)
 for(let j=0;j<20;j++){
  const d=(j-9.5)*.032
  trunk.cable(j%3?coal:vein,[[d*.39,.024,-.085],[d*.63,-.223,-.123],[d*1.2,-.402,-.19],[d,-1,-.38]],.021,.009)
 }
 trunk.finish()
 yield
 const hands:{palm:T.Group,smear:T.Group,y:number,side:number}[]=[]
 for(const side of [-1,1]){
  const x=side<0?-.186:.741,y=side<0?1.79:1.69
  const palm=mount(shop,x,y,-6.01),f=cast(palm)
  palm.visible=false
  const smear=mount(panes[side<0?0:1],x,y,-.009)
  smear.visible=false
  f.body(skin,0,0,0,.091,.119,.039,.18*side)
  for(let j=0;j<12;j++){
   const k=(j-5.5)*.011
   f.cable(j%3?vein:raw,[[k*.4,-.115,.009],[k,-.046,.036],[k*.98,.032,.038],[k*.67,.073,.02]],.006,.003)
  }
  for(let i=0;i<5;i++){
   const dx=side*(i-2)*.037,u=side*(i-2)*.073,h=[.087,.235,.29,.263,.198][i]
   f.cable(i%2?skin:bone,[[dx*.5,-.076,0],[dx,.067,0],[u,h*.78,-.017],[u+.017*side,h,.018]],.021,.011)
   f.body(raw,u+.017*side,h,.02,.014,.026,.018)
   const tip=u+.017*side
   const stain=cast(mount(smear,tip,h,0))
   stain.cable(0x5c1421,[[0,0,0],[.004,-.076,0],[-.007,-.151,0],[0,-.19-random()*.035,0]],.005,.012)
   stain.finish()
   f.cable(i%2?coal:vein,[[dx*.68,-.031,0],[dx,-.175,-.082],[dx-side*.13,-.427,-.272],[dx-side*.391,-.44,-.64]],.012,.03)
  }
  f.finish()
  hands.push({palm,smear,y,side})
  yield
 }
 return function reveal(t:number){
  const show=t>0&&t<2.1&&!w.mild&&!w.reduced
  figure.visible=show
  for(const {palm,smear,side,y} of hands){
   const q=t-(side<0?.26:.62)
   palm.visible=show&&q>-.17
   smear.visible=t<2.93&&q>=.12&&!w.mild&&!w.reduced
   if(!palm.visible&&!smear.visible)continue
   const grab=ease(q,-.17,0),drag=ease(q,.12,1.36),pull=ease(t,1.7+.047*side,2.1)
   palm.position.y=y+.2*(1-grab)-.196*drag-.52*pull
   palm.position.z=-6.009-.86*(1-grab)-1.81*pull
   palm.rotation.x=-.74*(1-grab)+.58*pull
   for(const trail of smear.children)trail.scale.y=Math.max(.001,drag)
  }
  if(!show)return
  const arrive=ease(t,.21,.9),fall=ease(t,1.69,2.1),look=ease(t,1,1.16)
  figure.position.set(.303+.081*(1-arrive),2.041+.22*(1-arrive)-.071*look-1.42*fall,-6.254-1.94*(1-arrive)-1.45*fall)
  face.rotation.set(.16-.142*look,-.082,.33-.56*look+.016*Math.sin(t*23))
  eye.rotation.set(.59-.58*look,.33-.27*look,0)
  jaw.rotation.x=-.81*ease(t,1.08,1.62)
  jaw.position.y=-.065-.071*ease(t,1.08,1.59)
 }
}
