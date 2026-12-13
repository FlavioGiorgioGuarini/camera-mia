import * as T from 'three'
import {parts} from './fittings.ts'

// Dimensions in metres. The driver assembly, suspended surround, enclosure
// and pair of flared slots all share the same front datum.
const tau=2*Math.PI
const driverY=-.034
type Section=[number,number][]

function cabinet(){
 const shape=new T.Shape()
 shape.moveTo(-.098,-.1665);shape.lineTo(.098,-.1665)
 shape.lineTo(.098,.141);shape.lineTo(.073,.1665)
 shape.lineTo(-.073,.1665);shape.lineTo(-.098,.141);shape.closePath()
 return shape
}

function mouth(dir:number,scale:number):Section{
 const points:Section=[[.013,-.156],[.016,-.148],[.072,-.126],[.081,-.125],[.086,-.13],[.086,-.153],[.082,-.157],[.019,-.157]]
 return points.map(([x,y])=>[dir*(.05+(x-.05)*scale),-.144+(y+.144)*scale])
}

function waveguide(width:number,height:number,radius:number):Section{
 const path:Section=[]
 for(let k=0;k<4;k++){
  const signX=k===1||k===2?-1:1,signY=k>1?-1:1
  for(let n=0;n<5;n++){
   const angle=(k+n/4)*Math.PI/2
   path.push([signX*(width-radius)+Math.cos(angle)*radius,.098+signY*(height-radius)+Math.sin(angle)*radius])
  }
 }
 return path
}

function throat(path:Section[],depths:number[]){
 const xyz:number[]=[],uv:number[]=[],shade:number[]=[],indices:number[]=[]
 const count=path[0].length
 path.forEach((rim,j)=>rim.forEach(([x,y],i)=>{
  xyz.push(x,y,depths[j]);uv.push(i/count,j/path.length)
  const factor=depths.at(-1)!<.1?[1,.72,.24,.036][j]:[1,.9,.55,.18,.1][j]
  shade.push(factor,factor,factor)
  if(j===0)return
  const p=j*count+i,q=j*count+(i+1)%count
  indices.push(p,q,p-count,q,q-count,p-count)
 }))
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('color',new T.Float32BufferAttribute(shade,3))
 g.setIndex(indices);g.computeVertexNormals()
 return g
}

function lettering(back:boolean){
 const paper=document.createElement('canvas')
 paper.width=1024;paper.height=back?1536:138
 const c=paper.getContext('2d')!
 c.textAlign='center';c.textBaseline='middle'
 if(back){
  c.fillStyle='#17171c';c.fillRect(0,0,1024,1536)
  c.strokeStyle='#878487';c.lineWidth=3
  for(const [x,y,w,h] of [[42,40,940,208],[42,292,940,452],[42,811,940,322],[42,1173,940,318]])c.strokeRect(x,y,w,h)
  c.fillStyle='#ebe3d6';c.font='bold 92px Arial';c.fillText('A7V',216,142)
  c.font='bold 38px Arial';c.fillText('ADAM AUDIO',744,142)
  c.font='bold 26px Arial';c.fillText('ROOM ADAPTATION',512,344)
  for(const [i,s] of ['BASS','DESK','PRESENCE','TREBLE'].entries()){
   c.fillText(s,185+i*218,679)
   for(let j=0;j<4;j++)c.fillRect(172+i*218,411+33*j,26,10)
  }
  c.fillText('LEVEL',220,1076);c.fillText('INPUT',790,1076)
  c.fillText('POWER',249,1436);c.fillText('AC',765,1436)
 }else{
  c.fillStyle='#ddd7c8';c.font='bold 108px Arial';c.fillText('ADAM AUDIO',512,70,1006)
 }
 const map=new T.CanvasTexture(paper)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return new T.MeshBasicMaterial({map,alphaTest:back?0:.46})
}

