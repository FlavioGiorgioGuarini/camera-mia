import * as T from 'three'
import {clubBeatCount,type ClubFrame} from './club-track.ts'
import type {Batch} from './cinema-sets'
import type {World} from './api'

const {sin,cos,hypot,PI}=Math
const cyan=0x44fff8,pink=0xff375a,gold=0xffbb60
export const danceFloor=-3.548
const poolY=danceFloor+.008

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
 uniform vec3 phase;
 uniform vec2 bands;
 uniform float pulse,level,stop,low,air;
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
  float turn=.032*sin(phase.x)*(1.-stop);
  float cut=abs(fract((unit+turn)*17.+.5)-.5);
  float notch=abs(fract(unit*60.+.5)-.5);
  float tip=abs(fract(unit*12.+.5)-.5);
  vec3 rim=mix(red,blue,.5+.49*sin(a*2.+phase.y));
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
  float h=(1.-stop)*(1.12+.32*sin(phase.y));
  float m=(1.-stop)*(-.59+.47*sin(phase.z));
  c+=red*band(sin(a-h)*r,0.,.025,aa)*step(.0,cos(a-h))*step(r,.55);
  c+=ivory*band(sin(a-m)*r,0.,.012,aa)*step(.0,cos(a-m))*step(r,.82);
  gl_FragColor=vec4(c*level,1.);
  #include <colorspace_fragment>
 }`
const columns=`
 float meter(float i){
  float signal=.51+.145*sin(.58*i-bands.x)+.129*cos(1.11*i+bands.y);
  return signal+.135*sin(.22*i+phase.z)+pulse*.093+.21*(mix(low,air,abs(i)/33.)-.55);
 }
 vec3 strip(float i){return mix(blue,red,smoothstep(-.4,.4,sin(.32*i)));}
