import * as T from 'three'
import {seats,seatX} from './theatre-map.ts'
import {budgetMs,duration} from './theatre-state.ts'

const {sin,cos,min,max,sqrt}=Math
const {smoothstep}=T.MathUtils
// Two readers in the last pair reach the threshold before the clock breaks.
// Photons, programmes, actors and sound all use this same score time.
export const firstLost=10
export const aisleX=seatX(0)-1.085
const riseAt=(i:number)=>1+(5-Math.floor(i/2))*.27+(i%2?0:.12)
const speed=(i:number)=>i===11?2.67:2.27+.024*cos(i)
function arrival(i:number){
 return riseAt(i)+1.131+(8.83+.274-seats[Math.floor(i/2)].z)/speed(i)
}
export const contacts=[arrival(10),arrival(11)] as const
// The audience rig stops drawing each owner at the back of the iris.
// The folded programme comes back out at that same instant.
export const exitDepth=9.15
export const releases=contacts.map((t,lane)=>t+(exitDepth-8.83)/speed(firstLost+lane))
export const fallTimes=[1.54,1.72] as const
export const rewindStart=7.36
export const reverseShot=8.12
export const rewindEnd=11.86
export const thresholdPull=(t:number)=>smoothstep(t,2.4,4.87)*(1-smoothstep(t,12,14.2))
export function aisleTime(i:number,age:number){
 if(i<firstLost&&age>6.1){
  // Ease the ten remaining patrons to a halt, then play their stride
  // backwards. The leading survivor stops more than a metre short.
  const brake=min(1,(age-6.1)/.9)
  age=(6.1+.9*brake*(1-.5*brake))*(1-smoothstep(age,rewindStart,rewindEnd))
 }
 return age-riseAt(i)
}
export const distanceRun=(i:number,t:number)=>max(0,t-1.131)*speed(i)

// The search has no persisted shot age. Its remaining time survives both
// a reload and the last interaction arriving between two rendered frames.
const approach=duration.incident!*.001
const searchStart=approach+duration.montage!*.001
export function gateClock(phase:string,t:number,remaining:number){
 if(phase==='incident')return t
 if(phase==='montage')return approach+t
 const elapsed=searchStart+(budgetMs-remaining)*.001
 if(phase==='search')return elapsed
 return phase==='resolve'||phase==='lost'?elapsed+t:0
}

// The pool of light and the opening share one envelope, even on a seek.
export function aperture(phase:string,t:number){
 if(phase==='incident')return smoothstep(t,0,.948)
 if(phase==='resolve')return 1-smoothstep(t,.2,3.8)
 return phase==='montage'||phase==='search'||phase==='lost'?1:0
}

