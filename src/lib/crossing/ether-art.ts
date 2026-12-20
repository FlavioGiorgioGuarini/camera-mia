import * as T from 'three'
import {glove,suitDepth} from './ether-glove'
import type {World} from './api'
import type {Script} from './ether-copy'

const {sin,cos,PI}=Math
function face(width:number,height:number){
  const c=document.createElement('canvas');c.width=width;c.height=height
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
  map.anisotropy=2
  return {ctx:c.getContext('2d')!,map}
}
// Ink expressions left by the discovery order. Each sheet has a different orbit.
function print(ctx:CanvasRenderingContext2D,id:number,copy?:Script){
  const red=['#ad391e','#80304e','#165960','#325792'][id%4],ink='#192633'
  ctx.setTransform(ctx.canvas.width/600,0,0,ctx.canvas.height/800,0,0)
  ctx.textAlign='left';ctx.textBaseline='alphabetic';ctx.direction='ltr'
  ctx.fillStyle='#ffefd2';ctx.fillRect(0,0,600,800)
  ctx.fillStyle=ink
  let seed=id+117
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  ctx.globalAlpha=.16
  for(let n=0;n<1180;n++)ctx.fillRect(rnd()*600,rnd()*800,1+rnd()*3,.8)
  ctx.globalAlpha=1
  for(const x of [24,574])ctx.fillRect(x,26,2,748)
  for(const y of [26,772])ctx.fillRect(24,y,552,2)
  ctx.fillRect(48,119,504,4)
  ctx.font='bold 62px monospace';ctx.fillText(String(id+1).padStart(2,'0'),46,95)
  ctx.textAlign='right';ctx.font='bold 25px monospace';ctx.fillText('V   /   XVII',548,91)
  ctx.fillStyle=red
  for(let j=0;j<17;j++)if(j<=id)ctx.fillRect(49+j*29.8,726,25,11)
  const cy=copy?245:394,k=copy?.53:1
  ctx.save();ctx.translate(300,cy);ctx.scale(k,k)
  ctx.beginPath();ctx.arc(0,0,137,0,2*PI);ctx.fill()
  ctx.strokeStyle=ink;ctx.lineWidth=7
  for(let j=0;j<13;j++){
    ctx.beginPath()
    const phase=j*PI/6+id*.43
    for(let i=0;i<137;i++){
      const angle=2*PI*i/136,rad=147+53*sin((id%6+2)*angle+phase)+j*2
      const x=cos(angle)*rad,y=sin(angle)*rad
      if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y)
    }
    ctx.stroke();ctx.lineWidth=2
  }
  ctx.beginPath();ctx.ellipse(0,0,69,34,0,0,2*PI)
  ctx.fillStyle='#fff6df';ctx.fill()
  ctx.beginPath();ctx.arc((id%3-1)*11,0,27,0,2*PI);ctx.fillStyle=ink;ctx.fill()
  ctx.restore()
  if(copy){
    ctx.direction=copy.rtl?'rtl':'ltr';ctx.textAlign='center';ctx.textBaseline='middle'
    const text=copy.lines[id],cjk=['ja','zh-Hans'].includes(copy.lang)
    const words=cjk?Array.from(text):text.split(' ')
    let lines:string[]=[],size=42
    do{
      ctx.font='600 '+size+'px sans-serif'
      lines=[]
      let current=''
      for(const token of words){
        const next=current+(current&&!cjk?' ':'')+token
        if(current&&ctx.measureText(next).width>486){lines.push(current);current=token}
        else current=next
      }
      lines.push(current)
      if(lines.length*size*1.25<=302||size<=23)break
      size--
    }while(true)
    lines.forEach((s,i)=>ctx.fillText(s,300,528+(i-(lines.length-1)*.5)*size*1.25,486))
  }
}

export function folio(scene:T.Scene,id:number,center:T.Vector3,high:boolean){
  const {ctx,map}=face(192,256);print(ctx,id)
  const sheet=new T.PlaneGeometry(.72,.96,high?13:7,high?17:9)
  const attr=sheet.attributes.position,neutral=attr.array.slice()
  const page=new T.Mesh(sheet,new T.MeshBasicMaterial({map,side:T.DoubleSide}))
  const mesh=new T.Group();mesh.position.copy(center);mesh.add(page);scene.add(mesh)
  const beacon=new T.Mesh(new T.TorusGeometry(.773,.009,5,72,PI*1.84),new T.MeshBasicMaterial({color:0x76f6b8}))
  beacon.position.z=-.131;mesh.add(beacon)
  const marker=new T.Mesh(new T.OctahedronGeometry(.068),new T.MeshBasicMaterial({color:0xffefb7}))
  marker.position.set(0,.82,0);mesh.add(marker)
  let last=-2
  return {mesh,update(eye:T.Vector3,time:number,active:boolean){
    const d=eye.distanceTo(center)
    mesh.visible=d<43
    if(!mesh.visible)return
    const a=2.14*id+time
    mesh.position.copy(center);mesh.position.y+=.089*sin(1.43*a);mesh.position.x+=.057*cos(1.09*a)
    mesh.lookAt(eye)
    mesh.scale.setScalar(T.MathUtils.clamp(d*1.31,.04,1))
    page.rotation.set(.16*cos(a),.31*sin(.81*a),.21*sin(a))
    beacon.visible=marker.visible=active
    beacon.rotation.z=-time*.44
    if(time===last||d>21)return
    last=time
    for(let i=0;i<attr.count;i++){
      const x=neutral[i*3],y=neutral[i*3+1],u=x+.36
      const wave=sin(6*x-3.1*time+id+3*y)
      attr.setXYZ(i,x-.034*u*(1-wave),y+.013*u*cos(7*y+time*2),.118*u*wave+.042*sin(5*y-2*time+id))
    }
    attr.needsUpdate=true
  }}
}

