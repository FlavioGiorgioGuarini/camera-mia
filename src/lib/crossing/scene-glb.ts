// Pages can serve a .glb with HTTP gzip and a .glb.gz with or without it.
// The decoded GLB header, never Content-Length, sets the allocation size.
type Chunk=Uint8Array<ArrayBuffer>
type Progress=(received:number,total:number)=>void

async function unpack(input:ReadableStream<Chunk>,signal:AbortSignal){
 const reader=input.getReader()
 let first=await reader.read()
 while(!first.done&&!first.value.length)first=await reader.read()
 if(first.done)throw Error('Empty GLB')
 const gzip=first.value[0]===0x1f
 const stream=new ReadableStream<Chunk>({
  start(out){out.enqueue(first.value!)},
  async pull(out){
   const next=await reader.read()
   if(next.done)out.close()
   else out.enqueue(next.value)
  },
  cancel(reason){return reader.cancel(reason)}
 })
 return gzip?stream.pipeThrough(new DecompressionStream('gzip'),{signal}):stream
}

export async function readSceneGLB(response:Response,signal:AbortSignal,progress?:Progress,packed=false){
 signal.throwIfAborted()
 if(!response.body)throw Error('Missing GLB body')
 const input=packed?await unpack(response.body,signal):response.body
 const header=new Uint8Array(12),view=new DataView(header.buffer)
 let bytes:Chunk|undefined,received=0
 await input.pipeTo(new WritableStream<Chunk>({
  write(chunk){
   if(!bytes){
    header.set(chunk.subarray(0,12-received),received)
    if(received+chunk.length<12){received+=chunk.length;return}
    const size=view.getUint32(8,true)
    // Bound a corrupt length before allocating. The largest of these
    // scene models is under 20 MiB. The vehicle cache is separate.
    if(view.getUint32(0,true)!==0x46546c67||view.getUint32(4,true)!==2||
       size<20||size>32*1024*1024||size%4)throw Error('Invalid GLB header')
    bytes=new Uint8Array(size)
    bytes.set(header)
   }
   if(received+chunk.length>bytes.length)throw Error('Oversize GLB')
   bytes.set(chunk,received)
   received+=chunk.length
   progress?.(received,bytes.length)
  }
 }),{signal})
 signal.throwIfAborted()
 if(!bytes||received!==bytes.length)throw Error('Incomplete GLB')
 return bytes.buffer
}
