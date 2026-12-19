import * as T from 'three'
import {cottonFinish,dressPanel} from './cotton.ts'

// All measurements are in metres, relative to the upper face of the mattress.
// A signed cross-section lets the cotton double back on itself along the
// diagonal in the scan. Use the same section at both detail settings.
const {sin,cos,exp,PI,abs,max,min}=Math
const fall=(d:number)=>exp(-d*d)
const ramp=(a:number,b:number,x:number)=>T.MathUtils.smoothstep(x,a,b)

type Point=(u:number,v:number,p:T.Vector3)=>number
function fabric(cols:number,rows:number,form:Point,sx:number,sy:number,reverse=false){
 const g=new T.PlaneGeometry(1,1,cols,rows),p=g.attributes.position
 const shade=new Float32Array(p.count)
 const hit=new T.Vector3()
 for(let n=0;n<p.count;n++){
  const u=(n%(cols+1))/cols,v=Math.floor(n/(cols+1))/rows
  shade[n]=Math.max(.16,form(u,v,hit))
  p.setXYZ(n,hit.x,hit.y,hit.z)
 }
 if(reverse){
  const ix=g.index!.array
  for(let i=0;i<ix.length;i+=3){const a=ix[i];ix[i]=ix[i+1];ix[i+1]=a}
 }
 g.computeVertexNormals()
 dressPanel(g,shade,sx,sy)
 return g
}

// Positions along the inner and outer skirt, then the turned-back roll.
const section=[
 [-.862,-.195,.47],[-.831,-.102,.64],[-.794,.007,.76],[-.73,.074,.9],[-.61,.086,.92],
 [-.38,.092,.98],[-.18,.109,.89],[-.032,.094,.74],[.043,.081,.43],[.064,.108,.41],
 [.013,.151,.60],[-.036,.189,.89],[.006,.222,1.03],[.117,.212,1],[.249,.134,.87],
 [.443,.104,.99],[.61,.086,.97],[.724,.071,.96],[.787,.012,.75],[.812,-.115,.63],[.855,-.205,.54]
]
function sample(k:number,column:number){
 const i=Math.min(Math.floor(k),section.length-2),t=k-i
 const a=section[max(0,i-1)][column],b=section[i][column],c=section[i+1][column],d=section[min(i+2,section.length-1)][column]
 return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*b-3*c+d-a)))
}

