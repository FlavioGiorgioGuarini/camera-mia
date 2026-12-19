// Node 25, no renderer, DOM, Web MIDI or generated assets.
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import * as T from 'three'
import { profiles, roliMPE, lxPresets, lxPads } from '../src/lib/profiles.ts'
import { buildLX } from '../src/lib/keys-lx.ts'
import {controlRest,keywavePitch,surface} from '../src/lib/keys-controls.ts'
import { inspectorFrame } from '../src/lib/keys-fit.ts'

// Resolve the one Vite extensionless import for Node's native TS loader.
const roli = new URL('../src/lib/keys-roli.ts', import.meta.url)
const hook = registerHooks({
  resolve(s, context, next) {
    return next(context.parentURL === roli.href && s === './profiles' ? './profiles.ts' : s, context)
  },
})
const { buildROLI, keywaveNote } = await import(roli)
hook.deregister()

const vec = () => new T.Vector3()
const bounds = node => new T.Box3().setFromObject(node, true)
const epsilon = 1e-5
const near = (a,b,what) => assert(Math.abs(a-b) < epsilon, what+' '+a+' ≠ '+b)
const black = n => [1,3,6,8,10].includes(n%12)
const empty = new Map()
const full = n => new Map([[n,1]])
const visible = node => !node || (node.visible && visible(node.parent))
const interactive = ({object:{userData:d}}) => d.kind || d.notes || d.midi != null || d.octave || d.preset
const down = new T.Vector3(0,-1,0)

function rig(id) {
  const { root,tick,dispose } = id === 'lx' ? buildLX() : buildROLI(id)
  const parts = {}
  root.traverse(o => {
    if (o.isGroup && o.userData.part) parts[o.userData.part] ??= o
  })
  function update(active=empty,cc=empty,explode=0,cover=0) {
    tick(.25,active,explode,cover,cc)
    root.updateMatrixWorld(true)
  }
  function cast(point, playable=true) {
    const ray = new T.Raycaster(point.clone().setY(2),down)
    const hit = ray.intersectObject(root,true).find(h => visible(h.object) && (!playable || interactive(h)))
    assert(hit, id+' missed ray at '+point.toArray())
    return hit
  }
  update()
  return { id,root,parts,update,cast,dispose }
}

function keys({id,parts,update,cast}) {
  const p = profiles[id]
  const notes = Array.from({length:p.keyCount},(_,i) => p.firstNote+i)
  const sheet = parts.keys.children.find(m => m.userData.kind === 'keywaves')
  const targets = []
  if (id === 'lx') {
    // Sort by actual world x to detect swapped or duplicate instance IDs.
    for (const mesh of parts.keys.children) {
      assert(mesh.isInstancedMesh)
      assert.equal(mesh.count,mesh.userData.notes.length)
      mesh.geometry.computeBoundingBox()
      for (let i=0;i<mesh.count;i++) {
        const mat = new T.Matrix4()
        mesh.getMatrixAt(i,mat)
        const point = vec().setZ(.8*mesh.geometry.boundingBox.max.z).applyMatrix4(mat)
        targets.push(mesh.localToWorld(point))
      }
    }
    targets.sort((a,b) => a.x-b.x)
    assert.equal(targets.length,notes.length)
  } else {
    assert(sheet)
    // Centres of naturals and accidentals, including the half-key end margins on RISE.
    const inset = id === 'rise' ? .5 : 0
    const width = notes.filter(n => !black(n)).length + 2*inset
    const size = sheet.geometry.boundingBox.getSize(vec())
    let white = 0
    const pitches = []
    for (const note of notes) {
      const u = (inset + white + (black(note) ? 0 : .5)) / width
      const v = black(note) ? .645 : .327
      if (!black(note)) white++
      const point = sheet.localToWorld(new T.Vector3((u-.5)*size.x,0,(.5-v)*size.z))
      const hit = cast(point)
      near(hit.uv.x,u,id+' u '+note)
      near(hit.uv.y,v,id+' v '+note)
      pitches.push(keywavePitch(id,hit.uv.x))
      targets.push(point)
    }
    let worst = 0
    for (const [i,a] of pitches.entries()) for (const [j,b] of pitches.entries()) {
      worst = Math.max(worst,100*Math.abs((b-a)-(j-i)))
    }
    assert(worst<.001,id+' glide tuning in cents '+worst)
    console.log(id,pitches.length*(pitches.length-1),'ordered glides, max error',worst.toFixed(6),'cents')
  }
  const heights = []
  for (const [i,n] of notes.entries()) {
    function height() {
      const {object,uv,instanceId,point} = cast(targets[i])
      const note = id === 'lx' ? object.userData.notes?.[instanceId] : keywaveNote(id,uv.x,uv.y)
      if (id !== 'lx') assert(object === sheet)
      assert.equal(note,n,id+' key '+n)
      return point.y*1000
    }
    const rest = height()
    heights.push(rest)
    update(full(n))
    const travel = rest-height()
    assert(travel>epsilon,id+' stationary key '+n+' (travel '+travel+' mm)')
    update()
    update() // settle the keywave release
    near(height(),rest,id+' release '+n)
  }
  for (const [i,n] of notes.entries()) {
    if (black(n)) assert(heights[i]>Math.max(heights[i-1],heights[i+1]),id+' low accidental '+n)
  }
}

