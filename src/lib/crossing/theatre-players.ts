import * as T from 'three'
import {Plate} from './club-print.ts'
import {bowed,carved,grand,noteZ,pit,podium,stand,wind} from './theatre-instruments.ts'
import {codaStart,pianoNote,quarter} from './theatre-score.ts'

const {sin,cos,PI}=Math,tau=PI*2
const {smoothstep:ease,clamp}=T.MathUtils
const ink=0x1b1921,lapel=0x35323b,shirt=0xffefda,brass=0xe6b960
const skins=[0xdba378,0xd18c66,0x985e43,0xe7b593,0xb47c5e,0x754533]
const hair=[0x30201e,0x682f1c,0x231e21,0xc0ad9a,0x221b1d,0x594036]
type Role='violin'|'cello'|'bass'|'flute'|'reed'|'horn'|'drum'|'piano'|'maestro'
const at=(x:number,y:number,z:number,yaw=0)=>new T.Matrix4().makeRotationY(yaw).setPosition(x,y,z)

function chair(){
 const p=new Plate()
 p.box(0,.429,0,.427,.068,.409,0x5c1820)
 p.box(0,.729,-.207,.412,.262,.056,0x411920)
 for(const s of [-1,1]){
  p.tube([.188*s,0,-.214],[.182*s,.824,-.219],.016,ink)
  p.tube([.185*s,0,.183],[.182*s,.415,.183],.017,ink)
  p.tube([.185*s,.373,-.21],[.185*s,.373,.18],.014,ink)
 }
 return carved(p)
}
function jacket(high:boolean){
 const b=new Plate()
 b.shell([[.392,.103,.08],[.438,.183,.134],[.599,.157,.115],[.797,.146,.114,.01],[.894,.195,.114,.02],[.968,.213,.088,.012],[1.025,.082,.07]],0x26232a,0,high?13:8)
 b.tube([0,.787,.116],[0,1.016,.098],.005,shirt,0,.075)
 for(const s of [-1,1]){
  b.tube([s*.006,.761,.136],[s*.128,.974,.075],.009,lapel,0,.033)
  b.tube([0,.971,.154],[s*.057,.968,.147],.012,ink,0,.024)
  b.tube([s*.036,.991,.139],[s*.108,1.026,.018],.02,shirt)
 }
 b.box(-.127,.864,.111,.063,.017,.024,shirt)
 for(let i=0;i<3;i++)b.box(0,.66+i*.054,.121,.011,.011,.014,brass)
 return carved(b)
}
function lower(standing:boolean){
 const b=new Plate()
 for(const s of [-1,1]){
  const x=s*(standing?.126:.179),z=standing?.046*s:.368+.025*s
  b.tube([s*.091,standing?.98:.527,0],[x,.48,z],.085,ink,0,.068)
  b.tube([x,.497,z],[x,.081,z-.03],.071,ink,0,.048)
  b.oval(x,.484,z,.073,.071,.071,ink,0,6)
  b.oval(x,.056,z+.019,.061,.056,.136,0x15141a,0,7)
  b.oval(x,.014,z+.017,.063,.013,.141,0x100c0c,0,6)
 }
 return carved(b)
}
export function head(style:number,high:boolean){
 const b=new Plate(),tone=skins[style],mane=hair[style],n=high?12:8
 const jaw=[.063,.051,.056,.064,.053,.054][style]
 b.shell([[-.141,.017,.027,.056],[-.114,jaw,.059,.028],[-.073,.076,.084,.013],[-.029,.085,.098,.005],
  [.008,.081,.099,0],[.045,.086,.102],[.096,.076,.085,-.004],[.125,.032,.05,-.012],[.13,.001,.005]],tone,0,n)
 b.tube([0,-.211,-.01],[0,-.068,-.01],.054,tone,0,.049)
 b.oval(0,.073,-.03,.095,.073,.107,mane,0,n)
 b.oval(0,.015,-.069,.092,.109,.068,mane,0,n)
 b.oval(.019,.087,.038,.071,.035,.057,mane,0,n)
 if(style===1||style===4)b.oval(-.008,.051,-.144,.078,.073,.063,mane)
 if(style===0||style===5)b.oval(0,-.112,.044,jaw,.041,.045,mane)
 b.tube([0,.014,.09],[0,-.05,.118],.008,tone,0,.016,7)
 b.oval(0,-.051,.111,.02,.012,.014,tone,0,7)
 for(const s of [-1,1]){
  b.oval(s*.085,-.027,-.004,.012,.032,.02,tone,0,6)
  b.tube([s*.013,.016,.099],[s*.055,.023,.078],.0059,mane,0,.004,5)
  b.oval(s*.077,.026,-.019,.014,.052,.059,mane,0,6)
  if(style===1||style===4)b.oval(s*.085,-.067,.01,.006,.014,.006,brass,0,6)
  if(high&&style===0)b.hoop(s*.036,-.006,.102,.027,.0026,brass,0,0,s*.15,12)
 }
 if(high&&style===0)b.box(0,-.003,.104,.022,.003,.004,brass)
 return carved(b)
}
export function gaze(){
 const b=new Plate()
 for(const s of [-1,1]){
  b.oval(s*.034,0,0,.017,.006,.008,0xe6d7c1,0,6)
  b.oval(s*.034,0,.006,.006,.006,.003,0x201617,0,6)
 }
 return carved(b)
}
function hand(high:boolean){
 const p=new Plate()
 p.oval(0,0,0,.037,.026,.057,0xffffff,0,high?9:6)
 p.oval(-.027,.001,.023,.016,.018,.041,0xffe6d9,0,6)
 if(high)for(let j=0;j<4;j++)p.tube([(j-1.5)*.016,0,.025],[(j-1.5)*.017,-.022,.08-.01*Math.abs(j-1)],.009,0xffefe3,0,.0078,5)
 return carved(p)
}
function horsehair(){
 const b=new Plate()
 b.tube([-.069,0,.022],[.689,0,.013],.006,0x683824,0,.0037)
 b.tube([.005,0,0],[.684,0,0],.0033,0xfff0ce)
 b.box(.013,0,.01,.062,.015,.022,0x241815)
 b.box(.684,0,.009,.012,.009,.019,shirt)
 b.box(-.048,0,.022,.032,.012,.012,brass)
 return carved(b)
}