export function bedding(bed:T.Group,lite:boolean,ivory:T.MeshStandardMaterial,sheet:T.MeshStandardMaterial,floor=-.514){
 const silk=cottonFinish(ivory,lite),cotton=cottonFinish(sheet,lite),cord=sheet.clone()
 cord.color.setHex(0xcbbca6)
 function sew(parent:T.Group,g:T.BufferGeometry,m:T.Material,name:string){
  const piece=new T.Mesh(g,m)
  piece.name=name
  piece.castShadow=piece.receiveShadow=true
  parent.add(piece);return piece
 }
 function pipe(parent:T.Group,list:T.Vector3[],r:number,closed=false){
  const line=new T.CatmullRomCurve3(list,closed)
  const tube=new T.TubeGeometry(line,list.length,r,lite?4:6,closed)
  const {uv}=tube.attributes,length=line.getLength()
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*length*.76,uv.getY(i)*2*PI*r*.76)
  sew(parent,tube,cord,'cotton binding')
 }
 const hem=(parent:T.Group,form:Point,edge:number)=>{
  const points=[]
  for(let i=0;i<=(lite?56:132);i++){
   const p=new T.Vector3()
   form(edge,i/(lite?56:132),p);points.push(p)
  }
  pipe(parent,points,.004)
 }
 const duvet:Point=(u,v,out)=>{
  const k=v*(section.length-1),side=sample(k,0),height=sample(k,1)
  const r=-.83+2.059*u,foot=ramp(.874,1.19,r)
  const tucked=ramp(-.81,-.43,r)
  const ridge=.067+.34*r+.074*sin(4*r-.38)-.043*cos(8*r+.12)
  const mid=ramp(3,8,k)*(1-ramp(13,17,k))
  const weight=k<8?ramp(-.73,.043,side):k<=13?1:max(0,(.724-side)/.607)
  const unfurl=ramp(-.58,.024,r)
  const turn=mid*(1-unfurl)
  const z=side*(1-turn)+turn*(k-10)*.059+weight*ridge
  const sag=max(0,r-.902)
  const skirt=ramp(.69,.86,abs(side))
  const x=r-.96*sag+.109*Math.tanh(sag/.109)+(.075+.038*sin(12*z)+.039*sin(6*z+.5))*(1-tucked)
  const warp=.39*sin(13*z+r*6)+.96*sin(10*r+z*4)+.48*cos(12*z-5*r)
  const roll=fall((k-11.9)/2.45)*ramp(-.74,-.41,r)
  const bulk=.123*fall((r+.39)/.34)*fall((z+.071)/.39)+.098*fall((r-.61)/.34)*fall((z-.56)/.29)
  const pinch=.54+min(.46,abs(sin(5.3*r-3*z)))
  const bend=sin(14*r-12*z+warp)*.021+cos(22*z+9*r+warp)*.015
  const fluting=sin(34*r+16*z+warp*2)*.0079+sin(43*z-22*r+warp*1.7)*.0063
  const gather=fall((r+.461)/.27)+.48*fall((z-.53)/.22)+.69*fall((r-.861)/.31)
  const tiny=(.0033*cos(73*z+50*r+warp*3)+.0031*sin(92*r-31*z+.6*warp))*(1+1.35*gather)
  const trough=fall((r-.246*sin(z*5)-.28)/.054)*fall((z+.47)/.41)
  const crush=fall((r+.49)/.32)*(.5+.5*sin(25*z+warp))
  const pleats=bend*pinch+fluting+tiny-.037*trough-.028*crush
  const loft=height*(1-turn)+turn*(.097+.041*fall((k-11)/2.58))
  const h=loft*(.31+.69*tucked)-.029*fall((r+.452)/.171)*mid+roll*(.035*sin(r*6.4+1)+.022*cos(r*10.4))+
    (1-.7*skirt)*(bulk*(.19+.81*tucked)+pleats*(1-.26*mid))-.895*sag-.055*skirt*foot+.02*skirt*sin(r*21+side*2)
  const tilt=.02*sin(18*r+2.7*side)+.013*sin(30*r-14*side)
  // Turn the two hanging corners outwards as the piping brushes the floor.
  // Ease over 8 cm of cloth to keep both position and tangent continuous.
  const depth=max(0,floor+.007+.04-h)
  const fold=depth<.08?depth*depth/.16:depth-.04
  out.set(x+foot*(.013*sin(18*z+2*r)+.021*cos(10*z)+tiny)+fold*.9,h+fold,z+skirt*tilt+.015*sin(r*13+z*2)+.007*cos(26*r+4*z))
  const tuck=.57+.43*tucked
  return (sample(k,2)*(1-turn)+.92*turn)*tuck*(.94+pleats*2.7+tiny*4-.19*trough-.13*crush)*(1-.18*foot)
 }
 // Re-use the folds' material coordinates across the whole textile.
 sew(bed,fabric(lite?82:158,lite?88:186,duvet,1.51,1.72),silk,'folded ecru duvet')
 hem(bed,duvet,0);hem(bed,duvet,1)
 for(const edge of [0,1]){
  const points=[]
  const count=lite?65:108
  for(let i=0;i<=count;i++){
   const p=new T.Vector3();duvet(i/count,edge,p)
   points.push(p)
  }
  pipe(bed,points,.004)
 }
 // A separate fitted sheet receives the shadow below the rolled top.
 sew(bed,fabric(lite?24:56,lite?28:64,(u,v,p)=>{
  const x=(u-.5)*1.944,z=(v-.5)*1.46,edge=ramp(.66,.735,abs(z))
  const a=sin(23*x+11*z+sin(28*z))
  p.set(x,.012+.0037*a-.034*edge-.032*ramp(.887,.973,abs(x)),z)
  return .58+.076*a+.196*edge-.29*fall((x+.73)/.21)
 },1.3,1.2),cotton,'fitted sheet')
 function pillow(px:number,py:number,pz:number,width:number,length:number,loft:number,lean:number,spin:number,seed:number){
  const pillow=new T.Group()
  pillow.position.set(px,py,pz);pillow.rotation.set(.053*cos(seed),spin,lean,'YXZ')
  bed.add(pillow)
  // Sew two rectangular faces into the same mitred edge. The fill thins
  // near a short saddle at the seam and the corners remain unstuffed.
  const panel=(sign:number):Point=>(u,v,o)=>{
   const x=2*u-1,z=2*v-1,ax=abs(x),az=abs(z)
   const m=1-ax,n=1-az
   const cuff=1-ramp(0,.1,min(m,n))
   const hem=fall((min(m,n)-.076)/.028)
   const wave=sin(5*z+2.7*x+seed)+.5*sin(12*x-5*z+seed*3)
   const pinch=cos(27*z+7*x+sin(11*x+seed))*fall((m-.136)/.142)
             +sin(27*x-7*z+cos(6*z+seed))*fall((n-.139)/.153)
   const volume=max(0,(1-x**4)*(1-z**4))**.45
   const corner=x*z*(.022+.012*wave)
   const indent=.29*fall((x-.11)/.49)*fall((z-.07)/.31)
   const shape=loft*(1-indent)+.007*wave+.013*pinch
   const fold=.013*sin(z*9+2.4*x+seed)+.006*sin(x*11-6.2*z+.34*seed)
   const y=sign*volume*(shape-.017*hem)+corner+.71*fold+.005*wave*cuff
   o.set(x*width*(.922+.099*z*z+.025*wave),y,z*length*(.934+.084*x*x+.016*wave))
   return .86+.074*sign*volume-.128*hem+.052*pinch+.029*wave
  }
  const n=lite?22:42,h=lite?32:60,upper=panel(1)
  for(const sign of [-1,1]){
   const g=fabric(n,h,panel(sign),.53,.81,sign<0)
   sew(pillow,g,seed===3?cotton:silk,'washed pillowcase')
  }
  const rim=[]
  for(let i=0;i<2*(n+h);i++){
   const p=new T.Vector3(),j=i-n-h
   if(i<n)upper(i/n,0,p)
   else if(j<0)upper(1,(i-n)/h,p)
   else if(j<n)upper(1-j/n,1,p)
   else upper(0,1-(j-n)/h,p)
   rim.push(p)
  }
  pipe(pillow,rim,.0024,true)
 }
 pillow(-.741,.16,-.314,.207,.308,.085,-.37,-.06,1)
 pillow(-.746,.164,.307,.214,.321,.091,-.19,.071,2)
 pillow(-.72,.302,.038,.187,.295,.088,-.842,-.29,3)
}
