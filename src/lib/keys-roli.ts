import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { profiles, roliMPE } from './profiles'
import { ribbon } from './keys-controls.ts'

// Product sizes, landmark ratios and finishes from ROLI's own galleries:
// https://roli.com/us/product/seaboard-m and https://roli.com/eu/product/seaboard-2
// https://roli.com/us/product/seaboard-m-snapcase
// https://roli.com/uk/product/seaboard-2-soft-case
// Controls: https://roli.com/us/manuals/seaboard-m and https://roli.com/us/manuals/seaboard-2
// Pressure sensor cutaway: https://patents.google.com/patent/GB2515286A/en, figs. 1–2.
// Rounded profiles, travel under pressure, case fit and finishing are visual estimates.
type Model = 'm' | 'rise'
type Values = ReadonlyMap<number, number>
type Layer = 'keys' | 'controls' | 'ports' | 'board' | 'shell' | 'frame' | 'case'
const { clamp, smoothstep } = T.MathUtils
const diatonic = [0, 2, 4, 5, 7, 9, 11]
const hasSharp = [true, true, false, true, true, true, false]
const noteAt = (i: number) => 12 * Math.floor(i / 7) + diatonic[i % 7]
const keyUnits = (id: Model, u: number) => id === 'm' ? u * 14 : u * 30 - .5

// The touch field has one coordinate system for picking, moulding and movement.
// u increases from left to right, v from the player's edge to the back ribbon.
export function keywaveNote(id: Model, u: number, v: number) {
  const x = keyUnits(id, u)
  const n = clamp(Math.floor(x), 0, id === 'm' ? 13 : 28)
  const j = Math.round(x) - 1
  const raised = v >= .42 && j >= 0 && j < (id === 'm' ? 13 : 28)
    && hasSharp[j % 7] && Math.abs(x - (j + 1)) < .31
  return profiles[id].firstNote + (raised ? noteAt(j) + 1 : noteAt(n))
}

const material = (color: number, metalness = 0, roughness = .58) =>
  new T.MeshStandardMaterial({ color, metalness, roughness })

function group(parent: T.Group, part: Layer, name: string) {
  const g = new T.Group()
  g.userData.part = part
  g.name = name
  parent.add(g)
  return g
}
function place<G extends T.BufferGeometry>(g: T.Group, geometry: G, mat: T.Material, x: number, y: number, z: number) {
  const m = new T.Mesh(geometry, mat)
  m.position.set(x, y, z)
  g.add(m)
  return m
}
function box(g: T.Group, mat: T.Material, w: number, h: number, d: number,
             x: number, y: number, z: number, r = 0) {
  return place(g, r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d), mat, x, y, z)
}
// A broad corner in plan and a shallower roll in section. Flattening the
// moulding also rounds the corners of thin plates without adding segments.
function plate(g: T.Group, mat: T.Material, w: number, h: number, d: number,
               x: number, y: number, z: number, r: number) {
  const height = Math.max(h, r * 2)
  const geo = new RoundedBoxGeometry(w, height, d, 2, r)
  return place(g, geo.scale(1, h / height, 1), mat, x, y, z)
}
function face(g: T.Group, mat: T.Material, w: number, d: number, x: number, y: number, z: number) {
  const m = place(g, new T.PlaneGeometry(w, d), mat, x, y, z)
  m.rotation.x = -Math.PI / 2
  return m
}
function disc(g: T.Group, mat: T.Material, r: number, x: number, y: number, z: number) {
  const m = place(g, new T.CircleGeometry(r, 24), mat, x, y, z)
  m.rotation.x = -Math.PI / 2
  return m
}
// Silkscreen and pad marks drawn locally, no imported images or font requests.
function decal(g: T.Group, w: number, d: number, x: number, y: number, z: number,
               paint: (ctx: CanvasRenderingContext2D) => void, color = '#eff2f5') {
  if (typeof document === 'undefined') return
  const canvas = document.createElement('canvas')
  canvas.width = Math.ceil(w * 7)
  canvas.height = Math.ceil(d * 7)
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.scale(canvas.width / w, canvas.height / d)
  ctx.translate(w / 2, d / 2)
  ctx.fillStyle = ctx.strokeStyle = color
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineCap = ctx.lineJoin = 'round'
  ctx.lineWidth = .75
  paint(ctx)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const m = face(g, new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }), w, d, x, y, z)
  m.raycast = () => {}
  return m
}
function grain(mat: T.MeshStandardMaterial, repeats: number, amount: number, weave = 0) {
  const side = 128
  const buf = new Uint8Array(side * side * 4)
  let seed = 113
  for (let i = 0; i < buf.length; i += 4) {
    seed = Math.imul(1664525, seed) + 1013904223 | 0
    const warp = (i >> 3) & 1, weft = (i >> 10) & 1
    buf[i] = buf[i + 1] = buf[i + 2] = 255 - ((seed >>> 24) % amount) - (warp ^ weft) * weave
    buf[i + 3] = 255
  }
  const map = new T.DataTexture(buf, side, side)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(repeats, repeats * .4)
  map.generateMipmaps = true
  map.minFilter = T.LinearMipMapLinearFilter
  map.magFilter = T.LinearFilter
  map.needsUpdate = true
  mat.map = map
  return mat
}

