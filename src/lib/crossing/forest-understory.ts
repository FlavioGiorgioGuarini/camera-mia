import * as T from 'three'

// Draw once in the ground's existing UVs. One R8 texel spans 15 / 30 cm.
// The soil carries the contacts through fog, wet reflections and deformation.
export function understory(high:boolean,width:number,tile:number){
 const n=high?1024:512,scale=n/width,pixels=new Uint8Array(n*n).fill(255)
 const map=new T.DataTexture(pixels,n,n,T.RedFormat)
 map.repeat.set(tile/width,-tile/width)
 map.offset.set(.5,.5)
 map.magFilter=T.LinearFilter
 map.minFilter=T.LinearMipmapLinearFilter
 map.generateMipmaps=true
 map.needsUpdate=true

 // Ellipses point away from the moon at (-13,15,-42). The darkest
 // contact wins so dense stands cannot black out the trail.
 const dx=13/Math.hypot(13,42),dz=42/Math.hypot(13,42)
 function stamp(x:number,z:number,r:number,strength:number,length=r){
  const u=x*scale+n*.5-.5,v=z*scale+n*.5-.5
  const a=1/(r*scale),b=1/(length*scale)
  const rx=(r*dz+length*dx)*scale,rz=(r*dx+length*dz)*scale
  const left=Math.max(0,Math.ceil(u-rx)),right=Math.min(n-1,u+rx)
  const top=Math.max(0,Math.ceil(v-rz)),bottom=Math.min(n-1,v+rz)
  for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
   const across=((i-u)*dz-(j-v)*dx)*a,along=((i-u)*dx+(j-v)*dz)*b
   const d=1-across*across-along*along
   if(d<=0)continue
   const k=i+j*n
   pixels[k]=Math.min(pixels[k],255-strength*d*d)
  }
 }
 function tree(x:number,z:number,r:number){
  const reach=1.2+2.2*r
  stamp(x+dx*reach*.72,z+dz*reach*.72,.45+r*1.35,76,reach)
  stamp(x,z,.36+3.1*r,208)
 }
 return {map,tree,stamp}
}
