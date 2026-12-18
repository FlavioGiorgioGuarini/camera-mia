// Attribute and text writes can invalidate styles, replace text nodes and
// notify assistive technology even if the value hasn't changed.
export function setHidden(node:HTMLElement,hidden:boolean){
 if(node.hidden!==hidden)node.hidden=hidden
}

export function setPressed(node:HTMLElement,pressed:boolean){
 const value=String(pressed)
 if(node.getAttribute('aria-pressed')!==value)node.setAttribute('aria-pressed',value)
}
