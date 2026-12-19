import assert from 'node:assert/strict'
import * as T from 'three'
import {theatrePlayers} from '../src/lib/crossing/theatre-players.ts'

const ray=new T.Raycaster(),p=new T.Vector3()
function instance(mesh,i){
 const m=new T.Matrix4()
 mesh.getMatrixAt(i,m)
 return m
}
// Pull the first connected surface (coat shell or face) and the lowest
// surface (throat) out of each baked mesh without relying on row counts.
function surfaces(g){
 const a=g.attributes.position,ids=g.index.array
 const parent=Array.from({length:a.count},(_,i)=>i)
 function root(i){
  while(parent[i]!==i)i=parent[i]=parent[parent[i]]
  return i
 }
 for(let i=0;i<ids.length;i+=3){
  parent[root(ids[i+1])]=root(ids[i])
  parent[root(ids[i+2])]=root(ids[i])
 }
 let low=0
 for(let i=1;i<a.count;i++)if(a.getY(i)<a.getY(low))low=i
 function island(id){
  const indices=Array.from(ids).filter(i=>root(i)===root(id))
  const geo=new T.BufferGeometry().setAttribute('position',a).setIndex(indices)
  return new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide}))
 }
 const base=[],jaw=[]
 for(let i=0;i<a.count;i++){
  if(a.getY(i)===a.getY(low))base.push(new T.Vector3().fromBufferAttribute(a,i))
  if(root(i)===root(0)&&a.getY(i)<-.1&&a.getZ(i)>.023)jaw.push(new T.Vector3().fromBufferAttribute(a,i))
 }
 return {first:island(0),neck:island(low),base,jaw}
}
function closed(g){
 const edges=new Map(),a=g.index.array
 for(let i=0;i<a.length;i+=3)for(let j=0;j<3;j++){
  const u=a[i+j],v=a[i+(j+1)%3]
  const edge=Math.min(u,v)*g.attributes.position.count+Math.max(u,v)
  edges.set(edge,(edges.get(edge)??0)+1)
 }
 for(const count of edges.values())assert.equal(count,2,'open chin or crown')
}
for(const high of [false,true])for(const reduced of [false,true]){
 const scene=new T.Scene(),render=theatrePlayers(scene,high,reduced),get=n=>scene.getObjectByName(n)
 render(4.17,'concert',4.17,true)
 const body=get('Vestiti di scena'),coat=new T.Mesh(body.geometry),shell=surfaces(body.geometry).first
 const cloth=body.geometry.getAttribute('position')
 let edge=0
 for(let i=0;i<cloth.count;i++)if(Math.abs(cloth.getX(i))<.001&&cloth.getZ(i)>.1)edge=Math.max(edge,cloth.getY(i))
 const counters=[0,0,0,0,0,0],parts=new Map(),players=[]
 let triangles=0
 for(let id=0;id<52;id++){
  if(id===1||id===2)continue // separate violinist and conductor costumes
  const portrait=id===0||id===5,style=id%6
  const head=get(id===0?'Primo violoncello':id===5?'Secondo violoncello':'Ritratti · '+(1+style))
  const index=portrait?0:counters[style]++,seat=id? id-2:0
  if(!parts.has(head)){
   const part=surfaces(head.geometry)
   closed(part.first.geometry)
   assert.ok(part.base.length>=8&&part.jaw.length>0)
   parts.set(head,part)
  }
  players.push({...parts.get(head),head,index,seat,id})
  triangles+=head.geometry.index.count/3
 }
 assert.equal(players.length,body.count)
 let minInset=1,minJaw=1,maxJaw=0,frontGap=1,rimChecks=0,frontChecks=0,second=0
 for(const t of [4.17,...Array.from({length:61},(_,i)=>i/4)]){
  render(t,'concert',t,true)
  for(const {head,index,seat,jaw,base,neck,id} of players){
   const relative=instance(body,seat).invert().multiply(instance(head,index))
   let clearance=1
   for(const q of jaw)clearance=Math.min(clearance,p.copy(q).applyMatrix4(relative).y-edge)
   if(t===4.17&&id===5)second=clearance
   minJaw=Math.min(minJaw,clearance);maxJaw=Math.max(maxJaw,clearance)
   for(const q of base){
    p.copy(q).applyMatrix4(relative)
    ray.ray.origin.set(0,p.y,0)
    ray.ray.direction.set(p.x,0,p.z).normalize()
    const hit=ray.intersectObject(shell)[0]
    assert.ok(hit,'neck base above shoulders')
    minInset=Math.min(minInset,hit.distance-Math.hypot(p.x,p.z))
    rimChecks++
   }
   if(t%1!==0)continue
   neck.matrixWorld.copy(relative)
   ray.ray.direction.set(0,0,-1)
   for(const y of [1,1.025,1.046])for(let x=-90;x<=90;x+=12){
    ray.ray.origin.set(x*.001,y,.23)
    const skin=ray.intersectObject(neck)[0]
    if(!skin)continue
    const shirt=ray.intersectObject(coat)[0]
    assert.ok(shirt,'throat beyond collar')
    frontGap=Math.min(frontGap,skin.distance-shirt.distance)
    frontChecks++
   }
  }
 }
 const mm=x=>Number((x*1000).toFixed(2))
 console.log({high,reduced,triangles,rimChecks,frontChecks,secondCelloMm:mm(second),
  jawRangeMm:[mm(minJaw),mm(maxJaw)],insetMm:mm(minInset),frontGapMm:mm(frontGap)})
 assert.ok(triangles<=(high?44252:33096),'portrait geometry budget')
 assert.ok(minJaw>.024&&maxJaw<.065&&second>.028&&second<.048)
 assert.ok(minInset>.001&&frontGap>.001&&frontChecks>14000)
}
