import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

const V=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
const pi=Math.PI,sides=[-1,1]
const blue=0x1061ff,lip=0x347aff,indigo=0x073cbe,black=0x11151c,trim=0x444852,silver=0xb9c7ce
const radius=.269,axles=[-1.228,1.119]

// The sunset reflected in the windows and lacquer follows the viewing angle.
// This avoids a separate reflection texture and camera for each passing car.
function finish(glazed:boolean){
 const m=new T.MeshStandardMaterial({vertexColors:true,metalness:glazed?.1:.19,roughness:glazed?.14:.29,
  side:T.DoubleSide,transparent:glazed,opacity:glazed?.69:1,depthWrite:!glazed})
 m.forceSinglePass=true
 m.customProgramCacheKey=()=>glazed?'twingo-windows':'twingo-paint'
 m.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 N=normalize(normal),V=normalize(vViewPosition);
   vec3 reflection=inverseTransformDirection(reflect(-V,N),viewMatrix);
   float rim=pow(1.-clamp(dot(N,V),0.,1.),3.);
   float sky=smoothstep(.04,.31,reflection.y);
   vec3 horizon=mix(vec3(.72,.41,.19),vec3(.11,.24,.53),smoothstep(.15,.83,reflection.y));
   float sunband=pow(max(0.,dot(reflection,normalize(vec3(-.84,.22,-.51)))),18.);
   outgoingLight+=${glazed?'.45':'.19'}*(.41+rim)*(horizon*sky+vec3(.88,.61,.41)*sunband);
   ${glazed?'diffuseColor.a=min(.96,diffuseColor.a+.27*rim);':'outgoingLight+=diffuseColor.rgb*.14;'}
   #include <opaque_fragment>`)
 }
 return m
}

// The left and right sides use the same section table in metres, nose at +Z.
// Each profile stores depth, half width, shoulder height and deck height.
const sections=[
 [-1.592,.61,.745,.804],[-1.533,.719,.797,.862],[-1.44,.775,.82,.872],
 [-1.245,.804,.821,.871],[-.65,.814,.807,.869],[.15,.815,.8,.868],
 [.97,.8,.798,.863],[1.24,.79,.755,.806],[1.42,.746,.702,.775],
 [1.537,.673,.654,.71],[1.608,.498,.585,.656],[1.631,.221,.556,.615]
]
function slice(z:number){
 const i=sections.findIndex(a=>a[0]>=z)
 if(i<=0)return sections[i<0?sections.length-1:0]
 const b=sections[i],a=sections[i-1]
 return a.map((n,k)=>T.MathUtils.lerp(n,b[k],(z-a[0])/(b[0]-a[0])))
}
function skin(rows:T.Vector3[][],reverse=false){
 const coords:number[]=[],faces:number[]=[],n=rows[0].length
 rows.forEach((row,i)=>row.forEach((p,j)=>{
  coords.push(p.x,p.y,p.z)
  if(i&&j){
   const b=i*n+j,a=b-n
   if(reverse)faces.push(a-1,a,b,b,b-1,a-1)
   else faces.push(a-1,b-1,b,b,a,a-1)
  }
 }))
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 g.setIndex(faces);g.computeVertexNormals();return g
}

