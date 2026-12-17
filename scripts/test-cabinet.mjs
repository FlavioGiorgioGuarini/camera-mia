import {stripTypeScriptTypes} from 'node:module'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {strict as assert} from 'node:assert'
const require=createRequire(process.cwd()+'/package.json')
const file=(s)=>pathToFileURL(require.resolve(s)).href
const T=await import(file('three').replace('three.cjs','three.module.js'))
function source(name){
 const ts=stripTypeScriptTypes(readFileSync(new URL('../src/lib/'+name+'.ts',import.meta.url),'utf8')).replace(/from '([^']+)'/g,(_,s)=>'from '+JSON.stringify(s.startsWith('.')?source(s):s==='three'?file(s).replace('three.cjs','three.module.js'):file(s)))
 return 'data:text/javascript;base64,'+Buffer.from(ts).toString('base64')
}
let raf=0,cancelled=0
globalThis.document={createElement:()=>({getContext(){return {canvas:this,drawImage(){}}}})}
globalThis.requestAnimationFrame=()=>++raf
globalThis.cancelAnimationFrame=()=>++cancelled
try{
 const {trophies}=await import(source('./trophies'))
 for(const lite of [true,false]){
  let meshes=0,tris=0,draws=0
  const scene=new T.Scene(),wall=trophies(scene,lite)
  const gl={width:500,height:880}
  const renderer={
   domElement:gl,getContext:()=>({isContextLost:()=>false}),getPixelRatio:()=>2,
   getViewport(){},getScissor(){},getScissorTest(){return false},setViewport(){},setScissor(){},setScissorTest(){},
   render(s,c){
    ++draws;s.updateMatrixWorld()
    s.traverseVisible(node=>{
     if(node.isMesh){
      for(const a of Object.values(node.geometry.attributes))assert(a.array.every(Number.isFinite),'coordinate or normal')
      assert(node.matrixWorld.elements.every(Number.isFinite))
      if(node.material.vertexColors)assert(node.geometry.attributes.color)
     }
    })
   }
  }
  const beforeFlags=Array(109).fill(false)
  wall.update(beforeFlags)
  beforeFlags[108]=true
  wall.update(beforeFlags)
  assert.equal(wall.hit(wall.root.localToWorld(new T.Vector3(0,225,54))),108)
  const viewer=wall.viewer(renderer,()=>null,()=>true,false)
  for(const flag of [false,true]){
   const flags=Array(109).fill(flag)
   for(let id=0;id<109;id++){
    const items=Array.from({length:12},(_,i)=>id-id%12+i).filter(i=>i<109)
    viewer.page(items,id,flags)
    wall.tick(id+3)
    const i=id%12,x=(i%3-1)*140,y=225-Math.floor(i/3)*150
    assert.equal(viewer.hit(.5+x/470,.5-y/660),id)
    assert.equal(wall.hit(wall.root.localToWorld(new T.Vector3(x,y,54))),id)
    if(i===0){
     let tri=0;meshes=0
     for(const g of wall.root.children){
      if(g.isInstancedMesh)assert.equal(g.count,flag?items.length:0)
      if(!g.visible)continue
      meshes++
      tri+=(g.geometry.index?.count||g.geometry.attributes.position.count)/3*(g.count??1)
     }
     tris=Math.max(tris,tri)
     const bounds=new T.Box3().setFromObject(wall.root,true)
     assert(bounds.min.x>=-.63&&bounds.max.x<=-.18&&bounds.min.y>.25&&bounds.max.y<.89&&bounds.min.z>=-1.958&&bounds.max.z<=-1.838,'bounds '+JSON.stringify(bounds))
    }
   }
  }
  viewer.page([], -1,[])
  wall.tick(1)
  assert.equal(viewer.hit(.5,.5),-1)
  viewer.page([105,27,6],27,[])
  viewer.turn(5,2);viewer.zoom(1);wall.tick(2)
  viewer.reset();wall.tick(3)
  viewer.close();viewer.close()
  const before=draws
  wall.tick(4)
  assert.equal(draws,before)
  assert.equal(raf,cancelled)
  console.log({lite,meshes,tris,draws})
 }
}catch(e){console.error(e.message,e.stack.split('\n').slice(1,4).map(x=>x.slice(-100)));process.exitCode=1}
