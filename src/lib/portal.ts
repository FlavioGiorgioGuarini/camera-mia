import * as T from 'three'
import {beads,impulses,silver,waveVertex} from './mercury.ts'
import {reach,liquidLayer} from './sluice.ts'
import {liquidPicker} from './liquid-picker.ts'

// A view through the mercury, authored entirely in this material. Nothing from
// the campaign (including its audio and sky shaders) is needed in the studio.
const fragment=`
varying vec2 st;
varying vec3 world,screen;
varying vec4 slope;
varying vec2 wakeSlope;
uniform float time,approach,dive;
uniform vec3 opening;
${silver}
float hash(vec2 p){
 vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
float noise2(vec2 p){
 vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),
            mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
}
float weather(vec2 p){
 mat2 m=mat2(1.72,1.18,-1.18,1.72);
 float f=.5*noise2(p);p=m*p;
 f+=.25*noise2(p);p=m*p;
 f+=.125*noise2(p);p=m*p;
 f+=.0625*noise2(p);
 #ifndef LIGHT
 f+=.03125*noise2(m*p);
 #endif
 return f;
}
// The distant signal boat glimpsed here becomes the second skiff of the
// prologue. Work in its own coordinates so hull, rigging and lamp roll
// together. Only the water below the hull carries its broken reflection.
vec3 signalBoat(vec2 p,vec3 view,float pixel){
 vec2 q=(p-vec2(.082,-.014))/.024;
 if(abs(q.x)>2.35||abs(q.y)>3.82)return view;
 float swell=1.73*time+.2;
 float roll=.077*sin(swell)+.036*sin(time*2.35);
 float crest=.109*sin(swell-.91);
 float waterline=q.y-crest;
 q.y=waterline;
 q=mat2(1.,-roll,roll,1.)*q;
 float aa=clamp(pixel/.024,.018,.38);
 float edge=abs(q.x)/1.71;
 float top=.23+.22*edge*edge;
 float cut=waterline+.047*sin(4.5*q.x+time*2.1);
 float hull=max(edge+.16*(top-q.y)-1.,q.y-top);
 float stay=abs(abs(q.x)-.96*(2.13-q.y));
 float mast=min(abs(q.x)-.035,stay-.017);
 float rig=max(mast,max(-q.y,q.y-2.27));
 float cloth=max(max(q.x+.052,-1.46-q.x),max(.36-q.y,q.y-2.031-1.08*q.x));
 vec3 sail=vec3(.043,.075,.103)*(.93+.26*sin(q.x*4.+time));
 view=mix(view,sail,1.-smoothstep(-aa,aa,cloth));
 vec2 bulb=q-vec2(0.,2.4);
 float lamp=max(abs(bulb.x)-.156,abs(bulb.y)-.226);
 float solid=min(min(rig,lamp),hull);
 float afloat=smoothstep(-aa,aa,cut);
 view=mix(view,vec3(.009,.015,.022),(1.-smoothstep(-aa,aa,solid))*afloat);
 float halo=dot(bulb,bulb);
 float pulse=.89+.11*sin(time*1.1);
 vec3 light=vec3(1.,.51,.157)*pulse;
 view+=light*(3.3*exp(-halo/(.019+aa*aa))+.24*exp(-halo*3.1));
 if(cut<0.){
  float wave=noise2(vec2(q.x*2.,waterline*8.+time*1.72));
  float shimmer=abs(q.x+.52*(wave-.5)+roll*2.4);
  view+=light*(.28+wave)*exp(-shimmer*4.6+cut*.75)*smoothstep(.41,.78,wave)
    *smoothstep(-3.82,-2.61,waterline);
 }
 return view;
}
vec3 passage(vec2 p){
 float t=time*.12;
 float h=p.y;
 vec2 beam=p-vec2(-.081,.043);
 float d=length(beam);
 float glow=exp(-d*10.);
 vec3 sun=vec3(1.,.43,.115);
 vec3 rim=vec3(.113,.24,.31)+sun*(glow*1.14+.15);
 float skyHeight=max(0.,h);
 vec3 sky=mix(rim,vec3(.003,.012,.034),1.-exp(-skyHeight*11.));
 vec2 wind=vec2(t*.3,t*.15);
 if(h>-.004){
  float cloud=weather(p*vec2(6.7,17.4)+wind);
  float veil=smoothstep(.35,.68,cloud)*smoothstep(.007,.082,h);
  sky=mix(sky,vec3(.012,.026,.043)+sun*(.23*glow),veil);
  sky+=sun*(.013/(.003+d)+6.*(1.-smoothstep(.013,.016,d)))*(1.-veil);
  // A pair of receding headlands frames the channel to the prologue.
  float ridge=noise2(vec2(p.x*19.,1.))*.57+noise2(vec2(p.x*59.,4.))*.26;
  float coast=smoothstep(.065,.24,abs(p.x+.052))*(.007+.045*ridge);
  sky=mix(vec3(.021,.046,.054)+sun*glow*.21,sky,smoothstep(coast-.002,coast+.002,h));
  sky*=.29+.71*smoothstep(coast*.44-.003,coast*.44,h);
  if(h>.002)return sky;
 }
 float z=max(.0001,-h);
 float v=1./(z+.074);
 vec2 q=vec2(p.x*3.1*v,1.24*v);
 float w=weather(q+vec2(.01,-t*2.9));
 float glints=noise2(q*vec2(4.,2.)+vec2(w*7.,t*6.));
 float shine=exp(-abs(beam.x+.094*(w-.47))*4.3/(z+.052));
 vec3 sea=mix(vec3(.003,.013,.022),vec3(.11,.24,.34),smoothstep(.31,.77,w));
 sea+=sun*shine*(.82+4.33*smoothstep(.44,.9,glints))*smoothstep(.27,.53,w);
 sea+=vec3(.30,.54,.66)*smoothstep(.73,1.03,w+.24*glints);
 sea=mix(sea,rim*.44,exp(-z*58.));
 return mix(sea,sky,smoothstep(-.003,.002,h));
}
void main(){
 vec2 p=st*vec2(1.,1.83);
 float h=length(p*vec2(1.,.817));
 float t=time*.79+dive*2.;
 vec2 slope2=slope.xy;
 // Only the smallest capillary waves are finer than the displacement grid.
 float cap=sin(21.*p.x+t+3.*sin(9.*p.y-time));
 float weave=5.*p.x-t;
 vec2 fine=.017*vec2(cap,cos(27.*p.y-t+cap*1.4))+
    .00265*cos(29.*p.y+3.7*sin(weave)+1.2*t)*vec2(18.5*cos(weave),29.);
 #ifndef LIGHT
 fine+=.008*vec2(cos(74.*p.y+time+cap),sin(61.*p.x-t+cap));
 #endif
 // Micro-ripples inherit the same pinned boundary in both quality tiers.
 slope2+=slope.w*fine;
 float d=0.,drift=0.,band=0.;
 if(dive>.48){
  vec2 point=screen.xy/screen.z*vec2(opening.z,1.);
  float a=atan(point.y,point.x+.00001);
  float u=opening.x;
  float k=1.+.067*sin(3.*a+4.*u)+.042*cos(5.*a-5.*u)+.024*sin(8.*a+6.*u);
  d=length(point)-max(0.,opening.y)*k;
  drift=sin(11.*a+time*3.+4.*p.y);
  float crest=exp(-abs(d-.037)*19.);
  band=exp(-abs(d-.08)*8.);
  float pull=cos(44.*d-2.37*u-.51*drift)*band*.51+1.01*crest;
  float spin=sin(9.*a-4.*u+3.*d)*.127;
  slope2+=smoothstep(.48,.91,dive)*smoothstep(.0,.13,u)*
    (vec2(cos(a),sin(a))*pull+vec2(-sin(a),cos(a))*spin*band);
 }
 vec3 normal=normalize(vec3(-slope2,1.));
 vec3 dir=normalize((world-cameraPosition)*basis);
 vec3 gold=vec3(1.,.57,.26),ice=vec3(.26,.86,1.);
 vec3 metal=alloy(dir,normal,slope.z,world);
 float edge=max(abs(st.x),abs(st.y));
 metal+=ice*(.12+.09*sin(time+8.*p.y))*pow(edge,54.);
 float rim=h-(.165+.42*approach)*(1.-smoothstep(.27,.91,dive));
 rim+=.033*sin(6.7*p.x+t+cos(6.*p.y+t))+.021*cos(9.*p.y-t);
 rim+=.014*sin(25.*p.x+time+sin(11.*p.y))+.008*cap;
 vec3 color=metal;
 if(rim<.21&&dive<.92){
  // The scene follows the incident ray in mirror coordinates. Refraction
  // is strongest next to the curled lip and settles towards the centre.
  vec2 vista=p*.29+dir.xy/max(.43,-dir.z)*.59+vec2(0.,.022)+slope2*(.006+.066*smoothstep(-.18,.0,rim));
  // A touch bends the distant view through the clear centre as well.
  // Fade back into the existing refraction at the steep metal lip.
  float inner=1.-smoothstep(-.19,-.014,rim);
  vec2 bend=wakeSlope*inversesqrt(1.+dot(wakeSlope,wakeSlope));
  vista+=.026*inner*bend;
  float window=1.-smoothstep(.64,.92,dive);
  float pixel=max(length(dFdx(vista)),length(dFdy(vista)));
  vec3 horizon=signalBoat(vista,passage(vista),pixel);
  float fresnel=dot(bend,bend)*inner;
  horizon=mix(horizon,metal,.41*fresnel);
  horizon+=ice*fresnel*(.13+.42*max(0.,bend.y));
  float mask=1.-smoothstep(-.065,.001,rim);
  color=mix(metal,horizon,window*mask);
  color+=window*ice*(.21*exp(-abs(rim)*12.)+1.6*exp(-abs(rim)*127.));
  color+=window*gold*.95*exp(-abs(rim-.053)*163.);
 }
 if(dive>.48){
  float rings=cos(d*42.-time*6.+1.5*drift);
  float close=smoothstep(.48,.97,dive);
  color*=1.-close*.46;
  color+=close*ice*band*(.12+.095*rings);
  color+=close*ice*(1.9*exp(-abs(d-.009)*116.)+.34*exp(-abs(d)*21.));
  color+=close*gold*exp(-abs(d-.051-.007*drift)*172.);
 }
 gl_FragColor=vec4(color,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
export function pool(parent:T.Group,lite:boolean,reduced:boolean,contactTime?:()=>number){
 const time={value:.5},approach={value:0},dive={value:0},water=impulses(contactTime)
 const opening=new T.Vector3(0,0,1),basis=new T.Matrix3()
 const studio=new T.Vector4(1,0,0,0)
 const lighting={basis:{value:basis},studio:{value:studio},amberSource:{value:new T.Vector3(1.724,.15,.234)}}
 const surface=new T.ShaderMaterial({
  uniforms:{time,approach,dive,wake:{value:water.points},opening:{value:opening},...lighting},
  defines:lite?{LIGHT:1}:{},side:T.DoubleSide,
  vertexShader:waveVertex,fragmentShader:fragment
 })
 const grid=(low:boolean)=>{
  const mesh=new T.PlaneGeometry(.612,1.12,low?48:96,low?88:176)
  // waveVertex limits displacement to 8 mm ±31 mm, rails included.
  mesh.boundingBox=new T.Box3(new T.Vector3(-.306,-.56,-.023),new T.Vector3(.306,.56,.039))
  return mesh
 }
 const film=new T.Mesh(grid(lite),surface)
 liquidPicker(film)
 film.layers.enable(liquidLayer)
 film.position.z=.006;film.userData.liquid=true;parent.add(film)
 const spray=beads(parent,lite,lighting)
 const glow=new T.PointLight(0x71deff,.34,1.7)
 glow.position.set(0,0,.19);parent.add(glow)
 const frustum=new T.Frustum(),pv=new T.Matrix4(),center=new T.Vector3()
 return {
  light(daylight:number,warmth:number,blue:number,source:T.Object3D){
   studio.set(daylight,warmth,blue,studio.w)
   source.getWorldPosition(lighting.amberSource.value)
  },
  tick(dt:number,c:T.Camera){
   // The culling test runs before renderer.render updates the scene. The
   // first frame after moving or restoring the mirror needs today's pose.
   film.updateWorldMatrix(true,false)
   if(!frustum.setFromProjectionMatrix(pv.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)).intersectsObject(film)){
    spray.hide();return
   }
   center.setFromMatrixPosition(parent.matrixWorld);basis.setFromMatrix4(parent.matrixWorld)
   approach.value=1-T.MathUtils.smoothstep(c.position.distanceTo(center),1.2,2.95)
   if(!reduced){
    time.value+=dt;water.tick(dt)
    glow.intensity=.38+.1*Math.sin(time.value*1.53)+.26*dive.value
   }
   if(opening.x>0&&c instanceof T.PerspectiveCamera)spray.burst(opening.x,opening.y,c)
   else spray.tick(time.value,approach.value,dive.value,water.points)
  },
  quality(low:boolean){
   if(lite===low)return
   lite=low;surface.defines=low?{LIGHT:1}:{};surface.needsUpdate=true
   film.geometry.dispose();film.geometry=grid(low);spray.quality(low)
  },
  touch(uv:T.Vector2){return !reduced&&water.tap(2*uv.x-1,(2*uv.y-1)*1.83)},
  dive(n:number,u=0,aspect=1){
   dive.value=n;opening.set(u,reach(u,aspect),aspect)
   studio.w=T.MathUtils.smoothstep(n,.25,.93)
  }
 }
}
