import * as T from 'three'
import data from './rome-osm.json'

export const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), pi=Math.PI, tau=2*pi
export const clamp=(n:number,a:number,b:number)=>Math.min(b,Math.max(a,n))
export const yaw=(p:T.Vector3,q:T.Vector3)=>Math.atan2(p.x-q.x,p.z-q.z)
export const along=(p:T.Vector3,a:number,dist:number,side=0)=>vec(p.x-Math.sin(a)*dist+Math.cos(a)*side,p.y,p.z-Math.cos(a)*dist-Math.sin(a)*side)
export function group(parent:T.Object3D,x=0,y=0,z=0){
  const g=new T.Group(); g.position.set(x,y,z);parent.add(g);return g
}
export function prng(seed:number){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function path(row:number[],start=0){
  const ps:T.Vector3[]=[]
  for(let i=start;i<row.length;i+=2)ps.push(vec(row[i]/10,0,row[i+1]/10))
  return ps
}
export class Track {
  lengths=[0]
  size=0
  constructor(public pts:T.Vector3[]){
    pts.slice(1).forEach((p,i)=>{this.size+=p.distanceTo(pts[i]);this.lengths.push(this.size)})
  }
  point(t:number){
    const i=Math.max(1,this.lengths.findIndex(n=>n>=clamp(t,0,this.size)))
    const a=this.lengths[i-1],b=this.lengths[i]
    return this.pts[i-1].clone().lerp(this.pts[i],clamp((t-a)/(b-a),0,1))
  }
  heading(t:number){return yaw(this.point(t-1),this.point(t+1))}
  nearest(x:number,z:number,at:number){
    let dist=Infinity, s=at
    for(let i=1;i<this.pts.length;i++){
      const end=this.lengths[i],start=this.lengths[i-1]
      if(end<at-12||start>at+12)continue
      const a=this.pts[i-1],b=this.pts[i],dx=b.x-a.x,dz=b.z-a.z
      const u=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz),0,1)
      const d=(x-a.x-dx*u)**2+(z-a.z-dz*u)**2
      if(d<dist){dist=d;s=start+(end-start)*u}
    }
    return {s,d:Math.sqrt(dist)}
  }
}
export const street=new Track([...path(data.route),vec(122,0,0),vec(97.5,0,0)])
export const district=(n:number)=>String(data.labels.filter(a=>Number(a[0])<=n).at(-1)?.[1]||'Roma')
export const oval=(t:number,a:number,b:number,y=0)=>vec(Math.cos(t)*a,y,Math.sin(t)*b)
export const passage=new Track([
  vec(97.5,0,0),vec(89,0,0),vec(59,-8,0),vec(51,-8,0),vec(48.35,-8,.43),vec(46.43,-8,1.66),vec(45.29,-8,3.54),
  ...Array.from({length:109},(_,i)=>oval((i+4)*pi/64,45,30,-8)),
  ...Array.from({length:81},(_,k)=>{
    const u=(k+1)/81
    return oval(pi*(1.75+1.25*u),45+45*u,30+42*u,-8+34*u)
  }),vec(-93,26,0)
])
export const rung=passage.lengths[115]
export const shards=Array.from({length:12},(_,i)=>16+i*(rung-21)/11)

