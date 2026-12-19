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
  // The interpolation repeats every cell, identically on both axes.
  const width=size/n,weight=Math.pow(4/n,.78)
  const ramp=Float32Array.from({length:width},(_,j)=>T.MathUtils.smoothstep(j/width,0,1))
  for(let y=0;y<size;y++){
   const row=Math.floor(y/width),upper=row*n,lower=(row+1)%n*n,b=ramp[y%width]
   for(let x=0;x<size;x++){
    const u=Math.floor(x/width),v=(u+1)%n,a=ramp[x%width]
    const top=grid[upper+u]*(1-a)+grid[upper+v]*a
    const base=grid[lower+u]*(1-a)+grid[lower+v]*a
    bands[y*size+x]+=(base*b+top*(1-b)-.5)*weight
   }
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

// Circumscribe the circular glow instead of shading four empty corners.
// The UV radius remains .5, so the existing feather stays intact.
function mistCard(){
 const a=Math.SQRT1_2-.5
 const xy=[-a,-.5,a,-.5,.5,-a,.5,a,a,.5,-a,.5,-.5,a,-.5,-a]
 const g=new T.BufferGeometry(),p=[]
 for(let i=0;i<xy.length;i+=2)p.push(xy[i],xy[i+1],0)
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(xy.map(k=>k+.5),2))
 g.setIndex([0,1,2,0,2,3,0,3,4,0,4,5,0,5,6,0,6,7])
 return g
}

// A single soft sheet behind the trees. No strobe, camera effect or
// change to the scene lights, so it cannot wash out the path or text.
function sheet(storm:T.Vector3,t:number,phone:boolean){
 const age=t%55
 const left=age<22||age>=43
 const u=age-(age<22?8:age<43?30.7:48.2)
 const strength=T.MathUtils.smoothstep(u,0,.52)*(1-T.MathUtils.smoothstep(u,.52,2.64))
 storm.set(left?-.83:.97,left?-.558:.243,strength*(phone?.52:1))
}

