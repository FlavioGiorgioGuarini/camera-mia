import type original from '../cv/en.json'
import type journey from '../journey.json'

export type Edition=typeof original & {sections: typeof journey.it}
export const letterName='Cover Letter Motivazionale vi supplico vi prego!'
export const direction=(code:string)=>code==='ar'||code==='he'?'rtl':'ltr'
export const letterText=(e:Edition)=>e.body.join('\n\n')+'\n'
const files=import.meta.glob<typeof original & {sections?: typeof journey.it}>('../cv/*.json',{import:'default'})
export async function edition(code:string):Promise<Edition>{
 const entry=await files['../cv/'+code+'.json']()
 const sections=code==='it'||code==='en'?(await import('../journey.json')).default[code]:entry.sections
 if(!sections)throw Error('Missing CV '+code)
 return {...entry,sections}
}
