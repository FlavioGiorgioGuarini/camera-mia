import * as T from 'three'

// Sweep a group of tapered strands in one indexed buffer. The local frame is
// transported from ring to ring. Twist and ribs live in the surface, not the path.
type Section=(u:number)=>number
export function strands(){
 const pos:number[]=[],uv:number[]=[],indices:number[]=[],colors:number[]=[]
 const p=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),axis=new T.Vector3()
 const tint=new T.Color()
 function add(knots:T.Vector3[],length:number,sides:number,radius:Section,color:number,fold=.08){
  const path=new T.CatmullRomCurve3(knots)
  const base=pos.length/3,phase=base*.731
  tint.setHex(color)
  a.set(1,0,0)
  for(let i=0;i<=length;i++){
   const u=i/length,r=radius(u)
   path.getPoint(u,p);path.getTangent(u,axis)
   if(Math.abs(a.dot(axis))>.999)a.set(0,Math.abs(axis.y)>.9?0:1,Math.abs(axis.y)>.9?1:0)
   b.crossVectors(axis,a).normalize()
   a.crossVectors(b,axis).normalize()
   const light=.84+.16*Math.cos(phase+u*5)+fold*.5*Math.sin(phase+u*30)
   for(let j=0;j<=sides;j++){
    const f=j/sides,angle=f*2*Math.PI
    const lobe=1+fold*(Math.sin(u*29+phase)+.61*Math.cos(3*angle+u*10))
    const x=r*lobe*Math.cos(angle),y=r*lobe*Math.sin(angle)
    pos.push(p.x+a.x*x+b.x*y,p.y+a.y*x+b.y*y,p.z+a.z*x+b.z*y)
    colors.push(tint.r*light,tint.g*light,tint.b*light)
    uv.push(f,u)
    const n=base+i*(sides+1)+j
    if(i<length&&j<sides)indices.push(n,n+1,n+1+sides,n+1+sides,n+1,n+2+sides)
   }
  }
 }
 function build(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(indices);g.computeVertexNormals()
  return g
 }
 return {add,build}
}

// Shared by the gland and the wounded lens. Two bands of variable-frequency
// striations give the material a wet grain even at the closest viewing distance.
export function membrane(seed:number){
 const n=256,bytes=new Uint8Array(n*n*4)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=x/n*2*Math.PI,v=y/n*2*Math.PI
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const channel=11*u+1.81*Math.sin(2*v+3*u)+.68*Math.cos(7*v-4*u)
  const ridge=.5+.5*Math.cos(channel)
  const tint=1-.28*ridge**8-.16*Math.cos(channel*3+Math.sin(v*5))**8-(seed>>>24)*.00056
  const i=4*(y*n+x)
  bytes[i]=255*tint;bytes[i+1]=248*tint**1.66;bytes[i+2]=240*tint**1.4;bytes[i+3]=255
 }
 const tex=new T.DataTexture(bytes,n,n,T.RGBAFormat)
 tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.needsUpdate=true
 return tex
}
