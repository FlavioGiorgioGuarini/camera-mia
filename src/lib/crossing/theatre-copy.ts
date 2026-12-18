import text from './theatre-text.json' with {type:'json'}
import {theatreMenu} from './theatre-menu'

export function theatreCopy(lang:string){
 const script=Object.hasOwn(text,lang)?text[lang as keyof typeof text]:text.en
 return {...theatreMenu(lang),...script}
}
