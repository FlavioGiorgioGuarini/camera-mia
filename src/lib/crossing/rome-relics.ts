import * as T from 'three'

// Section centres, half-width, depth and offset in centimetres. Each row is
// swept independently, so the arches and the gaps between bones stay open.
type Section=[x:number,y:number,r:number,depth?:number,z?:number]
type Piece=[broken:'base'|'tip'|'both'|'none',...sections:Section[]]
const remains:Piece[][]=[
  // Femoral neck, torn greater trochanter and the ball of the joint.
  [['base',[10,-41,7],[7,-14,6],[9,9,7],[11,19,12,10],[9,26,10],[5,30,3]],
   ['none',[10,17,9],[1,21,8],[-11,27,7],[-18,31,11],[-25,35,8],[-28,36,2]]],
  // Slender, twisted arc of a rib.
  [['tip',[12,-43,2],[9,-39,8,7],[1,-35,7,5],[-11,-26,5,4],[-20,-9,6,4],[-18,13,7,3],[-7,31,8,4],[12,42,6,3]],
   ['none',[4,-35,3],[15,-32,5],[20,-28,1]]],
  // Radius and ulna, with the hooked elbow intact.
  [['base',[-12,-38,5],[-9,-10,4],[-10,17,6],[-8,26,9],[-6,34,6],[3,40,4],[8,40,1]],
   ['tip',[7,-43,1],[9,-38,9,7],[11,-30,8],[9,-14,5],[9,8,4],[13,21,5]]],
  // A wafer of scapula, with an acromion projecting forward.
  [['base',[-9,-40,4,3],[-6,-27,9,4],[0,-9,17,5],[4,12,23,5],[1,25,26,6],[-4,32,14,4],[-7,36,1]],
   ['tip',[-12,-25,2,2,1],[-13,0,4,4,4],[-7,19,6,5,6],[7,28,5,6,5],[23,31,4,5,6]],
   ['none',[17,7,3],[22,14,8,9],[25,23,5],[26,26,1]]],
  // A snapped metacarpal with its deeply divided knuckle.
  [['tip',[-8,-31,10],[-5,-21,8],[0,-8,6],[5,10,7],[7,24,9],[5,37,8]],
   ['none',[-15,-42,2],[-16,-36,8,11],[-14,-28,8,11],[-11,-22,4]],
   ['none',[-1,-43,2],[-1,-37,8,11],[-2,-31,8,10],[-4,-23,5]]],
  // Vertebral foramen and opposing transverse processes.
  [['tip',[0,-39,5],[0,-32,14],[1,-21,17],[0,-11,11]],
   ['none',[-7,-18,8],[-17,-10,7],[-19,2,5],[-12,14,6],[0,20,7]],
   ['none',[8,-19,8],[17,-10,7],[18,1,6],[12,15,6],[1,20,7]],
   ['tip',[0,15,6],[0,22,10,7],[2,34,6,5],[6,42,4]],
   ['base',[-33,8,5],[-27,3,4],[-18,-2,5]],
   ['tip',[15,-4,4],[25,2,4],[32,3,6]]],
  // Serpentine collar bone with the compression ridge exposed.
  [['base',[-16,-38,10,6],[-4,-29,9,6],[7,-16,6],[9,-3,6],[0,11,7],[-9,24,7],[-6,32,11,8],[6,39,9,6],[13,39,1]],
   ['none',[5,-22,1,1,3],[11,-10,3,2,5],[6,3,2,2,4],[0,9,1,1,4]]],
  // Tibial plateau with the tip of a splintered fibula.
  [['base',[5,-42,7],[3,-12,6],[0,7,9],[-3,23,15,11],[-2,33,19,12],[-3,37,14,9],[-4,38,3]],
   ['both',[14,-38,3],[16,-26,3],[17,-3,3],[21,12,4]],
   ['none',[-9,-2,1,1,3],[-7,13,4,3,8],[-5,24,6,5,9],[0,34,2,1,9]]],
  // Fragment of a jaw. Blunt stumps sit in separate sockets.
  [['base',[29,-32,7],[12,-34,10],[-6,-31,10],[-17,-20,10],[-21,1,8,5],[-22,25,6],[-19,34,9,7],[-16,40,1]],
   ['tip',[-21,-8,5],[-11,6,5],[-7,25,2]],
   ...[0,1,2].map((i):Piece=>['tip',[-4+i*11,-29,4],[-4+i*11,-19,5],[-6+i*11,-9-i*3,3]])],
  // An unfused crest and a pair of flaring spines.
  [['base',[-3,-39,7],[-6,-17,9,6],[-3,-5,13,9],[3,4,15,10],[5,13,11,9],[3,18,3]],
   ['tip',[8,4,9],[18,20,7],[20,33,5],[16,41,3]],
   ['none',[-7,2,6],[-18,12,7],[-24,26,5],[-22,32,1]],
   ['both',[-20,-28,3],[-15,-14,4],[-10,-7,4]]],
  // Condyle with a split down the full length of the shaft.
  [['base',[-19,-35,4],[-9,-13,4],[-4,6,6],[-3,22,9],[1,26,5]],
   ['base',[5,-43,5],[4,-23,4],[6,-4,4],[7,14,8],[6,22,8]],
   ['none',[-2,12,4],[-7,23,11,12],[-12,34,12,13],[-15,42,2]],
   ['none',[6,12,4],[12,24,10],[14,32,11,12],[13,41,2]]],
  // Pelvic wing with an open socket.
  [['tip',[-4,-5,10],[-2,8,13,8],[5,20,19,7],[10,37,24,5]],
   ['none',[-3,-1,8],[-19,-8,8],[-23,-24,5],[-16,-36,6],[-5,-39,6],[2,-36,4]],
   ['none',[-1,-3,6],[7,-11,6],[11,-25,6],[7,-35,5],[-1,-38,4]],
   ['none',[-12,0,3,3,4],[-15,11,5,4,5],[-8,26,3,3,6],[8,34,1,1,5]]]
]

