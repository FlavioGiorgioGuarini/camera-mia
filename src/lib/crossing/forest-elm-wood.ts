import * as T from 'three'

// Local +Z faces the trail. Coordinates in metres relative to the old root.
export const elmSite={x:-26.73,z:30.81,yaw:1.27,radius:1.104,height:1.84}
const {sin,cos,PI,pow,exp}=Math,tau=PI*2
const {smoothstep,lerp:mix}=T.MathUtils
const pt=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
type Station=[number,number,number,number]
type Rings=[number,number,number,number,number,number,number,number]

// Each sweep is indexed into the same mesh. Distances along the trunk use
// the shared forest bark UVs, whose Y repeat is nine times the X repeat.
export function oldGrowth(high:boolean){
 const position:number[]=[],uv:number[]=[],color:number[]=[],index:number[]=[]
 const tint=new T.Color()
 let state=7556
 const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 function vertex(x:number,y:number,z:number,u:number,v:number,tone:number,shade:number){
  position.push(x,y,z);uv.push(u,v/9)
  tint.setHex(tone).multiplyScalar(shade)
  color.push(tint.r,tint.g,tint.b)
 }
 function strip(first:number,sides:number,rows:number){
  for(let i=0;i<rows;i++)for(let j=0;j<sides;j++){
   const k=first+i*(sides+1)+j,next=k+sides+1
   index.push(k,k+1,next,k+1,next+1,next)
  }
 }

 // A closed section in plan. The living edge folds into the trunk on both
 // sides of the split. No flat black disc or alpha-tested hole in the bark.
 const sides=high?88:52,steps=high?58:36,inside=high?24:16
 const bark=0xb39f89,ash=0x9a8b7b
 function split(t:number):Rings{
  const y=-.28+t*6.37
  const root=exp(-Math.max(0,y)*2.67)
  const lip=smoothstep(y,.16,1.43)*(1-smoothstep(y,2.4,4.76))
  const a=.008+lip*(.871+.043*sin(y*5.6)+.041*sin(y*3.1))
  const x=.067*sin(y*1.12)-.11*t*t, z=-.046*sin(1.59*y)-.33*t*t
  const r=1-.074*y+.36*root+.03*sin(y*5)+.195*smoothstep(y,3.8,5.75)
  const curl=.075*sin(y*2.7)+.043*sin(1.33*y)-.084
  return [x,y,z,r,a,lip,root,curl]
 }
 for(let i=0;i<=steps;i++){
  const [x,y,z,r,a,lip,root,curl]=split(i/steps)
  for(let j=0;j<=sides+inside;j++){
   const u=j/sides,part=(j-sides)/inside
   const phi=j<=sides?a+u*(tau-2*a):tau-a+part*2*a
   const angle=phi+curl
   const lobe=sin(7*phi+.73*sin(y*1.74))+sin(11*phi+.83*y)*.69
   const ridge=sin(23*phi+.7*sin(7*phi+y*1.3)+y*.71)
   const grain=.026*lobe+.021*ridge+.008*cos(36*phi+y*1.9)
   const buttress=root*.17*sin(6*phi-.54*y)
   const R=r+grain+buttress
   const throat=j>sides?pow(Math.max(0,sin(part*PI)),.58):0
   const edge=lip*pow(Math.max(0,cos((Math.abs(Math.atan2(sin(phi),cos(phi)))-a)*2.15)),14)
   const shade=(.85+.049*lobe+.11*ridge-.38*root)*(1-.9*throat*lip)
   const X=x+R*sin(angle)-throat*lip*.07*sin(y*4)
   const Z=z+R*cos(angle)-throat*lip*(1.02+.098*cos(2*phi+3*y))
   const Y=y+.044*sin(6*phi+y*1.42)+grain*.7
   vertex(X,Y,Z,(j<=sides?3*u:3+part),y*.635,throat>.01?0x833928:edge>.73?0xc99366:bark,shade)
  }
 }
 strip(0,sides+inside,steps)

 const right=pt(1,0,0),out=pt(0,0,1),tangent=pt(0,1,0)
 const ax=pt(1,0,0),az=pt(0,0,1),v=pt(0,0,0),prior=pt(0,0,0)
 // Parallel transport keeps a fork from twisting when a branch turns vertical.
 function limb(nodes:Station[],count:number,n:number,tone:number,flute=.12){
  const first=position.length/3,start=rand()*11,offset=rand()*8
  const spine=new T.CatmullRomCurve3(nodes.map(([x,y,z])=>pt(x,y,z)))
  let length=offset
  const turns=Math.max(.22,Math.round(nodes[0][3]*3.2))
  for(let i=0;i<=count;i++){
   const t=i/count,f=t*(nodes.length-1),k=Math.min(nodes.length-2,Math.floor(f))
   const r=mix(nodes[k][3],nodes[k+1][3],f-k)
   spine.getPoint(t,v)
   spine.getTangent(t,tangent)
   if(!i)right.crossVectors(tangent,Math.abs(tangent.z)<.87?az:ax)
   else length+=v.distanceTo(prior)*.604
   right.addScaledVector(tangent,-right.dot(tangent)).normalize()
   out.crossVectors(right,tangent).normalize()
   prior.copy(v)
   for(let j=0;j<=n;j++){
    const a=j/n*tau,furrow=sin(5*a+start+t*3)+.48*sin(9*a+start-t*5)
    const radius=r*(1+flute*furrow)
    const dx=radius*sin(a),dz=radius*cos(a)
    const y=v.y+dx*right.y+dz*out.y
    const light=(.54+.43*smoothstep(y,-.11,.48))*(.92+.137*furrow)
    vertex(v.x+dx*right.x+dz*out.x,y,v.z+dx*right.z+dz*out.z,j/n*turns+start,length,tone,light)
   }
  }
  strip(first,n,count)
 }
 // Old roots run down the shell and subside beneath the walkable trail.
 for(let i=0;i<13;i++){
  const a=(i+.28+.43*rand())*tau/13,reach=2.16+1.54*rand(),side=rand()-.5
  const point=(angle:number,r:number,y:number,w:number):Station=>[r*sin(angle),y,r*cos(angle),w]
  const top=cos(a)>.61?.48:2.2+rand()*2.2
  limb([point(a,.57,top,.09),point(a-.07,.82,top*.62,.164),
   point(a,1.02,.36,.226),point(a+.12*side,1.31,.055,.152),
   point(a+.19*side,1.6,.01,.098),point(a+.32*side,reach*.88,-.012,.052),point(a+.51*side,reach,-.09,.009)],
   high?18:11,high?10:7,i%3?bark:ash)
 }
 // Strips of curled cambium on either side of the opening.
 for(const side of [-1,1])for(let i=0;i<(high?10:6);i++){
  const line:Station[]=[]
  const start=(i%3)*.035-.014
  for(let j=0;j<=15;j++){
   const t=.077+j*.051+start
   const [x,y,z,r,a,lip,,curl]=split(t)
   const theta=curl+side*(a-.026+i*.085+.027*sin(y*3.65+i))
   const R=r+(i%3===0?.045:.02)*lip
   line.push([x+R*sin(theta),y,z+R*cos(theta),(.014+.035*lip)*(i%3===0?1:.64)])
  }
  limb(line,high?39:19,high?7:5,i===0?0xc78558:i%3===0?0xa58361:ash)
 }
 // Primary leaders split off-axis. Sub-branches bend upward towards light.
 const major:Station[][]=[
 [[-.14,3.54,-.22,.55],[-.35,5.3,-.25,.78],[.12,6.83,-.31,.54],[-.47,8.33,.02,.36],[-.41,9.78,.42,.29],[.57,11.46,.65,.16],[.27,13.07,.75,.072],[.95,14.4,.74,.012]],
 [[-.46,3.18,.27,.25],[-.74,4.53,.03,.43],[-1.53,5.16,.19,.32],[-2.63,5.73,.46,.24],[-3.13,7.44,.75,.14],[-4.34,8.35,1.18,.075],[-4.71,9.72,1.37,.012]],
 [[.42,2.9,-.08,.22],[.69,4.84,-.13,.53],[1.41,5.96,.14,.41],[2.12,6.31,.08,.28],[2.53,7.8,-.25,.16],[3.58,8.78,-.77,.093],[3.63,10.43,-1.2,.012]],
 [[.22,4.97,-.45,.42],[.28,6.72,-.99,.39],[1.16,7.91,-2.27,.254],[.93,9.02,-2.96,.17],[1.93,10.04,-3.39,.092],[2.29,12.23,-4.21,.012]],
 [[-.53,4.69,.13,.22],[-.8,5.31,.81,.24],[-1.1,5.72,1.63,.19],[-1.91,5.58,2.76,.154],[-2.44,6.57,3.44,.078],[-2.25,7.13,4.52,.012]]
 ]
 for(const leader of major){
  limb(leader,high?37:22,high?17:10,bark)
  for(let i=2;i<leader.length;i++){
   const [x,y,z,w]=leader[i]
   const a=rand()*tau,L=.9+rand()*2.53,dx=sin(a)*L,dz=cos(a)*L
   const twig:Station[]=[[x,y,z,Math.min(.18,w*.66+.018)],[x+dx*.38,y+.38,z+dz*.43,.106],
    [x+dx*.57,y+.77+rand(),z+dz*.58,.073],[x+dx*.91,y+1.74,z+dz*.84,.03],[x+dx,y+2.32,z+dz,.004]]
   limb(twig,high?13:8,high?8:5,ash)
   for(let j=0;j<(high?6:3);j++){
    const [X,Y,Z]=twig[1+j%3]
    const b=a+(.68+.74*rand())*(j%2?1:-1)
    const B=.64+rand(),l=sin(b)*B,m=cos(b)*B
    limb([[X,Y,Z,.036],[X+l*.45,Y+.35,Z+m*.52,.022],[X+l,Y+.4+.6*rand(),Z+m,.003]],high?6:3,4,0x806f60)
   }
  }
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(position,3))
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geometry.setAttribute('color',new T.Float32BufferAttribute(color,3))
 geometry.setIndex(index);geometry.computeVertexNormals();geometry.computeBoundingSphere()
 return geometry
}
