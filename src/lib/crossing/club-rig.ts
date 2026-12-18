import * as T from 'three'
import type {Batch} from './cinema-sets'
import type {World} from './api'

const {sin,cos,hypot,PI}=Math
const cyan=0x44fff8,pink=0xff375a,gold=0xffbb60

// The two printed plates run from the same clock as the dancers. The columns
// follow the measured bass and upper band, independent of device volume.
const plate=`
 varying vec2 q;
 void main(){
  q=uv*2.-1.;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`
const print=`
 varying vec2 q;
 uniform float phase,pulse,level,stop,low,air;
 const vec3 blue=vec3(.035,.83,.88),red=vec3(.94,.037,.14),ivory=vec3(1.,.78,.42);
 float edge(float x,float at,float aa){return smoothstep(at-aa,at+aa,x);}
 float band(float x,float at,float hw,float aa){return 1.-edge(abs(x-at),hw,aa);}
`
// A seventeen-sector escapement with two independent hands. At the stare
// both point straight up, while the crown goes dark with the room.
const dial=print+`
 void main(){
  float r=length(q),aa=max(.001,fwidth(r)*.59);
  float a=atan(q.x,q.y+.00001);
  float unit=a*.15915494;
  float turn=.032*sin(phase*.0625)*(1.-stop);
  float cut=abs(fract((unit+turn)*17.+.5)-.5);
  float notch=abs(fract(unit*60.+.5)-.5);
  float tip=abs(fract(unit*12.+.5)-.5);
  vec3 rim=mix(red,blue,.5+.49*sin(a*2.+phase*.125));
  vec3 c=vec3(.009,.005,.027)+rim*.042;
  c+=blue*band(r,.976,.005,aa);
  c+=ivory*band(r,.892,.05,aa)*(1.-edge(tip,.046,.017))*.9;
  c+=blue*band(r,.929,.016,aa)*(1.-edge(notch,.13,.062))*.58;
  c+=red*band(r,.837,.012,aa);
  c+=rim*band(r,.733,.074,aa)*(1.-edge(cut,.425,.025))*(.46+.22*pulse);
  c+=ivory*band(r,.644,.006,aa);
  c+=rim*band(r,.557,.048,aa)*(1.-edge(cut,.08,.026));
  c+=red*band(r,.393,.013,aa);
  c+=rim*.16*band(r,.73,.081,.077);
  float h=(1.-stop)*(1.12+.32*sin(phase*.125));
  float m=(1.-stop)*(-.59+.47*sin(phase*.25));
  c+=red*band(sin(a-h)*r,0.,.025,aa)*step(.0,cos(a-h))*step(r,.55);
  c+=ivory*band(sin(a-m)*r,0.,.012,aa)*step(.0,cos(a-m))*step(r,.82);
  gl_FragColor=vec4(c*level,1.);
  #include <colorspace_fragment>
 }`
const spectrum=print+`
 void main(){
  vec2 cell=(q+.99999)*vec2(33.5,6.);
  float i=floor(cell.x)-33.;
  float signal=.51+.145*sin(.58*i-phase*.43)+.129*cos(1.11*i+phase*.28);
  signal+=.135*sin(.22*i+phase*.25)+pulse*.093+.21*(mix(low,air,abs(i)/33.)-.55);
  float y=cell.y/12.;
  float mask=1.-smoothstep(.26,.46,abs(fract(cell.x)-.5));
  mask*=1.-smoothstep(.26,.49,abs(fract(cell.y)-.5));
  // When several cells fit inside a phone pixel, keep their mean exposure.
  mask=mix(mask,.52,smoothstep(.35,1.,max(fwidth(cell.x),fwidth(cell.y))));
  vec3 c=mix(blue,red,smoothstep(-.4,.4,sin(.32*i)));
  c*=.052+.79*(1.-smoothstep(signal-.08,signal+.08,y));
  c+=ivory*band(y,signal+.053,.023,.023);
  gl_FragColor=vec4((vec3(.011,.005,.028)+mask*c)*level,1.);
  #include <colorspace_fragment>
 }`

// Single-sided shafts, with a matching pool on the actual dance floor.
// No depth copy, extra light pass, per-pixel light loop or render target.
const beams=`
 varying vec3 ray,normalV,ink;
 varying vec2 local;
 void main(){
  ink=instanceColor;
  local=uv;
  vec4 v=modelViewMatrix*instanceMatrix*vec4(position,1.);
  ray=-v.xyz;
  normalV=normalMatrix*mat3(instanceMatrix)*vec3(normal.x,0.,normal.z);
  gl_Position=projectionMatrix*v;
 }`
const haze=`
 varying vec3 ray,normalV,ink;
 varying vec2 local;
 uniform float glow;
 void main(){
  float chord=max(0.,dot(normalize(ray),normalize(normalV)));
  float dust=chord*chord*(.72+1.06*local.y);
  gl_FragColor=vec4(ink,glow*dust*.116);
  #include <colorspace_fragment>
 }`
const pool=`
 varying vec3 ink;
 varying vec2 local;
 uniform float glow;
 void main(){
  vec2 p=local*2.-1.;
  float r=dot(p,p);
  float lens=.67*(1.-smoothstep(.02,.77,r))+.33*(1.-smoothstep(.07,1.,r));
  gl_FragColor=vec4(ink,glow*.42*lens);
  #include <colorspace_fragment>
 }`

