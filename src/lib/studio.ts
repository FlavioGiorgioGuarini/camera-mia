import {ergonomic} from './mouse'
import {keycaps} from './keycaps'
import {laminate} from './laminate'
import {displays} from './lcd'
import {interior} from './interior'
import {pool} from './portal'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {SVGLoader} from 'three/addons/loaders/SVGLoader.js'
import {base} from './catalog'
import {playing} from './audio'
type V=[number,number,number]
type Mat=T.Material|number
export async function makeStudio(scene:T.Scene,lite:boolean,reduced:boolean){
 const studio=new T.Group();studio.rotation.y=-Math.PI/2;studio.position.set(1.55,0,0);scene.add(studio)
 const targets:Record<string,T.Group>={},materials=new Map<number,T.Material>()
 function mat(color:Mat){
  if(typeof color!=='number')return color
  if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.65}))
  return materials.get(color)!
 }
 const flat=(color:number)=>new T.MeshBasicMaterial({color})
 function add<G extends T.BufferGeometry>(p:T.Object3D,g:G,color:Mat,x:number,y:number,z:number){
  const b=new T.Mesh(g,mat(color));p.add(b);b.position.set(x,y,z);return b
 }
 function box(p:T.Object3D,color:Mat,x:number,y:number,z:number,w:number,h:number,d:number,r=0){
  return add(p,r?new RoundedBoxGeometry(w,h,d,lite?1:2,r):new T.BoxGeometry(w,h,d),color,x,y,z)
 }
 function disc(p:T.Object3D,color:Mat,x:number,y:number,z:number,r:number,d:number,front=false){
  const mesh=add(p,new T.CylinderGeometry(r,r,d,lite?20:36),color,x,y,z)
  if(front)mesh.rotation.x=Math.PI/2;return mesh
 }
 function wire(p:T.Object3D,color:Mat,points:V[],r=.003){
  const path=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)))
  return add(p,new T.TubeGeometry(path,lite?16:36,r,lite?5:9,false),color,0,0,0)
 }
 function group(id:string,parent:T.Object3D,x:number,y:number,z:number){
  const g=new T.Group();parent.add(g);g.position.set(x,y,z)
  if(id){g.userData.id=id;targets[id]=g}return g
 }
 function surface(w:number,h:number){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
  const ctx=canvas.getContext('2d')!,map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  map.anisotropy=lite?1:4
  return {ctx,map,material:new T.MeshBasicMaterial({map})}
 }
 const black=0x0d0e13,grey=0x2d2d33,red=0xc31b10,silver=new T.MeshStandardMaterial({color:0xb8b3a5,metalness:.43,roughness:.24}),orange=flat(0xff673a),blue=flat(0x608eff),green=flat(0x6fff85)
 const lamp=group('lamp',studio,.29,.12,-.33)
 const backpack=group('bag',scene,-.54,-.529,-1.628)
 box(backpack,0x1e202b,0,0,0,.265,.432,.197,.069)
 box(backpack,0x2a2a34,0,-.066,.099,.216,.177,.084,.036)
 wire(backpack,0x13121a,[[-.067,.181,0],[-.049,.267,0],[.05,.267,0],[.067,.18,0]],.012)
 box(backpack,0x9a6e42,0,-.013,.142,.066,.028,.01)
 const desk=group('desk',studio,0,0,0)
 const finish=laminate()
 box(desk,finish.material,0,0,0,1.57,.04,.68,.007);box(desk,black,0,.16,-.22,1.49,.025,.21,.005)
 for(const x of [-.694,.694]){box(desk,black,x,-.37,0,.06,.74,.57);box(desk,black,x*.84,.09,-.22,.066,.15,.17)}
 box(desk,black,0,.09,-.23,.22,.14,.12)
 const keyTray=group('key',desk,0,-.086,.16)
 box(keyTray,0x1b1921,0,-.026,0,1.32,.022,.34,.005)
 box(keyTray,black,0,.001,0,.446,.024,.15,.009)
 box(keyTray,red,0,.001,.076,.435,.009,.002)
 // Items on the sliding shelf follow its pivot.
 const remote=group('',keyTray,-.547,-.011,.036);remote.rotation.y=-.23
 box(remote,black,0,0,0,.043,.012,.091,.005)
 for(let i=0;i<15;i++)disc(remote,i===0?red:i%2?grey:0xbdb7b7,(i%3-1)*.012,.006,Math.floor(i/3)*.016-.032,.0037,.002)
 for(let i=0;i<2;i++){
  const carton=group('',keyTray,.499+i*.08,.001,.079-i*.031);carton.rotation.y=i?.017:-.17
  box(carton,i?0xe2dacb:0x958f65,0,0,0,.076,.026,.13,.002)
  box(carton,0xf5ebdf,0,-.003,.002,.077,.016,.131)
 }
 const mouse=group('mouse',keyTray,.357,.01,.015)
 ergonomic(mouse,lite)
 const mac=group('mac',desk,-.435,.036,.093);mac.rotation.y=.148
 box(mac,silver,0,0,0,.325,.016,.228,.008)
 const laptop=group('',mac,0,.009,-.106);laptop.rotation.x=-.19
 box(laptop,black,0,.105,0,.325,.213,.008,.004)
 box(mac,0x88868a,0,.009,.064,.148,.002,.081,.003)
 keycaps(group('',mac,0,0,-.038),true,lite)
 const playable=keycaps(keyTray,false,lite)
 let pressed=-1,release=0
 const monitor=group('monitor',desk,0,.46,-.156)
 // Curve the housing and LCD together. Keep the screen UVs in panel space.
 function bow<G extends T.BufferGeometry>(g:G){
  const pos=g.getAttribute('position'),radius=1.8
  for(let i=0;i<pos.count;i++){
   const x=pos.getX(i)
   pos.setZ(i,pos.getZ(i)+radius-Math.sqrt(radius*radius-x*x))
  }
  g.computeVertexNormals();return g
 }
 add(monitor,bow(new T.BoxGeometry(.627,.358,.026,40,1,1)),black,0,0,0)
 add(monitor,bow(new T.BoxGeometry(.623,.008,.003,32,1,1)),0x18181b,0,-.174,.014)
 disc(monitor,green,.29,-.174,.041,.00085,.0015,true)
 box(monitor,black,0,-.185,-.028,.036,.195,.037)
 for(const dir of [-1,1])box(monitor,grey,.072*dir,-.281,-.017,.17,.008,.032).rotation.y=-.23*dir
 const {left,right,update:updateLCD}=displays(lite,reduced)
 const builtIn=box(laptop,left,0,.107,.005,.311,.189,.002)
 const external=add(monitor,bow(new T.PlaneGeometry(.608,.336,48,1)),right,0,.002,.0139)
 for(const x of [-.148,.148])for(let i=0;i<38;i++)
  box(mac,0x44454a,x,.009,-.092+i*.00262,.009,.0004,.00089)
 box(laptop,black,0,.2,.006,.034,.007,.001)
 disc(laptop,0x292a42,0,.2,.007,.0013,.0009,true)
 const adam=group('adam',desk,.588,.359,-.219),cones:T.Mesh[]=[]
 const carbon=new T.MeshStandardMaterial({color:0x202126,roughness:.72,side:T.DoubleSide})
 const surround=new T.MeshStandardMaterial({color:0x141418,roughness:.44,side:T.DoubleSide})
 const foil=new T.MeshStandardMaterial({color:0xc89650,roughness:.39,metalness:.51})
 const voids=flat(0x020204)
 const vents=surface(512,64)
 vents.ctx.textAlign='center';vents.ctx.fillStyle='#cecabb';vents.ctx.font='600 42px sans-serif'
 vents.ctx.fillText('ADAM AUDIO',256,46);vents.material.alphaTest=.4
 for(const dir of [-1,1]){
  const a=group('',adam,.588*(dir-1),0,0);a.rotation.y=-dir*.2
  // The faceplate has actual cut-outs. The cone can travel without crossing the baffle.
  box(a,black,0,0,-.021,.207,.344,.165,.006)
  const outline=new T.Shape()
  outline.moveTo(-.103,-.169);outline.lineTo(.103,-.169);outline.lineTo(.103,.14)
  outline.lineTo(.074,.17);outline.lineTo(-.074,.17);outline.lineTo(-.103,.14);outline.closePath()
  const aperture=new T.Path()
  aperture.absarc(0,-.036,.084,0,Math.PI*2);outline.holes.push(aperture)
  function recess(x:number,y:number,w:number,h:number){
   const path=new T.Path()
   path.moveTo(x-w,y-h);path.lineTo(x+w,y-h);path.lineTo(x+w,y+h);path.lineTo(x-w,y+h);path.closePath();outline.holes.push(path)
   box(a,voids,x,y,.063,2*w,2*h,.002)
  }
  recess(0,.098,.053,.031)
  for(const d of [-1,1])recess(.049*d,-.145,.037,.011)
  add(a,new T.ExtrudeGeometry(outline,{depth:.038,curveSegments:lite?10:17,bevelSegments:2,bevelSize:.003,bevelThickness:.003}),0x15161a,0,0,.063)
  function profile(points:number[][],color:Mat,z:number){
   const g=new T.LatheGeometry(points.map(([r,h])=>new T.Vector2(r,h)),lite?40:76).rotateX(Math.PI/2)
   return add(a,g,color,0,-.036,z)
  }
  cones.push(profile([[0,.018],[.012,.017],[.02,.014],[.027,.007],[.031,.003],[.035,.004],[.045,.012],[.057,.022],[.067,.029],[.069,.03]],carbon,.073))
  profile([[.066,-.002],[.068,.003],[.071,.006],[.074,.0065],[.077,.004],[.079,.001],[.082,0],[.085,.002],[.089,0]],surround,.104)
  add(a,new T.TorusGeometry(.09,.0014,6,56),black,0,-.036,.104)
  for(let j=0;j<8;j++){
   const q=j*Math.PI/4+.195
   disc(a,grey,Math.sin(q)*.087,-.036+.087*Math.cos(q),.105,.0017,.001,true)
  }
  // Folded foil and short waveguide.
  for(let i=0;i<7;i++){
   const y=.078+i*.0066
   box(a,foil,0,y,.089,.036,.0043,.002).rotation.x=.74
   box(a,0x644320,0,y+.002,.087,.036,.0025,.001).rotation.x=-.65
  }
  for(const d of [-1,1]){
   box(a,0x0b0b0f,.038*d,.098,.091,.004,.061,.041).rotation.y=-d*1.04
   box(a,0x12131a,0,.098+.027*d,.091,.098,.003,.022).rotation.x=d*.42
   box(a,0x030304,.049*d,-.154,.088,.072,.002,.033).rotation.x=-.14
  }
  add(a,new T.PlaneGeometry(.087,.011),vents.material,0,.054,.1045)
  disc(a,green,0,.145,.105,.0025,.005,true)
 }
 const volt=group('volt',desk,.015,.052,.054);box(volt,silver,0,0,0,.293,.059,.191,.006)
 box(volt,0x595557,0,.03,0,.276,.004,.17)
 const knobs:T.Group[]=[]
 for(let i=0;i<5;i++){
  const x=i===4?.071:i*.04-.11,r=i===4?.028:.014
  const k=group('',volt,x,.04,0);disc(k,grey,0,0,0,r,.024);box(k,0xe3e0d9,0,.0125,-r*.55,.0016,.001,.012);knobs.push(k)
  disc(volt,black,x,-.002,.097,.012,.008,true)
 }
 const meters:T.Mesh[]=[]
 for(let i=0;i<8;i++)meters.push(box(volt,i<5?green:orange,.119,.034,.054-i*.014,.008,.002,.006))
 const push=group('push',desk,.435,.048,.045);push.rotation.y=-.08
 box(push,black,0,0,0,.385,.052,.326,.012);box(push,0x11151c,0,.027,-.094,.268,.002,.041)
 for(let i=0;i<9;i++)disc(push,grey,i*.034-.133,.037,-.14,.011,.024)
 const pads:T.Mesh[]=[],palette=[flat(0xd0d5f3),flat(0x52475a),flat(0xff865b),flat(0x638dff)]
 for(let i=0;i<64;i++){
  const p=box(push,palette[i%7===0?2:i%3===0?3:0],(i%8-3.5)*.032,.029,Math.floor(i/8)*.026-.052,.029,.006,.023,.002)
  p.userData.pad=i+1;pads.push(p)
 }
 for(let i=0;i<8;i++)box(push,i%2?grey:blue,-.162,.028,.13-i*.035,.024,.003,.012)
 const mic=group('mic',desk,.338,.202,-.088)
 box(mic,black,0,-.021,-.054,.05,.016,.095,.005)
 box(mic,black,0,-.058,-.017,.044,.086,.013,.004)
 box(mic,grey,0,-.101,-.051,.045,.009,.08,.002)
 disc(mic,grey,0,-.087,-.065,.005,.081)
 disc(mic,black,0,-.061,-.065,.019,.005)
 disc(mic,silver,0,-.131,-.065,.007,.072).rotation.z=1.57
 const join=group('',mic,0,0,0)
 const arm=(p:T.Group,len:number,angle:number)=>{
  p.rotation.z=angle;box(p,black,0,len*.5,0,.053,len,.041,.01)
  wire(p,red,[[.031,0,.015],[.035,len*.47,.019],[.026,len,.017]],.0036)
  for(const i of [.12,.76,.93])box(p,0x1e1e25,.004,len*i,.002,.07,.009,.051,.003)
  wire(p,red,[[.026,len,.017],[.02,len+.025,.018],[-.008,len+.036,.018],[-.035,len+.012,.018]],.0036)
  disc(p,grey,0,0,0,.038,.06,true);disc(p,silver,0,0,.03,.008,.008,true)
 }
 arm(join,.45,-.295);const hinge=group('',join,0,.45,0);arm(hinge,.402,1.48)
 const capsule=group('',hinge,0,.402,0)
 capsule.rotation.z=.19;capsule.rotation.x=.39
 disc(capsule,grey,0,.085,0,.036,.165);disc(capsule,black,0,.144,0,.038,.073)
 add(capsule,new T.TorusGeometry(.069,.003,8,30),black,0,.093,0).rotation.x=Math.PI/2
 for(let i of [-1,1])wire(capsule,black,[[.06*i,.09,0],[.043*i,.04,0],[.072*i,.025,0],[.052*i,.17,0],[.015*i,.205,0]],.003)
 // Fine woven screen with an opaque rim and a separate suspension ring.
 const cloth=new T.MeshStandardMaterial({color:0x101116,roughness:.99,opacity:.83,transparent:true,side:T.DoubleSide})
 disc(capsule,cloth,0,.211,.008,.081,.002)
 add(capsule,new T.TorusGeometry(.081,.003,8,56),black,0,.211,.008).rotation.x=1.57
 for(let j=0;j<20;j++){
  const a=j*Math.PI/10
  disc(capsule,black,Math.cos(a)*.038,.144,Math.sin(a)*.038,.00057,.071)
 }
 disc(capsule,grey,0,.182,0,.038,.002)
 wire(capsule,red,[[0,-.037,.018],[.002,.008,.022],[0,.029,.006],[0,.045,0]],.0036)
 disc(capsule,black,0,.006,0,.011,.037)
 // Each lead has two ends. Preserve the slack coiled on the floor, without letting
 // a long Catmull-Rom span dip through the floorboards or behind the plaster.
 const harness=(m:Mat,nodes:V[],radius=.0035)=>{
  const raw=new T.CatmullRomCurve3(nodes.map(x=>new T.Vector3(...x)))
  const count=nodes.length*(lite?5:9)
  const knots=raw.getPoints(count).map(p=>{p.y=Math.max(p.y,-.744+radius);p.z=Math.max(p.z,-.37);return p})
  add(desk,new T.TubeGeometry(new T.CatmullRomCurve3(knots),count,radius,lite?5:8),m,0,0,0)
 }
 harness(red,[[.341,.212,-.069],[.315,.166,-.077],[.32,.08,-.28],[.28,.032,-.354],[.28,-.04,-.36],[.25,-.32,-.32],[.26,-.59,-.19],[.325,-.727,-.12],[.48,-.738,-.1],[.51,-.738,.08],[.439,-.738,.189],[.28,-.738,.12],[.39,-.737,-.1],[.52,-.72,-.16],[.441,-.735,-.285],[.242,-.738,-.306],[.118,-.72,-.19],[-.018,-.68,-.18],[-.064,-.38,-.333],[-.061,-.076,-.355],[-.071,.012,-.359],[-.079,.054,-.281],[-.106,.037,-.162],[-.122,.05,-.045]],.0042)
 harness(black,[[-.58,.29,-.315],[-.534,.18,-.34],[-.485,.073,-.357],[-.451,-.095,-.36],[-.427,-.448,-.287],[-.367,-.703,-.21],[-.251,-.736,-.18],[-.204,-.701,-.137],[-.093,-.584,-.179],[-.047,-.63,-.173],[-.047,-.656,-.165]],.004)
 harness(black,[[.588,.29,-.314],[.61,.12,-.362],[.55,.006,-.36],[.58,-.275,-.32],[.537,-.604,-.18],[.468,-.721,-.105],[.318,-.716,-.106],[.243,-.578,-.146],[.193,-.625,-.18],[.189,-.656,-.191]],.0041)
 harness(black,[[0,.384,-.25],[.03,.22,-.336],[-.009,.12,-.361],[.017,-.02,-.358],[.014,-.35,-.34],[-.03,-.713,-.284],[-.167,-.729,-.254],[-.246,-.729,-.192],[-.236,-.728,-.079],[-.19,-.724,-.17],[-.24,-.695,-.233],[-.25,-.635,-.216],[-.214,-.623,-.165],[-.159,-.656,-.165]])
 harness(0xd0cec5,[[-.515,.037,-.003],[-.656,.032,.016],[-.783,.025,.201],[-.796,-.032,.22],[-.808,-.665,.235],[-.724,-.73,.385],[-.439,-.727,.315],[-.413,-.715,.218],[-.254,-.729,.238],[-.177,-.736,.08],[-.066,-.667,.06],[.01,-.527,-.061],[.084,-.605,-.168],[.077,-.656,-.191]],.0033)
 harness(black,[[.105,-.72,-.191],[.295,-.739,-.215],[.322,-.715,-.335],[.481,-.727,-.356],[.705,-.735,-.315],[.897,-.738,-.268],[1.015,-.723,-.341],[1.03,-.53,-.393]],.005)
 harness(black,[[-.131,-.72,-.165],[-.26,-.739,-.161],[-.385,-.731,-.265],[-.621,-.736,-.333],[-.831,-.739,-.18],[-1.11,-.72,-.233],[-1.145,-.482,-.382]],.0045)
 for(const [id,x] of [['aiaiai',-.302],['ath',-.153]] as const){
  const set=group(id,desk,x,.21,-.184);set.rotation.x=-.84
  wire(set,black,[[-.052,.008,0],[-.055,.084,0],[0,.126,0],[.055,.084,0],[.052,.008,0]],.008)
  for(let i of [-1,1]){disc(set,id==='ath'?grey:black,i*.047,0,0,.046,.032).rotation.z=1.57;disc(set,black,i*.031,0,0,.043,.018).rotation.z=1.57}
 }
 const buds=group('buds',desk,.019,.19,-.144);box(buds,0xf5f2eb,0,0,0,.062,.032,.039,.014)
 disc(buds,0x969586,0,.001,.02,.0009,.001,true)
 box(buds,black,0,-.009,.019,.009,.002,.001,.00055)
 const lid=box(buds,0xe9e9ee,0,.015,-.004,.062,.014,.036,.006)
 const phone=group('phone',desk,-.205,.031,.18);box(phone,grey,0,0,0,.078,.016,.158,.007)
 for(const k of [-.045,-.024])box(phone,black,-.04,.002,k,.003,.004,.014,.0013)
 box(phone,black,.04,.002,-.029,.003,.004,.021,.0013)
 box(phone,black,0,0,.08,.012,.004,.001,.00075)
 const glass=box(phone,black,0,.008,0,.071,.002,.148,.002)
 box(phone,black,0,.0092,-.064,.023,.001,.006,.001)
 disc(phone,0x1f2332,.008,.01,-.064,.0017,.0007)
 const tape=group('tape',desk,-.087,.0566,.242);box(tape,0x9998a3,0,0,0,.111,.073,.018,.005)
 box(tape,0x17171a,0,.003,0,.103,.057,.02)
 for(let i of [-1,1]){disc(tape,silver,i*.024,0,.011,.014,.002,true);disc(tape,black,i*.024,0,.012,.007,.002,true)}
 box(tape,orange,0,-.02,.011,.09,.003,.002)
 const ring=group('ring',desk,.225,.1828,-.157)
 // A continuous tapered shank. Thickness and side ornament are inferred from the front photograph.
 const pewter=new T.MeshStandardMaterial({color:0xb5b3aa,roughness:.27,metalness:.82})
 const recessMetal=new T.MeshStandardMaterial({color:0x222328,roughness:.38,metalness:.63})
 const shank=new T.PlaneGeometry(1,1,lite?48:100,8),points=shank.attributes.position
 const side=(a:number)=>.0036+.006*Math.pow((1+Math.cos(a))*.5,2)
 const profile=[[.0095,-.87],[.0098,-1],[.0113,-1],[.0116,-.9],[.0116,.9],[.0113,1],[.0098,1],[.0095,.87],[.0095,-.87]]
 for(let j=0;j<points.count;j++){
  const a=points.getX(j)*Math.PI*2,[r,h]=profile[Math.round((points.getY(j)+.5)*8)]
  points.setXYZ(j,Math.sin(a)*r,h*side(a),Math.cos(a)*r)
 }
 shank.computeVertexNormals()
 const burnished=pewter.clone();burnished.side=T.DoubleSide
 add(ring,shank,burnished,0,0,0)
 box(ring,recessMetal,0,0,.0101,.0189,.019,.005,.0024)
 for(const d of [-1,1]){
  const arch=(th:number,dy:number,r:number):V=>[d*Math.sin(th)*r,side(th)*dy,r*Math.cos(th)]
  for(const sign of [-1,1]){
   wire(ring,pewter,Array.from({length:14},(_,j)=>arch(.64+j*.159,sign*.84,.01161)),.00045)
   wire(ring,recessMetal,Array.from({length:13},(_,j)=>arch(.68+j*.136,sign*Math.sin(j*.83)*.57,.01169)),.00066)
   wire(ring,pewter,Array.from({length:13},(_,j)=>arch(.68+j*.136,sign*Math.sin(j*.83)*.57,.01219)),.00027)
  }
  for(let i=0;i<3;i++){const p=arch(.93+.51*i,0,.0117);add(ring,new T.OctahedronGeometry(.00139),pewter,...p)}
 }
 const tex=await new T.TextureLoader().loadAsync(base+'art/leon.webp');tex.colorSpace=T.SRGBColorSpace
 tex.repeat.set(.434,.485);tex.offset.set(.208,.198);tex.anisotropy=4
 const seal=new T.MeshStandardMaterial({map:tex,color:0xfff9ea,bumpMap:tex,bumpScale:.0011,roughness:.38,metalness:.24,displacementMap:tex,displacementScale:.00066})
 const face=new T.PlaneGeometry(.0176,.0176,lite?36:96,lite?36:96)
 const xy=face.attributes.position
 for(let i=0;i<xy.count;i++){
  const x=xy.getX(i),y=xy.getY(i),f=Math.min(1,.0088/Math.hypot(x,y))
  xy.setXY(i,x*f,y*f);face.attributes.uv.setXY(i,.5+x*f/.0176,.5+y*f/.0176)
 }
 add(ring,face,seal,0,0,.01264)
 add(ring,new T.TorusGeometry(.00884,.00049,9,72),pewter,0,0,.0128)
 const logo=group('logo',studio,-.405,.68,-.14)
 const svg=await new SVGLoader().loadAsync(base+'art/visionoir.svg')
 for(const path of svg.paths)for(const shape of SVGLoader.createShapes(path)){
  const g=new T.ExtrudeGeometry(shape,{depth:51,bevelEnabled:true,bevelSize:3,bevelThickness:4,bevelSegments:2});g.center();g.scale(.00022,-.00022,.00022)
  add(logo,g,new T.MeshStandardMaterial({color:0xf5cba1,emissive:0x91634a,metalness:.25,roughness:.27}),0,0,0)
 }
 const mir=group('mirror',scene,-1.03,-.1491,-1.778);mir.rotation.x=-.105
 const ivory=new T.MeshStandardMaterial({color:0xe1c494,metalness:.18,roughness:.43})
 box(mir,0x211c22,0,0,-.035,.689,1.188,.06,.016)
 for(const d of [-1,1]){
  box(mir,ivory,d*.324,0,0,.039,1.192,.04,.008)
  box(mir,ivory,0,d*.578,0,.68,.039,.041,.008)
  box(mir,silver,d*.309,0,.022,.005,1.119,.005)
  box(mir,silver,0,d*.559,.022,.619,.005,.005)
 }
 const ripple=pool(mir,lite,reduced)
 const sponsor=group('sponsor',scene,1.87,.52,1.344);sponsor.rotation.y=-Math.PI/2
 box(sponsor,0x08090c,0,0,0,.434,.272,.092,.012)
 const plaque=surface(512,144);plaque.ctx.fillStyle='#21232a';plaque.ctx.fillRect(0,0,512,144);plaque.ctx.font='38px monospace';plaque.ctx.fillStyle='#f7f0e5';plaque.ctx.fillText('CM   /   +',136,82)
 box(sponsor,plaque.material,0,.004,.049,.35,.095,.006)
 group('bed',scene,-1.17,.08,.05);group('rack',scene,1.79,.032,1.68)
 const furnishings=await interior(scene,targets,lite,reduced)
 const orangeLight=new T.PointLight(0xff4801,.22,1.15),under=new T.PointLight(0x092dff,1.26,1.6)
 orangeLight.position.set(.29,.262,-.29);under.position.set(.12,-.35,-.1);studio.add(orangeLight,under)
 const strip=group('',desk,0,0,0);box(strip,blue,0,-.035,.12,1.26,.009,.009)

 // Sheltered floor and wall receive much less daylight than the exposed plaster.
 const alcove=falloff(0x06051a,.82);alcove.blending=T.NormalBlending
 add(desk,new T.PlaneGeometry(1.96,1.18),alcove,0,-.17,-.398).renderOrder=-2
 add(desk,new T.PlaneGeometry(2.37,1.18),alcove,0,-.7446,-.015).rotation.x=-Math.PI*.5
 const ambient=new T.HemisphereLight(0xffeee0,0x9c9bda,1.86),fill=new T.DirectionalLight(0xffe6d6,1.27)
 fill.position.set(.366,1.46,-1.7);fill.castShadow=true
 fill.shadow.mapSize.set(lite?1024:2048,lite?1024:2048)
 Object.assign(fill.shadow.camera,{left:-2.75,right:2.75,top:2.25,bottom:-2.25,near:.05,far:6})
 fill.shadow.camera.updateProjectionMatrix();fill.shadow.bias=-.0002;fill.shadow.normalBias=.003
 scene.add(ambient,fill)
 // Separate connector barrels, strain reliefs, vents and front-panel markings.
 const dialText=surface(1200,620)
 const dc=dialText.ctx
 dc.fillStyle='#575658';dc.fillRect(0,0,1200,620)
 dc.font='600 17px sans-serif';dc.fillStyle='#f9edce';dc.textAlign='center'
 for(let i=0;i<5;i++){
  const x=i===4?908:122+i*174
  dc.fillText(i===4?'MONITOR':'INPUT   0'+(i+1),x,509)
  for(let j=0;j<21;j++){
   const yaw=(j/20-.5)*4.59
   dc.beginPath();dc.arc(x+Math.sin(yaw)*(i===4?137:78),310-Math.cos(yaw)*(i===4?137:78),j%5===0?4:2,0,Math.PI*2);dc.fill()
  }
 }
 dc.textAlign='left';dc.font='bold 30px sans-serif';dc.fillText('VOLT    /    476P',44,68)
 dc.font='16px sans-serif';dc.fillText('STEREO    •    MONITOR',809,67)
 box(volt,new T.MeshStandardMaterial({map:dialText.map,roughness:.48}),0,.0321,0,.276,.0005,.169)
 for(const x of [-.143,.143])box(volt,0x825944,x,0,0,.011,.061,.192,.003)
 for(let i=0;i<5;i++){
  const x=i===4?.071:i*.04-.11
  add(volt,new T.TorusGeometry(.012,.002,8,24),i===4?silver:grey,x,-.002,.102)
  for(const a of [0,2.1,4.2])disc(volt,0xaaa183,x+Math.cos(a)*.005,-.002+Math.sin(a)*.005,.101,.0015,.002,true)
 }
 for(const x of [-.119,.12])for(const y of [-.019,.02])disc(volt,grey,x,y,.095,.002,.003,true)
 for(let j=0;j<2;j++){
  const x=.097+j*.025
  disc(volt,silver,x,-.007,.106,.007,.024,true)
  disc(volt,black,x,-.007,.122,.006,.016,true)
  wire(desk,black,[[.015+x,.045,.182],[.115+x*.22,.027,.217+j*.018],[.236,.028,.235+j*.018],[.203,.025,-.05],[.181,.037,-.147],[.091,.066,-.125],[.098,.041,-.044]],.0033)
 }
 harness(black,[[-.573,.044,.014],[-.691,.038,.071],[-.77,.028,.24],[-.815,-.07,.2],[-.8,-.664,.073],[-.645,-.718,.264],[-.514,-.724,.09],[-.48,-.737,-.012],[-.392,-.73,-.112],[-.25,-.725,-.165]],.0038)
 wire(desk,grey,[[-.179,.191,-.141],[-.191,.169,.025],[-.265,.042,.071],[-.136,.032,.144],[-.118,.032,.028]],.002)
 wire(desk,black,[[-.454,.032,.003],[-.291,.031,.065],[-.236,.043,-.043],[-.167,.05,.034],[-.128,.045,.042]],.003)
 for(const j of [-1,1]){
  const plug=group('',desk,j<0?-.131:.105,-.723,j<0?-.165:-.191)
  box(plug,black,0,0,0,.248,.041,.067,.013)
  for(let i=0;i<4;i++){disc(plug,grey,(i-1.5)*.056,.022,0,.019,.003)
   if(i%2)box(plug,i===1&&j>0?0xe7e3dd:grey,(i-1.5)*.056,.045,0,.029,.045,.031,.005)
  }
  disc(plug,orange,.113,.024,0,.003,.003)
 }
 const ledMat=new T.MeshBasicMaterial({color:new T.Color(.48,2.8,9.3)})
 const ledPath:V[]=[[-.88,.124,-.359],[-.28,.176,-.352],[.62,.31,-.354],[1.12,.47,-.35],[1.01,.739,-.353],[.48,1.26,-.357]]
 wire(strip,0x54525a,ledPath,.0011)
 const cord=new T.CatmullRomCurve3(ledPath.map(p=>new T.Vector3(...p)))
 for(let i=0;i<=67;i++){const p=cord.getPointAt(i/67);disc(strip,ledMat,p.x,p.y,p.z,.004,.006,true)}
 // Soft pools on the plaster, with the lamp stem and optical head distinct from the spill.
 wire(lamp,black,[[.016,-.099,.129],[.022,-.05,.139],[.011,-.014,.14],[0,.01,.139]],.0033)
 const spot=group('',lamp,0,.01,.14);spot.rotation.x=-.64
 disc(spot,black,0,0,0,.014,.025);disc(spot,flat(0xffb03f),0,.013,0,.011,.002)
 function falloff(color:number,alpha:number){
  const spot=surface(128,128),c=spot.ctx
  const glow=c.createRadialGradient(64,64,0,64,64,64)
  for(const [d,a] of [[0,1],[.12,.84],[.36,.41],[.7,.095],[1,0]])glow.addColorStop(d,'rgba(255,255,255,'+a+')')
  c.fillStyle=glow;c.fillRect(0,0,128,128)
  const m=spot.material;m.color.setHex(color);m.transparent=true;m.depthWrite=false;m.blending=T.AdditiveBlending;m.opacity=alpha;m.toneMapped=false;m.userData.spill=true
  return m
 }
 const amber=falloff(0xff5707,.84),ice=falloff(0x051cf9,.97)
 amber.blending=ice.blending=T.NormalBlending
 add(lamp,new T.PlaneGeometry(.63,.43),amber,-.032,.073,-.066)
 add(strip,new T.PlaneGeometry(1.62,1.61),ice,.061,-.29,-.396)
 add(strip,new T.PlaneGeometry(1.26,.53),ice,.01,-.743,-.123).rotation.x=-Math.PI*.5
 const beam=surface(224,256),ctx=beam.ctx
 for(let y=0;y<256;y++){
  const t=y/255,r=108-88*t
  const gradient=ctx.createLinearGradient(112-r,0,112+r,0)
  for(const [d,a] of [[0,0],[.12,.43],[.37,.93],[.5,1],[.63,.93],[.88,.43],[1,0]]){
   gradient.addColorStop(d,'rgba(255,255,255,'+a*Math.min(1,t*1.7,(1-t)*9)+')')
  }
  ctx.fillStyle=gradient;ctx.fillRect(0,y,224,1)
 }
 Object.assign(beam.material,{transparent:true,depthWrite:false,toneMapped:false})
 beam.material.color.setHex(0xff6902);beam.material.userData.spill=true
 add(lamp,new T.PlaneGeometry(.402,.37),beam.material,-.019,.143,-.064).renderOrder=1
 const aura=falloff(0x329eff,.86),diodes:T.BufferGeometry[]=[]
 for(let i=0;i<=67;i++){
  const p=cord.getPointAt(i/67)
  diodes.push(new T.PlaneGeometry(.038,.038).translate(p.x,p.y,p.z+.004))
 }
 add(strip,mergeGeometries(diodes),aura,0,0,0);diodes.forEach(g=>g.dispose())
 for(const x of [-.588,.588]){
  const underSpeaker=group('',desk,x,.178,-.219)
  box(underSpeaker,0x202129,0,0,0,.234,.022,.205,.004)
 }
 const tapeLabel=surface(1000,470),lc=tapeLabel.ctx
 lc.fillStyle='#beb8a8';lc.fillRect(0,0,1000,470);lc.fillStyle='#232329';lc.fillRect(0,326,1000,148)
 lc.font='bold 57px monospace';lc.fillText('ETNA SONICA',42,82);lc.font='38px monospace';lc.fillText('DATA SISMIC   #01',533,84)
 lc.fillStyle='#ece4d3';lc.font='32px monospace';lc.fillText('A     /     MATTEO NASINI',33,404)
 box(tape,new T.MeshStandardMaterial({map:tapeLabel.map,roughness:.37}),0,.0001,.0104,.102,.056,.0006)
 for(let d of [-1,1]){
  add(tape,new T.TorusGeometry(.013,.0013,6,40),black,.024*d,0,.0127)
  for(let j=0;j<8;j++)box(tape,grey,.024*d+Math.cos(j*.785)*.009,Math.sin(j*.785)*.009,.013,.003,.003,.0009)
  for(const x of [-.046,.046])disc(tape,black,x,.026*d,.011,.002,.002,true)
 }
 // The back is readable after a physical half turn, including by keyboard.
 const backLabel=surface(1000,470),bc=backLabel.ctx
 bc.fillStyle='#25242a';bc.fillRect(0,0,1000,470)
 bc.fillStyle='#d5cec2';bc.fillRect(18,16,964,296);bc.fillStyle='#17181d'
 bc.font='600 55px monospace';bc.fillText('B',46,80);bc.textAlign='center'
 bc.fillText('3   1   4   2',500,82)
 bc.fillStyle='#efe8d4';bc.font='36px monospace';bc.fillText('ETNA SONICA   /   01',500,412)
 const B=new T.MeshStandardMaterial({map:backLabel.map,roughness:.42})
 add(tape,new T.PlaneGeometry(.102,.056),B,0,0,-.0103).rotation.y=Math.PI
 for(let d of [-1,1]){
  const x=d*.024
  disc(tape,black,x,0,-.011,.0135,.001,true)
  disc(tape,silver,x,0,-.012,.007,.001,true)
  disc(tape,black,x,0,-.013,.0035,.001,true)
  for(let j=0;j<6;j++){
   const a=j*Math.PI/3
   box(tape,0xeee9dd,x+.005*Math.cos(a),.005*Math.sin(a),-.013,.0016,.0016,.001).rotation.z=a
  }
  add(tape,new T.TorusGeometry(.013,.0007,6,36),grey,x,0,-.012)
  for(const y of [-.03,.03])disc(tape,grey,x*1.97,y,-.009,.0018,.002,true)
 }
 box(tape,black,0,0,-.011,.016,.009,.002,.001)
 for(let i=-2;i<=2;i++)box(tape,0xdbd6c6,i*.003,0,-.0121,.00038,.004,.0002)
 const controller=surface(1120,146),pc=controller.ctx
 pc.fillStyle='#10141c';pc.fillRect(0,0,1120,146)
 for(let i=0;i<8;i++){pc.fillStyle=['#b8e4d8','#a6c8fe','#e7986c'][i%3];pc.fillRect(11+136*i,12,124,10);pc.font='24px monospace';pc.fillText(['Kick','Bass','Tape','Air','Chord','LFO','Verb','Main'][i],18+136*i,56)
  for(let j=0;j<36;j++)pc.fillRect(14+i*136+j*3,96,2,Math.sin(j*j*.34+i)*25)
 }
 box(push,controller.material,0,.029,-.094,.268,.002,.041)
 for(let i=0;i<8;i++){
  for(const d of [-1,1])box(push,i%4===0?0xc5c7aa:grey,(i-3.5)*.032,.029,d<0?-.065:.148,.028,.004,.006,.001)
  for(let j=0;j<2;j++)box(push,grey,.147+j*.023,.029,.117-i*.025,.016,.004,.016,.004)
 }
 for(const id of ['ath','aiaiai'])for(const d of [-1,1]){
  const p=targets[id]
  const cushion=add(p,new T.TorusGeometry(.035,.011,10,36),0x212026,.014*d,0,0)
  cushion.rotation.y=1.57;cushion.scale.y=1.08
  wire(p,grey,[[.061*d,.018,-.024],[.072*d,.036,.0],[.056*d,.103,.015],[0,.144,.012]],.004)
 }
 for(let i=0;i<14;i++)add(capsule,new T.TorusGeometry(.038,.00075,4,36),grey,0,.114+i*.0048,0).rotation.x=1.57
 for(let j=0;j<6;j++){
  const a=j*1.047,b=a+1.57
  wire(capsule,grey,[[Math.cos(a)*.069,.093,Math.sin(a)*.069],[.05*Math.cos(b),.15,.05*Math.sin(b)],[.05*Math.cos(a),.045,.05*Math.sin(a)]],.0018)
 }
 const shadow=surface(128,128);let shade=shadow.ctx.createRadialGradient(64,64,1,64,64,64);shade.addColorStop(0,'#000e');shade.addColorStop(1,'#0000');shadow.ctx.fillStyle=shade;shadow.ctx.fillRect(0,0,128,128);shadow.material.transparent=true;shadow.material.depthWrite=false;shadow.material.userData.spill=true
 for(let [x,z,w,h] of [[-.43,.09,.55,.37],[.02,.063,.48,.29],[.43,.04,.6,.51],[-.09,.24,.21,.08]])add(desk,new T.PlaneGeometry(w,h),shadow.material,x,.021,z).rotation.x=-1.57
 for(const [x,z] of [[-.131,-.165],[.105,-.191]])add(desk,new T.PlaneGeometry(.505,.181),shadow.material,x,-.744,z).rotation.x=-Math.PI*.5
 const contact=add(desk,new T.PlaneGeometry(.048,.04),shadow.material,.225,.1728,-.157)
 contact.rotation.x=-Math.PI*.5
 const frozen=new Set<T.Object3D>([...Object.values(targets),join,hinge,capsule,laptop,lid,glass,...cones,...knobs,...meters,...pads,...playable,strip])
 // Merge rigid parts by material within each independent pivot.
 const batches=new Map<T.Object3D,Map<T.Material,T.Mesh[]>>()
 studio.updateMatrixWorld(true)
 studio.traverse(obj=>{
  if(obj instanceof T.Mesh&&obj.material.userData?.spill)obj.layers.set(1)
  if(!(obj instanceof T.Mesh)||frozen.has(obj)||Array.isArray(obj.material)||obj.material.transparent)return
  let root=obj.parent!;while(root!==studio&&!frozen.has(root))root=root.parent!
  if(!batches.has(root))batches.set(root,new Map())
  const group=batches.get(root)!;if(!group.has(obj.material))group.set(obj.material,[])
  group.get(obj.material)!.push(obj)
 })
 batches.forEach((sets,pivot)=>sets.forEach((meshes,m)=>{
  if(meshes.length<2)return
  let inv=pivot.matrixWorld.clone().invert()
  const geo=meshes.map(o=>{const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(inv.clone().multiply(o.matrixWorld));return g})
  const merged=mergeGeometries(geo);if(!merged)return
  add(pivot,merged,m,0,0,0)
  for(const o of meshes){o.removeFromParent();o.geometry.dispose()}geo.forEach(g=>g.dispose())
 }))
 studio.traverse(o=>{if(o instanceof T.Mesh&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true}})
 let night=false,tray=false,lit=false,tilt=false,lift='',activePad=-1,padTime=0,opened=false,turned=0,spun=0,vol=.62
 function act(id:string,value?:number){
  if(id==='note'&&value!==undefined){pressed=value;release=performance.now()+165}
  if(id==='desk'||id==='key'){tray=!tray;if(!tray&&lift==='mouse')lift=''}
  if(id==='mouse')tray=true
  if(id==='lamp'||id==='bed')night=!night
  if(id==='mic')tilt=!tilt
  if(id==='phone'){lit=!lit;glass.material=mat(lit?blue:black)}
  if(id==='buds')opened=!opened
  if(id==='tape')turned+=Math.PI
  if(id==='ring')spun+=Math.PI/3
  if(id==='volt'&&value!==undefined)vol=value
  if(id==='push'&&value){activePad=value-1;padTime=performance.now()+240}
  if(['ath','aiaiai','mouse'].includes(id))lift=lift===id?'':id
  if(id==='mac'||id==='monitor'){left.emissiveIntensity=1.22;right.emissiveIntensity=1.22}
 }
 const lcdBounds=new T.Frustum(),viewProjection=new T.Matrix4()
 const ease=(a:number,b:number,dt:number)=>reduced?b:T.MathUtils.damp(a,b,9,dt)
 function tick(dt:number,c:T.Camera,visible:boolean){
  const now=performance.now(),music=playing()&&!reduced
  if(!reduced&&visible)logo.rotation.y+=dt*.46
  strip.visible=!night;ambient.intensity=ease(ambient.intensity,night?.56:1.86,dt);fill.intensity=night?.28:1.27
  finish.light.value=ease(finish.light.value,night?.16:1,dt)
  beam.material.opacity=.88*finish.light.value
  amber.opacity=night?.37:.89;orangeLight.intensity=night?.22:.51;under.intensity=night?.35:2.52
  playable.forEach((k,i)=>k.position.y=ease(k.position.y,i===pressed&&now<release?-.0038:0,dt))
  mouse.rotation.y=ease(mouse.rotation.y,lift==='mouse'?.74:0,dt)
  if(!reduced&&!lift&&mouse.position.y<.011)mouse.rotation.y=0
  const raise=lift==='mouse'&&(reduced||keyTray.position.z>.433)
  mouse.position.y=ease(mouse.position.y,raise?.072:.01,dt)
  keyTray.position.z=ease(keyTray.position.z,tray||mouse.position.y>.016?.45:.16,dt)
  join.rotation.z=ease(join.rotation.z,tilt?-.065:-.295,dt);hinge.rotation.z=ease(hinge.rotation.z,tilt?1.41:1.48,dt)
  lid.rotation.x=ease(lid.rotation.x,opened?-1.27:0,dt);lid.position.y=opened?.031:.015
  tape.rotation.y=ease(tape.rotation.y,turned,dt);ring.rotation.y=ease(ring.rotation.y,spun,dt)
  for(let id of ['ath','aiaiai'])targets[id].position.y=ease(targets[id].position.y,id===lift?.31:.21,dt)
  cones.forEach(cone=>cone.scale.z=music?1+Math.sin(now*.041)*.048:1)
  knobs.forEach(k=>k.rotation.y=vol*-4.7)
  meters.forEach((m,i)=>m.visible=i<vol*(music?7+Math.sin(now*.01):8))
  pads.forEach((p,i)=>{let hit=i===activePad&&now<padTime;p.position.y=hit?.026:.029;p.material=hit?green:palette[i%7===0?2:i%3===0?3:0]})
  lcdBounds.setFromProjectionMatrix(viewProjection.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse))
  if(lcdBounds.intersectsObject(builtIn)||lcdBounds.intersectsObject(external))updateLCD()
  ripple(dt,c);furnishings(dt,c,night)
 }
 return {targets,tick,act,revealTray:()=>{tray=true}}
}
