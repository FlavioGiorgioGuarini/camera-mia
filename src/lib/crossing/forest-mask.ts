import * as T from 'three'
import {strands,membrane} from './filaments'
import {group,mesh,seed,vec,TAU} from './forest-land'

const {sin,cos,abs,atan2,hypot}=Math
const {smoothstep,clamp}=T.MathUtils

// The +Z meridian of SphereGeometry sits at u=.25. Paint in corneal space
// for a round limbus, capillaries and a torn pupil without a polar seam.
function irisMap(){
 const w=256,h=128,data=new Uint8ClampedArray(w*h*4)
 for(let row=0;row<h;row++){
  const phi=(.5-(row+.5)/h)*Math.PI
  for(let col=0;col<w;col++){
   const u=TAU*(col+.5)/w,x=-cos(u)*cos(phi),y=sin(phi)
   const z=sin(u)*cos(phi),r=hypot(x,y),a=atan2(y,x)
   const warp=a+.023*sin(39*r+6*a)+.026*sin(20*r-5*a)
   const bleed=smoothstep(r,.35,1)
   const vessel=bleed*(.14*sin(23*warp)**16+.55*cos(9*warp)**42+.24*cos(7*warp+.34)**20)
   const j=(row*w+col)*4
   let red=226-33*bleed,green=214-82*bleed-177*vessel,blue=184-67*bleed-123*vessel
   if(z>0&&r<.51){
    const fibres=.45+.21*cos(a*59+r*3)+.21*sin(a*37-r*18)+.13*cos(a*71-r*6)
    const ring=(1-smoothstep(r,.367,.465))*(.5+.5*abs(sin(29*r)))
    const pupil=smoothstep(hypot(1.33*x,.76*y)+.017*sin(17*a),.148,.184)
    red=13+184*ring*fibres*pupil
    green=8+118*ring*fibres*pupil
    blue=7+55*ring*fibres*pupil
   }
   data[j]=red;data[j+1]=green;data[j+2]=blue;data[j+3]=255
  }
 }
 const map=new T.DataTexture(new Uint8Array(data.buffer),w,h)
 map.colorSpace=T.SRGBColorSpace
 map.generateMipmaps=true
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true
 return map
}

type Orbit=[number,number,number,number]
function corneas(root:T.Group,left:Orbit,right:Orbit,high:boolean){
 const map=irisMap()
 const gel=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffe6d3,emissiveIntensity:.39,roughness:.105,metalness:.055})
 const eye=new T.InstancedMesh(new T.SphereGeometry(1,high?26:16,high?18:12),gel,2)
 const catchlight=new T.InstancedMesh(new T.SphereGeometry(1,7,5),new T.MeshBasicMaterial({color:0xfffef2}),4)
 root.add(eye,catchlight)
 eye.name='Bloodshot corneas'
 const pose=new T.Object3D(),gaze=new T.Matrix4(),sites=[left,right]
 return (time:number,threat:number,x:number,y:number,dazzle:number)=>{
  gel.emissiveIntensity=.33+.35*threat+.14*dazzle
  for(let i=0;i<2;i++){
   const [px,py,pz,r]=sites[i]
   // One eye trails the other. The stare settles instead of looping on contact.
   const s=i?1:-1
   const aim=1-threat
   const dart=aim*.155*Math.tanh(7*sin(time*1.72-.11*i))
   const lid=1-.94*aim*Math.max(0,cos(time*1.88-.103*i+1.6))**122
   pose.position.set(px,py,pz)
   pose.rotation.set(y+.072*aim*cos(time*2.7+.3*i),x+dart-.113*s,.053*s,'YXZ')
   pose.scale.set(r,r*lid,r*.875)
   pose.updateMatrix();eye.setMatrixAt(i,pose.matrix);gaze.copy(pose.matrix)
   pose.rotation.set(0,0,.49)
   pose.position.set(-.229,.29,.938);pose.scale.set(.104,.151,.078)
   pose.updateMatrix();catchlight.setMatrixAt(i*2,pose.matrix.premultiply(gaze))
   pose.position.set(-.039,.319,.956);pose.scale.setScalar(.041)
   pose.updateMatrix();catchlight.setMatrixAt(i*2+1,pose.matrix.premultiply(gaze))
  }
  eye.instanceMatrix.needsUpdate=catchlight.instanceMatrix.needsUpdate=true
 }
}

