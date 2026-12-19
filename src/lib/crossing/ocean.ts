import * as T from 'three'
import {windSea,windSlopes} from '../sea-slope.ts'

// Wave number (radians/m), direction and amplitude in metres. The same
// dispersion law and phase offsets drive vertex displacement and flotation.
const swell=[
 [.26,.36,.25,.12],[-.34,.53,.151,1.48],[.5,.87,.084,2.4],
 [.12,1.27,.054,.4],[-1.53,.61,.039,4.15],[1.68,-1.69,.019,3.54],
 [1.71,3.05,.014,5.51],[-3.13,3.48,.008,.7]
].map(([x,z,a,p])=>({x,z,a,p,f:Math.sqrt(9.81*Math.hypot(x,z))*.78}))
export function level(x:number,z:number,t:number){
 let h=0
 for(const b of swell)h+=b.a*Math.sin(x*b.x+z*b.z+b.p+t*b.f)
 return h
}

// Sample a water plane along the keel and across three pairs of ribs. A
// damped suspension filters chop over the waterline and retains angular inertia.
export function flotation(){
 const state=new T.Vector3(),v=new T.Vector3(),target=new T.Vector3()
 let initial=true
 return (boat:T.Group,t:number,delta:number,motion:number)=>{
  const y=Math.sin(t*.21)*.087*motion
  const dx=Math.cos(y),dz=-Math.sin(y)
  const sample=(x:number,z:number)=>level(x*dx-z*dz,x*dz+z*dx,t)
  const bow=sample(0,-2.36),stern=sample(0,2.36)
  const bl=sample(-.54,-1.31),br=sample(.54,-1.31)
  const sl=sample(-.54,1.31),sr=sample(.54,1.31)
  const l=sample(-.84,0),r=sample(.84,0)
  const heave=(bow+stern+bl+br+sl+sr+l+r+2*sample(0,0))*.1
  const pitch=Math.atan((bow-stern+(bl+br-sl-sr)*.56)/7.65)
  const roll=Math.atan((br-bl+sr-sl+r-l)/3.84)
  target.set(pitch*.86,heave,roll*.88)
  if(initial){state.copy(target);initial=false}
  const dt=delta/4
  for(let i=0;i<4;i++){
   v.x+=((target.x-state.x)*38-9.2*v.x)*dt
   v.y+=((target.y-state.y)*48-10.4*v.y)*dt
   v.z+=((target.z-state.z)*29-7.5*v.z)*dt
   state.addScaledVector(v,dt)
  }
  boat.rotation.set(state.x*motion,y,state.z*motion,'YXZ')
  boat.position.y=.045+state.y*(.72+.28*motion)
 }
}
export const noise=`
float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float n(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
float fbm(vec2 p){float f=0.,a=.5;for(int i=0;i<5;i++){f+=a*n(p);p=mat2(1.71,1.18,-1.18,1.71)*p+.41;a*=.5;}return f;}
`
export const sky=`
vec3 sun=normalize(vec3(-.44,.093,-1.));
vec3 sky(vec3 d){
 float y=clamp(d.y,0.,1.);float l=max(dot(d,sun),0.);
 vec3 h=mix(vec3(.48,.6,.61),vec3(.023,.055,.086),smoothstep(.0,.54,y));
 h+=vec3(.69,.31,.16)*pow(l,14.);
 return h;
}`
const fixed=(n:number)=>n.toFixed(7)
const fx=swell.map(({x,z,a,p,f})=>`
 wave(vec2(${fixed(x)},${fixed(z)}),${fixed(a)},${fixed(p)}+${fixed(f)}*tm,p,h,d);`).join('')
