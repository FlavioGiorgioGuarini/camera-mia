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
 const backpack=group('bag',scene,-.54,-.453,-1.628)
 box(backpack,0x1e202b,0,0,0,.265,.432,.197,.069)
 box(backpack,0x2a2a34,0,-.066,.099,.216,.177,.084,.036)
 wire(backpack,0x13121a,[[-.067,.181,0],[-.049,.267,0],[.05,.267,0],[.067,.18,0]],.012)
 box(backpack,0x9a6e42,0,-.013,.142,.066,.028,.01)
 const desk=group('desk',studio,0,0,0)
 box(desk,new T.MeshStandardMaterial({color:0x101014,roughness:.32,metalness:.18}),0,0,0,1.57,.04,.68,.007);box(desk,black,0,.16,-.22,1.49,.025,.21,.005)
 for(const x of [-.694,.694]){box(desk,black,x,-.37,0,.06,.74,.57);box(desk,black,x*.84,.09,-.22,.066,.15,.17)}
 box(desk,black,0,.09,-.23,.22,.14,.12)
 const keyTray=group('key',desk,0,-.086,.16)
 box(keyTray,0x1b1921,0,-.026,0,1.32,.022,.34,.005)
 box(keyTray,black,0,.001,0,.446,.024,.15,.009)
 box(keyTray,red,0,.001,.076,.435,.009,.002)
 const mouse=group('mouse',keyTray,.357,.01,.015)
 const dome=add(mouse,new T.SphereGeometry(.041,20,14),grey,0,.01,0);dome.scale.set(.92,.63,1.42)
 disc(mouse,silver,0,.032,-.02,.013,.008).rotation.z=1.57
 for(const x of [-1,1]){
  wire(mouse,0x15161a,[[x*.005,.035,-.007],[x*.009,.032,-.026],[x*.009,.023,-.046],[x*.011,.009,-.057]],.00074)
  box(mouse,black,x*.031,.016,-.016,.005,.009,.021,.002)
 }
 disc(mouse,grey,-.031,.02,.006,.008,.014).rotation.x=1.571
 const mac=group('mac',desk,-.435,.036,.093);mac.rotation.y=.148
 box(mac,silver,0,0,0,.325,.016,.228,.008)
 const laptop=group('',mac,0,.009,-.106);laptop.rotation.x=-.19
 box(laptop,black,0,.105,0,.325,.213,.008,.004)
 box(mac,0x88868a,0,.009,.064,.148,.002,.081,.003)
 function keys(p:T.Group,rows:number,cols:number,step:number){
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
   box(p,cols===20&&j===rows-1&&i>4&&i<10?red:black,(i-cols/2+.5)*step,.014,(j-rows/2+.5)*step,step*.86,.011,step*.84)
   box(p,j===2&&cols===20?blue:0xd9d8e0,(i-cols/2+.5)*step,.020,(j-rows/2+.5)*step,step*.2,.0007,.001)
  }
 }
 keys(group('',mac,0,-.004,-.04),6,16,.0186);keys(keyTray,6,20,.021)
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
 const left=surface(710,425),right=surface(1000,556)
 box(laptop,left.material,0,.107,.005,.311,.189,.002);add(monitor,bow(new T.PlaneGeometry(.608,.336,48,1)),right.material,0,.002,.0139)
 for(const x of [-.148,.148])for(let i=0;i<38;i++)
  box(mac,0x44454a,x,.009,-.092+i*.00262,.009,.0004,.00089)
 box(laptop,black,0,.2,.006,.034,.007,.001)
 disc(laptop,0x292a42,0,.2,.007,.0013,.0009,true)
 function preview(a:string,b:string){
  for(let [surf,title,idx] of [[left,a,0],[right,b,1]] as const){
   let ctx=surf.ctx,w=ctx.canvas.width,h=ctx.canvas.height
   ctx.fillStyle=idx?'#15131c':'#0a1427';ctx.fillRect(0,0,w,h)
   ctx.fillStyle='#b9baca';ctx.font='20px monospace';ctx.fillText('CM   /   0'+(idx+1),32,48);ctx.fillText(title.slice(0,36),32,h-36)
   ctx.strokeStyle=idx?'#ff6e3c':'#699eff';ctx.lineWidth=2
   for(let i=0;i<124;i++){ctx.beginPath()
    if(idx){let amp=8+Math.abs(Math.sin(i*.22)*Math.cos(i*.072))*100+Math.cos(i*i)*12;ctx.moveTo(i*7+69,h/2-amp);ctx.lineTo(i*7+69,h/2+amp)}
    else ctx.ellipse(w/2,h/2,112,Math.abs(105*Math.sin(i/15)),i*.072,0,Math.PI*2)
    ctx.stroke()
   }surf.map.needsUpdate=true
  }
 }
 preview('ARCHIVE','FILO DI RITORNO    /    080')
 const adam=group('adam',desk,.588,.349,-.219),cones:T.Mesh[]=[]
 for(const dir of [-1,1]){
  const a=group('',adam,.588*(dir-1),0,0);a.rotation.y=-dir*.2
  box(a,black,0,0,0,.208,.346,.205,.012)
  disc(a,0x1b1b20,0,-.043,.105,.087,.01,true)
  const cone=add(a,new T.SphereGeometry(.074,32,18),0x2a292e,0,-.043,.11);cone.scale.z=.18;cones.push(cone)
  add(a,new T.TorusGeometry(.074,.006,8,36),black,0,-.043,.113)
  disc(a,black,0,-.043,.122,.028,.01,true);box(a,0x030407,0,.09,.106,.094,.069,.009,.004)
  for(let i=0;i<6;i++)box(a,0xb9883e,0,.07+i*.008,.111,.039,.004,.001)
  disc(a,green,0,.145,.105,.0025,.005,true)
  for(const x of [-.048,.048])box(a,0x020205,x,-.144,.105,.072,.022,.004)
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
 const mic=group('mic',desk,.365,.19,-.156)
 const join=group('',mic,0,0,0)
 const arm=(p:T.Group,len:number,angle:number)=>{
  p.rotation.z=angle;box(p,black,0,len*.5,0,.053,len,.041,.01)
  wire(p,red,[[.031,0,.015],[.035,len*.47,.019],[.026,len,.017]],.0036)
  disc(p,grey,0,0,0,.038,.06,true);disc(p,silver,0,0,.03,.008,.008,true)
 }
 arm(join,.45,-.41);const hinge=group('',join,0,.45,0);arm(hinge,.465,1.55)
 const capsule=group('',hinge,0,.465,0)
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
 wire(mic,red,[[0,0,0],[.073,-.23,-.04],[.06,-.78,-.16],[-.42,-.8,-.165],[-.34,-.16,-.122],[-.47,-.145,.21]],.004)
 for(let i=0;i<7;i++)wire(desk,black,[[-.56+i*.148,.175,-.21],[-.51+i*.12,.058,-.29],[-.38+i*.12,-.65,-.29],[-.38+i*.12,-.72,.05+i*.02],[.13,-.72,-.16]],.004)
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
 const tape=group('tape',desk,-.087,.059,.242);box(tape,0x9998a3,0,0,0,.111,.073,.018,.005)
 box(tape,0x17171a,0,.003,0,.103,.057,.02)
 for(let i of [-1,1]){disc(tape,silver,i*.024,0,.011,.014,.002,true);disc(tape,black,i*.024,0,.012,.007,.002,true)}
 box(tape,orange,0,-.02,.011,.09,.003,.002)
 const ring=group('ring',desk,.225,.203,-.166)
 let band=add(ring,new T.TorusGeometry(.021,.006,16,52),silver,0,0,0);band.rotation.y=Math.PI/2
 const tex=await new T.TextureLoader().loadAsync(base+'art/leon.webp');tex.colorSpace=T.SRGBColorSpace;tex.repeat.set(.425,.42);tex.offset.set(.285,.245)
 disc(ring,silver,0,0,.021,.024,.008,true);add(ring,new T.CircleGeometry(.022,48),new T.MeshBasicMaterial({map:tex}),0,0,.029)
 const logo=group('logo',studio,-.405,.68,-.14)
 const svg=await new SVGLoader().loadAsync(base+'art/visionoir.svg')
 for(const path of svg.paths)for(const shape of SVGLoader.createShapes(path)){
  const g=new T.ExtrudeGeometry(shape,{depth:51,bevelEnabled:true,bevelSize:3,bevelThickness:4,bevelSegments:2});g.center();g.scale(.00022,-.00022,.00022)
  add(logo,g,new T.MeshStandardMaterial({color:0xf5cba1,emissive:0x91634a,metalness:.25,roughness:.27}),0,0,0)
 }
 const mir=group('mirror',scene,-1.03,-.15,-1.778);mir.rotation.x=-.105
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
 const orangeLight=new T.PointLight(0xff5508,.22,1.15),under=new T.PointLight(0x124bff,1.26,1.6)
 orangeLight.position.set(.29,.262,-.29);under.position.set(.12,-.35,-.1);studio.add(orangeLight,under)
 const strip=group('',desk,0,0,0);box(strip,blue,0,-.035,.12,1.26,.009,.009)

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
  wire(desk,black,[[.015+x,.045,.182],[.115+x*.22,.027,.217+j*.018],[.236,.028,.235+j*.018],[.202,.028,-.135],[.06,-.34,-.347]],.0033)
 }
 wire(desk,black,[[-.573,.044,.014],[-.691,.038,.071],[-.77,.028,.24],[-.815,-.07,.2],[-.8,-.664,.073],[-.645,-.718,.264],[-.514,-.724,.09]],.0038)
 wire(desk,grey,[[-.179,.191,-.141],[-.191,.169,.025],[-.265,.042,.071],[-.136,.032,.144],[-.118,.032,.028]],.002)
 wire(desk,black,[[-.454,.032,.003],[-.291,.031,.065],[-.236,.043,-.043],[-.169,.05,-.015],[-.162,-.31,-.347]],.003)
 for(const j of [-1,1]){
  const plug=group('',desk,.206*j,-.695,.056*j)
  box(plug,black,0,0,0,.248,.041,.067,.013)
  for(let i=0;i<4;i++){disc(plug,grey,(i-1.5)*.056,.022,0,.019,.003)
   if(i%2)box(plug,i===1?0xe7e3dd:grey,(i-1.5)*.056,.045,0,.029,.045,.031,.005)
  }
  disc(plug,orange,.113,.024,0,.003,.003)
 }
 const ledMat=new T.MeshBasicMaterial({color:new T.Color(1,2.7,6.1)})
 const ledPath:V[]=[[-.88,.124,-.359],[-.28,.176,-.352],[.62,.31,-.354],[1.12,.47,-.35],[1.01,.739,-.353],[.48,1.26,-.357]]
 wire(strip,0x54525a,ledPath,.0011)
 const cord=new T.CatmullRomCurve3(ledPath.map(p=>new T.Vector3(...p)))
 for(let i=0;i<=67;i++){const p=cord.getPointAt(i/67);disc(strip,ledMat,p.x,p.y,p.z,.004,.006,true)}
 for(const x of [-.588,.588]){
  const underSpeaker=group('',desk,x,.176,-.219)
  box(underSpeaker,0x202129,0,0,0,.234,.022,.205,.004)
 }
 for(const a of adam.children){
  if(!(a instanceof T.Group))continue
  for(let j=0;j<8;j++){
   const q=j*Math.PI/4;disc(a,grey,Math.sin(q)*.081,-.043+.081*Math.cos(q),.112,.0025,.001,true)
  }
  for(const d of [-1,1])box(a,0x070709,.05*d,-.146,.11,.06,.02,.004,.002)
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
 const shadow=surface(128,128);let shade=shadow.ctx.createRadialGradient(64,64,1,64,64,64);shade.addColorStop(0,'#000e');shade.addColorStop(1,'#0000');shadow.ctx.fillStyle=shade;shadow.ctx.fillRect(0,0,128,128);shadow.material.transparent=true;shadow.material.depthWrite=false
 for(let [x,z,w,h] of [[-.43,.09,.55,.37],[.02,.063,.48,.29],[.43,.04,.6,.51],[-.09,.24,.21,.08]])add(desk,new T.PlaneGeometry(w,h),shadow.material,x,.021,z).rotation.x=-1.57
 const frozen=new Set<T.Object3D>([...Object.values(targets),join,hinge,capsule,laptop,lid,glass,...cones,...knobs,...meters,...pads,strip])
 // Merge rigid parts by material within each independent pivot.
 const batches=new Map<T.Object3D,Map<T.Material,T.Mesh[]>>()
 studio.updateMatrixWorld(true)
 studio.traverse(obj=>{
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
  if(id==='desk'||id==='key')tray=!tray
  if(id==='lamp'||id==='bed')night=!night
  if(id==='mic')tilt=!tilt
  if(id==='phone'){lit=!lit;glass.material=mat(lit?blue:black)}
  if(id==='buds')opened=!opened
  if(id==='tape')turned+=Math.PI
  if(id==='ring')spun+=Math.PI/3
  if(id==='volt'&&value!==undefined)vol=value
  if(id==='push'&&value){activePad=value-1;padTime=performance.now()+240}
  if(['ath','aiaiai','mouse'].includes(id))lift=lift===id?'':id
  if(id==='mac'||id==='monitor'){left.material.color.setScalar(1.22);right.material.color.setScalar(1.22)}
 }
 const ease=(a:number,b:number,dt:number)=>reduced?b:T.MathUtils.damp(a,b,9,dt)
 function tick(dt:number,c:T.Camera,visible:boolean){
  const now=performance.now(),music=playing()&&!reduced
  if(!reduced&&visible)logo.rotation.y+=dt*.46
  strip.visible=!night;ambient.intensity=ease(ambient.intensity,night?.56:1.86,dt);fill.intensity=night?.28:1.27
  orangeLight.intensity=night?.32:.63;under.intensity=night?.35:2.22
  keyTray.position.z=ease(keyTray.position.z,tray?.45:.16,dt)
  join.rotation.z=ease(join.rotation.z,tilt?-.12:-.41,dt);hinge.rotation.z=ease(hinge.rotation.z,tilt?1.49:1.55,dt)
  lid.rotation.x=ease(lid.rotation.x,opened?-1.27:0,dt);lid.position.y=opened?.031:.015
  tape.rotation.y=ease(tape.rotation.y,turned,dt);ring.rotation.y=ease(ring.rotation.y,spun,dt)
  for(let id of ['ath','aiaiai','mouse'])targets[id].position.y=ease(targets[id].position.y,id===lift?.31:id==='mouse'?.01:.21,dt)
  cones.forEach(cone=>cone.scale.z=music?.2+Math.sin(now*.041)*.053:.18)
  knobs.forEach(k=>k.rotation.y=vol*-4.7)
  meters.forEach((m,i)=>m.visible=i<vol*(music?7+Math.sin(now*.01):8))
  pads.forEach((p,i)=>{let hit=i===activePad&&now<padTime;p.position.y=hit?.026:.029;p.material=hit?green:palette[i%7===0?2:i%3===0?3:0]})
  ripple(dt,c);furnishings(dt,c,night)
 }
 return {targets,tick,act,preview}
}