export function clubRig(parent:T.Group,b:Batch,high:boolean,prefs:Pick<World,'mild'|'reduced'>){
 const uniforms={low:{value:0},air:{value:0},phase:{value:0},pulse:{value:0},stop:{value:0},level:{value:1},glow:{value:1}}
 function screen(fragmentShader:string,w:number,h:number,x:number,y:number){
  const shape=fragmentShader===dial?new T.CircleGeometry(w/2,high?72:48):new T.PlaneGeometry(w,h)
  const m=new T.Mesh(shape,new T.ShaderMaterial({vertexShader:plate,fragmentShader,uniforms}))
  m.position.set(x,y,-9);m.rotation.y=PI/2;parent.add(m)
 }
 screen(dial,8.04,8.04,-14.85,.49)
 screen(spectrum,7.77,1.98,-13.188,-2.36)
 b.put(7,0x762447,-15.08,.49,-9,4.04,4.04,.71,PI/2)
 for(let i=0;i<17;i++){
  const a=i*2*PI/17,y=.49+4.13*cos(a),z=-9+4.13*sin(a)
  b.put(0,0x3f334a,-14.91,y,z,.61,.41,.27,0,a)
  b.put(1,i%3===0?pink:0x9ae4ed,-14.599,y,z,.027,.257,.069,0,a)
 }
 // Suspended fixtures and a spin collar framing each backlight.
 const count=high?10:5,foot=high?7:4
 const headZ=(i:number)=>2-i*(high?2.45:5.35)
 const rearX=(i:number)=>-4.6-i*(high?1.6:3.2)
 const cyanSide=(i:number)=>i%2===0
 b.put(0,0x100c19,-14.1,5.25,-9,1.1,.31,25)
 for(let i=0;i<count;i++){
  const z=headZ(i)
  b.put(4,0x362748,-14.1,4.94,z,.31,.89,.31)
  b.put(4,cyanSide(i)?cyan:pink,-14.1,4.51,z,.29,.12,.29)
  b.put(1,cyanSide(i)?cyan:pink,-14.1,4.437,z,.31,.044,.31)
 }
 const additive=(fragmentShader:string)=>new T.ShaderMaterial({
  uniforms,vertexShader:beams,fragmentShader,transparent:true,depthWrite:false,blending:T.AdditiveBlending
 })
 const shaft=new T.InstancedMesh(new T.CylinderGeometry(.076,1,1,high?18:12,1,true).translate(0,-.5,0),additive(haze),count+foot)
 const spill=new T.InstancedMesh(new T.PlaneGeometry(2,2).rotateX(-PI/2),additive(pool),count)
 for(const m of [shaft,spill]){
  m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);parent.add(m)
 }
 const color=new T.Color()
 for(let i=0;i<count+foot;i++){
  color.setHex(i<count?(cyanSide(i)?cyan:pink):cyanSide(i)?pink:gold)
  shaft.setColorAt(i,color)
  if(i<count)spill.setColorAt(i,color)
 }
 const pose=new T.Object3D(),axis=new T.Vector3(),down=new T.Vector3(0,-1,0)
 let prior=NaN
 function aim(i:number,x:number,y:number,z:number,X:number,Y:number,Z:number,r:number){
  pose.position.set(x,y,z)
  axis.set(X-x,Y-y,Z-z)
  pose.scale.set(r,axis.length(),r)
  pose.quaternion.setFromUnitVectors(down,axis.normalize())
  pose.updateMatrix()
  shaft.setMatrixAt(i,pose.matrix)
 }
 function update(beat:number,turn:number,gain:number,frame:import('./club-track').ClubFrame){
  const still=prefs.reduced,soft=prefs.mild
  const running=still?0:1-turn
  const wave=still?0:soft?beat*.25:beat
  const pulse=running*frame.hit*(soft?.28:1)
  uniforms.low.value=still?.5:frame.low*running
  uniforms.air.value=still?.5:frame.air*running
  uniforms.level.value=gain*(soft?.56:.84)
  uniforms.glow.value=gain*(soft?.43:.88)*(1+.12*pulse)
  // Hold the print on the last bar while the room turns towards the lens.
  if(turn===0||still)uniforms.phase.value=wave
  uniforms.pulse.value=pulse
  uniforms.stop.value=turn
  // At silence the arrays no longer need to be written or uploaded.
  if(running===0&&prior===0)return
  prior=running
  for(let i=0;i<count;i++){
   const z=headZ(i),t=i*.98+wave*.046
   const x=-7.55+running*2.85*sin(t)
   const Z=-9+(z+9)*.92+running*1.61*cos(i*1.057+wave*.0625)
   const r=(high?1.24:1.55)*(1+.038*pulse)
   aim(i,-14.1,4.43,z,x,-3.54,Z,r)
   pose.position.set(x,-3.54,Z)
   pose.rotation.set(0,-Math.atan2(Z-z,x+14.1),0)
   pose.scale.set(r*hypot(7.97,x+14.1,Z-z)/7.97,1,r)
   pose.updateMatrix();spill.setMatrixAt(i,pose.matrix)
  }
  for(let i=0;i<foot;i++){
   const x=rearX(i)
   aim(count+i,x,-1.23,-22.77,x+2*running*sin(wave*.054+i*.71),5.78,-11.22,.93)
  }
  shaft.instanceMatrix.needsUpdate=spill.instanceMatrix.needsUpdate=true
 }
 return update
}