export function pressureSuit(w:World,t:Script){
  const {camera}=w
  const hands=[glove(camera,-1,w.high),glove(camera,1,w.high)]
  const {ctx,map}=face(w.high?768:576,w.high?1024:768)
  const paper=new T.PlaneGeometry(.75,1,w.high?14:7,2)
  const coords=paper.attributes.position,grain=new T.BufferAttribute(new Float32Array(coords.count*3),3)
  paper.setAttribute('color',grain)
  const leaf=new T.Mesh(paper,new T.MeshBasicMaterial({map,vertexColors:true,fog:false,depthWrite:false,transparent:true}))
  // The paper and the opaque gloves must use the same camera depth range
  // so the foreground thumb hides the page while the index supports it.
  leaf.material.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n'+suitDepth)
  }
  leaf.renderOrder=80;leaf.visible=false;camera.add(leaf)
  let index=-1,hold=0,previous=0,turn=0
  function read(id:number){
    index=id;leaf.visible=id>=0
    if(id>=0){print(ctx,id,t);map.needsUpdate=true;turn=1}
  }
  function update(time:number,show:boolean,power:number,kept:number){
    const halfY=.47*Math.tan(camera.fov*PI/360),halfX=halfY*camera.aspect
    const reading=index>=0,drift=w.reduced?0:1
    const size=Math.min(halfY*1.11,halfX*1.94)
    const dt=T.MathUtils.clamp(time-previous,0,.1)
    previous=time
    hold=w.reduced?Number(reading):T.MathUtils.damp(hold,Number(reading),15,dt)
    turn=w.reduced?0:Math.max(0,turn-dt*3.4)
    if(reading){
      leaf.position.set(drift*.007*sin(time*1.36),-.033*halfY,-.47-.029*turn)
      leaf.rotation.set(drift*.012*sin(time),drift*.034*cos(time)+.142*turn,drift*.012*sin(time*.95))
      leaf.scale.setScalar(size)
      for(let i=0;i<coords.count;i++){
        const x=coords.getX(i)/.375,v=coords.getY(i)+.5
        const bow=.019*x*x+turn*.12*v*Math.max(0,x)**2
        coords.setZ(i,bow)
        const l=.99-.094*x*x-.14*turn*v*Math.max(0,x)
        grain.setXYZ(i,l,l*.991,l*.968)
      }
      coords.needsUpdate=grain.needsUpdate=true
    }
    const ratio=T.MathUtils.clamp(halfX/.49,.43,1.21)
    hands.forEach(({root:h,grip,bracePage},j)=>{
      const s=j===0?-1:1
      h.visible=show
      grip(T.MathUtils.clamp(hold+(1-hold)*drift*power*.23,0,1),kept,drift*time)
      const t=time*1.55+j*2.9,sway=drift*(1-.65*hold)
      h.scale.setScalar(ratio*(1-.19*hold))
      h.position.set(s*T.MathUtils.lerp(halfX*.733,size*.418,hold)+ratio*sway*.009*sin(t),
        T.MathUtils.lerp(-halfY*.815,-size*.311,hold)+ratio*sway*(.014*cos(t)+.031*power),
        -.47+ratio*sway*(.022*sin(t*.71)-.019*power))
      h.rotation.set(-.37+sway*.089*cos(t*.85),-s*(.25+.17*hold),s*(.59-.36*hold)+sway*.043*sin(t+kept*.1))
      bracePage(leaf,size,turn,hold)
    })
  }
  return {read,update}
}

