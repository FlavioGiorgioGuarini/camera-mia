import * as T from 'three'
import {base} from '../base.ts'

const {PI,sin,cos}=Math
const tau=2*PI
type Brush=CanvasRenderingContext2D

// Two instanced batches, shared falloff. The apron and the steps are at
// different heights. Keep the footprints on each supporting plane.
const feet=new WeakMap<T.Scene,T.MeshBasicMaterial>()
export function contact(scene:T.Scene){
 let material=feet.get(scene)
 if(!material){
  const n=32,rgba=new Uint8Array(n*n*4).fill(255)
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const d=Math.hypot((x+.5)/n*2-1,(y+.5)/n*2-1)
   rgba[(y*n+x)*4+3]=Math.round(171*(1-T.MathUtils.smoothstep(d,.18,1)))
  }
  const map=new T.DataTexture(rgba,n,n)
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipMapLinearFilter
  map.generateMipmaps=true;map.needsUpdate=true
  material=new T.MeshBasicMaterial({map,color:0x110810,transparent:true,depthWrite:false})
  feet.set(scene,material)
 }
 return material
}

// All gilding, inlay and plaster are drawn on the device. The studies stay private.
function theatrePaint(high:boolean){
 let seed=1903
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function tile(w:number,h:number,paint:(p:Brush)=>void,detail=high?1:.5){
  if(typeof document==='undefined')return null
  const c=document.createElement('canvas')
  c.width=w*detail;c.height=h*detail
  const p=c.getContext('2d')
  if(!p)return null
  p.scale(detail,detail);paint(p)
  const map=new T.CanvasTexture(c)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.anisotropy=high?4:2;map.colorSpace=T.SRGBColorSpace
  return map
 }
 function oval(p:Brush,x:number,y:number,a:number,b:number,angle=0){
  p.beginPath();p.ellipse(x,y,a,b,angle,0,tau);p.fill()
 }
 function field(p:Brush,h:number,...colors:string[]){
  const g=p.createLinearGradient(0,0,0,h)
  colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c))
  p.fillStyle=g;p.fillRect(0,0,512,h)
 }
 function relief(p:Brush,x:number,y:number,r:number,n:number){
  p.save();p.translate(x,y)
  p.fillStyle='#885329';oval(p,0,2,r,r)
  p.fillStyle='#f9dfa3';oval(p,0,-1,r*.97,r*.97)
  p.fillStyle='#a5753c';oval(p,0,0,r*.86,r*.86)
  for(let i=0;i<n;i++){
   p.rotate(tau/n)
   p.fillStyle='#7d4a22';oval(p,0,r*.45,r*.16,r*.42)
   p.fillStyle='#f6cc78';oval(p,-1,r*.48,r*.12,r*.37)
   p.fillStyle='#fff4c6';oval(p,-1,r*.58,r*.075,r*.21)
  }
  p.fillStyle='#9f5829';oval(p,0,0,r*.26,r*.26)
  p.fillStyle='#ffd786';oval(p,-1,-1,r*.19,r*.19)
  p.restore()
 }
 // Acanthus scrolls on the front rail. Dark offsets form the plaster undercuts.
 const frieze=tile(512,160,p=>{
  field(p,160,'#755134','#fff2c2','#c79756','#f8e6c6','#ffe9b8','#d3ac74','#fff4cc','#9a683e')
  for(const s of [-1,1]){
   p.save();p.translate(256,80);p.scale(s,1)
   for(let j=0;j<2;j++){
    p.translate(0,j?-3:3)
    p.strokeStyle=j?'#f8d999':'#8f582e';p.lineWidth=j?5:7
    p.beginPath();p.moveTo(48,26)
    p.bezierCurveTo(118,28,69,-55,142,-40)
    p.bezierCurveTo(225,-19,153,51,127,7)
    p.bezierCurveTo(116,-13,149,-26,153,-5);p.stroke()
    p.beginPath();p.moveTo(163,-26);p.bezierCurveTo(201,-50,236,-36,225,-9);p.stroke()
    p.fillStyle=j?'#d8a154':'#73432a'
    for(let i=0;i<6;i++)oval(p,64+i*6,7-i*8,6,17,-1+i*.086)
    for(let i=0;i<7;i++)oval(p,171+i*7,12+i*3,5,16,-.45+i*.27)
   }
   relief(p,222,1,16,8)
   for(let i=0;i<16;i++){
    p.fillStyle='#8c582b';oval(p,i*16,61,5,6)
    p.fillStyle='#ffedac';oval(p,i*16,59,4,5)
   }
   p.restore()
  }
  relief(p,256,80,54,18)
  for(const x of [0,512]){
   const g=p.createRadialGradient(x,65,0,x,65,116)
   g.addColorStop(0,'#fffae7');g.addColorStop(1,'#ffd68800')
   p.fillStyle=g;p.fillRect(0,0,512,160)
  }
 })
 const boards=tile(512,512,p=>{
  for(let row=0;row<8;row++){
   p.fillStyle=['#a56743','#a66a4d','#bb8060','#9c664b'][Math.floor(rand()*4)]
   p.fillRect(0,row*64,512,64)
   const cut=Math.floor(rand()*512)
   p.fillStyle='#46281e';p.fillRect(0,row*64,512,1.8);p.fillRect(cut,row*64,1.7,64)
   p.fillStyle='#e7c491';p.fillRect(0,row*64+2,512,.8)
   for(let i=0;i<100;i++){
    const y=row*64+5+rand()*53,dy=rand()*6
    p.strokeStyle=rand()<.5?'#45151431':'#ffce8c32';p.lineWidth=rand()+.32
    p.beginPath();p.moveTo(0,y);p.bezierCurveTo(138,y+dy,352,y-dy,512,y);p.stroke()
   }
  }
 })
 const panels=tile(512,512,p=>{
  field(p,512,'#260e12','#80142b','#a52236','#851d2c','#41121a')
  for(const w of [21,38,86]){
   p.strokeStyle='#4b1915';p.lineWidth=8;p.strokeRect(w,w+3,512-2*w,512-2*w)
   p.strokeStyle=w===38?'#aa7346':'#eac576';p.lineWidth=4
   p.strokeRect(w,w,512-2*w,512-2*w)
  }
  for(const x of [64,448])for(const y of [64,448])relief(p,x,y,18,8)
  for(let i=0;i<10;i++){
   p.fillStyle='#e5bb6e';p.fillRect(109+i*30,244,11,24+40*(.5+.5*cos(i*2)))
  }
 })
 const clock=tile(512,512,p=>{
  p.translate(256,256);p.fillStyle='#e6d896';p.fillRect(-256,-256,512,512)
  p.strokeStyle='#7a4523';p.lineWidth=6
  for(const r of [241,174,157]){
   p.beginPath();p.arc(0,0,r,0,tau);p.stroke()
  }
  p.font='bold 41px Georgia, serif';p.textAlign='center';p.textBaseline='middle'
  p.fillStyle='#3e211c'
  for(let i=0;i<60;i++){
   if(i%5===0)p.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i/5],0,-202)
   p.fillRect(-2,-236,4,i%5===0?13:7);p.rotate(tau/60)
  }
  relief(p,0,0,64,16)
 })
 const sky=tile(1024,1024,p=>{
  p.translate(512,512)
  const g=p.createRadialGradient(0,0,70,0,0,511)
  for(const [i,c] of ['#72d1e4','#adc5dc','#f9e3ca','#bf9f91','#7d4750','#351d33'].entries())g.addColorStop(i/5,c)
  p.fillStyle=g;p.fillRect(-512,-512,1024,1024)
  // Cold and warm strata echo a painted, backlit sky rather than a live skybox.
  for(let i=0;i<120;i++){
   const a=rand()*tau,d=136+rand()*317,x=cos(a)*d,y=sin(a)*d
   for(let j=0;j<25;j++){
    const v=rand()*tau,s=rand()*50
    p.fillStyle=['#34406927','#94373423','#fff5dc2d','#ffe6ab37','#ffdaa229'][Math.floor(rand()*5)]
    oval(p,x+s*sin(v),y+s*cos(v),rand()*40+5,rand()*13+4,a+PI/2)
   }
  }
  for(let i=0;i<48;i++){
   p.rotate(tau/48)
   p.fillStyle='#5e382e';oval(p,0,478,30,31)
   p.fillStyle='#c29661';oval(p,0,476,27,30)
   p.fillStyle='#392b37';oval(p,0,482,18,21)
   p.strokeStyle='#f0cca4';p.lineWidth=4
   p.beginPath();p.moveTo(-32,492);p.lineTo(0,431);p.lineTo(32,492);p.stroke()
  }
  for(let i=0;i<4;i++){
   p.rotate(PI/2)
   for(const s of [-1,1]){
    p.save();p.scale(s,1);p.fillStyle='#3c2730'
    p.beginPath();p.moveTo(-1,94);p.lineTo(80,94);p.quadraticCurveTo(2,175,8,296)
    p.quadraticCurveTo(10,380,70,426);p.lineTo(-1,463);p.fill()
    for(let k=0;k<19;k++){
     const y=114+k*17,x=10+(.0021*(y-269)**2)
     p.fillStyle=k%2?'#aa7544':'#764737';oval(p,x,y,6,16,.47)
    }
    p.restore()
   }
   relief(p,0,165,21,8);relief(p,0,390,25,9)
  }
  for(let i=0;i<48;i++){p.rotate(tau/48);relief(p,0,105,6,8)}
 })
 const labels=tile(19*64,7*40,p=>{
  p.fillStyle='#381c18';p.fillRect(0,0,19*64,7*40)
  p.textBaseline='middle';p.textAlign='center';p.font='bold 21px Georgia,serif';p.fillStyle='#ffe2a0'
  for(let i=0;i<19;i++)for(let j=0;j<7;j++){
   const x=i*64,y=j*40
   p.strokeStyle='#f0c482';p.strokeRect(x+2,y+2,60,36)
   p.fillText((j+1)+' · '+String(i+1).padStart(2,'0'),x+32,y+21,56)
  }
 },1)
 const halo=tile(64,64,p=>{
  const g=p.createRadialGradient(32,32,1,32,32,32)
  g.addColorStop(0,'#fffada');g.addColorStop(.28,'#ffbb6c69');g.addColorStop(1,'#f4934900')
  p.fillStyle=g;p.fillRect(0,0,64,64)
 },1)
 return {boards,frieze,panels,sky,clock,labels,halo}
}

