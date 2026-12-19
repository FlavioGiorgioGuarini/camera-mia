import * as T from 'three'
import type {earthSeam} from './return-earth'

// Earth only. The shared orbital factory still supplies the registration
// of both maps and the tessellation of the two irregular hemispheres.
type Air=ReturnType<typeof earthSeam>['air']

// Keep the two fault lines registered, but only use alternate samples
// for the atmosphere. The hull encloses the physical shell even halfway
// along its longest chord. The fragment shader sets the actual altitude.
function limbHull(mesh:T.Mesh,source:T.SphereGeometry,high:boolean){
 const {radius,widthSegments:n,heightSegments:m}=source.parameters
 const w=n/2,h=m/2,p=source.attributes.position
 const scale=1+(high?.11:.30)/radius
 const vertices=new Float32Array(3*(w+1)*(h+1))
 const index=new Uint16Array(6*w*(h-1))
 let k=0
 for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
  const from=2*(j*(n+1)+i),b=j*(w+1)+i
  vertices[3*b]=p.getX(from)*scale
  vertices[3*b+1]=p.getY(from)*scale
  vertices[3*b+2]=p.getZ(from)*scale
  if(i===w||j===h)continue
  const d=b+w+2
  if(j>0){index[k++]=b+1;index[k++]=b;index[k++]=d}
  if(j<h-1){index[k++]=b;index[k++]=d-1;index[k++]=d}
 }
 const hull=new T.BufferGeometry()
 hull.setAttribute('position',new T.BufferAttribute(vertices,3))
 hull.setIndex(new T.BufferAttribute(index,1))
 mesh.geometry=hull
 source.dispose()
}

