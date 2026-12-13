import * as T from 'three'
import type {Art} from './rome-art'

/** Eastern passage. All offsets are in metres relative to the hinge line. */
export function porta(a:Art,parent:T.Group,high:boolean){
  const door=new T.Group()
  door.name='Porta XII'
  door.position.x=92
  parent.add(door)
  const pi=Math.PI, hinge=1.95
  const leafHeight=4.05, hub=1.62
  const iron=0x342c28,shadow=0x1a1618,bronze=0xb57b44,gold=0xf5c181,oxide=0x36554d
  const box=a.box.bind(a)
  const group=(parent:T.Group,x:number,y:number,z:number)=>{
    const g=new T.Group()
    g.position.set(x,y,z);parent.add(g)
    return g
  }
  const ease=(t:number,start:number,end:number)=>{
    const v=Math.max(0,Math.min(1,(t-start)/(end-start)))
    return v*v*(3-2*v)
  }
  const leaves=[] as {side:number,leaf:T.Group,bolt:T.Group}[]

  // A stone header and recessed jambs around a true opening.
  box(door,0x92745a,-.41,5.13,0,1.98,2.01,5.58,0,'aged')
  for(const [y,h,reach,c] of [[4.13,.19,.68,0x826954],[4.29,.1,.76,0xdcaf7e],[4.81,.12,.74,0xc1aa83]])
    box(door,c,.28,y,0,reach,h,5.29,0,'aged')
  box(door,shadow,.589,4.522,0,.044,.363,4.18,0,'iron')
  for(let i=-9;i<=9;i++){
    const c=i%4?bronze:oxide
    box(door,c,.628,4.53,i*.211,.067,.135,.135,0,'iron',pi/4)
    if(high)box(door,0xecc78c,.668,4.53,i*.211,.022,.038,.038,0,'iron',pi/4)
  }
  for(const side of [1,-1]){
    box(door,0xb39772,-.45,2.04,side*2.35,1.89,4.18,.67,0,'aged')
    box(door,iron,.019,2.04,side*2.032,.32,4.11,.132,0,'iron')
    // Deep sockets, illuminated seams and light spilled across the sill.
    box(door,shadow,.516,2.12,side*2.085,.087,3.8,.115,0,'iron')
    box(door,0xffa456,.565,2.12,side*2.085,.018,3.58,.034,0,'light')
    for(const y of [.34,.52,3.83,4.012])
      box(door,0x9c8061,.49,y,side*2.324,.359,.116,.642,0,'aged')
    a.put(door,'pool',0xff8234,.77,.024,side*1.98,2.69,1,1.06,0,'sheen')
    a.put(door,'pool',0x090708,.07,.012,side*1.12,1.25,1,3.02,0,'shade')

    const leaf=group(door,0,0,side*hinge)
    const z=(radius:number)=>side*(radius-hinge)
    leaf.name=side===1?'X':'II'
    const bar=(c:number,x:number,y:number,r:number,d:number,h:number,w:number,rx=0)=>
      box(leaf,c,x,y,z(r),d,h,w,0,'iron',rx)
    // Wrought uprights, strapping, clamped hinge barrels and mineral deposits.
    for(const r of [.085,hinge])bar(iron,0,2.066,r,.154,leafHeight,.132)
    for(const y of [.36,2.36,3.81]){
      a.put(door,'round',bronze,0,y,side*hinge,.251,.298,.251,0,'iron')
      for(const dy of [-.173,.173])a.put(door,'round',iron,0,y+dy,side*hinge,.281,.066,.281,0,'iron')
    }
    for(let i=0;i<7;i++){
      const r=.258+i*.247
      bar(i%2?0x43382f:0x584335,0,2.07,r,.081,3.918,.062)
      for(const y of [.754,2.407,3.736]){
        bar(i%3?bronze:oxide,.031,y,r,.121,.113,.111,pi/4)
        if(high)bar(gold,.101,y,r,.027,.059,.059,pi/4)
      }
    }
    for(const y of [.167,.62,2.519,3.608,3.99]){
      bar(iron,.064,y,.977,.107,.127,1.927)
      bar(bronze,.123,y-.039,.977,.024,.021,1.917)
      if(high)for(let i=0;i<9;i++)
        bar(i%4?bronze:oxide,.125,y+.019,.157+i*.205,.035,.043,.045,pi/4)
    }
    // Chased bronze lettering. Bright narrow facets remain legible under the arch.
    box(leaf,0x49332b,.043,3.063,z(.978),.16,1.008,1.927,0,'stone')
    bar(shadow,.133,3.063,.978,.047,.928,1.903)
    for(const y of [2.623,3.502])bar(bronze,.164,y,.978,.036,.038,1.884)
    const stroke=(r:number,h:number,rx:number)=>{
      bar(0x926138,.184,3.062,r,.089,h,.141,rx)
      box(leaf,gold,.231,3.062,z(r),.014,h-.017,.099,0,'light',rx)
    }
    if(side>0)for(const angle of [-.601,.601])stroke(.519,.819,angle)
    for(const r of [.286,.752]){
      if(side<0)stroke(r,.68,0)
      for(const y of [2.734,3.39]){
        bar(bronze,.19,y,r,.096,.067,.29)
        box(leaf,gold,.241,y,z(r),.014,.042,.254,0,'light')
      }
    }
    for(let i=0;i<3;i++){
      const r=1.25+i*.213
      bar(i===1?oxide:bronze,.179,3.062,r,.056,.17,.17,pi/4)
      if(high)bar(gold,.213,3.062,r,.028,.052,.052,pi/4)
    }

    // Twin halves of the sun dial. Each sector belongs to its own moving leaf.
    // Narrow the end segments at the centre seam so their corners cannot cross it.
    const n=high?28:16
    for(let i=0;i<n;i++){
      const phase=(i+.5)*pi/n,s=Math.sin(phase),c=Math.cos(phase)
      const block=(r:number,w:number,d:number,x:number,tint:number)=>{
        const span=Math.min(pi*r/n*.983,((2*r-w)*s-.008)/Math.abs(c))
        bar(tint,x,hub+c*r,r*s,d,span,w,side*(phase+pi/2))
      }
      block(.609,.158,.083,.125,i%5?bronze:oxide)
      block(.509,.043,.059,.192,0xe19a55)
      block(.343,.274,.055,.116,i%4?0x564331:0x435147)
      if(high)block(.686,.031,.034,.182,gold)
    }
    for(let i=0;i<12;i++){
      const t=(i+.5)*pi/12,s=Math.sin(t),c=Math.cos(t)
      bar(i%3?bronze:gold,.178,hub+.396*c,.396*s,.062,i%3?.13:.194,.036,side*t)
      bar(i%2?0x8c5c37:gold,.176,hub+.619*c,.619*s,.042,.065,.065,side*t+pi/4)
      const r=.736+(i%3===1?.036:0)
      bar(i%3===1?gold:bronze,.13,hub+r*c,r*s,.066,i%3===1?.189:.108,.082,side*t)
    }
    // Cross bolts slide into guides in opposite directions before either leaf turns.
    const bolt=group(leaf,.252,hub+.125*side,z(0))
    leaves.push({side,leaf,bolt})
    box(bolt,bronze,0,0,.553*side,.093,.092,1.584,0,'iron')
    box(bolt,0x735137,.052,0,.543*side,.02,.031,1.44,0,'iron')
    box(bolt,gold,.029,0,-.183*side,.117,.164,.125,0,'iron')
    for(const r of [.117,.907,1.272]){
      bar(iron,.196,hub+.125*side,r,.224,.188,.089)
      bar(bronze,.316,hub+.125*side,r,.028,.207,.101)
      if(high)bar(gold,.341,hub+.125*side,r,.024,.068,.068,pi/4)
    }
  }
  function open(t:number){
    for(const {side,leaf,bolt} of leaves){
      const offset=side>0?0:.06
      bolt.position.z=side*(.482*ease(t,.035+offset,.15+offset)-hinge)
      const progress=ease(t,.21+offset,.76+offset)
      leaf.rotation.y=side*(pi/2+.033)*progress
    }
  }
  return {door,open}
}