export function twingo(high:boolean){
 const body=new T.Group(),wheels:T.Group[]=[]
 body.name='Twingo I'
 const paint=finish(false),glass=finish(true)
 const plastic=new T.MeshStandardMaterial({vertexColors:true,roughness:.7,metalness:.085,side:T.DoubleSide})
 const lights=new T.MeshBasicMaterial({vertexColors:true})
 const parts=new Map<T.Material,T.BufferGeometry[]>()
 function add(g:T.BufferGeometry,col:number,m:T.Material=plastic){
  const rgb=new T.Color(col),n=g.getAttribute('normal'),colors=new Float32Array(3*n.count)
  for(let i=0;i<n.count;i++){
   const k=m===lights?1:.87+.13*n.getY(i)
   colors.set([rgb.r*k,rgb.g*k,rgb.b*k],i*3)
  }
  g.setAttribute('color',new T.BufferAttribute(colors,3));g.deleteAttribute('uv')
  if(!g.index)g.setIndex(Array.from({length:n.count},(_,i)=>i))
  if(!parts.has(m))parts.set(m,[])
  parts.get(m)!.push(g)
 }
 function flush(root:T.Group){
  for(const [m,gs] of parts){
   root.add(new T.Mesh(mergeGeometries(gs),m))
   for(const g of gs)g.dispose()
  }
  parts.clear()
 }
 function box(c:number,x:number,y:number,z:number,w:number,h:number,d:number,r=0,m:T.Material=plastic,ry=0,rx=0){
  const g=r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d)
  add(g.rotateX(rx).rotateY(ry).translate(x,y,z),c,m)
 }
 function egg(c:number,x:number,y:number,z:number,w:number,h:number,d:number,m:T.Material=plastic,ry=0,rx=0){
  add(new T.SphereGeometry(1,high?16:10,high?10:6).scale(w,h,d).rotateX(rx).rotateY(ry).translate(x,y,z),c,m)
 }
 function line(c:number,p:T.Vector3[],r:number,m:T.Material=plastic){
  const curve=new T.CatmullRomCurve3(p)
  add(new T.TubeGeometry(curve,p.length===2?1:(p.length-1)*(high?3:2),r,high?7:4),c,m)
 }
 const range=(n:number,f:(t:number)=>T.Vector3)=>Array.from({length:n+1},(_,i)=>f(i/n))
 const steps=high?16:10
 const zs=sections.map(p=>p[0])
 for(const z of axles)for(let i=0;i<=steps;i++)zs.push(z+.322*Math.cos(pi*i/steps))
 const stations=Array.from(new Set(zs)).sort((a,b)=>a-b)
 const arch=(z:number)=>{
  const d=Math.min(...axles.map(n=>Math.abs(n-z)))
  return d<.32199?.275+Math.sqrt(.322**2-d*d):.188
 }
 add(skin(stations.map(z=>{
  const [,r,h,top]=slice(z),bottom=arch(z)
  return [V(-r+.029,bottom,z),V(-r,.65*bottom+.35*h,z),V(-r,h-.042,z),
   V(-r+.022,h,z),V(-r+.103,top-.009,z),V(0,top,z),V(r-.103,top-.009,z),
   V(r-.022,h,z),V(r,h-.042,z),V(r,.65*bottom+.35*h,z),V(r-.029,bottom,z)]
 })),blue,paint)
 box(black,0,.354,0,1.253,.356,3.126)
 box(blue,0,.442,1.501,1.096,.317,.237,.054,paint)
 box(blue,0,.556,-1.521,1.315,.545,.151,.062,paint)
 for(const s of sides){
  line(indigo,stations.map(z=>V(s*(slice(z)[1]-.026),arch(z),z)),.017,paint)
  for(const z of axles){
   const archLine=range(steps,u=>V(s*(slice(z+.317*Math.cos(pi*u))[1]-.019),.274+.317*Math.sin(pi*u),z+.317*Math.cos(pi*u)))
   line(indigo,archLine,.013,paint)
   add(skin(archLine.map(a=>[a,V(s*.585,a.y-.015,a.z)])),black)
   add(new T.CircleGeometry(.319,steps,0,pi).rotateY(s*pi/2).translate(s*.591,.275,z),black)
  }
  // One uninterrupted door per side and a small rear quarter panel.
  const sideLine=(c:number,p:number[][],r:number,m:T.Material=plastic)=>line(c,p.map(([y,z])=>V(s*(slice(z)[1]+.002),y,z)),r,m)
  sideLine(0x0d2456,[[.791,-.507],[.565,-.514],[.248,-.478],[.227,.012],[.237,.727],[.42,.79],[.781,.833]],.005)
  sideLine(trim,[[.391,-.828],[.391,.02],[.391,.768]],.024)
  sideLine(lip,[[.706,-1.375],[.702,-.325],[.7,.342],[.699,1.18]],.005,paint)
  box(black,s*.818,.653,-.331,.025,.048,.174,.009)
  box(trim,s*.83,.663,-.331,.01,.024,.15)
  if(s<0)add(new T.CircleGeometry(.066,18).rotateY(-pi/2).translate(-.813,.686,-.909),indigo,paint)
 }

 // Glasshouse, broad inclined windscreen, rounded roof and narrow A-pillars.
 const width=(y:number)=>.782-.291*(y-.806)
 function windowAt(s:number,points:number[][]){
  const shape=points.map(([z,y])=>V(s*width(y),y,z))
  const centre=shape.reduce((a,b)=>a.add(b),V(0,0,0)).divideScalar(points.length)
  shape.push(shape[0])
  const surface=new T.BufferGeometry()
  const outline=shape.slice(0,-1)
  surface.setAttribute('position',new T.Float32BufferAttribute([centre,...outline].flatMap(p=>p.toArray()),3))
  surface.setIndex(outline.flatMap((_,j)=>[0,j+1,(j+1)%outline.length+1]))
  surface.computeVertexNormals()
  add(surface,0x263e58,glass)
  for(let i=1;i<shape.length;i++)line(black,[shape[i-1],shape[i]],.013)
 }
 for(const s of sides){
  windowAt(s,[[-.431,.841],[.839,.837],[.782,.935],[.217,1.314],[-.442,1.321]])
  windowAt(s,[[-.514,.841],[-.519,1.319],[-1.23,1.281],[-1.373,1.186],[-1.455,.87]])
  line(black,[V(s*.77,.818,-.475),V(s*.632,1.347,-.487)],.05)
  line(blue,[V(s*.754,.817,.94),V(s*.727,.962,.744),V(s*.619,1.324,.222)],.043,paint)
  line(blue,[V(s*.698,.797,-1.503),V(s*.672,1.146,-1.364),V(s*.576,1.312,-1.253)],.088,paint)
  line(blue,[V(s*.608,1.298,-1.29),V(s*.624,1.328,-.514),V(s*.618,1.318,.228)],.043,paint)
  line(blue,[V(s*.73,.806,-1.49),V(s*.762,.814,-.25),V(s*.747,.817,.922)],.036,paint)
  // Short pedestal mirrors with an inset glass back.
  line(black,[V(s*.76,.886,.724),V(s*.843,.913,.681)],.033)
  egg(trim,s*.865,.937,.678,.092,.057,.055)
  egg(0x7993a1,s*.861,.936,.637,.078,.042,.01)
 }
 const canopy=[
  [-1.384,.546,1.247,1.285],[-1.283,.602,1.322,1.354],[-1.089,.63,1.354,1.392],
  [-.57,.647,1.368,1.417],[-.025,.645,1.361,1.411],[.221,.616,1.329,1.372],[.304,.597,1.321,1.353]
 ]
 add(skin(canopy.map(([z,r,y,h])=>range(steps,t=>V((2*t-1)*r,h-(h-y)*Math.pow(2*t-1,4),z)))),blue,paint)
 for(const s of sides)line(blue,canopy.map(([z,r,y])=>V(s*r,y-.009,z)),.031,paint)
 const front=(u:number,t:number)=>V(u*(.732-.13*t),.855+.487*t+.017*(1-u*u),.943-.682*t+.077*(1-u*u))
 const rear=(u:number,t:number)=>V(u*(.687-.106*t),.82+.471*t,-1.54+.203*t-.049*(1-u*u))
 for(const screen of [front,rear]){
  add(skin(Array.from({length:5},(_,i)=>range(steps,j=>screen(2*j-1,i*.25)))),0x314d6b,glass)
  for(const t of [0,1])line(black,range(steps,j=>screen(2*j-1,t)),.015)
  for(const u of sides)line(black,[screen(u,0),screen(u,1)],.014)
 }
 line(blue,range(steps,j=>front(2*j-1,1)),.018,paint)
 const wiper=(u:number,t:number)=>front(u,t).add(V(0,.01,.013))
 line(black,[wiper(.37,.027),wiper(-.12,.154)],.011)
 line(black,[wiper(-.56,.163),wiper(.31,.14)],.013)
 line(black,[rear(-.3,.014),rear(.41,.152)],.009)
 // Three slots in the stamped bonnet.
 for(let i=0;i<3;i++){
  const z=1.093+i*.064
  line(0x121e36,[V(.142,slice(z)[3]+.005,z),V(.453,slice(z)[3]+.005,z)],.016)
 }
 for(const s of sides)line(indigo,[V(.588*s,.852,1.008),V(.508*s,.777,1.335),V(.376*s,.681,1.561)],.005)

 // The rounded grey front bumper and closely spaced oval headlamps.
 box(trim,0,.367,1.527,1.534,.246,.375,.104)
 box(black,0,.238,1.56,1.326,.082,.236,.029)
 line(black,[V(-.513,.342,1.686),V(-.33,.307,1.686),V(0,.283,1.686),V(.33,.307,1.686),V(.513,.342,1.686)],.039)
 box(0xe2e1d3,0,.418,1.718,.393,.091,.011)
 box(trim,0,.342,-1.526,1.502,.263,.36,.111)
 box(0xd3cfc5,0,.565,-1.609,.367,.095,.019)
 box(black,0,.679,-1.607,.247,.043,.031)
 for(const s of sides){
  const angle=s*.376
  egg(blue,s*.486,.718,1.44,.191,.076,.139,paint,angle,-.31)
  egg(blue,s*.505,.664,1.516,.189,.15,.116,paint,angle,-.31)
  egg(black,s*.505,.661,1.555,.162,.126,.112,plastic,angle,-.31)
  egg(silver,s*.511,.664,1.577,.151,.114,.101,plastic,angle,-.31)
  egg(0xffedb5,s*.515,.663,1.598,.139,.108,.096,lights,angle,-.31)
  egg(0xfffcdf,s*.504,.675,1.641,.104,.081,.066,lights,angle,-.31)
  box(0xee8525,s*.598,.429,1.696,.149,.061,.025,.01,lights,angle)
  egg(0xffb84f,s*.79,.574,.965,.016,.027,.049,lights)
  egg(black,s*.638,.647,-1.527,.11,.203,.091)
  egg(0xd91921,s*.638,.652,-1.549,.099,.18,.087,lights)
  box(0xffb234,s*.639,.723,-1.622,.133,.05,.016,0,lights)
  box(0xf64e39,s*.638,.589,-1.623,.119,.037,.018,0,lights)
 }
 // Dark seats, headrests and driver remain visible through the glazing.
 box(0x1d2535,0,.772,.675,1.409,.163,.391)
 box(0x1d2535,0,.777,-1.241,1.358,.41,.211)
 for(const s of sides){
  box(0x263445,s*.36,.76,-.266,.493,.599,.183,.076,plastic,0,.143)
  box(0x3c4653,s*.36,1.099,-.291,.291,.181,.144,.054)
 }
 egg(0x273446,.36,.867,-.053,.212,.274,.14)
 egg(0x8c5c40,.36,1.127,-.048,.101,.142,.118)
 egg(0x211c23,.36,1.18,-.086,.11,.11,.126)
 add(new T.TorusGeometry(.164,.015,5,16).rotateX(-.37).translate(.36,.892,.408),black)
 for(const s of sides)line(0x273446,[V(.36+s*.17,.986,-.045),V(.36+s*.201,.809,.153),V(.36+s*.143,.937,.415)],.048)
 flush(body)
 for(const s of sides){
  const disc=(c:number,r:number,x:number)=>add(new T.CircleGeometry(r,steps*2).rotateY(s*pi/2).translate(s*x,0,0),c)
  const wheel=new T.Group()
  add(new T.TorusGeometry(.206,.063,high?12:8,high?40:32).rotateY(pi/2),black)
  add(new T.CylinderGeometry(.201,.201,.117,steps*2).rotateZ(pi/2),0x212329)
  disc(0x9a9ba1,.167,.063);disc(0x333941,.144,.065);disc(silver,.116,.067)
  disc(0x78797e,.052,.069)
  for(let i=0;i<8;i++){
   const t=i*pi/4
   add(new T.CircleGeometry(.016,high?10:6).rotateY(s*pi/2).translate(s*.069,.091*Math.cos(t),.091*Math.sin(t)),0x252731)
  }
  flush(wheel)
  for(const z of axles){
   const hub=wheel.clone();hub.position.set(.739*s,radius,z)
   wheels.push(hub);body.add(hub)
  }
 }
 return {body,wheels,radius}
}
