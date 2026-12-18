import * as T from 'three'
import type {Focus} from './mx-tour.ts'

const ease=T.MathUtils.smoothstep
type Spot={x:number,y:number,index:number}
type Caption=Spot&{text:string}
const tint='#a4f6ed',paper='#edf9fa',gold='#ffd392'
const number=(i:number)=>String(i+1).padStart(2,'0')

// Inspect the real, depth-tested surface. The desk and the inspection
// model share textures and buffers, but never share lighting uniforms.
export function inspectionLight(parts:{node:T.Group}[]){
 const scan={value:new T.Vector2(-1,1)}
 const signals=parts.map(({node})=>{
  const light={value:new T.Vector3()}
  const copies=new Map<T.MeshStandardMaterial,T.MeshStandardMaterial>()
  node.traverse(mesh=>{
   if(!(mesh instanceof T.Mesh)||!(mesh.material instanceof T.MeshStandardMaterial))return
   const base=mesh.material
   let copy=copies.get(base)
   if(!copy){
    copy=base.clone()
    copy.onBeforeCompile=shader=>{
     shader.uniforms.mxScan=scan
     shader.uniforms.mxFocus=light
     shader.fragmentShader='uniform vec2 mxScan;\nuniform vec3 mxFocus;\n'+shader.fragmentShader
      .replace('#include <opaque_fragment>',`
       float rim = pow(1.0 - clamp(abs(normal.z),0.0,1.0),2.0);
       float d = abs(gl_FragCoord.y * mxScan.y - mxScan.x);
       float line = 1.0 - smoothstep(0.0015,0.008,d);
       float wake = 1.0 - smoothstep(0.0,0.085,d);
       // Two broad photographic strip lights in view space. The surface
       // normal moves their reflections as the pieces turn. Blur the edges
       // by the local finish, preserving the relief of the rubber grips.
       vec3 ray = reflect(vec3(0.,0.,-1.),normal);
       float gloss = 1.0 - roughnessFactor;
       float width = .036 + .39 * roughnessFactor;
       float soft = 1.0 - smoothstep(.015,width,abs(ray.x-.35*ray.y+.48));
       float edge = 1.0 - smoothstep(.02,width,abs(ray.y+.19*ray.x-.19));
       soft *= smoothstep(-.44,.45,ray.z);
       edge *= smoothstep(.4,.96,ray.x);
       vec3 bounce = vec3(.92,.97,1.)*soft + vec3(.47,.78,.96)*edge;
       outgoingLight += bounce * (.014+.16*gloss*gloss+.066*rim);
       outgoingLight *= 1.0 - mxFocus.z;
       outgoingLight += vec3(0.075,0.66,0.62) * (line*0.52 + wake*(0.055+rim*0.14) + mxFocus.y*(0.019+rim*0.14));
       outgoingLight += vec3(1.0,0.51,0.13) * mxFocus.x * (0.18 + rim*0.65);
       #include <opaque_fragment>`)
    }
    copies.set(base,copy)
   }
   mesh.material=copy
  })
  return light.value
 })
 return (height:number,progress:number,hovered:number,guide?:Focus)=>{
  // Exactly one pass in either direction. Scrubbing uses the same phase.
  scan.value.set(1.12-1.24*ease(progress,.09,.9),1/height)
  const fade=guide?ease(guide.mix,.3,1):0
  signals.forEach((value,i)=>{
   const lit=guide?.members.includes(i)
   value.set(i===hovered?1:0,lit?fade:0,i===hovered?0:Math.max(hovered>=0?.36:0,lit?0:fade*.65))
  })
 }
}

