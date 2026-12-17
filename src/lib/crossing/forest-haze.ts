import * as T from 'three'
import {mesh,seed,groveAir} from './forest-land'
import type {World,Frame} from './api'

// One seamless field, reused at different scales by the cirrus, the lunar
// surface and the mist. A single-channel texture, including on mobile.
function cloudField(high:boolean){
 const rand=seed(29017),size=high?256:128,bytes=new Uint8Array(size*size)
 const bands=new Float32Array(bytes.length)
 for(let n=4;n<=size/2;n*=2){
  const grid=Float32Array.from({length:n*n},rand)
  const at=(x:number,y:number)=>grid[(x%n)+(y%n)*n]
  for(let i=0;i<bytes.length;i++){
   const x=(i%size)*n/size,y=Math.floor(i/size)*n/size
   const u=Math.floor(x),v=Math.floor(y)
   const a=T.MathUtils.smoothstep(x-u,0,1),b=T.MathUtils.smoothstep(y-v,0,1)
   const top=at(u,v)*(1-a)+at(u+1,v)*a,base=at(u,v+1)*(1-a)+at(u+1,v+1)*a
   bands[i]+=(base*b+top*(1-b)-.5)*Math.pow(4/n,.78)
  }
 }
 for(let i=0;i<bytes.length;i++)bytes[i]=Math.round(255*T.MathUtils.clamp(.5+.76*bands[i],0,1))
 const tile=new T.DataTexture(bytes,size,size,T.RedFormat)
 tile.wrapS=tile.wrapT=T.RepeatWrapping
 tile.generateMipmaps=true
 tile.minFilter=T.LinearMipmapLinearFilter;tile.magFilter=T.LinearFilter
 tile.needsUpdate=true
 return tile
}

