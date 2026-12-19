import * as T from 'three'
import {Relief,type Section} from './bari-relief'

const leather=0x543a32,edge=0x865b43,black=0x231e21,lining=0x173537,
 ivory=0xdccbaa,brass=0xb48b54,brushed=0xe0b87d,bronzed=0x745431
const ease=T.MathUtils.smoothstep

// Lid coordinates start at the hinge. Its lining faces the viewer when opened.
function tooling(g:Relief,top:boolean){
 const y=top?.073:-.073,mid=top?.257:0
 g.slab(leather,[0,top?.036:-.016,mid],[.82,top?.07:.105,.514],.039)
 g.slab(edge,[0,y,mid],[.797,.012,.491],.028)
 g.slab(leather,[0,y+(top?.005:-.005),mid],[.784,.01,.478],.024)
 g.slab(black,[0,top?.006:.035,mid],[.824,.015,.518],.04)
 // Turned leather edges and recessed running stitch on the front rail.
 const rail=top?.056:-.051,z=mid+.257
 g.tube(edge,[[-.258,rail,z,.003],[.258,rail,z,.003]],.8,5)
 const count=g.high?24:12
 for(let i=0;i<count;i++){
  const start=-.246+.492*i/count
  g.tube(0xb78a60,[[start,rail,z+.002,.0012],[start+.29/count,rail,z+.002,.0012]],.84,4)
 }
 for(const s of [-1,1]){
  const x=s*.29
  g.slab(edge,[x,y,mid],[.064,.024,.522],.012)
  for(const z of [-1,1]){
   g.slab(edge,[x,top?.037:-.018,mid+.254*z],[.064,top?.07:.11,.017],.007)
   if(!top)continue
   const c=s*.376
   g.slab(black,[c,.042,mid+.222*z],[.074,.078,.073],.028)
  }
  if(top){
   const stitch:Section[]=[]
   for(const a of [-1,1]){
    const side=x+a*.028
    g.tube(0x9e7051,[[side,.084,mid-.226,.002],[side,.084,mid+.245,.002],
     [side,.074,mid+.26,.002],[side,.03,mid+.263,.002]],.76,5)
    for(let i=0;i<=(g.high?14:7);i++){
     const v=mid-.222+i*.444/(g.high?14:7)
     stitch.push([x+a*.022,.085,v,.0014],[x+a*.022,.085,v+.014,.0014])
    }
   }
   for(let j=0;j<stitch.length;j+=2)g.tube(ivory,stitch.slice(j,j+2),.72,4)
  }
 }
}
function metalwork(g:Relief,top:boolean){
 const mid=top?.257:0
 // Only the shallow heads show above the fittings. Three rings per rivet
 // keep their edge highlights without a hidden hemisphere under each one.
 function rivet(color:number,x:number,y:number,z:number,r:number,side:number,vertical=false){
  const ring=(d:number,k:number):Section=>[x,y+(vertical?d*side:0),z+(vertical?0:d*side),r*k]
  g.tube(color,[ring(-.0015,1),ring(r*.18,.95),ring(r*.45,.55)],1,g.high?8:6)
 }
 g.slab(brass,[0,top?.014:.026,mid],[.825,.006,.52],.035)
 for(const s of [-1,1]){
  const x=.29*s
  for(const f of [-1,1]){
   const z=mid+.224*f
   g.slab(bronzed,[.375*s,top?.042:-.018,z],[.078,top?.081:.11,.078],.029)
   g.slab(brass,[.375*s,top?.081:-.071,z],[.076,.012,.075],.027)
   rivet(brushed,s*.378,top?.087:-.077,z,.007,top?1:-1,true)
   rivet(brass,s*.373,top?.045:-.018,mid+.263*f,.007,f)
  }
  g.slab(bronzed,[x,top?.036:-.018,mid+.263],[.075,top?.061:.085,.01],.005)
  for(const a of [-1,1]){
   rivet(brushed,x+a*.029,top?.048:-.046,mid+.268,.004,1)
   if(top)g.tube(brass,[[x+a*.018,0,0,.01],[x+a*.054,0,0,.01]],1,9)
  }
  if(top)continue
  // The stationary centre knuckle shares the lid's hinge axis.
  g.tube(brass,[[x-.017,.039,-.257,.01],[x+.017,.039,-.257,.01]],1,9)
  g.slab(brass,[s*.093,-.012,.264],[.053,.052,.017],.008)
  for(const d of [-1,1])rivet(brushed,s*.093+d*.017,.003,.273,.003,1)
  g.tube(black,[[.082*s,-.018,.273,.005],[.104*s,-.018,.273,.005]],1,6)
  g.tube(brass,[[.092*s,-.018,.272,.008],[.092*s,-.017,.288,.009],
   [.086*s,-.021,.299,.009],[.073*s,-.026,.304,.009]],1,8)
  g.tube(brushed,[[.078*s,-.026,.304,.016],[.069*s,-.027,.307,.017]],1,9)
 }
 if(!top)return
 for(const y of [.084,-.006]){
  for(const r of [.067,.078])g.loop(brass,0,y,mid,r,r,.0023,true)
  const ornament:Section[]=[]
  // A trefoil knot previews the object under the lid.
  const steps=g.high?66:34
  for(let i=0;i<steps;i++){
   const t=i*Math.PI*2/steps
   ornament.push([.018*(Math.sin(t)+2*Math.sin(2*t)),y+.003*Math.sin(3*t),mid+.018*(Math.cos(t)-2*Math.cos(2*t)),.0028])
  }
  g.tube(brushed,ornament,1,5,true)
  for(const s of [-1,1]){
   g.tube(brass,[[s*.083,y,mid,.002],[s*.17,y,mid,.002],[s*.199,y,mid,.001]])
   rivet(brushed,s*.203,y,mid,.007,y>0?1:-1,true)
  }
 }
}
function catchPlate(g:Relief){
 g.slab(brass,[0,.034,.003],[.042,.086,.013],.006)
 g.slab(brushed,[0,.066,.012],[.051,.019,.016],.007)
 g.slab(bronzed,[0,.032,.011],[.026,.03,.004],.002)
 g.tube(black,[[0,.038,.014,.004],[0,.034,.014,.004],[0,.025,.014,.002]],.72,7)
 g.tube(bronzed,[[-.016,.067,.02,.0015],[.016,.067,.02,.0015]],1,5)
 for(const x of [-.028,.028])g.tube(brass,[[x-.004,.001,.005,.007],[x+.004,.001,.005,.007]],1,8)
 g.tube(brushed,[[-.033,.001,.005,.006],[.033,.001,.005,.006]],1,9)
}
// The palms take the weight under the case. Each finger curves around
// the edge independently. The index finger clears the brass corner guard.
function grip(g:Relief,s:number){
 const sleeve=0x22302f,cuff=0x344442,glove=0x493f3b,seam=0x806b57
 const p=(x:number,y:number,z:number,r:number):Section=>[x*s,y,z,r]
 // Extend the forearm past the frustum on tall phones, where framing
 // scales down the whole case and would expose the open end of the sleeve.
 g.tube(sleeve,[p(.76,-.54,.77,.123),p(.52,-.29,.49,.108),p(.476,-.23,.423,.094),p(.454,-.204,.389,.094),
  p(.438,-.198,.37,.09),p(.427,-.172,.339,.078),p(.418,-.16,.313,.073)],.95,12)
 g.tube(cuff,[p(.426,-.174,.326,.077),p(.42,-.168,.317,.08),p(.415,-.163,.308,.074),
  p(.409,-.16,.298,.078),p(.406,-.158,.29,.075),p(.404,-.157,.287,.066)],.91,12)
 g.tube(glove,[p(.428,-.17,.323,.064),p(.396,-.139,.271,.063),
  p(.385,-.132,.231,.072),p(.382,-.132,.19,.075),p(.39,-.13,.147,.058)],.62,14)
 for(let j=0;j<4;j++){
  const z=.224-j*.042-(j===1?.001:0),x=j===0?.4344:.43
  const tip=[-.017,-.009,-.016,-.038][j],r=j===3?.016:.019
  g.tube(glove,[p(.341,-.102,z,.02),p(.389,-.105,z,.023),p(x-.017,-.096,z,.022),
   p(x-.002,-.077,z-.003,.02),p(x,-.06,z-.005,r),p(x,tip-.016,z-.008,r),
   p(x-.002,tip-.006,z-.009,r*.86),p(x-.005,tip,z-.009,r*.5),p(x-.008,tip+.002,z-.009,.003)],1,g.high?9:7)
  const bend=tip-.021
  g.tube(seam,[p(x+r*.75,bend,z+.005,.0013),p(x+r,bend-.002,z-.007,.0016),
   p(x+r*.78,bend,z-.019,.0012)],1,4)
 }
 // Folded welts seen from below when the case first enters the frame.
 for(const d of [0,.013])g.tube(seam,[p(.386+d,-.124,.303,.001),p(.416+d,-.12,.284,.0018),
  p(.44+d,-.129,.263,.0012)],1,4)
}

