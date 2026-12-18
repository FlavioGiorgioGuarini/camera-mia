export async function shot(page,name){
 if(process.env.FLIGHT_EVIDENCE){
  const jpg=await page.screenshot({type:'jpeg',quality:86})
  if(process.env.FLIGHT_EVIDENCE==='ci'){
   for(const chunk of jpg.toString('base64').match(/.{1,4096}/g))console.log('FLIGHT_FRAME '+name+' '+chunk)
  }else{
   const {writeFile}=await import('node:fs/promises')
   await writeFile(process.env.FLIGHT_EVIDENCE+'/'+name+'.jpg',jpg)
  }
 }
}
