import {strict as assert} from 'node:assert'
import {Box3,Group,MeshStandardMaterial} from 'three'
import {bedding} from '../src/lib/duvet.ts'
import {reverseChair} from '../src/lib/reverse-chair.ts'
import {luggage} from '../src/lib/luggage.ts'
import {footwear} from '../src/lib/footwear.ts'

function triangles(node){
 let count=0
 node.traverse(obj=>{
  if(!obj.isMesh)return
  const {attributes,index}=obj.geometry
  const points=attributes.position.count
  for(const [name,data] of Object.entries(attributes)){
   assert.equal(data.count,points,name)
   assert(data.array.every(Number.isFinite),obj.name+' '+name)
  }
  if(index)assert(index.array.every(i=>i<points))
  count+=(index?.count??points)/3
 })
 assert(Number.isInteger(count)&&count>0)
 return count
}
const base=(node,floor,name)=>{
 const {min,max}=new Box3().setFromObject(node,true)
 assert(Math.abs(min.y-floor)<.003,name+' bottom '+min.y+' vs '+floor)
 assert(max.y>floor)
}
for(const lite of [true,false]){
 const shoes=new Group(),chairs=new Group(),bag=new Group(),cases=new Group(),bed=new Group()
 const weave=new MeshStandardMaterial({color:0x282938})
 const cloth=new MeshStandardMaterial({color:0xe2d6c2})
 bedding(bed,lite,cloth,weave)
 const shell=bed.getObjectByName('folded ecru duvet')
 const outline=new Box3().setFromObject(shell,true)
 assert(outline.max.x>1&&outline.min.x> -1)
 assert(outline.min.z<-.77&&outline.max.z>.77)
 assert(outline.max.y>.185)
 const {position:p}=shell.geometry.attributes
 // A return in the middle makes an actual fold with two faces.
 let folded=false
 const stride=shell.geometry.parameters.widthSegments+1
 for(let i=stride-1;i<p.count-stride;i+=stride)if(p.getZ(i+stride)<p.getZ(i)-.001)folded=true
 assert(folded)
 footwear(shoes,lite)
 base(shoes,0,'shoes')
 for(const d of [-1,1]){
  const c=new Group();chairs.add(c);reverseChair(c,lite,d<0)
  base(c,d<0?-.444:-.441,'chair')
 }
 luggage(bag,cases,lite,weave)
 base(bag,-.216,'backpack');base(cases,-.138,'cases')
 assert.equal(weave.color.getHex(),0x282938)
 const counts=[bed,shoes,chairs,bag,cases].map(triangles)
 assert(counts[1]<=(lite?11000:33000)&&counts[2]<=(lite?10000:32000))
 assert(counts[3]+counts[4]<=(lite?14000:38000))
 console.log(lite?'Light':'Detailed','· duvet and pillows, shoes, chairs, backpack and cases · triangles',counts.join(' / '))
}
