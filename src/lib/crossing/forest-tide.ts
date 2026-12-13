import * as T from 'three'
import {lantern} from './lantern.ts'
import type {World} from './api'

// A rain pool only as wide as the trail. Intersect the reflected viewing
// direction with the lantern axis so the image breaks up as the eye rises.
function shallows(tint:T.Color,high:boolean){
 const m=new T.ShaderMaterial({
  uniforms:{tint:{value:tint},clock:{value:0}},transparent:true,depthWrite:false,
  vertexShader:`
    varying vec3 point,viewRay;
    void main(){
     point=position;
     vec4 p=modelMatrix*vec4(position,1.);
     viewRay=p.xyz-cameraPosition;
     gl_Position=projectionMatrix*viewMatrix*p;
    }`,
  fragmentShader:`
    varying vec3 point,viewRay;
    uniform vec3 tint;
    uniform float clock;
    vec2 drops(vec2 d,float seed){
      float a=fract(clock*.96+seed);
      float r=length(d)+.0001;
      float w=r-.41*a;
      return d/r*cos(176.*w)*exp(-23.*abs(w))*(1.-a)*smoothstep(0.,.065,a);
    }
    void main(){
     vec2 q=point.xz;
     float r=length(q*vec2(1.14,1.));
     vec2 bank=q+vec2(.115*cos(14.*q.x+5.*q.y),.058*cos(q.x*20.));
     float fringe=.022*sin(33.*q.x-41.*q.y)+.046*sin(18.*q.y)*cos(14.*q.x);
     fringe+=.018*sin(167.*q.y-49.*q.x)*cos(123.*q.x)+.05*cos(17.*bank.x-13.*bank.y);
     float shape=1.-smoothstep(.49,.62,length(bank*vec2(1.09,1.))+fringe);
     if(shape<.01)discard;
     vec2 slope=drops(q-vec2(.17,.18),.07)+drops(q+vec2(.17,-.37),.45)+drops(q+vec2(.11,.18),.76);
     ${high?'slope+=drops(q-vec2(.32,-.15),.62)+drops(q-vec2(-.3,.12),.34);':''}
     vec3 V=normalize(viewRay);
     vec3 D=reflect(V,normalize(vec3(.08*slope.x,1.,.08*slope.y)));
     float h=clamp(-dot(q,D.xz)/max(.001,dot(D.xz,D.xz))*D.y,.02,.4);
     vec2 off=q+D.xz*h/max(.002,D.y);
     float base=smoothstep(.076,.137,h)*(1.-smoothstep(.231,.304,h));
     float image=exp(-430.*dot(off,off))*base*(.71+.19*sin(h*229.));
     float shore=smoothstep(.08,.15,r);
     float arc=atan(D.z,D.x);
     float branches=smoothstep(.18,.76,abs(sin(29.*arc+.8*sin(41.*D.y))+.45*sin(37.*arc-3.*D.y)));
     vec3 spec=vec3(.055,.105,.127)*(.23+.82*pow(1.-abs(V.y),2.))*(.4+.6*branches);
     vec3 color=spec+tint*(image*1.39+.074*exp(-5.*r));
     color+=vec3(.18,.32,.46)*max(0.,slope.y-slope.x*.25);
     gl_FragColor=vec4(color*shore,shape*.82);
     #include <colorspace_fragment>
    }`
 })
 const pool=new T.Mesh(new T.PlaneGeometry(1.55,1.55).rotateX(-Math.PI/2),m)
 pool.renderOrder=1
 return pool
}

// The lit insects lift off from the handle, then lead towards the first
// memory. The bearing is readable with motion off, with no sound or HUD.
function flight(tint:T.Color,high:boolean){
 const count=high?57:29
 const data=new T.InstancedBufferGeometry()
 const quad=new T.PlaneGeometry(1,1)
 data.setIndex(quad.index)
 data.setAttribute('position',quad.getAttribute('position'))
 data.setAttribute('phase',new T.InstancedBufferAttribute(Float32Array.from({length:count},(_,i)=>i/count),1))
 data.instanceCount=count
 const m=new T.ShaderMaterial({
  uniforms:{clock:{value:0},tint:{value:tint},power:{value:1}},
  depthWrite:false,transparent:true,blending:T.AdditiveBlending,
  vertexShader:`
    attribute float phase;varying float energy;varying vec2 coord;
    uniform float clock;
    void main(){
     float n=fract(phase*137.36);
     float flight=fract(clock*.132+phase);
     float sweep=flight*smoothstep(.75,5.6,clock+phase*.93);
     float t=clock*(1.6+n*.57)+phase*72.4;
     float spread=.084+.49*sin(sweep*3.14159);
     float x=sweep*.48+spread*sin(t+11.*sweep)+.25*sin(8.*sweep);
     float y=.43+.97*sweep+.19*sin(3.14*sweep)+spread*.46*cos(t*1.3)+.09*n;
     vec4 mv=modelViewMatrix*vec4(x,y,-11.14*sweep+spread*cos(t*1.6),1.);
     mv.xy+=position.xy*(.071+.12*n+.05*sweep);
     coord=position.xy;
     energy=(.54+.42*sin(t*2.7))*smoothstep(0.,.25,clock)*smoothstep(0.,.09,flight)*(1.-smoothstep(.87,1.,flight));
     gl_Position=projectionMatrix*mv;
    }`,
  fragmentShader:`
    varying float energy;varying vec2 coord;
    uniform vec3 tint;uniform float power;
    void main(){
     float r=length(coord);
     float hot=exp(-r*r*1320.);
     gl_FragColor=vec4(tint+hot*.5,clamp((hot+exp(-r*9.)*.58)*energy*power,0.,1.));
     #include <colorspace_fragment>
    }`
 })
 const flies=new T.Mesh(data,m)
 data.boundingSphere=new T.Sphere(new T.Vector3(0,1,-5.5),6.6)
 flies.renderOrder=3
 return flies
}

export function recoveredLamp(woods:T.Group,map:T.Texture,w:World,beacon:'amber'|'jade'){
 const jade=beacon==='jade'
 const place=new T.Group()
 place.name='Washed ashore'
 place.position.set(-.48,.325,49.43)
 woods.add(place)
 const brass=lantern(place,w.high,true)
 brass.hinge.position.set(.033,.171,-.028)
 brass.hinge.rotation.set(-.07,.62,.18)
 brass.body.position.set(0,0,0)
 const tint=new T.Color(jade?0x5fffe3:0xff9b43)
 const pool=shallows(tint,w.high),swarm=flight(tint,w.high)
 const glow=new T.Sprite(new T.SpriteMaterial({map,color:tint,blending:T.AdditiveBlending,opacity:.38,depthWrite:false}))
 glow.renderOrder=2;glow.scale.setScalar(.91)
 brass.body.add(glow)
 place.add(pool,swarm)
 return (time:number,firstPageTaken:boolean)=>{
  // Leave the point light in the scene to keep the shader light count stable.
  if(w.pos.distanceToSquared(place.position)>24**2)return
  const t=w.reduced?5.4:time
  brass.tick(t,0,-12,jade,w.reduced)
  brass.hinge.rotation.set(-.07,.62,.18)
  brass.light.intensity=.71+.065*Math.sin(t*7.1)+.052*Math.sin(t*5.2)
  brass.light.distance=2.9
  glow.material.opacity=.31+.055*Math.sin(t*7.1)
  pool.material.uniforms.clock.value=t
  swarm.visible=!firstPageTaken
  swarm.material.uniforms.clock.value=t
  swarm.material.uniforms.power.value=jade?1.32:.93
 }
}