function keywaves(keys: T.Group, id: Model, w: number, d: number, base: number) {
  const { keyCount: count, firstNote } = profiles[id]
  const mini = id === 'm'
  const units = mini ? 14 : 30
  const cols = units * 14, rows = 40
  const grid = new T.PlaneGeometry(w, d, cols, rows)
  grid.rotateX(-Math.PI / 2)
  const { uv, position: pos } = grid.attributes
  const tint = new T.BufferAttribute(new Float32Array(pos.count * 3), 3)
  grid.setAttribute('color', tint)
  const rest = new Float32Array(pos.count)
  // Two overlapping shoulders deform independently. A held sharp must not
  // cut a vertical seam into the adjacent natural when two notes overlap.
  const white = new Uint8Array(pos.count), black = new Uint8Array(pos.count)
  const low = new Float32Array(pos.count), high = new Float32Array(pos.count)
  const travel = [mini ? 1.53 : 1.78, mini ? 2.19 : 2.42]
  const relief = mini ? 4.9 : 5.55
  const light = new Float32Array(pos.count)
  for (let i = 0; i < pos.count; i++) {
    const u = uv.getX(i), v = uv.getY(i)
    const x = keyUnits(id, u), f = x - Math.floor(x)
    const edge = smoothstep(x, 0, .37) * smoothstep((mini ? 14 : 29) - x, 0, .37)
    const ribbons = smoothstep(v, .126, .227) * (1 - smoothstep(v, .8, .89))
    const natural = 1 - smoothstep(Math.abs(f - .5), .18, .488)
    const before = Math.round(x) - 1
    const sharp = before >= 0 && before < (mini ? 13 : 28) && hasSharp[before % 7]
    const dx = Math.abs(x - Math.round(x))
    const ramp = sharp ? smoothstep(v, .422, .5) : 0
    const shoulder = ramp * (1 - smoothstep(dx, .19, .39))
    white[i] = keywaveNote(id, u, 0) - firstNote
    if (sharp) black[i] = noteAt(before) + 1
    low[i] = edge * ribbons * natural * (1 - shoulder)
    high[i] = edge * ribbons * ramp * (1 - smoothstep(dx, .115, .336))
    const wave = .45 * low[i] + high[i]
    // Soft rolled outer lip, then flat upper and lower glide ribbons.
    const inset = Math.min(w * Math.min(u, 1-u), d * Math.min(v, 1-v))
    const roll = 1 - smoothstep(inset, 0, mini ? 2.8 : 4)
    if (inset < 4) {
      const px = pos.getX(i), pz = pos.getZ(i)
      const ex = Math.max(0, Math.abs(px) - w / 2 + 4)
      const ez = Math.max(0, Math.abs(pz) - d / 2 + 4)
      const scale = 4 / Math.hypot(ex, ez)
      if (scale < 1) {
        pos.setX(i, px - Math.sign(px) * ex * (1 - scale))
        pos.setZ(i, pz - Math.sign(pz) * ez * (1 - scale))
      }
    }
    rest[i] = relief * wave - roll * (mini ? .53 : .16)
    pos.setY(i, rest[i])
    // Soft self-occlusion below the ledge and between crests.
    const valley = ribbons * edge * (1 - smoothstep(low[i] + high[i], .04, .85))
    const heel = sharp ? (1 - smoothstep(dx, .14, .41)) * (1 - smoothstep(Math.abs(v-.445), .01, .058)) : 0
    const shade = (.79 + .18 * low[i] + .31 * high[i]) * (1 - .82 * valley) * (1 - .76 * heel) + .11 * roll
    light[i] = shade
    tint.setXYZ(i, shade, shade, shade)
  }
  grid.computeVertexNormals()
  const n = grid.attributes.normal
  const stride = cols + 1
  function normals() {
    // Same finite differences at rest and in motion so releasing the last
    // note restores the original highlights across the entire sheet.
    for (let i = stride; i < pos.count - stride; i++) {
      if (i % stride === 0 || i % stride === cols) continue
      const dx = (pos.getY(i - 1) - pos.getY(i + 1)) * cols / (2 * w)
      const dz = (pos.getY(i - stride) - pos.getY(i + stride)) * rows / (2 * d)
      const inv = 1 / Math.sqrt(1 + dx * dx + dz * dz)
      n.setXYZ(i, dx * inv, inv, dz * inv)
    }
  }
  normals()
  for (const attr of [pos,tint,n]) if (attr instanceof T.BufferAttribute) attr.setUsage(T.DynamicDrawUsage)
  grid.computeBoundingBox()
  const rubber = new T.MeshPhysicalMaterial({
    color: 0x1d1b1b, roughness: .57, specularIntensity: .28, vertexColors: true,
  })
  grain(rubber, mini ? 7 : 14, 32)
  const surface = place(keys, grid, rubber, 0, base, 0)
  surface.name = 'Keywaves'
  surface.userData.kind = 'keywaves'
  surface.userData.part = 'keys'
  surface.receiveShadow = true

  // Individual tactile guides sit on the key crests. Picking always passes to
  // the single compliant sheet, keeping slide coordinates continuous.
  const markers: { inst: T.InstancedMesh, notes: number[], height: number, dip: number }[] = []
  for (const sharps of [true, false]) {
    if (mini && !sharps) continue
    const notes: number[] = [], xs: number[] = []
    for (let k = 0; k < (mini ? 14 : 29); k++) {
      if (sharps && (!hasSharp[k % 7] || k === 28)) continue
      notes.push(noteAt(k) + Number(sharps))
      xs.push(((k + (sharps ? 1 : .5) + (mini ? 0 : .5)) / units - .5) * w)
    }
    const len = d * (sharps ? (mini ? .273 : .285) : .18)
    const inst = new T.InstancedMesh(new RoundedBoxGeometry(mini ? 1.09 : 1, .56, len, 1, .28),
      material(sharps ? 0xb7b5b2 : 0x111112, 0, .51), notes.length)
    inst.instanceMatrix.setUsage(T.DynamicDrawUsage)
    const height = base + (sharps ? relief : .45 * relief) + .05
    const matrix = new T.Matrix4()
    for (let i = 0; i < notes.length; i++) {
      inst.setMatrixAt(i, matrix.makeTranslation(xs[i], height, d * (sharps ? -.15 : .173)))
    }
    inst.raycast = () => {}
    keys.add(inst)
    markers.push({ inst, notes, height, dip: travel[Number(sharps)] })
  }
  const velocity = new Float32Array(count)
  return (dt: number, active: Values) => {
    let changed = false
    for (let i = 0; i < count; i++) {
      const target = clamp(active.get(firstNote + i) ?? 0, 0, 1)
      const delta = target - velocity[i]
      if (Math.abs(delta) < .00001) continue
      velocity[i] = Math.abs(delta) < .005 ? target :
        velocity[i] + delta * (1 - Math.exp(-(delta > 0 ? 105 : 38) * dt))
      changed = true
    }
    if (!changed) return
    for (let i = 0; i < pos.count; i++) {
      const a = velocity[white[i]] * low[i]
      const b = velocity[black[i]] * high[i]
      pos.setY(i, rest[i] - a * travel[0] - b * travel[1])
      const energy = a + b
      tint.setXYZ(i, light[i] + .6 * energy, light[i] + 19 * energy, light[i] + 10 * energy)
    }
    normals()
    pos.needsUpdate = tint.needsUpdate = n.needsUpdate = true
    for (const { inst, notes, height, dip } of markers) {
      for (let i = 0; i < notes.length; i++) {
        inst.instanceMatrix.array[i * 16 + 13] = height - velocity[notes[i]] * dip
      }
      inst.instanceMatrix.needsUpdate = true
    }
  }
}

