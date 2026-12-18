import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {group,prng,pi,tau} from './rome-art'
import {foundry} from './rome-horde'
import {printMap} from './rome-pantry'
import {machine,timing,coffeeLabels,type CoffeeFrame} from './rome-coffee-cycle'
import {ease} from './rome-basket'
import type {World} from './api'

const steel=0xc6ceca,nickel=0x758680,black=0x10161a,wine=0x642130,gold=0xd4ad70
export const tray=.0685,spout=.105,buttonY=.385,buttonZ=.196
const torus=(r:number,t:number)=>new T.TorusGeometry(r,t,6,32)
const cylinder=(r:number,h:number,n=32)=>new T.CylinderGeometry(r,r,h,n)
const housing=(x:number,y:number,z:number,r=.008)=>new RoundedBoxGeometry(x,y,z,1,r)

function lcd(parent:T.Group,rtl:boolean){
 const map=printMap(608,232,()=>{})
 if(!map)return (_label:string,_ratio:number,_cups:number)=>{}
 const c=map.image.getContext('2d') as CanvasRenderingContext2D
 const screen=new T.Mesh(new T.PlaneGeometry(.225,.0858),new T.MeshBasicMaterial({map}))
 screen.position.set(0,.485,.197);parent.add(screen)
 let last='',bars=-1,n=-1
 return (label:string,ratio:number,cups:number)=>{
  const progress=Math.round(20*ratio)
  if(last===label&&bars===progress&&n===cups)return
  last=label;bars=progress;n=cups
  c.fillStyle='#061617';c.fillRect(0,0,608,232)
  c.textBaseline='middle';c.direction='ltr'
  c.fillStyle='#b9ac8b';c.font='bold 31px monospace';c.textAlign='left'
  c.fillText('03:17   /   ROMA',26,37)
  c.textAlign='right';c.fillStyle='#a5edce';c.fillText('0'+cups+' / 03',582,37)
  c.textAlign='center';c.direction=rtl?'rtl':'ltr'
  c.font='bold 62px system-ui, sans-serif';c.fillStyle='#f9ebce'
  c.fillText(label,304,120,556)
  for(let i=0;i<20;i++){
   c.fillStyle=i<bars?'#5effcc':'#234943';c.fillRect(27+28*i,189,23,11)
  }
  const gleam=c.createLinearGradient(0,0,608,232)
  gleam.addColorStop(0,'#e1fff621');gleam.addColorStop(.39,'#e1fff609')
  gleam.addColorStop(.4,'#e1fff600');gleam.addColorStop(1,'#e1fff60d')
  c.fillStyle=gleam;c.fillRect(0,0,608,232)
  map.needsUpdate=true
 }
}

// One bounded volume in the extraction bay. Follow the moving eye through
// the box in local space, with density falling off before every face.
function plume(parent:T.Group,high:boolean){
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{age:{value:0},pressure:{value:0}},
  vertexShader:`
   varying vec3 eye,point;
   void main(){
    eye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
    point=position;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec3 eye,point;
   uniform float age,pressure;
   void main(){
    vec3 ray=normalize(point-eye);
    vec3 farPlane=(mix(vec3(-.5),vec3(.5),step(vec3(0.),ray))-point)/(ray+vec3(.00001));
    float path=max(0.,min(farPlane.x,min(farPlane.y,farPlane.z)));
    float a=0.;
    const int steps=${high?11:6};
    for(int i=0;i<steps;i++){
     vec3 q=point+ray*(path*(float(i)+.5)/float(steps));
     float y=q.y+.5,t=10.*y-age*4.;
     vec2 curl=q.xz-y*.125*vec2(sin(t+q.x*3.),cos(t*.73+q.z));
     float shape=length(curl)/(.105+.24*y);
     float vapor=.58+.42*sin(16.*q.x-11.*q.z+sin(4.6*t+q.x*8.)+t);
     a+=(1.-smoothstep(.15,1.,shape))*vapor*sin(y*3.14159);
    }
    gl_FragColor=vec4(.8,.96,1.,min(.48,pressure*path*a/float(steps)));
    #include <colorspace_fragment>
   }`
 })
 const mist=new T.Mesh(new T.BoxGeometry(),material)
 mist.scale.set(.186,.143,.143);mist.visible=false;parent.add(mist)
 return (time:number,bottom:number,pressure:number)=>{
  mist.visible=pressure>.01
  if(!mist.visible)return
  const h=.284-bottom
  mist.position.set(0,bottom+h*.5,spout+.028)
  mist.scale.y=h
  material.uniforms.age.value=time
  material.uniforms.pressure.value=pressure
 }
}