export function returnAtmosphere(sphere:T.Group,high:boolean,light:T.Vector3,air:Air){
 const halves=sphere.children.filter(o=>o instanceof T.Group)
 const shells=halves.map(g=>g.children.filter((o):o is T.Mesh<T.SphereGeometry,T.Material>=>
  o instanceof T.Mesh&&o.geometry instanceof T.SphereGeometry))
 if(shells.length!==2||shells.some(row=>row.length!==3))return
 const [ground,cloud,outer]=shells[0]
 const day=(ground.material as T.MeshStandardMaterial).map
 const cover=(cloud.material as T.MeshBasicMaterial).map
 if(!day||!cover)return
 // The cloud map encodes coverage, not emitted brightness. Read its scalar
 // value directly. The renderer owns the two shared textures until release.
 cover.colorSpace=T.NoColorSpace
 if(!high)day.anisotropy=cover.anisotropy=1
 const key={value:light},radius=ground.geometry.parameters.radius
 const cloudDepth={value:(cloud.geometry.parameters.radius/radius)**2-1}
 const terrain=new T.ShaderMaterial({
  uniforms:{...air,key,cloudDepth,day:{value:day},cover:{value:cover}},
  defines:high?{CLOUD_SHADOW:1}:{},
  vertexShader:`
   uniform vec3 key;
   uniform float flow,cloudDepth;
   attribute float cutDistance;
   varying vec3 radial,toEye;
   varying vec2 groundUV,cloudUV;
   #ifdef CLOUD_SHADOW
    varying vec2 castUV;
   #endif
   varying float faultDistance;
   // Intersect a unit-sphere surface ray with the original 50.42 cloud
   // radius. Project the short displacement onto the map's local axes.
   vec2 drift(vec3 dir,vec3 east,vec3 north,float span){
    float mu=max(0.,dot(normal,dir));
    float travel=cloudDepth/(sqrt(mu*mu+cloudDepth)+mu);
    vec2 shift=vec2(dot(east,dir)/span,2.*dot(north,dir));
    return shift*(travel*.15915494*smoothstep(.13,.31,span));
   }
   void main(){
    vec4 p=modelMatrix*vec4(position,1.);
    radial=mat3(modelMatrix)*normal;
    toEye=cameraPosition-p.xyz;
    groundUV=uv;
    vec2 wind=uv+vec2(flow*.00063,0.);
    float span=max(.13,length(normal.xz));
    vec3 east=vec3(normal.z,0.,-normal.x)/span;
    vec3 north=cross(normal,east);
    cloudUV=wind+drift(normalize(toEye*mat3(modelMatrix)),east,north,span);
    // The cloud seen by the pilot moves with the viewpoint. Its shadow
    // is cast from the sun and must not follow the approaching camera.
    #ifdef CLOUD_SHADOW
     castUV=wind+drift(normalize(key*mat3(modelMatrix)),east,north,span);
    #endif
    faultDistance=cutDistance;
    gl_Position=projectionMatrix*viewMatrix*p;
   }`,
  fragmentShader:`
   uniform sampler2D day,cover;
   uniform vec3 key;
   uniform float opening,energy;
   varying vec3 radial,toEye;
   varying vec2 groundUV,cloudUV;
   #ifdef CLOUD_SHADOW
    varying vec2 castUV;
   #endif
   varying float faultDistance;
   void main(){
    vec3 n=normalize(radial),v=normalize(toEye),sun=normalize(key);
    float mu=clamp(dot(n,v),0.,1.),solar=dot(n,sun);
    float dawn=smoothstep(-.17,.23,solar);
    float limb=1.-mu,airmass=limb*limb;
    vec3 albedo=texture2D(day,groundUV).rgb;
    float mist=texture2D(cover,cloudUV).r;
    float shadow=mist;
    #ifdef CLOUD_SHADOW
     shadow=texture2D(cover,castUV).r;
    #endif
    float ocean=smoothstep(.002,.021,albedo.b-max(albedo.g,albedo.r));
    vec3 floorLight=vec3(.002,.006,.014)+albedo*vec3(.042,.077,.136);
    vec3 color=mix(floorLight,albedo*(.25+.94*max(0.,solar)),dawn);
    color*=1.-dawn*.42*shadow;
    // A broad glint on open sea, obscured by the cloud layer above it.
    float mirror=max(0.,dot(reflect(-sun,n),v));
    color+=vec3(.58,.68,.77)*ocean*pow(mirror,38.)*dawn;
    vec3 cirrus=mix(vec3(.021,.042,.086),vec3(.94,.964,1.),dawn*(.51+.49*max(0.,solar)));
    color=mix(color,cirrus,smoothstep(.035,.89,mist)*.92);
    float dusk=1.-smoothstep(.0,.21,abs(solar));
    vec3 sky=mix(vec3(.008,.045,.133),vec3(.072,.317,.65),dawn);
    color=mix(color,sky,airmass*(.27+.54*limb));
    color+=vec3(.17,.064,.021)*dusk*(.12+.55*airmass);
    float edge=1.-smoothstep(.008,.052,faultDistance);
    color+=edge*energy*opening*mix(vec3(.037,.184,.284),vec3(.43,.079,.011),opening);
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
   }`
 })
 // The opaque ground masks the far hull. Project its interpolated radius
 // onto the plane perpendicular to the ray, without first normalizing it.
 // This cancels chord sag and keeps the apparent limb circular.
 const halo=new T.ShaderMaterial({
  uniforms:{key,radius:{value:radius},thickness:{value:outer.geometry.parameters.radius-radius}},
  side:T.BackSide,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  vertexShader:`
   varying vec3 radial,toEye;
   void main(){
    vec4 p=modelMatrix*vec4(position,1.);
    radial=mat3(modelMatrix)*position;
    toEye=cameraPosition-p.xyz;
    gl_Position=projectionMatrix*viewMatrix*p;
   }`,
  fragmentShader:`
   uniform vec3 key;
   uniform float radius,thickness;
   varying vec3 radial,toEye;
   void main(){
    vec3 v=normalize(toEye);
    vec3 tangent=radial-v*dot(radial,v);
    float impact=length(tangent);
    float h=(impact-radius)/thickness;
    float solar=dot(tangent,normalize(key))/max(.001,impact);
    float lit=smoothstep(-.25,.36,solar);
    // The sun grazes a longer column of dense air at the terminator.
    float dusk=1.-smoothstep(.015,.23,abs(solar+.045));
    float fade=smoothstep(-.13,.015,h)*(1.-smoothstep(.71,1.,h));
    float density=exp(-2.48*max(0.,h));
    vec3 sky=mix(vec3(.017,.102,.34),vec3(.27,.69,1.),lit);
    sky+=vec3(.63,.185,.054)*dusk*density;
    gl_FragColor=vec4(sky,fade*density*(.38+.52*lit));
    #include <colorspace_fragment>
   }`
 })
 // The two hemispheres originally shared all three materials. Move both
 // maps to the opaque pass, then release the redundant cloud shells.
 const old=[ground.material,cloud.material,outer.material]
 for(const [surface,haze,rim] of shells){
  surface.material=terrain;surface.name='Earth · surface'
  limbHull(rim,rim.geometry,high)
  rim.material=halo;rim.name='Earth · limb'
  haze.removeFromParent();haze.geometry.dispose()
 }
 old.forEach(m=>m.dispose())
}
