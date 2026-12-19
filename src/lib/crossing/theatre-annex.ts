import * as T from 'three'
import {patina,finish,firstLamp,bay} from './theatre-patina.ts'
import type {workshop} from './theatre-ornaments.ts'
import {annex,annexHeight} from './theatre-map.ts'

const gold=0xefbc68,bronze=0xad733c,bone=0xf5dfba
const {PI,sin,cos}=Math

// The passages reuse the auditorium materials. Local +Z runs outwards, from the threshold to the desk.
export function annexes(set:ReturnType<typeof workshop>,high:boolean){
 const {local,box,place,shaft,cube,plane,relief,gilt,velvet,timber,sconce,hall}=set
 const surface=patina(high)
 const {door,landing}=annex,mid=(door+landing)*.5
 for(const sign of [-1,1]){
  const office=sign===1,h=annexHeight(sign*landing)
  const angle=Math.atan2(-h,landing-door),run=Math.hypot(h,landing-door)
  const wall=office?0x693223:0x18202d,lining=office?0x8a2540:0x12313e
  const p=office?gold:0x81d0db
  local.makeRotationY(sign*PI/2)
  // Architraves span the chord of the original side openings. The floor
  // extends 12 cm inside the curved wall so there is no seam or sky leak.
  box(wall,0,2.483,13.996,3.52,.597,.28)
  box(gold,0,2.205,13.871,3.39,.085,.081,gilt)
  place(plane,relief,0xffffff,0,2.473,13.848,3.17,.43)
  box(wall,0,-.055,13.914,3.18,.107,.172)
  // The vertical thickness of the tilted deck is t / cos(pitch). Leave
  // the same 10.5 mm beneath the runner on the flat and descending sides.
  place(cube,timber,office?0xdeb999:0x736866,0,h*.5-.009-.058/cos(angle),mid,3.16,.116,run+.026,0,0,angle)
  place(cube,velvet,wall,0,h*.5+2.724,mid,3.215,.16,run+.24,0,0,angle)
  for(const s of [-1,1]){
   box(bone,s*1.573,1.121,13.968,.239,2.236,.298)
   box(bronze,s*1.537,1.096,13.788,.077,2.189,.081,gilt)
   box(lining,s*1.596,1.287+h*.5,mid,.194,2.834-h,landing-door+.017,velvet)
   for(const y of [.077,.958,2.138]){
    place(cube,gilt,y>.9?gold:bronze,s*1.477,y+h*.5,mid,.065,.057,run+.075,0,0,angle)
   }
   for(let j=0;j<4;j++){
    const z=firstLamp+j*bay,y=annexHeight(sign*z)
    place(shaft,gilt,bronze,s*1.448,y+.49,z,.046,.954,.046)
    if(j%2===0){
     box(bronze,s*1.449,y+1.41,z,.151,.042,.058,gilt)
     box(p,s*1.478,y+1.447,z,.044,.248,.174,gilt)
     sconce(s*1.38,y+1.61,z)
    }
   }
   place(cube,gilt,p,s*.934,h*.5+.002,mid,.034,.014,run,0,0,angle)
  }
  // Returned pilasters and transverse ribs meet the runner at the same
  // station on both inclines. Keep the centre of each bay clear.
  for(const z of [door+.14,mid,landing-.14]){
   const y=annexHeight(sign*z)
   box(wall,0,y+2.545,z,3,.199,.092)
   box(p,0,y+2.443,z,2.93,.021,.111,gilt)
   for(const s of [-1,1]){
    box(wall,s*1.467,y+1.263,z,.065,2.572,.108)
    box(p,s*1.427,y+1.739,z,.019,1.406,.049,gilt)
    box(p,s*1.416,y+2.392,z,.165,.097,.15,gilt)
   }
  }
  const room=interior(office,high,surface)
  room.rotation.y=sign*PI/2;room.position.y=h;hall.add(room)
  // Soft glints share the auditorium's existing additive texture and batch.
  const key=office?0xffba57:0x21cffe,x=office?1.086:1.425
  for(const s of [-1,1])place(plane,set.lit,key,s*x,h+1.69,20.264,1.065,1.42,1)
  if(office)place(plane,set.lit,0xffbf5f,-.801,h+1.37,20.213,.714,.218,1)
  else for(let j=0;j<12;j++){
   const t=j*PI/6
   place(plane,set.lit,0x1b9ace,.836*sin(t),h+1.406+.836*cos(t),20.337,.741,.741,1)
  }
 }
 local.identity()
}

