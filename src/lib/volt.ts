import * as T from 'three'
import {parts} from './fittings'
import {monitorMode} from './audio'

// Dimensions in scene millimetres. The forward edge and the two TRS tails
// register with the loom in studio.ts. Layout from the 476P hardware manual.
const gains=[-113,-76,-39,-2], phones=[97,122], sources=['IN 3-4','IN 1-2','OUT 3-4','OUT 1-2']
const frontSwitches=[-129,-97,-60,-23,14]
const columns=[31,42.3,53.6,64.9,89.1,100.4,111.7,123]
const ramp=(z:number)=>22+Math.max(0,-2-z)*.19

function legends(lite:boolean){
 const paper=document.createElement('canvas'),s=lite?3:6
 paper.width=300*s;paper.height=200*s
 const c=paper.getContext('2d')!
 c.scale(s,s);c.translate(150,0);c.textAlign='center';c.textBaseline='middle'
 const ivory='#fff5de',ink='#302d2c'
 const print=(label:string,x:number,y:number,size=2.9,color=ivory)=>{
  c.fillStyle=color;c.font='bold '+size+'px Arial, sans-serif';c.fillText(label,x,y)
 }
 const shade=(x:number,y:number,r:number)=>{
  const wash=c.createRadialGradient(x,y,0,x,y,r)
  wash.addColorStop(0,'rgba(9,8,7,.94)');wash.addColorStop(.75,'rgba(9,8,7,.54)');wash.addColorStop(1,'rgba(9,8,7,0)')
  c.fillStyle=wash;c.fillRect(x-r,y-r,2*r,2*r)
 }
 const dot=(x:number,y:number,r:number,color=ivory)=>{
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
 }
 // Match the index at both stops and halfway through its 300° travel.
 const scale=(x:number,y:number,r:number)=>{
  for(let i=-5;i<=5;i++){
   const a=i*Math.PI/6,dx=Math.sin(a),dy=-Math.cos(a)
   if(Math.abs(i)===5){dot(x+r*dx,y+r*dy,.55);continue}
   const end=r+(i?.84:1.41)
   c.strokeStyle=i?'#cfc6b8':ivory;c.lineWidth=i?.32:.54
   c.beginPath();c.moveTo(x+r*dx,y+r*dy);c.lineTo(x+end*dx,y+end*dy);c.stroke()
  }
 }
 const brushed=c.createLinearGradient(-150,0,150,0)
 brushed.addColorStop(0,'#beb6a9');brushed.addColorStop(.43,'#e1dbcb');brushed.addColorStop(1,'#c9bfb0')
 c.fillStyle=brushed;c.fillRect(-150,0,300,200)
 c.fillStyle='#48484b';c.fillRect(-150,34,300,79)
 c.fillStyle='#555354';c.fillRect(-150,0,300,33.85)
 c.fillStyle='#2d2b2c';c.fillRect(-150,33.8,300,.48);c.fillRect(-150,112.8,300,.46)
 // Fine deterministic brushing. The same atlas wraps from the meter ramp
 // over the silk-screened deck to the warm aluminium front.
 let seed=476
 const grain=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<7000;i++){
  c.fillStyle=grain()<.5?'rgba(75,58,39,.047)':'rgba(255,253,239,.049)'
  c.fillRect(grain()*355-205,grain()*200,grain()*76,.13)
 }
 print('UNIVERSAL AUDIO',-102,16,5.1)
 print('INPUT',48,6.6,3.2);print('OUTPUT',106,6.6,3.2)
 print('HOST',77,29,2.4)
 for(const x of columns)for(let j=0;j<5;j++){
  c.fillStyle='#252225';c.fillRect(x-4.45,24.3-j*3.7,8.9,2.05)
 }
 for(const [i,x] of gains.entries()){
  for(const [j,label] of ['VOC','GTR','FAST'].entries()){
   const u=x+(j-1)*7.5
   print(label,u,38.6,2.2);c.fillStyle='#201f21';c.fillRect(u-2.55,40.5,5.1,1.3)
  }
  shade(x,51.3,6.7);shade(x,68.3,6.7);shade(x,94.7,17)
  print('76 COMPRESSOR',x,59.7,2.78);print('VINTAGE',x,76.8,2.87)
  print('GAIN '+(i+1),x,110,3.1)
  scale(x,94,14)
  shade(x,168,16);print('INPUT '+(i+1),x,153,3,ink)
 }
 for(const [i,x] of frontSwitches.entries()){
  shade(x,146.5,6.8);print(i?'INST':'48V',x,139.8,2.63,ink)
 }
 for(const x of phones){
  shade(x,147.2,7.2);shade(x,164.4,7)
  for(const sign of [-1,1])dot(x+sign*3.3,153,.42,ink)
 }
 print('VOLUME',109.5,140,2.9,ink);print('HEADPHONES',109.5,157.5,2.8,ink)
 c.strokeStyle=ink;c.lineWidth=.6;c.beginPath();c.arc(109.5,152,2.6,-Math.PI,0);c.stroke()
 c.fillStyle=ink;for(const x of [106.5,111.4])c.fillRect(x,151.6,1.1,1.7)
 print('MONITOR',121,37.9,2.72);print('SOURCE',121,41.1,2.72)
 for(let j=0;j<4;j++){shade(121,51.4+17*j,6.8);print(sources[j],121,59.5+17*j,2.74)}
 shade(44,102,6.8);print('MONO',44,110,2.9)
 shade(77,78.6,26);print('MONITOR',77,99.9,3.32)
 scale(77,77,21.5)
 print('VOLT',68,46.6,8.4)
 c.strokeStyle=ivory;c.lineWidth=.5;c.strokeRect(81,43.2,16.9,6.9)
 c.fillStyle=ivory;c.fillRect(81,43.2,5.4,6.9)
 print('4',83.7,46.9,5.4,ink);print('76P',92.2,46.9,5.4)
 const map=new T.CanvasTexture(paper);map.colorSpace=T.SRGBColorSpace;map.anisotropy=lite?2:6
 return map
}

