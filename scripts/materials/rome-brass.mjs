// Offline CPU export for the native Material Maker 1.8 graph next to this file.
// Node semantics and port numbering are documented by these upstream files.
// https://github.com/RodZill4/material-maker/tree/1.8/addons/material_maker/nodes
// https://github.com/RodZill4/material-maker/blob/1.8/material_maker/examples/metal_pattern_3.ptex
// Edit the graph in Material Maker, then run node scripts/materials/rome-brass.mjs.
// This small evaluator accepts only horizontal patterns and linear ramps.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'

const source=new URL('./rome-brass.ptex',import.meta.url)
const target=new URL('../../src/lib/crossing/rome-brass.ts',import.meta.url)
const graph=JSON.parse(readFileSync(source,'utf8'))
assert.equal(graph.type,'graph')
const nodes=new Map(graph.nodes.map(n=>[n.name,n]))
assert.equal(nodes.size,graph.nodes.length)
const sinks=graph.nodes.filter(n=>n.type==='material')
assert.equal(sinks.length,1)
const [sink]=sinks
function unit(value){
 assert(Number.isFinite(value)&&value>=0&&value<=1,'Expected a number in [0,1]')
 return value
}
function input(node,port){
 const links=graph.connections.filter(e=>e.to===node.name&&e.to_port===port)
 assert.equal(links.length,1,'Missing or ambiguous input '+node.name+' '+port)
 assert.equal(links[0].from_port,0)
 const src=nodes.get(links[0].from)
 assert(src,'Unknown graph node')
 return src
}
const active=new Set(),visited=new Set([sink])
function evaluate(node,v){
 assert(!active.has(node),'Cycle in brushing graph')
 active.add(node);visited.add(node)
 const p=node.parameters
 const sample=port=>evaluate(input(node,port),v)
 let result
 switch(node.type){
  case 'pattern':{
   assert(p.mix===0&&p.x_wave===4&&p.y_scale>0&&Number.isInteger(p.y_scale),'Expected a seamless horizontal pattern')
   const x=(v*p.y_scale)%1
   const waves=[.5-.5*Math.cos(Math.PI*2*x),2*Math.min(x,1-x),x<.5?0:1,x,1,Math.sqrt(4*x*(1-x))]
   result=unit(waves[p.y_wave])
   break
  }
  case 'blend':{
   assert.equal(p.blend_type,0,'Only normal blends are supported')
   const a=unit(p.amount)
   result=unit(sample(0)*a+sample(1)*(1-a))
   break
  }
  case 'colorize':{
   const {interpolation,points}=p.gradient
   assert.equal(interpolation,1,'Expected a linear gradient')
   const t=unit(sample(0))
   assert(points.length>=2&&points.every((p,i)=>p.a===1&&(!i||p.pos>points[i-1].pos)))
   const i=Math.max(1,points.findLastIndex(p=>p.pos<t)+1)
   const left=points[i-1],right=points[Math.min(i,points.length-1)]
   const a=left===right?0:Math.min(1,Math.max(0,(t-left.pos)/(right.pos-left.pos)))
   result=['r','g','b'].map(k=>unit(left[k])*(1-a)+unit(right[k])*a)
   break
  }
  default:throw Error('Unsupported brushing node '+node.type)
 }
 active.delete(node)
 return result
}

const color=input(sink,0),rough=input(sink,2),normal=input(sink,4)
assert.equal(normal.type,'normal_map')
visited.add(normal)
const surface=sink.parameters,p=normal.parameters,rows=2**surface.size
assert(Number.isInteger(surface.size)&&rows>=64&&rows<=512)
assert(p.param0===surface.size&&p.param2===0&&p.param4===0,'Expected unbuffered default normals')
assert(surface.normal===1&&surface.roughness===1&&['r','g','b'].every(k=>surface.albedo_color[k]===1))
const height=input(normal,0),bytes=Buffer.alloc(rows*6)
const byte=x=>Math.round(255*unit(x))
const sampleHeight=row=>unit(evaluate(height,((row+rows)%rows+.5)/rows))
for(let y=0;y<rows;y++){
 const v=(y+.5)/rows,rgb=evaluate(color,v)
 const [r,g,b]=evaluate(rough,v)
 assert(r===g&&g===b,'Roughness must be grayscale')
 // Sobel reduces to a vertical difference for a profile constant along U.
 // The default Material Maker normal is converted to positive Z for Three.
 const slope=4*(sampleHeight(y+1)-sampleHeight(y-1))*unit(p.param1)*rows/128
 const z=1/Math.hypot(slope,1)
 bytes.set([...rgb,r,.5+.5*slope*z,.5+.5*z].map(byte),6*y)
}
assert.equal(visited.size,nodes.size,'Unconnected nodes in graph')
assert.equal(graph.connections.length,[...visited].reduce((n,node)=>n+({pattern:0,blend:2,colorize:1,normal_map:1,material:3}[node.type]),0))
const original=readFileSync(target,'utf8')
const fields=/ const metalness=[^\n]+\n const pixels=atob\('[A-Za-z0-9+/=]*'\)/
assert(fields.test(original),'Missing inline texture fields')
const next=original.replace(fields," const metalness="+unit(surface.metallic)+"\n const pixels=atob('"+bytes.toString('base64')+"')")
if(process.argv.includes('--check'))assert(original===next,'Run the brass export to update the inline maps')
else if(original!==next)writeFileSync(target,next)
console.log('Rome brass · '+nodes.size+' nodes · '+rows+' rows · '+bytes.length+' packed bytes')