function controls(g: T.Group, frame: T.Group, id: Model, top: number) {
  const edge = material(0x080808, .13, .44)
  const pad = new T.MeshPhysicalMaterial({color:0x222020, roughness:.62, specularIntensity:.32})
  const white = new T.MeshBasicMaterial({ color: 0xbbbaba })
  const green = new T.MeshBasicMaterial({ color: 0x86ffcc })
  const mini = id === 'm'
  function button(x: number, z: number, w: number, d: number) {
    plate(g, edge, w, 2.3, d, x, top - 1.04, z, 3.9)
    return plate(g, pad, w - 1.2, 2.4, d - 1.2, x, top - .8, z, 3.3)
  }
  function arrow(x: number, z: number, sign: number, kind: 'octave' | 'preset') {
    const m = face(g, new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), mini ? 13 : 17, 12, x, top + .62, z)
    m.userData[kind] = sign
    decal(g, 6, 6, x, top + .68, z, ctx => {
      ctx.lineWidth = mini ? .45 : .78
      ctx.beginPath()
      if (kind === 'octave' && !mini) {
        ctx.moveTo(-1.3, 0)
        ctx.lineTo(1.3, 0)
        if (sign > 0) { ctx.moveTo(0, -1.3); ctx.lineTo(0, 1.3) }
      } else {
        ctx.moveTo(-.6 * sign, -1.25)
        ctx.lineTo(.65 * sign, 0)
        ctx.lineTo(-.6 * sign, 1.25)
      }
      ctx.stroke()
    })
  }
  if (mini) {
    arrow(-130.5, -58.3, -1, 'octave')
    arrow(130.5, -58.3, 1, 'octave')
    return () => {}
  }
  // Coordinates from the official RISE 2 top view scaled to the 834 mm body.
  const x = -362.5
  decal(frame, 12, 16, -394, top + .2, -82.5, ctx => {
    ctx.beginPath(); ctx.moveTo(-4, -5.8)
    ctx.bezierCurveTo(6, -7, 5.2, 2.2, -.8, 2.2)
    ctx.lineTo(-3.2, 2.2); ctx.moveTo(-1.1, 2.2)
    ctx.bezierCurveTo(1.1, 2.3, .9, 6.1, 4.5, 6)
    ctx.lineWidth = 1.5; ctx.stroke()
  })
  for (const sign of [-1, 1]) {
    const z = sign < 0 ? -77 : 71.4
    button(x + 11.6, z, 39.5, 14.6)
    const kind = sign < 0 ? 'preset' : 'octave'
    arrow(x, z, -1, kind)
    arrow(x + 23.2, z, 1, kind)
  }
  const xc = x - 23.4
  disc(g, edge, 7.7, xc, top + .3, 71.4)
  disc(g, pad, 6.9, xc, top + .4, 71.4)
  disc(g, green, .86, xc, top + .55, 71.4)
  const faders = roliMPE.midiModeExampleCC.map((cc, i) => {
    const fx = x + (i - 1) * 23.5
    const m = button(fx, ribbon.center, 15.7, 61.5)
    m.userData = { kind: 'slider', cc }
    m.name = ['Glide', 'Slide', 'Press'][i]
    decal(g, 9, 7, fx, top + .5, -55.6, ctx => {
      if (i === 2) {
        ctx.beginPath(); ctx.arc(0, 0, 1.37, 0, 2 * Math.PI); ctx.stroke()
        ctx.beginPath(); ctx.arc(0, 0, .45, 0, 2 * Math.PI); ctx.fill()
        return
      }
      if (i === 1) ctx.rotate(Math.PI / 2)
      for (const a of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(a * .7, -1)
        ctx.lineTo(a * 1.7, 0); ctx.lineTo(a * .7, 1); ctx.stroke()
      }
    })
    const line = face(g, white, 1.03, ribbon.length, fx, top + .58, ribbon.end-ribbon.length/2)
    const tip = face(g, green, 7, 1.62, fx, top + .61, -27.1)
    line.raycast = tip.raycast = () => {}
    tip.visible = false
    return { cc, tip }
  })
  const xy = button(x, 32, 63, 48.6)
  xy.userData = { kind: 'xy', cc: roliMPE.xyCC[0], ccY: roliMPE.xyCC[1] }
  decal(g, 61, 47, x, top + .55, 32, ctx => {
    ctx.beginPath()
    ctx.arc(0, 0, 1.45, 0, 2 * Math.PI); ctx.fill()
    for (let i = 0; i < 4; i++) {
      const px = i % 2 ? 16.4 : 23.4
      ctx.beginPath(); ctx.moveTo(px - 1, -.92)
      ctx.lineTo(px, 0); ctx.lineTo(px - 1, .92)
      ctx.stroke(); ctx.rotate(Math.PI / 2)
    }
  })
  const touch = disc(g, green, 1.95, x, top + .6, 32)
  touch.visible = false
  touch.raycast = () => {}
  return (cc: Values) => {
    for (const { cc: number, tip } of faders) {
      tip.visible = cc.has(number)
      tip.position.z = ribbon.end - ribbon.length * (cc.get(number) ?? 0)
    }
    const [a, b] = roliMPE.xyCC
    touch.visible = cc.has(a) || cc.has(b)
    touch.position.x = x + ((cc.get(a) ?? .5) - .5) * ribbon.width
    touch.position.z = 32 - ((cc.get(b) ?? .5) - .5) * ribbon.depth
  }
}

