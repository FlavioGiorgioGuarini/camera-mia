import * as T from 'three'

// One ceramic surface carries the original white stencil and the two light
// guides. Project in the visor's own XY plane so the art does not stretch
// around the ears, move with the lens, or lift away from the shell.
export const visor={rx:.126,ry:.16,rz:.112,depth:.048}
export function visorGeometry(high:boolean){
 const {rx,ry,rz,depth}=visor
 const g=new T.SphereGeometry(1,high?40:24,high?28:16).scale(rx,ry,rz).translate(0,0,depth)
 const {position,uv}=g.attributes
 for(let i=0;i<position.count;i++){
  uv.setXY(i,.5+position.getX(i)/.176,.5+position.getY(i)/.188)
 }
 return g
}

export function ceramic(logo:T.Texture,accent:T.Color){
 const material=new T.MeshStandardMaterial({
  color:0x151926,metalness:.27,roughness:.215,map:logo,emissive:accent
 })
 material.name='IX · Ceramica'
 material.onBeforeCompile=shader=>{
  const link='varying float vFront;\n'
  shader.vertexShader=link+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vFront=position.z-${visor.depth};`)
  shader.fragmentShader=link+shader.fragmentShader
   .replace('#include <map_fragment>',`
    vec2 stencilUV=vMapUv-.5;
    vec2 point=stencilUV*vec2(.176,.188);
    float face=step(0.,vFront);
    float ink=texture2D(map,vMapUv).a;
    ink=smoothstep(.18,.52,ink)*face*step(max(abs(stencilUV.x),abs(stencilUV.y)),.5);
    // Filter the narrow paired lines in metres, including the distant shot.
    float pixel=max(.00012,fwidth(point.x));
    vec2 d=abs(point.x-vec2(.092,.096));
    vec2 w=vec2(.0017,.0009);
    vec2 coverage=clamp((min(d+pixel*.5,w)-max(d-pixel*.5,-w))/pixel,0.,1.);
    float end=1.-smoothstep(.064,.068,abs(point.y+.006));
    float glow=1.-smoothstep(.001,.012,abs(point.x-.094));
    totalEmissiveRadiance*=face*end*(.96*(coverage.x+coverage.y)+.109*glow);
   `)
   .replace('#include <opaque_fragment>',`
    // Reflections of the balcony, overhead key and illuminated collar.
    // The local light level follows the auditorium's actual dimmer.
    vec3 eye=normalize(vViewPosition);
    vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
    float rim=1.-clamp(dot(normal,eye),0.,1.);
    float gallery=abs(ray.y-.36+.11*ray.x);
    float silk=1.-smoothstep(.04,.31,gallery);
    float gold=1.-smoothstep(.0,.053,abs(gallery-.094));
    float collar=1.-smoothstep(.01,.27,abs(ray.y+.72));
    vec3 rail=vec3(.041,.032,.029)*silk+vec3(.096,.064,.035)*gold;
    outgoingLight+=rail*irradiance+emissive*(.087*collar+.215*rim*rim);
    #include <opaque_fragment>`)
   .replace('#include <tonemapping_fragment>',`#include <tonemapping_fragment>
    gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(1.),ink);`)
 }
 return material
}
