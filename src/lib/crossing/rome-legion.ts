import * as T from 'three'

// All measurements are in rig metres. The feet face +Z. One mesh for each
// independently articulated surface, including its fillets and fasteners.
type Knot=[x:number,y:number,z:number,r:number,depth?:number]
const {sin,cos,PI}=Math
const TAU=2*PI
const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const child=(g:T.Group,x=0,y=0,z=0)=>{
  const o=new T.Group()
  o.position.set(x,y,z);g.add(o);return o
}
const bone=0xc8aa82,unlit=0x74513c,bronze=0x8c5429,patina=0x37615a,gilt=0xd6a056
const red=0x811319,wine=0x421014,hide=0x341e19,shade=0x211412

// Keep the bind mesh and its UVs for the chase. Each target has identical
// ring topology, including the small joint caps, so the fingers stay attached.
function handPoses(mesh:T.Mesh,poses:Chisel[]){
  const g=mesh.geometry,bind=g.getAttribute('position'),normal=g.getAttribute('normal')
  const positions=poses.map(p=>new T.Float32BufferAttribute(p.points,3))
  const normals=positions.map(p=>{
    g.setAttribute('position',p);g.deleteAttribute('normal');g.computeVertexNormals()
    return g.getAttribute('normal')
  })
  g.setAttribute('position',bind);g.setAttribute('normal',normal)
  g.morphAttributes.position=positions;g.morphAttributes.normal=normals
  mesh.updateMorphTargets()
  return mesh.morphTargetInfluences!
}

// Axial sections for bone and trim. Transport the last radial vector through
// each bend so orbital ribs stay rounded even near the sternum.
class Chisel {
  points:number[]=[]
  colors:number[]=[]
  indices:number[]=[]
  sides:number
  seed=371
  constructor(high:boolean){this.sides=high?8:5}
  point(x:number,y:number,z:number,color:T.Color,light=1){
    this.points.push(x,y,z)
    this.seed=Math.imul(this.seed,1664525)+1013904223>>>0
    const l=light*(.69+.55*this.seed/4294967296)
    this.colors.push(color.r*l,color.g*l,color.b*l)
  }
  quad(a:number,b:number,c:number,d:number){
    this.indices.push(a,b,d,b,c,d)
  }
  sweep(col:number,k:Knot[],n=this.sides){
    const c=new T.Color(col),p=k.map(([x,y,z])=>vec(x,y,z))
    const b=this.points.length/3
    let u=vec(1,0,0)
    for(let i=0;i<k.length;i++){
      const tangent=p[Math.min(i+1,k.length-1)].clone().sub(p[Math.max(0,i-1)]).normalize()
      if(Math.abs(u.dot(tangent))>.97)u.set(0,Math.abs(tangent.z)>.5?1:0,Math.abs(tangent.z)>.5?0:1)
      u.addScaledVector(tangent,-u.dot(tangent)).normalize()
      const v=tangent.clone().cross(u)
      const [x,y,z,r,d=r]=k[i]
      for(let j=0;j<n;j++){
        const a=j*TAU/n,s=cos(a)*r,t=sin(a)*d
        this.point(x+u.x*s+v.x*t,y+u.y*s+v.y*t,z+u.z*s+v.z*t,c,.88+.14*sin(a))
        if(i){
          const h=b+(i-1)*n,j0=h+j,j1=h+(j+1)%n
          this.quad(j0,j1,j1+n,j0+n)
        }
      }
    }
    const last=b+(p.length-1)*n
    for(let j=1;j<n-1;j++)this.indices.push(b,b+j+1,b+j,last,last+j,last+j+1)
  }
  stud(x:number,y:number,z:number,r:number,c=gilt){
    this.sweep(c,[[x,y,z-r,.45*r],[x,y,z,r],[x,y,z+r,.32*r]],5)
  }
  // Wrap a plate around an elliptical waist. Edges flare away from the band.
  plate(x:number,y:number,z:number,w:number,d:number,h:number,c:number,start:number,end:number,slices:number,tilt=0){
    const b=this.points.length/3,ink=new T.Color(c)
    for(let j=0;j<=slices;j++){
      const a=start+(end-start)*j/slices
      for(const s of [-1,1]){
        this.point(x+w*(1-.038*s)*sin(a),y+s*h*.5+tilt*sin(a),z+d*(1-.038*s)*cos(a),ink,s<0?.77:1.04)
      }
      const m=b+2*j
      if(j)this.quad(m-2,m,m+1,m-1)
    }
  }
  finish(root:T.Group,material:T.Material){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.points,3))
    g.setAttribute('color',new T.Float32BufferAttribute(this.colors,3))
    if(material instanceof T.MeshStandardMaterial&&material.map){
      const uv:number[]=[]
      for(let i=0;i<this.points.length;i+=3){
        const x=this.points[i],y=this.points[i+1],z=this.points[i+2]
        uv.push(x+.47*z,y+.28*z)
      }
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    }
    g.setIndex(this.indices);g.computeVertexNormals()
    const m=new T.Mesh(g,material);root.add(m)
    return m
  }
}

