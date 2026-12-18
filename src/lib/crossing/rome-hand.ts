import * as T from 'three'

// A bare right hand. Coordinates are millimetres, converted once at bake time.
// "press" puts the pad at the origin of a button facing +Z. "wrap" surrounds
// a tapered body standing on the XZ plane. Widths here are local half widths.
type Posture='press'|'wrap'
type XYZ=[number,number,number]
type Section=[number,number,number,number,number]
type Form={press:boolean; fine:boolean; open:number; load:number}
const {sin,cos,PI,max,min,exp,abs}=Math
const {smoothstep,clamp,lerp}=T.MathUtils
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const bell=(n:number,s:number)=>exp(-n*n/(s*s))
const tau=2*PI

// Warm reflected light in the nail bed, a softer lobe in the skin and a
// separate woven cuff. The moving surface carries its own print coordinates.
function complexion(){
 const m=new T.MeshPhongMaterial({vertexColors:true,specular:0x807068,shininess:29})
 m.onBeforeCompile=shader=>{
  shader.vertexShader='attribute vec3 surfaceCode; varying vec3 skinAt;\n'+shader.vertexShader
   .replace('#include <begin_vertex>','#include <begin_vertex>\n skinAt=surfaceCode;')
  shader.fragmentShader='varying vec3 skinAt;\n'+shader.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
     float nail=step(.5,skinAt.z);
     float cloth=1.-step(-.5,skinAt.z);
     vec2 st=skinAt.xy;
     vec2 lattice=st*vec2(4.3,5.2);
     float atten=1.-smoothstep(.7,3.8,max(fwidth(lattice.x),fwidth(lattice.y)));
     float relief=sin(lattice.x+1.25*sin(lattice.y))*.52+.48*sin(lattice.y-lattice.x*.63);
     float textureDepth=mix(mix(.044,.018,nail),.16,cloth);
     diffuseColor.rgb*=1.+textureDepth*relief*atten;
   `)
   .replace('#include <specularmap_fragment>',`#include <specularmap_fragment>
     specularStrength*=mix(mix(.26,.86,nail),.105,cloth);
   `)
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
     totalEmissiveRadiance+=diffuseColor.rgb*vec3(.135,.076,.061)*(1.-cloth);
   `)
 }
 m.customProgramCacheKey=()=>'cm-hand-print-1'
 return m
}

