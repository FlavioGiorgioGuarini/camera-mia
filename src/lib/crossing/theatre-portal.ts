import * as T from 'three'
import {seats,seatX} from './theatre-map.ts'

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
export function aisleTime(i:number,age:number){
 if(i<firstLost&&age>6.1){
  // Ease the ten remaining patrons to a halt, then play their stride
  // backwards. The leading survivor stops more than a metre short.
  const brake=min(1,(age-6.1)/.9)
  age=(6.1+.9*brake*(1-.5*brake))*(1-smoothstep(age,7.36,11.86))
 }
 return age-riseAt(i)
}
export const distanceRun=(i:number,t:number)=>max(0,t-1.131)*speed(i)

// The pool of light and the opening share one envelope, even on a seek.
export function aperture(phase:string,t:number){
 if(phase==='incident')return smoothstep(t,0,.948)
 if(phase==='resolve')return 1-smoothstep(t,.2,3.8)
 return phase==='montage'||phase==='search'||phase==='lost'?1:0
}

export function theatrePortal(scene:T.Scene,high:boolean,reduced:boolean){
 const m=new T.ShaderMaterial({
  uniforms:{age:{value:0},strike:{value:0}},transparent:true,side:T.DoubleSide,forceSinglePass:true,depthWrite:false,
  vertexShader:`
   varying vec2 screen;
   void main(){
    screen=uv*2.-1.;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   uniform float age,strike;
   varying vec2 screen;
   void main(){
    vec2 p=screen;
    float r=length(p);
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
    float film=.006/(.006+abs(edge));
    float inner=.003/(.003+abs(edge+.058+.011*silk));
    float bevel=1.-smoothstep(.007,.067,abs(edge));
    float ray=1.-smoothstep(.02,.46,abs(silk+.18*comb));
    float caustic=(.016+.17*ray)*(.5+.5*comb)*smoothstep(.09,.8,r);
    vec3 colour=vec3(.001,.002,.006)+tint*(caustic+bevel*(.36+.32*comb)+film*1.55+inner*.67);
    colour+=vec3(.72,.93,1.)*film*film*(.61+light);
    float alpha=1.-smoothstep(.84,.99,d);
    gl_FragColor=vec4(colour,alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 const iris=new T.Mesh(new T.PlaneGeometry(2.449,3.396),m)
 iris.name='IX · Soglia';iris.position.set(0,1.317,9)
 iris.visible=false;scene.add(iris)
 const count=high?40:18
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
  const size=i%7===0?.046:.012+.009*cos(a)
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
    const spread=1.3+1.6*smoothstep(elapsed-d.land,0,.14)
    obj.rotation.set(0,d.a,0)
    obj.scale.set(s*spread,.003,s*spread*.65)
   }else{
    velocity.set(d.vx,d.vy-9.81*t,d.vz)
    obj.scale.set(s,s*(1.55+.47*velocity.length()),s)
    obj.quaternion.setFromUnitVectors(up,velocity.normalize())
   }
   obj.updateMatrix();stain.setMatrixAt(n,obj.matrix)
   stain.setColorAt(n++,colour.setHex(cos(d.a)>.1?0xa81022:0x620311))
  }
  stain.count=n
  stain.instanceMatrix.needsUpdate=true
  if(stain.instanceColor)stain.instanceColor.needsUpdate=true
 }
 return (phase:string,t:number,mild:boolean,aftermath:boolean)=>{
  const incident=phase==='incident',resolve=phase==='resolve'
  const affected=aftermath||phase==='montage'||phase==='search'||phase==='lost'||resolve||phase==='won'
  spray(incident?t:9,!mild&&!reduced&&(incident&&t>=contacts[1]||affected))
  iris.visible=incident||phase==='montage'||phase==='search'||phase==='lost'||resolve&&t<3.8
  if(!iris.visible)return
  const s=aperture(phase,t)
  iris.scale.set(s*s,s,1)
  m.uniforms.age.value=reduced?0:t
  m.uniforms.strike.value=!incident||reduced||mild?0:
   max(1-smoothstep(Math.abs(t-contacts[0]),0,.42),1-smoothstep(Math.abs(t-contacts[1]),0,.42))
 }
}
