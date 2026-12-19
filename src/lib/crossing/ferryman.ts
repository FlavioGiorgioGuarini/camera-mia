import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),pi=Math.PI
const up=V(0,1,0)
const tau=2*pi
const group=(root:T.Object3D,x=0,y=0,z=0)=>{
 const g=new T.Group();root.add(g);g.position.set(x,y,z);return g
}
function part(parent:T.Object3D,g:T.BufferGeometry,m:T.Material,x=0,y=0,z=0){
 const a=new T.Mesh(g,m);a.position.set(x,y,z);parent.add(a);return a
}
function rod(parent:T.Object3D,a:T.Vector3,b:T.Vector3,r:number,m:T.Material,end=r,sides=16){
 const d=b.clone().sub(a)
 const o=part(parent,new T.CylinderGeometry(end,r,d.length(),sides),m)
 o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(up,d.normalize())
 return o
}
function loop(p:T.Group,m:T.Material,r:number,w:number,z:number){
 return part(p,new T.TorusGeometry(r,w,7,48),m,0,0,z)
}
function tube(p:T.Group,m:T.Material,r:number,a:T.Vector3[]){
 return part(p,new T.TubeGeometry(new T.CatmullRomCurve3(a),24,r,6,false),m)
}
// A scooped blade flares from the shaft to a broad, thin working edge.
// The grain runs continuously down both faces and the tip is capped.
function paddle(high:boolean){
 const stations=[[1.21,.024,.021],[1.281,.041,.021],[1.407,.091,.019],
  [1.617,.119,.016],[1.871,.126,.013],[1.995,.12,.011],[2.035,.089,.009]]
 const xyz:number[]=[],uv:number[]=[],index:number[]=[],n=high?12:8
 for(const [i,[x,width,thickness]] of stations.entries()){
  const u=(x-1.21)/.825
  for(let j=0;j<n;j++){
   const z=width*Math.sin(tau*j/n)
   const cup=.064*u*(1-u)*(1-z*z/(width*width))
   xyz.push(x,thickness*Math.cos(tau*j/n)+cup,z)
   uv.push(.07+.86*u,.5+3.46*z)
   if(i){
    const a=(i-1)*n+j,b=(i-1)*n+(j+1)%n
    index.push(a,b,a+n,b,b+n,a+n)
   }
  }
 }
 const last=n*(stations.length-1)
 for(let j=1;j<n-1;j++)index.push(0,j+1,j,last,last+j,last+j+1)
 const blade=new T.BufferGeometry()
 blade.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 blade.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 blade.setIndex(index);blade.computeVertexNormals()
 return blade
}
// Batch rigid details under each joint. No hand, socket or gimbal is baked
// into the next moving part.
function combine(p:T.Group){
 const buckets=new Map<T.Material,T.Mesh[]>()
 for(const o of p.children)if(o instanceof T.Mesh&&!Array.isArray(o.material)){
  if(!buckets.has(o.material))buckets.set(o.material,[])
  buckets.get(o.material)!.push(o)
 }
 buckets.forEach((items,m)=>{
  if(items.length<2)return
  const indexed=items.every(o=>o.geometry.index)
  const parts=items.map(o=>{
   o.updateMatrix()
   const copy=!indexed&&o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
   return copy.applyMatrix4(o.matrix)
  })
  const merged=mergeGeometries(parts)
  if(merged){part(p,merged,m);for(const child of items){p.remove(child);child.geometry.dispose()}}
  parts.forEach(g=>g.dispose())
 })
}

