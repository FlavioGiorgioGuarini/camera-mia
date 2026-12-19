import {Ground} from './forest-space'
import {elmSite} from './forest-elm-wood.ts'
// The drowned grove. Distances in metres, Y up. Geometry is generated locally. See public/licenses.txt for surface maps.
import {masonry} from './forest-masonry'
import {roofDamage} from './forest-roof'
import {foundation} from './forest-shards.ts'
import {understory} from './forest-understory.ts'
import type {Surfaces} from './forest-surfaces'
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
  // The headlight shadow and camera should each only draw the stands in view.
  cells(p:T.Object3D,road:boolean){
    const tiles=new Map<number,Batch>()
    this.transforms.forEach((v,i)=>{
      const x=v.elements[12],z=v.elements[14]
      const key=road?Math.floor(z/45):Math.floor((x+22)/44)*32+Math.floor((z+22)/44)
      let cell=tiles.get(key)
      if(!cell){cell=new Batch(this.geometry,this.material);tiles.set(key,cell)}
      cell.transforms.push(v);cell.colors.push(this.colors[i])
    })
    this.transforms.length=this.colors.length=0
    return Array.from(tiles.values(),b=>b.add(p))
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
  const y=(.26*Math.sin(x*.32+z*.17)+.18*Math.cos(z*.44)+.31*Math.sin(.11*x-.22*z))*flatten
  // Keep the shallow pool horizontal across the surrounding ground triangles.
  return z>46?T.MathUtils.lerp(.32,y,T.MathUtils.smoothstep(Math.hypot(x+.48,z-49.43),1.68,3.35)):y
}

export class Terrain extends Ground {
  roofs?:ReturnType<typeof roofDamage>
  soil?:T.PlaneGeometry
  floor=terrain
  readonly trunks:{x:number;z:number;r:number;height:number}[]=[]
}

const towers=[[-2.9,34.55,9,1],[-22,-39.15,23,2.93]] as const
// A small neutral tile for unpainted masonry, metal and branch tips.
function grain(){
  const rand=seed(200),raw=new Uint8Array(128*128*4)
  for(let i=0;i<raw.length;i+=4){
    raw[i]=raw[i+1]=raw[i+2]=Math.round(133+rand()*99)
    raw[i+3]=255
  }
  const map=new T.DataTexture(raw,128,128)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
  map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true
  return map
}

function tuft(high:boolean){
  // Root-darkened bent reeds, each a tapered strip. No billboard rotation in the foreground.
  const rand=seed(4392)
  const geo=new T.BufferGeometry(),pts:number[]=[],tint:number[]=[],ids:number[]=[]
  for(let j=0;j<(high?17:9);j++){
    const u=rand()*TAU,x=Math.cos(u),z=Math.sin(u),b=rand()*.014+.006
    const h=.37+.78*rand(),base=.39*rand(),bend=rand()*.67
    const dry=rand(),curl=.16*(rand()-.5)
    const vertex=(d:number,y:number,width:number,v:number)=>{
      pts.push(x*d-z*width,y,z*d+x*width);tint.push(v*(.68+dry*.6),v*(.62+dry*.23),v*(.73+dry*.09))
    }
    const a=pts.length/3
    for(const i of [-1,1])vertex(base,-.11,b*i,.12)
    for(const i of [-1,1])vertex(base+.19*bend+b*.23*i,h*.59,b*i*.77+curl*.18,.41+i*.14)
    vertex(base+bend,h-bend*.22,curl,1.02)
    ids.push(a,a+1,a+2,a+1,a+3,a+2,a+2,a+3,a+4)
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(tint,3))
  geo.setIndex(ids);geo.computeVertexNormals()
  return geo
}

