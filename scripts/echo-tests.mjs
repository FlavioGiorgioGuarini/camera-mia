import assert from 'node:assert/strict'
const T=await import('three')
const {history,lightOptions,light,choirOptions,track,gesture,at}=await import('../src/lib/crossing/echo-logic.ts')
const {phrases}=await import('../src/lib/crossing/echo-copy.ts')
const {create:roofs}=await import('../src/lib/crossing/echo-13.ts'),{create:station}=await import('../src/lib/crossing/echo-14.ts'),{create:choir}=await import('../src/lib/crossing/echo-15.ts')
const labels=['it','en','fr','es','pt-BR','ru','uk','ar','he','sw','pl','zh-Hans','ko','ja'].map(phrases)
assert.equal(new Set(labels).size,14)
for(const l of labels){assert.equal(l.length,20);assert(l.every(v=>v.trim().length))}
const enumerate=(opts,path=[],n=0)=>{
  const choices=opts(path)
  if(!choices.length){
    assert.deepEqual(history(path,opts),path)
    if(opts===lightOptions){assert.equal(path.length,4);assert(Math.min(...light(path))>=2)}
    else assert.equal(path.length,6)
    return 1
  }
  for(const i of choices)n+=enumerate(opts,[...path,i])
  return n
}
const lightPaths=enumerate(lightOptions),choirPaths=enumerate(choirOptions)
assert.equal(choirPaths,90)
assert.deepEqual(history([1,1,1],lightOptions),[1])
assert.deepEqual(history([0,0,0],choirOptions),[0,0])
for(const x of [undefined,[[0,3.45],[2.35,-4.5]],[[0,3.45],[0,NaN]],Array(999).fill([0,3.45])])assert.deepEqual(track(x),[])
assert.deepEqual(at([[0,0],[1,1]],1/24),[.5,.5])
assert(gesture(0,4,0,false).late&&!gesture(0,4,1,false).late)
const metrics=[]
function game(factory,touch,raw){
  let checkpoint,done=0,hud=[],clock=0
  const w={
    high:!touch,touch,lang:touch?'ja':'it',mild:false,reduced:touch,
    scene:new T.Scene(),camera:new T.PerspectiveCamera(touch?79:68,touch?390/844:1.6,.01,350),pos:new T.Vector3(),eye:1.64,
    music(){},sound(){},say(){},hud(...content){hud=content},
    done(){done++},checkpoint(p){checkpoint=structuredClone(p)},
    move(f,can,walk){
      const x=w.pos.x+f.right*walk*f.dt,z=w.pos.z-f.forward*walk*f.dt
      if(can(x,z))w.pos.set(x,0,z)
    }
  }
  const level=factory(w,raw)
  const frame=(overrides={})=>level.tick({dt:.05,time:clock+=.05,forward:0,right:0,...overrides})
  const wait=(n,f={})=>{for(let i=0;i<n;i++)frame(f)}
  const press=()=>frame({pressed:true})
  const choose=(k)=>{assert(w.actions?.[k]);w.actions[k].run();frame()}
  const verify=()=>{
    level.pause?.();wait(2);frame({skip:true});wait(2)
    assert.equal(done,1)
    w.scene.updateMatrixWorld()
    let meshes=0
    w.scene.traverse(o=>{assert(o.matrixWorld.elements.every(Number.isFinite));if(o.isMesh)meshes++})
    metrics.push(meshes)
    level.dispose?.();return checkpoint
  }
  frame()
  return {w,frame,wait,press,choose,verify,save:()=>checkpoint,hud:()=>hud}
}
for(const touch of [false,true]){
  const a=game(roofs,touch)
  for(const row of [[],[0,1,1],[0],[0]]){
    for(const k of row)a.choose(k)
    a.press();a.wait(21)
  }
  assert.deepEqual(a.verify().trace,{district:1})
  game(roofs,touch,a.save()).verify()
  const b=game(station,touch)
  b.press();b.wait(204);assert.equal(b.save(),undefined)
  b.press();b.wait(47,{forward:1});b.wait(14,{right:-1});b.press()
  assert(b.save()?.path.length>25)
  const b2=game(station,touch,b.save())
  for(const g of [b,b2]){
    g.wait(47,{forward:1});g.wait(14,{right:1});g.wait(15);g.press()
    assert.deepEqual(g.verify().trace,{rail:1})
  }
  game(station,touch,b.save()).verify()
  const c=game(choir,touch)
  c.choose(0);c.press();assert.equal(c.save(),undefined)
  for(let turn=0;turn<6;turn++){
    if(turn)c.choose(0)
    for(let i=0;i<80&&c.hud()[2]==='♪';i++)c.frame()
    c.press()
    assert.equal(c.save().choir.length,turn+1)
  }
  assert.deepEqual(c.verify().trace,{choir:2})
  game(choir,touch,c.save()).verify()
}
console.log({lightPaths,choirPaths,locales:labels.length,levelSimulations:metrics.length,sceneMeshCounts:metrics})