function rock(){
  const n=256,a=new Uint8Array(n*n*4),rand=prng(78)
  for(let i=0;i<n*n;i++){
    const u=i%n/n,v=Math.floor(i/n)/n,x=u*tau,y=v*tau
    const layer=Math.sin(9*y+1.6*Math.sin(3*x)+.7*Math.sin(18*x))+Math.sin(7*y+Math.sin(2*x))+Math.sin(2*y+2*Math.cos(x))
    const col=clamp(216+layer*11+(rand()-.5)*47-(rand()<.015?61:0),0,255)
    a.set([col,col,col,255],i*4)
  }
  const m=new T.DataTexture(a,n,n);m.wrapS=m.wrapT=T.RepeatWrapping
  m.minFilter=T.LinearMipmapLinearFilter;m.magFilter=T.LinearFilter;m.generateMipmaps=true;m.needsUpdate=true
  return m
}
// Tile in metres so that a six-metre arch and a narrow parapet share a masonry scale.
function weathered(map:T.Texture,road=false,ancient=false){
  const mat=new T.MeshStandardMaterial({roughness:road?.37:.89,map,metalness:road?.24:0})
  mat.customProgramCacheKey=()=>road?'roma-asphalt':ancient?'roma-travertine':'roma-stone'
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 romanPoint;\n'+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
      vec4 pp=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        pp=instanceMatrix*pp;
      #endif
      romanPoint=(modelMatrix*pp).xyz;
    `)
    shader.fragmentShader='varying vec3 romanPoint;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      vec3 faceN=abs(normalize(cross(dFdx(romanPoint),dFdy(romanPoint))));
      vec2 uvRoman=faceN.y>.62?romanPoint.xz:(faceN.x>.66?romanPoint.zy:romanPoint.xy);
      vec2 textUV=uvRoman*vec2(.37,.52);
      float mineral=texture2D(map,textUV).r;
      float pits=texture2D(map,textUV*3.823).r;
      ${road?`
        float pool=smoothstep(.706,.935,texture2D(map,textUV*.34).r);
        diffuseColor.rgb*=(mineral*.57+pits*.46)*(.64+.49*pool);
        if(romanPoint.y>-.025&&abs(romanPoint.x)+abs(romanPoint.z)>102.){
          // Fine aggregate, compressed wheel scuffs and specular broken sky.
          float aggregate=texture2D(map,textUV*9.36).r;
          vec2 patched=uvRoman*vec2(.197,.288)+(mineral-.753)*.052;
          vec2 joint=abs(fract(patched)-.5);
          float seam=smoothstep(.479,.494,max(joint.x,joint.y));
          float flake=1.-smoothstep(.66,.823,aggregate*.62+pits*.38);
          float grazing=pow(1.-abs(normalize(cameraPosition-romanPoint).y),3.);
          diffuseColor.rgb*=1.14-.36*flake-.235*seam;
          totalEmissiveRadiance+=vec3(.039,.071,.104)*pool*(.21+grazing)*(.42+.64*aggregate);
        }
      `:`
        vec2 bond=uvRoman*vec2(1.48,3.8);
        bond.x+=.51*mod(floor(bond.y),2.);
        vec2 edge=abs(fract(bond+(pits-.8)*.038)-.5);
        vec2 bw=clamp(fwidth(bond)*1.5,.008,.17);
        float grout=max(smoothstep(.478-bw.x,.494+bw.x,edge.x),smoothstep(.451-bw.y,.491+bw.y,edge.y));
        float block=fract(sin(dot(floor(bond),vec2(12.,32.))) * 238.25);
        float contrast=1.-smoothstep(.015,.195,length(fwidth(bond)));
        diffuseColor.rgb*=mix(.9,1.04-.33*grout-.19*block,contrast)*mineral*mix(.78,1.12,pits);
      `}
    `)
    if(ancient)shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      // Eroded travertine, salt streaks, chips, and the archaeological floodlights.
      float rainRun=texture2D(map,uvRoman*vec2(.553,.028)).r;
      float age=texture2D(map,uvRoman*.156+rainRun*.055).r;
      float ironStain=1.-smoothstep(.565,.865,age*.62+rainRun*.38);
      float pores=1.-smoothstep(.697,.753,pits+mineral*.061);
      float baseDirt=1.-smoothstep(.15,3.8,romanPoint.y-.67*age);
      float arcadeY=mod(romanPoint.y+12.,12.);
      float underLedge=smoothstep(9.12,11.42,arcadeY);
      vec3 fadeStone=mix(vec3(1.,.945,.862),vec3(.409,.321,.287),ironStain);
      diffuseColor.rgb*=fadeStone*(1.-.43*pores-.29*baseDirt-.19*underLedge);
      vec2 ellipse=romanPoint.xz/vec2(94.,78.);
      float radius=length(ellipse);
      float phase=atan(ellipse.y,ellipse.x)*12.73239545;
      float col=abs(fract(phase)-.5);
      float ring=smoothstep(.916,.99,radius);
      float upward=exp(-col*col*(21.-arcadeY*.89));
      float wash=(.25+.75*upward)*exp(-.132*arcadeY);
      float amber=(.51+.27*cos(phase*1.564)+.21*cos(phase*3.13));
      totalEmissiveRadiance+=diffuseColor.rgb*vec3(3.43,1.45,.49)*wash*ring*(.781+amber*.81);
      totalEmissiveRadiance+=vec3(.613,.21,.048)*(1.-smoothstep(.026,.144,col))*exp(-arcadeY*1.18)*ring;
    `)
    if(road)shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
      roughnessFactor = .63 - pool*.426 + .053*(pits-.7);
    `)
  }
  return mat
}
function archivolt(){
  // Fifteen separate voussoirs. The tapered reveal opens into the vault below.
  const positions:number[]=[],uv:number[]=[],indices:number[]=[]
  for(let i=0;i<15;i++){
    const off=positions.length/3,reach=i===7?.64:.426+.047*Math.sin(4.56*i)
    for(const z of [-reach,.11])for(const out of [0,1])for(const a of [pi*i/15+.006,pi*(i+1)/15-.006]){
      positions.push((.347+.101*out)*Math.cos(a),(3.277+.652*out)*Math.sin(a),z)
      uv.push(a/pi,out)
    }
    for(const face of [[0,2,3,1],[4,5,7,6],[1,3,7,5],[0,4,6,2],[0,1,5,4],[2,6,7,3]]){
      const [a,b,c,d]=face.map(i=>off+i);indices.push(a,c,b,a,d,c)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(indices);const solid=geo.toNonIndexed();solid.computeVertexNormals();geo.dispose();return solid
}

function arch(){
  const p=new T.Shape()
  p.moveTo(-.5,0);p.lineTo(-.5,1);p.lineTo(.5,1);p.lineTo(.5,0)
  p.lineTo(.348,0);p.lineTo(.348,.568)
  for(let i=1;i<=16;i++)p.lineTo(.348*Math.cos(pi*i/16),.568+.279*Math.sin(pi*i/16))
  p.lineTo(-.348,0);p.closePath()
  return new T.ExtrudeGeometry(p,{bevelEnabled:false,depth:1}).translate(0,0,-.5)
}
// Planar rings form tapered sculpted surfaces, with a different section at each height.
function loft(rings:number[][],power:number,organic=false){
  const n=organic?48:32,vs:number[]=[],uv:number[]=[],idx:number[]=[]
  const edge=(x:number)=>Math.sign(x)*Math.abs(x)**power
  for(const [j,[y,rx,rz,offset]] of rings.entries())for(let i=0;i<n;i++){
    const t=i*tau/n,c=edge(Math.cos(t)),s=edge(Math.sin(t))
    let x=rx*c,z=offset+rz*s,h=y
    if(organic){
      const warp=Math.cos(t*3+y*17)*.009+Math.cos(t*7-y*11)*.006
      const socket=Math.exp(-((Math.abs(x)-.163)**2*175+(y-.127)**2*128))
      const cheek=Math.exp(-((Math.abs(x)-.263)**2*206+(y+.017)**2*449))
      x+=.027*Math.sin(y*5)+warp
      z+=warp+Math.max(s,0)*(.056*cheek-.106*socket+.024*Math.cos(x*46+y*4))
      h+=Math.sin(t*4+.7)*.016+Math.cos(t+y*14)*.008
    }
    vs.push(x,h,z);uv.push(i/n,j/(rings.length-1))
    if(j){
      const left=(j-1)*n+i,right=(j-1)*n+(i+1)%n
      idx.push(left,left+n,right+n,left,right+n,right)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vs,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(idx);geo.computeVertexNormals();return geo
}
function crowns(){
  const geo=new T.IcosahedronGeometry(.485,2),v=geo.attributes.position
  for(let i=0;i<v.count;i++){
    const x=v.getX(i),y=v.getY(i),z=v.getZ(i)
    const scale=.94+Math.sin(23*x+11*z)*Math.cos(22*y-6*x)*.196+Math.cos(13*z+y*18)*.124
    v.setXYZ(i,x*scale,y*scale,z*scale)
  }
  geo.computeVertexNormals();return geo
}
function contactMap(){
  const size=64,buf=new Uint8Array(size*size*4)
  for(let i=0;i<size*size;i++){
    const x=(i%64-31.5)/32,z=(Math.floor(i/64)-31.5)/32,d=Math.hypot(x,z)
    buf.set([255,255,255,Math.round(255*Math.max(0,1-d*d)**2.4)],i*4)
  }
  const t=new T.DataTexture(buf,size,size);t.magFilter=T.LinearFilter;t.needsUpdate=true
  return t
}
type Shape='voussoirs'|'box'|'arch'|'round'|'ball'|'cone'|'canopy'|'mask'|'auto'|'glass'|'pool'
type Finish='matte'|'light'|'stone'|'iron'|'wall'|'aged'|'wet'|'shade'|'sheen'
type Batch={geo:T.BufferGeometry;mat:T.Material;transforms:T.Matrix4[];colors:number[]}
export class Art{
  batches=new Map<T.Object3D,Map<string,Batch>>()
  shapes={voussoirs:archivolt(),box:new T.BoxGeometry(),round:new T.CylinderGeometry(.5,.5,1,14),ball:new T.SphereGeometry(.5,16,12),cone:new T.ConeGeometry(.5,1,9),arch:arch(),
    canopy:crowns(),pool:new T.PlaneGeometry().rotateX(-pi/2),
    auto:loft([[.191,.57,1.52,0],[.263,.77,1.859,.01],[.399,.851,1.964,0],[.611,.848,1.972,0],[.77,.835,1.91,.039],[.867,.781,1.776,.124],[.921,.758,1.423,.217],[.925,.003,.003,0]],.315),
    glass:loft([[.835,.773,1.43,.074],[1.028,.721,1.303,.18],[1.389,.633,.864,.254],[1.433,.61,.786,.276],[1.451,.021,.036,.33]],.421),
    mask:loft([[-.238,.01,.049,.186],[-.194,.164,.147,.206],[-.139,.221,.213,.169],[-.061,.267,.319,.07],[.011,.324,.351,.019],[.065,.366,.37,-.012],[.107,.354,.377,-.03],[.15,.343,.383,-.039],[.211,.368,.401,-.041],[.279,.394,.387,-.063],[.357,.389,.353,-.082],[.432,.35,.313,-.1],[.51,.263,.211,-.127],[.554,.162,.126,-.121],[.592,.012,.02,-.11]],.87,true)}
  stone=rock()
  contact=contactMap()
  mats={shade:new T.MeshBasicMaterial({map:this.contact,transparent:true,opacity:.83,depthWrite:false}),sheen:new T.MeshBasicMaterial({map:this.contact,transparent:true,opacity:.28,depthWrite:false,blending:T.AdditiveBlending}),light:new T.MeshBasicMaterial(),matte:new T.MeshStandardMaterial({roughness:.72}),iron:new T.MeshStandardMaterial({metalness:.5,roughness:.24}),stone:new T.MeshStandardMaterial({roughness:.96,map:this.stone}),wall:weathered(this.stone),aged:weathered(this.stone,false,true),wet:weathered(this.stone,true)}
  dummy=new T.Object3D()
  put(g:T.Object3D,shape:Shape,c:number,x:number,y:number,z:number,width:number,height:number,depth:number,ry=0,finish:Finish='matte',rx=0,rz=0){
    const k=shape+finish
    if(!this.batches.has(g))this.batches.set(g,new Map())
    const b=this.batches.get(g)!
    if(!b.has(k))b.set(k,{geo:this.shapes[shape],mat:this.mats[finish],transforms:[],colors:[]})
    const t=this.dummy;t.position.set(x,y,z);t.rotation.set(rx,ry,rz,'YXZ');t.scale.set(width,height,depth);t.updateMatrix()
    b.get(k)!.transforms.push(t.matrix.clone());b.get(k)!.colors.push(c)
  }
  box(g:T.Object3D,c:number,x:number,y:number,z:number,width:number,height:number,depth:number,ry=0,finish:Finish='matte',rx=0,rz=0){
    this.put(g,'box',c,x,y,z,width,height,depth,ry,finish,rx,rz)
  }
  rod(g:T.Object3D,p:T.Vector3,q:T.Vector3,d:number,c:number,finish:Finish='matte'){
    const mid=p.clone().lerp(q,.5)
    this.put(g,'round',c,mid.x,mid.y,mid.z,d,q.distanceTo(p),d,yaw(p,q),finish,-Math.atan2(Math.hypot(p.x-q.x,p.z-q.z),q.y-p.y))
  }
  flush(){
    for(const [g,b] of this.batches)for(const {geo,mat,transforms,colors} of b.values()){
      const mesh=new T.InstancedMesh(geo,mat,transforms.length)
      transforms.forEach((m,i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(colors[i]))})
      mesh.computeBoundingSphere();g.add(mesh)
    }
    this.batches.clear()
  }
}
// Street signs use original canvas-painted lettering. Geometry remains testable without a DOM.
export function sign(g:T.Object3D,text:string,x:number,y:number,z:number,width:number,height:number,ink='#ecf7f1',bg='#122827',angle=0){
  if(typeof document==='undefined')return
  const can=document.createElement('canvas'); can.width=768;can.height=Math.max(56,Math.round(768*height/width))
  const c=can.getContext('2d')!
  c.fillStyle=bg;c.fillRect(0,0,can.width,can.height);c.strokeStyle=ink;c.lineWidth=3;c.strokeRect(7,7,754,can.height-14)
  c.fillStyle=ink;c.font='bold '+Math.floor(can.height*.58)+'px system-ui';c.textAlign='center';c.textBaseline='middle'
  c.fillText(text,384,can.height*.47,708)
  const map=new T.CanvasTexture(can);map.colorSpace=T.SRGBColorSpace
  const plane=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map}))
  plane.position.set(x,y,z);plane.rotation.y=angle;g.add(plane)
}
export function halo(g:T.Object3D,c:number,x:number,y:number,z:number,w:number,h:number,alpha=.43){
  if(typeof document==='undefined')return
  const el=document.createElement('canvas');el.width=el.height=64
  const ctx=el.getContext('2d')!,grad=ctx.createRadialGradient(32,32,1,32,32,32)
  grad.addColorStop(0,'#ffffff');grad.addColorStop(.24,'#ffffff55');grad.addColorStop(1,'#ffffff00')
  ctx.fillStyle=grad;ctx.fillRect(0,0,64,64)
  const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(el),color:c,transparent:true,opacity:alpha,depthWrite:false,blending:T.AdditiveBlending}))
  s.position.set(x,y,z);s.scale.set(w,h,1);g.add(s)
}
export const products=[
  {name:'電 • SODA',color:0xe33b23},
  {name:'茶 • MATCHA',color:0x58a99a},
  {name:'米 • ONIGIRI',color:0xf0cd91}
]
function drink(g:T.Group,flavor:number){
  const cans:T.Matrix4[]=[]
  return {
    add(x:number,y:number,z:number,angle:number){
      const m=new T.Matrix4().makeRotationY(angle)
      m.setPosition(x,y,z);cans.push(m)
    },
    finish(){
      if(typeof document==='undefined'||!cans.length)return
      const can=document.createElement('canvas');can.width=512;can.height=320
      const c=can.getContext('2d')!
      c.fillStyle=flavor?'#19674e':'#bf2f12';c.fillRect(0,0,512,320)
      c.fillStyle=flavor?'#063e3c':'#802720'
      for(let i=0;i<11;i++){c.beginPath();c.arc(i*53,170+104*Math.sin(i),61,0,tau);c.fill()}
      c.fillStyle='#ffdfa3'
      for(let i=0;i<3;i++)c.fillRect(0,282+i*7,512,2)
      c.textAlign='center'
      for(let x=0;x<512;x+=256){
        c.font='900 110px system-ui';c.fillText(flavor?'茶':'電',x,153)
        c.font='900 32px system-ui';c.fillText(flavor?'MATCHA':'VOLT',x,207)
        c.font='600 15px monospace';c.fillText('ROMA · 240 ml',x,236)
      }
      const map=new T.CanvasTexture(can);map.colorSpace=T.SRGBColorSpace
      const geo=new T.CylinderGeometry(.0703,.0703,.235,18,1,true)
      const mesh=new T.InstancedMesh(geo,new T.MeshStandardMaterial({map,metalness:.22,roughness:.43}),cans.length)
      cans.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.computeBoundingSphere();g.add(mesh)
    }
  }
}

