import * as T from 'three'
import {Plate} from './club-print.ts'

const {sin,cos,PI}=Math
const lining=0x12141f,web=0x2d3240,fold=0x424758,steel=0x424d5d,edge=0x899aa4
const textile=0,leather=.32,plate=.78,polish=1

// One continuous skin per segment. Each ring gives the height, half-width,
// depth, dye, hard finish, dip at the front, and offset along the shin.
// The return under each bevel is a real surface, not a second clipping shell.
type Ring=[number,number,number,number,number,number?,number?]
function tailor(piece:Plate,n:number,rows:Ring[]){
 const xyz:number[]=[],tri:number[]=[],dye:number[]=[],finish:number[]=[]
 const tint=new T.Color()
 rows.forEach(([y,w,d,pigment,hard,dip=0,z=0],j)=>{
  tint.setHex(pigment)
  for(let i=0;i<n;i++){
   const angle=2*PI*i/n,x=sin(angle),front=cos(angle)
   const soft=1-hard
   // The cloth pulls obliquely from the seam. Rigid lames gather into
   // a shallow median ridge and turn down at the front of the joint.
   const pull=soft*sin(angle*3+13*y)
   const ridge=hard*Math.max(0,front)**6
   const radius=1+.026*pull+.054*ridge
   xyz.push(w*x*radius,y-dip*(front*front+.23*x),z+d*front*radius)
   const light=(.77+.23*front*front)*(1+.19*pull+.18*ridge)
   dye.push(tint.r*light,tint.g*light,tint.b*light)
   finish.push(hard)
   const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n
   if(j)tri.push(a,b,a+n,b,b+n,a+n)
  }
 })
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setIndex(tri)
 g.computeVertexNormals()
 piece.put(g,0)
 g.setAttribute('pigment',new T.Float32BufferAttribute(dye,3))
 g.setAttribute('finish',new T.Float32BufferAttribute(finish,1))
}

export function armour(high:boolean){
 const top=new Plate(),cuff=new Plate(),thigh=new Plate(),shin=new Plate(),n=high?14:10
 const joint=high?14:9,band=high?14:8
 // Keep the cap beneath the original shoulder braid. The lower sleeve
 // compresses towards the elbow, clear of the separate forearm plates.
 top.oval(0,0,0,.103,.087,.104,web,leather,joint)
 tailor(top,n,[
  [-.288,.067,.067,lining,leather],[-.26,.072,.072,web,textile,-.007],
  [-.251,.079,.078,fold,textile,-.006],[-.24,.073,.073,lining,textile,-.004],
  [-.223,.083,.082,fold,textile,.004],[-.211,.077,.077,web,textile,.007],
  [-.179,.084,.085,web,textile,.014],[-.147,.087,.087,lining,textile,.016],
  [-.14,.095,.095,steel,plate,.016],[-.134,.096,.096,edge,polish,.016],
  [-.126,.095,.095,steel,plate,.016],[-.105,.091,.092,web,plate,.016],
  [-.097,.087,.089,lining,leather,.016],[-.092,.1,.098,steel,plate,.016],
  [-.086,.1,.098,edge,polish,.016],[-.079,.099,.098,steel,plate,.016],
  [-.033,.105,.102,web,plate,.008],[.026,.093,.092,lining,leather]
 ])
 top.oval(0,-.292,0,.071,.07,.07,web,leather,joint)
 tailor(cuff,n,[
  [-.253,.046,.048,lining,leather],[-.232,.057,.058,web,leather],
  [-.215,.053,.055,lining,textile],[-.199,.058,.06,fold,textile,-.005],
  [-.184,.054,.056,lining,textile,-.006],[-.175,.062,.063,edge,polish,-.005],
  [-.169,.063,.064,steel,plate,-.005],[-.121,.072,.073,web,plate,.006],
  [-.109,.067,.068,lining,leather,.009],[-.102,.076,.077,edge,polish,.009],
  [-.095,.077,.078,steel,plate,.009],[-.049,.081,.081,web,plate,.004],
  [-.04,.074,.074,lining,leather],[-.022,.076,.076,fold,textile],[0,.068,.07,web,textile]
 ])
 cuff.hoop(0,-.232,0,.056,.004,edge,polish,PI/2,0,band)
 cuff.hoop(0,-.244,0,.053,.003,0xd4b275,polish,PI/2,0,band)
 tailor(thigh,n,[
  [-.432,.071,.074,lining,leather],[-.381,.08,.08,web,textile,.006],
  [-.363,.087,.084,fold,textile,.012],[-.348,.078,.079,lining,textile,.009],
  [-.324,.09,.091,fold,textile,-.005],[-.307,.083,.085,web,textile,-.009],
  [-.24,.088,.097,web,textile],[-.127,.106,.114,web,textile],[.012,.108,.122,lining,textile]
 ])
 thigh.oval(0,-.422,0,.077,.081,.082,steel,plate,joint)
 tailor(shin,n,[
  [-.441,.061,.069,lining,leather],[-.378,.07,.074,web,leather],
  [-.332,.065,.067,lining,leather],[-.319,.072,.074,steel,plate,.005],
  [-.173,.084,.086,web,plate,.012,-.013],[-.113,.081,.082,steel,plate,.012,-.009],
  [-.1,.084,.085,edge,polish,.012,-.009],[-.093,.079,.081,lining,leather,.012,-.009],
  [-.071,.078,.082,web,textile,.007],[0,.071,.075,lining,textile]
 ])
 return {top,cuff,thigh,shin}
}

// The fabric and burnished steel share a draw. Keep the plate builder's
// original finish channel as one normalized byte instead of a texture.
export function armourGeometry(piece:Plate){
 const g=piece.bake()
 g.setAttribute('color',g.getAttribute('pigment'))
 g.deleteAttribute('pigment')
 const weight=g.getAttribute('finish')
 g.setAttribute('finish',new T.Uint8BufferAttribute(Uint8Array.from(weight.array,x=>Math.round(x*255)),1,true))
 return g
}

export function armourMaterial(high:boolean){
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.89,metalness:.025})
 material.name='IX · Ardesia'
 material.customProgramCacheKey=()=>high?'armour-weave':'armour'
 material.onBeforeCompile=shader=>{
  const vary='varying vec4 vArmour;\n'
  shader.vertexShader=vary+'attribute float finish;\n'+shader.vertexShader.replace(
   '#include <begin_vertex>','#include <begin_vertex>\n vArmour=vec4(position,finish);')
  shader.fragmentShader=vary+shader.fragmentShader
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    roughnessFactor=mix(roughnessFactor,.29,vArmour.w);
   `)
   .replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
    metalnessFactor=mix(metalnessFactor,.68,vArmour.w);
   `)
  if(high)shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   // Filter the diagonal weave in bone space before it falls below two pixels.
   float twill=dot(vArmour.xyz,vec3(57.,86.,36.));
   float cover=1.-smoothstep(.17,.5,fwidth(twill));
   diffuseColor.rgb*=1.+.13*(1.-vArmour.w)*cover*cos(6.2831853*twill);
  `)
 }
 return material
}
