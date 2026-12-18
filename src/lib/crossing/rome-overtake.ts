import * as T from 'three'
import {fleet} from './rome-fleet'

const {sin,cos,PI}=Math
const {smoothstep:step,lerp:mix}=T.MathUtils
const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
type Ring=[number,number,number,number,number]

// Each ring gives the centre and two radii in mm. Transport the transverse
// axis between sections so that it follows the curl of the knuckle.
function form(material:T.MeshStandardMaterial,draw:(loft:(color:number,rings:Ring[])=>void)=>void){
 const positions:number[]=[],colors:number[]=[],indices:number[]=[]
 const tint=new T.Color(),direction=vec(),width=vec(),depth=vec()
 const segments=12
 draw((color,rings)=>{
  width.set(1,0,0)
  for(let i=0;i<rings.length;i++){
   const [x,y,z,rx,rz]=rings[i],a=rings[Math.max(i-1,0)],b=rings[Math.min(i+1,rings.length-1)]
   direction.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
   if(Math.abs(width.dot(direction))>.97)width.set(0,0,1)
   depth.crossVectors(width,direction).normalize()
   width.crossVectors(direction,depth)
   const start=positions.length/3
   for(let j=0;j<segments;j++){
    const angle=j*PI*2/segments,u=rx*cos(angle),v=rz*sin(angle)
    positions.push(x+width.x*u+depth.x*v,y+width.y*u+depth.y*v,z+width.z*u+depth.z*v)
    tint.setHex(color).multiplyScalar(.92+.08*sin(angle))
    colors.push(tint.r,tint.g,tint.b)
    if(i>0){
     const l=start+j,r=start+(j+1)%segments
     indices.push(l-segments,l,r,r,r-segments,l-segments)
    }
   }
  }
 })
 const geo=new T.BufferGeometry()
 geo.setIndex(indices)
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.scale(.001,.001,.001)
 geo.computeVertexNormals()
 return new T.Mesh(geo,material)
}

