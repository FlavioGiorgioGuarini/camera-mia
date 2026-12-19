import * as T from 'three'

// The still shot needs enough clearance for the widest point in the split.
export function orbitDistance(aspect:number,split=1,lift=1,focus=1){
 const pixels=Math.max(.31,Math.min(aspect,1.2))
 const distance=10.4+(17.6+10.7*split)*lift
 const fit=1+Math.max(0,(.72+.1*split)/pixels-1)*focus
 return distance*fit
}

// Time in seconds from the first view above the cloud deck. Run the same
// simulation backwards after maximum expansion. No velocities to reset on skip.
export function orbitState(age:number,aspect:number){
 const turn=4.79
 const t=Math.max(0,age<turn?age:turn*(1-(age-turn)/(8.75-turn)))
 const smooth=T.MathUtils.smoothstep
 const split=smooth(t,2.1,4.46)
 const pressure=smooth(t,2.84,4.79)
 const ignition=smooth(t,1.58,2.83)
 const lift=smooth(t,0,2.18)
 const focus=smooth(t,0,1.85)
 return {time:t,split,pressure,ignition,distance:orbitDistance(aspect,split,lift,focus)}
}

// Optional local Earth data. Keep the procedural surface usable offline if
// either download is interrupted. Never delay the chase or the chapter change.
export function earthLayers(base:string,high:boolean,continents:T.Texture){
 const pending=[continents]
 const day={value:null as T.Texture|null},vapour={value:null as T.Texture|null}
 const useMap={value:0},useClouds={value:0}
 let closing=false,started=false
 const loader=new T.TextureLoader()
 function load(name:string,uniform:typeof day,visible:typeof useMap,srgb:boolean){
  loader.load(base+'orbit/'+name+'.webp',(texture:T.Texture<HTMLImageElement|HTMLCanvasElement>)=>{
   if(closing){texture.dispose();return}
   if(!high){
    // Keep both maps under 5.4 MiB total on the lighter profile, including mipmaps.
    const c=document.createElement('canvas');c.width=1024;c.height=512
    const ctx=c.getContext('2d')
    if(ctx){ctx.drawImage(texture.image as HTMLImageElement,0,0,c.width,c.height);texture.image=c}
   }
   if(srgb)texture.colorSpace=T.SRGBColorSpace
   texture.anisotropy=high?4:1;texture.wrapS=T.RepeatWrapping
   uniform.value=texture;texture.needsUpdate=true
   pending.push(texture)
   visible.value=.001
  },undefined,()=>{ /* Retain the independent procedural layer. */ })
 }
 function request(){
  if(started||closing)return
  started=true
  load('earth_daymap',day,useMap,true)
  load('earth_clouds',vapour,useClouds,false)
 }
 function advance(dt:number){
  for(const k of [useMap,useClouds])if(k.value>0)k.value=Math.min(1,k.value+dt*1.52)
 }
 // One upload per frame during the final approach instead of three on
 // the first frame above the clouds. run.release owns the uniforms.
 function warm(renderer:T.WebGLRenderer){
  const next=pending.shift()
  if(next)renderer.initTexture(next)
 }
 return {request,advance,warm,close(){closing=true;pending.length=0},uniforms:{continents:{value:continents},day,vapour,useMap,useClouds}}
}

// Flare, hot gas and basalt share a reversible clock. Vertex positions stay
// in world space so the burst can pass behind the shells as well as over them.
export function ejecta(space:T.Group,high:boolean,random:()=>number,noise:string){
 const phase={value:0},energy={value:0},time={value:0}
 const shell=new T.Mesh(new T.SphereGeometry(1,high?72:40,high?48:26),new T.ShaderMaterial({
  uniforms:{phase,energy,time},transparent:true,side:T.DoubleSide,depthWrite:false,
  blending:T.AdditiveBlending,forceSinglePass:true,
  vertexShader:`
   varying vec3 v,n,axis;
   void main(){
    axis=position;
    vec4 p=modelViewMatrix*vec4(position,1.);
    n=normalMatrix*normal;v=-p.xyz;
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   varying vec3 v,n,axis;
   uniform float phase,energy,time;
   ${noise}
   void main(){
    vec3 a=normalize(axis);
    float limb=abs(dot(normalize(n),normalize(v)));
    float rock=noise(a*14.+time*.56);
    float dust=rock*.51+noise(a*39.-time*.6)*.31+noise(a*79.)*.18;
    float mist=smoothstep(.22,.72,dust);
    float rim=exp(-18.*limb)*mist;
    float cloud=exp(-5.4*limb)*pow(mist,3.);
    float belt=exp(-17.*abs(a.y+.29*a.z-.11*a.x+(dust-.5)*.064));
    float arc=pow(mist,2.)*belt;
    vec3 warm=mix(vec3(1.,.12,.025),vec3(1.,.67,.29),rock);
    vec3 c=warm*(.11*rim+.036*cloud+arc*1.6)+vec3(.17,.33,.62)*mist*rim*.22;
    gl_FragColor=vec4(c,energy*(.88-.29*phase)*(.047+.953*belt+.135*mist));
    #include <colorspace_fragment>
   }`
 }))
 space.add(shell)
 const count=high?1480:570
 const geometry=new T.BufferGeometry()
 const pos=new Float32Array(count*6),params=new Float32Array(count*6)
 for(let i=0;i<count;i++){
  const theta=random()*Math.PI*2,a=(random()-.5)*1.46,b=Math.sqrt(1-a*a)
  const speed=.32+random()*.91,delay=random()*.48,heat=random()**2
  for(let j=0;j<2;j++){
   const k=i*6+j*3
   pos[k]=a;pos[k+1]=Math.cos(theta)*b;pos[k+2]=Math.sin(theta)*b
   params[k]=speed;params[k+1]=delay;params[k+2]=(j?1:-1)*(.008+heat)
  }
 }
 geometry.setAttribute('position',new T.BufferAttribute(pos,3))
 geometry.setAttribute('launch',new T.BufferAttribute(params,3))
 const jets=new T.LineSegments(geometry,new T.ShaderMaterial({
  uniforms:{energy,time},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
   attribute vec3 launch;
   uniform float energy,time;
   varying vec4 ember;
   void main(){
    float u=clamp((time-2.67-launch.y)/1.69,0.,1.);
    float head=step(0.,launch.z);
    float heat=abs(launch.z);
    float r=6.+launch.x*u*(24.-5.*u)-(1.-head)*(.11+heat*1.16)*(.15+sin(2.84*u));
    vec3 point=r*position;
    point.x+=2.2*sin(3.14*u)*position.z;
    ember=vec4(mix(vec3(.64,.041,.009),vec3(1.,.72,.29),heat),
      energy*(.19+.81*head)*(.24+.76*heat));
    gl_Position=projectionMatrix*modelViewMatrix*vec4(point,1.);
   }`,
  fragmentShader:`
   varying vec4 ember;
   void main(){
    gl_FragColor=ember;
    #include <colorspace_fragment>
   }`
 }))
 jets.frustumCulled=false;space.add(jets)
 return (state:ReturnType<typeof orbitState>,quiet:boolean)=>{
  phase.value=state.pressure;time.value=state.time
  energy.value=T.MathUtils.smoothstep(time.value,2.83,3.54)*(quiet?.49:1)
  jets.visible=shell.visible=energy.value>.001
  shell.scale.setScalar(8.7+14.8*phase.value)
 }
}
