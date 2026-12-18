import * as T from 'three'

// One immutable ink sheet. The physical instrument samples a different cell
// at each *reported* Mach number. No text painting or uploads in the loop.
function numerals(){
 if(typeof document==='undefined')return
 const sheet=document.createElement('canvas')
 sheet.width=576;sheet.height=192
 const g=sheet.getContext('2d')
 if(!g)return
 g.textAlign='center';g.textBaseline='middle';g.direction='ltr';g.fillStyle='white'
 for(let i=0;i<12;i++){
  const label=i===11?'MACH':String(i)
  g.font=(i===11?'bold 27':'900 84')+'px Arial, sans-serif'
  g.fillText(label,48+96*(i%6),i<6?147:51,85)
 }
 return new T.CanvasTexture(sheet)
}

export function meter(bike:T.Group,metal:T.Material,rim:T.Material,ice:T.Material,high:boolean){
 const panel=new T.Group()
 panel.name='Mars · Mach';panel.position.set(0,.779,-.37);panel.rotation.x=-.325
 bike.add(panel)
 // Clamped into both handgrips. Bottom lip seats inside the central spar.
 const frame=new T.Shape()
 frame.moveTo(-.133,-.267);frame.lineTo(.133,-.267)
 frame.lineTo(.235,-.137);frame.lineTo(.357,-.064);frame.lineTo(.365,.053);frame.lineTo(.252,.084)
 frame.absarc(0,0,.248,.42,Math.PI-.42,false)
 frame.lineTo(-.252,.084);frame.lineTo(-.365,.053);frame.lineTo(-.357,-.064);frame.lineTo(-.235,-.137)
 frame.closePath()
 const shell=new T.ExtrudeGeometry(frame,{depth:.115,bevelThickness:.014,bevelSize:.011,
  bevelSegments:high?2:1,curveSegments:high?12:7})
 shell.translate(0,0,-.132)
 panel.add(new T.Mesh(shell,metal))
 const collar=new T.Mesh(new T.TorusGeometry(.23,.013,high?8:5,high?56:36),rim)
 panel.add(collar)
 const slots=new T.InstancedMesh(new T.BoxGeometry(.061,.009,.011),ice,6)
 const m=new T.Matrix4()
 for(let i=0;i<6;i++){
  const side=i<3?-1:1
  m.makeRotationZ(side*.155).setPosition(side*.302,.028-(i%3)*.03,0)
  slots.setMatrixAt(i,m)
 }
 panel.add(slots)
 const clamps=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,high?10:7),metal,6)
 const collarColor=new T.Color().setRGB(2.4,2.4,2.6)
 for(let i=0;i<6;i++){
  const side=i<3?-1:1,band=i%3,offset=band===0?0:band===1?-.056:.068
  const r=band?.054:.041
  m.makeRotationX(1.401).scale(new T.Vector3(r,band?.026:.254,r))
  m.setPosition(side*.324,.769+offset*.169,-.301+offset*.986)
  clamps.setMatrixAt(i,m)
  if(band)clamps.setColorAt(i,collarColor)
 }
 bike.add(clamps)
 const sheet=numerals()
 if(!sheet){collar.material=ice;return}
 // x actual speed, y next lane, z successful alignment, w time through gate.
 const state=new T.Vector4()
 const glass=new T.ShaderMaterial({
  uniforms:{ink:{value:sheet},state:{value:state}},toneMapped:false,
  vertexShader:`
    varying vec2 p;
    void main(){
      p=uv*2.-1.;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader:`
    varying vec2 p;
    uniform sampler2D ink;
    uniform vec4 state;
    float mark(float id,vec2 q){
      vec2 cell=vec2(mod(id,6.),floor(id/6.));
      vec2 coord=cell+.5+clamp(q,-.49,.49);
      return texture2D(ink,coord/vec2(6.,2.)).a*(1.-step(.49,max(abs(q.x),abs(q.y))));
    }
    void main(){
      float speed=state.x,level=floor(speed);
      float r=length(p);
      vec3 mint=vec3(.11,.98,.53),frost=vec3(.82,.98,1.);
      vec3 dark=vec3(.002,.006,.014)+vec3(.004,.024,.032)*(1.-r);
      vec3 rgb=dark;
      if(r>.74){
        float u=5.+atan(p.x,p.y)*(5./2.38);
        float arc=smoothstep(.763,.793,r)*(1.-smoothstep(.91,.935,r));
        float section=smoothstep(.022,.085,min(fract(u),1.-fract(u)));
        float filled=1.-smoothstep(speed-.045,speed+.045,u);
        if(u>=0.&&u<10.)rgb+=arc*section*mix(vec3(.041,.125,.158),mix(mint,frost,.65*u*.1),filled);
        rgb+=.19*mint*(1.-smoothstep(.012,.036,abs(r-.969)));
      }
      float unit=mark(11.,(p-vec2(0.,.498))/vec2(.865,.755));
      float number=mark(level,(p-vec2(0.,-.006))/vec2(level>9. ? .987 : .688,.91));
      rgb=mix(rgb,mint,unit);
      rgb=mix(rgb,frost,number);
      // The same side and threshold as the flight check. At ten, remove
      // the cue immediately, even during the last portal approach.
      if(abs(state.y)>.5){
        vec2 a=vec2(p.x*state.y,p.y+.523);
        float edge=a.x+abs(a.y)*1.13-.076;
        float d=min(abs(edge),abs(abs(edge)-.214));
        float cue=(1.-smoothstep(.034,.06,d))*(1.-smoothstep(.118,.154,abs(a.y)));
        rgb=mix(rgb,mix(mix(frost,vec3(1.,.179,.205),smoothstep(.55,.93,state.w)),mint,state.z),cue);
      }
      rgb+=vec3(.018,.028,.034)*smoothstep(.197,.232,p.y+.34*p.x)*(1.-r);
      gl_FragColor=vec4(rgb,1.);
      #include <colorspace_fragment>
    }`
 })
 glass.addEventListener('dispose',()=>sheet.dispose())
 const face=new T.Mesh(new T.CircleGeometry(.227,high?56:36),glass)
 face.visible=slots.visible=false;face.position.z=.002;panel.add(face)
 return (ride:boolean,mach:number,lane:number,side:number,phase:number)=>{
  face.visible=slots.visible=ride
  state.set(mach,mach<10?lane:0,side*lane>=.15?1:0,phase)
 }
}
