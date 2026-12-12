import type {MeshStandardMaterial} from 'three'

// Sample in the bind pose so fine markings follow the jaw and tendons.
export function dermis(material:MeshStandardMaterial){
 material.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 rest;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nrest=position;')
  shader.fragmentShader=`
   varying vec3 rest;
   float seed3(vec3 p){
    p=fract(p*.1031);p+=dot(p,p.zyx+31.32);
    return fract((p.x+p.y)*p.z);
   }
   float tissue(vec3 p){
    vec3 u=fract(p),i=floor(p);
    u=u*u*(3.-2.*u);
    return mix(mix(mix(seed3(i),seed3(i+vec3(1,0,0)),u.x),
        mix(seed3(i+vec3(0,1,0)),seed3(i+vec3(1,1,0)),u.x),u.y),
      mix(mix(seed3(i+vec3(0,0,1)),seed3(i+vec3(1,0,1)),u.x),
        mix(seed3(i+vec3(0,1,1)),seed3(i+1.),u.x),u.y),u.z);
   }
  `+shader.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
      float black=1.-smoothstep(.004,.036,dot(diffuseColor.rgb,vec3(.33333)));
      float broken=tissue(rest*28.);
      float pore=tissue(rest*344.);
      float spot=tissue(rest*93.);
      vec3 pulse=rest*vec3(27.,13.,23.)+broken*.64+spot*.14;
      float vessel=1.-smoothstep(.0,.046,abs(tissue(pulse)-.48));
      float skin=(1.-black);
      diffuseColor.rgb*=mix(vec3(1.),vec3(.75+broken*.38+.31*(pore-.5)+.22*(spot-.5))*
         mix(vec3(1.),vec3(.64,.53,.58),vessel*smoothstep(.22,.6,spot)),skin);
    `)
    .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
      roughnessFactor=mix(clamp(roughnessFactor*.84+.18*(pore-.5),.3,.86),.17,black);
    `)
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      vec2 relief=vec2(dFdx(pore),dFdy(pore));
      normal=normalize(normal+vec3(relief*.19*skin,0.));
    `)
    .replace('#include <opaque_fragment>',`
      vec3 refl=reflect(normalize(vViewPosition),normal);
      float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
      outgoingLight+=rim*vec3(.033,.021,.015)*(.3+broken);
      float sheen=pow(max(0.,dot(refl,normalize(vec3(.44,-.68,-1.)))),40.);
      outgoingLight+=black*(sheen*vec3(.39,.46,.54)+vec3(.045,.054,.058)*smoothstep(.42,.56,-refl.y));
      #include <opaque_fragment>`)
 }
}
