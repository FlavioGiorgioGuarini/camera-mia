import * as T from 'three'

const tau=Math.PI*2
export type Section=[number,number,number,number] // centre and radius
type Point=[number,number,number]
type Paint=(x:number,y:number,z:number,angle:number,row:number)=>[number,number,number,number]

// Bake colour, wear and geometry once per independently moving piece.
// All courses share vertices along the seam, including the folds of the cope.
export class Relief{
 private xyz:number[]=[]
 private rgb:number[]=[]
 private tri:number[]=[]
 private tone=new T.Color()
 readonly high:boolean
 constructor(high:boolean){this.high=high}
 private vertex(x:number,y:number,z:number,colour:number,light:number){
  const c=this.tone.setHex(colour)
  this.xyz.push(x,y,z);this.rgb.push(c.r*light,c.g*light,c.b*light)
 }
 private rows(n:number,count:number,colour:number,point:Paint,closed=false){
  const start=this.xyz.length/3
  for(let i=0;i<count;i++){
   for(let j=0;j<n;j++){
    const a=tau*j/n,[x,y,z,tint]=point(Math.sin(a),i/(count-1),Math.cos(a),a,i)
    this.vertex(x,y,z,colour,tint)
    if(i||closed){
     const x0=start+i*n,x1=start+((i+count-1)%count)*n,k=(j+1)%n
     this.tri.push(x1+j,x1+k,x0+j,x0+j,x1+k,x0+k)
    }
   }
  }
  if(closed)return
  for(const end of [0,count-1]){
   const base=start+end*n
   let x=0,y=0,z=0
   for(let j=0;j<n;j++){
    const p=(base+j)*3
    x+=this.xyz[p];y+=this.xyz[p+1];z+=this.xyz[p+2]
   }
   const center=this.xyz.length/3
   this.vertex(x/n,y/n,z/n,colour,end?1:.8)
   for(let j=0;j<n;j++){
    const a=base+j,b=base+(j+1)%n
    if(!end)this.tri.push(center,b,a)
    else this.tri.push(center,a,b)
   }
  }
 }
 // Horizontal profile from hem to crown. Stations are y, half-width, depth, centre z.
 profile(colour:number,levels:number[][],cuts:number,sculpt?:(p:T.Vector3,a:number,index:number)=>number){
  const p=new T.Vector3()
  this.rows(cuts,levels.length,colour,(x,_,z,a,i)=>{
   const [y,rx,rz,cz=0,cx=0]=levels[i]
   p.set(cx+x*rx,y,cz+z*rz)
   const light=sculpt?.(p,a,i)??1
   return [p.x,p.y,p.z,light]
  })
 }
 // A transported frame keeps curved fingers and raised tooling continuous.
 tube(colour:number,path:Section[],flatten=1,sides=this.high?7:5,closed=false){
  const points=path.map(([x,y,z])=>new T.Vector3(x,y,z)),n=points.length
  const side=new T.Vector3(1,0,0),normal=new T.Vector3(),v=new T.Vector3()
  const rings=points.map((_,i)=>{
   const before=points[closed?(i+n-1)%n:Math.max(0,i-1)],after=points[closed?(i+1)%n:Math.min(i+1,n-1)]
   const axis=v.subVectors(after,before).normalize()
   if(Math.abs(side.dot(axis))>.989)side.set(0,Math.abs(axis.y)<.8?1:0,Math.abs(axis.y)<.8?0:1)
   normal.crossVectors(side,axis).normalize();side.crossVectors(axis,normal).normalize()
   return [side.clone(),normal.clone()]
  })
  this.rows(sides,n,colour,(x,_,z,__,i)=>{
   const [s,t]=rings[i],r=path[i][3]
   v.copy(points[i]).addScaledVector(s,r*x).addScaledVector(t,r*z*flatten)
   return [v.x,v.y,v.z,1+.065*z]
  },closed)
 }
 stud(colour:number,x:number,y:number,z:number,w:number,h:number,d:number){
  const n=this.high?6:4
  this.rows(this.high?9:7,n+1,colour,(s,v,c)=>{
   const a=(v-.5)*3.05,r=Math.cos(a)
   return [x+s*r*w,y+Math.sin(a)*h,z+c*r*d,.84+v*.2]
  })
 }
 // Rounded footprint with a narrow turned-over lip along both edges.
 slab(colour:number,centre:Point,size:Point,r:number,lean=0){
  const [x,y,z]=centre,[w,h,d]=size,k=this.high?4:2
  r=Math.min(r,w*.47,d*.47)
  const b=Math.min(h*.26,r*.65),side=h/2-b
  const lat=[-h/2,-side,side,h/2]
  const cs=Math.cos(lean),sn=Math.sin(lean)
  this.rows(4*(k+1),4,colour,(_,__,___,angle,i)=>{
   const j=Math.round(angle/tau*4*(k+1)),corner=Math.floor(j/(k+1))
   const a=(corner+(j%(k+1))/k)*Math.PI*.5,rad=r-(i===0||i===3?b:0)
   const u=(corner<2?1:-1)*(w/2-r)+Math.sin(a)*rad
   const v=(corner===0||corner===3?1:-1)*(d/2-r)+Math.cos(a)*rad
   return [x+u*cs-lat[i]*sn,y+lat[i]*cs+u*sn,z+v,[.74,1,.97,1.04][i]]
  })
 }
 loop(colour:number,x:number,y:number,z:number,rx:number,ry:number,r:number,flat=false){
  const n=this.high?48:30
  this.tube(colour,Array.from({length:n},(_,i)=>{
   const a=i*tau/n,t=Math.sin(a)*ry
   return [x+Math.cos(a)*rx,y+(flat?0:t),z+(flat?t:0),r]
  }),1,this.high?7:5,true)
 }
 bake(parent:T.Object3D,name:string,material:T.MeshStandardMaterial){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(this.xyz,3))
  g.setAttribute('color',new T.Float32BufferAttribute(this.rgb,3))
  g.setIndex(this.tri);g.computeVertexNormals();g.computeBoundingSphere()
  if(material.map){
   const uv=new Float32Array(this.xyz.length/3*2)
   for(let k=0;k<this.xyz.length;k+=3){
    uv[k/3*2]=(this.xyz[k]+this.xyz[k+2]*.61)*8
    uv[k/3*2+1]=(this.xyz[k+1]+this.xyz[k+2]*.83)*8
   }
   g.setAttribute('uv',new T.BufferAttribute(uv,2))
  }
  const m=new T.Mesh(g,material)
  m.name=name;parent.add(m)
  return m
 }
}

// Tileable, neutral micro-grain shared by the brass, leather and bronze.
export function grain(){
 const size=64,bytes=new Uint8Array(size*size*4)
 let seed=3814
 for(let i=0;i<bytes.length;i+=4){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  bytes.fill(207+(seed>>>24)%49,i,i+3);bytes[i+3]=255
 }
 const map=new T.DataTexture(bytes,size,size)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.generateMipmaps=true;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true
 return map
}