const common=noise+`
uniform float tm,wall;
float sq(float a){return a*a;}
float powerUp(){return smoothstep(65.,72.7,tm);}
float centre(float x){return wall+.93*sin(.27*x+.41*tm)+.4*sin(.61*x-tm)-.0024*x*x;}
float ridge(float x){return powerUp()*(15.1+1.01*sin(.39*x+tm*.56)+.65*sin(.84*x+.38*tm)+1.2*n(vec2(x*.49,tm*.62))+.32*n(vec2(2.78*x,tm*1.6)));}
`
const oceanVertex=common+`
uniform mat4 toKeel;
varying vec3 surface,normalWater,keel;
varying vec4 breaker;
void wave(vec2 k,float amp,float phase,vec2 p,inout float h,inout vec2 d){
 float theta=dot(p,k)+phase;
 h+=amp*sin(theta);d+=k*amp*cos(theta);
}
void main(){
 vec2 p=position.xz;
 p*=1.+dot(p,p)*.00176;
 float h=0.;vec2 d=vec2(0.);
 ${fx}
 float x=p.x,a=p.y-centre(x),width=mix(7.,4.7,smoothstep(72.,76.,tm));
 float crest=exp(-sq(a/width));
 float lip=exp(-sq((a+.62)/2.82));
 float top=ridge(x);
 float steep=powerUp()*3.92;
 float lift=top*crest;
 float curl=lip*steep;
 // Analytic derivatives along the plunging front, including its overhang.
 float dy=d.y-lift*2.*a/(width*width);
 float dz=1.-2.*curl*(a+.62)/(2.82*2.82);
 float slope=.2511*cos(.27*x+.41*tm)+.244*cos(.61*x-tm)-.0048*x;
 float tilt=d.x+crest*(.394*cos(.39*x+tm*.56)+.546*cos(.84*x+.38*tm));
 normalWater=normalize(vec3(-tilt*dz+(dy-d.y)*slope,dz,-dy));
 surface=vec3(p.x,h+lift,p.y+curl);
 keel=(toKeel*vec4(surface,1.)).xyz;
 breaker=vec4(crest*powerUp(),lip*powerUp(),h,a);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(surface,1.);
}`
const oceanFragment=common+sky+windSlopes+`
varying vec3 surface,normalWater,keel;
varying vec4 breaker;
uniform float immersion;
uniform mat4 toSkiff;
uniform vec4 mastLight,sternTrail;
void main(){
 float hull=.96*(1.-.89*sq(keel.z/2.63))*clamp(.716+.495*(keel.y-.022*keel.z*keel.z),.59,1.07);
 float border=abs(keel.x)-hull;
 if(abs(keel.z)<2.663&&border<.009&&keel.y<.696+.022*sq(keel.z))discard;
 // Match the second hull's flared sides in its moving local frame. The
 // white fringe follows the waterline even while the mast rolls.
 vec3 boat=(toSkiff*vec4(surface,1.)).xyz;
 float contact=0.;
 if(abs(boat.x)<1.86&&abs(boat.z)<.96){
  float u=clamp((boat.y+.49-.22*sq(boat.x/1.71))/.71,0.,1.);
  float alongHull=abs(boat.x)/(1.71*(.84+.16*u));
  // Refine the height at the flared stem using its narrower lower beam.
  u=clamp((boat.y+.49-.22*sq(alongHull))/.71,0.,1.);
  alongHull=abs(boat.x)/(1.71*(.84+.16*u));
  float h=sq(alongHull);
  float bilge=clamp((boat.y+.61-.1*h)/(.12+.12*h),0.,1.);
  float tip=.04*clamp(12.*(1.-alongHull),0.,1.);
  float gap=abs(boat.z)-bilge*(tip+(.23+.35*u)*(1.-h));
  if(alongHull<1.&&gap<0.&&boat.y<.22+.22*h)discard;
  contact=(1.-smoothstep(.0,.32,abs(gap)))*(1.-smoothstep(.92,1.08,alongHull));
  contact*=1.-smoothstep(.21,.56,abs(boat.y+.11));
 }
 vec3 eye=normalize(cameraPosition-surface);
 float dist=length(surface-cameraPosition);
 float storm=powerUp(),rise=breaker.x;
 vec2 p=surface.xz+vec2(0.,surface.y*1.52);
 vec2 drift=vec2(.21,-.78)*tm;
 vec2 q=vec2(fbm(p*vec2(2.62,5.61)+drift),fbm(p*vec2(4.2,9.71)-drift));
 vec2 capillary=vec2(n(p*vec2(21.,43.)-drift*2.),n(p*vec2(32.,81.)+drift*2.));
 vec2 bump=(q-.48)*.51+(capillary-.5)*.084*(1.-smoothstep(4.,17.,dist));
 // Keep the displacement field shared with flotation. Small wavelets
 // disturb reflections and wrap over the increasingly vertical breaker.
 if(waveReady){
  vec2 slope=chopNormal(p+normalWater.xz*.19,tm);
  bump=mix(bump,slope*vec2(.289,.246),.75);
 }
 vec3 N=normalize(normalWater+vec3(bump.x,bump.y*rise,bump.y));
 if(dot(N,eye)<0.)N=-N;
 vec3 R=reflect(-eye,N);
 float glint=max(dot(R,sun),0.);
 float F=.031+.948*pow(1.-clamp(dot(N,eye),0.,1.),4.);
 float shore=smoothstep(.02,.66,breaker.z);
 vec3 deep=mix(vec3(.002,.028,.05),vec3(.021,.116,.147),.22+.78*shore);
 float sss=clamp(.28*shore+rise*.68,0.,1.)*pow(max(dot(-eye,sun),.0),2.);
 vec3 water=mix(deep,vec3(.052,.37,.325),sss);
 vec3 reflection=sky(R)*(.68+.19*smoothstep(-.012,.12,R.y));
 vec3 C=mix(water,reflection,F);
 C+=vec3(1.,.64,.35)*(1.8*pow(glint,338.)+.31*pow(glint,37.));
 // A broken path of light on facets facing the moving skiff. The signed
 // intensity switches from a warm call to the rescued boat's green reply.
 if(mastLight.w!=0.){
  vec3 ray=mastLight.xyz-surface;
  float rr=max(dot(ray,ray),.01);
  vec3 L=ray*inversesqrt(rr);
  float sparkle=pow(max(0.,dot(R,L)),83.);
  float sheen=pow(max(0.,dot(R,L)),14.);
  vec3 tint=mastLight.w>0.?vec3(1.,.55,.19):vec3(.18,.93,.79);
  C+=tint*abs(mastLight.w)*(.93*sparkle+.21*sheen)*smoothstep(.0,.17,L.y)/(1.+.017*rr);
 }
 C*=1.-.59*storm;
 // A darker face below the crest keeps the breaking water legible.
 float along=surface.x+.43*sin(surface.z*1.2+tm);
 vec2 flow=vec2(along,surface.y+tm*2.6);
 float spray=fbm(flow*vec2(3.2,.51)+q*1.66);
 float froth=fbm(p*1.32+drift+q*.96);
 float veil=pow(smoothstep(.49,1.,rise),2.);
 float lace=smoothstep(.314,.59,froth*.42+spray*.58);
 float tongue=smoothstep(.7,1.,rise+spray*.29-.081);
 vec3 front=vec3(.014,.093,.122)*(.5+rise*1.28)+vec3(.081,.21,.23)*spray*spray;
 front+=vec3(.24,.35,.365)*pow(spray,3.)*smoothstep(.05,.71,rise);
 C=mix(C,front,smoothstep(.016,.54,rise));
 float white=clamp(tongue*lace*.86+veil*(.18+.45*spray)+breaker.y*.16,0.,1.);
 float wake=(1.-smoothstep(0.,.42,abs(border)))*(1.-smoothstep(2.31,2.88,abs(keel.z)));
 // Two broken foam lines on the displaced sea itself. Length also
 // controls intensity, fading the wake in still water and at rest.
 float span2=dot(sternTrail.zw,sternTrail.zw);
 if(span2>.09){
  vec2 rel=surface.xz-sternTrail.xy;
  float trail=dot(rel,sternTrail.zw)/span2;
  if(trail>0.&&trail<1.&&dot(rel,rel)<span2+5.){
   float crosswake=length(rel-trail*sternTrail.zw);
   float reach=trail*sqrt(span2);
   float arm=abs(crosswake-.19-reach*.217+(froth-.5)*.24);
   float fan=1.-smoothstep(.025,.205+.21*trail,arm);
   float wash=(1.-smoothstep(.0,.34+.43*trail,crosswake))*(1.-trail);
   float wet=smoothstep(.09,16.,span2)*smoothstep(.0,.09,trail)*(1.-smoothstep(.38,1.,trail));
   contact+=(.84*fan+.37*wash)*wet*(1.-rise);
  }
 }
 white+=smoothstep(.61,.8,froth+.095*shore)*.54+smoothstep(.28,.65,froth)*(wake*.64+contact*.76);
 C=mix(C,vec3(.64,.79,.84)*(.51+.42*q.y+.13*capillary.x),min(1.,white));
 C=mix(C,sky(-eye)*(1.-storm*.63),smoothstep(19.,116.,dist)*.87);
 C=mix(C,vec3(.007,.062,.081),immersion);
 gl_FragColor=vec4(C,1.);
}`

