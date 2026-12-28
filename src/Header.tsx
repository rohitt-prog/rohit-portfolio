import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Moon, Sun } from 'lucide-react'
import { ResumeLink } from './ResumeLink'
import { destinations, github } from './links'

function ThemeButton() {
  const [dark, setDark] = useState(document.documentElement.dataset.theme === 'dark')
  function toggle() {
    const theme = dark ? 'light' : 'dark'
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#ffffff' : '#121315')
    setDark(!dark)
    try { localStorage.theme = theme } catch { /* Private browsing */ }
  }
  const Icon = dark ? Sun : Moon
  return <button className="glass theme" onClick={toggle} aria-label="Dark theme" aria-pressed={dark}>
    <motion.span key={String(dark)} initial={{rotate:-90, scale:.6}} animate={{rotate:0, scale:1}}>
      <Icon size={17} />
    </motion.span>
  </button>
}

export function Header() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [hover, setHover] = useState<string | null>(null)
  const [active, setActive] = useState('Home')
  useEffect(() => {
    const sections = destinations.flatMap(({name, id}) => {
      const element = id && document.getElementById(id)
      return element ? [{ name, element }] : []
    })
    // React may mount the anchor after the browser has tried to restore it.
    // Preserve a restored scroll position and back/forward navigation.
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
    if (location.hash && navigation?.type !== 'back_forward' && window.scrollY === 0) {
      const target = sections.find(({element}) => element.id === location.hash.slice(1))
      target?.element.scrollIntoView({ behavior: 'instant' })
    }
    function update() {
      setHover(null)
      const current = sections.filter(({element}) =>
        element.getBoundingClientRect().top <= window.innerHeight * .45
      ).at(-1)
      setActive(current?.name ?? 'Home')
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])
  const highlighted = hover ?? active
  const reduced = useReducedMotion()
  useEffect(() => {
    const media = matchMedia('(min-width: 901px) and (min-height: 561px)')
    const close = () => dialog.current?.close()
    media.addEventListener('change', close)
    return () => media.removeEventListener('change', close)
  }, [])
  return <>
    <header className="fixed inset-x-0 top-0 z-20 flex items-center justify-between">
      <a className="brand glass flex items-center" href="#home"><b>R</b>Rohit Kumar</a>
      <nav aria-label="Main" className="desktop glass absolute left-1/2 -translate-x-1/2 flex gap-0.5 p-1"
        onMouseLeave={() => setHover(null)}>
        {destinations.map(({name, id}) => (
          <a key={name} href={id ? '#' + id : undefined}
            aria-current={name === active ? 'location' : undefined} aria-disabled={!id}
            onMouseEnter={() => setHover(name)} className={highlighted===name ? 'active' : ''}>
            {highlighted===name && <motion.span className="pill" layoutId="navigation"
              transition={{duration:reduced ? 0 : .5,ease:[.3,.7,.2,1]}}/>}
            {name}
          </a>
        ))}
      </nav>
      <div className="flex gap-2 items-center">
        <ThemeButton />
        <a href={github} className="action desktop flex items-center gap-2">GitHub <ArrowUpRight size={15}/></a>
        <ResumeLink className="action desktop flex items-center gap-2" />
        <button className="action mobile" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>Menu</button>
      </div>
    </header>
    <dialog ref={dialog} aria-label="Navigation">
      <button className="action absolute right-4 top-3.5" onClick={() => dialog.current?.close()}>Close</button>
      <nav className="flex flex-col justify-center h-full px-6">
        {destinations.map(({name, id}) => id
          ? <a key={id} href={'#' + id} aria-current={name === active ? 'location' : undefined}
              onClick={() => dialog.current?.close()}>{name}</a>
          : <span key={name} aria-disabled="true">{name}</span>
        )}
        <a href={github}>GitHub ↗</a>
        <ResumeLink className="flex items-center gap-2" />
      </nav>
    </dialog>
  </>
}