// Free surface of the drink. The coffee stays level as the paper cup tilts.
// Intersect the horizontal plane with its tapered inner wall at each angle.
export const cupRadius=(height:number)=>.028+.1425*height
function crema(parent:T.Group,high:boolean){
 const n=high?48:24
 const map=printMap(256,256,c=>{
  const rand=prng(728),blend=c.createRadialGradient(122,126,17,128,128,130)
  blend.addColorStop(0,'#66412a');blend.addColorStop(.74,'#a5693a')
  blend.addColorStop(.967,'#dca166');blend.addColorStop(1,'#704426')
  c.fillStyle=blend;c.fillRect(0,0,256,256)
  for(let j=0;j<800;j++){
   const a=rand()*tau,r=125*(1-rand()**3)
   c.fillStyle=rand()<.48?'#3e170f62':'#ffe6b557'
   c.beginPath();c.arc(128+Math.cos(a)*r,128+Math.sin(a)*r,rand()*2.9+.3,0,tau);c.fill()
  }
  // Two eddies of lighter crema spread from the jets and feather out.
  for(const x of [78,178]){
   for(let j=0;j<52;j++){
    const angle=rand()*tau,radius=rand()*38+4
    c.strokeStyle=j%3?'#ffe9b528':'#5f2d1649'
    c.lineWidth=.5+rand()*2.2
    c.beginPath();c.ellipse(x,128,radius,radius*1.52,.38,angle,angle+rand()*2.8);c.stroke()
   }
   for(let j=0;j<36;j++){
    const a=rand()*tau,r=16+rand()*33,u=x+r*Math.cos(a),v=128+1.4*r*Math.sin(a),q=.4+rand()*2.4
    c.fillStyle='#52261490'
    c.beginPath();c.arc(u,v,q,0,tau);c.fill()
    c.strokeStyle='#ffedbbac';c.lineWidth=.8
    c.beginPath();c.arc(u,v,q,2.9,4.76);c.stroke()
   }
  }
 })
 // Separate the meniscus from the body. Share seam vertices to avoid a
 // bright spoke in the reflected strip when the cup rolls towards the eye.
 const bands=[.39,.92,1]
 const disk=new T.BufferGeometry(),indices:number[]=[]
 const v=new T.BufferAttribute(new Float32Array((1+bands.length*n)*3),3).setUsage(T.DynamicDrawUsage)
 const uv=new T.BufferAttribute(new Float32Array(v.count*2),2)
 uv.setXY(0,.5,.5)
 const rays=Array.from({length:n},(_,j)=>{
  const a=tau*j/n,x=Math.cos(a),z=Math.sin(a)
  for(let k=0;k<bands.length;k++){
   const h=1+k*n,i=h+j,next=h+(j+1)%n
   uv.setXY(i,.5+.5*bands[k]*x,.5-.5*bands[k]*z)
   if(k===0)indices.push(0,next,i)
   else indices.push(i-n,next,i,i-n,next-n,next)
  }
  return {a,x,z}
 })
 disk.setIndex(indices);disk.setAttribute('position',v);disk.setAttribute('uv',uv)
 const liquid=new T.Mesh(disk,new T.MeshPhongMaterial({map,color:map?0xffefe0:0xa87048,specular:0xf2c992,shininess:78,side:T.DoubleSide}))
 liquid.frustumCulled=false;parent.add(liquid)
 let last=-1,angle=0
 return (height:number,tilt:number,time:number,wave:number)=>{
  liquid.visible=height>.003
  if(!liquid.visible)return
  if(!wave&&last===height&&angle===tilt)return
  last=wave?-1:height;angle=tilt
  const slope=Math.tan(tilt)
  v.setXYZ(0,0,height,0)
  for(let j=0;j<n;j++){
   const {a,x,z}=rays[j]
   const edge=cupRadius(height)/(1-.1425*z*slope)
   const top=T.MathUtils.clamp(height+edge*z*slope+.00072+.001*wave*Math.sin(time*16+a*4),.002,.101)
   const r=cupRadius(top)
   for(let k=0;k<bands.length;k++){
    const d=r*bands[k]
    const ripple=.00085*wave*Math.sin(time*18-k*3.1+a*2)
    const y=k===2?top:T.MathUtils.clamp(height+d*z*slope+ripple,.0016,.101)
    v.setXYZ(1+k*n+j,d*x,y,d*z)
   }
  }
  v.needsUpdate=true;disk.computeVertexNormals()
 }
}