// A physical datum under the assembly. It tilts with the model, so lifting the
// object off its contact patch stays legible when the user turns the camera.
export function workSurface(){
 const plate=new T.Mesh(new T.PlaneGeometry(1.6,1.6),new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{lift:{value:0},strength:{value:1}},
  vertexShader:`varying vec2 p;
   void main(){
    p=position.xy;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`varying vec2 p;
   uniform float lift,strength;
   void main(){
    vec2 cell=p*80.,aa=max(fwidth(cell),vec2(.0001));
    float line=1.-clamp(min(abs(fract(cell+.5)-.5).x/aa.x,abs(fract(cell+.5)-.5).y/aa.y),0.,1.);
    float d=length(p);
    float r=length(p*vec2(1.38,1.));
    float footprint=(1.-smoothstep(.028,.083+.04*lift,r))*(1.-.85*lift);
    float ring=1.-smoothstep(.00016,.00062+fwidth(d),abs(d-(.081+.032*lift)));
    float rim=1.-smoothstep(.115,.227,d);
    vec3 surface=vec3(.017,.026,.034)+.016*line+ring*vec3(.042,.23,.216)*(.13+.8*lift);
    surface*=1.-footprint*.97;
    gl_FragColor=vec4(surface,rim*strength);
    #include <colorspace_fragment>
   }`
 }))
 plate.rotation.x=-Math.PI*.5
 plate.renderOrder=-2
 return plate
}

// One screen-aligned backdrop, independent of the model's bounds and picks.
// The graduated light follows the lift and returns on the same path.
export function cyclorama(){
 const mesh=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  depthTest:false,depthWrite:false,
  uniforms:{phase:{value:0},aspect:{value:1}},
  vertexShader:`varying vec2 p;
   void main(){p=position.xy;gl_Position=vec4(position.xy,.9999,1.);}`,
  fragmentShader:`varying vec2 p;
   uniform float phase,aspect;
   void main(){
    vec2 uv=vec2(p.x*aspect,p.y);
    vec2 u=(uv-vec2(-.19,.82-1.08*phase))*vec2(1.,.75);
    float falloff=exp(-dot(u,u)*1.3);
    vec3 base=vec3(.0026,.0048,.0076);
    vec3 light=vec3(.034,.079,.102)*falloff;
    vec2 v=uv-vec2(.55,.28);
    vec3 back=vec3(.049,.031,.019)*exp(-dot(v,v)*2.5);
    vec3 c=base+(light+back)*smoothstep(.0,.32,phase);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    float dither=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    gl_FragColor.rgb+=(dither-.5)/255.;
   }`
 }))
 mesh.frustumCulled=false
 mesh.renderOrder=-10
 return mesh
}

export function blueprint(canvas:HTMLCanvasElement){
 const w=canvas.width
 let h=canvas.height
 const hits:{i:number,x:number,y:number,w:number,h:number}[]=[]
 let labels:string[]=[],lang='en',active=-1
 const ctx=canvas.getContext('2d')!
 function path(x:number,y:number,u:number,v:number){
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()
 }
 function paint(progress:number,spots:Spot[],selection:number,zoom:number,guide?:Focus,blend=1){
  h=canvas.height
  hits.length=0
  ctx.save()
  const small=canvas.clientWidth<555,full=selection<0&&zoom<=1.19
  const alpha=ease(progress,.62,1)*ease(blend,.6,1)
  ctx.strokeStyle='#7ed6d9';ctx.lineWidth=2
  // Fixed camera marks frame the orbit without scaling with the model.
  ctx.globalAlpha=.43
  for(const x of [1,-1])for(const y of [1,-1]){
   const u=x===1?26:w-26,v=y===1?26:h-26
   path(u,v,u+x*21,v);path(u,v,u,v+y*21)
  }
  ctx.globalAlpha=.9;ctx.fillStyle=tint
  ctx.font=(small?'bold 36px':'bold 22px')+' ui-monospace, monospace'
  ctx.textAlign='left';ctx.direction='ltr'
  ctx.fillText('MX  /  04',54,small?70:55)
  ctx.textAlign='right'
  ctx.fillStyle=selection<0?tint:gold
  ctx.fillText(selection<0?Math.round(progress*100)+' %':number(selection)+' / '+spots.length,w-54,small?70:55)
  if(progress>0&&progress<1){
   const y=h-41,stop=60+(w-120)*progress
   ctx.globalAlpha=.32;path(60,y,w-60,y)
   ctx.globalAlpha=.96;ctx.lineWidth=4;path(60,y,stop,y)
   for(const stage of [.2,.44,.69,.9])path(60+(w-120)*stage,y-5,60+(w-120)*stage,y+5)
  }
  if(guide){
   // Only the active callouts are tappable. Leave the image unobscured
   // through the orbit, then fade in the new trio with live anchor points.
   const fade=ease(guide.mix,.5,1)
   if(fade>0){
    const trio=guide.members.map(i=>spots[i]).sort((a,b)=>a.x-b.x)
    const cut=trio[1].x<.5?2:1
    for(const right of [false,true]){
     const bank=(right?trio.slice(cut):trio.slice(0,cut)).sort((a,b)=>a.y-b.y)
     bank.forEach((s,j)=>{
      const y=bank.length===1?T.MathUtils.clamp(s.y,.21,.79):.31+j*.38
      label({...s,text:labels[s.index]||''},y*h,right,fade,small,true)
     })
    }
   }
   ctx.restore();return
  }
  if(!alpha||!full){ctx.restore();return}
  // Six slots on each side. Sort projections by height to limit crossings
  // and reflow at every orbit, independent of the order of scene nodes.
  const sorted=spots.slice().sort((a,b)=>a.x-b.x)
  const half=Math.ceil(sorted.length/2)
  for(const right of [false,true]){
   const bank=sorted.slice(right?half:0,right?sorted.length:half).sort((a,b)=>a.y-b.y)
   // Keep the first desktop callout below the live unlock banner.
   const start=small?154:188,end=small?154:102
   bank.forEach((s,j)=>{
    const y=start+j*(h-start-end)/Math.max(bank.length-1,1)
    label({...s,text:labels[s.index]||''},y,right,alpha,small)
   })
  }
  ctx.restore()
 }
 function label(s:Caption,y:number,right:boolean,alpha:number,small:boolean,guide=false){
  const sign=right?-1:1,hot=active===s.index,color=hot?gold:tint
  const x=right?w-51:51,stub=x+sign*(small?158:358),elbow=stub+sign*56
  const dotX=s.x*w,dotY=s.y*h
  ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=hot?3:1.75;ctx.globalAlpha=alpha*(hot?.94:.53)
  ctx.beginPath();ctx.moveTo(stub,y);ctx.lineTo(elbow,y);ctx.lineTo(dotX,dotY);ctx.stroke()
  ctx.globalAlpha=alpha;ctx.beginPath();ctx.arc(dotX,dotY,hot?8:4.7,0,Math.PI*2);ctx.fill()
  ctx.strokeStyle='#091013';ctx.lineWidth=2;ctx.stroke()
  const width=small?158:350,height=small?(guide?158:Math.min(158,(h-312)/5-8)):71
  const l=right?x-width:x
  hits.push({i:s.index,x:l/w,y:(y-height/2)/h,w:width/w,h:height/h})
  ctx.fillStyle=hot?'#2a2a27':'#122328';ctx.strokeStyle=hot?gold:'#2d4d52'
  ctx.beginPath();ctx.roundRect(l,y-height*.5,width,height,small?17:10);ctx.fill();ctx.stroke()
  ctx.fillStyle=color;ctx.font=(small?'bold 50px':'bold 25px')+' ui-monospace, monospace'
  ctx.direction='ltr';ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.fillText(number(s.index),small?l+width/2:x+sign*32,y+1)
  if(small)return
  ctx.direction=lang==='he'||lang==='ar'?'rtl':'ltr'
  ctx.font='500 24px system-ui, sans-serif';ctx.fillStyle=hot?gold:paper
  const words=s.text.split(' '),max=width-80
  let split=0,best=Infinity
  if(ctx.measureText(s.text).width>max)for(let k=1;k<words.length;k++){
   const longest=Math.max(ctx.measureText(words.slice(0,k).join(' ')).width,ctx.measureText(words.slice(k).join(' ')).width)
   if(longest<best){best=longest;split=k}
  }
  const mid=x+sign*(width+51)/2
  if(split)ctx.fillText(words.slice(0,split).join(' '),mid,y-14,max)
  ctx.fillText(words.slice(split).join(' '),mid,y+(split?14:0),max)
 }
 function find(x:number,y:number){
  return hits.find(v=>x>=v.x&&x<=v.x+v.w&&y>=v.y&&y<=v.y+v.h)?.i
 }
 return {paint,find,active:()=>active,configure(locale:string,names:string[]){labels=names;lang=locale;active=-1},
  hover(x:number,y:number){const before=active;active=find(x,y)??-1;return before!==active}}
}