const {walnut,metal,leather,glass,bulb,stone,score,print,book,floor,enamel,plaster}=finish
const silver=0xdce9ec,brass=0xe6a24c,ebony=0x211e21,wood=0x7d4024
const {side,back,landing}=annex,mid=(landing+back)*.5
// Each room is culled as one indexed mesh, with a finish per vertex. Collect
// transformed streams directly to avoid hundreds of throwaway cloned objects.
function joinery(high:boolean){
 const position:number[]=[],normal:number[]=[],uv:number[]=[],pigment:number[]=[],indices:number[]=[]
 const v=new T.Vector3(),rgb=new T.Color(),m=new T.Matrix4(),scale=new T.Vector3(),euler=new T.Euler(),nm=new T.Matrix3()
 const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry()
 const segments=high?24:12
 const post=new T.CylinderGeometry(.5,.5,1,segments)
 const pin=new T.CylinderGeometry(.5,.5,1,high?10:7)
 const ball=new T.SphereGeometry(.5,high?14:9,high?8:5)
 function add(g:T.BufferGeometry,kind:number,c:number,x:number,y:number,z:number,X=1,Y=1,Z=1,pitch=0,yaw=0,roll=0){
  m.makeRotationFromEuler(euler.set(pitch,yaw,roll,'YXZ')).scale(scale.set(X,Y,Z)).setPosition(x,y,z)
  nm.getNormalMatrix(m);rgb.setHex(c)
  const {position:p,normal:n,uv:t}=g.attributes,offset=position.length/3
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(m);position.push(v.x,v.y,v.z)
   v.fromBufferAttribute(n,i).applyNormalMatrix(nm);normal.push(v.x,v.y,v.z)
   uv.push(t.getX(i),t.getY(i));pigment.push(rgb.r,rgb.g,rgb.b,kind)
  }
  if(g.index)for(const i of g.index.array)indices.push(offset+i)
  else for(let i=0;i<p.count;i++)indices.push(offset+i)
 }
 function box(kind:number,c:number,x:number,y:number,z:number,w:number,h:number,d:number,yaw=0,roll=0){
  add(cube,kind,c,x,y,z,w,h,d,0,yaw,roll)
 }
 function rod(c:number,x:number,y:number,z:number,d:number,len:number,roll=0){
  add(d<.071?pin:post,metal,c,x,y,z,d,len,d,0,0,roll)
 }
 function turned(x:number,y:number,z:number,profile:number[][],c:number){
  const g=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),segments)
  add(g,metal,c,x,y,z)
 }
 function ring(c:number,x:number,y:number,z:number,r:number,d:number,kind=metal){
  const count=r<.2?segments:high?72:44
  const facets=d>.02?(high?8:5):(high?5:4)
  add(new T.TorusGeometry(r,d,facets,count),kind,c,x,y,z)
 }
 function finishMesh(material:T.Material){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(position,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('pigment',new T.Float32BufferAttribute(pigment,4))
  g.setIndex(indices);g.computeBoundingSphere()
  return new T.Mesh(g,material)
 }
 return {add,box,rod,turned,ring,ball,post,plane,finishMesh}
}
type Tools=ReturnType<typeof joinery>

// Four sheets on the existing shell, batched with the room. Their local
// coordinates are measured from the landing, even on the way downhill.
function passage(t:Tools,office:boolean){
 const {add,plane,box}=t,{door,depth}=annex
 const rise=office?0:depth,span=landing-door,run=Math.hypot(rise,span)
 const z=(door+landing)/2,y=rise*.5,angle=Math.atan2(rise,span)
 const wall=office?0x693223:0x213341,lining=office?0x90263e:0x133846
 add(plane,finish.runner,lining,0,y+.0015,z,1.976,run,1,angle-PI/2)
 add(plane,finish.lining,wall,0,y+2.616,z,2.989,run,1,angle+PI/2)
 for(const s of [-1,1]){
  add(plane,finish.lining,lining,s*1.485,y+1.29,z,span,2.72+rise,1,0,-s*PI/2)
  box(plaster,wall,s*(side+1.53)*.5,1.38,landing,side-1.42,3.08,.14)
  box(office?walnut:stone,wall,s*1.501,1.227,landing+.078,.161,2.466,.135)
  box(metal,office?bronze:silver,s*1.453,1.228,landing+.15,.036,2.46,.025)
 }
 box(office?walnut:stone,wall,0,2.612,landing,3.19,.401,.23)
 box(metal,office?gold:bronze,0,2.409,landing+.033,3.19,.045,.244)
}

