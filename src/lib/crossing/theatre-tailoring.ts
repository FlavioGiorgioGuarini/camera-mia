import * as T from 'three'
import {Plate} from './club-print.ts'
import {carved} from './theatre-instruments.ts'

const {sin,cos,PI,min,max,sqrt}=Math

// Back, waist, shoulder blades and a turned collar, all in coat space.
// The two shallow darts are tinted into the cloth instead of separate tubes.
export function jacket(high:boolean){
 const b=new Plate(),n=high?18:14
 b.shell([
  [-.1,.207,.166,-.014],[-.085,.211,.17,-.014],[-.005,.211,.164,-.012],
  [.065,.191,.14,-.005],
  [.176,.151,.102],[.266,.165,.11,.004],[.355,.191,.122,.006],
  [.404,.199,.119,.003],[.445,.19,.102],[.467,.167,.089],
  [.494,.105,.071],[.506,.081,.064],[.524,.077,.064],[.533,.066,.059,.003]
 ],0xffffff,0,n)
 const g=carved(b),c=g.getAttribute('color'),p=g.getAttribute('position')
 for(let i=0;i<p.count;i++){
  const y=p.getY(i),x=p.getX(i),z=p.getZ(i),theta=i%n*2*PI/n
  const shoulder=T.MathUtils.smoothstep(y,.21,.418)*(1-T.MathUtils.smoothstep(y,.42,.49))
  const centre=Math.exp(-x*x/.0004)
  const waist=1-T.MathUtils.smoothstep(y,.065,.294)
  const folds=sin(theta*6+.87*sin(16*y)+.45)*waist
  const tuck=shoulder*(.6*cos(theta*4)-centre)
  p.setZ(i,z+Math.sign(z)*(.005*folds+.009*tuck))
  const collar=y>.495
  const seam=z<0&&y<.49?centre:0
  const shade=(collar?.76:y>.488?.38:y<-.095?.51:1)+.14*folds+.18*tuck-.16*seam
  c.setXYZ(i,shade,shade,shade*(collar?1.09:1))
 }
 g.computeVertexNormals()
 return g
}

// All 24 arms share one indexed draw. Sweep the fabric through a tangent
// arc at each elbow. The inside of the bend cannot fold through itself.
export function tailoring(parent:T.Group,high:boolean,material:T.Material){
 const sides=high?8:6,rows=14,vertices=sides*rows*24
 const positions=new T.BufferAttribute(new Float32Array(vertices*3),3).setUsage(T.DynamicDrawUsage)
 const normals=new T.BufferAttribute(new Float32Array(vertices*3),3).setUsage(T.DynamicDrawUsage)
 const colors=new T.BufferAttribute(new Float32Array(vertices*3),3)
 const indices:number[]=[]
 const u=Array.from({length:sides},(_,i)=>cos(i*2*PI/sides))
 const v=Array.from({length:sides},(_,i)=>sin(i*2*PI/sides))
 for(let arm=0;arm<24;arm++)for(let row=1;row<rows;row++)for(let i=0;i<sides;i++){
  const k=(arm*rows+row-1)*sides,a=k+i,b=k+(i+1)%sides
  indices.push(a,b,a+sides,b,b+sides,a+sides)
 }
 const geometry=new T.BufferGeometry()
 geometry.setIndex(indices)
 geometry.setAttribute('position',positions);geometry.setAttribute('normal',normals)
 geometry.setAttribute('color',colors)
 geometry.boundingSphere=new T.Sphere(new T.Vector3(0,1.4,1.7),9.2)
 const mesh=new T.Mesh(geometry,material)
 mesh.name='IX · Maniche'
 parent.add(mesh)
 const a=new T.Vector3(),e=a.clone(),upper=a.clone(),lower=a.clone(),binormal=a.clone()
 const center=a.clone(),along=a.clone(),radial=a.clone(),p=a.clone(),q=a.clone()
 const frame=new T.Matrix4(),normal=new T.Matrix3(),dye=new T.Color(),cuff=new T.Color()
 const palette=new Int32Array(24).fill(-1)
 let cursor=0,changed=false
 function sew(base:T.Matrix4,s:number,x:number,y:number,z:number,ex:number,ey:number,ez:number,
              wrist:T.Vector3,coat:number,lining:number){
  a.set(s*x,y,z);e.set(s*ex,ey,ez)
  upper.subVectors(e,a);lower.subVectors(wrist,e)
  const l=upper.length(),r=lower.length()
  upper.normalize();lower.normalize()
  binormal.crossVectors(upper,lower).normalize()
  const dot=T.MathUtils.clamp(upper.dot(lower),-.998,.998)
  const tangent=sqrt((1-dot)/(1+dot))
  const start=min(.071*tangent,l*.61,r*.59),radius=start/tangent
  center.crossVectors(binormal,upper).multiplyScalar(radius).add(e).addScaledVector(upper,-start)
  dye.setHex(coat);cuff.setHex(lining)
  const slot=cursor/(sides*rows),repaint=palette[slot]!==coat
  palette[slot]=coat
  changed ||= repaint
  // A local orthonormal frame avoids twisting the seam as the reader moves.
  function ring(t:number,offset:number,width:number,shade:number,slope=0,turn=false){
   along.lerpVectors(upper,lower,t).normalize()
   radial.crossVectors(binormal,along)
   if(t===0)p.copy(a).addScaledVector(upper,offset)
   else if(t===1)p.copy(e).addScaledVector(lower,offset)
   else p.copy(center).addScaledVector(radial,-radius)
   frame.makeBasis(radial,binormal,along).setPosition(p).premultiply(base)
   normal.getNormalMatrix(frame)
   const pigment=turn?cuff:dye
   const arc=t===0?offset>=l-start:t===1?offset<=start:true
   for(let j=0;j<sides;j++){
    const inside=arc&&u[j]>0 ? min(width,.93*radius) : width
    q.set(u[j]*inside,v[j]*width*.96,0).applyMatrix4(frame)
    positions.setXYZ(cursor,q.x,q.y,q.z)
    q.set(u[j],v[j],slope).applyMatrix3(normal).normalize()
    normals.setXYZ(cursor,q.x,q.y,q.z)
    if(repaint)colors.setXYZ(cursor,pigment.r*shade,pigment.g*shade,pigment.b*shade)
    cursor++
   }
  }
  ring(0,-.055,.009,.87,-3)
  ring(0,-.041,.046,.99,-.98)
  ring(0,-.012,.071,1.08,-.32)
  ring(0,.04,.074,1,.08)
  ring(0,(l-start)*.93,.056,.88,.13)
  ring(0,l-start,.059,.73)
  ring(.32,0,.057,.91)
  ring(.68,0,.056,1)
  ring(1,start,.055,.87)
  const hem=min(.024,(r-start)*.42)
  ring(1,start+(r-start-hem)*.55,.049,.96,.08)
  ring(1,r-hem*1.21,.042,.85)
  ring(1,r-hem,.042,.49,.5)
  ring(1,r-hem*.95,.034,.77,0,true)
  ring(1,r+.009,.032,.95,.18,true)
 }
 return {
  sew,
  begin(){cursor=0;changed=false},
  end(){
   geometry.setDrawRange(0,cursor/(rows*sides)*(rows-1)*sides*6)
   positions.needsUpdate=normals.needsUpdate=true
   if(changed)colors.needsUpdate=true
  }
 }
}