// Each span has one attachment in head space and another in the moving jaw.
// Update the instance buffer only. There are no timers, particles or per-frame
// mesh allocations. Detaching a strand would break the silhouette at full gape.
function sinews(root:T.Group,hinge:T.Group,scale:number){
 const spans:Array<{a:T.Vector3,b:T.Vector3,r:number,c:number}>=[]
 function attach(a:T.Vector3,b:T.Vector3,r:number,c:number){
  if(scale>1){
   a.z*=1.074
   b.z*=.223
   b.y*=1.206
  }
  spans.push({a,b,r,c})
 }
 const n=7
 for(const sign of [-1,1])for(let i=0;i<n;i++){
  const u=i/(n-1),s=scale*sign
  attach(vec(s*(.055+.018*u),(.007+.009*sin(i*3.1))*scale,(.114-.023*u)*scale),
    vec(s*(.048+.025*u),(-.041+.024*u)*scale,(.067-.026*u)*scale),
    (.0013+.0013*cos(.87*i)**2)*scale,[0xbc3329,0x78182a,0xe88961,0x630e21][i%4])
 }
 for(const i of [-2,-1,1]){
  const x=i*.017*scale
  attach(vec(x,-.009*scale,.131*scale),vec(x*1.17,-.047*scale,.083*scale),.00062*scale,0xe49e77)
 }
 const mat=new T.MeshStandardMaterial({roughness:.128,metalness:.09,emissive:0x37080b,emissiveIntensity:.38})
 const stem=new T.InstancedMesh(new T.CylinderGeometry(.63,1,1,6,1,true),mat,spans.length)
 const bulb=new T.InstancedMesh(new T.SphereGeometry(1,6,4),mat,spans.length)
 const colour=new T.Color(),up=vec(0,1,0),tip=vec(),dir=vec(),node=new T.Object3D()
 root.add(stem,bulb)
 stem.name='Masseter threads';bulb.name='Clots'
 stem.frustumCulled=bulb.frustumCulled=false
 spans.forEach(({c},i)=>{colour.setHex(c);stem.setColorAt(i,colour);bulb.setColorAt(i,colour)})
 return (time:number,open:number)=>{
  hinge.updateMatrix()
  for(let i=0;i<spans.length;i++){
   const {a,b,r}=spans[i]
   tip.copy(b).applyMatrix4(hinge.matrix)
   const len=dir.subVectors(tip,a).length()
   node.position.lerpVectors(a,tip,.5)
   node.quaternion.setFromUnitVectors(up,dir.normalize())
   const width=r*(1-.37*open)
   node.scale.set(width,len,width)
   node.updateMatrix();stem.setMatrixAt(i,node.matrix)
   node.position.lerpVectors(a,tip,.71+.214*sin(time*1.63+i*2.07))
   node.scale.set(r*1.28,r*(1.71+open),r*1.28)
   node.updateMatrix();bulb.setMatrixAt(i,node.matrix)
  }
  stem.instanceMatrix.needsUpdate=bulb.instanceMatrix.needsUpdate=true
 }
}