function interior(office:boolean,high:boolean,material:T.Material){
 const work=joinery(high),{add,box,rod,ball,finishMesh}=work
 passage(work,office)
 const width=side*2,depth=back-landing+.1
 const wall=office?0x653224:0x253241
 box(floor,office?0xac6840:0x344351,0,-.065,mid,width,.128,depth)
 box(plaster,office?0xf7e4c4:0x344157,0,2.856,mid,width,.155,depth)
 box(plaster,wall,0,1.406,back,width,3.12,.166)
 for(const s of [-1,1]){
  box(plaster,wall,s*side,1.38,mid,.15,3.08,depth+.13)
  for(const y of [.13,2.565])box(metal,bronze,s*(side-.105),y,mid,.123,.092,depth)
  const ax=s*(office?1.086:1.425)
  // Sconce, ribbed housing, opal shade and turned brass finial.
  box(metal,bronze,ax,1.547,20.714,.148,.294,.226)
  box(metal,brass,ax,1.476,20.514,.044,.034,.218)
  rod(brass,ax,1.497,20.412,.082,.135)
  for(const y of [1.555,1.829])rod(gold,ax,y,20.412,.165,.043)
  add(ball,bulb,office?0xffca79:0x5ee6ff,ax,1.693,20.412,.166,.359,.166)
  for(const dx of [-.069,.069])rod(bronze,ax+dx,1.693,20.387,.009,.274)
  add(ball,metal,gold,ax,1.886,20.412,.074,.115,.074)
 }
 for(const y of [.068,2.702]){
  box(walnut,office?wood:ebony,0,y,20.713,width,.153,.247)
  box(metal,bronze,0,y+(y<1?.071:-.071),20.557,width,.032,.064)
 }
 if(office)library(work,high)
 else resonator(work,high)
 const mesh=finishMesh(material)
 mesh.name=office?'IX · Direzione musicale':'IX · Cripta delle risonanze'
 return mesh
}

// One reusable folio. Only the spine, the two boards and the cut paper
// face the visitor. The other surfaces touch the shelf or face its back.
function folio(){
 const p:number[]=[],n:number[]=[],uv:number[]=[],indices:number[]=[]
 function face(a:T.Vector3,b:T.Vector3,zone:number){
  const normal=a.clone().cross(b),v=new T.Vector3(),start=p.length/3
  for(const [u,w] of [[0,0],[1,0],[0,1],[1,1]]){
   v.copy(normal).multiplyScalar(.5).addScaledVector(a,u-.5).addScaledVector(b,w-.5)
   p.push(v.x,v.y,v.z);n.push(normal.x,normal.y,normal.z);uv.push(zone+u,w)
  }
  for(const i of [0,1,2,2,1,3])indices.push(start+i)
 }
 const x=new T.Vector3(1,0,0),y=new T.Vector3(0,1,0),z=new T.Vector3(0,0,1)
 face(x.clone().negate(),y,0)
 face(z,y,2);face(z.clone().negate(),y,2)
 face(x,z.clone().negate(),4)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 return g.setIndex(indices)
}

