// The drowned grove. Distances in metres, Y up. Everything here is generated locally.
import * as T from 'three'

export const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const TAU=Math.PI*2
export function seed(a:number){
  return ()=>((a=Math.imul(1664525,a)+1013904223>>>0)/4294967296)
}
export function paint(size:number,draw:(p:CanvasRenderingContext2D)=>void){
  const c=document.createElement('canvas')
  c.width=c.height=size
  draw(c.getContext('2d')!)
  const tex=new T.CanvasTexture(c)
  tex.colorSpace=T.SRGBColorSpace
  tex.anisotropy=4
  return tex
}
export function ceramic(color:number,metalness=.1,roughness=.66){
  return new T.MeshStandardMaterial({color,metalness,roughness})
}
export function mesh<P extends T.BufferGeometry,M extends T.Material>(p:T.Object3D,g:P,m:M,x=0,y=0,z=0){
  const a=new T.Mesh(g,m)
  a.position.set(x,y,z)
  p.add(a)
  return a
}
export function group(p:T.Object3D,x=0,y=0,z=0){
  const a=new T.Group()
  a.position.set(x,y,z)
  p.add(a)
  return a
}
export function glowMap(){
  return paint(128,p=>{
    const g=p.createRadialGradient(64,64,0,64,64,64)
    g.addColorStop(0,'#ffffff')
    g.addColorStop(.08,'#ffffffac')
    g.addColorStop(.32,'#ffffff48')
    g.addColorStop(1,'#ffffff00')
    p.fillStyle=g
    p.fillRect(0,0,128,128)
  })
}
export function halo(p:T.Object3D,map:T.Texture,c:number,x:number,y:number,z:number,r:number,a:number){
  const m=new T.SpriteMaterial({map,color:c,depthWrite:false,transparent:true,opacity:a,blending:T.AdditiveBlending})
  const s=new T.Sprite(m)
  s.position.set(x,y,z)
  s.scale.setScalar(r)
  p.add(s)
  return s
}

// Geometry batching keeps loose bark, railings and all the timber in a handful of draws.
class Batch {
  transforms:T.Matrix4[]=[]
  colors:T.Color[]=[]
  constructor(publicGeometry:T.BufferGeometry,publicMaterial:T.Material){
    this.geometry=publicGeometry
    this.material=publicMaterial
  }
  geometry:T.BufferGeometry
  material:T.Material
  put(x:number,y:number,z:number,a:number,b:number,c:number,tint:number,rx=0,ry=0,rz=0){
    const q=new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ'))
    this.transforms.push(new T.Matrix4().compose(vec(x,y,z),q,vec(a,b,c)))
    this.colors.push(new T.Color(tint))
  }
  line(a:T.Vector3,b:T.Vector3,r:number,tint:number){
    const v=b.clone().sub(a)
    const len=v.length()
    const q=new T.Quaternion().setFromUnitVectors(vec(0,1,0),v.normalize())
    this.transforms.push(new T.Matrix4().compose(a.clone().lerp(b,.5),q,vec(r,len,r)))
    this.colors.push(new T.Color(tint))
  }
  add(p:T.Object3D){
    const inst=new T.InstancedMesh(this.geometry,this.material,this.transforms.length)
    this.transforms.forEach((v,i)=>{inst.setMatrixAt(i,v);inst.setColorAt(i,this.colors[i])})
    inst.computeBoundingSphere()
    p.add(inst)
    this.transforms.length=0
    this.colors.length=0
    return inst
  }
}