const reach=.155
// The local y axis runs from the base of the thumb to the centre of its
// rounded pad. The asymmetric bend leaves the stitched ridge on the outside.
function thumb(g:Relief,s:number){
 const seam=0x826b57
 g.profile(0x564840,[
  [-.019,.026,.021,-.005],[0,.038,.028,-.002],[.027,.038,.028,.003,.003*s],
  [.053,.032,.026,.009,.005*s],[.076,.027,.024,.01,.004*s],
  [.088,.025,.023,.009,.002*s],[.098,.026,.024,.008],[.117,.024,.022,.005],
  [.14,.022,.021,.001],[reach,.0215,.0215],[.166,.018,.018],[.174,.01,.01],[.177,.003,.003]
 ],g.high?14:10,(_,a,i)=>.9+.08*Math.cos(a)+(i===5?-.08:0))
 const p=(x:number,y:number,z:number,r:number):Section=>[s*x,y,z,r]
 g.tube(seam,[p(.028,.018,.022,.001),p(.027,.047,.027,.0015),p(.022,.078,.028,.0014),
  p(.019,.114,.019,.0015),p(.015,.149,.016,.0013),p(.009,.17,.011,.001)],1,4)
 for(const d of [0,.008])g.tube(0x372d29,[p(-.016,.088+d,.027,.0012),p(0,.084+d,.033,.0017),
  p(.012,.087+d,.031,.0014),p(.019,.093+d,.025,.0009)],1,4)
}