// Close the banker's shade with the same clipped arc as the green shell.
// The outer ring sits on its rim and the small bevel meets the swivel.
function shadeEnd(steps:number){
 const pos=[.012,0,0],uv=[.5,.5],index:number[]=[]
 const count=steps+1
 for(const [x,r] of [[.007,.125],[0,.131]]){
  for(let i=0;i<count;i++){
   const a=-.38+(PI+.76)*i/steps
   pos.push(x,r*sin(a),r*cos(a))
   uv.push(.5+.5*sin(a),.5+.5*cos(a))
  }
 }
 for(let i=1;i<=count;i++){
  const j=i===count?1:i+1
  index.push(0,j,i,i,j,i+count,i+count,j,j+count)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(index);g.computeVertexNormals()
 return g
}

function library(t:Tools,high:boolean){
 const {add,box,rod,turned,plane,ball,post}=t
 const volume=folio()
 // The upper walls hold scores in alternating bindings. Stagger the
 // fore-edges and shelf heights to leave shadows under the oak rails.
 const bindings=[0x752135,0x244439,0x90442a,0x293449,0x93774f,0x663223,0xb5854b]
 for(const s of [-1,1]){
  for(const rear of [false,true]){
   const count=rear?13:18
   if(rear)box(walnut,0x502718,s*2.016,.071,20.553,1.498,.146,.452)
   else box(walnut,0x502718,s*2.992,.071,mid,.454,.146,2.899)
   for(let i=0;i<7;i++){
    const y=.162+i*.402
    if(rear)box(walnut,wood,s*2.016,y,20.553,1.498,.046,.452)
    else box(walnut,wood,s*2.992,y,mid,.454,.047,2.899)
    if(i===6)break
    for(let k=0;k<count;k++){
     const ix=k+i*count+(s+1)*16+(rear?23:0)
     const h=.271+.076*sin(ix*4.29),c=bindings[(ix*3+i*5+Math.floor(ix*.24))%bindings.length]
     const z=.023*cos(ix*2.93),cy=y+(rear?.023:.0235)+h/2
     if(rear){
      // Seven scores in the inner bay, six in the narrower outer one.
      // Allow for the wider plinths at the top and bottom of each post.
      const step=k<7?.087:.072
      const x=k<7?1.35+(k+.5)*step:2.144+(k-6.5)*step
      add(volume,book,c,s*x,cy,20.534+z,step-.005,h,.341)
     }else add(volume,book,c,s*(2.964+z),cy,mid+.019+(k-8.5)*.154,.146,h,.305,0,s*PI/2)
    }
   }
  }
  for(const x of [1.258,2.052,2.67]){
   box(walnut,wood,s*x,1.362,20.422,.103,2.514,.288)
   box(metal,bronze,s*x,1.362,20.271,.017,2.385,.019)
   for(const y of [.177,2.535])box(walnut,0x864022,s*x,y,20.404,.174,.149,.38)
  }
  box(walnut,0x663524,s*3.012,1.36,17.716,.536,2.517,.117)
 }
 // Recessed canvas, stepped walnut frame and narrow gold sight edge.
 const y=1.837
 add(plane,print,0xffffff,0,y,20.746,1.52,1.14,1,0,PI)
 for(const [w,h,d,z,c,k] of [[1.522,1.142,.022,20.717,brass,metal],[1.591,1.211,.062,20.706,wood,walnut],
   [1.678,1.298,.036,20.679,gold,metal],[1.738,1.358,.028,20.701,0x542717,walnut]]){
  for(const s of [-1,1]){
   box(k,c,s*w/2,y,z,d,h+d,.061);box(k,c,0,y+s*h/2,z,w,d,.061)
  }
 }
 // Twin pedestals, inset drawers and brass ring pulls. The central recess
 // under the desk remains open all the way to the modesty panel.
 box(walnut,0x592415,0,.423,20.721,2.352,.751,.106)
 box(walnut,wood,0,.734,20.272,1.066,.15,.538)
 for(const s of [-1,1]){
  const cx=s*.858
  box(walnut,wood,cx,.403,20.439,.667,.799,.744)
  box(walnut,0x4d2515,cx,.071,20.423,.693,.136,.824)
  for(const d of [-1,1]){
   box(walnut,0x914f2d,cx+.301*d,.453,20.034,.054,.662,.071)
   box(metal,bronze,cx+.301*d,.453,19.995,.008,.592,.009)
  }
  for(const dy of [.241,.451,.661]){
   box(walnut,0x66311e,cx,dy,20.035,.531,.197,.082)
   box(walnut,0x9e5431,cx,dy,19.989,.484,.154,.021)
   box(walnut,wood,cx,dy,19.974,.455,.129,.012)
   add(ball,metal,bronze,cx,dy+.012,19.955,.118,.097,.032)
   add(post,metal,gold,cx,dy+.023,19.938,.035,.038,.035,PI/2)
   t.ring(gold,cx,dy-.017,19.921,.041,.007)
  }
 }
 for(const [yy,width,depth,thick,c] of [[.776,2.542,.876,.041,0x5d2917],[.804,2.604,.928,.024,0xb17032],[.841,2.66,.983,.049,0x974626]]){
  box(walnut,c,0,yy,20.391,width,thick,depth)
 }
 box(leather,0x174738,0,.87,20.302,1.269,.012,.648)
 for(const s of [-1,1]){
  box(metal,brass,s*.616,.877,20.302,.004,.002,.615)
  box(metal,brass,0,.877,20.302+.304*s,1.235,.002,.004)
 }
 // Embossed covers with real paper edges, a shallow curved open spread,
 // and a slight lift at the top so the music can be read from the doorway.
 box(leather,0x4e2118,0,.8845,20.298,.778,.017,.527)
 const cols=high?42:22,rows=4
 const sheet=new T.PlaneGeometry(.749,.5,cols,rows).rotateX(-PI/2).rotateY(PI)
 const pos=sheet.getAttribute('position')
 for(let i=0;i<pos.count;i++){
  const a=Math.abs(pos.getX(i))/.375,z=pos.getZ(i)+.25
  pos.setY(i,.018+.043*sin(a*PI)**.7+.088*z)
 }
 sheet.computeVertexNormals()
 add(sheet,score,0xffffff,0,.907,20.301)
 // Follow every vertex along the curled score. Close the page block all
 // the way down to the leather cover, including the ends of the gutter.
 for(const [start,step,count] of [[0,1,cols],[cols,cols+1,rows],
  [pos.count-1,-1,cols],[rows*(cols+1),-cols-1,rows]]){
  const edge=new T.PlaneGeometry(1,1,count,1),p=edge.attributes.position
  for(let i=0;i<=count;i++){
   const k=start+i*step
   p.setXYZ(i,pos.getX(k),pos.getY(k),pos.getZ(k))
   p.setXYZ(i+count+1,pos.getX(k),-.014,pos.getZ(k))
  }
  edge.computeVertexNormals()
  add(edge,finish.leaves,0xecc890,0,.907,20.301)
 }
 for(let i=0;i<3;i++){
  const h=.8705+i*.078,angle=(i-1)*.134,c=bindings[i*2+1]
  box(leather,0xecd69a,.887,h+.034,20.36,.391,.059,.465,angle)
  for(const dy of [0,.068])box(leather,c,.887,h+dy,20.36,.418,.01,.483,angle)
  box(leather,c,.887-.198*cos(angle),h+.034,20.36+.198*sin(angle),.024,.071,.478,angle)
 }
 // Brass banker's lamp. A stepped foot, knurled stem and swivel fittings
 // hold a half-cylinder of green glass above the porcelain liner.
 const x=-.801,z=20.48
 turned(x,.866,z,[[.146,-.0005],[.146,.018],[.134,.026],[.132,.038],[.101,.049],[.073,.063],[.061,.082],
  [.05,.106],[.029,.11],[.021,.148],[.018,.425],[.037,.453],[.036,.481],[.013,.511],[.001,.512]],brass)
 for(const dy of [.033,.113,.154,.394,.43])rod(gold,x,.866+dy,z,dy===.033?.273:.057,.012)
 const steps=high?26:14,cap=shadeEnd(steps)
 const pivot=new T.CylinderGeometry(.027,.027,.039,high?16:8)
 const nut=new T.CylinderGeometry(.013,.013,.008,6)
 for(const s of [-1,1]){
  rod(brass,x+s*.13,1.312,z,.016,.271,PI/2)
  rod(gold,x+s*.26,1.371,z,.019,.136)
  add(post,metal,gold,x+s*.26,1.437,20.425,.024,.149,.024,PI/2)
  add(pivot,metal,brass,x+s*.263,1.443,20.347,1,1,1,0,0,PI/2)
  add(nut,metal,bronze,x+s*.285,1.443,20.347,1,1,1,0,0,PI/2)
 }
 const shade=new T.CylinderGeometry(.131,.131,.48,steps,1,true,-.38,PI+.76)
 add(shade,glass,0x0d724c,x,1.443,20.347,1,1,1,0,0,PI/2)
 for(const s of [-1,1]){
  add(cap,glass,0x096544,x+s*.24,1.443,20.347,s,1,1)
  rod(brass,x,1.394,20.347+.121*s,.012,.483,PI/2)
 }
 add(ball,bulb,0xffd079,x,1.399,20.351,.455,.072,.227)
 rod(bronze,x-.166,1.28,20.327,.004,.245)
 add(ball,metal,gold,x-.166,1.152,20.327,.023,.042,.023)
}

// The front sector is omitted between the two lips. Share the same angular
// cuts with the barrel, collars and shoe so even the lite rank closes cleanly.
function pipes(t:Tools,high:boolean){
 const {add,plane}=t,n=high?13:9,sector=2*PI/n
 // Only the two front facets are split vertically. The rest of the
 // circumference runs the full length without two redundant rings.
 const body=new T.CylinderGeometry(.5,.5,1,n-2,1,true,sector,2*PI-2*sector)
 const lip=new T.CylinderGeometry(.5,.5,1,2,1,true,-sector,2*sector)
 const profile=(rows:number[][])=>new T.LatheGeometry(rows.map(([r,y])=>new T.Vector2(r,y)),n)
 const cuff=profile([[.498,-.031],[.55,-.012],[.498,.031]])
 const shoe=profile([[.26,.146],[.26,.226],[.5,.26]])
 const rim=profile([[.5,-.082],[.55,-.043],[.5,0],[.418,0],[.403,-.068]])
 const bore=new T.CircleGeometry(.408,n,-PI/2)
 const bridge=new T.PlaneGeometry()
 bridge.attributes.position.setXYZ(0,0,.5,0)
 bridge.setIndex([2,3,0])
 return (x:number,z:number,h:number,d:number,yaw:number,c:number)=>{
  const top=.26+h
  const cylinder=(g:T.BufferGeometry,low:number,end:number)=>{
   add(g,metal,c,x,(low+end)*.5,z,d,end-low,d,0,yaw)
  }
  cylinder(body,.26,top-.082)
  cylinder(lip,.26,.437)
  cylinder(lip,.551,top-.082)
  add(shoe,metal,0x51371e,x,0,z,d,1,d,0,yaw)
  for(const y of [.31,.599])add(cuff,metal,bronze,x,y,z,d,1,d,0,yaw)
  add(rim,metal,gold,x,top,z,d,1,d,0,yaw)
  add(bore,enamel,0x090d17,x,top-.067,z,d,d,1,-PI/2,yaw)

  // Recessed flue, two cheeks and a folded brass lip. The cyan seam
  // lives on the back of the throat and is occluded at grazing angles.
  const u=sin(yaw),v=cos(yaw),width=d*sin(sector),edge=.5*d*cos(sector)
  const back=.166*d,run=edge-back
  function patch(kind:number,tint:number,a:number,y:number,b:number,w:number,h:number,pitch=0,turn=0){
   add(plane,kind,tint,x+b*u+a*v,y,z+b*v-a*u,w,h,1,pitch,yaw+turn)
  }
  patch(enamel,0x0b121a,0,.494,back,width,.114)
  patch(bulb,0x469ba7,0,.453,back+.002,width*.92,.012)
  for(const s of [-1,1])patch(metal,0x765435,s*width/2,.494,back+run*.5,run,.114,0,-s*PI/2)
  patch(metal,bronze,0,.437,back+run*.5,width,run,-PI/2)
  patch(metal,gold,0,.536,back+run*.5,width,Math.hypot(run,.03),Math.atan2(run,.03))
  // Bridge the arc to the straight lip at each end of the opening.
  const nose=(edge+d*.5)/2
  for(const y of [.437,.551])add(bridge,metal,brass,x+nose*u,y,z+nose*v,width,d*.5-edge,1,PI/2,yaw)
 }
}

function resonator(t:Tools,high:boolean){
 const {add,box,rod,turned,ring,post}=t
 const sky=0x5cecff,black=0x18202b,ox=0x497e7f
 const pipe=pipes(t,high)
 const screw=new T.CylinderGeometry(.5,.5,1,high?9:6)
 // Recessed masonry and banks of speaking pipes. Crimped feet and
 // rectangular mouths pick up the grazing light of the cyan strips.
 for(let j=0;j<7;j++){
  for(let i=-4;i<=4;i++){
   const x=(i+.5*(j%2))*.742
   box(stone,(i+j)%2?0x535f68:0x495464,x,.22+j*.384,20.78+.012*sin(i*7.303+j),.729,.374,.101)
  }
 }
 for(const s of [-1,1]){
  box(stone,black,s*2.15,1.346,20.66,1.57,2.411,.156)
  // The side ranks stop before the return pier. Seat every foot in the
  // wind chest, with the cap high enough to overlap the pipe's lower rim.
  const first=landing+.363,step=.267,centre=first+4*step
  box(stone,black,s*2.983,.073,centre,.403,.154,2.451)
  box(metal,bronze,s*2.976,.151,centre,.422,.045,2.461)
  box(stone,black,s*3.13,1.32,centre,.129,2.46,2.448)
  box(metal,bronze,s*2.976,2.527,centre,.414,.11,2.461)
  box(bulb,0x4ab3c9,s*2.819,2.461,centre,.082,.022,2.33)
  for(const x of [1.328,2.938]){
   box(stone,black,s*x,1.39,20.431,.178,2.553,.407)
   box(metal,ox,s*x,1.39,20.223,.116,2.497,.018)
   for(const y of [.169,2.553])box(metal,brass,s*x,y,20.37,.259,.173,.522)
  }
  for(const row of [0,1]){
   const count=row?9:7
   for(let j=0;j<count;j++){
    const x=s*(row?2.945:1.602+j*.187),z=row?first+j*step:20.395
    const h=row?1.54+.606*cos(j*.528)**2:1.134+.834*(.51+.49*cos(j*PI/3))
    const d=row?.213:.146
    const c=j%3?0xb68654:silver
    pipe(x,z,h,d,row?-s*PI/2:PI,c)
   }
  }
  for(const y of [.178,2.384]){
   box(metal,bronze,s*2.162,y,20.283,1.553,.098,.327)
   box(bulb,0x48cbd6,s*2.162,y-.063,20.283,1.485,.019,.172)
  }
 }
 const y=1.406
 // Deep bronze escutcheon, stepped gaskets, calibrated scale and fluted
 // cone. The illuminated ring has a real cross section, seen from either wing.
 for(const [d,z,w,c] of [[2.213,20.68,.112,black],[2.127,20.613,.063,bronze],[2.031,20.572,.043,black],
   [1.53,20.55,.058,ox],[1.429,20.513,.033,black]]){
  add(post,metal,c,0,y,z,d,w,d,PI/2)
 }
 for(const [r,z,d,c] of [[1.093,20.568,.037,bronze],[1.028,20.519,.024,brass],[.938,20.518,.012,ox],
   [.886,20.499,.021,bronze],[.795,20.528,.014,silver],[.704,20.47,.038,gold],[.65,20.481,.018,ox],
   [.508,20.453,.029,bronze],[.461,20.484,.012,ox],[.342,20.455,.029,brass],[.197,20.431,.028,bronze]]){
  ring(c,0,y,z,r,d)
 }
 ring(sky,0,y,20.482,.839,.018,bulb)
 ring(0x24b6ce,0,y,20.465,.577,.009,bulb)
 for(let j=0;j<72;j++){
  const a=j*PI/36,u=sin(a),v=cos(a),major=j%6===0
  box(major?bulb:metal,major?sky:brass,u*.964,y+v*.964,20.508,major?.024:.009,major?.104:.056,.034,0,-a)
  if(j%3===0){
   add(screw,metal,j%2?gold:silver,u*1.061,y+v*1.061,20.501,.047,.062,.047,PI/2)
   box(enamel,black,u*1.061,y+v*1.061,20.469,.036,.006,.003,0,-a)
  }
  if(j%2===0||high)box(metal,ox,u*.396,y+v*.396,20.464,.013,.342,.035,0,-a)
 }
 // Turned pedestal and continuous U bend of the polished tuning fork.
 const z=20.24
 turned(0,.001,z,[[.379,0],[.379,.063],[.353,.088],[.351,.128],[.32,.154],[.31,.234],
  [.282,.268],[.28,.302],[.221,.334],[.18,.366],[.121,.379],[.102,.421],[.07,.444],[.053,.485],[.052,1.112]],brass)
 for(const [w,h,d,c] of [[.735,.069,.021,bronze],[.663,.143,.017,gold],[.638,.206,.055,black],[.572,.296,.022,ox],
  [.327,.368,.017,silver],[.171,.459,.067,bronze],[.132,.699,.027,silver],[.134,.991,.04,ox]]){
  rod(c,0,h,z,w,d)
 }
 add(post,bulb,sky,0,.207,z,.646,.008,.646)
 const bend=new T.TorusGeometry(.181,.044,high?12:7,high?28:15,PI)
 add(bend,metal,silver,0,1.271,z,1,1,1,0,0,PI)
 for(const s of [-1,1]){
  const x=s*.181
  rod(silver,x,1.619,z,.088,.703)
  rod(brass,x,1.931,z,.114,.104)
  rod(black,x,1.971,z,.119,.015)
  rod(gold,x,1.989,z,.111,.023)
  add(post,bulb,sky,x,1.902,z,.117,.013,.117)
 }
}
