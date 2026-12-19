import * as T from 'three'
import {windSea,windSlopes} from './sea-slope.ts'

// A fictional coastline. The sea is in the same metre coordinate system as
// the boats, so a change of viewpoint moves the waterline against the pier.
export const tide=-4.5
// Keep the float and the displaced vertices on the very same wave trains.
const trains=[
 [.36,1.24,1.75,.064],[-.72,.67,1.04,.031],
 [.82,2.98,2.64,.017],[1.67,-4.16,2.87,.008]
]
export function waterline(x:number,z:number,t:number){
 let level=0
 for(let i=0;i<trains.length;i++){
  const k=trains[i]
  level+=k[3]*Math.sin(k[0]*x+k[1]*z+k[2]*t)
 }
 return level
}
// A cast stays on one triangle even while the rod and camera move.
// Locate it once on the same stretched grid the vertex shader displaces.
const seas=new WeakMap<T.Object3D,T.PlaneGeometry>()
export function floatSite(frame:T.Group,x:number,z:number){
 const sea=seas.get(frame)
 if(!sea)return (t:number,slope:T.Vector2)=>{slope.set(0,0);return waterline(x,z,t)}
 const n=sea.parameters.widthSegments,row=n+1,p=sea.attributes.position
 const col=(at:(i:number)=>number,q:number)=>{
  let lo=0,hi=n
  while(lo+1<hi){
   const mid=(lo+hi)>>1
   if(at(mid)<=q)lo=mid
   else hi=mid
  }
  return lo
 }
 const k=col(j=>p.getZ(j*row),z)*row
 const z0=p.getZ(k),z1=p.getZ(k+row),v=(z-z0)/(z1-z0)
 const across=(i:number)=>T.MathUtils.lerp(p.getX(k+i),p.getX(k+row+i),v)
 const j=k+col(across,x)
 const east=p.getX(j+1),south=p.getX(j+row)
 const diagonal=T.MathUtils.lerp(east,south,v)
 const first=x<=diagonal
 const corner=p.getX(first?j:j+row+1)
 const u=first?(x-diagonal)/(corner-east):(x-diagonal)/(corner-south)
 // The contact height and both gradients share just three wave evaluations.
 return (t:number,slope:T.Vector2)=>{
  const e=waterline(east,z0,t),s=waterline(south,z1,t),a=waterline(corner,first?z0:z1,t)
  const dx=first?(a-e)/(corner-east):(a-s)/(corner-south)
  slope.set(dx,(s-e-dx*(south-east))/(z1-z0))
  return T.MathUtils.lerp(e,s,v)+u*(a-(first?e:s))
 }
}
// One disturbance per window. No extra pass or transparent coplanar ring.
const floats=new WeakMap<T.Object3D,T.Vector4>()
export function floatWake(frame:T.Object3D){
 let v=floats.get(frame)
 if(!v){v=new T.Vector4(0,0,0,0);floats.set(frame,v)}
 return v
}
function grain(){
 const dim=256,data=new Uint8Array(dim*dim*4)
 let seed=812
 for(let i=0;i<data.length;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  data[i]=seed>>>24
 }
 const tex=new T.DataTexture(data,dim,dim)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.generateMipmaps=true
 tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true
 return tex
}

