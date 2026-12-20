import * as T from 'three'
import type {World} from './api'
import {glass,motes,universe} from './ether-light.ts'

const {PI,sin,cos}=Math
const dark=0x141626,carbon=0x252031,steel=0xac9f92,mint=0x48ed9c,ice=0x62e4ff,blue=0x3e70ff,paper=0xffebb2
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
type Part={matrix:T.Matrix4;color:number}
type Shape='body'|'lit'|'cable'|'hoop'
type Recipe=Record<Shape,Part[]>
function empty():Recipe{return {body:[],lit:[],cable:[],hoop:[]}}

// Metric cutaways derived from the calibrated desktop, window and bed. The
// luminous wire cuboid replaces the near walls to preserve the sight line.
function cell(level:number){
  const hero=level===2,detail=level>0,parts=empty(),a=new T.Object3D()
  function set(shape:Shape,c:number,x:number,y:number,z:number,X:number,Y:number,Z:number,rx=0,ry=0,rz=0){
    a.position.set(x,y,z);a.scale.set(X,Y,Z);a.rotation.set(rx,ry,rz,'YXZ')
    a.updateMatrix();parts[shape].push({matrix:a.matrix.clone(),color:c})
  }
  const box=(...args:Parameters<typeof set> extends [any,...infer Rest]?Rest:never)=>set('body',...args)
  const lit=(...args:Parameters<typeof box>)=>set('lit',...args)
  function rod(c:number,r:number,p:T.Vector3,q:T.Vector3){
    const d=q.clone().sub(p);a.scale.set(r,d.length(),r)
    a.position.lerpVectors(p,q,.5);a.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())
    a.updateMatrix();parts.cable.push({matrix:a.matrix.clone(),color:c})
  }
  // 4.2 × 4.1 × 2.86 shell. Material breaks expose the gaps between echoes.
  for(const s of [-1,1]){
    for(const z of [-2,2]){
      box(carbon,s*2.08,.685,z,.053,2.86,.057)
      if(detail)lit(ice,s*2.048,.685,z,.004,2.86,.007)
    }
    for(const y of [-.745,2.115]){
      box(dark,0,y,s*2,4.2,.068,.07);box(dark,s*2.08,y,0,.065,.068,4.1)
      if(detail)lit(s>0?mint:ice,0,y+.045,s*2,4.12,.01,.01)
    }
  }
  box(dark,0,-.8,0,4.2,.11,4.07)
  if(detail){
    for(let i=0;i<17;i++)box(i%3===0?0x694150:0x5c3a42,0,-.745,-1.92+i*.24,4.14,.033,.234)
    box(0x5d5161,-1.38,.68,-1.99,1.34,2.8,.044)
    box(0x675363,1.47,.68,-1.99,1.15,2.8,.044)
    for(let i=0;i<9;i++)lit(0x4d7186,0,-.4+i*.31,-1.98,1.85,.012,.02)
  }
  // Rear window, timber bed, folded duvet, pillow and wall shelf.
  lit(0x8bc4e1,-1.39,.866,-1.939,1.07,1.46,.022)
  box(carbon,-1.39,.866,-1.915,.068,1.49,.046)
  box(carbon,-1.39,.866,-1.914,1.11,.056,.046)
  box(0x53333a,1.45,-.58,.73,1.04,.28,2.09)
  box(0xb9a894,1.46,-.342,.74,1.03,.22,2.07)
  box(0x396177,1.45,-.176,.3,1.05,.113,1.26)
  box(paper,1.44,-.163,1.49,.79,.144,.423,0,-.15)
  if(detail){
    box(0x552f35,1.42,-.22,1.807,1.1,.94,.045)
    for(let j=0;j<12;j++)box(0x395c78,.96+j*.087,-.117,.32,.052,.022+.011*cos(j),1.25)
    box(steel,-1.86,.41,1.1,.335,.043,1.45)
    for(let j=0;j<11;j++)box([carbon,mint,steel,blue][j%4],-1.83,.56,.63+j*.072,.173,.25+.05*sin(j*8),.065,0,0,.072)
    box(0x201e2e,-1.84,.77,-.24,.088,1.95,.95)
    lit(0x4f706b,-1.789,.77,-.24,.012,1.83,.84)
  }
  // The Gawfolk display is the cell's optical centre. Local desktop z zero.
  const table=-1.24
  function desk(c:number,x:number,y:number,z:number,X:number,Y:number,Z:number,rx=0,glow=false){
    set(glow?'lit':'body',c,x,y,table+z,X,Y,Z,rx)
  }
  desk(dark,0,0,0,1.57,.04,.68)
  desk(dark,0,.16,-.22,1.49,.025,.21)
  desk(blue,0,-.04,.21,1.39,.018,.02,0,true)
  desk(mint,0,.15,-.345,1.38,.021,.022,0,true)
  for(const s of [-1,1]){
    desk(dark,s*.694,-.37,0,.06,.74,.57)
    desk(dark,s*.56,.08,-.22,.048,.155,.171)
    desk(dark,s*.62,.358,-.16,.205,.367,.216)
    if(detail){
      set('hoop',0x969da5,s*.62,.32,table-.045,.08,.08,.021)
      set('hoop',0x232332,s*.62,.32,table-.045,.063,.063,.038)
      desk(0x82ff91,s*.62,.496,-.048,.014,.017,.007,0,true)
      for(let j=0;j<5;j++)desk(0xf5bd6a,s*.62,.445+j*.005,-.047,.048,.002,.006,0,true)
    }
  }
  desk(carbon,0,.32,-.17,.03,.29,.03)
  desk(dark,0,.46,-.156,.627,.358,.026)
  desk(0x10233a,0,.46,-.14,.608,.336,.005,0,true)
  desk(ice,0,.46,-.133,.51,.008,.004,0,true)
  desk(steel,-.435,.036,.093,.325,.016,.228)
  desk(dark,-.435,.145,-.024,.325,.213,.008,-.19)
  desk(mint,-.435,.145,-.016,.303,.182,.003,-.19,true)
  desk(steel,.015,.052,.054,.293,.059,.191)
  desk(dark,.486,.054,.045,.367,.056,.264)
  if(detail){
    desk(dark,0,-.097,.173,1.29,.024,.31)
    desk(carbon,0,-.077,.185,.446,.016,.15)
    desk(0xf3374b,0,-.072,.264,.435,.009,.006,0,true)
    for(let i=0;i<5;i++)desk(dark,-.092+i*.051,.084,.056,.027,.02,.027)
    set('hoop',0x5daac9,0,.46,table-.129,.126,.126,.022)
    const n=hero?8:4
    for(let i=0;i<n;i++)for(let j=0;j<n;j++)
      desk((i+j)%3===0?ice:0xffdcb7,.397+.203*i/n,.085,-.021+.197*j/n,.174/n,.007,.159/n,0,true)
    // Articulated arm, pop screen and red XLR lead.
    const A=V(.402,.16,table-.17),B=V(.55,.639,table-.15),C=V(.13,.852,table-.04),D=V(-.047,.793,table+.038)
    for(const [u,v] of [[A,B],[B,C],[C,D]]){
      rod(dark,.021,u,v);const offset=V(.014,.019,.016)
      rod(0xe54839,.007,u.clone().add(offset),v.clone().add(offset))
    }
    rod(dark,.043,D.clone().add(V(0,-.093)),D.clone().add(V(0,.071)))
    set('hoop',0x2e2634,-.062,.777,table+.116,.083,.086,.07)
    for(const x of [-.251,-.124]){
      set('hoop',carbon,x,.236,table-.13,.055,.064,.043)
      for(const s of [-1,1])desk(dark,x+s*.05,.205,-.102,.037,.061,.061)
    }
    if(hero){
      for(let i=0;i<24;i++)desk(i%2?ice:0xa8ccf8,-.25+i*.021,.46,-.129,.006,.02+.11*(.5+.5*sin(i*1.77)),.004,0,true)
      for(let i=0;i<10;i++)desk(0xcfd9dc,-.564+i*.028,.052,.069,.023,.004,.106)
      for(let j=0;j<5;j++){
        let a=V(.2+j*.065,-.047,table-.24)
        for(let i=1;i<=9;i++){
          const b=V(.2+j*.065+(j-2)*.05*i,-.05-.087*i+.02*sin(i*1.2),table-.24+.046*i+.13*sin(i+j))
          rod(j===1?0x9f4b39:dark,.007,a,b);a=b
        }
      }
    }
  }
  return parts
}

