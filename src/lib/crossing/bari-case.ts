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
 g.slab(brass,[0,top?.014:.026,mid],[.825,.006,.52],.035)
 for(const s of [-1,1]){
  const x=.29*s
  for(const f of [-1,1]){
   const z=mid+.224*f
   g.slab(bronzed,[.375*s,top?.042:-.018,z],[.078,top?.081:.11,.078],.029)
   g.slab(brass,[.375*s,top?.081:-.071,z],[.076,.012,.075],.027)
   g.stud(brushed,s*.378,top?.087:-.079,z,.007,.003,.007)
   g.stud(brass,s*.373,top?.045:-.018,mid+.264*f,.007,.007,.003)
  }
  g.slab(bronzed,[x,top?.036:-.018,mid+.263],[.075,top?.061:.085,.01],.005)
  for(const a of [-1,1]){
   g.stud(brushed,x+a*.029,top?.048:-.046,mid+.269,.004,.004,.003)
   g.tube(brass,[[x+a*.018,0,top?0:-.257,.01],[x+a*.054,0,top?0:-.257,.01]],1,9)
  }
  if(top)continue
  g.slab(brass,[s*.093,-.012,.264],[.053,.052,.017],.008)
  g.tube(brass,[[.092*s,-.022,.272,.01],[.092*s,-.021,.285,.011],[.073*s,-.028,.304,.011]])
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
   g.stud(brushed,s*.203,y,mid,.007,.003,.007)
  }
 }
}
function catchPlate(g:Relief){
 g.slab(brass,[0,.034,.003],[.042,.086,.013],.006)
 g.slab(brushed,[0,.066,.012],[.051,.019,.016],.007)
 g.slab(bronzed,[0,.032,.011],[.026,.03,.004],.002)
 g.tube(brushed,[[-.033,.001,.005,.006],[.033,.001,.005,.006]],1,9)
}
// Both wrists support the base. The thumbs release the paired catches
// before the lid moves. Fingers stay below the moving edge of the lid.
function grip(g:Relief,s:number){
 const sleeve=0x22302f,cuff=0x344442,glove=0x473e39,seam=0x746151
 const p=(x:number,y:number,z:number,r:number):Section=>[x*s,y,z,r]
 g.tube(sleeve,[p(.52,-.29,.49,.108),p(.476,-.23,.423,.094),p(.454,-.204,.389,.094),
  p(.438,-.198,.37,.09),p(.427,-.172,.339,.078),p(.418,-.16,.313,.073)],.95,12)
 for(let i=0;i<3;i++){
  const t=.012*i
  g.tube(cuff,[p(.419-t*.5,-.168+t*.5,.319-t,.077),p(.413-t*.5,-.16+t*.5,.307-t,.077)],.91,12)
 }
 g.tube(glove,[p(.428,-.17,.323,.064),p(.396,-.132,.271,.068),
  p(.385,-.107,.231,.081),p(.382,-.098,.193,.083),p(.39,-.101,.158,.067)],.71,14)
 for(let j=0;j<4;j++){
  const z=.224-j*.042,x=.418+Math.sin(j*.92)*.008
  const tip=j===3?-.054:-.025
  g.tube(glove,[p(.341,-.102,z,.02),p(.391,-.104,z,.023),p(x,-.088,z,.022),
   p(x+.01,-.065,z-.006,.019),p(x+.006,tip,z-.009,.017),p(x+.001,tip+.007,z-.009,.009)],1,g.high?9:6)
  g.tube(seam,[p(x+.025,-.068,z+.005,.0015),p(x+.024,-.063,z-.008,.0018),p(x+.019,-.063,z-.021,.0012)],1,4)
 }
}
function thumb(g:Relief,s:number){
 const p=(x:number,y:number,z:number,r:number):Section=>[s*x,y,z,r]
 g.tube(0x51453e,[p(.018,-.033,-.007,.035),p(.011,-.014,.002,.04),p(-.006,.014,.013,.036),
  p(-.041,.051,.007,.028),p(-.07,.083,.01,.025),p(-.084,.099,.009,.021),p(-.092,.103,.007,.01)],.89,g.high?12:8)
 for(let j=0;j<2;j++){
  const t=j*.007
  g.tube(0x736055,[p(-.05-t,.041+t,.024,.002),p(-.037-t,.052+t,.032,.002),
   p(-.019-t,.066+t,.024,.0015)],1,5)
 }
}

export function reliquary(stage:T.Group,high:boolean,grain:T.Texture){
 const body=new T.Group(),lid=new T.Group()
 body.name='Bari · valigetta';stage.add(body);body.add(lid)
 lid.name='Coperchio';lid.position.set(0,.039,-.257)
 const hide=new T.MeshStandardMaterial({vertexColors:true,map:grain,roughness:.72})
 const metal=new T.MeshStandardMaterial({vertexColors:true,map:grain,metalness:.48,roughness:.37})
 for(const top of [false,true]){
  const target=top?lid:body
  const soft=new Relief(high),hard=new Relief(high)
  tooling(soft,top);metalwork(hard,top)
  soft.slab(lining,[0,top?.001:.039,top?.257:0],[.759,.008,.454],.026)
  if(!top){
   soft.tube(black,[[-.079,-.027,.301,.014],[-.066,-.03,.31,.017],[.066,-.03,.31,.017],[.079,-.027,.301,.014]],1,10)
   for(const r of [.119,.143])hard.loop(brass,0,.045,0,r,r,.003,true)
   for(const s of [-1,1])grip(soft,s)
  }
  soft.bake(target,top?'Pelle · dorso':'Pelle · impugnatura',hide)
  hard.bake(target,top?'Intarsio · nodo':'Intarsio · base',metal)
 }
 const release=[-1,1].map(s=>{
  const hook=new Relief(high),finger=new Relief(high)
  catchPlate(hook);thumb(finger,s)
  const tab=hook.bake(body,'Fermo',metal),pad=finger.bake(body,'Pollice',hide)
  tab.position.set(s*.29,-.03,.27)
  return (age:number,opening:boolean)=>{
   const u=opening?ease(age,s<0?0:.05,s<0?.16:.21):0
   tab.rotation.x=u*1.79
   pad.rotation.x=u*.36
   pad.rotation.z=-s*u*.33
   pad.position.set(s*(.366+.016*u),-.074-.06*u,.298+.009*u)
  }
 })
 let lift=0
 return (camera:T.PerspectiveCamera,dt:number,age:number,opening:boolean,reduced:boolean)=>{
  body.visible=true
  // Keep the full latch line and heraldic knot visible on narrow screens.
  const width=camera.aspect*Math.tan(camera.fov*Math.PI/360)
  const k=Math.min(1,width*1.36)
  const u=opening?ease(age,.212,.85):0,away=opening?ease(age,2.1,2.64):0
  lift=Math.min(1,lift+dt)
  const y=-.188-.173*k-(reduced?0:.15*(1-ease(lift,0,1))*k+.011*k*Math.sin(u*Math.PI))
  body.position.set(0,y-away*1.35,-.97)
  body.scale.setScalar(k)
  body.rotation.z=reduced?0:Math.sin(u*Math.PI*2)*.008
  lid.rotation.x=-1.52*u-(reduced?0:.08*Math.sin(u*Math.PI))
  for(const move of release)move(age,opening)
  return {k,y}
 }
}
