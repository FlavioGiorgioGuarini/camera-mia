import other from '../locales.json'
import data from '../content.json'
export {base} from './base'
export const langs:Record<string,string>={it:'Italiano',en:'English',fr:'Français',es:'Español',ja:'日本語',uk:'Українська',ru:'Русский',pl:'Polski','pt-BR':'Português (Brasil)',ar:'العربية',he:'עברית','zh-Hans':'简体中文',ko:'한국어',sw:'Kiswahili'}
export const texts=(lang:string):Record<string,string>=>({...data.en,...({...data,...other} as Record<string,object>)[lang]})
export const vision='https://visionoir-platform.github.io/'
export const band='https://etnasonica.bandcamp.com/album/data-sismic-01'
export const email='guariniflavio@gmail.com'
export const gear:Record<string,string>={mac:'MacBook Pro 14″',monitor:'Gawfolk 27″',push:'Ableton Push 3',volt:'Universal Audio Volt 476P',adam:'ADAM Audio A7V',mic:'RØDE NT1 · PSA1+',aiaiai:'AIAIAI TMA-2 Modular',ath:'Audio-Technica ATH-M50x',mouse:'Logitech MX Master 4',buds:'AirPods Pro 3',phone:'iPhone 18 Pro Max',key:'GamaKay × FREEWOLF M96',lamp:'lamp',desk:'Glorious Workbench Black',tape:'tape',ring:'ring',logo:'VISIONOIR',mirror:'mirror',sponsor:'sponsor',bag:'bag',window:'harbour',bed:'bed',rack:'rack',chair:'chair'}