function connectors(g: T.Group, shell: T.Group, id: Model) {
  const dark = material(0x050506, .15)
  const trim = material(0x515256, .68, .25)
  const gold = material(0xc19852, .83, .23)
  const mini = id === 'm'
  const y = mini ? 6.45 : 7
  const side = group(g, 'ports', 'I/O')
  const wings: T.Group[] = []
  side.rotation.y = mini ? Math.PI : -Math.PI / 2
  if (mini) side.position.z = -70.5
  else {
    side.position.x = -417
    // Narrow inset in the left metal cheek, also behind the sockets when separated.
    plate(side, dark, 201, .56, 11.6, 0, 6.7, -.16, 3.2).rotation.x = Math.PI / 2
    plate(side, material(0x343233, .39, .48), 199.8, .48, 10.6, 0, 6.7, -.08, 3).rotation.x = Math.PI / 2
  }
  function jack(x: number, diameter: number) {
    const rim = place(side, new T.TorusGeometry(diameter / 2 + .24, .38, 6, 32), trim, x, y, .21)
    const hole = disc(side, dark, diameter / 2 + .27, x, y, .19)
    hole.rotation.x = 0
    return rim
  }
  jack(mini ? 75.6 : -66, mini ? 2.5 : 3.5)
  if (!mini) jack(-87, 6.35)
  const usb = mini ? 94.2 : -48
  box(side, trim, 9.5, 3.75, 1.75, usb, y, -.4, .87)
  box(side, dark, 9.1, 3.35, 1.75, usb, y, -.26, .87)
  box(side, trim, 6.9, .52, .3, usb, y, .65)
  const print = (text: string, w: number, x: number, y: number, size: number) => {
    const m = decal(side, w, size * 1.4, x, y, .35, ctx => {
      ctx.font = size + 'px Arial, sans-serif'
      ctx.fillText(text, 0, 0)
    }, '#a4a6ad')
    if (m) m.rotation.x = 0
  }
  if (!mini) {
    print('PEDAL', 10, -87, 2, 1.36)
    print('MIDI OUT', 11, -66, 2.7, 1.36)
    print('USB-C', 10, -48, 2.7, 1.36)
  } else {
    // The rear inscription belongs to the chassis, independently of I/O.
    const mark = decal(shell, 51, 6, 102, y, -70.72, ctx => {
      ctx.lineWidth = .63
      ctx.lineCap = 'butt'
      ctx.beginPath()
      ctx.moveTo(-24, 2.1); ctx.lineTo(-24, -.7); ctx.quadraticCurveTo(-24, -1.9, -22.9, -1.9)
      ctx.lineTo(-21.4, -1.9)
      ctx.moveTo(-16.9, 0); ctx.arc(-18.85, 0, 1.95, 0, Math.PI * 2)
      ctx.moveTo(-15.65, -2.05); ctx.lineTo(-15.65, 1); ctx.quadraticCurveTo(-15.65, 1.95, -14.6, 1.95)
      ctx.lineTo(-13, 1.95)
      ctx.moveTo(-12, -2.05); ctx.lineTo(-12, 2.05); ctx.stroke()
      ctx.font = '300 5.85px "Helvetica Neue", Arial, sans-serif'
      ctx.fillText('Seaboard M', 7.5, .15, 33)
    }, '#858386')
    if (mark) mark.rotation.set(0, Math.PI, 0)
    for (const dir of [-1, 1]) {
      const face = group(g, 'ports', 'DNA')
      face.rotation.y = dir * Math.PI / 2
      wings.push(face)
      face.position.x = 140.7 * dir
      box(face, dark, 18, 5.6, 2, 0, y, -.45, 1)
      for (let k = 0; k < 6; k++) {
        const pin = disc(face, gold, .57, (k - 2.5) * 2.55, y, .63)
        pin.rotation.x = 0
      }
      for (const x of [-47, 47]) box(face, dark, 17.5, 4, 1.6, x, y, -.39, .76)
      if (dir < 0) {
        box(face, dark, 13, 7, 2, 22, y, -.45, 1)
        box(face, trim, 9, 1.32, .32, 22, y + 1, .47, .15)
      }
    }
    const front = group(g, 'ports', 'LED')
    const bezel = material(0x373733, .61, .31)
    const lip = plate(front, bezel, 13.4, 1.25, 5.3, 0, y, 70.26, 2.5)
    lip.rotation.x = Math.PI / 2
    const window = plate(front, dark, 12.5, 1.5, 4.5, 0, y, 70.46, 2.1)
    window.rotation.x = Math.PI / 2
    for (const a of [-1, 1]) {
      const m = disc(front, new T.MeshBasicMaterial({ color: a < 0 ? 0x65b872 : 0x353942 }), .76, a * 4, y, 71.25)
      m.rotation.x = 0
    }
    return (e: number) => {
      side.position.z = -70.5 - e * 14
      front.position.z = e * 14
      wings[0].position.x = -140.7 - e * 11
      wings[1].position.x = 140.7 + e * 11
    }
  }
  return (e: number) => { side.position.x = -417 - e * 30 }
}

