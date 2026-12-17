import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import type {Surfaces} from './forest-surfaces'

type Sample=(x:number)=>{y:number;z:number;roll:number}

// Longitudinal wood fibres, knots, pale exposed edges and variations in
// saturation across the grain. Different slices per plank share a texture.
function planking(high:boolean){
 const w=high?512:256,h=high?256:128,bytes=new Uint8Array(w*h*4)
 let seed=8147
 function next(){seed=Math.imul(seed,1664525)+1013904223>>>0;return seed/4294967296}
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const x=i/w,y=j/h
  const edge=Math.min(x,1-x)
  const grain=x+.005*Math.sin(y*12+x*8)+.002*Math.sin(y*7-x*19)
  const knot=Math.hypot((x-.311)*3.1,y-.635)
  const line=Math.sin(911*grain+Math.exp(-knot*10)*7)
  const f=.54+.08*line+.13*Math.cos(grain*148)+next()*.2+
   .12*Math.sin(knot*183)*Math.exp(-knot*12)-.32*Math.exp(-knot*43)+.13*Math.max(0,1-edge*39)
  const k=4*(j*w+i)
  bytes[k]=Math.min(255,232*f);bytes[k+1]=Math.min(255,202*f);bytes[k+2]=Math.min(255,165*f)
  bytes[k+3]=255
 }
 const tex=new T.DataTexture(bytes,w,h)
 tex.colorSpace=T.SRGBColorSpace
 tex.generateMipmaps=true
 tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
 tex.anisotropy=high?4:2;tex.needsUpdate=true
 const mat=new T.MeshStandardMaterial({map:tex,roughness:.72,metalness:.015,
  ...(high?{bumpMap:tex,bumpScale:.006}:{})})
 mat.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
   #include <uv_vertex>
   #ifdef USE_INSTANCING
    float ix=float(gl_InstanceID);
    vec2 grain=vec2(.064*ix+.091*uv.x, mod(ix,2.)<.5?uv.y:1.-uv.y);
    vMapUv=grain;
    #ifdef USE_BUMPMAP
     vBumpMapUv=grain;
    #endif
   #endif
  `)
 }
 return mat
}

// The controller owns every deformation. Endpoints also feed the hand rig.
// At rest the two sockets are (18.33,15,-35) and (21.67,15,-35).
export function bridge(root:T.Group,maps:Surfaces,high:boolean){
 const n=14,start=18.33,span=3.34,thickness=.066
 const structure=new T.Group()
 structure.name='Cementificio · passerella'
 root.add(structure)
 function instances(geo:T.BufferGeometry,material:T.Material,count:number){
  const mesh=new T.InstancedMesh(geo,material,count)
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.castShadow=high;mesh.receiveShadow=true
  // Localised culling stays valid during sway and cable sag.
  mesh.boundingSphere=new T.Sphere(new T.Vector3(20,15,-35),3.7)
  structure.add(mesh)
  return mesh
 }
 const board=instances(high?new RoundedBoxGeometry(1,1,1,1,.047):new T.BoxGeometry(),planking(high),n)
 const rope=new T.MeshStandardMaterial({color:0xbdaa84,roughness:.88,metalness:.04})
 const cable=instances(new T.CylinderGeometry(1,1,1,high?9:5,1,true),rope,n*4+32)
 const bolts=instances(new T.CylinderGeometry(1,1,1,6),maps.steel,n*4+40)
 const tint=new T.Color()
 for(let j=0;j<n;j++)board.setColorAt(j,tint.setHex([0xfff0cc,0xc3b5a2,0xdfd5c6,0xeed6aa,0xc6bdb0][j%5]))
 const axis=new T.Vector3(0,1,0),temp=new T.Vector3(),p=new T.Vector3(),scale=new T.Vector3()
 const xAxis=new T.Vector3(),yAxis=new T.Vector3(),zAxis=new T.Vector3()
 const m=new T.Matrix4(),q=new T.Quaternion()
 let links=0,studs=0
 function line(node:T.InstancedMesh,a:T.Vector3,b:T.Vector3,r:number){
  const d=temp.subVectors(b,a).length()
  q.setFromUnitVectors(axis,temp.normalize())
  p.lerpVectors(a,b,.5)
  node.setMatrixAt(node===cable?links++:studs++,m.compose(p,q,scale.set(r,d,r)))
 }
 function vector(){return new T.Vector3()}
 const nodes=Array.from({length:n+1},()=>({
  point:vector(),roll:0,
  sides:[-1,1].map(s=>({s,hand:vector(),foot:vector(),knot:vector(),eye:vector()}))
 }))
 const a=vector(),b=vector()
 function pose(sample:Sample){
  links=studs=0
  for(let i=0;i<=n;i++){
   const x=start+span*i/n,{y,z,roll}=sample(x),node=nodes[i]
   const c=Math.cos(roll),s=Math.sin(roll)
   node.point.set(x,y,z)
   node.roll=roll
   for(const side of node.sides){
    const shift=.58*side.s
    side.hand.set(x,y+1.02*c-shift*s,z+1.02*s+shift*c)
    side.foot.set(x,y-.082*c-shift*s,z-.082*s+shift*c)
    if(i%2===0){
     side.knot.lerpVectors(side.hand,side.foot,.066)
     side.eye.lerpVectors(side.hand,side.foot,.936)
     line(cable,side.hand,side.foot,.014)
     line(bolts,side.hand,side.knot,.034)
     line(bolts,side.foot,side.eye,.032)
    }
   }
  }
  for(let i=0;i<n;i++){
   const prev=nodes[i],next=nodes[i+1],roll=(prev.roll+next.roll)*.5
   xAxis.subVectors(next.point,prev.point)
   const length=xAxis.length()
   xAxis.normalize()
   zAxis.set(0,-Math.sin(roll),Math.cos(roll))
   yAxis.crossVectors(zAxis,xAxis).normalize()
   zAxis.crossVectors(xAxis,yAxis)
   p.lerpVectors(prev.point,next.point,.5).addScaledVector(yAxis,-thickness*.5)
   m.makeBasis(xAxis,yAxis,zAxis).scale(scale.set(length-.011,thickness,1.14)).setPosition(p)
   board.setMatrixAt(i,m)
   for(let j=0;j<2;j++){
    const side=prev.sides[j],end=next.sides[j]
    line(cable,side.hand,end.hand,.024)
    line(cable,side.foot,end.foot,.023)
    // Steel ties pass round each under-cable, then terminate in two heads.
    for(const dir of [-1,1]){
     a.lerpVectors(prev.point,next.point,.5).addScaledVector(zAxis,side.s*.482).addScaledVector(xAxis,dir*.061)
     b.copy(a).addScaledVector(yAxis,.005)
     a.addScaledVector(yAxis,-.078)
     line(bolts,a,b,.018)
    }
   }
  }
  cable.count=links;bolts.count=studs
  for(const node of [board,cable,bolts])node.instanceMatrix.needsUpdate=true
 }
 pose(()=>({y:15,z:-35,roll:0}))
 return pose
}
