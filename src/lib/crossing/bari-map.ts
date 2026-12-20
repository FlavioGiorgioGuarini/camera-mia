import * as T from 'three'
import {BariLight,lightStreet} from './bari-light.ts'
import {casements} from './theatre-casements.ts'
import {sconces} from './theatre-sconces.ts'
import {sceneFetch} from './scene-fetch.ts'

// Geographic layer in public/bari/bari.json, © OpenStreetMap contributors (ODbL).
// X east, Z south. Footprints use decimetres, route and elevations use metres.
type Data = {
  buildings:number[][]; bridge:number[][]; roads:number[][]; land:number[][]; green:number[][]; piers:number[][]
  special:Record<string,number[]>; statue:[number,number]; route:[number,number,string][]
}
type Waypoint = {x:number; z:number; name:string}
const pi=Math.PI, cream=0xe6d6b8, milk=0xffeed2, sun=0xffda86, iron=0x202929, glass=0x191c20, tuff=0xd4bea1
const hue=(c:number)=>new T.Color(c)
const vec=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
function random(seed:number){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}

function barrel(high:boolean){
  const curve=new T.Shape()
  curve.moveTo(-.5,0);curve.lineTo(-.5,1);curve.lineTo(.5,1);curve.lineTo(.5,0)
  curve.absellipse(0,0,.5,.775,0,pi,false,0)
  curve.closePath()
  return new T.ExtrudeGeometry(curve,{depth:1,bevelEnabled:false,curveSegments:high?32:16}).translate(0,0,-.5)
}

function relief(geo:'arch'|'halo'|'pediment',steps:number){
  const s=new T.Shape()
  if(geo==='pediment'){
    s.moveTo(-.5,0);s.lineTo(.5,0);s.lineTo(0,1)
  }else{
    s.moveTo(.5,0);s.absarc(0,0,.5,0,pi,false)
    if(geo==='halo'){s.lineTo(-.409,0);s.absarc(0,0,.409,pi,0,true)}
  }
  s.closePath()
  return new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false,curveSegments:steps}).translate(0,0,-.5)
}

// Project courses across joined blocks in world space. Keep the stone scale constant
// even on non-uniformly scaled instances. Filter mortar lines at grazing angles.
function stoneMaterial(){
  const m=new T.MeshStandardMaterial({roughness:.89})
  m.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 vBari;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
      vBari=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;`)
    s.fragmentShader='varying vec3 vBari;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 n=abs(cross(dFdx(vBari),dFdy(vBari)));
      vec2 p=n.y>max(n.x,n.z)?vBari.xz:vec2(n.x>n.z?vBari.z:vBari.x,vBari.y);
      p*=vec2(1.34,2.77);
      float footprint=max(fwidth(p.x),fwidth(p.y));
      p.x+=mod(floor(p.y),2.)*.5;
      vec2 cell=abs(fract(p)-.5);
      float wear=fract(sin(dot(floor(p),vec2(41.8,53.27)))*3273.72);
      float grain=fract(sin(dot(floor(p*34.),vec2(19.2,73.1)))*824.39);
      float aspect=1.-smoothstep(.06,.48,footprint);
      float grout=smoothstep(.467,.498,max(cell.x,cell.y));
      diffuseColor.rgb*=.957+aspect*(.17*(wear-.5)-.26*grout)+.13*(grain-.5)*(1.-smoothstep(.014,.054,footprint));
      diffuseColor.rgb*=.66+.34*smoothstep(-.02,1.8,vBari.y+.28*wear);`)
  }
  return m
}

