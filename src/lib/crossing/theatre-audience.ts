import * as T from 'three'
import {Plate} from './club-print.ts'
import {face as portrait,mane,portraitPrint,sitterHead} from './theatre-sitters.ts'
import {contact,upholstery} from './theatre-ornaments.ts'
import {carved} from './theatre-instruments.ts'
import {head,gaze,hand} from './theatre-players.ts'
import {speakingFace} from './theatre-portrait.ts'
import {eveningWear,frostEdge,jacket,tailoring} from './theatre-tailoring.ts'
import {aisleLeg,aisleWave} from './theatre-gait.ts'
import {readerGesture} from './theatre-gesture.ts'
import {thresholdReader} from './theatre-nape.ts'
import {seats,seatX} from './theatre-map.ts'
import {aperture,theatrePortal,firstLost,releases,exitDepth,fallTimes,aisleTime,aisleX,distanceRun,
 rewindStart,rewindEnd,thresholdPull} from './theatre-portal.ts'

const {PI,sin,cos,abs,min,max}=Math
const {smoothstep}=T.MathUtils
const silk=[0x214553,0x74283c,0x243450,0x4c3a36,0x3e4659,0x193a32,0x52243a,0x4a365d,0x224447,0x765034,0x302a2b,0x274960]
const skin=[0xdba378,0xd18c66,0x985e43,0xe7b593,0xb47c5e,0x754533]
const lapel=[0xf1ba4e,0x93d3cb,0xe8788a,0x8eacc8,0xf2daae,0xa3bd7d]
const bone=0xffeed3,burgundy=0x8a1633,ebony=0x27191a,white=0xffffff