// One contiguous indexed surface per moving finger. Nail plates have a
// recessed edge and wrap around the dorsal contour instead of lying flat.
function sculpt({press,fine,open,load}:Form,initial:boolean){
 const position:number[]=[],tri:number[]=[],rgb:number[]=[],details:number[]=[]
 const color=new T.Color(),flush=new T.Color(0xc47360),pulp=new T.Color(0xe4a184)
 const toneAt=new T.Color()
 function vertex(p:T.Vector3,c:number|T.Color,shade:number,u:number,v:number,region=0){
  position.push(p.x*.001,p.y*.001,p.z*.001)
  if(!initial)return
  color.set(c).multiplyScalar(shade)
  rgb.push(color.r,color.g,color.b);details.push(u,v,region)
 }
 function strip(i:number,n:number,loop=true){
  for(let j=0;j<(loop?n:n-1);j++){
   const a=i+j,b=i+(j+1)%n
   tri.push(a,b,a+n,b,b+n,a+n)
  }
 }
 function sleeve(cloth:boolean,rows:Section[]){
  const n=cloth?(fine?24:16):(fine?36:20),o=position.length/3
  const p=V()
  for(let j=0;j<rows.length;j++){
   const [x,y,z,d,r]=rows[j],t=j/(rows.length-1)
   const prev=rows[max(0,j-1)],next=rows[min(rows.length-1,j+1)]
   const yaw=Math.atan2(next[0]-prev[0],next[2]-prev[2])
   const tilt=press?.67*(1-.26*t):-.077
   for(let i=0;i<n;i++){
    const a=tau*i/n,c=cos(a),s=sin(a)
    const dorsal=max(0,c),heel=max(0,-c)
    const tension=(.78+.22*load)*(1-open*.29)
    const pad=bell(z-28,24)*heel*max(0,s+.52)
    const back=bell(z-5,33)*dorsal
    const bands=back*(.85*sin(s*12+.6)+.42*cos(s*22+t*3))*tension
    const fold=cloth?sin(11*a+.032*z)*.86+sin(5*a-.054*z)*1.13:0
    const u=d*c+(cloth?fold*c:bands-pad*3.1)
    const v=r*s+(cloth?fold*s:back*1.03*sin(5*a+.3))
    const dx=u*cos(tilt)-v*sin(tilt),dy=v*cos(tilt)+u*sin(tilt)
    p.set(x+dx*cos(yaw),y+dy,z-dx*sin(yaw))
    if(press){
     p.x-=14;p.y-=85;p.z+=101
    }else if(!cloth){
     // The flat inner palm yields to the cup at the thenar pad.
     p.x=max(p.x,Math.sqrt(max(0,(29.8+p.y/7)**2-p.z**2)))
    }
    const cuff=j>0&&j<7
    const seam=cloth&&(j===2||j===6)
    const skin=back>.31?0xc88061:heel>.46?0xe2a083:0xd08b69
    const tint=cloth?(seam?0x718384:cuff?0x394751:0x28363d):skin
    const shade=cloth?(.78+.14*c+.08*fold):(.94+.068*s+.032*bands-.15*heel-.21*bell(z-79,8))
    vertex(p,tint,shade,z,32*sin(a),cloth?-1:0)
   }
   if(j)strip(o+(j-1)*n,n)
  }
 }
 const swell=load*.94-open*.71
 sleeve(false,[
  [58,50,-23,1,7],[58,51,-19,8,27],[59,51,-13,13.3,36],
  [61,51,-6,16.3,40.5],[64,51,2,18.3,41.4],[67,51,11,19.7,40.6],
  [69,50,21,21+swell,38.2],[72,49,32,22+swell,36.4],
  [76,48,42,22.7,33.5],[81,46.6,52,21.5,30.2],[86,45,61,22,28.7],
  [91,44,69,21.4,28.3],[92,44,72,21.1,27.2],[94,44,75,22.4,28.4],
  [96,44,79,22.6,28.3],[101,43,91,23.1,28.9]
 ])
 sleeve(true,[
  [96,44,78,23,29.3],[97,44,79,25,31.7],[98,44,80,26.4,32.4],
  [99,44,82,27.3,33.5],[100,44,86,26.4,33],[103,44,92,28,34.3],
  [104,44,95,28.9,35],[105,44,97,28.6,34.6],[106,43,99,31,37.4],
  [108,42,102,34.6,40.3],[111,42,109,35.6,41.4],[116,41,119,33.7,40],
  [121,40,129,39,46],[133,34,152,45.4,51],[157,30,202,46,57],[253,9,465,74,89]
 ])

 // Interphalangeal joints hinge in sequence. The little finger starts the
 // closure. The last few millimetres move into the pulp, never into the cup.
 function digit(i:number,points:XYZ[],width:number,depth:number){
  const thumb=i===4,button=press&&i===0
  const flex=smoothstep(open,0,.79+.07*(thumb?1:3-i))
  const knots=points.map(a=>V(...a))
  const axis=press?V(1,0,0):V(0,1,0)
  const segment=V()
  for(let j=4;j>0;j--){
   // Walk from the tip back, so earlier joints carry the distal phalanges.
   const angle=press?
    (button?.035:thumb?.088:.155)*flex:
    (thumb?1:-1)*(.106*flex+.11*flex*(j===3?1:0)-load*.004)
   for(let h=j;h<=4;h++){
    segment.subVectors(knots[h],knots[j-1]).applyAxisAngle(axis,angle)
    knots[h].copy(knots[j-1]).add(segment)
   }
  }
  if(button)knots[4].set(0,0,.02)
  const path=new T.CatmullRomCurve3(knots,false,'catmullrom',.48)
  const dir=V(),mid=V(),dorsal=V(),lateral=V(),pt=V(),prev=V()
  const n=fine?20:12
  const rings=fine?[0,.084,.162,.22,.295,.355,.409,.445,.47,.497,.518,.55,.59,.65,.696,.721,.746,.764,.799,.84,.89,.928,.957,.978,.993,1]:
   [0,.121,.207,.309,.401,.463,.508,.58,.684,.737,.77,.824,.89,.944,.979,1]
  function frame(t:number){
   const a=max(0,t-.004),b=min(1,t+.004)
   path.getPoint(t,mid);path.getPoint(a,prev);path.getPoint(b,dir).sub(prev).normalize()
   if(press){
    if(thumb)dorsal.set(-.83,.24,.18)
    else dorsal.set(.52,.9,0)
   }else if(thumb)dorsal.set(.23,.71,1)
   else dorsal.set(mid.x,10,mid.z)
   dorsal.addScaledVector(dir,-dorsal.dot(dir)).normalize()
   lateral.crossVectors(dir,dorsal).normalize()
  }
  function at(t:number,angle:number,h=0){
   const d=cos(angle),side=sin(angle)
   // The thumb has a single interphalangeal crease. Flexion compresses the
   // palm side more than the dorsum, never cutting a ring all around it.
   const pip=bell(t-.483,thumb?.139:.081),dip=bell(t-.738,.055)
   const fold=(bell(t-.518,.018)+ (thumb?0:.82*bell(t-.765,.015)))*(.33-.24*d)
   const pad=bell(t-.885,.113)
   const taper=t>.89?Math.sqrt(max(.000025,1-((t-.89)/.11)**2)):1
   const web=.24+.76*smoothstep(t,0,.114)
   const size=web*(1.03-.201*t+.08*pip+.065*dip-.026*fold+.055*pad)*taper
   const back=depth*size*(1+.082*pip+.038*dip-.06*fold)
   const front=depth*size*(1+.123*pad-.08*fold)
   const r=(d>0?back:front)+h
   const w=width*size*(1+.028*pad*load)+h
   pt.copy(mid).addScaledVector(dorsal,d*r).addScaledVector(lateral,side*w)
   if(!press){
    // Flatten only the pad at contact. Keep a narrow paper clearance.
    const minR=29.25+pt.y/7
    const radial=Math.hypot(pt.x,pt.z)
    if(radial<minR){pt.x*=minR/radial;pt.z*=minR/radial}
   }else if(button)pt.z=max(.02,pt.z)
   return pt
  }
  const start=position.length/3
  for(let j=0;j<rings.length;j++){
   const t=rings[j]
   frame(t)
   for(let k=0;k<n;k++){
    const a=tau*k/n,d=cos(a)
    const knuckle=bell(t-.47,.136)+(thumb?0:.68*bell(t-.735,.097))
    const crease=bell(t-.518,.018)+(thumb?0:.79*bell(t-.765,.015))
    if(initial)toneAt.setHex(0xcf8766).lerp(flush,.56*knuckle+.18*bell(t-.88,.103))
     .lerp(pulp,.84*smoothstep(-d,-.22,.96))
    const warmth=.96+.04*d-(.063-.038*d)*crease-.026*knuckle
    const contact=press?1:1-.26*max(0,-d)
    const web=.81+.19*smoothstep(t,0,.19)
    vertex(at(t,a),toneAt,warmth*contact*web,depth*sin(a),t*84)
   }
   if(j)strip(start+(j-1)*n,n)
  }
  // The cuticle meets a curved, lighter lunula. The central bed is translucent
  // pink and the free edge has an ivory crescent. Tuck both sidewalls in.
  const plate=position.length/3,cols=fine?13:9
  const rows=fine?[0,.055,.123,.235,.395,.58,.78,.848,.91,.957,1]:[0,.104,.29,.7,.865,.946,1]
  for(let j=0;j<rows.length;j++){
   const y=rows[j]
   for(let k=0;k<cols;k++){
    const x=2*k/(cols-1)-1
    const edge=k===0||k===cols-1||!j||j===rows.length-1
    const t=lerp(thumb?.774:.786,.951,y)+(.031-.047*y)*x*x
    const angle=x*(thumb?.805:.757)*(.906+.094*sin(y*PI))
    const lift=edge?-.33:.47+.43*(1-x*x)*sin(PI*y)
    frame(t)
    const tone=y<.075?0xb16b5b:y<.27-.116*x*x?0xf0bdb0:y>.85+.032*x*x?0xf4dac4:0xe6a28e
    vertex(at(t,angle,lift),tone,1-.133*x*x,x*6,y*13,1)
   }
   if(j)strip(plate+(j-1)*cols,cols,false)
  }
 }
 if(press){
  digit(0,[[21,-9,91],[14,-3,69],[11,-1,42],[4,.3,18],[0,0,.02]],10.7,10.4)
  for(let j=0;j<3;j++){
   const x=37+13*j,y=-25-13*j,z=91+4*j
   digit(j+1,[[x,y,z+6],[x-3,y-3,z-16],[x-12,y-19,z-31],[x-23,y-34,z-17],[x-24,y-31,z+3]],11.2-j*.86,10.4-j*.92)
  }
  digit(4,[[46,-45,145],[22,-48,134],[4,-42,117],[-4,-33,94],[-3,-26,79]],13.6,13)
 }else{
  for(let i=0;i<4;i++){
   const y=[80,59.7,40,21][i],d=[10.9,11.3,10.4,9][i]
   const span=[1.93,2.13,2.11,1.94][i]
   const points:XYZ[]=[[59-i*.54,y,-6]]
   for(const u of [.25,.5,.75,1]){
    const a=.205+span*u
    const height=y+u*[4.6,2.3,.82,2.1][i]+2.1*sin(PI*u)
    const r=29+height/7+d*(u===.25?1.26:u===.5?1.08:u===.75?1:.783)
    points.push([r*cos(a),height,-r*sin(a)])
   }
   digit(i,points,[10.1,10.41,9.68,8.42][i],d)
  }
  digit(4,[[81,58,25],[67,63,39],[46,68,49],[23,72,51],[2,74,48]],13.8,13.65)
 }
 const geometry=new T.BufferGeometry()
 geometry.setIndex(tri)
 geometry.setAttribute('position',new T.Float32BufferAttribute(position,3))
 geometry.computeVertexNormals()
 if(initial){
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geometry.setAttribute('surfaceCode',new T.Float32BufferAttribute(details,3))
 }
 return geometry
}