const common=`
varying vec3 world;
uniform sampler2D field;
uniform float time,dusk;
uniform vec3 origin;
const vec3 sun=vec3(.2365,.110,-.9654);
float n(vec2 p){
 vec2 a=floor(p),b=fract(p);
 return texture2D(field,(a+b*b*(3.-2.*b)+.5)/256.).r;
}
float wisps(vec2 p){
 mat2 r=mat2(1.71,1.08,-1.08,1.71);
 float s=.51*n(p);p=r*p;
 s+=.255*n(p);p=r*p;
 s+=.128*n(p);p=r*p;
 s+=.064*n(p);p=r*p;
 return s+.032*n(p);
}
vec3 sky(vec3 d){
 float y=clamp(d.y,0.,1.);
 float a=length(d-sun);
 float halo=exp(-a*3.9);
 vec3 c=mix(vec3(2.15,1.46,1.10),vec3(.083,.32,.78),1.-exp(-y*8.9));
 c+=halo*vec3(2.52,1.015,.238);
 vec3 night=mix(vec3(.11,.087,.174),vec3(.007,.017,.068),1.-exp(-y*7.2));
 c=mix(c,night+vec3(.076,.15,.235)*exp(-a*7.),dusk);
 return c;
}
`
const output=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
const sky=common+`
void main(){
 vec3 d=normalize(world-cameraPosition);
 float a=length(d-sun);
 float y=max(.001,d.y);
 vec3 c=sky(d);
 float angle=atan(d.x,-d.z);
 vec2 p=vec2(d.x,-d.z)*1.72/(y+.093);
 p.x+=time*.016;
 float cover=wisps(p*.45+vec2(4.,2.));
 float fine=wisps(p*1.52+vec2(2.,time*.019));
 float cloud=smoothstep(.49,.72,.56*cover+.44*fine)*smoothstep(.007,.13,y);
 float rim=smoothstep(.31,.6,fine)*(1.-smoothstep(.59,.77,cover));
 float glint=exp(-a*4.3);
 vec3 silver=vec3(1.34,1.2,1.13)+vec3(3.9,2.1,1.)*glint;
 vec3 mass=mix(silver+rim*vec3(1.6,1.42,1.14),vec3(.56,.55,.72),smoothstep(.5,.91,cover));
 mass=mix(mass,vec3(.015,.021,.048)+vec3(.10,.119,.187)*glint*rim,dusk);
 vec2 cell=vec2(angle,y)*231.;
 vec2 f=fract(cell)-.5;
 vec4 stars=texture2D(field,(floor(cell)+.5)/256.);
 float star=1.-smoothstep(.012,.14,length(f-(stars.gb-.5)*.64));
 c+=dusk*step(.981,stars.r)*star*smoothstep(.12,.29,y)*stars.a*1.5;
 c=mix(c,mass,cloud*.94);
 float sunDisc=1.-smoothstep(.024,.026,a);
 float moon=1.-smoothstep(.015,.0167,a);
 float maria=n(d.xy*244.)*.3+.7;
 c+=mix(vec3(1.,.73,.42)*(sunDisc*11.+exp(-a*29.)*4.4),
        vec3(.82,.93,1.)*(moon*maria*2.7+.31*exp(-a*43.)),dusk)*(1.-.91*cloud);
 // Low ridges leave a strip of clear horizon between the two headlands.
 float h=.008+smoothstep(.125,.63,abs(angle+.025))*(.023+.113*wisps(vec2(angle*16.,13.)));
 vec3 ridge=mix(vec3(.85,.83,.88),vec3(.022,.035,.075),dusk);
 c=mix(c,ridge+glint*vec3(.8,.37,.09)*(1.-dusk),1.-smoothstep(h-.001,h+.001,d.y));
 float coast=h*.47+.019*wisps(vec2(angle*31.,18.));
 c=mix(c,mix(vec3(.29,.385,.48),vec3(.007,.014,.026),dusk),1.-smoothstep(coast-.0009,coast,d.y));
 float lights=texture2D(field,vec2(angle*1.54,.51)).b;
 c+=vec3(2.,.98,.41)*dusk*smoothstep(.69,.94,lights)*exp(-abs(d.y-.0015)*1120.);
 if(d.y<0.)c=mix(vec3(.51,.68,.77),vec3(.019,.046,.09),dusk);
 gl_FragColor=vec4(c,1.);
`+output

