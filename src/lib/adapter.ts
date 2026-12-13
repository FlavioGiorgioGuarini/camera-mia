import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

// Millimetres from each strip's footprint. Keep both strips static so the
// studio can batch all the mouldings together and both pilot lamps together.
export function adapters(desk:T.Group,lite:boolean){
 const plastic=new T.MeshStandardMaterial({vertexColors:true,roughness:.54})
 const pilot=new T.MeshBasicMaterial({color:0x48ed9c,toneMapped:false})
 const resin=0x171820,edge=0x303039,rubber=0x0b0c11,shadow=0x060609
 const bone=0xe6e1d8,nickel=0x797985
 const up=new T.Vector3(0,1,0)
 const segments=lite?10:20
 for(const side of [-1,1]){
  const strip=new T.Group()
  strip.position.set(side<0?-.131:.105,-.745,side<0?-.165:-.191)
  strip.scale.setScalar(.001)
  desk.add(strip)
  function part(geom:T.BufferGeometry,x:number,y:number,z:number,shade:number){
   if(shade>=0){
    const color=new T.Color(shade)
    const attr=new T.BufferAttribute(new Float32Array(geom.attributes.position.count*3),3)
    for(let i=0;i<attr.count;i++)attr.setXYZ(i,color.r,color.g,color.b)
    geom.setAttribute('color',attr)
   }
   const mesh=new T.Mesh(geom,shade<0?pilot:plastic)
   mesh.position.set(x,y,z);strip.add(mesh)
   return mesh
  }
  function block(c:number,x:number,y:number,z:number,w:number,h:number,d:number,r=0){
   const g=r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d)
   return part(g,x,y,z,c)
  }
  function round(c:number,x:number,y:number,z:number,r:number,h:number,n=segments){
   return part(new T.CylinderGeometry(r,r,h,n),x,y,z,c)
  }
  // The upper and lower halves meet on a thin inset seam. Rounded ends
  // leave a real gap between the cases, even where the two strips overlap in Z.
  block(resin,0,10.5,0,222,16,65,4.2)
  block(rubber,0,18,0,219,5,62,2)
  block(0x24252d,0,30,0,222,22,65,5)
  for(const s of [-1,1]){
   for(const v of [-1,1])block(rubber,94*s,1.5,v*22,18,3,11)
   block(edge,s*109.5,21.8,0,6,36,64,2.7)
   if(!lite)for(const z of [-19,19]){
    round(shadow,s*112.6,22,z,2.6,.6,10).rotation.z=Math.PI/2
    block(nickel,s*113,22,z,.45,.6,2.8)
   }
  }
  const sx=side*56
  block(shadow,sx,41.2,21,23,2,13,1)
  block(0x76271a,sx,42.4,21,19,3.8,9,1.6).rotation.z=-.085*side
  block(-1,sx-side*4,44.7,21,6,.6,3).rotation.z=-.085*side
  for(const x of [-84,-28,28,84]){
   // A narrow bevel around a dark socket well. The unused ones
   // retain recessed shutters even in the lightweight profile.
   round(edge,x,41.3,0,20,1.5)
   round(shadow,x,42,0,18.3,.7)
   if((x===-84&&side>0)||x===28){
    round(resin,x,42.3,0,15.7,.6)
    for(const sign of [-1,1]){
     round(shadow,x+9.4*sign,42.7,0,2.6,.4,lite?6:10)
     if(!lite)block(nickel,x,42.7,sign*15,4,.65,2.2)
    }
    continue
   }
   const pale=side>0&&x===-28
   const color=pale?bone:Math.abs(x)===84?resin:edge
   const w=pale?39:Math.abs(x)===84?30:34,d=pale?38:29
   round(pale?0xbdb7ae:rubber,x,46,0,15,8)
   block(color,x,64,0,w,39,d,5)
   block(pale?0xb7b2ac:rubber,x,57,0,w+.3,1.45,d+.3,.7)
   if(!lite){
    for(const s of [-1,1])for(let i=0;i<4;i++){
     block(pale?0xc7c3bb:0x101117,x+9-6*i,69,s*d/2,1.7,10,1)
    }
   }
   // The cable ends are exactly 89 mm above the floor. Align each
   // flexible collar to the last segment of its own harness.
   const axis=x===-84?new T.Vector3(0,26,14):side<0
    ?(x<0?new T.Vector3(-55,33,0):new T.Vector3(0,26,-8))
    :(x<0?new T.Vector3(7,51,23):new T.Vector3(4,31,11))
   axis.normalize()
   const profile=[[6,-16],[7,-9],[7,-6],[5.3,-4],[5,7],[4.5,9]]
   const boot=part(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),lite?7:12),x,89,0,pale?0xc8c4bd:rubber)
   boot.quaternion.setFromUnitVectors(up,axis)
   if(!lite)for(const k of [-3,0,3]){
    const band=round(pale?bone:edge,x,89,0,5.7,1.15,12)
    band.position.addScaledVector(axis,k);band.quaternion.copy(boot.quaternion)
   }
  }
  // The outer feed meets the cable inside a flexible stepped sleeve.
  const axis=new T.Vector3(side,side<0?-.28:-.23,side<0?0:-.37).normalize()
  const profile=[[9,-21],[9,-14],[7.3,-12],[7.3,-8],[6.5,-7],[6,6]]
  const sleeve=part(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),segments),side*126,21,0,rubber)
  sleeve.quaternion.setFromUnitVectors(up,axis)
 }
}
