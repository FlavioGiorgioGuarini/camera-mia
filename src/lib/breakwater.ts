import * as T from 'three'

// A fictional breakwater in metres, relative to the centre of the glazing.
// Daylight and blue-hour irradiance share one set of triangles. In particular
// none of the LEDs or other lights in the bedroom can illuminate the harbour.
type Point=[number,number,number]
const {sin,cos,PI,max,min}=Math
export function breakwater(parent:T.Group,lite:boolean){
 const night={value:0},flash={value:0}
 const material=new T.ShaderMaterial({
  uniforms:{night,flash},
  vertexShader:`
   attribute vec3 day, dusk;
   attribute float lens;
   uniform float night, flash;
   varying vec3 radiance;
   void main(){
    radiance=mix(day,dusk,night)+lens*flash*vec3(3.4,2.4,1.3);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec3 radiance;
   void main(){
    gl_FragColor=vec4(radiance,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 let seed=5059
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const boxG=new T.BoxGeometry(),stoneG=new T.DodecahedronGeometry(1,0)
 const axis=new T.Vector3(0,1,0)
 const tower=lite?16:32
 const position:number[]=[],normal:number[]=[],day:number[]=[],dusk:number[]=[],lens:number[]=[],indices:number[]=[]
 const transform=new T.Matrix4(),rotation=new T.Matrix3(),point=new T.Vector3(),n=new T.Vector3()
 const tint=new T.Color()
 // Bake a low-angle copper rim, cool sky fill, salt haze and contact darkening.
 // Lamp 1 is a window or quay light. Lamp 2 is the turning Fresnel optic.
 function bake(geo:T.BufferGeometry,col:number,at:Point,size:Point=[1,1,1],q=new T.Quaternion(),lamp=0){
  const count=position.length/3,attr=geo.attributes
  tint.setHex(col)
  transform.compose(point.set(...at),q,n.set(...size))
  rotation.getNormalMatrix(transform)
  for(let i=0;i<attr.position.count;i++){
   point.fromBufferAttribute(attr.position,i).applyMatrix4(transform)
   n.fromBufferAttribute(attr.normal,i).applyMatrix3(rotation).normalize()
   position.push(point.x,point.y,point.z);normal.push(n.x,n.y,n.z)
   const sun=max(0,.239*n.x+.11*n.y-.965*n.z)
   const rim=Math.pow(max(0,n.x*.94+n.y*.25),3)
   const fill=(.45+.19*n.y+.09*n.x)*min(1,max(.27,(point.y+4.5)*.8))
   const warm=sun*2.7+rim*.93
   const mist=.018+.024*min(1,Math.abs(point.x+10)/34)
   day.push(tint.r*(fill+warm)+mist,tint.g*(fill*.94+warm*.59)+mist*.88,tint.b*(fill*1.04+warm*.24)+mist*.85)
   const env=.08*fill+.033*rim
   if(lamp)dusk.push(tint.r*2.5,tint.g*1.8,tint.b*1.1)
   else dusk.push(.002+tint.r*env*.45,.004+tint.g*env*.88,.013+tint.b*env*2.3)
   lens.push(lamp===2?1:0)
  }
  for(let i=0;i<(geo.index?.count??attr.position.count);i++)indices.push(count+(geo.index?geo.index.getX(i):i))
 }
 function batch(name:string){
  const g=new T.BufferGeometry()
  for(const [key,values] of Object.entries({position,normal,day,dusk,lens})){
   g.setAttribute(key,new T.Float32BufferAttribute(values,key==='lens'?1:3))
   values.length=0
  }
  g.setIndex(indices);indices.length=0
  const mesh=new T.Mesh(g,material);mesh.name=name;parent.add(mesh)
  return mesh
 }
 function box(col:number,at:Point,size:Point,rx=0,lamp=0){
  bake(boxG,col,at,size,new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),rx),lamp)
 }
 function cylinder(col:number,at:Point,r:number,h:number,top=r,sides=8,lamp=0){
  const g=new T.CylinderGeometry(top,r,h,sides)
  bake(g,col,at,[1,1,1],undefined,lamp);g.dispose()
 }
 function beam(col:number,a:Point,b:Point,width:number){
  const start=new T.Vector3(...a),d=new T.Vector3(...b).sub(start)
  const length=d.length()
  bake(boxG,col,start.addScaledVector(d,.5).toArray(),[width,length,width],new T.Quaternion().setFromUnitVectors(axis,d.normalize()))
 }
 const iron=0x323336,bronze=0x705038,cream=0xffebce,red=0xa4472d,green=0x2d594f,amber=0xffae50
 // Quay, water-stained ashlar, two stretches of rubble and berthing fittings.
 box(0x756861,[-36,-4.06,-37],[58,1.8,5.8])
 box(0xc9ae8f,[-36,-3.18,-37],[58,.16,6.03])
 box(0x625e55,[-36,-4.35,-34.06],[58,.32,.13])
 for(let i=0;i<44;i++){
  const x=-7.6-i*1.27
  box(rand()<.4?0xac9881:0x9a8672,[x,-3.52,-34.075],[1.246,.51,.085])
  if(i%3===0){
   cylinder(iron,[x,-2.97,-34.36],.122,.26)
   cylinder(iron,[x,-2.827,-34.36],.164,.097)
   box(iron,[x,-3.94,-33.95],[.22,1.26,.19])
  }
 }
 for(let i=0;i<(lite?40:76);i++){
  const coast=rand(),x=coast<.46?-8.8+rand()*4.6:-27-rand()*32
  const z=coast<.46?-39+rand()*5.4:-32.75+rand()*2.2
  const r=.4+rand()*.63
  bake(stoneG,[0x514b49,0x897563,0xb7a58d,0x746d68][i%4],[x,-4.32+rand()*.32,z],[r,.79*r,r*.83],
   new T.Quaternion().setFromEuler(new T.Euler(rand()*3,rand()*3,rand()*3)))
 }
 for(const x of [-9,-25]){
  for(const dx of [-.25,.25])beam(iron,[x+dx,-4.63,-33.84],[x+dx,-2.64,-33.84],.062)
  for(let i=0;i<6;i++)box(iron,[x,-4.38+.29*i,-33.84],[.49,.044,.062])
 }
 // Keeper's cottage. Red glazed ridges, wooden shutters and a zinc flue.
 const house=-16.28
 box(0xf4d4ab,[house,-1.62,-37.49],[7.94,2.96,4.2])
 box(0xb19478,[house,-2.91,-37.49],[8.02,.37,4.29])
 for(const side of [-1,1]){
  box(red,[house,.21,-37.49+side*1.15],[8.43,.2,2.52],side*.338)
 }
 beam(bronze,[-20.54,.72,-37.49],[-12.02,.72,-37.49],.16)
 if(!lite)for(let i=0;i<46;i++){
  const x=-20.42+i*.18
  beam(i%2?0xce683f:0xc15231,[x,.724,-37.48],[x,-.08,-35.17],.076)
 }
 box(0xdac6af,[-18.72,.68,-37.13],[.59,1.24,.53])
 box(0x614741,[-18.72,1.33,-37.13],[.75,.15,.68])
 for(let i=0;i<5;i++){
  const x=house+(i-2)*1.57
  if(i===2){
   box(green,[x,-2.01,-35.354],[1,2.17,.155])
   box(cream,[x,-.851,-35.31],[1.18,.137,.27])
   continue
  }
  box(iron,[x,-1.52,-35.37],[.79,1.38,.112])
  if(i!==3)box(0xffbf6a,[x,-1.52,-35.3],[.681,1.23,.045],0,1)
  box(iron,[x,-1.52,-35.26],[.063,1.29,.061])
  box(iron,[x,-1.47,-35.25],[.72,.058,.056])
  box(cream,[x,-2.23,-35.27],[.97,.112,.29])
  for(const dx of [-.53,.53])box(green,[x+dx,-1.52,-35.3],[.262,1.31,.158])
 }
 for(const x of [-23,-33,-43,-55]){
  cylinder(iron,[x,-1.31,-34.59],.068,3.55)
  box(iron,[x,.42,-34.59],[.26,.1,.26])
  cylinder(amber,[x,.261,-34.59],.12,.21,.139,8,1)
 }
 // Tapered ashlar tower with a corbelled gallery and an enclosed lantern.
 function ring(y:number,r:number,h:number,col:number,top=r,lamp=0){
  cylinder(col,[-10,y,-37],r,h,top,tower,lamp)
 }
 ring(-2.76,1.26,.68,0x9e8c79,1.147)
 ring(-2.362,1.19,.13,cream)
 ring(.12,1.112,4.9,cream,.759)
 ring(2.57,.79,.162,0xe2cbae,.912)
 ring(2.733,.92,.19,0xa58b77,1.19)
 ring(2.883,1.24,.134,0x594a40)
 ring(2.984,1.242,.073,cream)
 for(let i=0;i<3;i++){
  const y=-1.52+1.516*i,z=-36.005-i*.106
  box(iron,[-10,y,z],[.278,.594,.165])
  box(0xe4c49d,[-10,y-.34,z+.069],[.4,.091,.119])
 }
 for(let i=0;i<14;i++){
  const a=i/14*2*PI,b=(i+1)/14*2*PI
  const at=(r:number,y:number,a:number):Point=>[-10+cos(a)*r,y,-37+sin(a)*r]
  beam(iron,at(1.151,3,a),at(1.151,3.66,a),.044)
  for(const y of [3.27,3.656])beam(iron,at(1.151,y,a),at(1.151,y,b),.046)
  if(i%2===0)beam(iron,at(.63,3.49,a),at(.63,4.4,a),.068)
 }
 ring(3.268,.712,.51,red)
 ring(3.55,.725,.099,iron)
 ring(3.982,.588,.798,0x464f54)
 ring(4.022,.605,.485,0xffcf7f,.605,2)
 ring(4.396,.775,.109,iron)
 ring(4.563,.774,.253,0x824934,.612)
 ring(4.823,.615,.279,bronze,.203)
 ring(4.993,.207,.099,iron)
 ring(5.247,.028,.508,iron)
 // Catenary mooring lines from each stem to a capstan, dipping close
 // to the water before they turn back up toward the quay.
 function mooring(x:number,z:number,cleat:number){
  function rope(t:number):Point{
   return [x+t*(cleat-x),-3.817+.92*t-1.6*t*(1-t),z+t*(-34.32-z)]
  }
  for(let i=0;i<5;i++)beam(0x736253,rope(i/5),rope((i+1)/5),.035)
 }
 mooring(-18.91,-30.83,-19.03)
 mooring(-13.36,-32.28,-15.22)
 mooring(-4.335,-30.203,-7.6)
 batch('Sea wall and lantern')

 // Three planked hulls share the same tide, with different roll periods.
 function boat(x:number,z:number,length:number,hull:number,sail:boolean){
  const half=.5*length
  const shape=[[-1,.14,.67],[-.72,.31,.51],[-.33,.364,.416],[.31,.353,.437],[.74,.23,.536],[1,.013,.78]]
  const vertices:number[]=[]
  for(let i=1;i<shape.length;i++)for(const side of [-1,1]){
   const [u,w,y]=shape[i-1],[v,t,h]=shape[i]
   const a:Point=[u*half,y,w*half*side],b:Point=[v*half,h,t*half*side]
   const c:Point=[u*half*.847,-.32,w*half*side*.56],d:Point=[v*half*.847,-.32,t*half*side*.56]
   if(side>0)vertices.push(...a,...c,...b,...c,...d,...b)
   else vertices.push(...a,...b,...c,...c,...b,...d)
   // Close each gunwale at the deck instead of leaving a gap at the bow.
   const middle:Point=[u*half,y,0],next:Point=[v*half,h,0]
   if(side>0)vertices.push(...middle,...a,...b,...middle,...b,...next)
   else vertices.push(...middle,...b,...a,...middle,...next,...b)
   beam(cream,a,b,.083)
   beam(iron,[(a[0]+c[0])*.5,.087,(a[2]+c[2])*.5],[(b[0]+d[0])*.5,.087,(b[2]+d[2])*.5],.071)
  }
  const planks=new T.BufferGeometry()
  planks.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  planks.computeVertexNormals()
  bake(planks,hull,[0,0,0]);planks.dispose()
  for(let i=-1;i<=1;i++){
   const x=i*.41*half
   beam(cream,[x,.61,half*.25],[x,.29,half*.339],.028)
   cylinder(cream,[x,.27,half*.333],.077,.29)
  }
  box(hull,[-half*.925,.224,0],[.056,.69,half*.314])
  box(cream,[-.14,.587,0],[length*.38,.387,half*.484])
  box(0x26373d,[-.21,.835,0],[length*.24,.168,half*.473])
  box(cream,[-.23,.991,0],[length*.32,.139,half*.51])
  const h=sail?length*1.07:2.05
  beam(bronze,[.16,.41,0],[.16,h,0],.073)
  beam(iron,[-half*.68,.55,0],[.16,h-.31,0],.026)
  beam(iron,[half*.84,.663,0],[.16,h-.31,0],.026)
  beam(cream,[-half*.56,1.3,0],[.16,1.3,0],.15)
  box(amber,[.16,h+.045,0],[.1,.116,.12],0,1)
  const mesh=batch('Moored fishing boat')
  mesh.position.set(x,-4.5,z)
  return mesh
 }
 const boats=[boat(-21.7,-30.58,5.92,0x296477,true),boat(-15.33,-32.1,4.14,0xc75035,false),boat(-6.19,-30.6,4.09,0x486778,true)]
 boxG.dispose();stoneG.dispose()

 // A seed-sized warm flare on the seaward side of the glass.
 const halo=new T.Mesh(new T.PlaneGeometry(3.2,3.2),new T.ShaderMaterial({
  uniforms:{night,flash},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  vertexShader:`varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
   varying vec2 v;
   uniform float flash,night;
   void main(){
    float d=length(v);
    float falloff=exp(-d*11.)*(1.-smoothstep(.34,.5,d));
    gl_FragColor=vec4(1.,.51,.196,falloff*(.03+.51*night+.86*flash));
    #include <colorspace_fragment>
   }`
 }))
 halo.layers.set(1)
 halo.position.set(-9.78,4.02,-36.309)
 parent.add(halo)
 return (time:number,dark:number)=>{
  night.value=dark
  flash.value=Math.pow(max(0,cos(time*.93-.42)),12)
  for(let i=0;i<boats.length;i++){
   const h=time*(1.16+i*.18)+2.23*i
   const boat=boats[i]
   boat.position.y=-4.5+.039*sin(h)+.016*cos(h*1.77)
   boat.rotation.set(.036*cos(h*.83),i===2?-.21:.09,.018*sin(h*.91))
  }
 }
}