function controls({id,parts,cast,update}) {
  const panel = [...parts.controls.children,...(parts.wheels?.children ?? [])]
  const pick = m => cast(m.getWorldPosition(vec())).object
  if (id !== 'lx') {
    for (const kind of ['octave','preset']) {
      const arrows = panel.filter(m => m.userData[kind])
      assert.deepEqual(arrows.map(m => pick(m).userData[kind]),kind==='preset' && id==='m' ? [] : [-1,1])
    }
    const sliders = panel.filter(m => m.userData.kind==='slider')
    assert.deepEqual(sliders.map(m => pick(m).userData.cc),id==='rise' ? roliMPE.midiModeExampleCC : [])
    if (id==='m') return
    const xy = pick(panel.find(m => m.userData.kind==='xy')).userData
    assert.deepEqual([xy.cc,xy.ccY],roliMPE.xyCC)
    const indicators = panel.filter(m => !m.visible)
    for (const cc of [...roliMPE.midiModeExampleCC,...roliMPE.xyCC]) {
      update(empty,new Map([[cc,0]]))
      const lit = indicators.filter(m => m.visible)
      assert.equal(lit.length,1,'RISE indicator '+cc)
      const pos = lit[0].position.clone()
      const slider = sliders.find(m => m.userData.cc===cc)
      if (slider) near(pos.x,slider.position.x,'RISE slider '+cc)
      update(empty,full(cc))
      assert(cc===xy.cc ? lit[0].position.x>pos.x : lit[0].position.z<pos.z,'RISE motion '+cc)
      update()
      assert(indicators.every(m => !m.visible))
    }
    // Cast through the actual lit tips, including the ends of the long
    // strips. The raised surface's UVs do not describe the active area.
    for (const node of [...sliders,panel.find(m=>m.userData.kind==='xy')]) {
      for (const v of [0,.125,.5,.875,1]) {
        const {cc,ccY,kind}=node.userData
        const positions=new Map([[cc,ccY?1-v:v]])
        if(ccY)positions.set(ccY,v)
        update(empty,positions)
        const contact=indicators.find(m=>m.visible).getWorldPosition(vec())
        const hit=cast(contact)
        assert.equal(hit.object,node)
        const point=surface(id,kind,node.worldToLocal(hit.point),1,1)
        near(point.v,v,'RISE contact Y '+cc)
        if(ccY)near(point.u,1-v,'RISE contact X '+cc)
      }
    }
    update()
    return
  }
  const {faders,buttons,knobs} = lxPresets[0]
  for (const [kind,list] of Object.entries({slider:faders,toggle:buttons,knob:knobs,wheel:[128,1]})) {
    const nodes = [...new Set(panel.filter(m => m.userData.kind===kind).map(pick))]
    // 128 is only the model's internal pitch-bend index.
    assert.deepEqual(nodes.map(m => m.userData.bend ? 128 : m.userData.cc),list,kind)
    for (const [i,cc] of list.entries()) {
      const node = nodes[i]
      const rest = node.matrix.clone()
      update(empty,new Map([[cc,0]]))
      const low = node.matrix.clone()
      update(empty,full(cc))
      assert(!node.matrix.equals(low),kind+' static '+cc)
      if(kind==='slider'){
        for(const py of [.2,1,3.8]){
          const span=surface(id,kind,vec(),py,py).spanY
          near(span,(low.elements[14]-node.matrix.elements[14])*py,'fader projected travel '+cc)
        }
      }
      if(kind!=='toggle'){
        update(empty,new Map([[cc,controlRest(id,cc)]]))
        assert(node.matrix.equals(rest),kind+' mismatch on first move '+cc)
      }
      update()
      assert(node.matrix.equals(rest),kind+' reset '+cc)
    }
  }
  const pads = [...new Set(parts.pads.children.map(pick))]
  assert.deepEqual(pads.map(m => m.userData.midi),lxPads[0])
  for (const [i,pad] of pads.entries()) {
    assert.equal(pad.userData.pad,i+1)
    const y = pad.position.y
    update(full(lxPads[0][i]))
    near(pad.position.y,y,'piano and pad must move independently')
    update(full(-(i+1)))
    assert(pad.position.y<y)
    update()
    near(pad.position.y,y,'pad release')
  }
}

