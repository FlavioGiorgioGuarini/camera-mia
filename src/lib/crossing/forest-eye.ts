import * as T from 'three'

// The contact parasite shares its parent’s gaze. A single opaque corneal
// surface shades both the recessed iris and the much closer wet highlights.
export function opticalEye(parent:T.Group,high:boolean){
 const geo=new T.SphereGeometry(1,high?64:36,high?40:24)
 geo.rotateX(Math.PI/2)
 const p=geo.attributes.position,n=geo.attributes.normal
 const slope=new T.Vector3()
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const cap=Math.max(0,(z-.71)/.29),dz=.259+.144*cap/.29
  p.setXYZ(i,.282*x,.246*y,.259*z+.072*cap*cap)
  // Use the profile derivative so there is no seam at the sphere's meridian.
  slope.set(x*dz/.282,y*dz/.246,z).normalize()
  n.setXYZ(i,slope.x,slope.y,slope.z)
 }
 const state={value:new T.Vector2()}
 const material=new T.ShaderMaterial({
  uniforms:{pulse:state},fog:false,toneMapped:false,
  vertexShader:`
   varying vec3 localPos, normalV, eyeV, sight;
   void main(){
    vec4 P=modelViewMatrix*vec4(position,1.);
    localPos=position;
    eyeV=-P.xyz;
    normalV=normalMatrix*normal;
    sight=vec3(dot(eyeV,normalize(modelViewMatrix[0].xyz)),
               dot(eyeV,normalize(modelViewMatrix[1].xyz)),
               dot(eyeV,normalize(modelViewMatrix[2].xyz)));
    gl_Position=projectionMatrix*P;
   }
  `,
  fragmentShader:`
   uniform vec2 pulse;
   varying vec3 localPos, normalV, eyeV, sight;
   float hash2(vec2 v){
    vec3 a=fract(vec3(v.xyx)*vec3(.1031,.103,.0973));
    a+=dot(a,a.yzx+33.33);
    return fract((a.x+a.y)*a.z);
   }
   float noiseEye(vec2 v){
    vec2 k=floor(v),u=fract(v);
    u=u*u*(3.-2.*u);
    return mix(mix(hash2(k),hash2(k+vec2(1.,0.)),u.x),
               mix(hash2(k+vec2(0.,1.)),hash2(k+1.),u.x),u.y);
   }
   // Wrapped spokes follow the iris through dilation, tapering to their
   // local average once more than one filament occupies a screen pixel.
   float spoke(float turn,float count,float footprint){
    float v=turn*count;
    float k=floor(v);
    float a=hash2(vec2(mod(k,count),count));
    float b=hash2(vec2(mod(k+1.,count),count));
    return mix(mix(a,b,smoothstep(0.,1.,fract(v))),.5,
               smoothstep(.34,1.3,footprint*count));
   }
   void main(){
    float t=pulse.x,pressure=pulse.y;
    vec3 N=normalize(normalV),V=normalize(eyeV);
    float front=clamp(dot(N,V),0.,1.);
    vec2 skin=localPos.xy/vec2(.282,.246);
    float grain=noiseEye(skin*82.);
    float blotch=noiseEye(skin*6.+.16*grain);
    vec2 flow=skin*9.+.8*blotch+.22*noiseEye(24.*skin);
    float vein=abs(noiseEye(flow)-.48);
    float branch=abs(noiseEye(flow*2.7+.3*blotch)-.43);
    float web=(1.-smoothstep(.007,.062,vein))+
              .53*(1.-smoothstep(.0,.048,branch))*(1.-smoothstep(.03,.24,vein));
    float light=clamp(dot(N,normalize(vec3(-.64,.81,.62))),0.,1.);
    vec3 tissue=mix(vec3(.122,.013,.012),vec3(.63,.25,.123),
                    smoothstep(.26,.9,localPos.z/.259)*(.25+.74*blotch));
    tissue*=mix(vec3(1.),vec3(.39,.05,.08),min(web,1.));
    tissue*=(.15+.46*light+.42*front)*(.79+.39*grain);

    // Refract the view toward a bed of fibres behind the clear dome.
    vec2 uv=(localPos.xy-.048*normalize(sight).xy)/.163;
    float r=length(uv);
    float turn=atan(uv.y,uv.x+.00001)/6.2831853;
    float px=max(.0004,fwidth(r)),arc=px/(6.2831853*max(r,.16));
    float coarse=spoke(turn,29.,arc);
    float slit=.63-.31*pressure+.023*sin(13.*t);
    float irisR=length(uv*vec2(1./slit,1.));
    float radius=.535-.14*pressure+.031*sin(9.*t)+.018*(coarse-.5);
    float edge=max(.006,fwidth(irisR));
    float band=irisR-radius;
    float bend=turn+.011*sin(19.*r+18.*coarse)+.012*band;
    float strands=spoke(bend,113.,arc);
    float silk=spoke(bend+.004*blotch,267.,arc);
    float fold=abs(band-.162-.095*coarse-.035*strands);
    float ridge=1.-smoothstep(.0,.067+px,fold);
    float wisps=.24*coarse+.43*strands+.33*silk;
    float flare=pow(max(0.,wisps+.21*ridge),2.1);
    vec3 amber=mix(vec3(.26,.043,.005),vec3(1.7,.98,.195),flare);
    amber*=(.42+.88*blotch+.17*grain)*(.82+.26*pressure);
    amber*=.33+.67*smoothstep(-.05,.14,band);
    amber*=1.-.94*smoothstep(.72+.09*strands,.99,r);
    amber+=vec3(.29,.084,.013)*ridge;
    vec3 iris=mix(vec3(.002,.0008,.0016),amber,smoothstep(-edge,edge,band));
    float limbus=smoothstep(.96-px,1.08+px,r);
    vec3 surface=mix(tissue,iris,(1.-limbus)*smoothstep(.02,.13,localPos.z));

    // A broad cold opening and two filament glints travel independently
    // of the pupil. The outer membrane breaks up the reflected image.
    vec3 R=reflect(-V,N);
    R.xy+=(grain-.5)*(.012+.123*limbus);
    vec2 d=R.xy-vec2(-.34+.064*sin(7.*t),.39+.031*cos(10.*t));
    float facing=smoothstep(.04,.44,R.z);
    float tear=1.-smoothstep(.015,.083,length(d));
    float spark=1.-smoothstep(.008,.045,length(d-vec2(.14,.08)));
    float sky=exp(-dot(d,d)*6.8);
    float reflection=(.16*sky+1.24*tear+.77*spark)*facing;
    float rim=pow(1.-front,3.);
    surface+=vec3(.68,.85,1.)*(reflection+.13*rim*(.44+light));
    surface+=vec3(.43,.079,.023)*pow(max(0.,dot(R,normalize(vec3(.84,-.32,.42)))),32.);
    gl_FragColor=vec4(surface,1.);
    #include <colorspace_fragment>
   }
  `
 })
 const globe=new T.Mesh(geo,material)
 globe.position.set(0,.026,.054)
 globe.renderOrder=502
 parent.add(globe)
 return {update(t:number,impact:number){
  state.value.set(t,T.MathUtils.clamp(impact,0,1))
 }}
}
