import { useEffect, useRef } from 'react'
import './cursor.css'

const finePointer = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)'
const size = 80
const radii = { default: 23, navigation: 31, link: 30, button: 32, selector: 34 }

function hoverKind(target: Element) {
  const control = target.closest('a[href],button:enabled,[role="button"]')
  if (!control) return 'default'
  if (control.closest('.work-picker, .cert-open, .tool-orbit')) return 'selector'
  if (control.closest('nav, .brand')) return 'navigation'
  return control.matches('a') ? 'link' : 'button'
}

// Red and green are inverse X/Y ramps. The filter samples closer to the
// pointer on both axes, using the live backdrop rather than a copy of the DOM.
function makeMap() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const ctx = canvas.getContext('2d')!
  const pixels = ctx.createImageData(256, 256)
  for (let i = 0; i < 256 * 256; i++) {
    pixels.data[i * 4] = 255 - (i % 256)
    pixels.data[i * 4 + 1] = 255 - Math.floor(i / 256)
    pixels.data[i * 4 + 3] = 255
  }
  ctx.putImageData(pixels, 0, 0)
  return canvas.toDataURL()
}

export function Cursor() {
  const layer = useRef<HTMLDivElement>(null)
  const displacement = useRef<SVGFEDisplacementMapElement>(null)
  const map = useRef<SVGFEImageElement>(null)

  useEffect(() => {
    const cursor = layer.current!
    const filter = displacement.current!
    const media = matchMedia(finePointer)
    if (!CSS.supports('backdrop-filter', 'url(#cursor-zoom)') || !cursor.showPopover) return

    let x = 0, y = 0, targetX = 0, targetY = 0
    let radius = 0, targetRadius = 0, zoom = 1
    let frame = 0, lastTime = 0
    let visible = false

    function follow(now: number) {
      const dt = Math.max(1, now - lastTime)
      const ease = 1 - Math.exp(-dt / 45)
      lastTime = now
      // Limit the trailing edge so the optical center never leaves the circle.
      const dx = x - targetX, dy = y - targetY
      const lag = Math.min(1 - ease, 5 / Math.max(1, Math.hypot(dx, dy)))
      x = targetX + dx * lag
      y = targetY + dy * lag
      radius += (targetRadius - radius) * (1 - Math.exp(-dt / 75))
      const targetZoom = targetRadius === radii.default ? 1.18 : 1.22
      zoom += (targetZoom - zoom) * ease
      const settled = Math.abs(x-targetX) + Math.abs(y-targetY) + Math.abs(radius-targetRadius) + Math.abs(zoom-targetZoom)*100 < .08
      if (settled) {
        x = targetX
        y = targetY
        radius = targetRadius
        zoom = targetZoom
      }
      cursor.style.setProperty('--lens-x', (x-targetX) + 'px')
      cursor.style.setProperty('--lens-y', (y-targetY) + 'px')
      cursor.style.setProperty('--radius', radius + 'px')
      filter.setAttribute('scale', String(size * (1 - 1 / zoom)))
      frame = settled ? 0 : requestAnimationFrame(follow)
    }

    function hide() {
      visible = false
      document.documentElement.removeAttribute('data-cursor')
      cancelAnimationFrame(frame)
      frame = 0
    }

    function track(event: PointerEvent) {
      const target = event.target
      if (!media.matches || event.pointerType !== 'mouse' || !(target instanceof Element)
        || target.closest('input, textarea, [contenteditable], button:disabled')
        || (event.buttons && !target.closest('button,a'))) {
        if (visible) hide()
        return
      }
      targetX = event.clientX
      targetY = event.clientY
      cursor.style.transform = `translate3d(${targetX-size/2}px,${targetY-size/2}px,0)`
      if (!visible) {
        x = targetX
        y = targetY
        zoom = 1
        radius = 0
        visible = true
        document.documentElement.setAttribute('data-cursor', '')
      }
      const kind = hoverKind(target)
      targetRadius = radii[kind]
      if (!frame) {
        lastTime = performance.now()
        frame = requestAnimationFrame(follow)
      }
    }

    // A manual popover lets the lens sit above the native certificate dialog.
    function raise() {
      if (cursor.matches(':popover-open')) cursor.hidePopover()
      cursor.showPopover()
    }
    function preferenceChanged() {
      hide()
      if (media.matches) {
        if (!map.current!.hasAttribute('href')) map.current!.setAttribute('href', makeMap())
        raise()
      } else if (cursor.matches(':popover-open')) cursor.hidePopover()
    }
    preferenceChanged()
    const events = new AbortController()
    const options = {signal: events.signal, passive: true}
    document.addEventListener('pointermove', track, options)
    document.addEventListener('pointerover', track, options)
    document.addEventListener('pointerdown', track, options)
    document.addEventListener('pointerup', track, options)
    document.addEventListener('pointerleave', hide, options)
    document.addEventListener('pointercancel', hide, options)
    window.addEventListener('blur', hide, options)
    media.addEventListener('change', preferenceChanged, options)
    document.addEventListener('toggle', event => {
      if (media.matches && event.target instanceof HTMLDialogElement && event.target.open) raise()
    }, {...options, capture: true})
    return () => {
      events.abort()
      hide()
      cursor.hidePopover()
    }
  }, [])

  return <>
    <svg width="0" height="0" aria-hidden="true" style={{position:'fixed', pointerEvents:'none'}}>
      <defs>
        <filter id="cursor-zoom" colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse"
          x="0" y="0" width={size} height={size}>
          <feImage ref={map} width={size} height={size} result="field" preserveAspectRatio="none"/>
          <feDisplacementMap ref={displacement} in="SourceGraphic" in2="field"
            xChannelSelector="R" yChannelSelector="G" scale="0"/>
        </filter>
      </defs>
    </svg>
    <div className="cursor-layer" ref={layer} popover="manual" aria-hidden="true"
      style={{width:size, height:size}} />
  </>
}
