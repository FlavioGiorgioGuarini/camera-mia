import * as T from 'three'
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
 const red=0xc3202d,coal=0x29051a,crimson=0x740b22,scale=0xf03d2e,gold=0xffb345,ice=0xffecd4
 const heart=joint(dragon,0,2.52,0),chest=panel(heart)
 chest.bead(crimson,0,.2,0,1.58,1.76,1.05)
 for(let j=0;j<8;j++){
  const w=.74+.48*Math.sin((j+.15)*.37)
  chest.bead(j%2?red:scale,0,-1.02+j*.31,.69,w,.29,.49)
 }
 for(const s of [-1,1]){
  chest.bead(red,s*1.28,-.38,.22,.71,.99,.67,-s*.57)
  chest.cord(crimson,[[s*1.25,-.6,.38],[s*1.85,-.83,.77],[s*1.57,-1.39,1.1]],.41,.2)
  for(let i=-1;i<=1;i++)chest.cord(ice,[[s*1.57,-1.37,1.1],[s*(1.55+i*.21),-1.42,1.4],[s*(1.51+i*.25),-1.76,1.66]],.108,.008)
  for(let i=0;i<5;i++){
   const y=-.69+.38*i
   chest.cord(crimson,[[s*.21,y,1.19],[s*.88,y+.2,1.08],[s*1.45,y+.42,.48]],.07,.15)
  }
 }
 chest.finish()
 const tail=joint(dragon,0,1.78,-.38),lash=panel(tail)
 lash.cord(crimson,[[0,0,0],[-1.85,-1.02,.08],[-3.4,-1.33,.68],[-4.67,-.69,.2],[-4.84,.25,-.1],[-4.12,.92,.17],[-3.44,.62,.06]],.53,.03)
 lash.cord(scale,[[0,.24,.31],[-1.88,-.75,.34],[-3.4,-1.16,.85],[-4.58,-.59,.37],[-4.74,.25,.04],[-4.12,.92,.2]],.075,.008)
 lash.fan(scale,[[-3.9,.63,.1],[-3.14,.28,.09],[-3.42,.97,0],[-3.59,.78,0]])
 lash.finish()
 const wings=[-1,1].map(s=>{
  const wing=joint(heart,s*.7,.9,-.85),b=panel(wing)
  const wrist=[s*4.25,4.82,-.6]
  b.cord(crimson,[[0,0,0],[s*2.52,1.9,-1.12],wrist],.34,.14)
  const fingers=[[.6,-.85],[2.65,-1.3],[4.32,-1.02],[5.41,.39],[5.92,2.45]]
  for(let i=0;i<fingers.length;i++){
   const [x,y]=fingers[i],tip=[s*x,y,.1]
   if(i){
    const [a,b0]=fingers[i-1]
    b.fan(i%2?0x9e1225:0x681123,[wrist,[s*a,b0,.1],[s*(x+a)*.5,(y+b0)*.5+.62,-.54],tip],false)
   }
   b.cord(red,[wrist,[s*(x*.5+2.18),y*.5+2.7,-.26],tip],.133,.008)
  }
  b.finish();return wing
 })
 const heads=Array.from({length:7},(_,i)=>{
  const k=i-3,d=Math.abs(k),s=Math.sign(k),x=k*1.57,y=[5.62,4.78,3.8,2.59][d],z=1.6-.42*d
  const neck=joint(heart,k*.26,.08,0),stem=panel(neck)
  const bend=[[0,0,0],[x*.45,y*.38,-.22],[x*.98,y*.77,z*.44],[x,y,z]]
  stem.cord(crimson,bend,.45,.245)
  stem.cord(scale,bend.map(([a,b,c],j)=>[a,b,c+.36-.045*j]),.17,.105)
  for(let j=0;j<6;j++){
   const t=(j+1)/7
   const [a,b,c]=new T.CatmullRomCurve3(bend.map(([u,v,w])=>V(u,v,w))).getPoint(t).toArray()
   stem.bead(red,a,b,c,.446-.14*t,.15,.46-.14*t,-s*.3)
  }
  stem.finish()
  const skull=joint(neck,x,y,z),h=panel(skull)
  h.bead(red,0,0,0,.645,.59,.65)
  h.bead(crimson,0,-.24,.52,.52,.26,.54)
  h.bead(coal,0,-.37,.78,.445,.24,.12)
  h.bead(scale,0,-.12,.85,.48,.16,.3)
  for(const a of [-1,1]){
   h.fan(crimson,[[.4*a,.34,.02],[.95*a,.2,0],[.57*a,.04,.06],[.77*a,-.25,0],[.39*a,-.3,0]])
   h.bead(coal,a*.295,.105,.548,.224,.128,.088,a*.35)
   h.bead(0xffda49,a*.294,.12,.646,.154,.064,.05,a*.35,false)
   h.bead(coal,a*.294,.12,.692,.017,.068,.017)
   h.bead(scale,a*.307,.229,.59,.284,.088,.085,a*.36)
   h.bead(coal,a*.25,-.08,1.119,.09,.04,.025,a*.2)
   for(let j=0;j<3;j++)h.cord(ice,[[a*(.36-.126*j),-.21,1.01],[a*(.33-.124*j),-.49+.085*j,.98]],.063,.004)
  }
  // Three double-horned heads plus four single-horned heads.
  for(const a of d<2?[-1,1]:[s])h.cord(0xffb787,[[a*.29,.37,0],[a*.51,.75,-.22],[a*.58,1.07,-.38],[a*.47,1.38,-.34]],.165,.007)
  h.add(new T.TorusGeometry(.56,.069,7,24).rotateX(pi/2).translate(0,.38,0),gold)
  for(const a of [-1,0,1]){
   h.add(new T.OctahedronGeometry(.15).scale(.9,a?1.1:1.55,.65).translate(a*.34,.45,a ? .44 : .566),gold)
  }
  h.bead(0xff301e,0,.46,.668,.067,.1,.047,0,false);h.finish()
  const jaw=joint(skull,0,-.3,.24),j=panel(jaw)
  j.bead(red,0,-.237,.39,.42,.118,.41)
  j.bead(0xff4a21,0,-.17,.46,.34,.048,.3,0,false)
  for(const a of [-1,1])j.cord(ice,[[a*.3,-.245,.64],[a*.277,-.082,.63]],.055,.002)
  j.finish();return {neck,skull,jaw,k}
 })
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
  heart.scale.y=1+.016*breathe
  tail.rotation.z=.022*Math.sin(t*1.5);tail.rotation.y=.176*Math.sin(t*.86)
  wings.forEach((v,i)=>{v.rotation.y=(i?1:-1)*(.13+.21*Math.sin(t*1.42)+.08*heat)})
  heads.forEach(({neck,skull,jaw,k})=>{
   const f=t*1.44+k*1.8
   neck.rotation.z=-k*.024+(.028+.027*heat)*Math.sin(f)
   neck.rotation.x=.075*Math.cos(f*.78)+heat*.093
   skull.rotation.y=-k*.096+.16*Math.sin(f*.94)
   skull.rotation.z=-neck.rotation.z+.098*Math.cos(f)
   skull.rotation.x=-.022+.067*Math.sin(f)
   jaw.rotation.x=.094+(.199+.36*heat)*(.5+.5*Math.sin(f*1.74))**2
  })
  woman.position.y=.018*breathe
  hand.rotation.z=.033*Math.sin(t*1.226)-.025
  halo.rotation.z=.033*Math.sin(t*.63)
 }
 animate(0,0)
 return {dragon,lady,animate}
}
