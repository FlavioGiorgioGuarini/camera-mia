import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Brass signal lamp, attached to the port gunwale. The hook is the origin of
// the moving parts. Distances are in metres, including the pendulum length.
export function lantern(boat:T.Group,high:boolean,detached=false){
 const V=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
 const brass=new T.MeshStandardMaterial({color:0xac6c31,metalness:.71,roughness:.31})
 const steel=new T.MeshStandardMaterial({color:0x393435,metalness:.61,roughness:.39})
 const copper=new T.MeshStandardMaterial({color:0x896046,roughness:.38,metalness:.55})
 const still=new T.Group(),hinge=new T.Group(),body=new T.Group()
 boat.add(still,hinge)
 hinge.position.set(-.56,1.052,.14);hinge.add(body);body.position.y=-.292
 const batches=new Map<T.Group,Map<T.Material,T.BufferGeometry[]>>()
 function append(parent:T.Group,g:T.BufferGeometry,m:T.Material){
  if(!batches.has(parent))batches.set(parent,new Map())
  const group=batches.get(parent)!
  if(!group.has(m))group.set(m,[])
  group.get(m)!.push(g)
 }
 function tube(parent:T.Group,m:T.Material,r:number,...pts:T.Vector3[]){
  append(parent,new T.TubeGeometry(new T.CatmullRomCurve3(pts),high?28:16,r,high?9:6),m)
 }
 const ring=(r:number,h:number,m=brass,th=.003)=>append(body,new T.TorusGeometry(r,th,6,high?44:24).rotateX(Math.PI/2).translate(0,h,0),m)
 function lathe(m:T.Material,...profile:[number,number][]){
  append(body,new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),high?48:24),m)
 }
 // Cantilever with a strap over the rail, an eye, and a suspended bail.
 if(!detached){
 tube(still,steel,.016,V(-.999,.654,.14),V(-1.014,.96,.14),V(-.932,1.109,.14),V(-.657,1.127,.14),V(-.56,1.084,.14))
 tube(still,copper,.009,V(-1.012,.847,.14),V(-.973,1.037,.14),V(-.884,1.09,.14),V(-.698,1.127,.14))
 for(let i=0;i<5;i++)append(still,new T.TorusGeometry(.051,.006,6,20).translate(-1.012,.712,.11+i*.015),i%2?steel:brass)
 append(still,new T.TorusGeometry(.021,.005,7,24).translate(-.56,1.067,.14),brass)
 }
 append(body,new T.TorusGeometry(.015,.004,7,20).rotateY(1.57).translate(0,.281,0),brass)
 tube(body,steel,.0045,V(-.089,.117,0),V(-.091,.192,0),V(-.06,.241,0),V(0,.268,0),V(.06,.241,0),V(.091,.192,0),V(.089,.117,0))
 lathe(steel,[.001,.187],[.035,.187],[.041,.175],[.046,.164],[.048,.147],[.097,.12],[.098,.114],[.077,.109],[.001,.109])
 lathe(steel,[.001,-.105],[.087,-.105],[.092,-.114],[.099,-.139],[.098,-.158],[.088,-.165],[.001,-.165])
 lathe(brass,[.001,-.06],[.023,-.06],[.024,-.078],[.05,-.092],[.051,-.108])
 for(const [r,h] of [[.035,.189],[.047,.157],[.098,.116],[.076,.105],[.09,-.105],[.096,-.131],[.1,-.156]])ring(r,h)
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8
  append(body,new T.CylinderGeometry(.004,.004,.004,6).rotateX(1.57).translate(0,.166,.046).rotateY(a),steel)
  if(i%2===0)tube(body,copper,.0028,...[-.108,-.052,.043,.115].map(h=>{
   const r=.092-.01*h/.17
   return V(Math.sin(a)*r,h,Math.cos(a)*r)
  }))
 }
 for(const s of [-1,1])tube(body,brass,.007,V(.09*s,-.133,0),V(.113*s,-.098,0),V(.109*s,.11,0),V(.087*s,.128,0))
 const oil=new T.MeshBasicMaterial({color:0xffe6a6})
 lathe(oil,[0,.081],[.008,.021],[.024,-.032],[.019,-.051],[.005,-.059])
 // The fresnel ribs catch the horizon as the lantern moves.
 const shade=new T.ShaderMaterial({
  uniforms:{tint:{value:new T.Color(0xff9d3e)},burn:{value:1}},
  transparent:true,depthWrite:false,
  vertexShader:`
    varying vec3 eye,n;varying vec2 v;
    void main(){vec4 p=modelViewMatrix*vec4(position,1.);eye=-p.xyz;n=normalMatrix*normal;v=uv;gl_Position=projectionMatrix*p;}
  `,
  fragmentShader:`
    varying vec3 eye,n;varying vec2 v;uniform vec3 tint;uniform float burn;
    void main(){
     float edge=pow(1.-clamp(dot(normalize(n),normalize(eye)),0.,1.),2.);
     float rib=.5+.5*cos(v.y*81.68);
     float hot=exp(-6.*abs(v.y-.39));
     float glint=pow(.5+.5*sin(v.x*25.+2.*v.y),28.);
     vec3 col=tint*(burn*(.58+1.12*hot)*(.65+.38*rib))+vec3(.65,.94,1.)*(glint*.34+edge*.38);
     gl_FragColor=vec4(col,clamp(.54+.24*edge+.08*rib,.0,.96));
     #include <colorspace_fragment>
    }
  `
 })
 lathe(shade,[.076,-.104],[.081,-.074],[.078,-.01],[.073,.07],[.065,.111])
 const light=new T.PointLight(0xff9641,1.37,3.8);body.add(light)
 for(const [parent,groups] of batches)for(const [m,gs] of groups){
  if(m!==shade)m.side=T.DoubleSide
  const merged=mergeGeometries(gs)
  parent.add(new T.Mesh(merged,m))
  gs.forEach(g=>g.dispose())
 }
 const swing=new T.Vector2(),rate=new T.Vector2(),target=new T.Vector2()
 return {body,light,hinge,tick(t:number,dt:number,answerAt:number,success:boolean,reduced:boolean){
  const flash=Math.exp(-Math.max(t-answerAt,0)*2.65)
  const flicker=reduced?0:.036*Math.sin(t*23)+.029*Math.sin(t*17.28)+.025*Math.cos(t*7.1)
  const wind=reduced?0:T.MathUtils.smoothstep(t,67,76)
  target.set(-boat.rotation.x+wind*.31,-boat.rotation.z+wind*.045*Math.sin(t*3))
  const step=Math.min(.05,Math.max(0,dt))/3
  for(let j=0;j<3;j++){
   rate.x+=(33.6*(target.x-swing.x)-2.34*rate.x)*step
   rate.y+=(33.6*(target.y-swing.y)-2.34*rate.y)*step
   swing.addScaledVector(rate,step)
  }
  hinge.rotation.set(reduced?0:swing.x,0,reduced?0:swing.y)
  light.intensity=1.42+flicker+flash*3.1
  light.color.setHex(success?0x62eade:0xff9947)
  shade.uniforms.tint.value.copy(light.color);shade.uniforms.burn.value=1+flicker+flash*1.1
  oil.color.setHex(success?0xc1fffd:0xffe1a1)
 }}
}