export function store(a:Art,g:T.Group){
  const box=a.box.bind(a),rnd=prng(562)
  box(g,0x243633,0,1.9,-6.2,12,4,.2);box(g,0x304341,0,1.9,6.2,12,4,.2)
  box(g,0x263336,0,3.8,0,12,.1,12.5,0,'stone')
  for(let k=-6;k<=6;k++){
    box(g,0x121f21,k,3.72,0,.029,.041,12.2)
    box(g,0x121f21,0,3.72,k,12.2,.041,.03)
  }
  for(const s of [-1,1]){
    for(let i=0;i<6;i++)a.rod(g,vec(s*(4.42+i*.082),3.48,-6.14),vec(s*(4.42+i*.082),3.48,6.12),.052,i===3?0x562e1e:0x212425,'iron')
    box(g,0x142324,s*1.89,.448,-4.76,.73,.96,.78)
    box(g,0x748e85,s*1.89,.964,-4.76,.78,.093,.82)
    box(g,0x182424,s*1.89,1.219,-4.76,.36,.49,.33)
    box(g,0x11151a,s*1.89,1.538,-4.76,.719,.542,.173,0,'matte',-.19)
    sign(g,s<0?'合計  ¥ 003':'EUR 03.00',s*1.89,1.552,-4.586,.623,.191,'#71c6a9','#142c21')
    for(let j=0;j<4;j++)box(g,0x73898d,s*1.89,.434+j*.081,-4.36,.42,.028,.023)
    for(let j=0;j<3;j++)box(g,0x391317,s*(3.28+j*.49),.335,-4.93,.36,.67,.59)
  }
  for(let i=-6;i<6;i++)for(let j=-6;j<6;j++)box(g,(i+j)%2?0x536861:0x9cad9d,i+.5,-.06,j+.5,.987,.12,.987,0,'wet')
  for(const s of [-1,1]){
    box(g,0x0e2830,6*s,1.9,0,.2,4,12.5)
    for(let i=-5;i<=5;i++){
      box(g,0x142627,s*5.58,1.3,i,.8,2.6,.96)
      box(g,0x34635f,s*5.19,1.3,i,.04,2.37,.85,0,'iron')
      box(g,0x8afce4,s*5.14,2.4,i,.04,.05,.79,0,'light')
      for(let j=0;j<5;j++){
        box(g,0xc0c8b9,s*5.08,.32+j*.4,i,.27,.03,.87)
        for(let l=-2;l<=2;l++)a.put(g,'round',[0xc54c23,0x71a47b,0xe4c89e,0x45736d][Math.floor(rnd()*4)],s*5.06,.49+j*.4,i+l*.154,.109,.29,.109)
      }
    }
    for(let i=0;i<5;i++){
      box(g,0x354041,s*2.7,3.63,i*2.5-5,.38,.15,1.95)
      box(g,i===2&&s<0?0x518c89:0xe6fff6,s*2.7,3.53,i*2.5-5,.29,.04,1.8,0,'light')
    }
    const l=new T.PointLight(s<0?0x6fffdb:0xffe6da,22,10,1.8);l.position.set(s*2.6,3,-.6);g.add(l)
    box(g,0x0b161b,s*3.48,1.36,-5.7,3.55,2.7,.45)
    sign(g,s<0?'深夜 24 • NIGHT':'ROMA • 03 17',s*3.42,2.4,-5.44,2.8,.4,'#ffb9a2','#461722')
    for(let k=0;k<8;k++)box(g,0x274947,s*3.5,.25+k*.25,-5.4,3.3,.19,.1)
  }
  sign(g,'出口    •    USCITA',0,3.04,-6.05,3.2,.58,'#baffdf','#144036')
  for(const s of [-1,1]){
    box(g,0x101b20,s*.76,1.32,-5.95,1.48,2.64,.12,0,'iron')
    box(g,0xaffff0,s*.723,1.1,-5.86,1.41,.039,.06,0,'light')
    box(g,0xddfdf4,s*.098,1.23,-5.78,.05,.58,.08,0,'iron')
  }
  for(const [i,p] of products.entries()){
    const x=(i-1)*3.25,wrap=drink(g,i)
    box(g,0x25383d,x,.45,0,1.8,.9,3.3)
    box(g,0x597369,x,.94,0,1.96,.11,3.42,0,'stone')
    for(const dir of [-1,1]){
      box(g,0x122127,x+dir*.932,.51,0,.061,.793,3.25)
      box(g,0x9aa79b,x+dir*.904,.73,0,.025,.18,3.25)
      box(g,0x4b5651,x+dir*.906,.96,0,.027,.059,3.31)
      box(g,0x192621,x+dir*.932,.26,0,.062,.032,3.24)
    }
    for(let j=-4;j<=4;j++)box(g,0x273c39,x+j*.214,.201,1.654,.146,.094,.021)
    for(let j=-2;j<=2;j++)box(g,0xc0ad8e,x+j*.379,.914,1.726,.228,.076,.021)
    box(g,0x132122,x,2.573,.06,2.34,.604,.102)
    box(g,p.color,x,.7,1.66,1.78,.12,.03,0,'light')
    sign(g,p.name,x,.48,1.67,1.5,.35,'#f8f2d6','#233033')
    sign(g,'0'+(i+1)+'   '+p.name,x,2.57,.14,2.26,.52,'#fff8dc','#2c3b3e')
    for(const s of [-1,1])a.rod(g,vec(x+s*.88,2.8,.12),vec(x+s*.88,3.78,.12),.018,0x647679)
    for(let u=-3;u<=3;u++)for(let v=-6;v<=6;v++){
      if(rnd()<.15)continue
      const px=x+u*.247,pz=v*.24
      if(i===2){
        a.put(g,'cone',p.color,px,1.121,pz,.264,.259,.214,0,'stone')
        box(g,0x1d3030,px,1.054,pz,.085,.133,.182)
      }else{
        a.put(g,'round',p.color,px,1.132,pz,.138,.26,.138,0,'iron')
        a.put(g,'round',0xd1d2c2,px,1.258,pz,.14,.012,.14)
        a.put(g,'round',0x1e2926,px,1.266,pz+.014,.032,.006,.048)
        wrap.add(px,1.132,pz,(rnd()-.5)*.81)
      }
    }
    wrap.finish();halo(g,p.color,x,1.33,1.26,.77,.77)
  }
}

// Intersections projected onto the route from the local OSM road polylines.
// Signals, lettering, murals, street furniture and lane paint are original set dressing.
const junctions=[56,151,405,488,695,818,1016,1149,1266,1371,1454,1510,1563,1662,1788,1863,2022,2165,2219,2277,2750,2864,2985,3096]
function crossroads(a:Art,chunk:(p:T.Vector3)=>T.Group,high:boolean){
  const put=a.put.bind(a),box=a.box.bind(a),rnd=prng(69981)
  for(const [i,d] of junctions.entries()){
    const mark=d-10,p=street.point(mark),h=street.heading(mark),g=chunk(p)
    const stop=along(p,h,-3.91)
    box(g,0xb6b8ad,stop.x,.011,stop.z,7.99,.007,.255,h,'wet')
    for(let stripe=-4;stripe<=4;stripe++){
      const u=along(p,h,0,stripe*.911)
      box(g,stripe%3===0?0xa2a298:0xaca99f,u.x,.014,u.z,.489,.006,3.54,h,'wet')
      if(high)for(let k=0;k<4;k++){
        const wear=along(u,h,(rnd()-.5)*3.2,(rnd()-.5)*.381)
        box(g,0x524e4b,wear.x,.018,wear.z,.055+rnd()*.075,.002,.171+rnd()*.451,h+.064*rnd())
      }
    }
    const s=i%2?1:-1
    const base=along(stop,h,0,s*4.86)
    put(g,'round',0x373d40,base.x,2.77,base.z,.176,5.54,.176,h,'iron')
    put(g,'round',0x232627,base.x,.59,base.z,.331,1.18,.331)
    const head=along(base,h,0,-s*1.567)
    a.rod(g,vec(base.x,5.453,base.z),vec(head.x,5.669,head.z),.14,0x393e3d)
    box(g,0x171817,head.x,5.157,head.z,.52,1.52,.392,h)
    const light=along(head,h,-.226),visor=along(head,h,-.421)
    for(let k=0;k<3;k++){
      const y=5.634-k*.468,active=k===(i%3===1?1:2)
      put(g,'round',active?(k===2?0x80eaba:0xffae42):0x260d12,light.x,y,light.z,.335,.106,.335,h,active?'light':'matte',pi/2)
      box(g,0x161b1f,visor.x,y+.194,visor.z,.422,.06,.432,h,'iron',-.142)
      if(active&&high){
        halo(g,k===2?0x68e9be:0xff9836,visor.x,y,visor.z,1.89,1.89,.38)
        put(g,'pool',k===2?0x45b489:0xd68132,light.x,.039,light.z,1.546,1,7.03,h,'sheen')
      }
    }
    if(i%3===0||i===8){
      const cross=along(stop,h,-14,-4.62*s),towards=along(cross,h,0,1.8*s)
      put(g,'round',0x66696b,cross.x,2.81,cross.z,.117,5.62,.117)
      box(g,0x454a52,towards.x,5.201,towards.z,4.52,1.01,.175,h,'iron')
      const face=along(towards,h,-.092)
      const km=Math.round((street.size-mark+14)/100)/10
      const value=km>=1?km.toFixed(1).replace('.',',')+' km':Math.round(km*1000)+' m'
      sign(g,'↑   COLOSSEO   '+value,face.x,5.2,face.z,4.423,.929,'#fcf1d8','#623a2a',h)
    }
    if(high&&i%2===0&&d<3060){
      const fence=along(p,h,-4.5,-4.739*s)
      for(let j=0;j<=4;j++){
        const post=along(fence,h,-j*1.219)
        put(g,'round',0x4f5655,post.x,.618,post.z,.084,1.037,.084,h,'iron')
        if(!j)continue
        const part=along(post,h,.609)
        box(g,0x70716c,part.x,1.118,part.z,.066,.056,1.271,h,'iron')
        box(g,0x454e4c,part.x,.32,part.z,.061,.041,1.271,h,'iron')
        for(const tilt of [-.559,.559])box(g,0x444c4c,part.x,.71,part.z,.033,.049,1.438,h,'iron',tilt)
      }
    }
  }
  for(const at of [311,893,1415,1967,2488,2873]){
    const p=street.point(at),h=street.heading(at),g=chunk(p)
    const booth=along(p,h,0,5.912)
    box(g,0x262e33,booth.x,2.959,booth.z,2.452,.166,5.26,h,'iron')
    box(g,0xe6b880,booth.x,2.834,booth.z,.14,.037,4.317,h,'light')
    for(const s of [-1,1]){
      const pillar=along(booth,h,s*2.186,.774)
      box(g,0x505150,pillar.x,1.563,pillar.z,.185,2.913,.17,h,'iron')
      const leg=along(booth,h,s*1.278)
      box(g,0x515352,leg.x,.372,leg.z,.49,.478,.128,h,'iron')
    }
    const back=along(booth,h,0,.849)
    box(g,0x293d44,back.x,1.687,back.z,.052,2.394,4.31,h,'iron')
    const seat=along(booth,h,0,.042)
    box(g,0x795b43,seat.x,.642,seat.z,.492,.114,3.29,h)
    const top=along(booth,h,-2.712)
    sign(g,'FERMATA  •  '+district(at).toUpperCase(),top.x,2.866,top.z,2.487,.451,'#16171a','#d5aa45',h)
    put(g,'pool',0xdd8941,booth.x,.134,booth.z,3.4,1,5.06,h,'sheen')
  }
}

// Find the outside direction of those OSM façade edges that actually face
// the carriageway. Skip rear walls, short segments and very tight passages.
function frontage(a:Art,g:T.Group,p:T.Vector3,q:T.Vector3,len:number,h:number,n:number,seed:number){
  const m=p.clone().lerp(q,.5)
  let d=21,signed=0
  for(let j=1;j<street.pts.length;j++){
    const u=street.pts[j-1],v=street.pts[j]
    const vx=v.x-u.x,vz=v.z-u.z
    const t=clamp(((m.x-u.x)*vx+(m.z-u.z)*vz)/(vx*vx+vz*vz),0,1)
    const x=u.x+t*vx-m.x,z=u.z+t*vz-m.z,ds=Math.hypot(x,z)
    if(ds<d){d=ds;signed=(x*(p.z-q.z)+z*(q.x-p.x))/len}
  }
  if(d<6||d>20||Math.abs(signed)<d*.72)return
  const side=Math.sign(signed),hd=yaw(p,q),box=a.box.bind(a),floor=h/n
  const slots=Math.max(1,Math.round(len/3.3)),w=len/slots
  const sill=along(m,hd,0,.09*side)
  box(g,0x695343,sill.x,.265,sill.z,.251,.53,len,hd,'wall')
  for(let i=0;i<slots;i++){
    const spot=along(p,hd,w*(i+.5),.179*side)
    if(i%4===seed%4){
      const door=along(spot,hd,0,.04*side)
      box(g,0x221f1c,door.x,1.522,door.z,.126,3.044,w*.698,hd)
      for(let k=0;k<10;k++){
        const panel=along(door,hd,0,.076*side)
        box(g,0x393c3a,panel.x,.19+.249*k,panel.z,.08,.23,w*.628,hd,'iron')
      }
      const canopy=along(spot,hd,0,.803*side)
      const fabric=[0x752f25,0x5e4936,0x385045][seed%3]
      box(g,fabric,canopy.x,3.141,canopy.z,2.01,.11,w*.984,hd,'matte',0,-side*.22)
      const brim=along(canopy,hd,0,.947*side)
      box(g,fabric,brim.x,2.817,brim.z,.069,.267,w*.986,hd)
      for(const sign of [-1,1]){
        const end=along(canopy,hd,sign*w*.391)
        box(g,0xd4b68b,end.x,3.209,end.z,2.01,.042,w*.062,hd,'matte',0,-side*.22)
      }
    }
    if((i+seed)%3===1||n<3)continue
    for(let k=1;k<Math.min(n,4);k+=2){
      const y=(k+.171)*floor,edge=along(spot,hd,0,.922*side),base=along(spot,hd,0,.361*side)
      box(g,0xac9082,base.x,y,base.z,1.3,.157,w*.728,hd,'stone')
      box(g,0x2d2925,edge.x,y+1.02,edge.z,.072,.062,w*.674,hd,'iron')
      for(let b=-3;b<=3;b++){
        const post=along(edge,hd,b*.107*w)
        box(g,0x343233,post.x,y+.53,post.z,.043,.996,.044,hd,'iron')
      }
      for(const s of [-1,1]){
        const end=along(base,hd,s*w*.326)
        box(g,0x2e3332,end.x,y+1.017,end.z,1.153,.068,.069,hd)
      }
    }
  }
}

