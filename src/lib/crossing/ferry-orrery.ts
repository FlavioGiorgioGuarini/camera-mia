import * as T from 'three'

const {sin,cos,PI}=Math

// Three fibres per repeat. Mip filtering integrates them as the boat recedes
// instead of letting the thin tubes disappear between pixels, one by one.
function threadMap(){
 const size=64,ink=new Uint8Array(size*4)
 for(let i=0;i<size;i++){
  const u=(i+.5)/size,p=u*3,axis=Math.floor(p)
  const d=Math.abs(p-axis-.5)
  const core=1-T.MathUtils.smoothstep(d,.072,.178)
  const glow=1-T.MathUtils.smoothstep(d,.18,.47)
  ink.set([axis===1?242:147,axis===1?198:230,axis===1?146:236,Math.round(207*core+48*glow)],4*i)
 }
 const map=new T.DataTexture(ink,size,1)
 map.wrapS=T.RepeatWrapping
 map.repeat.x=28
 map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter
 map.magFilter=T.LinearFilter
 map.needsUpdate=true
 return map
}

// The 84 luminous threads follow one continuous drape. Two relative shapes
// carry a travelling ripple down the hem, with no displacement at the yoke.
function mantle(high:boolean){
 const n=high?48:32,rows=high?16:10
 const geometry=new T.PlaneGeometry(1,1,n,rows)
 geometry.deleteAttribute('normal')
 const pos=geometry.getAttribute('position')
 const tint=new T.BufferAttribute(new Float32Array(pos.count*3),3)
 const sway=[0,1].map(()=>new T.BufferAttribute(new Float32Array(pos.count*3),3))
 for(let i=0;i<pos.count;i++){
  const column=i%(n+1),u=column===n?0:column/n,v=Math.floor(i/(n+1))/rows,a=u*2*PI
  const flute=sin(7*a+4*v)
  const r=.104+.312*v+.012*v*flute
  pos.setXYZ(i,r*cos(a+1.2*v),-.34-.768*v+.024*sin(7*a+8*v),r*.24*sin(a+.64*v))
  const hem=1-T.MathUtils.smoothstep(v,.81,1)
  const l=(.88+.12*flute)*hem
  tint.setXYZ(i,l*(.76+.18*v),l,l)
  for(let j=0;j<2;j++){
   const k=3*a+5*v+j*PI/2
   sway[j].setXYZ(i,.018*v*v*sin(k),.013*v*v*cos(k),.025*v*v*sin(k+.55))
  }
 }
 geometry.setAttribute('color',tint)
 geometry.morphTargetsRelative=true
 geometry.morphAttributes.position=sway
 const mat=new T.MeshBasicMaterial({
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,
  vertexColors:true,map:threadMap(),opacity:.09,
 })
 mat.forceSinglePass=true
 const mesh=new T.Mesh(geometry,mat)
 mesh.name='Ferry · Veil'
 return mesh
}

export function orrery(body:T.Group,head:T.Group,bronze:T.Material,silver:T.Material,high:boolean){
 const veil=mantle(high)
 body.add(veil)
 const glow=new T.MeshBasicMaterial({
  color:0x71edeb,transparent:true,opacity:.6,blending:T.AdditiveBlending,depthWrite:false,
 })
 const collar=glow.clone()
 // The alternating metal and light bands share an axis and never separate.
 const bands=new T.TorusGeometry(1,.09,high?6:5,high?36:24)
 const metal=new T.InstancedMesh(bands,silver,6),lit=new T.InstancedMesh(bands,collar,3)
 const matrix=new T.Matrix4(),scale=new T.Vector3()
 metal.name='Ferry · Collar';lit.name='Ferry · Resonator'
 let fixed=0,bright=0
 for(let i=0;i<9;i++){
  const r=.07+i*.016
  matrix.makeRotationX(PI/2).scale(scale.set(r,r,.144)).setPosition(0,-.214-i*.035,0)
  if(i%3)metal.setMatrixAt(fixed++,matrix)
  else lit.setMatrixAt(bright++,matrix)
 }
 body.add(metal,lit)
 const orbits=Array.from({length:5},(_,i)=>{
  const geometry=new T.TorusGeometry(.248+i*.018,i===4?.008:.003,high?6:5,high?84:60)
  const m=new T.Mesh(geometry,i%2?bronze:glow)
  m.name='Ferry · Orbit '+i
  head.add(m)
  return m
 })
 return (t:number,motion:number,voice:number)=>{
  const flutter=veil.morphTargetInfluences!
  flutter[0]=motion*sin(t*1.52)
  flutter[1]=motion*cos(t*1.52)
  collar.opacity=.56+.18*voice
  veil.material.opacity=.09+.025*voice
  orbits.forEach((m,i)=>{
   // Hold distinct resting inclinations even with movement suppressed.
   m.rotation.x=.89*T.MathUtils.lerp(sin(i*8),sin(t*.3+i*8),motion)
   m.rotation.y=.75*T.MathUtils.lerp(cos(i*2),cos(t*.5+i*2),motion)
   m.rotation.z=t*.24*motion
  })
 }
}