// Pedestrian view only. lightStreet supplies the same world position used
// for the horizon, so the courses turn the corners without another sampler.
function streetStone(m:T.MeshStandardMaterial){
  m.onBeforeCompile=s=>{
    const face='varying vec4 vTower;\n'
    s.vertexShader=face+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
      vTower=vec4(0.);
      // Only the two tall square tower drums have these spans. Send the
      // horizontal station and width of each face, not the box diagonal.
      if(instanceMatrix[1].y>20. && abs(normal.y)<.1){
        vec2 span=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[2].xyz));
        if(min(span.x,span.y)>7.5 && max(span.x,span.y)<10.){
          bool side=abs(normal.x)>.5;
          float width=side?span.y:span.x;
          vTower=vec4((side?position.z:position.x)*width,position.y+.5,width,instanceMatrix[1].y);
        }
      }`)
    s.fragmentShader=face+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 axis=abs(cross(dFdx(vStreet),dFdy(vStreet)));
      vec2 stone=axis.y>max(axis.x,axis.z)?vStreet.xz:vec2(axis.x>axis.z?vStreet.z:vStreet.x,vStreet.y);
      vec2 block=stone*vec2(1.05,2.24);
      // Filter the two directions separately. On a receding flank the
      // narrow vertical joints can vanish while courses are still legible.
      vec2 pixel=max(fwidth(block),vec2(.0001));
      vec2 filterSize=min(vec2(.46),.5*pixel);
      vec2 detail=1.-smoothstep(vec2(.28),vec2(.94),pixel);
      float course=floor(block.y);
      block.x+=.5*mod(course,2.)+.17*fract(course*.38197);
      vec2 edge=fract(block+.5)-.5;
      vec2 joint=vec2(.013,.029);
      vec2 cover=min(edge+filterSize,joint)-max(edge-filterSize,-joint);
      vec2 gap=detail*max(cover,vec2(0.))/(2.*filterSize);
      float mortar=max(gap.x,gap.y);
      float chip=fract(sin(dot(floor(block),vec2(41.8,53.27)))*3273.72)-.5;
      float pores=fract(sin(dot(floor(stone*68.),vec2(19.2,73.1)))*824.39)-.5;
      float shell=chip*detail.x*detail.y;
      float lamina=(fract(.71*course)-.5)*detail.y;
      float dust=pores*(1.-smoothstep(.007,.036,max(pixel.x,pixel.y)));
      diffuseColor.rgb*=vec3(1.,.992,.98)+shell*vec3(.21,.246,.292)+.09*lamina+.15*dust;
      diffuseColor.rgb*=1.-.57*mortar;
      diffuseColor.rgb*=.57+.43*smoothstep(-.05,1.93,vStreet.y+.4*shell);
      if(vTower.z>0.){
        float u=abs(vTower.x),height=vTower.w,y=vTower.y*height;
        float shoulder=.5*vTower.z-u-(.71+.12*(2.*mod(course,2.)-1.)*detail.y);
        float aa=min(.43,.58*pixel.x);
        float quoin=1.-smoothstep(-.02-aa,.02+aa,shoulder);
        float seam=1.-smoothstep(.0,.08+aa,abs(shoulder));
        // Deep cornices, a central pair of openings and their returned sill.
        float ledge=min(abs(y-5.22),min(abs(y-height+4.37),abs(y-height+.49)));
        float reveal=length(vec2(abs(u-.84),max(y-height+1.50,0.)))-.74;
        float recess=max(height-3.25-y,reveal);
        float sill=max(u-1.6,abs(y-height+3.41));
        diffuseColor.rgb*=1.+.145*quoin-.23*seam-.36*(1.-smoothstep(.03,.54,ledge));
        diffuseColor.rgb*=.67+.33*smoothstep(.0,.32,min(recess,sill));
      }`).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
      roughnessFactor=clamp(.839+.13*mortar+.127*shell+.08*dust,.68,1.);`)
  }
}
function shade(additive:boolean){
  const n=48,bytes=new Uint8Array(4*n*n)
  for(let i=0;i<n*n;i++){
    const r=Math.hypot((i%n+.5)/n-.5,(Math.floor(i/n)+.5)/n-.5)
    bytes.set([255,255,255,Math.round(255*Math.max(0,1-2*r)**(additive?2.66:1.55))],i*4)
  }
  const map=new T.DataTexture(bytes,n,n)
  map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true
  return new T.MeshBasicMaterial({map,transparent:true,opacity:additive?.42:.74,depthWrite:false,
    blending:additive?T.AdditiveBlending:T.NormalBlending,side:T.DoubleSide,forceSinglePass:true})
}
const materials=()=>({
  veil:shade(false),glint:shade(true),
  stone:stoneMaterial(),
  paint:new T.MeshStandardMaterial({roughness:.82}),
  metal:new T.MeshStandardMaterial({metalness:.36,roughness:.43}),
  glow:new T.MeshBasicMaterial({toneMapped:false})
})
type Finish=keyof ReturnType<typeof materials>
const geometries=(high:boolean)=>({
  plane:new T.PlaneGeometry(),box:new T.BoxGeometry(), col:new T.CylinderGeometry(.5,.5,1,high?14:8),
  ball:new T.SphereGeometry(.5,high?14:8,high?10:6),
  cone:new T.CylinderGeometry(.29,.50,1,high?14:9),
  leaf:new T.IcosahedronGeometry(.5,0),
  ring:new T.TorusGeometry(.45,.05,6,high?32:16),
  vault:barrel(high),arch:relief('arch',high?12:7),halo:relief('halo',high?12:7),ped:relief('pediment',1)
})
type Form=keyof ReturnType<typeof geometries>
type Batch={geo:Form;finish:Finish;transforms:T.Matrix4[];colors:number[]}

class Atelier{
  batches=new Map<string,Batch>()
  mat=materials()
  shape:ReturnType<typeof geometries>
  local=new T.Matrix4()
  area=''
  root:T.Group
  high:boolean
  constructor(root:T.Group,high:boolean){this.root=root;this.high=high;this.shape=geometries(high)}
  at(area:string,x=0,z=0,yaw=0){
    this.area=area
    this.local.makeRotationY(yaw).setPosition(x,0,z)
  }
  add(geo:Form,c:number,x:number,y:number,z:number,w:number,h:number,d:number,finish:Finish='paint',rz=0,rx=0,ry=0){
    const key=this.area+' '+geo+' '+finish
    let b=this.batches.get(key)
    if(!b){b={geo,finish,transforms:[],colors:[]};this.batches.set(key,b)}
    const matrix=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).scale(vec(w,h,d)).setPosition(x,y,z)
    b.transforms.push(matrix.premultiply(this.local));b.colors.push(c)
  }
  wall(c:number,x:number,y:number,z:number,w:number,h:number,d:number,rz=0){
    this.add('box',c,x,y,z,w,h,d,'stone',rz)
  }
  shaft(c:number,x:number,bottom:number,z:number,w:number,h:number,finish:Finish='stone'){
    this.add('col',c,x,bottom+h/2,z,w,h,w,finish)
    for(const dy of [.09,h-.09]) this.add('col',c,x,bottom+dy,z,w*1.52,.18,w*1.52,finish)
    if(this.high)for(const dy of [.23,h-.23])this.add('col',c,x,bottom+dy,z,w*1.23,.12,w*1.23,finish)
  }
  arch(x:number,y:number,z:number,w:number,h:number,d:number,c=cream,back=glass){
    const r=w*.5, spring=y+h-r
    if(back){
      this.add('box',back,x,(y+spring)*.5,z,w,spring-y,.12)
      this.add('arch',back,x,spring,z,w,w,.12)
    }
    const scale=1.22*w
    this.add('halo',c,x,spring,z+d*.33,scale,scale,d,'stone')
    for(const sign of [-1,1]){
      this.wall(c,x+.555*w*sign,(spring+y)*.5,z+d*.33,.11*w,spring-y,d)
      this.wall(milk,x+.55*w*sign,spring,z+d*.41,.18*w,.11*w,1.18*d)
    }
    if(this.high)this.wall(milk,x,spring+w*.56,z+d*.46,w*.129,w*.175,1.37*d)
  }
  text(label:string,x:number,y:number,z:number,w:number,h:number,ink='#ecce95',base='#1f2c2d'){
    if(typeof document==='undefined')return
    const canvas=document.createElement('canvas')
    canvas.width=this.high?1024:512;canvas.height=Math.max(56,Math.round(canvas.width*h/w))
    const ctx=canvas.getContext('2d')
    if(!ctx)return
    ctx.fillStyle=base;ctx.fillRect(0,0,canvas.width,canvas.height)
    ctx.fillStyle=ctx.strokeStyle=ink
    ctx.lineWidth=3;ctx.strokeRect(5,5,canvas.width-10,canvas.height-10)
    ctx.font='bold '+Math.floor(canvas.height*.7)+'px Georgia, serif';ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.fillText(label,canvas.width/2,canvas.height*.54,canvas.width*.94)
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    const plate=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0x564028}))
    plate.position.set(x,y,z);plate.applyMatrix4(this.local);this.root.add(plate)
  }
  finish(){
    for(const [key,b] of this.batches){
      const o=new T.InstancedMesh(this.shape[b.geo],this.mat[b.finish],b.colors.length)
      o.name=key
      for(let i=0;i<o.count;i++){o.setColorAt(i,hue(b.colors[i]));o.setMatrixAt(i,b.transforms[i])}
      this.root.add(o)
    }
    this.batches.clear()
  }
}

// Piazza San Nicola. The west front looks towards -X. The main and side
// portals, blind arcades, bifore, rose and flanking towers have separate relief.
function basilica(a:Atelier,data:Data){
  const put=a.add.bind(a),wall=a.wall.bind(a),ridge=0x9e593e
  const west=data.special['417998763']
  const x0=west[18]/10,z0=west[19]/10
  a.at('San Nicola',x0,z0,-pi/2)
  wall(tuff,0,8,-29.65,29.3,16,59.1)
  wall(cream,0,11.86,-29.55,13.4,23.72,59.1)
  put('ped',cream,0,23.72,-29.55,13.4,4.35,59.1,'stone')
  for(const s of [-1,1]){
    wall(cream,s*9.85,8,-29.5,6.6,16,59.1)
    put('box',ridge,s*3.48,25.93,-29.39,8.48,.24,60,'paint',-s*.574)
    put('box',ridge,s*10.51,17.65,-29.4,9.3,.29,59.1,'paint',-s*.41)
    wall(milk,s*3.47,25.96,.68,8.55,.56,1.08,-s*.574)
    for(let i=0;i<8;i++){
      const x=.58+i*.86
      put('halo',tuff,s*x,27.04-.64*x,.35,.81,.81,.41,'stone')
    }
    wall(cream,s*10.22,14.85,.26,8.05,3.42,.8)
    wall(milk,s*10.11,18.3,.67,8.03,.54,1.11,-s*.41)
    // Sloping ashlar shoulders cover the rake, not a square attic.
    for(let i=0;i<7;i++){
      const x=6.9+i*.95,y=19.45-i*.41
      wall(cream,s*x,(y+15.2)/2,.72,1.02,y-15.2,.25)
      put('halo',tuff,s*x,y-.46,.91,.93,.91,.27,'stone')
    }
    for(const x of [6.43,12.76]){
      wall(cream,s*x,x<10?11.9:8.7,.58,1.18,x<10?23.8:17.4,1.26)
      wall(milk,s*x,1.17,.95,1.34,2.34,1.32)
    }
    const tx=s<0?-17.35:17.95,tz=s<0?3.5:1.2,tw=s<0?8.7:9.33,h=s<0?22.5:20.9
    wall(tuff,tx,h*.5,tz-3.98,tw,h,8.03)
    for(const y of [.46,5.46,h-4.1,h-.23,h+.17])wall(cream,tx,y,tz-3.98,tw+.39,.34,8.34)
    for(const side of [-1,1])wall(cream,tx+side*(tw/2-.48),h*.5,tz+.01,.84,h,.36)
    for(const y of [6.95,12.25]){
      a.arch(tx,y,tz+.1,.63,2.27,.39)
      wall(milk,tx,y,tz+.19,.99,.13,.61)
    }
    for(const k of [-1,1])a.arch(tx+k*.84,h-3.25,tz+.06,1.22,2.36,.41)
    a.shaft(milk,tx,h-3.26,tz+.34,.27,1.76)
    // Hierarchy of recessed blind arches behind the flanking portals.
    const bx=9.57*s
    a.arch(bx,.27,.68,4.83,10.38,.47,tuff,0)
    for(const letter of [-1,1]){
      a.arch(bx+1.09*letter,6.22,.68,1.88,2.46,.39,tuff,0)
      a.arch(bx+.83*letter,11.97,.8,1.34,2.84,.46)
    }
    a.shaft(milk,bx,11.95,1.02,.29,2.16)
    a.arch(bx,.1,.79,2.4,4.61,.62,milk,0x382620)
    for(const sx of [-1,1])a.shaft(cream,bx+sx*1.52,.1,1.12,.31,3.48)
    wall(tuff,bx,3.41,1.19,3.16,.19,.52)
    wall(iron,bx,1.75,.88,.054,3.29,.051)
    for(let i=0;i<2;i++){
      const x=s*(2.08+i*2.35)
      a.arch(x,1.27,.08,1.74,9.24,.57,cream,0)
    }
  }
  wall(milk,0,11.33,.63,25.75,.35,1.22)
  wall(tuff,0,11.67,.75,25.8,.18,1.04)
  for(const x of [-3.88,0,3.88]){
    a.arch(x,12.49,.18,2.95,4.55,.63)
    a.arch(x,17.59,.18,1.71,3.24,.44)
    for(let k=-1;k<=1;k++)put('box',iron,x+k*.49,14.22,.28,.053,3.25,.04)
  }
  put('ball',glass,0,22.94,.09,2.79,2.79,.16)
  put('ring',tuff,0,22.94,.33,3.67,3.67,3.18,'stone')
  put('ring',milk,0,22.94,.42,2.98,2.98,2.29,'stone')
  for(let i=0;i<6;i++)wall(cream,0,22.94,.41,.109,2.8,.14,i*pi/6)
  wall(milk,0,28.76,0,.19,1.87,.22);wall(milk,0,29.02,0,1.06,.22,.21)
  a.arch(0,.14,.42,4.2,7.74,.84,milk,0x382b23)
  a.arch(0,.22,.93,3.51,6.89,.52,tuff,0)
  wall(cream,0,5.37,1.36,5.06,.37,1.27)
  for(const s of [-1,1]){
    for(let i=0;i<5;i++)for(let j=0;j<2;j++){
      put('box',0x654b36,s*(.42+.81*j),.78+.96*i,.69,.74,.87,.19)
      put('box',0x443027,s*(.42+.81*j),.78+.96*i,.793,.57,.71,.054)
    }
    put('ball',tuff,s*2.73,.91,2.16,1.31,1.41,2.29,'stone')
    put('ball',cream,s*2.73,1.14,3.16,.79,.89,.92,'stone')
    for(const ear of [-1,1])put('cone',milk,s*2.73+ear*.38,1.47,3.2,.15,.51,.19,'stone',-ear*.69)
    a.shaft(milk,s*2.73,1.4,2.17,.63,4.38)
    wall(tuff,2.73*s,5.91,1.62,1.19,.47,3.01)
  }
  put('halo',cream,0,6.11,1.74,6.65,6.65,2.84,'stone')
  put('halo',milk,0,6.11,3.16,6.71,6.71,.32,'stone')
  for(let i=0;i<3;i++)wall(tuff,0,.055+i*.1,1.52,10-i*.65,.11,5.84-.5*i)
  // North and south flanks are seen close up from Largo Urbano II.
  for(const s of [-1,1]){
    a.at('San Nicola · fianco',x0+30,z0+s*14.64,s<0?pi:0)
    for(let i=-3;i<=3;i++){
      a.arch(7*i,.37,.11,5.38,11.2,.78,cream,0xa48d70)
      a.arch(7*i,2,.19,1.18,3.41,.4,cream)
      for(const j of [-1,0,1])a.arch(7*i+j*1.7,12.15,.12,1.23,2.59,.51)
      a.arch(7*i,19,-7.84,1.48,2.75,.49)
    }
    for(const y of [.48,11.35,15.77])wall(cream,0,y,.27,59,.37,1.21)
  }
  a.at('San Nicola · levante',x0+59.69,z0,pi/2)
  for(const x of [-11,-7.4,-3.7,0,3.7,7.4,11])a.arch(x,.62,.22,2.92,10.49,.76,cream,0)
  for(const x of [-9,-3,3,9])a.arch(x,12,.19,1.36,2.88,.41)
  a.at('Portico dei pellegrini',-48.91,-18.48,pi/2-.066)
  wall(tuff,0,3.17,-5.27,29.6,6.34,1.06)
  for(let i=-3;i<=3;i++){
    a.arch(4.21*i,.18,0,3.48,4.66,.86,cream,0)
    a.shaft(milk,4.21*i-2.1,0,.05,.57,3.16)
  }
  wall(cream,0,5.61,-2.61,29.91,1.35,6.34)
  put('box',ridge,0,6.47,-2.82,30.38,.39,7.36,'paint',0,.169)
}

// An original, stationary bronze figure using the bishop's traditional attributes.
type Figure=(plinth:T.Group)=>void
function memorial(a:Atelier,data:Data,figure?:Figure){
  a.at('San Nicola Taumaturgo',...data.statue,-2.16)
  const bronze=0x5d503b,oxide=0x445850,light=0x8e754e,gold=0xca9a4f
  const p=(form:Form,c:number,x:number,y:number,z:number,w:number,h:number,d:number,rz=0,rx=0)=>
    a.add(form,c,x,y,z,w,h,d,'metal',rz,rx)
  const ball=(c:number,x:number,y:number,z:number,w:number,h:number,d:number,rz=0)=>p('ball',c,x,y,z,w,h,d,rz)
  for(const [w,y,h] of [[1.82,.12,.24],[1.69,.294,.11],[1.47,.585,.47],[1.58,.878,.12]]){
    a.add('col',0x635951,0,y,0,w,h,w,'stone')
  }
  a.text('S. NICOLA TAUMATURGO',0,.6,.749,.94,.147)
  if(figure){
    const mount=new T.Group()
    mount.applyMatrix4(a.local);a.root.add(mount)
    figure(mount)
    return
  }
  p('cone',oxide,0,1.79,0,1.13,1.66,.86)
  ball(bronze,0,2.38,0,.98,1.14,.68)
  ball(oxide,0,2.65,-.04,1.2,.53,.73)
  for(let i=0;i<24;i++){
    const t=i*pi/12
    p('ball',i%3?bronze:oxide,.476*Math.cos(t),1.793,.368*Math.sin(t),.11,1.69,.108,.122*Math.cos(t),-.104*Math.sin(t))
  }
  p('col',bronze,0,2.92,0,.31,.33,.31)
  ball(bronze,0,3.187,.04,.5,.677,.505)
  ball(light,0,3.208,.113,.4,.451,.402)
  ball(bronze,0,3.31,.014,.47,.445,.471)
  ball(bronze,0,2.994,.128,.454,.425,.43)
  ball(light,0,3.162,.317,.085,.178,.1)
  ball(iron,0,3.05,.33,.154,.032,.029)
  for(const s of [-1,1]){
    ball(bronze,s*.225,3.155,.043,.088,.181,.105)
    ball(iron,s*.088,3.2,.297,.089,.047,.03)
    ball(gold,s*.09,3.207,.312,.034,.021,.021)
    ball(bronze,s*.102,3.252,.281,.2,.073,.065,s*.27)
    ball(bronze,s*.079,3.091,.336,.165,.051,.056,-s*.25)
    for(let i=0;i<5;i++)ball(i%2?light:bronze,s*(.014+i*.038),2.926+i*.02,.292-i*.012,.065,.247,.101,-s*.24)
    ball(bronze,s*.186,1.012,.219,.306,.156,.533)
    p('box',light,s*.261,1.94,.388,.131,1.914,.051,-s*.021,-.054)
    for(const y of [1.32,1.85,2.32,2.73]){
      p('box',oxide,s*.261,y,.447-.054*(y-1.94),.038,.171,.029)
      p('box',oxide,s*.261,y,.447-.054*(y-1.94),.113,.04,.029)
    }
    ball(oxide,s*.536,2.34,.093,.438,.89,.608,s*.231)
    ball(bronze,s*.572,2.231,.344,.391,.646,.516,s*.162)
  }
  // Gospel and fingers curled over its binding.
  p('box',bronze,.447,2.571,.617,.444,.583,.174,-.108,-.163)
  p('box',light,.447,2.571,.708,.392,.518,.032,-.108,-.163)
  p('box',oxide,.447,2.571,.729,.344,.477,.026,-.108,-.163)
  p('box',gold,.447,2.571,.758,.051,.299,.024,-.108,-.163)
  p('box',gold,.453,2.621,.751,.223,.05,.024,-.108,-.163)
  for(let i=0;i<4;i++)ball(light,.46+i*.045,2.322,.752,.059,.179,.116,.22)
  ball(bronze,-.63,2.635,.559,.21,.293,.154,-.148)
  for(let i=0;i<4;i++)ball(light,-.728+i*.053,2.764,.572,.045,i<2?.133:.234,.051,.14-.067*i)
  ball(light,-.547,2.672,.608,.052,.171,.079,-.56)
  p('ring',gold,0,3.23,-.163,.873,.873,.458)
}

export function theatreFront(root:T.Group,high:boolean,daylight={value:0}){
  const a=new Atelier(root,high)
  theatre(a,undefined,daylight)
  a.finish()
}

// Two hinged leaves, visible from both sides of the same doorway.
export function theatreDoors(parent:T.Group,high:boolean){
  const doors=[-1,1].map(side=>{
    const leaf=new T.Group(),a=new Atelier(leaf,high)
    parent.add(leaf)
    leaf.position.set(side*1.41,0,31.42)
    const box=(c:number,x:number,y:number,z:number,w:number,h:number,d:number,f:Finish='paint')=>
      a.add('box',c,-side*x,y,z,w,h,d,f)
    box(0x45231a,.705,1.396,0,1.398,2.788,.102)
    for(const face of [-1,1]){
      for(const x of [.065,1.344])box(0x684831,x,1.4,.064*face,.113,2.751,.038)
      for(const y of [.29,1.47,2.66])box(0x69432b,.704,y,.064*face,1.17,.094,.038)
      for(const y of [.874,2.063]){
        box(0x633924,.705,y,.059*face,.992,.905,.025)
        box(0x77412a,.705,y,.072*face,.854,.768,.024)
        for(const x of [.184,1.226])box(0xad8150,x,y,.066*face,.023,.967,.022,'metal')
        for(const y1 of [y-.482,y+.482])box(0xc49362,.705,y1,.066*face,1.064,.023,.022,'metal')
      }
      box(0x936138,1.333,1.41,.086*face,.084,.524,.014,'metal')
      box(0xe5b86b,1.333,1.41,.138*face,.049,.454,.047,'metal')
      for(const y of [1.223,1.594])box(0xe4c783,1.333,y,.118*face,.062,.063,.071,'metal')
      box(0x96663a,.705,.128,.058*face,1.157,.143,.019,'metal')
    }
    a.finish()
    return {leaf,side}
  })
  return (open:number)=>{
    for(const {leaf,side} of doors)leaf.rotation.y=-side*open*1.54
  }
}

function theatre(a:Atelier,data?:Data,daylight={value:1}){
  const put=a.add.bind(a),wall=a.wall.bind(a),red=0xb43224,darkRed=0x812d27
  const glazing=casements(a.high,daylight)
  if(data){
    const edge=data.special['418005660'], x=(edge[28]+edge[30])/20,z=(edge[29]+edge[31])/20
    a.at('Teatro Petruzzelli',x,z,-pi/2+Math.atan2(edge[28]-edge[30],edge[29]-edge[31]))
  }else a.at('Teatro Petruzzelli',0,31)
  // In the walk-through version only the external skin faces the square.
  // Solid massing would cut straight across the foyer and the orchestra.
  if(data){
    put('box',red,0,9.3,-35.25,41.49,18.6,68)
    put('box',red,0,11.56,-8.1,19.71,23.12,16.2)
    put('box',red,0,9.48,-34,56.76,18.96,15.92)
  }else{
    for(const s of [-1,1]){
      put('box',red,s*15.3,9.3,-35.25,10.89,18.6,68)
      put('box',red,s*24.45,9.48,-34,7.86,18.96,15.92)
    }
    put('box',red,0,12.965,-.09,19.71,20.31,.18)
    put('box',red,0,23.02,-8.1,19.71,.2,16.2)
  }
  put('box',darkRed,0,13.4,-59.6,35,26.8,25.89)
  put('ball',0x466960,0,19.35,-33.95,37,17.92,36.93,'metal')
  put('col',cream,0,27.88,-33.95,4.14,2.9,4.14)
  put('ball',0x466960,0,29.3,-33.95,4.26,2.23,4.26,'metal')
  for(const side of [-1,1]){
    wall(tuff,side*15.3,3.67,-1.23,10.96,7.34,.56)
    for(const y of [.37,6.53,7.41,15.75,18.4,18.92])wall(cream,side*15.3,y,-.98,11.2,.399,.84)
    for(const i of [0,1]){
      const bx=side*(12.83+i*4.45)
      a.arch(bx,.27,-.88,2.23,5.61,.71,cream,0)
      a.arch(bx,8.52,-1.21,1.79,5.19,.67,cream,0)
      // The proud plinth buries the lower 30 cm of the masonry opening.
      glazing.light(bx,.57,-.816,2.23,5.31)
      glazing.light(bx,8.52,-1.15,1.79,5.19)
      for(const [sill,z,width,rise] of [[.57,-.816,2.23,4.195],[8.52,-1.15,1.79,4.295]]){
        put('box',0x94602f,bx,sill+rise*.5,z+.055,.07,rise,.113,'metal')
        put('box',0xb18a54,bx,sill+rise,z+.063,width,.082,.141,'metal')
      }
      wall(milk,bx,14.07,-.89,2.61,.36,.83)
      put('box',iron,bx,8.51,-.22,2.59,.094,.16,'metal')
      for(let j=-4;j<=4;j++)put('box',iron,bx+j*.282,8.001,-.209,.033,.978,.052,'metal')
      for(const sign of [-1,1]){
        wall(cream,bx+sign*1.52,11.58,-.901,.179,7.73,.46)
        wall(milk,bx+sign*1.42,16.89,-.897,.22,1.62,.45)
      }
    }
    for(const nx of [9.18,7.58]){
      a.shaft(milk,side*nx,7.7,.738,.93,10.05)
      wall(tuff,side*nx,4.061,.649,1.37,7.16,1.41)
    }
    wall(milk,side*5.13,24.53,.61,11.74,.61,1.42,-.34*side)
    for(const offset of [7.6,8.82]){
      const px=side*offset
      put('cone',milk,px,24.53,.32,.88,2.98,.8,'stone',.096*side)
      put('ball',tuff,px-.18*side,26.129,.341,.536,.652,.56,'stone')
      put('ball',tuff,px-.398*side,25.43,.41,.26,1.42,.3,'stone',-.71*side)
    }
  }
  if(data)wall(tuff,0,3.78,0,19.77,7.12,.549)
  else{
    for(const side of [-1,1])wall(tuff,side*5.648,3.67,.148,8.474,7.34,.286)
    wall(tuff,0,5.067,.148,2.822,4.545,.286)
  }
  for(const y of [6.9,7.49,17.92,18.39,20.44,22.58])wall(milk,0,y,.389,20.85,.46,1.629)
  put('arch',darkRed,0,22.79,.154,16.36,6.12,.51)
  put('halo',red,0,22.79,.53,16.4,6.22,.29,'stone')
  put('halo',milk,0,22.79,.48,17.11,6.87,.12,'stone')
  for(const s of [-1,0,1]){
    const h=s?1.5:2.18
    put('cone',cream,s*1.03,25.99+h*.32,.24,.71,h*.86,.64,'stone')
    put('ball',milk,s*1.03,25.99+h*.86,.24,.476,.58,.478)
    for(const k of [-1,1])put('cone',cream,s*1.03+.525*k,26.18+h*.48,.18,.214,.74,.205,'stone',k*1.27)
  }
  for(let j=-1;j<=1;j++){
    const bx=j*4.86,opening=!data&&j===0
    a.arch(bx,.02,.323,2.82,6.091,.82,milk,0)
    if(!opening){
      glazing.doors(bx)
      for(const sign of [-1,1]){
        put('box',0x43251c,bx+.705*sign,1.401,.41,1.404,2.798,.206)
        const x=bx+.091*sign
        put('box',0x936138,x,1.41,.525,.084,.524,.014,'metal')
        put('box',0x96663a,bx+.705*sign,.128,.525,1.157,.143,.019,'metal')
        put('box',0xdeac61,x,1.41,.594,.049,.454,.047,'metal')
        for(const y of [1.223,1.594])put('box',0xe4c783,x,y,.552,.062,.063,.092,'metal')
      }
    }
    wall(cream,bx,2.908,.467,2.821,.216,.23)
    glazing.light(bx,3.01,.54,2.82,3.101)
    put('box',0xc59b62,bx,4.701,.599,2.82,.094,.133,'metal')
    a.arch(bx,8.46,.092,2.54,7.724,.63,milk,0)
    glazing.light(bx,8.46,.206,2.54,7.724)
    for(const sign of [-1,1]){
      a.shaft(milk,bx+sign*1.451,7.89,.51,.444,9.68)
      put('box',0xd1a665,bx+sign*.464,11.687,.258,.081,6.454,.108,'metal')
    }
    for(let i=1;i<=5;i++)put('box',0xc79962,bx,8.46+i*6.454/5,.266,2.54,.085,.139,'metal')
  }
  glazing.finish(a.root,a.local)
  wall(cream,0,7.69,1.24,15.8,.324,2.63)
  for(const y of [7.89,8.84])put('box',iron,0,y,2.36,15.19,.113,.13,'metal')
  for(let i=-37;i<=37;i++){
    put('box',iron,.203*i,8.36,2.36,.041,.88,.063,'metal')
    if(a.high&&i%2===0)put('ring',iron,.203*i,8.39,2.37,.379,.584,.391,'metal')
  }
  for(const i of [-1,0,1]){
    const d=4.17-i*.94
    wall(cream,0,.044+.12*(i+1),data?1.11:.74+d*.5,21-i*.78,.12,d)
  }
  a.text('T E A T R O   P E T R U Z Z E L L I',0,19.4,.614,17.39,1.411,'#392b19','#e0c495')
  put('ring',0xe8c08f,0,24.459,1.01,2.432,2.432,3,'metal')
  sconces(a.root,a.local,a.high,daylight,(x,y,z)=>put('box',0x755139,x,y,z,.221,.324,.086,'metal'))
}

function masonry(){
  const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.86})
  m.onBeforeCompile=s=>{
    s.vertexShader='varying vec2 bUV;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nbUV=uv;')
    s.fragmentShader='varying vec2 bUV;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 pixel=fwidth(bUV);
      float footprint=max(pixel.x,pixel.y);
      float surfaceRoughness=roughness;
      #ifdef USE_AOMAP
        vec2 stretch=fwidth(vStreet.xz);
        float grainWeight=1.-smoothstep(.024,.081,max(stretch.x,stretch.y));
      #endif
      if(bUV.y<0.){
        #ifdef USE_AOMAP
          if(bUV.y < -3072.){
            float aggregate=fract(sin(dot(floor(vStreet.xz*26.),vec2(29.3,12.5)))*847.16);
            float grit=(aggregate-.5)*grainWeight;
            if(bUV.y < -5120.){
              diffuseColor.rgb*=.92+.19*grit;
              surfaceRoughness=.57;
            }else{
              float side=abs(bUV.x);
              float tyre=1.-smoothstep(.026,.148,abs(abs(side-.5)-.223));
              float gutter=smoothstep(.84,1.,side);
              diffuseColor.rgb*=vec3(.86,.91,1.)*(.92+.34*grit-.148*tyre-.31*gutter);
              surfaceRoughness=.79-.215*tyre+.115*grit;
            }
          }else
        #endif
        {
          vec2 tile=bUV*vec2(1.7,2.7);
          tile.x+=.5*mod(floor(tile.y),2.);
          vec2 gap=abs(fract(tile)-.5);
          float slab=fract(sin(dot(floor(tile),vec2(23.72,31.57)))*847.12);
          float cam=1.-smoothstep(.046,.235,footprint);
          float aa=clamp(footprint*1.1,.009,.085);
          float joint=smoothstep(.481-aa,.481+aa,max(gap.x,gap.y));
          diffuseColor.rgb*=.91+cam*(.19*(slab-.5)-.39*joint);
          surfaceRoughness=.72+cam*(.12*(slab-.5)+.16*joint);
        }
      }else{
        vec2 p=fract(bUV);
        float noise=fract(sin(dot(floor(bUV),vec2(12.,32.9)))*1703.5);
        float f=abs(p.x-.5),aa=clamp(footprint*.57,.003,.055);
        float detail=1.-smoothstep(.09,.774,footprint);
        diffuseColor.rgb*=.92-detail*(.185*smoothstep(.85,.96,p.y)+.11*(1.-smoothstep(.12,.27,p.y)));
        diffuseColor.rgb*=.63+.37*smoothstep(.01,.38,bUV.y);
        if(f<.36&&p.y>.07&&p.y<.91&&detail>.0){
          float depth=max(f-.207,abs(p.y-.49)-.328);
          float reveal=1.-smoothstep(-aa,aa,depth);
          float shade=1.-smoothstep(.0,.108,depth);
          float glass=1.-smoothstep(-aa,aa,max(f-.174,abs(p.y-.49)-.293));
          float pane=glass*smoothstep(.014-aa,.014+aa,f)*smoothstep(.017-aa,.017+aa,abs(p.y-.556));
          vec3 wall=diffuseColor.rgb*(1.-.33*shade);
          vec3 frame=vec3(.31,.245,.18)*(.68+.32*smoothstep(.627,.867,p.y));
          vec3 sky=mix(vec3(.016,.022,.03),vec3(.086,.126,.159),p.y);
          #ifdef USE_AOMAP
            // Return on the shaded jamb, upper reveal and the cast below the sill.
            float under=max(abs(p.x-.467)-.227,abs(p.y-.127)*.75);
            wall*=.61+.39*smoothstep(.0,.066,under);
            float recess=max(.5-p.x-.165,p.y-.77);
            frame*=1.24-.74*smoothstep(-.06,.023,recess);
            sky*=.65+.54*smoothstep(.32,.68,p.x);
          #endif
          vec3 bay=mix(wall,frame,reveal);
          bay=mix(bay,vec3(.029,.032,.029),glass);
          bay=mix(bay,sky*(1.-.62*smoothstep(.58,.8,p.y)),pane);
          if(noise<.46){
            float shutters=1.-smoothstep(-aa,aa,max(abs(f-.251)-.057,abs(p.y-.49)-.304));
            float slats=(fract(p.y*26.)-.5)*(1.-smoothstep(.012,.053,footprint));
            bay=mix(bay,vec3(.039,.081,.072)*(.87+.49*slats),shutters);
          }
          float sill=1.-smoothstep(-aa,aa,max(f-.241,abs(p.y-.154)-.029));
          bay=mix(bay,vec3(.55,.454,.325),sill);
          diffuseColor.rgb=mix(diffuseColor.rgb,bay,detail);
          surfaceRoughness-=.54*detail*pane;
          if(noise>.706)totalEmissiveRadiance+=vec3(.59,.325,.125)*(.62+.31*noise)*pane*detail;
        }
      }`).replace('#include <roughnessmap_fragment>','float roughnessFactor=surfaceRoughness;')
  }
  return m
}
class Masonry{
  pos:number[]=[];rgb:number[]=[];uv:number[]=[]
  vertex(p:T.Vector2,y:number,c:T.Color,u=p.x,v=p.y-2048){
    this.pos.push(p.x,y,p.y);this.rgb.push(c.r,c.g,c.b);this.uv.push(u,v)
  }
  floor(p:T.Vector2[],h:number,c:T.Color){
    for(const tri of T.ShapeUtils.triangulateShape(p,[])){
      for(const i of [2,1,0])this.vertex(p[tri[i]],h,c)
    }
  }
  block(p:T.Vector2[],h:number,c:T.Color,low=0){
    this.floor(p,h,c.clone().multiplyScalar(.69))
    if(low)this.floor(p,low,c.clone().multiplyScalar(.43))
    const seed=Math.abs(Math.floor(p[0].x*13+p[0].y*7))%131
    for(let i=0;i<p.length;i++){
      const l=p[i],r=p[(i+1)%p.length],u=seed+41*(i%47),w=Math.max(1,Math.round(l.distanceTo(r)/3.41)),v=Math.max(1,Math.round((h-low)/3.61))
      this.vertex(l,low,c,u,0);this.vertex(r,low,c,u+w,0);this.vertex(l,h,c,u,v)
      this.vertex(r,low,c,u+w,0);this.vertex(r,h,c,u+w,v);this.vertex(l,h,c,u,v)
    }
  }
  end(root:T.Group,material:T.Material,key:string){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.pos,3))
    g.setAttribute('color',new T.Float32BufferAttribute(this.rgb,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
    g.computeVertexNormals()
    const out=new T.Mesh(g,material);out.name=key;root.add(out)
  }
}
function unpack(v:number[],skip=0){
  const out:T.Vector2[]=[]
  for(let i=skip;i<v.length-1;i+=2)out.push(new T.Vector2(v[i]/10,v[i+1]/10))
  return out
}

