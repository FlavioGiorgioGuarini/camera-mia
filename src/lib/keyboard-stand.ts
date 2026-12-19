import * as T from 'three'
import {roomLX} from './room-lx.ts'
import {roomROLI} from './room-roli.ts'
import {profiles,type InstrumentId} from './profiles.ts'

// Two cantilevered decks. Keep the carrying bags under the lower tier,
// the sill clear behind the upper one and every playing surface pickable.
export function keyboardStand(lite:boolean){
 const root=new T.Group()
 root.name='ROLI · Nektar'
 root.userData.id='instruments'
 const bars:T.Matrix4[]=[],inks:number[]=[]
 const black=0x202126,alloy=0x777979,cap=0x121417,trim=0x45494b
 function bar(c:number,x:number,y:number,z:number,w:number,h:number,d:number,parent?:T.Matrix4){
  const m=new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z)
  if(parent)m.premultiply(parent)
  bars.push(m);inks.push(c)
 }
 const sideRail=.737
 for(const side of [-1,1]){
  const x=side*sideRail
  for(const z of [-.176,.321])bar(cap,x,.005,z,.052,.010,.066)
  bar(black,x,.025,.073,.042,.030,.562)
  bar(black,x,.376,-.092,.038,.672,.041)
  bar(black,x,.269,.20,.035,.458,.038)
  for(const [y,z] of [[.458,.20],[.654,-.092]]){
   bar(trim,x,y,z,.044,.035,.047)
   bar(alloy,x,y,z+.024,.017,.007,.002)
   bar(cap,x,y,z+.026,.009,.002,.003)
  }
 }
 function shelf(y:number,z:number,angle:number,depth:number,front:number){
  const tier=new T.Group()
  tier.position.set(0,y,z)
  tier.rotation.x=angle
  tier.updateMatrix()
  root.add(tier)
  const frame=tier.matrix
  bar(black,0,-.013,0,2*sideRail-.04,.022,depth,frame)
  bar(0x121315,0,-.001,0,1.336,.002,depth-.008,frame)
  bar(trim,0,-.014,depth/2,1.378,.003,.0015,frame)
  for(const s of [-1,1]){
   bar(black,s*sideRail,-.017,0,.041,.035,depth,frame)
   bar(cap,s*sideRail,-.017,depth/2,.045,.038,.007,frame)
   bar(0x939596,s*sideRail,-.017,depth/2+.004,.018,.004,.002,frame)
   bar(black,0,-.035,s*(depth*.5-.043),2*sideRail,.023,.024,frame)
  }
  return (id:InstrumentId,x:number)=>{
   const m=id==='lx'?roomLX(lite):roomROLI(id,lite)
   const p=profiles[id]
   m.userData.id='instrument-'+id
   m.name=p.name
   m.position.set(x,0,front-p.depthMM/2000)
   tier.add(m)
   for(const s of [-1,1]){
    const stop=x+s*(p.widthMM/2000-.015)
    bar(trim,stop,-.004,front+.004,.020,.023,.008,frame)
    bar(cap,stop,.007,front+.005,.022,.005,.010,frame)
   }
  }
 }
 shelf(.528,.196,.10,.305,.1395)('lx',0)
 const upper=shelf(.721,-.075,.325,.24,.105)
 upper('rise',-.158)
 upper('m',.435)
 const stand=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.48,metalness:.32}),bars.length)
 stand.name='Stand'
 stand.receiveShadow=true
 const color=new T.Color()
 bars.forEach((m,i)=>{stand.setMatrixAt(i,m);stand.setColorAt(i,color.setHex(inks[i]))})
 root.add(stand)
 return root
}
