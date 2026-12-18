import * as T from 'three'
import {base} from '../base.ts'
import {Plate} from './club-print.ts'
import {carved} from './theatre-instruments.ts'
import {budgetMs,displayTime} from './theatre-state.ts'
import type {TheatreCue} from './theatre-cues.ts'

const {sin,cos,PI}=Math,tau=2*PI
const {smoothstep:ease}=T.MathUtils
const black=0x100f16,carbon=0x292934,hem=0x41414b,gold=0xd4b275,side=[-1,1]
const markAt=(i:number)=>i*tau/23

function mantle(high:boolean){
 const b=new Plate()
 for(const s of side){
  const z=s*.06
  b.tube([s*.102,.96,0],[s*.14,.12,z],.119,black,0,.065,10)
  b.oval(s*.14,.064,z+.042,.083,.064,.157,black)
  b.oval(s*.14,.016,z+.041,.084,.016,.16,carbon)
  b.cable([[s*.136,.122,z+.065],[s*.14,.439,z+.082],[s*.104,.89,.103]],.005,carbon)
 }
 b.shell([[.451,.282,.164,-.055],[.502,.279,.162,-.05],[.91,.198,.138],[1.115,.183,.126],[1.29,.223,.126],
  [1.428,.282,.111],[1.493,.19,.109],[1.518,.091,.092]],black,0,high?26:14)
 for(const s of side){
  b.cable([[s*.037,.45,.11],[s*.016,.85,.132],[s*.006,1.209,.132],[s*.128,1.494,.069]],.009,carbon)
  for(let i=0;i<(high?5:3);i++){
   const k=i*.19
   b.cable([[s*(.099+.2*k),.457,.11-.12*k],[s*(.082+.135*k),.84,.126-.103*k],
    [s*(.065+.127*k),1.08,.111-.093*k]],.007,0x1d1b25)
  }
  b.cable([[s*.068,1.493,.106],[s*.173,1.431,.093],[s*.211,1.377,.075]],.006,hem)
 }
 b.tube([0,1.458,0],[0,1.611,0],.118,black,0,.087,16)
 b.hoop(0,1.508,0,.118,.023,carbon,0,PI/2)
 b.hoop(0,1.565,0,.102,.016,carbon,0,PI/2)
 return carved(b)
}

