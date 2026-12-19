import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {block,glow,lamp,piece,V} from './flight-world'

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
        // Inverse camera rotation keeps reflections level as the chase camera banks.
        vec3 n=normalize(normalView),v=normalize(eye),r=reflect(-v,n)*mat3(viewMatrix);
        float horizon=r.y;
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
// The same winding must cover the outside of both mirrored half-wings.
// Separate hard edges keep specular light from bleeding through the skin.
function plate(vertices:T.Vector3[],thickness:T.Vector3){
  const [a,b,c]=vertices
  if(b.clone().sub(a).cross(c.clone().sub(a)).dot(thickness)>0)vertices.reverse()
  const back=vertices.map(v=>v.clone().add(thickness))
  const xyz:number[]=[]
  function triangle(a:T.Vector3,b:T.Vector3,c:T.Vector3){
    for(const v of [a,b,c])xyz.push(v.x,v.y,v.z)
  }
  for(let i=1;i<vertices.length-1;i++){
    triangle(vertices[0],vertices[i],vertices[i+1])
    triangle(back[0],back[i+1],back[i])
  }
  for(let i=0;i<vertices.length;i++){
    const j=(i+1)%vertices.length
    triangle(vertices[i],back[i],back[j]);triangle(vertices[i],back[j],vertices[j])
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.computeVertexNormals()
  g.setIndex(Array.from({length:xyz.length/3},(_,i)=>i))
  return g
}

// Merge only rigid parts. Elevons rotate about their own swept hinges.
function shell(){
  const groups=new Map<T.Material,T.BufferGeometry[]>()
  function add(g:T.BufferGeometry,m:T.Material){
    g.deleteAttribute('uv')
    const list=groups.get(m)
    if(list)list.push(g)
    else groups.set(m,[g])
  }
  function finish(root:T.Group){
    for(const [m,parts] of groups){
      piece(root,mergeGeometries(parts),m)
      for(const g of parts)g.dispose()
    }
    groups.clear()
  }
  return {add,finish}
}

function exhaust(){
  return new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`
      varying float aft;
      void main(){
        aft=uv.y;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying float aft;
      void main(){
        float core=1.-smoothstep(.0,.47,aft);
        vec3 heat=mix(vec3(.026,.38,.84),vec3(.69,1.,1.),core);
        float rings=.81+.19*cos(35.*aft);
        gl_FragColor=vec4(heat,rings*(1.-smoothstep(.03,1.,aft)));
        #include <colorspace_fragment>
      }`
  })
}

