import * as T from 'three'
import {pivot, studio, tau, V} from './cinema-sculpt'

type P = [number, number, number]
type Paint = ReturnType<ReturnType<typeof studio>['layer']>
const {sin, cos, PI, max, abs} = Math
const sides = [-1, 1]
const black = 0x100d17, tar = 0x251c24, rust = 0x804332, steel = 0x68595b
const silver = 0xb9ac9a, ivory = 0xefdbaf, ochre = 0xaa7546, gold = 0xd7a24f
const blood = 0x82142b, gum = 0x55182a, mould = 0x326055, iris = 0x82ff96
const trim = [
  0xd33428, 0xd22d1e, 0xc04923, 0x1bbca2, 0x438863, 0x3177ab, 0xff921b,
  0xd24c72, 0x555fc5, 0xc79935, 0x348eae, 0xb73d81, 0x498c82, 0x4278bb,
  0xe87529, 0xdc3046, 0x8752b8,
]

// All distances are local to the plinth. The host can move, turn and scale
// root during a camera cut without overwriting an animated joint.
export function monster(id:number, high:boolean) {
  const root = new T.Group()
  const plinth = pivot(root)
  const chest = pivot(plinth, 0, 2)
  const head = pivot(chest, 0, .94, .24)
  const {layer} = studio(high)
  const paints = new Map<T.Group, Partial<Record<'wool'|'wet'|'lit', Paint>>>()
  const moves:(() => void)[] = []
  const accent = trim[id] ?? blood
  const glint = id === 6 || id === 7 || id === 14 ? 0xffdc76 : id === 13 || id === 5 ? 0x6cf8ff : iris
  const count = high ? 15 : 10
  // Catchlights, cloth and lacquer are each a single draw per joint.
  function paint(j:T.Group, kind:'wool'|'wet'|'lit' = 'wet') {
    const group = paints.get(j) ?? {}
    paints.set(j,group)
    return group[kind] ??= layer(j,kind)
  }
  const lamp = (j:T.Group) => paint(j,'lit')
  function oval(m:Paint,c:number,x:number,y:number,z:number,w:number,h:number,d:number,a=0,b=0) {
    const n = max(w,h,d) > .21 ? count : high ? 10 : 7
    m.append(new T.SphereGeometry(1,n,Math.ceil(n*.68)).scale(w,h,d).rotateZ(a).rotateX(b).translate(x,y,z), c)
  }
  function ring(m:Paint,c:number,x:number,y:number,z:number,r:number,wire:number,stretch=1) {
    m.append(new T.TorusGeometry(r,wire,high?6:4, r>.24 ? count*2 : count)
      .scale(1,stretch,1).translate(x,y,z),c)
  }
  function coin(m:Paint,c:number,x:number,y:number,z:number,r:number,thickness=.05,n=count) {
    m.append(new T.CylinderGeometry(r*.92,r,thickness,n).rotateX(PI/2).translate(x,y,z),c)
  }
  function plate(m:Paint,c:number,x:number,y:number,z:number,w:number,h:number,d:number,a=0) {
    m.append(new T.BoxGeometry(w,h,d).rotateZ(a).translate(x,y,z),c)
  }
  function rod(m:Paint,c:number,a:P,b:P,w:number,end=w,n=high?8:5) {
    const start=V(...a), dir=V(...b).sub(start), length=dir.length()
    const mid=start.addScaledVector(dir,.5)
    m.append(new T.CylinderGeometry(end,w,length,n)
      .applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize()))
      .translate(mid.x,mid.y,mid.z),c)
  }
  function barb(m:Paint,c:number,r:number,...points:P[]) {
    m.sweep(c,r,points,.018,high?9:6,high?7:5)
  }
  // Stamped metal / folded paper, with a central crease along the length.
  function fold(m:Paint,c:number,a:P,b:P,w:number,crease=.03,waist=.5) {
    const start=V(...a), end=V(...b), v=start.clone().lerp(end,waist)
    const cross=V(a[1]-b[1],b[0]-a[0],0).normalize().multiplyScalar(w)
    const pos = [start,v.clone().sub(cross),end,v.clone().add(cross),v.add(V(0,0,crease))]
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos.flatMap(p=>p.toArray()),3))
    g.setIndex([0,1,4,1,2,4,2,3,4,3,0,4])
    g.computeVertexNormals()
    m.append(g,c)
  }
  function chain(m:Paint,c:number,...points:P[]) {
    const curve=new T.CatmullRomCurve3(points.map(p=>V(...p)))
    const steps=Math.ceil(curve.getLength()/(high?.105:.147)), scale=curve.getLength()/steps
    for(let i=0;i<steps;i++){
      const u=(i+.5)/steps,p=curve.getPointAt(u),t=curve.getTangentAt(u)
      m.append(new T.TorusGeometry(scale*.39,scale*.113,high?5:3,high?10:7)
        .scale(1,1.58,1).rotateY(i%2?1.16:-.18)
        .applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1),t)).translate(p.x,p.y,p.z),c)
    }
  }
  function studs(m:Paint,c:number,x:number,y:number,z:number,r:number,n:number,size:number) {
    for(let i=0;i<n;i++) coin(m,c,x+r*sin(tau*i/n),y+r*cos(tau*i/n),z,size,size*.8,6)
  }
  function lens(j:T.Group,x:number,y:number,z:number,r:number,c=glint) {
    const m=paint(j)
    coin(m,black,x,y,z,r,.4*r)
    ring(m,ochre,x,y,z+.18*r,r,.085*r)
    ring(m,silver,x,y,z+.22*r,r*.81,.05*r)
    oval(m,tar,x,y,z+.22*r,.77*r,.77*r,.3*r)
    ring(lamp(j),c,x,y,z+.43*r,.56*r,.054*r)
    oval(lamp(j),c,x,y,z+.47*r,.31*r,.31*r,.12*r)
    oval(lamp(j),0xffffff,x-r*.22,y+r*.25,z+.57*r,.087*r,.087*r,.06*r)
  }

  let t=0, sway=0, draw=0, cut=0, recoil=0, fall=0, sleeping=1, motion=1
  let hover=0, twist=.13, lunge=.24
  const bone=paint(chest), crown=paint(head), cloth=paint(chest,'wool')
  // Off-white zygomatic arches and a separately hinged jaw. The skull can
  // stand alone, hide under a crown, or be one of several independent faces.
  function skull(j:T.Group,mask=ivory,fangs=false) {
    const m=paint(j), light=lamp(j)
    m.loft(mask,[
      [-.17,.102,.056,.19],[-.13,.14,.12,.16],[-.02,.244,.21,.045],
      [.105,.27,.25,-.016],[.22,.235,.215,-.04],[.295,.14,.14,-.04],[.32,.004,.004,-.04],
    ],.84,count)
    oval(m,black,0,-.153,.207,.142,.112,.053)
    for(const s of sides) {
      oval(m,tar,s*.137,.017,.217,.108,.103,.057,.21*s)
      oval(m,black,s*.132,.018,.25,.089,.073,.04,.28*s)
      oval(light,glint,s*.123,.014,.286,.054,.024,.018,.28*s)
      oval(light,0xeaffbf,s*.123,.014,.299,.012,.021,.006)
      barb(m,mask,.063,[s*.017,.069,.256],[s*.14,.12,.235],[s*.29,.14,.07])
      barb(m,mask,.051,[s*.224,-.045,.14],[s*.18,-.099,.213],[s*.092,-.14,.244])
      rod(m,black,[s*.026,-.099,.28],[0,-.012,.26],.03,.009)
      for(let k=0;k<4;k++) {
        const x=s*(.017+.034*k), z=.287-.009*k
        rod(m,ivory,[x,-.124,z],[x,-.175-.008*sin(k)-(fangs&&k===3?.102:0),z+.009],.021,.009,5)
      }
    }
    const jaw=pivot(j,0,-.072,.048), lower=paint(jaw)
    for(const s of sides) {
      lower.sweep(mask,.03,[[s*.19,0,0],[s*.134,-.156,.128],[0,-.184,.21]],1.54)
      for(let k=0;k<3;k++) {
        const x=s*(.018+k*.036)
        rod(lower,ivory,[x,-.17,.215-k*.011],[x,-.113,.223-k*.011],.017,.006,5)
      }
    }
    moves.push(()=>{jaw.rotation.x = id===11?0:-.07-.07*sway-.32*draw-.71*cut-.22*fall})
  }

  function ribs(width=.55,skin=steel) {
    const m=paint(chest)
    cloth.loft(tar,[
      [-.97,.2,.11,0],[-.8,width*.57,.21,-.055],[-.48,width*.38,.17,-.05],
      [-.26,width*.53,.22,0],[.155,width,.3,0],[.39,width*.96,.236,-.02],
      [.5,.2,.17,0],[.55,.09,.1,0],
    ],.78,count)
    rod(m,skin,[0,.36,-.03],[0,.91,.2],.173,.094)
    for(let k=0;k<5;k++) m.band(ochre,0,.49+.077*k,.044+k*.035,.156-.01*k,.022)
    for(const s of sides) {
      for(let k=0;k<6;k++) {
        const y=.32-k*.122,r=width*(1-.056*k-.017*k*k)
        m.sweep(skin,.061-k*.004,[
          [s*.04,y,-.151],[s*r,y-.035,.027],[s*r*.69,y-.098,.242-k*.004],
          [s*(.068+k*.009),y+.008,.343-k*.023],
        ],.57)
      }
      barb(m,skin,.061,[s*.17,-.86,.137],[s*width*.65,-.69,.13],[s*width*.8,-.52,.045])
      m.sweep(rust,.037,[[s*.09,.53,.06],[s*.15,.073,.272],[s*.045,-.54,.136],[s*.16,-.76,.04]],.66)
    }
    for(let i=0;i<5;i++) oval(m,ochre,0,-.35-.094*i,.188,.075,.05,.077)
    fold(m,skin,[0,.39,.33],[0,-.24,.267],.065,.044)
  }

  // The supporting feet belong to the plinth. The upper body can anticipate
  // a strike without sliding the toes along the floor.
  function shanks(span=.49,w=.119,armour=steel) {
    for(const s of sides) {
      const knee=s*span, x=s*(span+.074)
      rod(bone,tar,[s*.208,-.641,-.05],[knee,-1.23,.154],w*1.41,w)
      const boot=paint(plinth)
      oval(boot,armour,knee,.795,.147,w*1.31,w*1.44,w*1.34)
      coin(boot,gold,knee,.807,.15+w*1.29,w*.58)
      for(const d of sides)
        rod(boot,d>0?armour:rust,[knee+d*w*.6,.778,.132],[x+d*.045,.16,-.03],w*.53,w*.37)
      boot.band(ochre,x,.195,-.031,1.03*w,.029)
      oval(boot,tar,x,.118,.053,w*1.25,.126,w*1.8)
      for(let k=-1;k<=1;k++) {
        barb(boot,silver,w*.48,[x+k*w*.55,.116,.11],[x+k*w*.72,.105,.23],[x+k*w*.99,.012,.409-.06*abs(k)])
      }
    }
  }
  function train(c:number, radius=.74) {
    const hem=paint(plinth,'wool')
    hem.loft(tar,[[.146,radius*.79,.42,-.19],[.59,radius*.56,.35,-.118],[1.23,.32,.19,0],[1.59,.23,.17,0]],.84,count)
    for(let k=0;k<19;k++) {
      const a=tau*k/19, x=sin(a),z=cos(a)
      const tip=.018+.26*(.5+.5*sin(k*8.15))**2
      hem.sweep(k%3===0?c:k%3===1?tar:gum,.093,[
        [x*.238,1.473,z*.13],[x*.36,.94,z*.248-.037],[x*radius*.78,.43,z*.439-.15],
        [x*radius+.151*cos(a),tip,z*.598-.23],
      ],.32,7,5)
      if(k%2===0) barb(hem,c,.124,[x*.23,1.32,z*.16],[x*.41,.68,z*.33],[x*radius*1.2,tip*.5,z*.6-.13])
    }
    for(let k=0;k<3;k++) bone.band(k===1?gold:rust,0,-.609-k*.072,0,.304+.026*k,.045,.78)
  }

  function talons(j:T.Group,s:number,c=ivory) {
    const m=paint(j)
    oval(m,c,0,0,0,.133,.182,.086)
    for(let k=-1;k<=2;k++) {
      const x=(k-.5)*.064
      const end=-.393+abs(k-.5)*.043
      rod(m,c,[x,-.046,0],[x*1.47,end+.112,.043],.032,.024)
      barb(m,c,.028,[x*1.47,end+.122,.043],[x*1.46,end,.108],[x*1.29,end-.073,.203])
    }
    barb(m,c,.05,[-s*.089,.013,0],[-s*.19,-.097,.099],[-s*.18,-.193,.21])
  }

  // elbow flexes toward the camera. The attributes at the wrist are authored
  // vertically in palm space and can counter-rotate to stay upright.
  function arm(s:number, x:number, y:number, angle:number, bend:number, size=1, c=steel, delay=0) {
    const shoulder=pivot(chest,s*x,y,delay?-.16:.01)
    shoulder.scale.setScalar(size)
    const upper=paint(shoulder)
    oval(upper,c,0,0,0,.201,.19,.19)
    coin(upper,ochre,0,0,.173,.113)
    coin(upper,tar,0,0,.199,.063)
    for(const d of sides) rod(upper,d>0?c:rust,[d*.09,-.03,0],[d*.039,-.66,.018],.079,.047)
    upper.band(ochre,0,-.31,0,.126,.024)
    const elbow=pivot(shoulder,0,-.644,.018), fore=paint(elbow)
    oval(fore,c,0,0,0,.12,.129,.124)
    fore.loft(c,[[-.67,.074,.064,0],[-.53,.094,.084,0],[-.206,.155,.135,0],[-.056,.116,.096,0]],.77,high?12:8)
    for(let i=0;i<3;i++) fore.band(i===1?tar:gold,0,-.515-.044*i,0,.099-i*.006,.022)
    const hand=pivot(elbow,0,-.69,0)
    const phase=s*1.42+delay*9
    moves.push(()=>{
      const attack=cut*(1-delay*.47)
      shoulder.rotation.set(.091+.42*draw-attack*1.12-.06*sway, -.14*s*draw,
        s*(angle+.06*sin(t*1.8+phase)*motion+.69*draw-.34*attack+.22*recoil-.32*fall),'ZXY')
      elbow.rotation.set(-bend-.32*draw+attack*(bend-.439)+.24*fall,0,-s*(angle*.74+.164+.31*attack))
      hand.rotation.x = .18*sway+.44*draw-.29*attack
    })
    return hand
  }

  function halo(j:T.Group,r:number,c=gold) {
    const m=paint(j)
    ring(m,c,0,0,0,r,.039)
    ring(m,steel,0,0,-.03,r+.073,.021)
    studs(m,silver,0,0,.03,r,16,.021)
  }
  function balanceBeam() {
    const beam=pivot(chest,0,.52,.518), m=paint(beam)
    for(const s of sides) {
      rod(m,ochre,[0,0,0],[1.24*s,0,0],.073,.037)
      fold(m,gold,[1.09*s,0,0],[1.42*s,.203,0],.069)
      ring(m,steel,1.22*s,0,0,.082,.022)
      const pan=pivot(beam,1.22*s,0,0), dish=paint(pan)
      for(let k=0;k<3;k++) {
        const a=tau*k/3+.21
        chain(dish,ochre,[0,-.05,0],[sin(a)*.143,-.43,cos(a)*.143],[sin(a)*.314,-.859,cos(a)*.314])
      }
      dish.loft(gold,[[-1.001,.03,.03,0],[-.96,.21,.21,0],[-.862,.35,.35,0]],1,count)
      dish.band(silver,0,-.86,0,.344,.024)
      if(s>0) {
        for(let i=0;i<5;i++) {
          const h=.163+i*.084
          plate(dish,ochre,.2-i*.095,-.86+h/2,0,.08,h,.111)
          for(let k=0;k<i;k++) plate(lamp(pan),glint,.2-i*.095,-.79+k*.09,.059,.028,.043,.012)
        }
      } else {
        oval(dish,ochre,0,-.79,0,.236,.127,.13)
        for(let k=-1;k<=1;k++) oval(dish,ivory,.086*k,-.717,.063,.021,.044,.058,.4)
      }
      moves.push(()=>{pan.rotation.z=-beam.rotation.z+s*.18*cut})
    }
    coin(m,gold,0,0,.01,.16)
    coin(m,accent,0,0,.04,.113)
    moves.push(()=>{beam.rotation.z=.15+.19*sway-.54*draw+.47*cut})
  }
  function tentacles(j:T.Group,n:number,r:number,c:number,wire=false) {
    for(let i=0;i<n;i++) {
      const a=i*tau/n+.27, w=pivot(j,r*.22*sin(a),-.4,r*.2*cos(a))
      const m=paint(w), len=1.28+.188*sin(i*7.31)
      const arc:P[]=[[0,0,0],[.29,-.419,.08],[.25,-len*.82,.253],[r*.67,-len,.193],[r,-len+.236,-.23]]
      barb(m,i%2?c:steel,.154,...arc)
      m.sweep(wire?gold:accent,.026,arc.map(([x,y,z])=>[x,y,z+.08]),.1)
      if(!wire) for(let k=1;k<7;k++) {
        const u=k/7
        coin(m,ivory,.33*u,-len*u*.67,.14+.209*u,.054*(1-.38*u),.023)
      }
      moves.push(()=>{
        w.rotation.set(.113*sin(t*1.71+i)*motion,(a-PI/2)+.18*sway+.24*draw,
          .077*sin(t*1.91+i)*motion+.08*draw+.617*cut*(.71+.29*sin(i*5)),'YXZ')
      })
    }
  }

  switch(id) {
    case 0: { // The ledger opens. Each page has been crossed out in iron.
      train(gum); ribs(.541,silver); skull(head,ivory,true)
      crown.loft(blood,[[.13,.263,.193,-.06],[.24,.32,.239,-.064],[.49,.222,.174,-.049],[.81,.004,.004,0]],.66,count)
      crown.band(gold,0,.221,-.034,.31,.036,.782)
      fold(crown,gold,[0,.218,.2],[0,.765,.038],.053)
      lens(chest,0,.023,.383,.169)
      for(const s of sides) {
        const wing=pivot(chest,.15*s,.078,-.239), book=paint(wing)
        plate(book,gum,s*.733,.16,-.091,1.399,1.858,.129)
        for(let k=0;k<4;k++) plate(book,k%2?ivory:ochre,s*(.727-.015*k),.16,.031*k,1.332-.035*k,1.75-.032*k,.027)
        for(let k=0;k<12;k++) {
          const w=.43+.275*(1+sin(k*5))
          plate(book,k%3?tar:blood,s*(1.297-w*.5),.845-.122*k,.109,w,.046,.023)
        }
        for(const d of sides) {
          fold(book,gold,[1.44*s,.17+.94*d,.14],[.956*s,.17+.581*d,.14],.087)
          coin(book,gold,1.342*s,.17+.827*d,.141,.058)
        }
        chain(book,steel,[s*1.42,.823,.151],[s*.826,.246,.21],[s*.204,-.611,.15])
        coin(book,blood,.984*s,.382,.205,.135)
        ring(book,gold,.984*s,.382,.237,.083,.012)
        moves.push(()=>{
          wing.rotation.set(-.11,s*(-.21-.11*sway+.51*draw-1.024*cut),s*(.22+.04*sway-.46*draw),'ZYX')
        })
        const hand=arm(s,.523,.304,.51,.671,1,silver)
        talons(hand,s)
        if(s<0) {
          const rodEnd=paint(hand)
          rod(rodEnd,ochre,[0,-.69,.09],[0,.74,.09],.042,.063)
          rod(rodEnd,rust,[0,.63,.09],[0,.872,.09],.094,.254)
          rod(rodEnd,gold,[0,.87,.09],[0,.92,.09],.254,.254)
          moves.push(()=>{hand.rotation.x=.4-.89*cut})
        }
      }
      break
    }
    case 1: { // Marching machine. An entire rack of graduated blades salutes.
      shanks(.493,.158); ribs(.646,rust); skull(head,silver)
      crown.loft(tar,[[.08,.295,.25,-.052],[.225,.392,.348,-.054],[.49,.41,.331,-.061],[.536,.31,.238,-.05],[.538,.01,.01,0]],.77,count)
      crown.band(accent,0,.225,-.033,.383,.052,.918)
      oval(crown,black,0,.117,.204,.331,.033,.25)
      coin(crown,gold,0,.278,.325,.098)
      for(const s of sides) {
        oval(bone,tar,.56*s,.401,0,.349,.16,.29)
        for(let i=0;i<7;i++) rod(bone,gold,[s*(.35+.068*i),.382,.203],[s*(.35+.068*i),.151,.249],.021,.028)
        const hand=arm(s,.643,.322,.265,.359,1.044), blade=paint(hand)
        oval(blade,tar,0,0,0,.166,.178,.12)
        plate(blade,silver,0,.335,.106,.183,2.091,.066)
        plate(blade,accent,s*.075,.335,.151,.02,2.091,.019)
        for(let k=0;k<=20;k++) plate(blade,tar,-s*.052,-.643+k*.1,.146,k%5===0?.12:.062,.016,.012)
        fold(blade,silver,[0,1.236,.106],[0,1.768,.106],.093,.055,.269)
        for(let k=0;k<3;k++) {
          rod(bone,steel,[s*.44,.361,-.16],[s*(.806+.224*k),1.79-.19*k,-.15],.069,.023)
          rod(bone,gold,[s*(.806+.224*k),1.79-.19*k,-.15],[s*(.872+.237*k),1.954-.19*k,-.15],.067,.003)
        }
        moves.push(()=>{
          hand.rotation.x=.483+.22*sway*s-1.347*draw+1.692*cut
          hand.rotation.z=s*(-.142-.25*draw+.495*cut)
        })
      }
      twist=.296
      break
    }
    case 2: { // Towers and bread. A counterweight drops into the viewer's lane.
      shanks(.651,.195,rust); ribs(.737,ochre); balanceBeam()
      oval(cloth,gum,0,-.29,-.037,.673,.711,.438)
      for(let k=0;k<4;k++) bone.band(k%2?rust:ochre,0,-.71+.127*k,-.028,.596+.032*k,.029,.651)
      skull(head,ivory,true); head.scale.set(1.34,1.14,1.16)
      for(const s of sides) {
        barb(crown,ochre,.119,[s*.204,.123,0],[s*.471,.186,0],[s*.506,.423,.043],[s*.39,.469,.165])
        barb(crown,silver,.05,[s*.103,-.183,.192],[s*.248,-.153,.229],[s*.265,.017,.321])
        const hand=arm(s,.737,.242,.79,.331,1.18,rust)
        talons(hand,s,ochre)
        ring(paint(hand),gold,0,-.233,.156,.182,.024)
      }
      lunge=.34; break
    }
    case 3: { // Three porcelain witnesses suspended by a common larynx.
      hover=.116; tentacles(chest,7,1.014,mould,true); ribs(.449,mould)
      for(let i=-1;i<=1;i++) {
        const face=i ? pivot(chest,i*.756,.822,.056) : head
        const m=paint(face)
        if(i) m.sweep(mould,.142,[[0,-.151,-.11],[0,-.412,-.089],[-i*.251,-.662,-.073],[-i*.71,-.819,0]],.59)
        skull(face,i?silver:ivory)
        halo(pivot(face,0,.058,-.175),.379,accent)
        for(let k=0;k<5;k++) {
          const x=(k-2)*.073
          plate(m,tar,x,.282,-.097,.051,.23+.291*abs(cos(k*8+i)),.078)
          coin(lamp(face),glint,x,.396+.145*abs(cos(k*8+i)),-.05,.021)
        }
        if(i) moves.push(()=>{
          face.position.y=.779+.179*sin(t*1.89+i)*motion-.2*draw+.126*cut
          face.position.z=.056-.29*draw+cut*(.7+.284*sway*i)
          face.rotation.set(.143*sway-.231*draw,i*(.36+.2*sway-.73*cut),-.18*i*sway)
        })
      }
      for(const s of sides) for(let k=0;k<2;k++) {
        const hand=arm(s,.435,.242-.447*k,1.223-k*.712,.728,.836,mould,k*.55)
        talons(hand,s)
        const m=paint(hand)
        ring(m,gold,0,-.038,.106,.108,.023)
        coin(lamp(hand),glint,0,-.038,.113,.048)
      }
      break
    }
    case 4: { // Drowned key bearer beneath a broken gable.
      train(mould,.933); ribs(.425,mould); skull(head)
      const veil=paint(head,'wool')
      for(let i=0;i<15;i++) {
        const a=(i/14-.5)*4.195,x=sin(a),z=-cos(a)
        barb(veil,i%3?mould:tar,.099,[0,.256,-.086],[x*.349,.178,z*.241],
          [x*.439,-.243,z*.289],[x*.479,-1.233-.421*cos(i*8),z*.318])
      }
      for(const s of sides) {
        rod(bone,ochre,[s*.988,.195,-.121],[s*.988,1.115,-.121],.086,.072)
        rod(bone,rust,[s*1.216,1.002,-.133],[0,1.779,-.133],.102,.062)
        chain(bone,gold,[0,1.739,-.054],[s*.747,.917,-.021],[s*.976,.682,-.037])
        const key=arm(s,.491,.307,.697,.664,1,mould), m=paint(key)
        talons(key,s)
        rod(m,gold,[0,-.721,.178],[0,.642,.178],.057,.069)
        ring(m,gold,0,.82,.178,.221,.044)
        for(const d of sides) ring(m,ochre,d*.177,.951,.178,.124,.026)
        for(let k=0;k<3;k++) plate(m,gold,s*.109,-.687+k*.103,.178,k===1?.146:.289,.068,.093)
        moves.push(()=>{key.rotation.set(.507-.511*draw+1.217*cut,0,-s*(.296-.17*sway+.773*cut))})
      }
      coin(crown,black,0,.147,.249,.041)
      fold(crown,black,[0,.147,.249],[0,.071,.277],.03,.01,.82)
      break
    }

    case 5: { // The border at sea, a bathysphere dragged by eight arms.
      hover=.059; tentacles(chest,8,1.121,mould)
      head.position.y=.811
      oval(bone,mould,0,-.074,0,.681,.624,.487)
      oval(crown,rust,0,0,-.094,.627,.619,.56)
      for(let k=0;k<3;k++) crown.band(k%2?silver:ochre,0,-.474-k*.082,-.108,.571+.044*k,.052)
      lens(head,0,.108,.393,.354)
      studs(crown,silver,0,.108,.456,.385,12,.028)
      const jaw=pivot(head,0,-.223,.022), m=paint(jaw)
      oval(crown,black,0,-.341,.364,.368,.204,.156)
      m.sweep(rust,.096,[[-.492,0,.011],[-.335,-.238,.442],[0,-.292,.545],[.335,-.238,.442],[.492,0,.011]],1,14)
      for(let k=-4;k<=4;k++) {
        const x=k*.076,z=.546-.105*k*k/16
        rod(crown,ivory,[x,-.179,z],[x,-.299-.041*cos(k*8),z+.033],.044,.001)
        rod(m,silver,[x,-.26,z],[x,-.109+.04*cos(k*7),z+.011],.037,.001)
      }
      moves.push(()=>{jaw.rotation.x=.114+.09*sway+.388*draw-.314*cut})
      for(const s of sides) {
        ring(crown,ochre,s*.588,0,-.136,.139,.04)
        chain(bone,silver,[s*.566,.198,.094],[s*1.169,-.078,.381],[s*1.159,.641,.214])
        const anchor=pivot(chest,s*1.159,.641,.214), hook=paint(anchor)
        rod(hook,steel,[0,0,0],[0,-.888,0],.053)
        rod(hook,gold,[-.216,-.225,0],[.216,-.225,0],.039)
        for(const d of sides) barb(hook,silver,.078,[0,-.855,0],[d*.231,-.766,0],[d*.307,-.547,0])
        moves.push(()=>{anchor.rotation.set(-.315*sway+.65*draw-1.472*cut,0,s*(.259+.42*draw))})
      }
      break
    }
    case 6: { // A mechanical eclipse, hooked rays snap open around the mask.
      hover=.143
      const sun=pivot(chest,0,.701,-.113), corona=paint(sun)
      coin(corona,tar,0,0,0,.681,.261,32)
      ring(corona,gold,0,0,.135,.627,.058)
      ring(lamp(sun),accent,0,0,.168,.522,.023)
      head.position.y=.717; skull(head,ochre,true); head.scale.setScalar(1.379)
      for(let i=0;i<22;i++) {
        const a=tau*i/22, x=sin(a), y=cos(a), end=i%2?1.181:.938
        fold(corona,i%2?gold:rust,[x*.541,y*.541,.046],[sin(a+.152)*end,cos(a+.152)*end,.092],.123,.059,.322)
        coin(corona,silver,x*.717,y*.717,.162,.024)
      }
      moves.push(()=>{
        sun.rotation.z=t*.129*motion+.517*draw-.725*cut
        sun.scale.setScalar(1-.128*draw+.149*cut)
      })
      for(let i=-5;i<=5;i++) {
        const x=i*.141, len=1.521+.235*cos(i*8)
        chain(bone,i%2?steel:ochre,[x*.628,.321,-.162],[x,-.621,-.112],[x*1.141,-len+.202,.016])
        fold(bone,silver,[x*1.141,-len+.221,.016],[x*1.141,-len-.104,.017],.069)
      }
      for(const s of sides) {
        const hand=arm(s,.522,.216,1.179,.679,1,ochre)
        talons(hand,s)
        for(let i=0;i<3;i++) barb(paint(hand),gold,.056,[s*.089,-i*.073,.03],[s*.414,-.096-i*.118,.071],[s*.411,-.613-i*.087,.215])
      }
      break
    }
    case 7: { // The glass empties while two clock hands become scythes.
      shanks(.403,.088,ochre)
      for(const s of sides) {
        rod(bone,gold,[s*.498,-.716,0],[s*.498,.46,0],.042)
        rod(bone,ochre,[0,-.121,.173],[s*.522,.452,.173],.033)
        rod(bone,ochre,[0,-.121,.173],[s*.522,-.706,.173],.033)
        bone.band(ochre,0,-.121+.602*s,0,.549,.068,.608)
      }
      cloth.loft(accent,[[-.691,.484,.293,0],[-.499,.313,.191,0],[-.115,.047,.048,0],[.181,.312,.18,0],[.436,.468,.285,0]],.92,count)
      const sand=pivot(chest,0,-.115,.159)
      fold(lamp(sand),glint,[0,.389,.072],[0,-.53,.042],.027,.023)
      moves.push(()=>{sand.scale.y=.74+.25*sway})
      head.position.y=.936
      coin(crown,tar,0,0,0,.468,.183,32)
      halo(head,.451)
      for(let i=0;i<12;i++){
        const a=tau*i/12
        plate(crown,ivory,.364*sin(a),.364*cos(a),.101,.031,i%3?.06:.11,.042,-a)
      }
      lens(head,0,0,.131,.126)
      for(const s of sides) {
        const hand=arm(s,.599,.338,.956,.561), m=paint(hand)
        talons(hand,s)
        rod(m,ochre,[0,-.631,.114],[0,.895,.114],.046)
        barb(m,silver,.127,[0,.85,.114],[s*.346,.793,.129],[s*.538,.513,.205],[s*.555,.028,.314])
        const needle=pivot(head,0,0,.235)
        fold(paint(needle),ivory,[0,-.09,0],[0,s>0?.417:.28,0],.041)
        moves.push(()=>{
          needle.rotation.z=s*(.476+t*motion*(s>0?1.7:.17)+1.548*draw-1.586*cut)
          hand.rotation.set(.563+.33*draw+1.452*cut,0,-s*(.343+.109*sway-.79*cut))
        })
      }
      break
    }
    case 8: { // Compound surveillance camera, walking on folded tripods.
      oval(bone,tar,0,-.133,-.182,.628,.556,.687)
      oval(crown,steel,0,-.17,-.135,.51,.501,.448)
      lens(head,0,-.078,.312,.377)
      for(const s of sides) {
        for(let k=0;k<4;k++) {
          const leg=pivot(chest,s*.282,-.106,-.442+k*.284), m=paint(leg)
          const x=s*(1.189-.148*k), height=.532-.169*k
          rod(m,steel,[0,0,0],[x,height,0],.117,.067)
          rod(m,ochre,[0,-.081,.027],[x,height-.097,.032],.045,.019)
          coin(m,silver,x,height,0,.159,.196)
          coin(m,black,x,height,.1,.091)
          const knee=pivot(leg,x,height), lower=paint(knee)
          rod(lower,tar,[0,0,0],[s*.193,-1.47-height,.147],.104,.058)
          rod(lower,silver,[s*.083,0,.034],[s*.263,-1.45-height,.161],.034,.024)
          barb(lower,ochre,.083,[s*.19,-1.427-height,.15],[s*.156,-1.762-height,.239],[0,-1.877-height,.451])
          moves.push(()=>{
            const step=max(0,sin(t*2.176+k*PI+s*1.57))*motion
            leg.rotation.z=s*(step*.046+draw*.113+(k===3?.61*cut:0))
            knee.rotation.x=-step*.16-(k>=2?.679*cut:0)
          })
        }
        for(let k=0;k<3;k++) {
          const stalk=pivot(chest,s*(.311+k*.149),.143,-.191), m=paint(stalk)
          const x=s*(.216+k*.104), h=1.461-k*.401
          m.sweep(steel,.053,[[0,0,0],[x*.887,h*.72,0],[x,h,.214]])
          lens(stalk,x,h,.259,.198)
          moves.push(()=>{stalk.rotation.set(.093*sway+.694*cut,0,s*(.126*sin(t+k)*motion+.196*draw))})
        }
      }
      for(let k=0;k<5;k++) lens(chest,(k-2)*.179,.227-.044*abs(k-2),.402,.094)
      break
    }
    case 9: { // A ballot furnace devours its own output.
      shanks(.537,.178,rust); ribs(.651,ochre)
      head.position.y=.816
      crown.loft(rust,[[-.412,.582,.391,0],[-.171,.49,.331,0],[.162,.527,.281,0],[.385,.373,.235,0],[.42,.011,.01,0]],.282,count)
      plate(crown,black,0,-.092,.344,.894,.226,.103)
      plate(lamp(head),accent,0,-.083,.399,.811,.054,.013)
      for(let k=-5;k<=5;k++) {
        const x=.074*k
        rod(crown,silver,[x,.04,.413],[x,-.049-.047*cos(k),.419],.031,.003)
        rod(crown,silver,[x,-.206,.413],[x,-.149+.036*cos(k),.432],.029,.003)
      }
      for(const s of sides) {
        lens(head,s*.221,.176,.293,.123)
        const paper=pivot(head,s*.116,.321,-.046)
        for(let i=0;i<3;i++){
          const a=-s*(i*.327+.102), m=paint(paper)
          plate(m,ivory,-.224*sin(a),.224*cos(a),.051*i,.35,.746,.018,a)
          plate(m,blood,-.459*sin(a),.459*cos(a),.051*i+.013,.178,.043,.018,a)
        }
        moves.push(()=>{paper.position.y=.324+.069*sway-.374*cut})
        const press=arm(s,.664,.275,.427,.967,1.047,rust), ram=paint(press)
        oval(ram,steel,0,0,0,.303,.379,.297)
        coin(ram,gold,0,-.036,.27,.25)
        for(const d of sides) plate(ram,blood,0,-.043,.302,.043,.313,.031,d*.752)
        for(let k=0;k<3;k++) ram.band(ochre,0,.123+.063*k,0,.293-k*.036,.027)
      }
      break
    }

    case 10: { // The round applicant, the square mould and two calipers.
      shanks(.392,.104,silver); ribs(.393,silver)
      oval(crown,accent,0,0,0,.346,.346,.346)
      lens(head,0,0,.297,.185)
      for(const s of sides) {
        const die=pivot(head,s*.48,0,.056), m=paint(die)
        plate(m,steel,0,0,0,.148,1.121,.274)
        for(const d of sides) {
          plate(m,steel,-s*.238,d*.481,0,.49,.156,.286)
          coin(m,gold,0,d*.481,.148,.053)
        }
        for(let i=0;i<6;i++) rod(m,silver,[0,.299-i*.115,.117],[-s*.119,.299-i*.115,.117],.033,.001)
        moves.push(()=>{die.position.x=s*(.476+.192*draw-.103*cut)})
        const grip=arm(s,.397,.318,.996,.372,.94,silver), tool=paint(grip)
        ring(tool,ochre,0,0,0,.147,.05)
        for(const d of sides) {
          tool.sweep(silver,.053,[[0,0,.031],[d*.231,-.184,.031],[d*.172,-.46,.06],[d*.07,-.581,.272]],.174)
        }
        moves.push(()=>{grip.rotation.x=-.631-.322*sway+.452*draw-.776*cut})
      }
      break
    }
    case 11: { // A silent choir. Sutures bind the mouth beneath organ pipes.
      train(gum,.982); ribs(.481,ivory); skull(head)
      head.scale.set(1.171,1.24,1.037)
      oval(crown,gum,0,-.157,.291,.181,.094,.038)
      for(let k=-3;k<=3;k++) {
        const x=k*.045
        rod(crown,ochre,[x-.02,-.227,.319],[x+.02,-.088,.329],.012)
      }
      halo(pivot(head,0,.037,-.211),.39)
      for(const s of sides) {
        for(let i=0;i<5;i++) {
          const x=s*(.553+.203*i), y=1.629-i*.215
          rod(bone,i%2?ochre:steel,[x,-.472,-.181],[x,y,-.181],.081,.093)
          bone.band(gold,x,y,-.181,.097,.023)
          plate(bone,black,x,y-.151,-.087,.096,.142,.017)
          chain(bone,gold,[x,y-.411,-.093],[x,-.5-.177*i,-.028])
          fold(bone,accent,[x,-.456-.177*i,-.041],[x,-.782-.177*i,-.021],.064)
        }
        const hand=arm(s,.451,.325,.428,1.793,.932,ivory)
        talons(hand,s)
        moves.push(()=>{hand.rotation.set(-1.36+.63*cut,0,s*.422)})
      }
      break
    }
    case 12: { // A refinery on legs. Bellows pull the respirator forward.
      shanks(.684,.211,mould); ribs(.742,rust)
      oval(bone,mould,0,-.178,-.253,.891,.706,.633)
      skull(head,steel)
      for(const s of sides) {
        for(let k=0;k<3;k++) {
          const x=s*(.591+.231*k), y=1.632-.288*k
          rod(bone,steel,[x,-.184,-.327],[x,y,-.327],.151,.114)
          for(let d=0;d<3;d++) rod(bone,d%2?ivory:rust,[x,y-.118*d,-.327],[x,y-.118*(d+1),-.327],.123,.125)
          bone.band(ochre,x,y,-.327,.128,.021)
        }
        lens(head,s*.153,.062,.243,.107)
        coin(crown,mould,s*.162,-.171,.278,.154,.181)
        for(let i=-2;i<=2;i++) plate(crown,black,s*.162,-.171+i*.046,.376,.174-.024*abs(i),.021,.021)
        bone.sweep(black,.091,[[s*.21,.741,.479],[s*.46,.182,.572],[s*.672,.202,.3],[s*.774,.496,-.294]])
        const hand=arm(s,.809,.266,.469,.443,1.159,mould), drill=paint(hand)
        rod(drill,rust,[0,.286,0],[0,-.198,0],.212,.296)
        for(let i=0;i<6;i++) drill.band(i%2?ochre:steel,0,-.174-.087*i,0,.291-.045*i,.053)
        rod(drill,silver,[0,-.191,0],[0,-.812,0],.276,.004)
        moves.push(()=>{hand.rotation.set(-.412-.614*cut,t*1.164*motion+draw*1.741,0)})
      }
      lunge=.361
      break
    }
    case 13: { // Reservoir jellyfish. A ribbed cistern and a crown of taps.
      hover=.078; tentacles(chest,9,1.218,accent,true)
      bone.loft(mould,[[-.499,.19,.194,0],[-.117,.321,.297,0],[.191,.481,.397,0],[.631,.519,.481,0]],.85,count)
      for(let k=0;k<6;k++) bone.band(k%2?steel:accent,0,-.341+.124*k,0,.267+.051*k,.067,.861)
      head.position.y=.719
      crown.loft(accent,[[-.29,1.1,.69,-.118],[-.061,1.019,.681,-.118],[.249,.86,.583,-.104],[.498,.593,.371,-.081],[.581,.144,.146,0],[.611,.006,.008,0]],1,count*2)
      crown.band(ochre,0,-.254,-.103,1.105,.056,.632)
      for(let i=0;i<12;i++){
        const a=tau*i/12,x=sin(a),z=cos(a)
        crown.sweep(silver,.031,[[0,.599,0],[x*.738,.391,z*.515-.097],[x*1.109,-.287,z*.716-.108]])
        if(z>.01) lens(head,x*.953,-.251,z*.652-.059,.104)
      }
      lens(head,0,.116,.586,.235)
      for(const s of sides) {
        crown.sweep(ochre,.083,[[s*.591,.431,0],[s*.591,.827,0],[s*.954,.817,0],[s*.998,.569,.073]])
        rod(crown,silver,[s*.76,.781,0],[s*.76,1.051,0],.038)
        rod(crown,rust,[s*.543,1.051,0],[s*.976,1.051,0],.032)
        fold(lamp(head),glint,[s*.998,.553,.081],[s*.998,.167,.138],.059,.028,.752)
      }
      moves.push(()=>{head.scale.set(1+.037*sway-.17*draw+.198*cut,1+.21*draw-.11*cut,1)})
      break
    }
    case 14: { // A cutter crops the world with four crossing knives.
      shanks(.598,.117,ochre); ribs(.506,steel)
      skull(head,tar,true)
      const frame=pivot(head,0,0,.163), m=paint(frame)
      for(const s of sides) {
        plate(m,ochre,0,.365*s,0,1.224,.123,.156)
        plate(m,rust,.57*s,0,0,.117,.764,.139)
        for(let k=-5;k<=5;k++) plate(m,black,k*.099,.366*s,.086,.055,.073,.023)
        lens(head,s*.118,.028,.237,.101)
        for(let i=0;i<2;i++) {
          const hand=arm(s,.567,.351-.582*i,1.221-.548*i,.41,.894,steel,i*.611)
          const blade=paint(hand)
          coin(blade,ochre,0,0,.124,.152)
          coin(blade,tar,0,0,.157,.082, .047,6)
          fold(blade,silver,[0,.037,.119],[0,1.391,.19],.141,.053,.29)
          ring(blade,gold,0,-.241,.108,.13,.032,1.417)
          moves.push(()=>{
            hand.rotation.set(.311+.142*draw+.361*cut,0,s*((i?1.981:.279)-.751*draw+(i?-1.27:1.714)*cut))
          })
        }
      }
      moves.push(()=>{frame.rotation.z=.143*sway+.318*draw-.582*cut})
      twist=.296; break
    }
    case 15: { // The pulse is chained to the ticket dispenser.
      train(steel,.693); ribs(.531,silver); skull(head,ivory)
      oval(crown,mould,0,-.161,.286,.232,.149,.106)
      for(let k=0;k<3;k++) plate(crown,silver,0,-.105-k*.056,.382,.31,.013,.012)
      const pulse=pivot(chest,0,-.082,.432), heart=paint(pulse)
      for(const s of sides) {
        oval(heart,accent,s*.108,.04,0,.159,.265,.161,-s*.542)
        heart.sweep(gum,.049,[[s*.063,.091,0],[s*.09,.361,.049],[s*.211,.341,-.097]])
        chain(bone,ochre,[s*.148,-.272,.529],[s*.465,.09,.241],[s*.626,.841,.004])
        rod(bone,silver,[s*.683,-.566,-.141],[s*.683,1.66,-.141],.032)
        rod(bone,silver,[s*.551,1.662,-.141],[s*1.129,1.662,-.141],.032)
        const bag=pivot(chest,s*1.041,1.649,-.142), fluid=paint(bag)
        ring(fluid,steel,0,-.069,0,.068,.017)
        fluid.loft(silver,[[-.69,.048,.045,0],[-.6,.144,.094,0],[-.183,.144,.103,0],[-.099,.044,.019,0]],.481,count)
        plate(fluid,accent,0,-.475,.092,.218,.221,.024)
        fluid.sweep(gum,.024,[[0,-.602,0],[s*.239,-1.082,0],[0,-1.361,0],[-s*.529,-1.682,0]])
        moves.push(()=>{bag.rotation.z=s*(.086*sway+.298*draw-.168*cut)})
        const hand=arm(s,.48,.267,.795,.752,1,steel), syringe=paint(hand)
        rod(syringe,silver,[0,.431,0],[0,-.358,0],.111,.162)
        rod(syringe,blood,[0,.131,0],[0,-.284,0],.166,.164)
        rod(syringe,silver,[0,-.322,0],[0,-1.183,0],.029,.001)
        moves.push(()=>{hand.rotation.x=-.358-.392*cut})
      }
      moves.push(()=>{pulse.scale.setScalar(1+motion*(.111*max(0,sin(t*6.28))**6+.059*max(0,sin(t*6.28-1.42))**6)+.319*draw)})
      break
    }
    default: { // The projectionist looks back through a six-handed proscenium.
      train(0x46204c,1.011); ribs(.589,ochre); skull(head,steel,true)
      const reel=pivot(head,0,.076,-.26)
      halo(reel,.631)
      for(let k=0;k<10;k++){
        const a=k*tau/10,x=sin(a),y=cos(a)
        ring(paint(reel),gold,.511*x,.511*y,0,.142,.037)
        fold(paint(reel),silver,[.63*x,.63*y,-.061],[.912*x,.912*y,-.04],.078)
      }
      moves.push(()=>{reel.rotation.z=t*.174*motion-.417*draw+.496*cut})
      lens(head,0,.131,.296,.183)
      lens(chest,0,-.038,.39,.266)
      for(const s of sides) {
        chain(bone,ochre,[s*.506,.44,.174],[s*.659,-.361,.364],[s*.354,-.704,.141])
        for(let i=0;i<3;i++) {
          const hand=arm(s,.554,.432-i*.424,2.139-i*.854,.46,.897,ochre,i*.423)
          talons(hand,s,ivory)
          lens(hand,0,-.013,.083,.086)
          moves.push(()=>{hand.rotation.x=-.231+.691*draw-.684*cut+sin(t*2.7+i)*motion*.159})
        }
      }
      lunge=.358; break
    }
  }

  // Bake irregular wear into the vertices. No noise texture or extra pass.
  let eyes:T.MeshBasicMaterial|undefined
  for(const batch of paints.values()) for(const kind of ['wet','wool','lit'] as const) {
    const mesh=batch[kind]?.finish()
    if(!mesh) continue
    if(kind==='lit') {
      eyes=mesh.material as T.MeshBasicMaterial
      eyes.toneMapped=false
      continue
    }
    const {position,color}=mesh.geometry.attributes
    for(let i=0;i<position.count;i++) {
      const x=position.getX(i), y=position.getY(i), z=position.getZ(i)
      const pit=sin(x*38+y*11+sin(z*24))*sin(z*43-y*23)
      const f=.847+.146*pit-.237*max(0,pit-.59)
      color.setXYZ(i,color.getX(i)*f,color.getY(i)*f,color.getZ(i)*f)
    }
  }
  paints.clear()
  const origin=head.position.clone()
  function animate(time:number,reveal:number,windup:number,strike:number,hit:number,death:number,reduced:boolean) {
    motion=reduced?0:1
    t=time*motion
    const amplitude=reduced?.26:1
    sway=motion*sin(t*(1.843+.087*(id%5))+.718*id)
    // Keep the fully wound pose just after the strike clock begins.
    draw=amplitude*max(windup,strike>0?max(0,1-strike*3):0)
    cut=amplitude*sin(PI*strike)**2
    recoil=amplitude*hit
    sleeping=(1-reveal)*motion
    fall=death
    plinth.visible=reveal>0 && death<1
    plinth.position.y=-1.38*sleeping-2.73*fall*fall*motion
    plinth.rotation.set(-.31*sleeping+.133*fall*motion,0,fall*fall*.52*motion)
    chest.position.set(.039*sway,2+.041*sway+hover*(1+.52*sway)-.278*sleeping-.163*draw,.093*cut-.054*recoil)
    chest.rotation.set(.284*sleeping-.193*draw+lunge*cut-.294*recoil+.561*fall*motion,
      .069*sway+twist*(draw-1.42*cut),-.051*sway+.169*recoil,'YXZ')
    head.position.copy(origin)
    head.position.z+=.216*cut-.085*draw
    head.rotation.set(.069*sway+.091*draw-.103*cut-.24*recoil+.343*sleeping+.64*fall*motion,
      -.094*sway-twist*.57*(draw-1.42*cut),.098*sway-.15*draw)
    for(const move of moves) move()
    if(eyes) eyes.color.setScalar((.862+.119*sway+.74*draw+1.3*cut+.38*recoil)*(1-death)*reveal)
  }
  animate(0,0,0,0,0,0,false)
  return {root,animate,chest}
}
