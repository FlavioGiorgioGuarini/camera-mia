import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {Plate} from './club-print.ts'
import {carved} from './theatre-instruments.ts'

const {sin,cos,PI,min,max,sqrt}=Math

// The first violin wears a plum velvet coat. Cut the shawl lapels and
// their gold cord on the same rings as the bodice, so they cannot float in
// the oblique shots. Measurements are in mm, from the seat to the collar.
export function soloJacket(high:boolean){
 const rows=[
  [396,145,98,-2],[417,179,128,-3],[487,174,128,-6],
  [582,158,115,0],[646,149,112,1],[704,148,111,1],
  [751,153,115,4],[781,162,119,6],[834,174,127,11],
  [887,191,134,11],[921,202,126,11],[944,213,110,13],
  [966,215,97,13],[991,184,86,10],[1016,126,72,8],
  [1028,87,68,9],[1033,86,69,9],[1051,78,67,10],[1055,72,63,10]
 ]
 const n=high?24:16,cloth=0x251e29,brass=0xc99a60
 const b=new Plate()
 b.shell(rows.map(row=>row.map(v=>v*.001)),cloth,0,n)
 const body=carved(b),p=body.getAttribute('position'),c=body.getAttribute('color')
 const tone=new T.Color()
 for(let i=0;i<p.count;i++){
  const y=p.getY(i),x=p.getX(i),z=p.getZ(i),a=i%n*2*PI/n
  const flare=T.MathUtils.smoothstep(.67-y,0,.26)
  const gather=sin(5*a+11*y)*flare
  const collar=y>1.026
  const opening=z>0&&y>.745&&Math.abs(x)<.012+.24*(y-.745)
  const seam=collar&&y<1.035
  const shade=(.81+.14*cos(a*6)+.13*gather)*(y<.404?.42:1)
  tone.setHex(seam?brass:collar?0x492c43:opening?0x683f55:cloth).multiplyScalar(shade)
  c.setXYZ(i,tone.r,tone.g,tone.b)
  p.setZ(i,z+.012*gather)
 }
 body.computeVertexNormals()
 const trim=new Plate(),pos:number[]=[],tri:number[]=[],col:number[]=[]
 for(const side of [-1,1]){
  for(let i=6;i<=15;i++){
   const [y,w,r,centre]=rows[i],u=(y-751)/277
   const inner=u*62,span=min(w-inner-5,11+24*sin(u*PI*.78)+17*sin(u*PI)**6)
   for(let j=0;j<=4;j++){
    const x=inner+[0,3,6,.64*span,span][j]*(i===6?.45:1)
    const front=centre+r*sqrt(1-(x/w)**2)
    const z=front+[2,5,4,8,-2][j]
    pos.push(side*x*.001,y*.001,z*.001)
    tone.setHex([0x856041,0xe3bd86,0x523345,0x644059,0x281925][j])
    col.push(tone.r,tone.g,tone.b)
    if(j&&i>6){
     const v=pos.length/3-1
     if(side>0)tri.push(v-6,v-5,v-1,v-1,v-5,v)
     else tri.push(v-6,v-1,v-5,v-1,v,v-5)
    }
   }
  }
 }
 const folds=new T.BufferGeometry()
 folds.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 folds.setAttribute('color',new T.Float32BufferAttribute(col,3))
 folds.setIndex(tri);folds.computeVertexNormals()
 // Curved clasp, gilded bezel and cabochon at the throat.
 trim.hoop(0,.944,.124,.015,.003,brass,0,.5,0,high?14:10)
 trim.oval(0,.944,.125,.014,.017,.007,0x55c4ae,0,high?10:7)
 for(const [y,z] of [[.704,.112],[.646,.113],[.582,.115]]){
  trim.oval(0,y,z,.009,.009,.004,brass,0,6)
 }
 const parts=[body,folds,carved(trim)],coat=mergeGeometries(parts)
 for(const part of parts)part.dispose()
 return coat
}