function nearLine(points:Waypoint[],x:number,z:number){
  let d=Infinity,dx=0,dz=0
  for(let i=1;i<points.length;i++){
    const p=points[i-1],s=points[i].x-p.x,t=points[i].z-p.z
    const u=Math.max(0,Math.min(1,((x-p.x)*s+(z-p.z)*t)/(s*s+t*t||1)))
    const rx=p.x+s*u-x,rz=p.z+t*u-z
    if(rx*rx+rz*rz<d){d=rx*rx+rz*rz;dx=rx;dz=rz}
  }
  return {d:Math.sqrt(d),dx,dz}
}

// Street elevations are invented for the film, anchored to the public outlines.
// Keep all low elements against the buildings, clear of the pedestrian corridor.
function frontage(a:Atelier,path:Waypoint[],pts:T.Vector2[],h:number,rng:()=>number){
  const put=a.add.bind(a),wall=a.wall.bind(a)
  for(let j=0;j<pts.length;j++){
    const l=pts[j],r=pts[(j+1)%pts.length],x=(l.x+r.x)*.5,z=(l.y+r.y)*.5,w=l.distanceTo(r)
    if(w<2.8||h<5||x<-92||x>265||z<-98||z>807)continue
    const {d,dx,dz}=nearLine(path,x,z)
    if(d>(a.high?28:20))continue
    const nx=(l.y-r.y)/w,nz=(r.x-l.x)/w
    const sign=dx*nx+dz*nz
    if(Math.abs(sign)<d*.58)continue
    a.at('Vicoli '+Math.floor((z+110)/305),x,z,Math.atan2(nx,nz)+(sign<0?pi:0))
    const floors=Math.max(1,Math.round(h/3.61)),n=Math.max(1,Math.round(w/3.41)),step=w/n,level=h/floors
    wall(cream,0,h-.18,0,w+.18,.26,.56)
    wall(tuff,0,.255,.02,w,.51,.168)
    put('plane',0x1b1411,0,.025,.32,w*1.72,3.8,1,'veil',0,-pi/2)
    if(a.high)put('col',0x5c5143,w/2-.224,h/2,.132,.095,h,.095)
    const door=Math.floor(rng()*n)
    for(let i=0;i<n;i++){
      const u=(i+.5)*step-w*.5
      if(i===door){
        const wood=[0x4b2b1e,0x293d32,0x1f3842,0x542e1b][Math.floor(rng()*4)]
        const width=Math.min(step*.64,2),height=Math.min(level*.93,3.05)
        if(width>1.1){
          a.arch(u,.06,.044,width,height,.18,tuff,0x2a2520)
          for(const s of [-1,1]){
            put('box',wood,u+width*.239*s,height*.365,.122,width*.46,height*.71,.057)
            if(a.high)for(const y of [.23,.57]){
              put('box',0x251e19,u+width*.239*s,height*y,.159,width*.341,height*.22,.024)
              put('box',wood,u+width*.239*s,height*y,.177,width*.31,height*.199,.029)
            }
          }
        }
        if(a.high&&w>4.3){
          put('box',iron,u-.91,3.62,.354,.065,.044,.76)
          put('box',sun,u-.91,3.42,.697,.234,.332,.234,'glow')
          put('cone',iron,u-.91,3.649,.697,.42,.18,.42)
        }
      }else if(z>195&&rng()<.54){
        const c=[0x644233,0x9f4b39,0x38554d][Math.floor(rng()*3)]
        put('box',c,u,3.12,.937,step*.94,.107,1.966,'paint',0,.251)
        put('box',c,u,2.781,1.857,step*.94,.22,.076)
        for(let k=0;k<4;k++)put('box',cream,u+step*(k/4-.383),3.161,.932,step*.095,.057,1.948,'paint',0,.251)
      }
      if(floors<2||d>19||rng()>.63)continue
      const floor=1+Math.floor(rng()*Math.min(2,floors-1)),y=level*(floor+.144)
      wall(cream,u,y,.485,.817*step,.187,1.164)
      put('box',iron,u,y+.924,1.039,step*.777,.064,.061)
      for(let k=-4;k<=4;k++)put('box',iron,u+step*.094*k,y+.492,1.039,.028,.84,.042)
      for(const s of [-1,1])put('box',iron,u+s*.378*step,y+.924,.53,.051,.064,1.058)
      if(rng()<.38){
        put('box',0x955432,u,y+.957,1.107,step*.44,.205,.251)
        for(let k=0;k<5;k++)put('leaf',k===2?0xb33e44:0x435b2a,u+step*(k-2)*.082,y+1.153,1.118,.391,.29+rng()*.49,.41)
      }else if(z<260&&rng()<.7){
        put('box',cream,u,y+.29,1.155,step*.344,1.32,.052)
        put('box',0x535f69,u-.64,y+.456,1.152,.49,.977,.049)
      }
    }
  }
}

