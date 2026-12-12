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
 const black=0x101018,grey=0x2d2d33,red=0xc31b10,silver=new T.MeshStandardMaterial({color:0xb8b3a5,metalness:.43,roughness:.24}),orange=flat(0xff673a),blue=flat(0x608eff),green=flat(0x6fff85)
 const lamp=group('lamp',studio,.29,.12,-.33)
 const wall=surface(1024,768),wc=wall.ctx
 const grad=wc.createRadialGradient(626,512,1,626,512,700)
 grad.addColorStop(0,'#ffb25d');grad.addColorStop(.15,'#af643e');grad.addColorStop(.52,'#56525c');grad.addColorStop(1,'#85858a')
 wc.fillStyle=grad;wc.fillRect(0,0,1024,768)
 for(let i=0;i<87000;i++){wc.fillStyle=i%2?'#ffffff0d':'#00000012';wc.fillRect((i*83.02)%1024,(i*i*.781)%768,1.4,1.4)}
 box(studio,wall.material,0,.49,-.408,2.1,2.5,.04)
 box(studio,0x855239,0,-.8,0,4,.065,4)
 box(studio,0x181921,0,-.369,-.392,1.46,.728,.025)
 box(studio,0x292533,0,-.719,.03,1.42,.022,.73)
 box(scene,0x847978,-1.06,.08,-1.998,1.61,1.99,.09)
 // A timber lining follows the mirror opening and hides the cut edge of the scan.
 const lining=group('',scene,-1.03,-.01,-1.906)
 box(lining,0x322c32,0,-.02,0,1.36,1.54,.085)
 for(let i=0;i<32;i++)box(lining,i%3?0x635043:0x54443b,-.65+i*.042,0,.054,.03,1.53,.022)
 box(lining,0x272630,0,-.71,.15,1.37,.114,.365)
 box(lining,0xad6e3d,0,.758,.082,1.38,.028,.097)
 for(const x of [-.397,.397])box(lining,orange,x,0,.083,.005,1.41,.006)
 const backpack=group('bag',scene,-.54,-.453,-1.628)
 box(backpack,0x1e202b,0,0,0,.265,.432,.197,.069)
 box(backpack,0x2a2a34,0,-.066,.099,.216,.177,.084,.036)
 wire(backpack,0x13121a,[[-.067,.181,0],[-.049,.267,0],[.05,.267,0],[.067,.18,0]],.012)
 box(backpack,0x9a6e42,0,-.013,.142,.066,.028,.01)
 const rug=group('',studio,0,-.731,.63)
 box(rug,0x292a35,0,0,0,1.39,.015,1.34,.005)
 for(let i=0;i<4;i++)box(rug,0x68626a,0,.009,.594-i*.012,1.35,.002,.003)
 const desk=group('desk',studio,0,0,0)
 box(desk,black,0,0,0,1.57,.04,.68,.007);box(desk,black,0,.16,-.22,1.49,.025,.21,.005)
 for(const x of [-.694,.694]){box(desk,black,x,-.37,0,.06,.74,.57);box(desk,black,x*.84,.09,-.22,.066,.15,.17)}
 box(desk,black,0,.09,-.23,.22,.14,.12)
 const keyTray=group('key',desk,0,-.086,.16)
 box(keyTray,0x1b1921,0,-.026,0,1.32,.022,.34,.005)
 box(keyTray,black,0,.001,0,.446,.024,.15,.009)
 box(keyTray,red,0,.001,.076,.435,.009,.002)
 const mouse=group('mouse',keyTray,.357,.01,.015)
 const dome=add(mouse,new T.SphereGeometry(.041,20,14),grey,0,.01,0);dome.scale.set(.92,.63,1.42)
 disc(mouse,silver,0,.032,-.02,.013,.008).rotation.z=1.57
 const mac=group('mac',desk,-.435,.036,.093);mac.rotation.y=.148
 box(mac,silver,0,0,0,.325,.016,.228,.008)
 const laptop=group('',mac,0,.009,-.106);laptop.rotation.x=-.19
 box(laptop,black,0,.105,0,.325,.213,.008,.004)
 box(mac,0x88868a,0,.009,.064,.148,.002,.081,.003)
 function keys(p:T.Group,rows:number,cols:number,step:number){
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
   box(p,j===rows-1&&i>4&&i<10?red:black,(i-cols/2+.5)*step,.014,(j-rows/2+.5)*step,step*.86,.011,step*.84)
   box(p,j===2?blue:0xd9d8e0,(i-cols/2+.5)*step,.020,(j-rows/2+.5)*step,step*.2,.0007,.001)
  }
 }
 keys(group('',mac,0,-.004,-.04),6,16,.0186);keys(keyTray,6,20,.021)
 const monitor=group('monitor',desk,0,.46,-.156)
 box(monitor,black,0,0,0,.627,.358,.027,.009);box(monitor,black,0,-.185,-.028,.036,.195,.037)
 for(const dir of [-1,1])box(monitor,grey,.072*dir,-.281,-.017,.17,.008,.032).rotation.y=-.23*dir
 const left=surface(710,425),right=surface(1000,556)
 box(laptop,left.material,0,.107,.005,.311,.189,.002);box(monitor,right.material,0,0,.015,.608,.336,.002)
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
 disc(capsule,0x17171a,0,.211,.008,.081,.009)
 wire(mic,red,[[0,0,0],[.073,-.23,-.04],[.06,-.78,-.16],[-.42,-.8,-.165],[-.34,-.16,-.122],[-.47,-.145,.21]],.004)
 for(let i=0;i<7;i++)wire(desk,black,[[-.56+i*.148,.175,-.21],[-.51+i*.12,.058,-.29],[-.38+i*.12,-.65,-.29],[-.38+i*.12,-.72,.05+i*.02],[.13,-.72,-.16]],.004)
 for(const [id,x] of [['aiaiai',-.302],['ath',-.153]] as const){
  const set=group(id,desk,x,.21,-.184);set.rotation.x=-.84
  wire(set,black,[[-.052,.008,0],[-.055,.084,0],[0,.126,0],[.055,.084,0],[.052,.008,0]],.008)
  for(let i of [-1,1]){disc(set,id==='ath'?grey:black,i*.047,0,0,.046,.032).rotation.z=1.57;disc(set,black,i*.031,0,0,.043,.018).rotation.z=1.57}
 }
 const buds=group('buds',desk,.019,.19,-.144);box(buds,0xf5f2eb,0,0,0,.062,.032,.039,.014)
 const lid=box(buds,0xe9e9ee,0,.015,-.004,.062,.014,.036,.006)
 const phone=group('phone',desk,-.205,.031,.18);box(phone,grey,0,0,0,.078,.016,.158,.007)
 const glass=box(phone,black,0,.008,0,.071,.002,.148,.002)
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
 box(mir,0x9a734a,0,0,-.035,.689,1.188,.065,.016)
 const image=await new T.TextureLoader().loadAsync(base+'art/studio.webp');image.colorSpace=T.SRGBColorSpace;image.repeat.set(-.56,1);image.offset.x=.78
 const mirrorMat=new T.MeshStandardMaterial({map:image,color:0xa7bedb,roughness:.18})
 box(mir,mirrorMat,0,0,0,.612,1.11,.009)
 const ghost=group('',mir,0,0,.011)
 for(let i=-4;i<=4;i++)wire(ghost,black,[[.04,.05,0],[i*.019,.08-i*.025,0],[i*.06,.48*Math.sin(i*1.67),0]],.006)
 disc(ghost,orange,.03,.05,.01,.024,.009,true)
 const sponsor=group('sponsor',scene,1.908,-.04,1.28);sponsor.rotation.y=-Math.PI/2
 box(sponsor,0x08090c,0,0,0,.434,.96,.092,.012)
 const plaque=surface(512,144);plaque.ctx.fillStyle='#21232a';plaque.ctx.fillRect(0,0,512,144);plaque.ctx.font='38px monospace';plaque.ctx.fillStyle='#f7f0e5';plaque.ctx.fillText('CM   /   +',136,82)
 box(sponsor,plaque.material,0,.064,.049,.35,.095,.006)
 group('bed',scene,-1.17,.08,.05);group('rack',scene,1.79,.032,1.68)
 const orangeLight=new T.PointLight(0xff5511,.22,1.15),under=new T.PointLight(0x124bff,1.26,1.6)
 orangeLight.position.set(.29,.262,-.29);under.position.set(.12,-.35,-.1);studio.add(orangeLight,under)
 const strip=group('',desk,0,0,0);box(strip,blue,0,-.035,.12,1.26,.009,.009)
 for(let i=0;i<45;i++)disc(strip,blue,-.834+i*.04,.19+i**2*.00042,-.367,.004,.002,true)
 const ambient=new T.HemisphereLight(0xffeee0,0x9c9bda,1.86),fill=new T.DirectionalLight(0xffe6d6,1.27)
 fill.position.set(-1.5,2,-1);scene.add(ambient,fill)
 const shadow=surface(128,128);let shade=shadow.ctx.createRadialGradient(64,64,1,64,64,64);shade.addColorStop(0,'#000e');shade.addColorStop(1,'#0000');shadow.ctx.fillStyle=shade;shadow.ctx.fillRect(0,0,128,128);shadow.material.transparent=true;shadow.material.depthWrite=false
 for(let [x,z,w,h] of [[-.43,.09,.55,.37],[.02,.063,.48,.29],[.43,.04,.6,.51],[-.09,.24,.21,.08]])add(desk,new T.PlaneGeometry(w,h),shadow.material,x,.021,z).rotation.x=-1.57
 const frozen=new Set<T.Object3D>([...Object.values(targets),join,hinge,capsule,laptop,lid,glass,ghost,...cones,...knobs,...meters,...pads,strip])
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
  orangeLight.intensity=night?.11:.26;under.intensity=night?.13:1.33
  keyTray.position.z=ease(keyTray.position.z,tray?.45:.16,dt)
  join.rotation.z=ease(join.rotation.z,tilt?-.12:-.41,dt);hinge.rotation.z=ease(hinge.rotation.z,tilt?1.49:1.55,dt)
  lid.rotation.x=ease(lid.rotation.x,opened?-1.27:0,dt);lid.position.y=opened?.031:.015
  tape.rotation.y=ease(tape.rotation.y,turned,dt);ring.rotation.y=ease(ring.rotation.y,spun,dt)
  for(let id of ['ath','aiaiai','mouse'])targets[id].position.y=ease(targets[id].position.y,id===lift?.31:id==='mouse'?.01:.21,dt)
  cones.forEach(cone=>cone.scale.z=music?.2+Math.sin(now*.041)*.053:.18)
  knobs.forEach(k=>k.rotation.y=vol*-4.7)
  meters.forEach((m,i)=>m.visible=i<vol*(music?7+Math.sin(now*.01):8))
  pads.forEach((p,i)=>{let hit=i===activePad&&now<padTime;p.position.y=hit?.026:.029;p.material=hit?green:palette[i%7===0?2:i%3===0?3:0]})
  ghost.visible=c.position.distanceTo(mir.position)<1.36;image.offset.x=.8+T.MathUtils.clamp((c.position.x+1)*.067,-.12,.12)
 }
 return {targets,tick,act,preview}
}
