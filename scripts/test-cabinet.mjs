import {stripTypeScriptTypes} from 'node:module'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {strict as assert} from 'node:assert'
const require=createRequire(process.cwd()+'/package.json')
const file=(s)=>pathToFileURL(require.resolve(s)).href
const T=await import(file('three').replace('three.cjs','three.module.js'))
function source(name){
 const ts=stripTypeScriptTypes(readFileSync(new URL('../src/lib/'+name+'.ts',import.meta.url),'utf8')).replace(/(from |import\()'([^']+)'/g,(_,lead,s)=>lead+JSON.stringify(s.startsWith('.')?source(s):s==='three'?file(s).replace('three.cjs','three.module.js'):file(s)))
 return 'data:text/javascript;base64,'+Buffer.from(ts).toString('base64')
}
const {GLTFLoader}=await import(file('three/addons/loaders/GLTFLoader.js'))
const nativeLoad=GLTFLoader.prototype.loadAsync
const bytes=readFileSync('public/crossing/diablo/diablo-mini.glb')
const mini=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)
const flush=()=>new Promise(resolve=>setImmediate(resolve))
let raf=0,cancelled=0
globalThis.document={createElement:()=>({getContext(){return {canvas:this,drawImage(){}}}})}
globalThis.requestAnimationFrame=()=>++raf
globalThis.cancelAnimationFrame=()=>++cancelled
try{
 const {trophies}=await import(source('./trophies'))
 const {catalog}=await import(source('./awards-game'))
 for(const lite of [true,false]){
  let meshes=0,tris=0,draws=0,loads=0
  let detailCar,detailObject,cameraZ,detailGeometry
  const reliefs=new Set()
  let gate=Promise.withResolvers()
  GLTFLoader.prototype.loadAsync=async function(url){
   assert.equal(url,'/camera-mia/crossing/diablo/diablo-mini.glb')
   ++loads
   const pending=gate
   const result=await this.parseAsync(mini,'')
   pending.ready=result.scene
   await pending.promise
   return result
  }
  const scene=new T.Scene(),wall=trophies(scene,lite)
  const gl={width:500,height:880}
  const renderer={
   domElement:gl,getContext:()=>({isContextLost:()=>false}),getPixelRatio:()=>2,
   getViewport(){},getScissor(){},getScissorTest(){return false},setViewport(){},setScissor(){},setScissorTest(){},
   render(s,c){
    ++draws;s.updateMatrixWorld()
    if(c.isPerspectiveCamera){
     detailCar=s.getObjectByName('DiabloMini')
     detailObject=s.getObjectByName('CaffeineDisplay')||s.getObjectByName('DiabloDisplay')
     cameraZ=c.position.z
    }
    s.traverseVisible(node=>{
     if(node.isMesh){
      for(const a of Object.values(node.geometry.attributes))assert(a.array.every(Number.isFinite),'coordinate or normal')
      assert(node.matrixWorld.elements.every(Number.isFinite))
      if(node.material.vertexColors)assert(node.geometry.attributes.color)
      if(c.isPerspectiveCamera&&node.material.vertexColors&&node.material.isMeshPhysicalMaterial)detailGeometry=node.geometry
     }
    })
   }
  }
  const physical=x=>wall.hit(wall.root.localToWorld(new T.Vector3(x,225,54)))
  const total=catalog.length
  const beforeFlags=Array(total).fill(false)
  wall.update(beforeFlags)
  beforeFlags[108]=true
  wall.update(beforeFlags)
  assert.equal(wall.hit(wall.root.localToWorld(new T.Vector3(0,225,54))),108)
  beforeFlags[109]=true;wall.update(beforeFlags)
  assert.equal(physical(-140),109)
  assert.equal(physical(0),108)
  const viewer=wall.viewer(renderer,()=>null,()=>true,lite)
  const last=[108,109,110]
  viewer.page(last,109,beforeFlags);wall.tick(1)
  assert.equal(detailObject.name,'CaffeineDisplay')
  assert(!detailCar)
  const needle=detailObject.getObjectByName('SpeedNeedle')
  const angle=needle.rotation.z
  wall.tick(1.3)
  assert.equal(needle.rotation.z===angle,lite)
  viewer.page(last,110,beforeFlags);wall.tick(1.4)
  assert(!detailObject&&!detailCar)
  await flush();assert.equal(loads,0,'locked car must not request the GLB')
  // Undo the unlock during network latency. Late arrivals must stay hidden.
  beforeFlags[110]=true;wall.update(beforeFlags)
  await flush()
  assert.equal(loads,1);assert(gate.ready)
  beforeFlags[110]=false;wall.update(beforeFlags)
  gate.resolve();await flush();wall.tick(1.5)
  assert(!detailCar&&!wall.root.getObjectByName('DiabloMini'))
  gate=Promise.withResolvers()
  beforeFlags[110]=true;wall.update(beforeFlags);wall.tick(1.6)
  assert(!detailCar)
  await flush();assert(gate.ready);gate.resolve();await flush();wall.tick(1.7)
  assert.equal(loads,2)
  assert(detailCar&&wall.root.getObjectByName('DiabloMini'))
  assert.equal(detailObject.name,'DiabloDisplay')
  const initial=detailCar.matrixWorld.clone()
  viewer.turn(.55,.35);viewer.zoom(1);wall.tick(1.8)
  assert(!initial.equals(detailCar.matrixWorld));assert(cameraZ<160)
  viewer.reset();wall.tick(2)
  assert.equal(cameraZ,239)
  viewer.page(last,109,beforeFlags);wall.tick(2.1)
  assert(!detailCar)
  viewer.page(last,110,beforeFlags);wall.tick(2.2)
  assert(detailCar);assert.equal(loads,2)
  wall.update(Array(total).fill(false));wall.tick(2.3)
  assert(!detailCar&&!wall.root.getObjectByName('DiabloMini'))
  for(const flag of [false,true]){
   const flags=Array(total).fill(flag)
   for(let id=0;id<total;id++){
    const items=Array.from({length:12},(_,i)=>id-id%12+i).filter(i=>i<total)
    detailGeometry=undefined
    viewer.page(items,id,flags)
    wall.tick(id+3)
    if(flag&&id>=111){
     // Compare only the front relief. All medals already have distinct
     // punched serials on their reverse, which would mask a repeated icon.
     const p=detailGeometry.attributes.position,front=[]
     for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
      if(z>6&&Math.hypot(x,y)<25)front.push(x,y,z)
     }
     assert(front.length>90,'no relief for '+id)
     if(catalog[id].key==='encore'){
      // Front-facing hits distinguish the raised horseshoe and its inset jewel
      // from the exposed face of the medal between them.
      const medal=new T.Mesh(detailGeometry)
      const depth=(x,y)=>new T.Raycaster(new T.Vector3(x,y,40),new T.Vector3(0,0,-1))
       .intersectObject(medal)[0].point.z
      assert(depth(-15,8)>10&&depth(15,8)>10)
      assert(depth(0,12)>12&&depth(8,12)<8)
      medal.material.dispose()
     }
     reliefs.add(createHash('sha256').update(new Float32Array(front)).digest('hex'))
    }
    const i=id%12,x=(i%3-1)*140,y=225-Math.floor(i/3)*150
    assert.equal(viewer.hit(.5+x/470,.5-y/660),id)
    assert.equal(wall.hit(wall.root.localToWorld(new T.Vector3(x,y,54))),id)
    if(i===0){
     let tri=0;meshes=0
     wall.root.traverseVisible(g=>{
      if(!g.isMesh)return
      if(g.isInstancedMesh)assert.equal(g.count,flag?items.length:0)
      meshes++
      tri+=(g.geometry.index?.count||g.geometry.attributes.position.count)/3*(g.count??1)
     })
     tris=Math.max(tris,tri)
     const bounds=new T.Box3().setFromObject(wall.root,true)
     assert(bounds.min.x>=-.63&&bounds.max.x<=-.18&&bounds.min.y>.25&&bounds.max.y<.89&&bounds.min.z>=-1.958&&bounds.max.z<=-1.838,'bounds '+JSON.stringify(bounds))
    }
   }
  }
  assert.equal(reliefs.size,total-111)
  viewer.page([], -1,[])
  wall.tick(1)
  assert.equal(viewer.hit(.5,.5),-1)
  viewer.page([105,27,6],27,[])
  viewer.turn(5,2);viewer.zoom(1);wall.tick(2)
  viewer.reset();wall.tick(3)
  viewer.page(last,110,beforeFlags)
  await flush();await flush()
  viewer.close();viewer.close()
  assert.deepEqual([-140,0,140].map(physical),[109,108,110])
  assert(wall.root.getObjectByName('DiabloMini'))
  const bounds=new T.Box3().setFromObject(wall.root,true)
  assert(bounds.min.z>=-1.958&&bounds.max.z<=-1.838)
  wall.update(Array(total).fill(false))
  assert.deepEqual([-140,0,140].map(physical),[0,1,2])
  assert(!wall.root.getObjectByName('DiabloMini'))
  const before=draws
  wall.tick(4)
  assert.equal(draws,before)
  assert.equal(raf,cancelled)
  console.log({lite,meshes,tris,draws})
 }
}catch(e){console.error(e.message,e.stack.split('\n').slice(1,4).map(x=>x.slice(-100)));process.exitCode=1}
finally{GLTFLoader.prototype.loadAsync=nativeLoad}
