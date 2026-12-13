import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

type Point=[number,number,number]
const floor=-745
const up=new T.Vector3(0,1,0)

// Desk-local millimetres. Keep all mouldings and jackets on one material so
// the rigid batching pass in makeStudio collapses them into one draw.
export function deskLoom(desk:T.Group,lite:boolean){
 const loom=new T.Group()
 loom.name='Studio leads'
 loom.scale.setScalar(.001);desk.add(loom)
 const rubber=0x12131a,boot=0x202129,lip=0x3c3d44,ink=0x09090d
 const skin=new T.MeshStandardMaterial({roughness:.48,vertexColors:true})
 const n=lite?7:12
 function part(g:T.BufferGeometry,x:number,y:number,z:number,shade:number){
  const rgb=new T.Color(shade),count=g.attributes.position.count
  const colors=new T.BufferAttribute(new Float32Array(count*3),3)
  for(let i=0;i<count;i++)colors.setXYZ(i,rgb.r,rgb.g,rgb.b)
  g.setAttribute('color',colors)
  const o=new T.Mesh(g,skin);o.position.set(x,y,z);loom.add(o)
  return o
 }
 function box(c:number,x:number,y:number,z:number,w:number,h:number,d:number,r=0){
  return part(r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),x,y,z,c)
 }
 function neck(c:number,x:number,y:number,z:number,d:Point,r:number,h:number,tip=r){
  const m=part(new T.CylinderGeometry(tip,r,h,n),x,y,z,c)
  m.quaternion.setFromUnitVectors(up,new T.Vector3(...d).normalize())
 }
 const towards:Point=[0,0,1],back:Point=[0,0,-1]
 // Tapered strain reliefs, with a colour band for the stereo pair.
 function jack(x:number,y:number,z:number,d:Point,band:number){
  const axis=new T.Vector3(...d).normalize()
  const ring=(t:number,c:number,r:number,h:number,tip=r)=>{
   const p=new T.Vector3(x,y,z).addScaledVector(axis,t)
   neck(c,p.x,p.y,p.z,d,r,h,tip)
  }
  ring(2,lip,8,6);ring(11,boot,6.6,13)
  ring(13,band,6.9,3.8);ring(21,rubber,5.6,9,3.9)
  if(!lite)for(let i=0;i<3;i++)ring(18+i*2.7,lip,6-i*.6,.8)
 }

 // A contact ribbon along the actual curves. The penumbra widens and
 // fades as the lead lifts, including on mobile with shadow maps off.
 const shade:number[]=[],rgba:number[]=[],index:number[]=[]
 function contact(g:T.TubeGeometry,mm:number){
  const {path,tubularSegments:steps,radius}=g.parameters
  const r=radius*mm
  let last=-1
  for(let i=0;i<=steps;i++){
   const p=path.getPointAt(i/steps).multiplyScalar(mm)
   const gap=Math.max(0,p.y-floor-r)
   if(gap>65){last=-1;continue}
   const d=path.getTangentAt(i/steps)
   const w=(r*2.2+gap*.35)/Math.max(.15,Math.hypot(d.x,d.z))
   const a=shade.length/3
   for(const k of [-1,0,1]){
    shade.push(p.x+k*w*d.z-gap*.07,floor+.37,p.z-k*w*d.x+gap*.17)
    rgba.push(.012,.009,.017,k?0:.74*(1-gap/65)**2)
   }
   if(last>=0)for(let k=0;k<2;k++){
    const u=last+k,v=a+k
    index.push(u,u+1,v,v,u+1,v+1)
   }
   last=a
  }
 }
 for(const item of desk.children)if(item instanceof T.Mesh&&item.geometry instanceof T.TubeGeometry)contact(item.geometry,1000)
 function lead(nodes:Point[],r:number,c=rubber){
  const route=new T.CatmullRomCurve3(nodes.map(q=>new T.Vector3(...q)))
  const count=nodes.length*(lite?4:8)
  const g=new T.TubeGeometry(route,count,r,lite?5:8)
  contact(g,1)
  part(g,0,0,0,c)
 }

 // The existing strip feeds curve into these two wall plates.
 for(const [x,y] of [[-1145,-482],[1030,-530]]){
  box(0xe3ddd1,x,y,-394,88,84,12,4)
  box(0xc8c3bd,x,y,-387,66,61,3,2)
  neck(ink,x,y,-384,towards,21,6)
  neck(boot,x,y,-376,towards,17,14)
  neck(rubber,x,y-6,-369,[0,-1,.12],9,21,6)
  if(!lite)for(const d of [-1,1])neck(0x909096,x+36*d,y,-387,towards,1.7,2)
 }
 // Display supply projects behind the central mounting plate.
 box(boot,0,384,-191,55,26,47,3)
 box(ink,0,384,-225,26,16,24,2)
 neck(rubber,0,384,-244,back,7,18,4)
 // Two balanced signal leads pass around the back of the top shelf.
 for(const side of [-1,1]){
  const band=side<0?0xc2bdb2:0xb02923
  const x=side<0?-73:108
  jack(x,48,19,back,band)
  const px=side*588-46*Math.cos(.2)+side*140*Math.sin(.2)
  const pz=-190-140*Math.cos(.2)-side*46*Math.sin(.2)
  jack(px,327.5,pz,[side*Math.sin(.2),0,-Math.cos(.2)],band)
  lead([[x,48,-5],[x,46,-46],[side*141,34,-91],[side*228,27,-132],
   [side*249,29,-233],[side*309,31,-324],[side*358,48,-347],
   [side*463,108,-356],[side*549,195,-364],[px+side*9,281,-365],[px+side*5,327.5,pz-24]],3.4)
 }
 // Low-voltage lead behind the controller. A small standing brick is
 // visible against the skirting, to the right of the two distribution strips.
 box(boot,351,-686,-256,65,118,36,4)
 box(rubber,351,-686,-256,65.6,117,2)
 box(ink,351,-731,-235,23,17,11,2)
 neck(rubber,351,-623,-256,[0,1,0],6,13,4)
 neck(rubber,351,-731,-226,towards,6,12,4)
 if(!lite)for(let i=0;i<7;i++)box(ink,351,-641-i*3,-237.9,35,1.2,.7)
 box(boot,499,35,-116,13,6,19,1.5).rotation.y=-.08
 neck(rubber,500,35,-130,back,3.9,12,3)
 lead([[351,-618,-256],[344,-557,-253],[360,-389,-329],[396,-178,-352],
  [421,-35,-361],[436,17,-357],[453,26,-336],[495,23.5,-244],[501,25,-172],[500,35,-135]],2.6)
 // Loose coil before the plug, lying beside the red microphone loop.
 neck(boot,133,-697,-191,[0,1,0],15,13)
 box(boot,133,-680,-191,29,25,30,4)
 neck(rubber,133,-664,-191,[0,1,0],7,13,4)
 lead([[133,-658,-191],[132,-640,-183],[130,-649,-144],[139,-704,-104],
  [120,-735,-57],[47,-739,-18],[29,-740,66],[116,-740,116],[207,-739,98],
  [234,-740,32],[211,-740,-27],[125,-720,-53],[71,-735,-10],[49,-740,63],
  [118,-740,105],[224,-728,95],[270,-724,32],[278,-724,-50],[321,-741,-136],
  [350,-738,-187],[351,-731,-221]],3.45)
 // A short fabric keeper only spans the pair of adjacent turns.
 box(0x34343b,118,-736,110,14,2,23,1)
 for(const z of [99,121])box(boot,118,-740,z,14,8,2)
 if(!lite)box(0x77747a,117,-734.8,113,6,.6,2)
 const shadow=new T.BufferGeometry()
 shadow.setAttribute('position',new T.Float32BufferAttribute(shade,3))
 shadow.setAttribute('color',new T.Float32BufferAttribute(rgba,4))
 shadow.setIndex(index)
 const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide})
 mat.forceSinglePass=true
 const patch=new T.Mesh(shadow,mat)
 patch.renderOrder=1;patch.layers.set(1);patch.raycast=()=>{}
 loom.add(patch)
}
