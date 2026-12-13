// Fixed inks for the label, the foil ring and the light reflected on the wall.
// Both renderers take their colours from this list, never from the text field.
export const inks={
 copper:{light:'#ffd79a',base:'#ff9456',edge:'#ff5323',wash:'#592037',line:'#762e1d'},
 ice:{light:'#ddfffc',base:'#66e6fa',edge:'#279bff',wash:'#123a68',line:'#064157'},
 lilac:{light:'#ffe5fa',base:'#dcabff',edge:'#b151fb',wash:'#47206a',line:'#562455'}
} as const
export type Ink=keyof typeof inks
export type Proof={name:string,ink:Ink}