`
const spectrum=print+columns+`
 void main(){
  vec2 cell=(q+.99999)*vec2(33.5,6.);
  float i=floor(cell.x)-33.;
  float signal=meter(i);
  float y=cell.y/12.;
  float mask=1.-smoothstep(.26,.46,abs(fract(cell.x)-.5));
  mask*=1.-smoothstep(.26,.49,abs(fract(cell.y)-.5));
  // When several cells fit inside a phone pixel, keep their mean exposure.
  mask=mix(mask,.52,smoothstep(.35,1.,max(fwidth(cell.x),fwidth(cell.y))));
  vec3 c=strip(i);
  c*=.052+.79*(1.-smoothstep(signal-.08,signal+.08,y));
  c+=ivory*band(y,signal+.053,.023,.023);
  gl_FragColor=vec4((vec3(.011,.005,.028)+mask*c)*level,1.);
  #include <colorspace_fragment>
 }`

// The clock, desk and speakers are fixed in the club. Intersect the
// reflected view ray with these three planes instead of rendering the room
// again. The mobile variant only samples the blurred desk.
const deckVertex=`
 varying vec2 q;
 varying vec3 reflected;
 void main(){
  q=position.xz;
  vec3 eye=(cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix);
  reflected=(position-eye)*vec3(1.,-1.,1.);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`
const deck=print+columns+`
 varying vec3 reflected;
 vec3 stage(vec3 ray){
  float facing=smoothstep(.04,.25,-ray.x)*smoothstep(-13.188,-13.,q.x);
  float t=(q.x+13.188)/max(.04,-ray.x);
  vec2 panel=(vec2(-q.y-9.,-1.188)+t*vec2(-ray.z,ray.y))/vec2(3.885,.99);
  float i=clamp(panel.x*33.5,-33.,33.);
  float mask=(1.-edge(abs(panel.x),1.,.08))*(1.-edge(abs(panel.y),1.,.29));
  #ifdef FULL_DECK
   float height=meter(i);
  #else
   float height=.51+.14*(low+air-1.)+.075*pulse;
  #endif
  vec3 c=strip(i)*mask*facing*(.18+.82*(1.-edge(panel.y,height*2.-1.,.48)));
  #ifdef FULL_DECK
   // Only the part of the dial that clears the booth can reflect here.
   float u=(q.x+14.85)/max(.04,-ray.x);
   vec2 clock=(vec2(-q.y-9.,-4.038)+u*vec2(-ray.z,ray.y))/4.02;
   float r=length(clock);
   vec3 tint=mix(red,blue,.5+.49*sin(2.*atan(clock.x,clock.y+.00001)+phase.y));
   c+=facing*edge(panel.y,1.14,.28)*(tint*.55*band(r,.73,.11,.14)+ivory*.32*band(r,.89,.06,.11));
   float v=(q.y+22.79)/max(.05,-ray.z);
   vec2 wall=vec2(-q.x-4.6,-1.388)+v*vec2(-ray.x,ray.y);
   float n=clamp(floor(wall.x/1.6+.5),0.,6.);
   float ring=band(length(wall-vec2(n*1.6,0.)),.596,.12,.19);
   c+=mix(red,ivory,mod(n,2.))*ring*.68*smoothstep(.05,.4,-ray.z)*smoothstep(-22.79,-22.6,q.y);
  #endif
  return c;
 }
 void main(){
  // Match the old grid pitch. Integrating a 36 mm inlay over the pixel
  // footprint keeps distant rails thin without breaking up on phones.
  vec2 pitch=vec2(.78,1.47),cell=(q+vec2(2.1,23.))/pitch;
  vec2 d=(.5-abs(fract(cell)-.5))*pitch;
  vec2 aa=clamp(fwidth(q)*.5,vec2(.0001),pitch*.5);
  vec2 lines=clamp((min(d+aa,vec2(.018))-max(d-aa,vec2(-.018)))/(2.*aa),0.,1.);
  float joint=max(lines.x,lines.y);
  float blur=max(aa.x,aa.y);
  float bevel=mix(smoothstep(.017,.062,min(d.x,d.y)),.89,smoothstep(.02,.13,blur));
  float pin=(1.-smoothstep(.032,.094+blur,max(d.x,d.y)))*.094/(.094+blur);
  vec3 ray=normalize(reflected);
  float grazing=1.-clamp(ray.y,0.,1.);
  vec3 tile=vec3(.006,.004,.016)+stage(ray)*(.087+.11*grazing);
  float row=cell.y;
  float hot=.5+.5*cos(row*.74+phase.x);
  float chase=smoothstep(.54,1.,.5+.5*cos(cell.x*.73+row*.21+phase.x));
  vec3 phosphor=mix(blue,red,hot);
  vec3 seam=vec3(.062,.026,.153)+phosphor*(.052+chase*(.084+.088*mix(low,air,hot)));
  vec3 c=tile*(.23+.77*bevel)+seam*joint;
  c+=(ivory*.13+phosphor*.24)*pin*(.78+.22*pulse);
  gl_FragColor=vec4(c*level,1.);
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
 uniform float glow,air;
 void main(){
  float chord=max(0.,dot(normalize(ray),normalize(normalV)));
  float core=chord*chord;
  float distanceToLamp=1.-local.y;
  float scatter=1./(.38+distanceToLamp*1.49);
  float dust=(.064*chord+.073*core+.043*core*core)*scatter;
  dust*=smoothstep(.0,.13,local.y);
  vec3 light=mix(ink,vec3(1.),.16*core*scatter*(.42+.2*air));
  gl_FragColor=vec4(light,glow*dust);
  #include <colorspace_fragment>
 }`
const pool=`
 varying vec3 ink;
 varying vec2 local;
 uniform float glow,low;
 void main(){
  vec2 p=local*2.-1.;
  float r=dot(p,p);
  float focus=1.-smoothstep(.0,.28,r);
  float fringe=1.-smoothstep(.0,.14,abs(r-.55));
  float lens=.27*(1.-smoothstep(.0,1.,r))+.21*focus+.066*fringe;
  gl_FragColor=vec4(mix(ink,vec3(1.),focus*(.044+.065*low)),glow*lens);
  #include <colorspace_fragment>
 }`

export function clubRig(parent:T.Group,b:Batch,high:boolean,prefs:Pick<World,'mild'|'reduced'>){
 const phase=new T.Vector3(),bands=new T.Vector2()
 const uniforms={low:{value:0},air:{value:0},phase:{value:phase},bands:{value:bands},pulse:{value:0},stop:{value:0},level:{value:1},glow:{value:1}}
 // Just above the slab and below the light pools and contact shadows.
 const surface=new T.PlaneGeometry(15,27.5).rotateX(-PI/2).translate(-9,danceFloor,-9.915)
 parent.add(new T.Mesh(surface,new T.ShaderMaterial({
  vertexShader:deckVertex,fragmentShader:deck,uniforms,defines:high?{FULL_DECK:1}:{}
 })))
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
 // Quantise each sweep to whole rotations per audio loop. Using a fixed
 // fractional multiple of beat jumped at wrap, especially in mild mode.
 function update(beat:number,turn:number,gain:number,frame:ClubFrame){
  const still=prefs.reduced,soft=prefs.mild
  const running=still?0:1-turn
  const wave=still?0:beat/clubBeatCount
  const cycles=clubBeatCount*(soft?.25:1)
  const slow=wave*Math.round(cycles*.0625)
  const pulse=running*frame.hit*(soft?.28:1)
  uniforms.low.value=still?.5:(soft?.36+.28*frame.low:frame.low)*running
  uniforms.air.value=still?.5:(soft?.36+.28*frame.air:frame.air)*running
  uniforms.level.value=gain*(soft?.56:.84)
  uniforms.glow.value=gain*(soft?.43:.88)*(1+.12*pulse)
  // Hold the print on the last bar while the room turns towards the lens.
  if(turn===0||still){
   phase.set(slow,wave*Math.round(cycles*.125),wave*Math.round(cycles*.25))
   bands.set(wave*Math.round(cycles*.43),wave*Math.round(cycles*.28))
  }
  uniforms.pulse.value=pulse
  uniforms.stop.value=turn
  // At silence the arrays no longer need to be written or uploaded.
  if(running===0&&prior===0)return
  prior=running
  const sweep=wave*Math.round(cycles*.046),rear=wave*Math.round(cycles*.054)
  for(let i=0;i<count;i++){
   const z=headZ(i),t=i*.98+sweep
   const x=-7.55+running*2.85*sin(t)
   const Z=-9+(z+9)*.92+running*1.61*cos(i*1.057+slow)
   const r=(high?1.24:1.55)*(1+.038*pulse)
   aim(i,-14.1,4.43,z,x,poolY,Z,r)
   pose.position.set(x,poolY,Z)
   pose.rotation.set(0,-Math.atan2(Z-z,x+14.1),0)
   pose.scale.set(r*hypot(7.97,x+14.1,Z-z)/7.97,1,r)
   pose.updateMatrix();spill.setMatrixAt(i,pose.matrix)
  }
  for(let i=0;i<foot;i++){
   const x=rearX(i)
   aim(count+i,x,-1.23,-22.77,x+2*running*sin(rear+i*.71),5.78,-11.22,.93)
  }
  shaft.instanceMatrix.needsUpdate=spill.instanceMatrix.needsUpdate=true
 }
 return update
}
