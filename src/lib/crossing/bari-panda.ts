import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

// Panda Classic 169. Metres, +Z forward. Body dimensions 3.538 × 1.589 ×
// 1.540 m (1.578 with rails), wheelbase 2.299 m, 155/80 R13 tyres.
const pi=Math.PI, sides=[-1,1],axles=[1.046,-1.253],radius=.289
const red=0xe11a19,lip=0xfa3325,blood=0x8e1117,rubber=0x15181e,trim=0x292c32,steel=0xc6c8c8
const V=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)

// Sections are horizontal, with independent corner radii at front and rear.
function shell(rows:number[][],high:boolean){
 const segments=high?8:4,per=4*(segments+1),pos:number[]=[],tri:number[]=[]
 rows.forEach(([y,width,front,back,rf,rb],i)=>{
  for(let corner=0;corner<4;corner++){
   const nose=corner<2,s=corner===0||corner===3?1:-1,r=nose?rf:rb
   for(let j=0;j<=segments;j++){
    const t=(corner+j/segments)*pi/2
    pos.push((width-r)*s+r*Math.cos(t),y,(nose?front-r:back+r)+r*Math.sin(t))
   }
  }
  if(i)for(let k=0;k<per;k++){
   const a=(i-1)*per+k,b=(i-1)*per+(k+1)%per
   tri.push(a,a+per,b,b,a+per,b+per)
  }
 })
 // Seal the final ring with a separate cap to keep the roof normals smooth.
 const [capY,,front,back]=rows[rows.length-1],centre=pos.length/3,edge=centre-per
 pos.push(0,capY,(front+back)*.5)
 for(let j=0;j<per;j++)tri.push(centre,edge+(j+1)%per,edge+j)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(tri);g.computeVertexNormals()
 return g
}

// All rigid panels of a finish share a draw. Wheels reuse the same local hub.
function assembly(){
 const bins=new Map<T.Material,T.BufferGeometry[]>()
 function part(m:T.Material,c:number,src:T.BufferGeometry,x=0,y=0,z=0){
  const g=src.index?src.toNonIndexed():src
  g.deleteAttribute('uv');g.translate(x,y,z)
  const count=g.getAttribute('position').count,col=new T.Color(c),tint=new Float32Array(count*3)
  for(let i=0;i<count;i++)col.toArray(tint,i*3)
  g.setAttribute('color',new T.BufferAttribute(tint,3))
  if(g!==src)src.dispose()
  if(!bins.has(m))bins.set(m,[])
  bins.get(m)!.push(g)
 }
 function box(m:T.Material,c:number,x:number,y:number,z:number,w:number,h:number,d:number,r=0,rx=0,ry=0,rz=0){
  const geo=r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d)
  part(m,c,geo.rotateX(rx).rotateY(ry).rotateZ(rz),x,y,z)
 }
 function beam(m:T.Material,c:number,p:T.Vector3,q:T.Vector3,w:number,h:number){
  const mid=p.clone().lerp(q,.5)
  const g=new T.BoxGeometry(w,h,p.distanceTo(q))
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,0,1),q.clone().sub(p).normalize()))
  part(m,c,g,mid.x,mid.y,mid.z)
 }
 function finish(parent:T.Group){
  for(const [mat,parts] of bins){
   parent.add(new T.Mesh(mergeGeometries(parts),mat))
   for(const g of parts)g.dispose()
  }
  bins.clear()
 }
 return {box,beam,part,finish}
}

