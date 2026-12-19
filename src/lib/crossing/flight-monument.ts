import * as T from 'three'

// The plinth and the flooded fort form one indexed mesh. Vertex colour holds
// the stone tint and the shadow from the cornice above each course.
export function embankment(owner:T.Group,deep:boolean,night:T.IUniform<number>){
 const xyz:number[]=[],uv:number[]=[],tint:number[]=[],index:number[]=[],finish:number[]=[]
 const color=new T.Color()
 function vertex(x:number,y:number,z:number,u:number,v:number,shade:number,kind:number){
  xyz.push(x,y,z);uv.push(u,v);finish.push(kind)
  tint.push(color.r*shade,color.g*shade,color.b*shade)
 }
 // Radii are alternated on an eleven-point outline. A regular square
 // above it shares the yaw of the animated statue rather than the shore.
 function courses(sides:number,rotation:number,notch:number,steps:number[][]){
  const step=Math.PI*2/sides
  for(let i=0;i<sides;i++){
   const a=rotation+step*i,b=a+step
   const x0=Math.sin(a)*(i%2?notch:1),z0=Math.cos(a)*(i%2?notch:1)
   const x1=Math.sin(b)*(i%2?1:notch),z1=Math.cos(b)*(i%2?1:notch)
   const span=Math.hypot(x1-x0,z1-z0)
   for(let j=1;j<steps.length;j++){
    const [y0,r0]=steps[j-1], [y,r,paint,shade,top,kind=0]=steps[j]
    const n=xyz.length/3, width=span*(r0+r)*.5
    color.setHex(paint)
    vertex(x0*r0,y0,z0*r0,0,0,shade,kind)
    vertex(x1*r0,y0,z1*r0,width,0,shade,kind)
    index.push(n,n+1,n+2)
    if(!r){
     vertex(0,y,0,width*.5,1,top,kind)
    }else{
     vertex(x1*r,y,z1*r,width,1,top,kind)
     vertex(x0*r,y,z0*r,0,1,top,kind)
     index.push(n,n+2,n+3)
    }
   }
  }
 }
 courses(22,.085,.77,[
  [0,10.5],[1.24,10.16,0x897e73,.17,.64,1],
  [1.32,10.35,0x554d49,.27,.68],[1.57,10.35,0xcebb9c,.8,1],
  [1.57,9.94,0xaea390,1,.65],[1.86,9.94,0x50443e,.76,.62,3],
  [1.96,10.08,0xb7ac94,.7,.95],[1.96,9.32,0xc0ad95,.94,.86],
  [1.96,0,0x817566,.92,.16]
 ])
 const turn=-.56-Math.PI/4
 courses(4,turn,1,[
  [1.96,6.32],[2.25,6.32,0x83786c,.26,.9],[2.37,5.92,0xbfae91,1,.65],
  [2.67,5.92,0x776a64,.58,.47],[2.8,6.03,0xe5cfad,.75,.91],
  [2.91,5.22,0xcbb692,1,.64],[5.02,4.52,0xc6ad94,.77,.48,1],
  [5.15,4.92,0x645453,.32,.6],[5.35,4.92,0xe9dab7,.85,1],
  [5.39,4.5,0xd4c0a0,.8,.44],[6.26,4.5,0xb0957f,.86,.54,2],
  [6.36,4.93,0x62554d,.25,.58],[6.58,4.93,0xf5dfbd,.84,1],
  [6.7,4.4,0xe5c9ab,1,.71],[6.92,4.4,0x394147,.55,.77],
  [7,4.2,0x927c6c,.72,.95],[7,0,0x554c4a,.76,.14]
 ])
 const g=new T.BufferGeometry()
 for(const [name,array,size] of [['position',xyz,3],['uv',uv,2],['color',tint,3],['finish',finish,1]] as const)
  g.setAttribute(name,new T.Float32BufferAttribute(array,size))
 g.setIndex(index);g.computeVertexNormals()
 const material=new T.ShaderMaterial({
  uniforms:{night},vertexColors:true,
  vertexShader:`
   attribute float finish;
   varying vec3 stone;
   varying vec4 panel;
   void main(){
    float key=max(0.,dot(normal,vec3(-.374,.687,-.623)));
    float fill=max(0.,dot(normal,vec3(.42,.42,.8)));
    stone=color*(vec3(.27,.247,.24)+vec3(1.,.51,.24)*key+vec3(.32,.43,.57)*fill);
    panel=vec4(uv,finish,position.y);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec3 stone;
   varying vec4 panel;
   uniform float night;
   void main(){
    vec3 surface=stone;
    if(panel.z>.5&&panel.z<1.5){
     vec2 grid=vec2(panel.x*.9,panel.w*2.7);
     vec2 px=fwidth(grid);
     grid.x+=.5*mod(floor(grid.y),2.);
     vec2 d=min(fract(grid),1.-fract(grid));
     float joints=min(smoothstep(.018,.035+px.x,d.x),smoothstep(.032,.06+px.y,d.y));
     float fleck=fract(dot(floor(grid),vec2(.427,.741)));
     float fade=1.-smoothstep(.25,1.3,max(px.x,px.y));
     surface*=mix(.9,(.86+.25*fleck)*(.57+.43*joints),fade);
     surface*=mix(vec3(.29,.43,.49),vec3(1.),smoothstep(.18,.62,panel.w+.09*fleck));
    }else if(panel.z>1.5){
     float gallery=step(panel.z,2.5);
     float pos=panel.x*mix(.94,1.10,gallery);
     float dx=fwidth(pos);
     float arch=abs(fract(pos)-.5);
     float opening=1.-smoothstep(.21,.25+dx*.6,arch);
     opening*=smoothstep(.08,.19,panel.y)*(1.-smoothstep(.72,.93,panel.y+arch*arch*1.6));
     surface=mix(surface,vec3(.021,.017,.024),opening);
     surface+=opening*(.36+.64*gallery)*vec3(1.7,.74,.19)*(.65+.4*night);
    }
    gl_FragColor=vec4(surface,1.);
    #include <colorspace_fragment>
   }`
 })
 const base=new T.Mesh(g,material);base.name='Bastione';owner.add(base)
 if(deep){
  // The river is translucent and draws after opaque geometry. Share this
  // geometry below the water; no reflection camera or render target.
  const reflection=new T.Mesh(g,material)
  reflection.scale.y=-1;reflection.name='Bastione · riflesso';owner.add(reflection)
 }
}
