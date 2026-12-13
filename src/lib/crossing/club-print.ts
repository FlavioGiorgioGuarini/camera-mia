import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Baked component colours. Foil catches two hard stage lights. Pilot lights change
// from cyan to vermilion as the house falls silent. No extra shadow passes.
export const soot=0x171427, steel=0x59607c, bone=0xffe6bd, brass=0xeaa05e
export const matte=0, foil=1, lamp=2, optic=3, cloth=4
export function inkMaterial(){
 return new T.ShaderMaterial({
  uniforms:{silence:{value:0},beat:{value:0}},
  vertexShader:`
   attribute float finish;
   attribute vec3 pigment;
   varying vec3 base,N,V;
   varying float kind;
   void main(){
    vec4 p=vec4(position,1.);
    vec3 n=normal;
    #ifdef USE_INSTANCING
     mat3 m=mat3(instanceMatrix);
     n=m*(n/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2])));
     p=instanceMatrix*p;
    #endif
    vec4 v=modelViewMatrix*p;
    N=normalMatrix*n;V=-v.xyz;
    base=pigment;
    #ifdef USE_INSTANCING_COLOR
     if(finish>3.5)base*=instanceColor;
    #endif
    kind=finish;
    gl_Position=projectionMatrix*v;
   }`,
  fragmentShader:`
   varying vec3 base,N,V;
   varying float kind;
   uniform float silence,beat;
   void main(){
    vec3 normal=normalize(N),eye=normalize(V);
    vec3 key=normalize(vec3(-.72,.87,.53));
    vec3 hot=mix(vec3(.065,.82,.95),vec3(1.,.017,.043),silence);
    vec3 edge=mix(vec3(.97,.062,.28),vec3(1.,.33,.07),silence);
    float d=dot(key,normal);
    float tone=.19+.26*smoothstep(-.19,-.12,d)+.47*smoothstep(.35,.38,d)+.29*smoothstep(.8,.87,d);
    float r=clamp(dot(eye,normal),0.,1.);
    float ink=1.-smoothstep(.10,.24,r);
    vec3 reflected=reflect(-eye,normal);
    float strip=abs(reflected.y+.24*reflected.x);
    float sheen=smoothstep(.75,.92,strip)*.22 + .62*smoothstep(.94,.99,strip);
    float polish=kind>.5&&kind<1.5?1.:.28;
    float rim=pow(1.-r,2.);
    vec3 light=mix(hot,edge,smoothstep(-.6,.6,normal.x));
    float spec=pow(max(0.,dot(normal,normalize(eye+key))),28.);
    vec3 color=base*tone + (.044+.057*beat)*light;
    color+=polish*(.56*spec+.78*sheen*light);
    color+=rim*(.48+polish*.62)*light;
    // Screen-space print shadow only on shaded faces.
    vec2 grid=mat2(.866,.5,-.5,.866)*gl_FragCoord.xy/4.;
    float dotInk=1.-smoothstep(.1,.34,length(fract(grid)-.5));
    color*=1.-dotInk*.36*(1.-smoothstep(-.62,.31,d));
    color=mix(color,vec3(.011,.005,.023),ink*.8);
    float closeup=silence*(1.-smoothstep(1.7,4.,length(V)));
    vec3 split=mix(vec3(.135,.085,.13),vec3(.95,.83,.76),smoothstep(.08,.27,d));
    color*=mix(vec3(1.),split,closeup);
    if(kind>1.5&&kind<2.5)color=base*(1.12+.32*beat);
    if(kind>2.5&&kind<3.5)color=hot*(1.38+beat*.38)+base*.09;
    color=mix(color,vec3(.024,.01,.045),1.-exp(-.00135*dot(V,V)));
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
   }`
 })
}
export class Plate {
 private parts:T.BufferGeometry[]=[]
 private c=new T.Color()
 put(g:T.BufferGeometry,color:number,kind=matte,x=0,y=0,z=0,rx=0,ry=0,rz=0){
  if(rx)g.rotateX(rx)
  if(ry)g.rotateY(ry)
  if(rz)g.rotateZ(rz)
  g.translate(x,y,z)
  g.deleteAttribute('uv')
  const count=g.getAttribute('position').count
  const pigments=new Float32Array(count*3)
  this.c.setHex(color)
  for(let i=0;i<count;i++)this.c.toArray(pigments,3*i)
  g.setAttribute('pigment',new T.BufferAttribute(pigments,3))
  g.setAttribute('finish',new T.BufferAttribute(new Float32Array(count).fill(kind),1))
  this.parts.push(g)
  return this
 }
 oval(x:number,y:number,z:number,a:number,b:number,c:number,col:number,k=matte,n=10){
  return this.put(new T.SphereGeometry(1,n,Math.max(4,n>>1)).scale(a,b,c),col,k,x,y,z)
 }
 box(x:number,y:number,z:number,a:number,b:number,c:number,col:number,k=matte,rz=0){
  return this.put(new T.BoxGeometry(a,b,c),col,k,x,y,z,0,0,rz)
 }
 tube(a:number[],b:number[],r:number,col:number,k=matte,end=r,n=8){
  const A=new T.Vector3().fromArray(a),B=new T.Vector3().fromArray(b)
  const v=B.clone().sub(A),m=A.lerp(B,.5)
  const g=new T.CylinderGeometry(end,r,v.length(),n)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()))
  return this.put(g,col,k,m.x,m.y,m.z)
 }
 cable(v:number[][],r:number,col:number,k=matte,n=16,sides=5){
  const path=new T.CatmullRomCurve3(v.map(p=>new T.Vector3().fromArray(p)))
  return this.put(new T.TubeGeometry(path,n,r,sides,false),col,k)
 }
 hoop(x:number,y:number,z:number,r:number,t:number,col:number,k=matte,rx=0,ry=0,n=24){
  return this.put(new T.TorusGeometry(r,t,6,n),col,k,x,y,z,rx,ry)
 }
 // Rows are y, half width, depth radius, forward shift. A closed contour in
 // each row carries the brush strokes across the crown, jaw and cheek bones.
 shell(rows:number[][],col:number,k=matte,sides=16){
  const pos:number[]=[],tri:number[]=[]
  rows.forEach(([y,a,b,d=0],j)=>{
   for(let i=0;i<sides;i++){
    const u=i*Math.PI*2/sides
    pos.push(Math.sin(u)*a,y,Math.cos(u)*b+d)
    const p=(j-1)*sides+i,q=(j-1)*sides+(i+1)%sides
    if(j)tri.push(p,q,p+sides,q,q+sides,p+sides)
   }
  })
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(tri)
  g.computeVertexNormals()
  return this.put(g,col,k)
 }
 bake(){
  const g=mergeGeometries(this.parts)
  this.parts.forEach(part=>part.dispose())
  this.parts.length=0
  return g
 }
 fix(parent:T.Object3D,mat:T.Material,x=0,y=0,z=0){
  const obj=new T.Mesh(this.bake(),mat)
  obj.position.set(x,y,z);parent.add(obj);return obj
 }
}
