import {contact} from './contact'
import {luggage} from './luggage'
import {bedside} from './bedside'
import {bedding} from './duvet'
import {reverseChair} from './reverse-chair'
import {footwear} from './footwear'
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
 // Sky light from the window falls on the side wall.
 // Tint in world space so the falloff remains continuous across plaster seams.
 const daylight={value:1}
 plaster.onBeforeCompile=shader=>{
  shader.uniforms.windowDay=daylight
  shader.vertexShader='varying vec3 plasterPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\nplasterPoint=(modelMatrix*vec4(transformed,1.)).xyz;')
  shader.fragmentShader='varying vec3 plasterPoint; uniform float windowDay;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 wall=plasterPoint.zy;
   float reach=1.-smoothstep(-2.,-1.6,plasterPoint.x);
   float hood=smoothstep(-.50,.17,wall.y);
   vec2 poolUV=(wall-vec2(-.45+.73*wall.y,.75))*vec2(.74,1.08);
   float spill=exp(-dot(poolUV,poolUV))*windowDay;
   diffuseColor.rgb*=mix(vec3(1.),vec3(.83+.17*hood)+vec3(.34,.45,.6)*spill,reach);
  `).replace('#include <opaque_fragment>',`
   // Project the desk and its two coloured lights onto the plaster itself.
   // The lamp aperture widens with distance. Its soft fringe survives at dusk.
   if(plasterPoint.x>1.92 && wall.y<2.04){
    float side=1.-smoothstep(1.55,1.955,abs(wall.x));
    float shelter=(1.-smoothstep(-.035,.36,wall.y))*(1.-smoothstep(.65,.94,abs(wall.x)));
    vec2 loft=(wall-vec2(-.88,.5))*vec2(1.21,1.13);
    vec3 gain=vec3(1.)+windowDay*exp(-dot(loft,loft))*vec3(.1,.30,.51);
    gain*=1.-.72*shelter;
    vec2 led=(wall-vec2(.09,-.42))*vec2(2.94,3.8);
    float blue=exp(-dot(led,led))*(1.-smoothstep(-.23,-.05,wall.y));
    vec2 bulb=wall-vec2(.279,.129);
    float width=.021+.79*max(bulb.y,0.);
    float cone=1.-smoothstep(width*.78,width+.028,abs(bulb.x+.31*bulb.y));
    cone*=smoothstep(-.009,.044,bulb.y)*(1.-smoothstep(.077,.29,bulb.y));
    vec2 glow=bulb*vec2(4.3,4.)-vec2(-.15,.42);
    vec3 bounce=vec3(1.,.091,.002)*(2.38*cone+.31*exp(-dot(glow,glow)))*(.17+.83*windowDay);
    gain*=1.-.49*cone*windowDay;
    bounce+=vec3(.001,.036,2.1)*blue*windowDay;
    outgoingLight=mix(outgoingLight,outgoingLight*gain+bounce,side);
   }
   #include <opaque_fragment>
  `)
 }
 const cloth=(c:number)=>color(c,{normalMap:weave,normalScale:new T.Vector2(.44,.44),roughnessMap:thread,roughness:.97})
 const sheets=cloth(0xe2d6c2),linen=cloth(0xffeed9),coal=cloth(0x282938),mat=cloth(0x73999f)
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
 const pane=flat(0xe0f3ff),skyDawn=new T.Color(0xe0f3ff),skyDusk=new T.Color(0x0d1b3e)
 box(windowFrame,pane,0,0,-.061,1.305,1.47,.012).castShadow=false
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
 bedding(bed,lite,linen,sheets)
 const night=group(-1.691,-.517,1.32)
 box(night,white,0,0,0,.69,.434,.995,.012)
 for(const z of [-.24,.24]){box(night,porcelain,.354,0,z,.016,.4,.466,.006);box(night,nickel,.371,.12,z,.035,.021,.13,.006)}
 const holder=group(-1.78,-.31,-.85)
 box(holder,paper,0,0,0,.395,.039,.249,.012)
 for(const d of [-1,1])box(holder,nickel,d*.161,-.211,0,.021,.416,.197)
 const fan=bedside(night,holder,lite,reduced)
 targets.fan=fan.base
 // Cantilever chairs, garments, shoes and cases visible in the reverse angles.
 for(const d of [-1,1]){
  const chair=d<0?group(-1.759,-.301,-1.467,1.45):group(.534,-.304,1.652,Math.PI)
  reverseChair(chair,lite,d<0)
 }
 const cases=group(.51,F+.138,-1.715)
 luggage(targets.bag,cases,lite,coal)
 const shoes=group(1.751,F,-1.346,-Math.PI/2)
 for(let i=0;i<4;i++)box(shoes,white,0,i*.155+.025,0,.596,.018,.283,.009)
 for(const k of [-1,1])for(const d of [-1,1])cyl(shoes,nickel,.281*k,.255,.123*d,.01,.51)
 footwear(shoes,lite)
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
 contact(house,0,F,0,4.16,4.08,[
  [-1.12,-.015,1.39,1.049,.77],[-1.761,1.301,.658,.724,.78],[-.542,-1.62,.231,.179,.86],
  [.48,-1.71,.89,.395,.87],[1,-1.422,.24,.137,.74],[1.776,-1.39,.32,.49,.59],
  [1.435,-.953,.227,.177,.67],[-1.722,-1.481,.397,.38,.38],[.53,1.67,.37,.31,.37],
  [1.639,.98,.18,.18,.78],[1.65,1.626,.13,.346,.68],[1.55,0,.66,1.17,.54],
  [1.56,.74,.53,.091,.87],[1.56,-.74,.53,.091,.87],[-1.063,-1.869,.563,.174,.53],
  [0,2,3.8,.088,.56],[0,-2,3.8,.088,.56],[1.986,0,.112,3.8,.59],[-2.13,0,.114,3.8,.54]
 ],512)
 contact(night,0,.217,0,.683,.985,[
  [-.102,.286,.169,.142,.86],[-.137,.295,.176,.198,.39],[.11,.107,.173,.124,.74,-.21],
  [-.239,-.363,.083,.073,.74],[-.079,-.403,.064,.071,.73],[-.20,-.23,.061,.057,.69]
 ])
 contact(holder,0,.0195,0,.388,.239,[[.061,0,.087,.08,.84]],128)
 contact(seat,0,.001,0,.84,.83,[[0,0,.365,.36,.53]],128)
 const fixed=[house,seat,bed,stand,fan.base,fan.head]
 for(const root of fixed){
  root.updateWorldMatrix(true,true)
  const sets=new Map<T.Material,T.Mesh[]>()
  root.traverse(m=>{
   if(!(m instanceof T.Mesh)||Array.isArray(m.material)||m.name==='folded ecru duvet'||!m.castShadow)return
   // Preserve the pivot of every articulated subassembly, even if its
   // materials are shared with an ancestor or the stationary housing.
   for(let p=m.parent;p&&p!==root;p=p.parent)if(fixed.some(o=>o===p))return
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
 const blue=new T.Color(0x6199ff),day=new T.Color(0xcce7ff)
 const reading=new T.PointLight(0xff7734,0,2.1,1.8)
 reading.position.set(-1.667,.105,1.59);house.add(reading)
 let initial=true,dusk=0,phase=0,spin=0
 return (dt:number,c:T.Camera,dark:boolean,running:boolean)=>{
  const toward=(a:number,b:number)=>reduced?b:T.MathUtils.damp(a,b,4,dt)
  spin=toward(spin,Number(running))
  if(!reduced&&spin>.003)phase=(phase+dt*spin)%(2*Math.PI/1.67)
  dusk=toward(dusk,Number(dark))
  daylight.value=1-dusk
  fan.update(dusk,running,phase)
  pane.color.lerpColors(skyDawn,skyDusk,dusk)
  outside.color.lerpColors(day,blue,dusk)
  outside.intensity=3.88-2.85*dusk
  reading.intensity=.575*dusk
  scene.environmentIntensity=.34-.287*dusk
  // Roll the chair clear of the line of sight from the foot of the bed.
  // Settle before the first frame so it does not slide at the opening.
  const back=1-T.MathUtils.smoothstep(c.position.x,-1.03,-.31)
  const angle=-1.94+.45*back,rail=.79+.223*back
  seat.rotation.y=initial?angle:toward(seat.rotation.y,angle)
  seat.position.z=initial?rail:toward(seat.position.z,rail)
  initial=false
 }
}
