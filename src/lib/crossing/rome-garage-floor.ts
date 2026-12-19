import * as T from 'three'

// WheelFL and WheelRL in the five source GLBs, rounded to the millimetre.
// The cold-load cards have no scene graph. The real hubs take over as soon
// as each model replaces its card. X is the absolute half track, Z the axle.
const preview:Record<string,[number,number,number,number]>={
 ferrari:[.844,-1.196,.851,1.451],
 diablo:[.827,-1.376,.855,1.315],
 dodge:[.81,-1.544,.83,1.416],
 panda:[.686,-1.056,.686,1.217],
 twingo:[.682,-1.133,.682,1.214]
}

function supports(car:T.Object3D,track:T.Vector4){
 const front=car.getObjectByName('WheelFL'),rear=car.getObjectByName('WheelRL')
 if(!front||!rear){
  const pair=car.name.startsWith('Preview ')?preview[car.name.slice(8)]:undefined
  if(pair)track.fromArray(pair)
  return
 }
 track.set(Math.abs(front.position.x),front.position.z,Math.abs(rear.position.x),rear.position.z)
 // Keep only the paint colour. Respraying mutates it in place, so no search
 // through the parts, texture reads or allocations are needed per frame.
 let tint:T.Color|undefined
 car.traverse(o=>{
  if(tint||!(o instanceof T.Mesh))return
  const materials=Array.isArray(o.material)?o.material:[o.material]
  for(const mat of materials){
   if(mat instanceof T.MeshStandardMaterial&&/^(carpaint|body|twingo-rigpaint)$/i.test(mat.name)){
    tint=mat.color;break
   }
  }
 })
 return tint
}

// Material.001 also covers vertical factory walls. Evaluate the treatment
// only on the two slab triangles at y=0 after the building's transform.
const declarations=`
 varying vec3 garagePoint;
 uniform vec4 bays;
 uniform vec4 axles[5];
 uniform vec3 paintTint[5];
 float roundedPan(vec2 p,vec2 halfExtent){
  vec2 q=abs(p)-halfExtent+vec2(.324);
  return min(max(q.x,q.y),0.)+length(max(q,vec2(0.)))-.324;
 }`

const concrete=`
 float garageShade=1.;
 vec3 bounce=vec3(0.);
 if(abs(garagePoint.y)<.003){
  vec2 slab=garagePoint.xz;
  float index=clamp(floor((slab.x-bays.x)/bays.y+.5),0.,4.);
  vec2 centre=vec2(bays.x+index*bays.y,0.);
  mat2 inverseYaw=mat2(bays.z,bays.w,-bays.w,bays.z);
  vec2 p=inverseYaw*(slab-centre);
  vec4 track=axles[int(index)];
  // The concrete's own aggregate breaks up both the polished patches and
  // the worn bay corners. Retain the original albedo, UVs and cracks.
  float grit=dot(diffuseColor.rgb,vec3(.23,.66,.11));
  float polish=smoothstep(.067,.321,grit);
  vec2 edge=abs(p)-vec2(1.406,2.733);
  float aa=clamp(fwidth(p.x)+fwidth(p.y),.004,.088);
  float stripe=1.-smoothstep(.017,.017+aa,abs(max(edge.x,edge.y)));
  stripe*=smoothstep(-.54,-.48,min(edge.x,edge.y));
  float wear=smoothstep(.069,.184,grit)*(.91-.59*polish);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.63,.368,.086),stripe*wear);
  roughnessFactor=mix(.605,.341,polish)+.12*stripe;
  if(track.x>0.){
   vec2 axle=p.y<0.?track.xy:track.zw;
   float wide=smoothstep(.697,.821,max(track.x,track.z));
   vec2 halfExtent=vec2(max(track.x,track.z)+.058,.5*(track.w-track.y)+mix(.461,.797,wide));
   float chassis=roundedPan(p,halfExtent);
   float contact=1.-smoothstep(-.342,.183,chassis);
   float penumbra=1.-smoothstep(-.647,.565,chassis);
   vec2 footprint=(vec2(abs(p.x),p.y)-axle)/mix(vec2(.133,.163),vec2(.192,.201),wide);
   float tyre=dot(footprint,footprint);
   float tread=1.-smoothstep(.11,1.56,tyre);
   float skirt=1.-smoothstep(.22,7.46,tyre);
   garageShade=(1.-.56*contact)*(1.-.624*penumbra)*(1.-.72*tread)*(1.-.49*skirt);
   // Intersect the reflected viewing ray with the height of the lower
   // panels. Concrete scatters the return over a wide, broken silhouette.
   vec2 ray=inverseYaw*(slab-cameraPosition.xz)/max(.4,cameraPosition.y);
   vec2 reflected=p+ray*(.267+.076*polish);
   float blur=roundedPan(reflected,halfExtent);
   float limit=1.-smoothstep(2.136,2.616,abs(slab.x-centre.x));
   float varnish=limit*(.34+.66*polish)*(1.-contact);
   float hull=1.-smoothstep(-.381,.284,blur);
   float grazing=dot(ray,ray)/(3.+dot(ray,ray));
   garageShade*=1.-.341*hull*varnish;
   vec3 tint=paintTint[int(index)];
   bounce+=varnish*hull*grazing*(vec3(.016,.022,.028)+.113*tint);
   #ifdef GARAGE_DETAIL
    // A broad glancing return on the exposed edge of the rocker panel.
    float line=1.-smoothstep(.012,.193,abs(blur+.044));
    bounce+=line*varnish*grazing*(vec3(.041,.058,.081)+.091*tint);
   #endif
  }
 }`

export function garageFloor(factory:T.Group,slots:T.Group[],high:boolean){
 const tracks=slots.map(()=>new T.Vector4(0,0,0,0))
 const paint=slots.map(()=>new T.Color(0))
 const prior:Array<T.Object3D|undefined>=[]
 const colors:Array<T.Color|undefined>=[]
 const yaw=slots[0].rotation.y
 const bays=new T.Vector4(slots[0].position.x,slots[1].position.x-slots[0].position.x,Math.cos(yaw),Math.sin(yaw))
 factory.traverse(o=>{
  if(!(o instanceof T.Mesh))return
  const m=o.material
  if(!(m instanceof T.MeshStandardMaterial)||m.name!=='Material.001')return
  if(m.map)m.map.anisotropy=high?4:2
  m.customProgramCacheKey=()=>high?'garage-floor-detail':'garage-floor'
  m.onBeforeCompile=s=>{
   s.uniforms.bays={value:bays};s.uniforms.axles={value:tracks};s.uniforms.paintTint={value:paint}
   s.vertexShader='varying vec3 garagePoint;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    garagePoint=(modelMatrix*vec4(transformed,1.)).xyz;`)
   s.fragmentShader=(high?'#define GARAGE_DETAIL\n':'')+declarations+'\n'+s.fragmentShader
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+concrete)
    .replace('#include <opaque_fragment>',`
     outgoingLight=outgoingLight*garageShade+bounce;
     #include <opaque_fragment>`)
  }
 })
 return ()=>{
  for(let i=0;i<slots.length;i++){
   const child=slots[i].children[0]
   const visible=slots[i].visible&&child?.visible?child:undefined
   if(visible!==prior[i]){
    prior[i]=visible;tracks[i].set(0,0,0,0);paint[i].setHex(0)
    colors[i]=visible?supports(visible,tracks[i]):undefined
   }
   const tint=colors[i]
   if(tint)paint[i].copy(tint)
  }
 }
}
