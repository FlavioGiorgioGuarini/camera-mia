import * as T from 'three'

// RGB8 leaves room for the brighter crests in the original cloth. Distances
// to the stitched edge have a separate byte, in half millimetre steps.
const peak=1.2, margin=.1275

export function cottonFinish(source:T.MeshStandardMaterial,lite:boolean){
 const m=source.clone()
 m.side=T.DoubleSide
 m.vertexColors=true
 m.color.multiplyScalar(peak)
 // The smaller original normal tile has much less fibre contrast.
 m.normalScale.setScalar(lite?.68:.43)
 m.onBeforeCompile=s=>{
  s.vertexShader='attribute float selvage; varying float vSelvage;\n'+s.vertexShader.replace(
   '#include <begin_vertex>','#include <begin_vertex>\nvSelvage=selvage;')
  s.fragmentShader='varying float vSelvage;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   // Filter a recessed line and the raised thread by pixel coverage.
   float hem=vSelvage*${margin};
   float halfPixel=max(.0003,.5*fwidth(hem));
   vec2 offset=hem-vec2(.016,.0134);
   vec2 width=vec2(.0013,.0009);
   vec2 coverage=clamp((min(offset+halfPixel,width)-max(offset-halfPixel,-width))/(2.*halfPixel),0.,1.);
   float cuff=1.-smoothstep(.007,.017,hem);
   diffuseColor.rgb*=1.-.073*cuff-.28*coverage.x+.18*coverage.y;
   #ifdef USE_ROUGHNESSMAP
    diffuseColor.rgb*=1.+.27*(texelRoughness.g-.8);
   #endif
   roughnessFactor=clamp(roughnessFactor-.048*cuff,.59,1.);
  `).replace('#include <aomap_fragment>',`
   #include <aomap_fragment>
   // Fibres scatter the incident room light at grazing angles, including
   // the warm reading lamp at night. No emissive contribution.
   float nap=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
   nap*=nap;
   reflectedLight.indirectDiffuse*=1.+.24*nap;
   reflectedLight.directDiffuse*=1.+.11*nap;
   reflectedLight.directSpecular*=.83;
   reflectedLight.indirectSpecular*=.74;
  `)
 }
 return m
}

// Measure the mean arc length of each row and column. The weave keeps its
// direction through the rolled return without stretching the tight creases
// to the same width as the broad panels. The outline is left untouched.
export function dressPanel(g:T.PlaneGeometry,shade:Float32Array,sx:number,sy:number){
 const {widthSegments:cols,heightSegments:rows}=g.parameters
 const {position,normal,uv}=g.attributes
 const p=position.array,n=normal.array,w=cols+1,h=rows+1
 const u=new Float32Array(w),v=new Float32Array(h)
 const tint=new T.BufferAttribute(new Uint8Array(position.count*3),3,true)
 const edge=new T.BufferAttribute(new Uint8Array(position.count),1,true)
 function dist(i:number,j:number){
  const x=p[j]-p[i],y=p[j+1]-p[i+1],z=p[j+2]-p[i+2]
  return Math.sqrt(x*x+y*y+z*z)
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=3*(y*w+x)
  if(x)u[x]+=dist(i,i-3)
  if(y)v[y]+=dist(i,i-3*w)
 }
 for(let i=1;i<w;i++)u[i]=u[i-1]+u[i]/h
 for(let j=1;j<h;j++)v[j]=v[j-1]+v[j]/w
 const width=u[cols],height=v[rows]
 const across=Math.max(1,Math.round(.049*cols/width))
 const along=Math.max(1,Math.round(.049*rows/height))
 // A nearby fold obscures light only if it rises above the tangent plane.
 // Use the physical sampling radius at either tessellation level.
 function rise(i:number,j:number){
  const x=p[j]-p[i],y=p[j+1]-p[i+1],z=p[j+2]-p[i+2]
  const dot=x*n[i]+y*n[i+1]+z*n[i+2]
  return dot>0?dot/Math.sqrt(x*x+y*y+z*z+.000025):0
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const k=y*w+x,i=k*3
  const cavity=(x>=across?rise(i,i-3*across):0)+(x+across<w?rise(i,i+3*across):0)+
               (y>=along?rise(i,i-3*w*along):0)+(y+along<h?rise(i,i+3*w*along):0)
  const occlusion=1.-Math.min(.33,.209*cavity)
  const light=shade[k]*occlusion
  const value=light/peak
  tint.setXYZ(k,value,value*(.958+.042*light),value*(.896+.104*light))
  edge.setX(k,Math.min(1,Math.min(u[x],width-u[x],v[y],height-v[y])/margin))
  uv.setXY(k,sx*u[x]/width,sy*v[y]/height)
 }
 g.setAttribute('color',tint)
 g.setAttribute('selvage',edge)
}
