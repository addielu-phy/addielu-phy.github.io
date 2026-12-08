(() => {
  'use strict'
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  const ctx = canvas.getContext('2d')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const status = document.querySelector('#status')
  let active = null
  let request = 0
  function stop() {
    if (!active) return
    cancelAnimationFrame(request)
    active.setAttribute('aria-pressed', 'false')
    canvas.remove()
    active = null
  }
  function toggle(button) {
    if (active === button) { stop(); return }
    stop()
    if (!ctx) return
    active = button
    const rect = button.getBoundingClientRect()
    const scale = Math.min(devicePixelRatio || 1, 2.5)
    canvas.width = Math.max(1, Math.ceil(rect.width * scale))
    canvas.height = Math.max(1, Math.ceil(rect.height * scale))
    const {model, variant} = button.dataset
    const still = reduce.matches
    const duration = still ? 6500 : ['spin', 'gears', 'spring', 'pendulum', 'screw', 'pulley', 'pulleys'].includes(model) ? 5200 : 4100
    const start = performance.now()
    button.setAttribute('aria-pressed', 'true')
    status.textContent = button.getAttribute('aria-label')
    canvas.style.opacity = '0'
    button.append(canvas)
    const frame = now => {
      const elapsed = now - start
      if (elapsed >= duration) { stop(); return }
      const t = Math.min(1, Math.max(0, (elapsed - 250) / (duration - 750)))
      canvas.style.opacity = still ? 1 : Math.max(0, Math.min(1, elapsed / 220, (duration - elapsed) / 280))
      window.HandoutMotion.draw(ctx, canvas.width, canvas.height, model, variant, still ? .58 : t)
      request = requestAnimationFrame(frame)
    }
    request = requestAnimationFrame(frame)
  }
  document.querySelector('article').addEventListener('click', event => {
    const figure = event.target.closest('.figure')
    if (figure) toggle(figure)
  })
  document.addEventListener('keydown', event => { if (event.key === 'Escape') stop() })
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop() })
  window.addEventListener('resize', stop)
  window.addEventListener('beforeprint', () => {
    stop()
    for (const page of document.querySelectorAll('.paper')) page.loading = 'eager'
  })
})()