// Spray leaves the crest in short ballistic sheets. Each particle fades to
// zero at its edge and at either end of its lifetime.
const sprayVertex=common+`
uniform float pixels;
varying float alpha;
void main(){
 float age=fract(position.z+tm*(.79+.31*position.y));
 float x=position.x+age*(1.14+position.y*1.43);
 float y=ridge(position.x)+age*(5.2+position.y*3.1)-age*age*10.6;
 float z=centre(x)+3.19+age*(4.+position.y*3.93);
 vec4 pos=modelViewMatrix*vec4(x,y,z,1.);
 alpha=smoothstep(69.,72.,tm)*sin(3.14159*age)*smoothstep(.58,2.,-pos.z);
 gl_PointSize=clamp(pixels*(.18+.75*position.y)/max(1.,-pos.z),1.,10.);
 gl_Position=projectionMatrix*pos;
}`
const sprayFragment=`
varying float alpha;
void main(){
 vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);
 gl_FragColor=vec4(.71,.91,.93,alpha*(1.-smoothstep(.005,1.,r))*.29);
}`

// Two deforming veils of torn water advect with the spray. Their bases
// overlap the geometric crest, and the rear layer receives less sun.
const veilVertex=common+`
varying vec3 particle;
void main(){
 float layer=step(.5,position.z);
 float h=position.y*10.;
 float x=position.x+h*.24;
 vec3 p=vec3(x,ridge(position.x)+h*.76,centre(x)+mix(.51,5.25,layer));
 particle=vec3(position.x,h,layer);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`