export function panda(high:boolean){
 const body=new T.Group(),wheels:T.Group[]=[]
 body.name='Panda Classic · 169'
 const {box,beam,part,finish}=assembly()
 const paint=new T.MeshStandardMaterial({vertexColors:true,metalness:.18,roughness:.27})
 const dark=new T.MeshStandardMaterial({vertexColors:true,roughness:.69})
 const light=new T.MeshBasicMaterial({vertexColors:true})
 const glass=new T.MeshPhongMaterial({vertexColors:true,transparent:true,opacity:.61,depthWrite:false,
  specular:0x9eb7cb,shininess:54,emissive:0x071120})
 // Soft horizon reflected in the windows and lacquer without a per-car cube map.
 for(const mat of [paint,glass]){
  const pane=mat===glass
  mat.customProgramCacheKey=()=>pane?'bari-hatch-glass':'bari-hatch-red'
  mat.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 n=normalize(normal);
    vec3 v=normalize(vViewPosition);
    float h=inverseTransformDirection(reflect(-v,n),viewMatrix).y;
    float rim=pow(1.-clamp(dot(n,v),0.,1.),3.);
    vec3 sky=mix(vec3(.047,.031,.026),vec3(.71,.55,.42),smoothstep(.085,.18,h));
    sky=mix(sky,vec3(.15,.26,.4),smoothstep(.19,.62,h));
    outgoingLight+=sky*(.058+.44*rim)*${pane?'1.26':'.56'};
    #include <opaque_fragment>
   `)
  }
 }
 // The central tub stops inboard of the wheels. Build each outside sill up to
 // its own arched outline so even the tyres seen from below have clearance.
 box(dark,rubber,0,.387,-.006,1.072,.443,3.257)
 box(paint,red,0,.409,-.102,1.557,.469,1.633,.04)
 box(paint,red,0,.41,1.54,1.484,.46,.324,.066)
 box(paint,red,0,.411,-1.663,1.426,.455,.153,.045)
 part(paint,red,shell([
  [.622,.773,1.709,-1.72,.24,.155],[.646,.789,1.711,-1.722,.237,.158],
  [.739,.7945,1.69,-1.723,.238,.16],[.802,.79,1.663,-1.715,.233,.158],
  [.839,.784,1.568,-1.711,.228,.151],[.91,.775,1.093,-1.696,.217,.151],
  [.933,.767,.947,-1.69,.2,.153],[.94,.732,.912,-1.664,.179,.147],
  [.943,.011,-.363,-.39,.007,.007]],high))
 part(paint,red,shell([
  [1.414,.665,.474,-1.535,.118,.137],[1.458,.672,.428,-1.54,.127,.144],
  [1.492,.651,.378,-1.53,.125,.138],[1.515,.591,.309,-1.467,.116,.13],
  [1.536,.392,.137,-1.353,.103,.124],[1.54,.03,-.33,-.972,.029,.029]],high))
 // Side glass, belt line, door frames, quarter lights and roof rails.
 for(const side of sides){
  const line=(y:number,z:number)=>V(side*(.763-.19*(y-.93)),y,z)
  const frame=(color:number,a:number,b:number,c:number,d:number,w:number)=>beam(color===red?paint:dark,color,line(a,b),line(c,d),.047,w)
  const panes=[[.937,.91,-1.617],[.97,.882,-1.61],[1.39,.443,-1.504],[1.446,.392,-1.49]]
  for(let j=1;j<panes.length;j++){
   const [y,a,b]=panes[j-1],[t,c,d]=panes[j]
   const pts=[line(y,a),line(y,b),line(t,c),line(t,d)]
   const geo=new T.BufferGeometry().setFromPoints(pts)
   geo.setIndex(side===1?[0,1,2,2,1,3]:[0,2,1,2,3,1]);geo.computeVertexNormals()
   part(glass,0x263542,geo)
  }
  frame(rubber,.947,-1.618,.947,.93,.039)
  frame(rubber,1.42,-1.502,1.42,.421,.034)
  frame(red,.926,.936,1.449,.428,.087)
  frame(rubber,.938,.839,1.428,.362,.039)
  frame(rubber,.934,-.128,1.446,-.142,.108)
  frame(red,.933,-.964,1.449,-1.068,.107)
  frame(rubber,.938,-1.032,1.443,-1.135,.031)
  frame(red,.92,-1.597,1.455,-1.473,.151)
  beam(paint,red,V(side*.711,.92,-1.628),V(side*.632,1.455,-1.508),.13,.089)
  beam(paint,red,V(side*.753,.923,.896),V(side*.664,1.445,.4),.065,.087)
  for(const z of [.77,-.132,-.987]){
   const bottom=z<-.8?-.859:z
   beam(dark,blood,V(side*.778,.932,z),V(side*.797,.698,z),.009,.01)
   beam(dark,blood,V(side*.797,.698,z),V(side*.782,.242,bottom),.01,.01)
  }
  box(dark,rubber,side*.786,.259,-.106,.037,.082,1.623)
  box(dark,trim,side*.79,.511,-.1,.035,.092,1.586,.012)
  for(const z of [.014,-.819]){
   box(dark,blood,side*.795,.831,z,.02,.05,.16,.01)
   box(dark,trim,side*.803,.845,z,.045,.031,.134,.009)
  }
  box(light,0xffba57,side*.795,.728,.898,.017,.041,.09)
  beam(dark,rubber,V(side*.743,.99,.743),V(side*.838,1.045,.634),.056,.058)
  box(dark,trim,side*.854,1.071,.63,.162,.109,.106,.034,0,-.15*side)
  box(paint,0xacc5cf,side*.857,1.074,.582,.126,.075,.016,.008,0,-.15*side)
  for(const z of [-1.297,.143])box(dark,rubber,side*.536,1.52,z,.078,.083,.194,.023)
  box(dark,trim,side*.536,1.552,-.574,.052,.052,1.584,.019)
  if(high)box(paint,steel,side*.564,1.558,-.566,.005,.009,1.333)
  for(const z of axles){
   const outline=[],steps=high?23:13
   for(let k=0;k<=steps;k++){
    const angle=pi*k/steps,dz=.327*Math.cos(angle),y=radius+.327*Math.sin(angle)
    outline.push(V(side*.782,y,z+dz))
    if(k>0){
     const u=outline[k-1],v=outline[k]
     const panel=new T.BufferGeometry().setFromPoints([u,v,V(side*.786,.646,u.z),V(side*.786,.646,v.z)])
     panel.setIndex(side>0?[0,1,2,2,1,3]:[0,2,1,2,3,1]);panel.computeVertexNormals()
     part(paint,red,panel)
    }
   }
   part(paint,lip,new T.TubeGeometry(new T.CatmullRomCurve3(outline),steps,.012,high?6:4,false))
   // Keep the liners behind the inner sidewall, including full steering
   // lock at the junction. The rear axle needs only its static clearance.
   part(dark,rubber,new T.CylinderGeometry(.323,.323,.078,high?26:14).rotateZ(pi/2).scale(1,.797,1),side*(z>0?.505:.552),.357,z)
  }
 }
 // Both windscreens bow out slightly. Neighbouring strips share normals.
 for(const front of sides){
  const pos:number[]=[],tri:number[]=[],n=high?12:6
  for(let k=0;k<=n;k++){
   const u=2*k/n-1,r=1-u*u
   if(front>0)pos.push(u*.743,.93,.91+.093*r,u*.665,1.44,.406+.066*r)
   else pos.push(u*.68,.914,-1.641-.049*r,u*.611,1.43,-1.514-.029*r)
   const a=2*k
   if(k)tri.push(...(front>0?[a-2,a,a-1,a-1,a,a+1]:[a-2,a-1,a,a-1,a+1,a]))
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(tri);geo.computeVertexNormals()
  part(glass,front>0?0x40525c:0x273440,geo)
 }
 box(dark,trim,0,.936,.826,1.37,.092,.326,.032,.079)
 for(const s of sides){
  beam(dark,rubber,V(s*.567,.97,.935),V(s*.037,.973,.983),.014,.016)
  box(dark,trim,s*.348,.79,-.077,.472,.572,.146,.069,-.145)
  box(dark,rubber,s*.348,1.137,-.127,.236,.195,.135,.052)
  box(dark,rubber,s*.346,1.114,-1.051,.235,.193,.147,.05)
 }
 box(dark,trim,0,.788,-1.013,1.182,.537,.189,.067)
 box(dark,trim,0,1.36,.441,.204,.062,.047,.015)
 box(dark,0x293340,.346,.945,.075,.39,.39,.246,.086)
 part(dark,0x775042,new T.SphereGeometry(1,high?13:8,high?9:6).scale(.098,.134,.112),.346,1.177,.053)
 part(dark,rubber,new T.SphereGeometry(1,high?13:8,high?9:6).scale(.103,.082,.122),.346,1.243,.032)
 if(high)part(dark,trim,new T.TorusGeometry(.144,.018,6,20).rotateX(-.65),.351,1.002,.533)
 // Black waist mouldings and the squared nose of the Classic, with two
 // separate reflector bowls and an orange outer indicator behind each lens.
 box(paint,red,0,.396,1.617,1.514,.335,.268,.095)
 box(dark,trim,0,.496,1.636,1.542,.143,.248,.055)
 box(dark,rubber,0,.347,1.742,.913,.145,.049,.022)
 box(dark,rubber,0,.684,1.709,.786,.194,.034,.016,.094)
 for(const y of [.624,.682,.739])box(paint,0x797979,0,y,1.73-(y-.66)*.106,.738,.015,.022,.005,.12)
 box(dark,trim,0,.344,-1.613,1.474,.237,.27,.078)
 box(paint,red,0,.246,-1.622,1.39,.088,.14,.037)
 box(dark,trim,0,.478,-1.673,1.543,.115,.192,.046)
 box(dark,rubber,0,.681,-1.728,.63,.17,.028,.011)
 box(dark,rubber,0,.815,-1.712,.473,.06,.052,.016)
 for(const s of sides){
  box(dark,rubber,s*.682,1.159,-1.596,.145,.577,.084,.028,.24)
  box(light,0xeb1f16,s*.68,1.188,-1.615,.119,.486,.072,.024,.24)
  box(light,0xff4630,s*.68,1.082,-1.652,.105,.112,.066,.013,.24)
  box(light,0xffbf5c,s*.68,1.265,-1.609,.105,.074,.069,.012,.24)
  box(light,0xdedacc,s*.68,.982,-1.681,.098,.067,.067,.014,.24)
  box(light,0xb31617,s*.586,.329,-1.747,.133,.05,.024,.009)
  const lamp=(c:number,x:number,y:number,z:number,w:number,h:number,d:number,r:number,m:T.Material=light)=>{
   box(m,c,x*s,y,z,w,h,d,r,-.251,.239*s)
  }
  lamp(0x302929,.566,.708,1.634,.329,.279,.133,.058,dark)
  lamp(0xc5c5b7,.57,.718,1.65,.301,.252,.124,.049,paint)
  lamp(0xffedbd,.579,.73,1.675,.269,.211,.106,.043)
  lamp(0xffae41,.702,.728,1.658,.035,.157,.096,.014)
  part(light,0xfff9df,new T.SphereGeometry(1,high?12:8,high?7:5).scale(.081,.081,.033),s*.539,.717,1.718)
  box(dark,rubber,s*.577,.341,1.74,.19,.106,.041,.018)
  box(paint,steel,s*.581,.34,1.764,.091,.069,.01)
  beam(dark,blood,V(s*.414,.809,1.668),V(s*.61,.921,.997),.011,.011)
  beam(dark,blood,V(s*.598,.601,-1.727),V(s*.594,.895,-1.704),.009,.008)
 }
 box(light,0xf43128,0,1.401,-1.554,.347,.022,.043)
 beam(dark,rubber,V(-.025,.95,-1.69),V(.415,1.007,-1.678),.021,.021)
 for(const z of [1.76,-1.749]){
  box(light,0xd9d9c9,0,z>0?.487:.679,z,.493,.104,.01)
  for(const s of sides)box(dark,0x253b76,s*.226,z>0?.487:.679,z+Math.sign(z)*.006,.032,.104,.006)
 }
 finish(body)
 // A single batched wheel with dished steel face, ventilation slots and a
 // separate bead highlight. Mirror the mesh, never the wheel's rolling axis.
 const hub=new T.Group(),n=high?36:20
 const disc=(color:number,r:number,d:number,x:number)=>{
  part(dark,color,new T.CylinderGeometry(r,r,d,n).rotateZ(pi/2),x)
 }
 disc(0x12141a,radius,.124,0)
 disc(0x26262b,.281,.146,0)
 disc(rubber,.254,.155,0)
 disc(0x979b9e,.182,.014,.079)
 disc(0xc2c4c2,.154,.014,.088)
 disc(0x68676a,.066,.023,.099)
 disc(0xb7b8b8,.043,.019,.106)
 for(let j=0;j<10;j++){
  const a=j*pi/5
  box(dark,trim,.097,.132*Math.cos(a),.132*Math.sin(a),.007,.03,.046,0,a)
  if(high&&j%2===0)box(dark,rubber,.113,.054*Math.cos(a),.054*Math.sin(a),.009,.016,.015,0,a)
 }
 if(high)part(dark,0x27272c,new T.TorusGeometry(.247,.006,5,n).rotateY(pi/2),.077)
 finish(hub)
 for(const z of axles)for(const s of sides){
  const wheel=hub.clone()
  wheel.scale.x=s;wheel.position.set(s*(z>0?.683:.6785),radius,z)
  body.add(wheel);wheels.push(wheel)
 }
 return {body,wheels,radius}
}