function boulevard(a:Atelier,path:Waypoint[]){
  const put=a.add.bind(a),rng=random(78931)
  const lamp=(x:number,z:number)=>{
    if(nearLine(path,x,z).d<3.48)return
    put('plane',0x0d1010,x,.029,z,2.72,2.45,1,'veil',0,-pi/2)
    put('cone',iron,x,.381,z,.4,.762,.4)
    put('col',iron,x,2.25,z,.13,3.42,.13)
    for(const dy of [3.84,4.421])put('cone',iron,x,dy,z,.526,.15,.526)
    put('box',sun,x,4.139,z,.283,.49,.283,'glow')
    put('plane',0xffa442,x,4.134,z,1.82,1.82,1,'glint')
    put('plane',0xffb661,x,.022,z,6.1,6.1,1,'glint',0,-pi/2)
    if(a.high)for(const s of [-.155,.155])for(const t of [-.155,.155])put('box',iron,x+s,4.132,z+t,.026,.598,.026)
  }
  for(const [x,z] of [[-43.9,-27],[-44.2,-4.7],[-26.5,-4.94],[-26.5,-27.1],[12,-34.2],[32.6,-32.8],[141,235],[129,252],[149,268],[170,376],[153,394],[216.66,722.48],[217.97,744.8],[219.85,756.97]]){
    a.at('Piazze',0,0);lamp(x,z)
  }
  for(let i=76;i<=98;i+=2){
    const p=path[i]
    a.at('Corso Cavour')
    for(const s of [-1,1]){
      const x=p.x+s*7.87,z=p.z+s*2,h=5+rng()*2.9
      lamp(x,z-5)
      put('plane',0x131912,x,.023,z,12,10,1,'veil',0,-pi/2)
      put('cone',0x684d34,x,h/2,z,.49,h,.49)
      put('cone',0x615138,x,h-.47,z,.682,1.2,.682)
      for(let j=0;j<(a.high?19:12);j++){
        const theta=j*2.3999,alt=.2+rng()*2.37,rad=1.86-alt*.43
        put('leaf',j%3===0?0x405e25:0x637635,x+Math.sin(theta)*rad,h+alt*.43,z+Math.cos(theta)*rad,.871,.431,rad*2.72,'paint',0,.46-alt*.562,theta)
      }
    }
  }
  for(let i=16;i<74;i+=4){
    const p=path[i],s=i%8?1:-1
    const x=p.x+4.99*s,z=p.z
    if(nearLine(path,x,z).d<3.77)continue
    a.at('Piazze')
    put('cone',0x9e5639,x,.38,z,.973,.792,.973,'paint',pi)
    put('col',0xc17b4b,x,.74,z,1.074,.12,1.074)
    put('plane',0x111515,x,.024,z,3.3,2.83,1,'veil',0,-pi/2)
    put('col',0x644427,x,1.259,z,.135,1.16,.135)
    for(let k=0;k<7;k++)put('leaf',k%2?0x465b29:0x708343,x+(rng()-.5)*.81,1.96+rng()*.87,z+(rng()-.5)*.82,1.45,1.13,1.39)
  }
  // Shade under the vestibule and a contact patch below the bronze pedestal.
  a.at('Piazze')
  put('plane',0x191713,-37.12,.034,-42.62,3.91,3.91,1,'veil',0,-pi/2)
  put('plane',0x221b13,-35.89,.025,-41.37,2.7,6.5,1,'veil',0,-pi/2,.762)
  put('plane',0x1c1513,-15.08,.031,-14.4,11.98,53,1,'veil',0,-pi/2)
  put('plane',0x1c1513,224.74,.031,739.92,12.41,61,1,'veil',0,-pi/2)
}

