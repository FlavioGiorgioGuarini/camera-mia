import * as T from 'three'
import type {World} from './api'

const {sin,cos,PI}=Math
const tau=2*PI
// Highlight, midtone and night colour for each successive return.
const grades=[
 [0xffe6ae,0xce7541,0x391c26],[0xa3fff4,0x2dabae,0x082535],
 [0xffabbb,0xcd3053,0x380d23],[0xe6d7ff,0x9473ed,0x261645],
 [0xffef9c,0xa59948,0x292414],[0xbddaff,0x577dda,0x162043],
 [0xffc089,0xdc3922,0x340b1e],[0xf7fbff,0x9be1ec,0x0d1526]
]

/** A small, depth-tested apparition in each world. No scene lighting,
 * postprocessing, input or shared materials are changed by these tableaux. */
export function cycleWorld(w:World,chapter:number,cycle:number){
 const n=Math.max(1,Math.min(8,Math.floor(cycle))),[light,tint,dark]=grades[n-1]
 const root=new T.Group()
 root.name='DOMAIN · '+chapter+' / '+n
 root.visible=false
 w.scene.add(root)
 const high=w.high,still=w.reduced
 const flat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false,toneMapped:false})
 const stone=new T.IcosahedronGeometry(1,0),globe=new T.SphereGeometry(1,high?18:12,high?12:7)
 const cube=new T.BoxGeometry(),spike=new T.ConeGeometry(1,1,high?7:5)
 const local=new T.Object3D(),p=new T.Vector3(),normal=new T.Vector3(),colour=new T.Color()
 const geometry:T.BufferGeometry[]=[]
 const key=new T.Vector3(-.57,.412,.693).normalize()
 let seed=127+chapter*151+n*294
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 function panel(){
  const rgb:number[]=[],xyz:number[]=[],index:number[]=[]
  function part(g:T.BufferGeometry,c:number,x:number,y:number,z:number,a:number,b:number,d:number,rz=0,rx=0){
   const start=xyz.length/3,attr=g.attributes
   local.position.set(x,y,z)
   local.rotation.set(rx,0,rz)
   local.scale.set(a,b,d)
   local.updateMatrix()
   colour.setHex(c)
   for(let i=0;i<attr.position.count;i++){
    p.fromBufferAttribute(attr.position,i).applyMatrix4(local.matrix)
    normal.fromBufferAttribute(attr.normal,i).applyQuaternion(local.quaternion)
    const v=c===light?1:.315+.724*Math.max(0,normal.dot(key))
    xyz.push(p.x,p.y,p.z)
    rgb.push(colour.r*v,colour.g*v,colour.b*v)
   }
   if(g.index)for(let i=0;i<g.index.count;i++)index.push(start+g.index.getX(i))
   else for(let i=0;i<attr.position.count;i++)index.push(start+i)
  }
  function bar(c:number,x:number,y:number,z:number,a:number,b:number,d:number,r=0){
   part(cube,c,x,y,z,a,b,d,r)
  }
  function ring(c:number,r:number,width:number,tilt=0,span=tau,begin=0,offsetX=0,offsetY=0,z=0){
   const count=Math.ceil((high?52:32)*span/tau)
   for(let i=0;i<count;i++){
    const a=begin+(i+.5)*span/count
    part(cube,c,offsetX+r*cos(a),offsetY+r*sin(a)*cos(tilt),z+r*sin(a)*sin(tilt),width,1.017*span*r/count,width,a,tilt)
   }
  }
  function finish(){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   g.setIndex(index)
   geometry.push(g)
   return g
  }
  return {part,bar,ring,finish}
 }
 const body=panel(),drift=panel()
 const {part,bar,ring}=body
 const black=0x070916
 switch(chapter){
  case 0:{
   // A siphonophore cathedral lifts its lanterns clear of the water.
   part(globe,dark,0,.278,0,.957,.533,.59)
   part(globe,tint,0,.244,.082,.862,.459,.591)
   for(let i=-4;i<=4;i++){
    const x=i*.187,z=.647-.487*x*x
    part(stone,light,x,.143,z,.057,.091,.058)
    for(let k=0;k<8;k++){
     const a=i*.633+k*.52
     const f=x+.135*sin(a)
     drift.bar(k%3?tint:light,f,.084-.149*k+.094*cos(i),z,.023,.174,.022,.47*cos(a))
    }
   }
   ring(light,.847,.015,1.417)
   break
  }
  case 1:{
   // Offset photosphere leaves a crescent of fire around a black moon.
   part(globe,tint,0,0,0,.928,.928,.463)
   part(globe,black,.113,.067,.256,.894,.894,.545)
   ring(light,.961,.024)
   ring(tint,1.092,.014)
   for(let i=0;i<19+n;i++){
    const a=tau*i/(19+n),r=1.177+random()*.104
    drift.part(spike,i%3?tint:light,r*cos(a),r*sin(a),0,.053,.141+random()*.369,.037,a-PI*.5)
   }
   break
  }
  case 2:{
   // Seven fractured arches and an upturned laurel over Rome.
   for(let i=-3;i<=3;i++){
    const x=i*.472,y=.245*cos(.962*i)
    ring(i%2?tint:dark,.209,.049,0,PI,0,x,y)
    for(const s of [-1,1]){
     bar(tint,x+s*.204,y-.239,0,.053,.488,.123)
     bar(light,x+s*.204,y,0,.067,.029,.153)
    }
    bar(dark,x,y+.287,0,.485,.127,.211)
    bar(light,x,y+.352,0,.456,.013,.222)
    drift.part(stone,tint,x,y-.639,.041,.067,.176,.051,i*.147)
   }
   for(const s of [-1,1])for(let i=0;i<9;i++){
    drift.part(stone,i%3?tint:light,s*(.314+i*.138),.769+.028*i*i*.334,0,.186,.043,.039,s*(.401+i*.034))
   }
   break
  }
  case 3:{
   // The eyelids are made of articulated lengths of film.
   part(globe,0xe6d3ad,0,0,0,.928,.459,.316)
   for(const s of [-1,1])for(let i=-8;i<=8;i++){
    const x=i*.122,y=s*.468*(1-x*x)
    bar(dark,x,y,.177,.181,.113,.122,-s*.816*x)
    bar(light,x,y,.254,.045,.032,.011,-s*.816*x)
    if(i%2===0)part(spike,tint,x,y*1.16+.123*s,.112,.046,.319,.047,-x*s+(s<0?PI:0))
   }
   drift.part(globe,tint,0,0,.316,.311,.336,.081)
   drift.part(globe,black,0,0,.391,.094,.301,.037)
   drift.part(stone,light,-.073,.093,.436,.036,.047,.01)
   break
  }
  case 4:{
   part(globe,dark,0,0,0,.831,.831,.831)
   ring(light,.841,.021)
   for(let i=0;i<6;i++)ring(i%3?tint:light,1.018+.099*i,.019,1.263,PI*(1.17+.115*i),.513*i)
   for(let i=0;i<43;i++){
    const a=random()*tau,r=.831+.091*random()
    drift.part(stone,i%3?tint:light,r*cos(a),r*sin(a),.067*random(),.031,.126*random(),.061,a)
   }
   break
  }
  case 5:{
   // Nested octahedral cage, with three independent planes of rotation.
   for(const a of [0,1.104,-1.104])ring(tint,1.029,.026,a)
   part(stone,light,0,0,0,.243,.243,.243)
   for(let k=0;k<8;k++){
    const a=k*PI*.25
    drift.part(spike,k%2?dark:tint,.73*cos(a),.73*sin(a),.143*sin(a*2),.147,.673,.136,a+PI*.5)
    drift.part(stone,light,1.094*cos(a),1.094*sin(a),0,.071,.071,.071)
   }
   break
  }
  case 6:{
   // Inverted temple and procession of floating obelisks.
   for(let k=0;k<8;k++){
    bar(k%2?tint:dark,0,.122-k*.094,0,1.84-k*.209,.091,1.231-.126*k)
    bar(light,0,.116-k*.094,.629-.063*k,1.769-k*.209,.011,.021)
   }
   for(let i=-3;i<=3;i++){
    bar(dark,i*.231,.468,0,.116,.681,.681)
    bar(tint,i*.231,.488,.362,.084,.619,.076)
    drift.part(spike,light,i*.231,.863+.158*cos(i),.247,.039,.266,.042)
   }
   part(spike,tint,0,-.799,0,.148,.608,.157,PI)
   break
  }
  case 7:{
   // A celestial vertebral column coils around a vanishing point.
   const count=high?28:18
   for(let k=0;k<count;k++){
    const a=k/count*PI*1.826,r=.373+.754*k/count,x=cos(a)*r,y=sin(a)*r
    part(stone,tint,x,y,-k*.016,.113,.123,.119,a)
    part(spike,light,x*1.188,y*1.188,-k*.016,.034,.366,.036,a-.5*PI)
    part(spike,dark,x*.813,y*.813,-k*.016,.043,.379,.062,a+.5*PI)
   }
   drift.part(globe,black,0,0,0,.286,.286,.286)
   drift.ring(light,.297,.023)
   break
  }
  case 8:{
   // A second Adriatic skyline hangs from its own promenade.
   bar(tint,0,.578,0,3.718,.068,.594)
   bar(light,0,.623,.27,3.717,.024,.056)
   for(let k=-8;k<=8;k++){
    const x=k*.211,h=.223+.711*random(),z=.06*sin(k)
    bar(k%3?dark:tint,x,.54-h*.5,z,.197,h,.261)
    for(let row=0;row<Math.floor(h/.104);row++)for(const s of [-1,1]){
     if(random()>.372)bar(light,x+s*.048,.48-row*.103,z+.137,.038,.058,.018)
    }
    if(k%4===0){
     part(globe,tint,x,.535-h,z,.104,.125,.129)
     part(spike,light,x,.389-h,z,.018,.116,.018,PI)
    }
    drift.part(stone,tint,x,.306-h,z,.035,.086,.036)
   }
   break
  }
  default:{
   // Suspended comedy and tragedy masks share one broken crown.
   for(const s of [-1,1]){
    const x=s*.431
    part(globe,s<0?0xe5d6b7:tint,x,.019,0,.419,.618,.221,s*.169)
    for(const u of [-1,1]){
     part(globe,black,x+u*.161,.106,.207,.114,.058,.028,s*u*.336)
     drift.part(stone,light,x+u*.161,.119,.242,.029,.049,.022)
    }
    for(let i=-4;i<=4;i++)bar(black,x+i*.044,-.235-s*.006*i*i,.209,.045,.042,.034,-s*i*.241)
    for(let i=-2;i<=2;i++)part(spike,i%2?tint:light,x+i*.137,.681-.036*i*i,0,.073,.316,.061,-.218*i)
   }
   break
  }
 }
 // Each NG+ has a different orbital structure, independent of the subject.
 const orbit=panel()
 switch(n){
  case 1:
   for(const s of [-1,1])orbit.part(stone,light,s*1.247,0,0,.052,.137,.05)
   break
  case 2:
   orbit.ring(light,1.291,.021,1.057)
   break
  case 3:
   for(let i=0;i<3;i++){
    const a=tau*i/3,x=cos(a)*1.367,y=sin(a)*1.367
    orbit.part(globe,tint,x,y,0,.17,.17,.17)
    orbit.ring(light,.18,.016,0,PI*1.21,.116+i, x,y)
   }
   break
  case 4:
   for(let i=0;i<4;i++){
    const a=PI*.5*i+.317
    orbit.ring(light,1.301,.031,0,.878,a)
    orbit.bar(tint,1.307*cos(a),1.307*sin(a),0,.468,.108,.107,a)
   }
   break
  case 5:
   for(let i=0;i<28;i++){
    const a=tau*random(),r=1.214+random()*.586
    orbit.part(stone,i%4?tint:light,r*cos(a),r*sin(a),random()-.5,.021,.163,.027,a)
   }
   break
  case 6:
   orbit.ring(light,1.328,.018,-1.152)
   orbit.ring(tint,1.311,.038,1.152)
   orbit.ring(light,1.428,.015,.071)
   break
  case 7:
   for(let i=0;i<17;i++){
    const a=tau*i/17
    orbit.part(spike,i%2?tint:light,1.41*cos(a),1.41*sin(a),0,.081,.639,.069,a+PI*.5)
   }
   break
  case 8:
   orbit.ring(light,1.593,.018)
   orbit.ring(tint,1.466,.044)
   for(let k=0;k<32;k++){
    const a=tau*k/32
    orbit.bar(k%4?tint:light,1.507*cos(a),1.507*sin(a),0,k%4?.132:.459,.043,.039,a)
   }
 }
 const shapes=[body.finish(),drift.finish(),orbit.finish()]
 for(const g of [cube,globe,stone,spike])g.dispose()
 // Sky subjects stay at a fixed compass bearing. Nearby subjects have
 // modest parallax relative to the viewer and cannot cover a whole screen.
 const interior=chapter===3||chapter===6||chapter===9
 const radius=[33,15,7,3.8,53,27,5.7,41,21,4.7][chapter]
 const elevation=[.238,.413,.321,.186,.292,.307,.341,.304,.437,.343][chapter]
 const ratio=[.104,.157,.102,.107,.147,.116,.111,.135,.116,.093][chapter]
 const repeats=chapter===8?6:interior||chapter===2||chapter===5||chapter===1?3:1
 const sites=Array.from({length:repeats},(_,i)=>{
  const carrier=new T.Group()
  const [main,satellite,halo]=shapes.map(g=>new T.Mesh(g,flat))
  carrier.add(main,satellite,halo)
  root.add(carrier)
  const angle=tau*i/repeats
  return {carrier,main,satellite,halo,angle}
 })
 const look=new T.Vector3(),anchor=new T.Vector3(),eye=new T.Vector3()
 let clock=0,base=0,visible=false,done=false
 function tick(dt:number){
  if(done)return
  const flag=w.ui?.dataset
  // The prologue's gaze control, rail flights and Bari rider own their
  // camera throughout gameplay. In these chapters cinematic also means travel.
  const travel=chapter===0?!!w.gaze:(chapter===4||chapter===7||chapter===8)&&w.driving
  const blocked=(w.cinematic&&!travel)||flag?.warden!==undefined||flag?.duel==='fight'||!!w.screening
  root.visible=!blocked
  if(blocked){visible=false;return}
  if(!still)clock+=Math.min(.1,Math.max(0,dt))
  const camera=w.camera,portrait=Math.min(1,camera.aspect)
  if(w.cinematic)eye.copy(camera.position)
  else {eye.copy(w.pos);eye.y+=w.eye}
  if(!visible){
   if(w.cinematic){
    camera.getWorldDirection(look)
    base=Math.atan2(-look.x,-look.z)
   }else base=w.yaw
   anchor.copy(eye)
   visible=true
  }
  const driftRate=interior?.591:1.381
  if(anchor.distanceToSquared(eye)>radius*radius*.191)anchor.copy(eye)
  else anchor.lerp(eye,1-Math.exp(-driftRate*Math.max(0,dt)))
  const origin=interior?anchor:eye
  root.position.copy(origin)
  for(let i=0;i<sites.length;i++){
   const {carrier,angle,main,satellite,halo}=sites[i]
   const phase=clock*.41+angle
   const yaw=base+angle+(n%2?1:-1)*(.149+.216*portrait)
   const size=radius*ratio*(.77+.041*n)*(.658+.342*portrait)*(i&&chapter!==8?.729:1)
   carrier.position.set(-radius*sin(yaw),radius*(elevation+.017*sin(phase)), -radius*cos(yaw))
   carrier.rotation.set(Math.atan(elevation),yaw,0,'YXZ')
   carrier.scale.setScalar(size)
   main.rotation.z=chapter===4?-.291:chapter===7?clock*.089:chapter===5?.12*sin(phase):0
   satellite.rotation.z=chapter===1||chapter===4?clock*.081:chapter===5?-.371*clock:chapter===7?.42*clock:.031*sin(phase)
   satellite.rotation.y=chapter===5?.61*clock:0
   satellite.position.y=chapter===3||chapter===9?.024*sin(phase*3):chapter===8?-.062+.126*sin(phase):.039*sin(phase)
   satellite.position.x=chapter===3?.147*sin(2.16*phase):chapter===0?.046*sin(phase):0
   halo.rotation.set(.184*sin(phase),.192*cos(phase),angle+clock*(.083+.013*n))
  }
 }
 function dispose(){
  if(done)return
  done=true
  root.removeFromParent()
  for(const g of geometry)g.dispose()
  flat.dispose()
 }
 return {tick,dispose}
}