// Keep the coarse rooms beyond the fog falloff. Only the tiny fittings
// have a shorter window. InstancedMesh has one draw range for the whole
// batch, so compact its sorted, immutable source only on crossing a sector.
function depthWindow(mesh:T.InstancedMesh,radius:number){
  const matrix=mesh.instanceMatrix,color=mesh.instanceColor!
  const transforms=matrix.array.slice(),colors=color.array.slice()
  matrix.setUsage(T.DynamicDrawUsage);color.setUsage(T.DynamicDrawUsage)
  let start=0,end=mesh.count
  function index(z:number){
    let a=0,b=matrix.count
    while(a<b){
      const m=(a+b)>>>1
      if(transforms[16*m+14]<z)a=m+1
      else b=m
    }
    return a
  }
  return (z:number)=>{
    const lo=index(z-radius),hi=index(z+radius)
    if(lo===start&&hi===end)return
    mesh.count=hi-lo
    if(lo!==start||hi>end){
      matrix.array.set(transforms.subarray(lo*16,hi*16))
      color.array.set(colors.subarray(lo*3,hi*3))
      matrix.clearUpdateRanges();color.clearUpdateRanges()
      matrix.addUpdateRange(0,mesh.count*16);color.addUpdateRange(0,mesh.count*3)
      matrix.needsUpdate=color.needsUpdate=true
    }
    start=lo;end=hi
  }
}

