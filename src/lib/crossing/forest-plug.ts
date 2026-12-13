import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// One shared plug with recessed brass conductors, strain relief rings and a latch.
// The negative Z end follows the tangent out of the last segment of the sheath.
export function terminations(body:T.Group,count:number,detailed:boolean){
 const g=new T.Group();body.add(g)
 const parts:T.InstancedMesh[]=[]
 function batch(material:T.Material,list:T.BufferGeometry[]){
  const mesh=new T.InstancedMesh(mergeGeometries(list),material,count)
  list.forEach(geo=>geo.dispose())
  mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  g.add(mesh);parts.push(mesh)
 }
 const block=(x:number,y:number,z:number,w:number,h:number,l:number)=>new T.BoxGeometry(w,h,l).translate(x,y,z)
 const sheath:T.BufferGeometry[]=[block(0,0,.002,.017,.013,.012),block(0,0,-.008,.015,.011,.011)]
 const ring=(r:number,z:number)=>new T.CylinderGeometry(r,r-.0006,.0023,detailed?10:6).rotateX(-Math.PI/2).translate(0,0,z)
 for(let i=0;i<4;i++)sheath.push(ring(.009-i*.00066,.007+i*.003))
 batch(new T.MeshStandardMaterial({color:0x191724,roughness:.36,metalness:.18}),sheath)
 const bright=[block(0,.007,-.001,.008,.0018,.016).rotateX(.23),
  block(0,-.006,-.007,.016,.0018,.014),block(-.008,0,-.008,.002,.012,.014),block(.008,0,-.008,.002,.012,.014)]
 if(detailed)bright.push(block(0,.006,-.009,.016,.0014,.011))
 batch(new T.MeshStandardMaterial({color:0x917265,roughness:.24,metalness:.46}),bright)
 const n=detailed?8:4
 batch(new T.MeshStandardMaterial({color:0xe4c289,emissive:0xd77932,emissiveIntensity:.23,roughness:.33,metalness:.5}),
  Array.from({length:n},(_,k)=>block(.014*((k+.5)/n-.5),-.002,-.0133,.011/n,.003,.003)))
 return (i:number,m:T.Matrix4)=>{
  for(const part of parts){
   part.setMatrixAt(i,m)
   if(i===count-1)part.instanceMatrix.needsUpdate=true
  }
 }
}

// Woven insulation, two diagonal plies and a worn embossed seam. One shared
// small texture supplies the relief, base colour and roughness of all hoses.
export function insulation(){
 const w=128,h=384,data=new Uint8Array(w*h*4)
 for(let i=0;i<w*h;i++){
  const u=(i%w)/w,v=Math.floor(i/w)/h
  const p=Math.sin((u*22+v*21)*Math.PI),q=Math.sin((u*22-v*21)*Math.PI)
  const ridges=Math.sin(v*18*Math.PI)**24
  const braid=.5+.24*p+.26*q*(p>0?.36:1)
  const seam=u<.023?.28:0,l=168+65*braid-86*ridges-180*seam
  data[i*4]=l;data[i*4+1]=l;data[i*4+2]=l;data[i*4+3]=255
 }
 const tex=new T.DataTexture(data,w,h)
 tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.needsUpdate=true
 return tex
}
