import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Same coordinate system for the legend atlas and keycap centres. Widths in key units.
const rows=[
 'esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 ◇ ▣',
 '± 1 2 3 4 5 6 7 8 9 0 - = ⌫:2',
 'tab:1.5 Q W E R T Y U I O P [ ] ↵:1.5',
 'caps:1.8 A S D F G H J K L : ; enter:2.2',
 'shift:2.3 Z X C V B N M , . / shift:2.7',
 'fn ctrl alt ⌘:1.3 _:4.4 ⌘:1.3 alt ← ↑ ↓ →'
]
const numberPad=['del end pg↑ pg↓','num / × −','7 8 9 +','4 5 6 =','1 2 3 ↵','0:2 . ↲']

export function keycaps(parent:T.Group,portable:boolean,lite:boolean){
 const active:T.Mesh[]=[]
 const width=portable?.28:.424,depth=portable?.103:.129
 const pitchX=width/(portable?15:19.25),pitchZ=depth/6
 const height=portable?.0034:.009,base=portable?.008:.013
 const canvas=document.createElement('canvas')
 canvas.width=lite?1024:2048
 canvas.height=Math.round(canvas.width*depth/width)
 const scale=canvas.width/width
 const ctx=canvas.getContext('2d')!
 ctx.textBaseline='middle';ctx.textAlign='center'
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=lite?2:6
 const face=new T.MeshStandardMaterial({map,roughness:.48,metalness:.07,emissiveMap:map,emissive:0xffffff,emissiveIntensity:portable?.19:.45})
 const fixed:T.BufferGeometry[]=[]
 const root=new T.Group();parent.add(root)
 const key=(label:string,x:number,z:number,units:number,row:number,col:number)=>{
  const w=units*pitchX,h=pitchZ,gap=portable?.0016:.0012
  const space=label==='_'
  const u=(x+width/2)*scale,v=(z+depth/2)*scale
  const tint=118+136*(.5+.5*Math.sin(13*x+.2*row))
  ctx.fillStyle=portable?'#17161b':'hsl('+tint+' 83% 56%)'
  ctx.fillRect(u-w*scale/2-1,v-h*scale/2-1,w*scale+2,h*scale+2)
  ctx.fillStyle=space&&!portable?'#bc1e15':!portable&&col===0&&row===0?'#ab1c1a':portable?'#131317':'#17171b'
  const inset=(portable?.0005:.00135)*scale
  ctx.beginPath();ctx.roundRect(u-w*scale/2+inset,v-h*scale/2+inset,w*scale-2*inset,h*scale-2*inset,scale*.0018);ctx.fill()
  ctx.fillStyle=portable?'#d7d4ce':'#f6efe5'
  ctx.font='600 '+Math.round(scale*(label.length===1?.0053:.0037))+'px sans-serif'
  if(!space)ctx.fillText(label,u,v,w*scale*.72)
  const g=new RoundedBoxGeometry(w-gap,height,h-gap,1,portable?.0013:.0023)
  const p=g.getAttribute('position'),uv=g.getAttribute('uv')
  for(let i=0;i<p.count;i++){
   // Isolate perimeter colour on the lower bevel, below the key legend.
   const edge=portable?1:1-.09*(p.getY(i)/height+.5)
   const dx=p.getX(i),dz=p.getZ(i)
   uv.setXY(i,.5+(x+dx*edge)/width,.5-(z+dz*edge)/depth)
   const bowl=Math.max(0,1-(dx*dx+dz*dz)*12000)
   if(p.getY(i)>0)p.setY(i,p.getY(i)-bowl*.00038)
  }
  g.computeVertexNormals();g.translate(x,base+height*.5,z)
  if(!portable&&x<pitchX*5.45&&row===3&&col>=1&&col<=8){
   const b=new T.Mesh(g,face);b.userData.note=active.length;root.add(b);active.push(b)
  }else fixed.push(g)
 }
 rows.forEach((row,j)=>{
  let start=-width*.5
  const across=(str:string)=>str.split(' ').forEach((raw,i)=>{
   const [label,unit]=raw===':'?[':','1']:raw.split(':')
   const n=Number(unit||1)
   key(label,start+pitchX*n*.5,(j-2.5)*pitchZ,n,j,i)
   start+=pitchX*n
  })
  across(row)
  if(!portable){start=-width*.5+15.25*pitchX;across(numberPad[j])}
 })
 root.add(new T.Mesh(mergeGeometries(fixed),face))
 fixed.forEach(g=>g.dispose())
 return active
}