// Two instanced draws for all four articulated arms. The cuff and fingers
// follow the forearm, so even the crescent stays attached through a cut.
function sleeves(cast:T.Group,high:boolean,material:T.Material){
 const top=new Plate(),cuff=new Plate(),n=high?18:10
 top.oval(0,0,0,.103,.087,.104,black,0,n)
 top.shell([[-.288,.067,.067],[-.249,.079,.078],[-.233,.073,.075],[-.15,.087,.087],
  [-.099,.089,.092],[-.078,.084,.085],[-.026,.105,.104],[.026,.093,.092]],black,0,n)
 top.oval(0,-.292,0,.071,.07,.07,carbon,0,n)
 for(const s of side){
  top.cable([[0,.062,.047],[s*.075,-.02,.068],[s*.063,-.149,.059],[s*.052,-.267,.046]],.004,hem,0,n)
  cuff.cable([[s*.047,-.01,.058],[s*.05,-.067,.06],[s*.039,-.17,.045],[s*.037,-.23,.04]],.0036,hem,0,n)
 }
 cuff.shell([[-.26,.051,.056],[-.23,.057,.058],[-.203,.053,.055],[-.18,.059,.058],
  [-.159,.056,.058],[-.048,.079,.078],[0,.068,.07]],black,0,n)
 cuff.hoop(0,-.237,0,.056,.004,hem,0,PI/2,0,n)
 cuff.hoop(0,-.247,0,.055,.002,gold,0,PI/2,0,n)
 cuff.oval(0,-.294,.014,.052,.066,.059,black,0,n)
 for(let i=0;i<4;i++){
  const x=(i-1.5)*.023
  cuff.cable([[x,-.285,.044],[x,-.321,.056],[x,-.346,.028],[x,-.329,-.009]],.012,carbon,0,high?9:5,5)
 }
 cuff.tube([0,-.33,.031],[0,-.367,.031],.009,gold)
 const pair=(parts:Plate,name:string)=>{
  const mesh=new T.InstancedMesh(carved(parts),material,4)
  mesh.name=name;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.boundingSphere=new T.Sphere(new T.Vector3(0,1.1,0),4.4)
  cast.add(mesh)
  return mesh
 }
 const jacket=pair(top,'IX · Spalle'),gloves=pair(cuff,'IX · Polsi')
 const shoulder=new T.Object3D(),elbow=new T.Object3D()
 elbow.position.set(0,-.292,0)
 return (figure:T.Group,lowered:T.Mesh,s:number,time:number,phrase:number,voice:number,warning:number)=>{
  figure.updateMatrix()
  for(const arm of side){
   const index=(s<0?0:2)+(arm<0?0:1)
   const inner=arm!==s
   const lead=inner?phrase*(.91+.09*cos(time*2.7)):warning*.72+phrase*.17
   const articulation=lead*(.88+.12*voice)
   const sway=.035*sin(time*1.41+arm+s)
   shoulder.position.set(arm*.222,1.395+.012*lead,0)
   shoulder.rotation.set(.086-.88*articulation+sway,arm*(.13+.47*lead),arm*(.29+.17*lead),'YZX')
   shoulder.updateMatrix()
   elbow.rotation.set(-.48-.94*articulation-sway*.5,0,-arm*(.27+.22*lead),'ZXY')
   elbow.updateMatrix()
   elbow.matrix.premultiply(shoulder.matrix)
   if(!inner)lowered.position.set(0,-.36,.031).applyMatrix4(elbow.matrix)
   jacket.setMatrixAt(index,shoulder.matrix.premultiply(figure.matrix))
   gloves.setMatrixAt(index,elbow.matrix.premultiply(figure.matrix))
  }
  if(s>0)jacket.instanceMatrix.needsUpdate=gloves.instanceMatrix.needsUpdate=true
 }
}

function faceplate(high:boolean){
 const hood=new Plate(),n=high?28:16
 hood.shell([[-.165,.096,.112,-.03],[-.127,.124,.139,-.04],[-.026,.144,.158,-.029],[.092,.133,.137,-.025],
  [.153,.087,.11,-.028],[.179,.053,.066,-.04],[.189,.001,.002,-.046]],black,0,n)
 hood.oval(0,0,.041,.119,.155,.112,0x070810,0,n)
 for(const s of side){
  hood.cable([[0,.155,.07],[s*.099,.102,.095],[s*.119,0,.083],[s*.063,-.123,.081],[0,-.153,.063]],.008,carbon,0,n)
  hood.cable([[s*.109,.064,.089],[s*.12,-.033,.08],[s*.105,-.12,.038],[s*.083,-.166,.026]],.014,0x191923)
 }
 // Project the unmodified emblem onto the ceramic visor. Its transparent eye reveals the black underneath.
 const plate=new T.PlaneGeometry(.176,.188,n,n)
 const points=plate.attributes.position
 for(let i=0;i<points.count;i++){
  const r=(points.getX(i)/.119)**2+(points.getY(i)/.155)**2
  points.setZ(i,.041+.112*Math.sqrt(1.05-r))
 }
 plate.computeVertexNormals()
 // The source only has a viewBox. Give the rasterizer an explicit pixel grid
 // instead of passing an intrinsic-size-less SVG directly to WebGL.
 const stencil=document.createElement('canvas')
 stencil.width=360;stencil.height=385
 const logo=new T.CanvasTexture(stencil)
 logo.colorSpace=T.SRGBColorSpace
 const stop=new AbortController()
 logo.addEventListener('dispose',()=>stop.abort())
 void fetch(base+'art/visionoir.svg',{signal:stop.signal}).then(async res=>{
  if(!res.ok)return
  const art=new DOMParser().parseFromString(await res.text(),'image/svg+xml')
  const pen=stencil.getContext('2d')
  if(!pen||stop.signal.aborted)return
  pen.scale(.5,.5);pen.fillStyle='#fff'
  for(const path of art.querySelectorAll('path'))pen.fill(new Path2D(path.getAttribute('d')??''),'evenodd')
  logo.needsUpdate=true
 }).catch(()=>{}) // A missing cosmetic asset must not stop the sequence.
 const mark=new T.MeshBasicMaterial({map:logo,alphaTest:.35,toneMapped:false})
 const seam=new Plate()
 for(const x of [.092,.096])seam.cable([-.074,-.028,.018,.062].map(y=>
  [x,y,.042+.112*Math.sqrt(1-(x/.119)**2-(y/.155)**2)]),x>.093?.0009:.0017,0xb8fdff,0,9,4)
 return {hood:carved(hood),plate,mark,glint:carved(seam)}
}

