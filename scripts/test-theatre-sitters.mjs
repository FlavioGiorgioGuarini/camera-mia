import assert from 'node:assert/strict'
import * as T from 'three'
import {theatreAudience} from '../src/lib/crossing/theatre-audience.ts'
import {paintAudience,portraitPrint} from '../src/lib/crossing/theatre-sitters.ts'

for(const high of [false,true]){
 const cancelled=paintAudience(high)
 assert.equal(cancelled.next().done,false)
 cancelled.return()
 assert.equal(cancelled.next().done,true)
 const paint=paintAudience(high),times=[]
 let frame
 do{
  const t=performance.now()
  frame=paint.next()
  times.push(performance.now()-t)
 }while(!frame.done)
 assert.equal(times.length,17)
 const scene=new T.Scene(),render=theatreAudience(scene,high,false,frame.value)
 const groups=scene.getObjectByName('Pubblico').children
 assert.equal(groups.length,7)
 assert.equal(groups.reduce((sum,m)=>sum+m.count,0),330)
 const atlas=groups[0].material.map
 assert.equal(atlas,frame.value)
 const reference=portraitPrint(high)
 assert.deepEqual(atlas.image.data,reference.image.data)
 reference.dispose()
 console.log('Sliced portraits',high,'largest ms',Math.max(...times).toFixed(2),'total ms',times.reduce((a,b)=>a+b).toFixed(2))
 const {width,height,data}=atlas.image,n=width/4
 assert.equal(height,5*n)
 assert(data.byteLength<=(high?620000:328000))
 assert(atlas.generateMipmaps)
 // Two expressions for every identity, plus a brushed hair strip.
 const tiles=new Set()
 for(let j=1;j<5;j++)for(let i=0;i<4;i++){
  const tile=[]
  for(let y=j*n;y<(j+1)*n;y++){
   const k=4*(width*y+i*n)
   tile.push(...data.slice(k,k+4*n))
  }
  tiles.add(Buffer.from(tile).toString('base64'))
 }
 assert.equal(tiles.size,16)
 let triangles=0,bytes=0,total=0
 for(const [bank,mesh] of groups.entries()){
  const g=mesh.geometry,{position,finish,uv,complexion}=g.attributes,idx=g.index.array
  triangles+=mesh.count*idx.length/3
  bytes+=Object.values(g.attributes).reduce((a,b)=>a+b.array.byteLength,0)+idx.byteLength
   +mesh.instanceMatrix.array.byteLength+mesh.instanceColor.array.byteLength
  assert.equal(mesh.material.map,atlas)
  assert(mesh.count<=mesh.instanceMatrix.count&&mesh.count<=complexion.count)
  assert.equal(new Set(Array.from({length:mesh.count},(_,i)=>complexion.getW(i))).size,8)
  for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite))
  assert(uv.array.every(x=>x>=0&&x<=1))
  const first=finish.array.indexOf(3),hair=finish.array.indexOf(4)
  // Weld coincident points across the UV seams. The two open helix
  // appliqués in the detailed tier are separate from the closed skull.
  const edges=new Map()
  for(let j=0;j<idx.length;j+=3){
   const tri=idx.slice(j,j+3),k=tri[0]
   if(k<first||high&&bank<4&&k>=hair-18&&k<hair)continue
   const keys=Array.from(tri,i=>[position.getX(i),position.getY(i),position.getZ(i)]
    .map(x=>Math.round(x*1e6)).join('/'))
   for(let i=0;i<3;i++){
    const a=keys[i],b=keys[(i+1)%3]
    const key=a<b?a+':'+b:b+':'+a
    const edge=edges.get(key)??{n:0,sign:0,mask:0}
    edge.n++;edge.sign+=a<b?1:-1;edge.mask|=k<hair?1:2
    edges.set(key,edge)
   }
  }
  let joins=0
  for(const edge of edges.values()){
   assert(edge.n===2&&edge.sign===0,'hole, overlap or reversed head surface')
   if(edge.mask===3)joins++
  }
  assert(joins>=8)
  total+=joins*mesh.count
 }
 assert(triangles<=(high?98665:75675))
 assert(bytes<=(high?170944:151216))
 const shader={...T.ShaderLib.standard,uniforms:{}}
 groups[0].material.onBeforeCompile(shader)
 assert(shader.vertexShader.includes('complexion.w+8.*step'))
 render('concert',2,false,2)
 assert.equal(shader.uniforms.startle.value,0)
 render('search',15,false,50)
 assert.equal(shader.uniforms.startle.value,1)
 console.log('PASS · audience portraits',{high,triangles,bytes,atlas:data.byteLength,tiles:tiles.size,joins:total})
}
