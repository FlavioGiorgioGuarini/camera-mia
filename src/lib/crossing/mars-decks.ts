import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {consoleReach} from './night-reach'
import {ease,group,mesh,neon,pigment,tau,V} from './orbit'

// Keep the wrist solve in the moving panel's frame. The long fingers of the
// visitor extend along local -Y, with the palms facing the body's midline.
function touch(limb:Parameters<typeof consoleReach>[0],deck:T.Group){
 const {hand,s}=limb,reach=consoleReach(limb,deck)
 const basis=new T.Matrix4(),rotation=new T.Quaternion(),x=V(),y=V(),z=V()
 return (cue:number,weight:number)=>{
  if(weight<=0)return
  reach(-s*(.55-.095*cue),.333,-.38+.125*cue,weight)
  hand.parent!.updateWorldMatrix(true,false)
  basis.copy(hand.parent!.matrixWorld).invert().multiply(deck.matrixWorld)
  y.set(-s*.76,.052,-.65).transformDirection(basis)
  x.set(0,s,0).transformDirection(basis)
  z.crossVectors(x,y).normalize();x.crossVectors(y,z)
  rotation.setFromRotationMatrix(basis.makeBasis(x,y,z))
  hand.quaternion.slerp(rotation,weight)
 }
}

// Static metalwork and luminous inlays are each merged into one draw per
// player. The moving playhead and the signal trace share one instance buffer.
export function player(rack:T.Group,limb:Parameters<typeof consoleReach>[0],high:boolean){
 const {s}=limb,deck=group(rack,s*1.22,0,0),grip=touch(limb,deck)
 const shell:T.BufferGeometry[]=[],lit:T.BufferGeometry[]=[]
 const carbon=0x141b23,black=0x05090e,steel=0x8e9ba7,bronze=0xc48b53
 const mint=0x63ffe4,amber=0xffac54,pink=0xff627e,ice=0xd4faff
 const accent=s<0?mint:pink
 const segments=high?56:36
 function part(g:T.BufferGeometry,c:number,x:number,y:number,z:number,glow=false){
  const rgb=new T.Color(c),colors=new Float32Array(g.attributes.position.count*3)
  for(let i=0;i<colors.length;i+=3)rgb.toArray(colors,i)
  g.setAttribute('color',new T.BufferAttribute(colors,3));g.translate(x,y,z)
  ;(glow?lit:shell).push(g)
 }
 function box(c:number,x:number,y:number,z:number,w:number,h:number,d:number,glow=false){
  part(new T.BoxGeometry(w,h,d),c,x,y,z,glow)
 }
 function disk(c:number,x:number,y:number,z:number,r:number,h:number){
  part(new T.CylinderGeometry(r*.96,r,h,18),c,x,y,z)
 }
 function ring(c:number,x:number,y:number,z:number,r:number,width:number,glow=false){
  const g=new T.RingGeometry(r-width,r,r>.2?segments:20).rotateX(-Math.PI/2)
  part(g,c,x,y,z,glow)
 }
 box(black,0,-.055,0,1.58,.18,1.59)
 box(steel,0,.043,0,1.608,.024,1.61)
 box(carbon,0,.098,0,1.62,.092,1.63)
 // Machined jog wheel, rubber surround, inset centre, radial index marks.
 const cx=-s*.12,cz=-.11
 function turn(c:number,profile:number[][]){
  part(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),segments),c,cx,0,cz)
 }
 turn(black,[[.558,.144],[.545,.177],[.49,.177]])
 turn(steel,[[.495,.177],[.511,.212],[.483,.251],[.442,.251]])
 turn(carbon,[[.446,.251],[.42,.264],[0,.264]])
 ring(accent,cx,.178,cz,.538,.013,true)
 ring(bronze,cx,.265,cz,.411,.009)
 ring(accent,cx,.265,cz,.181,.015,true)
 for(let i=0;i<36;i++){
  const a=i*tau/36
  part(new T.BoxGeometry(.032,.009,.017).rotateY(-a),i%3?black:ice,
   cx+.464*Math.cos(a),.253,cz+.464*Math.sin(a),i%3===0)
 }
 // Outboard pitch slider, transport surrounds, play / pause glyph.
 const lane=.66*s
 box(black,lane,.149,-.361,.038,.014,.683)
 for(let i=0;i<11;i++)box(steel,lane-.067*s,.15,-.68+.064*i,i%5?.038:.065,.01,.01)
 box(steel,lane,.18,-.348+.06*s,.18,.062,.083)
 box(black,lane,.213,-.348+.06*s,.157,.005,.017)
 for(let i=0;i<2;i++){
  const z=.102+.213*i
  disk(black,lane,.16,z,.1,.032)
  disk(carbon,lane,.184,z,.071,.02)
  ring(i?mint:amber,lane,.193,z,.091,.014,true)
 }
 part(new T.CircleGeometry(.033,3).rotateX(-Math.PI/2),mint,lane-.022,.196,.315,true)
 for(const dir of [-1,1])box(mint,lane+.033+dir*.012,.196,.315,.012,.005,.052,true)
 box(amber,lane,.196,.102,.069,.005,.018,true)
 for(let i=0;i<4;i++){
  const x=s*(.476+.034*(i%2)),z=-.28+i*.16
  box(black,x,.158,z,.116,.031,.13)
  box([mint,amber,pink,ice][i],x,.18,z,.093,.017,.092,true)
 }
 // Front monitor and seven-segment tempo readout match the chapter's 170 BPM.
 box(black,0,.164,.614,1.511,.071,.326)
 box(0x10212e,0,.201,.614,1.45,.006,.28)
 const bars=[[0,-.084,.074,.013],[.036,-.042,.013,.072],[.036,.042,.013,.072],
  [0,.084,.074,.013],[-.036,.042,.013,.072],[-.036,-.042,.013,.072]]
 for(const [i,digit] of ['12','012','012345'].entries()){
  for(const segment of digit){
   const [x,z,w,d]=bars[Number(segment)]
   box(ice,.427+i*.113+x,.208,.609+z,w,.006,d,true)
  }
 }
 box(ice,-.265,.218,.61,.013,.009,.252,true)
 box(accent,-.169,.21,.728,1.031,.006,.01,true)
 // A loom runs below each folding player into the mixer.
 for(let i=0;i<(high?5:3);i++){
  const path=new T.CatmullRomCurve3([
   V(-s*.98,-.027,.1+.03*i),V(-s*.84,-.22,.13+.04*i),
   V(-s*.56,-.27,.23+.038*i),V(-s*.42,-.128,.33+.03*i)])
  part(new T.TubeGeometry(path,high?13:8,.013,high?6:4,false),i%2?carbon:bronze,0,0,0)
 }
 const metal=pigment(0xffffff,.42,.37),emission=neon(0xffffff)
 metal.vertexColors=emission.vertexColors=true
 mesh(deck,mergeGeometries(shell),metal)
 mesh(deck,mergeGeometries(lit),emission)
 for(const g of [...shell,...lit])g.dispose()
 const count=high?54:36
 const trace=new T.InstancedMesh(new T.BoxGeometry(),neon(0xffffff),count+1)
 trace.instanceMatrix.setUsage(T.DynamicDrawUsage);deck.add(trace)
 const cursor=new T.Object3D()
 for(let j=0;j<=count;j++)trace.setColorAt(j,new T.Color(j===count?ice:j<count*.39?accent:j%9?0x479bac:amber))
 const width=1.026/count
 function play(t:number,k:number,beat:number){
  deck.rotation.z=s*(1-k)*1.51
  const cue=.5+.5*Math.sin(t*1.73+s*.78)
  const spin=s*(t*3-.74*ease(cue,.63,.94))
  cursor.position.set(cx+.334*Math.cos(spin),.268,cz-.334*Math.sin(spin))
  cursor.rotation.y=spin;cursor.scale.set(.125,.006,.029)
  cursor.updateMatrix();trace.setMatrixAt(count,cursor.matrix)
  cursor.rotation.y=0
  for(let i=0;i<count;i++){
   const p=i*width*34+t*8+s*1.8
   const h=.025+(.125+.104*beat)*Math.abs(Math.sin(p)*Math.cos(.36*p))+.032*Math.sin(2.6*p)**2
   cursor.position.set(-.682+(i+.5)*width,.211,.61)
   cursor.scale.set(.74*width,.009,h)
   cursor.updateMatrix();trace.setMatrixAt(i,cursor.matrix)
  }
  trace.instanceMatrix.needsUpdate=true
  grip(cue,ease(k,.89,1))
 }
 return play
}
