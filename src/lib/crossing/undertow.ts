import * as T from 'three'
import {noise} from './ocean.ts'
import {strands} from './filaments.ts'

// World rays, in metres below the free surface. The light cone and the
// patches of churn travel at different speeds as the viewer descends.
const horizon=noise+`
varying vec3 ray;
uniform float time;
void main(){
 vec3 d=normalize(ray);
 float u=max(.01,d.y);
 vec2 slope=d.xz/(u+.085);
 vec2 p=cameraPosition.xz-cameraPosition.y*slope;
 float t=time;
 vec2 f=p*vec2(.65,1.67)+vec2(.41,-.49)*t;
 float froth=fbm(f*.67+vec2(.02,t*.2));
 float chop=fbm(f*2.7+froth*4.);
 float glow=fbm(p*.85+vec2(.095,t*.58)+.85*chop);
 float lens=smoothstep(.57,.905,u+.18*(froth+chop-1.));
 vec3 depth=vec3(.003,.019,.035)+vec3(.008,.082,.107)*smoothstep(-.26,.83,d.y);
 vec2 sun=slope-vec2(.25,-.68);
 float radius=dot(sun,sun);
 float beam=exp(-5.4*radius);
 float clear=exp(-.65*radius);
 float cell=pow(max(0.,glow*1.14+.15),3.);
 float wave=smoothstep(.11,.83,(1.-abs(glow-chop-.12)*2.)*froth*1.7);
 vec3 light=vec3(.16,.51,.575)*(.3+.81*cell)+vec3(.73,.98,.98)*(.135+.87*wave)*beam;
 vec3 sea=mix(depth,light,lens*(.35+.65*clear));
 sea+=vec3(.045,.19,.207)*pow(max(0.,.98-3.*abs(froth-.55)),5.)*clear*wave;
 // Faint cones of scattered light below the patch of open sky.
 vec2 q=sun/(1.+.84*length(sun));
 float az=atan(q.y,q.x);
 float rays=n(vec2(az*19.,t*.38))*.4+n(vec2(az*64.,t*.64))*.19+n(vec2(az*4.8,t*.25))*.75;
 sea+=vec3(.096,.29,.315)*pow(rays,2.)*smoothstep(.0,.55,radius)*exp(-.14*radius)*smoothstep(-.26,.6,d.y);
 float silt=fbm(d.xz*4.6-.23*t);
 sea=mix(sea,depth,.58*(1.-smoothstep(.18,.69,silt)));
 sea*=.78+.22*smoothstep(-.45,.41,d.y);
 sea+=(n(gl_FragCoord.xy)-.5)*.009;
 gl_FragColor=vec4(sea,1.);
}`