function mantle(parent:T.Group,high:boolean,cloth:T.Material){
  const n=high?54:34,m=high?18:10
  const mesh=new Chisel(high)
  const tails:number[]=[],tonal=new T.Color()
  for(let i=0;i<=n;i++){
    const x=2*i/n-1
    tails.push(.76+.08*sin(i*1.72)+.12*sin(i*2.9)+.06*cos(x*2.2))
    for(let j=0;j<=m;j++){
      const u=j/m
      const color= i===1||i===n-1?bronze:j===1?gilt:i%4===0?wine:red
      mesh.point(0,0,0,tonal.set(color),(.94+.26*sin(i*2.72))*(1-.58*u))
      const q=i*(m+1)+j
      if(i&&j&&!(u>.56+.15*sin(i*5)&&i%7===1))mesh.quad(q-m-2,q-1,q,q-m-1)
    }
  }
  const dress=mesh.finish(parent,cloth),g=dress.geometry
  const p=g.getAttribute('position') as T.BufferAttribute
  p.setUsage(T.DynamicDrawUsage)
  g.boundingSphere=new T.Sphere(vec(0,2.4,-1.2),3.7)
  const anchor=vec()
  return (time:number,stride:number,awaken:number,roll:number,run:number,height:number)=>{
    parent.updateMatrix()
    for(let i=0;i<=n;i++){
      const x=2*i/n-1
      anchor.set(x*.89,1.98-.17*x*x,-.29-.08*cos(x*PI)).applyMatrix4(parent.matrix)
      for(let j=0;j<=m;j++){
        const u=j/m,drag=sin(5*time+stride*1.35-6*u+2*x),wave=sin(18*x+1.6*u*drag)
        const h=Math.max(.086,(height+anchor.y)*(1-tails[i]*u)+u*(.09+run*(.31+.12*drag)))
        // Parent is the tilting ribcage. Undo its X rotation for gravity.
        const dz=-u*(.55+1.14*(1-awaken)+run*.63)-.29*sin(PI*u)
                  +.117*wave+u*u*(.13*drag+.07*sin(8*time+x*7-u*9))
        const dy=h-height-anchor.y
        p.setXYZ(i*(m+1)+j,x*(.89+.44*u)+u*.082*drag,
          1.98-.17*x*x+dy*cos(roll)+dz*sin(roll),
          -.29-.08*cos(x*PI)+dz*cos(roll)-dy*sin(roll))
      }
    }
    p.needsUpdate=true
    g.computeVertexNormals()
  }
}

