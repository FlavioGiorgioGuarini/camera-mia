// Node 25 + Three. Landmark measurements come from the ROLI gallery top
// views (seaboardm_create_01 and seaboard2_01), without shipping the images.
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import * as T from 'three'
import { profiles } from '../src/lib/profiles.ts'

const roli = new URL('../src/lib/keys-roli.ts', import.meta.url)
const hook = registerHooks({
  resolve(s, context, next) {
    return next(context.parentURL === roli.href && s === './profiles' ? './profiles.ts' : s, context)
  },
})
const { buildROLI } = await import(roli)
hook.deregister()

const photos = {
  m: {
    body: [254,172,1099,594], sharp: [315,375,496,556,617,737,797,918,978,1039],
    guides: [264,377], naturals: [], ratio: 465 / 239,
  },
  rise: {
    body: [84,233,1270,532], sharp: [278,311,378,411,445,512,545,612,645,679,746,779,846,879,913,980,1013,1080,1113,1147],
    guides: [311,378], naturals: Array.from({length:29}, (_, i) => 261 + i * 33.43), ratio: 1120 / 325,
  },
}
const none = new Map()
const bounds = o => new T.Box3().setFromObject(o,true)
const part = (node,key) => node.children.find(o => o.userData.part === key)
const size = o => bounds(o).getSize(new T.Vector3()).multiplyScalar(1000)
const down = new T.Vector3(0,-1,0)

for (const id of ['m','rise']) {
  const { root,tick,dispose } = buildROLI(id)
  const { widthMM:w, depthMM:d, heightMM:h, keyCount, firstNote } = profiles[id]
  const { body:[left,back,right,front], sharp,guides,naturals,ratio } = photos[id]
  const bag = part(root,'case'), lid = bag.getObjectByName('Cover')
  const unit = root.children.find(o => o !== bag)
  const keys = part(unit,'keys'), board = part(unit,'board'), controls = part(unit,'controls')
  const ports = part(unit,'ports'), shell = part(unit,'shell')
  const sheet = keys.children.find(m => m.userData.kind === 'keywaves')
  const markers = keys.children.filter(o => o.isInstancedMesh)
  const pose = (e=0,f=0,active=none) => {
    tick(.3,active,e,f,none)
    root.updateMatrixWorld(true)
  }
  try {
    pose()
    assert.deepEqual(markers.map(m => m.count),id === 'm' ? [10] : [20,29])
    const all = new Map(Array.from({length:keyCount}, (_,i) => [firstNote+i,1]))
    let error = 0, contacts = 0
    for (const active of [none,all]) {
      pose(0,0,active)
      for (const [j,mesh] of markers.entries()) {
        const samples = j ? naturals : sharp
        mesh.geometry.computeBoundingBox()
        const half = mesh.geometry.boundingBox.max
        for (const [k,pixel] of samples.entries()) {
          const matrix = new T.Matrix4()
          mesh.getMatrixAt(k,matrix)
          matrix.premultiply(mesh.matrixWorld)
          const centre = new T.Vector3().setFromMatrixPosition(matrix)
          const x = (pixel-left)/(right-left)*w - w/2
          error = Math.max(error,Math.abs(centre.x*1000-x))
          if (!j) {
            for (const [index,p] of guides.entries()) {
              const endpoint = new T.Vector3(0,0,(index ? 1 : -1)*half.z).applyMatrix4(matrix)
              const z = (p-back)/(front-back)*d - d/2
              error = Math.max(error,Math.abs(endpoint.z*1000-z))
            }
          }
          // Check both ends of each tactile strip as well as its centre.
          for (const f of [-.9,0,.9]) {
            const point = new T.Vector3(0,0,f*half.z).applyMatrix4(matrix)
            const surface = new T.Raycaster(point.clone().setY(.1),down).intersectObject(sheet)[0]
            assert(surface && Math.abs(point.y-surface.point.y)<.000275,id+' detached guide '+k)
            contacts++
          }
        }
      }
    }
    assert(error < 1,id+' marker displacement from photograph '+error+' mm')
    pose(1)
    for (const socket of ports.children) assert(!bounds(socket).intersectsBox(bounds(shell)),socket.name)
    if (id === 'm') {
      assert(controls.matrixWorld.equals(keys.matrixWorld))
    }
    // Fast switches between explode and cover use complementary damping
    // values. No raised rim or handle should pass through the instrument.
    let samples = 0
    const vertex = new T.Vector3()
    for (const direction of [1,-1]) {
      for (let i=0;i<=100;i++) {
        const f = direction > 0 ? i/100 : 1-i/100
        pose(1-f,f)
        if (!bag.visible) continue
        assert(!board.visible && !keys.position.y,id+' case overlaps exploded parts')
        const envelope = bounds(unit)
        lid.traverse(m => {
          if (!m.isMesh) return
          const positions = m.geometry.attributes.position
          for (let k=0;k<positions.count;k++) {
            vertex.fromBufferAttribute(positions,k).applyMatrix4(m.matrixWorld)
            if (envelope.containsPoint(vertex)) assert.fail(id+' lid intersects instrument at '+f)
          }
        })
        if (bag.position.y === 0) {
          assert(bounds(lid).min.y >= 0,id+' lid or handle below floor')
          if (id === 'rise') assert(!bounds(lid.getObjectByName('Handle')).intersectsBox(envelope))
        }
        samples++
      }
    }
    // Include a direct jump to the closed pose as in reduced motion mode.
    pose(1)
    pose(0,1)
    assert(bounds(bag).containsBox(bounds(unit)))
    const floor = bag.children.find(m => m.isMesh)
    const base = size(floor)
    assert(Math.abs(base.x/base.z - ratio) < .035,id+' case silhouette')
    const gap = (bounds(lid).min.y - bounds(unit).max.y) * 1000
    assert(gap > .25 && gap < 1.5,id+' lid clearance '+gap)
    assert(Math.abs(bounds(floor).max.y-bounds(unit).min.y)<1e-6,id+' floating instrument')
    assert(size(unit).distanceTo(new T.Vector3(w,h,d)) < .001)
    let meshes = 0, triangles = 0
    root.traverseVisible(m => {
      if (!m.isMesh) return
      meshes++
      triangles += (m.geometry.index?.count ?? m.geometry.attributes.position.count)/3
    })
    console.log(id,contacts,'contacts, max landmark delta',error.toFixed(2),'mm,',samples,
      'case poses, min gap',gap.toFixed(2),'mm, closed',meshes,'meshes,',triangles,'triangles')
  } finally { dispose() }
}
