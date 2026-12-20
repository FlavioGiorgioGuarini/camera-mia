import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),tau=Math.PI*2
export const pivot=(p:T.Object3D,x=0,y=0,z=0)=>{
 const o=new T.Group();p.add(o);o.position.set(x,y,z);return o
}
export const noir=0x100a17,ink=0x24172a,velvet=0x830c28,wine=0x4f0e21,brass=0xc3924b,edge=0xffcf79
export const bone=0xf4deaf,lip=0x400a1f,coal=0x301f2a,smoke=0x5d4141
type Point=[number,number,number]
type Ring=[number,number,number,number,number?] // height, radii, centre Z and optional X
const {sin,cos,pow,sign,abs}=Math

// Single vertex-coloured mesh per rigid part. Keep the seams at the joint,
// e.g. the bill of the cap is rigidly attached to the brow, not a billboard.
export function studio(high:boolean){
 const dry=new T.MeshStandardMaterial({vertexColors:true,roughness:.79,side:T.DoubleSide})
 const glint=new T.MeshStandardMaterial({vertexColors:true,roughness:.26,metalness:.18,side:T.DoubleSide})
 const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 // A cloth weave and a halftone terminator, anchored in object space.
 for(const mat of [dry,glint]){
  mat.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 fibre;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfibre=position;')
   shader.fragmentShader='varying vec3 fibre;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    float h=fract(sin(dot(floor(fibre*473.),vec3(3.149,78.233,1.873)))*4375.1);
    float edgeLight=1.-abs(dot(normal,normalize(vViewPosition)));
    float fabric=smoothstep(.35,.8,roughnessFactor);
    vec2 weave=vec2(fibre.x-fibre.y-.6*fibre.z,fibre.y+fibre.x+.43*fibre.z)*180.;
    float t=.5+.5*cos(weave.x)*sin(weave.y);
    float shadow=1.-smoothstep(.014,.19,dot(outgoingLight,vec3(.21,.72,.07)));
    outgoingLight*=vec3(1.-shadow*.19)*(.9+.21*h+fabric*.22*(t-.5));
    outgoingLight+=pow(clamp(edgeLight,0.,1.),4.)*vec3(.046,.025,.023);
    // Worn projector print. Keep grime anchored to metal as the joints
    // rotate, preserve highlights, and leave the emissive eyes untouched.
    vec3 chips=floor(fibre*vec3(83.,142.,79.));
    float pitting=fract(sin(dot(chips,vec3(24.39,17.13,61.53)))*4136.17);
    float damage=smoothstep(.86,1.,pitting)*(.37+.42*h);
    outgoingLight*=1.-damage*mix(.89,.46,fabric);
    float silver=dot(outgoingLight,vec3(.2126,.7152,.0722));
    outgoingLight=mix(outgoingLight,silver*vec3(1.11,1.,.86),.23);
    outgoingLight=outgoingLight/(1.+.87*outgoingLight);
    #include <opaque_fragment>`)
  }
 }
 let seed=33974
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function layer(p:T.Object3D,kind:'wool'|'wet'|'lit'='wool'){
  const parts:T.BufferGeometry[]=[]
  function append(g:T.BufferGeometry,c:number){
   const count=g.attributes.position.count,color=new T.Color(c)
   const colors=new Float32Array(count*3)
   for(let j=0;j<count;j++)color.toArray(colors,3*j)
   g.setAttribute('color',new T.BufferAttribute(colors,3))
   g.deleteAttribute('uv')
   if(!g.index)g.setIndex(Array.from({length:count},(_,i)=>i))
   parts.push(g)
  }
  function mass(c:number,x:number,y:number,z:number,rx:number,ry:number,rz:number,tilt=0,turn=0){
   const n=Math.max(rx,ry,rz)>.115?(high?22:14):(high?12:8)
   append(new T.SphereGeometry(1,n,Math.ceil(n*.68)).scale(rx,ry,rz).rotateZ(tilt).rotateX(turn).translate(x,y,z),c)
  }
  function band(c:number,x:number,y:number,z:number,r:number,wire:number,depth=1){
   append(new T.TorusGeometry(r,wire,high?7:4,high?36:20).rotateX(Math.PI/2).scale(1,1,depth).translate(x,y,z),c)
  }
  // Loft through hand-sculpted cross sections, radius is per axis.
  function loft(c:number,sections:Ring[],power=.9,count=high?28:18){
   const vs:number[]=[],tri:number[]=[]
   const curve=(a:number)=>sign(a)*pow(abs(a),power)
   sections.forEach(([y,w,d,z,x=0],i)=>{
    for(let j=0;j<count;j++){
     const a=tau*j/count
     vs.push(x+w*curve(cos(a)),y,z+d*curve(sin(a)))
     const u=i*count+j,v=i*count+(j+1)%count
     if(i>0)tri.push(u-count,u,v-count,u,v,v-count)
    }
   })
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setIndex(tri)
   g.computeVertexNormals();append(g,c)
  }
  // Parallel-transport the cross section, keeping ivory, lashes and cords tapered.
  function sweep(c:number,r:number,points:Point[],end=1,n=high?9:6,sides=high?7:5){
   const curve=new T.CatmullRomCurve3(points.map(([x,y,z])=>V(x,y,z)))
   const steps=curve.getPoints(n),frames=curve.computeFrenetFrames(n,false)
   const vs:number[]=[],indices:number[]=[]
   for(let j=0;j<=n;j++){
    const t=j/n,w=r*(1+(end-1)*t)
    for(let k=0;k<sides;k++){
     const a=tau*k/sides
     const v=steps[j].clone().addScaledVector(frames.normals[j],w*cos(a)).addScaledVector(frames.binormals[j],w*sin(a))
     vs.push(v.x,v.y,v.z)
     const u=j*sides+k,b=j*sides+(k+1)%sides
     if(j)indices.push(u-sides,b-sides,u,b-sides,b,u)
    }
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vs,3))
   g.setIndex(indices);g.computeVertexNormals();append(g,c)
  }
  function finish(){
   if(!parts.length)return
   const g=mergeGeometries(parts)
   if(!g)throw Error('Mismatched attributes on joint')
   parts.forEach(part=>part.dispose());parts.length=0
   const m=new T.Mesh(g,kind==='wet'?glint:kind==='lit'?lit:dry)
   p.add(m);return m
  }
  return {mass,sweep,loft,band,append,finish}
 }
 // Combed double-tapered clumps. Per-strand root and tip values hold detail
 // in the shadow of the skull. The wide guard hairs break the silhouette.
 function pelage(p:T.Object3D,origin:Point,radii:Point,n:number,length:number,dy:number,shag=false){
  const pos:number[]=[],col:number[]=[],index:number[]=[]
  const fur=new T.Color(),normal=V(),root=V(),comb=V(),across=V(),v=V()
  for(let i=0;i<n;i++){
   const h=rand()*2-1,q=Math.sqrt(1-h*h),a=tau*rand()
   normal.set(cos(a)*q,h,sin(a)*q)
   if(shag&&normal.z>.5&&normal.y>-.51)continue
   root.copy(normal).multiply(V(...radii)).add(V(...origin))
   const guard=i%6===0
   const len=length*(.47+rand()*.65)*(guard?1.31:1)
   const width=(guard?.021:.008)*(rand()+.41)*(high?1:1.75)
   comb.set(normal.x*(.52+rand()*.42),dy+normal.y*.82,normal.z*.5-.16).normalize()
   across.set(normal.z+.01,0,-normal.x).normalize()
   const light=rand()
   fur.setHex(light>.934?0x9b7662:light>.74?0x674957:light>.35?0x462e40:0x261726)
   const count=pos.length/3,twist=(rand()-.5)*.8
   for(const k of [0,1,2,3,4]){
    const f=k<2?0:k<4?.53:1
    v.copy(root).addScaledVector(comb,len*f)
     .addScaledVector(normal,len*(.18*Math.sin(f*3)-.021))
     .addScaledVector(across,len*twist*f*f*.33+width*(k%2?1:-1)*(1-f))
    v.y-=.12*len*f*f
    pos.push(v.x,v.y,v.z)
    const b=(.26+.85*f)*(k%2?.73:1)
    col.push(fur.r*b,fur.g*b,fur.b*b)
   }
   index.push(count,count+1,count+2,count+2,count+1,count+3,count+2,count+3,count+4)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setIndex(index);geo.computeVertexNormals()
  p.add(new T.Mesh(geo,dry))
 }
 return {layer,pelage}
}
