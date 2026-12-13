import * as T from 'three'
import {flank,liquidLayer} from './sluice.ts'

// Time lives on the surface, and does not advance when the mirror is culled.
// Keep four separate impacts so that dragging produces a spreading wake.
export function impulses(){
 const points=Array.from({length:4},()=>new T.Vector3(0,0,9))
 let head=3
 return {
  points,
  tick(dt:number){for(const p of points)p.z=Math.min(9,p.z+dt)},
  tap(x:number,y:number){
   const last=points[head]
   if(last.z<.045||last.z<.16&&Math.hypot(last.x-x,last.y-y)<.09)return false
   head=(head+1)%points.length
   points[head].set(x,y,0)
   return true
  }
 }
}

export const waveVertex=`
 varying vec2 st;
 varying vec3 world,slope,screen;
 uniform float time,approach,dive;
 uniform vec3 wake[4];
 float relief(vec2 uv){
  vec2 p=uv*vec2(1.,1.83);
  float r=length(p);
  float t=.79*time+dive*2.;
  float freeze=1.-smoothstep(.82,1.,max(abs(uv.x),abs(uv.y)));
  vec2 q=p+.125*vec2(sin(p.y*4.8+.84*t),cos(p.x*4.35-t));
  float h=.0084*sin(q.x*6.4+q.y*3.1+1.23*t)+.0045*cos(q.y*8.9-q.x*3.7-t);
  h+=.0023*cos(15.7*length(q+vec2(.24,-.08))-.93*t);
  h+=.0013*sin(q.y*29.+3.7*sin(q.x*5.-t)+1.2*t);
  // A pair of capillary ridges around the living aperture. The second
  // follows the first with a progressively shorter wavelength.
  float r0=length(p*vec2(1.,.817));
  float front=r0-(.165+.42*approach)*(1.-smoothstep(.27,.91,dive));
  front+=.033*sin(6.7*p.x+t+cos(6.*p.y+t))+.021*cos(9.*p.y-t);
  h+=.024*exp(-49.*front*front)+.0037*cos(38.*front-t*1.6)*exp(-9.*front*front);
  for(int i=0;i<4;i++){
   vec3 touch=wake[i];
   if(touch.z>=2.6)continue;
   float ring=length(p-touch.xy)-1.12*touch.z;
   h+=.0097*cos(ring*32.)*exp(-44.*ring*ring-1.6*touch.z);
  }
  return freeze*(.008+.031*tanh((h-.008)/.031));
 }
 void main(){
  st=uv*2.-1.;
  vec3 p=position;
  float h=relief(st);
  p.z+=h;
  // Metres per UV unit. The same displacement drives the silhouette
  // and reflected normal, including the wakes of individual touches.
  vec2 g=(vec2(relief(st+vec2(.003,0.)),relief(st+vec2(0.,.003)))-h)/(.003*vec2(.306,.56));
  slope=vec3(g,h);
  world=(modelMatrix*vec4(p,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
  screen=gl_Position.xyw;
 }`

// Strip highlights, a warm horizon, and cool reflected skylight. There is
// deliberately no rendering of the bedroom or any other user imagery.
export const silver=`
vec3 alloy(vec3 dir,vec3 normal,float depth){
 vec3 r=reflect(dir,normal);
 float f=pow(1.-clamp(abs(dot(normal,dir)),0.,1.),4.);
 float y=r.y+.12*r.x+.054*sin(5.*r.x+time*.3);
 vec3 cold=vec3(.39,.69,.97),fire=vec3(1.,.50,.19);
 vec3 steel=mix(vec3(.006,.013,.028),vec3(.047,.075,.106),smoothstep(-.4,.05,y));
 steel+=cold*(.36+.24*r.x)*smoothstep(.055,.105,y)*(1.-smoothstep(.28,.65,y));
 float stripe=smoothstep(.47,.795,y)*(1.-smoothstep(.795,.82,y));
 steel+=cold*(.23*stripe+.12*exp(-abs(r.x-.2)*8.));
 steel*=.4+.68*smoothstep(-.4,.74,r.x);
 steel+=vec3(.39,.8,.99)*.73*exp(-abs(r.x+.31+.25*r.y)*32.)*smoothstep(.42,.93,y);
 steel+=fire*(.36+.33*r.y)*smoothstep(.23,.94,-r.x)*(.5+.4*cos(16.*y));
 steel+=vec3(1.,.98,.93)*.94*exp(-abs(y+.537+.17*r.x)*112.)*smoothstep(-.71,.12,r.x);
 steel+=vec3(.2,.52,.9)*(.28+.26*cos(17.*r.y+6.*r.x))*smoothstep(.25,.82,-r.y);
 float line=abs(y-.147);
 steel+=vec3(.87,.97,1.)*(2.25*exp(-line*74.)+.61*exp(-line*21.));
 steel+=cold*1.4*exp(-abs(y-.54)*104.);
 steel+=fire*(.48+.41*r.x)*exp(-abs(y+.21+.24*r.x)*23.);
 steel+=fire*.71*exp(-abs(y+.262+.24*r.x)*94.);
 steel+=cold*(.83*exp(-abs(r.x-.81)*31.)+1.2*exp(-abs(r.x+.64)*62.))*(.33+.67*abs(y));
 steel+=vec3(.94,.78,.62)*pow(max(0.,dot(r,normalize(vec3(-.69,.2,.91)))),82.)*3.;
 return steel*(.92+smoothstep(-.018,.032,depth)*.33)+cold*(.42*f);
}`

