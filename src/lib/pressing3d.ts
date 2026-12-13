import {inks,drawCut,type Ink} from './foil'
import * as T from 'three'

// Build the wall pressing once, on first reveal or customization.
// Use a radial profile for the outer lip, lead-in and raised centre label.
export function pressing3d(root:T.Group,lite:boolean){
 const record=new T.Group()
 root.add(record)
 const profile=[[.004,-.003],[.056,-.003],[.136,-.003],[.137,-.002],[.137,.002],
  [.136,.003],[.133,.003],[.131,.0016],[.067,.0016],[.061,.0024],[.056,.0024],[.004,.0024],[.004,-.003]]
 const groove=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),lite?64:112)
 groove.rotateX(Math.PI/2)
 const lacquer=new T.ShaderMaterial({
  uniforms:{phase:{value:0},sheen:{value:new T.Color()}},
  vertexShader:`
   varying vec2 uvDisc;
   varying vec3 eye;
   void main(){
    uvDisc=position.xy/.137;
    vec4 view=modelViewMatrix*vec4(position,1.);
    eye=-view.xyz;gl_Position=projectionMatrix*view;
   }`,
  fragmentShader:`
   varying vec2 uvDisc;
   varying vec3 eye;
   uniform float phase;
   uniform vec3 sheen;
   void main(){
    float r=length(uvDisc);
    vec2 p=normalize(uvDisc);
    vec3 e=normalize(eye);
    float a=.75+.32*sin(phase)+e.x*.66;
    float d=dot(p,vec2(cos(a),sin(a)));
    float shine=pow(abs(d),14.)*.46+pow(abs(d),95.)*.51;
    float width=fwidth(r);
    float grooves=.5+.5*cos(r*440.);
    float detail=1.-smoothstep(.004,.016,width);
    float cut=mix(.76,.38+.62*grooves,detail);
    for(int i=0;i<4;i++){
     float gap=abs(r-(.491+float(i)*.138));
     cut*=.5+.5*smoothstep(.002,.011+width,gap);
    }
    vec3 tint=mix(.38*sheen+.09,.76*sheen+.21,.5+.5*d);
    vec3 body=vec3(.014,.007,.024)+(.046+.89*shine)*cut*tint;
    body+=vec3(.13,.15,.23)*pow(max(0.,1.-abs(d)),5.);
    body+=sheen*(1.-smoothstep(.003,.012+width,abs(r-.987)));
    gl_FragColor=vec4(body,1.);
    #include <colorspace_fragment>
   }`,toneMapped:false
 })
 record.add(new T.Mesh(groove,lacquer))
 const paper=document.createElement('canvas'),ctx=paper.getContext('2d')!
 paper.width=paper.height=512
 const map=new T.CanvasTexture(paper);map.colorSpace=T.SRGBColorSpace
 const label=new T.Mesh(new T.RingGeometry(.004,.059,80),new T.MeshBasicMaterial({map,toneMapped:false}))
 label.position.z=.0029;record.add(label)
 const bolt=new T.Mesh(new T.SphereGeometry(.0053,16,10),new T.MeshStandardMaterial({color:0x9bffca,metalness:.8,roughness:.26}))
 bolt.position.z=.003;record.add(bolt)
 // One reusable overlay. Only allocate and upload on a recorded take.
 let etching:T.Mesh<T.RingGeometry,T.MeshBasicMaterial>|undefined
 function print(name:string,ink:Ink,cut?:Float32Array){
  if(etching)etching.visible=!!cut
  if(cut){
   if(!etching){
    const sheet=document.createElement('canvas')
    sheet.width=sheet.height=512
    const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace
    etching=new T.Mesh(new T.RingGeometry(.068,.131,80),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false}))
    etching.position.z=.0022;record.add(etching)
   }
   const map=etching.material.map!
   const g=(map.image as HTMLCanvasElement).getContext('2d')!
   g.setTransform(1.42,0,0,1.42,256,256);g.clearRect(-181,-181,362,362)
   drawCut(g,ink,cut)
   map.needsUpdate=true
  }
  record.visible=!!name
  ctx.clearRect(0,0,512,512)
  if(name){
   const tone=inks[ink]
   lacquer.uniforms.sheen.value.set(tone.base)
   const foil=ctx.createLinearGradient(51,64,412,501)
   foil.addColorStop(0,tone.light);foil.addColorStop(.4,tone.base);foil.addColorStop(1,tone.edge)
   ctx.fillStyle=foil;ctx.fillRect(0,0,512,512)
   ctx.strokeStyle=tone.line;ctx.lineWidth=3
   for(const radius of [241,234,50]){ctx.beginPath();ctx.arc(256,256,radius,0,Math.PI*2);ctx.stroke()}
   ctx.fillStyle='#07261b';ctx.textAlign='center';ctx.direction='inherit'
   ctx.font='800 79px "Manrope Variable", Arial, sans-serif';ctx.fillText(name,256,178,382)
   ctx.font='bold 34px monospace';ctx.fillText('CM   •   001   /   A',256,361,362)
  }
  map.needsUpdate=true
 }
 function pose(elapsed:number,reveal:number,framed=false){
  record.visible=reveal>.001
  if(!record.visible)return
  record.scale.setScalar(reveal*(framed ? .77 : .86))
  // Pendulum movement keeps the lettering right side up.
  lacquer.uniforms.phase.value=elapsed*1.41
  record.position.set(framed ? .197 : .194,.004*Math.sin(elapsed*1.3),framed ? .138 : .114)
  record.rotation.set(.115*Math.cos(elapsed),-.16+.18*Math.sin(elapsed),.31*Math.sin(elapsed*.71)-.09)
 }
 pose(0,0)
 return {print,pose}
}