// A layer=1 outline describes the upper rooms, not the supports. Span the
// walking line with a barrel vault. Keep the two abutments buried in the
// neighbouring masonry even where the footprints stop short of one another.
function coveredPassage(a:Atelier,path:Waypoint[],points:T.Vector2[],h:number,id:number){
  const centre=new T.Vector2()
  for(const p of points)centre.add(p)
  centre.divideScalar(points.length)
  const {dx,dz}=nearLine(path,centre.x,centre.y)
  const x=centre.x+dx,z=centre.y+dz
  const i=path.findIndex((p,j)=>j>0&&p.z>=z&&path[j-1].z<z&&Math.abs(p.x-x)<12)
  const t=i>0?Math.atan2(path[i].x-path[i-1].x,path[i].z-path[i-1].z):0
  const c=Math.cos(t),s=Math.sin(t)
  const projection=points.map(p=>(p.x-x)*s+(p.y-z)*c)
  const back=Math.min(...projection),front=Math.max(...projection),depth=front-back
  const radius=3.15,spring=2.79,top=5.65,span=radius*2,mid=(front+back)/2
  const put=a.add.bind(a),wall=a.wall.bind(a)
  a.at('Corte · arco '+id,x,z,t)
  // The barrel and spandrels are a solid, with no rectangular sheet across the opening.
  put('vault',0xab9177,0,spring,mid,span,top-spring+.05,depth,'stone')
  for(const side of [-1,1]){
    wall(tuff,side*(radius+.72),top/2-.02,mid,1.44,top+.08,depth)
    wall(0x9d8468,side*(radius+.53),.24,mid,1.23,.54,depth+.2)
    wall(cream,side*(radius+.39),spring-.09,mid,1.1,.21,depth+.36)
    wall(0x9e8367,side*(radius+.39),spring-.24,mid,1,.092,depth+.21)
    for(const plane of [back,front]){
      wall(0x947559,side*(radius+.24),1.53,plane,.54,2.4,.15)
      for(let j=0;j<7;j++){
        wall(j%3===0?cream:tuff,side*(radius+.24),.613+j*.308,plane,.515+(j%2)*.13,.291,.275)
      }
    }
  }
  for(const sign of [-1,1]){
    const face=sign>0?front:back
    const rise=(top-spring)*.787
    // Each stone rests against its neighbours, with a deeper central keystone.
    for(let j=0;j<19;j++){
      const angle=(j+.5)*pi/19,cap=j===9
      const u=Math.cos(angle),v=Math.sin(angle)
      const width=2*Math.sin(pi/38)*Math.hypot((radius+.13)*v,(rise+.15)*u)
      wall(cap?milk:j%3===0?0xc6aa8a:cream,(radius+.136)*u,spring+(rise+.148)*v,
        face+sign*.061,width*.985,cap?.511:.343,cap?.439:.267,Math.atan2(-rise*u,radius*v))
    }
    wall(0x94775e,0,top-.119,face,8.48,.187,.246)
    wall(cream,0,top+.027,face,8.61,.156,.422)
  }
  // Floor shade, two warm lamps and a carved key emphasise the depth at dusk.
  put('plane',0x1b1512,0,.03,mid,10.5,depth+6.9,1,'veil',0,-pi/2)
  put('plane',0x1b1416,0,.031,mid,9.1,depth+3.1,1,'veil',0,-pi/2)
  for(const side of [-1,1]){
    const u=side*2.82
    put('box',iron,side*3,2.67,mid,.454,.058,.068)
    put('col',iron,u,2.51,mid,.04,.32,.04)
    put('cone',iron,u,2.39,mid,.321,.122,.321)
    put('box',sun,u,2.245,mid,.154,.232,.154,'glow')
    put('box',iron,u,2.113,mid,.19,.04,.19)
    for(const k of [-1,1])put('box',iron,u+k*.076,2.244,mid,.023,.24,.191)
    put('plane',0xffb467,u,2.25,mid-.1,1.56,1.08,1,'glint')
    put('plane',0xffb467,u,.041,mid,4.85,4.55,1,'glint',0,-pi/2)
  }
  // Rectify the upper walls over the full spring line. Real heights are
  // unknown in this extract. Select varied storey counts for the three spans.
  const ceiling=h||[12.64,9.51,11.97][id]||12.64
  wall(0xe4ccb0,0,(ceiling+top)/2,mid,8.14,ceiling-top,depth)
  wall(tuff,0,ceiling-.09,mid,8.46,.22,depth+.32)
  wall(milk,0,ceiling+.056,mid,8.61,.113,depth+.43)
  const levels=ceiling-top>6?2:1
  for(let level=0;level<levels;level++){
    const y=top+(level+.49)*(ceiling-top)/levels
    for(const dir of [-1,1])for(const side of [-1,1]){
      const u=side*1.52,v=dir===1?front:back
      const lamp=level===0&&side===1
      wall(cream,u,y,v+dir*.035,1.39,2.21,.135)
      put('box',glass,u,y,v+dir*.113,1.13,1.95,.072)
      for(const k of [-1,1]){
        for(const l of [-1,1])put('box',lamp?0xffbc66:0x27323a,u+k*.267,y+l*.459,v+dir*.154,.461,.836,.026,lamp?'glow':'paint')
        put('box',0x23473e,u+k*.91,y,v+dir*.123,.48,2.04,.104)
        for(let l=0;l<12;l++)put('box',0x36554a,u+k*.91,y-.874+.158*l,v+dir*.19,.401,.086,.038,'paint',0,.26)
      }
      wall(milk,u,y-1.071,v+dir*.143,1.58,.152,.39)
    }
  }
}