export function legion(base:T.Group,high:boolean,head:T.Group){
  const rig=child(base),hip=child(rig),chest=child(hip),cranium=child(chest,0,2.52,.245)
  cranium.add(head)
  const metal=new T.MeshStandardMaterial({vertexColors:true,metalness:.48,roughness:.43,side:T.DoubleSide})
  const ivory=new T.MeshStandardMaterial({vertexColors:true,roughness:.76,side:T.DoubleSide})
  const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.92,side:T.DoubleSide})
  // The head and exhumed bones share the same pitted, mineral-stained
  // surface. A plain Group is also valid for isolated rig tests.
  const sinews:T.Mesh[]=[]
  const tissue=new T.MeshStandardMaterial({roughness:.43,vertexColors:true,side:T.DoubleSide})
  head.traverse(o=>{
    if(ivory.map||!(o instanceof T.Mesh)||!o.material.map)return
    for(const material of [ivory,metal,tissue]){
      material.map=o.material.map
      material.bumpMap=o.material.map
      material.bumpScale=material===ivory?.011:.005
    }
  })
  const garment=mantle(chest,high,cloth)
  const arch=high?28:18
  const pelvis=new Chisel(high),girdle=new Chisel(high)
  for(const side of [-1,1]){
    pelvis.sweep(bone,[[0,-.077,.21,.062],[side*.31,-.091,.161,.155],[side*.422,.003,-.059,.204],
      [side*.426,.162,-.185,.177],[side*.521,.264,-.214,.112],[side*.49,.31,-.182,.037]])
    pelvis.sweep(unlit,[[0,-.047,.204,.062],[side*.228,-.21,.131,.078],[side*.32,-.109,.054,.127]])
  }
  pelvis.finish(hip,ivory)
  girdle.plate(0,.226,0,.617,.402,.242,hide,0,TAU,arch)
  for(const d of [-1,1])girdle.plate(0,.226+d*.109,0,.635,.413,.023,gilt,0,TAU,arch)
  for(let i=0;i<19;i++){
    const th=TAU*i/19
    girdle.plate(0,.238,0,.629,.423,.172,i%4?bronze:patina,th-.144,th+.144,2)
    girdle.stud(.635*sin(th),.223,.43*cos(th),.034)
  }
  girdle.stud(0,.221,.436,.091,bronze);girdle.stud(0,.221,.502,.04,gilt)
  girdle.finish(hip,metal)

  const ribs=new Chisel(high),plates=new Chisel(high),scarf=new Chisel(high)
  ribs.sweep(unlit,[[0,.06,0,.184],[0,.46,.008,.16],[0,1.05,-.206,.134],
    [0,1.74,-.213,.145],[0,2.14,-.024,.149],[0,2.39,.123,.14]])
  for(let i=0;i<17;i++){
    const y=.32+.12*i,z=-.104+.119*cos(y*3.06)+Math.max(0,y-1.94)*.31
    ribs.sweep(i%3?bone:unlit,[[0,y,z,.158],[0,y+.045,z,.193],[0,y+.094,z,.146]],6)
    if(i>10)ribs.sweep(unlit,[[0,y,z,.066],[0,y+.032,z-.25,.033]],5)
  }
  for(const side of [-1,1]){
    for(let i=0;i<10;i++){
      const y=.77+.118*i,rx=.42+.245*sin(.27*i+.19),depth=.315+.113*sin(.28*i+.1)
      const length=side>0&&i===5?.49:i===0?.73:i===1?.83:.95
      const k:Knot[]=[]
      const steps=high?12:8
      for(let j=0;j<=steps;j++){
        const u=j/steps,a=PI*u*length
        k.push([side*(.053+sin(a)*rx),y-.228*sin(a*.86)-.08*(1-u),.038-depth*cos(a),
          .037+.02*cos(u*3.6),.046-.006*u])
      }
      ribs.sweep(i===1?unlit:bone,k,high?6:5)
    }
    ribs.sweep(bone,[[0,1.89,.364,.072],[side*.436,1.972,.22,.077],[side*.71,1.921,.02,.061],[side*.87,1.96,0,.121]])
    ribs.sweep(unlit,[[side*.621,1.96,0,.18],[side*.519,1.702,-.29,.19],[side*.443,1.288,-.262,.04]])
  }
  ribs.sweep(bone,[[0,.99,.344,.033],[0,1.447,.421,.08],[0,1.74,.407,.132],[0,1.95,.329,.082]])
  ribs.finish(chest,ivory)

  // A corroded half cuirass. Missing bands leave the right ribs exposed.
  for(let i=0;i<9;i++){
    const w=.555+.225*sin(.311*i+.11),h=.427+.078*sin(.29*i+.32)
    const y=.552+.161*i,angle=i===3?-.632: i>5?.205:-.097+.066*sin(i*7)
    plates.plate(0,y,.008,w,h,.166,i%4?bronze:patina,-2.61,angle,arch/2,-.08)
    plates.plate(0,y-.078,.008,w+.023,h+.014,.021,i%4?gilt:bronze,-2.61,angle,arch/2,-.08)
    for(const a of [angle-.09,-.88]){
      plates.stud(w*sin(a),y-.08*sin(a),h*cos(a)+.028,.029)
    }
  }
  for(const s of [-1,1]){
    plates.sweep(hide,[[s*.21,.41,.437,.058],[s*.238,1.147,.547,.062],[s*.295,1.62,.534,.074],[s*.38,1.97,.311,.074],[s*.512,2.047,.02,.068]])
    for(let i=0;i<5;i++){
      const x=s*(.22+i*.021)
      plates.stud(x,.93+.192*i,i===4?.555:.578,.027,gilt)
    }
  }
  // Clasp and embossed bronze rings that read even in silhouette.
  const clasp=vec(-.492,1.837,.446)
  for(const [r,w,c] of [[.205,.031,bronze],[.146,.016,gilt],[.083,.022,patina]]){
    const chain:Knot[]=[]
    for(let i=0;i<=arch;i++)chain.push([clasp.x+sin(i*TAU/arch)*r,clasp.y+cos(i*TAU/arch)*r,clasp.z,w])
    plates.sweep(c,chain,5)
  }
  plates.stud(clasp.x,clasp.y,clasp.z,.065)
  // Twelve small sun rays repeat the number of fragments on the brooch.
  for(let i=0;i<12;i++){
    const a=TAU*i/12,x=sin(a),y=cos(a)
    plates.sweep(i%2?bronze:gilt,[
      [clasp.x+x*.073,clasp.y+y*.073,.449,.018],
      [clasp.x+x*.119,clasp.y+y*.119,.471,.014],
      [clasp.x+x*.162,clasp.y+y*.162,.449,.003]],5)
    plates.stud(clasp.x+.194*x,clasp.y+.194*y,.468,.017)
  }
  // Twin half-laurels hammered into the leather over the ribs. Raised seams
  // are intentionally tarnished at their lower ends.
  for(const s of [-1,1]){
    plates.sweep(bronze,[[.193*s,.868,.514,.019],[.058*s,1.03,.473,.016],[0,1.244,.436,.009]],6)
    for(let i=0;i<5;i++){
      const y=1.069+.111*i, x=(.228+.018*i)*s
      plates.sweep(i%2?bronze:gilt,[[x,y,.575,.012],[x-.075*s,y+.058,.557,.024],
        [x-.126*s,y+.094,.541,.005]],5)
    }
  }
  plates.finish(chest,metal)
  for(let i=0;i<5;i++){
    const f=i*.054
    scarf.sweep(i%2?wine:red,[[-.912,1.788+f,-.328,.084],[-.802,1.958+f*.42,.211,.119],
      [-.536,1.873-f*.42,.33,.079],[-.057,1.954-f*.3,.29,.098],
      [.532,2.076-f*.37,.12,.099],[.873,1.94-f*.54,-.304,.082]])
  }
  scarf.finish(chest,cloth)

  const limbs=[-1,1].map(side=>{
    const shoulder=child(chest,side*.857,1.93,0)
    const elbow=child(shoulder,0,-1.15,0),hand=child(elbow,0,-1.138,0)
    const fingers=child(hand,0,-.224,.026)
    const upper=new Chisel(high),fore=new Chisel(high),gauntlet=new Chisel(high),palm=new Chisel(high)
    upper.sweep(bone,[[0,.121,0,.063],[0,0,0,.175],[side*.036,-.205,0,.112],
      [side*.078,-.499,.02,.074],[side*.071,-.83,0,.084],[0,-1.063,0,.153],[0,-1.177,0,.109]])
    for(const dir of [-1,1]){
      const x=dir*.061
      fore.sweep(bone,[[x,-.01,0,.075],[x*1.35,-.103,-.021,.067],
        [x*1.31,-.651,.019,.042],[x,-1.02,0,.06],[x,-1.106,0,.076]])
      fore.stud(x,-.018,.014,.119,unlit)
    }
    fore.sweep(unlit,[[0,-1.052,0,.079],[0,-1.109,0,.106,.08],[0,-1.181,.005,.081]])
    // Dark remnants follow the twist of the humerus, wrapping the bony
    // eminences before narrowing into strands between radius and ulna.
    const upperCord=new Chisel(high),lowerCord=new Chisel(high)
    const tones=[0x3c1411,0x621212,0x2d0b09,0x733125,0x2d1811]
    for(let i=0;i<(high?13:8);i++){
      const path:Knot[]=[],ends:Knot[]=[]
      const a=i*2.39
      for(let n=0;n<=9;n++){
        const f=n/9,b=a+f*1.35+.161*sin(i+n*.91)
        const r=.082+.093*Math.pow(Math.abs(2*f-1),2.3)+.024*sin(i*1.71+f*5)
        path.push([side*(.063*sin(f*PI)+.019*f+r*sin(b)),-f*1.141,
          .024*sin(f*PI)+r*cos(b),(.018+.011*cos(2*i+f*3))*(1-.56*sin(PI*f))])
        const v=sin(a)*.12-f*.03
        ends.push([v+.023*cos(f*6.28+a),-.863*f,-.011+cos(a)*(.091-.019*f),
          .004+.021*(1-f)])
      }
      upperCord.sweep(tones[i%5],path,high?6:4)
      lowerCord.sweep(tones[(i+2)%5],ends,4)
    }
    if(side>0){
      for(let i=0;i<8;i++){
        const a=i*.83
        const x=cos(a)*.115,y=sin(a)*.125
        upperCord.sweep(tones[(i+1)%5],[[x,y,.089,.056],[.075*x,y-.076,.161,.049],
          [x*.83,y-.211,.138,.024],[x*.74,y-.367,.122,.009]],6)
      }
    }
    sinews.push(upperCord.finish(shoulder,tissue),lowerCord.finish(elbow,tissue))
    upper.finish(shoulder,ivory)
    fore.finish(elbow,ivory)
    for(let i=0;i<4;i++){
      gauntlet.plate(0,-.756-.089*i,0,.178,.134,.072,i%2?hide:bronze,0,TAU,12,.019)
      gauntlet.stud(0,-.756-.089*i,.146,.03)
    }
    gauntlet.finish(elbow,metal)
    if(side<0){
      const shield=new Chisel(high)
      for(let j=0;j<5;j++){
        const w=.306-.029*j,y=.162-.146*j
        shield.plate(0,y,0,w,w*1.14,.176,j===2?patina:bronze,-2.62,2.4,arch,.052)
        shield.plate(0,y-.078,0,w+.011,w*1.14+.012,.023,gilt,-2.62,2.4,arch,.052)
        shield.stud(-w*.54,y-.031,.937*w,.03)
      }
      shield.sweep(bronze,[[0,.108,0,.284],[0,.214,-.017,.252],[0,.294,0,.134],[0,.318,0,.054]],12)
      shield.finish(shoulder,metal)
    }
    // The thumb crosses the folded index. The longest ray is the second
    // of the four fingers, counting from the thumb side of this hand.
    palm.sweep(bone,[[0,-.018,0,.105,.093],[0,-.124,0,.137,.071],[0,-.23,.024,.141,.064]])
    const tucked=new Chisel(high)
    if(side>0){
      tucked.points=palm.points.slice()
      tucked.sweep(bone,[[-.071,-.074,.039,.056],[-.151,-.135,.082,.043],
        [-.168,-.206,.131,.038],[-.091,-.258,.17,.029],[-.012,-.249,.191,.012]])
    }
    palm.sweep(bone,[[-side*.071,-.074,.039,.056],[-side*.195,-.148,.091,.043],
      [-side*.258,-.224,.161,.038],[-side*.239,-.318,.239,.029],[-side*.181,-.341,.278,.012]])
    const heel=palm.finish(hand,ivory)
    const knuckles=new Chisel(high),closed=new Chisel(high),raised=new Chisel(high)
    for(let j=0;j<4;j++){
      const n=(j-1.5)/1.5,x=side*.119*n,length=1-.177*n*n-.157*n
      knuckles.sweep(bone,[[x,0,0,.044],[x*1.13,-.101*length,.027,.029],[x*1.34,-.173*length,.047,.042],
        [x*1.46,-.251*length,.109,.029],[x*1.57,-.289*length,.176,.034],
        [x*1.46,-.317*length,.272,.024],[x*1.33,-.286*length,.353,.011]])
      knuckles.stud(x,-.016,0,.05,unlit)
      if(side>0){
        const curl:Knot[]=[[x,0,0,.044],[x*1.04,-.071*length,.084,.029],
          [x*1.06,-.096*length,.151,.042],[x*1.03,-.038*length,.214,.029],
          [x,.041*length,.232,.034],[x*.98,.113*length,.182,.024],[x*.96,.137*length,.103,.011]]
        closed.sweep(bone,curl)
        raised.sweep(bone,j===1?[[x,0,0,.044],[x,-.101,.006,.029],[x,-.174,.009,.042],
          [x,-.277,.011,.029],[x,-.354,.004,.034],[x,-.45,.009,.024],[x,-.529,.039,.011]]:curl)
        for(const target of [closed,raised])target.stud(x,-.016,0,.05,unlit)
      }
    }
    const digits=knuckles.finish(fingers,ivory)
    const grip=side>0?{thumb:handPoses(heel,[tucked]),digits:handPoses(digits,[closed,raised])}:undefined
    const thigh=child(hip,side*.339,0,0),knee=child(thigh,0,-1.216,0),ankle=child(knee,0,-1.25,0)
    const femur=new Chisel(high),limb=new Chisel(high),boot=new Chisel(high)
    femur.sweep(bone,[[0,0,0,.201],[side*.037,-.22,.011,.132],[side*.041,-.596,.034,.079],[0,-.873,0,.096],
      [0,-1.086,0,.16],[0,-1.211,0,.151]])
    for(const d of [-1,1]){
      const x=d*.08
      femur.stud(x,-1.153,0,.107,bone)
      limb.sweep(bone,[[x,-.031,0,.116],[x*.944,-.145,.01,.088],[x*.768,-.57,.026,.057],
        [x*.671,-1.084,0,.055],[x,-1.235,0,.069]])
    }
    limb.stud(0,-.044,.115,.118,bone)
    limb.finish(knee,ivory)
    // Separate skirt strips ride each thigh as the leg lifts.
    for(let i=0;i<6;i++){
      const a=side*(-.54+.528*i),h=.651+.09*sin(i*1.55)
      const x=.257*sin(a),z=.355*cos(a)
      femur.plate(0,-h/2+.088,0,.254,.346,h,i%2?hide:0x55231a,a-.231,a+.231,3)
      femur.stud(x,.025,z,.029)
      femur.stud(x,-h+.141,z,.024,bronze)
    }
    femur.finish(thigh,ivory)
    const greave=new Chisel(high)
    greave.plate(0,-.602,.005,.186,.198,.892,side<0?patina:bronze,-1.63,1.63,12)
    for(const y of [-.175,-.329,-.966,-1.073]){
      greave.plate(0,y,.003,.195,.211,.056,y===-.329?hide:gilt,0,TAU,15)
    }
    greave.sweep(gilt,[[0,-.139,.201,.026],[0,-.54,.214,.041],[0,-1.102,.213,.019]],5)
    for(let i=0;i<5;i++){
      for(const sign of [-1,1]){
        const y=-.4-i*.124,x=sign*.12
        greave.sweep(i===4?patina:bronze,[[0,y-.041,.213,.015],[x*.69,y,.189,.023],[x,y+.106,.16,.006]],5)
      }
    }
    greave.finish(knee,metal)
    // Flat sandals in contact, with a second layer over the metatarsals.
    boot.sweep(hide,[[0,-.087,-.219,.131,.071],[0,-.097,-.086,.164,.083],
      [0,-.098,.199,.151,.082],[0,-.099,.409,.205,.081],[0,-.086,.554,.136,.07]],8)
    for(let toe=0;toe<5;toe++){
      const x=side*(toe-2)*.067
      boot.sweep(bone,[[x*.51,.007,-.021,.052],[x*.72,-.012,.192,.041],[x,-.029,.367,.043],
        [x,-.024,.481-toe*.021,.035]],5)
    }
    for(const k of [.139,.324])boot.sweep(bronze,[[-.15,-.065,k,.026],[0,.086,k,.034],[.15,-.065,k,.026]],6)
    boot.finish(ankle,ivory)
    return {side,shoulder,elbow,hand,fingers,thigh,knee,ankle,grip}
  })

  const ease=(n:number,lo:number,hi:number)=>T.MathUtils.smoothstep(n,lo,hi)
  const arm=limbs[1],grip=arm.grip!
  function animate(time:number,stride:number,awaken:number,attack:number,mild:boolean,reduced:boolean){
    grip.thumb[0]=grip.digits[0]=grip.digits[1]=0
    // Touchdowns at every 2.8 rig metres. The support foot slides back
    // locally by exactly the distance travelled before the swing phase.
    const lift=ease(awaken,0,.79),unfold=ease(awaken,.18,.99)
    const run=ease(stride,0,.55)
    const motion=reduced?0:mild?.48:1
    for(const part of sinews)part.visible=!mild
    const lunge=attack*(reduced?.38:1)*unfold
    const beat=TAU*stride/5.6,twist=sin(beat-.52)*run
    const height=1.171+lift*1.169-.052*run*cos(beat*2-.8)*motion-.126*lunge*lift
    hip.position.y=height
    const lean=1.017-.938*unfold+.047*run+.227*lunge+.018*motion*sin(time*3.1)
    chest.rotation.set(lean,-.114*twist*motion,.039*motion*sin(beat)*run,'YXZ')
    cranium.rotation.set(.34+.054*motion*sin(time*1.72)-lean*.45+.29*(1-unfold),
      motion*(.126*twist+.088*sin(time*1.31)),motion*(.049*sin(time*2.7)+.094*Math.pow(cos(time*1.07),9)))
    for(const {side,shoulder,elbow,hand,fingers,thigh,knee,ankle} of limbs){
      const step=(stride/5.6+(side<0?.5:0))%1
      const u=Math.max(0,(step-.403)/.597)
      const swing=run*sin(PI*u)
      const footZ=step<=.403?1.128-step*5.6:-1.128*cos(PI*u)-.437*sin(TAU*u)
      const z=run*footZ+(1-run)*side*(1.128+(side<0?1.006:.462)*(1-lift))
      const roll=swing*(.269+.443*cos(PI*u))
      const y=height-.181-.497*swing*swing-.292*swing-(side<0?.094*(1-lift):0)
      const a=1.216,b=1.25
      const d=Math.min(Math.hypot(y,z),a+b)
      const bend=Math.acos((d*d-a*a-b*b)/(2*a*b))
      const fromHip=Math.atan2(-z,y)-Math.atan2(b*sin(bend),a+b*cos(bend))
      thigh.rotation.x=fromHip;knee.rotation.x=bend
      ankle.rotation.x=roll-fromHip-bend

      // Counter-swing is driven by the opposite side of the pelvis. Uncoil
      // the leading hand first when the ribs come within reach.
      const sway=side*cos(beat+.42)*run
      const reach=lunge*(side>0?1:.49)
      const rise=ease(awaken,side<0?.31:.13,side<0?.95:.82)
      const armX=.61-.431*rise+.627*sway*rise-.12*run
      shoulder.rotation.set(T.MathUtils.lerp(armX,-1.23,reach)-lean,0,side*(.139+.067*twist),'ZXY')
      elbow.rotation.x=T.MathUtils.lerp(-1.731+.974*rise-.44*run,-.221,reach)
      hand.rotation.set(.761-.69*rise-.37*reach+.106*motion*sin(time*4+side),-.28*side,.211*side)
      fingers.rotation.x=-.044-.326*(1-reach)*rise-.159*motion*sin(time*3.81+side)
    }
    garment(time*motion,stride*motion,unfold,lean,run,height)
  }
  const handPoint=vec(),tip=vec()
  function taunt(t:number,cry:number,mild:boolean,reduced:boolean){
    const {shoulder,elbow,hand,fingers}=arm
    const at=reduced?1.33:t,motion=reduced?0:mild?.42:1
    animate(at,0,1,0,mild,reduced)
    const fist=ease(at,.07,.49),lift=ease(at,.16,.96),hook=ease(at,.13,.79)
    const extend=ease(at,.72,1.14),arc=sin(PI*lift),snap=sin(PI*extend)
    grip.thumb[0]=fist;grip.digits[0]=fist-extend;grip.digits[1]=extend
    const mix=T.MathUtils.lerp
    shoulder.rotation.set(mix(shoulder.rotation.x,-1.067,lift)-.095*snap,
      -.064*lift,.14+.32*arc-.08*lift,'ZXY')
    elbow.rotation.x=mix(elbow.rotation.x,-1.993,hook)+.045*snap
    hand.rotation.set(mix(hand.rotation.x,-.14,hook),mix(hand.rotation.y,-.097,lift),mix(hand.rotation.z,.048,lift))
    fingers.rotation.x=mix(fingers.rotation.x,-.013,hook)
    // Face the departing rider. Pull the skull back on the intake of breath.
    cranium.rotation.set(.395-.154*arc+.054*cry+.021*motion*sin(19*at)*cry,
      .064*lift,-.057*lift+.014*motion*sin(14*at)*cry)
    fingers.getWorldPosition(handPoint)
    const length=1-.177/9+.157/3
    tip.set(-.119/3*mix(1.33,.96,fist),mix(-.286*length,.137*length,fist),mix(.353,.103,fist))
    if(extend>0)tip.set(-.119/3*mix(.96,1,extend),mix(.137*length,-.529,extend),mix(.103,.039,extend))
    fingers.localToWorld(tip)
    return {hand:handPoint,tip}
  }
  animate(0,0,0,0,false,false)
  return {rig,animate,taunt}
}
