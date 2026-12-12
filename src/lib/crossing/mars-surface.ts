import * as T from 'three'
import {base} from '../catalog'
import {mesh,group,random,pigment,ease,put} from './orbit'

export async function surface(high:boolean){
 const loader=new T.TextureLoader()
 const [color,normal,depth]=await Promise.all(['Diffuse','nor_gl','Displacement'].map(n=>loader.loadAsync(base+'orbit/'+n+'.webp')))
 color.colorSpace=T.SRGBColorSpace
 for(const map of [color,normal,depth]){
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.anisotropy=high?8:2
 }
 const ground=new T.MeshStandardMaterial({map:color,color:0xdb895f,normalMap:normal,displacementMap:depth,roughness:.93,normalScale:new T.Vector2(1.48,1.48),displacementScale:.34,displacementBias:-.17})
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
 function sky(parent:T.Group){
  const dome=new T.ShaderMaterial({depthWrite:false,side:T.BackSide,vertexShader:`
    varying vec3 v;
    void main(){ v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader:`
    varying vec3 v;
    void main(){
     vec3 a=normalize(v);
     float sun=length(a-normalize(vec3(-.69,.29,-1.)));
     vec3 col=mix(vec3(.77,.37,.186),vec3(.039,.042,.053),smoothstep(-.05,.82,a.y));
     col+=vec3(.46,.29,.17)*exp(-sun*4.)+vec3(2.,2.,1.4)*(1.-smoothstep(.021,.026,sun));
     gl_FragColor=vec4(col,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`})
  mesh(parent,new T.SphereGeometry(2180,36,22),dome)
 }
 function crater(hall:T.Group){
  const rubble=group(hall),seg=high?246:136
  const bed=new T.PlaneGeometry(96,96,seg,seg).rotateX(-Math.PI/2),p=bed.attributes.position
  const rand=random(901)
  function height(x:number,z:number){
   const r=Math.hypot(x,z),a=Math.atan2(x,z)
   const rim=20+Math.sin(a*5)*1.7+.6*Math.sin(a*11)
   return -.06+ease(r,6,18)*((6.4+.68*Math.sin(2*x-z)+.27*Math.cos(4*x+z))*Math.exp(-((r-rim)**2)/24)+1.2*Math.sin(z*.7)+.75*Math.cos(x*.64))
  }
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i)
   p.setY(i,height(x,z)+ease(Math.hypot(x,z),3,18)*rand()*.36)
   bed.attributes.uv.setXY(i,x/4,z/4)
  }
  bed.computeVertexNormals();mesh(rubble,bed,ground)
  const stones=new T.InstancedMesh(rock(high?2:1),basalt,high?830:380)
  const o=new T.Object3D()
  for(let j=0;j<stones.count;j++){
   const r=rand()*17+1.43,x=Math.sin(j*4.6)*r,z=Math.cos(j*4.6)*r
   const size=.04+rand()**3*.83*ease(r,2,14)
   o.position.set(x,height(x,z)+.01,z)
   o.scale.set(size*(.6+rand()),size*(.6+rand()),size);o.rotation.set(j,0,j*.57);o.updateMatrix()
   stones.setMatrixAt(j,o.matrix);stones.setColorAt(j,new T.Color().setScalar(.42+rand()*.83))
  }
  rubble.add(stones)
  const dust:number[]=[]
  for(let i=0;i<(high?1450:620);i++)dust.push((rand()-.5)*31,rand()**2*7,rand()*19-14)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(dust,3))
  const veil=put(hall,new T.Points(geo,new T.PointsMaterial({color:0xffbc8d,size:.016,opacity:.36,transparent:true,depthWrite:false})))
  sky(hall)
  return veil
 }
 return {basalt,ground,rock,sky,crater}
}
