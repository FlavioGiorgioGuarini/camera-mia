import * as T from 'three'
import type {Batch} from './cinema-sets'

// Three deck plates make a structural bay. The two halves of this atlas
// cover the tread and the wall return, using the same longitudinal origin.
// Mipmaps filter the tread instead of projecting hundreds of narrow boxes.
const pitch=.92,bay=3*pitch,near=5.96,far=-19,top=.013
function finish(high:boolean){
 const n=high?288:176,h=high?216:132
 const pixels=new Uint8ClampedArray(2*n*h*4)
 const {abs,min,max,floor}=Math
 let seed=179
 for(let row=0;row<h;row++){
  const depth=bay*(row+.5)/h
  const dz=depth%pitch-pitch/2
  const returnZ=min(abs(depth-.46),abs(depth-bay-.46))
  const seam=.46-abs(dz),slot=abs(dz-.16*Math.round(dz/.16))
  const pool=1/(1+3.3*(returnZ-.72)**2)
  const stud=1/(1+41*returnZ*returnZ)
  for(let col=0;col<n;col++){
   const u=(col+.5)/n,x=(u-.5)*3.61,a=abs(x)
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   const grain=(seed>>>28)*.43-3
   const gutter=abs(a-1.41),drain=gutter<.195
   // Alternating pressed lozenges with a lit edge and a darker return.
   const i=floor(x/.112),j=floor(dz/.115)
   const dx=x-(i+.5)*.112,dy=dz-(j+.5)*.115
   const ridge=dy+((i+j)%2?dx:-dx)
   const tread=a<1.17&&abs(dx)<.037&&abs(ridge)<.016?(ridge>0?7:-6):0
   const groove=seam<.012?-18:seam<.024?(dz>0?9:-6):0
   let steel=grain+tread+groove
   if(drain){
    steel+=gutter>.179?-12:14
    if(gutter<.118&&abs(dz)<.384)steel+=slot<.021?-37:slot<.034?8:0
   }
   const bolt=(a-1.115)**2+(seam-.071)**2
   if(bolt<.00135)steel+=bolt<.00012?-15:bolt<.00067?24:-11
   // Recesses under the fixing plates catch less of the rail spill.
   const postX=x+1.69,wallX=1.73-x
   const foot=1/(1+48*postX*postX+39*dz*dz)
   const shade=(1-.87*foot)*(1-.68*stud/(1+28*wallX*wallX))
   const blue=(.58+.42*pool)/(1+8*postX*postX)
   const red=(.81+.19*pool)/(1+6*wallX*wallX)
   const k=(row*2*n+col)*4
   pixels[k]=(41+steel+54*red+14*pool)*shade
   pixels[k+1]=(31+steel+53*blue+8*pool)*shade
   pixels[k+2]=(54+steel+52*blue+21*red+17*pool)*shade
   pixels[k+3]=255
   // Enamel panels to the right, with a folded skirting board catching
   // the low pink tube. The existing screen prints sit in front of this.
   const y=u*4.2,hem=1/(1+12*y*y)
   const trim=y<.192?-19:y<.217?8:0
   const dark=returnZ<.173?-15:abs(returnZ-1.38)<.014?-12:0
   const tone=grain*.64+trim+dark
   const l=k+4*n
   pixels[l]=46+tone+68*hem+29*stud
   pixels[l+1]=29+tone+12*hem+8*stud
   pixels[l+2]=69+tone+24*hem+36*stud
   pixels[l+3]=255
  }
 }
 const map=new T.DataTexture(new Uint8Array(pixels.buffer),2*n,h)
 map.colorSpace=T.SRGBColorSpace
 map.wrapT=T.RepeatWrapping
 map.generateMipmaps=true
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
 map.anisotropy=high?4:2;map.needsUpdate=true
 return map
}

export function catwalk(parent:T.Group,b:Batch,high:boolean){
 const map=finish(high),g=new T.BufferGeometry()
 const edge=1.805,wall=1.798,pad=.5/map.image.width,end=(near-far)/bay
 g.setAttribute('position',new T.Float32BufferAttribute([
  -edge,top,near,edge,top,near,edge,top,far,-edge,top,far,
  wall,top,near,wall,4.213,near,wall,4.213,far,wall,top,far
 ],3))
 g.setAttribute('uv',new T.Float32BufferAttribute([
  pad,0,.5-pad,0,.5-pad,end,pad,end,
  .5+pad,0,1-pad,0,1-pad,end,.5+pad,end
 ],2))
 g.setIndex([0,1,2,0,2,3,4,5,6,4,6,7])
 // A basic material follows the same exposure fade as the door and posters.
 const material=new T.MeshBasicMaterial({map})
 if(high)material.onBeforeCompile=s=>{
  // Reflect the eye ray in the horizontal support plane and intersect it
  // with the cyan handrail's height. Blur its image across the brushed
  // texture. Multiplying the sampled colour preserves the blackout cue.
  s.vertexShader='varying vec3 spill;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float reach=1.061/max(.12,cameraPosition.y-.013);
   spill=vec3(position.x+1.69+(position.x-cameraPosition.x)*reach,
              position.z+19.,1.-step(.5,uv.x));`)
  s.fragmentShader='varying vec3 spill;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec2 glow=1./(1.+vec2(12.,.21)*spill.xy*spill.xy);
   diffuseColor.rgb*=1.+spill.z*(vec3(.09,.78,.62)*glow.x+vec3(.86,.06,.17)*glow.y);`)
 }
 const skin=new T.Mesh(g,material)
 skin.name='CINE · Passerella';parent.add(skin)
 for(let i=0;i<27;i++){
  const z=5.5-i*pitch
  if(i%4===0)for(const s of [-1,1])b.put(1,0xe39388,s*.148,.019,z,.063,.009,.449,s*.74)
  b.put(1,0xdc455f,1.73,.024,z,.04,.025,.91)
  // Interrupt the deck marker where the foot of the railing is bolted.
  for(const s of [-1,1])b.put(1,0x52c3c6,-1.69,.026,z+.275*s,.027,.02,.341)
  b.put(0,0x42354e,-1.69,.035,z,.164,.044,.182)
  b.put(0,0x514761,-1.69,.528,z,.048,.946,.055)
  b.put(0,0x877087,-1.69,.083,z,.078,.052,.082)
  b.put(0,0x766080,-1.69,.962,z,.071,.061,.084)
 }
 // Keep the upper handrail under the original luminous edge.
 for(const h of [.33,1.03])b.bar(0x665879,.04,-1.69,h,-19.5,-1.69,h,6.5)
 b.put(1,0x67d9db,-1.69,1.074,-6.5,.04,.017,26)
}
