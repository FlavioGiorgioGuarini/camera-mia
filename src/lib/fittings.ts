import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

type Point=[number,number,number]
export function parts(lite:boolean){
 const n=lite?18:36
 function mesh(root:T.Object3D,geom:T.BufferGeometry,material:T.Material,x=0,y=0,z=0){
  const m=new T.Mesh(geom,material)
  root.add(m);m.position.set(x,y,z);return m
 }
 function pivot(root:T.Object3D,x=0,y=0,z=0){
  const g=new T.Group();root.add(g);g.position.set(x,y,z);return g
 }
 function panel(root:T.Object3D,m:T.Material,x:number,y:number,z:number,w:number,h:number,d:number,r=0){
  return mesh(root,r?new RoundedBoxGeometry(w,h,d,lite?1:2,r):new T.BoxGeometry(w,h,d),m,x,y,z)
 }
 function disc(root:T.Object3D,m:T.Material,x:number,y:number,z:number,r:number,d:number,tip=r){
  return mesh(root,new T.CylinderGeometry(tip,r,d,n),m,x,y,z)
 }
 function ring(root:T.Object3D,m:T.Material,x:number,y:number,z:number,r:number,gauge:number){
  return mesh(root,new T.TorusGeometry(r,gauge,lite?5:8,n),m,x,y,z)
 }
 function curve(root:T.Object3D,m:T.Material,path:Point[],r:number,straight=false){
  const pts=path.map(p=>new T.Vector3(...p))
  return mesh(root,new T.TubeGeometry(new T.CatmullRomCurve3(pts),straight?pts.length-1:(lite?3:6)*(pts.length-1),r,lite?5:8),m)
 }
 return {mesh,pivot,panel,disc,ring,curve}
}

// Keep the cord in the parent's space. Routes can mix fixed guides and moving
// strain reliefs. Parallel transport prevents the cable twisting as an arm turns.
export function flex(root:T.Group,material:T.Material,gauge:number,lite:boolean,points:[T.Object3D,number,number,number][]){
 const sides=lite?5:9,segments=points.length*(lite?3:6)
 const knots=points.map(()=>new T.Vector3()),curve=new T.CatmullRomCurve3(knots)
 const g=new T.BufferGeometry(),indices:number[]=[]
 const positions=new T.BufferAttribute(new Float32Array(3*sides*(segments+1)),3).setUsage(T.DynamicDrawUsage)
 const normals=new T.BufferAttribute(new Float32Array(positions.array.length),3).setUsage(T.DynamicDrawUsage)
 const circle=Array.from({length:sides},(_,i)=>[Math.cos(2*Math.PI*i/sides),Math.sin(2*Math.PI*i/sides)])
 for(let j=0;j<segments;j++)for(let i=0;i<sides;i++){
  const a=j*sides+i,b=j*sides+(i+1)%sides
  indices.push(a,b,a+sides,b,b+sides,a+sides)
 }
 g.setAttribute('position',positions);g.setAttribute('normal',normals);g.setIndex(indices)
 const wire=new T.Mesh(g,material);wire.frustumCulled=false;root.add(wire)
 const inv=new T.Matrix4(),point=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3()
 const tangent=new T.Vector3(),next=new T.Vector3(),rot=new T.Quaternion(),offset=new T.Vector3()
 const prev=new T.Vector3()
 function update(){
  root.updateWorldMatrix(true,false);inv.copy(root.matrixWorld).invert()
  for(let i=0;i<points.length;i++){
   const [obj,x,y,z]=points[i]
   obj.updateWorldMatrix(true,false)
   knots[i].set(x,y,z).applyMatrix4(obj.matrixWorld).applyMatrix4(inv)
  }
  curve.getPoint(0,point)
  for(let j=0;j<=segments;j++){
   if(j<segments)curve.getPoint((j+1)/segments,next)
   if(j===0){
    tangent.subVectors(next,point).normalize()
    u.set(1,0,0);if(Math.abs(tangent.x)>.95)u.set(0,1,0)
    u.addScaledVector(tangent,-u.dot(tangent)).normalize()
   }else{
    offset.subVectors(j===segments?point:next,prev).normalize()
    rot.setFromUnitVectors(tangent,offset);u.applyQuaternion(rot);tangent.copy(offset)
   }
   v.crossVectors(tangent,u)
   for(let i=0;i<sides;i++){
    const [x,y]=circle[i],k=j*sides+i
    offset.copy(u).multiplyScalar(x).addScaledVector(v,y)
    normals.setXYZ(k,offset.x,offset.y,offset.z)
    offset.multiplyScalar(gauge).add(point)
    positions.setXYZ(k,offset.x,offset.y,offset.z)
   }
   prev.copy(point);point.copy(next)
  }
  positions.needsUpdate=normals.needsUpdate=true
  g.computeBoundingSphere()
 }
 return {wire,update}
}
