import * as T from 'three'
import {block,glow,lamp,piece} from './flight-world'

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