// Local coordinates keep the piping, ferrules and upholstery anchored to a
// single instanced chair. Finish is constant across each separate component.
const chairFinish=`
 vec3 p=seatLocal.xyz;
 float part=seatLocal.w;
 float pile=step(.5,part)*(1.-step(2.5,part));
 float brass=0.;
 float aa=clamp(max(fwidth(p.x),fwidth(p.y)),.0006,.02);
 float detail=1.-smoothstep(.005,.017,aa);
 if(abs(part-1.)<.5){
  // Rounded inset follows the crown of the backrest. The narrow shadow
  // inside the piping opens onto gently raised, vertically brushed velvet.
  float u=abs(p.x)/.267,e=u*u;
  float crown=1.062-e*(.048+.019*e*e*e*e*e);
  vec2 q=vec2(.042)-vec2(.267-abs(p.x),min(crown-p.y,p.y-.414));
  float inset=.042-length(max(q,vec2(0.)))-min(0.,max(q.x,q.y));
  pile=smoothstep(.011-aa,.016+aa,inset);
  brass=(1.-smoothstep(.0008,.0023+aa,abs(inset-.015)))*detail;
  float seam=1.-smoothstep(.001,.0035+aa,abs(inset-.032));
  float roll=1.-smoothstep(.002,.009+aa,abs(inset-.024));
  float pad=smoothstep(.424,.84,p.y)*(.74+.26*(1.-e));
  vec3 velvet=diffuseColor.rgb*(.54+.77*pad+.41*roll-.38*seam);
  velvet*=1.+.065*cos(33.*p.x)*smoothstep(.037,.096,inset);
  diffuseColor.rgb=mix(vec3(.107,.025,.014),velvet,pile);
 }else if(abs(part-2.)<.5){
  diffuseColor.rgb*=.55+.45*smoothstep(.4,.483,p.y);
 }else if(abs(part-3.)<.5){
  brass=.33*(1.-smoothstep(.002,.006+aa,abs(p.y-.029)));
 }else if(abs(part-4.)<.5){
  float end=abs(p.z);
  float pad=smoothstep(.654,.667,p.y-.02*p.z);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.183,.009,.023),pad);
  brass=max(smoothstep(.239,.247,end),.75*(1.-smoothstep(.002,.006+aa,abs(end-.204)))*detail);
 }else if(part>4.5){
  brass=max(1.-smoothstep(.036,.043,p.y),1.-smoothstep(.003,.008+aa,abs(p.y-.59)));
 }
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.58,.278,.078),brass);
 pile*=1.-brass;
 float napShade=(.68+.54*texelRoughness.b)*(.64+.36*texelRoughness.r);
 diffuseColor.rgb*=mix(1.,napShade,pile);
 roughnessFactor=mix(.44-.136*brass,roughnessFactor,pile);
`