export function transit(w:World,destination:T.Vector3,field:T.Texture){
  const p=new T.Group();p.position.copy(destination);w.scene.add(p)
  const time={value:0},opening={value:0}
  const tunnel=new T.Mesh(new T.PlaneGeometry(10,10),new T.ShaderMaterial({
    uniforms:{uTime:time,uGate:opening,field:{value:field}},transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
      varying vec2 q;uniform float uTime;uniform float uGate;
      uniform sampler2D field;

      // Orthographic rays through the aperture. Recover the lit hemisphere
      // and use the same mipmapped dust field as the surrounding sky.
      vec3 mars(vec2 p,float t){
        float r=length(p);
        vec3 n=vec3(p,sqrt(max(0.,1.-dot(p,p))));
        vec3 sun=normalize(vec3(.84,.49,.22));
        float illumination=dot(n,sun);
        vec2 uv=vec2(.81*n.x+.34*n.y-.19*n.z+.012*t,n.y-.33*n.x+.08*n.z);
        vec4 rock=texture2D(field,uv*vec2(.032,.061))-.5;
        vec4 sand=texture2D(field,uv*vec2(.12,.28)+.014*rock.rg)-.5;
        vec4 grit=texture2D(field,uv*.97+.049*rock.gb+.015*sand.ar)-.5;
        float ridges=rock.a+.64*sand.b+.37*grit.g;
        vec3 soil=mix(vec3(.23,.042,.016),vec3(.99,.42,.15),smoothstep(-.46,.42,ridges));
        soil=mix(soil,vec3(.83,.73,.6),smoothstep(.97,1.04,uv.y+.039*rock.x));
        float day=smoothstep(-.16,.19,illumination);
        vec3 planet=vec3(.006,.009,.023)+soil*(.031+day*(.11+.78*max(0.,illumination)));
        vec3 limb=mix(vec3(.06,.32,.49),vec3(1.,.51,.19),day);
        float edge=abs(r-1.);
        vec3 haze=limb*(.46*exp(-48.*edge)+.24*exp(-7.*edge))*(.33+.67*day);
        float aa=clamp(fwidth(r),.001,.12);
        vec3 space=vec3(.002,.006,.017)+vec3(.23,.091,.028)*pow(clamp(dot(p,sun.xy)*.65,0.,1.),5.);
        return mix(planet,space,smoothstep(1.-aa,1.+aa,r))+haze;
      }
      void main(){
        float r=max(length(q),.001),a=atan(q.y,q.x);
        float wave=sin(6.*a+18.*r-uTime*.7);
        float ring=abs(r-.52+.016*wave);
        float ribbon=.5+.5*cos(a*8.+r*23.+wave*.47+uTime*.68);
        float filament=.5+.5*cos(a*36.-r*67.+wave*1.25-uTime*.28);
        float corona=.028/(ring+.014)+.22*pow(ribbon,4.)*exp(-5.*ring);
        vec3 flame=mix(vec3(.116,.47,.86),vec3(.93,.68,.17),ribbon);
        vec3 hue=mix(vec3(.012,.036,.055),flame*(.143+.37*filament),smoothstep(.0,.52,r));
        hue+=corona*vec3(.84,.72,.56)*(.65+.2*filament);
        if(uGate>0.){
          // A narrower second rim stays in view on portrait displays.
          float spiral=a*3.+log(.08+r)*12.-uTime*.68;
          float lens=r+.006*sin(spiral)+.003*wave;
          float edge=abs(lens-.157);
          float strands=.5+.5*cos(spiral*3.+wave*1.71+filament);
          vec3 metal=mix(vec3(.069,.61,.77),vec3(1.,.52,.19),.5+.5*sin(spiral));
          vec3 arc=metal*(.003/(edge+.003)+.31*strands*exp(-10.*edge));
          vec3 farSide=mars(q*10.4,uTime);
          vec3 window=mix(farSide,hue,smoothstep(.143,.24,lens));
          hue=mix(hue,window+arc*smoothstep(.1,.155,r),uGate);
        }
        gl_FragColor=vec4(hue,(1.-smoothstep(.68,.997,r))*mix(.24,1.,uGate));
        #include <colorspace_fragment>
      }`
  }))
  const halo=new T.Mesh(new T.TorusGeometry(2.61,.045,10,106),new T.MeshBasicMaterial({color:0x9fe0f6}))
  tunnel.name='Etere / Mars aperture'
  p.add(tunnel,halo)
  const fade=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0xfff6df,transparent:true,opacity:0,depthTest:false,depthWrite:false,fog:false}))
  fade.renderOrder=120;w.camera.add(fade)
  return {update(eye:T.Vector3,seconds:number,active:boolean,elapsed:number){
    p.visible=eye.distanceTo(destination)<51||active
    p.lookAt(eye);time.value=seconds
    opening.value=active?1:0
    halo.visible=active
    fade.visible=elapsed>=0
    if(fade.visible){
      fade.position.set(0,0,-.13);fade.scale.set(.86*w.camera.aspect,.86,1)
      fade.material.opacity=T.MathUtils.smoothstep(elapsed,w.reduced?.25:.89,w.reduced?1.67:2.41)
    }
  }}
}
