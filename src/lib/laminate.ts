import * as T from 'three'

// Light smeared along the grain of black laminate. Coordinates are in metres,
// local to the desk, so the two highlights stay attached to the two practicals.
export function laminate(mix:T.Vector3){
 const material=new T.MeshStandardMaterial({color:0x0b0b0f,roughness:.43,metalness:.1,envMapIntensity:.22})
 material.name='Black oak desktop'
 material.onBeforeCompile=shader=>{
  shader.uniforms.benchLight={value:mix}
  shader.vertexShader='varying vec3 bench;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\nbench=position;')
  shader.fragmentShader=`
   varying vec3 bench;
   uniform vec3 benchLight;
   float fleck(vec2 coord) {
    vec3 n=fract(coord.xyx*vec3(.1031,.11369,.13787));
    n+=dot(n,n.yzx+19.19);
    return fract((n.x+n.y)*n.z);
   }
   float grain(vec2 coord) {
    vec2 k=floor(coord),f=fract(coord);
    f=f*f*(3.-2.*f);
    return mix(mix(fleck(k),fleck(k+vec2(1.,0.)),f.x),
               mix(fleck(k+vec2(0.,1.)),fleck(k+1.),f.x),f.y);
   }
  `+shader.fragmentShader
   .replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    float grooves=grain(bench.xz*vec2(71.,1300.))-.5;
    float fibre=grain(bench.xz*vec2(280.,46.))-.5;
    float dust=grain(bench.xz*1100.)-.5;
    float fine=1.-smoothstep(.00035,.0028,length(fwidth(bench.xz)));
    float finish=fibre*.045+fine*(grooves*.08+dust*.10);
    roughnessFactor+=finish;
   `)
   .replace('#include <opaque_fragment>',`
    if (bench.y>.014) {
     vec3 V=normalize(vViewPosition);
     float rake=1.-max(0.,dot(normal,V));
     float depth=smoothstep(-.17,.54,bench.z);
     // Trace against the wall in desk space. At a grazing angle the
     // laminate stretches the reflected light along the grain.
     vec3 eye=vec3(cameraPosition.z,cameraPosition.y,1.55-cameraPosition.x);
     vec3 refl=reflect(normalize(bench-eye),vec3(0.,1.,0.));
     vec2 hit=bench.xy+refl.xy*(bench.z+.39)/max(.08,-refl.z);
     float scatter=.006*grooves+.013*fibre+.006*dust;
     float offset=(hit.x-.258-.147*benchLight.z+scatter)/(.060+.103*depth);
     float blue=(hit.x+.226+scatter)/(.12+.23*depth);
     float fades=smoothstep(.03,.46,-refl.z);
     float warm=exp(-offset*offset-.95*pow(abs(hit.y-.209),2.))*benchLight.x;
     float cool=exp(-blue*blue-.86*hit.y*hit.y)*benchLight.y;
     vec3 bounce=vec3(.77,.084,.001)*warm+vec3(.002,.021,.17)*cool;
     outgoingLight*=.57+finish;
     outgoingLight+=bounce*(.28+1.12*rake+finish*1.95)*fades;
    }
    #include <opaque_fragment>
   `)
 }
 return {material}
}
