
(() => {
 const allowed = new Set(['font-size','color','height','width','transform','background-image',
   '--art','--still','--ink','--pos','--h','--gem','--n','--j','--b','--start'])
 function paint(node) {
   const declarations = node.getAttribute('data-os-paint')
   if (!declarations) return
   node.removeAttribute('data-os-paint')
   for (const declaration of declarations.split(';')) {
     const split = declaration.indexOf(':')
     const name = declaration.slice(0, split).trim()
     if (split > 0 && allowed.has(name))
       node.style.setProperty(name, declaration.slice(split + 1).trim())
   }
 }
 new MutationObserver(changes => {
   for (const change of changes) for (const node of change.addedNodes) {
     if (node.nodeType !== 1) continue
     paint(node)
     node.querySelectorAll('[data-os-paint]').forEach(paint)
   }
 }).observe(document.documentElement, {childList:true, subtree:true})
})()
