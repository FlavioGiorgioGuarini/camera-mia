import * as T from 'three'
import {base} from '../catalog'
import {sceneAsset} from './scene-fetch'
import {mesh,group,random,ease,put} from './orbit'
import {basin,contacts,relief,sampleBed} from './mars-soil.ts'

export async function surface(high:boolean,clock={value:0},mild=false,signal?:AbortSignal){
 const loader=new T.TextureLoader()
 const [color,normal,depth]=await Promise.all(['Diffuse','nor_gl','Displacement'].map(n=>
  sceneAsset(loader,base+'orbit/'+n+'.webp',signal)))
 color.colorSpace=T.SRGBColorSpace
 for(const map of [color,normal]){
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.anisotropy=high?8:2
 }
 const rough=relief(depth,high)
 depth.dispose()
 const ground=new T.MeshStandardMaterial({map:color,color:0xdb895f,normalMap:normal,roughness:.93,normalScale:new T.Vector2(1.31,1.31)})
 const basalt=new T.MeshStandardMaterial({map:color,color:0x9c5e45,normalMap:normal,roughness:.89})
 function rock(lod:number){
  const g=new T.IcosahedronGeometry(1,lod)
  const p=g.attributes.position
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   const k=1+.168*Math.sin(5*x+4*z)*Math.cos(6*y)+.076*Math.sin(z*12+x*9)*Math.cos(17*y)
   p.setXYZ(i,x*k,y*k*.83,z*k*.76)
  }
  g.computeVertexNormals()
  return g
 }

 const grain=new Uint8Array(128*128*4),noise=random(9831)
 for(let i=0;i<grain.length;i++)grain[i]=noise()*256
 const field=new T.DataTexture(grain,128,128)
 field.wrapS=field.wrapT=T.RepeatWrapping;field.generateMipmaps=true
 field.minFilter=T.LinearMipmapLinearFilter;field.magFilter=T.LinearFilter;field.needsUpdate=true
 const uniforms={time:clock,field:{value:field},contrast:{value:mild?.56:1}}
 const dome=new T.ShaderMaterial({
  uniforms,depthWrite:false,defines:high?{HIGH_CLOUDS:1}:{},
  vertexShader:`
   varying vec3 ray;
   void main(){
    vec4 view=inverse(projectionMatrix)*vec4(position.xy,0.,1.);
    ray=transpose(mat3(viewMatrix))*view.xyz;
    gl_Position=vec4(position.xy,.9999999,1.);
   }`,
  fragmentShader:`
   varying vec3 ray;
   uniform sampler2D field;
   uniform float time;
   uniform float contrast;
   void main(){
    vec3 d=normalize(ray);
    float h=max(.0,d.y);
    float sun=length(d-normalize(vec3(-.69,.29,-1.)));
    float halo=exp(-sun*4.8);
    vec3 col=mix(vec3(.067,.041,.045),vec3(.69,.296,.135),exp(-3.1*h));
    vec2 p=d.xz/(.12+h);
    vec2 drift=time*vec2(.00091,.00017)*contrast;
    vec4 wind=texture2D(field,p*vec2(.012,.036)+drift)-.5;
    float dust=texture2D(field,p*vec2(.021,.071)+wind.gb*.022+drift*1.6).r;
    #ifdef HIGH_CLOUDS
     dust=.74*dust+.26*texture2D(field,p*vec2(.041,.183)+wind.ga*.035+drift*2.).b;
    #endif
    float veil=smoothstep(.22,.86,dust+.31*wind.a);
    col+=vec3(.26,.17,.086)*veil*exp(-h*2.7)*contrast;
    // A cold aureole immediately around the low sun in a dusty, warm sky.
    col=mix(col,vec3(.57,.67,.73),halo*.81);
    col+=vec3(.62,.67,.79)*exp(-sun*18.)*contrast;
    float blur=clamp(fwidth(sun),.001,.005);
    col+=vec3(2.,1.83,1.55)*(1.-smoothstep(.007-blur,.007+blur,sun))*contrast;
    col=mix(vec3(.42,.18,.094),col,smoothstep(-.032,.094,d.y));
    // Two distant shelves beyond the road. Sample a fixed direction, so the
    // dunes stay put while the fine veil above them drifts across the sun.
    vec2 mesa=texture2D(field,d.xz*.19).rg;
    float ridge=.011+.043*mesa.r+.019*smoothstep(.31,.41,mesa.g);
    vec3 rock=mix(vec3(.32,.134,.069),vec3(.53,.292,.177),mesa.g);
    col=mix(rock,col,smoothstep(ridge-.002,ridge+.002,d.y));
    col=mix(vec3(.31,.124,.072),col,smoothstep(.005,.027*mesa.g+.011,d.y));
    gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 const skyline=new T.PlaneGeometry(2,2)
 function sky(parent:T.Group){
  const bg=mesh(parent,skyline,dome)
  bg.name='Mars / atmosphere';bg.frustumCulled=false;bg.renderOrder=10
 }
 function crater(hall:T.Group){
  const rubble=group(hall),bed=basin(high,rough),height=sampleBed(bed)
  const shade=contacts(high)
  const soil=ground.clone()
  soil.vertexColors=true;soil.aoMap=shade.map;soil.aoMapIntensity=1
  mesh(rubble,bed,soil).name='Mars / basin'
  const rand=random(901),o=new T.Object3D(),rocks=[]
  // Two opaque batches. Only larger stones need subdivided geometry.
  for(let j=0;j<(high?830:380);j++){
   const r=rand()*17+1.43,x=Math.sin(j*4.6)*r,z=Math.cos(j*4.6)*r
   const size=.04+rand()**3*.83*ease(r,2,14)
   o.position.set(x,height(x,z)+.065*size,z)
   o.scale.set(size*(.6+rand()),size*(.6+rand()),size);o.rotation.set(j,0,j*.57);o.updateMatrix()
   rocks.push({matrix:o.matrix.clone(),light:.42+rand()*.83,large:size>(high?.24:.36)})
   shade.stone(x,z,size)
  }
  const tint=new T.Color()
  for(const large of [false,true]){
   const list=rocks.filter(r=>r.large===large)
   const stones=new T.InstancedMesh(rock(large?1:0),basalt,list.length)
   list.forEach((stone,i)=>{
    stones.setMatrixAt(i,stone.matrix);stones.setColorAt(i,tint.setScalar(stone.light))
   })
   stones.name=large?'Mars / boulders':'Mars / gravel'
   rubble.add(stones)
  }
  const dust:number[]=[]
  for(let i=0;i<(high?1450:620);i++)dust.push((rand()-.5)*31,rand()**2*7,rand()*19-14)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(dust,3))
  const veil=put(hall,new T.Points(geo,new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms,
   vertexShader:`
    uniform float time,contrast;
    varying float alpha;
    void main(){
     vec3 p=position;
     float seed=fract(position.z*1.77+position.x*.57);
     float phase=seed*31.+time*(.34+seed*.56)*contrast;
     p.x=mod(p.x+15.5+time*(.22+.56*seed)*contrast,31.)-15.5;
     p.y+=.16+.17*sin(phase);
     p.z+=.28*cos(phase*.75);
     vec4 mv=modelViewMatrix*vec4(p,1.);
     float dist=max(.2,-mv.z);
     float visible=smoothstep(1.45,3.8,dist)*(1.-smoothstep(8.,16.,dist));
     alpha=visible*(1.-smoothstep(11.,15.4,abs(p.x)))*(.17+.37*seed)*contrast;
     gl_Position=projectionMatrix*mv;
     gl_PointSize=clamp((8.+14.*seed)/dist,1.25,4.2);
    }`,
   fragmentShader:`
    varying float alpha;
    void main(){
     vec2 v=gl_PointCoord*2.-1.;
     gl_FragColor=vec4(1.,.75,.54,alpha*max(0.,1.-dot(v,v)));
    }`
  })))
  veil.name='Mars / suspended sand'
  sky(hall)
  return veil
 }
 return {basalt,ground,rock,sky,crater}
}
