import * as T from 'three'

// A view through the mercury, authored entirely in this material. Nothing from
// the campaign (including its audio and sky shaders) is needed in the studio.
const fragment=`
varying vec2 st;
varying vec3 world;
uniform float time,approach,dive;
uniform vec3 ripple;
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
vec3 passage(vec2 p){
 float t=time*.12;
 float h=p.y+.058;
 vec2 beam=p-vec2(-.18,.064);
 float d=length(beam);
 float glow=exp(-d*3.8);
 vec3 sun=vec3(1.,.51,.21);
 vec3 fog=vec3(.32,.54,.65)*.7+sun*glow*1.65;
 vec3 sky=mix(fog,vec3(.016,.054,.099),smoothstep(.0,.68,h));
 vec2 wind=vec2(t*.3,t*.15);
 float cloud=weather(p*vec2(2.4,6.1)+wind);
 cloud+=.24*weather(p*vec2(8.,25.)-wind);
 float shade=smoothstep(.35,.68,cloud)*smoothstep(.03,.31,h);
 sky=mix(sky,vec3(.013,.029,.048)+.16*sun*glow,shade);
 sky+=sun*(.048/(.007+d)+2.4*(1.-smoothstep(.04,.053,d)))*(1.-shade);
 if(h>.025)return sky;
 float z=max(.006,-h),v=1./(z+.12);
 vec2 q=vec2(p.x*7.*v,7.8*v);
 float w=weather(q+vec2(0.,-t*3.5));
 float glints=noise2(q*vec2(5.,3.)+vec2(w*7.,t*7.));
 float shine=exp(-abs(beam.x+.13*(w-.47))*4.5/(z+.25));
 vec3 sea=mix(vec3(.006,.021,.033),fog*.74,smoothstep(.34,.79,w));
 sea+=sun*shine*(.68+4.3*smoothstep(.54,.87,glints))*smoothstep(.25,.55,w);
 sea+=vec3(.35,.59,.65)*smoothstep(.77,1.13,w+.28*glints);
 return mix(sea,sky,smoothstep(-.009,.008,h+(w-.5)*.041));
}
float field(vec2 p){
 float t=time*.65;
 float a=length(p);
 float impact=length(p-ripple.xy)-.84*ripple.z;
 float wake=cos(impact*43.)*exp(-impact*impact*22.-ripple.z*1.67);
 p=mat2(1.,.17,-.17,1.)*p;
 p.x+=.065*sin(p.y*8.+t);
 p.y+=.056*cos(p.x*8.-t);
 float turn=sin(17.*a-3.1*t+p.x*4.+cos(p.y*6.-t))*.073;
 float swell=.23*sin(dot(p,vec2(5.,4.7))+t)+.113*cos(dot(p,vec2(-6.,10.))-t*1.63);
 float vein=sin(24.*p.y+sin(11.*p.x+2.*t)*1.5+t)*.022;
 return swell+turn+vein+.005*cos(57.*p.y+sin(18.*p.x+t)*1.6+3.*t)+.11*wake;
}
void main(){
 vec2 p=st*vec2(1.,1.83);
 float r=length(p);
 float f=field(p);
 vec2 g=(vec2(field(p+vec2(.004,0.)),field(p+vec2(0.,.004)))-f)*250.;
 vec3 normal=normalize(vec3(-g*.45,1.));
 vec3 ray=reflect(normalize(world-cameraPosition),normal);
 float y=ray.y+.09*sin(ray.x*6.+time*.22);
 vec3 ice=vec3(.44,.67,.91),gold=vec3(1.,.61,.3);
 vec3 metal=mix(vec3(.009,.021,.039),ice,smoothstep(-.14,.28,y));
 metal*=.23+.82*smoothstep(.0,.22,abs(ray.x+.18));
 metal+=vec3(1.52,1.72,1.93)*exp(-abs(y-.24)*42.);
 metal+=gold*1.97*exp(-abs(y+.37+.22*ray.x)*28.);
 metal+=ice*.41*smoothstep(.77,1.,abs(ray.x));
 float edge=max(abs(st.x),abs(st.y));
 metal+=ice*(.35+.3*sin(time+8.*p.y))*pow(edge,54.);
 float rim=length(p*vec2(1.,.85))-.115-approach*.5-1.42*dive;
 rim+=.078*f+.023*sin(r*21.-time*2.7+g.x*.32);
 vec3 color=metal;
 if(rim<.19){
  vec2 vista=p*mix(1.13,3.98,dive)+g*.022*(1.-dive);
  vec3 horizon=passage(vista);
  float mask=1.-smoothstep(-.049,.042,rim);
  color=mix(metal,horizon,mask);
  color+=vec3(.26,.94,1.)*(.105*exp(-abs(rim)*11.)+1.6*exp(-abs(rim)*105.));
  color+=gold*.78*exp(-abs(rim-.073)*123.);
 }
 gl_FragColor=vec4(color,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
export function pool(parent:T.Group,lite:boolean,reduced:boolean){
 const time={value:.5},approach={value:0},dive={value:0},ripple={value:new T.Vector3(0,0,9)}
 const surface=new T.ShaderMaterial({
  uniforms:{time,approach,dive,ripple},defines:lite?{LIGHT:1}:{},side:T.DoubleSide,
  vertexShader:`
  varying vec2 st;varying vec3 world;uniform float time,approach,dive;
  void main(){
   st=uv*2.-1.;vec3 p=position;
   // Lowest point -10 mm, back plate -23 mm. Flatten at the frame and on entry.
   p.z+=.008*(1.+approach)*(1.-dive)*sin(st.x*8.+time)*cos(st.y*13.+time)*(1.-st.x*st.x)*(1.-st.y*st.y);
   world=(modelMatrix*vec4(p,1.)).xyz;
   gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
  }`,fragmentShader:fragment
 })
 const film=new T.Mesh(new T.PlaneGeometry(.612,1.12,lite?25:55,lite?45:92),surface)
 film.position.z=.006;film.userData.liquid=true;parent.add(film)
 const glow=new T.PointLight(0x71deff,.34,1.7)
 glow.position.set(0,0,.19);parent.add(glow)
 const frustum=new T.Frustum(),pv=new T.Matrix4()
 return {
  tick(dt:number,c:T.Camera){
   if(!frustum.setFromProjectionMatrix(pv.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)).intersectsObject(film))return
   approach.value=1-T.MathUtils.smoothstep(c.position.distanceTo(parent.position),1.2,2.95)
   if(!reduced){
    time.value+=dt
    ripple.value.z=Math.min(9,ripple.value.z+dt)
    glow.intensity=.44+.12*Math.sin(time.value*1.53)
   }
  },
  touch(uv:T.Vector2){if(!reduced)ripple.value.set(2*uv.x-1,(2*uv.y-1)*1.83,0)},
  dive(n:number){dive.value=n}
 }
}
