import * as T from 'three'
import {wyrm} from './mars-wyrm.ts'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// A pair of moving, self-lit reliefs. Each articulated piece shares one vertex-colour draw.
export function vision(root:T.Group,high:boolean){
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),pi=Math.PI,tau=2*pi
 function joint(base:T.Group,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);base.add(g);return g
 }
 const dragon=joint(root),lady=joint(root)
 dragon.name='Seven mouths';lady.name='The witness'
 const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const normal=V(),key=V(-.46,.75,.49).normalize(),half=V(-.4,.51,.73).normalize()
 const ball=new T.SphereGeometry(1,high?14:9,high?10:6)
 function panel(parent:T.Group){
  const parts:T.BufferGeometry[]=[]
  function add(g:T.BufferGeometry,c:number,lit=true){
   const n=g.getAttribute('normal'),rgb=new T.Color(c),colors=new Float32Array(3*n.count)
   g.deleteAttribute('uv')
   if(!g.index)g.setIndex(Array.from({length:n.count},(_,i)=>i))
   for(let i=0;i<n.count;i++){
    normal.fromBufferAttribute(n,i)
    const rim=(1-Math.abs(normal.z))**3
    const l=lit ? .36+.85*Math.max(0,normal.dot(key))+.4*rim:1
    const s=lit ? .52*Math.max(0,normal.dot(half))**36+.08*rim:0
    colors[i*3]=rgb.r*l+s;colors[i*3+1]=rgb.g*l+s*.72;colors[i*3+2]=rgb.b*l+s*.55
   }
   g.setAttribute('color',new T.BufferAttribute(colors,3));parts.push(g)
  }
  function bead(c:number,x:number,y:number,z:number,a:number,b:number,d:number,tilt=0,lit=true){
   add(ball.clone().scale(a,b,d).rotateZ(tilt).translate(x,y,z),c,lit)
  }
  // Parallel transport keeps a varying-radius tube smooth through curves in the spine.
  function cord(c:number,path:number[][],r:number,end=r,lit=true){
   const curve=new T.CatmullRomCurve3(path.map(([x,y,z])=>V(x,y,z)))
   const steps=(path.length-1)*(high?5:3),sides=high?8:6
   const geom=new T.TubeGeometry(curve,steps,1,sides,false),v=geom.getAttribute('position'),p=V()
   for(let j=0;j<=steps;j++){
    const u=j/steps,m=curve.getPointAt(u),radius=r+(end-r)*u
    for(let i=0;i<=sides;i++){
     const k=j*(sides+1)+i
     p.fromBufferAttribute(v,k).sub(m).multiplyScalar(radius).add(m)
     v.setXYZ(k,p.x,p.y,p.z)
    }
   }
   geom.computeVertexNormals();add(geom,c,lit)
  }
  function fan(c:number,edge:number[][],lit=true){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(edge.flat(),3))
   for(let j=1,idx:number[]=[];j<edge.length-1;j++){
    idx.push(0,j,j+1);if(j===edge.length-2)g.setIndex(idx)
   }
   g.computeVertexNormals();add(g,c,lit)
  }
  function finish(){
   if(!parts.length)return
   const all=mergeGeometries(parts);parts.forEach(p=>p.dispose())
   parent.add(new T.Mesh(all,material))
  }
  return {bead,cord,fan,add,finish}
 }
 const gold=0xffb345
 const moveDragon=wyrm(dragon,high)
 const pearl=0xfff9d8,cerulean=0x9cc8f4,skin=0xffdda3
 const ground=panel(lady),woman=joint(lady),dress=panel(woman)
 const moon=new T.Shape()
 moon.moveTo(-1.43,1.08);moon.bezierCurveTo(-.89,-.29,.89,-.29,1.43,1.08)
 moon.bezierCurveTo(.59,.43,-.59,.43,-1.43,1.08)
 ground.add(new T.ExtrudeGeometry(moon,{depth:.15,bevelSize:.034,bevelThickness:.05,bevelSegments:2}).translate(0,0,.2),pearl)
 ground.finish()
 // Pleated fabric with a widening hem and a tucked waist.
 const rings=[[.57,1.24],[.78,1.08],[2.5,.57],[3.16,.41],[3.58,.33],[4.12,.51],[4.44,.55],[4.59,.2]]
 const verts:number[]=[],indices:number[]=[],count=high?96:54
 for(let j=0;j<rings.length;j++){
  const [y,r]=rings[j]
  for(let i=0;i<count;i++){
   const a=tau*i/count,b=r*(1+.075*Math.cos(a*13+y*.78))
   verts.push(b*Math.sin(a)-.17*(1-j/7),y+b*.028*Math.sin(a*7),.76*b*Math.cos(a))
   const u=j*count+i,v=j*count+(i+1)%count
   if(j)indices.push(u-count,v-count,u,v-count,v,u)
  }
 }
 const fabric=new T.BufferGeometry()
 fabric.setAttribute('position',new T.Float32BufferAttribute(verts,3));fabric.setIndex(indices);fabric.computeVertexNormals()
 dress.add(fabric,pearl)
 dress.bead(skin,0,4.61,.03,.164,.34,.15)
 dress.bead(0xe09339,0,5.08,-.14,.466,.625,.371)
 dress.bead(skin,0,5.04,.121,.34,.479,.33)
 for(const s of [-1,1]){
  dress.bead(0x714027,s*.137,5.063,.414,.075,.016,.019,s*.12)
  dress.bead(0x824227,s*.139,5.151,.41,.091,.012,.017,s*.14)
  dress.cord(cerulean,[[0,5.59,-.02],[s*.377,5.45,.042],[s*.406,4.89,.02],[s*.61,4.41,-.14],[s*.87,3.54,-.27],[s*1.35,1.01,-.19]],.16,.287)
  dress.cord(gold,[[0,5.62,.276],[s*.331,5.48,.235],[s*.361,4.82,.22],[s*.527,4.38,.326],[s*.52,3.4,.28],[s*1.06,.7,.39]],.03,.047)
  dress.cord(gold,[[s*.34,4.49,.222],[s*.24,4.19,.359],[0,4.01,.429]],.022)
 }
 dress.bead(0xbc6253,0,4.858,.427,.08,.019,.016)
 dress.bead(skin,0,4.999,.434,.038,.071,.047)
 dress.bead(gold,0,3.46,0,.38,.085,.309)
 dress.add(new T.OctahedronGeometry(.117).scale(.7,1.27,.65).translate(0,3.99,.436),gold)
 dress.cord(pearl,[[-.38,4.27,0],[-.757,3.92,.1],[-.83,3.52,.38],[-.36,3.73,.54]],.272,.17)
 dress.bead(skin,-.212,3.82,.555,.244,.092,.063,.48)
 dress.finish()
 const hand=joint(woman,.407,4.277,.004),arm=panel(hand)
 arm.cord(pearl,[[0,0,0],[.44,-.149,.16],[.881,-.155,.24],[1.49,.049,.33]],.223,.13)
 arm.cord(gold,[[1.392,.014,.317],[1.467,.041,.33]],.152,.14)
 arm.bead(skin,1.628,.097,.347,.217,.085,.092,.272)
 arm.cord(skin,[[1.69,.13,.35],[1.93,.19,.348],[2.2,.195,.34]],.048,.024)
 for(let j=0;j<3;j++)arm.cord(skin,[[1.68,.084,.334+j*.047],[1.854,.063-j*.033,.346+j*.046],[1.822,.006-j*.038,.355+j*.046]],.034,.024)
 arm.finish()
 const halo=joint(woman,0,5.22,-.65),sun=panel(halo)
 sun.add(new T.TorusGeometry(1.235,.01,6,56),gold,false)
 for(let j=0;j<12;j++){
  const a=j*tau/12,x=1.415*Math.sin(a),y=1.415*Math.cos(a)
  const star=new T.Shape()
  for(let i=0;i<10;i++){
   const r=i%2?.077:.189,b=tau*i/10
   if(i)star.lineTo(r*Math.sin(b),r*Math.cos(b))
   else star.moveTo(0,r)
  }
  star.closePath()
  sun.add(new T.ExtrudeGeometry(star,{depth:.025,bevelEnabled:false}).translate(x,y,0),0xffec94,false)
 }
 for(let i=0;i<72;i++){
  const a=i*tau/72,r=1.15-(i%3)*.07
  sun.fan(0xf4a343,[[r*Math.sin(a),r*Math.cos(a),0],[.53*Math.sin(a-.028),.53*Math.cos(a-.028),0],[.53*Math.sin(a+.028),.53*Math.cos(a+.028),0]],false)
 }
 sun.finish();ball.dispose()
 function animate(time:number,threat:number){
  const heat=T.MathUtils.clamp(threat,0,1),t=time,breathe=Math.sin(t*1.58)
  moveDragon(t,heat,breathe)
  woman.position.y=.018*breathe
  hand.rotation.z=.033*Math.sin(t*1.226)-.025
  halo.rotation.z=.033*Math.sin(t*.63)
 }
 animate(0,0)
 return {dragon,lady,animate}
}
