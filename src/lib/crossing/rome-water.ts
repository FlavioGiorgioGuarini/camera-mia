import * as T from 'three'
import type {World} from './api'

// Mirror a camera through the road plane. Clip in eye space so foundations
// below street level cannot cover the bottom half of the reflection.
export function roadLens(){
 const eye=new T.PerspectiveCamera(),forward=new T.Vector3(),surface=new T.Plane()
 const plane=new T.Vector4(),corner=new T.Vector4()
 const projection=new T.Matrix4()
 function align(c:T.PerspectiveCamera){
  eye.position.copy(c.position);eye.position.y*=-1
  c.getWorldDirection(forward);forward.y*=-1
  eye.up.set(0,1,0).applyQuaternion(c.quaternion);eye.up.y*=-1
  eye.lookAt(forward.add(eye.position))
  eye.fov=c.fov;eye.aspect=c.aspect;eye.zoom=c.zoom
  eye.near=c.near;eye.far=Math.min(c.far,195)
  eye.updateProjectionMatrix();eye.updateMatrixWorld()
  projection.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse)
  // Choose the far corner opposite the plane; remap the near face to y=.063.
  surface.setComponents(0,1,0,-.063).applyMatrix4(eye.matrixWorldInverse)
  const {x,y,z}=surface.normal
  plane.set(x,y,z,surface.constant)
  corner.set(Math.sign(x),Math.sign(y),1,1).applyMatrix4(eye.projectionMatrixInverse)
  const dot=plane.dot(corner)
  if(dot<.001)return false
  plane.multiplyScalar(2/dot)
  const m=eye.projectionMatrix.elements
  m[2]=plane.x;m[6]=plane.y;m[10]=plane.z+1;m[14]=plane.w
  eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert()
  return true
 }
 return {eye,projection,align}
}

