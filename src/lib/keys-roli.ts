import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { profiles, roliMPE } from './profiles'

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
function grain(mat: T.MeshStandardMaterial, repeats: number, amount: number) {
  const side = 128
  const buf = new Uint8Array(side * side * 4)
  let seed = 113
  for (let i = 0; i < buf.length; i += 4) {
    seed = Math.imul(1664525, seed) + 1013904223 | 0
    buf[i] = buf[i + 1] = buf[i + 2] = 255 - ((seed >>> 24) % amount)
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

function controls(g: T.Group, id: Model, top: number) {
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
  decal(g, 12, 16, -394, top + .2, -82.5, ctx => {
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
    const m = button(fx, -30.8, 15.7, 61.5)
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
    const line = face(g, white, 1.03, 46, fx, top + .58, -27.1)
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
      tip.position.z = -4.1 - 46 * (cc.get(number) ?? 0)
    }
    const [a, b] = roliMPE.xyCC
    touch.visible = cc.has(a) || cc.has(b)
    touch.position.x = x + ((cc.get(a) ?? .5) - .5) * 58
    touch.position.z = 32 - ((cc.get(b) ?? .5) - .5) * 44
  }
}

function connectors(g: T.Group, id: Model) {
  const dark = material(0x050506, .15)
  const trim = material(0x515256, .68, .25)
  const gold = material(0xc19852, .83, .23)
  const mini = id === 'm'
  const y = mini ? 6.45 : 7
  const side = group(g, 'ports', 'I/O')
  side.rotation.y = mini ? Math.PI : -Math.PI / 2
  if (mini) side.position.z = -70.5
  else side.position.x = -417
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
    print('ROLI  Seaboard M', 54, -102, y, 4.6)
    for (const dir of [-1, 1]) {
      const face = group(g, 'ports', 'DNA')
      face.rotation.y = dir * Math.PI / 2
      face.position.x = 141 * dir
      box(face, dark, 18, 5.6, 2, 0, y, -.45, 1)
      for (let k = 0; k < 6; k++) {
        const pin = disc(face, gold, .57, (k - 2.5) * 2.55, y, .63)
        pin.rotation.x = 0
      }
      for (const x of [-47, 47]) box(face, dark, 17.5, 4, 1.6, x, y, -.39, .76)
      if (dir < 0) {
        box(face, dark, 13, 7, 2.8, 22, y, .15, 1.15)
        box(face, trim, 9, 1.32, .35, 22, y + 1, 1.62, .15)
      }
    }
    const bezel = material(0x373733, .61, .31)
    const lip = plate(g, bezel, 13.4, 1.25, 5.3, 0, y, 70.26, 2.5)
    lip.rotation.x = Math.PI / 2
    const window = plate(g, dark, 12.5, 1.5, 4.5, 0, y, 70.46, 2.1)
    window.rotation.x = Math.PI / 2
    for (const a of [-1, 1]) {
      const m = disc(g, new T.MeshBasicMaterial({ color: a < 0 ? 0x65b872 : 0x353942 }), .76, a * 4, y, 71.25)
      m.rotation.x = 0
    }
  }
}

// GB2515286A fig. 1–2: functional cross-section only. Electrode pitch and
// spacing here are illustrative, not measurements of either production PCB.
function sensors(g: T.Group, w: number, d: number) {
  const film = material(0x282f34, .12, .48)
  const carrier = material(0x966335, .4, .44)
  const gold = material(0xe4b665, .64, .29)
  const layers = ['140', '120', '100'].map((ref, i) => {
    const layer = group(g, 'board', 'GB2515286A / ' + ref)
    box(layer, i === 1 ? film : carrier, w, .46, d, 0, 0, 0)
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

function carryingCase(root: T.Group, id: Model) {
  const mini = id === 'm'
  const { widthMM, depthMM, heightMM } = profiles[id]
  const outer = group(root, 'case', mini ? 'Snapcase' : 'RISE 2 Soft Case')
  const cover = group(outer, 'case', 'Cover')
  const w = widthMM + (mini ? 8 : 46), d = depthMM + (mini ? 7 : 44)
  const black = grain(material(0x212123, 0, .87), 12, 72)
  const cloth = grain(material(mini ? 0x323234 : 0x2c2a2a, 0, .92), 16, 105)
  const webbing = grain(material(0x18181a, 0, .86), 23, 96)
  const steel = material(0x898581, .81, .3)
  const zip = material(0x121214, .18, .38)
  const offset = mini ? 3.2 : 12
  const rim = mini ? 2.5 : 15
  const mid = heightMM + offset + 1
  box(outer, black, w, offset, d, 0, offset / 2, 0, offset / 2)
  for (const sign of [-1, 1]) {
    box(outer, cloth, rim, mid - offset + .4, d, sign * (w - rim) / 2, (mid + offset) / 2, 0, rim / 2)
    box(outer, cloth, w - rim, mid - offset + .4, rim, 0, (mid + offset) / 2, sign * (d - rim) / 2, rim / 2)
  }
  cover.position.set(0, mid, -d / 2)
  if (mini) {
    box(cover, black, w, 1.8, d, 0, .8, d / 2, .88)
    const folds = [0, .14, .47, .79, 1]
    for (let i = 0; i < folds.length - 1; i++) {
      const start = folds[i] * d, end = folds[i + 1] * d
      box(cover, cloth, w - 3.2, 2.9, end - start - 1, 0, 2.55, (start + end) / 2, 1.37)
    }
    decal(cover, 58, 21, 0, 4.12, d * .315, ctx => {
      ctx.font = '500 16px Arial, sans-serif'
      ctx.fillText('ROLI', 0, 0)
    }, '#242425')
  } else {
    box(cover, cloth, w, 22, d, 0, 9.5, d / 2, 10.8)
    for (const sign of [-1, 1]) {
      box(cover, zip, w - 19, 3.4, 4, 0, 1, sign < 0 ? 1 : d - 1, 1.67)
      box(cover, zip, 4, 3.4, d - 17, sign * (w - 2) / 2, 1, d / 2, 1.67)
      box(cover, black, w - 20, 3.6, 3.6, 0, 18.6, sign < 0 ? 6.4 : d - 6.4, 1.72)
      box(cover, black, 3.6, 3.6, d - 19, sign * (w / 2 - 6.4), 18.6, d / 2, 1.72)
      const strapX = 113 * sign
      box(cover, webbing, 38, 2.8, d - 26, strapX, 21.6, (d + 12) / 2, 1.32)
      const strap = box(cover, webbing, 36, 3.6, 88, strapX - sign * 17, 22, -9, 1.67)
      strap.rotation.y = sign * .49
      const pull = box(cover, steel, 17, 2.4, 5, -w / 2 - 5, 1, d - 31 + 9 * sign, 1.1)
      pull.rotation.y = sign * .34
    }
    box(cover, webbing, 174, 13, 30, 0, 22, -46, 6.4)
    box(cover, cloth, 128, 16, 33, 0, 22, -46, 7.8)
    box(cover, webbing, 23, 3, 37, -267, 22, 68, 1.5)
    place(cover, new T.TorusGeometry(14, 1.56, 8, 28), steel, -267, 23.8, 42).rotation.x = -Math.PI / 2
    decal(cover, 204, 23, 298, 20.7, d - 58, ctx => {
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
  return (f: number) => {
    outer.visible = f > .001
    outer.scale.setScalar(outer.visible ? 1 : .000001)
    const lift = smoothstep(f, 0, .21)
    outer.position.y = outer.visible ? (lift - 1) * (mid + 28) : 0
    cover.scale.z = Math.max(.001, lift)
    cover.rotation.x = -(1 - smoothstep(f, .16, 1)) * 1.52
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
  const sw = mini ? 280 : 704, sd = mini ? 138 : 164
  const sx = mini ? 0 : 37.2, sz = mini ? 0 : -2.6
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
  box(keys, rubber, sw + (mini ? 2 : 1.7), backing - bottom, sd + (mini ? 3 : 1.7),
    0, (backing + bottom) / 2, 0, mini ? 1.55 : 1)
  board.position.set(sx, mini ? 13.88 : 12.99, sz)
  keys.position.set(sx, 0, sz)
  const play = keywaves(keys, id, sw, sd, surface)
  const touch = controls(buttons, id, top)
  const stack = sensors(board, sw - 5, sd - 5)
  const close = carryingCase(root, id)
  connectors(ports, id)

  function tick(dt: number, active: Values, explode: number, cover: number, cc: Values) {
    const e = clamp(explode, 0, 1) * (1 - cover)
    unit.position.y = close(clamp(cover, 0, 1))
    unit.visible = cover < .999
    if (!unit.visible) return
    shell.position.z = ports.position.z = e * w * .10
    frame.position.set(0, e * w * .018, e * w * .055)
    buttons.position.set(0, e * w * .185, e * w * .065)
    ports.position.x = mini ? 0 : -e * w * .036
    keys.position.set(sx, e * w * .214, sz - e * w * .128)
    stack(e)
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
