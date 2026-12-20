import {loadDyson} from './dyson'
import {cvDisplay} from './cv-display'
import {portalFrame} from './portal-frame'
import {surface as finishSurface} from './finish'
import {trayAccessories,drawerMotion,trayShade} from './tray-accessories'
import {practicalHead} from './practical-head'
import {levels} from './light-mix'
import {fairyLights} from './fairy-lights'
import {nearfields} from './nearfield'
import {workbench} from './workbench'
import {base} from './base'
import {deskLoom} from './desk-loom'
import {cassette} from './cassette'
import {signet} from './leon'
import {pickup,stride,type MemoryObject} from './lift'
import {marquee} from './marquee'
import {microphone} from './boom'
import {charging} from './charging'
import {headphones} from './earcups'
import {flex} from './fittings'
import {mxMaster} from './mx-master'
import {keycaps} from './keycaps'
import {m96} from './m96-model'
import {laminate} from './laminate'
import {displays} from './lcd'
import {interior} from './interior'
import {pool} from './portal'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {assemblyBreak} from './assembly'
import {edition} from './visionoir'
import {readStereo,monitorMode} from './audio'
import {kit,decay} from './performance'
import {interface476} from './volt'
import {controller} from './push'
import {palm} from './palm'
import {aluminium} from './aluminium'
import {adapters} from './adapter'
type V=[number,number,number]
type Mat=T.Material|number
export async function makeStudio(scene:T.Scene,lite:boolean,reduced:boolean,t:Record<string,string>,progress?:(percent:number)=>void,autoDesktop=false){
 const dyson=loadDyson()
 const breathe=assemblyBreak()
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
 const black=0x0d0e13,grey=0x2d2d33,red=0xc31b10,silver=new T.MeshStandardMaterial({color:0xb8b3a5,metalness:.43,roughness:.24}),blue=flat(0x608eff),green=flat(0x6fff85)
 const lamp=group('lamp',studio,.214,.12,-.195)
 // A single linear-light mix feeds the brass head, both lights and the light
 // fields. Offsets in the shader refer to this desk, not screen coordinates.
 const mix=new T.Vector3(levels.amber,levels.blue,levels.angle)
 group('bag',scene,-.54,-.529,-1.628)
 const desk=group('desk',studio,0,0,0)
 const finish=laminate(mix)
 box(desk,finish.material,0,0,0,1.57,.04,.68,.007);box(desk,black,0,.16,-.22,1.49,.025,.21,.005)
 const keyTray=group('key',desk,0,-.086,.16)
 targets.passport=workbench(desk,keyTray,lite,document.documentElement.lang,base+'art/traveller.webp')
 box(keyTray,0x111016,0,-.026,0,1.32,.022,.34,.005)
 // Items on the sliding shelf follow its pivot.
 const {remote,power,cartons}=trayAccessories(keyTray,lite)
 trayShade(keyTray,remote,cartons,lite)
 const slide=drawerMotion()
 let releasePower=0
 const mouse=group('mouse',keyTray,.357,.01,.015)
 await breathe()
 const mouseRig=mxMaster(lite)
 // The adjustable grip point stays 25 mm above the tray surface.
 mouseRig.root.position.y=-.025
 mouse.add(mouseRig.root)
 await breathe()
 const mac=group('mac',desk,-.435,.030,.093);mac.rotation.y=.148
 const laptop=group('',mac,0,.009,-.106);laptop.rotation.x=-.19
 aluminium(mac,laptop,lite)
 keycaps(group('',mac,0,0,-.038),true,lite)
 const keyboardRig=m96(keyTray,lite,reduced,document.documentElement.lang)
 await breathe()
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
 for(const dir of [-1,1])box(monitor,grey,(dir<0?.045:.072)*dir,-.281,-.013,dir<0?.103:.17,.008,.029).rotation.y=-.23*dir
 const {left,right,update:updateLCD}=displays(lite,reduced,t.myRoom)
 const builtIn=box(laptop,left,0,.107,.005,.311,.189,.002)
 const external=add(monitor,bow(new T.PlaneGeometry(.608,.336,48,1)),right,0,.002,.0139)
 const adam=group('adam',desk,.588,.3575,-.19),monitors=nearfields(adam,lite)
 const volt=group('volt',desk,.015,.052,.054),preamp=interface476(volt,lite)
 const push=group('push',desk,.435,.048,.045);push.rotation.y=-.08
 const deck=controller(push,lite,t.myRoom)
 await breathe()
 const mic=group('mic',desk,.338,.202,-.081)
 const boom=microphone(mic,lite)
 // Each lead has two ends. Preserve the slack coiled on the floor, without letting
 // a long Catmull-Rom span dip through the floorboards or behind the plaster.
 const harness=(m:Mat,nodes:V[],radius=.0035)=>{
  const raw=new T.CatmullRomCurve3(nodes.map(x=>new T.Vector3(...x)))
  const count=nodes.length*(lite?5:9)
  const knots=raw.getPoints(count).map(p=>{p.y=Math.max(p.y,-.744+radius);p.z=Math.max(p.z,-.37);return p})
  add(desk,new T.TubeGeometry(new T.CatmullRomCurve3(knots),count,radius,lite?5:8),m,0,0,0)
 }
 harness(red,[[.341,.212,-.062],[.293,.163,-.059],[.294,.124,-.082],[.32,.08,-.28],[.28,.032,-.354],[.28,-.04,-.36],[.25,-.32,-.32],[.26,-.59,-.19],[.325,-.727,-.12],[.48,-.738,-.1],[.51,-.738,.08],[.439,-.738,.189],[.28,-.738,.12],[.39,-.726,-.1],[.52,-.72,-.16],[.441,-.735,-.285],[.242,-.738,-.306],[.118,-.738,-.261],[.025,-.738,-.26],[-.018,-.68,-.263],[-.064,-.38,-.333],[-.061,-.076,-.355],[-.136,.012,-.359],[-.155,.054,-.281],[-.141,.037,-.162],[-.118,.052,-.057],[-.118,.052,.025]],.0042)
 harness(black,[[-.655,.2705,-.318],[-.662,.268,-.347],[-.629,.211,-.36],[-.534,.18,-.35],[-.485,.073,-.357],[-.451,-.095,-.36],[-.427,-.448,-.287],[-.367,-.703,-.21],[-.302,-.738,-.135],[-.204,-.701,-.099],[-.093,-.584,-.179],[-.047,-.63,-.173],[-.047,-.656,-.165]],.004)
 harness(black,[[.577,.2705,-.334],[.583,.269,-.361],[.61,.212,-.364],[.61,.12,-.362],[.55,.006,-.36],[.58,-.275,-.32],[.537,-.604,-.18],[.468,-.708,-.105],[.318,-.696,-.106],[.243,-.578,-.146],[.193,-.625,-.18],[.189,-.656,-.191]],.0041)
 harness(black,[[0,.384,-.25],[.03,.22,-.336],[-.009,.12,-.361],[.017,-.02,-.358],[.014,-.35,-.34],[-.03,-.713,-.284],[-.167,-.729,-.254],[-.335,-.686,-.232],[-.332,-.677,-.079],[-.273,-.674,-.128],[-.263,-.695,-.233],[-.25,-.635,-.216],[-.214,-.623,-.165],[-.159,-.656,-.165]])
 harness(0xd0cec5,[[-.515,.037,-.003],[-.656,.032,.016],[-.79,.031,.201],[-.8,-.032,.22],[-.808,-.665,.235],[-.724,-.73,.385],[-.439,-.727,.315],[-.413,-.715,.218],[-.254,-.729,.238],[-.177,-.736,.08],[-.066,-.667,.06],[.01,-.527,-.061],[.084,-.605,-.168],[.077,-.656,-.191]],.0033)
 harness(black,[[.231,-.724,-.191],[.295,-.739,-.215],[.322,-.715,-.335],[.481,-.727,-.356],[.705,-.735,-.315],[.897,-.738,-.268],[1.015,-.723,-.341],[1.03,-.53,-.393]],.005)
 harness(black,[[-.257,-.724,-.165],[-.275,-.729,-.165],[-.385,-.731,-.265],[-.621,-.736,-.333],[-.743,-.737,-.316],[-.831,-.737,-.18],[-1.11,-.72,-.233],[-1.145,-.482,-.382]],.0045)
 const sets=(['ath','aiaiai'] as const).map((id,i)=>{
  const x=i?-.302:-.153,set=group(id,desk,x,.21,-.184)
  const pivot=group('',set,0,0,0)
  pivot.name='headset'
  headphones(pivot,id,lite)
  return {id,pivot,x,progress:0}
 })
 const cups=sets[1].pivot
 const earLead=flex(desk,mat(0x16161b),.00195,lite,[
  [cups,-.046,-.009,.049],[cups,-.046,-.009,.061],[cups,-.034,-.012,.075],
  [desk,-.25,.182,-.104],[desk,-.222,.153,-.049],[desk,-.183,.041,.018],
  [desk,-.158,.026,.089],[desk,-.146,.025,.162],[desk,-.085,.025,.19],[desk,.014,.025,.192],
  [desk,.089,.03,.203],[desk,.112,.045,.181]
 ])
 earLead.update()
 const buds=group('buds',desk,.015,.1888,-.132)
 const casework=charging(buds,lite)
 const phone=group('phone',desk,-.205,.03,.18),mobile=palm(phone,lite,reduced)
 const tape=group('tape',desk,-.087,.05515,.242)
 const reels=cassette(tape,lite)
 const ring=group('ring',desk,.225,.18275,-.157)
 signet(ring,lite)
 const cv=group('cv',scene,1.9,1.25,-.53)
 cv.rotation.y=-Math.PI/2;cvDisplay(cv,lite)
 const logo=group('logo',scene,1.923,.806,-1.388)
 logo.rotation.y=-Math.PI/2
 progress?.(39)
 await breathe()
 const turnLogo=edition(logo,lite,reduced)
 progress?.(48)
 await breathe()
 const mir=group('mirror',scene,-1.03,-.1491,-1.778);mir.rotation.x=-.105
 finishSurface(portalFrame(mir,lite),'steel')
 const ripple=pool(mir,lite,reduced,()=>performance.now()*.001)
 const sponsor=group('sponsor',scene,1.87,.55,1.288);sponsor.rotation.y=-Math.PI/2
 const spin=marquee(sponsor,t,lite,reduced)
 group('bed',scene,-1.17,.08,.05);group('rack',scene,1.79,.032,1.68)
 const furnishings=await interior(scene,targets,lite,reduced,mix,dyson,progress,autoDesktop)
 progress?.(85)
 const orangeLight=new T.PointLight(0xff4a02,.13,.69),under=new T.PointLight(0x0822ff,.68,1.58)
 orangeLight.position.set(.29,.262,-.29);under.position.set(.12,-.32,-.23);studio.add(orangeLight,under)
 const strip=group('',desk,0,0,0);box(strip,blue,0,-.035,.12,1.26,.009,.009)

 // Sheltered floor and wall receive much less daylight than the exposed plaster.
 const alcove=falloff(0x06051a,.82);alcove.blending=T.NormalBlending
 add(desk,new T.PlaneGeometry(2.37,1.18),alcove,0,-.7446,-.015).rotation.x=-Math.PI*.5
 const ambient=new T.HemisphereLight(0xfff0dc,0x8c86ae,1.62),fill=new T.DirectionalLight(0xffe6d6,1.27)
 fill.position.set(.33,1.46,-1.75);fill.target.position.set(1.37,-.06,0);scene.add(fill.target);fill.castShadow=true
 fill.shadow.mapSize.set(lite?1024:2048,lite?1024:2048)
 Object.assign(fill.shadow.camera,{left:-2.75,right:2.75,top:2.25,bottom:-2.25,near:.05,far:6})
 fill.shadow.radius=2.7;fill.shadow.camera.updateProjectionMatrix();fill.shadow.bias=-.00017;fill.shadow.normalBias=.0021
 scene.add(ambient,fill)
 // Separate connector barrels, strain reliefs, vents and front-panel markings.
 wire(desk,black,[[.137,.045,.182],[.145,.027,.235],[.236,.028,.252],[.203,.025,-.05],[.181,.037,-.147],[.091,.046,-.125],[.095,.043,-.021],[.095,.043,.024]],.0033)
 harness(black,[[-.573,.044,.014],[-.691,.038,.071],[-.79,.034,.25],[-.816,-.07,.216],[-.8,-.664,.073],[-.778,-.73,.258],[-.718,-.733,.325],[-.657,-.724,.312],[-.596,-.725,.217],[-.514,-.724,.09],[-.48,-.737,-.012],[-.392,-.73,-.112],[-.328,-.712,-.103],[-.26,-.648,-.096],[-.215,-.63,-.151],[-.215,-.656,-.165]],.0038)
 for(const x of [-.118,.095]){
  disc(desk,grey,x,.048,-.001,x<0?.009:.007,.044,true)
  disc(desk,silver,x,.048,.015,x<0?.0096:.0076,.012,true)
 }
 wire(desk,black,[[-.454,.032,.003],[-.291,.031,.065],[-.236,.043,-.043],[-.167,.05,.034],[-.128,.045,.042]],.003)
 adapters(desk,lite)
 deskLoom(desk,lite)
 const fairy=fairyLights(studio,lite,reduced)
 targets.garland=fairy.wire
 let previewLights=false,thread=levels.garland
 // Soft pools on the plaster, with the lamp stem and optical head distinct from the spill.
 const pointLamp=practicalHead(lamp,lite)
 disc(lamp,black,.016,-.0967,.129,.012,.006)
 disc(lamp,silver,.016,-.0933,.129,.006,.0014)
 function falloff(color:number,alpha:number){
  const spot=surface(128,128),c=spot.ctx
  const glow=c.createRadialGradient(64,64,0,64,64,64)
  for(const [d,a] of [[0,1],[.12,.84],[.36,.41],[.7,.095],[1,0]])glow.addColorStop(d,'rgba(255,255,255,'+a+')')
  c.fillStyle=glow;c.fillRect(0,0,128,128)
  const m=spot.material;m.color.setHex(color);m.transparent=true;m.depthWrite=false;m.blending=T.AdditiveBlending;m.opacity=alpha;m.toneMapped=false;m.userData.spill=true
  return m
 }
 const ice=falloff(0x0b2bff,.82)
 ice.blending=T.NormalBlending
 add(strip,new T.PlaneGeometry(1.26,.53),ice,.01,-.743,-.123).rotation.x=-Math.PI*.5
 for(const x of [-.588,.588]){
  const underSpeaker=group('',desk,x,.18075,-.219)
  box(underSpeaker,0x202129,0,0,0,.234,.0165,.205,.004)
 }
 const shadow=surface(128,128);let shade=shadow.ctx.createRadialGradient(64,64,1,64,64,64);shade.addColorStop(0,'#000e');shade.addColorStop(1,'#0000');shadow.ctx.fillStyle=shade;shadow.ctx.fillRect(0,0,128,128);shadow.material.transparent=true;shadow.material.depthWrite=false;shadow.material.userData.spill=true
 for(let [x,z,w,h] of [[-.43,.09,.55,.37],[.02,.063,.48,.29],[.43,.04,.6,.51]])add(desk,new T.PlaneGeometry(w,h),shadow.material,x,.021,z).rotation.x=-1.57
 for(const [x,z] of [[-.131,-.165],[.105,-.191]])add(desk,new T.PlaneGeometry(.505,.181),shadow.material,x,-.744,z).rotation.x=-Math.PI*.5
 function souvenir(id:MemoryObject,item:T.Group,w:number,d:number,floor:number){
  const contact=add(desk,new T.PlaneGeometry(w,d),shadow.material.clone(),item.position.x,floor,item.position.z)
  contact.rotation.x=-Math.PI*.5
  const rest=item.position.clone()
  let from=0,to=0,start=-Infinity
  function pose(now:number){
   const q=pickup(id,from,to,reduced?1:(now-start)/1000)
   item.rotation.set(q.x,q.yaw,q.tilt,'YXZ')
   item.position.set(rest.x,rest.y+q.y,rest.z+q.z)
   contact.rotation.z=q.yaw;contact.material.opacity=q.opacity
   contact.position.z=rest.z+q.z
   if(reduced||now-start>=756)start=-Infinity
  }
  return {
   turn(count:number){
    start=performance.now();from=item.rotation.y;to=count*stride(id)
    item.userData.turn=count
    if(reduced)pose(start)
   },
   tick(now:number){if(start!==-Infinity)pose(now)}
  }
 }
 const underPhone=add(desk,new T.PlaneGeometry(.134,.249),shadow.material.clone(),-.205,.0206,.18)
 underPhone.rotation.x=-Math.PI*.5
 const memories={ring:souvenir('ring',ring,.048,.04,.1728),tape:souvenir('tape',tape,.19,.064,.0206)}
 let wound=0
 const spool=(seconds:number)=>{
  if(reduced)return
  wound=seconds
  reels.wind(seconds)
 }
 for(const [x,z,width,depth] of [[-.302,-.211,.192,.226],[-.153,-.211,.192,.226],[.015,-.132,.081,.047]])add(desk,new T.PlaneGeometry(width,depth),shadow.material,x,.17286,z).rotation.x=-Math.PI*.5
 const frozen=new Set<T.Object3D>([...Object.values(targets),remote,power,...reels,...boom.moving,...casework.moving,...sets.map(s=>s.pivot),earLead.wire,laptop,mobile.glass,...monitors.moving,...preamp.moving,...deck.moving,keyboardRig.root,keyboardRig.dial,strip,lamp.getObjectByName('Amber uplight')!])
 // The input rigs already batch by moving part. Do not lose their hit IDs.
 for(const rig of [keyboardRig,mouseRig])rig.root.traverse(node=>frozen.add(node))
 // The desk and inspection share these leaves, never a baked-in pose.
 targets.passport.traverse(node=>frozen.add(node))
 // Merge rigid parts by material within each independent pivot.
 const batches=new Map<T.Object3D,Map<T.Material,T.Mesh[]>>()
 studio.updateMatrixWorld(true)
 studio.traverse(obj=>{
  if(obj instanceof T.Mesh&&obj.material.userData?.spill)obj.layers.set(1)
  if(!(obj instanceof T.Mesh)||obj instanceof T.InstancedMesh||frozen.has(obj)||Array.isArray(obj.material)||obj.material.transparent)return
  let root=obj.parent!;while(root!==studio&&!frozen.has(root))root=root.parent!
  if(!batches.has(root))batches.set(root,new Map())
  const group=batches.get(root)!;if(!group.has(obj.material))group.set(obj.material,[])
  group.get(obj.material)!.push(obj)
 })
 for(const [pivot,sets] of batches)for(const [m,meshes] of sets){
  if(meshes.length<2)continue
  await breathe()
  let inv=pivot.matrixWorld.clone().invert()
  const indexed=meshes.every(o=>o.geometry.index!==null)
  const geo=meshes.map(o=>{const g=o.geometry.index&&!indexed?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(inv.clone().multiply(o.matrixWorld));return g})
  const merged=mergeGeometries(geo)
  geo.forEach(g=>g.dispose())
  if(!merged)continue
  add(pivot,merged,m,0,0,0)
  for(const o of meshes){o.removeFromParent();o.geometry.dispose()}
 }
 studio.traverse(o=>{if(o instanceof T.Mesh&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true}})
 let night=false,ajar=false,lowered=false,running=false,tray=false,tilt=0,arm=0,openAngle=0,lift='',opened=false
 let mouseInspection=false
 function act(id:string,value?:number){
  if(id==='garland')previewLights=true
  if(id==='note'&&value!==undefined)keyboardRig.note(value)
  if(id==='desk'||id==='key'){tray=!tray;if(!tray&&lift==='mouse')lift=''}
  if(id==='mouse')tray=true
  if(id==='lamp')releasePower=performance.now()+98
  if(id==='lamp'||id==='bed')night=!night
  if(id==='window')lowered=!lowered
  if(id==='sash')ajar=!ajar
  if(id==='fan')running=!running
  if(id==='mic')tilt=value===undefined?(tilt>.5?0:1):T.MathUtils.clamp(value,0,1)
  if(id==='phone')mobile.act(value===1)
  if(id==='buds')opened=!opened
  if(id==='tape'||id==='ring')memories[id].turn(value??((targets[id].userData.turn??0)+1))
  if(['ath','aiaiai','mouse'].includes(id))lift=lift===id?'':id
  if(id==='mac'||id==='monitor'){left.emissiveIntensity=1.22;right.emissiveIntensity=1.22}
 }
 const sunTint=ambient.color.clone(),moonTint=new T.Color(0x8499de)
 const oakBounce=new T.Color(0xb29c8f),nightBounce=new T.Color(0x534e77)
 const warmRay=fill.color.clone(),coolRay=new T.Color(0xabc8ff)
 let dusk=0
 const lcdBounds=new T.Frustum(),viewProjection=new T.Matrix4()
 const ease=(a:number,b:number,dt:number)=>reduced?b:T.MathUtils.damp(a,b,9,dt)
 function tick(dt:number,c:T.Camera,visible:boolean){
  const now=performance.now()
  spin.animate(dt,c)
  turnLogo(dt,visible,c)
  dusk=ease(dusk,Number(night),dt)
  mix.set(ease(mix.x,levels.amber,dt),ease(mix.y,levels.blue,dt),ease(mix.z,levels.angle,dt))
  if(Math.abs(mix.z-levels.angle)<.0001)mix.z=levels.angle
  pointLamp(mix.x,mix.z)
  strip.visible=mix.y>.001
  ice.opacity=.87*mix.y
  thread=ease(thread,levels.garland,dt)
  if(Math.abs(thread-levels.garland)<.0001)thread=levels.garland
  fairy.update(dt,thread,previewLights);previewLights=false
  blue.color.setRGB(.12*mix.y,.27*mix.y,mix.y)
  // Re-use the existing lights. Warm oak returns a softer colour from
  // below in daylight, while closing the blind also subdues reflected light.
  ambient.color.lerpColors(sunTint,moonTint,dusk)
  ambient.groundColor.lerpColors(oakBounce,nightBounce,dusk)
  fill.color.lerpColors(warmRay,coolRay,dusk)
  const shade=furnishings(dt,c,night,running,lowered,ajar)
  scene.environmentIntensity=(.34-.14*dusk)*(1-.28*shade)
  ambient.intensity=(1.62-1.2*dusk)*(1-.63*shade)
  fill.intensity=(1.27-1.17*dusk)*(1-.96*shade)
  orangeLight.position.set(.234+.065*mix.z,.15,-.174)
  orangeLight.intensity=(.113-.044*dusk)*mix.x
  under.intensity=(.59-.24*dusk)*mix.y
  ripple.light((1-dusk)*(1-.72*shade),mix.x,mix.y,orangeLight)
  keyboardRig.tick(dt,now);mouseRig.tick(now/1000)
  // Leave the user's manual grip and drawer setting untouched while the
  // inspection opens the tray. Raise only once clear of the desktop.
  const held=lift==='mouse'||mouseInspection
  const raise=held&&(reduced||keyTray.position.z>.433)
  mouse.rotation.y=ease(mouse.rotation.y,raise?.74:0,dt)
  if(!reduced&&!held&&mouse.position.y<.011)mouse.rotation.y=0
  mouse.position.y=ease(mouse.position.y,raise?.072:.01,dt)
  keyTray.position.z=slide(tray||mouseInspection||mouse.position.y>.016,dt,reduced)
  power.position.y=reduced?0:T.MathUtils.damp(power.position.y,now<releasePower?-.86:0,49,dt)
  arm=ease(arm,tilt,dt);if(Math.abs(arm-tilt)<.0001)arm=tilt
  boom.pose(arm)
  openAngle=ease(openAngle,opened?1:0,dt)
  casework.pose(openAngle)
  const raised=mobile.update(dt,now)
  underPhone.material.opacity=1-.97*raised
  underPhone.position.z=.18+.035*raised
  memories.tape.tick(now);memories.ring.tick(now)
  // The left pair first slides through the gap between the speaker and the
  // screen. The other pair fits under the display and comes straight forward.
  for(const set of sets){
   const {id,pivot,progress}=set
   const dest=lift===id?1:0
   if(dest===progress)continue
   const t=set.progress=reduced?dest:progress+Math.sign(dest-progress)*Math.min(Math.abs(dest-progress),dt*1.12)
   targets[id].userData.progress=t
   const phase=(a:number,b:number)=>T.MathUtils.smoothstep(t,a,b)
   const left=id==='aiaiai',move=phase(left?.42:0,left?.92:.69)
   const up=phase(left?.18:.44,left?.54:.89)
   pivot.position.set(left?-.091*phase(0,.22)+.121*phase(.66,1):.016*phase(.69,1),.167*up,.327*move)
   pivot.rotation.set(.98*phase(.68,1),-.74*phase(.72,1),-.12*phase(.74,1),'YXZ')
   if(left)earLead.update()
  }
  const stereo=readStereo()
  monitors.update(dt,stereo,reduced,monitorMode())
  preamp.update(dt,kit.levels,stereo[0],stereo[1],reduced,stereo)
  deck.update(dt,kit.rows,kit.steps,kit.column,kit.velocity,kit.tempo,reduced)
  decay(dt)
  lcdBounds.setFromProjectionMatrix(viewProjection.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse))
  if(lcdBounds.intersectsObject(builtIn)||lcdBounds.intersectsObject(external))updateLCD()
  ripple.tick(dt,c)
 }
 return {keyboardRig,mouseRig,reflect:furnishings.reflect,ripple,spool,wound:()=>wound,proof:spin.proof,printSign:spin.print,targets,tick,act,armPosition:()=>tilt,
  engaged:(id:string)=>id==='sash'?ajar:id==='window'?lowered:id==='phone'?mobile.awake():id==='phone-back'?mobile.back():id==='fan'?running:id==='bed'||id==='lamp'?night:id==='buds'?opened:id==='mic'?tilt>.5:id==='desk'?tray:lift===id,
  putDown:(id:string)=>{mobile.focus(id==='phone');if((lift==='aiaiai'||lift==='ath')&&lift!==id)lift=''},
  inspectMouse:(value:boolean)=>{mouseInspection=value},
  revealTray:()=>{tray=true}}
}
