import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

type Point=[number,number,number]
type Key=string|[string,number]
const pitch=19,tilt=.112
const shell=0xcac1ae,ivory=0xe7ddc9,trim=0xa79e8a,groove=0x5e574a

// Five sculpted rows. Widths are in switch units, including the gutter.
const rows:Key[][]=[
 ['esc','1 !','2 @','3 #','4 $','5 %','6 ^','7 &','8 *','9 (','0 )','- _','= +',['delete',2]],
 [['tab',1.5],...'QWERTYUIOP','[ {','] }',['\\ |',1.5]],
 [['caps lock',1.75],...'ASDFGHJKL',"; :","' \"",['return',2.25]],
 [['shift',2.25],...'ZXCVBNM',', <','. >','/ ?',['shift',1.75],'↑'],
 [['ctrl',1.25],['option',1.25],['cmd',1.5],['',5.5],['cmd',1.25],['opt',1.25],'←','↓','→']
]
const num:Key[][]=[
 ['clear','=','/','×'],['7','8','9','−'],['4','5','6','+'],['1','2','3'],[['0',2],'.']
]

function caps(){
 const canvas=document.createElement('canvas')
 canvas.width=2048;canvas.height=1024
 const ink=canvas.getContext('2d')!
 ink.fillStyle='white';ink.fillRect(0,0,canvas.width,canvas.height)
 ink.fillStyle='#272922';ink.textAlign='center';ink.textBaseline='middle'
 const point:number[]=[],uv:number[]=[],tint:number[]=[],indices:number[]=[]
 let tile=0
 function key(x:number,z:number,row:number,text:string,w:number,d:number,modifier:boolean){
  const u=(tile%8)*256+128,v=Math.floor(tile/8)*102.4+51.2
  tile++
  const topW=w-4.1,topD=d-4.45
  const lines=text.includes(' ')&&text!=='caps lock'?text.split(' ').reverse():[text]
  // Each key owns an inset atlas cell, so no filtering crosses a label.
  ink.save()
  ink.translate(u,v);ink.scale(225/topW,88/topD)
  ink.font='600 '+(text.length>3?2.45:text.length>1?3:4)+'px Arial, sans-serif'
  lines.forEach((s,i)=>ink.fillText(s,0,lines.length===2?i*4.85-2.42:-.3,topW-1))
  ink.restore()
  const tone=new T.Color(modifier?0xd4cab6:ivory)
  const height=11.4+(row-2)**2*.43
  const slope=(2-row)*.043
  function vertex(a:number,b:number,h:number,light:number){
   point.push(a+x,h+b*slope,b+z)
   tint.push(tone.r*light,tone.g*light,tone.b*light)
   // The whole skirt samples the white border of its own tile.
   const ax=T.MathUtils.clamp(a/topW,-.5,.5),bz=T.MathUtils.clamp(b/topD,-.5,.5)
   uv.push((u+225*ax)/2048,1-(v+88*bz)/1024)
  }
  // The skirt tapers into a rounded lip and a shallow concave finger seat.
  let previous=-1
  for(const [inset,y,light] of [[0,-.8,.22],[.1,2.4,.59],[1.23,height-1.6,.89],[1.52,height-.43,.99],[2.05,height,1],[3.3,height-.23,1]]){
   const start=point.length/3,rad=inset>2?1.13:1.55
   for(let c=0;c<4;c++)for(let j=0;j<4;j++){
    const a=(c+j/3)*Math.PI/2
    const px=(c===0||c===3?1:-1)*(w/2-inset-rad)+Math.cos(a)*rad
    const pz=(c<2?1:-1)*(d/2-inset-rad)+Math.sin(a)*rad
    vertex(px,pz,y,light)
   }
   if(previous>=0)for(let k=0;k<16;k++){
    const next=(k+1)%16
    indices.push(previous+k,start+k,previous+next,previous+next,start+k,start+next)
   }
   previous=start
  }
  const center=point.length/3
  vertex(0,0,height-.54,1)
  for(let i=0;i<16;i++)indices.push(center,previous+(i+1)%16,previous+i)
 }
 const bank=(r:Key[][],left:number)=>{
  r.forEach((line,j)=>{
   let x=left
   for(const k of line){
    const [label,units]=typeof k==='string'?[k,1] as const:k
    key(x+units*pitch/2,(j-2)*pitch,j,label,units*pitch-1.05,17.87,units>1&&label!==''||label==='esc'||label==='clear'||label==='opt')
    x+=units*pitch
   }
  })
 }
 bank(rows,-185);bank(num,109)
 key(175.5,28.5,4,'enter',17.95,36.9,true)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(point,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(tint,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(indices);geo.computeVertexNormals()
 return new T.Mesh(geo,new T.MeshStandardMaterial({map,vertexColors:true,roughness:.48}))
}

export function classicKeys(root:T.Object3D){
 const desk=new T.Group()
 desk.position.z=120
 desk.scale.x=.92
 desk.name='Classic · keyboard and mouse'
 root.add(desk)
 const parts:T.BufferGeometry[]=[]
 const add=(shape:T.BufferGeometry,tone:number)=>{
  const g=shape.index?shape.toNonIndexed():shape
  if(g!==shape)shape.dispose()
  const color=new T.Color(tone),n=g.attributes.position.count,values=new Float32Array(3*n)
  for(let j=0;j<n;j++)color.toArray(values,j*3)
  g.setAttribute('color',new T.BufferAttribute(values,3))
  parts.push(g)
 }
 function block(x:number,y:number,z:number,w:number,h:number,d:number,bevel:number,color:number,angle=0,detail=1){
  const geometry=new RoundedBoxGeometry(w,h,d,detail,bevel)
  add(geometry.rotateX(angle).translate(x,y,z),color)
 }
 // Moulded lower half has a level foot. The top plane slopes towards the typist.
 block(-7,4.55,118.5,390,9.1,146,3.8,trim)
 const skirt=new RoundedBoxGeometry(395.7,10,151.6,2,2.7)
 const p=skirt.attributes.position
 for(let i=0;i<p.count;i++){
  const y=p.getY(i)
  p.setY(i,6.1+(y+5)*(.99-p.getZ(i)*.011))
 }
 skirt.computeVertexNormals()
 add(skirt.translate(-7,0,118.5),0xb9b099)
 const top=new T.Matrix4().makeRotationX(tilt).setPosition(-7,24,118.5)
 const deck=(x:number,y:number,z:number,w:number,h:number,d:number,r:number,c:number)=>{
  add(new RoundedBoxGeometry(w,h,d,1,r).translate(x,y,z).applyMatrix4(top),c)
 }
 deck(0,-7.55,0,393.6,1.9,150,.7,groove)
 deck(0,-3.65,0,397,7.3,153,3.4,shell)
 for(const [x,w] of [[-42.5,285],[147,76]]){
  deck(x,.02,3,w+5,1.05,100.8,.46,trim)
  deck(x,.55,3,w+2.2,.7,97.6,.29,groove)
 }
 // Recessed power key on the rear strip and a small activity indicator.
 deck(0,.27,-59,28,1.15,12,.52,groove)
 deck(0,1.7,-59,25.9,3.1,10.4,1.35,ivory)
 deck(175,.36,-59,6,1.03,2.7,.49,0x697963)
 const keys=caps()
 keys.applyMatrix4(top);keys.translateZ(3);keys.translateY(.98)
 const housing=new T.Group()
 desk.add(housing)
 housing.add(keys)
 const frame=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true,roughness:.57}))
 housing.add(frame)
 for(const g of parts)g.dispose()
 parts.length=0

 // A separate front button sits in a narrow rebate in the mouse shell.
 const mouse=parts.length
 block(251,3.8,135,60,7.6,103,2.4,trim,0,3)
 block(251,7.7,135,60.9,1.8,101,.71,groove)
 block(251,12.9,135,62,9.4,104,2.4,shell,0,3)
 block(251,17.4,104,57,3.2,38,1.56,groove,-.117,2)
 block(251,20,105,54.4,6.6,37.4,2.9,ivory,-.153,3)
 block(251,18.8,153,61.8,16.3,67.1,5.3,shell,.069,4)
 block(251,12,82,8.7,7.8,10,2.35,trim)
 for(const g of parts.slice(mouse))g.translate(-251,0,-135).rotateY(-.18).translate(251,0,135)
 block(-207,4.6,81,12.4,6.1,8.6,2.25,trim)
 const wire=(points:Point[],segments:number,r:number,color:number)=>{
  const spline=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x,y,z)))
  add(new T.TubeGeometry(spline,segments,r,7,false),color)
 }
 wire([[261,12,80],[263,8,66],[263,2.5,31],[251,2.3,-43],[222,2.35,-148],[172,2.35,-169],[141,14,-199],[129,21,-232]],65,2.18,0xb7af9c)
 const coil:Point[]=[[-211,4.6,81],[-220,4.6,81],[-232,9.4,79],[-241,9,71]]
 for(let j=0;j<=27*12;j++){
  const a=j*Math.PI/6,u=j/324
  coil.push([-251+7.25*Math.sin(a)-10*Math.sin(u*Math.PI),9.7+7.25*Math.cos(a),57-u*147])
 }
 coil.push([-245,10.8,-101],[-232,3.9,-117],[-186,2.4,-156],[-151,4,-197],[-129,25,-235])
 wire(coil,484,2.09,0xbfb6a0)
 const body=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true,roughness:.57}))
 for(const g of parts)g.dispose()
 for(const n of [keys,body])n.castShadow=n.receiveShadow=true
 desk.add(body)
 return housing
}