// Suspended flecks of gilt, drawn in one pass on the auditorium side.
// The curve is evaluated at score time, including on the first frame of a seek.
function gilt(scene:T.Scene,iris:T.Mesh,high:boolean,age:T.IUniform<number>){
 const geo=new T.InstancedBufferGeometry()
 geo.setIndex([0,1,2,2,1,3])
 geo.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3))
 const count=geo.instanceCount=high?128:56
 const seeds=new Float32Array(count*4)
 for(let i=0;i<count;i++){
  seeds.set([i*.324718%1,i*2.39996%(Math.PI*2),i*.414214%1,i*.754878%1],4*i)
 }
 geo.setAttribute('seed',new T.InstancedBufferAttribute(seeds,4))
 geo.boundingSphere=new T.Sphere(new T.Vector3(0,0,-1),3.2)
 const pull=new T.Vector2()
 const material=new T.ShaderMaterial({
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  uniforms:{age,opening:{value:0},pull:{value:pull}},
  vertexShader:`
   attribute vec4 seed;
   uniform float age,opening;
   uniform vec2 pull;
   varying vec2 offset;
   varying vec4 glint;
   void main(){
    float u=fract(seed.x+age*(.28+.19*seed.z));
    float side=cos(seed.y+u*1.7);
    float tug=mix(pull.x,pull.y,smoothstep(-.48,.48,side));
    float t=u+.75*tug*u*(1.-u);
    float angle=seed.y+t*(1.55+seed.w*1.6)+t*t*.88;
    float radius=1.-t*(.33+.67*t);
    vec2 axis=vec2(1.,1.24)*(.94+seed.z*.81);
    vec2 dir=vec2(cos(angle),sin(angle));
    vec3 point=vec3(axis*dir*(.17+radius),-.04-(.61+seed.w*1.55)*radius);
    vec3 tangent=vec3(axis*((-.33-1.34*t)*dir+
     (.17+radius)*(1.55+seed.w*1.6+1.76*t)*vec2(-dir.y,dir.x)),
     (.61+seed.w*1.55)*(.33+1.34*t));
    vec4 eye=modelViewMatrix*vec4(point,1.);
    vec3 trail=mat3(modelViewMatrix)*tangent;
    vec2 along=trail.xy*max(.1,-eye.z)+eye.xy*trail.z;
    along*=inversesqrt(max(dot(along,along),.000001));
    float size=.009+.012*seed.w;
    float speed=(.04+.065*t*t+.115*tug)*length(trail.xy)*.24;
    eye.xy+=along*(size+speed)*position.x+vec2(-along.y,along.x)*size*position.y;
    offset=position.xy;
    float fade=smoothstep(.0,.2,u)*(1.-smoothstep(.85,1.,u));
    fade*=smoothstep(.04,.36,point.y+modelMatrix[3].y)*smoothstep(.35,1.3,-eye.z);
    fade*=smoothstep(.0,.32,modelMatrix[3].z-cameraPosition.z)*opening;
    vec3 tint=mix(vec3(.18,.84,1.),vec3(1.,.61,.21),smoothstep(.32,.68,seed.w));
    glint=vec4(tint,fade*(.53+.31*seed.z+.16*sin(angle*4.)+.24*tug));
    gl_Position=projectionMatrix*eye;
   }`,
  fragmentShader:`
   varying vec2 offset;
   varying vec4 glint;
   void main(){
    float halo=max(0.,1.-dot(offset,offset));
    vec2 tip=offset-vec2(.31,0.);
    float core=max(0.,1.-dot(tip,tip)*3.);
    gl_FragColor=vec4(glint.rgb+core*.48,(.32*halo*halo+.82*core*core)*glint.a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 const flecks=new T.Mesh(geo,material)
 flecks.name='IX · Foglia d’oro'
 flecks.position.copy(iris.position)
 flecks.renderOrder=iris.renderOrder+1
 flecks.visible=false
 scene.add(flecks)
 const pulse=(time:number)=>1-smoothstep(Math.abs(time),0,.54)
 return (open:number)=>{
  flecks.visible=open>.24
  material.uniforms.opening.value=smoothstep(open,.24,.92)
  pull.set(pulse(age.value-contacts[0]),pulse(age.value-contacts[1]))
 }
}

export function theatrePortal(scene:T.Scene,high:boolean,reduced:boolean){
 const m=new T.ShaderMaterial({
  defines:high?{DEEP_IRIS:1}:{},
  uniforms:{age:{value:0},strike:{value:0}},transparent:true,side:T.DoubleSide,forceSinglePass:true,depthWrite:false,
  vertexShader:`
   varying vec2 screen;
   varying vec2 sight;
   varying float aboveFloor;
   void main(){
    screen=uv*2.-1.;
    aboveFloor=(modelMatrix*vec4(position,1.)).y;
    vec3 eye=cameraPosition-modelMatrix[3].xyz;
    sight=eye.xy*inversesqrt(dot(eye,eye)+.25);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   uniform float age,strike;
   varying vec2 screen;
   varying vec2 sight;
   varying float aboveFloor;
   void main(){
    vec2 p=screen;
    float r=length(p);
    float pixel=min(.035,max(fwidth(r),.0005));
    if(r>1.) discard;
    float a=atan(p.y,p.x+.00001);
    float wave=sin(a*7.+age*1.67)+.44*sin(a*13.-age*2.7);
    float d=r+.017*wave+.012*sin(9.*r+4.*a+age);
    float edge=d-.807;
    // Helical caustics curl into a black well. Two narrow, offset
    // reflections render the bevel without a screen-copy texture.
    float turn=a+age*.22-2.25*log(.12+r);
    float silk=sin(turn*4.+.39*sin(turn*11.+age*.34)+r*7.);
    float comb=cos(d*82.+silk*4.8+.83*wave+age*2.1);
    float light=sin(a*3.+age*.17+wave*.31)*.5+.5;
    vec3 cyan=vec3(.065,.87,1.14);
    vec3 gold=vec3(1.,.51,.13);
    vec3 tint=mix(cyan,gold,light);
    tint=mix(tint,vec3(1.,.055,.019),strike*.81);
    float film=.006/(max(.006,pixel*.57)+abs(edge));
    float inner=.003/(max(.003,pixel*.44)+abs(edge+.058+.011*silk));
    float bevel=1.-smoothstep(.007,.067,abs(edge));
    float ray=1.-smoothstep(.02,.46,abs(silk+.18*comb));
    float caustic=(.016+.17*ray)*(.5+.5*comb)*smoothstep(.09,.8,r);
    vec3 colour=vec3(.001,.002,.006)+tint*(caustic+bevel*(.36+.32*comb)+film*1.55+inner*.67);
    colour+=vec3(.72,.93,1.)*film*film*(.61+light);
    // The lip stays nailed to the door. The apparent centre recedes as
    // the viewer sidesteps, even from the far side of the aisle.
    vec2 throat=p+.253*sight*(1.-smoothstep(.0,.8,r));
    float radius=length(throat);
    float azimuth=atan(throat.y,throat.x+.00001);
    float orbit=radius+.016*sin(azimuth*3.-age*.63)+.007*cos(5.*azimuth+age*.98);
    float shadow=smoothstep(.15,.256,orbit);
    float horizon=.004/(max(pixel*.56,.004)+abs(orbit-.205));
    float spill=.17+.83*pow(.5+.5*cos(azimuth+age*.63),2.);
    vec3 fringe=mix(vec3(.39,.66,1.),gold,.5+.5*sin(azimuth*2.-age*.3));
    vec3 tunnel=horizon*fringe*spill;
    #ifdef DEEP_IRIS
     // Distorted reflections of the gold rails and repeated lit boxes.
     float depth=log(max(.063,orbit-.108));
     float row=5.1*depth-age*.46;
     float column=azimuth*23.+depth*12.+.46*wave+age*.56;
     float rail=abs(sin(row));
     float arch=abs(cos(column));
     float box=(1.-smoothstep(.035,.17,abs(rail-.65+.24*arch)))*(.23+.77*arch);
     float glint=pow(.5+.5*sin(azimuth*7.+depth*13.+age*.77),4.);
     tunnel+=mix(tint,fringe,.78)*(.1+.9*glint)*(.124*box+.16/(1.+78.*rail*rail))
       *smoothstep(.191,.33,orbit)*(1.-smoothstep(.58,.8,r))*(1.-smoothstep(.011,.026,pixel));
    #endif
    colour=colour*shadow+tunnel*(1.-smoothstep(.57,.81,r));
    float alpha=1.-smoothstep(.84,.99,d);
    alpha*=smoothstep(-.006,.078,aboveFloor);
    gl_FragColor=vec4(colour,alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 const iris=new T.Mesh(new T.PlaneGeometry(2.449,3.396),m)
 iris.name='IX · Soglia';iris.position.set(0,1.317,9)
 iris.visible=false;scene.add(iris)
 const drawGilt=reduced?null:gilt(scene,iris,high,m.uniforms.age)
 const count=high?56:24
 const stain=new T.InstancedMesh(new T.IcosahedronGeometry(1,high?1:0),
  new T.MeshStandardMaterial({roughness:.27,metalness:.1,emissive:0x230004}),2*count)
 stain.name='IX · Tracce'
 stain.visible=false;stain.instanceMatrix.setUsage(T.DynamicDrawUsage)
 stain.boundingSphere=new T.Sphere(new T.Vector3(0,1.2,8),3.25)
 scene.add(stain)
 const obj=new T.Object3D(),colour=new T.Color(),up=new T.Vector3(0,1,0),velocity=new T.Vector3()
 // Deterministic ballistic arcs, with the ground contact solved once.
 // No particle history is needed to seek into the shot or restore a save.
 const drops=Array.from({length:2*count},(_,index)=>{
  const lane=index<count?0:1,side=lane===0?-1:1
  const i=index%count
  const a=i*2.39996+lane,delay=.19*i/count
  const x=side*aisleX+.095*sin(a),y=.82+.48*cos(i*4.13),vx=sin(a)*1.1
  const vy=1.1+2.35*sin(2*a+.13),vz=-1.24-.83*cos(3*a)
  const land=(vy+sqrt(vy*vy+19.62*(y-.016)))/9.81
  const size=i%9===0?.022:.006+.0045*cos(a)
  return {x,y,vx,vy,vz,size,a,land,at:contacts[lane]+delay}
 })
 let resting=false
 function spray(age:number,active:boolean){
  stain.visible=active
  if(!active){resting=false;return}
  if(resting&&age>=9)return
  resting=age>=9
  let n=0
  for(const d of drops){
   const elapsed=age-d.at
   if(elapsed<0)continue
   const t=min(elapsed,d.land),s=d.size
   obj.position.set(d.x+d.vx*t,d.y+d.vy*t-4.905*t*t,8.82+d.vz*t)
   if(elapsed>=d.land){
    const spread=1.5+2.55*smoothstep(elapsed-d.land,0,.14)
    obj.position.y=.003
    obj.rotation.set(0,Math.atan2(-d.vz,d.vx),0)
    obj.scale.set(s*spread,.0026,s*spread*(.43+.22*sin(d.a)))
   }else{
    velocity.set(d.vx,d.vy-9.81*t,d.vz)
    obj.scale.set(s,s*(1.21+.53*velocity.length()),s)
    obj.quaternion.setFromUnitVectors(up,velocity.normalize())
   }
   obj.updateMatrix();stain.setMatrixAt(n,obj.matrix)
   stain.setColorAt(n++,colour.setHex(cos(d.a)>.1?0x8e0815:0x48020a))
  }
  stain.count=n
  stain.instanceMatrix.needsUpdate=true
  if(stain.instanceColor)stain.instanceColor.needsUpdate=true
 }
 return (phase:string,t:number,mild:boolean,aftermath:boolean,clock=t)=>{
  const incident=phase==='incident',resolve=phase==='resolve'
  const affected=aftermath||phase==='montage'||phase==='search'||phase==='lost'||resolve||phase==='won'
  spray(incident?t:9,!mild&&!reduced&&(incident&&t>=contacts[1]||affected))
  iris.visible=incident||phase==='montage'||phase==='search'||phase==='lost'||resolve&&t<3.8
  if(!iris.visible){drawGilt?.(0);return}
  const s=aperture(phase,t)
  iris.scale.set(s*s,s,1)
  m.uniforms.age.value=reduced?0:clock
  drawGilt?.(s)
  m.uniforms.strike.value=!incident||reduced||mild?0:
   max(1-smoothstep(Math.abs(t-contacts[0]),0,.42),1-smoothstep(Math.abs(t-contacts[1]),0,.42))
 }
}
