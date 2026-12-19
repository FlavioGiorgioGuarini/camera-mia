import * as T from 'three'
import type {earthSeam} from './return-earth'

// Earth only. The shared orbital factory still supplies the registration
// of both maps and the tessellation of the two irregular hemispheres.
type Air=ReturnType<typeof earthSeam>['air']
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
 const key={value:light}
 const terrain=new T.ShaderMaterial({
  uniforms:{...air,key,day:{value:day},cover:{value:cover}},
  defines:high?{CLOUD_SHADOW:1}:{},
  vertexShader:`
   uniform vec3 key;
   uniform float flow;
   attribute float cutDistance;
   varying vec3 radial,toEye;
   varying vec2 groundUV,cloudUV;
   #ifdef CLOUD_SHADOW
    varying vec2 castUV;
   #endif
   varying float faultDistance;
   void main(){
    vec4 p=modelMatrix*vec4(position,1.);
    radial=mat3(modelMatrix)*normal;
    toEye=cameraPosition-p.xyz;
    groundUV=uv;
    cloudUV=uv+vec2(flow*.00063,0.);
    // The local tangent of the map sets the direction of the shadow.
    // Glide the high clouds independently of the continents.
    #ifdef CLOUD_SHADOW
     vec3 sun=normalize((vec4(key,0.)*modelMatrix).xyz);
     float span=max(.13,length(normal.xz));
     vec3 east=vec3(normal.z,0.,-normal.x)/span;
     vec3 north=cross(normal,east);
     vec2 offset=vec2(dot(east,sun)/span,2.*dot(north,sun));
     castUV=cloudUV+.00062*offset/max(.36,dot(normal,sun));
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
 // Render the far surface of the thin shell. The opaque planet masks the
 // centre. Altitude along the view ray fades the outer edge into space.
 const halo=new T.ShaderMaterial({
  uniforms:{key,radius:{value:outer.geometry.parameters.radius}},
  side:T.BackSide,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  vertexShader:`
   varying vec3 radial,toEye;
   void main(){
    vec4 p=modelMatrix*vec4(position,1.);
    radial=mat3(modelMatrix)*normal;
    toEye=cameraPosition-p.xyz;
    gl_Position=projectionMatrix*viewMatrix*p;
   }`,
  fragmentShader:`
   uniform vec3 key;
   uniform float radius;
   varying vec3 radial,toEye;
   void main(){
    vec3 n=normalize(radial),v=normalize(toEye);
    float mu=dot(n,v);
    float altitude=radius*sqrt(max(0.,1.-mu*mu))-50.;
    vec3 tangent=normalize(n-v*mu+vec3(.00001));
    float lit=smoothstep(-.27,.39,dot(tangent,normalize(key)));
    float fade=smoothstep(-.13,.02,altitude)*(1.-smoothstep(.01,.82,altitude));
    vec3 sky=mix(vec3(.019,.159,.42),vec3(.23,.66,1.),lit);
    gl_FragColor=vec4(sky,fade*(.41+.34*lit));
    #include <colorspace_fragment>
   }`
 })
 // The two hemispheres originally shared all three materials. Move both
 // maps to the opaque pass, then release the redundant cloud shells.
 const old=[ground.material,cloud.material,outer.material]
 for(const [surface,haze,rim] of shells){
  surface.material=terrain;surface.name='Earth · surface'
  rim.material=halo;rim.name='Earth · limb'
  haze.removeFromParent();haze.geometry.dispose()
 }
 old.forEach(m=>m.dispose())
}
