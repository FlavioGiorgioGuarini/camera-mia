import * as T from 'three'

// Millimetres in cassette coordinates. The two rolls share a fixed amount
// of oxide, travelling at 1 7/8 inches per second once the motor is up.
const {PI,sin,cos,sqrt}=Math
const pitch=.015,speed=47.625,start=[19.3,16.9],maximum=21.55
const low=(start[0]**2-maximum**2)*PI/pitch,high=(maximum**2-start[1]**2)*PI/pitch
const rollerX=44,rollerY=-25.85,guide=4.3,halfWidth=3.81/2

// A winds left to right along the bottom of the visible face. Input
// already includes the ramps, pauses and signed side changes in lift.ts.
export function winding(seconds:number){
 const length=T.MathUtils.clamp(-seconds*speed,low,high)
 const supply=sqrt(start[0]**2-length*pitch/PI)
 const takeup=sqrt(start[1]**2+length*pitch/PI)
 // Integral of ds / r(s), stable even at the first tiny increment.
 return {supply,takeup,left:2*length/(start[0]+supply),right:2*length/(start[1]+takeup)}
}

// One live buffer shared by the inspection clone and the desk. A broad
// sheen marks groups of windings. Fade them at small viewing sizes.
export function magneticTape(lite:boolean){
 const n=lite?32:64,steps=lite?6:10,perRoll=6*n+2*(steps+2)
 const xyz=new T.BufferAttribute(new Float32Array(2*perRoll*3),3).setUsage(T.DynamicDrawUsage)
 const normals=new T.BufferAttribute(new Float32Array(xyz.count*3),3).setUsage(T.DynamicDrawUsage)
 const idx:number[]=[]
 function bridge(a:number,b:number,c:number,d:number){idx.push(a,b,c,c,b,d)}
 for(const offset of [0,perRoll]){
  for(let i=0;i<n;i++)for(let row=0;row<6;row+=2){
   const a=offset+i*6+row,b=offset+(i+1)%n*6+row
   bridge(a,b,a+1,b+1)
  }
  for(let j=0;j<=steps;j++){
   const k=offset+n*6+j*2
   if(offset===0)bridge(k+1,k,k+3,k+2)
   else bridge(k,k+1,k+2,k+3)
  }
 }
 bridge(perRoll-1,perRoll-2,perRoll*2-1,perRoll*2-2)
 const g=new T.BufferGeometry()
 g.setAttribute('position',xyz)
 g.setAttribute('normal',normals)
 g.setIndex(idx)
 g.boundingSphere=new T.Sphere(new T.Vector3(),59)
 const material=new T.MeshStandardMaterial({color:0x553229,roughness:.37,metalness:.21,side:T.DoubleSide})
 material.onBeforeCompile=shader=>{
  const vary='varying vec2 vTape;\n'
  shader.vertexShader=vary+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n vTape=vec2(abs(position.x)-22.5,position.y-2.);')
  shader.fragmentShader=vary+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float winding=length(vTape);
   float thread=1.-smoothstep(.085,.28,fwidth(winding));
   float bands=.47+.24*cos(3.92*winding)+.22*thread*cos(13.2*winding);
   diffuseColor.rgb*=mix(vec3(.45,.32,.28),vec3(.69+.72*bands,.53+.94*bands,.59+.81*bands),1.-step(22.,winding));
  `)
 }
 const film=new T.Mesh(g,material)
 film.name='ETNA · Magnetic tape'
 function windRoll(dir:number,r:number){
  const offset=dir<0?0:perRoll,cx=dir*22.5
  const dx=rollerX-22.5,dy=rollerY-2
  const angle=Math.atan2(dy,dx)+Math.acos((r-guide)/Math.hypot(dx,dy))
  // Start the polygon at the departure point so that even a coarse roll
  // shares the actual edge of the outgoing strip.
  const first=dir<0?PI-angle:angle
  for(let i=0;i<n;i++){
   const a=first+2*PI*i/n,x=cos(a),y=sin(a)
   const k=offset+i*6
   for(let j=0;j<6;j++){
    const radius=j===0||j===5?9:r
    xyz.setXYZ(k+j,cx+x*radius,2+y*radius,j<3?-halfWidth:halfWidth)
    if(j===2||j===3)normals.setXYZ(k+j,x,y,0)
    else normals.setXYZ(k+j,0,0,j<3?-1:1)
   }
  }
  // Common external tangent of the roll and lower guide. A continuous
  // strip wraps each guide down to the pressure pad and the head slot.
  for(let j=-1;j<=steps;j++){
   const t=Math.max(0,j)/steps,a=angle-(PI/2+angle)*t
   const x=dir*cos(a),y=sin(a),radius=j<0?r:guide
   const px=(j<0?cx:rollerX*dir)+radius*x,py=(j<0?2:rollerY)+radius*y
   const k=offset+n*6+(j+1)*2
   xyz.setXYZ(k,px,py,-halfWidth)
   xyz.setXYZ(k+1,px,py,halfWidth)
   normals.setXYZ(k,x,y,0);normals.setXYZ(k+1,x,y,0)
  }
 }
 let last=Infinity
 function update(seconds:number,left:T.Group,right:T.Group){
  if(seconds===last||!Number.isFinite(seconds))return
  last=seconds
  const pose=winding(seconds)
  left.rotation.z=pose.left;right.rotation.z=pose.right
  windRoll(-1,pose.supply);windRoll(1,pose.takeup)
  xyz.needsUpdate=normals.needsUpdate=true
 }
 return {film,update}
}
