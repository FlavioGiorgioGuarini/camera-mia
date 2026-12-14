import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Workbench coordinates, in metres. The last bend clears the upper edge
// of the portrait lightbox. The supply is tucked behind the shelf.
export const plasterZ=-.399
export const wirePickLayer=28
const clamps=[
 [-.722,.067],[-.743,.149],[-.144,.195],[.395,.268],
 [.829,.444],[.751,.804],[.767,1.426],[.284,1.754]
]
export function strand(){
 const pins=clamps.map(([x,y])=>new T.Vector3(x,y,plasterZ+.008))
 const stations:T.Vector3[]=[]
 const lamps:{point:T.Vector3,tangent:T.Vector3}[]=[]
 for(let i=1;i<pins.length;i++){
  const a=pins[i-1],b=pins[i],length=a.distanceTo(b)
  // Sag between clips, never across them. The cable also lifts a little
  // from the plaster, with the largest gap halfway along a span.
  const at=(u:number)=>{
   const p=a.clone().lerp(b,u)
   const slack=4*u*(1-u)
   p.y-=Math.abs(b.x-a.x)*.04*slack
   p.z+=Math.min(.011,length*.023)*slack
   return p
  }
  const steps=Math.ceil(length/.018)
  for(let j=0;j<steps;j++)stations.push(j?at(j/steps):a)
  if(i===1)continue
  const count=Math.round(length/.047)
  for(let j=0;j<count;j++){
   const u=(j+.5)/count
   lamps.push({point:at(u),tangent:at(u+.003).sub(at(u-.003)).normalize()})
  }
 }
 stations.push(pins.at(-1)!)
 return {pins,stations,lamps}
}

