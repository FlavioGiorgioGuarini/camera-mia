import {langs} from '../../lib/catalog'
import {edition,letterText} from '../../lib/cv-edition'
import type {APIRoute} from 'astro'
export function getStaticPaths(){
 return Object.keys(langs).map(lang=>({params:{lang}}))
}
export const GET:APIRoute=async({params})=>new Response(letterText(await edition(params.lang!)),{
 headers:{'Content-Type':'text/plain; charset=utf-8'}
})
