import {annex,annexHeight,floor,fragments,seats,type Point} from './theatre-map.ts'

const length=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)

// Follow the same floor as the player, including the direction of each flight.
// Sight across a gap, balcony front or threshold is not a walking connection.
function straight(a:Point,b:Point){
 const dx=b.x-a.x,dz=b.z-a.z
 const n=Math.ceil(Math.hypot(dx,dz)/.063)
 let y=a.y
 for(let k=1;k<=n;k++){
  const x=a.x+dx*k/n,z=a.z+dz*k/n
  if(y<1&&x*x+(z-9)**2<.59**2)return false
  const h=floor(x,z,y)
  if(h===undefined)return false
  // Test both corners swept by a diagonal step past a partition. Leave the
  // first step free to move away from a wall the player is already touching.
  if(k>1&&dx&&dz&&(floor(x-dx/n,z,y)===undefined||floor(x,z-dz/n,y)===undefined))return false
  y=h
 }
 return Math.abs(y-b.y)<.001
}

function network(){
 const points=fragments.slice()
 const add=(x:number,y:number,z:number)=>points.push({x,y,z})
 // Central and side aisles, both routes around the iris, ramps and wings.
 for(const s of [-1,1]){
  for(const z of [-6.65,0,6.9])add(9*s,0,z)
  const side=s*(annex.landing+.53)
  add(side,annexHeight(side),0)
  add(13.13*s,0,0)
  add(s*11,0,-6.65)
  add(s*1.7,0,9)
  for(const z of [-12.66,-22.3])add(9*s,1.2,z)
 }
 for(let i=1;i<seats.length;i++)add(0,0,(seats[i-1].z+seats[i].z)/2)
 for(let y=0;y<=21;y+=3){
  for(const z of [15.15,23.85]){
   for(const x of [-8.4,-6,0,6,8.4])add(x,y,z)
  }
  add(0,y,13.16)
  if(!y)continue
  // The straight chord between consecutive landings clears the box dividers.
  for(const s of [-1,1]){
   for(let j=1;j<=5;j++){
    const a=j*Math.PI/11
    add(s*13.16*Math.sin(a),y,13.16*Math.cos(a))
   }
   for(const z of [0,-1.5,-4.5,-7.5,-10.5])add(s*13.16,y,z)
  }
 }
 const edges=points.map(():Array<{to:number;distance:number}>=>[])
 for(let i=0;i<points.length;i++){
  const a=points[i]
  for(let j=0;j<i;j++){
   const b=points[j]
   const dy=Math.abs(a.y-b.y)
   // The resonance vault descends along X. Other flights run along Z.
   if(dy>3||dy&&a.x!==b.x&&(a.z!==0||b.z!==0))continue
   const distance=length(a,b)
   if(distance<.001||distance>10||!straight(a,b))continue
   edges[i].push({to:j,distance})
   edges[j].push({to:i,distance})
  }
 }
 return {points,edges}
}

// A single multi-source shortest-path field per collection state. The player's
// position changes every tick, the routes beyond the first visible corner don't.
let graph:ReturnType<typeof network>|undefined
let previous=-1
const cost:number[]=[],goal:number[]=[]
function routes(mask:number){
 const {points,edges}=graph??=network()
 if(mask===previous)return points
 previous=mask
 const open=new Set<number>()
 for(let i=0;i<points.length;i++){
  const start=i<fragments.length&&!(mask&(1<<i))
  cost[i]=start?0:Infinity
  goal[i]=start?i+1:0
  if(start)open.add(i)
 }
 while(open.size){
  let next=-1
  for(const i of open)if(next<0||cost[i]<cost[next])next=i
  open.delete(next)
  for(const {to,distance} of edges[next]){
   const d=cost[next]+distance
   if(d>=cost[to])continue
   cost[to]=d;goal[to]=goal[next];open.add(to)
  }
 }
 return points
}

export function guide(p:Point,found:ReadonlySet<number>):{id:number;point:Point}|undefined{
 if(found.size===fragments.length)return
 let mask=0
 for(const id of found)mask|=1<<(id-1)
 const points=routes(mask)
 let best=Infinity,index=-1
 for(let i=0;i<points.length;i++){
  const q=points[i]
  if(!goal[i]||Math.abs(q.y-p.y)>3)continue
  const d=length(p,q)
  if(d<.001&&cost[i]!==0)continue
  const via=cost[i]+d
  if(via>best+.0001||via>=best-.0001&&cost[i]>=cost[index])continue
  if(!straight(p,q))continue
  best=via;index=i
 }
 if(index>=0)return {id:goal[index],point:points[index]}
}