function paperCup(root:T.Group,high:boolean){
 const cup=group(root,0,tray,spout)
 const label=printMap(768,320,c=>{
  c.fillStyle='#efe4c5';c.fillRect(0,0,768,320)
  const rnd=prng(273)
  for(let i=0;i<3200;i++){
   c.fillStyle=i%2?'#a1814b36':'#fff4d756'
   c.fillRect(rnd()*768,rnd()*320,1+rnd()*3,1)
  }
  c.fillStyle='#592431';c.fillRect(0,63,768,184)
  for(const y of [71,234]){c.fillStyle='#d2b37f';c.fillRect(0,y,768,3)}
  for(const x of [0,384,768]){
   c.fillStyle='#fff0c7';c.font='bold 76px Georgia, serif';c.textAlign='center'
   c.fillText('03·17',x,172);c.font='bold 22px monospace';c.fillText('R O M A',x,209)
  }
  c.fillStyle='#b49b77';c.fillRect(170,0,1.5,320)
 })
 // The rim reaches several hundred pixels in the final shot. Bake a soft
 // contact field on the paper once, then bring it in with the grasp.
 const sides=high?64:40
 const wall=new T.CylinderGeometry(.044,.029,.105,sides,high?10:7,true)
 const points=wall.attributes.position
 const mask=new Float32Array(points.count)
 const tint=new T.BufferAttribute(new Float32Array(points.count*3).fill(1),3)
 wall.setAttribute('color',tint)
 for(let i=0;i<points.count;i++){
  const y=points.getY(i)*1000+52.5
  const a=Math.atan2(points.getZ(i),points.getX(i))
  const thumb=Math.exp(-((y-72)**2/293+(a-1.11)**2/.42))
  const heel=Math.exp(-((y-52)**2/1466+a*a/.31))
  const fingers=ease(y,4,22)*(1-ease(y,80,103))*ease(a,-2.62,-1.89)*(1-ease(a,-.52,.23))
  mask[i]=Math.min(.48,.43*thumb+.33*heel+.32*fingers)
 }
 let previous=0
 function shade(amount:number){
  if(amount===previous)return
  previous=amount
  for(let i=0;i<points.count;i++){
   const occlusion=amount*mask[i]
   tint.setXYZ(i,1-.81*occlusion,1-occlusion,1-occlusion)
  }
  tint.needsUpdate=true
 }
 const paper=new T.Mesh(wall,new T.MeshStandardMaterial({map:label,roughness:.87,vertexColors:true}))
 paper.position.y=.0525;cup.add(paper)
 const skin=foundry(high)(cup)
 skin.add(new T.CylinderGeometry(.043,.028,.105,sides,1,true).translate(0,.0525,0),0xeeddb9)
 skin.add(cylinder(.0285,.002).translate(0,.001,0),0xb29978)
 skin.add(new T.TorusGeometry(.0435,.0025,high?9:6,sides).rotateX(pi/2).translate(0,.105,0),0xfff0d7)
 skin.add(torus(.029,.0011).rotateX(pi/2).translate(0,.003,0),0xfff0d7)
 skin.finish()
 return {cup,level:crema(cup,high),shade}
}