export function haze(w:World,root:T.Group,map:T.Texture){
 const rand=seed(100),clock=groveAir(root)
 const detail=w.high&&!w.touch
 const uniforms={
  cloud:{value:cloudField(detail)},lightMap:{value:map},wind:clock,alarm:{value:0},
  lamp:{value:0},drive:{value:0},gust:clock.velocity,
  drift:{value:new T.Vector2()},storm:{value:new T.Vector3()}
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
  defines:detail?{DEEP_CLOUDS:1}:{},
  vertexShader:`
    varying vec3 dir;
    void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `,
  fragmentShader:`
    uniform sampler2D cloud;
    uniform float alarm,drive;
    uniform vec2 drift;
    uniform vec3 storm;
    varying vec3 dir;
    void main(){
      vec3 d=normalize(dir),l=normalize(vec3(-.26,.39,-1.));
      vec2 uv=d.xz*vec2(.37,.79)/max(.18,d.y+.18);
      vec2 flow=-drift*.0031;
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
      if(storm.z>0.){
        float bank=smoothstep(.72,.987,dot(d.xz,storm.xy)+.21*d.y);
        float veil=bank*storm.z*smoothstep(-.02,.16,d.y);
        color+=vec3(.063,.107,.15)*veil*(.26+cover*(1.15-.75*b));
      }
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
    }
  `
 })
 const dome=mesh(root,new T.SphereGeometry(195,detail?38:24,detail?24:16),sky)
 dome.renderOrder=5
 // Four layers in a single draw. Their centres are world-locked. Only the
 // edge and density move with the air. Soft near fade avoids stepping through
 // a visible sheet. The torch illuminates the mist only inside its beam.
 const vapour=new T.ShaderMaterial({
  uniforms,depthWrite:false,transparent:true,side:T.DoubleSide,
  vertexShader:`
    uniform vec3 storm;
    uniform vec2 drift;
    varying vec2 st;
    varying vec3 eye;
    varying vec4 band;
    void main(){
      vec3 o=instanceMatrix[3].xyz;
      vec3 delta=o-cameraPosition;
      if(dot(delta,delta)>=4096.){
        gl_Position=vec4(2.,2.,2.,1.);
        return;
      }
      float layer=instanceMatrix[2].z;
      vec3 right=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0])+vec3(.00001,0.,0.));
      vec3 p=o+right*instanceMatrix[0].x*position.x+vec3(0.,position.y*instanceMatrix[1].y,0.);
      st=uv;
      eye=(modelViewMatrix*vec4(p,1.)).xyz;
      float rangeToEye=length(delta);
      float distanceFade=1.-smoothstep(27.,64.,rangeToEye);
      float sheet=storm.z*smoothstep(10.,27.,rangeToEye)*
        smoothstep(.56,.95,dot(delta.xz,storm.xy)/max(rangeToEye,.01));
      float wisp=o.x*.04+o.z*.06-dot(drift,vec2(.018+layer*.004,-.003));
      band=vec4(wisp,layer,distanceFade,sheet);
      gl_Position=projectionMatrix*vec4(eye,1.);
    }
  `,
  fragmentShader:`
    uniform sampler2D cloud,lightMap;
    uniform float wind,alarm,drive,lamp;
    varying vec2 st;
    varying vec3 eye;
    varying vec4 band;
    void main(){
      float dist=length(eye);
      float nearFade=smoothstep(2.,9.,dist)*band.z;
      float glow=texture2D(lightMap,st).a;
      vec2 uv=st*vec2(1.48,.57)+vec2(band.x,.001*wind);
      float drift=texture2D(cloud,uv).r;
      float beam=lamp*(1.-smoothstep(.10,.48,length(eye.xy)/max(-eye.z,.001)))*(1.-smoothstep(5.,22.,dist));
      vec3 tint=mix(vec3(.128,.233,.24),vec3(.26,.177,.155),alarm)+beam*vec3(.39,.33,.23);
      tint+=band.w*vec3(.085,.132,.179);
      float strength=mix(.50,.28,drive)*mix(1.,.52,step(2.,band.y));
      float a=nearFade*glow*(.17+.91*drift)*strength;
      gl_FragColor=vec4(tint,a);
      #include <colorspace_fragment>
    }
  `
 })
 vapour.forceSinglePass=true
 const count=detail?168:86
 const drifts=new T.InstancedMesh(mistCard(),vapour,count)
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
 const drops=new Float32Array((detail?880:240)*6)
 for(let i=0;i<drops.length;i+=6){
  drops[i]=drops[i+3]=rand()*24
  drops[i+1]=drops[i+4]=rand()*12
  drops[i+2]=drops[i+5]=rand()*24
 }
 const lines=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(drops,3))
 const rain=new T.LineSegments(lines,new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,
  vertexShader:`
    uniform float wind,lamp;
    uniform vec2 drift,gust;
    varying float alpha;
    void main(){
      float head=mod(float(gl_VertexID),2.);
      float weight=fract(position.z*3.47);
      float speed=7.6+3.1*weight;
      float trail=.067+.15*weight;
      vec3 p=position+vec3(drift.x,-wind*speed,drift.y);
      p=mod(p-cameraPosition+vec3(12.,4.,12.),vec3(24.,12.,24.))+cameraPosition-vec3(12.,4.,12.);
      p+=head*vec3(gust.x,-speed,gust.y)*(trail/speed);
      vec4 v=viewMatrix*vec4(p,1.);
      float beam=1.-smoothstep(.12,.48,length(v.xy)/max(-v.z,.001));
      float d=length(v.xyz);
      alpha=(.118+.127*lamp*beam)*(.61+.53*head+.21*weight)*smoothstep(.48,2.2,d)*(1.-smoothstep(9.,12.,d));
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

 let rolling=0
 return (f:Frame,road:boolean,threat:number)=>{
  const p=w.cinematic?w.camera.position:w.pos
  dome.position.copy(p)
  rain.visible=!w.reduced
  if(!w.reduced){
   clock.value+=f.dt
   const t=clock.value
   clock.velocity.value.set(.93+.43*Math.sin(.71*t)+.21*Math.sin(1.29*t),-.21+.46*Math.sin(.39*t))
   uniforms.drift.value.addScaledVector(clock.velocity.value,f.dt)
  }
  clock.rain.value=w.reduced||w.mild||!detail?0:1
  rolling=road||w.cinematic||w.mild||w.reduced?0:rolling+f.dt
  sheet(uniforms.storm.value,rolling,w.touch)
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
