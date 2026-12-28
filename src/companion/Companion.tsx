import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import artwork from '../../public/avatar.svg?raw'
import './companion.css'

const greeting = "Hey there! Welcome to Rohit's portfolio! 👋"
const introduction = "I'm Rohit's little AI companion. Feel free to explore!"
const messages: Record<string, string> = {
  home: 'Welcome! Take a look around.',
  work: 'Curious about what Rohit builds? Explore these projects!',
  certifications: "Learning never stops. Here are some of Rohit's certifications!",
  experience: "Here's a little about Rohit's journey.",
  skills: 'These are the tools and technologies Rohit works with.',
  contact: "Have something interesting in mind? Let's connect!",
}

type Speech = { text: string; section: string; automatic?: boolean }
const sessionKey = 'rohit-companion-welcomed'
const cooldown = 8000
// Only the bundled, local SVG is rendered inline so its existing parts can move.
const portrait = { __html: artwork }

function MessageCard({ speech, floating = false }: { speech?: Speech; floating?: boolean }) {
  const reduced = useReducedMotion()
  const text = speech?.text
  return (
    <div className={floating ? 'companion-note' : 'companion-hello'} data-section={speech?.section}
      role="status" aria-atomic="true">
      <AnimatePresence>
        {text && (
          <motion.div className="companion-card"
            initial={reduced ? false : { opacity: 0, scale: .96, x: floating ? 0 : -12, y: 5 }}
            animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, scale: .98, y: 4 }}
            transition={{ duration: reduced ? 0 : .28, ease: [.2,.8,.2,1] }}>
            {floating
              ? <img src="/avatar.svg" alt="" width="38" height="38" />
              : <i className="companion-status" aria-hidden="true" />}
            <motion.span key={text} initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }}>
              {text}
            </motion.span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function Companion({ ready }: { ready: boolean }) {
  const robot = useRef<HTMLButtonElement>(null)
  const [speech, setSpeech] = useState<Speech | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const skipStartup = useRef(false)
  const lastNote = useRef(-Infinity)
  const dismiss = useCallback(() => {
    clearTimeout(timer.current)
    timer.current = undefined
    setSpeech(null)
  }, [])

  const welcome = useCallback((automatic = false) => {
    clearTimeout(timer.current)
    skipStartup.current = true
    setSpeech({text: greeting, section: 'home', automatic})
    timer.current = window.setTimeout(() => {
      setSpeech({text: introduction, section: 'home'})
      timer.current = window.setTimeout(dismiss, 3000)
    }, 3000)
  }, [dismiss])

  useEffect(() => {
    const button = robot.current!
    const observer = new IntersectionObserver(([entry]) => {
      button.classList.toggle('resting', !entry.isIntersecting)
    })
    observer.observe(button)

    function interrupt() {
      if (timer.current !== undefined) dismiss()
    }
    function outside(event: PointerEvent) {
      if (event.target instanceof Element && event.target.closest('.companion-robot,.companion-card')) return
      interrupt()
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') dismiss()
    }

    // Only follow explicit section links. Scrolling alone never queues a message.
    function navigate(event: MouseEvent) {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
      const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href^="#"]')
      if (!link) return
      const id = link.hash.slice(1)
      const section = document.getElementById(id)
      if (!section || !messages[id]) return
      skipStartup.current = true
      dismiss()
      const started = performance.now()
      if (started - lastNote.current < cooldown) return

      const afterArrival = () => {
        if (Math.abs(section.getBoundingClientRect().top) <= 2) {
          lastNote.current = performance.now()
          setSpeech({text: messages[id], section: id})
          timer.current = window.setTimeout(dismiss, 3600)
        } else if (performance.now() - started < 2400) {
          timer.current = window.setTimeout(afterArrival, 100)
        }
      }
      timer.current = window.setTimeout(afterArrival, 120)
    }

    const events = new AbortController()
    const options = { signal: events.signal, passive: true }
    document.addEventListener('pointerdown', outside, options)
    document.addEventListener('keydown', escape, options)
    document.addEventListener('click', navigate, options)
    document.addEventListener('wheel', interrupt, options)
    document.addEventListener('touchmove', interrupt, options)
    return () => {
      clearTimeout(timer.current)
      timer.current = undefined
      observer.disconnect()
      events.abort()
    }
  }, [dismiss])

  useEffect(() => {
    if (!ready || skipStartup.current) return
    try { if (sessionStorage.getItem(sessionKey)) return } catch { /* Use the in-memory guard. */ }
    // Dismissal events must only cancel messages already in progress.
    let startup: number | undefined
    function schedule() {
      clearTimeout(startup)
      if (document.hidden || skipStartup.current) return
      startup = window.setTimeout(() => {
        if (skipStartup.current || (location.hash && location.hash !== '#home')) return
        const bounds = robot.current?.getBoundingClientRect()
        if (bounds && bounds.top + bounds.height / 2 > 0) welcome(true)
      }, 1000)
    }
    schedule()
    document.addEventListener('visibilitychange', schedule)
    return () => {
      clearTimeout(startup)
      document.removeEventListener('visibilitychange', schedule)
    }
  }, [ready, welcome])

  useEffect(() => {
    if (!speech?.automatic) return
    // Allow the committed card to paint before counting this session.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        if (document.hidden) return
        try { sessionStorage.setItem(sessionKey, '1') } catch { /* In-memory guard still applies. */ }
      })
    })
    return () => cancelAnimationFrame(frame)
  }, [speech])

  return <>
    <button ref={robot} className="portrait companion-robot" aria-label="Greet Rohit’s AI companion"
      onClick={() => welcome()} data-greeting={speech?.text === greeting} data-speaking={speech?.section === 'home'}
      dangerouslySetInnerHTML={portrait} />
    <MessageCard speech={speech?.section === 'home' ? speech : undefined} />
    {createPortal(<MessageCard floating speech={speech && speech.section !== 'home' ? speech : undefined}/>, document.body)}
  </>
}