// View-facing ellipsoids in 3D clusters. Each fragment reconstructs the
// warped interface of an air pocket and its internal reflection.
function aeration(high:boolean,uniforms:{time:{value:number},tint:{value:T.Color},source:{value:T.Vector3}}){
 const count=high?2230:955
 const geometry=new T.InstancedBufferGeometry()
 const quad=new T.PlaneGeometry(2,2)
 geometry.setIndex(quad.index)
 geometry.setAttribute('position',quad.getAttribute('position'))
 const seeds=new Float32Array(count*4),info=new Float32Array(count*3)
 let state=254
 const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<count;i++){
  const air=i%5<2,vent=i<(high?130:65)
  // Rising columns of air shed from the hull and the sinking observer.
  const trail=rand()<.46
  const side=rand()<.5?-1:1,fall=rand()
  const x=air?side*(trail?.34+rand()*.32:.38+rand()*1.04):rand()*13-6.5
  const y=air?-6.5+fall*5.52:-7+fall*7
  const z=air?(trail?1.39+rand()*1.43:-2.2+rand()*3.43):rand()*10-6
  const size=air?.003+.023*rand()**3:.002+.005*rand()**2
  seeds.set(vent?[rand()-.5,rand()*4.18,rand()-.5,.002+.009*rand()**3]:[x,y,z,size],i*4)
  info.set([rand()*6.28,air?.55+rand()*.48:.04+rand()*.081,vent?2:air?1:0],i*3)
 }
 geometry.setAttribute('initial',new T.InstancedBufferAttribute(seeds,4))
 geometry.setAttribute('drift',new T.InstancedBufferAttribute(info,3))
 geometry.instanceCount=count
 const material=new T.ShaderMaterial({depthWrite:false,transparent:true,uniforms,
  vertexShader:`
   attribute vec4 initial;attribute vec3 drift;uniform float time;uniform vec3 source;
   varying vec2 uv0;varying vec3 heightFade;
   void main(){
    float phase=drift.x+time*(1.9+drift.y);
    vec3 loc=initial.xyz+vec3(.11*sin(phase)+.09*time,drift.y*time,.124*cos(phase*.83));
    // Released at the historical position of the falling light, never
    // dragged back down with it. Gas rises in a widening helical trail.
    float vent=1.;
    if(drift.z>1.5){
     float age=time-initial.y;
     float a=max(0.,age);
     loc=source+vec3(-a*.245,.11+1.53*a,-a*.704);
     loc.xz+=initial.xz*(.08+.45*a)+vec2(sin(phase),cos(phase))*(.06+.05*a);
     vent=smoothstep(.0,.11,age)*(1.-smoothstep(.75,1.26,age));
    }
    vec4 center=modelViewMatrix*vec4(loc,1.);
    float alpha=smoothstep(.0,.5,-loc.y)*smoothstep(.14,.57,-center.z)*(1.-smoothstep(3.,9.,-center.z));
    float size=initial.w*(1.+.047*sin(phase*3.));
    center.xy+=position.xy*vec2(size,size*(1.-min(drift.z,1.)*(.155+.095*sin(phase*4.))));
    center.x+=position.y*.15*size*cos(phase);
    gl_Position=projectionMatrix*center;
    uv0=position.xy;heightFade=vec3(vent*alpha,min(drift.z,1.),1.-smoothstep(.0,.87,length(loc-source)));
   }`,
  fragmentShader:`
   uniform vec3 tint;varying vec2 uv0;varying vec3 heightFade;
   void main(){
    float r=dot(uv0,uv0);
    if(r>1.||heightFade.x<=.0)discard;
    vec3 N=vec3(uv0,sqrt(max(.0,1.-r)));
    float gleam=pow(max(.0,dot(N,vec3(-.25,.78,.572))),17.);
    float edge=smoothstep(.2,.96,r);
    float base=pow(max(0.,-.9*N.y+.18*N.z),4.);
    vec3 color=vec3(.002,.021,.036)+vec3(.64,.89,1.)*(gleam+base+.42*edge);
    color+=tint*heightFade.z*(.3+base+edge);
    color=mix(vec3(.44,.8,.82)+heightFade.z*tint*.9,color,heightFade.y);
    float a=mix(.53*(1.-r),.22+.53*edge+.7*gleam+.49*base,heightFade.y);
    gl_FragColor=vec4(color,a*heightFade.x*(1.-smoothstep(.86,1.,r)));
   }`
 })
 const points=new T.Mesh(geometry,material)
 points.renderOrder=10;points.frustumCulled=false
 return points
}

const smooth=T.MathUtils.smoothstep
const V=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)