export const places=[
  [0,38],
  [-25,31],
  [30,18],
  [-34,-4],
  [3,0],
  [-20,-34],
  [20,-35],
  [0,-145]
] as const
export const car=[-3,-51] as const
const routes=[
  [0,51,0,38],[0,38,-25,31],[0,38,30,27],[-25,31,-34,3],[-34,3,-34,-4],
  [-34,3,3,0],[3,0,21,27],[21,27,30,27],[30,27,30,18],[3,0,20,-28],[20,-28,20,-35],
  [-34,3,-20,-34],[-20,-34,-3,-48.52],[20,-28,10,-27],[10,-27,-3,-48.52],[-20,-34,0,0],[0,38,3,0]
]
function distanceToTrail(x:number,z:number){
  let d=1e5
  for(const [a,b,c,h] of routes){
    const q=c-a,r=h-b,t=T.MathUtils.clamp(((x-a)*q+(z-b)*r)/(q*q+r*r),0,1)
    d=Math.min(d,(x-a-q*t)**2+(z-b-r*t)**2)
  }
  return Math.sqrt(d)
}
function terrain(x:number,z:number){
  let flatten=1
  for(const [a,b] of places)flatten=Math.min(flatten,T.MathUtils.smoothstep(Math.hypot(x-a,z-b),8,13))
  flatten=Math.min(flatten,T.MathUtils.smoothstep(Math.hypot(x-car[0],z-car[1]),4,10))
  return (.26*Math.sin(x*.32+z*.17)+.18*Math.cos(z*.44)+.31*Math.sin(.11*x-.22*z))*flatten
}

// Loose grid of buckets shared by sight checks, player collisions and monster pathfinding.
export class Terrain {
  buckets=new Map<number,number[][]>()
  key(x:number,z:number){return Math.floor(x/4)+128*Math.floor(z/4)}
  rect(x:number,z:number,w:number,d:number,r=0){
    const box=[x,z,w*.5+.29,d*.5+.29,r?r+.29:0]
    for(let i=this.key(x-box[2],0);i<=this.key(x+box[2],0);i++)
      for(let j=this.key(0,z-box[3]);j<=this.key(0,z+box[3]);j+=128){
        if(!this.buckets.has(i+j))this.buckets.set(i+j,[])
        this.buckets.get(i+j)!.push(box)
      }
  }
  open=(x:number,z:number)=>{
    if(Math.abs(x)>53||z>56||z< -57)return false
    const list=this.buckets.get(this.key(x,z))
    if(list)for(const [a,b,h,k,r] of list){
      if(r? (x-a)**2+(z-b)**2<r*r : Math.abs(x-a)<h&&Math.abs(z-b)<k)return false
    }
    return true
  }
  clear(x:number,z:number,X:number,Z:number){
    const n=Math.ceil(Math.hypot(X-x,Z-z)/.35)
    for(let i=1;i<=n;i++)if(!this.open(x+(X-x)*i/n,z+(Z-z)*i/n))return false
    return true
  }
  floor=terrain
}