export function rightHand(parent:T.Object3D,high:boolean,posture:Posture){
 const press=posture==='press'
 const bake=(open:number,load:number,base=false)=>sculpt({press,fine:high,open,load},base)
 const geometry=bake(0,0,true)
 const mesh=new T.Mesh(geometry,complexion())
 mesh.name=press?'Right hand · index press':'Right hand · cup grasp'
 mesh.frustumCulled=false
 parent.add(mesh)
 // Interpolate pre-bent poses on the CPU only while the grip changes. No
 // per-frame surface reconstruction, skinned textures or extra draw calls.
 const positions=geometry.getAttribute('position') as T.BufferAttribute
 const normals=geometry.getAttribute('normal') as T.BufferAttribute
 positions.setUsage(T.DynamicDrawUsage);normals.setUsage(T.DynamicDrawUsage)
 const poses=[bake(1,0),bake(.5,0),geometry,bake(0,1)].map(g=>{
  if(g===geometry)return [positions.array.slice(),normals.array.slice()]
  const frame=[g.attributes.position.array,g.attributes.normal.array]
  g.dispose();return frame
 })
 let previous=-1
 return (close:number,pressure:number)=>{
  const phase=clamp(close,0,1)*2+clamp(pressure,0,1)*clamp(close,0,1)
  if(abs(phase-previous)<.00015)return
  previous=phase
  const j=min(2,Math.floor(phase)),t=phase-j,a=poses[j],b=poses[j+1]
  const p=positions.array,n=normals.array
  for(let i=0;i<p.length;i++){
   p[i]=lerp(a[0][i],b[0][i],t)
   n[i]=lerp(a[1][i],b[1][i],t)
  }
  positions.needsUpdate=normals.needsUpdate=true
 }
}
