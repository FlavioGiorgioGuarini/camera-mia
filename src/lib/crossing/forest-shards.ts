import * as T from 'three'
import type {Terrain} from './forest-land'

// The visual mesh sits 2 cm below the walking height. Read its current
// triangles directly, including any depression made by the landing.
export function foundation(field:Pick<Terrain,'soil'|'floor'>){
 const soil=field.soil
 if(!soil)return field.floor
 const {width,height,widthSegments:n,heightSegments:m}=soil.parameters
 const attr=soil.attributes.position,stride=n+1
 return (x:number,z:number)=>{
  const u=(x/width+.5)*n,v=(z/height+.5)*m
  const i=Math.floor(u),j=Math.floor(v)
  if(i<0||j<0||i>=n||j>=m)return field.floor(x,z)
  const k=j*stride+i,a=u-i,b=v-j
  const east=attr.getY(k+1),south=attr.getY(k+stride)
  return a+b<=1?attr.getY(k)*(1-a-b)+east*a+south*b:
    attr.getY(k+stride+1)*(a+b-1)+east*(1-b)+south*(1-a)
 }
}

// Closed fragments with flat facets. Keep their unique corners for contact
// tests, independent of the number of rendered triangles.
export function shard(metal:boolean,high:boolean){
 const corners:T.Vector3[]=[],xyz:number[]=[],colors:number[]=[]
 function vertex(x:number,y:number,z:number){
  corners.push(new T.Vector3(x,y,z))
  return corners.length-1
 }
 function face(a:number,b:number,c:number,light:number){
  for(const id of [a,b,c]){
   const v=corners[id]
   xyz.push(v.x,v.y,v.z)
   colors.push(light,light*(metal?.98:.95),light*(metal?.94:.89))
  }
 }
 function quad(a:number,b:number,c:number,d:number,tint:number){
  face(a,b,c,tint);face(a,c,d,tint*.94)
 }
 if(metal){
  // Two corrugations and a turned-up cut edge in the zinc sheet.
  const n=high?4:3
  for(let i=0;i<=n;i++){
   const h=i%2?.095:-.25,z=i/n-.5
   const x=-.5+.081*(i%3),end=.49-.064*(i%2)
   vertex(x,h,z);vertex(end,h+.14,z)
   vertex(x,h+.22,z);vertex(end,h+.36,z)
   if(!i)continue
   const j=4*(i-1)
   quad(j+2,j+6,j+7,j+3,i%2?1.14:.88)
   quad(j,j+1,j+5,j+4,.56)
   quad(j,j+4,j+6,j+2,.84)
   quad(j+1,j+3,j+7,j+5,.67)
  }
  quad(0,2,3,1,.58)
  const k=n*4
  quad(k,k+1,k+3,k+2,.82)
 }else{
  // Chipped aggregate with a rough, asymmetric fracture face.
  const loop=[[-.5,-.35],[-.5,.27],[-.32,.5],[.24,.42],[.5,.13],[.42,-.45],[-.18,-.5]]
  for(const [x,z] of loop){
   vertex(x,-.5,z)
   vertex(x*.78+.064,.24+x*.32-z*.14,z*.86)
  }
  const cap=vertex(0,.5,0),base=vertex(0,-.5,0)
  for(let j=0;j<loop.length;j++){
   const i=j*2,k=(i+2)%(2*loop.length)
   face(base,k,i,.49);face(cap,i+1,k+1,.91+j%3*.13)
   quad(i,k,k+1,i+1,.68+(j%4)*.08)
  }
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geometry.computeVertexNormals()
 return {geometry,corners}
}
