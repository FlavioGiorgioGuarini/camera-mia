import * as T from 'three'

// One ceramic surface carries the original white stencil and the two light
// guides. Project in the visor's own XY plane so the art does not stretch
// around the ears, move with the lens, or lift away from the shell.
export const visor={rx:.126,ry:.16,rz:.112,depth:.048}
export function visorGeometry(high:boolean){
 const {rx,ry,rz,depth}=visor
 // Most of the rear hemisphere is sewn inside the hood. Redistribute its
 // triangles to the brow and cheeks and keep the hidden shell closed.
 const cols=high?36:20,rows=high?31:19,front=high?28:16
 const g=new T.SphereGeometry(1,cols,rows)
 const {position,normal,uv}=g.attributes
 for(let i=0;i<=cols;i++){
  const a=Math.PI*(i<=front?i/front:1+(i-front)/(cols-front))
  const cx=-Math.cos(a),cz=Math.sin(a)
  for(let j=0;j<=rows;j++){
   const k=j*(cols+1)+i,y=position.getY(k),r=Math.sqrt(Math.max(0,1-y*y))
   normal.setXYZ(k,cx*r,y,cz*r)
   position.setXYZ(k,cx*r,y,cz*r)
   uv.setXY(k,.5+rx*cx*r/.176,.5+ry*y/.188)
  }
 }
 g.scale(rx,ry,rz).translate(0,0,depth)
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
    // Warm proscenium reflections travel across the cheeks as the head
    // turns. The inset trim stays on the ceramic, clear of the emblem.
    float arch=abs(abs(ray.x+.14*ray.z)-.83+.11*ray.y);
    rail+=vec3(.068,.033,.016)*(1.-smoothstep(.016,.14,arch))*smoothstep(.25,.91,abs(ray.x));
    vec2 shell=point/vec2(.126,.16);
    float edge=dot(shell,shell);
    float bevel=1.-smoothstep(.006,.026+fwidth(edge),abs(edge-.85));
    rail*=1.-.49*smoothstep(.84,.94,edge);
    rail+=vec3(.051,.044,.036)*bevel*(.5+.5*ray.y);
    outgoingLight+=rail*irradiance+emissive*(.087*collar+.215*rim*rim);
    #include <opaque_fragment>`)
   .replace('#include <tonemapping_fragment>',`#include <tonemapping_fragment>
    gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(1.),ink);`)
 }
 return material
}