export function beads(parent:T.Group,lite:boolean,time:{value:number}){
 const mat=new T.ShaderMaterial({
  uniforms:{time},
  vertexShader:`
   varying vec3 v,n;
   void main(){
    vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);
    mat3 m=mat3(instanceMatrix);
    vec3 scale=vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));
    n=mat3(modelMatrix)*m*(normal/scale);
    v=p.xyz-cameraPosition;
    gl_Position=projectionMatrix*viewMatrix*p;
   }`,
  fragmentShader:`
   uniform float time;
   varying vec3 v,n;
   `+silver+`
   void main(){
    vec3 nor=normalize(n),eye=normalize(v);
    float edge=pow(1.-max(0.,dot(-eye,nor)),2.);
    gl_FragColor=vec4(alloy(eye,nor,.021)+vec3(.31,.78,1.)*edge,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 const drops=new T.InstancedMesh(new T.SphereGeometry(1,12,8),mat,42)
 drops.frustumCulled=false;drops.raycast=()=>{};drops.name='Mercury · spray'
 drops.layers.enable(liquidLayer)
 parent.add(drops)
 const q=new T.Object3D()
 const eye=new T.Vector3(),axis=new T.Vector3(0,0,1)
 // During the breach, use metre lengths at the droplet depth, not pixels.
 // Clusters are pulled outwards by the leading lip, then separate as it rolls.
 function burst(u:number,reach:number,camera:T.PerspectiveCamera){
  drops.visible=u>.012&&u<.93
  if(!drops.visible)return
  parent.worldToLocal(eye.copy(camera.position))
  const tangent=Math.tan(camera.fov*Math.PI/360)/camera.zoom
  for(let i=0;i<drops.count;i++){
   const j=i%3,seed=Math.floor(i/3)*2.39996
   const age=T.MathUtils.smoothstep(u,.025+.018*j,.68+.13*Math.cos(seed))
   const a=seed+u*.36+.052*j
   const travel=Math.sin(Math.PI*age),lift=travel*(.16+.076*Math.sin(i))+.06
   const z=.046+lift*(eye.z-.056)
   const scale=(eye.z-z)*tangent
   const radius=reach*flank(a,u)+.041+(.135+.076*Math.cos(i))*travel+.067*j*age
   const size=Math.max(.0000001,(.036-j*.012)*scale*travel*(.79+.41*Math.sin(seed)))
   q.position.set(scale*Math.cos(a)*radius,scale*Math.sin(a)*radius,z)
   q.scale.set(size*(2.43-age*1.74),size*.86,size)
   q.quaternion.setFromAxisAngle(axis,a+.029*Math.sin(seed+6*u))
   q.updateMatrix();drops.setMatrixAt(i,q.matrix)
  }
  drops.instanceMatrix.needsUpdate=true
 }
 function quality(low:boolean){drops.count=low?20:42}
 quality(lite)
 function tick(t:number,near:number,dive:number){
  drops.visible=near>.025&&dive<.81
  if(!drops.visible)return
  for(let i=0;i<drops.count;i++){
   const j=i%3,seed=Math.floor(i/3)*2.39996
   const age=(t*(.26+.034*Math.sin(i))+seed*.79+.973*j)%1
   const a=seed+t*.188+j*.047+.34*age
   const rise=Math.sin(age*Math.PI)
   const size=(.0066-j*.00175)*(.77+.27*Math.sin(i*1.47))*rise*near*(1-T.MathUtils.smoothstep(dive,.28,.81))
   const radius=(.063+.12*near+.025*rise+.023*Math.sin(seed+3.1*a))*(1-.5*dive)
   q.position.set(Math.cos(a)*radius,Math.sin(a)*radius*1.227,.019+rise*(.088+.036*Math.cos(i)))
   q.scale.set(size*(1+age*.53)+1e-6,size+1e-6,size*(1.71-age)+1e-6)
   q.rotation.set(.49*rise,-.83*Math.cos(a),a)
   q.updateMatrix();drops.setMatrixAt(i,q.matrix)
  }
  drops.instanceMatrix.needsUpdate=true
 }
 return {tick,quality,burst,hide(){drops.visible=false}}
}