// Paired pinnae on a bowed central stem. Each leaflet has a raised midrib
// and catches the torch at a different angle from its neighbour.
function bracken(high:boolean){
  const pts:number[]=[],colors:number[]=[],indices:number[]=[]
  const rand=seed(638)
  function vertex(x:number,y:number,z:number,shade:number){
    pts.push(x,y,z);colors.push(shade*.94,shade,shade*.82)
    return pts.length/3-1
  }
  const segments=high?13:9
  for(let j=0;j<(high?5:4);j++){
    const a=TAU*(j+.26*rand())/(high?5:4),x=Math.cos(a),z=Math.sin(a)
    const height=.63+rand()*.42,length=.34+rand()*.49
    const center=(s:number)=>[s*s*.61*length+s*.54*length,height*(1.63*s-1.11*s*s)-.055]
    let stem=0
    for(let i=0;i<=segments;i++){
      const s=i/segments,[d,y]=center(s),val=.13+.87*s
      const r=.005*(1.1-.73*s)
      const u=vertex(d*x-z*r,y,d*z+x*r,val)
      vertex(d*x+z*r,y,d*z-x*r,val*.6)
      if(i)indices.push(stem,stem+1,u,u,u+1,stem+1)
      stem=u
      if(i<2)continue
      for(const side of [-1,1]){
        const w=(.022+.128*Math.sin(s*Math.PI))*(.82+.31*rand())
        const [D,Y]=center(s+.066),rise=.04+rand()*.078
        const blade=(v:number,along:number,k:number,tone:number)=>{
          const reach=d+(D-d)*along,t=v*side*w
          return vertex(x*reach-z*t,y+(Y-y)*along+k+rise*v*(1.1-v),z*reach+x*t,tone)
        }
        const b=blade(.45,.02,0,val*.48)
        blade(.48,.43,.015,val*.88)
        blade(.45,.86,0,val*.66)
        blade(1,1.18,-.014,val*1.07)
        indices.push(u,b,b+1,u,b+1,b+2,b,b+3,b+1,b+1,b+3,b+2)
      }
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(indices);geo.computeVertexNormals()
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

// Atmospheric clock shared only by siblings of one woodland. Zero time
// leaves the scene completely still when motion is reduced.
type Air={value:number;velocity:{value:T.Vector2};rain:{value:number}}
const air=new WeakMap<T.Object3D,Air>()
export function groveAir(layer:T.Object3D){
  const owner=layer.parent??layer
  let clock=air.get(owner)
  if(!clock){
    clock={value:0,velocity:{value:new T.Vector2(.93,-.21)},rain:{value:0}}
    air.set(owner,clock)
  }
  return clock
}
function sway(material:T.MeshLambertMaterial,wind:Air,pine:boolean){
  material.customProgramCacheKey=()=>pine?'grove-needles':'grove-rushes'
  material.onBeforeCompile=shader=>{
    shader.uniforms.uAir=wind
    shader.uniforms.uGust=wind.velocity
    // Displace after the individual rotations. Needles on opposing
    // branches now lean with the rain instead of blowing apart.
    const project=T.ShaderChunk.project_vertex.replace('mvPosition = instanceMatrix * mvPosition;',`
        mvPosition = instanceMatrix * mvPosition;
        vec3 rootPos=instanceMatrix[3].xyz;
        float phase=dot(rootPos.xz,vec2(.31,-.17))-uAir*1.35;
        float gust=.55+.47*sin(phase)+.24*sin(phase*1.91+uAir*.46);
        float h=${pine?'clamp(.5+position.y,0.,1.)':'clamp(position.y*1.5,0.,1.)'};
        mvPosition.xz+=uGust*(${pine?'.087':'.073'}*h*h*gust);
    `)
    shader.vertexShader='uniform float uAir; uniform vec2 uGust;\n'+shader.vertexShader.replace('#include <project_vertex>',project)
  }
}

// Reserve a dry, readable centre for the path. Damp hollows catch the
// moving torch at grazing angles. Macro shadows cut the tiling of needles.
function woodlandSoil(soil:T.MeshStandardMaterial,wind:Air,high:boolean,contacts:T.Texture){
  const m=soil.clone()
  m.aoMap=contacts
  m.customProgramCacheKey=()=>high?'grove-soil-rain':'grove-soil'
  m.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float dew; varying float wet;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      wet=dew;
    `)
    shader.fragmentShader='varying float wet;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`
        #include <map_fragment>
        diffuseColor.rgb*=mix(vec3(1.),vec3(.54,.65,.69),wet);
      `)
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=mix(roughnessFactor,max(.17,roughnessFactor*.42),wet);
      `)
      .replace('#include <aomap_fragment>',`
        #include <aomap_fragment>
        #ifdef USE_AOMAP
          // Keep the torch's specular highlight on the wet needles.
          reflectedLight.directDiffuse*=mix(1.,ambientOcclusion,.42);
        #endif
      `)
    if(!high)return
    // Ripples change the reflected beam in wet hollows without moving
    // the floor. Use metres-based UVs, no secondary pass or texture.
    shader.uniforms.uAir=wind
    shader.uniforms.uRain=wind.rain
    shader.fragmentShader='uniform float uAir,uRain;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      #ifdef USE_MAP
        if(uRain>0. && wet>.32 && vViewPosition.z<9.){
          vec2 cell=vMapUv*4.;
          vec2 j=floor(cell);
          vec3 a=fract(j.xyx*vec3(.113,.149,.174));
          a+=dot(a,a.yzx+13.17);
          vec3 drops=fract((a.xxy+a.yzz)*a.zyx);
          vec2 q=fract(cell)-.5-(drops.xy-.5)*.32;
          float age=fract(uAir*1.14+drops.z);
          float ring=length(q)-age*.29;
          float strength=(1.-smoothstep(.0,.046,abs(ring)))*sin(3.14159*age);
          strength*=smoothstep(.32,.68,wet)*(1.-smoothstep(4.,9.,vViewPosition.z));
          vec3 ripple=mat3(viewMatrix)*vec3(q.x,0.,-q.y);
          normal=normalize(normal+ripple*(strength*ring*26.));
        }
      #endif
    `)
  }
  return m
}

function forestBark(source:T.MeshStandardMaterial){
  const m=source.clone()
  m.customProgramCacheKey=()=>'grove-bark'
  m.onBeforeCompile=shader=>{
    shader.vertexShader='varying float trunkHeight;\n'+shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      trunkHeight=0.;
      #ifdef USE_INSTANCING
        float height=length(instanceMatrix[1].xyz);
        float radius=length(instanceMatrix[0].xyz);
        trunkHeight=(position.y+.5)*height;
        float wraps=max(1.,floor(radius*3.32+.5));
        vec2 st=uv*vec2(wraps,height*.59)+fract(instanceMatrix[3].xz*.218);
        #ifdef USE_MAP
          vMapUv=st;
        #endif
        #ifdef USE_NORMALMAP
          vNormalMapUv=st;
        #endif
        #ifdef USE_ROUGHNESSMAP
          vRoughnessMapUv=st;
        #endif
      #endif
    `)
    shader.fragmentShader='varying float trunkHeight;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      // Interpolate metres, not moss coverage over rings up to 5.6 m apart.
      float collar=1.-smoothstep(.65,2.4,trunkHeight);
      diffuseColor.rgb*=mix(vec3(.86,.95,.93),vec3(.42,.55,.44),collar);
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      // Exposed ridges carry a strip of water. The mossy foot stays matte.
      float film=(1.-collar)*(1.-smoothstep(.26,.86,roughnessFactor));
      roughnessFactor=mix(roughnessFactor,max(.19,roughnessFactor*.61),film);
    `)
  }
  return m
}

export function woodland(root:T.Group,high:boolean,glow:T.Texture,maps:Surfaces,road=false){
  const field=new Terrain(),rand=seed(road?421:9351)
  const ash=new T.MeshStandardMaterial({color:0xffffff,map:grain(),roughness:.8})
  // Flared roots, tapered trunk and fine irregularities in each ring.
  const trunk=new T.CylinderGeometry(.13,1,1,high?13:8,high?10:5, true)
  const cross=trunk.attributes.position
  for(let i=0;i<cross.count;i++){
    const x=cross.getX(i),z=cross.getZ(i),h=cross.getY(i)+.5
    const a=Math.atan2(x,z)
    const r=1+(.078*Math.sin(5*a+2.6*h)+.036*Math.cos(8*a-h*2.))*(1.14-h)
      +Math.exp(-h*23)*(.23+.19*Math.sin(5*a))
    cross.setXYZ(i,x*r+.085*Math.sin(h*6.28),h-.5,z*r+.07*Math.sin(h*10.4))
  }
  trunk.computeVertexNormals()
  // The UV seam duplicates each ring's first vertex. Restore the shared
  // normal after fluting so the sweeping beam never picks out a hard edge.
  const normal=trunk.attributes.normal,sides=trunk.parameters.radialSegments
  const seam=vec(),opposite=vec()
  for(let i=0;i<normal.count;i+=sides+1){
    seam.fromBufferAttribute(normal,i).add(opposite.fromBufferAttribute(normal,i+sides)).normalize()
    normal.setXYZ(i,seam.x,seam.y,seam.z)
    normal.setXYZ(i+sides,seam.x,seam.y,seam.z)
  }
  const trees=new Batch(trunk,road?maps.pine:forestBark(maps.pine))
  const wood=new Batch(new T.CylinderGeometry(.46,1,1,5),ash)
  const stones=new Batch(new T.DodecahedronGeometry(1,0),ash)
  const steel=new Batch(new T.BoxGeometry(),maps.steel)
  const boxes=new Batch(new T.BoxGeometry(),ash)
  const pipes=new Batch(new T.CylinderGeometry(1,1,1,18),ash)
  const markers=new Batch(new T.BoxGeometry(),new T.MeshBasicMaterial())
  const leaves=new Batch(new T.PlaneGeometry(),new T.MeshLambertMaterial({side:T.DoubleSide,map:frond(),alphaTest:.31}))
  const grasses=new Batch(tuft(high),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  if(!road){
    sway(leaves.material as T.MeshLambertMaterial,groveAir(root),true)
    sway(grasses.material as T.MeshLambertMaterial,groveAir(root),false)
  }
  const width=road?70:156,depth=road?400:156
  const side=road?48:150,tile=2.63
  const ground=new T.PlaneGeometry(width,depth,side,road?168:150).rotateX(-Math.PI/2)
  const pt=ground.getAttribute('position'),colors=new Float32Array(pt.count*3)
  const dew=new Float32Array(pt.count)
  for(let i=0;i<pt.count;i++){
    const x=pt.getX(i),z=pt.getZ(i),d=road?Math.abs(x)-4:distanceToTrail(x,z)
    const a=road? Math.max(0,d)*.15*(1+Math.sin(z*.32)) : terrain(x,z)
    pt.setY(i,a-.02)
    const c=new T.Color(road?0x7d6859:0x8c7968).lerp(new T.Color(road?0x3e4840:0x343e38),T.MathUtils.smoothstep(d,.45,2))
    c.multiplyScalar(.62+rand()*.54+Math.sin(x*.31)*Math.sin(z*.5)*.23)
    if(!road){
      const cover=Math.sin(x*.72+z*.32)*Math.cos(z*.67-.52*x)+.27*Math.cos(z*1.3+x*.69)
      const bank=T.MathUtils.smoothstep(d,.32,1.9)
      c.multiplyScalar((1.17-.34*bank)*(.89+.18*cover))
      dew[i]=T.MathUtils.smoothstep(.22*cover+Math.sin(z*.62)*Math.sin(x*.75)-a,.12,.84)*(.54+.42*bank)
    }
    c.multiplyScalar(1.38);c.toArray(colors,3*i)
    ground.attributes.uv.setXY(i,x/tile,-z/tile)
  }
  ground.computeVertexNormals()
  ground.setAttribute('color',new T.BufferAttribute(colors,3))
  if(!road)ground.setAttribute('dew',new T.BufferAttribute(dew,1))
  if(!road)field.soil=ground
  const contacts=road?undefined:understory(high,width,tile)
  const surface=foundation(field)
  mesh(root,ground,contacts?woodlandSoil(maps.earth,groveAir(root),high,contacts.map):maps.earth).receiveShadow=true
  if(!road){
    // Wide skirt below the original terrain. From the tower a downward
    // view reaches beyond the forest edge, but never into empty sky.
    const skirt=mesh(root,new T.PlaneGeometry(460,460).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x101718}),0,-.96)
    skirt.renderOrder=2
  }
  const shade=road?new Batch(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:glow,transparent:true,depthWrite:false,opacity:.98})):undefined
  // Reserve the entire leaning shaft when spacing trees, then take the
  // projected envelope of the actual trunk rings around head height.
  const planted=new Ground(100,-210,210)
  const pineColors=[0xb1bbaa,0xc0ad9d,0x99978c,0xb6b8b2]
  for(let i=0;i<(road?(high?840:470):(high?1280:680));i++){
    const x=width*(rand()-.5),z=depth*(rand()-.5)
    const d=road?Math.abs(x)-4:distanceToTrail(x,z)
    if(d<1.6||(!road&&(places.some(([a,b])=>Math.hypot(x-a,z-b)<8.7)||Math.hypot(x-car[0],z-car[1])<5)))continue
    const y=road?d*.15*(1+Math.sin(z*.32)):terrain(x,z)
    const r=.16+rand()**2*.46,h=8+rand()*19,lean=(rand()-.5)*.064
    const t=pineColors[Math.floor(rand()*pineColors.length)]
    const broad=r*1.49+Math.abs(lean)*(.5*h+.7)
    if(!planted.open(x,z,broad)||(!road&&(
      towers.some(([u,v,,span])=>Math.abs(x-u)<span*2+broad&&Math.abs(z-v)<span+broad)||
      Math.abs(x+34)<7.8+broad&&Math.abs(z+4)<6.4+broad||
      Math.abs(x-30)<5.9+broad&&Math.abs(z-18)<6.9+broad||
      Math.abs(x-20)<7+broad&&Math.abs(z+36)<5+broad)))continue
    planted.rect(x,z,0,0,broad)
    const c=Math.cos(lean),s=Math.sin(lean),base=x+s*(h*.5-.27-1.2)
    if(!road){
      let reach=0,crown=0
      for(let j=0;j<cross.count;j++){
        const dx=cross.getX(j)*r,dz=cross.getZ(j)*r,dy=cross.getY(j)*(h+.8)
        const height=h*.5-.27+dx*s+dy*c
        const radial=Math.hypot(x-base+dx*c-dy*s,dz)
        if(height<2.6+(h+.8)/(high?10:5))reach=Math.max(reach,radial)
        if(height<11+(h+.8)/(high?10:5))crown=Math.max(crown,radial)
      }
      field.rect(base,z,0,0,reach+.015)
      field.trunks.push({x:base,z,r:Math.max(crown,reach)+.015,height:h})
      if(crown>reach+.04)field.rect(base,z,0,0,crown+.015,0,true)
    }
    trees.put(x,y+h*.5-.27,z,r,h+.8,r,t,0,0,lean)
    const foot=x+s/c*(h*.5-.27)
    contacts?.tree(foot,z,r)
    if(shade&&Math.abs(x)<53&&Math.abs(z)<56)shade.put(base,y+.045,z,r*6,.01+r*6,1,0x000000,-Math.PI/2)
    const close=road?d<11:Math.abs(x)<56&&Math.abs(z)<60
    // Weeping boughs and stripped crowns. A separate seed deliberately
    // leaves all landmarks, collision radii, and the original road untouched.
    if(!road&&close&&i%3===0){
      const shape=seed(1731+i)
      const count=high?4:2
      for(let j=0;j<count;j++){
        const a=shape()*.7+j*2.39+i
        const reach=.84+shape()*1.5
        const dx=Math.cos(a)*reach,dz=Math.sin(a)*reach
        const startHeight=3.9+shape()*(h*.62-2)
        const start=vec(x-lean*(startHeight-h*.5),y+startHeight,z)
        const joint=start.clone().add(vec(dx*.52,.24+shape()*.81,dz*.52))
        const fork=joint.clone().add(vec(dx*.42,-shape()*.51,dz*.42))
        const tip=fork.clone().add(vec(dx*.33-dz*.19,.39,dz*.33+dx*.19))
        wood.line(start,joint,.049+r*.12,0x867c6f)
        wood.line(joint,fork,.052,0x736c60)
        wood.line(fork,tip,.027,0x68665c)
        if(high){
          const claw=joint.clone().add(vec(-dz*.36,.56,dx*.36))
          wood.line(joint,claw,.026,0x82776b)
          wood.line(claw,claw.clone().add(vec(dx*.13,.43,dz*.13)),.013,0x605d50)
        }
        if(j===0||high&&j===2){
          const length=Math.min(startHeight-2.85,.56+shape()*1.86)
          leaves.put(fork.x,fork.y-length*.48,fork.z,.65,length,1,0x5a6552,0,a,Math.PI+.1)
        }
      }
    }
    const branches=close?(high?9:5):2
    for(let j=0;j<branches;j++){
      const u=rand()*TAU,dx=Math.sin(u),dz=Math.cos(u),sz=.45+rand()*1.66
      const yy=y+Math.max(3.12,h*(.17+.77*rand()))
      const a=vec(x-lean*(yy-y-h*.5),yy,z),b=vec(a.x+dx*sz,yy+(rand()-.32)*1.5,a.z+dz*sz)
      wood.line(a,b,r*(.095+rand()*.11),t)
      if(j%2===0&&close){
        const c=b.clone().add(vec(dx*.46,.2+rand(),dz*.46))
        wood.line(b,c,.04,t)
        wood.line(b,c.clone().add(vec(-dz*.61,-.3,dx*.61)),.035,t)
      }
      if(yy-y>4&&j%2===0)leaves.put(b.x,b.y+.3,b.z,sz*2,sz*2.9,1,0x567565,.33,u,.32+rand())
      if(j<3&&close){
        const rx=base+dx*r*3,rz=z+dz*r*3
        // Sink the full tapered end cap into the local triangle on slopes.
        const tip=road?y-.1:surface(rx,rz)-r*.42*.46-.018
        wood.line(vec(base,y+r,z),vec(rx,tip,rz),r*.42,t)
        contacts?.stamp(rx,rz,.19+r*.78,96)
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
    const fern=new Batch(bracken(high),grasses.material),bank=seed(822)
    for(const [x,z,X,Z] of routes){
      const theta=Math.atan2(Z-z,X-x),dx=Math.sin(theta),dz=-Math.cos(theta)
      const stands=Math.ceil(Math.hypot(X-x,Z-z)/(high?2.45:3.85))
      for(let j=0;j<stands;j++){
        const k=(j+.26*bank())/stands,lateral=(j%2?1:-1)*(.89+bank()*1.63)
        const u=x+(X-x)*k+lateral*dx,v=z+(Z-z)*k+lateral*dz
        if(distanceToTrail(u,v)<.87||places.some(([a,b])=>Math.hypot(a-u,b-v)<2.6))continue
        const r=.38+.61*bank()
        fern.put(u,terrain(u,v),v,r,r*.79,r,j%3?0x698446:0x899049,0,bank()*TAU,.085)
      }
      const steps=Math.ceil(Math.hypot(X-x,Z-z)*(high?5:2))
      for(let j=0;j<steps;j++){
        const s=j/steps,lateral=(j%2?1:-1)*(.99+sprig()*2.2)
        const a=x+s*(X-x)+lateral*dx,b=z+s*(Z-z)+lateral*dz
        const d=distanceToTrail(a,b),r=.21+sprig()*.54
        if(d>1&&!([2,3,6].some(i=>Math.hypot(a-places[i][0],b-places[i][1])<8))){
          const y=terrain(a,b)
          grasses.put(a,y-.03,b,r,r*.79,r,j%2?0x958756:0x71855d,0,sprig()*TAU)
          if(j%4===0)contacts?.stamp(a,b,.42+r*.56,63)
        }
        const offset=(sprig()-.5)*2.8
        const u=x+s*(X-x)+offset*dx,v=z+s*(Z-z)+offset*dz
        if(j%4===0)stones.put(u,terrain(u,v),v,.066,.028,.096,0x736359,.06,sprig()*TAU,.04)
      }
    }
    for(const patch of fern.cells(root,false))patch.receiveShadow=true
    // Parabolic slack between the actual insulators.
    for(const sign of [-1,1]){
      const [[a,b,h,r],[A,B,H,R]]=towers
      const x=a+sign*r*1.79,X=A+sign*R*1.79
      const sag=(u:number)=>vec(x+(X-x)*u,h-.59+(H-h)*u-22*u*(1-u),b+(B-b)*u)
      for(let j=0;j<48;j++)wood.line(sag(j/48),sag((j+1)/48),.035,0x211c1c)
      for(const [tx,tz,th,span] of towers)for(let j=0;j<5;j++)
        pipes.put(tx+sign*span*1.79,th-.77+j*.073,tz,.092,.057,.092,0x8da2a9)
    }
  }
  function beacon(x:number,y:number,z:number,c=0xff9947){
    markers.put(x,y,z,.32,.13,.19,c)
    halo(root,glow,c,x,y,z,2.4,.62)
  }
  if(road){
    const pavement=new T.PlaneGeometry(9,392).rotateX(-Math.PI/2)
    const uv=pavement.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*3,uv.getY(i)*130)
    mesh(root,pavement,maps.road,0,.045,0).receiveShadow=true
    for(let j=-38;j<=38;j++){
      const z=5*j
      boxes.put(0,.05,z,.11,.015,2.2,0xdfd1ac)
      for(const i of [-1,1]){
        boxes.put(i*4.22,.05,z,.12,.02,5,0xdedbc8)
        steel.put(i*4.7,.45,z,.17,1,.15,0xdbebe9)
        steel.put(i*4.61,.67,z,.085,.29,4.997,0xd3e0e1)
        for(const y of [.57,.76])steel.put(i*4.55,y,z,.055,.06,4.997,0xf2f9ff)
        markers.put(i*4.7,.94,z,.12,.07,.07,i===-1?0xeee3bd:0xc4532c)
      }
      if(j%4===0){
        pipes.put(-5.4,4,z,.15,8.5,.15,0x8b7f67)
        steel.put(-4,7.88,z,3.2,.22,.21,0x72695e)
        beacon(-2.51,7.78,z)
        if(j<38)wood.line(vec(-5.4,8,z),vec(-5.4,8,z+20),.028,0x1b1916)
      }
    }
  }else{
    const buildings=masonry(root,high)
    function wall(x:number,y:number,z:number,w:number,h:number,d:number,t:number,finish:'concrete'|'timber'|'straw'='concrete'){
      buildings.wall(x,y,z,w,h,d,t,finish)
      if(y-h*.5<1.85)field.rect(x,z,w,d)
    }
    const red=0xc26c51
    for(const i of [-1,1]){
      wall(30+i*5,2.6,18,.28,5.35,12,red,'timber')
      wall(30+i*3.48,2.57,24,3.2,5.34,.27,red,'timber')
      for(let j=0;j<3;j++)wall(30+i*3.6,.6,15+j*2.9,1.8,1.23,1.87,0xecd6ac,'straw')
    }
    wall(30,2.5,12,10,5.45,.31,red,'timber')
    const barn=buildings.barn()
    beacon(30,3.63,24.48)
    field.rect(37,17,3.7,3.7,1.85)
    wall(-34,1.45,-9.6,14.4,3.25,.84,0xcacbbc)
    wall(-34,2.85,1.46,14,.62,1.2,0xc3c4b8)
    for(const i of [-1,1]){
      wall(-34+i*6.71,1.5,-4,1.02,3.25,11,0xcacbbc)
      wall(-34+i*4.14,1.5,1.49,5.84,3.27,1.1,0xcacbbc)
      for(let j=0;j<4;j++)wall(-34+i*4.88,.73,-7+j*2.05,1.32,1.46,1.8,0x947758,'timber')
    }
    field.roofs=roofDamage(field,root,glow,high,barn,buildings.bunker())
    beacon(-34,2.9,2.13)
    for(const i of [-1,1]){
      const x=20+i*4.2
      field.rect(x,-35,4.9,4.9,2.45)
      field.rect(x,-40,1.38,1.38,.69)
    }
    buildings.works()
    beacon(20,5.77,-33.22,0xff4841)
    // Four bolted pads. Opposite diagonal straps sit on separate faces
    // of the uprights. Keep the cross-bracing behind both page approaches.
    for(const [x,z,height,span] of towers){
      field.rect(x,z,2*span+.58,2*span+.58)
      for(const i of [-1,1])for(const k of [-1,1]){
        const v=(u:number,s=1)=>vec(x+s*i*span*(1-u*.68),height*u,z+k*span*(1-u*.68))
        const foot=v(0)
        wall(foot.x,.087,foot.z,.58,.42,.58,0xb4aea0)
        steel.put(foot.x,.321,foot.z,.48,.06,.48,0xbeb9b5)
        for(const a of [-1,1])for(const b of [-1,1])
          pipes.put(foot.x+.179*a,.369,foot.z+.179*b,.031,.053,.031,0xabaea8)
        steel.line(v(.32/height),v(1),.18,0xc0c7ca)
        const edge=(u:number,s:number)=>i===1?v(u,s):vec(x+i*span*(1-u*.68),height*u,z+k*s*span*(1-u*.68))
        for(let j=0;j<8;j++){
          const lo=(.36+(height-.36)*j/8)/height,hi=(.36+(height-.36)*(j+1)/8)/height
          for(const d of [-1,1]){
            const a=edge(lo,d),b=edge(hi,-d)
            if(i===1){a.z+=d*k*.058;b.z+=d*k*.058}else{a.x+=d*i*.058;b.x+=d*i*.058}
            steel.line(a,b,.076,d===1?0x868e8e:0xc2bcb5)
          }
          steel.line(edge(hi,1),edge(hi,-1),.093,0x95a3a4)
        }
      }
      steel.put(x,height-.9,z,span*4,.21,.23,0xcbcfce)
      beacon(x,height+.1,z,0xf64e39)
    }
    const {x:ex,z:ez,radius}=elmSite
    field.rect(ex,ez,radius*2,radius*2,radius)
    contacts?.tree(ex,ez,radius)
    buildings.well()
    field.rect(3,-1.85,2.9,2.9,1.45)
    field.vehicle(car[0],car[1])
  }
  for(const b of [boxes,steel,markers,wood,pipes,stones,leaves,grasses,trees]){
    const groups=b===trees||b===wood||b===grasses||!road&&b===leaves?b.cells(root,road):[b.add(root)]
    for(const batch of groups){
      batch.receiveShadow=b!==markers&&b!==leaves
      batch.castShadow=b===steel||b===trees||b===boxes||b===wood||b===pipes||high&&b===stones
    }
  }
  if(shade?.transforms.length)shade.add(root)
  else if(shade){shade.geometry.dispose();shade.material.dispose()}
  return field
}