// Low-angle inserts for VIII. Append to the existing batches without consuming
// the seeded street decorations or changing the city used for the descent.
function squareFront(a:Atelier,p:T.Vector2[],h:number){
  const put=a.add.bind(a),wall=a.wall.bind(a)
  for(let j=0;j<p.length;j++){
    // The north-facing edges across the piazza. Match masonry's bays exactly.
    const l=p[j],r=p[(j+1)%p.length]
    if(l.y<7||l.y>9||r.y<7||r.y>9||l.x>-16||r.x<-56||l.x-r.x<5)continue
    const w=l.distanceTo(r),n=Math.round(w/3.41),step=w/n,level=h/Math.max(1,Math.round(h/3.61))
    a.at('Vicoli 0',(l.x+r.x)/2,(l.y+r.y)/2,Math.atan2(l.y-r.y,r.x-l.x))
    wall(cream,0,.29,.04,w,.58,.29)
    for(const y of [level,h]){
      wall(0x9b816b,0,y-.3,.07,w,.19,.3)
      wall(cream,0,y-.13,.12,w,.21,.56)
    }
    put('plane',0x181626,0,.026,.26,w*1.72,6,1,'veil',0,-pi/2)
    for(let i=0;i<n;i++){
      const u=(i+.5)*step-w/2
      if(i%3===0){
        a.arch(u,.05,.083,.62*step,level*.84,.31,cream,0x382823)
        for(const s of [-1,1])put('box',i%2?0x314741:0x62412f,u+s*step*.146,level*.32,.206,step*.278,level*.6,.08)
      }
      const y=1.15*level
      if(i%3!==1){
        wall(cream,u,y,.47,.8*step,.22,1.15)
        put('box',iron,u,y+.99,1,.77*step,.078,.073)
        put('box',iron,u,y+.28,1,.77*step,.061,.071)
        for(let k=-3;k<=3;k++)put('box',iron,u+step*.124*k,y+.53,1,.054,.94,.06)
        for(const s of [-1,1])put('box',iron,u+s*step*.374,y+.99,.5,.065,.08,1.03)
        if(a.high&&i%2===0){
          put('box',0x8d4932,u,y+.96,1.15,.42*step,.26,.27)
          for(let k=-2;k<=2;k++)put('leaf',k===1?0xa63347:0x3d552d,u+k*.29,y+1.14,1.13,.53,.44+.1*(k%2),.44)
        }
      }
      if(a.high)for(let k=1;k+.9<h/level;k++){
        wall(cream,u,(k+.845)*level,.07,.63*step,.128,.31)
        if(k===1)for(const s of [-1,1])wall(tuff,u+s*.255*step,1.47*level,.104,.128,.634*level,.19)
      }
    }
  }
}

