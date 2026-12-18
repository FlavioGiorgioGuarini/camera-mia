// Dimensions from the three product pages. firstNote sets the unshifted demo
// register, configurable on ROLI hardware and independent of note-name conventions.
export type InstrumentId = 'm' | 'rise' | 'lx'
export const profiles = {
  m: {
    id: 'm', name: 'ROLI Seaboard M', keyCount: 24, firstNote: 48, mpe: true,
    widthMM: 282, depthMM: 141, heightMM: 25, massG: 650,
    ports: ['USB-C', 'TRS MIDI OUT 2.5 mm', 'Bluetooth 4.2', 'DNA'],
    url: 'https://roli.com/us/product/seaboard-m', manual: 'https://roli.com/us/manuals/seaboard-m',
  },
  rise: {
    id: 'rise', name: 'ROLI Seaboard RISE 2', keyCount: 49, firstNote: 36, mpe: true,
    widthMM: 834, depthMM: 210, heightMM: 23, massG: 5500,
    ports: ['USB-C', 'TRS MIDI OUT 3.5 mm', 'Bluetooth', 'TRS Pedal 6.35 mm'],
    url: 'https://roli.com/eu/product/seaboard-2', manual: 'https://roli.com/us/manuals/seaboard-2',
  },
  lx: {
    id: 'lx', name: 'Nektar Impact LX88+', keyCount: 88, firstNote: 21, mpe: false,
    widthMM: 1276, depthMM: 279, heightMM: 88, massG: 8160,
    ports: ['USB', 'MIDI OUT', 'Footswitch 6.35 mm', 'DC'],
    url: 'https://www.strumentimusicali.net/product_info.php/products_id/60982/nektar-impact-lx88.html',
    manual: 'https://www.klangfarbe.com/files/Shop/Artikel/42380/A-S42380_1.pdf',
  },
} as const

// Equator profile. Hardware routing and bend ranges are user editable in Dashboard.
// The faders in Expression mode instead control Glide, Slide and Press sensitivity.
// https://support.roli.com/en/support/solutions/articles/36000024684-equator-creating-sounds
// https://support.roli.com/en/support/solutions/articles/36000489485-arturia-v-collection-setting-up-the-rise-2
// https://support.roli.com/en/support/solutions/articles/36000019137-expert-sleepers-using-the-seaboard-rise-grand-with-the-expert-sleepers-fh-1
export const roliMPE = {
  globalChannel: 1, firstMember: 2, lastMember: 16, bendSemitones: 48,
  slideCC: 74, xyCC: [113, 114], midiModeExampleCC: [107, 109, 111],
} as const

// Impact LX88+ User Guide pp. 14, 24–28. Pad maps 1–4, P1–8.
export const lxPads = [
  [36, 37, 38, 39, 40, 41, 42, 43],
  [44, 45, 46, 47, 48, 49, 50, 51],
  [60, 62, 64, 65, 67, 69, 71, 72],
  [36, 38, 42, 46, 43, 45, 37, 49],
] as const
export const lxZones = { globalChannel: 1, layerChannel: 2, splitChannel: 3, splitNote: 54 } as const
// Channel numbers are one-based. A zero stripStart uses the global channel.
// F9 and B9 use the global channel in all presets.
const mixer = {
  faders: [7, 7, 7, 7, 7, 7, 7, 7, 7],
  buttons: [12, 12, 12, 12, 12, 12, 12, 12, 65],
  knobs: [10, 10, 10, 10, 10, 10, 10, 10], trigger: false,
} as const
const learn = {
  faders: [80, 81, 82, 83, 85, 86, 87, 88, 3],
  buttons: [66, 67, 68, 69, 98, 99, 100, 101, 65],
  knobs: [89, 90, 96, 97, 116, 117, 118, 119], stripStart: 0,
} as const
export const lxPresets = [
  {
    faders: [73, 75, 72, 91, 92, 93, 94, 95, 7],
    buttons: [0, 2, 3, 4, 6, 8, 9, 11, 65],
    knobs: [74, 71, 5, 84, 78, 76, 77, 10], stripStart: 0, trigger: false,
  },
  { ...mixer, stripStart: 1 },
  { ...mixer, stripStart: 9 },
  { ...learn, trigger: false },
  { ...learn, trigger: true },
] as const