const waves=common+windSlopes+`
varying vec2 tilt;
varying vec4 projected;
uniform sampler2D reflection;
uniform vec4 wake;
void main(){
 vec3 ray=world-cameraPosition;
 vec3 view=normalize(ray);
 vec2 xy=(world-origin).xz;
 vec2 p=xy*vec2(.93,1.86);
 vec2 drift=time*vec2(.19,-.805);
 vec2 choppy=texture2D(field,(p*1.61+drift)/256.).gb-.5;
 choppy+=.67*(texture2D(field,(p*3.15-drift*2.04+xy.x*.124)/256.).ra-.5);
 choppy+=.45*(texture2D(field,(p*7.+drift*4.3)/256.).gb-.5);
 choppy+=.26*(texture2D(field,(p*13.9-drift*9.3)/256.).ra-.5);
 // Preserve the procedural surface behind a slow or unavailable image.
 if(waveReady)choppy=mix(choppy,chopNormal(xy,time),.84);
 // Filter the narrowest glints at grazing angles. The float launches
 // two trains of capillary waves when it lands and as the line goes taut.
 float footprint=length(fwidth(xy));
 vec2 slope=tilt+vec2(.193,.249)*choppy;
 float froth=0.;
 if(wake.w>0.&&dot(xy-wake.xy,xy-wake.xy)<10.){
  vec2 delta=xy-wake.xy;
  float dist=length(delta);
  float q=dist+.023*choppy.y;
  vec2 gap=q-vec2(.04,.018)-vec2(.98,1.19)*vec2(wake.z,wake.z-.84);
  float radius=.052+min(.065,.65*footprint);
  vec2 rings=exp(-abs(gap)*2.65)*smoothstep(vec2(-.84),vec2(-.05),gap);
  rings.y*=smoothstep(.84,.9,wake.z);
  float ripple=dot(sin(43.*gap),rings)*wake.w*(1.-smoothstep(.078,.19,footprint));
  slope+=.14*ripple*delta/max(.04,dist);
  vec2 foam=1.-smoothstep(vec2(0.),vec2(radius),abs(gap));
  float crown=1.-smoothstep(.025,.19,dist);
  float burst=exp(-6.*wake.z)+step(.84,wake.z)*exp(-6.*abs(wake.z-.84));
  froth=wake.w*(dot(foam,rings)*clamp(.65+choppy.x,.15,.96)+crown*burst);
 }
 vec3 normal=normalize(vec3(slope.x,1.,slope.y));
 vec3 r=reflect(view,normal);
 float fresnel=.021+.963*pow(1.-clamp(dot(-view,normal),.0,1.),5.);
 float caustic=.45+.35*choppy.y+.15*n(xy*.43);
 vec3 water=mix(vec3(.016,.253,.309)*caustic,vec3(.003,.012,.033),dusk);
 // Backlit crests take on more of the colour of the shallow water.
 float crest=smoothstep(.011,.102,world.y-origin.y+4.5);
 float back=clamp(dot(view,sun),0.,1.);
 water+=vec3(.01,.106,.101)*crest*(.36+back*back)*(1.-.94*dusk);
 // Let the brightest ridges break into streaks aligned with the wind.
 // Use existing slopes and grain. Fade them before subpixel aliasing.
 float spray=smoothstep(.52,.96,crest+.94*tilt.y+.32*choppy.x);
 float lace=smoothstep(.32,.68,caustic+.36*choppy.x);
 float whitecap=spray*(.092+.62*lace)*(1.-smoothstep(.14,.72,footprint));
 water+=crest*crest*vec3(.008,.113,.148)*(.17+.52*back)*(1.-.81*dusk);
 vec3 c=mix(water,.47*sky(r)*vec3(.59,.87,1.),fresnel);
 float a=length(r-sun);
 vec3 glitter=mix(vec3(8.5,4.23,1.64),vec3(1.09,1.96,2.86),dusk);
 float blur=smoothstep(.04,.7,footprint);
 float glint=1.-smoothstep(.003,.073+.058*blur,a);
 c+=glitter*(exp(-a*16.)*.34+glint*mix(1.91,.73,blur));
 // Broadband reflections of the sea wall and of the revolving harbour light.
 float x=xy.x*(37./max(1.,-xy.y))+choppy.x*1.34;
 float jetty=(1.-smoothstep(-7.9,-6.2,x))*smoothstep(-42.,-33.,xy.y);
 float tower=exp(-abs(x+10.)*1.47);
 c*=1.-jetty*(.35+.53*tower)*(1.-smoothstep(-31.,-11.,xy.y+choppy.y*3.));
 float blink=pow(max(0.,cos(time*.93-.42)),12.);
 vec2 uv=projected.xy/projected.w*.5+.5;
 uv+=vec2(normal.x*.049,normal.z*.141)*min(1.,.017*length(ray));
 vec4 pier=texture2D(reflection,clamp(uv,.001,.999));
 float glare=min(1.,2.*abs(uv.x-.5));
 float sheen=.52*(1.-smoothstep(.97,1.,glare))*(1.-smoothstep(-2.,-.3,xy.y));
 c=c*(1.-pier.a*sheen)+pier.rgb*sheen*.87;
 c+=vec3(1.85,.56,.11)*dusk*jetty*(.65+blink)*tower*max(.0,choppy.y+.18);
 c=mix(c,mix(vec3(.69,.94,.98),vec3(.052,.15,.20),dusk),whitecap);
 c=mix(c,mix(vec3(1.09,1.42,1.38),vec3(.12,.23,.27),dusk),min(1.,froth));
 c=mix(c,mix(vec3(.61,.73,.77),vec3(.017,.044,.08),dusk),smoothstep(74.,230.,length(ray)));
 gl_FragColor=vec4(c,1.);
`+output
const finish=`
 vec4 w=modelMatrix*vec4(p,1.);
 world=w.xyz;
 gl_Position=projectionMatrix*viewMatrix*w;
`
const swell=`
 varying vec2 tilt;
 varying vec4 projected;
 void swell(inout vec3 p,vec2 k,float rate,float a){
   float phase=dot(k,position.xz)+rate*time;
   p.y+=a*sin(phase);
   tilt-=a*k*cos(phase);
 }
 void main(){
  vec3 p=position;
  tilt=vec2(0.);
  ${trains.map(([x,z,rate,a])=>`swell(p,vec2(${x},${z}),${rate},${a});`).join('\n  ')}
`+finish+'projected=gl_Position;}'
export function horizon(root:T.Group,lite:boolean,reflection:T.Texture){
 const uniforms={...windSea(lite),wake:{value:floatWake(root.parent??root)},reflection:{value:reflection},time:{value:0},dusk:{value:0},field:{value:grain()},origin:{value:root.getWorldPosition(new T.Vector3())}}
 function surface(geometry:T.BufferGeometry,fragment:string,vertex:string){
  const material=new T.ShaderMaterial({uniforms,fragmentShader:fragment,
   vertexShader:'varying vec3 world; uniform float time;'+vertex})
  const m=new T.Mesh(geometry,material)
  root.add(m);m.layers.set(1);m.raycast=()=>{}
  return m
 }
 // An enormous physical billboard can straddle the eye plane during a
 // pan. Its clipped vertices then lose depth precision. Reconstruct the
 // view ray on a screen quad, including off-axis projections for panels.
 const dome=surface(new T.PlaneGeometry(2,2),sky,`
 void main(){
  vec4 ray=inverse(projectionMatrix)*vec4(position.xy,0.,1.);
  world=cameraPosition+transpose(mat3(viewMatrix))*ray.xyz/ray.w;
  gl_Position=vec4(position.xy,.9999998,1.);
 }`)
 dome.frustumCulled=false;dome.material.depthWrite=false;dome.renderOrder=5
 const count=lite?64:128
 const sea=new T.PlaneGeometry(1,1,count,count).rotateX(-Math.PI/2)
 const v=sea.attributes.position
 for(let i=0;i<v.count;i++){
  const u=v.getX(i)*2,d=.5-v.getZ(i)
  // Concentrate the tessellation in front of the glass and around the moorings.
  v.setXYZ(i,u*(12+38*u*u+221*d*d),0,-.08-35*d-188*d*d*d)
 }
 const water=surface(sea,waves,swell);water.position.y=tide
 seas.set(root.parent??root,sea)
 water.renderOrder=3
 return (t:number,dusk:number)=>{uniforms.time.value=t;uniforms.dusk.value=dusk}
}
