import * as T from 'three'

const {sin,cos,PI}=Math
const smooth=T.MathUtils.smoothstep

// Parametric mantle surfaces. The ridge pattern is baked into the vertex
// colour so the room and the gallery never fetch another texture atlas.
function membrane(cols:number,rows:number,sample:(u:number,v:number,p:T.Vector3)=>number){
 const pos=[],rgb=[],idx=[],p=new T.Vector3()
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const l=sample(i/cols,j/rows,p)
  pos.push(p.x,p.y,p.z)
  rgb.push(.09+.46*l,.18+.57*l,.28+.66*l)
  const k=j*(cols+1)+i
  if(j&&i)idx.push(k-cols-2,k-1,k,k-cols-2,k,k-cols-1)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}

// Take the initial frame of the supplied skeleton as the basis.
export function metamorphosis(parent:T.Object3D,reduced:boolean,light:boolean,signal:AbortSignal){
 const mounts:T.Group[]=[],parts:T.BufferGeometry[]=[]
 const pin=(name:string)=>{
  const bone=parent.getObjectByName(name)
  if(!bone)throw Error('Missing Reaper joint '+name)
  const socket=new T.Group()
  socket.quaternion.copy(bone.getWorldQuaternion(new T.Quaternion()).invert().multiply(parent.getWorldQuaternion(new T.Quaternion())))
  socket.scale.copy(parent.getWorldScale(new T.Vector3())).divide(bone.getWorldScale(new T.Vector3()))
  bone.add(socket);mounts.push(socket)
  return socket
 }
 const shell=pin('neck'),sails=[pin('shoulder_left'),pin('shoulder_right')]
 const jaws=['LT_mandable','RT_mandable','LB_mandable','LB_mandable6'].map(pin)
 const nacre=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,metalness:.36,roughness:.31})
 const vein=new T.MeshStandardMaterial({metalness:.12,roughness:.28,emissive:0x51e9ff})
 const tissue=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,metalness:.17,roughness:.5})
 const tooth=new T.MeshStandardMaterial({color:0xb8cdbc,roughness:.29,metalness:.22})
 const faces=light?6:10
 const whorl=membrane(light?54:100,faces,(u,v,p)=>{
  const a=PI*(.38+3.45*u),b=2*PI*v
  const flute=.5+.5*cos(42*PI*u),w=(.11+.54*u*u)*(.9+.13*flute),r=.18+u*u*1.52+w*cos(b)
  p.set(r*cos(a),r*sin(a),w*sin(b))
  return (.16+.84*flute)*(.58+.42*sin(b))
 })
 const seam=new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:45},(_,i)=>{
  const u=i/44,a=PI*(.38+3.45*u),r=.18+u*u*1.52
  return new T.Vector3(r*cos(a),r*sin(a),.11+.54*u*u)
 })),light?48:96,.032,5)
 parts.push(whorl,seam)
 const valves=[1,-1].map(side=>{
  const pivot=new T.Group()
  pivot.position.set(side*.44,.2,.04)
  const coil=new T.Mesh(whorl,nacre),line=new T.Mesh(seam,vein)
  pivot.add(coil,line);coil.position.set(1.1,.69,-.47);line.position.copy(coil.position)
  pivot.scale.x=side;shell.add(pivot)
  return pivot
 })
 const fins:T.Mesh[]=[],lashes:T.Group[][]=[]
 function unfold(){
  // Scalloped pectoral fans with a travelling wave across the trailing edge.
  const g=membrane(light?16:30,light?10:21,(u,v,p)=>{
   const rib=Math.pow(.5+.5*cos(16*PI*v),4),edge=1-.12*Math.pow(sin(8*PI*v),2)
   const span=u*(2.15+2.25*sin(v*PI))*edge
   p.set(span,(v-.5)*(.5+6*u)-.8*u,-u*(1.1+3.1*(1-v))+.22*rib*u)
   return .18+.65*rib+.16*u
  })
  const base=g.attributes.position
  g.morphAttributes.position=[-1,1].map(sign=>{
   const target=base.clone()
   for(let i=0;i<base.count;i++){
    const x=base.getX(i)
    target.setZ(i,base.getZ(i)+sign*x*.32*sin(1.6*x+base.getY(i)))
   }
   return target
  })
  parts.push(g)
  for(const socket of sails){
   const fin=new T.Mesh(g,tissue);socket.add(fin);fins.push(fin)
  }
 }
 function unfurl(){
  // Each sensory whip curls independently around a moving mandibular hinge.
  const segment=new T.CylinderGeometry(.113,.145,.83,faces)
  const lure=new T.SphereGeometry(.21,faces+2,faces)
  const hook=new T.TubeGeometry(new T.CatmullRomCurve3([
   new T.Vector3(),new T.Vector3(0,.35,.07),new T.Vector3(0,.55,.44),new T.Vector3(0,.44,.69)
  ]),9,.065,faces)
  parts.push(segment,lure,hook)
  for(const base of jaws){
   const chain:T.Group[]=[]
   for(let j=0;j<6;j++){
    const pivot=new T.Group(),rod=new T.Mesh(segment,tooth)
    rod.position.y=.39;pivot.add(rod)
    if(j){chain[j-1].add(pivot);pivot.position.y=.77;pivot.scale.setScalar(.955)}
    else base.add(pivot)
    if(j===5){
     const pearl=new T.Mesh(lure,vein),claw=new T.Mesh(hook,tooth)
     pearl.position.y=claw.position.y=.74;pivot.add(pearl,claw)
    }
    chain.push(pivot)
   }
   lashes.push(chain)
  }
 }
 const rates=[92,131,154],hues=[0x21cddb,0xd975ff,0xb6ff81]
 let retired=false
 function dispose(){
  if(retired)return
  retired=true;signal.removeEventListener('abort',dispose)
  for(const socket of mounts)socket.removeFromParent()
  for(const g of parts)g.dispose()
  for(const m of [vein,nacre,tissue,tooth])m.dispose()
 }
 signal.addEventListener('abort',dispose,{once:true})
 for(const socket of mounts)socket.visible=false
 function pose(stage:number,t:number,u:number,strike:number,musicBeat?:number){
  if(retired)return
  if(stage>=1&&!fins.length)unfold()
  if(stage===2&&!lashes.length)unfurl()
  const wave=reduced?0:t,beat=reduced?.5:.5+.5*cos(PI*2*(musicBeat??wave*rates[stage]/60))
  const reveal=smooth(u,.06,.86)
  const fold=stage?1:reveal
  shell.visible=fold>0
  vein.emissive.setHex(hues[stage])
  vein.emissiveIntensity=1.1+.75*beat+strike
  tissue.emissive.setHex(stage===1?0x320e54:0x12393c)
  for(let i=0;i<2;i++){
   const sign=i?-1:1,leaf=valves[i]
   leaf.scale.set(sign*fold,fold,fold)
   leaf.rotation.set(.16*strike,sign*(.82-.58*strike+.085*sin(wave*2.35)),sign*(.32-.46*strike))
   const growth=stage===1?reveal:stage>1?1:0
   sails[i].visible=growth>0
   if(!growth)continue
   const wing=fins[i],sweep=sin(wave*2.35+i*.41)
   wing.scale.set(sign*growth,growth,growth)
   wing.rotation.set(.16*sweep,sign*(.085+.75*strike),sign*(.26*sweep+.07))
   const morph=wing.morphTargetInfluences!
   morph[0]=Math.max(0,-sweep);morph[1]=Math.max(0,sweep)
  }
  for(let i=0;i<4;i++){
   const growth=stage===2?smooth(u,.04+i*.055,.72+i*.06):0
   jaws[i].visible=growth>0
   if(!growth)continue
   const sign=i%2?-1:1
   for(let j=0;j<6;j++){
    const joint=lashes[i][j]
    if(!j){
     joint.scale.setScalar(growth)
     joint.rotation.set(-.42+.69*strike,0,-sign*(i<2?.53:2.61),'ZXY')
    }else{
     joint.rotation.x=.095+.21*strike+.11*sin(wave*2.6-.73*j+i)
     joint.rotation.z=sign*(.13*sin(wave*1.8+i-.88*j)+.12*strike)
    }
   }
  }
 }
 return {pose,dispose}
}