// GB2515286A fig. 1–2: functional cross-section only. Electrode pitch and
// spacing here are illustrative, not measurements of either production PCB.
function sensors(g: T.Group, w: number, d: number) {
  const film = material(0x282f34, .12, .48)
  const carrier = material(0x966335, .4, .44)
  const gold = material(0xe4b665, .64, .29)
  const layers = ['140', '120', '100'].map((ref, i) => {
    const layer = group(g, 'board', 'GB2515286A / ' + ref)
    plate(layer, i === 1 ? film : carrier, w, .46, d, 0, 0, 0, 3.8)
    if (i !== 1) {
      const alongX = i === 0
      const strips = Math.floor((alongX ? d : w) / 5)
      const geo = new T.BoxGeometry(alongX ? w - 7 : 2.5, .075, alongX ? 2.5 : d - 7)
      const traces = new T.InstancedMesh(geo, gold, strips)
      const matrix = new T.Matrix4()
      for (let k = 0; k < strips; k++) {
        const f = (k + .5) / strips - .5
        traces.setMatrixAt(k, matrix.makeTranslation(alongX ? 0 : (w - 5) * f, .252, alongX ? (d - 5) * f : 0))
      }
      layer.add(traces)
    }
    return layer
  })
  return (e: number) => {
    g.visible = e > .008
    for (let j = 0; j < layers.length; j++) {
      layers[j].position.set(0, j * .63 + e * (j + 1) * w * .049, -e * (j + 1) * w * .027)
    }
  }
}