// Back, waist, shoulder blades and a turned collar, all in coat space.
// The two shallow darts are tinted into the cloth instead of separate tubes.
export function jacket(high:boolean){
 const b=new Plate(),n=high?24:16
 b.shell([
  [-.1,.207,.166,-.014],[-.085,.211,.17,-.014],[-.005,.211,.164,-.012],
  [.065,.191,.14,-.005],
  ...(high?[[.143,.162,.116]]:[]),[.176,.154,.105],...(high?[[.209,.151,.104,.001]]:[]),
  [.266,.165,.11,.004],[.355,.191,.122,.006],
  [.404,.199,.119,.003],[.445,.194,.102],[.467,.171,.089],
  [.494,.104,.071],[.497,.089,.073],[.504,.09,.078],[.527,.085,.072],[.533,.065,.059,.003]
 ],0xffffff,0,n)
 const g=carved(b),c=g.getAttribute('color'),p=g.getAttribute('position')
 for(let i=0;i<p.count;i++){
  const y=p.getY(i),x=p.getX(i),z=p.getZ(i),theta=i%n*2*PI/n
  const shoulder=T.MathUtils.smoothstep(y,.21,.418)*(1-T.MathUtils.smoothstep(y,.42,.49))
  const centre=Math.exp(-x*x/.0004)
  const waist=1-T.MathUtils.smoothstep(y,.065,.294)
  const folds=sin(theta*6+.87*sin(16*y)+.45)*waist
  const tuck=shoulder*(.42*cos(theta*4)-.64*centre)
  if(y>.1&&y<.404){
   // The side seams gather the fabric diagonally above the waist.
   const pinch=Math.sin(theta*3+12*y)*Math.abs(x)*T.MathUtils.smoothstep(y,.1,.18)
   p.setY(i,y+pinch*.058)
  }
  p.setZ(i,z+Math.sign(z)*(.005*folds+.009*tuck))
  const collar=y>.495
  const seam=z<0&&y<.49?centre:0
  const shade=(collar?(y<.5?.24:y<.52?.96:.63):y>.488?.38:y<-.095?.51:1)+.14*folds+.18*tuck-.1*seam
  c.setXYZ(i,shade,shade,shade*(collar?1.09:1))
 }
 g.computeVertexNormals()
 g.setAttribute('weave',new T.Int8BufferAttribute(new Int8Array(p.count).fill(-1),1))
 // Turn the satin facings back onto the chest. Each row gives the two
 // seams and the roll between them, measured on the jacket in millimetres.
 const cut=[
  [279,0,5,116,118,114],[355,19,64,126,133,117],
  [413,35,121,117,118,86],[423,40,107,112,113,87],
  [438,46,138,104,101,70],[469,54,112,83,85,61],
  [494,52,82,62,64,40],[523,47,64,60,61,45]
 ]
 const pos:number[]=[],tri:number[]=[],colour:number[]=[]
 for(const side of [-1,1])for(const [row,[y,inner,outer,a,b,c]] of cut.entries()){
  for(let j=0;j<3;j++){
   const shade=[.45,1.37,.64][j]
   pos.push(side*(inner+(outer-inner)*j*.5)*.001,y*.001,[a,b,c][j]*.001)
   colour.push(shade,shade,1.04*shade)
   if(row&&j){
    const v=pos.length/3-1
    if(side>0)tri.push(v-4,v-3,v-1,v-1,v-3,v)
    else tri.push(v-4,v-1,v-3,v-1,v,v-3)
   }
  }
 }
 const folds=new T.BufferGeometry()
 folds.setIndex(tri)
 folds.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 folds.setAttribute('color',new T.Float32BufferAttribute(colour,3))
 folds.setAttribute('weave',new T.Int8BufferAttribute(new Int8Array(pos.length/3).fill(-2),1))
 folds.computeVertexNormals()
 const tailored=mergeGeometries([g,folds])
 g.dispose();folds.dispose()
 return tailored
}

// During the time stop, keep the warm light on the cloth and skin.
// The cold reflection clings to the silhouette, like the edge of the iris.
export function frostEdge(fragment:string){
 return fragment.replace('#include <emissivemap_fragment>',`
  #include <emissivemap_fragment>
  float rim=1.-min(1.,abs(dot(normal,normalize(vViewPosition))));
  totalEmissiveRadiance*=.045+rim*rim*(.52+1.68*rim);
 `)
}