// Collapse details into their own centres just before they leave the
// window. The four-metre margin covers both sides of each 8 m sector.
function surfaces(end:number){
  const body=new T.MeshStandardMaterial({roughness:.5,metalness:.2})
  const lit=new T.MeshBasicMaterial()
  for(const material of [body,lit]){
    material.onBeforeCompile=shader=>{
      shader.uniforms.cellRange={value:new T.Vector2(end-9,end)}
      shader.vertexShader='uniform vec2 cellRange;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float distanceZ=abs((modelMatrix*instanceMatrix[3]).z-cameraPosition.z);
        transformed*=1.-smoothstep(cellRange.x,cellRange.y,distanceZ);
      `)
    }
  }
  return {body,lit}
}

export function buildSpace(w:World,points:T.Vector3[]){
  const {scene,high}=w
  const field=universe(w)
  scene.fog=new T.FogExp2(0x121b31,high?.019:.027)
  // Match the warm source in the sky and its reflection in the facets.
  const key=new T.DirectionalLight(0xffd5a5,2.48);key.position.set(6.2,2.7,-8.8)
  const blueFill=new T.DirectionalLight(0x76bdff,1.88);blueFill.position.set(-5,1.3,4.7)
  scene.add(key,blueFill,new T.HemisphereLight(0xb3d6fd,0x966aac,.96))

  const recipe=[cell(0),cell(1),cell(2)],parts=empty()
  const transform=new T.Object3D(),windows:T.Vector3[]=[]
  function place(level:number,center:T.Vector3,size:number,yaw:number,roll:number,tilt:number,target=parts){
    transform.position.copy(center);transform.rotation.set(tilt,yaw,roll,'ZXY')
    transform.scale.setScalar(size);transform.updateMatrix()
    if(level>0)windows.push(V(-1.39,.866,-1.868).applyMatrix4(transform.matrix))
    for(const k of Object.keys(parts) as Shape[]){
      for(const part of recipe[level][k]){
        target[k].push({color:part.color,matrix:new T.Matrix4().multiplyMatrices(transform.matrix,part.matrix)})
      }
    }
  }
  const fractures:T.Matrix4[]=[]
  for(let i=0;i<17;i++){
    const a=PI+i*2.342,center=points[i],x=cos(a),y=sin(a)
    for(const sign of [-1,1]){
      const root=V(center.x+x*sign*8.56,center.y+y*sign*8.56-.64,center.z)
      // Leave space to turn at spawn, including the near corner of the bed.
      if(i===0&&sign===1)root.set(-7.2,-.85,-6.9)
      place(sign===1?(high&&i%3===0?2:1):0,root,i===0&&sign===1?2.36:1.75,sign===1?.44:-.35,i===0&&sign===1?0:a-(sign===1?PI:0),.1*sin(i))
      transform.position.set(root.x*1.47,root.y*1.28+3.1,root.z+3.54)
      transform.rotation.set(.54*i,.4+a,.3+sign*.44)
      transform.scale.set(1.31,2.7,.51);transform.updateMatrix();fractures.push(transform.matrix.clone())
    }
    const rings=high?8:4
    for(let j=0;j<rings;j++){
      const angle=j*(2*PI/rings)+a,r=19+sin(i+j)*3.1
      place(0,V(cos(angle)*r,sin(angle)*r,center.z),1.48+.38*cos(i+2*j),.65*sin(j),angle+PI/2,-.08*j)
    }
  }
  // Both ends continue past the flight volume. The outer colonnade is a
  // periodic lattice. Its only moving seam lies beyond the fog horizon.
  for(const s of [-1,1])for(let i=0;i<(high?4:3);i++)for(let j=0;j<4;j++){
    const a=PI*.5*j+.39*i,r=11-i*2.7
    const z=(s===1?16:points[17].z-14)+s*(13+11*i)
    place(0,V(cos(a)*r,sin(a)*r,z),1.46-i*.15,a*.4,a+.68,.21)
  }
  const outer=empty(),limit=high?6:4,around=high?7:4,period=16
  const repeats:T.InstancedMesh[]=[]
  for(let i=-limit;i<=limit;i++)for(let j=0;j<around;j++){
    const a=2*PI*j/around+.36,r=44+3*sin(j*6)
    place(0,V(r*cos(a),r*sin(a),period*i+5*cos(3*j)),2.46,.5+a,a+PI/2,-.33,outer)
  }
  const geos:Record<Shape,T.BufferGeometry>={
    body:new T.BoxGeometry(),lit:new T.BoxGeometry(),cable:new T.CylinderGeometry(1,1,1,high?7:5),
    hoop:new T.TorusGeometry(1,.119,high?5:4,high?18:12)
  }
  const far=high?112:80,near=high?45:32
  const rooms=surfaces(far-4),fittings=surfaces(near-4),arches=surfaces(limit*period-22)
  const color=new T.Color(),ranges:((z:number)=>void)[]=[]
  for(const group of [parts,outer])for(const k of Object.keys(group) as Shape[]){
    const list=group[k]
    if(!list.length)continue
    const small=k==='hoop'||k==='cable',surface=group===outer?arches:small?fittings:rooms
    const batch=new T.InstancedMesh(geos[k],k==='lit'?surface.lit:surface.body,list.length)
    if(group===parts)list.sort((a,b)=>a.matrix.elements[14]-b.matrix.elements[14])
    list.forEach(({color:hex,matrix},i)=>{batch.setMatrixAt(i,matrix);batch.setColorAt(i,color.setHex(hex))})
    batch.name=(group===outer?'Horizon / ':'Studio / ')+k
    if(group===outer)repeats.push(batch)
    batch.computeBoundingSphere();scene.add(batch)
    if(group===parts){
      ranges.push(depthWindow(batch,small?near:far))
    }
  }
  const refracting=new T.InstancedMesh(new T.OctahedronGeometry(1,0),glass(w.mild),fractures.length)
  refracting.name='Etere / prisms'
  refracting.count=0
  refracting.instanceMatrix.setUsage(T.DynamicDrawUsage)
  refracting.frustumCulled=false
  scene.add(refracting)
  const facets=fractures.map(matrix=>({matrix,center:V().setFromMatrixPosition(matrix),distance:0}))
  const order:T.Matrix4[]=[]
  const furthest=(a:typeof facets[number],b:typeof facets[number])=>b.distance-a.distance
  const previous=V(Infinity,Infinity,Infinity)
  function prisms(eye:T.Vector3){
    if(previous.equals(eye))return
    previous.copy(eye)
    // Transparent instances within one batch are not sorted by the renderer.
    for(const f of facets)f.distance=f.center.distanceToSquared(eye)
    facets.sort(furthest)
    let n=0
    for(const f of facets){
      if(f.distance>51*51)continue
      if(order[n]!==f.matrix){
        refracting.setMatrixAt(n,f.matrix);order[n]=f.matrix
        refracting.instanceMatrix.needsUpdate=true
      }
      n++
    }
    refracting.count=n
  }
  const ribbon=new T.CatmullRomCurve3(points)
  const glints=ribbon.getPoints(17*16)
  const path=new T.BufferGeometry().setFromPoints(glints)
  // A sheet viewed along the route should never have a square point sprite
  // in front of it. Fade the last few metres and filter the light in screen space.
  const trail=new T.Points(path,new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      varying float light;
      void main(){
        vec4 mv=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*mv;
        float z=max(.1,-mv.z);
        light=smoothstep(2.5,5.,z)*(1.-smoothstep(17.,41.,z));
        gl_PointSize=clamp(43./z,2.,9.);
      }`,
    fragmentShader:`
      varying float light;
      void main(){
        vec2 p=gl_PointCoord*2.-1.;
        float glow=max(0.,1.-dot(p,p));
        gl_FragColor=vec4(.49,.97,1.,glow*glow*light);
      }`
  }))
  trail.name='Etere / page ribbon';scene.add(trail)
  const dust=motes(w,windows)
  let sector=Infinity
  return {field,update(gaze:T.Vector3,time:number){
    const center=Math.round(gaze.z/8)*8
    if(center!==sector){
      sector=center
      for(const range of ranges)range(center)
    }
    for(const mesh of repeats)mesh.position.z=Math.round(gaze.z/period)*period
    prisms(gaze);dust(time)
  }}
}