export function* brewer(w:World,shop:T.Group){
 const root=group(shop,machine.x,machine.y,machine.z)
 root.name='03·17'
 const cast=foundry(w.high,true,true)
 const body=cast(root)
 body.add(housing(.35,.541,.287,.019).translate(0,.298,-.169),black)
 body.add(housing(.358,.053,.51).translate(0,.0325,-.05),black)
 body.add(housing(.345,.231,.286,.018).translate(0,.451,.04),wine)
 body.add(housing(.355,.018,.475,.006).translate(0,.564,-.054),steel)
 body.add(housing(.34,.008,.465,.004).translate(0,.577,-.052),black)
 body.add(housing(.316,.189,.016).translate(0,.449,.183),0x241d24)
 body.add(housing(.24,.098,.01).translate(0,.485,.192),nickel)
 // End caps and slots on the rear panels. The worktop has a clear lip
 // behind the loose sugar sachets, with a pair of shallow anti-slip feet.
 for(const s of [-1,1]){
  for(const z of [-.26,.14])body.add(cylinder(.028,.006,12).translate(.123*s,.003,z),black)
  body.box(steel,.17*s,.448,.112,.005,.196,.1)
  body.box(gold,.151*s,.449,.192,.002,.166,.003)
  for(let j=0;j<10;j++)body.box(nickel,.175*s,.13+j*.017,-.2,.002,.005,.159)
  body.add(cylinder(.009,.058,16).translate(.016*s,.265,spout),steel)
  body.add(cylinder(.006,.004,12).translate(.016*s,.235,spout),black)
  body.add(cylinder(.012,.009,12).translate(.016*s,.286,spout),nickel)
  body.add(cylinder(.014,.004).translate(.016*s,.281,spout),steel)
  body.add(cylinder(.0097,.0014).translate(.016*s,.244,spout),gold)
  body.add(cylinder(.0097,.0014).translate(.016*s,.248,spout),nickel)
  body.add(cylinder(.033,.014,24).rotateX(pi/2).translate(.111*s,.386,.19),nickel)
  body.add(cylinder(.029,.006,24).rotateX(pi/2).translate(.111*s,.386,.199),black)
  for(let j=0;j<=8;j++){
   const a=j*.56-.64
   body.body(j===8?0xb33037:0xbdb6a4,.111*s+.022*Math.cos(a),.386+.022*Math.sin(a),.203,.0018,.0018,.001)
  }
  for(let j=0;j<16;j++){
   if(j%2===0)continue
   const a=j*.28-.64
   body.box(0xebe6d9,.111*s+.022*Math.cos(a),.386+.022*Math.sin(a),.203,.003,.0007,.001,a)
  }
  body.add(torus(.029,.001).translate(.111*s,.386,.202),gold)
  body.add(cylinder(.004,.003,12).rotateX(pi/2).translate(.111*s,.386,.204),steel)
 }
 body.add(cylinder(.041,.011).rotateX(pi/2).translate(0,buttonY,.191),steel)
 body.add(cylinder(.035,.007).rotateX(pi/2).translate(0,buttonY,.196),black)
 body.box(nickel,0,.199,-.019,.31,.259,.014)
 body.box(black,0,.195,-.01,.285,.23,.004)
 body.add(housing(.316,.009,.221,.004).translate(0,.0635,.083),steel)
 for(let i=-9;i<=9;i++){
  const x=.0158*i
  body.box(black,x,.068,.084,.007,.0008,.183)
  body.box(nickel,x+.0038,.068,.084,.0008,.0006,.183)
 }
 for(const z of [.018,.15])body.box(steel,0,.0682,z,.305,.0005,.006)
 body.add(housing(.211,.041,.14).translate(0,.316,.098),nickel)
 body.add(housing(.179,.007,.109,.002).translate(0,.292,.106),black)
 for(const s of [-1,1])body.box(0xffecc0,.069*s,.287,.122,.025,.002,.033,0,true)
 // The hopper is visible above the rim, under a smoked bell.
 body.add(cylinder(.095,.023).translate(0,.5925,-.073),nickel)
 body.add(cylinder(.108,.015).translate(0,.715,-.073),black)
 body.add(cylinder(.105,.003).translate(0,.724,-.073),steel)
 body.add(cylinder(.019,.011).translate(0,.731,-.073),black)
 body.finish()
 yield
 const bell=new T.Mesh(new T.CylinderGeometry(.105,.091,.105,32,1,true),
  new T.MeshPhongMaterial({color:0xbcb89f,specular:0xfff3d9,shininess:91,transparent:true,opacity:.27,depthWrite:false}))
 bell.position.set(0,.656,-.073);root.add(bell)
 const detail=w.high?foundry(false,true,true):cast
 const grinder=group(root,0,.604,-.073),seeds=detail(grinder)
 seeds.add(new T.CylinderGeometry(.087,.084,.054,24).translate(0,.027,0),0x2d1f1b)
 const rng=prng(351)
 for(let i=0;i<(w.high?77:38);i++){
  const a=i*2.39996,r=.078*Math.sqrt(rng()),y=.054+.023*(1-r/.085)*rng(),x=r*Math.cos(a),z=r*Math.sin(a)
  seeds.body(i%3?0x4e2d20:0x704128,x,y,z,.012,.007,.008,.13*Math.sin(i))
  seeds.box(0x291716,x,y+.006,z,.016,.001,.001)
 }
 seeds.finish()
 const needles=[-1,1].map(s=>{
  const pivot=group(root,.111*s,.386,.204),needle=cast(pivot)
  needle.box(gold,.007,0,0,.024,.0016,.001)
  needle.finish()
  return pivot
 })
 const button=group(root,0,buttonY,buttonZ),key=cast(button)
 key.add(cylinder(.029,.016).rotateX(pi/2),wine)
 key.add(torus(.018,.0014).translate(0,0,.008),0xfeeed3,true)
 key.box(0xfff1de,0,.011,.008,.003,.017,.002,0,true);key.finish()
 const ring=new T.Mesh(torus(.033,.002),new T.MeshBasicMaterial({color:0x81ffcd}))
 ring.position.set(0,buttonY,.201);root.add(ring)
 // Condensate catches the overhead strip. One batch of drops ages in
 // with the boiler, with no particles or extra lights in the store.
 const dew=group(root),drops=detail(dew)
 for(let i=0;i<(w.high?49:20);i++){
  const x=(rng()-.5)*.212,y=.309+rng()*.024,s=.0006+.002*rng()
  drops.body(0x8eaaa8,x,y,.168,s,1.15*s,.81*s)
  drops.body(0xf4ffec,x-.36*s,y+.43*s,.168+.61*s,.3*s,.31*s,.25*s,0,true)
 }
 drops.finish();dew.visible=false
 const mist=plume(root,w.high),display=lcd(root,w.lang==='ar'||w.lang==='he')
 const text=coffeeLabels(w.lang??(w.it?'it':'en'))
 yield
 const {cup,level,shade}=paperCup(root,w.high)
 const streams=[-1,1].map(side=>{
  // Narrow the jet as it accelerates. The corkscrew variation travels
  // down the stream, leaving its origin fixed to the outlet.
  const sides=7,rows=w.high?13:7
  const mesh=new T.CylinderGeometry(.00255,.00155,1,sides,rows,true)
  const verts=mesh.getAttribute('position'),rest=verts.clone()
  const tone=new Float32Array(verts.count*3)
  for(let i=0;i<verts.count;i++){
   const grain=.84+.16*Math.sin(tau*(i%(sides+1))/sides*3)
   tone.set([grain,grain,grain],3*i)
  }
  mesh.setAttribute('color',new T.BufferAttribute(tone,3))
  const stream=new T.Mesh(mesh,new T.MeshPhongMaterial({vertexColors:true,specular:0xd9a761,shininess:78}))
  const dark=new T.Color(0x512612),blond=new T.Color(0xc88549)
  function pour(fill:number,time:number,wave:number){
   stream.material.color.copy(dark).lerp(blond,fill)
   for(let j=0;j<=rows;j++){
    const u=j/rows,p=14*u-19*time+side
    const r=1+wave*.1*Math.sin(p*1.36),wobble=wave*u*.00086
    const dx=Math.cos(p)*wobble,dz=Math.sin(p)*wobble
    for(let k=0;k<=sides;k++){
     const i=j*(sides+1)+k
     verts.setXYZ(i,rest.getX(i)*r+dx,rest.getY(i),rest.getZ(i)*r+dz)
    }
   }
   verts.needsUpdate=true
  }
  stream.position.set(side*.016,0,spout);root.add(stream);stream.visible=false
  const drop=new T.Mesh(new T.SphereGeometry(.003,10,7),stream.material)
  drop.visible=false;root.add(drop)
  return {stream,drop,pour}
 })

 function run(state:CoffeeFrame,cups:number,time:number){
  const {phase,age,active}=state
  const t=phase==='brew'?age:active?timing.ready:0
  const fill=ease(t,timing.pour+.07,timing.cut+.08)
  const sip=phase==='sip'?age:0
  const left=1-ease(sip,.4,1.08)
  const height=.002+.086*fill*left
  const grinding=t>=timing.grind&&t<timing.pour
  const pouring=t>=timing.pour&&t<timing.cut
  const off=!active&&cups>=3
  const colour=off?0xb33f4a:phase==='brew'?0xffd485:0x81ffcd
  ring.material.color.setHex(colour)
  const label=off?text[6]:!active?text[1]:phase==='brew'?(grinding?text[2]:t<timing.grind?text[1]:text[3]):phase==='ready'?text[4]:text[5]
  display(label,fill,cups)
  button.position.z=buttonZ-.006*press(t)
  grinder.rotation.y=w.reduced?0:1.28*ease(t,timing.grind,timing.pour)
  dew.visible=t>timing.pour
  const wave=w.reduced?0:pouring?1:phase==='lift'?.49:0
  const extraction=ease(t,timing.pour-.28,timing.pour+.33)*(1-ease(t,timing.cut-.06,timing.ready))
  needles[0].rotation.z=3.63-2.85*extraction+.027*wave*Math.sin(time*16)
  needles[1].rotation.z=2.22-1.11*ease(t,timing.grind,timing.pour)
  level(height,cup.rotation.x,time,wave)
  for(const [i,{stream,drop,pour}] of streams.entries()){
   const from=timing.pour+.036*i
   const length=.233-(tray+height)
   const top=.233-length*ease(t,timing.cut,timing.cut+.077)
   const bottom=.233-length*ease(t,from,from+.088)
   stream.visible=top>bottom+.0001
   if(stream.visible){
    pour(fill,time,wave)
    stream.scale.y=top-bottom
    stream.position.y=(top+bottom)*.5
   }
   const fall=(t-timing.cut-.091-.12*i)/.145
   drop.visible=fall>0&&fall<1
   if(drop.visible){
    drop.position.copy(stream.position);drop.position.y=.233-length*fall*fall
    drop.scale.y=1+fall*.8
   }
  }
  const picked=phase==='lift'?ease(age,0,.26):phase==='sip'||phase==='hold'?1:0
  shade(phase==='lift'?ease(age,.142,.294):picked)
  mist(w.reduced?0:time,tray+height,(1-picked)*ease(t,timing.pour-.14,timing.pour+.55)*(w.reduced?.59:1.04))
 }
 return {root,cup,run,text}
}

export const press=(t:number)=>ease(t,timing.press-.066,timing.press+.025)*(1-ease(t,timing.press+.106,timing.press+.215))