function piazza(a:Atelier,data:Data){
  const put=a.add.bind(a),wall=a.wall.bind(a),dark=0x89715c
  const west=data.special['417998763'],x0=west[18]/10,z0=west[19]/10
  // Centred on the same sills and spring lines as the original openings.
  function screen(x:number,y:number,z:number,w:number,h:number){
    const slats=w>2?3:2,span=w/slats,rise=h-w*.5
    // Keep a dark return around the glass. The blue-grey pane catches the
    // sky behind the grille, below the transom and clear of the arch.
    put('box',0x35444b,x,y+rise*.46,z+.065,w*.845,rise*.875,.021)
    wall(0x73604f,x,y-.208,z+.052,w*1.22,.136,.331)
    wall(0xab977e,x,y-.058,z+.15,w*1.32,.19,.57)
    put('box',0x675342,x,y+rise,z+.095,w,.093,.076)
    if(w<2)for(let i=1;i<slats;i++)put('box',0x736455,x-w/2+i*span,y+rise*.5,z+.091,.055,rise,.055)
    if(!a.high&&w<1.5){
      put('box',0x8e7967,x,y+rise*.5,z+.119,w,.067,.053)
      return
    }
    const rows=Math.max(2,Math.round(rise/span)),pitch=rise/rows
    for(let j=0;j<rows;j++){
      if(j>0)put('box',0x62584b,x,y+j*pitch,z+.115,w,.05,.053)
      for(let i=0;i<slats;i++){
        put('box',0x827260,x-w*.5+(i+.5)*span,y+(j+.5)*pitch,z+.125,
          Math.hypot(span,pitch),.049,.039,'paint',((i+j)%2?1:-1)*Math.atan2(pitch,span))
      }
    }
    for(const s of [-1,1])put('box',0x816e56,x+s*w*.17,y+rise+w*.17,z+.1,w*.48,.058,.049,'paint',s*pi/4)
  }
  function voussoirs(x:number,y:number,z:number,r:number,d:number,n:number){
    for(let i=0;i<n;i++){
      const u=(i+.5)*pi/n,key=i===(n-1)/2
      wall(key?milk:i%3===1?0xc1aa8a:cream,x+r*Math.cos(u),y+r*Math.sin(u),z,
        d*(key?1.27:1),1.96*(r-d*.45)*Math.tan(pi/(2*n)),key?.25:.14,u)
    }
  }
  a.at('San Nicola',x0,z0,-pi/2)
  // Recessed brown arrises beneath the bright courses and radial cut stone.
  wall(dark,0,11.06,.59,25.41,.2,1.13)
  wall(cream,0,10.864,.38,25.23,.14,1.02)
  for(const x of [-3.88,0,3.88]){
    screen(x,12.49,.18,2.95,4.55)
    screen(x,17.59,.18,1.71,3.24)
    if(a.high)voussoirs(x,15.565,.732,1.635,.29,13)
  }
  for(const s of [-1,1]){
    for(const k of [-1,1])screen(9.57*s+.83*k,11.97,.8,1.34,2.84)
    wall(dark,s*3.47,25.62,.592,8.35,.17,.91,-s*.574)
    wall(dark,s*10.11,17.94,.76,7.88,.18,.81,-s*.41)
    wall(tuff,s*6.43,11.17,1.16,1.67,.43,.63)
    wall(milk,s*6.43,11.61,1.18,1.97,.26,.78)
    const tx=s<0?-17.35:17.95,tz=s<0?3.5:1.2,tw=s<0?8.7:9.33,h=s<0?22.5:20.9
    for(const side of [-1,1])screen(tx+side*.84,h-3.25,tz+.06,1.22,2.36)
    for(const y of [5.16,h-4.39,h-.53])wall(dark,tx,y,tz-3.98,tw+.23,.173,8.24)
    for(const k of [-1,1]){
      const x=tx+k*2.2
      wall(cream,x,h-2.26,tz+.076,.27,3.37,.29)
      wall(cream,x,h-3.91,tz+.148,.57,.265,.29)
    }
    // A second pair of openings turns the corner on each tower.
    a.at('San Nicola',x0-tz+3.98,z0+tx+s*tw*.5,s<0?pi:0)
    for(const k of [-1,1]){
      a.arch(k*.84,h-3.25,.06,1.22,2.36,.41)
      screen(k*.84,h-3.25,.06,1.22,2.36)
      wall(cream,k*2.2,h-2.26,.076,.27,3.37,.29)
      wall(cream,k*2.2,h-3.91,.148,.57,.265,.29)
    }
    a.shaft(milk,0,h-3.26,.34,.27,1.76)
    a.arch(0,10.3,.06,.64,2.23,.32)
    wall(milk,0,10.248,.122,.97,.15,.47)
    put('box',0x645541,0,11.251,.146,.057,1.902,.064)
    a.at('San Nicola',x0,z0,-pi/2)
  }
  put('ball',cream,0,22.94,.53,.52,.52,.28,'stone')
  put('halo',dark,0,6.11,3.06,5.84,5.84,.34,'stone')
  voussoirs(0,6.11,3.356,3.04,.591,19)
  for(const s of [-1,1]){
    wall(dark,2.73*s,5.585,2.19,1.08,.16,1.64)
    wall(milk,2.73*s,6.161,2.14,1.4,.15,2.35)
    if(a.high)voussoirs(s*9.57,3.51,1.321,1.32,.26,11)
    // Chiselled muzzle, brow and eyes on the two stylised load-bearing oxen.
    wall(tuff,2.73*s,.957,3.563,.528,.34,.39)
    for(const k of [-1,1]){
      wall(0x755e4a,2.73*s+.242*k,1.239,3.492,.103,.071,.062)
      wall(milk,2.73*s+.249*k,1.321,3.458,.225,.093,.162,-k*.25)
      wall(dark,2.73*s+.148*k,.99,3.765,.093,.065,.028)
    }
  }
  // Existing feathered material handles grounding without real shadow maps.
  const shade=(x:number,z:number,w:number,d:number,y=.031)=>put('plane',0x211c24,x,y,z,w,d,1,'veil',0,-pi/2)
  a.at('Piazze',x0,z0,-pi/2)
  shade(0,.61,52,9);shade(0,4.26,16,2.31)
  for(const s of [-1,1]){
    shade(s*17.53,s<0?3.54:1.24,17,5)
    shade(s*2.73,2.33,3.75,5.35,.32)
    shade(s*9.57,1.04,7,3)
  }
  a.at('Piazze',...data.statue);shade(0,0,4.5,4.5)
  for(const [x,z] of [[-43.9,-27],[-44.2,-4.7],[-26.5,-4.94],[-26.5,-27.1]]){
    a.at('Piazze',x,z,Math.atan2(64,36))
    shade(0,.84,.52,3.44);shade(0,3.4,.72,7.37);shade(0,6.35,1.16,1.56)
  }
  a.at('Piazze',-48.91,-18.48,pi/2-.066)
  shade(0,-2.36,49,12)
  for(let i=-4;i<4;i++)shade(4.21*(i+.5),.05,4.07,4.66)
  a.at('Portico dei pellegrini',-48.91,-18.48,pi/2-.066)
  a.shaft(milk,14.73,0,.05,.57,3.16)
  wall(dark,0,5.77,.57,29.89,.17,.27)
  wall(cream,0,5.93,.61,29.97,.14,.42)
  wall(0x8c7966,0,2.44,-4.727,29.5,4.88,.059)
  for(let i=-3;i<=3;i++){
    const u=i*4.21
    if(a.high)voussoirs(u,3.1,.754,1.927,.34,13)
    put('box',0x231e21,u,1.47,-4.652,1.87,2.94,.114)
    for(const s of [-1,1]){
      put('box',0x49332b,u+s*.465,1.226,-4.57,.877,2.42,.083)
      wall(tuff,u+s*1.03,1.46,-4.588,.19,2.92,.291)
    }
    wall(cream,u,2.967,-4.543,2.41,.2,.39)
  }
}

