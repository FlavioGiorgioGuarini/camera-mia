import * as T from 'three'
import {flank,liquidLayer} from './sluice.ts'
import {dropPitch,returns} from './mercury-audio.ts'

// Keep four separate impacts so that dragging produces a spreading wake.
// In the room only these impacts use elapsed seconds. The surface and the
// camera still use the capped simulation step, even after a stalled frame.
export function impulses(clock?:()=>number){
 const points=Array.from({length:4},()=>new T.Vector3(0,0,9))
 let head=3,lastTime=0
 function tick(dt:number){
  if(clock){
   const now=clock()
   dt=Math.max(0,now-lastTime)
   lastTime=now
  }
  for(const p of points)p.z=Math.min(9,p.z+dt)
 }
 return {
  points,tick,
  tap(x:number,y:number){
   if(clock)tick(0)
   const last=points[head]
   if(last.z<.045||last.z<.16&&Math.hypot(last.x-x,last.y-y)<.09)return false
   head=(head+1)%points.length
   points[head].set(x,y,0)
   return true
  }
 }
}

// Compute the slope with the wave itself so each touch and crest only
// needs one evaluation per vertex, including on the low-resolution mesh.
export const waveVertex=`
 varying vec2 st;
 varying vec3 world,screen;
 varying vec4 slope;
 varying vec2 wakeSlope;
 uniform float time,approach,dive;
 uniform vec3 wake[4];
 vec4 relief(vec2 uv){
  vec2 aspect=vec2(1.,1.83);
  vec2 p=uv*aspect;
  float t=.79*time+dive*2.;
  vec2 flow=p.yx*vec2(4.8,4.35)+vec2(.84,-1.)*t;
  vec2 q=p+.125*vec2(sin(flow.x),cos(flow.y));
  float a=q.x*6.4+q.y*3.1+1.23*t;
  float b=q.y*8.9-q.x*3.7-t;
  vec2 offset=q+vec2(.24,-.08);
  float radius=length(offset);
  float c=15.7*radius-.93*t;
  float h=.0061*sin(a)+.0039*cos(b)+.0023*cos(c);
  vec2 dq=.0061*cos(a)*vec2(6.4,3.1)-.0039*sin(b)*vec2(-3.7,8.9)
         -(.0023*15.7)*sin(c)*offset/max(radius,.0001);
  vec2 g=dq+dq.yx*vec2(-.54375*sin(flow.y),.6*cos(flow.x));
  vec2 ringAxis=vec2(1.,.817);
  float r=length(p*ringAxis);
  float front=r-(.165+.42*approach)*(1.-smoothstep(.27,.91,dive));
  float ripple=6.7*p.x+t+cos(6.*p.y+t);
  front+=.033*sin(ripple)+.021*cos(9.*p.y-t);
  vec2 radial=p*ringAxis*ringAxis/max(r,.0001);
  radial+=.033*cos(ripple)*vec2(6.7,-6.*sin(6.*p.y+t));
  radial.y-=.189*sin(9.*p.y-t);
  float crest=.024*exp(-49.*front*front);
  float cap=.0037*exp(-9.*front*front);
  #ifdef LIGHT
   const float kCap=22.;
   const float kRing=23.;
  #else
   const float kCap=31.;
   const float kRing=32.;
  #endif
  float phase=kCap*front-t*1.6;
  h+=crest+cap*cos(phase);
  g-=radial*(98.*front*crest+cap*(kCap*sin(phase)+18.*front*cos(phase)));
  vec2 base=g;
  for(int i=0;i<4;i++){
   vec3 touch=wake[i];
   if(touch.z>=2.6)continue;
   vec2 v=p-touch.xy;
   float d=length(v);
   float ring=d-1.12*touch.z;
   float amp=.0097*exp(-44.*ring*ring-1.6*touch.z);
   h+=amp*cos(ring*kRing);
   g-=v/max(d,.0001)*amp*(kRing*sin(ring*kRing)+88.*ring*cos(ring*kRing));
  }
  float k=tanh((h-.008)/.031);
  h=.008+.031*k;
  // A product of two cubic tapers pins height and slope to all four rails.
  // Its gradient stays continuous across the mitre, even under a steep wave.
  vec2 w=clamp((1.-abs(uv))/.18,0.,1.);
  vec2 pin=w*w*(3.-2.*w);
  float free=pin.x*pin.y;
  vec2 pull=-sign(uv)*(6./.18)*w*(1.-w)*pin.yx;
  vec2 grad=free*(1.-k*k)*g*aspect+h*pull;
  wakeSlope=free*(1.-k*k)*(g-base)*aspect/vec2(.306,.56);
  return vec4(grad/vec2(.306,.56),free*h,free);
 }
 void main(){
  st=uv*2.-1.;
  vec3 p=position;
  slope=relief(st);
  p.z+=slope.z;
  world=(modelMatrix*vec4(p,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
  screen=gl_Position.xyw;
 }`