const veilFragment=common+`
varying vec3 particle;
void main(){
 float x=particle.x,h=particle.y,layer=particle.z;
 vec2 p=vec2(x-.69*tm,h+tm*(-1.75+layer*.47));
 p+=fbm(p*.67+vec2(.3,tm*.44))*1.12;
 float cloud=fbm(p*vec2(1.11,.63));
 float spray=fbm(p*vec2(4.65,2.1));
 float front=h+1.65*sin(1.1*x+tm*.68)*.32;
 float density=1.-smoothstep(-2.,4.,front+3.45-5.77*cloud-1.45*spray);
 density*=smoothstep(-5.,-.8,h)*smoothstep(68.,72.4,tm);
 vec3 c=mix(vec3(.116,.195,.23),vec3(.69,.827,.85),.27*spray+.75*cloud);
 gl_FragColor=vec4(c,density*(.65+.21*layer));
}`
const immersionFragment=noise+`
varying vec2 coord;
uniform float tm,veil;
void main(){
 vec2 p=coord*2.-1.;
 float t=tm-76.55;
 vec2 q=vec2(p.x*3.1,p.y*2.7-t*1.3);
 vec2 f=vec2(fbm(q+vec2(t*.3,0.)),fbm(q*1.87-vec2(.7*t,0.)));
 float a=fbm(q*1.76+f*3.8+t*1.23);
 float b=fbm(q*8.+f*5.4-t*3.6);
 float opacity=smoothstep(.02,.49,t+.24*a+.036*b-.17+.113*smoothstep(.43,.58,t));
 vec3 foam=vec3(.46,.69,.74)*smoothstep(.24,.83,a*.57+b*.43);
 vec3 deep=vec3(.009,.051,.067);
 vec3 shafts=vec3(.013,.18,.21)*a*pow(.7+p.y*.47,2.)*(.46+.76*f.x);
 vec3 col=mix(foam,deep+shafts,smoothstep(.24,1.08,t+b*.37));
 gl_FragColor=vec4(col*(1.-smoothstep(1.34,2.,t))*(1.-.24*dot(p,p)),opacity*veil);
}`
// Build directly in the XZ plane. Position alone drives the swell, including
// the analytic normals. Preserve the old diagonals, spacing and winding.
export function waterGrid(high:boolean){
 const res=high?450:242,row=res+1,step=90/res
 const xyz=new Float32Array(row*row*3)
 const faces=high?new Uint32Array(6*res*res):new Uint16Array(6*res*res)
 for(let y=0,k=0;y<row;y++){
  for(let x=0;x<row;x++){
   const a=y*row+x,b=a+row
   xyz[a*3]=x*step-45
   xyz[a*3+2]=y*step-45
   if(x===res||y===res)continue
   faces[k++]=a;faces[k++]=b;faces[k++]=a+1
   faces[k++]=b;faces[k++]=b+1;faces[k++]=a+1
  }
 }
 const grid=new T.BufferGeometry()
 grid.setAttribute('position',new T.BufferAttribute(xyz,3))
 grid.setIndex(new T.BufferAttribute(faces,1))
 grid.boundingSphere=new T.Sphere(new T.Vector3(),45*Math.SQRT2)
 return grid
}
export function openWater(scene:T.Scene,boat:T.Group,toSkiff:T.Matrix4,high:boolean,tm:{value:number},mastLight:T.Vector4,sternTrail=new T.Vector4(0,0,0,0)){
 const wall={value:-120},toKeel={value:new T.Matrix4()},immersion={value:0},pixels={value:0}
 const veil={value:1},uniforms={...windSea(!high),tm,veil,wall,toKeel,toSkiff:{value:toSkiff},mastLight:{value:mastLight},sternTrail:{value:sternTrail},immersion,pixels}
 const sea=new T.Mesh(waterGrid(high),new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader:oceanVertex,fragmentShader:oceanFragment}))
 sea.frustumCulled=false;scene.add(sea)
 const spray=new T.BufferGeometry(),pts=new Float32Array((high?17200:5900)*3)
 let seed=68;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<pts.length;i+=3){pts[i]=(rand()-.5)*54;pts[i+1]=rand();pts[i+2]=rand()}
 spray.setAttribute('position',new T.BufferAttribute(pts,3))
 const drops=new T.Points(spray,new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,vertexShader:sprayVertex,fragmentShader:sprayFragment}))
 drops.frustumCulled=false;scene.add(drops)
 const sheets=new T.Group()
 for(let j=0;j<2;j++){
  const plane=new T.PlaneGeometry(108,1,high?488:242,2)
  plane.translate(0,0,j)
  const mist=new T.Mesh(plane,new T.ShaderMaterial({vertexShader:veilVertex,fragmentShader:veilFragment,uniforms,side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true}))
  mist.frustumCulled=false;mist.renderOrder=3+j;sheets.add(mist)
 }
 scene.add(sheets);drops.renderOrder=5
 const submerge=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms,transparent:true,depthTest:false,depthWrite:false,
  vertexShader:'varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:immersionFragment}))
 scene.add(submerge);submerge.renderOrder=100;submerge.frustumCulled=false
 const float=flotation()
 return (time:number,dt:number,motion:number,under=-1)=>{
  veil.value=1-T.MathUtils.smoothstep(under,.06,1.14)
  sea.visible=under<0
  submerge.visible=time>76.31&&veil.value>0
  if(!sea.visible){drops.visible=sheets.visible=false;return}
  const dive=immersion.value=T.MathUtils.smoothstep(time,76.8,77.57)
  wall.value=Math.max(-120,-65+Math.max(0,time-67)*5.91)
  pixels.value=innerHeight*.076
  drops.visible=time>69&&dive<1
  sheets.visible=time>68&&dive<1
  float(boat,time,dt,motion)
  boat.updateMatrixWorld()
  toKeel.value.copy(boat.matrixWorld).invert()
 }
}