// A closed seam around a padded rectangular panel. The same section makes
// the soft rim, the zipper and the finer piping, without gaps at the corners.
function seam(g: T.Group, mat: T.Material, w: number, d: number, corner: number,
              width: number, height: number, y: number, z: number) {
  const pos: number[] = [], normals: number[] = [], uv: number[] = [], idx: number[] = []
  const steps = 6, stride = steps + 1
  const n = new T.Vector3()
  for (let i = 0; i <= 20; i++) {
    const q = Math.floor(i / 5) % 4
    const a = (q + i % 5 / 4) * Math.PI / 2
    const cx = (w / 2 - corner) * (q === 0 || q === 3 ? 1 : -1)
    const cz = (d / 2 - corner) * (q < 2 ? 1 : -1)
    const x = Math.cos(a), z = Math.sin(a)
    for (let j = 0; j <= steps; j++) {
      const t = j / steps * 2 * Math.PI
      const r = corner + width * .5 * Math.cos(t)
      pos.push(cx + r * x, height * .5 * Math.sin(t), cz + r * z)
      n.set(height * x * Math.cos(t), width * Math.sin(t), height * z * Math.cos(t)).normalize()
      normals.push(n.x, n.y, n.z)
      uv.push(i / 20, j / steps)
      const k = i * stride + j
      if (i < 20 && j < steps) idx.push(k, k + 1, k + stride, k + 1, k + stride + 1, k + stride)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(idx)
  return place(g, geo, mat, 0, y, z)
}

// Static parts move as a single piece. Leave decals, the lid and the grip
// on their own hinges, and share one draw per finish on each rigid part.
function batchCase(g: T.Group) {
  const groups = new Map<T.Material, T.Mesh[]>()
  for (const m of g.children) {
    if (!(m instanceof T.Mesh) || m.material.transparent) continue
    const parts = groups.get(m.material) ?? []
    parts.push(m)
    groups.set(m.material, parts)
  }
  for (const [mat, parts] of groups) {
    if (parts.length < 2) continue
    const pieces = parts.map(m => {
      m.updateMatrix()
      return (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(m.matrix)
    })
    const joined = mergeGeometries(pieces)
    for (const geo of pieces) geo.dispose()
    if (!joined) continue
    for (const m of parts) {
      m.geometry.dispose()
      g.remove(m)
    }
    place(g, joined, mat, 0, 0, 0)
  }
}

function handle(g: T.Group, cloth: T.Material, webbing: T.Material) {
  // Flat woven bands bend from the webbing on the lid into both ends of
  // the padded grip. Keep the centre line tangent at both transitions.
  for (const sign of [-1, 1]) {
    const strap = new T.BoxGeometry(1, 3.2, 1, 1, 1, 14)
    const p = strap.attributes.position
    for (let i = 0; i < p.count; i++) {
      const a = (.5 - p.getZ(i)) * Math.PI / 2
      const c = Math.cos(a), s = Math.sin(a)
      const dx = 54 * s, dz = 90 * c
      const offset = p.getX(i) * (38 - 9 * s) / Math.hypot(dx, dz)
      p.setXYZ(i, sign * (59 + 54 * c) + offset * dz,
        p.getY(i) + 4.5 * Math.sin(2 * a), -90 * s - sign * offset * dx)
    }
    strap.computeVertexNormals()
    place(g, strap, webbing, 0, 0, 0)
  }
  box(g, webbing, 136, 9.5, 29, 0, 0, -90, 4.7)
  box(g, cloth, 125, 16, 33, 0, 0, -90, 7.8)
  for (const sign of [-1, 1]) box(g, webbing, 2, 16.3, 33.25, 55 * sign, 0, -90, .95)
  batchCase(g)
}

function carryingCase(root: T.Group, id: Model) {
  const mini = id === 'm'
  const { widthMM, depthMM, heightMM } = profiles[id]
  const outer = group(root, 'case', mini ? 'Snapcase' : 'RISE 2 Soft Case')
  const cover = group(outer, 'case', 'Cover')
  const w = widthMM + (mini ? 8 : 46), d = depthMM + (mini ? 7 : 44)
  const black = grain(material(0x1d1c1e, 0, .87), 12, 72)
  const cloth = grain(material(mini ? 0x323234 : 0x2d2b2b, 0, .91), mini ? 13 : 17, mini ? 45 : 89, mini ? 0 : 44)
  const offset = mini ? 3.2 : 12
  const rim = mini ? 2.5 : 15
  const mid = heightMM + offset + 1
  const radius = mini ? 4.3 : 24
  plate(outer, black, w, offset, d, 0, offset / 2, 0, radius)
  seam(outer, cloth, w - rim, d - rim, radius - rim / 2, rim, (mid - offset + .45) / Math.sin(Math.PI / 3),
    (mid + offset) / 2, 0)
  cover.position.set(0, mid, -d / 2)
  let grip: T.Group | undefined
  if (mini) {
    plate(cover, black, w, 1.8, d, 0, .8, d / 2, radius)
    const folds = [0, .14, .47, .79, 1]
    for (let i = 0; i < folds.length - 1; i++) {
      const start = folds[i] * d, end = folds[i + 1] * d
      plate(cover, cloth, w - 3.2, 2.9, end - start - 1, 0, 2.55, (start + end) / 2, 2.8)
    }
    // Shallow, dark-on-dark mark on the second fold of the photographed cover.
    decal(cover, 58, 21, 0, 4.08, d * .322, ctx => {
      ctx.lineWidth = 2.7
      ctx.beginPath()
      ctx.moveTo(-25, -7.3); ctx.lineTo(-25, 3.4); ctx.quadraticCurveTo(-25, 7.3, -21, 7.3); ctx.lineTo(-16, 7.3)
      ctx.moveTo(-12.4, -7.3); ctx.lineTo(-12.4, 2.4); ctx.bezierCurveTo(-12.4, 9.4, -.1, 9.4, -.1, 2.4); ctx.lineTo(-.1, -7.3)
      ctx.moveTo(4, 7.3); ctx.lineTo(8, -7.3); ctx.lineTo(12, 7.3); ctx.lineTo(16, -7.3); ctx.lineTo(20, 7.3)
      ctx.moveTo(25, -7.3); ctx.lineTo(25, 7.3)
      ctx.strokeStyle = '#ffffff1a'; ctx.translate(.16, .45); ctx.stroke()
      ctx.strokeStyle = '#00000066'; ctx.translate(-.32, -.9); ctx.stroke()
      ctx.strokeStyle = '#242425'; ctx.translate(.16, .45); ctx.stroke()
    })
  } else {
    const webbing = grain(material(0x1a191a, 0, .87), 4, 90, 66)
    webbing.map!.repeat.set(1.5, 8)
    const steel = material(0x898581, .81, .3)
    const zip = material(0x151416, .22, .42)
    // 0.6 mm of nominal headroom, including the raised key guides.
    plate(cover, cloth, w, 22, d, 0, 10.6, d / 2, radius)
    seam(cover, zip, w - 3, d - 3, 22.5, 4.6, 3.9, 1.4, d / 2)
    seam(cover, black, w - 16, d - 16, 16, 3.4, 3.6, 19.1, d / 2)
    for (const sign of [-1, 1]) {
      box(cover, webbing, 38, 2.8, d - 52, sign * 113, 22.65, (d + 28) / 2, 1.32)
      const slider = d - 39 + 10 * sign
      box(cover, zip, 6, 5, 12, -w / 2, 1.8, slider, 1.6)
      const link = place(cover, new T.TorusGeometry(2.4, .85, 5, 12), steel, -w / 2 - 3.3, 2, slider)
      link.rotation.x = Math.PI / 2
      const pull = plate(cover, steel, 13, 2.5, 6.6, -w / 2 - 10.5, 2, slider + sign * 2.5, 2)
      pull.rotation.y = sign * .38
    }
    grip = group(cover, 'case', 'Handle')
    grip.position.set(0, 23.9, 43)
    handle(grip, cloth, webbing)
    // A flat tab wraps around the straight side of the D-ring.
    box(cover, webbing, 25, 3.8, 35, -267, 23.1, 68, 1.8)
    place(cover, new T.TorusGeometry(14, 1.45, 6, 20, Math.PI), steel, -267, 24.7, 46).rotation.x = -Math.PI / 2
    for (const sign of [-1, 1]) box(cover, steel, 2.9, 2.9, 9, -267 + 14 * sign, 24.7, 49.8)
    box(cover, steel, 29.5, 2.9, 2.9, -267, 24.7, 53)
    decal(cover, 204, 23, 303, 21.76, d - 56, ctx => {
      let x = -98
      for (let i = 0; i < 8; i++) {
        for (let k = 0; k < 2 + i % 2; k++) {
          ctx.fillRect(x, -8, 1.32, 16)
          x += 8
        }
        x += 8
      }
    }, '#d5d3d1')
  }
  batchCase(cover)
  return (f: number) => {
    outer.visible = f > .001
    outer.scale.setScalar(outer.visible ? 1 : .000001)
    const lift = smoothstep(f, 0, .21)
    outer.position.y = outer.visible ? (lift - 1) * (mid + 28) : 0
    cover.scale.z = Math.max(.001, lift)
    cover.rotation.x = -(1 - smoothstep(f, .16, 1)) * 1.52
    if (grip) grip.rotation.x = 2.45 * (1 - smoothstep(f, .52, .94))
    return lift * offset
  }
}

export function buildROLI(id: Model) {
  const root = new T.Group()
  const p = profiles[id], mini = id === 'm'
  root.name = p.name
  // Local dimensions in mm, world units in metres.
  root.scale.setScalar(.001)
  const unit = new T.Group()
  const w = p.widthMM, d = p.depthMM
  const surface = mini ? 19.8 : 17.1
  // Calibrate the pitch after the connector overhang is included in the
  // final envelope. The RISE top view spans 30 pitches with two half margins.
  const sw = mini ? 281.1 : 705.9, sd = mini ? 138 : 164
  const sx = mini ? 0 : 36.2, sz = mini ? 0 : -2.6
  const top = mini ? surface : 16.8
  const shell = group(unit, 'shell', 'Chassis')
  const frame = group(unit, 'frame', '13')
  const board = group(unit, 'board', '12')
  const keys = group(unit, 'keys', '11')
  const ports = group(unit, 'ports', 'I/O')
  const buttons = group(unit, 'controls', 'Controls')
  const metal = grain(material(mini ? 0x181717 : 0x3c3938, mini ? .19 : .54, .46), 17, 54)
  const rubber = new T.MeshPhysicalMaterial({color:0x191818, roughness:.59, specularIntensity:.27})
  const edge = material(0x0c0b0b, .22, .42)
  const chassis = mini ? 12.65 : 12.1
  box(shell, metal, w, chassis, d, 0, chassis / 2, 0, mini ? 4.1 : 5.2)
  if (mini) {
    const trim = material(0xc8c6c2, .37, .33)
    trim.emissive.setHex(0x434240)
    plate(shell, trim, w + .1, 1.72, d + .1, 0, 12.72, 0, 4.3)
  } else box(shell, edge, w - 1, 1.9, d - 1, 0, 12, 0, .9)
  const deckTop = mini ? 15.07 : top
  const deckBottom = mini ? 13.3 : 12.56
  plate(frame, mini ? rubber : metal, w, deckTop - deckBottom, d, 0, (deckTop + deckBottom) / 2, 0, mini ? 4.4 : 5.2)
  if (!mini) plate(frame, edge, sw + 2.6, 1.4, sd + 2.6, sx, top - .57, sz, 4.1)
  const bottom = mini ? 14.98 : 14.66
  // The perimeter tucks into the backing. Keep the two meshes clear at the
  // outer shoulders even at full pressure on the first and last note.
  const backing = surface - (mini ? .32 : .075)
  box(keys, rubber, sw + (mini ? .9 : 1.7), backing - bottom, sd + (mini ? 3 : 1.7),
    0, (backing + bottom) / 2, 0, mini ? .92 : 1)
  board.position.set(sx, mini ? 13.88 : 12.99, sz)
  keys.position.set(sx, 0, sz)
  const play = keywaves(keys, id, sw, sd, surface)
  const touch = controls(buttons, frame, id, top)
  const stack = sensors(board, sw - 5, sd - 5)
  const close = carryingCase(root, id)
  const disconnect = connectors(ports, shell, id)

  function tick(dt: number, active: Values, explode: number, cover: number, cc: Values) {
    // The stage damps these independently. Finish assembly before raising
    // the case, even if a mode switch interrupts another transition.
    const e = clamp(explode - cover, 0, 1)
    const f = clamp(cover - explode, 0, 1)
    unit.position.y = close(f)
    unit.visible = f < .999
    shell.position.z = ports.position.z = e * w * .10
    frame.position.set(0, e * w * .018, e * w * .055)
    disconnect(e)
    keys.position.set(sx, e * w * .214, sz - e * w * .128)
    // The M octave arrows are printed on the upper ribbon itself.
    if (mini) buttons.position.copy(keys.position)
    else buttons.position.set(0, e * w * .185, e * w * .065)
    stack(e)
    if (!unit.visible) return
    play(dt, active)
    touch(cc)
  }
  const empty = new Map<number, number>()
  tick(0, empty, 0, 0, empty)
  // Fit the assembled envelope including connectors and tactile markers.
  // Compute once in local millimetres, independent of the carrying case.
  const bounds = new T.Box3().setFromObject(unit)
  const size = bounds.getSize(new T.Vector3())
  const centre = bounds.getCenter(new T.Vector3())
  unit.scale.set(w / size.x, p.heightMM / size.y, d / size.z)
  unit.position.x = -centre.x * unit.scale.x
  unit.position.z = -centre.z * unit.scale.z
  root.add(unit)
  function dispose() {
    const materials = new Set<T.Material>()
    root.traverse(obj => {
      if (!(obj instanceof T.Mesh)) return
      obj.geometry.dispose()
      if (obj instanceof T.InstancedMesh) obj.dispose()
      for (const mat of Array.isArray(obj.material) ? obj.material : [obj.material]) materials.add(mat)
    })
    for (const mat of materials) {
      if (mat instanceof T.MeshStandardMaterial || mat instanceof T.MeshBasicMaterial) mat.map?.dispose()
      mat.dispose()
    }
    root.clear()
  }
  return { root, tick, dispose }
}