const {sin,cos,PI}=Math
function chalk(){
  const w=128,h=256,pixels=new Uint8Array(w*h*4)
  let seed=762
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const u=i/w*2*PI,v=j/h*2*PI
    const a=u+.072*sin(3*v+sin(u*3))+.013*cos(7*v-4*u)
    const pore=rand()<.023?73:0
    const grit=193+17*sin(15*a)+12*sin(32*a+cos(7*v))+15*sin(6*a+2*v)+rand()*46-pore
    const amber=Math.max(0,cos(7*a-v+sin(a*4))-.63)*110
    const k=(j*w+i)*4
    pixels[k]=Math.min(255,grit)
    pixels[k+1]=Math.min(255,grit-.6*amber)
    pixels[k+2]=Math.max(0,Math.min(255,grit-amber))
    pixels[k+3]=255
  }
  const map=new T.DataTexture(pixels,w,h)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
  map.needsUpdate=true
  return map
}

// One chamfered bronze socket for each of the twelve finds. The index line
// at local +X faces its matching illuminated flute on the stationary plinth.
export function sockets(stone:T.Texture){
  const plate=new T.CylinderGeometry(.331,.341,.016,24)
  const bronze=new T.MeshStandardMaterial({map:stone,roughness:.43,metalness:.48})
  bronze.onBeforeCompile=shader=>{
    const link='varying vec3 vSocket;\n'
    shader.vertexShader=link+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vSocket=position;`)
    shader.fragmentShader=link+shader.fragmentShader
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
        vec2 face=vSocket.xz;
        float radius=length(face);
        float pixel=max(.0006,length(fwidth(face)));
        float aa=min(.011,pixel*.52);
        float perimeter=smoothstep(.312-aa,.317+aa,radius);
        float seam=1.-smoothstep(.001,.004+aa,min(abs(radius-.229),abs(radius-.301)));
        // Twelve radial graduations, with a longer illuminated index.
        float angle=atan(face.y,face.x+.00001)*1.90985932;
        float sector=abs(fract(angle+.5)-.5);
        float pointer=step(abs(angle),.5);
        float tick=1.-smoothstep(.022-aa*7.,.049+aa*7.,sector);
        tick*=smoothstep(.249-.049*pointer-aa,.259-.049*pointer+aa,radius)
             *(1.-smoothstep(.286-aa,.292+aa,radius));
        float focus=1.-smoothstep(.002,.021,pixel);
        float inlay=max(perimeter,max(seam,tick)*focus);
        vec3 patina=mix(vec3(.051,.023,.014),vec3(.236,.118,.049),smoothstep(.04,.246,radius));
        diffuseColor.rgb*=mix(patina,vec3(.76,.411,.165),inlay);
        roughnessFactor=.48-.23*inlay;
        float warm=perimeter*.91+focus*(seam*.09+tick*(.13+.73*pointer));
        totalEmissiveRadiance+=vec3(1.,.254,.049)*(warm+.068*exp(-radius*9.));
      `)
  }
  return (parent:T.Group,index:number)=>{
    const socket=new T.Mesh(plate,bronze)
    socket.name='socket-'+(index+1)
    socket.position.y=.77+.008-1.328
    socket.rotation.y=-index*PI/6
    parent.add(socket)
  }
}

