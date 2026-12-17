import * as T from 'three'
import {attach,block,dice,glow,lamp,piece,TAU,V} from './flight-world'

function alloy(tint:number,finish=.5){
  // Reflection bands use the direction of the incident ray, not fixed screen coordinates.
  return new T.ShaderMaterial({
    uniforms:{tint:{value:new T.Color(tint)},finish:{value:finish}},
    vertexShader:`
      varying vec3 normalView,eye;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        normalView=normalMatrix*normal;
        eye=-p.xyz;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec3 normalView,eye;
      uniform vec3 tint;
      uniform float finish;
      void main(){
        vec3 n=normalize(normalView),v=normalize(eye),r=reflect(-v,n);
        float horizon=r.y+.14*r.x;
        vec3 env=mix(vec3(.009,.021,.043),vec3(.39,.66,.84),smoothstep(.0,.79,horizon));
        float tower=.075+.22*fract(sin(floor(r.x*19.+r.z*11.))*134.771);
        env*=mix(.19,1.,smoothstep(tower-.05,tower+.05,horizon));
        env+=vec3(.98,.695,.38)*exp(-14.*abs(horizon-.31));
        env+=vec3(.39,.52,.71)*exp(-10.*abs(horizon+.47));
        float gloss=pow(max(0.,dot(r,normalize(vec3(-.84,.49,.5)))),24.+finish*44.);
        float edge=pow(1.-clamp(dot(n,v),0.,1.),2.9);
        vec3 c=tint*(env*(.76+finish*.41)+.016)+gloss*vec3(1.,.89,.63)+edge*vec3(.22,.31,.41);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  })
}
export function aircraft(scene:T.Group,map:T.Texture){
  const root=block(scene)
  const pearl=alloy(0xb9c9d4),carbon=alloy(0x454954),glass=alloy(0x41586e,.9)
  const mint=lamp(0x48ed9c),ice=lamp(0xb7f9ff),rim=lamp(0x25d9f9)
  const cube=new T.BoxGeometry()
  const ball=new T.SphereGeometry(1,16,14)
  const box=(x:number,y:number,z:number,a:number,h:number,b:number,m:T.Material)=>{
    const part=piece(root,cube,m,x,y,z)
    part.scale.set(a,h,b);return part
  }
  function panel(side:number,pts:number[][],m:T.Material){
    const verts:number[]=[],inds:number[]=[]
    for(const delta of [0,-.077])for(const [x,y,z] of pts)verts.push(side*x,y+delta,z)
    const n=pts.length
    for(let i=1;i<n-1;i++)inds.push(0,i,i+1,n,n+i+1,n+i)
    for(let i=0;i<n;i++){
      const j=(i+1)%n
      inds.push(i,n+i,n+j,i,n+j,j)
    }
    const geom=new T.BufferGeometry()
    geom.setAttribute('position',new T.Float32BufferAttribute(verts,3))
    geom.setIndex(inds);geom.computeVertexNormals()
    m.side=T.DoubleSide
    piece(root,geom,m)
  }
  const drives:T.Mesh[]=[]
  for(const s of [-1,1]){
    panel(s,[[.15,.095,-2.16],[2.43,.04,1.14],[2.31,.04,1.37],[.33,.16,.9]],pearl)
    panel(s,[[.58,.13,-1.15],[2.21,.09,1.02],[2.04,.11,1.11],[.65,.21,.76]],carbon)
    panel(s,[[.71,.16,.49],[1.84,.115,1.07],[1.67,.124,1.1],[.8,.18,.84]],mint)
    panel(s,[[.56,.19,-.17],[.97,1.04,1.07],[1.11,.96,1.42],[.61,.12,1.04]],carbon)
    panel(s,[[.95,.99,1.08],[1.09,.93,1.4],[1.05,.86,1.37],[.89,.87,.96]],mint)
    box(2.26*s,.062,1.21,.21,.058,.081,s>0?rim:mint)
    piece(root,ball,carbon,.53*s,.07,.29).scale.set(.254,.245,1.1)
    for(let i=0;i<4;i++){
      const d=.23-.01*i
      piece(root,new T.CylinderGeometry(d,d+.01,.116,14),i%2?pearl:carbon,.535*s,.052,.99+.083*i).rotation.x=Math.PI/2
    }
    piece(root,ball,ice,.535*s,.05,1.32).scale.set(.155,.155,.16)
    const plume=piece(root,new T.ConeGeometry(.139,.87,13),rim,.535*s,.05,1.82)
    plume.rotation.x=Math.PI/2;drives.push(plume)
    glow(root,map,0x52dfff,.535*s,.056,1.61,1.39,.93)
  }
  piece(root,ball,pearl,0,.1,-.38).scale.set(.46,.29,2.1)
  piece(root,ball,glass,0,.29,-.73).scale.set(.314,.289,.91)
  box(0,.35,.72,.125,.061,.67,carbon)
  box(0,.382,.84,.061,.023,.34,rim)
  return {root,jet:(clock:number,boost:number)=>{
    for(const [i,p] of drives.entries()){
      p.scale.y=.8+.24*Math.cos(i+clock*15)+.85*boost
      p.position.z=1.36+p.scale.y*.435
    }
  }}
}

// The Keener. The hinges of an enormous acoustic horn replace its jaw.
// During the second pass the suspended rings pull free, then open into a ribbed fan.
export function keener(scene:T.Group,map:T.Texture){
  const body=block(scene),head=block(body,0,.295,.052),thorax=block(body)
  const chrome=alloy(0xf4fcff,.86),tungsten=alloy(0x465964,.6),oil=alloy(0x22252f,.28)
  const red=lamp(0xff673a),white=lamp(0xffe6be)
  const sphere=new T.SphereGeometry(1,26,18),cube=new T.BoxGeometry()
  const ell=(root:T.Group,x:number,y:number,z:number,a:number,b:number,c:number,m:T.Material)=>{
    const item=piece(root,sphere,m,x,y,z);item.scale.set(a,b,c);return item
  }
  const hoop=(root:T.Group,z:number,r:number,d:number,m:T.Material)=>piece(root,new T.TorusGeometry(r,d,8,56),m,0,0,z)
  const frame=(root:T.Group,x:number,y:number,z:number,a:number,b:number,c:number,m:T.Material)=>{
    const item=piece(root,cube,m,x,y,z);item.scale.set(a,b,c);return item
  }
  const profile=[[0,-.295],[.062,-.268],[.104,-.185],[.089,-.118],[.165,-.046],[.197,.084],[.176,.126],[.089,.179],[.052,.216],[.044,.269],[0,.292]]
  piece(thorax,new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),36),tungsten).scale.z=.72
  const iris=block(thorax,0,.016,.119)
  hoop(iris,0,.098,.017,chrome)
  hoop(iris,.009,.074,.009,red)
  ell(iris,0,0,.01,.067,.067,.052,oil)
  ell(iris,0,0,.064,.016,.047,.012,white)
  const pulse=glow(iris,map,0xff6532,0,0,.075,.53,.78)
  const ring=block(thorax,0,.202,-.113)
  hoop(ring,0,.274,.009,chrome)
  hoop(ring,.015,.25,.002,red)
  const haloSpin=block(ring)
  for(let i=0;i<19;i++){
    const a=TAU*i/19
    frame(haloSpin,.27*Math.cos(a),.27*Math.sin(a),0,.017,.067,.023,i%5?chrome:white).rotation.z=a-Math.PI/2
  }
  ell(head,0,0,-.01,.087,.127,.097,chrome)
  ell(head,0,.001,.052,.079,.084,.063,oil)
  const jaw=block(head,0,-.039,.094)
  for(let i=0;i<5;i++){
    const r=.030+i*.007
    hoop(jaw,.011*i,r,.005,i===4?chrome:tungsten)
  }
  ell(jaw,0,0,.039,.037,.039,.009,red)
  ell(jaw,0,0,.047,.02,.025,.009,oil)
  const arms:T.Group[]=[],palms:T.Group[]=[],fans:T.Group[]=[]
  for(const s of [-1,1]){
    const face=block(head,.039*s,.044,.094)
    ell(face,0,0,0,.043,.013,.028,white)
    ell(face,0,0,.024,.004,.012,.008,oil)
    face.rotation.z=s*.37
    glow(face,map,0xff6223,0,0,.04,.131,.73)
    const collar=block(thorax,s*.154,.096,.029)
    ell(collar,0,0,0,.098,.094,.079,chrome)
    const arm=block(collar)
    arms.push(arm)
    ell(arm,0,-.136,0,.048,.161,.044,tungsten)
    ell(arm,0,-.278,0,.056,.055,.061,chrome)
    const palm=block(arm,0,-.267,.012)
    palms.push(palm)
    ell(palm,0,-.122,.016,.046,.147,.069,chrome)
    ell(palm,0,-.254,.012,.065,.037,.045,oil)
    for(let k=0;k<5;k++){
      const finger=frame(palm,(k-2)*.031,-.331,.017,.016,.143-Math.abs(k-2)*.016,.018,chrome)
      finger.rotation.z=.13*(k-2)
      finger.rotation.x=.25*k-.61
    }
    const leg=block(thorax,.078*s,-.218)
    leg.rotation.z=s*.21
    ell(leg,0,-.095,0,.055,.151,.064,chrome)
    ell(leg,0,-.247,-.033,.036,.087,.042,tungsten)
    for(let i=0;i<5;i++){
      const plate=ell(thorax,.077*s,-.113+i*.035,.079,.089-i*.003,.019,.041,chrome)
      plate.rotation.z=s*(.38+i*.1)
    }
    for(let i=0;i<8;i++){
      const fan=block(thorax,s*.091,.103-i*.031,-.056)
      fans.push(fan)
      const len=.58-i*.022
      const blade=piece(fan,new T.ConeGeometry(.031,len,6),i%2?chrome:tungsten,s*len*.52,0,0)
      blade.rotation.z=-s*Math.PI/2
      ell(fan,s*len,0,0,.012,.012,.012,i%2?red:white)
    }
  }
  const random=dice(124),debris=new T.InstancedMesh(new T.IcosahedronGeometry(1),new T.MeshStandardMaterial({color:0x9cadbe,metalness:.43}),145)
  debris.frustumCulled=false;body.add(debris)
  const seeds=Array.from({length:debris.count},()=>[TAU*random(),random()-.5,.02+random()*.098,.52+random()*.58])
  const m=new T.Object3D()
  let demise=-1
  function pose(clock:number,phase:number,reach:number,freeze:number,death:number,reduced:boolean,voice=0){
    const gain=reduced?.42:1
    const breathing=Math.sin(clock*1.52)*gain
    head.rotation.set(.16+.18*reach,.21*breathing,.12*Math.sin(clock*.83)+.39*reach)
    const strain=voice*gain
    jaw.scale.y=.69+.43*reach+.21*breathing+.68*freeze+.39*strain
    jaw.rotation.x=.16+.37*reach+.15*strain
    head.rotation.x-=.056*strain
    iris.rotation.z=clock*.46*gain
    pulse.material.opacity=Math.min(1,.56+.12*breathing+.24*reach+.16*strain)
    ring.rotation.y=.35*breathing
    haloSpin.rotation.z=clock*.21*gain
    ring.scale.setScalar(1+phase*.28+freeze*.076)
    arms.forEach((v,i)=>{
      const s=i?1:-1
      v.rotation.z=s*(.63+.18*breathing+reach*1.54)
      v.rotation.x=-.24-.38*Math.sin(clock*.83+2*i)
      palms[i].rotation.x=-1.24-.84*reach
      palms[i].rotation.z=-s*(.65+.37*breathing)
    })
    fans.forEach((v,i)=>{
      const j=i%8,side=i<8?-1:1
      v.scale.setScalar(.074+.23*phase+.21*reach)
      v.rotation.z=side*(1.15-j*.25+.16*Math.sin(clock*.52+j*.35))
      v.rotation.y=side*(.21+.46*Math.cos(j+clock*.45))
    })
    for(const [i,[a,h,r,d]] of seeds.entries()){
      const q=clock*(i%2===0?.61:-.34)*gain+a
      const k=.48+.11*phase+death*.73
      m.position.set(Math.cos(q)*k*d,h*1.25,Math.sin(q)*k*d)
      m.scale.set(r*.31,r*.72,r*.18)
      m.rotation.set(q,h+q,clock*.23)
      m.updateMatrix();debris.setMatrixAt(i,m.matrix)
    }
    debris.instanceMatrix.needsUpdate=true
    if(death!==demise){
      demise=death
      for(const o of [thorax,head]){
        o.scale.set(Math.max(.004,1-death),1+death*.57,Math.max(.004,1-death))
      }
    }
  }
  return {body,pose}
}
