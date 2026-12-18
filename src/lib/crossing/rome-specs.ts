import type {CarId} from './rome-fleet'

// Representative production versions, independent of the fictional arcade tune.
// Source links point to manufacturers. Parts catalogues include third-party
// diagrams (Eurospares) and application lists (Valeo), not vehicle build sheets.
type VehicleDoc={
 edition:string;cylinders:number;cc:number;engine:string;source:string;catalog?:string
}

export const vehicleDocs:Record<CarId,VehicleDoc>={
 dodge:{
  edition:'Challenger SRT Hellcat · MY2018',cylinders:8,cc:6166,engine:'6.2 HEMI V8 Supercharged',
  source:'https://www.media.stellantis.com/uploads/me/ME/2018/Dodge/Technical-sheet/1806_Dodge_Challenger.pdf#page=3',
  catalog:'https://store.mopar.com/v-2018-dodge-challenger--srt-hellcat--6-2l-v8-gas/6-2l-gas-engine--crankshaft-piston-drive-plate-flywheel-and-damper'
 },
 diablo:{
  edition:'Diablo SV · MY1999',cylinders:12,cc:5707,engine:'5.7 V12',
  source:'https://www.lamborghini.com/en-en/history/diablo',
  catalog:'https://www.eurospares.co.uk/lamborghini/diablo/1999-diablo-sv/part-diagrams'
 },
 panda:{
  edition:'Panda II (169) · 1.2 · 2007',cylinders:4,cc:1242,engine:'1.2 I4 · 188A4000',
  source:'https://aftersales.fiat.com/eLumData/EN/00/169_PANDA/00_169_PANDA_603.81.224_EN_01_07.07_L_LG/00_169_PANDA_603.81.224_EN_01_07.07_L_LG.pdf#page=182',
  catalog:'https://www.valeoservice.com/en-com/techassist/vehicle/P-17628'
 },
 ferrari:{
  edition:'Daytona SP3 · 2021',cylinders:12,cc:6496,engine:'6.5 V12 · 65°',
  source:'https://cdn.ferrari.com/cms/network/media/pdf/cs_ferrari_daytona_sp3_ita.pdf#page=11',
  catalog:'https://www.eurospares.co.uk/ferrari/daytona-sp3/daytona-sp3/part-diagrams'
 },
 twingo:{
  edition:'Twingo I · 1.2 · 1993',cylinders:4,cc:1239,engine:'1.2 I4 · C3G',
  source:'https://theoriginals.renault.com/it/twingo',
  catalog:'https://www.valeoservice.com/en-com/techassist/vehicle/P-2132'
 }
}
