// LX88+ mechanical checks in Node 25, using Three matrices and triangles.
// The top-view markers are estimates from the product photo at 1500 px.
import assert from 'node:assert/strict'
import * as T from 'three'
import {buildLX} from '../src/lib/keys-lx.ts'
import {lxPads,lxPresets,profiles} from '../src/lib/profiles.ts'

const {root,tick,padMap,dispose}=buildLX()
const part=id=>root.getObjectByName(id)
const keys=part('keys'), frame=part('frame'), controls=part('controls'), unit=keys.parent
const bag=part('case'),lid=bag.getObjectByName('Cover')
const {widthMM:w,depthMM:d,heightMM:h,keyCount,firstNote}=profiles.lx
const empty=new Map(), all=new Map(Array.from({length:keyCount},(_,i)=>[i+firstNote,1]))
function pose(notes=empty,cc=empty,e=0,f=0){
  tick(.4,notes,e,f,cc)
  root.updateMatrixWorld(true)
}
const vector=()=>new T.Vector3()
const space=o=>new T.Box3().setFromObject(o,true)
const mm=o=>o.getWorldPosition(vector()).multiplyScalar(1000)
const x=pixel=>(pixel-750)*w/1468, z=pixel=>(pixel-573.5)*d/315
const near=(a,b,tolerance=.001)=>assert(Math.abs(a-b)<tolerance,a+' vs '+b)
function vertices(m,visit){
  const p=m.geometry.getAttribute('position'),matrix=new T.Matrix4(),v=vector()
  for(let i=0;i<(m.isInstancedMesh?m.count:1);i++){
    if(m.isInstancedMesh)m.getMatrixAt(i,matrix)
    if(m.isInstancedMesh)matrix.premultiply(m.matrixWorld)
    else matrix.copy(m.matrixWorld)
    for(let n=0;n<p.count;n++)visit(v.fromBufferAttribute(p,n).applyMatrix4(matrix),i)
  }
}
try {
  pose()
  const envelope=space(unit)
  near(envelope.getSize(vector()).multiplyScalar(1000).distanceTo(new T.Vector3(w,h,d)),0)
  const sharps=[88,135,167,214,244.5,275.5,322,354,400.5,431,461.5,508.5,539.5,586.5,616.5,647.5,
    694.5,726.5,773.5,804,834.5,881.5,913,959.5,990,1020.5,1066.5,1098.5,1145,1175.5,1206,1253,1285,1332,1362.5,1393]
  const landmarks=new Map(),pivots=new Map()
  for(const m of keys.children)for(const [i,note] of m.userData.notes.entries()){
    const matrix=new T.Matrix4()
    m.getMatrixAt(i,matrix)
    pivots.set(note,vector().setFromMatrixPosition(matrix))
  }
  let naturals=0,raised=0
  for(const n of all.keys()){
    const pixel=[1,3,6,8,10].includes(n%12)?sharps[raised++]:71+26.65*naturals++
    landmarks.set(n,Math.abs(pivots.get(n).x-x(pixel)))
  }
  assert.deepEqual([naturals,raised,pivots.size],[52,36,88])
  const maxDelta=Math.max(...landmarks.values())
  assert(maxDelta<1.6,'key centre delta '+maxDelta)
  const bed=frame.children.map(m=>space(m))
  let gap=Infinity
  for(const strength of [0,.001,.25,.5,.75,1]){
    pose(new Map([...all].map(([n])=>[n,strength])))
    for(const m of keys.children){
      const matrix=new T.Matrix4()
      for(const [i,note] of m.userData.notes.entries()){
        m.getMatrixAt(i,matrix)
        assert(vector().setFromMatrixPosition(matrix).equals(pivots.get(note)),'pivot '+note)
      }
      vertices(m,(v,i)=>{
        for(const support of bed)if(support.containsPoint(v))assert.fail('frame touches key '+m.userData.notes[i])
        if(v.z>.11)gap=Math.min(gap,v.y*1000)
      })
    }
  }
  const floor=Math.max(...bed.filter(b=>b.min.z<=.12&&b.max.z>=.12).map(b=>b.max.y*1000))
  gap-=floor
  assert(gap>.35&&gap<1,'front clearance '+gap)
  // The keyboard must clear the front rail before sliding forwards, even
  // if MIDI holds the chord or the release is still visible at high refresh.
  const rail=bed.find(b=>b.min.z>.128)
  let samples=0
  function checkRail(){
    samples++
    for(const mesh of keys.children){
      let low=Infinity,front=-Infinity
      vertices(mesh,v=>{low=Math.min(low,v.y);front=Math.max(front,v.z)})
      assert(front<rail.min.z||low>rail.max.y,'keybed crosses rail at '+keys.position.z)
    }
  }
  for(let i=0;i<=100;i++){pose(all,empty,i/100);checkRail()}
  for(const hz of [30,60,90,120,144,240]){
    pose(all)
    for(let i=1;i<=Math.ceil(hz*.05);i++){
      tick(1/hz,empty,1-Math.exp(-10*i/hz),0,empty)
      root.updateMatrixWorld(true)
      checkRail()
    }
  }
  const black=keys.children.find(m=>m.userData.notes.includes(22)).geometry
  const corners=new Map(),{position,normal}=black.attributes
  for(let i=0;i<position.count;i++){
    const vertex=vector().fromBufferAttribute(position,i).toArray().join('/')
    const surface=vector().fromBufferAttribute(normal,i)
    near(surface.length(),1)
    if(corners.has(vertex))assert(surface.distanceTo(corners.get(vertex))<.001,'faceted black key')
    corners.set(vertex,surface)
  }
  assert(corners.size<position.count)
  pose()
  const wheels=part('wheels').children.filter(m=>m.userData.kind==='wheel')
  assert.equal(wheels.length,2)
  let minRib=Infinity,maxRib=-Infinity
  for(const wheel of wheels){
    const hub=wheel.getWorldPosition(vector()),trim=wheel.children[0],local=new T.Matrix4()
    const distance=dir=>new T.Raycaster(hub,dir).intersectObject(part('shell'),true)[0].distance
    const width=Math.min(distance(vector().set(1,0,0)),distance(vector().set(-1,0,0)))
    const radius=Math.min(distance(vector().set(0,0,1)),distance(vector().set(0,0,-1)))
    // Axial and radial limits bound every angle of the physical wheel.
    for(const layer of [wheel,trim])vertices(layer,v=>{
      assert(Math.abs(v.x-hub.x)<width&&Math.hypot(v.y-hub.y,v.z-hub.z)<radius)
    })
    assert.equal(trim.count,8)
    for(const setting of [0,.5,1]){
      pose(empty,new Map([[wheel.userData.cc??128,setting]]))
      for(let i=0;i<trim.count;i++){
        trim.getMatrixAt(i,local)
        const n=vector().setFromMatrixPosition(local).normalize().applyQuaternion(wheel.quaternion)
        const ray=new T.Raycaster(hub.clone().addScaledVector(n,.08),n.negate())
        const raised=(ray.intersectObject(wheel,false)[0].distance-ray.intersectObject(trim)[0].distance)*1000
        minRib=Math.min(minRib,raised);maxRib=Math.max(maxRib,raised)
      }
    }
  }
  assert(minRib>.3&&maxRib<.6,'grip must contact the wheel and remain exposed')
  console.log('LX88+ rail clearance',samples,'poses, rib projection',minRib.toFixed(3),maxRib.toFixed(3),'mm')
  pose()
  const driven=kind=>controls.children.filter(m=>m.userData.kind===kind)
  for(const [i,fader] of driven('slider').entries())near(mm(fader).x,x([413,441,470,499,528,557,585,614,643][i]))
  for(const [i,pot] of driven('knob').entries()){
    near(mm(pot).x,x([870,904,939,974,887,922,957,991][i]))
    near(mm(pot).z,z(i<4?435:467))
  }
  const rings=driven('toggle').filter(m=>m.position.y<67)
  assert.deepEqual(rings.map(m=>m.userData.cc),lxPresets[0].buttons)
  // The keyboard may sleep between a control event and the LED timeout.
  // Read the actual segments, including the three idle dashes.
  const led=controls.children.find(m=>m.isInstancedMesh&&m.count===21&&m.instanceColor)
  const bits=()=>Array.from({length:3},(_,n)=>{
    let mask=0
    for(let i=0;i<7;i++)if(led.instanceColor.getX(7*n+i)>.5)mask|=1<<i
    return mask
  })
  const cc=new Map([[rings[0].userData.cc,1]])
  assert.equal(tick(.016,empty,0,0,cc,500),1800)
  assert.deepEqual(bits(),[6,91,7])
  assert.equal(tick(.001,empty,0,0,cc,1799),1800)
  cc.set(rings[0].userData.cc,64/127)
  assert.equal(tick(.001,empty,0,0,cc,1799),3099)
  assert.equal(tick(.001,empty,0,0,cc,1800),3099)
  assert.deepEqual(bits(),[0,125,102])
  assert.equal(tick(.001,empty,0,0,cc,3099),0)
  assert.deepEqual(bits(),[64,64,64])
  const restored=buildLX(cc)
  try{
    restored.padMap(2,false)
    assert.equal(restored.tick(.016,empty,0,0,cc,0),0)
    restored.padMap(1)
    assert(restored.tick(.016,empty,0,0,cc,0)>0)
  }finally{restored.dispose()}
  for(const [v,color] of [[0,0x060609],[1,0x36fa65],[126,0x36fa65],[127,0xee2726]]){
    pose(empty,new Map(lxPresets[0].buttons.map(cc=>[cc,v/127])))
    for(const m of rings)assert.equal(m.material.color.getHex(),color)
  }
  const pads=part('pads').children.filter(m=>m.position.y<68)
  assert.equal(pads.length,8)
  for(const [i,notes] of lxPads.entries()){
    padMap(i)
    const color=[0x36fa65,0xff8024,0xffea38,0xee2726][i]
    for(const [k,pad] of pads.entries()){
      near(mm(pad).x,x([1057,1101,1144,1187][k%4]))
      near(mm(pad).z,z(k<4?494:451))
      assert.equal(pad.userData.midi,notes[k])
      assert.equal(pad.material.color.getHex(),color)
      pose(new Map([[-1-k,1]]))
      assert.notEqual(pad.material.color.getHex(),color)
      pose()
      assert.equal(pad.material.color.getHex(),color)
    }
  }
  let poses=0
  const inside=envelope.clone().expandByScalar(-1e-6)
  for(const direction of [1,-1])for(let i=0;i<=100;i++){
    const f=direction===1?i/100:1-i/100
    pose(empty,empty,1-f,f)
    if(!bag.visible)continue
    assert(keys.position.length()===0&&part('shell').position.length()===0)
    bag.traverse(m=>{
      if(!m.isMesh)return
      vertices(m,p=>{if(inside.containsPoint(p))assert.fail('case collision at '+f)})
    })
    poses++
  }
  pose(empty,empty,1,0)
  pose(empty,empty,0,1)
  assert(!unit.visible&&bag.visible&&space(bag).containsBox(envelope))
  // Raycast the undersides at every knob; a closed solid block would fail.
  for(const m of driven('knob')){
    const p=m.getWorldPosition(vector()).setY(h/1000)
    const hit=new T.Raycaster(p,new T.Vector3(0,1,0)).intersectObject(lid,true)[0]
    assert(hit)
    near(hit.distance*1000,4)
  }
  let triangles=0
  bag.traverse(m=>{
    if(m.isMesh)triangles+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3*(m.count??1)
  })
  assert(triangles<6000)
  console.log('LX88+ 88 pivots × 6 strengths, max photo delta',maxDelta.toFixed(2),'mm, key gap',gap.toFixed(2),
    'mm, 36 CC states, 32 pad LEDs,',poses,'case poses, lid gap 4 mm,',triangles,'case triangles')
} finally {dispose()}