// One pair of maps per visit, shared across every tier and seat. Start with
// neutral texels so a slow request can't black out the auditorium.
const fabrics=new WeakMap<T.Scene,{surface:T.Texture;normal:T.Texture}>()
export function upholstery(scene:T.Scene,high:boolean,coloured:boolean|'seating'=false){
 const chair=coloured==='seating'
 const material=new T.MeshStandardMaterial({roughness:.96,vertexColors:!!coloured,side:coloured?T.FrontSide:T.DoubleSide})
 // The curtain returns also use vertex colours, but have no seat coordinates.
 if(chair)material.customProgramCacheKey=()=>'IX-seating-1'
 if(typeof Image==='undefined'||typeof document==='undefined')return material
 let maps=fabrics.get(scene)
 if(!maps){
  const load=(layer:string,neutral:string)=>{
   const c=document.createElement('canvas');c.width=c.height=1
   const ctx=c.getContext('2d')!
   ctx.fillStyle=neutral;ctx.fillRect(0,0,1,1)
   const tex=new T.Texture<HTMLCanvasElement|HTMLImageElement>(c)
   tex.wrapS=tex.wrapT=T.RepeatWrapping
   tex.anisotropy=high?4:1;tex.needsUpdate=true
   const image=new Image()
   const detach=()=>{image.onload=image.onerror=null;tex.removeEventListener('dispose',detach)}
   image.onload=()=>{
    detach()
    // TexStorage2D is immutable. A frame on a slow connection may have
    // already allocated the 1x1 neutral texel. Release that storage before
    // the full map is uploaded, keeping the shared material bindings.
    tex.dispose()
    tex.image=image;tex.needsUpdate=true
   }
   image.onerror=detach
   tex.addEventListener('dispose',detach)
   image.src=base+'crossing/textiles/velour-'+(high?'full':'light')+'-'+layer+'.webp'
   return tex
  }
  maps={surface:load('surface','#ffe6aa'),normal:load('normal','#8080ff')}
  fabrics.set(scene,maps)
 }
 material.normalMap=maps.normal;material.normalScale.setScalar(.81)
 material.roughnessMap=maps.surface
 // R = cavity, G = roughness, B = dyed pile variation. Isolate the red
 // upholstery by pigment to keep the seat's carved wood and brass distinct.
 material.onBeforeCompile=s=>{
  if(chair){
   s.vertexShader='attribute float finish; varying vec4 seatLocal;\n'+s.vertexShader.replace(
    '#include <begin_vertex>','#include <begin_vertex>\n seatLocal=vec4(position,finish);')
   s.fragmentShader='varying vec4 seatLocal;\n'+s.fragmentShader.replace(
    '#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n metalnessFactor=.39*brass;')
    .replace('#include <normal_fragment_maps>',`
     vec3 frameNormal=normal;
     #include <normal_fragment_maps>
     normal=normalize(mix(frameNormal,normal,pile));`)
  }
  s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   ${chair?chairFinish:`
   float pile=smoothstep(.002,.012,diffuseColor.b-diffuseColor.g);
   float napShade=(.74+.39*texelRoughness.b)*(.68+.32*texelRoughness.r);
   diffuseColor.rgb*=mix(1.,napShade,pile);
   roughnessFactor=mix(.5,roughnessFactor,pile);`}`)
  .replace('#include <opaque_fragment>',`
   float rim=1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.);
   outgoingLight+=diffuseColor.rgb*(.08+.81*rim*rim)*pile;
   #include <opaque_fragment>`)
 }
 return material
}
const painted=new WeakMap<T.Scene,ReturnType<typeof theatrePaint>>()
export function workshop(scene:T.Scene,high:boolean,name:string){
 const hall=new T.Group();hall.name=name;scene.add(hall)
 const maps=painted.get(scene)??theatrePaint(high)
 painted.set(scene,maps)
 const gold=0xe6b35a,brass=0xb68140
 const finish=(roughness:number,metalness=0,map:T.Texture|null=null)=>
  new T.MeshStandardMaterial({roughness,metalness,map,side:T.DoubleSide})
 const ivoryPlaster=finish(.75),gilt=finish(.34,.48),timber=finish(.47,0,maps.boards)
 const damask=finish(.86,0,maps.panels),relief=finish(.5,.12,maps.frieze)
 relief.bumpMap=maps.frieze;relief.bumpScale=.009
 timber.bumpMap=maps.boards;timber.bumpScale=.004
 timber.roughnessMap=maps.boards
 const velvet=upholstery(scene,high)
 const light=new T.MeshBasicMaterial({color:0xfff2c9,toneMapped:false})
 const crystal=new T.MeshStandardMaterial({roughness:.21,metalness:.1,transparent:true,opacity:.27,depthWrite:false,emissive:0xffb762,emissiveIntensity:.7})
 const lit=new T.MeshBasicMaterial({map:maps.halo,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.54,side:T.DoubleSide,forceSinglePass:true})
 const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry()
 const ball=new T.IcosahedronGeometry(.5,high?1:0),filament=high?new T.IcosahedronGeometry(.5,0):ball
 const shaft=new T.CylinderGeometry(.5,.5,1,high?12:7,1,true)
 const bevel=new T.CylinderGeometry(.38,.5,1,high?12:7,1,true)
 const local=new T.Matrix4(),q=new T.Quaternion(),scale=new T.Vector3(),euler=new T.Euler()
 type Batch={g:T.BufferGeometry,mat:T.Material,poses:T.Matrix4[],colors:number[]}
 const batches=new Map<string,Batch>()
 function place(g:T.BufferGeometry,mat:T.Material,c:number,x:number,y:number,z:number,X=1,Y=1,Z=1,yaw=0,roll=0,pitch=0){
  const key=g.id+'/'+mat.uuid
  let b=batches.get(key)
  if(!b){b={g,mat,poses:[],colors:[]};batches.set(key,b)}
  const m=new T.Matrix4().makeRotationFromQuaternion(q.setFromEuler(euler.set(pitch,yaw,roll,'YXZ')))
  m.scale(scale.set(X,Y,Z)).setPosition(x,y,z).premultiply(local)
  b.poses.push(m);b.colors.push(c)
 }
 function box(c:number,x:number,y:number,z:number,X:number,Y:number,Z:number,mat:T.Material=ivoryPlaster){
  place(cube,mat,c,x,y,z,X,Y,Z)
 }
 const bulbs:number[]=[]
 function sconce(x:number,y:number,z:number){
  place(shaft,gilt,brass,x,y-.14,z,.066,.23,.066)
  place(bevel,gilt,gold,x,y-.067,z,.169,.086,.169)
  place(filament,light,0xffffff,x,y+.026,z,.13,.17,.13)
  place(ball,crystal,0xffeed9,x,y+.03,z,.221,.245,.221)
  const p=new T.Vector3(x,y+.03,z).applyMatrix4(local)
  bulbs.push(p.x,p.y,p.z)
 }
 function submit(){
  const color=new T.Color()
  for(const {g,mat,poses,colors} of batches.values()){
   const batch=new T.InstancedMesh(g,mat,poses.length)
   batch.name='IX · '+g.type
   for(let i=0;i<poses.length;i++){
    batch.setMatrixAt(i,poses[i]);batch.setColorAt(i,color.setHex(colors[i]))
   }
   batch.receiveShadow=true;hall.add(batch)
  }
  batches.clear()
  if(maps.halo&&bulbs.length){
   const glints=new T.BufferGeometry()
   glints.setAttribute('position',new T.Float32BufferAttribute(bulbs,3))
   const glow=new T.PointsMaterial({map:maps.halo,color:0xffd18a,size:1.75,transparent:true,opacity:.6,depthWrite:false,blending:T.AdditiveBlending})
   hall.add(new T.Points(glints,glow))
  }
 }
 return {hall,maps,finish,ivoryPlaster,gilt,timber,damask,relief,velvet,light,crystal,lit,cube,plane,ball,shaft,bevel,local,place,box,sconce,submit}
}