function grain(bark=false){
  const rand=seed(bark?791:200)
  const map=paint(512,p=>{
    p.fillStyle='#b8b8b8'
    p.fillRect(0,0,512,512)
    for(let i=0;i<38000;i++){
      const c=rand()>.51?'#ffffff':'#1c1c1c'
      p.fillStyle=c
      p.globalAlpha=.03+rand()*.45
      const x=rand()*512,y=rand()*512
      const a=.5+rand()*(bark?4:8),b=.7+rand()*(bark?45:5)
      for(const u of [0,-512])for(const v of [0,-512])p.fillRect(x+u,y+v,a,b)
    }
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  return map
}

// Litter and wet needles, tileable at 3.8 m. The darker hollows are also the smoother parts.
function litter(high:boolean){
  const n=high?1024:512,rand=seed(885934)
  const map=paint(n,p=>{
    p.fillStyle='#b6ae9c'
    p.fillRect(0,0,n,n)
    for(let i=0;i<5800;i++){
      const x=rand()*n,y=rand()*n,r=n*(.006+rand()**3*.049)
      const g=p.createRadialGradient(x,y,0,x,y,r)
      g.addColorStop(0,rand()<.54?'#39363391':'#dfdcc48a')
      g.addColorStop(1,'#968c6c00')
      p.fillStyle=g;p.fillRect(x-r,y-r,r*2,r*2)
    }
    for(let i=0;i<35000;i++){
      const x=rand()*n,y=rand()*n,q=rand()*TAU
      const a=rand()**3*n*.031+1
      p.lineWidth=rand()*1.8+.6
      p.strokeStyle=['#34291c97','#493c2b64','#f7e5b7a3','#99835b6b'][i%4]
      p.beginPath()
      p.moveTo(x,y)
      p.lineTo(x+a*Math.cos(q),y+a*Math.sin(q))
      p.stroke()
    }
    for(let i=0;i<420;i++){
      const x=rand()*n,y=rand()*n
      p.save();p.translate(x,y);p.rotate(rand()*TAU)
      p.globalAlpha=.76
      const l=n*(.006+rand()*.019),b=l*.26
      for(const shade of [true,false]){
        p.fillStyle=shade?'#1f1d17':i%3===0?'#ac8960':'#e0c895'
        p.beginPath()
        p.moveTo(0,-l)
        p.lineTo(-b,-l*.28)
        p.lineTo(-b*.74,l*.41)
        p.lineTo(0,l*.72)
        p.lineTo(b,l*.35)
        p.lineTo(b*.74,-l*.31)
        p.closePath();p.fill();p.translate(-.9,-1.7)
      }
      p.restore()
    }
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  return map
}
function tuft(high:boolean){
  // Root-darkened bent reeds, each a tapered strip. No billboard rotation in the foreground.
  const rand=seed(4392)
  const geo=new T.BufferGeometry(),pts:number[]=[],tint:number[]=[],ids:number[]=[]
  for(let j=0;j<(high?13:7);j++){
    const u=rand()*TAU,x=Math.cos(u),z=Math.sin(u),b=rand()*.047+.018
    const h=.43+.79*rand(),base=.47*rand(),bend=rand()*.58
    const vertex=(d:number,y:number,width:number,v:number)=>{
      pts.push(x*d-z*width,y,z*d+x*width);tint.push(v,v,v)
    }
    const a=pts.length/3
    for(const i of [-1,1])vertex(base,-.11,b*i,.12)
    for(const i of [-1,1])vertex(base+.21*bend,h*.53,b*i*.66,.57)
    vertex(base+bend,h,0,1.08)
    ids.push(a,a+1,a+2,a+1,a+3,a+2,a+2,a+3,a+4)
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(tint,3))
  geo.setIndex(ids);geo.computeVertexNormals()
  return geo
}

function frond(){
  // Crossed translucent pine sprays with recursively drawn twigs and individual needles.
  const rand=seed(456)
  return paint(512,p=>{
    function twig(x:number,y:number,angle:number,len:number,depth:number){
      const vx=Math.cos(angle),vy=Math.sin(angle)
      p.beginPath()
      p.strokeStyle=depth>0?'#697361':rand()>.5?'#b8cdbb':'#8fa693'
      p.lineWidth=depth===0?2.5:depth===1?4:7
      p.moveTo(x,y)
      p.quadraticCurveTo(x+len*.5*vx,y+len*.5*vy+len*.06,x+len*vx,y+len*vy)
      p.stroke()
      if(depth<1)return
      for(let i=0;i<32;i++){
        const s=.07+.9*i/32
        twig(x+s*len*vx,y+s*len*vy+len*.12*s*(1-s),angle+(i%2?1:-1)*(.35+rand()*.99),len*(.09+.18*(1-s)+rand()*.11),depth-1)
      }
    }
    twig(252,506,-1.55,470,2)
  })
}

export function woodland(root:T.Group,high:boolean,glow:T.Texture,road=false){
  const field=new Terrain(),rand=seed(road?421:9351)
  const ash=new T.MeshStandardMaterial({color:0xffffff,map:grain(),roughness:.8})
  const bark=grain(true)
  bark.repeat.set(1,5)
  const trees=new Batch(new T.CylinderGeometry(.17,1,1,high?9:6,3),new T.MeshStandardMaterial({map:bark,bumpMap:bark,bumpScale:.21}))
  const wood=new Batch(new T.CylinderGeometry(.46,1,1,5),ash)
  const stones=new Batch(new T.DodecahedronGeometry(1,0),ash)
  const boxes=new Batch(new T.BoxGeometry(),ash)
  const pipes=new Batch(new T.CylinderGeometry(1,1,1,18),ash)
  const markers=new Batch(new T.BoxGeometry(),new T.MeshBasicMaterial())
  const leaves=new Batch(new T.PlaneGeometry(),new T.MeshLambertMaterial({side:T.DoubleSide,map:frond(),alphaTest:.31}))
  const grasses=new Batch(tuft(high),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  const width=road?70:156,depth=road?400:156
  const side=road?80:150
  const ground=new T.PlaneGeometry(width,depth,side,road?360:150).rotateX(-Math.PI/2)
  const pt=ground.getAttribute('position'),colors=new Float32Array(pt.count*3)
  for(let i=0;i<pt.count;i++){
    const x=pt.getX(i),z=pt.getZ(i),d=road?Math.abs(x)-4:distanceToTrail(x,z)
    const a=road? Math.max(0,d)*.15*(1+Math.sin(z*.32)) : terrain(x,z)
    pt.setY(i,a-.02)
    const c=new T.Color(0x7d6859).lerp(new T.Color(0x3e4840),T.MathUtils.smoothstep(d,.45,2))
    c.multiplyScalar(.62+rand()*.54+Math.sin(x*.31)*Math.sin(z*.5)*.23)
    c.toArray(colors,3*i)
  }
  ground.computeVertexNormals()
  ground.setAttribute('color',new T.BufferAttribute(colors,3))
  const grit=road?grain():litter(high)
  grit.repeat.set(width/3.8,depth/3.8)
  // The litter atlas is dark albedo. Reading it as linear roughness gave the
  // forest floor a near-mirror BRDF and clipped the moonlight to white.
  const earth=new T.MeshStandardMaterial({vertexColors:true,map:grit,bumpMap:grit,bumpScale:.082,roughness:road?.62:.87})
  mesh(root,ground,earth).receiveShadow=true
  const shade=new Batch(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:glow,transparent:true,depthWrite:false,opacity:.98}))
  const pineColors=[0x697b67,0x776b5d,0x615e51,0x747167]
  for(let i=0;i<(road?(high?840:470):(high?1280:680));i++){
    const x=width*(rand()-.5),z=depth*(rand()-.5)
    const d=road?Math.abs(x)-4:distanceToTrail(x,z)
    if(d<1.6||(!road&&(places.some(([a,b])=>Math.hypot(x-a,z-b)<8.7)||Math.hypot(x-car[0],z-car[1])<5)))continue
    const y=road?d*.15*(1+Math.sin(z*.32)):terrain(x,z)
    const r=.16+rand()**2*.46,h=8+rand()*19,lean=(rand()-.5)*.064
    const t=pineColors[Math.floor(rand()*pineColors.length)]
    trees.put(x,y+h*.5-.27,z,r,h+.8,r,t,0,0,lean)
    if(!road)field.rect(x,z,r*2,r*2,r)
    if(Math.abs(x)<53&&Math.abs(z)<56)shade.put(x,y+.045,z,r*6,.01+r*6,1,0x000000,-Math.PI/2)
    const close=road?d<11:Math.abs(x)<56&&Math.abs(z)<60
    const branches=close?(high?9:5):2
    for(let j=0;j<branches;j++){
      const u=rand()*TAU,dx=Math.sin(u),dz=Math.cos(u),sz=.45+rand()*1.66
      const yy=y+h*(.17+.77*rand())
      const a=vec(x-lean*(yy-y-h*.5),yy,z),b=vec(a.x+dx*sz,yy+(rand()-.32)*1.5,a.z+dz*sz)
      wood.line(a,b,r*(.095+rand()*.11),t)
      if(j%2===0&&close){
        const c=b.clone().add(vec(dx*.46,.2+rand(),dz*.46))
        wood.line(b,c,.04,t)
        wood.line(b,c.clone().add(vec(-dz*.61,-.3,dx*.61)),.035,t)
      }
      if(yy-y>4&&j%2===0)leaves.put(b.x,b.y+.3,b.z,sz*2,sz*2.9,1,0x567565,.33,u,.32+rand())
      if(j<3&&close){
        wood.line(vec(x,y+r,z),vec(x+dx*r*3,y-.1,z+dz*r*3),r*.42,t)
      }
    }
    leaves.put(x-lean*h*.25,y+h*.73,z,h*.39,h*.68,1,0x758770,0,rand()*TAU)
    leaves.put(x-lean*h*.25,y+h*.73,z,h*.33,h*.59,1,0x788c74,0,rand()*TAU)
  }
  for(let i=0;i<(high?8100:3400);i++){
    const x=(rand()-.5)*(road?23:110),z=(rand()-.5)*(road?340:114)
    const d=road?Math.abs(x)-4:distanceToTrail(x,z)
    if(d<1||(!road&&[2,3,6].some(j=>Math.hypot(x-places[j][0],z-places[j][1])<8)))continue
    const y=road?d*.15*(1+Math.sin(z*.32)) : terrain(x,z)
    const r=.12+rand()*.43
    if(i%4===0)stones.put(x,y-.05,z,r,.42*r,r*.69,0x656960,.2,rand()*TAU,.25)
    else {
      grasses.put(x,y-.025,z,r*1.35,r*1.23,r,0x879763,0,rand()*TAU)
      if(i%2)grasses.put(x,y-.025,z,r*1.5,r*1.01,r*1.2,0x687541,0,rand()*TAU)
    }
  }
  if(!road){
    const sprig=seed(9214)
    for(const [x,z,X,Z] of routes){
      const theta=Math.atan2(Z-z,X-x),dx=Math.sin(theta),dz=-Math.cos(theta)
      const steps=Math.ceil(Math.hypot(X-x,Z-z)*(high?5:2))
      for(let j=0;j<steps;j++){
        const s=j/steps,lateral=(j%2?1:-1)*(.99+sprig()*2.2)
        const a=x+s*(X-x)+lateral*dx,b=z+s*(Z-z)+lateral*dz
        const d=distanceToTrail(a,b),r=.21+sprig()*.54
        if(d>1&&!([2,3,6].some(i=>Math.hypot(a-places[i][0],b-places[i][1])<8))){
          const y=terrain(a,b)
          grasses.put(a,y-.03,b,r,r*.79,r,j%2?0x958756:0x71855d,0,sprig()*TAU)
          if(j%4===0)shade.put(a,y+.029,b,1.35,1.42,1,0x000000,-Math.PI/2)
        }
        const offset=(sprig()-.5)*2.8
        const u=x+s*(X-x)+offset*dx,v=z+s*(Z-z)+offset*dz
        if(j%4===0)stones.put(u,terrain(u,v),v,.066,.028,.096,0x736359,.06,sprig()*TAU,.04)
      }
    }
    // A fallen crossarm and wire snagged on a live high line.
    for(const sign of [-1,1]){
      const sag=(a:number)=>{
        const x=-1.6+sign*1.79
        return vec(x+(-20+sign*5.2-x)*a,8.35+14*a-6.1*Math.sin(Math.PI*a),38-74*a)
      }
      for(let j=0;j<48;j++)wood.line(sag(j/48),sag((j+1)/48),.035,0x211c1c)
      for(let j=0;j<5;j++)pipes.put(-1.6+sign*1.79,8.19+j*.073,38,.092,.043,.092,0x8da2a9)
    }
    for(let j=0;j<12;j++){
      const a=j*.17
      wood.line(vec(.17+Math.sin(a),8.35-a*2.7,38+a),vec(.17+Math.sin(a+.17),8.35-(a+.17)*2.7,38+a+.17),.025,0x1d1b1b)
    }
  }
  function wall(x:number,y:number,z:number,w:number,h:number,d:number,t:number){
    boxes.put(x,y,z,w,h,d,t)
    if(y-h*.5<1.85)field.rect(x,z,w,d)
  }
  function beacon(x:number,y:number,z:number,c=0xff9947){
    markers.put(x,y,z,.32,.13,.19,c)
    halo(root,glow,c,x,y,z,2.4,.62)
  }
  if(road){
    boxes.put(0,0,0,9,.09,392,0x4c4a4b)
    for(let j=-38;j<=38;j++){
      const z=5*j
      boxes.put(0,.05,z,.11,.015,2.2,0xdfd1ac)
      for(const i of [-1,1]){
        boxes.put(i*4.22,.05,z,.12,.02,5,0xdedbc8)
        boxes.put(i*4.7,.45,z,.17,1,.15,0x8e958e)
        boxes.put(i*4.7,.67,z,.11,.29,5.1,0x999b98)
        markers.put(i*4.7,.94,z,.12,.07,.07,i===-1?0xeee3bd:0xc4532c)
      }
      if(j%4===0){
        pipes.put(-5.4,4,z,.15,8.5,.15,0x8b7f67)
        boxes.put(-4,7.88,z,3.2,.22,.21,0x72695e)
        beacon(-2.51,7.78,z)
        if(j<38)wood.line(vec(-5.4,8,z),vec(-5.4,8,z+20),.028,0x1b1916)
      }
    }
  }else{
    // Barn with a collapsed ridge, ribbed iron roof and a clear threshing aisle.
    const red=0x9c553e,grey=0x999a8b,rust=0xaa6647
    for(const i of [-1,1]){
      wall(30+i*5,2.6,18,.28,5.35,12,red)
      wall(30+i*3.48,2.57,24,3.2,5.34,.27,red)
      boxes.put(30+i*2.53,6.32,18,6.1,.19,13.3,0x636b68,0,0,-.418*i)
      for(let j=0;j<20;j++){
        boxes.put(30+i*2.53,6.44,12+j*.64,6.15,.095,.1,rust,0,0,-.418*i)
        boxes.put(30+i*5,2.6,12+j*.64,.43,5.3,.07,0x713826)
      }
      for(let j=0;j<7;j++)boxes.put(30+i*3.55,.29+j*.72,24.14,3.26,.04,.05,0x4f3026)
      for(let j=0;j<4;j++)boxes.put(30+i*4.77,2.7,12+j*4,.45,5.4,.4,0x683728)
      for(let j=0;j<3;j++)wall(30+i*3.6,.6,15+j*2.9,1.8,1.23,1.87,0x99805b)
      wood.line(vec(30+i*5,4.9,24.2),vec(30,7.32,24.2),.12,0x655449)
    }
    boxes.put(30,3.71,24.24,10.36,.41,.38,0x6a483d)
    wall(30,2.5,12,10,5.45,.31,red)
    beacon(30,3.63,24.48)
    pipes.put(37,4.4,17,1.85,9,1.85,grey)
    field.rect(37,17,3.7,3.7,1.85)
    for(let j=0;j<11;j++)pipes.put(37,.5+j*.8,17,1.88,.085,1.88,rust)
    // Concrete shelter. Breaks interrupt the long wet slab, the door faces south.
    wall(-34,1.45,-9.6,14.4,3.25,.84,grey)
    wall(-34,3.56,-4,15,.9,12.5,grey)
    wall(-34,2.85,1.46,14,.62,1.2,grey)
    for(const i of [-1,1]){
      wall(-34+i*6.71,1.5,-4,1.02,3.25,11,grey)
      wall(-34+i*4.14,1.5,1.49,5.84,3.27,1.1,grey)
      for(let j=0;j<10;j++)boxes.put(-34+i*(1.9+j*.48),1.72,2.06,.07,3.37,.024,0x606357)
      for(let j=0;j<2;j++)boxes.put(-34+i*4.52,2.01+j*.3,2.08,2.5,.2,.05,0x201e1c)
      pipes.put(-34+i*5.7,4.3,-4,.23,2.35,.23,0x71624e)
      for(let j=0;j<4;j++)wall(-34+i*4.88,.73,-7+j*2.05,1.32,1.46,1.8,0x60513b)
    }
    beacon(-34,2.9,2.13)
    // Crumbling cement works with paired kilns, flues, overhead gantry, ladder.
    for(const i of [-1,1]){
      const x=20+i*4.2
      pipes.put(x,7.4,-35,2.45,14.9,2.45,0xb3b3a5)
      field.rect(x,-35,4.9,4.9,2.45)
      for(let j=0;j<11;j++)pipes.put(x,1.3*j,-35,2.5,.13,2.5,0x63493e)
      for(let j=0;j<20;j++)boxes.put(x,.5+j*.69,-32.43,.72,.055,.07,rust)
      for(const s of [-1,1])boxes.put(x+s*.36,7.35,-32.43,.06,14.72,.085,rust)
      pipes.put(x,9.3,-40,.69,18.64,.69,0x965e50)
      field.rect(x,-40,1.38,1.38,.69)
      for(let j=0;j<4;j++)pipes.put(x,13+j*1.32,-40,.702,.68,.702,0xe2d6c6)
    }
    boxes.put(20,6,-34,13,.42,1.8,rust)
    for(let j=0;j<=13;j++)boxes.put(13.5+j,6.54,-33.16,.057,1,.078,rust)
    boxes.put(20,7.05,-33.16,13.3,.06,.08,rust)
    beacon(20,5.77,-33.22,0xff4841)
    // Dead aerial, forked elm, hand pump, ruined pylon.
    for(const [x,z,height,span] of [[-1.6,38,9,1],[-20,-36,23,2.93]]){
      for(const i of [-1,1])for(const k of [-1,1]){
        const v=(u:number,s=1)=>vec(x+s*i*span*(1-u*.68),height*u,z+k*span*(1-u*.68))
        wood.line(v(0),v(1),.115,grey)
        for(let j=0;j<8;j++){
          wood.line(v(j/8),v((j+1)/8,-1),.063,rust)
          wood.line(v(j/8,-1),v((j+1)/8),.065,grey)
        }
      }
      boxes.put(x,height-.9,z,span*4,.21,.23,grey)
      beacon(x,height+.1,z,0xf64e39)
    }
    pipes.put(-26.6,2,31,1,4,1,0x58473b)
    field.rect(-26.6,31,2,2,1)
    for(let i=0;i<8;i++){
      const a=i/8*TAU
      wood.line(vec(-26,3.5,31),vec(-26+Math.sin(a)*3,5+rand()*4,31+Math.cos(a)*3),.4,0x4f4438)
    }
    for(let j=0;j<18;j++){
      const a=TAU*j/18
      boxes.put(3+Math.sin(a)*1.39,.38,-1.85+Math.cos(a)*1.39,.46,.78,.28,grey,0,a)
    }
    field.rect(3,-1.85,2.9,2.9,1.45)
    for(const i of [-1,1])boxes.put(3+1.35*i,1.35,-1.4,.18,2.7,.2,rust)
    boxes.put(3,2.62,-1.4,3.3,.21,.26,rust)
    field.rect(car[0],car[1],1.9,4.16)
  }
  for(const b of [boxes,markers,wood,pipes,stones,leaves,grasses,trees]){
    const batch=b.add(root)
    batch.receiveShadow=b!==markers&&b!==leaves
    batch.castShadow=b===trees||b===boxes||b===wood||b===pipes||high&&b===stones
  }
  if(shade.transforms.length)shade.add(root)
  else {shade.geometry.dispose();shade.material.dispose()}
  return field
}
