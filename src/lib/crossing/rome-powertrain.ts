import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

// A fictional, open-sided showroom cutaway. Metres, Y up, timing drive at −Z.
// Rigid assemblies are independent; their fasteners move with them. No mesh
// or material from the car is edited, and no texture or font needs fetching.
export function powertrain(cylinders:number,v:boolean):T.Group{
 const root=new T.Group()
 root.name='CM • Redline'
 const count=Math.max(2,Math.min(16,Math.round(cylinders)||4))
 const banks=v&&count%2===0?[-1,1]:[0],n=count/banks.length
 const pitch=Math.min(.164,.608/n),length=n*pitch+.016
 const radius=Math.min(.049,pitch*.373),front=-length/2-.022,base=-.124
 const {sin,cos,PI}=Math,tau=2*PI
 const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
 const iron=0x46525c,black=0x161b23,steel=0xc4d2d7,tin=0x8498a3,brass=0xeaa043
 const copper=0xc07448,red=0xb51d2e,mint=0x4deab6,white=0xf9eedc
 const metal=new T.MeshStandardMaterial({vertexColors:true,metalness:.61,roughness:.31})
 const paint=new T.MeshStandardMaterial({vertexColors:true,metalness:.28,roughness:.27})
 const cast=new T.MeshStandardMaterial({vertexColors:true,metalness:.39,roughness:.59})
 // Bake repeated primitives into one indexed, vertex-coloured draw per part.
 const cube=new T.BoxGeometry(),bevel=new RoundedBoxGeometry(1,1,1,1,.087)
 const drum=new T.CylinderGeometry(1,1,1,20),nut=new T.CylinderGeometry(1,1,1,6)
 const ring=new T.TorusGeometry(1,.089,5,20)
 const sleeve=new T.LatheGeometry([[1,-.5],[1,.5],[.87,.5],[.87,-.5],[1,-.5]].map(([x,y])=>new T.Vector2(x,y)),28)
 const bank=new T.Matrix4(),local=new T.Matrix4(),normal=new T.Matrix3(),tint=new T.Color()
 const point=vec(),up=vec(0,1),orient=new T.Quaternion(),offset=vec(),size=vec(),angles=new T.Euler()
 const vertices:number[]=[],normals:number[]=[],colors:number[]=[],indices:number[]=[]
 function emit(shape:T.BufferGeometry,color:number){
  local.compose(offset,orient,size).premultiply(bank)
  normal.getNormalMatrix(local);tint.setHex(color)
  const {position:p,normal:q}=shape.attributes,k=vertices.length/3
  for(let i=0;i<p.count;i++){
   point.fromBufferAttribute(p,i).applyMatrix4(local)
   vertices.push(point.x,point.y,point.z)
   point.fromBufferAttribute(q,i).applyNormalMatrix(normal)
   normals.push(point.x,point.y,point.z)
   colors.push(tint.r,tint.g,tint.b)
  }
  if(shape.index)for(const i of shape.index.array)indices.push(k+i)
  else for(let i=0;i<p.count;i++)indices.push(k+i)
 }
 function stamp(g:T.BufferGeometry,color:number,x:number,y:number,z:number,w:number,h:number,l:number,rx=0,ry=0,rz=0){
  offset.set(x,y,z);size.set(w,h,l);orient.setFromEuler(angles.set(rx,ry,rz));emit(g,color)
 }
 function bar(c:number,x:number,y:number,z:number,w:number,h:number,l:number,round=false){
  stamp(round?bevel:cube,c,x,y,z,w,h,l)
 }
 function rod(c:number,a:T.Vector3,b:T.Vector3,r:number,hex=false){
  offset.lerpVectors(a,b,.5);size.set(r,a.distanceTo(b),r)
  orient.setFromUnitVectors(up,point.subVectors(b,a).normalize());emit(hex?nut:drum,c)
 }
 function hose(color:number,r:number,path:T.Vector3[],segments=12){
  const pipe=new T.TubeGeometry(new T.CatmullRomCurve3(path),segments,r,8)
  stamp(pipe,color,0,0,0,1,1,1);pipe.dispose()
 }
 function part(name:string,dx:number,dy:number,dz:number,material=metal){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices.slice())
  const piece=new T.Mesh(g,material)
  g.computeBoundingBox();g.boundingBox!.getCenter(piece.position);g.center()
  piece.name=name;piece.userData.explode=vec(dx,dy,dz);root.add(piece)
  vertices.length=normals.length=colors.length=indices.length=0
 }
 const bore=(i:number)=>(i-(n-1)/2)*pitch
 function pulley(x:number,y:number,z:number,r:number,teeth:number){
  stamp(drum,iron,x,y,z,r,.029,r,PI/2)
  stamp(drum,black,x,y,z-.016,r*.81,.005,r*.81,PI/2)
  stamp(ring,tin,x,y,z-.019,r*.72,r*.72,r*.72)
  stamp(nut,brass,x,y,z-.023,.013,.012,.013,PI/2)
  for(let i=0;i<teeth;i++){
   const a=tau*i/teeth
   stamp(cube,tin,x+r*sin(a),y+r*cos(a),z,.007,.008,.024,0,0,-a)
   if(i%4===0)stamp(nut,steel,x+.52*r*sin(a),y+.52*r*cos(a),z-.019,.0035,.006,.0035,PI/2)
  }
 }
 bar(iron,0,-.237,0,.224,.081,length-.025,true)
 bar(black,0,-.194,0,.245,.012,length,true)
 for(let i=-4;i<=4;i++)bar(tin,i*.021,-.28,0,.007,.011,length-.069)
 for(const s of [-1,1])for(let i=0;i<n;i++)stamp(nut,steel,.114*s,-.202,bore(i),.006,.012,.006)
 part('Sump • cooling fins',0,-.24,0,cast)
 for(const s of [-1,1]){
  bar(iron,s*.111,-.109,0,.024,.153,length,true)
  for(let i=0;i<=n;i++)bar(tin,s*.122,-.111,(i-n/2)*pitch,.018,.137,.014)
  part('Crankcase • '+(s<0?'L':'R'),.242*s,-.156,0,cast)
 }
 rod(tin,vec(0,base,front-.05),vec(0,base,length/2+.033),.022)
 for(let i=0;i<n;i++){
  const z=bore(i),a=i*tau/n
  for(const s of [-1,1])stamp(drum,iron,-sin(a)*.016,base-cos(a)*.016,z+s*Math.min(.033,.4*pitch),.048,.014,.048,PI/2)
  rod(brass,vec(.029*sin(a),base+.029*cos(a),z-.031),vec(.029*sin(a),base+.029*cos(a),z+.031),.016)
 }
 part('Crankshaft • counterweights',0,-.065,0)
 pulley(0,base,length/2+.037,.095,40);part('Flywheel',0,-.034,.23)
 pulley(0,base,front-.027,.069,32);part('Crank pulley',0,0,-.22)
 for(const side of banks){
  const angle=.62*side,sideName=side<0?'L':side?'R':'I',out=side||1
  bank.makeRotationZ(-angle).setPosition(0,base,0)
  const dx=sin(angle),dy=cos(angle)
  for(let i=0;i<n;i++){
   const shift=side*Math.min(.013,pitch*.104),z=bore(i)+shift,a=i*tau/n-angle
   const id=sideName+(i+1),fan=(i-(n-1)/2)*.054
   const crank=vec(.029*sin(a),.029*cos(a),z),top=.156+crank.y
   const wrist=vec(0,top,z)
   rod(steel,crank,wrist,.012,true)
   stamp(ring,iron,crank.x,crank.y,z,.018,.018,.048)
   stamp(drum,tin,0,top,z,.012,radius*1.72,.012,PI/2)
   part('Connecting rod • '+id,.084*dx,-.083,fan)
   stamp(drum,steel,0,top+.011,z,radius,.062,radius)
   for(let j=0;j<3;j++)stamp(drum,j===1?brass:black,0,top+.014+.009*j,z,radius+.0008,.003,radius+.0008)
   stamp(drum,tin,0,top+.042,z,radius*.79,.003,radius*.79)
   part('Piston • '+id,.162*dx,.09,fan)
   stamp(sleeve,iron,0,.175,z,radius*1.19,.137,radius*1.19)
   for(const y of [.113,.229])stamp(sleeve,tin,0,y,z,radius*1.22,.011,radius*1.22)
   part('Cylinder liner • '+id,out*.224,.003,fan,cast)
   for(const s of [-1,1]){
    const x=s*.03
    stamp(drum,tin,x,.284,z,.005,.076,.005)
    stamp(drum,steel,x,.247,z,.019,.005,.019)
    stamp(drum,brass,x,.321,z,.013,.012,.013)
    const turns=Array.from({length:25},(_,j)=>vec(x+.01*cos(j*PI/3),.277+j*.00156,z+.01*sin(j*PI/3)))
    hose(steel,.0025,turns,28)
   }
   part('Valves • tappets • '+id,.256*dx,.213,fan)
  }
  bar(tin,0,.26,0,.154,.034,length+.018,true)
  for(const s of [-1,1]){
   bar(iron,.069*s,.29,0,.017,.041,length)
   for(let j=0;j<3;j++)bar(steel,.08*s,.274+j*.011,0,.009,.005,length-.009)
  }
  part('Cylinder head • '+sideName,.17*dx,.134,0,cast)
  for(const s of [-1,1]){
   const x=.03*s
   rod(iron,vec(x,.35,front),vec(x,.35,length/2+.011),.008)
   for(let i=0;i<n;i++){
    const a=i*tau/n+s*.51
    stamp(drum,tin,x+.007*sin(a),.35+.007*cos(a),bore(i)+side*.013,.019,.02,.019,PI/2)
    stamp(drum,brass,x,.35,bore(i)+.031,.013,.012,.013,PI/2)
   }
   part((s<0?'Inlet camshaft • ':'Exhaust camshaft • ')+sideName,.29*dx+s*.048,.313,-.022)
  }
  pulley(0,.35,front,.054,24)
  part('Timing gear • '+sideName,.22*dx,.201,-.16)
  bar(black,0,.369,0,.162,.014,length+.02,true)
  bar(red,0,.405,0,.158,.068,length+.018,true)
  bar(black,0,.437,0,.077,.009,length-.022,true)
  for(const s of [-1,1]){
   bar(steel,s*.054,.439,0,.005,.004,length-.046)
   bar(mint,s*.031,.442,0,.004,.003,length-.069)
   for(let i=0;i<=n;i++)stamp(nut,steel,s*.066,.436,(i-n/2)*(length-.031)/n,.005,.01,.005)
  }
  for(let i=0;i<n;i++){
   const z=bore(i)
   bar(iron,0,.446,z,.037,.011,.036,true)
   bar(copper,.013,.448,z,.022,.008,.014)
   hose(black,.004,[vec(.021,.45,z),vec(.04,.461,z),vec(.071,.451,z),vec(.083,.384,z)],6)
  }
  stamp(drum,brass,-.026,.452,-length*.37,.017,.017,.017)
  bar(black,-.026,.462,-length*.37,.026,.004,.007)
  part('Cam cover • coils • '+sideName,.39*dx,.407,0,paint)
  const returnZ=length*.44
  for(let i=0;i<n;i++){
   const z=bore(i)
   const neck=vec(.074*out,.264,z),port=vec(.118*out,.264,z)
   rod(iron,neck,port,.023)
   hose(i%2?copper:brass,.016,[port,vec(.16*out,.255,z),vec((.19+.016*cos(i))*out,.181,z*.8),vec(.197*out,.113,z*.46+returnZ*.56)],16)
   rod(steel,vec(.119*out,.264,z),vec(.129*out,.263,z),.018)
  }
  rod(iron,vec(.197*out,.113,-.018),vec(.197*out,.113,returnZ+.051),.031)
  for(const z of [.01,returnZ])stamp(drum,tin,.197*out,.113,z,.034,.013,.034,PI/2)
  part('Exhaust manifold • '+sideName,.335*out,-.114,.061)
  for(let i=0;i<n;i++){
   const z=bore(i)
   hose(tin,.021,[vec(-.071*out,.268,z),vec(-.127*out,.307,z),vec(-.153*out,.362,z),vec(-.157*out,.414,z)],10)
   stamp(drum,black,-.157*out,.394,z,.024,.016,.024)
  }
  part('Intake runners • '+sideName,side?.045*side:-.182,.233,.176)
  rod(brass,vec(.094*out,.328,front),vec(.094*out,.328,length/2+.011),.009)
  for(let i=0;i<n;i++){
   const z=bore(i)
   rod(iron,vec(.094*out,.33,z),vec(.076*out,.289,z),.008)
   stamp(nut,steel,.094*out,.34,z,.009,.006,.009)
  }
  part('Fuel rail • '+sideName,.289*out,.178,-.059)
 }
 bank.identity()
 const x=v&&banks.length===2?0:-.157,y=v&&banks.length===2?.318:.299
 bar(iron,x,y,0,.17,.082,length,true)
 for(let i=-3;i<=3;i++)bar(tin,x+.018*i,y+.042,0,.006,.007,length-.041)
 stamp(drum,black,x,y,front,.034,.065,.034,PI/2)
 stamp(drum,copper,x,y,front-.033,.036,.009,.036,PI/2)
 stamp(drum,iron,x,y,front-.039,.029,.006,.029,PI/2)
 bar(brass,x,y,front-.043,.053,.006,.004)
 part('Air plenum • throttle',x,.413,.264,cast)
 const altX=banks.length===2?.134:.146
 rod(iron,vec(altX,-.064,front-.025),vec(altX,-.064,front+.075),.049)
 for(let i=0;i<15;i++){
  const a=i*tau/15
  stamp(cube,i%3?steel:copper,altX+.05*cos(a),-.064+.05*sin(a),front+.03,.009,.011,.086,0,0,a)
 }
 pulley(altX,-.064,front-.027,.032,16)
 part('Alternator',.244,-.137,-.21)
 const line=front-.028
 for(const s of [-1,1]){
  const a=vec(.065*s,base,line),b=vec(.052*s+.35*sin(.62*s*(banks.length-1)),base+.35*cos(.62*(banks.length-1)),line)
  rod(black,a,b,.006,true)
 }
 if(banks.length===2){
  const y=base+.35*cos(.62)+.052
  rod(black,vec(-.206,y,line),vec(.206,y,line),.006,true)
 }
 rod(black,vec(-.061,base-.024,line),vec(altX,-.098,line),.005,true)
 rod(black,vec(.035,base+.058,line),vec(altX,-.032,line),.005,true)
 part('Timing belt',0,.067,-.303,cast)
 const center=new T.Box3().setFromObject(root).getCenter(vec())
 for(const child of root.children)child.position.sub(center)
 for(const shape of [cube,bevel,drum,nut,ring,sleeve])shape.dispose()
 return root
}