// Extrude the folded profile across X. The cheeks share the slope of the
// rear meter bridge and round into the forward lip.
function chassis(wood:boolean,lite:boolean){
 const path=new T.Shape()
 path.moveTo(35,-27);path.lineTo(35,25.9);path.quadraticCurveTo(35,28.27,33,27.89)
 path.lineTo(2,22);path.lineTo(-77,22);path.lineTo(-82,21.5)
 path.lineTo(-93.1,20.45);path.quadraticCurveTo(-95,20.3,-95,18.6)
 path.lineTo(-95,-26);path.quadraticCurveTo(-95,-28,-93,-28);path.lineTo(34,-28);path.closePath()
 const w=wood?5.5:284
 const g=new T.ExtrudeGeometry(path,{depth:w,steps:1,bevelEnabled:wood,bevelSize:.72,bevelThickness:.7,bevelSegments:lite?1:3,curveSegments:lite?2:4})
 g.rotateY(Math.PI/2);g.translate(-w/2,0,0)
 const p=g.attributes.position,uv=g.attributes.uv
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  if(wood)uv.setXY(i,(z+35+x*.76)/135,(y+31+x*.42)/61)
  else uv.setXY(i,(x+150)/300,1-(z>94.99?157-y:36+z)/200)
 }
 return g.scale(.001,.001,.001)
}

function walnut(){
 const paper=document.createElement('canvas');paper.width=384;paper.height=176
 const c=paper.getContext('2d')!
 c.fillStyle='#a57550';c.fillRect(0,0,384,176)
 for(let i=0;i<400;i++){
  const y=i*.46-3
  c.strokeStyle=i%3?'rgba(92,45,24,.24)':'rgba(242,183,120,.27)'
  c.lineWidth=.7+.46*Math.sin(i*81.3);c.beginPath()
  for(let x=0;x<=384;x+=8)c.lineTo(x,y+1.9*Math.sin(x*.021+y*.09)+.72*Math.sin(i*13.9+x*.055))
  c.stroke()
 }
 const map=new T.CanvasTexture(paper);map.colorSpace=T.SRGBColorSpace
 return new T.MeshStandardMaterial({map,roughness:.48})
}