function leftArm(){
 const skin=new T.MeshStandardMaterial({vertexColors:true,roughness:.66})
 const tan=0xc78665,light=0xdc9b78,warm=0xcf8768,nail=0xf0b799
 const sleeve=form(skin,loft=>{
  loft(0x243040,[[0,-45,0,3,3],[0,-26,0,68,64],[0,17,0,79,71],[0,66,-4,70,62],
   [1,130,-1,65,57],[2,147,0,69,55],[1,158,3,60,55],[0,168,0,63,59],[0,187,0,60,56]])
  loft(0x38485a,[[0,164,1,63,59],[0,172,0,65,61],[0,191,0,61,57],[0,193,0,55,50]])
  loft(0xd0a268,[[0,174,0,65,61],[0,178,0,64,61]])
  loft(tan,[[0,180,0,55,50],[0,215,0,51,46],[0,264,3,43,42],[0,296,4,43,40],[0,314,0,29,30],[0,324,0,1,1]])
 })
 const forearm=form(skin,loft=>{
  loft(tan,[[0,-32,0,2,2],[0,-24,0,35,26],[0,-4,0,42,38],[1,24,1,48,41],[3,61,1,49,42],
   [4,102,0,44,37],[1,152,0,36,32],[0,209,0,30,25],[0,248,0,30,23],[0,271,0,31,22],[0,291,0,29,18]])
  loft(0x22272b,[[0,231,0,31,25],[0,235,0,32,26],[0,255,0,32,25],[0,257,0,30,23]])
  loft(0xc29d65,[[0,235,0,32.2,26.3],[0,238,0,32.3,26.3]])
 })
 const palm=form(skin,loft=>{
  loft(tan,[[0,-10,0,27,17],[0,3,0,30,20],[2,19,-1,35,21],[2,41,-2,40,22],[1,64,-1,43,20],
   [0,79,0,42,18],[0,91,0,41,16],[0,100,0,31,12],[0,102,0,1,1]])
  // Little, ring and index fingers flex into the palm. The thumb wraps across them.
  for(const [x,h,r] of [[-32,83,9],[-12,91,10.6],[30,90,10.8]]){
   loft(light,[[x,h-23,5,r*.86,r*.89],[x,h-6,6,r,r],[x,h+7,2,r*1.04,r*1.13],
    [x,h+13,-9,r,r],[x,h+14,-23,r,r],[x,h+11,-32,r*.94,r],[x,h+2,-39,r*.91,r*.9],
    [x,h-14,-39,r*.88,r*.86],[x,h-23,-33,r*.81,r*.78],[x,h-28,-28,1,1]])
   loft(warm,[[x,h-26,15,.35,.3],[x,h-7,16,.91,.72],[x,h+3,14,.32,.38]])
  }
  loft(warm,[[24,18,-2,13,13],[35,34,-9,16,15],[41,48,-18,14,14],[42,60,-30,13,12],
   [36,72,-42,12,12],[21,78,-50,11,11],[8,78,-52,10,9],[1,77,-52,7,6],[-3,76,-51,.3,.3]])
  loft(nail,[[16,77,-60,3,.6],[10,77,-61,5,.8],[5,77,-60,4,.5]])
 })
 const middle=form(skin,loft=>{
  loft(light,[[0,-13,0,9,10],[0,-2,0,11.3,11.4],[0,8,-.4,11.7,12.2],[0,16,-1,11,10.4],
   [-.4,30,-1.7,10,10],[0,42,-2.5,10.7,10.3],[0,48,-2.8,9.7,9.5],[1,61,-4,9,9],
   [1,66,-4,9.1,9.2],[1,75,-4,8.5,8.8],[1,82,-4.4,7.8,7.9],[1,87,-5,5,5],[1,89,-5,.5,.5]])
  loft(nail,[[1,70,4.7,3.8,.4],[1,73,4.7,5.7,.76],[1,82,3.6,5.2,.77],[1,85,2.4,3.8,.61]])
  for(const y of [41,44,65])loft(warm,[[-6,y,5,.24,.3],[0,y+.6,y<60?8:5.2,.45,.39],[6,y,5,.24,.3]])
 })
 const group=new T.Group()
 group.name='OvertakeArm'
 middle.name='MiddleFinger'
 palm.add(middle)
 middle.position.set(.009,.092,.002)
 group.add(sleeve,forearm,palm)
 const shoulder=vec(-.497,1.012,.108),elbow=vec(),wrist=vec(),axis=vec(),up=vec(0,1,0)
 function bone(mesh:T.Mesh,from:T.Vector3,to:T.Vector3,length:number){
  mesh.position.copy(from)
  axis.subVectors(to,from)
  mesh.scale.y=axis.length()/length
  mesh.quaternion.setFromUnitVectors(up,axis.normalize())
 }
 return {group,pose(t:number,pass:number,reduced:boolean){
  const reach=step(t,-.69,-.23)*(1-step(t,.32,.73))
  const lift=step(t,-.38,-.046)*(1-step(t,.21,.53))
  const extend=step(t,-.265,-.07)*(1-step(t,.19,.382))
  const kick=reduced?0:sin(PI*step(t,-.106,.108))*.086
  const side=pass===1?-.038:pass===2?.016:0
  elbow.set(-.65-.172*reach*reach,.772+.209*step(reach,0,.49),.026-.049*reach)
  // The hand clears the sill horizontally before the elbow lifts it.
  const phi=mix(-.11,1.128+side,lift)+kick
  const yaw=mix(-2.01,-.35,reach)+side
  wrist.set(-cos(phi)*cos(yaw),sin(phi),cos(phi)*sin(yaw)).multiplyScalar(.283).add(elbow)
  bone(sleeve,shoulder,elbow,.294)
  bone(forearm,elbow,wrist,.283)
  palm.position.copy(wrist)
  palm.rotation.set(mix(-.98,-.157,lift)+side,-.52+side*2,mix(.976,.167,lift)+kick,'YXZ')
  middle.rotation.x=-1.52*(1-extend)
 }}
}

// This driving shot is filmed from outside. The torso and helmet leave with
// the shot so the first-person camera never enters the helmet shell.
function occupant(){
 const fabric=new T.MeshStandardMaterial({vertexColors:true,roughness:.71})
 const shell=new T.MeshStandardMaterial({vertexColors:true,roughness:.24,metalness:.18})
 const suit=0x243040
 const torso=form(fabric,loft=>{
  loft(suit,[[-345,639,25,141,111],[-345,766,29,157,98],[-345,921,41,187,115],
   [-345,987,46,211,113],[-345,1037,46,187,90],[-345,1064,45,103,67]])
  loft(0x151a25,[[-345,1022,45,85,60],[-345,1069,45,78,62],[-345,1101,45,66,55]])
  loft(suit,[[-217,1009,49,33,45],[-163,998,34,71,68],[-131,954,10,63,67],
   [-124,891,-22,59,61],[-128,868,-52,55,57]])
  loft(0xc78665,[[-122,888,-42,49,52],[-119,808,-74,44,43],[-123,783,-118,46,45],
   [-143,808,-203,39,41],[-169,842,-271,27,25],[-174,863,-298,28,21],
   [-187,896,-321,22,22],[-193,921,-323,15,12],[-196,923,-322,2,2]])
 })
 const helmet=form(shell,loft=>{
  loft(0x152338,[[0,-118,-16,75,92],[0,-108,-15,105,118],[0,-53,-9,121,132],
   [0,20,0,127,137],[0,71,7,111,118],[0,100,10,92,91],[0,120,10,54,57],[0,129,10,1,1]])
  loft(0x89b6ce,[[0,62,6,117,124],[0,70,7,114,121]])
  loft(0x101924,[[0,-51,-50,89,87],[0,-41,-50,112,101],[0,20,-42,119,108],
   [0,40,-31,112,106],[0,44,-27,101,93]])
  loft(0xc49b69,[[0,-107,-15,108,119],[0,-101,-15,109,121]])
 })
 helmet.position.set(-.345,1.169,.049)
 torso.add(helmet)
 torso.name='OvertakeDriver'
 return {torso,helmet}
}