function layers({id,parts,cast,update}) {
  const {keys,shell,frame,ports,board,controls,case:bag} = parts
  const unit = keys.parent
  const pose = () => Object.values(parts).map(node => node.matrixWorld.toArray())
  const home = pose()
  assert(visible(keys) && !visible(bag))
  if (board) assert(!visible(board))
  update(empty,empty,1)
  assert(visible(keys) && visible(ports) && !visible(bag))
  const above = (top,bottom) => assert(bounds(top).min.y>bounds(bottom).max.y,
    id+' exploded '+top.name+' above '+bottom.name)
  if (id==='lx') {
    above(keys,frame)
    for (const n of [controls,parts.pads,parts.wheels]) above(n,shell)
    assert(bounds(ports).max.z<bounds(shell).min.z)
    assert(bounds(keys).max.z>bounds(frame).max.z)
  } else {
    assert(visible(board))
    assert.equal(board.children.length,3)
    // The M has octave arrows on its continuous touch surface.
    if (id === 'm') assert.deepEqual(controls.matrixWorld.toArray(),keys.matrixWorld.toArray())
    const stack = [shell,frame,...board.children,...(id === 'm' ? [] : [controls]),keys]
    stack.slice(1).forEach((n,i) => above(n,stack[i]))
  }
  update()
  assert.deepEqual(pose(),home)
  const lid = bag.children.find(m => m.isGroup)
  update(empty,empty,0,.5)
  assert(visible(unit) && visible(bag) && lid.rotation.x<0)
  update(empty,empty,0,1)
  assert(!visible(keys) && visible(bag))
  near(lid.rotation.x,0,id+' lid')
  assert(bounds(bag).containsBox(bounds(unit)),id+' closed case envelope')
  const hit = cast(vec(),false)
  assert(bag.getObjectById(hit.object.id),id+' closed case ray')
  update()
  assert(visible(keys) && !visible(bag))
  assert.deepEqual(pose(),home)
}

function framing({root,update,id}){
  const fit=inspectorFrame(),camera=new T.OrthographicCamera()
  const view=new T.Matrix4(),point=vec()
  for(const [ex,cov] of [[0,0],[1,0],[0,.25],[0,.6],[0,1]]){
    update(empty,empty,ex,cov)
    for(const [ratio,yaw,pitch] of [[3.24,-.29,1.01],[1.26,1.7,-.31],[5.3,-1.47,1.51]]){
      camera.position.setFromSphericalCoords(3,Math.PI/2-pitch,yaw)
      camera.lookAt(0,0,0)
      const {x,y,half}=fit(root,camera,ratio)
      assert(Number.isFinite(half)&&half>0)
      const limit=half*1.001/1.09
      root.traverseVisible(o=>{
        if(!o.isMesh||o.isInstancedMesh)return
        view.multiplyMatrices(camera.matrixWorldInverse,o.matrixWorld)
        const p=o.geometry.attributes.position
        for(let i=0;i<p.count;i++){
          point.fromBufferAttribute(p,i).applyMatrix4(view)
          assert(Math.abs(point.x-x)<=limit&&Math.abs(point.y-y)*ratio<=limit,id+' clipped at '+ratio)
        }
      })
    }
  }
}

for (const [id,count] of Object.entries({m:24,rise:49,lx:88})) {
  const p = profiles[id]
  const model = rig(id)
  try {
    assert.equal(p.keyCount,count)
    // Exclude the hidden carrying case and use vertices for rotated connectors.
    const size = bounds(model.parts.keys.parent).getSize(vec()).multiplyScalar(1000)
    near(size.x,p.widthMM,id+' width')
    near(size.y,p.heightMM,id+' height')
    near(size.z,p.depthMM,id+' depth')
    keys(model)
    controls(model)
    layers(model)
    framing(model)
    console.log(p.name,count,'key hits + travel',size.toArray().map(Math.round).join('×'),'mm (W×H×D), controls, layers, case OK')
  } finally {
    model.dispose()
    assert.equal(model.root.children.length,0,id+' dispose')
  }
}