// Heads and coats share one material. Positive weights mark combed hair,
// zero leaves faces untouched, negative weights select the woven jacket.
export function eveningWear(source:T.MeshStandardMaterial,aperture:{value:number}){
 const material=source.clone()
 material.emissive=source.emissive
 material.onBeforeCompile=s=>{
  s.uniforms.opening=aperture
  s.vertexShader=`
   attribute float weave;
   varying vec4 cut;
   varying float fringe;
   uniform float opening;
  `+s.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    cut=vec4(position,weave);
    vec3 surface=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
    vec3 portal=vec3(0.,1.16,9.)-surface;
    float falloff=1./(1.+.32*dot(portal,portal));
    vec3 towards=mat3(viewMatrix)*portal;
    fringe=opening*falloff*max(0.,dot(normalize(transformedNormal),towards*inversesqrt(dot(towards,towards)+.001))+.44);
  `)
  s.fragmentShader=`
   varying vec4 cut;
   varying float fringe;
  `+frostEdge(s.fragmentShader).replace('#include <color_fragment>',`
   #include <color_fragment>
   if(cut.w<-.5&&cut.z>.035){
    float x=abs(cut.x),y=cut.y;
    float facing=step(cut.w,-1.5);
    float opening=min(.058,(y-.278)*.263)-x;
    float bib=smoothstep(-.001,.001,opening)*smoothstep(.278,.309,y);
    float collar=smoothstep(.444,.453,y-.32*x);
    float button=length(vec2(x,mod(y-.35,.037)-.0185));
    float pleat=.78+.09*cos(416.*x)+.1*collar;
    vec3 silk=vec3(.87,.75,.56)*pleat;
    silk*=.71+.29*smoothstep(.0,.015,opening);
    silk*=.82+.18*smoothstep(.0007,.0019,abs(x-.006));
    silk=mix(silk,vec3(.089,.057,.044),1.-smoothstep(.003,.004,button));
    diffuseColor.rgb=mix(diffuseColor.rgb,silk,bib*(1.-facing));
   }
  `).replace('#include <opaque_fragment>',`
   vec3 cloth=cut.xyz;
   float px=max(.00001,length(fwidth(cloth))*.63);
   float glancing=1.-abs(dot(normal,normalize(vViewPosition)));
   float edgeLight=glancing*glancing;
   if(cut.w<-.5){
    float x=abs(cloth.x), y=cloth.y;
    float back=1.-smoothstep(-.072,-.033,cloth.z);
    float dart=abs(x-.078-1.42*(y-.21)*(y-.21));
    float dartEnd=smoothstep(.04,.13,y)*(1.-smoothstep(.341,.412,y));
    float hem=abs(y-.427+1.073*x*x);
    float join=min(min(x,hem),dart+.03*(1.-dartEnd));
    float seam=(1.-smoothstep(.0007,.00145+px,join))*.0014/(.0014+px);
    float cord=(1.-smoothstep(.0004,.0009+px,abs(join-.0027)))*.001/(.001+px);
    float crease=sin(134.*y+69.*x+1.34*sin(x*40.+y*4.));
    float gathers=smoothstep(.061,.155,x)*(1.-smoothstep(.037,.184,abs(y-.189)));
    float nap=(1.-smoothstep(.00095,.0027,px))*sin(cloth.x*1340.+cloth.z*725.)*sin(y*1450.);
    outgoingLight*=1.+back*(.178*crease*gathers-.68*seam+.67*cord)+.072*nap;
    outgoingLight+=vec3(.039,.032,.027)*edgeLight;
    if(cut.w<-1.5)outgoingLight+=vec3(.054,.044,.032)*(.22+edgeLight);
   }else if(cut.w>.05){
    float u=cloth.x+.007*sin(24.*cloth.y+cloth.x*37.)+.11*cloth.z;
    if(cut.w>2.5){
     vec2 knot=cloth.xy-vec2(-.009,.045);
     float r=length(knot);
     u=r+.006*sin(atan(knot.y,knot.x+.00001)*3.-r*67.);
    }else if(cut.w>1.5){
     u=cloth.x*(.72-1.6*cloth.y)+.082*cloth.z+.002*sin(42.*cloth.y+cloth.x*57.);
    }
    float comb=.5+.5*sin(u*487.+1.75*sin(146.*u+cloth.y*12.));
    float strands=sin(u*1720.+1.9*sin(u*311.))*(1.-smoothstep(.0006,.0023,px));
    float sheen=1.-smoothstep(.003,.051,abs(cloth.y+.032+cloth.x*cloth.x*3.1));
    float silk=min(1.,cut.w)*(1.-smoothstep(.002,.006,px));
    outgoingLight*=1.+silk*((comb-.5)*.36+.135*strands);
    outgoingLight+=vec3(.045,.033,.026)*silk*(.35+.65*comb)*(.32*sheen+edgeLight);
   }
   outgoingLight+=vec3(.23,.56,.78)*fringe*(.083+edgeLight);
   #include <opaque_fragment>
  `)
 }
 return material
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