// A small monochrome roughness field breaks up the reflected desk LEDs.
function grain(){
 const values=new Uint8Array(128*128*4)
 let seed=985
 for(let i=0;i<values.length;i+=4){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const n=seed>>>24
  values[i]=values[i+2]=148+(n>>2);values[i+1]=160+Math.round(.37*n);values[i+3]=255
 }
 const map=new T.DataTexture(values,128,128)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.repeat.set(7,7);map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 map.generateMipmaps=true;map.needsUpdate=true
 return map
}

export function nearfields(pair:T.Group,lite:boolean){
 const {mesh,pivot,panel,disc}=parts(lite)
 const speckle=grain(),mat=(color:number,roughness:number,metalness=0)=>
  new T.MeshStandardMaterial({color,roughness,metalness})
 const shell=mat(0x16161b,.72),baffle=mat(0x191a1e,.78),rim=mat(0x101117,.45,.26)
 const rubber=mat(0x111217,.61),mineral=mat(0x24262a,.84),alloy=mat(0x41434c,.39,.62)
 const foil=mat(0xe4aa51,.32,.54),fold=mat(0x834412,.49,.39),shade=new T.MeshBasicMaterial({color:0x030306})
 const guide=mat(0x101116,.65)
 guide.side=T.DoubleSide;guide.vertexColors=true
 for(const m of [shell,baffle,rubber,mineral]){
  m.roughnessMap=speckle
  if(!lite){m.bumpMap=speckle;m.bumpScale=.00023}
 }
 const front=lettering(false),back=lettering(true)
 const moving:T.Object3D[]=[],cabinets:T.Group[]=[]
 const lamps:T.MeshBasicMaterial[]=[]
 const cones:T.Mesh[]=[],rolls:T.Mesh[]=[]
 for(const dir of [-1,1]){
  const i=cabinets.length
  const root=pivot(pair,.588*(dir-1))
  root.name=dir===1?'monitor-R':'monitor-L';root.rotation.y=-dir*.2
  cabinets.push(root);moving.push(root)
  const spin=(m:T.Material,x:number,y:number,z:number,r:number,d:number)=>{
   const part=disc(root,m,x,y,z,r,d);part.rotation.x=Math.PI/2;return part
  }
  const screw=(x:number,y:number,z:number,side=1)=>{
   spin(alloy,x,y,z,.0025,.0011)
   const cut=spin(shade,x,y,z+side*.00062,.00136,.00028)
   cut.rotation.z=.42
  }
  const body=new T.ExtrudeGeometry(cabinet(),{depth:.222,bevelSegments:2,bevelThickness:.002,bevelSize:.002})
  mesh(root,body,shell,0,0,-.133)
  const profile=cabinet(),hole=new T.Path()
  hole.absarc(0,driverY,.084,0,tau);profile.holes.push(hole)
  function opening(rim:Section){
   const cutout=new T.Path(rim.map(p=>new T.Vector2(...p)))
   cutout.closePath();profile.holes.push(cutout)
  }
  const horn=waveguide(.062,.030,.006)
  opening(horn)
  for(const side of [-1,1]){
   const lip=mouth(side,1)
   opening(lip)
   mesh(root,throat([lip,mouth(side,.94),mouth(side,.82),mouth(side,.78)],[.134,.132,.123,.092]),guide)
   panel(root,shade,side*.05,-.141,.091,.085,.04,.001)
  }
  mesh(root,new T.ExtrudeGeometry(profile,{depth:.041,curveSegments:lite?15:24,bevelSegments:2,bevelSize:.002,bevelThickness:.002}),baffle,0,0,.093)
  const lathe=(path:Section,m:T.Material)=>{
   const g=new T.LatheGeometry(path.slice().reverse().map(point=>new T.Vector2(...point)),lite?52:92).rotateX(Math.PI/2)
   return mesh(root,g,m,0,driverY,0)
  }
  // Bond the rolled suspension to the fixed flange. Excursion varies from
  // full at the voice coil to zero at the outer edge via a morph target.
  const roll=lathe([[.065,.127],[.067,.131],[.069,.135],[.072,.138],[.075,.1385],[.078,.137],[.08,.134],[.082,.132],[.084,.133],[.085,.134]],rubber)
  const points=roll.geometry.getAttribute('position'),flex=points.clone()
  for(let n=0;n<points.count;n++){
   const r=Math.hypot(points.getX(n),points.getY(n))
   flex.setZ(n,points.getZ(n)+.0036*(1-T.MathUtils.smoothstep(r,.066,.081)))
  }
  roll.geometry.morphAttributes.position=[flex]
  roll.updateMorphTargets()
  roll.name='surround';moving.push(roll);rolls.push(roll)
  const cone=lathe([[0,.12],[.009,.119],[.019,.116],[.025,.112],[.03,.105],[.032,.103],[.033,.104],[.036,.105],[.044,.111],[.054,.12],[.063,.127],[.067,.13]],mineral)
  cone.name='diaphragm';cones.push(cone);moving.push(cone)
  lathe([[.081,.131],[.082,.136],[.084,.138],[.089,.138],[.09,.137],[.091,.134]],rim)
  for(let j=0;j<8;j++){
   const a=tau*(j+.5)/8
   screw(Math.sin(a)*.0862,driverY+Math.cos(a)*.0862,.138)
  }
  mesh(root,throat([horn,waveguide(.059,.028,.005),waveguide(.043,.024,.004),waveguide(.024,.021,.003),waveguide(.019,.02,.002)],[.134,.132,.123,.108,.107]),guide)
  panel(root,shade,0,.098,.101,.125,.061,.001)
  for(let j=-10;j<=10;j++){
   panel(root,foil,0,.098+j*.00181,.104,.035,.00127,.00055).rotation.x=.64
   panel(root,fold,0,.0987+j*.00181,.1036,.035,.00121,.00041).rotation.x=-.49
  }
  for(let j=-3;j<=3;j++)panel(root,rim,0,.098+j*.0058,.108,.039,.00137,.0014)
  mesh(root,new T.PlaneGeometry(.061,.0082),front,0,.0618,.1365)
  spin(rim,0,.146,.1366,.0049,.0015)
  const lamp=new T.MeshBasicMaterial({color:0x77ff91})
  lamps.push(lamp)
  const lens=spin(lamp,0,.146,.138,.00251,.001)
  lens.name='lamp';moving.push(lens)
  // Simplified rear panel. Permanent labels only, no serial numbers.
  panel(root,alloy,0,0,-.136,.174,.26,.002,.001)
  mesh(root,new T.PlaneGeometry(.171,.257),back,0,0,-.1372).rotation.y=Math.PI
  for(const x of [-.079,.079])for(const y of [-.122,0,.122])screw(x,y,-.1378,-1)
  for(const x of [-.054,-.018,.018,.054])spin(rim,x,.029,-.138,.007,.002)
  for(const x of [-.046,.049]){
   spin(rim,x,-.03,-.138,.018,.002)
   spin(alloy,x,-.03,-.139,.013,.001)
  }
  for(const a of [0,1,2])spin(shade,-.046+Math.sin(a*tau/3)*.006,-.03+.006*Math.cos(a*tau/3),-.14,.0019,.0005)
  panel(root,shade,-.04,-.087,-.138,.039,.026,.004)
  panel(root,rim,.041,-.087,-.138,.022,.031,.004)
  panel(root,alloy,.041,-.089,-.139,.012,.017,.002)
  root.userData.channel=i
 }
 return {moving,cabinets,cones,update(dt:number,stereo:number[],reduced:boolean,mode='stereo'){
  pair.userData.solo=mode==='left'?0:mode==='right'?1:-1
  for(const [i,cone] of cones.entries()){
   const level=stereo[i]
   const amount=reduced?0:T.MathUtils.damp(cone.position.z,level*.0036,level>.12?72:22,dt)
   cone.position.z=amount<.000005?0:amount
   rolls[i].morphTargetInfluences![0]=cone.position.z/.0036
   if(pair.userData.solo>=0&&pair.userData.solo!==i)lamps[i].color.setHex(0xf88538)
   else lamps[i].color.setRGB(.054+level*.33,1.3+level*4,.136+level*.37)
  }
 }}
}