export function theatrePlayers(scene:T.Scene,high:boolean){
 const stage=new T.Group(),cast=new T.Group()
 stage.name='Orchestra · D A E F';cast.name='Interpreti'
 scene.add(stage);stage.add(cast)
 const satin=new T.MeshStandardMaterial({vertexColors:true,roughness:.72})
 const polished=new T.MeshStandardMaterial({vertexColors:true,roughness:.27,metalness:.22})
 const warm=new T.MeshStandardMaterial({roughness:.59})
 const tint=new T.Color(),local=new T.Object3D(),basis=new T.Matrix4()
 const dynamic:T.InstancedMesh[]=[]
 function batch(name:string,geometry:T.BufferGeometry,count:number,parent=cast,material:T.Material=satin,animated=true){
  const b=new T.InstancedMesh(geometry,material,count)
  b.count=0;b.name=name;parent.add(b)
  if(animated){
   dynamic.push(b);b.instanceMatrix.setUsage(T.DynamicDrawUsage)
   // Keep moving bows and faces inside one conservative, cullable pit volume.
   b.boundingSphere=new T.Sphere(new T.Vector3(0,2.4,-17.4),8.9)
  }
  return b
 }
 function put(mesh:T.InstancedMesh,matrix:T.Matrix4,color?:number){
  const id=mesh.count++
  mesh.setMatrixAt(id,matrix)
  if(color!==undefined)mesh.setColorAt(id,tint.setHex(color))
 }
 function place(mesh:T.InstancedMesh,space:T.Matrix4,x:number,y:number,z:number,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1,color?:number){
  local.position.set(x,y,z);local.rotation.set(rx,ry,rz,'YXZ');local.scale.set(sx,sy,sz);local.updateMatrix()
  basis.multiplyMatrices(space,local.matrix)
  put(mesh,basis,color)
 }
 const players:{role:Role;space:T.Matrix4;style:number;lift:number;index:number;phase:number}[]=[]
 function seat(role:Role,x:number,z:number,yaw:number,step=0){
  const index=players.length
  players.push({role,index,space:at(x,pit+step,z,yaw),style:index%6,lift:role==='maestro'||role==='bass'||role==='drum'?.461:0,phase:(index*2.39)%tau})
 }
 seat('cello',2.05,-14.8,-.4)
 seat('violin',-1.29,-14.94,.37)
 seat('maestro',0,-14.35,PI,.162)
 seat('piano',-4.96,-14.63,PI/2)
 seat('violin',-6.3,-14.98,.56)
 for(let i=0;i<3;i++)seat('cello',3.42+i*1.35,-14.99,-.48)
 const tiers=new Plate()
 for(let row=0;row<4;row++){
  const y=row*.175,z=-16.31-row*1.302
  if(row)tiers.box(0,y/2,z+.142,14.18,y,1.302,0x62392b)
  for(let j=0;j<=10;j++){
   const x=(j-5)*1.26
   const role:Role=row<2?(x<2?'violin':x>5?'bass':'cello'):
    row===2?(j<4?'flute':j<8?'reed':'horn'):
    (j<2||j>8?'drum':'horn')
   seat(role,x,z-.078*cos(j*PI),-x*.064,y)
  }
 }
 const risers=new T.Mesh(carved(tiers),satin)
 risers.position.y=pit;stage.add(risers)
 const n=players.length
 const chairs=batch('Sedie',chair(),n,stage,satin,false)
 const desks=batch('Leggii',stand(high),n,stage,satin,false)
 const legs=[false,true].map(a=>batch('Pantaloni e scarpe',lower(a),n,cast,satin,false))
 const pins=batch('Puntali',new T.CylinderGeometry(.006,.006,1,6),n,stage,warm,false)
 const seats=batch('Ombra di contatto',new T.CircleGeometry(1,12),n,stage,new T.MeshBasicMaterial({color:0x130c11,transparent:true,opacity:.37,depthWrite:false}),false)
 const percussion=batch('Timpani',wind('drum',high),4,stage,polished,false)
 for(const p of players){
  const {space,role,lift,index}=p
  put(legs[Number(!!lift)],space)
  if(!lift)put(chairs,space)
  if(role==='drum')place(percussion,space,0,0,.494,0,0,0,1,1.26,1)
  else if(role!=='piano'&&index>1&&index%2===0)place(desks,space,role==='maestro'?0:.349,0,role==='maestro'?.313:.626,0,-.22)
  if(role==='cello'||role==='bass'){
   const height=lift?.562:.294
   place(pins,space,0,height/2,lift?.314:.418,0,0,0,1,height,1,0x88868b)
  }
  place(seats,space,0,.006,.07,-PI/2,0,0,.34,.47,1)
 }
 podium(stage,polished)
 const piano=grand(stage,high)
 const shells=batch('Vestiti di scena',jacket(high),n)
 const faces=skins.map((_,i)=>batch('Ritratti · '+(i+1),head(i,high),Math.ceil(n/6)))
 const eyes=batch('Sguardi',gaze(),n)
 const mouths=batch('Labiale',new T.SphereGeometry(1,6,4),n,cast,warm)
 const hands=batch('Mani',hand(high),n*2)
 const cloth=batch('Maniche',new T.CylinderGeometry(.79,1,1,high?9:6),n*4,cast,warm)
 const cuffs=batch('Polsini',new T.CylinderGeometry(1,1,1,6),n*2,cast,warm)
 const joints=batch('Gomiti',new T.SphereGeometry(1,6,4),n*2,cast,warm)
 const strings=batch('Archi',bowed(high),n,stage,polished)
 const bows=batch('Archetti',horsehair(),n,stage,polished)
 const winds={
  flute:batch('Flauti',wind('flute',high),4,stage,polished),
  reed:batch('Oboi',wind('reed',high),4,stage,polished),
  horn:batch('Ottoni',wind('horn',high),12,stage,polished)
 }
 const sticks=batch('Bacchette',new T.CylinderGeometry(.005,.009,1,7),9,stage,warm)
 const felt=batch('Feltri',new T.SphereGeometry(.027,7,5),8,stage,warm)
 const up=new T.Vector3(0,1,0),axis=new T.Vector3(),elbow=new T.Vector3(),bend=new T.Vector3()
 const shoulder=new T.Vector3(),sleeve=new T.Vector3(),wrist=new T.Vector3(),tip=new T.Vector3()
 const headSpace=new T.Matrix4(),mount=new T.Matrix4()
 function bone(mesh:T.InstancedMesh,space:T.Matrix4,a:T.Vector3,b:T.Vector3,r:number,color:number){
  axis.subVectors(b,a)
  local.position.lerpVectors(a,b,.5);local.scale.set(r,axis.length()+.003,r)
  local.quaternion.setFromUnitVectors(up,axis.normalize());local.updateMatrix()
  put(mesh,basis.multiplyMatrices(space,local.matrix),color)
 }
 // Solve each pair of rigid arm bones backwards from the key, bow frog or baton.
 function arm(space:T.Matrix4,s:number,y:number,z:number,skin:number,palm:number){
  shoulder.set(s*.192,y,z)
  axis.subVectors(wrist,shoulder)
  const reach=axis.length()
  axis.normalize();bend.set(s*.43,-1,-.16)
  bend.addScaledVector(axis,-bend.dot(axis)).normalize()
  elbow.lerpVectors(shoulder,wrist,.495).addScaledVector(bend,Math.sqrt(Math.max(.001,.309**2-.25*reach**2)))
  sleeve.lerpVectors(elbow,wrist,.872)
  bone(cloth,space,shoulder,elbow,.072,ink)
  bone(cloth,space,elbow,sleeve,.063,ink)
  bone(cuffs,space,sleeve,wrist,.043,shirt)
  place(joints,space,elbow.x,elbow.y,elbow.z,0,0,0,.062,.063,.061,ink)
  place(hands,space,wrist.x,wrist.y,wrist.z,palm,0,s*.087,1,1,1,skin)
 }
 let parked=false
 return (seconds:number,phase:string,age:number,visible:boolean)=>{
  if(parked&&!visible)return
  parked=!visible
  cast.visible=visible
  const returning=phase==='resolve'
  const alarm=phase==='alarm',playing=phase==='concert'||returning&&age>=codaStart
  const frozen=phase==='stand'||phase==='centre'||alarm
  const beat=phase==='concert'?clamp(seconds/quarter,0,19.999):returning?20+clamp((age-codaStart)/quarter,0,4.999):frozen?19.999:0
  const time=phase==='concert'?seconds:age
  const hit=beat%1
  const press=playing?(beat>=19&&beat<20||beat>=24?1:1-ease(hit,.38,.72)):0
  const show=phase==='concert'?ease(seconds,13.2,14.37):frozen?1:0
  piano(beat,press,show,time)
  for(const mesh of dynamic)mesh.count=0
  for(const p of players){
   const {role,index,space,style,lift}=p
   const lead=role==='maestro',keys=role==='piano',drum=role==='drum'
   const low=role==='cello'||role==='bass',bow=low||role==='violin'
   if(!visible){
    // Empty-house tour. Small instruments rest on their seats, bows lie
    // alongside the fingerboard and the mallets sit on the drum skins.
    if(role==='violin'){
     place(strings,space,0,.499,.038,-PI/2,PI-.58,0,.466,.466,.466)
     place(bows,space,-.208,.48,-.093,-PI/2,0,-.644)
     continue
    }
    if(role==='flute'||role==='reed'||role==='horn'){
     const horn=role==='horn'
     place(winds[role],space,-.17,horn?.598:.493,-.145,horn?0:PI/2,.83)
     continue
    }
    if(drum)for(const s of [-1,1]){
     place(sticks,space,s*.1,1.091,.478,PI/2,0,0,1,.41,1,brass)
     place(felt,space,s*.1,1.095,.683,0,0,0,1,1,1,shirt)
    }
    if(lead)place(sticks,space,0,.765,.236,0,0,PI/2,1,.35,1,shirt)
   }
   const t=(lead&&frozen?15:time)+p.phase,wave=sin(t*1.62)*.006
   const entry=keys||lead?0:low?4:role==='violin'?12:role==='horn'||drum?16:8
   const lag=p.phase*.014
   const start=returning?1-ease(age,codaStart+3.41,codaStart+4.4):ease(beat,entry-.34+lag,entry+lag)
   const delay=low?2.16:bow?1.13:.46
   const stop=alarm?ease(age,delay+lag,delay+.61+lag):0
   const energy=playing?start:frozen&&!keys?1-stop:returning&&(bow||lead)?.24:0
   const pulse=sin((beat-lag)*PI)
   const raised=index===0?(phase==='seat'?ease(age,.33,1.75):phase==='concert'?1-ease(beat,3.47,4):phase==='resolve'?sin(PI*clamp(age/1.76,0,1)):0):0
   const glance=index===1?(alarm?-.99*ease(age,6,7.23)+1.62*ease(age,8.52,9.49)-.63*ease(age,13.4,15):phase==='incident'?-.47*ease(age,26,28):0):0
   const talking=index===1&&((alarm&&age>=9.5&&age<13.5)||(phase==='incident'&&age>=28&&age<35))
   const forward=wave+(keys?.059:bow?.017:.01)+pulse*.014*energy
   const stretch=lead&&playing?.047*ease(beat,7.27,7.88)*(1-ease(beat,8,8.35)):0
   const h=lift+stretch
   if(visible){
    place(shells,space,0,h,forward,0,0,0,style%2?.94:1,1,1)
    const nod=.067+(keys?.212:0)+pulse*.061*energy
    const turn=(bow&&!low?.16:0)+sin(t*.72)*.045+glance*1.008
    place(faces[style],space,0,1.246+h,.047+forward,nod,turn,bow&&!low?-.21:0)
    headSpace.copy(basis)
    const blink=Math.abs(sin((t+p.phase)*.784))
    place(eyes,headSpace,.001*sin(t),-.009,.093,0,0,0,1,.07+.93*ease(blink,0,.074),1)
    place(mouths,headSpace,0,-.083,.095,0,0,0,.019,talking?.005+.008*Math.abs(sin(age*14)):.0028,.006,0x6a2c28)
   }
   if(bow){
    const size=low?(lift?1.46:1):.466
    const y=low?.579+1.05*lift:1.074
    const yaw=low?-.08:.578+PI
    const pitch=low?(lift?-.144:-.224):-1.543
    place(strings,space,low?0:.117,y,low?(lift?.238:.339):.19,pitch,yaw,low?-.066:.012,size,size,size)
    mount.copy(basis)
    const stroke=alarm?cos(PI*(20+age/quarter-lag)):cos(PI*(beat-lag))
    const travel=.311+.135*stroke*energy
    const into=.146+raised*.08
    const tilt=.046-raised*.68+energy*pulse*.039
    if(!visible){
     place(bows,mount,.032,-.275,.153,0,0,PI/2,1/size,1/size,1/size)
     continue
    }
    const frog=(low?-1:1)*travel/size
    place(bows,mount,frog,-.045-tilt*travel/size,into,0,0,low?Math.atan(tilt):PI-Math.atan(tilt),1/size,1/size,1/size)
    for(const s of [-1,1]){
     if(s<0)wrist.set(frog,-.045-tilt*travel/size,into)
     else wrist.set(.022,.49+.04*pulse*energy,.076)
     wrist.applyMatrix4(mount)
     const x=wrist.x-space.elements[12],z=wrist.z-space.elements[14]
     wrist.set(x*space.elements[0]+z*space.elements[2],wrist.y-space.elements[13],x*space.elements[8]+z*space.elements[10])
     arm(space,s,.925+h,forward,skins[style],.36)
    }
   }else if(role==='flute'||role==='reed'||role==='horn'){
    const flute=role==='flute',reed=role==='reed'
    const y=1.156+h-(1-energy)*.227
    place(winds[role],space,flute?-.148:0,y,.145+forward,reed?2.75:0,flute?-.22:0,flute?-1.625:0)
    if(visible)for(const s of [-1,1]){
     if(flute)wrist.set(s<0?-.094:.33,y-.014,.206+forward)
     else if(reed)wrist.set(s*.025,y-(s<0?.352:.193),.248+forward)
     else wrist.set(s*.045,y-.063,(s<0?.355:.251)+forward)
     arm(space,s,.925+h,forward,skins[style],.61)
    }
   }else if(visible){
    for(const s of [-1,1]){
     if(lead){
      const anticipated=beat+.165,stroke=cos(anticipated*tau)
      const reach=energy*(.147*(1-stroke)+.036*sin(anticipated*PI))
      wrist.set(s*(.29+energy*.138*sin(anticipated*PI/2)),1.28+reach+(s<0?.074:0),.341+.066*stroke)
      if(s<0){
       tip.set(wrist.x+.153,wrist.y+.19+reach*.44,wrist.z+.251)
       bone(sticks,space,wrist,tip,1,shirt)
      }
     }else if(keys){
      const next=Math.min(returning?24:19,Math.floor(beat)+1)
      const strike=s===(pianoNote(beat)<55?1:-1)
      const x=-noteZ(pianoNote(beat))+(strike?0:s*.176)
      const target=-noteZ(pianoNote(next))+(s===(pianoNote(next)<55?1:-1)?0:s*.176)
      const contact=strike?press:0
      wrist.set(x+(target-x)*ease(hit,.63,1),.827-.024*contact,.474)
     }else if(drum){
      const stroke=(1+s*sin(beat*tau))*.5*energy
      wrist.set(s*.179,1.272+stroke*.132,.275)
      tip.set(s*.104,1.101+stroke*.395,.497)
      bone(sticks,space,wrist,tip,1,brass)
      place(felt,space,tip.x,tip.y,tip.z,0,0,0,1,1,1,shirt)
     }
     arm(space,s,.925+h,forward,skins[style],keys?.39:.18)
    }
   }
  }
  for(const mesh of dynamic){
   mesh.instanceMatrix.needsUpdate=true
   if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
  }
 }
}
