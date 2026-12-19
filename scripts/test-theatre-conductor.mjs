import assert from 'node:assert/strict'
import {quarter,codaStart} from '../src/lib/crossing/theatre-score.ts'
import {pit} from '../src/lib/crossing/theatre-instruments.ts'
import * as T from 'three'
import {theatrePlayers} from '../src/lib/crossing/theatre-players.ts'
const radians=180/Math.PI, vec=(...a)=>new T.Vector3(...a)
const xyz=(m,x,y,z)=>vec(x,y,z).applyMatrix4(m)
const at=(mesh,i=0)=>{const m=new T.Matrix4();mesh.getMatrixAt(i,m);return m}
const dir=(m,i)=>vec().setFromMatrixColumn(m,i).normalize()
function setup(high,reduced){
 const scene=new T.Scene(),render=theatrePlayers(scene,high,reduced)
 const get=name=>scene.getObjectByName(name),coat=get('Frac'),wand=get('Direzione · presa'),cuff=get('Polsini')
 const frame=t=>render(t,'concert',t,true)
 frame(4.17)
 return {scene,render,coat,wand,cuff}
}

// Isolate the actual connected shells so a contact cannot be satisfied by
// the palm, a nearby nail or the brass fitting at the top of the handle.
function parts(g){
 const p=g.attributes.position,arr=g.index.array
 const parents=Array.from({length:p.count},(_,i)=>i)
 function root(i){
  while(parents[i]!==i)i=parents[i]=parents[parents[i]]
  return i
 }
 for(let i=0;i<arr.length;i+=3){
  const first=root(arr[i])
  parents[root(arr[i+1])]=first
  parents[root(arr[i+2])]=first
 }
 const sets=new Map()
 for(const i of arr){
  const s=root(i)
  if(!sets.has(s))sets.set(s,[])
  sets.get(s).push(i)
 }
 const mat=new T.MeshBasicMaterial({side:T.DoubleSide})
 return Array.from(sets.values(),idx=>new T.Mesh(new T.BufferGeometry().setAttribute('position',p).setIndex(idx),mat))
}
const rays=new T.Raycaster(),o=vec(),d=vec()
function grip(g){
 const [,...pieces]=parts(g)
 const fingers=pieces.slice(0,5),cork=pieces[5]
 const gaps=fingers.map(finger=>{
  let min=Infinity
  for(let i=0;i<32;i++)for(let j=8;j<=78;j+=2){
    rays.set(o.set(0,j/1000,0),d.set(Math.sin(i*Math.PI/16),0,Math.cos(i*Math.PI/16)))
    const hit=rays.intersectObject(finger,false)[0]
    if(!hit)continue
    const radius=rays.intersectObject(cork,false)[0]?.distance
    if(!radius)continue
    min=Math.min(min,(hit.distance-radius)*1000)

   }
  return +min.toFixed(3)
 })
 return gaps
}
function panel(g){
 const [body,...details]=parts(g),rim=[]
 const vents=details.filter(piece=>Array.from(piece.geometry.index.array).some(i=>g.attributes.position.getY(i)<.18))
 for(const vent of vents){
  const indices=vent.geometry.index.array,points=new Set(indices)
  // A folded edge has two distinct faces. Reject a duplicated triangle
  // with reversed winding as well as an open edge or an unclosed hem.
  const triangles=new Set(),edges=new Set()
  for(let i=0;i<indices.length;i+=3){
   const f=[indices[i],indices[i+1],indices[i+2]]
   for(let j=0;j<3;j++){
    const a=f[j],b=f[(j+1)%3]
    assert(!edges.has(a+'/'+b))
    edges.add(a+'/'+b)
   }
   triangles.add(f.sort((a,b)=>a-b).join('/'))
  }
  assert.equal(triangles.size,indices.length/3)
  for(const key of edges)assert(edges.has(key.split('/').reverse().join('/')))
  const top=Math.max(...Array.from(points,i=>g.attributes.position.getY(i)))
  for(const id of points){
   const p=vec().fromBufferAttribute(g.attributes.position,id)
   if(p.y<top-.0001)continue
   rays.set(o.set(0,p.y,0),d.set(p.x,0,p.z).normalize())
   const hit=rays.intersectObject(body,false)[0]
   rim.push(1000*(hit.distance-Math.hypot(p.x,p.z)))
  }
 }
 const hem=vents.flatMap(mesh=>Array.from(new Set(mesh.geometry.index.array)))
 return {panels:vents.length,hem,inset:Math.min(...rim)}
}
// The original musical cue describes the tip, in the conductor's space.
// Check all beats independently of the resolved wrist and knuckles.
function score(t,returning,reduced){
 const {sin,cos,PI}=Math,lag=2*2.39*.014
 const beat=returning?20+Math.min(4.999,(t-codaStart)/quarter):Math.min(19.999,t/quarter)
 const energy=returning?1-T.MathUtils.smoothstep(t,codaStart+3.41,codaStart+4.4):T.MathUtils.smoothstep(beat,lag-.34,lag)
 const force=energy*(reduced?.45:1)
 const cue=PI*(beat+.12),swing=sin(cue/2),stroke=cos(2*cue)
 const reach=force*(.121*(1-stroke)+.045*sin(cue)+.061*swing)
 const x=-.27+force*(.141*swing-.047*sin(cue))+.127+.058*swing
 const y=1.365+reach+.221+reach*.37-.091*stroke*force
 return vec(-x,pit+.162+y,-14.35-(.316+.063*stroke+.251))
}
for(const high of [false,true])for(const reduced of [false,true]){
 const {scene,render,coat,wand,cuff}=setup(high,reduced)
 const pads=grip(wand.geometry),{panels,inset,hem}=panel(coat.geometry)
 const trousers=scene.getObjectByName('Interpreti').children.filter(o=>o.name==='Pantaloni e scarpe')[1]
 const p=vec(),vertices=coat.geometry.attributes.position
 assert.equal(pads.length,5)
 assert(pads.every(d=>d<=0&&d>-.5),'finger missing or piercing the cork')
 assert.equal(panels,2);assert(inset>2.5,'tail root outside jacket')
 let before=0,after=0,tipError=0,wristError=0,samples=0,speed=0
 for(const returning of [false,true]){
  let last
  const frames=returning?225:900
  for(let i=0;i<=frames;i++){
   const t=i/60+(returning?codaStart:0)
   render(t,returning?'resolve':'concert',t,true)
   assert.equal(wand.count,1)
   // The conductor is first in the standing-leg batch. Enclose both
   // tessellated trouser legs in the ellipse from the upper thigh profile.
   for(let side=0;side<2;side++){
    const world=at(trousers,side).invert().multiply(at(coat))
    for(const id of hem){
     p.fromBufferAttribute(vertices,id).applyMatrix4(world)
     if(p.y>.972)continue
     const centre=p.y<.766?-.009*(p.y-.52)/.246:-.009+.009*(p.y-.766)/.206
     assert((p.x/.081)**2+((p.z-centre)/.087)**2>=1,'tail enters the thigh')
    }
   }
   const matrix=at(wand),sleeve=at(cuff,4)
   const arm=dir(sleeve,1),length=vec().setFromMatrixColumn(sleeve,1).length()
   const wrist=xyz(sleeve,0,.5-.0015/length,0)
   const heel=xyz(matrix,-.038,.382-Math.sqrt(.382**2-.038**2),0)
   const pinch=xyz(matrix,0,.067,0),tip=xyz(matrix,0,.382,0)
   tipError=Math.max(tipError,tip.distanceTo(score(t,returning,reduced)))
   wristError=Math.max(wristError,wrist.distanceTo(heel))
   const q=new T.Quaternion().setFromRotationMatrix(matrix).normalize()
   if(last)speed=Math.max(speed,q.angleTo(last)*radians)
   last=q
   assert(Math.abs(matrix.determinant()-1)<1e-6)
   // In the old grip the wrist and the butt of the stick coincided.
   before=Math.max(before,arm.angleTo(tip.sub(wrist))*radians)
   after=Math.max(after,arm.angleTo(pinch.sub(wrist))*radians)
   samples++
  }
 }
 assert(tipError<.000002&&wristError<.000002)
 assert(after<before*.7&&after<23)
 assert(speed<14,'grip frame flipped')
 let batches=0,triangles=0
 scene.traverse(o=>{
  if(!o.geometry||o.count===0)return
  batches++
  triangles+=(o.count??1)*o.geometry.index.count/3
 })
 assert(batches<=62&&triangles<=(high?266756:185380))
 render(0,'tour',0,false);assert.equal(wand.count,0)
 render(4.17,'concert',4.17,true);assert.equal(wand.count,1)
 const held=at(wand)
 render(4.17,'concert',4.17,true);assert(at(wand).equals(held))
 console.log(JSON.stringify({high,reduced,pads,inset:+inset.toFixed(2),samples,batches,triangles,
  before:+before.toFixed(2),after:+after.toFixed(2),speed:+speed.toFixed(2),
  tipMicrons:+(tipError*1e6).toFixed(2),heelMicrons:+(wristError*1e6).toFixed(2)}))
}