// In the mirror, two gloves emerge from folds of darkness at the rim.
function glove(high:boolean){
 const b=new Plate()
 b.tube([.37,.04,-.211],[.11,-.034,-.042],.107,black,0,.056,12)
 b.tube([.128,-.029,-.05],[.102,-.034,-.033],.066,carbon,0,.062,12)
 b.oval(.061,-.033,-.006,.082,.086,.055,black,0,high?18:10)
 b.cable([[.072,.013,.012],[.056,.064,.041],[.011,.092,.047],[-.017,.09,.04]],.019,carbon,0,10,7)
 for(let i=0;i<4;i++){
  const y=-.006-i*.029,x=-.029+.006*(i-1)**2
  b.cable([[.088,y-.021,.026],[.041,y,.057],[x+.026,y+.004,.069],[x,y+.006,.057]],.013,carbon,0,high?11:5,6)
  if(high)b.oval(x+.027,y+.004,.076,.013,.009,.006,hem)
 }
 return carved(b)
}

function lettering(high:boolean){
 const canvas=document.createElement('canvas'),size=high?1024:512
 canvas.width=canvas.height=size
 const p=canvas.getContext('2d')!
 p.translate(size*.5,size*.5)
 p.scale(size/.54,size/.54)
 p.font='bold 22px serif'
 p.textAlign='center'
 p.textBaseline='middle'
 for(let i=0;i<23;i++){
  p.save()
  p.rotate(markAt(i));p.translate(0,-.23);p.scale(.001,.001)
  const id=String(i+1).padStart(2,'0')
  p.fillStyle='#160f17';p.fillText(id,0,1.6)
  p.fillStyle='#e7cf9f';p.fillText(id,0,0)
  p.restore()
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 return new T.Mesh(new T.RingGeometry(.205,.27,92),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
}

// A stationary race dial surrounds the moving orrery. Time drains from the
// rim while the twenty-three sockets in the inner mechanism fill up.
function timepiece(root:T.Group,high:boolean,reduced:boolean){
 const frame=new T.Group()
 frame.name='IX · Cronometro'
 root.add(frame)
 const arc=1.5*PI,half=arc*.5
 const marks=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial(),61)
 const node=new T.Object3D()
 for(let i=0;i<=60;i++){
  const a=arc*i/60-half
  node.position.set(.451*sin(a),.451*cos(a),.013)
  node.rotation.z=-a
  node.scale.set(i%5?.005:.012,i%5?.022:.046,.009)
  node.updateMatrix();marks.setMatrixAt(i,node.matrix)
 }
 const bezel=new T.Mesh(new T.TorusGeometry(.485,.006,6,high?96:56),
   new T.MeshStandardMaterial({color:gold,metalness:.65,roughness:.31}))
 const arm=new T.Group(),tip=new T.Mesh(new T.ConeGeometry(.019,.052,5),
  new T.MeshBasicMaterial({color:0xe9fffa}))
 tip.position.set(0,.439,.038);arm.add(tip)
 const panel=document.createElement('canvas')
 panel.width=384;panel.height=112
 const ctx=panel.getContext('2d')!,map=new T.CanvasTexture(panel);map.colorSpace=T.SRGBColorSpace
 const glass=new T.Mesh(new T.PlaneGeometry(.323,.094),new T.MeshBasicMaterial({map,toneMapped:false}))
 glass.position.set(0,-.415,.037)
 frame.add(bezel,marks,arm,glass)
 const aqua=new T.Color(0x71ffe4),red=new T.Color(0xef837a),off=new T.Color(0x56434a)
 let last=''
 return (phase:string,ms:number,age:number)=>{
  const stable=phase==='resolve'
  frame.visible=phase==='search'||stable||phase==='montage'
  if(!frame.visible)return
  const part=stable?1:ms/budgetMs
  const danger=1-part
  arm.rotation.z=half-arc*part
  if(!reduced)arm.rotation.z+=.021*danger**3*sin(age*12)
  const text=stable?'23 / 23':displayTime(ms)
  if(last===text)return
  last=text
  for(let i=0;i<=60;i++)marks.setColorAt(i,i/60>part?off:part<.16?red:aqua)
  marks.instanceColor!.needsUpdate=true
  ctx.fillStyle='#100e19';ctx.fillRect(0,0,384,112)
  ctx.fillStyle=part<.16?'#ff8b89':'#bbffed'
  ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.font='bold 86px monospace';ctx.fillText(text,192,60,363);map.needsUpdate=true
 }
}

function orrery(root:T.Group,high:boolean,metal:T.Material){
 const orbit=new T.Group(),n=high?92:46
 root.add(orbit)
 const rim=new Plate()
 rim.tube([0,0,-.045],[0,0,.043],.262,carbon,0,.262,n)
 for(const r of [.199,.256,.374,.397])rim.hoop(0,0,r<.3?.044:0,r,.005,gold,0,0,0,n)
 for(let i=0;i<23;i++){
  const t=markAt(i+.5),x=sin(t),y=cos(t)
  rim.tube([.189*x,.189*y,.047],[.267*x,.267*y,.045],.0023,gold,0,.0007,4)
  rim.tube([.254*x,.254*y,0],[.397*x,.397*y,0],.0047,hem,0,.008,6)
 }
 const dial=lettering(high)
 dial.position.z=.051
 orbit.add(new T.Mesh(carved(rim),metal),dial)
 const centre=new Plate()
 centre.oval(0,0,.041,.19,.19,.116,0xeee2cf,0,high?32:16)
 centre.hoop(0,0,.131,.121,.005,gold,0,0,0,n)
 centre.hoop(0,0,.148,.086,.009,black,0,0,0,n)
 for(let i=0;i<7;i++){
  const angle=i*tau/7
  centre.cable([[.086,0],[.123,.013],[.141,-.007],[.164,.004],[.189,.028]].map(([r,d])=>
   [sin(angle+d/r)*r,cos(angle+d/r)*r,.042+.116*Math.sqrt(1-(r/.19)**2)]),.0025,0xa68750,0,high?12:6,4)
 }
 root.add(new T.Mesh(carved(centre),new T.MeshStandardMaterial({vertexColors:true,metalness:.18,roughness:.22})))
 const breath=new T.MeshStandardMaterial({color:0xb4e4e6,emissive:0x55ffe0,roughness:.15,metalness:.31})
 const iris=new T.Mesh(new T.SphereGeometry(.078,24,16),breath)
 iris.position.z=.145;iris.scale.z=.59;root.add(iris)
 const cage=new Plate()
 cage.hoop(0,0,0,.038,.004,gold,0,0,0,high?16:9)
 cage.hoop(0,0,-.002,.03,.004,carbon,0,0,0,high?16:9)
 const sockets=new T.InstancedMesh(carved(cage).scale(1,1.49,1),metal,23)
 const glass=new T.MeshStandardMaterial({color:0xffffff,metalness:.37,roughness:.19})
 const shards=new T.InstancedMesh(new T.IcosahedronGeometry(.031,high?1:0).scale(1,1.53,.81),glass,23)
 const smoked=new T.Color(0x44405b),shine=new T.Color(0x69f3ce)
 const move=new T.Matrix4(),light=new T.Color()
 for(let i=0;i<23;i++){
  const a=markAt(i)
  move.makeRotationZ(-a).setPosition(.317*sin(a),.317*cos(a),0)
  sockets.setMatrixAt(i,move);shards.setMatrixAt(i,move);shards.setColorAt(i,smoked)
 }
 shards.boundingSphere=new T.Sphere(new T.Vector3(),1.1)
 shards.instanceMatrix.setUsage(T.DynamicDrawUsage)
 orbit.add(sockets,shards)
 let moving=-1
 return (time:number,found:Set<number>,insert:number,progress:number,resolve:number)=>{
  const fraction=found.size/23
  orbit.rotation.z=-time*.093
  orbit.rotation.y=.13*sin(time*.89)
  iris.scale.x=iris.scale.y=.94+.064*sin(4*time)+resolve*.27
  breath.emissiveIntensity=.32+.27*fraction+.15*cos(3*time)+resolve*.7
  // A cut can skip the last animation frame or start a new insertion.
  const slide=insert?1-ease(progress,0,.96):0
  const next=slide>0?insert-1:-1
  if(moving!==-1&&moving!==next){
   sockets.getMatrixAt(moving,move)
   shards.setMatrixAt(moving,move)
  }
  if(next!==-1){
   const t=markAt(next)+slide*.42,r=.317+.36*slide
   move.makeRotationZ(-t+slide*PI).setPosition(r*sin(t),r*cos(t),slide*.57)
   shards.setMatrixAt(next,move)
  }
  if(moving!==-1||next!==-1)shards.instanceMatrix.needsUpdate=true
  moving=next
  for(let i=0;i<23;i++){
   if(found.has(i+1)){
    light.copy(shine).multiplyScalar(1.48+fraction*.6+(i===moving?slide*2:0)+.21*cos(i+time*2))
    shards.setColorAt(i,light)
   }else shards.setColorAt(i,smoked)
  }
  shards.instanceColor!.needsUpdate=true
 }
}

function apparition(index:number,high:boolean){
 const b=new Plate()
 b.oval(0,0,0,.074,.057,.061,0x99b4be,0,high?24:12)
 b.oval(0,0,.034,.039,.037,.036,0x23726d,0,16)
 b.hoop(0,0,.062,.025,.003,0x9debd9,0,0,0,16)
 b.oval(0,0,.068,.015,.022,.005,0x030507)
 b.oval(-.008,.014,.074,.006,.006,.003,0xffffff)
 for(const s of side)b.cable([[-.082,0,.019],[0,s*.061,.024],[.082,0,.019]],.005,gold)
 const eye=new T.Mesh(carved(b),new T.MeshStandardMaterial({vertexColors:true,roughness:.13,metalness:.34}))
 eye.position.set(.545*sin(index*1.04),.54*cos(index*1.04),.075)
 return eye
}

// A broken crescent hangs from the closed fist, separated by a gap of air.
function eclipse(high:boolean){
 const b=new Plate()
 for(const s of side){
  b.cable([[0,-.038,0],[.085*s,-.122,0],[.107*s,-.274,0],[.042*s,-.407,0]],.019,carbon,0,high?16:9,6)
  b.cable([[.011*s,-.043,.012],[.074*s,-.126,.013],[.096*s,-.274,.013],[.042*s,-.407,.012]],.0033,gold,0,high?16:9,4)
 }
 for(const s of side){
  b.tube([0,-.314,0],[0,-.314+s*.16,0],.032,0xc8eeec,0,0,4)
  b.tube([0,-.59,0],[0,-.59+s*.089,0],.014,0x92cad4,0,0,4)
 }
 return carved(b)
}

export function theatreVisions(scene:T.Scene,high:boolean,reduced=false){
 const cast=new T.Group(),core=new T.Group()
 cast.name='IX · Riflesso'
 cast.position.set(0,1.2,-13.38)
 cast.visible=false
 cast.add(core)
 scene.add(cast)
 const satin=new T.MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:.08})
 const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.28,metalness:.54})
 const sheen=new T.MeshBasicMaterial({vertexColors:true})
 const body=mantle(high),hand=glove(high),crescent=eclipse(high),{hood,plate,mark,glint}=faceplate(high)
 const gesture=sleeves(cast,high,satin)
 const lightRing=new T.TorusGeometry(.117,.009,6,high?42:20)
 const contact=new T.CircleGeometry(1,20)
 const shade=new T.MeshBasicMaterial({color:0x100710,transparent:true,opacity:.48,depthWrite:false})
 const players=side.map(s=>{
  const figure=new T.Group(),head=new T.Group(),robe=new T.Mesh(body,satin)
  const collar=new T.Mesh(lightRing,new T.MeshStandardMaterial({emissive:s<0?0x71ffe4:0xe392ce,color:0x151d27}))
  const shadow=new T.Mesh(contact,shade)
  const lowered=new T.Mesh(crescent,metal)
  shadow.rotation.x=-PI/2;shadow.position.y=.008;shadow.scale.set(.32,.23,1)
  figure.position.x=3.2*s;figure.rotation.y=-s*.18
  head.position.y=1.72
  collar.position.y=1.54;collar.rotation.x=PI/2
  head.add(new T.Mesh(hood,satin),new T.Mesh(plate,mark),new T.Mesh(glint,sheen))
  figure.add(robe,collar,head,shadow,lowered);cast.add(figure)
  const palm=new T.Mesh(hand,satin)
  palm.scale.x=s
  core.add(palm)
  return {s,figure,robe,head,collar,palm,lowered}
 })
 const eyes=[-2,-1,0,1,2].map(n=>apparition(n,high))
 core.add(...eyes)
 const tick=orrery(core,high,metal)
 const meter=timepiece(core,high,reduced)
 return (phase:string,age:number,found:Set<number>,insert:number,progress:number,remaining=budgetMs,cue?:TheatreCue,words=0)=>{
  const prologue=phase==='prologue',alarm=phase==='alarm',incident=phase==='incident',resolve=phase==='resolve'
  cast.visible=prologue||alarm&&age>=13.5||incident||phase==='montage'||phase==='search'||resolve&&age<4
  if(!cast.visible)return
  const rest=prologue?1-ease(age,.35,1.95):0
  core.position.y=.8+.38*rest
  core.rotation.x=reduced?0:-rest*.19
  const time=reduced?0:age
  meter(phase,remaining,time)
  const rewind=incident?sin((time%3)*tau/3)*2.1:time
  tick(rewind,found,insert,reduced?1:progress,resolve?ease(age,.35,3.8):0)
  const warning=incident&&!reduced?ease(age,.32,1.68)*(1-ease(age,7.36,8.91)):0
  for(const {s,figure,robe,head,collar,palm,lowered} of players){
   const speaking=cue?.speaker===(s<0?'maskLeft':'maskRight')
   const voice=speaking?(reduced?.45:words):0
   const phrase=speaking&&!reduced?ease(age-cue.start,0,.86)*(1-ease(age-cue.start,2.1,3.54)):0
   gesture(figure,lowered,s,time,phrase,voice,warning)
   collar.material.emissiveIntensity=.33+voice*1.72
   head.rotation.y=s*(.057*cos(1.37*time+s)-.08+.21*phrase-.084*warning)
   head.rotation.x=(prologue?.187:.075)+.032*sin(.83*time+s)+voice*.041-.094*warning
   head.rotation.z=s*(.044*phrase-.084*warning)
   robe.scale.y=1+.0029*sin(2*time+s)
   lowered.visible=!prologue
   lowered.rotation.z=s*(.116+.032*sin(time*1.3+s)+.17*warning)
   lowered.rotation.x=-.19*warning-.047*phrase
   lowered.rotation.y=s*.34+.13*sin(time*.8+s)
   palm.visible=prologue&&age<2.9
   if(palm.visible){
    const away=ease(age,2,2.9)
    palm.position.set(s*(.384+away*.44),-.036-.13*away,-.012-.25*away)
    palm.rotation.z=s*(-.1-.37*away)
    palm.scale.set(s*(1-away),1-away,1-away)
   }
  }
  for(let i=0;i<eyes.length;i++){
   const eye=eyes[i]
   eye.visible=prologue&&age>=3
   if(!eye.visible)continue
   const open=ease(age,3+Math.abs(i-2)*.076,3.46+Math.abs(i-2)*.076)
   eye.scale.y=.012+.988*open
   eye.rotation.y=.27*(2-i)+.19*sin(4*time+i*.93)
   eye.rotation.x=.18*cos(1.41*time+i)
  }
 }
}
