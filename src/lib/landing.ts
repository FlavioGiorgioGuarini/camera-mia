import {surface} from './finish'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// One baked, vertex-tinted buffer for the stationary pieces of each object.
// Separate pivots are reserved for the reel, rod and three impellers.
type Pt=[number,number,number]
const v=(p:Pt)=>new T.Vector3(...p)
// Hardware is batched, with two bytes per vertex for the local finish.
// A gold edge contact and the solder mask beside it share a draw, not a BRDF.
function response(color:number):[number,number]{
 switch(color){
  case gold:return [242,64]
  case zinc:case 0x626e74:case 0xa6b6b9:return [231,78]
  case 0x627273:case 0x757e80:case 0x4c5c61:return [195,97]
  case 0x79f0be:case emerald:return [0,37]
  case 0x344c50:return [81,48]
  case green:return [13,85]
  case black:return [5,157]
  case 0x39464d:return [16,110]
  default:return [39,122]
 }
}
function faceted(m:T.MeshStandardMaterial){
 m.onBeforeCompile=shader=>{
  shader.vertexShader='attribute vec2 finishPair; varying vec2 localFinish;\n'+
   shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n localFinish=finishPair;')
  shader.fragmentShader='varying vec2 localFinish;\n'+
   shader.fragmentShader.replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
    metalnessFactor=localFinish.x;
    roughnessFactor=clamp(roughnessFactor*localFinish.y/.32,.115,.85);
    if(localFinish.y<.15)totalEmissiveRadiance+=diffuseColor.rgb*.36;
   `)
 }
}
export function workshop(light=false,fitted=false){
 const pieces:T.BufferGeometry[]=[]
 const put=(raw:T.BufferGeometry,color:number,x:number,y:number,z:number,rx=0,ry=0,rz=0)=>{
  const g=raw.index?raw.toNonIndexed():raw
  if(g!==raw)raw.dispose()
  g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z)
  const c=new T.Color(color),n=g.attributes.normal,a=new Float32Array(3*n.count)
  for(let i=0;i<n.count;i++){
   const k=.88+.12*n.getY(i)
   a[i*3]=c.r*k;a[i*3+1]=c.g*k;a[i*3+2]=c.b*k
  }
  g.setAttribute('color',new T.BufferAttribute(a,3))
  if(fitted){
   const [metal,rough]=response(color),values=new Uint8Array(2*n.count)
   for(let j=0;j<values.length;j+=2){values[j]=metal;values[j+1]=rough}
   g.setAttribute('finishPair',new T.BufferAttribute(values,2,true))
  }
  pieces.push(g)
 }
 function box(c:number,x:number,y:number,z:number,w:number,h:number,d:number,r=0,a=0){
  put(r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),c,x,y,z,0,0,a)
 }
 function shaft(c:number,a:Pt,b:Pt,r:number,s=r,n=12){
  const line=v(b).sub(v(a)),mid=v(a).lerp(v(b),.5)
  const tube=new T.CylinderGeometry(s,r,line.length(),light?Math.min(n,6):n)
  tube.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),line.normalize()))
  put(tube,c,mid.x,mid.y,mid.z)
 }
 function disc(c:number,x:number,y:number,z:number,r:number,d:number){
  put(new T.CylinderGeometry(r,r,d,32),c,x,y,z,Math.PI/2)
 }
 function hoop(c:number,x:number,y:number,z:number,r:number,t:number,rx=0,ry=0){
  put(new T.TorusGeometry(r,t,light?4:6,light?13:24),c,x,y,z,rx,ry)
 }
 function finish(parent:T.Object3D,metal=.39,roughness=.36){
  const g=mergeGeometries(pieces)
  for(const p of pieces)p.dispose()
  const o=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,metalness:metal,roughness,envMapIntensity:1.55}))
  if(fitted)faceted(o.material)
  o.raycast=()=>{};o.layers.set(1);parent.add(o);return o
 }
 // Sweep each GPU vane backwards and twist it as it widens towards the rim.
 function vane(a:number){
  const g=new T.RingGeometry(.045,.136,4,5,-.17,.34),p=g.attributes.position
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),r=Math.hypot(x,y),u=(r-.045)/.091
   const theta=Math.atan2(y,x),turn=theta-.43*u*u
   p.setXYZ(i,r*Math.cos(turn),r*Math.sin(turn),.125+.034*theta+.002*Math.sin(Math.PI*u))
  }
  g.computeVertexNormals()
  put(g,0x39464d,0,0,0,0,0,a)
 }
 return {box,shaft,disc,hoop,finish,vane,put}
}

const iron=0x203036,zinc=0xd4e1df,black=0x10161b,emerald=0x32eca6,green=0x075546,gold=0xd9bf78
export function distantRail(parent:T.Group){
 const {box,finish}=workshop()
 for(const x of [-1.98,1.98]){
  box(iron,x,-.59,-1.16,.037,.046,2.32)
  for(let i=0;i<20;i++)box(iron,x,-.94,-i*.116,.02,.72,.02)
 }
 for(let j=-16;j<=16;j++)box(iron,.124*j,-.94,-2.24,.02,.72,.02)
 box(0x739290,0,-.59,-2.24,4.04,.05,.089)
 box(0xcbc8bf,0,-1.44,-2.24,4.11,.26,.14)
 box(0xb7b9ba,0,-1.625,-1.16,4.14,.135,2.32)
 return finish(parent,.16,.51)
}
export function terrace(parent:T.Group,lite:boolean){
 const {box,shaft,hoop,finish}=workshop(lite)
 // Metres relative to the window. Keep the horizon clear from a seated eye.
 box(0xc3bfb2,0,-1.685,-1.16,4.14,.18,2.32)
 for(let row=0;row<5;row++)for(let col=0;col<9;col++){
  const h=0xacaead+(row*31+col*13)%14*0x010101
  box(h,(col-4)*.458,-1.575,-2.085+row*.462,.452,.043,.456)
 }
 for(const side of [-1,1]){
  const x=side*1.98
  box(0xcecabf,x,-1.429,-1.16,.135,.257,2.32,.006)
  shaft(iron,[x,-.587,-2.25],[x,-.587,0],.024)
  for(let j=0;j<20;j++)shaft(iron,[x,-1.31,-.116*j],[x,-.587,-.116*j],j%5?.008:.017)
 }
 box(0xcbc8bf,0,-1.44,-2.24,4.11,.26,.14,.006)
 box(0xece7df,0,-1.31,-2.24,4.11,.04,.173,.005)
 for(let j=-16;j<=16;j++){
  const x=j*.124,r=j%8?.008:.018
  shaft(iron,[x,-1.302,-2.24],[x,-.588,-2.24],r)
  for(const y of [-1.188,-.691])shaft(zinc,[x,y,-2.24],[x,y+.016,-2.24],r+.003)
  if(j%8===0)box(iron,x,-1.283,-2.24,.088,.021,.108,.004)
  if(j<16)hoop(iron,x+.062,-.770,-2.24,.055,.005)
 }
 for(const y of [-1.189,-.7])box(iron,0,y,-2.24,3.98,.017,.024)
 box(iron,0,-.606,-2.24,4.026,.03,.063,.01)
 box(0x739290,0,-.583,-2.24,4.04,.037,.089,.015)
 for(const x of [-1.66,1.66]){
  shaft(0x455f63,[x,-1.553,-1.945],[x,-1.159,-1.945],.145,.213,24)
  hoop(zinc,x,-1.165,-1.945,.212,.012,Math.PI/2)
  shaft(0x423e37,[x,-1.184,-1.945],[x,-1.179,-1.945],.20)
  for(let j=0;j<(lite?17:36);j++){
   const u=2.4*j,l=.15+j%8*.018,h=.18+j%7*.067
   const c=[0x235c44,0x1e6e5f,0x659563,0x376e55][j%4]
   const mid:Pt=[x+l*.55*Math.sin(u),-1.19+h*.7,-1.945+l*.55*Math.cos(u)]
   shaft(c,[x,-1.184,-1.945],mid,.006,.029,5)
   shaft(c,mid,[x+l*Math.sin(u),-1.19+h,-1.945+l*Math.cos(u)],.029,.001,5)
  }
 }
 const mesh=finish(parent,.16,.51)
 mesh.name='Adriatico • terrazzo';surface(mesh,'grain')
 return mesh
}
export const names=['CPU','DDR5 RAM','NVIDIA GPU','Flipper Zero','Flipper One','WiFi Pineapple'] as const
export const fishId=6,emptyHook=7
export function catchModel(parent:T.Group,index:number){
 const item=new T.Group()
 parent.add(item)
 item.name=names[index]
 const {box,disc,shaft,hoop,finish}=workshop(false,true),rotors:T.Object3D[]=[]
 if(index===fishId||index===emptyHook){
  const live=index===fishId
  item.name=live?'silver-bream':'empty-hook'
  const w=workshop()
  w.hoop(zinc,0,.4,0,.022,.008)
  w.shaft(zinc,[0,.385,0],[0,.275,0],.009)
  w.put(new T.TorusGeometry(.049,.009,6,24,Math.PI),zinc,.049,.275,0,0,0,Math.PI)
  w.shaft(zinc,[.098,.275,0],[.09,.314,0],.009,0)
  if(live){
   // Nose up, silver belly and a blue-green back. Forked tail swings
   // about the peduncle independently of the line and inspection angle.
   w.put(new T.SphereGeometry(1,28,18).scale(.155,.31,.085),0x92cddb,.05,-.036,0)
   w.put(new T.SphereGeometry(1,24,14).scale(.084,.25,.057),0x146e85,-.042,-.067,0)
   w.shaft(0x1d7f88,[-.064,.075,0],[-.186,-.154,0],.019,.051)
   w.shaft(0x3e8792,[.048,-.26,0],[.045,-.378,0],.083,.035)
   for(const sign of [-1,1]){
    w.disc(gold,.078,.164,sign*.064,.032,.012)
    w.disc(black,.078,.167,sign*.072,.019,.008)
    w.shaft(0x498996,[.057,.045,sign*.083],[.129,-.094,sign*.126],.032,.004)
   }
   const fin=workshop()
   for(const sign of [-1,1])fin.shaft(0xf3ae58,[0,0,0],[.144*sign,-.116,0],.05,.006)
   const tail=fin.finish(item,.13)
   tail.position.set(.045,-.36,0);rotors.push(tail)
  }
  w.finish(item,.29,.26)
  return {item,rotors}
 }
 const screws=(x:number,y:number,z:number)=>{for(const a of [-x,x])for(const b of [-y,y]){
  disc(zinc,a,b,z,.011,.008);box(iron,a,b,z+Math.sign(z)*.004,.014,.003,.002,0,.51)
 }}
 if(index===0){
  box(green,0,0,0,.755,.755,.049,.036)
  for(let i=0;i<22;i++)for(const side of [-1,1]){
   const k=(i-10.5)*.032
   box(gold,k,side*.347,.027,.018,.024,.004)
   box(gold,side*.347,k,.027,.024,.018,.004)
   for(let j=0;j<11;j++)box(gold,k,(j+.5)*side*.032,-.026,.021,.021,.006)
  }
  for(const d of [-1,1]){
   for(let i=-5;i<=5;i++){
    box(0x627273,i*.034,d*.312,.026,.023,.011,.003)
    box(zinc,i*.034-.007,d*.312,.028,.004,.011,.002)
   }
  }
  box(0x626e74,0,0,.045,.597,.597,.061,.013)
  box(zinc,0,0,.081,.575,.575,.071,.037)
  box(0xa6b6b9,0,0,.119,.351,.351,.009,.012)
  for(let j=0;j<8;j++){
   const x=(j%4-1.5)*.078,y=j<4?-.07:.07
   box(j===0?emerald:0x344c50,x,y,.126,.069,.127,.013,.004)
  }
  for(const a of [-1,1])for(const b of [-1,1])box(zinc,a*.314,b*.197,.058,.078,.109,.072,.013)
 }else if(index===1){
  box(green,0,0,0,1,.277,.042,.007)
  for(let j=0;j<8;j++){
   const x=(j-3.5)*.117
   for(const side of [-1,1]){
    box(black,x,0,.025*side,.106,.157,.027,.007)
    for(let i=0;i<3;i++)box(0x45555a,x,.018-i*.019,.039*side,.071-i*.014,.007,.003)
   }
  }
  for(let i=0;i<72;i++)if(i!==39)box(gold,(i-35.5)*.0133,-.117,0,.011,.044,.045)
  for(let j=0;j<8;j++){
   const x=(j-3.5)*.117
   for(const g of [-1,1]){
    box(gold,x+.035*g,.09,.023,.011,.006,.003)
    box(0x627273,x+.019*g,.09,.024,.01,.006,.005)
   }
  }
  box(iron,0,.127,0,.983,.049,.079,.006)
  box(emerald,0,.149,0,.934,.017,.065,.006)
 }else if(index===2){
  box(0x363e43,0,0,0,1,.388,.166,.024)
  box(black,0,0,.077,.96,.362,.027,.01)
  for(let i=0;i<66;i++)box(0x627273,(i-32.5)*.0145,0,.089,.004,.339,.02)
  for(const x of [-.31,0,.31]){
   disc(black,x,0,.101,.148,.025)
   hoop(zinc,x,0,.12,.143,.005)
   const w=workshop(false,true)
   for(let j=0;j<11;j++)w.vane(j*Math.PI*2/11)
   w.disc(iron,0,0,.134,.05,.024);w.disc(emerald,0,0,.149,.032,.006)
   w.disc(black,0,0,.153,.028,.004)
   w.box(zinc,.007,0,.156,.014,.003,.002)
   const rotor=w.finish(item,.38,.32);rotor.position.x=x;rotors.push(rotor)
  }
  box(emerald,0,.181,.1,.79,.012,.013)
  box(zinc,-.502,.01,0,.016,.473,.187)
  box(gold,-.211,-.206,-.071,.41,.035,.01)
  for(let i=0;i<35;i++)box(black,-.409+.0116*i,-.211,-.071,.002,.025,.011)
  for(let i=0;i<3;i++){
   box(black,-.511,.157-.109*i,0,.009,.079,.049,.004)
   box(zinc,-.516,.157-.109*i,0,.003,.054,.007)
  }
  for(let i=0;i<9;i++)box(black,(i-4)*.067,0,-.085,.024,.245,.005,.002,-.37)
  screws(.479,.17,.1)
 }else if(index===3||index===4){
  const light=index===3
  box(light?0xe1e6e2:iron,0,0,0,.886,.454,.23,.093)
  box(black,-.138,.014,.115,.475,.288,.042,.02)
  box(0x79f0be,-.138,.014,.136,.407,.22,.006,.003)
  // Contrasting scope and spectrum displays. No raster labels or locale text.
  for(let i=0;i<21;i++){
   const wave=Math.sin(i*.68)*Math.cos(i*.32)
   box(green,-.308+.017*i,light?.017+.06*wave:-.024+.031*wave,.142,.012,light?.024:.085+.059*wave,.003)
  }
  box(green,-.294,.099,.142,.049,.008,.003)
  for(let i=0;i<4;i++)box(green,-.039+.014*i,.094+.002*i,.142,.009,.006+.005*i,.003)
  for(let i=0;i<6;i++)box(black,.024+.028*i,-.01,-.116,.012,.141,.005)
  box(black,-.21,.002,-.116,.212,.129,.006,.003)
  for(let i=0;i<4;i++)box(0x627273,-.215,.034-.022*i,-.12,.154-i*.022,.006,.003)
  disc(black,.241,.043,.118,.123,.039)
  disc(0x38826d,.241,.043,.138,.093,.027)
  disc(emerald,.241,.043,.154,.038,.019)
  disc(iron,.361,-.115,.115,.04,.03)
  for(let j=0;j<8;j++)box(0x757e80,-.283+.032*j,-.153,.115,.011,.029,.008)
  screws(.369,.159,-.118)
 }else{
  box(0x181e24,0,-.132,0,.778,.384,.203,.044)
  for(const side of [-1,1])for(let i=0;i<2;i++){
   const x=side*(.139+.16*i),dx=(i===0?.025:.135)*side
   shaft(zinc,[x,.04,0],[x,.12,0],.032)
   shaft(gold,[x,.088,0],[x,.104,0],.033)
   shaft(iron,[x,.11,0],[x+dx,.594-.039*i,0],.027,.017)
  }
  for(let j=0;j<3;j++){
   const x=-.174+.174*j
   box(black,x,-.116,-.102,.141,.103,.008,.004)
   for(let k=0;k<8;k++)box(gold,x-.043+.0125*k,-.106,-.107,.005,.041,.002)
  }
  for(let j=0;j<16;j++)box(0x4c5c61,(j-7.5)*.031,-.117,.102,.008,.165,.012)
  for(let j=0;j<4;j++)disc(emerald,-.204+.038*j,-.244,.101,.009,.009)
 }
 const body=finish(item,.38,.32)
 const steel=index===0||index===2
 surface(item,steel?'steel':'grain')
 // The catch can be examined within half a metre. Avoid coarse bumps on glass.
 body.material.normalScale.setScalar(steel?.26:.48)
 for(const rotor of rotors)if(rotor instanceof T.Mesh)rotor.material.normalScale.setScalar(.23)
 return {item,rotors}
}