// Preserve the circular fibre shutter behind two unequal rows of hooked teeth.
// In local coordinates the lower gum rotates about both mandibular condyles.
export function splitFace(head:T.Group,high:boolean,low:boolean){
 const mount=group(head),jaw=group(mount,0,-.021,.067)
 mount.name='Riven mask';mount.visible=!low
 jaw.name='Hinged jaw'
 const enamel=strands(),lower=strands(),lips=strands(),chin=strands(),socket=strands()
 const skin=membrane(703)
 const fascia=new T.MeshStandardMaterial({map:skin,bumpMap:skin,bumpScale:.0012,roughness:.217,metalness:.065,
   vertexColors:true,emissive:0x24060b,emissiveIntensity:.42})
 const dentin=new T.MeshStandardMaterial({map:skin,bumpMap:skin,bumpScale:.00065,roughness:.278,
   vertexColors:true,emissive:0x351e13,emissiveIntensity:.61})
 const dark=new T.MeshStandardMaterial({roughness:.395,metalness:.21,vertexColors:true})
 const rand=seed(7324),n=high?14:9,sides=high?8:5
 const left:Orbit=[-.046,.043,.095,.023]
 const right:Orbit=[.047,.031,.099,.0174]
 for(const sign of [-1,1]){
  const [x,y,z,r]=sign<0?left:right
  // Exposed zygoma, brow and split temporal fascia. One orbit has lost
  // its lower rim and the other is pulled down by a bundle of live fibre.
  const orbit=(spread:number,front:number)=>Array.from({length:15},(_,i)=>{
   const a=TAU*i/14
   return vec(x+spread*cos(a),y+spread*.86*sin(a)+sign*.004*cos(a),z+front-.004*sin(a*2))
  })
  socket.add(orbit(.87*r,-.001),n*2,sides,()=>r*.576,0x170f17)
  lips.add(orbit(1.09*r,.001),n*2,sides,t=>.004+.0028*sin(t*Math.PI)**2,sign<0?0xb02d2b:0x671120)
  lips.add([vec(.009*sign,.072,.062),vec(x*.84,y+r+.008,.093),
    vec(x*1.52,y+.016,.081),vec(.093*sign,.004,.046),vec(.086*sign,-.04,.012)],
    n,sides,t=>.006+.012*sin(t*Math.PI),0x6a1721)
  enamel.add([vec(.008*sign,.051,.089),vec(x*.96,y+r*.79,.105),
    vec(.086*sign,y+.022,.068),vec(.086*sign,.024,-.009)],
    n,sides,t=>.001+.009*sin(t*Math.PI)**.65,sign<0?0xe3b98d:0xbe8d73)
  for(let i=0;i<5;i++){
   const shift=.005*i
   lips.add([vec(.028*sign,.102-shift,.032),vec(sign*(.04+shift),.088-shift,.072),
    vec(sign*(.069+shift),.049-shift,.067),vec(sign*(.082+shift),-.003,.051),
    vec(sign*(.097+shift),-.089-.072*rand(),.075+shift)],
    n,sides,t=>(.002+shift*.19)*(1-.89*t**6),i%2?0xa02822:0x4a151e)
  }
  // Upper and lower gum ridges, each with a darker clot line along the lip.
  for(let k=0;k<3;k++){
   const dy=k*.005
   lips.add([vec(0,.01+dy,.125),vec(.024*sign,.005+dy,.128),
    vec(.057*sign,-.004+dy,.114),vec(.079*sign,-.026+dy,.083),
    vec(.085*sign,-.037+dy,.037)],n,sides,t=>.0065+.003*sin(t*Math.PI),[0xc4493c,0x8f1b1c,0x47091a][k])
   chin.add([vec(0,-.051-dy,.081),vec(sign*.04,-.045-dy,.074),
    vec(sign*.065,-.028-dy,.057),vec(sign*.078,-.01,.021),vec(sign*.067,.007,.003)],
    n,sides,t=>.006+.005*sin(t*Math.PI),[0xc74942,0x831122,0x4c0d13][k])
  }
  lower.add([vec(0,-.067,.073),vec(sign*.039,-.062,.07),vec(sign*.073,-.044,.045),
   vec(sign*.076,.006,.003)],n,sides,t=>.006+.003*sin(t*Math.PI),0xcca782)
  for(let k=0;k<6;k++){
   const x=sign*(.01+.0097*k),length=.018+rand()**2*.049
   chin.add([vec(x,-.049,.074),vec(x,-.064,.079),vec(x+.004,-.074,.076),
    vec(x-.001,-.07-length,.069)],n,5,t=>.0046*(1-.98*t**1.73),k%3?0x8f1824:0xd15235)
  }
 }
 for(const s of [-1,1]){
  const count=high?21:15
  for(let j=0;j<count;j++){
   const u=2*j/(count-1)-1
   const x=u*.062+(rand()-.5)*.002
   const arch=u*u,upper=s>0
   const canine=abs(j-Math.floor(.17*count))<.5||abs(j-Math.floor(.83*count))<.5
   const len=.015+.009*rand()+(canine?.015:0)
   const z=upper?.126-.018*arch:.081-.019*arch
   const y=upper?.007-.012*arch:-.049+.014*arch
   const row=upper?enamel:lower
   row.add([vec(x,y,z),vec(x+.001,y-s*.28*len,z+.005),
    vec(x-.001*u,y-s*.67*len,z+.003),vec(x-.005*u,y-s*len,z-.002-.003*rand())],
    high?9:6,sides,t=>(canine?.0046:.0036)*(1-.935*t**1.74),j%4?0xf0dbb1:0xc79578,.05)
  }
 }
 mesh(mount,socket.build(),dark)
 mesh(mount,lips.build(),fascia)
 mesh(jaw,chin.build(),fascia)
 mesh(mount,enamel.build(),dentin).castShadow=true
 mesh(jaw,lower.build(),dentin).castShadow=true
 const eyes=corneas(mount,left,right,high),stretch=sinews(mount,jaw,1)
 eyes(0,0,0,0,0);stretch(0,0)
 let gape=0
 function pose(dt:number,time:number,attack:number,taut:number,rush:number,dazzle:number,x:number,y:number){
  if(!mount.visible)return
  const stare=clamp(.97*attack+.58*taut+.31*rush,0,1)
  const target=clamp(.07+.073*sin(time*3.13)+stare-.18*dazzle,0,1)
  gape=T.MathUtils.damp(gape,target,target>gape?10:17,dt)
  jaw.rotation.set(.073+.521*gape,-.075+.115*gape,.033+.038*sin(time*4.137)+.047*gape)
  fascia.emissiveIntensity=.33+.52*gape
  dentin.emissiveIntensity=.49+.46*stare
  eyes(time,stare,clamp(x,-.38,.38),clamp(y,-.35,.37),dazzle)
  stretch(time,gape)
 }
 return {pose,comfort:(mild:boolean)=>{mount.visible=!mild;if(mild)gape=0}}
}