type Profile={high?:boolean;touch?:boolean;reduced?:boolean}
export function aircraft(scene:T.Group,map:T.Texture,view:Profile={}){
  const root=block(scene),body=shell(),fine=view.high&&!view.touch
  const pearl=alloy(0xb9c9d4),carbon=alloy(0x454954),glass=alloy(0x41586e,.9)
  const mint=lamp(0x48ed9c),ice=lamp(0xb7f9ff),rim=lamp(0x25d9f9)
  const flame=exhaust(),facets=fine?16:10
  const fire=new T.CylinderGeometry(.012,.148,1,facets,1,true).rotateX(Math.PI/2).translate(0,0,.5)
  function box(x:number,y:number,z:number,a:number,h:number,b:number,m:T.Material){
    body.add(new T.BoxGeometry(a,h,b).translate(x,y,z),m)
  }
  function pod(x:number,y:number,z:number,a:number,h:number,b:number,m:T.Material){
    body.add(new T.SphereGeometry(1,facets,fine?12:9).scale(a,h,b).translate(x,y,z),m)
  }
  const wings=[-1,1].map(side=>{
    const point=(x:number,z:number,h=0)=>V(side*x,.146-.058*(x-.33)+.02*(z-.9)+h,z)
    const edge=(x:number)=>.9+.47*(x-.33)/1.98
    const hinge=(x:number)=>point(x,edge(x)-.29)
    const skin=V(0,-.074,0)
    body.add(plate([point(.15,-2.16),hinge(2.38),hinge(.33)],skin),pearl)
    body.add(plate([hinge(.33),hinge(.87),point(.87,edge(.87)),point(.33,.9)],skin),pearl)
    body.add(plate([hinge(2.2),hinge(2.38),point(2.43,1.14),point(2.31,1.37),point(2.2,edge(2.2))],skin),pearl)
    // The control surface fills a real opening along the trailing edge.
    const pivot=hinge(.89).add(V(0,-.027,0))
    const axis=hinge(2.18).sub(hinge(.89)).normalize().multiplyScalar(side)
    const moving=[point(.89,edge(.89)-.269),point(2.18,edge(2.18)-.269),
      point(2.18,edge(2.18)),point(.89,edge(.89))]
    const tab=piece(root,plate(moving.map(v=>v.sub(pivot)),V(0,-.054,0)),carbon)
    tab.name='Elevon '+(side===1?'R':'L')
    tab.position.copy(pivot)
    const stripe=(x:number,z:number)=>point(x,z,.009)
    body.add(plate([stripe(.56,-1.31),stripe(2.09,.94),stripe(1.69,.84),stripe(.65,.5)],V(0,-.012,0)),carbon)
    const trim=(x:number,z:number)=>point(x,z,.017)
    body.add(plate([trim(.66,.27),trim(1.72,.839),trim(1.52,.796),trim(.71,.55)],V(0,-.011,0)),mint)
    const nose=V(.56*side,.174,-.17),tail=V(.61*side,.12,1.04)
    const tip=V(.97*side,1.04,1.07),aft=V(1.11*side,.96,1.42)
    const p=nose.clone().lerp(tip,.86),q=tail.clone().lerp(aft,.86)
    const keel=V(-side*.062,.031,0)
    body.add(plate([nose,p,q,tail],keel),carbon)
    body.add(plate([p,tip,aft,q],keel),mint)
    box(2.29*side,.044,1.21,.17,.058,.081,side>0?rim:mint)
    const x=.535*side
    pod(x,.052,.29,.254,.245,1.1,carbon)
    for(let i=0;i<4;i++){
      const d=.23-.01*i
      const ring=new T.CylinderGeometry(d,d+.01,.092,facets,1,true).rotateX(Math.PI/2)
      body.add(ring.translate(x,.052,1.026+.092*i),i%2?pearl:carbon)
    }
    // Close the nozzle lip around the luminous throat, on axis with the plume.
    body.add(new T.RingGeometry(.147,.2,facets).translate(x,.052,1.348),carbon)
    pod(x,.052,1.33,.17,.17,.104,ice)
    const plume=piece(root,fire,flame,x,.052,1.36)
    const halo=glow(root,map,0x52dfff,x,.052,1.51,1.39,.93)
    return {side,tab,axis,plume,halo}
  })
  pod(0,.1,-.38,.46,.29,2.1,pearl)
  pod(0,.29,-.73,.314,.289,.91,glass)
  box(0,.35,.72,.125,.061,.67,carbon)
  box(0,.382,.84,.061,.023,.34,rim)
  body.finish(root)
  const {clamp}=T.MathUtils
  function jet(clock:number,boost:number){
    const calm=view.reduced,pitch=root.rotation.x,bank=root.rotation.z
    const thrust=calm?0:clamp(boost+Math.max(0,pitch)*.52,0,1.25)
    for(let i=0;i<wings.length;i++){
      const {tab,axis,side,plume,halo}=wings[i]
      // Both rise when pulling up; only the inside elevon rises in a level roll.
      const tilt=calm?0:clamp(.61*bank*side-1.13*pitch,-.39,.39)
      tab.quaternion.setFromAxisAngle(axis,tilt)
      const ripple=calm?0:.036*Math.cos(i+clock*15)
      plume.scale.z=.76+ripple+.71*thrust
      halo.scale.setScalar(1.24+.32*thrust)
    }
  }
  jet(0,0)
  return {root,jet}
}
