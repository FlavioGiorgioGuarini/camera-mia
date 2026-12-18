import * as T from 'three'

// One immutable print behind the four moving needles of the VT. Origin, arc
// and radii are those of the mechanical pivots in scripts/diablo.py.
const start=2.385,sweep=4.65
const radii=[.036,.068,.068,.036]
const paper='#ecf7e5',mint='#b3dfcf',warning='#ff5146'

function face(g:CanvasRenderingContext2D,id:number){
 const tach=id===1,speed=id===2,large=tach||speed
 const rim=large?98:100
 function ring(r:number,tone:string,width:number,from=0,to=2*Math.PI){
  g.beginPath();g.arc(0,0,r,from,to);g.strokeStyle=tone;g.lineWidth=width;g.stroke()
 }
 function type(s:string,x:number,y:number,h:number,w:number,color=paper){
  g.fillStyle=color;g.font='bold '+h+'px Arial, sans-serif';g.fillText(s,x,y,w)
 }
 const card=g.createRadialGradient(-13,-49,7,0,0,rim)
 card.addColorStop(0,'#2b363d');card.addColorStop(.64,'#11191d')
 card.addColorStop(.89,'#10151b');card.addColorStop(1,'#020407')
 g.fillStyle=card;g.beginPath();g.arc(0,0,rim,0,2*Math.PI);g.fill()
 ring(94,'#556261',.9);ring(73,'#394743',.7,start,start+sweep)
 ring(16,'#080c0f',3);ring(18,'#394344',.9)
 if(tach)ring(85,'#842620',14,start+.8*sweep,start+sweep)
 if(!large)ring(85,'#842620',14,start,start+.16*sweep)
 const count=tach?45:speed?30:12
 const div=large?5:3
 const auxiliary=['0','',id===0?'5':'½','',id===0?'10':'1']
 for(let i=0;i<=count;i++){
  const a=start+sweep*i/count,major=i%div===0
  const tone=(tach&&i>36)||(!large&&i<2)?warning:paper
  const width=major?(large?3:4):1.55
  g.save();g.rotate(a);g.fillStyle=tone
  g.fillRect(major?75:83,-width/2,major?16:8,width);g.restore()
  if(!major)continue
  const value=tach?i/div:speed?20*i:auxiliary[i/div]
  if(value!=='')type(String(value),59*Math.cos(a),59*Math.sin(a)+1,tach?19:speed?16:21,30,tone)
 }
 if(tach){
  type('×1000 rpm',0,-30,10,57,mint)
  type('V12',0,50,16,34)
  ring(60,'#a64135',1.8,1.3,1.84)
 }else if(speed){
  type('km/h',0,-30,13,38,mint)
  // Recessed mechanical counter with the original six drums.
  g.fillStyle='#485956';g.fillRect(-33,48,66,19)
  g.fillStyle='#030708';g.fillRect(-32,48,64,18)
  for(let i=0;i<6;i++){
   const x=(i-2.5)*10.4
   g.fillStyle='#162021';g.fillRect(x-4.7,51,9.4,11)
   type('018643'[i],x,57,12,8.5,mint)
  }
 }else{
  // Oil pressure and tank level, readable without language-dependent labels.
  g.strokeStyle=mint;g.lineWidth=3.3;g.lineJoin='round';g.beginPath()
  if(id===0){
   g.moveTo(-14,-29);g.lineTo(-8,-29);g.lineTo(-3,-34);g.lineTo(13,-34)
   g.lineTo(14,-30);g.lineTo(4,-29);g.lineTo(0,-23);g.lineTo(-11,-23);g.closePath()
   g.moveTo(-8,-37);g.lineTo(1,-37);g.stroke()
   type('bar',0,43,17,29,mint)
  }else{
   g.strokeRect(-11,-36,15,20);g.moveTo(-7,-30);g.lineTo(0,-30)
   g.moveTo(4,-25);g.bezierCurveTo(13,-26,5,-12,13,-19);g.lineTo(13,-31)
   g.lineTo(8,-36);g.moveTo(-15,-15);g.lineTo(8,-15);g.stroke()
  }
 }
}

export function instruments(pins:[T.Object3D,T.Object3D,T.Object3D,T.Object3D],high:boolean){
 const sheet=document.createElement('canvas')
 sheet.width=high?1536:1024;sheet.height=sheet.width*5/16
 const g=sheet.getContext('2d')
 if(!g)return
 const x=-.398,y=.664,ppm=sheet.width/.48
 g.direction='ltr';g.textAlign='center';g.textBaseline='middle'
 const centers=pins.map(({position:p},i)=>{
  const radius=radii[i]
  g.save();g.translate(sheet.width/2+(p.x-x)*ppm,sheet.height/2-(p.y-y)*ppm)
  g.scale(radius*ppm/100,radius*ppm/100);face(g,i);g.restore()
  return new T.Vector4(p.x-x,p.y-y,0,0)
 })
 const print=new T.CanvasTexture(sheet)
 print.colorSpace=T.SRGBColorSpace
 const power={value:0}
 const material=new T.ShaderMaterial({
  uniforms:{printMap:{value:print},pins:{value:centers},power},
  toneMapped:false,
  vertexShader:`
   varying vec2 st,facePos;
   varying vec3 eye;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    eye=-p.xyz*mat3(modelViewMatrix);
    st=uv;facePos=position.xy;gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   uniform sampler2D printMap;
   uniform vec4 pins[4];
   uniform float power;
   varying vec2 st,facePos;
   varying vec3 eye;
   void main(){
    vec4 ink=texture2D(printMap,st);
    if(ink.a<.5)discard;
    vec4 pin=facePos.x<0. ? (facePos.x<-.14 ? pins[0]:pins[1]) : (facePos.x<.14 ? pins[2]:pins[3]);
    vec2 delta=facePos-pin.xy;
    // The hand is 3.5 mm above the print. Its shadow follows even the
    // opening instrument check, without a light, post pass or texture upload.
    vec2 d=delta-vec2(.0008,-.0021);
    float along=dot(d,pin.zw),across=abs(dot(d,vec2(-pin.w,pin.z)));
    float shade=(1.-smoothstep(.0,.06,across+.025*along))*smoothstep(-.2,.0,along)*(1.-smoothstep(.83,.94,along));
    vec3 tint=ink.rgb*(.18+.82*power)*(1.-.63*shade);
    vec3 view=normalize(eye);
    float band=dot(delta,vec2(.32,1.))-.018+.022*view.y-.012*view.x;
    float glass=smoothstep(-.001,.001,band)*(1.-smoothstep(.0,.049,band));
    tint+=vec3(.012,.019,.025)*glass;
    gl_FragColor=vec4(tint,1.);
    #include <colorspace_fragment>
   }`
 })
 material.addEventListener('dispose',()=>print.dispose())
 const plate=new T.Mesh(new T.PlaneGeometry(.48,.15),material)
 plate.name='VT · strumenti'
 plate.position.set(x,y,pins[0].position.z-.0035)
 pins[0].parent!.add(plate)
 return (inside:boolean,awake:number)=>{
  plate.visible=inside
  if(!inside)return
  power.value=awake
  for(let i=0;i<4;i++){
   const a=pins[i].rotation.z-start,r=radii[i]
   centers[i].z=Math.cos(a)/r;centers[i].w=Math.sin(a)/r
  }
 }
}
