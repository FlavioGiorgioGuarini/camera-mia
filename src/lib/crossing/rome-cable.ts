import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import type {World} from './api'
import {cablePoint,descent,landing,slope,wheelAngle} from './rome-sling'

const pi=Math.PI,tau=2*pi
const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
function child(p:T.Object3D,x=0,y=0,z=0){
 const g=new T.Group();p.add(g);g.position.set(x,y,z);return g
}
// One vertex-coloured mesh per rigid assembly. Bake contact darkening into seams.
function workshop(high:boolean){
 const steel=0x9ca6a8,black=0x181b24
 const metal=new T.MeshStandardMaterial({vertexColors:true,metalness:.43,roughness:.36})
 const cloth=new T.MeshStandardMaterial({vertexColors:true,metalness:.04,roughness:.79})
 const lit=new T.MeshBasicMaterial({vertexColors:true})
 // One woven greyscale tile for all leather parts, projected in bind space.
 const side=128,texels=new Uint8Array(side*side)
 let seed=482
 for(let y=0;y<side;y++)for(let x=0;x<side;x++){
  seed=Math.imul(seed,16807)>>>0
  texels[y*side+x]=155+(seed>>>26)+(((x+(y>>1))&3)===0?37:0)
 }
 const grain=new T.DataTexture(texels,side,side,T.RedFormat)
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.magFilter=T.LinearFilter
 grain.minFilter=T.LinearMipmapLinearFilter;grain.generateMipmaps=true;grain.needsUpdate=true
 cloth.roughnessMap=grain
 function weaveUV(geometry:T.BufferGeometry){
  const pos=geometry.getAttribute('position'),uv=new T.BufferAttribute(new Float32Array(pos.count*2),2)
  for(let i=0;i<pos.count;i++)uv.setXY(i,10.4*(pos.getX(i)+.71*pos.getZ(i)),10.4*(pos.getY(i)+.4*pos.getZ(i)))
  geometry.setAttribute('uv',uv)
 }
 cloth.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
   vec2 weave=vRoughnessMapUv;
   float thread=texture2D(roughnessMap,weave).r;
   float crease=texture2D(roughnessMap,weave*.137).r;
   float roughnessFactor=.37+.47*thread;
   diffuseColor.rgb*=.32+.94*thread+.27*crease;
  `)
 }
 const parts:T.BufferGeometry[]=[]
 const yAxis=vec(0,1,0),n=high?16:9
 function bake(g:T.BufferGeometry,c:number,x:number,y:number,z:number){
  const geo=g.index?g.toNonIndexed():g
  geo.deleteAttribute('uv')
  const attr=geo.getAttribute('position'),tint=new T.Color(c),color=new Float32Array(attr.count*3)
  for(let i=0;i<attr.count;i++)tint.toArray(color,i*3)
  geo.setAttribute('color',new T.BufferAttribute(color,3));geo.translate(x,y,z);parts.push(geo)
  if(g!==geo)g.dispose()
 }
 function box(c:number,x:number,y:number,z:number,w:number,h:number,d:number,r=0,rx=0,rz=0){
  const geo=r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d)
  bake(geo.rotateX(rx).rotateZ(rz),c,x,y,z)
 }
 function blob(c:number,x:number,y:number,z:number,w:number,h:number,d:number,rx=0,rz=0){
  bake(new T.SphereGeometry(1,high?12:9,high?8:6).scale(w,h,d).rotateX(rx).rotateZ(rz),c,x,y,z)
 }
 function shaft(c:number,a:T.Vector3,b:T.Vector3,r:number,end=r,steps=n){
  const v=b.clone().sub(a),center=a.clone().lerp(b,.5)
  const geo=new T.CylinderGeometry(end,r,v.length(),steps)
  geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(yAxis,v.normalize()))
  bake(geo,c,center.x,center.y,center.z)
 }
 function wire(c:number,list:T.Vector3[],r:number,steps:number,width=high?7:4){
  bake(new T.TubeGeometry(new T.CatmullRomCurve3(list),steps,r,width),c,0,0,0)
 }
 function finish(g:T.Group,material:T.Material=metal){
  const geom=mergeGeometries(parts)
  if(material===cloth)weaveUV(geom)
  for(const p of parts)p.dispose()
  parts.length=0
  g.add(new T.Mesh(geom,material))
 }
 return {box,blob,shaft,weaveUV,wire,finish,metal,cloth,lit,steel,black}
}
type Workshop=ReturnType<typeof workshop>

function glove(holder:T.Group,w:Workshop,high:boolean){
 const {box,blob,shaft,wire,finish,cloth,black,steel}=w
 const hand=child(holder),outer=0x3c3938,hide=0x584b3e,thread=0xdbab75,trim=0xc85525
 // Right glove. Reflect the whole assembly for the other hand.
 const wrist=vec(.016,-.126,.077),elbow=vec(.23,-.52,.496)
 // A travelling crease pattern runs diagonally down the jacket. The two
 // felled seams and inset elbow panel follow the same fabric surface.
 const axis=elbow.clone().sub(wrist).normalize()
 const normal=vec(0,0,1).cross(axis).normalize(),other=normal.clone().cross(axis)
 function fabric(t:number,theta:number,raised=0){
  const bend=theta*2+t*11
  const pleat=Math.sin(38*t+1.86*Math.sin(bend)+.62*Math.sin(6*theta+26*t))
  const radius=.058+.026*t+.0028*Math.sin(3*theta+9*t)+.0023*Math.sin(theta*5-17*t)+
   (.0047*pleat-.0016*pleat*pleat)*Math.sin(pi*t)+raised
  const mid=wrist.clone().lerp(elbow,t)
  return mid.addScaledVector(normal,radius*Math.cos(theta)).addScaledVector(other,radius*Math.sin(theta))
 }
 const nu=high?28:18,nv=high?54:28
 const jacket=new T.PlaneGeometry(1,1,nu,nv),positions=jacket.getAttribute('position')
 for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
  const p=fabric(.058+.942*j/nv,i*tau/nu)
  positions.setXYZ(j*(nu+1)+i,p.x,p.y,p.z)
 }
 jacket.computeVertexNormals()
 // PlaneGeometry indexes along v, then u. Point the jacket normals out.
 const n=jacket.getAttribute('normal')
 if(vec().fromBufferAttribute(n,0).dot(normal)<0){
  const idx=jacket.index!
  for(let i=0;i<idx.count;i+=3){const j=idx.getX(i);idx.setX(i,idx.getX(i+1));idx.setX(i+1,j)}
  jacket.computeVertexNormals()
 }
 const color=new Float32Array(positions.count*3)
 for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
  const t=j/nv,theta=tau*i/nu
  const shade=.8+.1*Math.sin(theta*2+37*t)+.16*Math.sin(theta*3-5*t)
  const c=new T.Color(theta>.94&&theta<2.1?0x4c4946:0x30303a).multiplyScalar(shade)
  c.toArray(color,(j*(nu+1)+i)*3)
 }
 jacket.setAttribute('color',new T.BufferAttribute(color,3));jacket.deleteAttribute('uv')
 const shell=jacket.toNonIndexed();jacket.dispose()
 w.weaveUV(shell)
 hand.add(new T.Mesh(shell,cloth))
 for(const t of [.94,2.1]){
  const rail=Array.from({length:25},(_,j)=>fabric(.115+.72*j/24,t,.001))
  wire(black,rail,.0026,38)
  if(high)for(let j=0;j<20;j++){
   const h=.125+.021*j
   shaft(0xb19774,fabric(h,t,.0034),fabric(h+.012,t,.0034),.00068,.00068,4)
  }
 }
 for(const h of [.183,.202]){
  wire(h<.2?trim:thread,Array.from({length:17},(_,j)=>fabric(h,1.02+j*.059,.004)),.0023,22)
 }
 shaft(0x151519,wrist.clone().lerp(elbow,.15),wrist.clone().lerp(elbow,-.066),.064,.053)
 for(const j of [.08,.12])shaft(trim,wrist.clone().lerp(elbow,j),wrist.clone().lerp(elbow,j+.012),.065,.065)
 box(0x38353a,.019,-.145,.145,.081,.039,.025,.006,-.73,.14)
 box(0x15171d,.019,-.138,.157,.065,.028,.009,.004,-.73,.14)
 blob(outer,.008,-.064,.051,.056,.084,.036,-.32,.16)
 blob(black,0,-.015,.034,.064,.06,.035,-.05)
 box(outer,0,-.019,.05,.115,.088,.048,.019,-.12)
 for(let j=0;j<4;j++){
  const x=(j-1.5)*.026
  blob(hide,x,-.016,.066,.013,.043,.012,.09,.024*(j-1))
  blob(black,x,.009,.072,.013,.017,.007)
  if(high)for(let k=0;k<5;k++)blob(thread,x+.01,-.013-.007*k,.075,.0008,.0019,.00085)
 }
 wire(black,[vec(-.046,-.06,.067),vec(-.004,-.077,.083),vec(.048,-.063,.068)],.008,9)
 wire(trim,[vec(-.044,-.066,.072),vec(0,-.082,.084),vec(.047,-.066,.073)],.002,9)
 // Thenar pad and thumb come from the inside of the palm, below the grip.
 blob(hide,-.047,-.036,.025,.024,.044,.024,-.7,.54)
 blob(black,-.067,-.023,-.003,.018,.019,.036,.35)
 blob(outer,-.063,-.004,-.033,.017,.032,.016,-.32,-.28)
 box(steel,.017,-.142,.161,.027,.009,.005,.002,-.7)
 finish(hand,cloth)
 const fingers=Array.from({length:4},(_,j)=>{
  const x=(j-1.5)*.026
  const p=child(hand,x,.008,.042),length=[.034,.036,.033,.029][j],width=.014-j*.0006
  // The distal pads roll over the front edge, leaving space for the handle.
  shaft(outer,vec(),vec(0,length,0),width,width*.94,9)
  blob(black,0,length,.001,width,.015,width)
  blob(hide,0,length*.53,.008,width*.85,.017,.007)
  finish(p,cloth)
  const q=child(p,0,length,0)
  shaft(outer,vec(),vec(0,.034,0),width,width*.93,9)
  blob(black,0,.033,0,width,.014,width)
  blob(hide,0,.016,.009,width*.83,.014,.006)
  shaft(black,vec(0,.033,0),vec(0,.054,-.02),width,width*.81,9)
  blob(black,0,.055,-.02,width*.87,.013,.012)
  finish(q,cloth)
  return {p,q}
 })
 function pose(reach:number,grip:number,side:number){
  hand.position.set(side+(1-reach)*.177,-(1-reach)*.74,(1-reach)*.15)
  hand.rotation.x=-.44*(1-reach)
  hand.rotation.z=(1-reach)*.25
  for(let i=0;i<4;i++){
   const k=T.MathUtils.smoothstep(grip,.035*i,.91+.022*i)
   fingers[i].p.rotation.x=-.09-k*(.53+i*.025)
   fingers[i].q.rotation.x=-.37-k*.87
  }
  hand.visible=reach>.008
 }
 return {hand,pose}
}

export function rigLine(w:World,parent:T.Group){
 const root=child(parent),a=workshop(w.high)
 const {box,shaft,wire,finish,steel,black,lit}=a
 const paint=0xc85525,bronze=0xad7b46,edge=0xefd3a7
 const pts=Array.from({length:49},(_,i)=>cablePoint(i/48))
 wire(0x646570,pts,.024,96,10)
 // Separate mounting eyes, swaged ends and landing bumper.
 for(const end of [0,1]){
  const dir=end?-1:1,base=pts[48*end]
  for(const z of [-1,1]){
   const lower=base.clone().add(vec(0,-2.61,z*1.76))
   const upper=base.clone().add(vec(0,.15,z*1.76))
   shaft(0x493d37,lower,upper,.081)
   shaft(bronze,base.clone().add(vec(0,-.8,z*1.76)),base.clone().add(vec(0,0,z*1.1)),.047)
   box(black,upper.x,upper.y-.2,upper.z,.21,.46,.21,.017)
   box(0xe86a27,upper.x,upper.y-.194,upper.z,.221,.1,.221)
  }
  shaft(0x4d4644,base.clone().add(vec(0,0,-1.89)),base.clone().add(vec(0,0,1.89)),.078)
  shaft(steel,base,cablePoint(end+dir*.005),.065)
  if(end)for(let k=0;k<8;k++)shaft(k%2?paint:black,cablePoint(1-.0023*k),cablePoint(1-.0023*(k+1)),.14)
 }
 finish(root)
 const trolley=child(root),frame=child(trolley),hanger=child(trolley)
 trolley.rotation.y=pi/2
 const wheels=[-.105,.105].map(z=>{
  const wheel=child(frame,0,.082,z)
  shaft(black,vec(-.044,0,0),vec(.044,0,0),.059)
  for(const s of [-1,1]){
   shaft(steel,vec(s*.027,0,0),vec(s*.044,0,0),.078)
   shaft(black,vec(s*.044,0,0),vec(s*.05,0,0),.052)
   shaft(bronze,vec(s*.052,0,0),vec(s*.063,0,0),.023)
   for(let j=0;j<5;j++){
    const y=.038*Math.sin(j*tau/5),z=.038*Math.cos(j*tau/5)
    shaft(steel,vec(s*.05,y,z),vec(s*.051,y,z),.008)
   }
  }
  finish(wheel);return wheel
 })
 for(const s of [-1,1]){
  box(paint,s*.064,.004,0,.019,.205,.317,.009)
  box(0x383335,s*.075,.013,0,.016,.083,.32,.007)
  for(const z of [-.105,.105])shaft(edge,vec(s*.071,.081,z),vec(s*.094,.081,z),.027,.027,6)
 }
 shaft(steel,vec(-.096,-.071,0),vec(.096,-.071,0),.035)
 finish(frame)
 box(black,0,-.157,0,.078,.175,.064,.02)
 for(const x of [-.025,.025])box(steel,x,-.202,0,.009,.093,.076,.003)
 for(const side of [-1,1]){
  const x=side*.289
  shaft(steel,vec(0,-.196,0),vec(x,-.78,0),.012)
  shaft(black,vec(.244*side,-.69,0),vec(x,-.78,0),.019)
  shaft(steel,vec(x,-.767,0),vec(x,-.829,0),.032)
  shaft(paint,vec(side*.283,-.794,0),vec(side*.321,-.794,0),.033)
  shaft(black,vec(side*.046,-.794,0),vec(side*.272,-.794,0),.023)
  for(let i=0;i<30;i++){
   const k=side*(.06+i*.007)
   shaft(0x403b39,vec(k,-.794,0),vec(k+side*.002,-.794,0),.024)
  }
 }
 shaft(steel,vec(-.32,-.794,0),vec(.32,-.794,0),.016)
 box(paint,0,-.794,0,.103,.057,.058,.009)
 finish(hanger)
 for(const x of [-.31,-.053,.053,.31])shaft(0xffc777,vec(x-.005,-.794,0),vec(x+.005,-.794,0),x*x>.08?.035:.029)
 for(const s of [-1,1]){
  box(0xffa761,s*.063,-.043,.164,.021,.081,.013)
  box(0xfee8bd,s*.027,-.17,.045,.009,.057,.012)
 }
 finish(hanger,lit)
 const hands=[-1,1].map(side=>{
  const holder=child(hanger,0,-.794)
  holder.scale.x=side
  return glove(holder,a,w.high)
 })
 const from=vec(),attitude=new T.Quaternion(),aim=new T.Quaternion(),euler=new T.Euler()
 const {camera}=w
 function ready(){
  from.copy(camera.position);attitude.copy(camera.quaternion)
 }
 function update(seconds:number,still=w.reduced,landed=false){
  const r=descent(seconds,still,camera.aspect)
  trolley.position.copy(r.foot)
  frame.rotation.x=slope(r.s)
  const angle=wheelAngle(r.s)
  for(const wheel of wheels)wheel.rotation.x=angle
  hanger.rotation.z=r.lean*.72
  hanger.rotation.x=still?0:Math.sin(r.u*pi)*.046*Math.cos(r.u*7)
  const grip=.201-.062*r.narrow
  hands.forEach((g,i)=>g.pose(T.MathUtils.smoothstep(r.reach,i*.053,.945+.055*i),r.grip,grip))
  if(still&&seconds>0){
   // The reverse shot masks the cut. Never race down 47 m in a second.
   if(landed){
    camera.position.copy(landing)
    camera.rotation.set(0,pi/2,0,'YXZ')
   }else{
    camera.position.copy(from);camera.quaternion.copy(attitude)
   }
  }else if(seconds>0){
   aim.setFromEuler(euler.set(r.pitch,pi/2,r.lean,'YXZ'))
   camera.quaternion.slerpQuaternions(attitude,aim,r.start)
   camera.position.lerpVectors(from,r.eye,r.start)
  }
  return r
 }
 update(0)
 return {ready,update}
}