// One draw for the moving ribbons. Their centre lines follow the carriageway
// and the illuminated windows, with an independent soft edge in view space.
function slipstream(){
 const positions:number[]=[],uv:number[]=[],colors:number[]=[],attributes:number[]=[],indices:number[]=[]
 let seed=937
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<246;i++){
  const side=i%2?1:-1,level=random()
  const x=side*(level<.2?random()*10:1.55+random()*11)
  const y=level<.2?4.8+random()*8:level<.53?.13+random()*.86:1.08+random()*6.6
  const phase=random(),length=3+random()*15,width=.028+random()**3*.25,rate=.82+random()*.37
  const tint=new T.Color(random()>.42?0x8bcfff:random()>.5?0xffb871:0xf1eaff)
  tint.multiplyScalar(.52+random()*.7)
  const base=positions.length/3
  for(const [u,v] of [[0,-1],[0,1],[1,-1],[1,1]]){
   positions.push(x,y,0)
   uv.push(u,v)
   colors.push(tint.r,tint.g,tint.b)
   attributes.push(phase,length,width,rate)
  }
  indices.push(base,base+1,base+2,base+1,base+3,base+2)
 }
 const geo=new T.BufferGeometry()
 geo.setIndex(indices)
 for(const [name,array,size] of [['position',positions,3],['uv',uv,2],['tint',colors,3],['ribbon',attributes,4]] as const){
  geo.setAttribute(name,new T.Float32BufferAttribute(array,size))
 }
 const uniforms={travel:{value:0},gain:{value:0}}
 const shader=new T.ShaderMaterial({
  uniforms,depthWrite:false,transparent:true,side:T.DoubleSide,blending:T.AdditiveBlending,
  vertexShader:`
   attribute vec4 ribbon;
   attribute vec3 tint;
   uniform float travel;
   varying vec2 strip;
   varying vec3 hue;
   void main(){
    float phase=fract(ribbon.x+travel*ribbon.w);
    vec3 p=position;
    p.z=-72.+phase*98.-ribbon.y*uv.x;
    vec4 projected=modelViewMatrix*vec4(p,1.);
    vec3 axis=mat3(modelViewMatrix)*vec3(0.,0.,1.);
    vec3 across=cross(projected.xyz,axis);
    projected.xyz+=across/max(length(across),.001)*ribbon.z*uv.y;
    gl_Position=projectionMatrix*projected;
    hue=tint*smoothstep(0.,.20,phase)*(1.-smoothstep(.85,1.,phase));
    strip=uv;
   }`,
  fragmentShader:`
   uniform float gain;
   varying vec2 strip;
   varying vec3 hue;
   void main(){
    float d=abs(strip.y);
    float edges=pow(max(1.-d,0.),3.)*.45+exp(-90.*d*d);
    float fade=smoothstep(.0,.09,strip.x)*pow(max(1.-strip.x,0.),.69);
    gl_FragColor=vec4(hue,gain*edges*fade);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 shader.forceSinglePass=true
 const mesh=new T.Mesh(geo,shader)
 mesh.frustumCulled=false
 mesh.name='OvertakeLight'
 return {mesh,uniforms}
}

export function overtake(root:T.Group){
 const {torso,helmet}=occupant()
 const threePasses=fleet.includes('diablo')
 const arm=leftArm(),light=slipstream(),window=root.getObjectByName('DriverGlass')
 const closed=window?.position.clone()
 root.add(arm.group,light.mesh,torso)
 arm.group.visible=light.mesh.visible=torso.visible=false
 return {tick(seconds:number,reduced:boolean){
  const pass=seconds<2.4?0:seconds<4.2?1:2
  const t=pass===2&&!threePasses?1:seconds-(1.5+pass*1.8)
  const close=threePasses?5.86:4.06
  const open=step(seconds,.18,.76)*(1-step(seconds,close,close+.56))
  if(window&&closed){
   window.position.copy(closed)
   window.position.y-=open*.487
   window.position.x+=open*.067
   window.visible=open<.99
  }
  torso.visible=arm.group.visible=seconds>=0&&seconds<7
  helmet.rotation.y=reduced?0:.35*step(t,-.5,-.05)*(1-step(t,.17,.51))
  if(arm.group.visible)arm.pose(t,pass,reduced)
  light.mesh.visible=!reduced&&seconds>6&&seconds<7
  if(light.mesh.visible){
   const f=seconds-6
   light.uniforms.travel.value=.92*f+.67*f*f
   light.uniforms.gain.value=step(f,0,.26)*(1-step(f,.74,1))*.92
  }
 }}
}