const butt=-.837,throat=1.48,narrow=.023,broad=.032
function oarGrip(scull:T.Group,brass:T.Material,steel:T.Material,graphite:T.Material,high:boolean){
 // Seat the wrist behind the wood. It is also the endpoint for the elbow
 // solver, so the forearm clears the shaft even as the blade feathers.
 const wrist=group(scull,-.735,.055,-.072)
 const radius=(x:number)=>narrow+(broad-narrow)*(wrist.position.x+x-butt)/(throat-butt)
 const sides=high?8:6,pad=.0105,clearance=.00012
 part(wrist,new T.SphereGeometry(.034,high?12:9,high?8:6),graphite)
 const palm=part(wrist,new T.SphereGeometry(1,high?16:12,high?12:9),steel,0,0,-wrist.position.z)
 palm.scale.set(.064,wrist.position.y-radius(0)-clearance,.061)
 for(let i=-2;i<=2;i++){
  // The thumb wraps from the opposite side. Place each knuckle on a
  // vertex of the sixteen-sided taper, with the pole facing the wood.
  const x=i*.023,side=i===-2?-1:1,r=radius(x)+pad+clearance
  let a=V(x,-.006,-wrist.position.z+side*.027)
  for(let j=0;j<3;j++){
   const angle=side*(3+2*j)*pi/8
   const b=V(x,r*Math.cos(angle)-wrist.position.y,r*Math.sin(angle)-wrist.position.z)
   rod(wrist,a,b,j?.007:.009,j===1?steel:brass,.007,sides)
   const joint=part(wrist,new T.SphereGeometry(pad,sides,4),j===2?steel:graphite,b.x,b.y,b.z)
   joint.rotation.x=angle
   a=b
  }
 }
 combine(wrist)
 return wrist
}

