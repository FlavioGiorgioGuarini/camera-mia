import * as T from 'three'
// Travelling capillary waves in a pool of liquid metal. No photographed environment.
export function pool(parent:T.Group,lite:boolean,reduced:boolean){
 const time={value:.5},approach={value:0}
 const surface=new T.ShaderMaterial({
  uniforms:{time,approach},side:T.DoubleSide,
  vertexShader:`
  varying vec2 st;varying vec3 world;uniform float time;uniform float approach;
  void main(){
   st=uv*2.-1.;vec3 p=position;
   p.z+=.009*(1.+approach)*sin(st.x*8.+time)*cos(st.y*13.+time)*max(.0,(1.-st.x*st.x)*(1.-st.y*st.y));
   world=(modelMatrix*vec4(p,1.)).xyz;
   gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
  }`,
  fragmentShader:`
  varying vec2 st;varying vec3 world;uniform float time;uniform float approach;
  float field(vec2 p){
   float t=time*.52;
   float a=length(p+vec2(.15*sin(t*.71),.12*cos(t)));
   float ripple=sin(23.*a-4.*t+sin(7.*p.x+t)*.66)*exp(-a*2.2);
   p.y+=.06*sin(8.*p.x-t+.6*sin(8.*p.y+t));
   p.x+=.048*sin(13.*p.y+t*.87);
   float h=.24*sin(dot(p,vec2(4.4,6.1))+t)+.096*cos(dot(p,vec2(-7.,10.))-t*1.63);
   h+=.025*sin(23.*p.y+3.*p.x+sin(25.*p.x+2.*t)+t);
   h+=.007*cos(48.*p.y+sin(18.*p.x+t)*1.6+3.*t);
   return h*.72+ripple*(.09+.057*approach);
  }
  void main(){
   vec2 p=st*vec2(.73,1.32);
   float a=length(p);
   float h=field(p);
   vec2 d=(vec2(field(p+vec2(.003,0.)),field(p+vec2(.0,.003)))-h)*117.;
   vec3 norm=normalize(vec3(-d.x,-d.y,1.));
   vec3 r=reflect(normalize(world-cameraPosition),norm);
   float horizon=r.y+.12*r.x;
   float sky=smoothstep(-.12,.7,horizon),silk=exp(-abs(horizon+.045)*19.);
   vec3 rgb=mix(vec3(.012,.036,.057),vec3(.69,.85,.96),sky);
   rgb+=vec3(.47,.67,.91)*silk;
   rgb+=vec3(.83,.63,.36)*pow(max(dot(r,normalize(vec3(-.84,.22,.52))),0.),14.);
   rgb+=vec3(.49,.74,.98)*pow(max(dot(r,normalize(vec3(.16,-.51,.7))),0.),34.);
   float voidRadius=.095+.112*approach+.024*sin(time*1.45);
   float channel=a+.084*h+.01*sin(32.*a-time);
   rgb*=smoothstep(voidRadius*.53,voidRadius*1.5,channel);
   rgb+=vec3(.14,.86,1.)*.88*exp(-abs(channel-voidRadius)*55.);
   rgb+=vec3(.29,.64,.87)*(.6+.4*sin(time+p.y*8.))*pow(max(abs(st.x),abs(st.y)),42.);
   gl_FragColor=vec4(rgb,1.);
  }`
 })
 const film=new T.Mesh(new T.PlaneGeometry(.611,1.12,lite?25:55,lite?45:92),surface)
 film.position.z=.006;parent.add(film)
 const glow=new T.PointLight(0x71deff,.34,1.7)
 glow.position.set(0,0,.19);parent.add(glow)
 return(dt:number,c:T.Camera)=>{
  const d=c.position.distanceTo(parent.position)
  approach.value=T.MathUtils.clamp((2.1-d)*.75,0,1)
  if(!reduced&&film.getWorldPosition(center).project(c).z<1)time.value+=dt*(1.17+.79*approach.value)
  glow.intensity=.49+.16*Math.sin(time.value*1.53)
 }
}
const center=new T.Vector3()