function towns(a:Atelier,data:Data,path:Waypoint[],streetView:boolean){
  const features=random(291064),heights:number[]=[]
  const rng=random(665617),mat=masonry(),ground=new Masonry(),blocks=new Map<string,Masonry>()
  const light=streetView?new BariLight(a.high):undefined
  for(const p of data.land)ground.floor(unpack(p),-.031,hue(0xb7aa95))
  for(const p of data.piers)ground.floor(unpack(p),-.05,hue(0xa18a76))
  for(const p of data.green)ground.floor(unpack(p),-.016,hue(0x536045))
  ground.floor(unpack(data.special['338351301']),.012,hue(0xc8bcac))
  const sector=(p:T.Vector2)=>{
    const id=Math.floor(p.x/170)+' '+Math.floor(p.y/170)
    if(!blocks.has(id))blocks.set(id,new Masonry())
    return blocks.get(id)!
  }
  for(const [id,row] of data.roads.entries()){
    const cavour=id===107||id===97||id===387
    const path=unpack(row,1),c=hue(row[0]>=60?0x5d5a56:row[0]<27?0xa89885:0xa19685)
    for(let i=1;i<path.length;i++){
      const l=path[i-1],r=path[i],g=sector(l),h=-.013+.0001*row[0]
      const axis=r.clone().sub(l).normalize(),off=new T.Vector2(axis.y,-axis.x).multiplyScalar(cavour?4.04:row[0]/20)
      const u=l.clone().add(off),v=l.clone().sub(off),q=r.clone().add(off),t=r.clone().sub(off)
      // The old stone pavement used the same UVs on asphalt and paint.
      // Record signed kerb distance for tyre wear, leaving alleys in stone.
      for(const pt of [u,v,q,v,t,q]){
        if(streetView&&row[0]>=60)g.vertex(pt,h,c,pt===u||pt===q?1:-1,-4096)
        else g.vertex(pt,h,c)
      }
      if(!cavour||r.distanceTo(l)<10)continue
      const len=r.distanceTo(l),paint=hue(0xd0c8b3)
      function stripe(x:number,z:number,width:number,length:number){
        for(const [a,b] of [[1,-1],[-1,-1],[1,1],[-1,-1],[-1,1],[1,1]]){
          const pt=l.clone().addScaledVector(axis,z+b*length*.5).addScaledVector(off,(x+a*width*.5)/4.04)
          if(streetView)g.vertex(pt,.001,paint,0,-6144)
          else g.vertex(pt,.001,paint)
        }
      }
      for(const side of [-1,1])stripe(3.84*side,len/2,.095,len-.8)
      for(let d=6;d<len-4;d+=8)stripe(0,d,.12,3)
      if(i===1||id===387)for(let k=-4;k<=4;k++)stripe(k*.78,2,.4,3.2)
    }
  }
  const plaster=[0xe2c69a,0xd5a780,0xb6b0a1,0xf2e5ce,0xcbbb9f,0xe3c494,0xb78f70,0xb6715d,0xbc9a7f]
  for(const row of data.buildings){
    const pts=unpack(row,1),h=row[0]||(pts[0].y>454?14:7)+Math.floor(rng()*4)*3.1
    const c=hue(plaster[Math.floor(rng()*plaster.length)])
    sector(pts[0]).block(pts,h,c)
    light?.block(pts,h)
    heights.push(h);frontage(a,path,pts,h,features)
    if(streetView&&pts.some(p=>p.x<-16&&p.x>-57&&p.y>=7&&p.y<=9))squareFront(a,pts,h)
  }
  data.bridge.forEach((row,id)=>coveredPassage(a,path,unpack(row,1),row[0],id))
  if(light){
    light.block(unpack(data.special['417998763']),16)
    light.block(unpack(data.special['418005660']),18.6)
    const map=light.bake()
    streetStone(a.mat.stone)
    for(const surface of [mat,a.mat.stone,a.mat.paint,a.mat.metal])lightStreet(surface,map)
  }
  for(const [key,g] of blocks)g.end(a.root,mat,'Bari · '+key)
  ground.end(a.root,mat,'Bari · terra')
  coast(a,data,heights)
}

// Stylized sunset beyond the bounds of the extract. These silhouettes and
// moored boats are scenery, not part of the geographic database.
function coast(a:Atelier,data:Data,heights:number[]){
  const put=a.add.bind(a),rng=random(34122)
  a.at('Porto')
  const water=new T.MeshStandardMaterial({color:0x357084,roughness:.43,metalness:.08})
  water.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 vBay;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
      vBay=(modelMatrix*vec4(transformed,1.)).xyz;`)
    s.fragmentShader='varying vec3 vBay;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 uvBay=vBay.xz;
      float sunBand=pow(max(0.,dot(normalize(vBay-cameraPosition),normalize(vec3(-.84,-.25,-.51)))),16.);
      float swell=sin(uvBay.x*.175+uvBay.y*.255)+.341*sin(uvBay.y*.081+uvBay.x*.326);
      float ripples=sin(uvBay.y*2.35+swell*8.+uvBay.x*.51)*sin(uvBay.x*1.76+cos(uvBay.y*.34)*2.);
      float foam=smoothstep(.49,.821,ripples+.19*swell);
      diffuseColor.rgb*=.856+.156*swell+.185*ripples;
      totalEmissiveRadiance+=vec3(.39,.48,.48)*(.036+.096*foam)+vec3(1.,.51,.166)*sunBand*(.193+foam);`)
  }
  const sea=new T.Mesh(new T.PlaneGeometry(4600,4600),water)
  sea.name='Adriatico';sea.rotation.x=-pi/2;sea.position.y=-1.52;a.root.add(sea)
  const shore=unpack(data.land[0])
  for(let i=0;i<shore.length;i++){
    const p=shore[i],q=shore[(i+1)%shore.length]
    if(p.distanceTo(q)>240||p.x===q.x&&Math.abs(q.x)>446)continue
    put('box',0x8e816e,(p.x+q.x)/2,-.829,(p.y+q.y)/2,.95,1.947,p.distanceTo(q)+.4,'paint',0,0,Math.atan2(q.x-p.x,q.y-p.y))
  }
  for(const [x,z] of [[307,358],[336,395],[294,423],[366,411],[293,335],[322,348],[297,309],[394,368],[343,342]]){
    const yaw=1.5+rng()*.393
    put('leaf',milk,x,-1.099,z,3.8,2.7,10.1,'paint',0,0,yaw)
    put('box',0x823627,x,-.16,z,2.17,.169,5.44,'paint',0,0,yaw)
    put('col',milk,x,4.5,z,.166,9.23,.166)
    put('box',cream,x,2.17,z,.136,.136,4.37,'paint',0,0,yaw)
  }
  put('box',0xa5977b,0,-.7,1711,3714,1.2,1441)
  put('box',0xa5977b,-1211,-.7,785,1520,1.26,1619)
  put('box',0xa5977b,930,-.71,1111,702,1.31,749)
  for(let i=0;i<(a.high?437:202);i++){
    const x=rng()*1871-806,z=rng()*471+998,h=rng()*22+13
    put('box',i%3?0xb7a58d:0xc2ae9b,x,h/2-.29,z,13+rng()*27,h,32+rng()*15)
  }
  for(const [index,row] of data.buildings.entries()){
    if(row.length<7)continue
    // Nearby rooftops use separate small service volumes set well back from the edge.
    const pts=unpack(row,1),p=pts[0]
    if(p.x<-331||p.x>339||p.y<-216||p.y>411)continue
    const centre=new T.Vector2()
    for(const v of pts)centre.add(v)
    centre.multiplyScalar(1/pts.length)
    const x=centre.x,z=centre.y
    if(Math.hypot(x+40,z+45)<23||Math.abs(x)<60&&Math.abs(z)<42||Math.abs(T.ShapeUtils.area(pts))<105)continue
    if(!contains(pts,x,z))continue
    const h=heights[index]
    put('box',cream,x,h+.91,z,3.28,1.87,3.64)
    put('box',tuff,x,h+1.97,z,3.59,.23,3.81)
    if(a.high)put('col',iron,x,h+2.35,z,.085,4.95,.085)
  }
}
function contains(points:T.Vector2[],x:number,z:number){
  let inside=false
  for(let i=0;i<points.length;i++){
    const a=points[i],b=points[(i+1)%points.length]
    if((a.y>z)!==(b.y>z)&&x<(b.x-a.x)*(z-a.y)/(b.y-a.y)+a.x)inside=!inside
  }
  return inside
}

export async function bariMap(root:T.Group,high:boolean,signal=new AbortController().signal,figure?:Figure,streetView=false){
  const base=import.meta.env.BASE_URL
  const response=await sceneFetch(base+(base.endsWith('/')?'':'/')+'bari/bari.json',{signal,priority:'high'})
  if(!response.ok)throw new Error('Bari OSM '+response.status)
  const data:Data=await response.json()
  signal.throwIfAborted()
  return buildBari(root,data,high,figure,streetView)
}

export function buildBari(root:T.Group,data:Data,high:boolean,figure?:Figure,streetView=false){
  const route:Waypoint[]=data.route.map(([x,z,name])=>({x,z,name}))
  let distance=0
  for(let i=1;i<route.length;i++)distance+=Math.hypot(route[i].x-route[i-1].x,route[i].z-route[i-1].z)
  const a=new Atelier(root,high)
  towns(a,data,route,streetView);boulevard(a,route);basilica(a,data);theatre(a,data);memorial(a,data,figure)
  if(streetView)piazza(a,data)
  a.finish()
  return {route,distance,roads:data.roads}
}