export function ferryman(boat:T.Group,body:T.Group,head:T.Group,wood:T.Material,brass:T.Material,steel:T.Material,high:boolean){
 const graphite=new T.MeshStandardMaterial({color:0x10141b,metalness:.71,roughness:.36})
 const brassDark=new T.MeshStandardMaterial({color:0x835b31,metalness:.67,roughness:.41})
 const reflection=new T.MeshStandardMaterial({color:0x98a499,metalness:.83,roughness:.21})
 const verdigris=new T.MeshStandardMaterial({color:0x214341,metalness:.56,roughness:.44})
 const mint=new T.MeshBasicMaterial({color:0x81eddd})
 const lights=new T.MeshBasicMaterial({color:0xffcd83})
 const skull=group(head)
 const lens=group(head,0,.026,.162)
 const iris=group(lens,0,0,.023)
 part(skull,new T.SphereGeometry(.171,40,28),steel).scale.set(.85,1.24,.93)
 for(let i=0;i<6;i++)loop(lens,[graphite,brassDark,reflection,brass,graphite,mint][i],.091-i*.007,i===5?.0018:.006,.0042*i)
 rod(lens,V(0,0,-.026),V(0,0,.019),.096,graphite,.057)
 part(lens,new T.SphereGeometry(.044,24,16),graphite,0,0,.012).scale.z=.51
 const blades=high?28:18,diaphragm=group(iris)
 for(let i=0;i<blades;i++){
  const a=tau*i/blades,k=V(.053*Math.cos(a),.053*Math.sin(a),0),q=V(.028*Math.cos(a+.48),.028*Math.sin(a+.48),.008)
  rod(diaphragm,k,q,.0027,i%4===0?mint:reflection,.0016)
 }
 combine(diaphragm)
 // A moving optical carriage sits inside the fixed brass bearing.
 const optic=group(iris)
 const pupil=part(optic,new T.SphereGeometry(.023,24,12),mint,0,0,.014)
 pupil.scale.z=.52
 const aperture=part(optic,new T.CircleGeometry(.014,32),graphite,0,0,.027)
 const glint=part(optic,new T.SphereGeometry(.0036,12,8),lights,-.012,.011,.029)
 // A radial shutter closes over the glass. The lens barrel stays rigid.
 const shutter=part(iris,new T.RingGeometry(.03,.032,32),graphite,0,0,.033)
 const rim=shutter.geometry.getAttribute('position')
 // Jaw grille and thin cheek inlays, with brass retaining clips.
 const voice=group(head,0,-.101,.14)
 const bars=Array.from({length:11},(_,i)=>{
  const x=i-5
  return part(voice,new T.BoxGeometry(.005,.021,.005),i%2?mint:lights,x*.011,-.003,-.00068*x*x)
 })
 for(const side of [-1,1]){
  const ear=group(skull,.123*side,-.003,.009)
  ear.rotation.y=side*pi/2
  for(let i=0;i<4;i++)loop(ear,i%2?brass:graphite,.071-i*.014,.008,i*.006)
  part(ear,new T.SphereGeometry(.024,20,16),verdigris,0,0,.02)
  for(let i=0;i<4;i++){
   const h=i*.007
   tube(skull,i===2?reflection:brassDark,.0026,[V(side*(.024+h),.198,0),V(side*(.104+h),.118,.048),V(side*(.11+h*.53),.025,.103),V(side*(.081+h),-.084,.107),V(side*(.031+h),-.16,.084)])
  }
  for(let i=0;i<3;i++)tube(skull,i?brassDark:mint,.0028,[V(side*(.038+i*.011),.18,-.009),V(side*(.049+i*.011),.174,.076),V(side*(.05+i*.013),.116,.114)])
  combine(ear)
 }
 combine(skull);combine(lens)
 const truss=group(body)
 for(const side of [-1,1]){
  for(let i=0;i<9;i++){
   const y=-.341-i*.05
   tube(truss,i%4===1?brassDark:verdigris,.008,[V(0,y-.056,.13+i*.005),V(side*(.203-i*.011),y,.085),V(side*(.213-i*.011),y,-.05),V(0,y-.05,-.13)])
  }
 }
 for(let i=0;i<6;i++)loop(truss,i%2?reflection:brass,.039+i*.008,.003,.218).position.y=-.51
 part(truss,new T.SphereGeometry(.039,22,12),lights,0,-.51,.218)
 combine(truss)
 // An oar pivots inside a fixed bronze rowlock. The right hand is a child
 // of the handle, and an analytic two-link chain solves its elbow each tick.
 const pivot=group(boat,.967,.873,-.64),scull=group(pivot)
 const clamp=group(pivot)
 const eye=loop(clamp,brassDark,.072,.012,0);eye.rotation.y=pi/2
 rod(clamp,V(0,-.135,0),V(0,-.065,0),.021,brass)
 rod(scull,V(butt,0,0),V(throat,0,0),narrow,wood,broad)
 for(let i=0;i<12;i++){
  const x=i<10?-.076+i*.014:i===10?-.819:1.26
  rod(scull,V(x,0,0),V(x+.009,0,0),i===10?.036:.031,i<10?graphite:brass)
 }
 part(scull,paddle(high),wood)
 rod(scull,V(1.2,0,0),V(1.91,0,0),.031,wood,.024)
 const hand=oarGrip(scull,brass,steel,graphite,high)
 const left=group(boat),digits:T.Group[]=[]
 const palm=part(left,new T.SphereGeometry(.062,18,14),steel)
 palm.scale.set(1,.51,1.12)
 for(let i=-2;i<3;i++){
  const thumb=i===-2,reach=thumb?.056:.084-Math.abs(i-.3)*.008
  const x=i*.021
  const a=V(x,.002,thumb?-.012:.039),b=V(x*1.14,.007,thumb?-.048:reach)
  const end=V(x*1.22,.018,thumb?-.061:reach+.047).sub(b)
  rod(left,a,b,.012,brass,.009)
  const joint=group(left,b.x,b.y,b.z)
  rod(joint,V(),end,.0095,steel,.007)
  part(joint,new T.SphereGeometry(.0071,8,6),steel,end.x,end.y,end.z)
  digits.push(joint);combine(joint)
  part(left,new T.SphereGeometry(.012,10,8),graphite,...b.toArray())
 }
 combine(left)
 const links=[-1,1].map(side=>{
  const shoulder=group(body,side*.239,-.363,0)
  part(shoulder,new T.SphereGeometry(.098,24,16),verdigris)
  for(const z of [-.04,.04])loop(shoulder,brass,.092,.008,z)
  for(let j=0;j<12;j++){
   const a=j*pi/6
   part(shoulder,new T.SphereGeometry(.009,8,7),j%3===0?mint:reflection,Math.cos(a)*.091,Math.sin(a)*.091,.049)
  }
  const elbow=group(boat)
  part(elbow,new T.SphereGeometry(.053,16,12),graphite)
  loop(elbow,brass,.044,.008,.036)
  const members=[0,1].map(i=>{
   const arm=group(boat)
   rod(arm,V(0,0,0),V(0,.37,0),.027,graphite,.028)
   for(let j=0;j<4;j++){
    const a=pi*.5*j
    const x=Math.cos(a)*.032,z=Math.sin(a)*.032
    rod(arm,V(x,.034,z),V(x,.34,z),.012,j%2?brass:reflection,.007)
   }
   for(let j=0;j<5;j++)rod(arm,V(0,.06+.064*j,0),V(0,.08+.064*j,0),.045,j===3?brass:verdigris)
   tube(arm,i?brassDark:graphite,.009,[V(0,0,.026),V(.018,.19,.071),V(0,.37,.025)])
   combine(arm);return arm
  })
  combine(shoulder);combine(elbow)
  const pole=V(),start=V(),end=V(),spine=V(),axis=V()
  function setLink(a:T.Group,p:T.Vector3,q:T.Vector3){
   axis.copy(q).sub(p)
   a.position.copy(p);a.scale.y=axis.length()/.37;a.quaternion.setFromUnitVectors(up,axis.normalize())
  }
  return ()=>{
   start.copy(shoulder.position).add(body.position)
   if(side<0)end.copy(left.position)
   else end.copy(hand.position).applyQuaternion(scull.quaternion).add(pivot.position)
   spine.copy(end).sub(start)
   const len=spine.length()
   spine.normalize()
   pole.set(side*.78,-1,-.38)
   pole.addScaledVector(spine,-spine.dot(pole)).normalize()
   elbow.position.copy(start).lerp(end,.5).addScaledVector(pole,Math.sqrt(Math.max(.001,.37*.37-len*len*.25)))
   setLink(members[0],start,elbow.position);setLink(members[1],elbow.position,end)
  }
 })
 combine(scull);combine(clamp)
 const beat=T.MathUtils.smoothstep
 return (t:number,speaking:boolean,motion:number,tip:T.Vector3,heel:T.Vector3,level=0)=>{
  const hush=beat(t,65,68),sweep=t*1.16
  const action=(1-hush)*(.46+.54*motion)
  // Square the face for the drive, then feather it on the recovery.
  // The asymmetric sweep leaves the grip inside the two 37 cm links.
  const phase=Math.cos(sweep),square=beat(-phase,-.12,.54)
  // Keep the face partly squared when comfort mode limits wrist travel.
  const feather=-.92*(1-motion)+(.11-1.45*square)*motion*(1-hush)
  scull.rotation.set(feather,(.30*Math.sin(sweep)-.117)*action,-.486+.175*phase*action,'YZX')
  scull.localToWorld(tip.set(2.035,0,0))
  scull.localToWorld(heel.set(1.21,0,0))
  const ask=(beat(t,31.9,33)-beat(t,35,36))+(beat(t,59,61)-beat(t,65,66.7))
  left.position.set(-.295-.13*ask,.588+.49*ask+Math.sin(t*.57)*.032,-.732+.16*ask)
  left.rotation.set(-.2-ask*.86,.31,pi*ask)
  // The thumb opposes the palm. Release the other fingers in sequence
  // during the two invitations, with a much smaller arc in reduced motion.
  const offer=ask*(.22+.78*motion)
  for(let i=0;i<digits.length;i++){
   const open=beat(offer,i*.036,.79+i*.04)
   digits[i].rotation.x=(i===0?1:-1)*(.13+(.47+.06*i)*(1-open)+.04*motion*Math.sin(t*1.72+i))
  }
  links.forEach(apply=>apply())
  head.rotation.y=(.13*Math.sin(t*.58)+.28*(beat(t,9,10.5)-beat(t,12.7,14))-.35*(beat(t,46,48)-beat(t,51,53)))*motion
  head.rotation.x=.021+motion*(.055*Math.cos(t*1.56)+hush*.19+level*.019)
  const blink=Math.exp(-Math.pow((t%5.34-1.11)/.081,2))
  shutter.visible=blink*motion>.016
  if(shutter.visible){
   const opening=.03*(1-.996*blink*motion)
   for(let i=0;i<=32;i++)rim.setXY(i,opening*Math.cos(i*tau/32),opening*Math.sin(i*tau/32))
   rim.needsUpdate=true
  }
  optic.position.set(-head.rotation.y*.013,.002*Math.cos(t*1.56)*motion,0)
  glint.position.x=-.011-.003*motion*Math.sin(sweep)
  aperture.scale.setScalar(.81+motion*(.22*Math.sin(t*.9)+.23*hush-.17*ask))
  diaphragm.rotation.z=motion*(.51*Math.sin(t*.85)+.3*blink)
  bars.forEach((b,i)=>b.scale.y=(.49+(speaking?level*(1.15+.56*Math.sin(16*t+i*.74)):0))*(1.1-.08*Math.abs(i-5)))
 }
}