// A softbox, two light strips, dark flags and a warm bounce, all in the
// reflected direction. Integrate very narrow strips over a pixel footprint
// so ripples catch light without switching on and off as they move.
export const silver=`
uniform mat3 basis;
uniform vec4 studio;
uniform vec3 amberSource;
float strip(float x,float width,float footprint){
 float b=inversesqrt(width*width+footprint*footprint);
 float v=x*b;
 return width*b/(1.+v*v*(2.5+1.5*v*v));
}
vec3 alloy(vec3 dir,vec3 normal,float depth,vec3 hit){
 vec3 r=reflect(dir,normal);
 float f=pow(1.-clamp(abs(dot(normal,dir)),0.,1.),5.);
 vec3 cold=vec3(.48,.79,1.),fire=vec3(1.,.44,.125);
 float x=r.x-.15*r.y;
 float y=r.y+.19*r.x;
 // Filter the warm strips along their own normal. At grazing angles a
 // large horizontal derivative can project onto that axis, or cancel out.
 float amber=y+.22*x;
 vec3 footprint=clamp(fwidth(vec3(x,y,amber))*.91,vec3(.005),vec3(.27));
 vec3 steel=mix(vec3(.008,.015,.029),vec3(.11,.18,.23),smoothstep(.0,.48,y));
 steel+=cold*(.16+.2*r.z)*smoothstep(.24,.74,-y);
 steel+=cold*strip(y-.54,.148,.061+footprint.y)*(.24+.76*smoothstep(-.67,.35,x));
 steel+=vec3(1.,.97,.91)*2.36*strip(y-.127,.058,footprint.y+.013)*smoothstep(-.25,.1,r.z);
 steel+=cold*1.16*strip(y-.24,.014,footprint.y+.006);
 steel*=.16+.84*smoothstep(.03,.065+footprint.x,abs(x-.44));
 steel+=cold*1.07*strip(x+.65,.072,footprint.x+.033)*smoothstep(-.65,.3,r.y);
 steel+=fire*(.11+.78*smoothstep(-.67,.22,-x))*strip(amber+.34,.11,footprint.z+.056);
 steel+=vec3(1.,.83,.56)*1.95*strip(amber+.44,.017,footprint.z+.008);
 steel+=cold*(.72*strip(x-.86,.036,footprint.x)+.61*strip(y+.09,.009,footprint.y));
 float lamp=max(0.,dot(r,vec3(-.590,.175,.788)));
 steel+=vec3(.99,.88,.71)*(4.*pow(lamp,78.)+.41*pow(lamp,8.));
 // Reflect the practical lights in world space. The horizontal LED
 // runs along world Z, under the near edge of the desk. Use the same
 // footprint for the strip's highlight on the film and on the droplets.
 float day=studio.x;
 vec3 ray=basis*r;
 vec2 led=(hit.yz-vec2(-.035,0.))*ray.x+(1.43-hit.x)*ray.yz;
 float facing=smoothstep(.15,.43,ray.x);
 float lens=max(0.,dot(ray,normalize(amberSource-hit)));
 float ledWidth=min(.35,fwidth(led.x));
 vec3 accent=vec3(.11,.35,1.)*studio.z*strip(led.x,.044,ledWidth)
    *(1.-smoothstep(.48,.65,abs(led.y)))*facing;
 accent+=vec3(1.,.34,.075)*studio.y*(3.25*pow(lens,185.)+.32*pow(lens,32.));
 // Cold specular floor for the portal's own light. Daylight and the
 // blind modulate the room return, independently of the breach.
 vec3 bounce=mix(vec3(.26,.39,.61),vec3(1.07,1.,.93),day);
 steel*=mix(bounce,vec3(1.),studio.w)*(.72+smoothstep(-.018,.032,depth)*.45);
 return steel+cold*(.27*f)+(1.-studio.w)*accent;
}`