// One transparent draw for every lens bloom and every pool of light.
// Each pool is fixed to the plaster. Only the smaller halo faces the eye.
function spill(lamps:ReturnType<typeof strand>['lamps']){
 const vertices:number[]=[],corners:number[]=[],index:number[]=[]
 for(const [i,{point:p}] of lamps.entries())for(const wall of [0,1]){
  const n=vertices.length/3
  for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   vertices.push(p.x,p.y,wall?plasterZ+.0008:p.z+.009)
   corners.push(x,y,wall,i/(lamps.length-1))
  }
  index.push(n,n+1,n+2,n,n+2,n+3)
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geometry.setAttribute('corner',new T.Float32BufferAttribute(corners,4))
 geometry.setIndex(index);geometry.computeBoundingSphere();geometry.boundingSphere!.radius+=.075
 const power={value:0},cursor={value:2}
 const m=new T.ShaderMaterial({
  uniforms:{power,cursor},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  vertexShader:`
   attribute vec4 corner;
   varying vec4 p;
   void main(){
    p=corner;
    vec4 center=modelViewMatrix*vec4(position,1.);
    if(corner.z>.5)center+=modelViewMatrix*vec4(corner.xy*.071,0.,0.);
    else center.xy+=corner.xy*max(.016,-center.z*.008);
    gl_Position=projectionMatrix*center;
   }`,
  fragmentShader:`
   uniform float power,cursor;
   varying vec4 p;
   void main(){
    float d=dot(p.xy,p.xy);
    float h=abs(cursor-p.w);
    float pulse=1.-smoothstep(.0,.115,h);
    float soft=exp(-6.*d);
    vec3 halo=vec3(.016,.11,.73)*soft+vec3(.17,.61,1.)*exp(-48.*d);
    vec3 wall=vec3(.018,.12,.66)*(.19*soft+.65*exp(-54.*d));
    gl_FragColor=vec4(mix(halo,wall,p.z)*(1.+pulse*1.6),power*(1.-smoothstep(.62,1.,d)));
    #include <colorspace_fragment>
   }`
 })
 m.userData.spill=true
 const mesh=new T.Mesh(geometry,m)
 mesh.name='Fairy light spill'
 mesh.raycast=()=>{}
 return {mesh,power,cursor}
}
export function fairyLights(parent:T.Group,lite:boolean,reduced:boolean){
 const {pins,stations,lamps}=strand()
 const wire=new T.Group()
 wire.name='Studio string lights';wire.userData.id='garland';parent.add(wire)
 const access=new T.Object3D()
 access.name='Dimmer anchor';access.position.copy(lamps[45].point);access.position.z+=.009
 wire.add(access)
 const silver=new T.MeshStandardMaterial({color:0x878b90,metalness:.56,roughness:.36})
 const glass=new T.MeshStandardMaterial({color:0x87a5ae,metalness:.18,roughness:.17,emissive:0x4caeff})
 const jacket=new T.MeshStandardMaterial({color:0x434956,roughness:.53})
 const axis=new T.Vector3(0,1,0),front=new T.Vector3(0,0,1)
 const make=(name:string,parts:T.BufferGeometry[],material:T.Material)=>{
  const geometry=mergeGeometries(parts)
  parts.forEach(g=>g.dispose())
  const item=new T.Mesh(geometry,material)
  item.name=name;wire.add(item)
 }
 const barrel=(p:T.Vector3,along:T.Vector3,r:number,l:number)=>
  new T.CylinderGeometry(r,r,l,lite?6:10).applyQuaternion(new T.Quaternion().setFromUnitVectors(axis,along)).translate(p.x,p.y,p.z)
 const casing:T.BufferGeometry[]=[],mount:T.BufferGeometry[]=[],beads:T.BufferGeometry[]=[]
 // The adjacent leads pass together through the clip and each socket.
 for(const side of [-1,1])for(let i=1;i<pins.length;i++){
  const first=stations.indexOf(pins[i-1])
  const last=stations.indexOf(pins[i])
  const points=stations.slice(first,last+1).map(p=>p.clone().addScaledVector(front,.00081*side))
  casing.push(new T.TubeGeometry(new T.CatmullRomCurve3(points),points.length,.0008,lite?4:6,false))
 }
 for(const p of pins){
  mount.push(barrel(p.clone().addScaledVector(front,-.0048),front,.0055,.0063))
  mount.push(barrel(p.clone().addScaledVector(front,.0029),front,.0043,.0026))
  casing.push(barrel(p,front,.0027,.004))
 }
 const socket=pins[0]
 casing.push(new T.BoxGeometry(.034,.043,.013).translate(socket.x,socket.y-.021,plasterZ+.0066))
 mount.push(barrel(socket.clone().addScaledVector(axis,-.022).addScaledVector(front,.006),front,.005,.003))
 for(const {point:p,tangent:t} of lamps){
  casing.push(barrel(p,t,.00225,.011))
  mount.push(barrel(p.clone().addScaledVector(front,.00225),front,.0039,.0038))
  beads.push(new T.SphereGeometry(.00325,lite?6:10,lite?4:6,0,Math.PI*2,0,Math.PI*.5)
   .rotateX(Math.PI*.5).scale(1,1,1.26).translate(p.x,p.y,p.z+.0041))
 }
 make('Twin lead and sockets',casing,jacket)
 make('Mounting clips and reflectors',mount,silver)
 make('LED lenses',beads,glass)
 const {mesh,power,cursor}=spill(lamps)
 wire.add(mesh)
 // A narrow pick-only tube follows the wire even with the dimmer at zero.
 const touch=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(stations),stations.length,.016,5,false),
  new T.MeshBasicMaterial({transparent:true,colorWrite:false,depthWrite:false}))
 touch.name='String touch area';touch.layers.set(wirePickLayer)
 wire.add(touch)
 let last=0
 return {wire,update(dt:number,amount:number,preview:boolean){
  if(!reduced&&(preview||(last<.015&&amount>=.015)))cursor.value=-.12
  else cursor.value=Math.min(2,cursor.value+dt*1.05)
  power.value=amount
  mesh.visible=amount>.001
  glass.emissiveIntensity=amount*6.4
  last=amount
 }}
}