// The three supports leave darker, tighter marks than the seat above.
// One footprint per chair, independent of the moving audience's shadows.
function seatShadow(high:boolean){
 const n=high?64:48,data=new Uint8Array(n*n*4).fill(255)
 for(let row=0;row<n;row++)for(let col=0;col<n;col++){
  const x=abs((col+.5)/n-.5),z=(.5-(row+.5)/n)*1.12
  const base=1-smoothstep(Math.hypot(x/.16,z/.146),.63,1.56)
  const post=1-smoothstep(Math.hypot((x-.291)/.045,(z-.023)/.064),.51,1.7)
  const fall=1-smoothstep(Math.hypot(x/.496,(z-.015)/.541),.22,1)
  // Red is a separate contact mask, enabled only under stationary feet.
  const shoe=1-smoothstep(Math.hypot((x-.114)/.078,(z-.366)/.161),.45,1.2)
  data[(row*n+col)*4]=Math.round(176*shoe)
  data[(row*n+col)*4+3]=Math.round(255*min(.91,.42*fall+.55*base+.69*post))
 }
 const map=new T.DataTexture(data,n,n)
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
 map.generateMipmaps=true;map.needsUpdate=true
 const mat=new T.MeshBasicMaterial({map,color:0x10080b,transparent:true,depthWrite:false})
 mat.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
   vec4 contactMask=texture2D(map,vMapUv);
   diffuseColor.a*=mix(contactMask.a,1.,contactMask.r*vColor.r);
  `).replace('#include <color_fragment>','')
 }
 return mat
}

// Closed, rolled ends. The padded top and the supporting polished rail
// share the same curved shell. The rear end is in close-up in the stalls.
function armrest(high:boolean){
 const loop=high?8:6,xyz:number[]=[],tri:number[]=[]
 const stations=high?[[-.251,.46],[-.219,1],[.19,.96],[.248,.52]]:
  [[-.25,.53],[-.205,1],[.248,.82]]
 for(let i=0;i<stations.length;i++){
  const [z,r]=stations[i]
  for(let j=0;j<loop;j++){
   const a=j*2*PI/loop,c=cos(a),s=sin(a)
   xyz.push(.041*r*c,.662+.02*z+.037*r*s,z)
   if(!i)continue
   const p=(i-1)*loop+j,q=(i-1)*loop+(j+1)%loop
   tri.push(p,q,p+loop,q,q+loop,p+loop)
  }
 }
 const end=(stations.length-1)*loop
 for(let j=1;j<loop-1;j++)tri.push(0,j+1,j,end,end+j,end+j+1)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setIndex(tri);g.computeVertexNormals()
 return g
}

function fauteuil(high:boolean,boxSeat=false){
 const b=new Plate()
 // Sweep the velvet in lateral sections. The rim rises over the shoulders
 // and returns into the padded sides. Profiles run clockwise in YZ.
 function cushion(back:boolean){
  const sections=high?6:boxSeat?3:4,points:number[]=[],triangles:number[]=[]
  const n=back?(boxSeat?6:high?8:7):5
  for(let i=0;i<=sections;i++){
   const u=sin(PI*(i/sections-.5)),edge=u*u,roll=edge**6
   const x=(back?.267:.261)*u,h=1.062-.048*edge-.019*roll,z=.033*edge
   const contour=back?[
    [.414,-.115+z],[.719,-.139+z-.02*roll],[h-.034,-.2+z-.02*roll],
    [h,-.251+z],[h-.018,-.302+z+.019*roll],
    ...(boxSeat?[]:[[.772,-.303+z+.022*roll]]),
    ...(high?[[.455,-.253+z+.018*roll]]:[]),
    [.414,-.232+z]
   ]:[
    [.381,-.154],[.394,.196-.029*roll],[.44,.227-.021*edge-.032*roll],
    [.487-.02*roll,.16],[.492-.018*roll,-.15]
   ]
   for(const [j,[y,depth]] of contour.entries()){
    points.push(x,y,depth)
    if(!i)continue
    const a=(i-1)*n+j,k=(i-1)*n+(j+1)%n
    triangles.push(a,a+n,k,k,a+n,k+n)
   }
  }
  for(let j=1;j<n-1;j++){
   const end=sections*n
   triangles.push(0,j,j+1,end,end+j+1,end+j)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setIndex(triangles);g.computeVertexNormals()
  b.put(g,back?0x791128:burgundy,back?1:2)
 }
 if(boxSeat)b.box(0,.222,0,.224,.438,.235,ebony)
 else b.shell([[0,.162,.148],[.032,.152,.14],[.068,.079,.081],
   ...(high?[[.325,.08,.079]]:[]),[.399,.143,.13]],0x362626,3,high?6:4)
 cushion(false);cushion(true)
 for(const s of [-1,1]){
  if(!boxSeat){
   const post=new T.CylinderGeometry(.031,.037,.648,4,1,true).scale(1,1,1.56)
   b.put(post,0x663428,5,s*.291,.324,.023)
   b.put(armrest(high),0x823f29,4,s*.291)
   continue
  }
  b.box(s*.291,.346,.023,.042,.599,.081,0x57241e)
  const rail=new T.CylinderGeometry(.036,.042,.494,4,1,true)
  rail.scale(1,1,.76)
  b.put(rail,0x80472d,0,s*.291,.662,0,PI/2-.022)
 }
 const chair=b.bake(),pos=chair.getAttribute('position'),uv=new Float32Array(pos.count*2)
 chair.setAttribute('color',chair.getAttribute('pigment'))
 chair.deleteAttribute('pigment')
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
  uv[2*i]=.5+x*1.52
  uv[2*i+1]=chair.getAttribute('finish').getX(i)===1?(y-.41)*1.5:.5-z*1.5
 }
 chair.setAttribute('uv',new T.BufferAttribute(uv,2))
 return chair
}

const clothTone=0,fixed=1,complexion=2,bankSize=64

// Sweep a bent trouser leg and shoe from the hip down to the parquet.
// The two panels share a knee fold. Split only the cuff normals so the
// leather has a sharp edge at the hem even on the compact profile.
function seatedLeg(b:Plate,s:number,style:number){
 const lean=s*(style%2?-.021:.017),stance=style<2?.117:.093
 const ankle=stance+.006*s,heel=.32+lean
 const cloth=style===0?0x393543:style===1?0x42353b:0x34333e
 // Each station stores centre X, height, depth, half width and shading.
 function panel(rows:number[][],seam:number,sides:number[],colour:number){
  const xyz:number[]=[],tri:number[]=[]
  for(const [i,[x,y,z,width]] of rows.entries()){
   xyz.push(s*x-width,y,z,s*x+width,y,z)
   if(!i||i===seam)continue // join at the cuff or sole
   const j=i*2
   tri.push(j-2,j,j-1,j-1,j,j+1)
  }
  for(let i=0;i<sides.length;i+=3){
   const a=2*sides[i],c=2*sides[i+1],d=2*sides[i+2]
   tri.push(a,d,c,a+1,c+1,d+1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setIndex(tri);g.computeVertexNormals()
  b.put(g,colour,fixed)
  const tint=g.getAttribute('pigment')
  for(const [i,row] of rows.entries())for(const k of [2*i,2*i+1]){
   const shade=row[4]
   tint.setXYZ(k,tint.getX(k)*shade,tint.getY(k)*shade,tint.getZ(k)*shade)
  }
 }
 // Paired stations in profile, from hip to cuff and back up the inseam.
 const front=[ankle,.11,heel+.058,.055,.73],back=[ankle,.096,heel-.062,.052,.59]
 panel([[.096,.604,-.01,.087,.76],[stance,.584,.37+lean*.28,.076,1.16],
  [stance,.517,.414+lean*.28,.073,.95],front,back,
  [stance,.445,.254,.067,.5],[.096,.45,-.01,.085,.61]],
  4,[0,1,5,0,5,6,1,2,5,2,3,5,3,4,5],cloth)
 const toe=ankle+.027
 panel([[...front.slice(0,4),1.31],[toe,.055,heel+.177,.046,1.58],
  [toe,0,heel+.187,.053,.33],[ankle,0,heel-.073,.047,.35],[...back.slice(0,4),.84]],
  3,[0,1,2,0,2,4,2,3,4],style%2?0x342328:0x20202a)
}

// The folded hand shares the wrist's rotation. Tuck the open end inside
// the sleeve, with the knuckles resting over the thigh.
function restingHand(s:number){
 const g=new T.BufferGeometry()
 const points=[
  .112,.662,.262, .112,.667,.323, .112,.619,.326, .112,.613,.27,
  .012,.656,.283, .023,.643,.353, .013,.609,.315
 ]
 for(let i=0;i<points.length;i+=3){
  points[i]*=s
  points[i+1]+=.018*s
 }
 const tri=[0,1,4,1,5,4,1,2,5,2,6,5,2,3,6,3,0,4,3,4,6,4,5,6]
 if(s>0)tri.reverse()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setIndex(tri);g.computeVertexNormals()
 return g
}

// One portrait print for the whole house. Project it only onto the front
// half of the head. All other surfaces sample the unpainted white margin.
// Four variations in the stalls, a simpler cut for the distant boxes. Keep
// body and face in one instance and shade skin separately from dyed fabrics.
function seated(high:boolean,style:number){
 const b=new Plate(),far=style===4,rich=high&&!far
 const n=rich?7:far?5:6,scarf=style===2||style===3
 if(far){
  // The box parapet hides the lap. Keep the legs continuous under the
  // jacket for the reverse view from the gallery, with no separate cuffs.
  b.shell([[.016,.153,.102,.32],[.464,.196,.1,.31],[.576,.209,.242,.143]],0x312a39,fixed,4)
  b.shell([[.47,.208,.146],[.71,.258,.141],[.965,.253,.122],[1.06,.068,.067]],white,clothTone,n)
 }else{
  b.shell([[.46,.166,.119],[.962,.222,.123],[1.06,.067,.06]],white,clothTone,n-1)
  const tone=scarf?lapel[style]:bone
  b.shell([[.985,.106,.094,.017],[1.074,.065,.066]],tone,fixed,n-1)
  if(!scarf)b.put(new T.PlaneGeometry(.035,.123),style?ebony:burgundy,fixed,0,.958,.125,-.045)
 }
 if(!far)for(const s of [-1,1]){
  // Closed shoulder and a continuous sleeve around the bent elbow.
  const path=new T.CatmullRomCurve3([
   new T.Vector3(s*.159,.997,0),new T.Vector3(s*.196,.939,.008),
   new T.Vector3(s*.207,.661,.121),new T.Vector3(s*.176,.64,.21),new T.Vector3(s*.091,.64+.018*s,.296)
  ])
  const radii=rich?[.031,.078,.068,.054,.04]:[.052,.08,.063,.042],sides=rich?5:4
  const tube=new T.TubeGeometry(path,radii.length-1,1,sides,false)
  const p=tube.getAttribute('position'),normal=tube.getAttribute('normal')
  for(let i=0;i<p.count;i++){
   const r=radii[Math.floor(i/(sides+1))]
   p.setXYZ(i,p.getX(i)-(1-r)*normal.getX(i),
    p.getY(i)-(1-r)*normal.getY(i),p.getZ(i)-(1-r)*normal.getZ(i))
  }
  // Store the left/right elbow weights in the existing finish channel.
  // Keep the entire shoulder ring anchored, and the final ring rigid with
  // the palm, even where an individual vertex crosses the centre line.
  b.put(tube,white)
  const weights=tube.getAttribute('finish')
  for(let i=0;i<weights.count;i++){
   const section=Math.floor(i/(sides+1))/(radii.length-1)
   weights.setX(i,(s<0?-1:-3)-smoothstep(section,.48,.86))
  }
  seatedLeg(b,s,style)
  b.put(restingHand(s),white,s<0?-5:-6)
  // Follow the chest facet so the lower ends meet without piercing the coat.
  const facing=new T.PlaneGeometry(),edge=facing.getAttribute('position')
  const slope=Math.tan(PI/(n-1))*.123/.222
  const inner=scarf?.045:.062
  for(let i=0;i<4;i++){
   const outer=s>0?i%2:1-i%2
   const x=i<2?(outer?.114:inner):(outer?.024:.001)
   edge.setXYZ(i,s*x,i<2?.984:.838,(i<2?.126:.127)-slope*x)
  }
  facing.computeVertexNormals()
  b.put(facing,scarf?lapel[style]:0xb8a9b2,scarf?fixed:clothTone)
 }
 b.put(new T.CylinderGeometry(.052,.057,.154,far?n:n-2,1,true),0xe2cdc0,complexion,0,1.095,0)
 const printed=sitterHead(b,high,style)
 let headVertex=0
 const g=b.bake(),pos=g.getAttribute('position'),tint=g.getAttribute('pigment')
 const uv=new T.BufferAttribute(new Float32Array(pos.count*2),2)
 for(let i=0;i<pos.count;i++){
  const type=g.getAttribute('finish').getX(i)
  if(type<=clothTone&&type>-4.5){
   const y=pos.getY(i),x=pos.getX(i)
   const shade=(.73+.26*smoothstep(y,.71,.99))*(1+.09*sin(36*x+9*y+style))
   tint.setXYZ(i,tint.getX(i)*shade,tint.getY(i)*shade,tint.getZ(i)*shade)
  }
  if(type<portrait)continue
  const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
  if(type===portrait){
   if(headVertex++<printed)uv.setXY(i,.5+x/.208,(y+.136)/.224)
   else uv.setXY(i,.04,.05)
   const warm=.69+.31*smoothstep(y,-.127,-.063)
   const shade=warm*(1-.18*smoothstep(y,.028,.072))
   tint.setXYZ(i,tint.getX(i)*shade,tint.getY(i)*shade,tint.getZ(i)*shade)
  }else if(type===mane){
   // Comb around the occiput. A gathered style draws the locks inward
   // behind the ears, while a longer cut falls almost vertically.
   const rear=smoothstep(-z,.012,.12),tie=style===3?rear:0
   const part=(style%2?1:-1)*smoothstep(y,-.065,.124)
   const u=.548+x*(3.28+.47*rear+.72*tie)+.041*part+.012*sin(29*y+style)
   uv.setXY(i,u,.49+y*2.74+.044*rear-.036*tie)
   const sheen=(.77+.64*smoothstep(y,-.081,.087))*(1+.128*cos(47*x+9*y+style))
   tint.setXYZ(i,tint.getX(i)*sheen,tint.getY(i)*sheen,tint.getZ(i)*sheen)
  }
  pos.setXYZ(i,x,y+1.222,z+.019)
 }
 g.setAttribute('uv',uv);g.setAttribute('color',tint);g.deleteAttribute('pigment')
 g.setAttribute('complexion',new T.InstancedBufferAttribute(new Float32Array(bankSize*4),4))
 return g
}

// The opening sits behind reader twelve. At the threshold the camera is
// between readers nine and ten, with eleven passing just ahead of them.
function reader(style:number,high:boolean){
 if(style===4||style===5)return thresholdReader(style,skin[style],high)
 const g=head(style,high,style===2||style===1)
 if(style<2)return g
 const b=new Plate(),col=g.getAttribute('color')
 g.deleteAttribute('color');b.put(g,white);g.setAttribute('pigment',col)
 const long=style===2,grey=style===3
 const color=new T.Color(grey?0xb7a798:0x49332f)
 const n=style===2?(high?44:26):(high?26:18),vertices:number[]=[],tri:number[]=[],tones:number[]=[]
 const rows=[
  [long?-.207:-.126,.057,.058,long?-.049:-.023],[long?-.161:-.102,.085,.078,long?-.043:-.022],
  [long?-.081:-.058,.095,.082,-.042],
  [-.005,.098,.112,-.031],[.053,.099,.113,-.019],[.101,.086,.093,-.012],
  [.133,.062,.059,-.014],[.151,.019,.027,-.006]
 ]
 for(const [j,[height,width,r,depth]] of rows.entries())for(let i=0;i<=n;i++){
  const u=i/n-.5,a=u*3.108,jitter=sin(23*u+1.6*j+style)
  const curl=.5+.5*cos(31*u+1.36*sin(8*u+.64*j)+.4*j+style)
  const y=height+(.048-.075*smoothstep(j,4,7))*abs(u)+.006*jitter*max(0,1-j*.4)
  const x=width*sin(a)+.006*sin(j*.91+u*4+style)
  vertices.push(x,y,depth-(r+.005*curl)*cos(a))
  const value=(.68+.46*curl)*(.95+.12*jitter)*(.63+.52*smoothstep(j,1,6))
  tones.push(color.r*value,color.g*value,color.b*value)
  if(i&&j){
   const v=j*(n+1)+i
   tri.push(v-n-2,v-1,v-n-1,v-1,v,v-n-1)
  }
 }
 const waves=new T.BufferGeometry()
 waves.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 waves.setIndex(tri);waves.computeVertexNormals();b.put(waves,white)
 waves.setAttribute('pigment',new T.Float32BufferAttribute(tones,3))
 if(style!==2)return carved(b)
 for(const s of [-1,1]){
  b.cable([[0,.001,-.15],[s*.036,.008,-.141],[s*.063,.022,-.122],[s*.077,.038,-.096]],.0033,0xba8645,0,high?10:6,4)
  b.oval(s*.014,.004,-.15,.011,.006,.003,0xe9c791,0,6)
 }
 b.oval(0,.004,-.151,.008,.009,.005,0x628f80,0,6)
 return carved(b)
}

function programme(high:boolean){
 const b=new Plate()
 b.box(0,0,0,.119,.192,.005,bone)
 for(const s of [-1,1])b.box(s*.052,0,0,.003,.173,.006,0xc28b46)
 b.box(0,.062,0,.073,.012,.006,0x381a20)
 for(let i=0;i<5;i++)b.put(new T.PlaneGeometry(.061+i%2*.015,.003),0x5d493e,0,0,.033-i*.019,.003)
 if(high){
  b.box(0,.001,-.003,.12,.193,.002,0x761832)
  b.box(0,.001,-.0046,.111,.182,.001,0xb9925b)
  b.box(0,.001,-.0053,.107,.177,.001,0x5b1731)
  b.box(0,.001,-.006,.034,.034,.001,0xd8b983,0,PI/4)
  b.box(0,.001,-.0066,.028,.028,.001,0x761832,0,PI/4)
 }
 return carved(b)
}

// The signature on the printed page is part of the Italian acrostic in every locale.
function inscription(row:T.Group){
 if(typeof document==='undefined')return
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 if(!ctx)return
 canvas.width=512;canvas.height=840;ctx.scale(2,2)
 ctx.fillStyle='#ffeed3';ctx.fillRect(0,0,256,420)
 const edge=ctx.createLinearGradient(0,0,256,0)
 edge.addColorStop(0,'#82522287');edge.addColorStop(.08,'#bc873418')
 edge.addColorStop(.48,'#fff8df55');edge.addColorStop(1,'#ae79331f')
 ctx.fillStyle=edge;ctx.fillRect(0,0,256,420)
 ctx.strokeStyle='#c28b46'
 for(const k of [6,10])ctx.strokeRect(k,k,256-2*k,420-2*k)
 for(const x of [18,238])for(const y of [18,402]){
  ctx.beginPath();ctx.arc(x,y,6,0,PI*2);ctx.stroke()
 }
 for(let r=0;r<12;r++){
  ctx.beginPath();ctx.ellipse(128,70,44,32,r*PI/12,0,PI*2);ctx.stroke()
 }
 for(const y of [117,328]){
  ctx.fillStyle='#936326';ctx.fillRect(37,y,182,1)
  for(let i=0;i<4;i++){
   ctx.beginPath();ctx.ellipse(107+14*i,y,4.7,3.8,-.4,0,PI*2);ctx.fill()
   ctx.fillRect(111+i*14,y-10-i%2*4,1.2,11+i%2*4)
  }
 }
 ctx.fillStyle='#6b132b';ctx.textAlign='center'
 ctx.font='bold 34px Georgia, serif';ctx.fillText('IX',128,82)
 ctx.font='bold 30px Georgia, serif'
 for(const [i,s] of ['ORA','FLAVIO HA','VENTITRÉ','ANNI'].entries())ctx.fillText(s,128,157+45*i)
 ctx.font='17px Georgia, serif';ctx.fillText('FGG · Bari · XII 2026',128,372)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const mark=new T.Mesh(new T.PlaneGeometry(.116,.188),new T.MeshStandardMaterial({map}))
 mark.visible=false;mark.matrixAutoUpdate=false;row.add(mark)
 return mark
}

export function theatreAudience(scene:T.Scene,high:boolean,reduced=false,seatedMap=portraitPrint(high)){
 const house=new T.Group(),crowd=new T.Group(),row=new T.Group()
 house.name='IX · Platea';crowd.name='Pubblico';row.name='I dodici'
 scene.add(house);house.add(crowd,row)
 const gate=theatrePortal(scene,high,reduced)
 const satin=new T.MeshStandardMaterial({roughness:.693,vertexColors:true})
 const cloth=new T.MeshStandardMaterial({roughness:.861})
 const light=new T.Color(),ref=new T.Object3D(),base=new T.Matrix4(),tmp=new T.Vector3(),up=new T.Vector3(0,1,0)
 const moving:T.InstancedMesh[]=[]
 function batch(parent:T.Group,g:T.BufferGeometry,count:number,mat:T.Material=satin){
  const b=new T.InstancedMesh(g,mat,count)
  b.count=0;parent.add(b)
  if(parent===row){
   b.instanceMatrix.setUsage(T.DynamicDrawUsage)
   b.boundingSphere=new T.Sphere(new T.Vector3(0,1.4,1.7),9.2)
   moving.push(b)
  }
  return b
 }
 function put(mesh:T.InstancedMesh,c:number,x:number,y:number,z:number,X=1,Y=1,Z=1,yaw=0,pitch=0,roll=0){
  ref.position.set(x,y,z);ref.rotation.set(pitch,yaw,roll,'YXZ');ref.scale.set(X,Y,Z)
  ref.updateMatrix();ref.matrix.premultiply(base)
  const i=mesh.count++
  mesh.setMatrixAt(i,ref.matrix);mesh.setColorAt(i,light.setHex(c))
 }
 // The platea and each bank of boxes are spatially separate. Keep the
 // same upholstery and vertex data, cull the whole bank behind the camera.
 const seat=fauteuil(high),fabric=upholstery(scene,high,'seating')
 const chairs=batch(house,seat,240,fabric)
 // The balcony parapet conceals the front of the rails. Reserve the denser
 // upholstery and armrest caps for the stalls, close to the moving camera.
 const boxSeat=fauteuil(false,true)
 const boxes=Array.from({length:3},()=>batch(house,boxSeat,64,fabric))
 const shade=batch(house,new T.PlaneGeometry(1,1.12).rotateX(-PI/2),240,seatShadow(high))
 chairs.name='IX · Poltrone';shade.name='IX · Ombre delle poltrone'
 const breath={value:0},reaction={value:0},flinch={value:0},activity={value:0},motion=reduced?.26:1
 const people=satin.clone()
 people.map=seatedMap
 people.onBeforeCompile=s=>{
  s.uniforms.breath=breath;s.uniforms.startle=reaction;s.uniforms.flinch=flinch;s.uniforms.activity=activity
  s.vertexShader=`attribute float finish;
   attribute vec4 complexion;
   uniform float breath,startle,flinch,activity;
   `+s.vertexShader.replace('#include <color_vertex>',`
   #include <color_vertex>
   if(finish>.5||finish < -4.5)vColor.rgb=color.rgb*((finish < -4.5||(finish>1.5&&finish<3.5))?complexion.rgb:vec3(1.));
  `).replace('#include <beginnormal_vertex>',`
   #include <beginnormal_vertex>
   vec3 guest=instanceMatrix[3].xyz;
   float seed=fract(dot(guest,vec3(.3171,.191,.1473)));
   float offset=seed*6.283;
   float chest=activity*sin(breath*(1.2+seed*.45)+offset);
   float lift=smoothstep(.57,1.08,position.y);
   float delay=.29*seed+.14*smoothstep(-5.,8.,-guest.z);
   float alert=smoothstep(delay,.48+delay,startle);
   float jerk=smoothstep(seed*.29,.5+seed*.29,flinch);
   #ifdef USE_MAP
    if(finish>3.5)vMapUv=vec2(uv.x+.042*(fract(seed*37.)-.5),uv.y*.2);
    else if(finish>2.5){
     float tile=complexion.w+8.*step(.43,max(alert,jerk));
     vMapUv=(uv+vec2(mod(tile,4.),floor(tile*.25)+1.))/vec2(4.,5.);
    }
   #endif
   float recoil=(jerk+alert*.54)*(.62+.7*fract(seed*13.));
   float swivel=0.,nod=0.;
   mat2 glance=mat2(1.),tilt=mat2(1.);
   if(finish < -.5){
    bool palm=finish < -4.5;
    float arm=palm?sign(-5.5-finish):sign(-2.5-finish);
    float hinge=palm?1.:(arm<0.?-1.:-3.)-finish;
    float raised=arm*sign(fract(seed*7.9)-.5);
    float flex=hinge*(raised>0.? .065+.31*seed+.069*chest+.77*recoil+.24*alert : .05+.11*jerk);
    tilt=mat2(cos(flex),-sin(flex),sin(flex),cos(flex));
    objectNormal.yz=tilt*objectNormal.yz;
   }else if(finish>2.5){
    if(finish>3.5){
     float silver=fract(seed*17.);
     vColor.rgb=mix(vColor.rgb*(.55+.81*silver),vec3(.39,.335,.283),.68*smoothstep(.81,1.,silver));
     vColor.rgb*=.54+.46*smoothstep(1.116,1.226,position.y);
    }
    swivel=.228*(fract(seed*19.)-.5)+.112*activity*sin(offset+breath*.59)+.078*chest-sign(guest.x)*alert*(.57+seed*.54);
    nod=guest.y>1. ? .18 : -.058;
    nod+=.091*(seed-.5)-.095*alert;
    nod+=.046*chest+.124*recoil;
    glance=mat2(cos(swivel),sin(swivel),-sin(swivel),cos(swivel));
    tilt=mat2(cos(nod),sin(nod),-sin(nod),cos(nod));
    objectNormal.yz=tilt*objectNormal.yz;
    objectNormal.xz=glance*objectNormal.xz;
   }
  `).replace('#include <begin_vertex>',`
   #include <begin_vertex>
   if(finish < -.5){
    vec2 elbow=vec2(.661,.121);
    transformed.yz=elbow+tilt*(transformed.yz-elbow);
   }else if(finish>2.5){
    // Use bind coordinates on both sides of the hairline, so skin and
    // hair remain welded through the glance, including at the temples.
    float crown=smoothstep(1.235,1.36,position.y);
    float rear=smoothstep(.025,.119,.019-position.z);
    transformed.x+=.028*(fract(seed*31.)-.5)*crown;
    transformed.y+=.031*(fract(seed*11.)-.5)*crown;
    transformed.z-=.016*(fract(seed*29.)-.5)*rear*smoothstep(1.12,1.18,position.y);
    transformed.x*=.932+.136*fract(seed*23.);
    transformed.y=1.222+(transformed.y-1.222)*(.954+.092*fract(seed*17.));
    transformed.y-=1.135;
    transformed.yz=tilt*transformed.yz;
    transformed.xz=glance*transformed.xz;
    transformed.y+=1.135;
   }
   // Vary height above the cushion, keeping feet on the floor.
   if(position.y<.2)transformed.y=.48+(position.y-.48)/instanceMatrix[1].y;
   // Weight shifts at the waist, leaving wrists and feet on their supports.
   transformed.x+=lift*(.028*(seed-.5)+.007*chest-.021*sign(guest.x)*alert);
   transformed.yz+=lift*vec2(.006*chest+.018*recoil,.008*chest-.039*recoil);`)
 }
 const patrons=Array.from({length:4},(_,i)=>batch(crowd,seated(high,i),bankSize,people))
 // Each bank needs its own complexion attribute, in the original guest order.
 const galleries=boxes.map(()=>batch(crowd,seated(high,4),bankSize,people))
 let id=0
 function observer(x:number,y:number,z:number,yaw:number,bank?:number){
  id++
  const scale=.909+.158*(.5+.5*sin(id*3.93))
  const group=bank===undefined?patrons[(id+Math.floor(id/8))%4]:galleries[bank]
  const tone=light.setHex(skin[(id*7+Math.floor(id/6))%6])
  const profile=(5*id+2*Math.floor(id/8))%8
  group.geometry.getAttribute('complexion').setXYZW(group.count,tone.r,tone.g,tone.b,profile)
  base.makeRotationY(yaw).setPosition(x,y,z)
  put(group,silk[(id*5+Math.floor(id/8))%silk.length],0,.48*(1-scale),0,.926+.094*cos(id*2.73),scale,1)
 }
 for(let r=0;r<seats.length;r++){
  const {z,n}=seats[r]
  for(const side of [-1,1])for(let i=0;i<n;i++){
   const x=side*seatX(i),yaw=PI+.019*x
   base.makeRotationY(yaw).setPosition(x,0,z)
   put(chairs,white,0,0,0)
   const reader=i===0&&(r<6||r===6&&side===1)
   put(shade,reader?0:white,0,.002,0)
   if(reader)continue
   observer(x,0,z,yaw)
  }
 }
 for(let level=1;level<=7;level++)for(let bay=0;bay<19;bay++){
  if((bay+level*3)%11===0)continue
  const sign=(level+bay)%2===0?1:-1
  const u=bay+.5+.331*sign,a=T.MathUtils.clamp((u-9.5)*PI/11,-PI/2,PI/2)
  const x=11.57*sin(a),z=11.57*cos(a)+min(0,u-4,15-u)*3
  const yaw=PI+a-.22*sin(a)
  const bank=bay<6?0:bay<13?1:2
  observer(x,3*level,z,yaw,bank)
  put(boxes[bank],white,0,0,0)
 }
 const fixed=[chairs,shade,...boxes,...patrons,...galleries]
 for(const m of fixed){
  m.computeBoundingBox()
  // Include shader-driven breathing, startle and head movements.
  m.boundingBox!.expandByScalar(.35)
 }
 // The near row uses articulated limbs. A scene-relative time also reconstructs
 // the gesture exactly when playback resumes half-way through the sequence.
 // Only the woman delivering the stalls line needs the detailed speaking
 // portrait. The other spectator previously duplicated her entire face.
 const looks=[1,0,5,4,3,2,4,0,5,4,3,2]
 const opening={value:0},clothes=eveningWear(satin,opening)
 satin.onBeforeCompile=cloth.onBeforeCompile=shader=>{
  shader.fragmentShader=frostEdge(shader.fragmentShader)
 }
 const portraits=skin.map((_,i)=>{
  const g=reader(i,high)
  if(!g.hasAttribute('weave')){
   const p=g.getAttribute('position'),strand=new Uint8Array(p.count)
   for(let v=0;v<p.count;v++){
    const z=p.getZ(v),y=p.getY(v),x=abs(p.getX(v))
    // The fringe stops at the ear. Skin, jewellery and brows remain bare.
    if(y>-.203&&(z<-.079||y>.059&&z<.016||x>.074&&z<-.036))strand[v]=1
   }
   g.setAttribute('weave',new T.Uint8BufferAttribute(strand,1))
  }
  const portrait=batch(row,g,looks.filter(style=>style===i).length,clothes)
  portrait.name='IX · Volto '+i
  return portrait
 })
 const eyes=batch(row,gaze(),12)
 eyes.name='IX · Sguardi'
 // Style 1 has one instance. Update its four facial weights only when
 // the expression changes, leaving the other eleven readers rigid.
 const articulate=speakingFace(portraits[1])
 const joint=batch(row,new T.SphereGeometry(1,high?7:6,4),12*6,cloth)
 joint.name='IX · Articolazioni'
 const last=new Plate(),shoeSides=high?12:8
 last.shell([[-.073,.003,.004,.064],[-.073,.064,.142,.065],[-.057,.066,.144,.065],[-.053,.062,.141,.064]],0x110e15,0,shoeSides)
 last.shell([[-.053,.063,.142,.064],[-.039,.061,.14,.064],[-.019,.056,.127,.057],
  [.005,.054,.086,.01],[.057,.051,.064,0],[.063,.043,.058,0]],0x292330,0,shoeSides)
 const shoes=batch(row,carved(last),24)
 shoes.name='IX · Scarpe'
 // A soft body shadow shares the existing contact map and draw with
 // the two shoes. Give each instance its own alpha, including on seek.
 const shadows=new T.PlaneGeometry(.31,.52).rotateX(-PI/2)
 const tint=new T.InstancedBufferAttribute(new Uint8Array(36*4).fill(255),4,true)
 shadows.setAttribute('color',tint.setUsage(T.DynamicDrawUsage))
 const shadeMat=contact(scene).clone()
 shadeMat.vertexColors=true
 const footprints=batch(row,shadows,36,shadeMat)
 footprints.name='IX · Appoggi'
 function shadow(x:number,y:number,z:number,width:number,length:number,yaw:number,alpha=1){
  ref.position.set(x,y,z);ref.rotation.set(0,yaw,0)
  ref.scale.set(width,1,length);ref.updateMatrix()
  tint.setW(footprints.count,alpha)
  footprints.setMatrixAt(footprints.count++,ref.matrix.premultiply(base))
 }
 const leg=aisleLeg(),gesture=readerGesture()
 const trousers=batch(row,new T.CylinderGeometry(.82,1,1,high?8:6),12*4,cloth)
 const arms=tailoring(row,high,satin)
 const hands=[-1,1].map(s=>batch(row,hand(s,high,true),12))
 hands[0].name='IX · Mani sinistre';hands[1].name='IX · Mani destre'
 const coat=batch(row,jacket(high),12,clothes)
 coat.name='IX · Lettori'
 const paper=batch(row,programme(high),24)
 paper.name='IX · Programmi'
 const mark=inscription(row)
 const stem=new T.Matrix4(),face=new T.Matrix4(),leaf=new T.Matrix4(),book=new T.Matrix4()
 const wrist=new T.Vector3(),hinge=new T.Matrix4()
 function limb(col:number,w:number,x:number,y:number,z:number,X:number,Y:number,Z:number){
  tmp.set(X-x,Y-y,Z-z)
  ref.position.set((x+X)/2,(y+Y)/2,(z+Z)/2)
  ref.scale.set(w,tmp.length()+.017,w)
  ref.quaternion.setFromUnitVectors(up,tmp.normalize())
  ref.updateMatrix()
  trousers.setMatrixAt(trousers.count,ref.matrix.premultiply(base))
  trousers.setColorAt(trousers.count++,light.setHex(col))
 }
 function openBook(fold:number,signature:boolean){
  leaf.copy(base)
  const angle=.079+fold*1.41
  for(const s of [-1,1]){
   base.copy(leaf).multiply(face.makeRotationY(s*angle))
   put(paper,white,s*.06,0,0)
   if(signature&&s===1&&mark){
    mark.visible=true
    mark.matrix.copy(base).multiply(face.makeTranslation(.06,0,.0036))
    mark.matrixWorldNeedsUpdate=true
   }
  }
  base.copy(leaf)
 }
 // The last two programmes tumble onto the boards only after their
 // owners disappear. Use one absolute time on pause, skip and re-entry.
 function fall(i:number,t:number){
  const u=max(0,t-releases[i-firstLost])
  const side=i%2?1:-1
  const progress=reduced?1:min(1,u/fallTimes[i-firstLost])
  const left=1-progress
  const catchAir=1-smoothstep(progress,.55,.932)
  const turn=progress*11+i,drift=sin(turn)*left*progress
  const spin=i*1.612+side*left*left*1.85
  const x=side*aisleX+drift*.48
  const z=8.85-(.619+.248*(i%2))*(1-left*left)+.28*left**6
  // Fly out folded, stall, then flatten before the spine lands. The
  // 5 mm stock rests on the runner at half its thickness plus clearance.
  const scale=.19+.81*smoothstep(progress,0,.131)
  const height=(1.295+.1*cos(i))*left*(1+progress*.71)+drift*.293
  const y=.00268+height
  ref.position.set(x,y,z)
  ref.rotation.set(PI/2+catchAir*1.27*cos(turn),spin,catchAir*1.09*sin(turn),'YXZ')
  ref.scale.setScalar(scale);ref.updateMatrix();base.copy(ref.matrix)
  openBook(catchAir*(.78*left**4+.17),false)
  // Reuse the two vacated shoe slots. A narrow, occluded spine shadow
  // spreads out beneath each cover as the leaves settle on the carpet.
  if(height<.17){
   base.identity()
   const span=smoothstep(.17-height,0,.17)
   shadow(x,.001,z,1.35*span,.564*span,spin)
  }
 }
 function spectator(i:number,phase:string,age:number,voice:number,timbre:number){
  const side=i%2?1:-1,r=Math.floor(i/2),style=looks[i]
  const incident=phase==='incident',resolve=phase==='resolve'
  const t=incident?aisleTime(i,age):0
  const rise=smoothstep(t,0,.63),step=smoothstep(t,.517,1.278)
  const run=distanceRun(i,t)
  const x=side*(seatX(0)-1.085*step),z=seats[r].z-.274*rise+run
  if(z>=exitDepth){fall(i,age);return}
  const through=smoothstep(z,8.37,exitDepth)
  const yaw=-side*PI*(1-.5*smoothstep(t,.287,.828)-.5*smoothstep(t,.81,1.307))
  const distance=run+1.085*step
  const wave=aisleWave(distance)*rise
  const stature=.951+.08*(.5+.5*cos(i*3.449))
  const hip=.507+rise*(.382+.047*wave*wave)
  const inhale=.008*sin(1.48*breath.value+i*3.1)*activity.value
  // The opening lens is beside the last reader. Her neighbour in the
  // preceding row survives and reveals the signature in the epilogue.
  const featured=i===9||i===11
  const look=featured?(phase==='seat'?sin(min(2.3,age)*PI/2.3):resolve?smoothstep(age,5,6)*(1-smoothstep(age,8,9)):0):0
  const alarm=phase==='alarm'&&!reduced?smoothstep(age,13+i*.08,14+i*.08):incident?1-step:resolve?1-smoothstep(age,3,4.6):0
  const lag=.13+r*.084+.073*(1+sin(i*2.47))
  const startle=phase==='alarm'&&!reduced?smoothstep(age,lag,lag+.38)*(1-smoothstep(age,1.08+i*.039,2.42+i*.092)):0
  const recoil=motion*(startle+.49*alarm)
  const fingers=featured?look:phase==='concert'&&!reduced?.5+.5*sin(age*.61+i):0
  const shock=phase==='alarm'?(i%4===3?0:startle*(.78+.19*cos(i*2.21)))+
   (i%3===2?0:.66*alarm*(1-smoothstep(age,15.1+.08*i,17.4+.12*i))):0
  const act=gesture.cue(i,side,shock,incident?t:-1,run,reduced)
  if(step>0){
   // The threshold draws the spill away from the stage. Stretch the
   // penumbra away from the opening, then fade as the feet lift off.
   const dz=z-9,d=Math.hypot(x,dz),light=thresholdPull(age)/(1+.078*d*d)
   const length=.76+.94*light,offset=.31*length/d
   base.identity()
   shadow(x+x*offset,.0015,z+dz*offset,2.08,length/.52,Math.atan2(x,dz),step*(1-through)*(.28+.51*light))
  }
  // The intake catches the shoulders first, then lifts the trailing foot.
  base.makeRotationY(yaw)
  if(through>0){
   base.multiply(hinge.makeRotationZ(side*.36*through*motion))
   base.multiply(hinge.makeRotationX(.48*through*motion))
   base.scale(tmp.set(1-.8*through,1-.86*through,1-.82*through))
  }
  base.setPosition(x,through*1.15,z)
  stem.copy(base)
  const rock=wave*motion,lean=.075*rise-.042*recoil+.095*motion*through+.095*motion*sin(PI*rise)
  const lift=hip+.46*inhale
  put(joint,0x2e2632,0,hip-.025,0,.171,.104,.112)
  put(coat,silk[i],0,lift,.012,stature,stature,1,.061*rock,lean,-.023*rock)
  // Fasten the brooch and its stone to the moving jacket, not the pelvis.
  base.copy(ref.matrix)
  put(joint,0xd7ac61,.065,.411,.119,.013,.017,.005,0,0,-.34)
  put(joint,i%3===2?bone:lapel[style],.065,.411,.123,.009,.012,.004,0,0,-.34)
  base.copy(stem)
  const fold=!featured?min(1,.172+.14*sin(i)+.57*rise+.16*recoil):phase==='seat'?smoothstep(age,.17,1.719):resolve?1-smoothstep(age,5.1,8.238):
   ['arrival','ticket','foyer','prologue','won','tour'].includes(phase)?0:1
  const bookY=hip+.33+inhale-.121*rise+.045*look-.046*recoil+.021*wave-.047*act.weight
  const bookZ=.282+.04*look+.117*fold-.008*rise-.019*act.weight
  // The supporting hand follows the paper while the other can let go.
  const tilt=.28+.167*look+.081*rise
  const roll=.055*activity.value*sin(i+age*.86)+motion*.108*wave-.14*act.side*act.weight
  book.makeRotationX(tilt).multiply(hinge.makeRotationZ(roll))
  book.setPosition(.022*wave-.036*act.side*act.weight,bookY,bookZ)
  for(const s of [-1,1]){
   const gait=s*wave,kneeX=s*.095
   const foot=leg(distance,s,rise,smoothstep(step,0,.177),hip)
   const {kneeY,kneeZ,ankleY,ankleZ}=foot
   limb(0x2e2632,.082,kneeX,hip,0,kneeX,kneeY,kneeZ)
   limb(0x2e2632,.068,kneeX,kneeY,kneeZ,kneeX,ankleY,ankleZ)
   put(joint,0x2e2632,kneeX,kneeY,kneeZ,.069,.069,.069)
   put(shoes,0xffffff,kneeX,ankleY,ankleZ,1,1,1,.065*s,foot.pitch)
   if(through===0){
    const size=1-.6*foot.lift
    shadow(kneeX,.003,ankleZ+.054,size,size,.065*s)
   }
   // Clear the armrest before the aisle turn. Once standing, swing each
   // elbow opposite the advancing knee while the hands stay on the leaves.
   const elbowY=hip+.216-.069*rise+inhale+.023*gait*motion
   const elbowZ=.153-.01*rise-.035*gait*motion+.018*look
   hinge.makeRotationY(s*(.079+fold*1.41))
   leaf.multiplyMatrices(book,hinge)
   const fingerY=-.047+.017*motion*fingers*s
   wrist.set(s*.173,fingerY,.024).applyMatrix4(leaf)
   const {elbow,hand}=gesture.grasp(s,hip,leaf,wrist,.226+.031*rise+.008*gait*motion,elbowY,elbowZ)
   arms.sew(base,s,.17*stature+s*.01*rock,lift+.409*stature-s*.004*rock,.012+.41*lean-s*.011*rock,
    elbow.x,elbow.y,elbow.z,wrist,silk[i],i%3===2?lapel[style]:bone)
   // The wrist stays 22 mm behind the palm in either grip.
   ref.quaternion.copy(hand)
   ref.position.set(0,0,.022).applyQuaternion(hand).add(wrist)
   ref.scale.set(.82,.81,.82);ref.updateMatrix()
   const palm=hands[s<0?0:1]
   palm.setMatrixAt(palm.count,ref.matrix.premultiply(base))
   palm.setColorAt(palm.count++,light.setHex(skin[style]))
  }
  const notice=phase==='concert'&&!reduced?smoothstep(age,12.58+.04*i,13.41+.04*i):0
  // Follow the runner into the aisle. The chin lifts after the initial
  // glance, then settles before she rises from the chair.
  const glance=i===0&&incident&&!reduced?smoothstep(age,.14,.62)*(1-smoothstep(age,1.66,2.38)):0
  const turn=activity.value*.128*sin(breath.value*.86+i*2.881)+motion*(side*.678*alarm*(1-rise)+.22*notice)+act.turn-.215*glance
  const pitch=-.087+.142*rise+.487*look+.053*sin(breath.value+i)*activity.value-.147*recoil+act.nod-.074*glance*smoothstep(age,.34,.86)
  face.makeRotationY(turn)
  face.multiply(leaf.makeRotationX(pitch))
  // Pivot at the nape so the base of the neck stays inside the collar.
  const reach=.214*sin(pitch)
  face.setPosition(.013*rock+reach*sin(turn),hip+.731*stature+inhale+.214*(cos(pitch)-1),
   .025+.49*lean+reach*cos(turn))
  base.multiply(face)
  put(portraits[style],white,0,0,0)
  const blink=1-.914*activity.value*(1-smoothstep(abs(sin(breath.value*(.894+.041*i)+i*2.881)),0,.098))
  // Keep the eye within the lids even at the signed programme close-up.
  put(eyes,white,.00062*turn,-.009-.00022*look,.093,1,blink,1)
  if(i===0){
   const words=T.MathUtils.clamp(voice,0,1)
   const concern=reduced?0:.61*alarm+.22*words+.12*startle
   const round=reduced?0:T.MathUtils.clamp(timbre,-1,1)*smoothstep(words,.025,.57)
   articulate(words,concern,1-blink,round)
   put(joint,0x6a2c28,0,-.084-.006*words,.09,.014,.002+.005*words,.005)
  }else put(joint,0x6a2c28,0,-.083,.095,.019,.0028+.002*recoil,.006)
  base.copy(stem).multiply(book)
  openBook(fold,i===9&&((resolve&&age>5)||phase==='won'||phase==='tour'))
 }

 let held=false,quiet='',quietAfter=false
 return (phase:string,age:number,empty:boolean,audienceTime:number,voice=0,view?:T.Frustum,mild=false,aftermath=false,clock=age,timbre=0)=>{
  for(const m of fixed)m.visible=!view||view.intersectsBox(m.boundingBox!)
  gate(phase,age,mild,aftermath,clock)
  opening.value=aperture(phase,age)
  crowd.visible=row.visible=!empty
  if(empty)return
  // Only the ten halted short of the iris rewind into their chairs.
  // Cache their final pose across the search, which can last 30 minutes.
  const frozen=phase==='montage'||phase==='search'||phase==='lost'||phase==='incident'&&age>=12
  const released=phase==='won'||phase==='resolve'||aftermath
  const still=frozen||phase==='resolve'&&age<3
  const frost=phase==='incident'?smoothstep(age,rewindStart,rewindEnd):phase==='resolve'?1-smoothstep(age,3,4.6):+frozen
  satin.emissive.setRGB(.016*frost,.132*frost,.19*frost)
  cloth.emissive.copy(satin.emissive)
  reaction.value=reduced?0:phase==='alarm'?smoothstep(age,14,17):phase==='incident'||frozen?1:phase==='resolve'?frost:0
  flinch.value=phase==='alarm'&&!reduced?smoothstep(age,.15,.87)*(1-smoothstep(age,1.08,2.4)):0
  activity.value=reduced?0:1-frost
  // Idle time starts afresh on load. During this shot, drive the moving
  // cast from the saved cutscene clock, including the first blink.
  breath.value=activity.value?(phase==='incident'?age+2.42:audienceTime):0
  if(still&&held)return
  held=still
  const parked=reduced&&!voice&&!still&&phase!=='incident'&&phase!=='seat'&&phase!=='resolve'
  if(parked&&quiet===phase&&quietAfter===released)return
  quiet=parked?phase:''
  quietAfter=released
  if(mark)mark.visible=false
  for(const m of moving)m.count=0
  arms.begin()
  for(let i=0;i<12;i++){
   if((still||released)&&i>=firstLost)fall(i,12)
   else spectator(i,still?'incident':phase,still?12:age,still?0:voice,still?0:timbre)
  }
  arms.end()
  tint.needsUpdate=true
  for(const m of moving){
   m.instanceMatrix.needsUpdate=true
   if(m.instanceColor)m.instanceColor.needsUpdate=true
  }
 }
}
