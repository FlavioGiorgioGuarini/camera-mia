import * as T from 'three'
import {pianoNote} from './theatre-score.ts'

const angle=.37,cs=Math.cos(angle),sn=Math.sin(angle)
const bottom=.76,rise=.29*cs,span=.188

// The back of the paper touches the inclined tray. Keep the lower edge
// horizontal even where the open book lifts away from its binding.
export function spread(high:boolean){
 const cuts=high?16:6,positions:number[]=[],triangles:number[]=[]
 function column(x:number,y:number,d:number){
  positions.push(x,y,((y-.9)*sn-d)/cs)
 }
 for(let i=0;i<=cuts;i++){
  const t=2*i/cuts-1,x=t*span
  const depth=.0105+.009*Math.sin(Math.PI*Math.abs(t))
  column(x,bottom,depth)
  column(x,bottom+rise,depth)
  column(x,bottom,.007)
  column(x,bottom+rise,.007)
  const k=i*4
  if(i)triangles.push(k-4,k-3,k,k,k-3,k+1, // paper
   k-3,k-1,k+1,k+1,k-1,k+3, // upper edge
   k-4,k,k-2,k-2,k,k+2) // lower edge
  if(!i)triangles.push(0,2,1,1,2,3)
  if(i===cuts)triangles.push(k,k+1,k+2,k+2,k+1,k+3)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setIndex(triangles)
 g.computeVertexNormals()
 return g
}

// The reader looks down +Z, so +X is the left page. The wear and fold
// stay on the physical sheet. Blank UVs elsewhere leave the iron alone.
export function bindScore(g:T.BufferGeometry){
 const {position:p,pigment:color,finish}=g.attributes,uv=new T.BufferAttribute(new Float32Array(p.count*2),2)
 for(let i=0;i<p.count;i++){
  if(!finish.getX(i))continue
  const x=p.getX(i),v=(p.getY(i)-bottom)/rise
  uv.setXY(i,.5-x/(2*span),v)
  const gutter=Math.min(1,Math.abs(x)/.036)
  const back=(p.getY(i)-.9)*sn-p.getZ(i)*cs<.008
  const weight=back?.53:(.55+.45*gutter)*(.91+.09*v)
  color.setXYZ(i,weight,color.getY(i)*weight,color.getZ(i)*weight)
 }
 g.setAttribute('uv',uv)
 g.setAttribute('color',color)
 g.deleteAttribute('pigment')
 g.deleteAttribute('finish')
 return g
}

// One R8 plate, mip-filtered down to the distant desks. The bass page
// quotes the five bars of the keyboard. Opposite it is a treble study of
// the same cell and its answer. Coordinates are in half-resolution pixels.
function print(high:boolean){
 const k=high?2:1,w=256*k,h=192*k,bytes=new Uint8Array(w*h).fill(255)
 function stroke(x:number,y:number,u:number,v:number,thick:number){
  const r=thick*k*.5+.5,dx=(u-x)*k,dy=(v-y)*k
  x*=k;y*=k
  const a=Math.floor(x+Math.min(0,dx)-r),b=Math.ceil(x+Math.max(0,dx)+r)
  for(let j=Math.floor(y+Math.min(0,dy)-r);j<=y+Math.max(0,dy)+r;j++)for(let i=a;i<=b;i++){
   const px=i+.5-x,py=j+.5-y
   const t=Math.max(0,Math.min(1,(px*dx+py*dy)/(dx*dx+dy*dy||1)))
   const coverage=r-Math.hypot(px-dx*t,py-dy*t)
   if(coverage<=0)continue
   const offset=(h-1-j)*w+i
   bytes[offset]=Math.min(bytes[offset],255-240*Math.min(1,coverage))
  }
 }
 for(const page of [0,1])for(let row=0;row<5;row++){
  const x=8+128*page,y=20+row*36
  for(let i=-2;i<=2;i++)stroke(x,y+3*i,x+112,y+3*i,.67)
  for(const z of [x,x+112])stroke(z,y-6,z,y+6,1.05)
  if(row===4)stroke(x+109,y-6,x+109,y+6,.68)
  const clef=page?[[8,5],[5,4],[5,1],[9,-1],[11,1],[11,4],[8,6],[4,5],[2,1],[3,-2],
   [9,-9],[9,-12],[7,-13],[6,-10],[10,9],[8,11],[5,10]]:
   [[4,-2],[3,-4],[5,-6],[8,-6],[10,-4],[10,-1],[8,2],[4,5]]
  for(let i=1;i<clef.length;i++){
   const [u,v]=clef[i-1],[a,b]=clef[i]
   stroke(x+u,y+v,x+a,y+b,1.28)
  }
  if(!page)for(const d of [-4.5,-1.5])stroke(x+13,y+d,x+13,y+d,1.74)
  const answer=page&&row===4
  for(let i=0;i<(answer?5:4);i++){
   const midi=pianoNote(answer?20+i:4*row+i)
   const step=7*Math.floor(midi/12)+[0,0,1,1,2,3,3,4,4,5,5,6][midi%12]
   const pitch=page?step+(answer?(midi<60?7:0):row?7:14)-37:step-25
   const u=x+24+i*(answer?18:23),v=y+6-pitch*1.5
   for(let j=10;j<=pitch;j+=2)stroke(u-4,y+6-j*1.5,u+4,y+6-j*1.5,.74)
   for(let j=-2;j>=pitch;j-=2)stroke(u-4,y+6-j*1.5,u+4,y+6-j*1.5,.74)
   const up=pitch<4?1:-1
   stroke(u-1,v+.68,u+1,v-.68,2.52)
   const end=answer&&i>=3?y-8:v-up*10
   stroke(u+up*2,v,u+up*2,end,.98)
   if(answer&&i===4)stroke(u-16,end,u+2,end,2.06)
   if(page&&!answer&&i<3&&row>0&&i!==row-1){
    // Paired eighths in the upper voice of the study.
    const alt=v+(row%2?-1.5:3)
    stroke(u+9,alt+.68,u+11,alt-.68,2.52)
    stroke(u+10+up*2,alt,u+10+up*2,end+(alt-v)*.5,.98)
    stroke(u+up*2,end,u+10+up*2,end+(alt-v)*.5,2.1)
   }
  }
  if(row%2){
   stroke(x+33,y+12,x+79,y+14,.73)
   stroke(x+33,y+12,x+79,y+10,.73)
  }
 }
 const map=new T.DataTexture(bytes,w,h,T.RedFormat)
 map.name='IX · D A E F'
 map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 map.anisotropy=high?4:2
 map.needsUpdate=true
 return map
}
export function standFinish(high:boolean){
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.65,map:print(high)})
 mat.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',
   'diffuseColor.rgb*=texture2D(map,vMapUv).r;')
 }
 return mat
}
