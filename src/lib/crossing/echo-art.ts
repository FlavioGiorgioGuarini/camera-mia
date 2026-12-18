import * as T from 'three'
import type {World} from './api'
export type XYZ=[number,number,number]
type Shape='box'|'orb'|'shaft'|'cone'|'hoop'
const vertical=new T.Vector3(0,1,0)
export function group(root:T.Object3D,x=0,y=0,z=0){
  const g=new T.Group()
  g.position.set(x,y,z);root.add(g)
  return g
}
export function standard(color:number,metalness=.2,roughness=.55){
  return new T.MeshStandardMaterial({color,metalness,roughness})
}
export function mesh<M extends T.Material>(root:T.Object3D,geom:T.BufferGeometry,mat:M,x=0,y=0,z=0){
  const obj=new T.Mesh(geom,mat)
  obj.position.set(x,y,z);root.add(obj)
  return obj
}
// One instanced draw per primitive in each static or independently moving set.
export class Batch {
  private rows=new Map<Shape,[T.Matrix4,number][]>()
  private tmp=new T.Object3D()
  place(shape:Shape,c:number,x:number,y:number,z:number,width:number,height:number,depth:number,rx=0,ry=0,rz=0){
    this.tmp.position.set(x,y,z)
    this.tmp.scale.set(width,height,depth)
    this.tmp.rotation.set(rx,ry,rz,'YXZ')
    this.put(shape,c)
  }
  rod(c:number,a:XYZ,b:XYZ,r:number){
    const v=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a))
    this.tmp.position.fromArray(a).addScaledVector(v,.5)
    this.tmp.scale.set(r,v.length(),r)
    this.tmp.quaternion.setFromUnitVectors(vertical,v.normalize())
    this.put('shaft',c)
  }
  private put(shape:Shape,c:number){
    let list=this.rows.get(shape)
    if(!list){list=[];this.rows.set(shape,list)}
    this.tmp.updateMatrix()
    list.push([this.tmp.matrix.clone(),c])
  }
  bake(root:T.Object3D,lit=false,detail=8){
    const mat=lit?new T.MeshBasicMaterial():new T.MeshLambertMaterial()
    for(const [shape,list] of this.rows){
      const geo=shape==='box'?new T.BoxGeometry(1,1,1)
        :shape==='orb'?new T.SphereGeometry(1,detail,Math.max(4,detail-3))
        :shape==='hoop'?new T.TorusGeometry(1,.033,5,detail*4)
        :new T.CylinderGeometry(shape==='shaft'?1:.45,1,1,detail)
      const obj=new T.InstancedMesh(geo,mat,list.length)
      const color=new T.Color()
      list.forEach(([m,c],i)=>{obj.setMatrixAt(i,m);obj.setColorAt(i,color.setHex(c))})
      root.add(obj)
    }
    this.rows.clear()
    return mat
  }
}
export function balcony(w:World,at:XYZ,span:number,depth:number,alt:number){
  // Match projected width with the engine's portrait / landscape camera on resize.
  const d=Math.max(depth,span/(2*Math.tan(w.camera.fov*Math.PI/360)*w.camera.aspect))
  w.pos.set(at[0],at[1]+alt-w.eye,at[2]+d)
  w.yaw=0;w.pitch=-Math.atan2(alt,d)
}
export function lightRig(w:World,sky:number,ground:number,key:number){
  const fill=new T.HemisphereLight(sky,ground,1.35)
  const sun=new T.DirectionalLight(key,2.1)
  sun.position.set(-16,21,6)
  w.scene.add(fill,sun)
  return {sun,fill}
}
export function seaSky(w:World,twilight:boolean){
  w.scene.fog=new T.FogExp2(twilight?0x485b89:0xe9a889,twilight?.018:.014)
  const uniforms={
    uClock:{value:0},uDay:{value:twilight?.05:1},uSun:{value:new T.Vector3(-.25,.25,-1)}
  }
  const surface=(water:boolean)=>new T.ShaderMaterial({
    uniforms,side:water?T.FrontSide:T.BackSide,depthWrite:water,
    vertexShader:`varying vec3 v;
      void main(){vec4 p=modelMatrix*vec4(position,1.);v=p.xyz;
      gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`varying vec3 v; uniform float uClock,uDay; uniform vec3 uSun;
      void main(){
       vec3 ray=normalize(v-cameraPosition);
       vec3 horizon=mix(vec3(.24,.25,.49),vec3(1.,.52,.26),uDay);
       vec3 zenith=mix(vec3(.005,.012,.06),vec3(.09,.34,.57),uDay);
       vec3 sky=mix(horizon,zenith,smoothstep(0.,.61,ray.y));
       vec3 sun=normalize(uSun);
       float d=max(0.,dot(ray,sun));
       vec3 glow=mix(vec3(.34,.74,1.),vec3(1.,.86,.52),uDay);
       vec3 c=sky+glow*(.21*pow(d,36.)+1.6*smoothstep(.9988,.9991,d));
       ${water?`float t=uClock;
       float wave=sin(v.z*3.+t+sin(v.x*.61))+sin(v.x*1.6+v.z*6.5-t*1.25);
       float glint=max(0.,dot(reflect(ray,normalize(vec3(.05*wave,1.,.09*sin(v.z+t)))),sun));
       c=mix(vec3(.012,.065,.115),horizon,.43*pow(1.-abs(ray.y),6.));
       c+=glow*(pow(glint,57.)*.39+smoothstep(.988,1.,glint)*.45)+.012*wave;`
       :`vec2 uv=ray.xy*380.;vec2 id=floor(uv);
       float star=step(.992,fract(sin(dot(id,vec2(127.1,311.7)))*43758.5));
       c+=star*(1.-uDay)*smoothstep(.05,.4,ray.y)*(1.-smoothstep(.03,.34,length(fract(uv)-.5))); `}
       gl_FragColor=vec4(c,1.);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
      }`
  })
  mesh(w.scene,new T.SphereGeometry(184,28,16),surface(false)).renderOrder=-2
  mesh(w.scene,new T.PlaneGeometry(230,230),surface(true),0,-2.5,0).rotation.x=-Math.PI*.5
  return (time:number,day=twilight?.05:1,x=-.25,h=.25)=>{
    uniforms.uClock.value=w.reduced?0:time
    uniforms.uSun.value.set(x,h,-1)
    uniforms.uDay.value=day
  }
}
export function traveller(root:T.Object3D,spectral:boolean){
  const body=group(root),clothes=new Batch()
  const coat=spectral?0x73edf2:0xb6614a
  clothes.place('cone',coat,0,1,0,.26,.62,.2)
  clothes.place('orb',coat,0,1.31,0,.27,.15,.19)
  clothes.place('orb',spectral?0xe0ffff:0xd9a483,0,1.56,0,.143,.175,.145)
  clothes.place('orb',0x132237,0,1.65,.035,.15,.12,.142)
  clothes.place('box',0x173653,0,1.14,.183,.32,.39,.14)
  const mat=clothes.bake(body,spectral,10)
  if(spectral){mat.transparent=true;mat.opacity=.75}
  const limbs=[-1,1].map(s=>{
    const leg=group(body,s*.105,.78,0),arm=group(body,s*.235,1.34,0)
    const b=new Batch()
    b.rod(0x29354a,[0,0,0],[0,-.685,.015],.083)
    b.place('orb',0x1e2334,0,-.699,-.03,.095,.07,.155)
    b.bake(leg,spectral)
    b.rod(coat,[0,0,0],[s*.085,-.5,0],.07)
    b.place('orb',0xe8c9a9,s*.085,-.54,0,.07,.085,.07)
    b.bake(arm,spectral)
    return {leg,arm,s}
  })
  return {body,step:(angle:number)=>{for(const {arm,leg,s} of limbs){arm.rotation.x=angle*s;leg.rotation.x=-angle*s}}}
}