export function city(a:Art,g:T.Group,high:boolean){
  const rnd=prng(1421),debris=prng(72133),box=a.box.bind(a)
  const plaster=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.8})
  plaster.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 vWall;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvWall=uv;')
    shader.fragmentShader='varying vec2 vWall;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 tile=fract(vWall);
      float y=tile.y;
      float w=abs(tile.x-.5);
      float rand=fract(sin(dot(floor(vWall),vec2(12.88,38.67)))*233.99);
      float style=fract(sin(dot(floor(vWall.x*vec2(.333,.125)),vec2(63.72,7.36)))*172.2);
      float openY=.79-.32*step(.74,style)*fract(7.*rand);
      if(w>.204&&w<.352&&y>.212&&y<.838&&style<.48){
        diffuseColor.rgb=mix(vec3(.019,.046,.039),vec3(.11,.151,.116),smoothstep(.15,.55,fract(y*27.)));
      }
      diffuseColor.rgb*=.71+.28*smoothstep(.01,.08,y);
      diffuseColor.rgb*=1.-.19*smoothstep(.89,.99,y);
      diffuseColor.rgb*=.86+.14*fract(4345.0*sin(dot(floor(vWall*135.),vec2(12.,73.))));
      if(w<.276 && y>.161 && y<.857){
        diffuseColor.rgb*=.58;
        if(y<.235)diffuseColor.rgb=vec3(.62,.54,.42);
        if(w<.21&&y>openY&&y<.804)diffuseColor.rgb=vec3(.21,.158,.092)*(.57+.41*smoothstep(.15,.46,fract(y*31.)));
        if(w<.199&&y>.239&&y<openY){
          diffuseColor.rgb=vec3(.011,.026,.038);
          if(rand>.835&&w>.012&&abs(y-.591)>.016){
            vec3 tint=mix(vec3(.74,.27,.055),vec3(.18,.42,.49),step(.963,rand));
            totalEmissiveRadiance+=tint*(.42+.47*step(.044,fract(w*9.+rand)))*smoothstep(.2,.78,y);
          }
          if(rand<.29&&w>.022)diffuseColor.rgb+=vec3(.016,.03,.046)*y;
          if(rand>.426&&rand<.756&&y<.349&&(fract(w*22.)<.26||y>.33))diffuseColor.rgb=vec3(.002,.003,.004);
        }
      }
      if(w<.34&&y>.155&&y<.177) diffuseColor.rgb*=1.6;
    `)
  }
  const chunks=new Map<string,T.Group>()
  function chunk(p:T.Vector3){
    const id=Math.floor(p.x/165)+':'+Math.floor(p.z/165)
    if(!chunks.has(id)){
      const c=group(g);c.name=id;chunks.set(id,c)
    }
    return chunks.get(id)!
  }
  const horizon=group(g);storm(horizon,high)
  const walls=new Map<T.Group,{vs:number[];uv:number[];rgb:number[]}>()
  for(const row of data.buildings){
    const points=path(row,1),h=row[0]||Math.floor(rnd()*5+3)*3.25
    const base=chunk(points[0])
    if(!walls.has(base))walls.set(base,{vs:[],uv:[],rgb:[]})
    const {vs,uv,rgb}=walls.get(base)!
    const palette=[0xbb8766,0xc79f70,0xb7b9b3,0xba7650,0x92755e,0xb6ab99],tint=new T.Color(palette[Math.floor(rnd()*palette.length)]),shift=Math.floor(rnd()*25)
    for(let i=0;i<points.length;i++){
      const p=points[i],q=points[(i+1)%points.length],len=p.distanceTo(q)
      if(len<.08)continue
      const x=Math.max(1,Math.round(len/3.3))+shift,n=Math.max(1,Math.round(h/3.35))
      vs.push(p.x,0,p.z,q.x,0,q.z,p.x,h,p.z,q.x,h,q.z,p.x,h,p.z,q.x,0,q.z)
      uv.push(shift,0,x,0,shift,n,x,n,shift,n,x,0)
      for(let j=0;j<6;j++)rgb.push(tint.r,tint.g,tint.b)
      if(len<2)continue
      const hd=yaw(p,q),mid=p.clone().lerp(q,.5)
      box(base,0x756861,mid.x,h,mid.z,.75,.49,len+.33,hd,'stone')
      if(high&&len>5&&len<124&&h>5)frontage(a,base,p,q,len,h,n,shift)
      if(high&&len>5)box(base,0x645951,mid.x,3.8,mid.z,.4,.32,len+.15,hd,'stone')
    }
    // Roof accessories are scenery. Their placement is independent of surveyed OSM metadata.
    if(high&&h>8&&points.length>=4){
      const top=points[0].clone().lerp(points[1],.3),hd=yaw(points[0],points[1])
      box(base,0x80695f,top.x,h+.58,top.z,.74,1.28,.88,hd,'wall')
      box(base,0x473a34,top.x,h+1.24,top.z,1.02,.16,1.04,hd)
      if(shift%4===0){
        const pole=points[2]
        a.rod(base,vec(pole.x,h,pole.z),vec(pole.x,h+4.4,pole.z),.067,0x25231f)
        for(let l=0;l<3;l++)box(base,0x212327,pole.x,h+3.4+l*.38,pole.z,.05,.04,1.87-l*.38,hd)
      }
    }
    const idx=T.ShapeUtils.triangulateShape(points.map(p=>new T.Vector2(p.x,p.z)),[])
    for(const f of idx)for(const i of f){vs.push(points[i].x,h,points[i].z);uv.push(0,0);rgb.push(.21,.105,.068)}
  }
  for(const [ch,{vs,uv,rgb}] of walls){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(vs,3));geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.computeVertexNormals();ch.add(new T.Mesh(geo,plaster))
  }
  // Cobbles and basalt road beds. Keep the sky clear above the underground set.
  for(const ch of chunks.values()){
    const [x,z]=ch.name.split(':').map(Number)
    const p=vec((x+.5)*165,0,(z+.5)*165)
    if(p.length()>235)box(ch,0x383c42,p.x,-.24,p.z,165,.32,165,0,'stone')
  }
  for(const row of data.roads){
    const ps=path(row,1)
    ps.slice(1).forEach((q,i)=>{
      const p=ps[i],m=p.clone().lerp(q,.5),len=p.distanceTo(q)
      if(m.length()<105||len<.15)return
      const ch=chunk(m)
      box(ch,0x3e454d,m.x,-.107+rnd()*.006,m.z,row[0],.15,len+1.54,yaw(p,q),'stone')
    })
  }
  // Offset both sides along the angle bisector. Keep the surveyed track for
  // navigation, but skip sub-curb-length kinks when tessellating pavement.
  const lining=street.pts.filter((p,i,ps)=>i===0||i===ps.length-1||p.distanceTo(ps[i-1])>2)
  const sections=lining.map((p,i,ps)=>{
    const a=yaw(ps[i-1]??p,i?p:ps[1])
    const b=ps[i+1]?yaw(p,ps[i+1]):a
    const turn=Math.atan2(Math.sin(b-a),Math.cos(b-a))*.5
    return (offset:number)=>along(p,a+turn,0,offset/Math.max(.5,Math.cos(turn)))
  })
  lining.slice(1).forEach((q,i)=>{
    const p=lining[i],m=p.clone().lerp(q,.5),ch=chunk(m),len=p.distanceTo(q),hd=yaw(p,q)
    box(ch,0x393e47,m.x,-.056-i*.00005,m.z,9,.108,len+4.5,hd,'wet')
    for(const side of [-1,1]){
      const strip=(offset:number,width:number,y:number,h:number,c:number,finish:Finish)=>{
        const start=sections[i](side*offset),end=sections[i+1](side*offset)
        const center=start.clone().lerp(end,.5),length=start.distanceTo(end)
        box(ch,c,center.x,y,center.z,width,h,length+.035,hd,finish)
        return {start,length}
      }
      strip(4.64,.45,.052,.18,0x716a5f,'stone')
      const walk=strip(6.11,2.52,.026-i*.00003,.187,0x625e60,'wet')
      for(let f=.1;f<walk.length;f+=1.17){
        const edge=along(walk.start,hd,f)
        box(ch,0x312c29,edge.x,.123,edge.z,2.44,.006,.02,hd,'stone')
      }
      strip(4.22,.075,.002,.002,0xb19d83,'matte')
    }
  })
  for(let d=0;d<street.size-5;d+=6){
    const p=street.point(d),hd=street.heading(d),ch=chunk(p)
    const clear=junctions.every(c=>Math.abs(c-11-d)>5.27)
    const marker=along(p,hd,0,-.55)
    if(clear)box(ch,0xb5b0a3,marker.x,.008,marker.z,.116,.008,2.286,hd,'wet')
    if(clear&&d%24===0)for(const s of [-1,1]){
      const tip=along(p,hd,0,.22*s)
      box(ch,0xb5a482,tip.x,.02,tip.z,.073,.006,.87,hd+s*.512,'wet')
    }
    if(high){
      const curbside=debris()>.5?1:-1
      for(let j=0;j<4;j++){
        const point=along(p,hd,debris()*4.6,(3.7+.66*debris())*curbside)
        const paper=debris()>.87
        box(ch,paper?0xa9a18b:[0x664a26,0x987944,0x52382a][j%3],point.x,.021+debris()*.005,point.z,paper?.154:.054,.009,paper?.217:.113,debris()*pi,'stone',.026,.061)
      }
      if(clear&&d%24===0){
        const grille=along(p,hd,0,3.8*curbside)
        box(ch,0x1e1e21,grille.x,.015,grille.z,.56,.035,.94,hd,'iron')
        for(let l=-4;l<=4;l++){
          const bar=along(grille,hd,l*.092)
          box(ch,0x615044,bar.x,.034,bar.z,.48,.015,.029,hd,'iron')
        }
      }
      if(d%42===0&&d<3060){
        const point=along(p,hd,0,5.63*curbside)
        a.put(ch,'round',0x222522,point.x,.66,point.z,.531,1,.531,hd,'iron')
        a.put(ch,'round',0x65655a,point.x,1.14,point.z,.57,.125,.57,hd,'iron')
        a.put(ch,'round',0x121417,point.x,1.21,point.z,.412,.028,.412,hd)
        for(let j=0;j<3;j++){
          const sack=along(point,hd,.51+.42*j,(debris()-.5)*.381)
          a.put(ch,'canopy',0x191a1b,sack.x,.37,sack.z,.5,.5,.55,j,'iron')
          a.put(ch,'cone',0x191a1b,sack.x,.61,sack.z,.164,.174,.164,0,'iron',pi)
        }
      }
    }
    if(clear&&d%72===0){
      const cover=along(p,hd,0,1.091)
      a.put(ch,'round',0x1b2022,cover.x,.014,cover.z,.721,.021,.721,hd,'iron')
      a.put(ch,'round',0x59534a,cover.x,.026,cover.z,.657,.009,.657,hd,'iron')
      if(high)for(let k=0;k<8;k++){
        const line=along(cover,hd,(k-3.5)*.069)
        box(ch,0x292d2f,line.x,.034,line.z,.531-.017*(k-3.5)**2,.007,.031,hd)
      }
    }
    if(d%30!==0)continue
    const side=(d%60?1:-1),post=along(p,hd,0,side*4.64)
    const lamp=along(p,hd,0,side*3.47)
    a.put(ch,'round',0x272d2c,post.x,3.4,post.z,.16,6.8,.16)
    a.put(ch,'round',0x343737,post.x,.47,post.z,.37,.94,.37)
    a.rod(ch,vec(post.x,6.79,post.z),vec(lamp.x,6.59,lamp.z),.14,0x222325)
    box(ch,0x22252c,lamp.x,6.62,lamp.z,.78,.27,.39,hd)
    box(ch,0xffdb9c,lamp.x,6.45,lamp.z,.7,.08,.36,hd,'light')
    if(high){
      halo(ch,0xff9f47,lamp.x,6.39,lamp.z,7,5,.54)
      a.put(ch,'pool',0xf48533,lamp.x,.042,lamp.z,9.12,1,13.4,hd,'sheen')
      a.put(ch,'pool',0xf5ab46,lamp.x,.044,lamp.z,.36,1,5.22,hd,'sheen')
      for(let j=0;j<3;j++)a.put(ch,'round',0x65584d,post.x,.94+.15*j,post.z,.218,.048,.218,0,'iron')
    }
    if(d%180===0&&d<2950){
      const ad=along(p,hd,2.7,5.72*side),ang=hd+side*.497,front=along(ad,ang,-.086)
      const title=['CINE · XVII','SCENA 02','ULTIMA CORSA','LIMEN','NOTTE 24'][Math.floor(d/180)%5]
      box(ch,0x161b1f,ad.x,1.47,ad.z,1.61,2.69,.13,ang)
      box(ch,0x75716a,ad.x,.191,ad.z,1.84,.388,.52,ang,'iron')
      sign(ch,title,front.x,2.42,front.z,1.38,.372,'#ead196','#1a2929',ang)
      sign(ch,'03  ·  17',front.x,.673,front.z,1.38,.29,'#c7c498','#381f20',ang)
      for(let j=0;j<11;j++){
        const r=along(ad,ang,-.093,(j-5)*.112)
        box(ch,0x977041,r.x,1.449,r.z,.069,1.25-.52*Math.abs(Math.sin(j*.83)),.035,ang,'light')
      }
    }
    if(d%90===0){
      const tree=along(p,hd,0,-side*5.25)
      a.put(ch,'round',0x523322,tree.x,4.55,tree.z,.43,9.1,.43,0,'stone')
      for(let j=0;j<(high?22:9);j++){
        const dx=rnd()*7-3.5,dz=rnd()*7-3.5,top=vec(tree.x+dx,8.5+rnd()*2.2,tree.z+dz)
        a.rod(ch,vec(tree.x,6.6,tree.z),top,.15,0x352e27)
        a.put(ch,'canopy',j%3?0x263e2d:0x374733,top.x,top.y,top.z,2.98,1.36,3.36,j*2.15,'stone')
      }
    }
    if(clear&&d%60&&high){
      const car=along(p,hd,0,-side*3.44),carTint=[0x243847,0x913930,0x7d7a71][Math.floor(rnd()*3)]
      a.put(ch,'pool',0x050408,car.x,.015,car.z,3.7,1,7.44,hd,'shade')
      a.put(ch,'auto',carTint,car.x,0,car.z,1,1,1,hd,'iron')
      a.put(ch,'glass',0x172b33,car.x,0,car.z,1,1,1,hd,'iron')
      const roof=along(car,hd,-.286)
      a.put(ch,'ball',carTint,roof.x,1.435,roof.z,1.41,.148,1.984,hd,'iron')
      const brake=along(car,hd,-1.099)
      box(ch,0xb9331d,brake.x,1.347,brake.z,.37,.036,.065,hd,'light')
      const r=along(car,hd,.81)
      a.rod(ch,vec(r.x,1.48,r.z),vec(r.x+.136,1.731,r.z),.016,0x181819)
      for(const sideX of [-1,1]){
        for(let l=-1;l<=1;l++){
          const column=along(car,hd,l*1.116-.195,sideX*.674)
          box(ch,carTint,column.x,1.161,column.z,.061,.69,.08,hd,'iron',l*-.65,sideX*.197)
        }
        const wing=along(car,hd,.84,sideX*.793)
        box(ch,carTint,wing.x,.986,wing.z,.246,.13,.211,hd)
        const bumper=along(car,hd,sideX*1.958)
        box(ch,0x151618,bumper.x,.36,bumper.z,1.72,.133,.16,hd)
        box(ch,0xf6e6c1,bumper.x,.58,bumper.z,.408,.113,.029,hd)
        box(ch,0x1e2120,bumper.x,.89,bumper.z,1.63,.036,.022,hd)
        for(const sideZ of [-1,1]){
          const handle=along(car,hd,.53*sideZ-.33,.824*sideX)
          box(ch,0xada6a4,handle.x,.724,handle.z,.046,.038,.193,hd,'iron')
          const tire=along(car,hd,1.22*sideZ,.775*sideX)
          a.put(ch,'round',0x161617,tire.x,.33,tire.z,.6,.23,.6,hd+pi/2,'matte',pi/2)
          const hub=along(car,hd,1.22*sideZ,.879*sideX)
          a.put(ch,'round',0x716d66,hub.x,.33,hub.z,.376,.047,.376,hd+pi/2,'iron',pi/2)
          a.put(ch,'round',0x282728,hub.x,.33,hub.z,.25,.053,.25,hd+pi/2,'iron',pi/2)
          const light=along(car,hd,1.927*sideZ,.53*sideX)
          box(ch,sideZ>0?0x877860:0x83231d,light.x,.67,light.z,.364,.118,.049,hd-.25*sideX*sideZ,'light')
          box(ch,sideZ>0?0x969187:0xde3316,light.x,.712,light.z,.328,.016,.065,hd-.25*sideX*sideZ,'light')
        }
      }
    }
  }
  crossroads(a,chunk,high)
  for(const [t,name] of data.labels){
    const p=street.point(Number(t)+5),hd=street.heading(Number(t)+5),signPos=along(p,hd,0,-3.65)
    const ch=chunk(signPos)
    box(ch,0x595955,signPos.x,3.051,signPos.z,3.613,.677,.121,hd,'iron')
    a.put(ch,'round',0x5d615b,signPos.x,1.68,signPos.z,.09,3.36,.09)
    const face=along(signPos,hd,-.082)
    sign(ch,String(name),face.x,3.05,face.z,3.48,.57,'#20211a','#d7d0bc',hd)
  }
  // Umbrella pines and low parapets frame the foot of the amphitheatre.
  for(let i=0;i<32;i++){
    const t=i*tau/32
    if(i===0||i>29||i===1)continue
    const base=oval(t,122+debris()*22,108+debris()*22),ch=chunk(base)
    const h=7.1+3.46*debris(),tip=vec(base.x+.73*debris(),h,base.z+.92*debris())
    a.rod(ch,base,tip,.575,0x44352c,'stone')
    a.put(ch,'pool',0x0d1113,base.x,.021,base.z,5.51,1,5.8,0,'shade')
    for(let j=0;j<(high?17:8);j++){
      const branch=vec(tip.x+(debris()-.5)*7.84,h+.31+debris()*1.62,tip.z+(debris()-.5)*7.84)
      a.rod(ch,tip,branch,.144,0x403128,'stone')
      a.put(ch,'canopy',j%3?0x182a22:0x303d29,branch.x,branch.y,branch.z,4.1,1.63,3.91,j*.81,'stone')
    }
  }
  for(const side of [-1,1]){
    for(let i=0;i<33;i++){
      const d=street.size-5-i*2.39
      const p=along(street.point(d),street.heading(d),0,side*6.97)
      a.put(chunk(p),'round',0x493d35,p.x,.517,p.z,.12,1.037,.12)
      a.put(chunk(p),'ball',0x756052,p.x,1.061,p.z,.181,.181,.181)
      if(!i)continue
      const q=along(street.point(d+2.39),street.heading(d+2.39),0,side*6.97)
      const mid=p.clone().lerp(q,.5)
      mid.y=.597;p.y=q.y=.962
      a.rod(chunk(p),p,mid,.029,0x342d2a);a.rod(chunk(p),mid,q,.029,0x342d2a)
    }
  }
  const porta=street.point(1748),ang=street.heading(1748),wall=chunk(porta)
  a.put(wall,'arch',0xd1a88a,porta.x,0,porta.z,13,13,5,ang,'stone')
  for(const s of [-1,1]){
    const p=along(porta,ang,0,18*s)
    box(wall,0x8c5344,p.x,5,p.z,23,10,3.5,ang,'stone')
    a.put(wall,'round',0x935447,p.x,7,p.z,10,14,10,0,'stone')
    for(let k=0;k<11;k++)box(wall,0x965843,p.x+(k-5)*2*Math.cos(ang),10.57,p.z-(k-5)*2*Math.sin(ang),1.2,1.27,3,ang,'stone')
  }
  return (pos:T.Vector3)=>{
    horizon.visible=pos.length()>377
    for(const ch of chunks.values()){
      const [x,z]=ch.name.split(':').map(Number)
      ch.visible=Math.hypot((x+.5)*165-pos.x,(z+.5)*165-pos.z)<(high?396:281)
    }
  }
}

// Procedural storm canopy. It moves only with the view orientation, never with scene translation.
function storm(g:T.Group,high:boolean){
  if(typeof document==='undefined')return
  const can=document.createElement('canvas'),n=can.width=high?1536:768,h=can.height=n/2
  const c=can.getContext('2d')!,rng=prng(3142)
  const dusk=c.createLinearGradient(0,.15*h,0,.53*h)
  dusk.addColorStop(0,'#060d18');dusk.addColorStop(.59,'#121e30')
  dusk.addColorStop(.87,'#364152');dusk.addColorStop(.97,'#795445');dusk.addColorStop(1,'#263244')
  c.fillStyle=dusk;c.fillRect(0,0,n,h)
  const x=.924*n,y=.409*h
  for(const copy of [x,x-n]){
    const moon=c.createRadialGradient(copy,y,1,copy,y,h*.27)
    moon.addColorStop(0,'#ffe9c9');moon.addColorStop(.079,'#e1dbb8')
    moon.addColorStop(.084,'#bcd5ef99');moon.addColorStop(.38,'#9cc8ff48');moon.addColorStop(1,'#577ab500')
    c.fillStyle=moon;c.fillRect(0,0,n,h)
  }
  for(let i=0;i<38;i++){
    const u=rng()*n,v=h*(.257+rng()*.233)
    for(let j=0;j<68;j++){
      const dx=u+(rng()-.5)*h*.52,dy=v+(rng()-.5)*h*.028,r=(.022+.077*rng())*h
      const xx=(dx+n)%n
      const cloud=c.createRadialGradient(0,0,.1,0,0,1)
      cloud.addColorStop(0,j%8?'#07122130':'#97a5bc35');cloud.addColorStop(1,'#08101b00')
      for(const px of [xx,xx>n/2?xx-n:xx+n]){
        if(px< -r||px>n+r)continue
        c.save();c.translate(px,dy);c.scale(r,r*.218);c.fillStyle=cloud;c.fillRect(-1,-1,2,2);c.restore()
      }
    }
  }
  const map=new T.CanvasTexture(can);map.colorSpace=T.SRGBColorSpace
  const mat=new T.MeshBasicMaterial({map,fog:false,side:T.BackSide,depthWrite:false})
  mat.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\ngl_Position = projectionMatrix * vec4(mat3(viewMatrix)*transformed,1.0);')
  }
  const dome=new T.Mesh(new T.SphereGeometry(299,64,32),mat);dome.frustumCulled=false;dome.renderOrder=-9999;g.add(dome)
}

// The western skyline is theatrical scenery outside the OSM road corridor.
function vista(a:Art,g:T.Group,high:boolean){
  const r=prng(404),box=a.box.bind(a)
  const plaster=[0x805448,0x76504a,0x8c6955,0xa57455,0x4c4947,0x544235]
  const row=(x:number,z:number,ang:number,w:number,h:number,depth:number,detail:boolean)=>{
    const origin=vec(x,0,z),base=plaster[Math.floor(r()*plaster.length)]
    const piece=(side:number,dy:number,d:number,width:number,height:number,thick:number,col:number,finish:Finish='matte')=>{
      const b=along(origin,ang,depth/2+d,side)
      box(g,col,b.x,dy,b.z,width,height,thick,ang,finish)
    }
    box(g,base,x,h/2-.16,z,w,h,depth,ang,'wall')
    box(g,0x302b2f,x,h,z,w+.59,.33,depth+.57,ang)
    box(g,0xa18b77,x,h+.19,z,w+.81,.1,depth+.76,ang)
    box(g,0x614337,x+.7,h+1.24,z,3.8,2.4,4.7,ang,'wall')
    box(g,0x2d2627,x+.7,h+2.52,z,4.1,.2,4.9,ang)
    const offset=r()*w*.36
    piece(offset,h+1,-2,.79,2,.75,0x715249,'wall')
    piece(offset,h+2.13,-2,1.1,.22,1.1,0x3b342f)
    if(r()>.46){
      piece(-1,h+3,-2,.068,6,.067,0x252731)
      for(let j=0;j<4;j++)piece(-1,h+5.9-j*.38,-2,1.4+j*.34,.068,.075,0x1e1f29)
      if(r()>.46)piece(-1,h+6.03,-2,.15,.13,.15,0xc93215,'light')
    }
    const floors=Math.floor(h/3.3),bays=Math.floor(w/3.1)
    for(let f=0;f<floors;f++){
      const y=h-2.2-3.23*f
      if(detail||f===0)piece(0,y-1.42,.09,w+.14,.164,.25,0x92725f,'stone')
      for(let j=0;j<bays;j++){
        const s=(j+.5)*w/bays-w/2
        const lit=r(),light=lit>.851?(lit>.961?0x758890:lit>.918?0xcb8140:0x805039):0x11161e
        piece(s,y,.021,1.29,1.91,.094,light,'light')
        if(!detail)continue
        piece(s,y+1.041,.097,1.62,.147,.31,0xac8467)
        piece(s,y-.995,.165,1.51,.19,.39,0x91786a)
        piece(s,y,.094,.084,1.94,.04,0x251d1b)
        piece(s,y+.29,.095,1.29,.061,.041,0x241d19)
        for(const sign of [-1,1])piece(s+sign*.865,y,.07,.39,1.838,.155,0x222d29)
        if((j+f)%4===1){
          piece(s,y-.914,.438,2.31,.14,.93,0x8e7565)
          piece(s,y-.324,.85,2.29,.059,.067,0x232125)
          for(let l=-3;l<=3;l++)piece(s+l*.353,y-.63,.84,.042,.59,.042,0x1d1b20)
        }
      }
    }
  }
  for(let i=5;i<38;i++){
    if(Math.abs(i-21)<4)continue
    const t=tau*i/42,d=155+r()*24
    row(Math.cos(t)*d,Math.sin(t)*d,pi/2-t,17+r()*6,13+r()*18,17,false)
  }
  for(const sign of [-1,1]){
    for(let i=0;i<5;i++){
      const x=-107-20*i,z=sign*(26+4*r())
      row(x,z,sign>0?0:pi,18.3,18+r()*14,15,high&&i<4)
    }
    for(let i=0;i<4;i++)row(-183-r()*14,sign*(11+i*23),-pi/2,20,19+r()*16,15,high&&i<2)
    for(let i=0;i<5;i++){
      const x=-112-14*i,z=sign*14.37
      const glare=0xff9951
      a.rod(g,vec(x,0,z),vec(x,6.65,z),.148,0x241d1c)
      a.put(g,'round',glare,x,6.68,z,.58,.41,.58,0,'light')
      a.put(g,'pool',0xfe791c,x,.021,z,8,1,8,0,'sheen')
      halo(g,glare,x,6.73,z,4.5,4.5,.57)
    }
  }
  // Suspended wires between the two rows of façades.
  for(let i=0;i<5;i++){
    const x=-108-i*14
    for(let l=0;l<12;l++){
      const cable=(k:number)=>vec(x+Math.sin(k/12*pi),11+i%2*4-2.71*Math.sin(k*pi/12),-21+3.5*k)
      a.rod(g,cable(l),cable(l+1),.036,0x16181d)
    }
  }
  // Front of the landing building faces the last gallery of the Colosseum.
  for(let f=0;f<4;f++){
    const h=f*3.47+2.16
    box(g,0xb5967c,-136.35,h-1.21,0,.39,.245,24,0,'stone')
    for(let j=-3;j<=3;j++){
      const z=3.1*j
      box(g,0x443329,-136.42,h,z,.235,2.43,1.79)
      box(g,r()>.79?0x996543:0x101b23,-136.26,h,z,.082,2.12,1.41,0,'light')
      box(g,0x251d19,-136.2,h,z,.04,2.14,.093)
      box(g,0x261f20,-136.19,h+.349,z,.05,.101,1.47)
      box(g,0xb09070,-136.16,h+1.2,z,.49,.204,1.93,0,'stone')
      if(j%2){
        box(g,0x7d695b,-135.88,h-1.13,z,1.31,.18,2.24,0,'wall')
        box(g,0x181818,-135.32,h-.29,z,.06,.076,2.32)
        for(let l=-4;l<=4;l++)box(g,0x191817,-135.32,h-.71,z+l*.273,.047,.861,.048)
      }
    }
  }
}
function piazza(a:Art,g:T.Group,high:boolean){
  const r=prng(2010),box=a.box.bind(a)
  // Ruined precinct walls rendered as uneven courses of individually fractured blocks.
  const stone=[0x645346,0x806c57,0x563e31,0xb09272,0x5c4b38,0x836452]
  for(const sign of [-1,1]){
    for(let j=0;j<6;j++){
      const origin=vec(105+9.2*j,0,sign*(13+r()*10)),angle=pi/2+sign*r()*.77
      box(g,0x373a28,origin.x,.032,origin.z,7.621,.173,6.45,angle,'stone')
      a.put(g,'pool',0x09090d,origin.x,.164,origin.z,12,1,7.1,angle,'shade')
      for(let m=-4;m<=4;m++){
        const count=Math.floor(2+4*r())
        for(let l=0;l<count;l++){
          const q=along(origin,angle,r()*.12,m*.805)
          box(g,stone[Math.floor(r()*6)],q.x,.33+l*.433,q.z,.776+r()*.053,.419,.83,angle+r()*.08,'wall',r()*.034,r()*.043)
        }
      }
      const shaft=along(origin,angle,1.51,1.37),height=(j%3===0?4.1:1)+r()*3.26
      box(g,0x7d6858,shaft.x,.278,shaft.z,1.696,.539,1.69,angle,'wall')
      const drum=Math.ceil(height/.76)
      for(let i=0;i<drum;i++){
        const d=1.16-.024*i
        a.put(g,'round',i%2?0xa38564:0x9a8064,shaft.x+r()*.053,.876+.758*i,shaft.z,d,.749,d,angle,'wall',r()*.055)
      }
      if(high&&j%3===1){
        const p=along(origin,angle,-2,2)
        a.put(g,'round',0x75634e,p.x,.625,p.z,1.03,4.12,1.03,angle,'wall',pi*.493)
      }
      for(let i=0;i<(high?25:9);i++){
        const q=along(origin,angle,(r()-.5)*5.87,(r()-.5)*7.391),w=.19+r()*.428
        box(g,stone[Math.floor(r()*6)],q.x,.123,q.z,w,.12+r()*.403,w*.752,r()*pi,'stone',.31*r(),r()*.66)
      }
      if(high){
        for(let i=0;i<33;i++){
          const q=along(origin,angle,(r()-.5)*5.77,(r()-.5)*6.731)
          a.put(g,'cone',i%2?0x393e24:0x495332,q.x,.273,q.z,.193,.2+.43*r(),.136,r()*pi,'matte',r()*.63)
        }
      }
    }
    // A row of period lamps and low stone steps leading toward the outer ring.
    for(let i=0;i<7;i++){
      const x=101+8.8*i,z=9.27*sign,h=4.78
      a.put(g,'round',0x302a2a,x,.47,z,.453,.97,.453)
      a.put(g,'round',0x241e1b,x,h/2,z,.138,h,.138)
      for(const y of [.866,1.12,h-.18,h])a.put(g,'round',0x5e4934,x,y,z,.306,.093,.306)
      box(g,0xffd798,x,h+.414,z,.475,.817,.475,0,'light')
      for(const d of [-1,1])for(const e of [-1,1])box(g,0x201c1a,x+d*.241,h+.428,z+e*.241,.038,.862,.038)
      a.put(g,'cone',0x231e21,x,h+1.09,z,.939,.491,.939)
      halo(g,0xffac5d,x,h+.45,z,3.8,4.34,.66)
      a.put(g,'pool',0xfe863a,x,.037,z,6.213,1,7.68,0,'sheen')
    }
    for(let i=0;i<4;i++)box(g,0x766856,98.77+i*.478,.713-i*.197,sign*19,.49,1.1,21,0,'wall')
  }
}

export function amphitheatre(a:Art,g:T.Group,high:boolean){
  const box=a.box.bind(a),rnd=prng(38)
  const tint=[0xedceab,0xc3a483,0xd9b69b,0xe2c197,0xe3c8b3]
  const stone=()=>tint[Math.floor(rnd()*tint.length)]
  storm(g,high);vista(a,g,high);piazza(a,g,high)
  const ramp=passage.pts.slice(115)
  const intersects=(q:T.Vector3,low:number,high:number,pad:number)=>ramp.some(r=>r.y+2.35>=low&&r.y-.1<=high&&Math.hypot(r.x-q.x,r.z-q.z)<pad)
  // Roman amphitheatre. 80 bays on each of three orders. Broken south facade.
  for(let i=0;i<80;i++){
    const t=i*tau/80,p=oval(t,94,78),prev=oval(t-pi/80,94,78),next=oval(t+pi/80,94,78)
    const hd=yaw(prev,next)+pi/2,w=prev.distanceTo(next)
    const standing=i===0||i>38||i<5
    for(let k=0;k<3;k++){
      if(!standing&&k>0&&(k>1||i>12&&i<32))continue
      const y=k*12
      a.put(g,'arch',stone(),p.x,y,p.z,w+.03,11.76,3.8,hd,'aged')
      box(g,stone(),p.x,y+11.64,p.z,w+.37,.7,4.52,hd,'aged')
      box(g,0x80624f,p.x,y+10.98,p.z,w+.21,.16,4.11,hd)
      const q=oval(t-pi/80,96,80)
      a.put(g,'round',stone(),q.x,y+5.23,q.z,.94,9.82,.94,0,'aged')
      for(const [dy,width] of [[.45,1.45],[9.95,1.25],[10.23,1.4]])box(g,stone(),q.x,y+dy,q.z,width,.43,width,hd,'aged')
      const mouth=along(p,hd,1.88)
      a.put(g,'voussoirs',stone(),mouth.x,y+6.68,mouth.z,w,1,1,hd,'aged')
      const innerPier=along(p,hd,-4.58,w*.498)
      if(!(k===0&&(i===0||i===79))&&!intersects(innerPier,y,y+11.64,6.1)){
        box(g,0x76513b,innerPier.x,y+5.8,innerPier.z,w*.294,11.58,5.63,hd,'wall')
        const ceiling=along(p,hd,-4.87)
        if(!intersects(ceiling,y+9.7,y+11.67,7.2))
          box(g,0x53372a,ceiling.x,y+10.71,ceiling.z,w+1,1.91,6.43,hd,'wall')
        if(k>0&&!intersects(ceiling,y-.88,y+.05,7.2))
          box(g,0x684d3c,ceiling.x,y-.501,ceiling.z,w+1,.92,6.43,hd,'wall')
      }
      for(const side of [-1,1]){
        const spring=along(p,hd,1.916,.418*w*side)
        box(g,stone(),spring.x,y+6.68,spring.z,w*.19,.277,.76,hd,'aged')
        const rail=along(p,hd,1.673,.413*w*side)
        box(g,0x665041,rail.x,y+3.173,rail.z,w*.108,6.27,.598,hd,'wall')
      }
      const cornice=along(p,hd,2.067)
      box(g,0x39271f,cornice.x,y+10.614,cornice.z,w+.439,.129,.37,hd,'wall')
      box(g,0xd1b490,cornice.x,y+10.744,cornice.z,w+.484,.142,.64,hd,'aged')
      if(i!==0&&i!==40){
        const aperture=along(p,hd,-.91)
        if(k===0){
          a.put(g,'pool',0x09090c,aperture.x,.005,aperture.z,7.78,1,12.41,hd,'shade')
          // Fence off the dark chambers lining the accessible entrance.
          for(let l=-4;l<=4;l++){
            const t=along(aperture,hd,0,w*l*.073)
            box(g,0x191510,t.x,1.181,t.z,.071,2.34,.067,hd,'iron')
          }
          for(const y of [.51,1.84])box(g,0x211c17,aperture.x,y,aperture.z,w*.689,.09,.08,hd)
        }
        const rear=along(p,hd,-6.84)
        if(!intersects(rear,y,y+10.05,6.78)){
          box(g,0x2a1812,rear.x,y+4.86,rear.z,w+.17,9.76,.31,hd,'wall')
          const glow=along(p,hd,-5.072)
          if((i+2*k)%3===1){
            box(g,0xe27934,glow.x,y+2.86,glow.z,1.13,.089,1.06,hd,'light')
            if(high&&(i<12||i>67))halo(g,0xfe7830,glow.x,y+2.89,glow.z,4.2,5.4,.51)
          }
        }
      }
      if(high){
        for(let l=0;l<6;l++){
          const level=y+1.654+l*1.371
          a.put(g,'round',0x6a5541,q.x,level,q.z,.969,.051,.969,0,'wall')
        }
        for(const [dy,width] of [[.84,1.126],[9.664,1.174],[10.49,1.58]]){
          a.put(g,'round',stone(),q.x,y+dy,q.z,width,.161,width,0,'aged')
        }
        // Missing iron clamps leave uneven holes in the ancient stone.
        for(let l=0;l<7;l++){
          const q=along(p,hd,1.931,w*(.36+.102*rnd())*(l%2?1:-1))
          box(g,0x1a1614,q.x,y+.96+5.21*rnd(),q.z,.073+.125*rnd(),.06+.11*rnd(),.091,hd)
        }
      }
    }
    if(standing){
      box(g,stone(),p.x,41.6,p.z,w+.12,11.34,3.66,hd,'aged')
      box(g,stone(),p.x,47.55,p.z,w+.33,1.1,4.54,hd,'aged')
      const q=along(p,hd,1.96,0)
      if(i%2===0){
        box(g,0x140e0c,q.x,41.39,q.z,2.4,3.8,.1,hd)
        box(g,0xc0a37c,q.x,39.46,q.z,2.81,.274,.51,hd,'aged')
        box(g,0x937153,q.x,43.46,q.z,2.92,.293,.48,hd,'aged')
      }
      for(const side of [-1,1]){
        const girt=along(q,hd,.094,w*.286*side)
        box(g,stone(),girt.x,44.728,girt.z,.491,.727,.92,hd,'aged')
        box(g,0x211b16,girt.x,44.422,girt.z,.32,.196,1.01,hd)
      }
      const crown=along(p,hd,2.04)
      box(g,0xd2b99c,crown.x,46.707,crown.z,w+.23,.17,.642,hd,'aged')
      if(high)for(let l=-3;l<=3;l++){
        const tooth=along(crown,hd,.05,l*w*.128)
        box(g,0xc8ae8a,tooth.x,46.37,tooth.z,.32,.47,.439,hd,'aged')
      }
      box(g,stone(),prev.x,41.5,prev.z,1.32,10.82,4.03,hd,'aged')
    }
    const inner=oval(t,69,54)
    if(i>2&&i<78&&!intersects(inner,0,20,7.9)){
      a.put(g,'arch',0xaa765c,inner.x,0,inner.z,w*.75,10,2.6,hd,'wall')
      if(i>53||i<30)a.put(g,'arch',0xa17a5b,inner.x,10,inner.z,w*.75,9.5,2.57,hd,'wall')
    }
    if(i>3&&i<77){
      for(let j=0;j<13;j++){
        const q=oval(t,45+1.6*j,28+1.6*j)
        if(intersects(q,.82*j-.5,.82*j+.49,6.6))continue
        box(g,0xa38e79,q.x,.82*j,q.z,w*(.5+j*.021),.78,1.62,hd,'wall')
      }
    }
  }
  // Arena and plaza close above the undercroft. Eastern gap for the playable descent.
  for(const s of [-1,1]){
    for(let i=-21;i<21;i++)for(let j=0;j<16;j++){
      const q=vec(i*10+5,0,s*(j*10+8.5))
      if(!intersects(q,-.45,0,10))box(g,0x705e53,q.x,-.225,q.z,10,.41,10,0,'wall')
    }
  }
  box(g,0x735844,-75,-.22,0,249,.4,7.2,0,'wall')
  box(g,0x6d6055,161,-.22,0,135,.4,7.22,0,'wall')
  const door=group(g)
  for(const side of [-1,1]){
    for(let i=0;i<6;i++)box(door,0x121314,92.01,2.67,side*(.139+i*.293),.258,5.15,.048,0,'iron')
    for(let j=0;j<4;j++)box(door,0x342628,92.06,.35+1.39*j,side*.88,.09,.111,1.73,0,'iron')
    box(door,0xaf794a,92.09,1.88,side*.244,.16,.68,.069,0,'iron')
  }
  box(door,0x271612,91.75,2.65,0,.4,5.3,6.9)
  sign(door,'XII   •   SUB ARENA',92.18,2.78,0,3.74,.56,'#ffb990','#2c0807',pi/2)
  for(const side of [-1,1]){
    box(g,0xff6532,92.01,2.16,side*1.78,.09,4.3,.063,0,'light')
    halo(g,0xff5d24,92.1,2.2,side*1.77,3,7)
  }
  const route=group(g)

  // Local planked ramps bank through the interior of the arena.
  for(let d=0;d<passage.size;d+=1.38){
    const p=passage.point(d),q=passage.point(d+1.38),m=p.clone().lerp(q,.5)
    const hd=yaw(p,q),slope=Math.atan2(q.y-p.y,Math.hypot(p.x-q.x,p.z-q.z))
    box(route,d>rung?0x805642:0x674a3c,m.x,m.y-.157,m.z,5.99,.3,p.distanceTo(q)+.29,hd,'wall',slope)
    for(const dir of [-1,1]){
      const b=along(m,hd,0,2.97*dir)
      if(d<rung+11){
        box(route,d%9<2?0x684135:0x4a2d24,b.x,b.y+2.67,b.z,.49,5.98,1.72,hd,'wall',slope)
      }else{
        box(route,0xa17252,b.x,b.y+.49,b.z,.34,1.16,1.65,hd,'wall',slope)
        box(route,0xe0b68d,b.x,b.y+1.1,b.z,.42,.125,1.69,hd,'wall',slope)
      }
    }
    if(d<rung+10&&d>8){
      box(route,0x4c3b36,m.x,m.y+5.72,m.z,6.51,.3,1.63,hd,'wall',slope)
      if(d%7<1.38)a.put(route,'arch',0x907159,m.x,m.y-.23,m.z,6.85,5.91,.54,hd,'wall')
    }
    if(d%9<1.38){
      const lamp=along(m,hd,0,2.35)
      a.rod(route,lamp,vec(lamp.x,lamp.y+1.66,lamp.z),.094,0x211c1a)
      a.put(route,'round',0xff5f28,lamp.x,lamp.y+1.8,lamp.z,.18,.43,.18,0,'light')
      for(let k=0;k<4;k++)box(route,0x4a2716,lamp.x+.091*Math.sin(k*pi/2),lamp.y+1.79,lamp.z+.091*Math.cos(k*pi/2),.027,.49,.027)
      a.put(route,'cone',0x2d1f1b,lamp.x,lamp.y+2.08,lamp.z,.337,.16,.337)
      halo(route,0xff8f36,lamp.x,lamp.y+1.8,lamp.z,2.1,2.9)
    }
    if(d>rung&&d%3<1.38)box(route,0xd9a164,m.x,m.y+.04,m.z,.093,.05,.79,hd,'light',slope)
  }
  // Fallen travertine, iron tie rods and rusty clamps break the repeating tunnel rhythm.
  for(let d=19;d<rung;d+=2.07){
    const hd=passage.heading(d),p=passage.point(d),side=rnd()<.5?1:-1
    for(let j=0;j<4;j++){
      const r=along(p,hd,rnd(),(2.12+rnd()*.54)*side)
      box(route,stone(),r.x,r.y+.07,r.z,.12+rnd()*.34,.13+rnd()*.27,.12+rnd()*.42,hd+j,'stone',.38*rnd(),rnd()*.46)
    }
    const from=along(p,hd,0,2.52*side),to=along(passage.point(d+2.15),passage.heading(d+2.15),0,2.52*side)
    from.y+=3.27;to.y+=3.31
    a.rod(route,from,to,.114,0x512212,'iron')
  }
  const fragment=shards.map((d,i)=>{
    const p=passage.point(d),hd=passage.heading(d),b=along(p,hd,0,i%2===0?1.13:-1.13)
    box(route,0x766154,b.x,b.y+.34,b.z,.84,.72,.84,hd,'wall')
    const relic=group(route,b.x,b.y+1.29,b.z)
    a.put(relic,'round',0xc5ac87,0,0,0,.18,.88,.18,0,'wall',0,.52)
    for(const side of [-1,1]){
      for(const end of [-1,1])a.put(relic,'ball',0xffcd86,side*.075-end*.183,end*.35,0,.235,.25,.23,0,'light')
    }
    halo(relic,0xffb05a,0,0,0,1.55,1.78)
    sign(relic,String(i+1).padStart(2,'0'),0,.79,0,.41,.26,'#ffdead','#241512')
    return relic
  })
  const exit=group(g,-147,15,0)
  for(const s of [-1,1]){
    const tank=vec(-6,1.8,s*6.28)
    a.put(exit,'round',0x856545,tank.x,tank.y,tank.z,2.1,3.55,2.1,0,'iron')
    for(let j=0;j<6;j++)a.put(exit,'round',0x3c3934,tank.x,.38+j*.587,tank.z,2.157,.081,2.157)
    a.rod(exit,vec(-5,3.27,s*6.3),vec(-3.48,3.27,s*6.3),.128,0x7d6a5a)
    a.rod(exit,vec(-3.48,3.27,s*6.3),vec(-3.48,.25,s*6.3),.128,0x7d6a5a)
    a.rod(exit,vec(-3.48,.25,s*6.3),vec(-3.48,.25,s*3.4),.128,0x7d6a5a)
    box(exit,0x273432,-1.988,1.56,s*1.35,.17,3.12,.126,0,'iron')
    box(exit,0x376b54,-1.99,1.56,s*.097,.103,3.12,.055,0,'iron')
    box(exit,0x1e5748,-2.015,2.22,s*.681,.052,.96,.714,0,'iron')
    box(exit,0xc3b29b,-1.946,1.18,s*.626,.113,.15,1.02,0,'iron')
    halo(exit,0x1aff98,-1.89,3.14,s*.86,2.7,1.77)
  }
  box(exit,0x834f3c,0,-8,0,21,16,24,0,'wall')
  box(exit,0xb39076,0,-.24,0,21.5,.44,24.5,0,'wall')
  for(const s of [-1,1])box(exit,0x8c6654,0,.49,s*11.74,21,1,1,0,'wall')
  box(exit,0x65463c,-5,2.24,0,5.5,4.54,7,0,'wall')
  box(exit,0x081419,-2.16,1.51,0,.28,3.02,2.56)
  box(exit,0x82ffdb,-1.99,3.12,0,.09,.13,2.65,0,'light')
  sign(exit,'USCITA   ↗',-1.97,3.63,0,2.09,.46,'#bbffe9','#072e2a',pi/2)
  a.rod(g,vec(-93,28.52,0),vec(-141,17.41,0),.061,0x211a16)
  // Suspend the landing eye above the player. Keep the centreline clear through dismount.
  a.rod(g,vec(-141,17.48,-1.86),vec(-141,17.48,1.86),.128,0x3d3630)
  for(const side of [-1,1]){
    a.rod(g,vec(-141,14.95,side*1.78),vec(-141,17.54,side*1.78),.14,0x3d3630)
    a.rod(g,vec(-141,16.75,side*1.78),vec(-141,17.46,side*1.09),.085,0x3d3630)
    box(g,0xff9459,-140.915,17.3,side*1.78,.086,.125,.133,0,'light')
  }
  a.rod(g,vec(-92,28.52,-2),vec(-92,28.52,2),.12,0xddd2b0)
  for(const s of [-1,1])a.rod(g,vec(-92,25,s*2),vec(-92,28.52,s*2),.17,0x644139)
  return {route,fragment,door}
}

export function haunt(a:Art,base:T.Group,kind:'mask'|'legion'|'mourner'){
  const rig=group(base),lord=kind==='legion',mask=kind==='mask',face=group(rig,0,mask?1.88:lord?5.12:3.26,0)
  const bone=lord?0xc1aa87:0x9d8b7b,shade=0x090710,gore=0x63101b,rnd=prng(lord?927:108)
  const joint=(g:T.Group,x:number,y:number,z:number,r=.19,c=bone)=>a.put(g,'ball',c,x,y,z,r,r,r,0,'stone')
  const ball=(g:T.Group,c:number,x:number,y:number,z:number,dx:number,dy:number,dz:number)=>a.put(g,'ball',c,x,y,z,dx,dy,dz,0,'stone')
  const box=a.box.bind(a)
  face.scale.setScalar(mask?3.16:lord?1.32:1.04)
  a.put(face,'mask',bone,0,0,0,1,1,1,0,'stone')
  a.put(rig,'pool',0x090607,0,.036,0,mask?5.3:3.52,1,mask?7:4.2,0,'shade')
  ball(face,shade,0,-.257,.314,.392,.314,.236)
  const jaw=group(face,0,-.316,.11),streaks=group(face)
  ball(jaw,bone,0,-.173,.177,.449,.163,.239)
  const threads=group(streaks),scar=group(streaks),tatters=group(face)
  const reds=[0x360908,0x861820,0x4c0c11,0xac3c2b,0x561216]
  // Ruptured cheek, dark tendons and asymmetric strands silhouetted against the street.
  for(let i=0;i<32;i++){
    const t=i*.503,x=.156+.079*Math.cos(t),y=.26-.012*i
    const position=vec(x,y,.328+.018*Math.sin(i))
    const end=vec(x+.034+rnd()*.029,y-.054,.298+.084*rnd())
    a.rod(scar,position,end,.013+.029*rnd(),reds[i%5],'iron')
    if(i%4===0)joint(scar,x,y,position.z,.038,reds[(i+2)%5])
  }
  for(let j=0;j<21;j++){
    const ang=j*tau/21,h=.24+.69*rnd()
    const start=vec(.314*Math.cos(ang),.125+.29*Math.sin(ang),-.154)
    let p=start
    for(let i=1;i<=5;i++){
      const u=i*.2
      const end=vec(start.x+Math.cos(ang)*u*.22+.032*Math.sin(i+j),start.y-u*u*h,-.16-.46*u+.047*Math.cos(i*.55+j))
      a.rod(tatters,p,end,.005+.026*(1-u),j%3===0?0x2d1f1a:0x171113,'iron')
      p=end
    }
  }
  for(let j=0;j<14;j++){
    const x=(j%2?1:-1)*(.13+.18*rnd()),z=.203+rnd()*.107,h=.23+rnd()*.439
    const mid=vec(x*1.07,-.29-h*.32,z+.042)
    const end=vec(x-.035,-.24-h,z)
    a.rod(threads,vec(x,-.044,z),mid,.014+.022*rnd(),reds[j%5],'iron')
    a.rod(threads,mid,end,.007+.009*rnd(),reds[j%5],'iron')
    a.put(threads,'ball',gore,end.x,end.y,end.z,.021,.063,.021,0,'iron')
  }
  for(const s of [-1,1]){
    ball(face,shade,s*.165,.119,.282,.247,.213,.157)
    a.rod(face,vec(s*.029,.203,.36),vec(s*.281,.259,.26),.072,bone)
    if(s<0){
      ball(face,0xc0ad94,-.149,.122,.342,.119,.103,.089)
      ball(face,0x180f0d,-.148,.112,.387,.049,.059,.022)
      a.put(face,'ball',0xffbc8e,-.132,.128,.401,.014,.014,.014,0,'light')
    }else{
      a.put(face,'ball',0xeb5320,.176,.111,.363,.018,.027,.02,0,'light')
    }
    ball(face,bone,s*.275,-.03,.256,.159,.216,.19)
    a.rod(jaw,vec(s*.18,-.147,.14),vec(s*.255,.19,-.04),.084,bone)
    ball(face,shade,s*.033,-.018,.381,.066,.148,.053)
    for(let i=0;i<5;i++){
      const n=i*.043
      if(!(s>0&&i===1))a.put(face,'cone',bone,s*(n+.019),-.194,.432-n*n,.048,.095+rnd()*.106,.054,0,'stone',pi,s*.22*rnd())
      a.put(jaw,'cone',bone,s*(n+.019),-.063,.286-n*n,.039,.127,.039,0,'stone')
      a.rod(streaks,vec(s*(.087+n),.03,.37),vec(s*(.081+n),-.17-(i%3)*.05,.34),.016,gore)
    }
    if(lord){
      box(face,0x776038,s*.369,.008,.066,.085,.64,.319,.19*s,'iron',0,s*.138)
      box(face,0xb68f55,s*.166,.229,.378,.42,.094,.1,0,'iron',0,s*.18)
    }
  }
  if(lord){
    ball(face,0xa58250,0,.425,-.046,.923,.556,.898)
    for(let i=0;i<19;i++){
      const t=pi*i/18
      box(face,0x882323,0,.486+.53*Math.sin(t),.51*Math.cos(t),.19,.54,.127,0,'stone',pi/2-t)
    }
  }
  const arms:T.Group[]=[],legs:T.Group[]=[]
  if(!mask){
    const scale=lord?1:.63,body=group(rig)
    body.scale.setScalar(scale)
    for(let i=0;i<16;i++)joint(body,0,2.38+i*.152,-.041-.17*Math.sin(i*.22),.235)
    for(let i=0;i<8;i++){
      const w=.43+.19*Math.sin(i*.35)
      for(const s of [-1,1]){
        const mid=vec(s*w,3.28+i*.16,.059)
        a.rod(body,vec(0,3.47+i*.157,-.2),mid,.089,bone)
        a.rod(body,mid,vec(s*.133,3.198+i*.164,.294),.084,bone)
      }
    }
    if(lord){
      // A broken cuirass with one missing shoulder, exposed ribs and a torn train.
      for(let i=0;i<26;i++){
        const side=i/25-.5,h=1.62+rnd()*1.97
        let p=vec(side*1.762,4.34,-.271)
        for(let l=0;l<4;l++){
          const u=(l+1)*.25,end=vec(side*(1.73+.74*u)+.056*Math.sin(i*.72+l),4.34-u*h,-.24-u*(.971+.32*Math.sin(i*.731)))
          const d=end.clone().sub(p),mid=p.clone().lerp(end,.5)
          box(body,i%4?0x541117:0x360a11,mid.x,mid.y,mid.z,.086,d.length()+.045,.061,0,'stone',Math.atan2(d.z,-d.y)*-1,.081*side)
          p=end
        }
      }
      for(let i=0;i<6;i++){
        const h=4.34-i*.194
        a.rod(body,vec(-.049,h,.367),vec(-.51,h-.048,.188),.13,0x816146,'iron')
        a.rod(body,vec(-.51,h-.048,.188),vec(-.547,h-.081,-.109),.119,0x493a26,'iron')
        joint(body,-.185,h+.013,.339,.099,0xbb8744)
      }
      for(let j=0;j<17;j++){
        const t=tau*j/17
        box(body,0x5c2e21,Math.cos(t)*.463,2.411,Math.sin(t)*.355,.168,.96,.092,pi/2-t,'iron',-.19)
      }
      a.put(body,'round',0x8e6e42,0,2.92,0,1.1,.247,.849,0,'iron')
    }
    for(const s of [-1,1]){
      const arm=group(body,s*.72,4.259,0),leg=group(body,s*.34,2.403,0)
      arms.push(arm);legs.push(leg)
      joint(arm,0,0,0,.39,lord?0xa37e49:bone)
      if(lord&&s<0)for(let l=0;l<5;l++){
        box(arm,0x7d5e43,s*.17,-l*.122+.079,.034,.63-l*.051,.148,.759,0,'iron',0,.352)
        joint(arm,s*.21,-l*.122+.083,.421,.074,0xc19546)
      }
      a.rod(arm,vec(),vec(s*.31,-1.2,.11),.152,bone)
      joint(arm,s*.31,-1.2,.11,.21)
      for(const side of [-1,1])a.rod(arm,vec(s*.31+side*.07,-1.2,.11),vec(s*.19+side*.058,-2.36,.41),.076,bone)
      for(let k=0;k<5;k++)a.rod(arm,vec(s*.19+(k-2)*.049,-2.36,.41),vec(s*.13+(k-2)*.086,-2.82,.572),.048,bone)
      a.rod(leg,vec(),vec(0,-1.23,.22),.193,bone);joint(leg,0,-1.23,.22,.28)
      a.rod(leg,vec(0,-1.23,.22),vec(0,-2.29,-.045),.178,bone)
      ball(leg,bone,0,-2.28,.116,.32,.222,.599)
      if(lord)box(leg,0x7d653a,0,-1.773,.172,.31,.89,.158,0,'iron',.226)
    }
  }
  return {rig,animate(time:number,attack:number,mild:boolean,reduced:boolean){
    streaks.visible=!mild
    const sway=reduced?0:mild?.42:1
    const stride=Math.sin(time*(lord?4.7:7.8))
    threads.rotation.x=.116*sway*Math.sin(time*2.7)+attack*.21
    threads.rotation.z=.099*sway*Math.sin(time*1.68)
    tatters.rotation.x=.14*sway*Math.cos(time*2.36)+attack*.26
    tatters.rotation.z=.06*sway*Math.sin(time*2.09)
    face.rotation.z=sway*(Math.sin(time*1.6)*.08+.174*Math.pow(Math.sin(time*1.14),9))+(kind==='mourner'?.91:mask?-.19:0)
    face.rotation.x=.21+sway*Math.sin(time*1.27)*.11+attack*.24
    jaw.rotation.x=(mask?.63:.26)+sway*.24*Math.sin(time*3.1)+attack*.58
    if(mask)face.position.y=2.41+sway*.35*Math.sin(time*1.7)
    for(let i=0;i<legs.length;i++){
      const k=i===0?stride:-stride
      arms[i].rotation.x=.24*k-.41-attack*.819
      arms[i].rotation.z=(i===0?-1:1)*(.18+.118*k)
      legs[i].rotation.x=.461*k
      legs[i].position.y=2.406+.16*k*k
    }
  }}
}
