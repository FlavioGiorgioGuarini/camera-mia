import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {base} from './catalog'
type Vec=[number,number,number]
type M=number|T.Material
// Calibration from the scan: room coordinates in metres, origin at desk surface.
export async function interior(scene:T.Scene,targets:Record<string,T.Group>,lite:boolean,reduced:boolean){
 const house=new T.Group();scene.add(house)
 const loader=new T.TextureLoader()
 async function map(name:string,x:number,y:number){
  const m=await loader.loadAsync(base+'materials/'+name+'.webp')
  m.wrapS=m.wrapT=T.RepeatWrapping;m.repeat.set(x,y)
  m.anisotropy=lite?2:8
  if(name.endsWith('albedo'))m.colorSpace=T.SRGBColorSpace
  return m
 }
 const [oak,norm,rough,lime,grain,limestone,weave,thread]=await Promise.all([
  map('oak-albedo',1.96,2.1),map('oak-normal',1.96,2.1),map('oak-roughness',1.96,2.1),
  map('lime-albedo',2,1.3),map('lime-normal',2,1.3),map('lime-roughness',2,1.3),map('weave-normal',5,5),map('weave-roughness',5,5)])
 const color=(c:number,props:T.MeshStandardMaterialParameters={})=>new T.MeshStandardMaterial({color:c,...props})
 const floor=color(0xe4b098,{map:oak,normalMap:norm,normalScale:new T.Vector2(.58,.58),roughness:.72,roughnessMap:rough})
 const plaster=color(0xfffaf0,{map:lime,normalMap:grain,normalScale:new T.Vector2(.12,.12),roughness:.95,roughnessMap:limestone})
 const cloth=(c:number)=>color(c,{normalMap:weave,normalScale:new T.Vector2(.44,.44),roughnessMap:thread,roughness:.97})
 const sheets=cloth(0xe2d6c2),linen=cloth(0xffeed9),coal=cloth(0x282938),towel=cloth(0x947d6c),mat=cloth(0x73999f)
 const nickel=color(0xb9c2c2,{metalness:.78,roughness:.25}),porcelain=color(0xf6ede5,{roughness:.3})
 const paper=0xf2e5d1,ink=0x141519,red=0xbb513b,white=0xe6e1d8
 const paint=new Map<number,T.Material>()
 let seed=1057
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function material(m:M){
  if(typeof m!=='number')return m
  if(!paint.has(m))paint.set(m,color(m,{roughness:.66}))
  return paint.get(m)!
 }
 function attach(p:T.Object3D,g:T.BufferGeometry,m:M,x:number,y:number,z:number){
  const a=new T.Mesh(g,material(m));a.position.set(x,y,z);p.add(a);a.castShadow=a.receiveShadow=true;return a
 }
 const box=(p:T.Object3D,m:M,x:number,y:number,z:number,a:number,b:number,d:number,r=0)=>attach(p,r?new RoundedBoxGeometry(a,b,d,lite?1:2,r):new T.BoxGeometry(a,b,d),m,x,y,z)
 const tube=(p:T.Object3D,m:M,r:number,...v:Vec[])=>attach(p,new T.TubeGeometry(new T.CatmullRomCurve3(v.map(q=>new T.Vector3(...q))),lite?13:24,r,8),m,0,0,0)
 const cyl=(p:T.Object3D,m:M,x:number,y:number,z:number,r:number,h:number,b=r)=>attach(p,new T.CylinderGeometry(r,b,h,24),m,x,y,z)
 const group=(x:number,y:number,z:number,ry=0)=>{const a=new T.Group();house.add(a);a.position.set(x,y,z);a.rotation.y=ry;return a}
 const flat=(col:number)=>new T.MeshBasicMaterial({color:col})
 // Recesses have jambs, sills, an actual void and a separate daylight diffuser.
 const F=-.745,H=2.86,mid=F+H/2
 const ground=attach(house,new T.PlaneGeometry(4.23,4.14),floor,-.05,F,0)
 ground.rotation.x=-Math.PI*.5;ground.castShadow=false
 box(house,plaster,-.05,F+H,.0,4.2,.08,4.18)
 for(const x of [-2.129,1.989]){
  box(house,plaster,x,mid,0,.08,H,4.03)
  box(house,white,x+(x>0?-.048:.048),F+.046,0,.03,.095,4.02,.005)
 }
 box(house,plaster,-.07,mid,2.01,4.1,H,.088)
 box(house,white,-.07,F+.046,1.954,4.1,.095,.028,.006)
 const rear=(l:number,r:number,b:number,t:number)=>box(house,plaster,(l+r)/2,(b+t)/2,-2.015,r-l,t-b,.115)
 rear(-2.11,-.115,F,2.11);rear(1.184,1.965,F,2.11);rear(-.115,1.184,F,.115);rear(-.115,1.184,1.584,2.11)
 box(house,white,-.07,F+.046,-1.944,4.05,.095,.027,.005)
 const windowFrame=group(.535,.86,-1.997)
 box(windowFrame,flat(0xe0f3ff),0,0,-.061,1.305,1.47,.012).castShadow=false
 for(const x of [-.61,0,.61]){
  box(windowFrame,white,x,0,.018,.072,1.47,.085,.006)
  box(windowFrame,porcelain,x,0,.072,.036,1.46,.036,.005)
 }
 for(const y of [-.699,.68])box(windowFrame,white,0,y,.031,1.31,.102,.107,.009)
 box(windowFrame,porcelain,0,-.754,.08,1.39,.047,.259,.006)
 for(let i=0;i<8;i++)box(windowFrame,0xa99e8d,0,.636-i*.031,.03,1.29,.032,.016,.004).rotation.x=.12
 for(const x of [-.056,.056])box(windowFrame,nickel,x,-.036,.138,.021,.132,.031,.009)
 const outside=new T.PointLight(0xcce7ff,2.93,4.2,1.7);outside.position.set(.66,.83,-1.76);scene.add(outside)
 const door=group(1.337,.316,1.92,Math.PI)
 box(door,white,0,0,0,.984,2.13,.066,.008)
 for(const x of [-.472,.472])box(door,porcelain,x,0,.032,.079,2.18,.076,.008)
 box(door,porcelain,0,1.078,.032,1.018,.086,.076,.007)
 for(const y of [-.56,.401]){
  box(door,porcelain,0,y,.033,.69,y<0?.65:1.04,.02,.01)
  box(door,white,0,y,.045,.643,y<0?.606:.992,.014,.006)
 }
 box(door,nickel,.34,-.108,.05,.058,.202,.019,.008)
 tube(door,nickel,.014,[.347,-.06,.049],[.34,-.06,.115],[.296,-.059,.126],[.21,-.06,.126])
 for(const z of [-1.94,1.93])for(const x of [-1.695,.803]){
  box(house,white,x,.158,z,.116,.094,.035,.01)
  box(house,porcelain,x,.158,z-Math.sign(z)*.021,.061,.048,.014,.006)
 }
 const mirrorWall=group(-1.04,1.03,-1.91)
 for(const [x,y,a,b,c] of [[-.24,.095,.22,.21,0x236f51],[.027,-.029,.38,.54,0x173b6c],[.321,.071,.157,.298,0x2d67ad]]){
  box(mirrorWall,c,x,y,0,a,b,.012)
  for(const z of [-1,1])cyl(mirrorWall,nickel,x+z*a*.41,y+b*.439,.012,.007,.012).rotation.x=1.57
 }
 tube(mirrorWall,0xbe874b,.006,[-.11,.12,.021],[-.059,.165,.021],[-.065,-.151,.021],[.005,-.157,.021],[.011,.133,.021],[.079,.123,.021],[.086,-.158,.021],[.154,-.146,.021],[.151,.114,.021])
 for(let i=0;i<4;i++)box(mirrorWall,red,.321,.019+i*.043,.015,.111-i*.022,.035,.016).rotation.z=i*.36
 const rug=group(.53,F+.007,-.948)
 box(rug,mat,0,0,0,1.726,.014,.75,.007)
 for(const d of [-1,1])for(let i=0;i<3;i++)box(rug,0x48677a,0,.008,(.36-i*.011)*d,1.71,.002,.003)
 for(let i=-3;i<=3;i++)for(let j=-1;j<2;j++)box(rug,0x6a868a,i*.213,.008,j*.205,.053,.001,.083).rotation.y=.19
 // The free edges fall around a mattress, with wrinkles layered over the large folds.
 const bed=targets.bed;bed.position.set(-1.086,-.231,0);bed.userData.id='bed'
 box(bed,coal,-.015,-.298,0,1.935,.321,1.44,.05)
 for(const x of [-.82,.82])for(const z of [-.59,.59])box(bed,coal,x,-.484,z,.088,.06,.088,.008)
 box(bed,sheets,0,-.124,0,1.957,.238,1.475,.093)
 const comforter=new T.PlaneGeometry(1.89,1.875,lite?74:184,lite?68:168).rotateX(-Math.PI/2)
 const p=comforter.attributes.position
 for(let i=0;i<p.count;i++){
  const u=p.getX(i),v=p.getZ(i),k=Math.abs(v)
  const crease=Math.sin(6*u+Math.sin(7*v)*1.2)
  const mound=.127*Math.exp(-((u+.32)**2*3.1+(v+.14)**2*6))
  const fold=.038*crease*Math.sin(10*v+u*5)+.018*Math.cos(v*20+u*12+Math.sin(u*19))+.013*Math.sin(31*v-15*u+2*crease)
  const over=Math.max(0,k-.714),foot=Math.max(0,u-.802)
  const wrinkle=.006*Math.sin(81*v+13*u+Math.sin(u*39))+.0035*Math.sin(88*u-26*v)
  p.setXYZ(i,.113+u-foot*.72,.112+mound+fold+wrinkle-1.42*(over+foot),v-Math.sign(v)*over*.84)
 }
 comforter.computeVertexNormals();linen.side=T.DoubleSide
 attach(bed,comforter,linen,0,0,0)
 function pillow(parent:T.Group,x:number,y:number,z:number,a:number,b:number,d:number,angle:number,m:M){
  const geo=new T.SphereGeometry(1,lite?26:52,lite?18:32),p=geo.attributes.position
  const soft=(n:number)=>Math.sign(n)*Math.abs(n)**.52
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   p.setXYZ(i,a*soft(x),b*soft(y)*(1-.11*Math.sin(17*x+12*z)*Math.cos(14*z)),d*soft(z))
  }
  geo.computeVertexNormals();const obj=attach(parent,geo,m,x,y,z);obj.rotation.z=angle;return obj
 }
 for(const d of [-1,1])pillow(bed,-.736,.203,.342*d,.239,.094,.316,-.42,linen).rotation.x=.07*d
 pillow(bed,-.631,.343,.066,.19,.082,.304,-.72,sheets)
 const night=group(-1.691,-.517,1.32)
 box(night,white,0,0,0,.69,.434,.995,.012)
 for(const z of [-.24,.24]){box(night,porcelain,.354,0,z,.016,.4,.466,.006);box(night,nickel,.371,.12,z,.035,.021,.13,.006)}
 const bottle=(p:T.Group,x:number,y:number,z:number,c:M)=>{
  const glass=attach(p,new T.LatheGeometry([[0,0],[.041,.001],[.043,.056],[.038,.106],[.044,.182],[.043,.227],[.021,.27],[.016,.299],[0,.3]].map(([x,y])=>new T.Vector2(x,y)),22),c,x,y,z)
  cyl(p,paper,x,y+.147,z,.044,.065);cyl(p,0x273b4d,x,y+.3,z,.018,.018);return glass
 }
 for(let i=0;i<7;i++)box(night,[0x382f2a,paper,0x42625d][i%3],.099,.226+.016*i,.134,.218,.015,.141,.003).rotation.y=i*.081
 for(let i=0;i<3;i++)bottle(night,-.12+i*.11,.217,-.328+i*.016,[0x185859,0x558793,0x295a39][i])
 cyl(night,porcelain,-.04,.272,.325,.075,.106)
 const fan=attach(night,new T.TorusGeometry(.124,.026,16,56),porcelain,-.044,.503,.32);fan.rotation.y=1.33;fan.scale.y=1.46
 const holder=group(-1.78,-.31,-.85)
 box(holder,paper,0,0,0,.395,.039,.249,.012)
 for(const d of [-1,1])box(holder,nickel,d*.161,-.211,0,.021,.416,.197)
 bottle(holder,.065,.019,0,0x3e7561)
 // Cantilever chairs, garments, shoes and cases visible in the reverse angles.
 for(const d of [-1,1]){
  const chair=d<0?group(-1.759,-.301,-1.467,1.45):group(.534,-.304,1.652,Math.PI)
  for(const k of [-.197,.197])tube(chair,nickel,.013,[k,.326,-.19],[k,.028,-.176],[k,-.022,.19],[k,-.389,.218],[k,-.42,-.19])
  box(chair,0x60564e,0,0,0,.441,.049,.427,.02)
  box(chair,white,0,.201,-.21,.43,.331,.049,.023).rotation.x=-.09
  pillow(chair,0,.1,.049,.212,.1,.158,-.14,coal)
  if(d<0)for(let k=0;k<8;k++)tube(chair,towel,.027,[-.161+k*.043,.051,-.098],[-.16+k*.043,.385,-.17],[-.16+k*.043,.392,-.248],[-.14+k*.043,.04,-.29])
 }
 const cases=group(.51,F+.138,-1.715)
 for(const [x,y,z,a,b,d] of [[0,0,0,1.18,.26,.409],[.071,.34,-.075,.91,.135,.264],[.56,.095,.134,.226,.459,.246]]){
  box(cases,coal,x,y,z,a,b,d,.05);box(cases,0xa75233,x,y+.012,z+d/2,a*.84,.014,.006)
  tube(cases,ink,.012,[x-.09,y+.09,z+.08],[x-.06,y+.161,z+.08],[x+.06,y+.161,z+.08],[x+.09,y+.09,z+.08])
 }
 const shoes=group(1.751,F,-1.346,-Math.PI/2)
 for(let i=0;i<4;i++)box(shoes,white,0,i*.155+.025,0,.596,.018,.283,.009)
 for(const k of [-1,1])for(const d of [-1,1])cyl(shoes,nickel,.281*k,.255,.123*d,.01,.51)
 for(let i=0;i<14;i++){
  const z=i>=12?.34:0,x=i>=12?.325+(i-12)*.115:(i%4-1.51)*.136,y=i>=12?.023:.05+Math.floor(i/4)*.155
  box(shoes,i>=12?ink:white,x,y,z,.114,.028,.24,.013)
  pillow(shoes,x,y+.041,z,.053,.047,.117,.02,i>=12?0x2b2b3c:[ink,0x736558,0x4c5563][i%3])
 }
 box(shoes,0xd3cbc0,0,.565,0,.4,.139,.24,.016)
 const stand=targets.rack;stand.position.set(1.67,-.3879,1.642)
 for(const k of [-1,1]){box(stand,ink,0,k*.34,0,.091,.032,.485,.01);box(stand,ink,.022*k,0,0,.024,.72,.027).rotation.x=.17*k}
 cyl(house,0x827d7b,1.611,F+.136,.962,.109,.266,.085)
 cyl(house,0x252731,1.611,F+.271,.962,.098,.006)
 for(let i=0;i<7;i++)box(house,paper,1.57+rand()*.067,F+.23+rand()*.051,.936+rand()*.025,.055,.024,.038,.006).rotation.y=i*.45
 const seat=group(.542,F,.79,-1.94)
 cyl(seat,nickel,0,.26,0,.033,.355)
 for(let j=0;j<5;j++){
  const x=.305*Math.cos(j*Math.PI*.4),z=.305*Math.sin(j*Math.PI*.4)
  tube(seat,ink,.021,[0,.15,0],[.69*x,.128,.69*z],[x,.068,z])
  cyl(seat,ink,x,.044,z,.044,.044).rotation.z=1.57
 }
 const leather=cloth(0x494958)
 box(seat,leather,0,.452,0,.521,.119,.48,.059)
 box(seat,leather,0,.759,-.231,.538,.635,.143,.066).rotation.x=-.09
 for(let i=0;i<6;i++)box(seat,coal,0,.585+i*.075,-.157-i*.006,.432,.008,.01,.004)
 for(const d of [-1,1])tube(seat,ink,.022,[.235*d,.441,.127],[.26*d,.654,.12],[.265*d,.665,-.11],[.228*d,.492,-.171])
 // Batch only static meshes within the same movable parent. Preserve pivots for motion.
 const fixed=[house,seat,bed,stand]
 for(const root of fixed){
  root.updateWorldMatrix(true,true)
  const sets=new Map<T.Material,T.Mesh[]>()
  root.traverse(m=>{
   if(!(m instanceof T.Mesh)||Array.isArray(m.material)||!m.castShadow||root===house&&m.parent===seat)return
   if(!sets.has(m.material))sets.set(m.material,[])
   sets.get(m.material)!.push(m)
  })
  for(const [m,meshes] of sets){
   if(meshes.length<2)continue
   const inv=root.matrixWorld.clone().invert()
   const gs=meshes.map(o=>(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(inv.clone().multiply(o.matrixWorld)))
   const merged=mergeGeometries(gs)
   if(merged){attach(root,merged,m,0,0,0);meshes.forEach(o=>{o.removeFromParent();o.geometry.dispose()})}
   gs.forEach(g=>g.dispose())
  }
 }
 let initial=true
 return (dt:number,c:T.Camera,dark:boolean)=>{
  const toward=(a:number,b:number)=>reduced?b:T.MathUtils.damp(a,b,4,dt)
  outside.intensity=toward(outside.intensity,dark?.25:3.88)
  // Roll the chair clear of the line of sight from the foot of the bed.
  // Settle before the first frame so it does not slide at the opening.
  const back=1-T.MathUtils.smoothstep(c.position.x,-1.03,-.31)
  const angle=-1.94+.45*back,rail=.79+.223*back
  seat.rotation.y=initial?angle:toward(seat.rotation.y,angle)
  seat.position.z=initial?rail:toward(seat.position.z,rail)
  initial=false
 }
}
