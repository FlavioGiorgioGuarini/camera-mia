// Coordinates belong to the invented stage set. Floors are three metres apart.
export type Point={x:number;y:number;z:number}
export const fragments:Point[]=[
 [-2.4,0,29],[3,0,26],[-2,0,21],[8,0,19],[-6,1.5,19.5],
 [0,3,24],[8,3,20],[-8,3,20],
 [0,0,7.6],[0,0,0],[0,0,-6.8],
 [-11.9,3,-7.5],[11.9,6,-10.5],[0,6,11.9],[-11.9,9,-4.5],
 [11.9,12,-7.5],[-11.9,15,-10.5],[11.9,18,-4.5],[0,21,11.85],
 [-4,0,-10.3],[0,1.2,-12.7],[9,1.2,-22.3],[0,1.2,-22]
].map(([x,y,z])=>({x,y,z}))
const held=[0,9,14,22]
export const shotMs=350
export const montagePosition=(seconds:number)=>seconds*1000/shotMs
export function montageIndex(time:number,still:boolean){
 const shot=Math.max(0,Math.min(fragments.length-1,Math.floor(montagePosition(time))))
 return still?held[Math.floor(shot/6)]:shot
}
export const seats=Array.from({length:12},(_,row)=>{
 const z=row<6?-5.7+row*.91:1+(row-6)*1.02
 return {z,n:row<6?9:Math.min(10,Math.floor((Math.sqrt(94-z*z)-1.2)/.71))}
})
export const seatX=(seat:number)=>1.54+seat*.71
export const aisle=(x:number,z:number)=>Math.hypot(x,Math.max(0,z))

// Nine tangent panels share this profile with the walkable stage. The
// outermost bay must leave room for the rotating frame of fragment 22.
export const shellCurve=.01
export const shellZ=(x:number)=>-23.79+shellCurve*x*x

// Two imaginary annexes, reached from the existing openings in the stalls.
// The same section drives the scenery, movement and the route back.
export const annex={door:14,landing:17.45,depth:2.1,back:20.9,side:3.26}
export function annexHeight(x:number){
 return x>=-annex.door?0:-annex.depth*Math.min(1,(-x-annex.door)/(annex.landing-annex.door))
}
export function interior(x:number,z:number){
 return z<=30.28&&z>=-24&&Math.abs(x)<=annex.back
}

function hall(x:number,z:number,y:number){
 const a=Math.abs(x),r=aisle(x,z)
 if(y>=2.95){
  if(z< -11.58||r<11.38||r>13.69&&!(a<1.92&&z>13))return false
  if(r>=12.57)return true
  const side=Math.abs(z-Math.round(z/3)*3)
  const angle=Math.atan2(a,z)*11/Math.PI
  const clearance=r<12.08?.94:.3
  return z<=0?side>clearance:Math.abs(angle-Math.floor(angle)-.5)>clearance/3.2
 }
 if(z< -11.98)return a<10.58&&z>shellZ(x)+.51&&y>1&&(a>7.56||z> -13.27||z< -21.4)
 if(z< -7&&a>=7.7&&a<=10.25)return Math.abs(y-(-7-z)*.24)<.18
 if(y>.2||r>13.64&&!(a<1.92&&z>13))return false
 if(z< -11.6)return false
 if(a<1.02||a>8.5)return true
 return !seats.some(row=>Math.abs(row.z-z)<.44&&a<seatX(row.n-1)+.52)
}

// Return the walkable height, or no support. No floor snapping across levels.
export function floor(x:number,z:number,y:number):number|undefined{
 if(![x,y,z].every(Number.isFinite)||y< -annex.depth||y>21)return
 const a=Math.abs(x),deck=3*Math.round(y/3)
 if(a>annex.door-.47&&a<annex.back&&y<.2){
  const width=a>annex.landing+.37?annex.side-.93:1.13
  if(Math.abs(z)<width&&a<annex.back-1.42){
   const h=annexHeight(x)
   return Math.abs(y-h)<.12?h:undefined
  }
 }
 if(y<0)return
 if(z>=31.96||a>21.3||z< -39){
  if(y!==0||a>31||z>54||z< -48||z<32.67&&z>=31.96&&a>6.56&&a<10.25)return
  if(z<31.96&&z>= -39&&a<29.05||z< -39&&z> -42.1&&a<18)return
  return 0
 }
 if(z>=14){
  if(z>=30.5&&a>1.06||z<14.32&&a>1.6)return
  if(a>9.6||z>25.4&&deck>0)return
  if(a>4.56&&a<7.44&&z>16&&z<23){
   if(a<4.85||a>7.15)return
   const rise=(x<0?23-z:z-16)*3/7
   const h=3*Math.round((y-rise)/3)+rise
   return h>=0&&h<=21&&Math.abs(h-y)<.15?h:undefined
  }
  if(Math.abs(y-deck)>.14)return
  return deck
 }
 if(z< -7&&z>=-12.15&&a>=7.7&&a<=10.25&&y<2){
  const h=Math.min(1.2,(-z-7)*.24)
  return Math.abs(y-h)<.15?h:undefined
 }
 const h=y>2?deck:z< -11.98?1.2:0
 if(Math.abs(h-y)<.16&&hall(x,z,h))return h
}
export function reach(p:Point,q:Point,max=1.48){
 if(Math.hypot(p.x-q.x,p.z-q.z)>max||Math.abs(p.y-q.y)>.65)return false
 const steps=Math.ceil(max/.09)
 let y=p.y
 for(let i=1;i<=steps;i++){
  const h=floor(p.x+(q.x-p.x)*i/steps,p.z+(q.z-p.z)*i/steps,y)
  if(h===undefined)return false
  y=h
 }
 return Math.abs(y-q.y)<.06
}
export function areaAt(p:Point){
 let best=Infinity,area=0
 fragments.forEach(({x,y,z},i)=>{
  const d=(x-p.x)**2+16*(p.y-y)**2+(z-p.z)**2
  if(d<best){best=d;area=i}
 })
 return area
}
