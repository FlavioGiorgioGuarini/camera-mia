import * as T from 'three'
import type {World} from './api'

// The same source appears in the distant gas and in each facet of glass.
const sky=`
  vec3 air(vec3 d){
    float slope=d.y+.27*d.x+.06*sin(4.*d.z);
    float band=exp(-6.*abs(slope));
    vec3 base=mix(vec3(.002,.005,.021),vec3(.008,.064,.109),band);
    vec3 sun=normalize(vec3(.62,.27,-.88));
    float glow=clamp(dot(d,sun),0.,1.);
    return base+vec3(.32,.107,.041)*pow(glow,12.)+vec3(1.,.51,.19)*pow(glow,120.);
  }
`

// Periodic, mipmapped noise. No canvas or image fetch, including during resume.
function veil(){
  const n=128,bytes=new Uint8Array(4*n*n)
  let seed=81237
  for(let i=0;i<bytes.length;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    bytes[i]=seed>>>24
  }
  const map=new T.DataTexture(bytes,n,n)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=true;map.needsUpdate=true
  return map
}

export function universe(w:World){
  // Render after opaque cells so hidden pixels skip the sky shader. Recover
  // a translation-free ray for any aspect ratio, without sphere tessellation.
  const field=veil()
  const background=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    depthWrite:false,uniforms:{field:{value:field},contrast:{value:w.mild?.65:1}},
    defines:w.high?{FINE_GAS:1}:{},
    vertexShader:`
      varying vec3 ray;
      void main(){
        vec4 view=inverse(projectionMatrix)*vec4(position.xy,0.,1.);
        ray=transpose(mat3(viewMatrix))*view.xyz;
        gl_Position=vec4(position.xy,.9999999,1.);
      }
    `,
    fragmentShader:sky+`
      uniform sampler2D field;
      uniform float contrast;
      varying vec3 ray;
      void main(){
        vec3 d=normalize(ray);
        // The dust lane is sampled on a tilted plane, not in screen space.
        vec2 p=vec2(.81*d.x-.57*d.z,d.y+.27*d.x+.06*sin(4.*d.z));
        vec4 drift=texture2D(field,p*vec2(.058,.093))-.5;
        vec4 mist=texture2D(field,p*vec2(.193,.38)+drift.rg*.021)-.5;
        float fine=mist.g*.29;
        #ifdef FINE_GAS
          fine+=.17*(texture2D(field,p*.94+mist.ra*.036).r-.5);
        #endif
        float h=p.y+.14*drift.r+.039*mist.b;
        float band=exp(-abs(h)*8.);
        float dark=exp(-abs(h+.028*drift.b)*35.);
        float curl=clamp(.61+drift.a*.53+fine+.16*mist.r,0.,1.);
        vec3 gas=mix(vec3(.019,.22,.33),vec3(.33,.096,.124),smoothstep(.03,.8,p.x+.32*drift.b));
        vec3 c=air(d)+gas*band*curl*contrast;
        c*=1.-dark*contrast*(.27+.54*curl);
        // Stable stars: fade at the poles, filter the point-spread function
        // and preserve a bounded amount of energy as the viewport shrinks.
        vec2 s=vec2((atan(d.x,-d.z)*.15915494+.5)*896.,d.y*154.);
        vec2 tile=floor(s)+37.*floor(s.yx/128.);
        vec4 cell=texture2D(field,(tile+.5)/128.,-12.);
        vec2 uv=fract(s)-(.16+.68*cell.xy);
        float pitch=clamp(.48*length(fwidth(s)),.022,.45);
        float radius=.077+.072*cell.a;
        float l=length(uv);
        float star=(1.-smoothstep(max(.0,radius-pitch),radius+pitch,l));
        star*=smoothstep(.966,1.,cell.z)*(1.-smoothstep(.73,.98,abs(d.y)));
        star*=min(1.,radius/pitch);
        c+=mix(vec3(.45,.72,1.),vec3(1.,.76,.46),cell.a)*star*contrast;
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  }))
  background.name='Etere / firmament'
  background.renderOrder=12; background.frustumCulled=false
  w.scene.add(background)
  return field
}

export function glass(mild:boolean){
  return new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,
    uniforms:{contrast:{value:mild?.6:1}},
    vertexShader:`
      varying vec3 n; varying vec3 p;
      void main(){
        mat4 pose=modelMatrix*instanceMatrix;vec4 q=pose*vec4(position,1.);
        // Each fracture has three different scales. For orthogonal columns
        // this is the inverse transpose without a per-vertex mat3 inverse.
        mat3 basis=mat3(pose);
        vec3 len2=vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]));
        n=normalize(basis*(normal/len2));p=q.xyz;
        gl_Position=projectionMatrix*viewMatrix*q;
      }`,
    fragmentShader:sky+`
      varying vec3 n; varying vec3 p;
      uniform float contrast;
      vec3 scatter(vec3 d){
        vec2 p=(d.xy+.17*d.z)*7.;
        vec2 uv=abs(fract(p+.5)-.5);
        float width=clamp(length(fwidth(p))*.47,.019,.24);
        float beam=(1.-smoothstep(.001,.036+width,min(uv.x,uv.y)))*min(1.,.024/width);
        return air(d)+beam*vec3(.09,.18,.26);
      }
      void main(){
        vec3 view=p-cameraPosition;
        float dist=length(view);
        vec3 d=view/max(.001,dist),N=faceforward(normalize(n),d,normalize(n));
        float rim=pow(clamp(1.-abs(dot(N,d)),0.,1.),3.);
        vec3 split=vec3(scatter(refract(d,N,.65)).r,scatter(refract(d,N,.672)).g,scatter(refract(d,N,.7)).b);
        vec3 r=mix(split,scatter(reflect(d,N)),.16+.76*rim);
        float visible=smoothstep(.35,1.8,dist)*(1.-smoothstep(15.,48.,dist));
        gl_FragColor=vec4(r+vec3(.026,.11,.14)*rim,(.32+.41*rim)*contrast*visible);
        #include <colorspace_fragment>
      }`
  })
}

// One transparent pass for free motes and small halos on inhabited windows.
// Motes use absolute chapter time, even at variable frame rates. Halos stay
// attached to their own sill and disappear at close inspection.
export function motes(w:World,windows:T.Vector3[]){
  const count=w.high?4100:1540
  let seed=127
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const positions=new Float32Array(3*(count+windows.length)),id=new Float32Array(count+windows.length)
  for(let i=0;i<count;i++){
    positions[i*3]=(rnd()-.5)*53;positions[i*3+1]=(rnd()-.5)*45;positions[i*3+2]=13-167*rnd()
    id[i]=rnd()
  }
  windows.forEach((v,i)=>{v.toArray(positions,(count+i)*3);id[count+i]=-1})
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.BufferAttribute(positions,3))
  geometry.setAttribute('seed',new T.BufferAttribute(id,1))
  const time={value:0}
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{time,contrast:{value:w.mild?.65:1}},
    vertexShader:`
      uniform float time;
      uniform float contrast;
      attribute float seed;
      varying vec4 tint;
      void main(){
        vec3 p=position;
        bool lamp=seed<0.;
        if(!lamp){
          float a=seed*35.+time*(.17+.16*seed);
          p+=vec3(.31*cos(a),.58*sin(a),.19*sin(.58*a))*contrast;
        }
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        float z=max(.1,-mv.z);
        float falloff=smoothstep(.57,2.1,z)*(1.-smoothstep(20.,57.,z));
        if(lamp){
          gl_PointSize=clamp(530.*projectionMatrix[1][1]/z,6.,114.);
          tint=vec4(.28,.74,1.,.26*falloff*contrast);
        }else{
          gl_PointSize=clamp((8.+seed*13.)/z,1.35,5.);
          tint=vec4(mix(vec3(.29,.83,1.),vec3(1.,.72,.35),seed),.74*falloff*contrast);
        }
      }`,
    fragmentShader:`
      varying vec4 tint;
      void main(){
        vec2 p=gl_PointCoord*2.-1.;
        float halo=max(0.,1.-dot(p,p));
        gl_FragColor=vec4(tint.rgb,tint.w*halo*halo*halo);
      }`
  })
  const dust=new T.Points(geometry,material)
  dust.name='Etere / suspended light'
  w.scene.add(dust)
  return (elapsed:number)=>{time.value=w.reduced?0:elapsed}
}