// The first glimpse of the thing in the woods. Fibre bundles fold over one
// another at different rates while the exposed filaments trail in the current.
function watcher(high:boolean,time:{value:number}){
 const weave=strands(),root=new T.Group()
 root.name='The watcher'
 const count=high?114:61
 for(let k=0;k<count;k++){
  const a=k*2.39996,core=k<count*.58
  const spread=core?.32+.27*Math.sin(a*7)**2:.77+1.62*Math.sin(1.71*k)**2
  const twist=core?2.45:.47*Math.cos(k)
  const knots=Array.from({length:13},(_,i)=>{
   const u=i/12,dir=a+twist*u+.29*Math.sin(u*6.28+k)
   const r=.134+spread*u
   return V(Math.cos(dir)*r+.42*u*u,Math.sin(dir)*r*(.78+.22*Math.sin(a*4))-.27*u*u,
      -.08-.14*Math.sin(6*u+a)-.45*u-.58*u*Math.sin(k*5))
  })
  const thickness=core?.033+.022*Math.sin(a*4)**2:.012+.05*Math.sin(k*4)**2
  weave.add(knots,high?42:25,high?7:5,u=>thickness*(1-.94*u**3),k%5?0x07121b:0x18272c,.085)
 }
 const cords=new T.Mesh(weave.build(),new T.ShaderMaterial({
  uniforms:{time},vertexColors:true,
  vertexShader:`
   uniform float time;
   varying vec3 v,n,tone;
   void main(){
    float phase=3.1*time+position.y*4.+position.x*1.6;
    vec3 loc=position+uv.y*uv.y*vec3(.11*sin(phase),.13*cos(phase*1.2),.2*sin(phase+2.));
    vec4 p=modelViewMatrix*vec4(loc,1.);
    n=normalMatrix*normal;v=-p.xyz;tone=color;
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   varying vec3 v,n,tone;
   void main(){
    vec3 N=normalize(n),V=normalize(v);
    float edge=pow(1.-abs(dot(N,V)),2.);
    float reflection=pow(max(0.,dot(N,normalize(V+vec3(.34,.91,-.65)))),12.);
    vec3 col=vec3(.008,.025,.038)+tone+.28*vec3(.32,.68,.78)*(edge+reflection);
    gl_FragColor=vec4(mix(col,vec3(.024,.121,.156),smoothstep(2.,6.,length(v))),1.);
   }`
 }))
 const core=new T.Mesh(new T.SphereGeometry(.226,40,28),new T.ShaderMaterial({
  uniforms:{time},vertexShader:`
   varying vec3 v,eyeNormal;varying vec3 local;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    eyeNormal=normalMatrix*normal;v=-p.xyz;local=normalize(position);
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:noise+`
   varying vec3 v,eyeNormal,local;
   uniform float time;
   void main(){
    vec3 N=normalize(eyeNormal),V=normalize(v);
    vec3 dir=normalize(local);
    float edge=pow(1.-abs(dot(N,V)),1.9);
    float a=smoothstep(4.44,5.25,time)*(1.-smoothstep(6.07,6.45,time));
    vec2 p=dir.xy;
    float fold=fbm(p*8.);
    float lid=abs(p.y+.074*p.x+.02*(fold-.5))+.47*p.x*p.x;
    float shutter=smoothstep(-.02,.024,.57*a-lid);
    vec2 gaze=.092*vec2(sin(time*6.),cos(time*3.1))*(1.-smoothstep(5.,5.72,time));
    vec2 uv=p-gaze;
    float phase=atan(uv.y,uv.x);
    float r=length(uv);
    vec2 fibre=vec2(phase*18.+.7*fold,r*3.1);
    float flare=n(fibre)*.37+.65*n(fibre*2.7)+.21*n(fibre*4.8);
    float pupil=.28-.128*smoothstep(5.,5.65,time);
    float slit=length(uv*vec2(1.33,.79));
    float inner=smoothstep(pupil-.017,pupil+.008,slit+.009*flare);
    float stop=1.-smoothstep(.38,.57,r+.081*fold);
    float fire=pow(flare,2.)*(.44+1.6*stop);
    vec3 iris=mix(vec3(.32,.021,.003),vec3(1.,.51,.1),fire*.52);
    iris=inner*(iris*(.34+stop*fire)+vec3(.82,.26,.04)*exp(-17.*abs(pupil-slit)));
    vec3 dark=vec3(.003,.011,.018);
    vec3 skin=mix(dark,vec3(.087,.113,.132),fold*fold);
    float line=1.-smoothstep(.0,.04,abs(.57*a-lid));
    skin+=vec3(.22,.047,.021)*line*fold;
    vec3 col=mix(skin,dark+iris,shutter*smoothstep(.4,.8,dir.z));
    vec3 R=reflect(-V,N);
    float rim=pow(max(0.,dot(R,normalize(vec3(.4,.94,.18)))),16.);
    float fleck=pow(max(0.,dot(R,normalize(vec3(-.57,.71,.3)))),105.);
    col+=vec3(.39,.89,.98)*(edge*.42+fleck+rim*(.17+.54*shutter)*smoothstep(.11,.83,fold));
    gl_FragColor=vec4(col,1.);
   }`
 }))
 core.scale.z=.82
 root.add(cords,core)
 return root
}

export const underAt=77.14,endAt=underAt+6.6
export function undertow(scene:T.Scene,c:T.PerspectiveCamera,boat:T.Group,lamp:T.Group,light:T.PointLight,high:boolean){
 const shot=new T.Group();shot.name='Undertow'
 const time={value:0},tint={value:new T.Color()},source={value:lamp.position}
 const uniforms={time,tint,source}
 const sky=new T.Mesh(new T.SphereGeometry(80,24,16),new T.ShaderMaterial({
  uniforms,depthWrite:false,side:T.BackSide,
  vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:horizon
 }))
 sky.renderOrder=-5
 // Seal the underside between the floorboards. It follows the original
 // rib spacing and the gunwale profile of the open skiff above.
 const sole=new T.PlaneGeometry(1,1,16,56),p=sole.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i)*2,z=p.getY(i)*5.35
  p.setXYZ(i,.652*x*(1-.89*(z/2.63)**2),-.09-.14*(1-Math.abs(x))+.022*z*z,z)
 }
 sole.computeVertexNormals()
 const keel=new T.Mesh(sole,new T.MeshStandardMaterial({color:0x191918,side:T.DoubleSide}))
 const root=watcher(high,time)
 const curtain=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  transparent:true,depthWrite:false,depthTest:false,uniforms:{time},
  vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`uniform float time;
   void main(){gl_FragColor=vec4(.002,.011,.018,smoothstep(5.78,6.53,time));}`
 }))
 curtain.frustumCulled=false;curtain.renderOrder=105
 const mist=aeration(high,uniforms)
 shot.add(sky,mist,root,curtain)
 shot.visible=false
 boat.add(keel);keel.visible=false
 scene.add(shot)
 const focus=new T.Vector3()
 const cold=new T.Color(0x55ffe5),warm=new T.Color(0xff913b)
 return (seconds:number,answered:boolean,reduced:boolean,mild:boolean)=>{
  if(!shot.visible){
   shot.visible=true;keel.visible=true
   // The lamp broke free as the vessel rolled. Reparent it once, behind
   // the opaque whitewater, keeping the actual glass and metalwork.
   shot.add(lamp);lamp.name='Drifting lantern'
  }
  const t=T.MathUtils.clamp(seconds,0,endAt-underAt)
  const motion=reduced?0:1,portrait=1-smooth(c.aspect,.54,1.15)
  time.value=t
  const descent=1-Math.exp(-1.36*t)
  c.position.set(-.04-.33*Math.sin(.82*t)*motion,-1.56-1.6*descent-.264*t,2.13+.447*t)
  const pitch=.69+.193*motion*smooth(t,.23,2.51)-.23*motion*smooth(t,2.5,4.42)
  focus.copy(c.position);focus.y+=Math.tan(pitch);focus.z-=1
  c.lookAt(focus)
  c.rotateZ(motion*(-.38*Math.exp(-t*1.25)+.097*Math.sin(1.33*t)))
  c.fov=58+portrait*22+motion*9*Math.exp(-1.4*t)
  c.updateProjectionMatrix()
  sky.position.copy(c.position)
  boat.rotation.set(.16+.11*Math.cos(t*1.83),.69+.17*t,2.34+.78*smooth(t,.21,2.61)+.09*Math.sin(t*2.1))
  boat.position.set(.56*t-.82,.27+.074*Math.cos(3.2*t),.41-.34*t)
  const slip=t-.45*(1-Math.exp(-t/.45))
  lamp.position.set((.245*t-1.02+.103*Math.cos(t*2.2))*(1-.29*portrait),-.28-.98*slip,.52+.704*t)
  lamp.rotation.set(.48+.26*Math.cos(t*1.73),.39+.92*t,.43*Math.cos(t*1.26)-.88*Math.sin(t*1.77),'ZXY')
  tint.value.copy(answered?cold:warm);light.color.copy(tint.value)
  light.intensity=.086+.08*Math.exp(-(((t-3.54)*3)**2))
  const wake=smooth(t,3.8,5.75)
  root.visible=!mild&&t>=2.7
  root.position.set(-6.3+6.28*smooth(t,2.7,5.14),-1.56-1.91*wake,1.02+2.18*wake)
  root.rotation.set(.695,.07*Math.cos(t),-.72+.38*t)
 }
}
