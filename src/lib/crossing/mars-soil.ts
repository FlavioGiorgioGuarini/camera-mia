import * as T from 'three'

const {smoothstep:step,clamp}=T.MathUtils
const {sin,cos,hypot}=Math

// Downsample the local height map once. CPU vertices, normals and stone
// placement then describe the same surface, without a vertex texture fetch.
export function relief(depth:T.Texture<HTMLImageElement>,high:boolean){
 if(typeof document==='undefined'||!depth.image)return ()=>0
 const n=high?256:128,canvas=document.createElement('canvas')
 canvas.width=canvas.height=n
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 if(!ctx)return ()=>0
 ctx.drawImage(depth.image,0,0,n,n)
 const data=ctx.getImageData(0,0,n,n).data
 canvas.width=canvas.height=1
 return (x:number,z:number)=>{
  const u=Math.floor(x*n/4)&(n-1),v=~Math.floor(z*n/4)&(n-1)
  return (data[4*(u+n*v)]/255-.5)*.24
 }
}

// PlaneGeometry after rotating onto XZ. Match each indexed triangle, including
// the diagonal across each quad, rather than interpolating an idealised rim.
export function sampleBed(bed:T.PlaneGeometry){
 const n=bed.parameters.widthSegments,stride=n+1,p=bed.attributes.position
 const axis=Array.from({length:stride},(_,i)=>p.getX(i))
 function cell(x:number){
  let a=0,b=n
  while(a+1<b){
   const m=(a+b)>>>1
   if(axis[m]<=x)a=m
   else b=m
  }
  return a
 }
 return (x:number,z:number)=>{
  const i=cell(x),j=cell(z),k=i+j*stride
  const u=clamp((x-axis[i])/(axis[i+1]-axis[i]),0,1)
  const v=clamp((z-axis[j])/(axis[j+1]-axis[j]),0,1)
  const b=p.getY(k+stride),d=p.getY(k+1)
  return u+v<=1?p.getY(k)*(1-u-v)+u*d+v*b:p.getY(k+stride+1)*(u+v-1)+(1-u)*b+(1-v)*d
 }
}

export function basin(high:boolean,rough:(x:number,z:number)=>number){
 const n=high?164:96,bed=new T.PlaneGeometry(96,96,n,n).rotateX(-Math.PI/2)
 const p=bed.attributes.position,ink=new T.BufferAttribute(new Float32Array(p.count*3),3)
 const ao=new T.BufferAttribute(new Float32Array(p.count*2),2)
 const coordinate=(q:number)=>q*(.58+.42*(q/48)**4)
 for(let i=0;i<p.count;i++){
  const x=coordinate(p.getX(i)),z=coordinate(p.getZ(i)),r=hypot(x,z),a=Math.atan2(x,z)
  const rim=20+sin(a*5)*1.7+.6*sin(a*11),rise=step(r,6,18)
  const band=Math.exp(-((r-rim)**2)/24)
  const erosion=.44*sin(1.7*x-.75*z+.51*sin(1.8*z))+.26*cos(.89*x+1.43*z)
  const shelf=rise*((6.5+erosion)*band+1.2*sin(z*.7)+.75*cos(x*.64))
  const ripples=.047*sin(z*3.1+x*1.72+.65*cos(1.6*x))+.023*cos(z*4.54-x)
  const y=-.006+shelf+step(r,.8,4)*(ripples+rough(x,z)-.054)
  p.setXYZ(i,x,y,z)
  bed.attributes.uv.setXY(i,x/4,z/4)
  ao.setXY(i,x/44+.5,z/44+.5)
  // Finer red sand settles in the lower basin, darker bands cut across
  // exposed rock at the rim. Use the same coordinates on both profiles.
  const layer=.5+.5*cos(shelf*3.4+.22*x+.13*z)
  const varnish=step(shelf,.4,4.7)*(.29+.45*layer)
  const albedo=.96+.094*cos(.63*z+.92*x)+.07*sin(1.17*x-.37*z)
  ink.setXYZ(i,albedo*(1-.5*varnish),albedo*(.92-.28*varnish),albedo*(.83-.13*varnish))
 }
 bed.setAttribute('color',ink);bed.setAttribute('uv1',ao)
 bed.computeVertexNormals()
 return bed
}

// Small static contact patches use a single red channel rather than a shadow
// pass. Keep the outer texel white so clamp-to-edge cannot streak the rim.
export function contacts(high:boolean){
 const n=high?512:256,pixels=new Uint8Array(n*n).fill(255)
 function stone(x:number,z:number,size:number){
  if(size<.045)return
  const r=Math.max(1.15,n*size/44),u=(x/44+.5)*n-.5,v=(z/44+.5)*n-.5
  const left=Math.max(1,Math.floor(u-2*r)),right=Math.min(n-2,Math.ceil(u+3*r))
  const top=Math.max(1,Math.floor(v-2*r)),bottom=Math.min(n-2,Math.ceil(v+3*r))
  for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
   const dx=(i-u)/r,dz=(j-v)/r
   const footprint=Math.exp(-1.64*(dx*dx+dz*dz))
   const shade=Math.exp(-.65*((dx-.46)**2+(dz-.67)**2))
   pixels[i+j*n]=Math.min(pixels[i+j*n],255-146*footprint-74*shade)
  }
 }
 const map=new T.DataTexture(pixels,n,n,T.RedFormat)
 map.channel=1;map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true
 return {map,stone}
}
