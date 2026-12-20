import {readFile,writeFile} from 'node:fs/promises'

// The Mac, room and levels share code. A lazy scene importing the Mac entry
// would create a cycle of content hashes through every dynamic import.
// Keep the chapter registry separate because it contains those scene URLs.
const common=[
 'base','catalog','audio','arcade-input','keys-input','follow-pointer','awards-game','awards-words',
 'route-labels','light-mix','adriatic','lift','travel-copy','foil','performance',
 'crossing/journey','crossing/recurrence-copy','crossing/gamepad','crossing/recovery','crossing/theatre-menu'
]
export const codeSplitting={groups:[
 {name:'shared',test:new RegExp('(?:/src/lib/(?:'+common.join('|')+')\\.ts|vite/preload-helper\\.js)$')},
 {name:'chapters',test:/\/src\/lib\/crossing\/(?:chapters|messages)\.ts$/},
 {name:'abyss-words',test:/\/src\/lib\/abyss-words\.ts$/}
]}

// Astro's external page script doesn't emit modulepreload hints for the
// two new static imports. Collect the actual output URLs, never historical
// files in public/_astro. Dynamic scenes must still wait for interaction.
export function entryChunks(base){
 const eager=new Set()
 const plugin={name:'camera-mia:imports',apply:'build',generateBundle(_,bundle){
  const chunks=Object.values(bundle).filter(x=>x.type==='chunk')
  const entry=chunks.find(x=>x.moduleIds.some(id=>id.endsWith('/src/main.ts')))
  if(!entry)return
  for(const chunk of chunks){
   if(chunk.imports.includes(entry.fileName))this.error(chunk.fileName+' imports the application entry')
  }
  for(const name of entry.imports){
   if(!/^_astro\/(?:chapters|shared)\.[\w-]+\.js$/.test(name))this.error('Unexpected startup import '+name)
   eager.add(base+name)
  }
 }}
 const integration={name:'camera-mia:preload',hooks:{
  async 'astro:build:done'({dir,pages}){
   if(eager.size!==2)throw Error('Missing Mac entry imports')
   const hints=[...eager].sort().map(href=>'<link rel="modulepreload" href="'+href+'">').join('')
   for(const {pathname} of pages){
    const url=new URL(pathname.replace(/^\/|\/$/g,'')+(pathname==='/'||!pathname?'':'/')+'index.html',dir)
    const html=await readFile(url,'utf8')
    await writeFile(url,html.replace('</head>',hints+'</head>'))
   }
  }
 }}
 return {plugin,integration}
}
