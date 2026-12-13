import * as T from 'three'
import type {World} from './api'

// One tiled floor in shop coordinates. The projection stays relative to the
// floor as the cashier aligns the entire set to the first point on the road.
export function glaze(w:World,shop:T.Group,grain:T.Texture){
 const damp=new T.MeshStandardMaterial({map:grain,roughness:.46,metalness:.17})
 const floor=new T.Mesh(new T.PlaneGeometry(12,12.4).rotateX(-Math.PI/2),damp)
 shop.add(floor)
 const plate=new T.WebGLRenderTarget(w.high?512:288,w.high?384:224,{
  depthBuffer:true,stencilBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter
 })
 const projector=new T.Matrix4(),clock={value:0},strength={value:0}
 damp.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{
   glazeMap:{value:plate.texture},glazeMatrix:{value:projector},rainClock:clock,shine:strength
  })
  shader.vertexShader='varying vec3 tilePosition;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n tilePosition=position;')
  shader.fragmentShader=`
   varying vec3 tilePosition;
   uniform sampler2D glazeMap;
   uniform mat4 glazeMatrix;
   uniform float rainClock;
   uniform float shine;
   vec2 ripple(vec2 p,float t){
    float radius=length(p);
    float wave=sin(radius*131.-t*22.);
    float ring=1.-smoothstep(.0,.13,abs(radius-t*.19));
    return p/max(.003,radius)*wave*ring*(1.-smoothstep(.2,1.52,t));
   }
  `+shader.fragmentShader.replace('#include <map_fragment>',`
   vec2 p=tilePosition.xz;
   vec2 grid=abs(fract(p)-.5);
   float edge=max(grid.x,grid.y);
   float wear=texture2D(map,p*.79).r;
   float fine=texture2D(map,p*4.76).r;
   float stone=texture2D(map,p*.105+vec2(.13,.41)).r;
   float pool=smoothstep(.706,.922,stone*.72+wear*.28);
   float joint=1.-smoothstep(.484,.497,edge+(fine-.78)*.012);
   float disk=mod(floor(p.x)+floor(p.y),2.);
   vec3 tint=mix(vec3(.021,.051,.046),vec3(.167,.223,.201),disk);
   float lane=abs(p.x-clamp(floor(p.x/3.25+.5),-1.,1.)*3.25);
   float gap=length(max(vec2(lane-.89,abs(p.y)-1.66),0.));
   float ao=mix(.16,1.,smoothstep(.01,.65,gap));
   ao*=smoothstep(0.,.52,5.2-abs(p.x));
   diffuseColor.rgb=mix(vec3(.027,.038,.036),tint,joint)*ao*(.72*wear+.50*fine)*(.95-.38*pool);
   vec4 ray=glazeMatrix*vec4(tilePosition,1.);
   vec2 uv=ray.xy/max(.001,ray.w)*.5+.5;
   vec2 bend=vec2(texture2D(map,p.yx*.97).r,wear)-.80;
   bend+=.16*(fine-.74)+smoothstep(.45,.5,grid)*sign(fract(p)-.5)*.8;
   if(rainClock>0.){
    vec2 wave=ripple(p-vec2(-1.51,2.52),mod(rainClock,2.36))
      +ripple(p-vec2(1.58,.44),mod(rainClock+.67,1.91))
      +ripple(p-vec2(.47,-3.95),mod(rainClock+1.79,2.16));
    bend+=wave*1.72;
   }
   vec2 shifted=uv+bend*vec2(.016,.039);
   float blur=mix(2.65,.58,pool)+.32*wear;
   vec3 mirror=textureLod(glazeMap,shifted,blur).rgb;
   float rim=smoothstep(0.,.05,min(uv.x,min(1.-uv.x,min(uv.y,1.-uv.y))));
   float fresnel=pow(1.-abs(dot(normalize(vViewPosition),normalize(vNormal))),2.);
   float coat=shine*(.22+.38*pool+.1*fresnel)*(.48+.52*joint);
   totalEmissiveRadiance+=mirror*rim*coat*ao;
  `)
 }
 const eye=new T.PerspectiveCamera(),from=new T.Vector3(),forward=new T.Vector3(),origin=new T.Vector3()
 const prior=new T.Quaternion()
 let ready=false,last=-10,age=0
 function tick(dt:number){
  age+=dt
  if(w.cinematic)strength.value=Math.max(0,strength.value-dt*4)
  if(!w.reduced)clock.value=age
 }
 function draw(renderer:T.WebGLRenderer){
  const c=w.camera
  if(!shop.visible||c.position.y<.14){strength.value=0;return}
  // A static view keeps the last pass. Reproject it in the shader. Never
  // redraw during payment after we leave the interior for the street.
  if(w.cinematic)return
  const moving=origin.distanceToSquared(c.position)>.00028||Math.abs(prior.dot(c.quaternion))<.99999
  if(ready&&eye.aspect===c.aspect&&(!moving||age-last<(w.high?.03:.054)))return
  const scene=w.scene
  from.copy(c.position);from.y*=-1
  c.getWorldDirection(forward);forward.y*=-1
  eye.position.copy(from)
  eye.up.set(0,1,0).applyQuaternion(c.quaternion);eye.up.y*=-1
  eye.lookAt(from.add(forward))
  eye.fov=c.fov;eye.aspect=c.aspect;eye.near=c.near;eye.far=c.far
  eye.zoom=c.zoom;eye.updateProjectionMatrix();eye.updateMatrixWorld()
  shop.updateWorldMatrix(true,false)
  projector.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse).multiply(shop.matrixWorld)
  const back=renderer.getRenderTarget()
  floor.visible=false
  try{
   renderer.setRenderTarget(plate)
   renderer.render(scene,eye)
   origin.copy(c.position);prior.copy(c.quaternion)
   ready=true;strength.value=1;last=age
  }finally{
   renderer.setRenderTarget(back);floor.visible=true
  }
 }
 function warmup(r:T.WebGLRenderer){
  const previous=r.getRenderTarget()
  try{
   r.setRenderTarget(plate)
   r.compile(w.scene,eye)
  }finally{r.setRenderTarget(previous)}
 }
 return {draw,tick,warmup,dispose(){plate.dispose()}}
}