// The road encounter keeps its own skeletal motion and jaw geometry.
export function tollEyes(head:T.Group,jaw:T.Group,low:boolean,high:boolean){
 const mount=group(head)
 mount.name='Tollkeeper stare'
 mount.visible=!low
 const watch=corneas(mount,[-.17,.052,.408,.072],[.172,.043,.405,.055],high)
 const stretch=sinews(mount,jaw,3.15)
 watch(0,0,0,0,0);stretch(0,0)
 return {
  comfort:(mild:boolean)=>{mount.visible=!mild},
  pose:(time:number,threat:number,gaze:number)=>{
   if(!mount.visible)return
   watch(time,threat,-gaze*.3,.093-.113*threat,0)
   stretch(time,threat)
  }
 }
}

// Hard plates and stripped tendons share the existing shoulder, elbow and
// skull pivots. The coat is torn along the spine, which rises on inhalation.
export function tollCage(body:T.Group,head:T.Group,arms:T.Group[],elbows:T.Group[],mild:boolean,high:boolean){
 const grain=membrane(249)
 const bone=new T.MeshStandardMaterial({map:grain,bumpMap:grain,bumpScale:.008,roughness:.292,
  metalness:.098,vertexColors:true,emissive:0x11151c})
 const ivory=0xd4bea1,horn=0xa89783,edge=0xe6dfc9,stain=0x8c1f24,heel=0x372328
 const length=high?12:8,sides=high?7:5
 const spine=strands(),scalp=strands(),rib=group(body)
 const rand=seed(733)
 const back=(u:number)=>vec(.044*sin(u*5.7),-.33+2.03*u,-.67+.12*u+.33*u**6)
 const knots=(n:number)=>Array.from({length:n+1},(_,i)=>back(i/n))
 spine.add(knots(11),length*2,sides,t=>.122-.043*t,heel,.132)
 // Offset spinous processes break the silhouette in three-quarter views.
 for(let i=0;i<14;i++){
  const p=back(i/14),s=i%2?1:-1,r=.097+.026*rand()
  spine.add([p,vec(p.x-.02*s,p.y+.043,p.z-.092),vec(p.x,p.y+.062,p.z-.17),
   vec(p.x+.049*s,p.y+.116,p.z-.246-rand()*.13)],7,sides,t=>r*(1.04-.984*t**1.21),
   i%3?ivory:horn,.12)
 }
 for(const s of [-1,1]){
  // Scapulae hook out over the shoulders, then sweep back at the tips.
  const d=s<0?.93:1.04
  for(let i=0;i<3;i++){
   const h=i*.147
   spine.add([vec(s*.045,1.14+h,-.4),vec(s*.355,1.27+h,-.5),
    vec(s*(.762+h)*d,1.412+h,-.342),vec(s*(.854+h)*d,1.728+h,-.372),
    vec(s*(.737+h)*d,1.954+h,-.498)],length,sides,t=>(.089-.017*i)*(1-.96*t**2),
    i===2?ivory:i?stain:horn)
  }
  for(let i=0;i<7;i++){
   const u=i/6,k=.4+.234*u,y=.26+.148*i
   const p=back((y+.33)/2.03)
   spine.add([p,vec(s*k*.5,y+.071,-.606),vec(s*k,y+.169,-.235),
    vec(s*k*1.12,y+.168,.028),vec(s*k*.81,y+.088,.281),vec(s*.091,y-.027,.404)],
    length+3,sides,t=>(.038+.014*u)*(1-.92*t**11),i%4?ivory:horn,.113)
   // Exposed intercostal fibres on the dorsal opening.
   spine.add([vec(.114*s,y+.076,p.z-.038),vec(.269*s,y+.164,-.604),
    vec(k*s,y+.21,-.343),vec(s*k*1.13,y+.22,.094)],length,5,t=>.016+.009*sin(t*Math.PI),stain)
  }
  spine.add([vec(.033*s,1.57,.108),vec(.088*s,1.24,.386),vec(.061*s,.824,.432),
   vec(.068*s,.342,.409),vec(.015*s,.221,.38)],length,sides,t=>.043-.031*t**4,ivory)
  for(let i=0;i<6;i++){
   const d=i*.019
   spine.add([vec(s*(.057+d),1.63,-.173),vec(s*(.116+d),1.06,-.579),
    vec(s*(.073+d),.515,-.679),vec(s*(.111+d),-.063,-.718),vec(s*(.152+d),-.41-rand()*.83,-.823)],
    length,5,t=>(.013+.011*rand())*(1-.988*t**5),i%3?stain:heel)
  }
  // Trailing locks frame the mask from the approach and the retreat.
  for(let j=0;j<(high?22:14);j++){
   const a=j*.405,c=sin(a)*.5+.5,x=.062+.292*c,z=.408-.42*x
   const len=.641+.608*rand()
   scalp.add([vec(s*x*.285,.544,-.097),vec(s*x,.379,-z*.852),
    vec(s*x*1.1,.132,-z*1.013),vec(s*(x+.021),-.238,-z*.79),
    vec(s*(x+.062),-len*.653,-z*.49),vec(s*(x+.126),-len,.096)],
    length,5,t=>(j%4?.019:.028)*(1-.971*t**2.23),j%5?0x231e21:stain)
  }
  for(let k=0;k<4;k++){
   const u=k*.028
   scalp.add([vec(s*(.072+u),.063,.414),vec(s*(.122+u),-.058,.399),
    vec(s*(.155+u),-.133,.368),vec(s*(.202+u),-.287-.347*rand(),.272)],
    length,5,t=>.012*(1-.81*t**4),k%2?0xa82b27:0x611224)
  }
 }
 const vertebrae=mesh(rib,spine.build(),bone)
 vertebrae.name='Exposed vertebrae'
 const locks=mesh(head,scalp.build(),bone)
 for(let i=0;i<2;i++){
  const s=i?1:-1,h=2.16
  const shoulder=strands(),wrist=strands()
  // Crossing sinews, deltoid ridges and separate radius and ulna.
  for(let j=0;j<7;j++){
   const a=j*.9,c=cos(a),v=sin(a)
   shoulder.add([vec(.097*s,-.013,.163*v),vec(.219*c,-.217,.215*v),
    vec(.148*c,-.661,.146*v+.027),vec(.171*c,-1.147,.17*v+.015),
    vec(.082*c,-1.768,.099*v+.016),vec(.084*c,-2.14,.056+.104*v)],
    length,sides,t=>(j%3?.026:.038)*(.46+.72*sin(t*Math.PI)),j%3?heel:horn)
   wrist.add([vec(c*.137,.024,v*.134),vec(c*.134,-.22,v*.147-.049),
    vec(c*.163,-.593,v*.157-.064),vec(.085*c,-1.228,.114*v+.034),
    vec(.063*c,-1.783,.082*v+.061),vec(.088*c,-2.162,.125*v+.132)],
    length,sides,t=>(j%3?.019:.043)*(.69+.51*sin(t*Math.PI)),j%3?0x5d1e23:ivory)
  }
  for(let j=0;j<3;j++){
   const u=j*.069
   wrist.add([vec(.059*s,-.51+u,-.083),vec(.174*s,-.301+u,-.14),
    vec(.29*s,-.13+u,-.228),vec(s*(.418-u),.07+u,-.402)],length,sides,
    t=>.06*(1-.968*t**1.42),j?horn:ivory)
  }
  for(let k=0;k<5;k++){
   const x=(k-2)*.049
   wrist.add([vec(x,-h+.123,.143),vec(x*1.25,-h-.082,.216),vec(x*1.5,-h-.31,.389),
    vec(x*1.64,-h-.251,.546),vec(x*1.78,-h-.078-.26*x,.646+.058*rand())],
    length,sides,t=>.032*(1-.969*t**3.25),k%2?horn:ivory)
  }
  if(i){
   // Swept blade with a dark fuller and broken, stained cutting edge.
   for(let j=0;j<5;j++){
    const d=j*.075
    wrist.add([vec(0,-h,.18),vec(.046,-h-.136+d*.392,.656),
     vec(.045,-h+.283+d*.941,1.271-.64*d),vec(.025,-h+.966+d*.87,1.196+d*.7),
     vec(.01,-h+1.601,1.4)],length+5,sides,t=>.059*(1-.993*t**5),
     [edge,horn,heel,0x552c2a,stain][j],.033)
   }
  }
  mesh(arms[i],shoulder.build(),bone)
  mesh(elbows[i],wrist.build(),bone)
 }
 function comfort(low:boolean){
  rib.visible=locks.visible=!low
  bone.color.setHex(low?0x786f65:0xffffff)
  if(bone.vertexColors===low){bone.vertexColors=!low;bone.needsUpdate=true}
 }
 comfort(mild)
 return {comfort,pose:(time:number,threat:number,breath:number)=>{
  if(!rib.visible)return
  rib.scale.z=1+.096*breath+.076*threat
  rib.rotation.z=.017*sin(time*3.01)
 }}
}