export function relics(high:boolean):(parent:T.Group,index:number)=>void{
  const map=chalk()
  const bone=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.79,emissive:0x261506,
    ...(high?{bumpMap:map,bumpScale:.0012}:{})})
  const coal=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
  return (parent,index)=>{
    const coords:number[]=[],colors:number[]=[],uv:number[]=[],faces:number[]=[]
    const cracks:number[]=[],embers:number[]=[]
    const phase=index*2.39
    for(const [part,[cut,...sections]] of remains[index].entries()){
      const major=part===0
      const sides=major?(high?24:16):(high?14:10)
      const rows=(sections.length-1)*(major?(high?4:3):(high?3:2))
      const stride=sides+1,first=coords.length/3
      const front=cut==='base'||cut==='both',back=cut==='tip'||cut==='both'
      const path=sections.map(([x,y,r,d=r,z=0])=>[x,y,r,d,z])
      const at=(t:number)=>{
        const u=Math.max(0,Math.min(1,t))*(path.length-1)
        const i=Math.min(path.length-2,Math.floor(u)),f=u-i
        const a=path[Math.max(0,i-1)],b=path[i],c=path[i+1],d=path[Math.min(i+2,path.length-1)]
        return b.map((x,j)=>x+.5*f*(c[j]-a[j]+f*(2*a[j]-5*x+4*c[j]-d[j]+f*(3*(x-c[j])+d[j]-a[j]))))
      }
      function ring(t:number,scale:number,inset:number,tone:number){
        const [x,y,r,d,z]=at(t)
        const p=at(t-.002),q=at(t+.002)
        const heading=Math.atan2(q[0]-p[0],q[1]-p[1])
        const nx=cos(heading),ny=-sin(heading)
        const cutWeight=(front?-Math.pow(1-t,10):0)+(back?Math.pow(t,10):0)
        for(let i=0;i<=sides;i++){
          const a=(2*i/sides-1)*PI
          const seam=sin(3*a+phase+t*2)+.55*sin(6*a-5*t)+.23*cos(10*a+9*t)
          const profile=scale*(1+.073*seam)
          const width=r*sin(a)*profile
          const edge=cos(a*3+phase)+.64*sin(5*a+part)+1.2*sin(71.82*Math.cos(a*2+phase))
          const jag=cutWeight*(edge*Math.min(1.48,r*.18)-inset)
          coords.push(x+nx*width-ny*jag,y+ny*width+nx*jag,z+d*cos(a)*profile)
          const patina=tone*(.84+.10*seam+.065*cos(a*3+phase))* (1-.32*Math.abs(cutWeight))
          colors.push(patina,.76*patina**1.25,.48*patina**1.45)
          uv.push(i/sides+phase,t*(major?1.5:.68)+.17*index)
        }
      }
      function join(start:number,end:number){
        for(let j=0;j<sides;j++){
          const a=start+j,b=end+j
          faces.push(a,a+1,b,a+1,b+1,b)
        }
      }
      for(let j=0;j<=rows;j++){
        ring(j/rows,1,0,1)
        if(j)join(first+(j-1)*stride,first+j*stride)
      }
      // A split end exposes a dark medullary cavity beneath the chipped cortex.
      for(const end of [0,1]){
        let from=first+end*rows*stride
        const broken=end?back:front
        for(const [scale,depth,tone] of broken?[[.68,.22,.93],[.5,1.3,.28],[.15,3,.09]]:[[.55,0,.98]]){
          const to=coords.length/3
          ring(end,scale,depth,tone)
          if(end)join(from,to);else join(to,from)
          from=to
        }
        const mid=coords.length/3
        const centre=new T.Vector3(),v=new T.Vector3()
        for(let j=0;j<sides;j++)centre.add(v.fromArray(coords,3*(from+j)))
        centre.divideScalar(sides)
        coords.push(centre.x,centre.y,centre.z);uv.push(.5,end);colors.push(...(broken?[.04,.02,.01]:[.8,.61,.41]))
        for(let j=0;j<sides;j++){
          if(end)faces.push(mid,from+j,from+j+1);else faces.push(mid,from+j+1,from+j)
        }
      }
      if(!major)continue
      // The seam follows the actual triangle surface, with a thin strip of
      // cooled charcoal either side of the light. It branches below the lip.
      function surface(row:number,offset:number){
        const j=Math.floor(offset),a=3*(first+row*stride+j)
        const p=new T.Vector3().fromArray(coords,a)
        p.lerp(new T.Vector3().fromArray(coords,a+3),offset-j)
        p.z+=.14
        return p
      }
      function vein(base:number,len:number,sign:number){
        let last:T.Vector3[]=[]
        for(let k=0;k<=len;k++){
          const row=front?base+k:rows-base-k
          const center=sides*(.5+.03*sin(row*1.72+phase)+.026*cos(row*.61+phase)+sign*k*.027)
          const size=sides*(1-k/(len+.01))*(sign?.011:.019)
          const now=[-1,-.38,.38,1].map(f=>surface(row,center+f*size))
          if(k)for(let band=0;band<3;band++){
            const light=band===1
            for(const p of [last[band],now[band],last[band+1],now[band],now[band+1],last[band+1]]){
              cracks.push(p.x,p.y,p.z)
              if(light)embers.push(1,.27+.13*sin(row),.037);else embers.push(.095,.023,.009)
            }
          }
          last=now
        }
      }
      vein(0,Math.ceil(rows*.64),0)
      vein(Math.floor(rows*.23),Math.floor(rows*.23),index%2?1:-1)
    }
    const body=new T.BufferGeometry(),lines=new T.BufferGeometry()
    const attr=(values:number[])=>new T.Float32BufferAttribute(values,3)
    body.setAttribute('position',attr(coords));body.setAttribute('color',attr(colors))
    body.setAttribute('uv',new T.Float32BufferAttribute(uv,2));body.setIndex(faces)
    lines.setAttribute('position',attr(cracks));lines.setAttribute('color',attr(embers))
    body.computeBoundingBox()
    const centre=body.boundingBox!.getCenter(new T.Vector3()),size=body.boundingBox!.getSize(new T.Vector3())
    const scale=(.86+.038*sin(phase))/size.y
    for(const g of [body,lines]){
      g.translate(-centre.x,-centre.y,-centre.z)
      g.scale(Math.min(.718/size.x,scale),scale,Math.min(.43/size.z,scale))
    }
    body.computeVertexNormals()
    const specimen=new T.Mesh(body,bone),inlay=new T.Mesh(lines,coal)
    specimen.name='relic-'+(index+1)
    inlay.name='fissure-'+(index+1)
    parent.add(specimen,inlay)
  }
}