// A single indexed mesh per pot. Independent cap and knurled wall normals
// keep the machined edge crisp even when the pointer is only a few pixels.
function pot(r:number,h:number,lite:boolean){
 const n=lite?48:112,verts:number[]=[],colors:number[]=[],faces:number[]=[]
 const put=(x:number,y:number,z:number,c:T.Color)=>{
  verts.push(x*.001,y*.001,z*.001);colors.push(c.r,c.g,c.b)
 }
 const graphite=new T.Color(0x444448),shadow=new T.Color(0x222226),rim=new T.Color(0x8c8986)
 const lid=new T.Color(0x525155),ivory=new T.Color(0xfff8e6)
 const bands=[0,h-.68,h-.14,h]
 for(let j=0;j<4;j++)for(let i=0;i<n;i++){
  const angle=i*2*Math.PI/n,t=(j<2?r-j*.38-(i%2)*.21:r-(j===2?.71:1))
  put(t*Math.sin(angle),bands[j],t*Math.cos(angle),j<2?(i%2?shadow:graphite):j===2?rim:lid)
  const a=j*n+i,b=j*n+(i+1)%n
  if(j<3)faces.push(a,b,b+n,a,b+n,a+n)
 }
 for(let i=0;i<n;i++){
  const angle=i*2*Math.PI/n
  put((r-1)*Math.sin(angle),h,(r-1)*Math.cos(angle),lid)
  faces.push(5*n,4*n+i,4*n+(i+1)%n)
 }
 put(0,h,0,lid)
 // Carry the index inlay over the two machined chamfers. Match the cap's
 // polygonal edge at the stripe corners so it also reads from a low angle.
 const inset=.54*Math.tan(Math.PI/n)
 for(const [reach,y] of [[r*.15,h],[r-1-inset,h],[r-.71-inset,h-.14],[r-.38-inset,h-.68]]){
  const a=verts.length/3
  for(const x of [-.54,.54])put(x,y+.026,-reach-.018,ivory)
  if(a>5*n+1)faces.push(a-2,a-1,a+1,a-2,a+1,a)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(faces);g.computeVertexNormals();return g
}

export function interface476(root:T.Group,lite:boolean){
 const {mesh,pivot,panel}=parts(lite)
 const metal=new T.MeshStandardMaterial({map:legends(lite),metalness:.24,roughness:.39})
 const wood=walnut()
 const silver=new T.MeshStandardMaterial({color:0xd9d3c7,metalness:.59,roughness:.23})
 const rubber=new T.MeshStandardMaterial({color:0x111113,roughness:.75})
 const trim=new T.MeshStandardMaterial({color:0x323135,metalness:.25,roughness:.32})
 const metalButton=new T.MeshStandardMaterial({color:0xa9a6a0,metalness:.32,roughness:.29})
 const grip=new T.MeshStandardMaterial({vertexColors:true,metalness:.3,roughness:.31})
 mesh(root,chassis(false,lite),metal)
 for(const sign of [-1,1])mesh(root,chassis(true,lite),wood,sign*.1455)
 // Revolved parts use a single open or stepped profile, including recesses.
 function profile(section:number[],n=lite?16:28){
  const pts:T.Vector2[]=[]
  for(let i=0;i<section.length;i+=2)pts.push(new T.Vector2(section[i]*.001,section[i+1]*.001))
  const g=new T.LatheGeometry(pts,n)
  // A revolution through the axis needs one triangle per sector at the
  // pole. Omit its zero-area twin before the studio expands rigid meshes.
  if(!pts[0].x||!pts.at(-1)!.x){
   const faces:number[]=[]
   for(let i=0;i<n;i++)for(let j=0;j<pts.length-1;j++){
    const a=i*pts.length+j,b=a+pts.length
    if(pts[j].x)faces.push(a,b,a+1)
    if(pts[j+1].x)faces.push(b+1,a+1,b)
   }
   g.setIndex(faces)
  }
  return g
 }
 function turn(m:T.Material,x:number,y:number,z:number,section:number[],face=false,n=lite?16:28){
  const piece=mesh(root,profile(section,n),m,x*.001,y*.001,z*.001)
  if(face)piece.rotation.x=Math.PI/2
 }
 for(const x of [-118,118])for(const z of [-20,80])turn(rubber,x,-32,z,[0,0,7,0,8,4.5])
 for(const sign of [-1,1])for(const z of [-23,83])for(const y of [-17,10]){
  const screw=mesh(root,new T.CylinderGeometry(.0025,.0029,.0009,12),silver,sign*.149,y*.001,z*.001)
  screw.rotation.z=-sign*Math.PI/2
  panel(root,rubber,sign*.1495,y*.001,z*.001,.00011,.00055,.003).rotation.x=.64
 }
 const top=[3.57,.82,3.53,3.55,3.15,3.96,0,3.96]
 // OUT 1–2 retains its polished silver cap. The moving MONO cap uses
 // the remaining slot in the same batch as the other pushbuttons.
 const caps=new T.InstancedMesh(profile(top),metalButton,frontSwitches.length+2*gains.length+sources.length)
 caps.name='476P · switches'
 caps.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(caps)
 const matrix=new T.Matrix4()
 let slot=0
 function button(x:number,y:number,z:number,face=false,lit=false){
  turn(trim,x,y,z,[5.45,0,5.35,.55,4.7,1,3.68,1],face)
  turn(silver,x,y,z,[4.7,.95,4.54,1.15,3.85,1.15],face)
  if(lit){turn(silver,x,y,z,top,face);return -1}
  matrix.makeRotationX(face?Math.PI/2:0).setPosition(x*.001,y*.001,z*.001)
  caps.setMatrixAt(slot,matrix)
  return slot++
 }
 for(const x of frontSwitches)button(x,10.5,95,true)
 for(const x of gains){
  button(x,22,15.3);button(x,22,32.3)
  // Recessed combo sockets with a keyed collar and three contact bores.
  turn(rubber,x,-11,95,[13.4,0,13.2,1.06,12.2,1.48,10.99,1.48,10.85,.29,0,.29],true)
  turn(trim,x,-11,95,[11.7,1.47,11.4,1.63,11.1,1.54,10.85,.5],true)
  turn(trim,x,-11,95,[9.18,.23,9.12,1.09,8.74,1.46,3.43,1.46,3.09,.39],true)
  for(const [u,v] of [[-4.42,0],[4.42,0],[0,-4.42]])turn(rubber,x+u,-11+v,95,[1.73,1.24,1.6,1.56,0,1.56],true,12)
  panel(root,rubber,x*.001,-.0025,.09665,.0025,.0013,.0009)
 }
 for(let i=0;i<sources.length;i++)button(121,22,15.4+17*i,false,i===3)
 const monoKey=button(44,22,66)
 for(const x of phones){
  turn(trim,x,9.8,95,[6.36,0,6.1,.9,0,.9],true)
  const dial=mesh(root,pot(5.85,14,lite),grip,x*.001,.0098,.0959)
  dial.rotation.set(Math.PI/2,x===97?.52:-.14,0)
  turn(rubber,x,-7,95,[6.75,0,6.6,.72,5.48,1.19,0,1.19],true)
  turn(silver,x,-7,95,[5.75,.65,5.61,1.83,4.16,1.83,4.16,3,5.3,3.4,5.24,17.5,4.75,18.3,0,18.3],true)
  turn(trim,x,-7,95,[5.31,5,5.31,6.1,5.21,6.2,5.21,14.4,5.31,14.4,5.31,15.42],true)
  turn(rubber,x,-7,95,[4.71,18,4.87,18.7,4.87,26.8,3.52,34,0,34],true)
  for(let j=0;j<3;j++)turn(trim,x,-7,95,[4.65,20+2*j,5,20.3+2*j,5,21+2*j,4.7,21.3+2*j],true)
 }
 const knobs:T.Group[]=[],gainPot=pot(13,13.3,lite)
 for(const [i,x] of [...gains,77].entries()){
  const big=i===4,z=big?41:58,r=big?20:13
  turn(rubber,x,22,z,[r+.27,0,r,.76,0,.76])
  const dial=pivot(root,x*.001,.02272,z*.001)
  dial.userData.input=i;dial.name=big?'MONITOR':'GAIN '+(i+1)
  mesh(dial,big?pot(r,15.6,lite):gainPot,grip)
  knobs.push(dial)
 }
 // Four input meters, stereo main out, idle auxiliary out, host and route.
 const lamps=new T.InstancedMesh(new T.BoxGeometry(.008,.00036,.00138),new T.MeshBasicMaterial({toneMapped:false}),43)
 const pose=new T.Object3D(),dark=new T.Color(0x302b29)
 function place(i:number,x:number,z:number){
  pose.rotation.x=Math.atan(.19);pose.position.set(x*.001,(ramp(z)+.21)*.001,z*.001)
  pose.updateMatrix();lamps.setMatrixAt(i,pose.matrix);lamps.setColorAt(i,dark)
 }
 for(let i=0;i<8;i++)for(let j=0;j<5;j++)place(i*5+j,columns[i],-10.7-j*3.7)
 place(40,77,-10.7);lamps.setColorAt(40,new T.Color(0x52c0ff).multiplyScalar(2))
 pose.position.set(.121,.02605,.0664);pose.rotation.x=0;pose.scale.set(.6,1,1)
 pose.updateMatrix();lamps.setMatrixAt(41,pose.matrix);lamps.setColorAt(41,new T.Color(0x52f6a0).multiplyScalar(2))
 const monoLight=new T.Color(0x64efce).multiplyScalar(2)
 pose.position.set(.044,.02605,.066);pose.updateMatrix()
 lamps.setMatrixAt(42,pose.matrix);lamps.setColorAt(42,dark)
 lamps.instanceMatrix.setUsage(T.DynamicDrawUsage)
 lamps.instanceColor!.setUsage(T.DynamicDrawUsage);root.add(lamps)
 const moving:T.Object3D[]=[...knobs,lamps,caps]
 const thresholds=[.012,.07,.25,.6,.96]
 const palette=[0x92fa70,0xb9f74f,0xd1fb47,0xfbf759,0xff243e].map(v=>new T.Color(v).multiplyScalar(2.4))
 const peaks=new Float32Array(6),steps=new Int8Array(6)
 const redHold=new Float32Array(6),windowPeak=new Float32Array(6)
 let first=true,elapsed=0,mono=false,travel=0,velocity=0
 // Closed form of a critically damped spring. Read the actual audition bus,
 // including a temporary solo override, without opening the audio context.
 function latch(dt:number,reduced:boolean){
  const stop=mono?.00145:0
  if(stop===travel&&!velocity)return
  const offset=travel-stop,rate=64,b=velocity+rate*offset,fall=Math.exp(-rate*dt)
  travel=stop+(offset+b*dt)*fall
  velocity=(velocity-rate*b*dt)*fall
  if(first||reduced||Math.abs(travel-stop)<.000001&&Math.abs(velocity)<.0001){
   travel=stop;velocity=0
  }
  matrix.makeTranslation(.044,.022-travel,.066)
  caps.setMatrixAt(monoKey,matrix);caps.instanceMatrix.needsUpdate=true
  pose.position.y=.02605-travel;pose.updateMatrix()
  lamps.setMatrixAt(42,pose.matrix);lamps.instanceMatrix.needsUpdate=true
 }
 function update(dt:number,levels:readonly number[],left:number,right:number,reduced:boolean,meters:readonly number[]){
  elapsed+=dt
  const settle=first||reduced?1:1-Math.exp(-dt*20)
  for(let i=0;i<5;i++){
   const yaw=(.5-T.MathUtils.clamp(levels[i]??0,0,1))*Math.PI*5/3
   knobs[i].rotation.y+=(yaw-knobs[i].rotation.y)*settle
  }
  const active=monitorMode()==='mono'
  let dirty=mono!==active
  if(dirty){mono=active;lamps.setColorAt(42,mono?monoLight:dark)}
  latch(dt,reduced)
  const sample=first||!reduced||elapsed>=.26
  if(sample)elapsed=first||!reduced?0:elapsed%.26
  first=false
  const decay=Math.exp(-dt*(reduced?3:5))
  for(let i=0;i<6;i++){
   const signal=i<4?meters[i+2]??0:i===4?left:right
   // Keep the top segment readable at high refresh rates. At reduced
   // cadence sample the maximum over the window, including short transients.
   redHold[i]=signal>=thresholds[4]?.225:Math.max(0,redHold[i]-dt)
   windowPeak[i]=Math.max(windowPeak[i],signal)
   peaks[i]=Math.max(peaks[i]*decay,signal)
   if(!sample)continue
   const peak=Math.max(peaks[i],windowPeak[i])
   windowPeak[i]=0
   let count=redHold[i]>0?5:0
   while(count<5&&peak>=thresholds[count])count++
   if(count===steps[i])continue
   steps[i]=count;dirty=true
   for(let j=0;j<5;j++)lamps.setColorAt(i*5+j,j<count?palette[j]:dark)
  }
  if(dirty)lamps.instanceColor!.needsUpdate=true
 }
 return {moving,knobs,update}
}