export function roadWater(w:World,wet:T.MeshStandardMaterial){
 const {eye,projection,align}=roadLens()
 let portrait=w.camera.aspect<1
 const width=w.high?512:288,height=w.high?352:208
 const plate=new T.WebGLRenderTarget(portrait?height:width,portrait?width:height,{
  generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter
 })
 const wetness={value:0},clock={value:0},prev=wet.onBeforeCompile.bind(wet)
 wet.onBeforeCompile=(shader,r)=>{
  prev(shader,r)
  Object.assign(shader.uniforms,{
   roadImage:{value:plate.texture},roadLens:{value:projection},reflection:wetness,rainAge:clock
  })
  shader.fragmentShader=`
   uniform sampler2D roadImage;
   uniform mat4 roadLens;
   uniform float reflection,rainAge;
   `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    if(reflection>0. && faceN.y>.94 && romanPoint.y<.051){
     vec4 shot=roadLens*vec4(romanPoint.x,0.,romanPoint.z,1.);
     vec2 addr=shot.xy/max(shot.w,.01)*.5+.5;
     float rim=min(min(addr.x,addr.y),min(1.-addr.x,1.-addr.y));
     if(rim>0. && shot.w>0.){
      // A film of water between the stones. Split the reflection on
      // aggregate; the smoother, deeper patches keep the window lights.
      float tilt=1.-abs(normalize(cameraPosition-romanPoint).y);
      float depth=smoothstep(.57,.91,texture2D(map,textUV*.15).r*.52+mineral*.19+pool*.29);
      vec2 grain=vec2(pits,texture2D(map,uvRoman*vec2(.72,2.4)).r)-.742;
      vec2 cell=romanPoint.xz*1.63;
      float rnd=fract(52.982*fract(dot(floor(cell),vec2(.06711,.005837))));
      vec2 d=fract(cell)-.5+.29*vec2(rnd-.5,fract(rnd*17.)-.5);
      float age=fract(.714*rainAge+rnd);
      float ring=length(d)-age*.86;
      float splash=(1.-smoothstep(.0,.062,abs(ring)))*(1.-smoothstep(.02,.39,age));
      vec2 bend=grain*vec2(.024,.068)*(1.23-.82*depth)+d*splash*.083;
      float blur=2.28-1.94*depth;
      vec3 image=textureLod(roadImage,addr+bend,blur).rgb;
      float coat=reflection*smoothstep(0.,.065,rim)*(.26+.74*tilt*tilt);
      totalEmissiveRadiance+=coat*((.19+.64*depth)*image+vec3(.076,.097,.131)*splash);
      diffuseColor.rgb*=1.-coat*(.16+.38*depth);
     }
    }`)
 }
 let last=-1,ready=false,interval=0
 const origin=new T.Vector3(),rotation=new T.Quaternion()
 const hidden:T.Object3D[]=[]
 function draw(r:T.WebGLRenderer,t:number,delta:number,onStreet=!!w.driving){
  const c=w.camera
  if(!onStreet||c.position.y<.14){wetness.value=0;ready=false;return}
  if(portrait!==(c.aspect<1)){
   portrait=c.aspect<1
   plate.setSize(portrait?height:width,portrait?width:height)
   ready=false
  }
  if(!w.reduced)clock.value=t
  const turn=Math.abs(rotation.dot(c.quaternion))
  const jump=turn<.982||origin.distanceToSquared(c.position)>49
  // Reproject between updates; never leave an old street in a reverse shot.
  const slow=delta>.028
  interval=T.MathUtils.lerp(interval,slow?.091:w.high?.029:.045,slow?.36:.05)
  if(ready&&!jump&&eye.aspect===c.aspect&&t-last<interval)return
  if(!align(c)){wetness.value=0;ready=false;return}
  const back=r.getRenderTarget(),prior=wet.visible
  // Hide lens overlays and the cockpit, but leave the light slots on the
  // camera intact. Hiding the entire camera recompiles the street at launch.
  for(const child of c.children){
   if(child.visible && !(child instanceof T.Light)){
    hidden.push(child);child.visible=false
   }
  }
  wet.visible=false
  try{
   r.setRenderTarget(plate);r.render(w.scene,eye)
   origin.copy(c.position);rotation.copy(c.quaternion)
   last=t;ready=true;wetness.value=1
  }finally{
   wet.visible=prior
   for(const child of hidden)child.visible=true
   hidden.length=0
   r.setRenderTarget(back)
  }
 }
 function warm(r:T.WebGLRenderer,g:T.Object3D){
  const back=r.getRenderTarget()
  try{r.setRenderTarget(plate);r.compile(g,w.camera,w.scene)}
  finally{r.setRenderTarget(back)}
 }
 function behind(render:()=>void){
  const before=wetness.value
  wetness.value=0
  try{render()}finally{wetness.value=before}
 }
 return {draw,warm,behind,dispose:()=>plate.dispose()}
}

// Droplets detach at the contact patch. They keep their own world position
// through a turn, with short streaks aligned to the direction of travel.
export function tyreWake(parent:T.Group,high:boolean){
 const n=high?168:72
 const spray=new T.BufferGeometry()
 const points=new T.BufferAttribute(new Float32Array(n*6),3).setUsage(T.DynamicDrawUsage)
 const colors=new T.BufferAttribute(new Float32Array(n*6),3).setUsage(T.DynamicDrawUsage)
 spray.setAttribute('position',points);spray.setAttribute('color',colors)
 const fan=new T.LineSegments(spray,new T.LineBasicMaterial({
  transparent:true,blending:T.AdditiveBlending,vertexColors:true,depthWrite:false,opacity:.32
 }))
 fan.frustumCulled=false;fan.visible=false;parent.add(fan)
 const previous=new T.Vector3(),patch=new T.Vector3()
 const drops=Array.from({length:n},(_,i)=>({
  p:new T.Vector3(),v:new T.Vector3(),age:1,spread:Math.sin(i*139.51),lift:(i*.618034)%1
 }))
 let next=0,remainder=0
 return (p:T.Vector3,angle:number,ratio:number,braking:number,dt:number)=>{
  if(ratio<.045){
   if(fan.visible)for(const d of drops)d.age=1
   fan.visible=false;return
  }
  const sin=Math.sin(angle),cos=Math.cos(angle)
  patch.set(p.x+.712*sin,.04,p.z+.712*cos)
  if(!fan.visible)previous.copy(patch)
  fan.visible=true
  remainder+=n*(.5+ratio*1.1)*dt/.16
  const born=Math.floor(remainder);remainder-=born
  for(let i=0;i<Math.min(n,born);i++){
   const d=drops[next];next=(next+1)%n
   const phase=(i+.5)/born;d.age=dt*phase
   const x=d.spread*(1.15+ratio*4.8),z=ratio*(3.1+d.lift*4.5)
   d.v.set(cos*x+sin*z,(1.6+3.1*d.lift)*Math.sqrt(ratio),-sin*x+cos*z)
   d.p.copy(patch).lerp(previous,phase).addScaledVector(d.v,d.age-dt)
  }
  previous.copy(patch)
  let k=0
  for(const d of drops){
   if(d.age>.17)continue
   d.p.addScaledVector(d.v,dt);d.v.y-=9.81*dt
   const shade=(1-d.age/.17)*(.18+.34*ratio)
   const red=shade*(.85+braking*2.7)*(1.-d.age*5)
   points.setXYZ(k,d.p.x,d.p.y,d.p.z)
   points.setXYZ(k+1,d.p.x-d.v.x*.008,d.p.y-d.v.y*.008,d.p.z-d.v.z*.008)
   colors.setXYZ(k,red+shade*.64,shade*.72,shade)
   colors.setXYZ(k+1,0,0,0)
   k+=2;d.age+=dt
  }
  spray.setDrawRange(0,k);points.needsUpdate=colors.needsUpdate=true
 }
}