export function reliquary(stage:T.Group,high:boolean,grain:T.Texture){
 const body=new T.Group(),lid=new T.Group()
 body.name='Bari · valigetta';stage.add(body);body.add(lid)
 lid.name='Coperchio';lid.position.set(0,.039,-.257)
 const hide=new T.MeshStandardMaterial({vertexColors:true,map:grain,roughness:.63,
  bumpMap:high?grain:null,bumpScale:.0012})
 const metal=new T.MeshStandardMaterial({vertexColors:true,map:grain,metalness:.55,roughness:.33})
 const suede=new T.MeshStandardMaterial({vertexColors:true,map:grain,roughness:.84})
 for(const top of [false,true]){
  const target=top?lid:body
  const soft=new Relief(high),hard=new Relief(high)
  tooling(soft,top);metalwork(hard,top)
  soft.slab(lining,[0,top?.001:.039,top?.257:0],[.759,.008,.454],.026)
  if(!top){
   soft.tube(black,[[-.077,-.026,.303,.013],[-.062,-.026,.311,.016],[-.042,-.026,.315,.015],
    [0,-.026,.318,.016],[.042,-.026,.315,.015],[.062,-.026,.311,.016],[.077,-.026,.303,.013]],1,10)
   soft.tube(edge,[[-.06,-.02,.325,.0016],[0,-.02,.332,.0017],[.06,-.02,.325,.0016]],1,5)
   for(const r of [.119,.143])hard.loop(brass,0,.045,0,r,r,.003,true)
   const gloves=new Relief(high)
   for(const s of [-1,1])grip(gloves,s)
   gloves.bake(body,'Guanti',suede)
  }
  soft.bake(target,top?'Pelle · dorso':'Pelle · impugnatura',hide)
  hard.bake(target,top?'Intarsio · nodo':'Intarsio · base',metal)
 }
 const release=[-1,1].map(s=>{
  const hook=new Relief(high),finger=new Relief(high)
  catchPlate(hook);thumb(finger,s)
  const tab=hook.bake(body,'Fermo',metal),pad=finger.bake(body,'Pollice',suede)
  tab.position.set(s*.29,-.03,.27)
  const axis=new T.Vector3(0,1,0),aim=new T.Vector3()
  const delay=s<0?0:.05
  return (age:number,opening:boolean)=>{
   const t=age-delay
   const u=opening?ease(t,0,.16):0,letGo=opening?ease(t,.16,.4):0
   const angle=tab.rotation.x=u*1.79
   const c=Math.cos(angle),sn=Math.sin(angle)
   // Follow the moving lip of the latch in its hinge frame. Its rounded
   // section is 19 × 16 mm. Withdraw only after the clasp has cleared.
   pad.position.set(s*(.378+.012*u),-.097-.014*u,.286-.011*u)
   const curl=.007*ease(u,.16,.6)-.0018*ease(u,.51,.73)
   aim.set(s*(.29+.01*ease(u,.47,.86)+.035*letGo),
    -.03+.066*c-.012*sn+.0015*sn*c-.023*letGo,
    .27+.066*sn+.012*c+.0215+.008*c*c+.0095*sn*sn+curl+.005*letGo)
   aim.sub(pad.position)
   pad.scale.y=aim.length()/reach
   pad.quaternion.setFromUnitVectors(axis,aim.normalize())
  }
 })
 for(const move of release)move(0,false)
 let lift=0
 return (camera:T.PerspectiveCamera,dt:number,age:number,opening:boolean,reduced:boolean,height=globalThis.innerHeight||412)=>{
  body.visible=true
  // Keep the full latch line and heraldic knot visible on narrow screens.
  const slope=Math.tan(camera.fov*Math.PI/360),width=camera.aspect*slope
  const k=Math.min(1,width*1.36)
  const u=opening?ease(age,.212,.85):0,away=opening?ease(age,2.1,2.64):0
  lift=Math.min(1,lift+dt)
  // Project the underside of the grip, leaving room for the action bar.
  // Height matters even at the same aspect ratio (windowed versus full screen).
  const margin=(height<=520?65:85)/Math.max(240,height)
  const floor=.044*k-(1-2*margin)*(.97-.322*k)*slope
  const y=Math.max(floor,-.188-.173*k+.087*ease(camera.aspect,1.35,1.95))
   -(reduced?0:.15*(1-ease(lift,0,1))*k+.011*k*Math.sin(u*Math.PI))
  body.position.set(0,y-away*1.35,-.97)
  body.scale.setScalar(k)
  body.rotation.z=reduced?0:Math.sin(u*Math.PI*2)*.008
  lid.rotation.x=-1.52*u-(reduced?0:.08*Math.sin(u*Math.PI))
  for(const move of release)move(age,opening)
  return {k,y}
 }
}