export function beads(parent:T.Group,lite:boolean,lighting:{basis:{value:T.Matrix3},studio:{value:T.Vector4},amberSource:{value:T.Vector3}}){
 const mat=new T.ShaderMaterial({
  uniforms:lighting,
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
   varying vec3 v,n;
   `+silver+`
   void main(){
    vec3 nor=normalize(n*basis),eye=normalize(v*basis);
    float edge=pow(1.-max(0.,dot(-eye,nor)),2.);
    gl_FragColor=vec4(alloy(eye,nor,.021,cameraPosition+v)+vec3(.31,.78,1.)*edge,1.);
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
 const velocity=new T.Vector3()
 function tick(t:number,near:number,dive:number,wakes:T.Vector3[]){
  drops.visible=near>.025&&dive<.81
  if(!drops.visible)return
  const strength=near*(1-T.MathUtils.smoothstep(dive,.28,.81))
  for(let i=0;i<drops.count;i++){
   // Each of the four contacts borrows its own lanes from the orbit.
   // Position comes from age, so skipped frames never change the landing.
   const hit=wakes[i%4],dt=hit.z
   let orbit=1
   if(dt<.46){
    const rank=Math.floor(i/4),phase=rank*2.39996+hit.x*.83+hit.y*.51
    const pitch=dropPitch(.5+.5*hit.y/1.83)
    const duration=(returns[rank]??(.24+.075*Math.sin(1.71*rank)))/pitch
    if(dt<duration){
     // Ballistic fall along the inclined glass and a restoring pull
     // normal to the surface. Bias edge strikes back towards the frame.
     const vx=.49*Math.cos(phase)-.32*hit.x
     const vy=4.88*duration+.42*Math.sin(phase)-.18*hit.y
     const x=.306*hit.x+vx*dt,y=.56*hit.y/1.83+dt*(vy-4.88*dt)
     const z=.012+4.3*dt*(duration-dt)
     const edge=T.MathUtils.smoothstep(Math.min(.306-Math.abs(x),.56-Math.abs(y)),0,.022)
     const radius=1e-6+strength*edge*(.0098/(1+.24*rank))*
      T.MathUtils.smoothstep(Math.min(dt,duration-dt),0,.031)
     velocity.set(vx,vy-9.76*dt,4.3*(duration-2*dt))
     const stretch=1+.39*velocity.lengthSq(),width=radius/Math.sqrt(stretch)
     q.position.set(x,y,z)
     q.quaternion.setFromUnitVectors(axis,velocity.normalize())
     q.scale.set(width,width,radius*stretch)
     q.updateMatrix();drops.setMatrixAt(i,q.matrix)
     continue
    }
    orbit=T.MathUtils.smoothstep(dt-duration,0,.09)
   }
   const j=i%3,seed=Math.floor(i/3)*2.39996
   const age=(t*(.26+.034*Math.sin(i))+seed*.79+.973*j)%1
   const a=seed+t*.188+j*.047+.34*age
   const rise=Math.sin(age*Math.PI)
   const size=(.0066-j*.00175)*(.77+.27*Math.sin(i*1.47))*rise*strength*orbit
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