export function haze(w:World,root:T.Group,map:T.Texture){
 const rand=seed(100),clock=groveAir(root)
 const uniforms={
  cloud:{value:cloudField(w.high)},lightMap:{value:map},wind:clock,alarm:{value:0},
  lamp:{value:0},drive:{value:0},phase:{value:0}
 }
 // No light-count changes during the hunt. The cold directional edge and
 // broad skylight leave an off-axis silhouette when the torch is lowered.
 const moon=new T.DirectionalLight(0xbad6ff,1.28)
 moon.position.set(-13,15,-42)
 const fill=new T.HemisphereLight(0xc3ebee,0x51483e,1.08)
 root.add(moon,fill)
 const fog=new T.FogExp2(0x293f47,.036)
 w.scene.background=new T.Color(fog.color)
 w.scene.fog=fog
 const night=new T.Color(0x273b41),stress=new T.Color(0x3c393f),roadTint=new T.Color(0x293f47)
 const sky=new T.ShaderMaterial({
  uniforms,side:T.BackSide,depthWrite:false,
  defines:w.high?{DEEP_CLOUDS:1}:{},
  vertexShader:`
    varying vec3 dir;
    void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `,
  fragmentShader:`
    uniform sampler2D cloud;
    uniform float wind,alarm,drive;
    varying vec3 dir;
    void main(){
      vec3 d=normalize(dir),l=normalize(vec3(-.26,.39,-1.));
      vec2 uv=d.xz*vec2(.37,.79)/max(.18,d.y+.18);
      vec2 flow=vec2(wind*.0031,wind*.00071);
      float a=texture2D(cloud,uv+flow).r;
      float b=texture2D(cloud,uv.yx*2.7+flow.yx*.64).r;
      float vapour=a*.67+b*.33;
      #ifdef DEEP_CLOUDS
        vapour=mix(vapour,texture2D(cloud,uv*5.2+flow*2.3).r,.15);
      #endif
      float cover=smoothstep(.22,.79,vapour);
      float dist=length(d-l);
      vec3 horizon=mix(vec3(.021,.048,.056),vec3(.047,.039,.048),alarm);
      horizon=mix(horizon,vec3(.036,.073,.085),drive);
      vec3 color=mix(horizon,vec3(.0014,.004,.014),smoothstep(.0,.63,d.y));
      float relief=texture2D(cloud,(d-l).xy*12.7).r;
      float disc=(1.-smoothstep(.036,.040,dist))*(.9+.38*relief);
      color+=vec3(.41,.54,.56)*exp(-10.*dist)+vec3(.82,.93,.95)*disc;
      color*=1.-cover*.82;
      color+=cover*vec3(.027,.051,.056)*(.33+exp(-2.2*dist));
      color+=vec3(.04,.053,.066)*exp(-16.*abs(dist-.097))*(1.-cover);
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
    }
  `
 })
 const dome=mesh(root,new T.SphereGeometry(195,w.high?38:24,w.high?24:16),sky)
 dome.renderOrder=5
 // Four layers in a single draw. Their centres are world-locked. Only the
 // edge and density move with the air. Soft near fade avoids stepping through
 // a visible sheet. The torch illuminates the mist only inside its beam.
 const vapour=new T.ShaderMaterial({
  uniforms,depthWrite:false,transparent:true,side:T.DoubleSide,
  vertexShader:`
    uniform float drive;
    varying vec2 st;
    varying vec3 eye;
    varying vec3 band;
    void main(){
      vec3 o=instanceMatrix[3].xyz;
      float layer=instanceMatrix[2].z;
      vec3 right=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0])+vec3(.00001,0.,0.));
      vec3 p=o+right*instanceMatrix[0].x*position.x+vec3(0.,position.y*instanceMatrix[1].y,0.);
      st=uv;
      eye=(modelViewMatrix*vec4(p,1.)).xyz;
      float distanceFade=1.-smoothstep(27.,64.,length(o-cameraPosition));
      band=vec3(o.x*.04+o.z*.06,layer,distanceFade);
      gl_Position=projectionMatrix*vec4(eye,1.);
    }
  `,
  fragmentShader:`
    uniform sampler2D cloud,lightMap;
    uniform float wind,alarm,drive,lamp;
    varying vec2 st;
    varying vec3 eye,band;
    void main(){
      float dist=length(eye);
      float nearFade=smoothstep(2.,9.,dist)*band.z;
      float glow=texture2D(lightMap,st).a;
      vec2 uv=st*vec2(1.48,.57)+band.x+vec2(-wind*(.018+band.y*.004),.001*wind);
      float drift=texture2D(cloud,uv).r;
      float beam=lamp*(1.-smoothstep(.10,.48,length(eye.xy)/max(-eye.z,.001)))*(1.-smoothstep(5.,22.,dist));
      vec3 tint=mix(vec3(.128,.233,.24),vec3(.26,.177,.155),alarm)+beam*vec3(.39,.33,.23);
      float strength=mix(.50,.28,drive)*mix(1.,.52,step(2.,band.y));
      float a=nearFade*glow*(.17+.91*drift)*strength;
      gl_FragColor=vec4(tint,a);
      #include <colorspace_fragment>
    }
  `
 })
 vapour.forceSinglePass=true
 const count=w.high?168:86
 const drifts=new T.InstancedMesh(new T.PlaneGeometry(),vapour,count)
 const transform=new T.Matrix4()
 for(let j=0;j<count;j++){
  const layer=j%4
  const y=[.11,.68,2.4,6.8][layer]+rand()*(.22+.33*layer)
  const width=17+rand()*22,height=[1.95,3.8,5,8][layer]
  transform.makeScale(width,height,layer+.1)
  transform.setPosition((rand()-.5)*122,y,(rand()-.5)*130)
  drifts.setMatrixAt(j,transform)
 }
 drifts.frustumCulled=false
 drifts.renderOrder=2
 root.add(drifts)

 // Each streak has a fixed world-space trajectory, even during a sprint.
 // Reveal the brightest drops in the light, not over the entire image.
 const drops=new Float32Array((w.high?880:240)*6)
 for(let i=0;i<drops.length;i+=6){
  drops[i]=drops[i+3]=rand()*24
  drops[i+1]=drops[i+4]=rand()*12
  drops[i+2]=drops[i+5]=rand()*24
 }
 const lines=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(drops,3))
 const rain=new T.LineSegments(lines,new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,
  vertexShader:`
    uniform float phase,wind,lamp;
    varying float alpha;
    void main(){
      float head=mod(float(gl_VertexID),2.);
      float trail=.068+.155*fract(position.z*3.47);
      vec3 p=position+vec3(phase*.82+.32*sin(wind*1.1),-phase*9.,phase*.18);
      p=mod(p-cameraPosition+vec3(12.,4.,12.),vec3(24.,12.,24.))+cameraPosition-vec3(12.,4.,12.);
      p+=head*vec3(.15*trail,-trail,0.);
      vec4 v=viewMatrix*vec4(p,1.);
      float beam=1.-smoothstep(.12,.48,length(v.xy)/max(-v.z,.001));
      float d=length(v.xyz);
      alpha=(.118+.127*lamp*beam)*smoothstep(.48,2.2,d)*(1.-smoothstep(9.,12.,d));
      gl_Position=projectionMatrix*v;
    }
  `,
  fragmentShader:`
    varying float alpha;
    void main(){
      gl_FragColor=vec4(.345,.48,.51,alpha);
      #include <colorspace_fragment>
    }
  `
 }))
 rain.frustumCulled=false
 rain.visible=!w.reduced
 root.add(rain)

 return (f:Frame,road:boolean,threat:number)=>{
  const p=w.cinematic?w.camera.position:w.pos
  dome.position.copy(p)
  rain.visible=!w.reduced
  if(!w.reduced){
   clock.value+=f.dt
   uniforms.phase.value+=f.dt
  }
  const alert=road||w.mild||w.reduced?0:T.MathUtils.clamp(threat,0,1)
  uniforms.alarm.value+= (alert-uniforms.alarm.value)*(1-Math.exp(-1.65*f.dt))
  uniforms.drive.value=road?1:0
  uniforms.lamp.value=f.light&&!w.cinematic?(w.beam??115)/115:0
  const stressLevel=uniforms.alarm.value
  fog.color.copy(road?roadTint:night)
  if(!road)fog.color.lerp(stress,stressLevel*.73)
  fog.density=(road?.025:.0315)+(w.mild||w.reduced?0:.004*threat)
  moon.intensity=road?1.28:1.55-stressLevel*.17
  fill.intensity=road?1.08:(w.mild?1.14:.96)-stressLevel*.12
 }
}
