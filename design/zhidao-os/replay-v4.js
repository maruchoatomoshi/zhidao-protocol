function finish(){
  document.getElementById('appIntro')?.dispatchEvent(new Event('pointerdown'))
}
function boot(){
  if (document.getElementById('appIntro') || reduced.matches) return
  const layer = document.createElement('div')
  layer.id = 'appIntro'
  layer.className = 'app-intro'
  layer.setAttribute('aria-hidden','true')
  document.body.prepend(layer)
  const script = document.createElement('script')
  script.dataset.replay = '1'
  script.src = 'intro.js'
  script.onload = () => script.remove()
  script.onerror = () => { layer.remove(); script.remove(); toast('Заставка недоступна') }
  document.head.append(script)
}
