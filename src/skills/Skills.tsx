import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { motion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { categories, type Skill } from './catalog'
import './skills.css'

gsap.registerPlugin(ScrollTrigger)

const wide = '(min-width: 901px) and (min-height: 650px)'

function Mark({ skill }: { skill: Skill }) {
  const Icon = skill.icon
  return typeof Icon === 'string'
    ? <img src={`/skills/${Icon}`} alt="" width="64" height="64" />
    : <Icon strokeWidth={1.6} aria-hidden="true" />
}

function Dial() {
  return (
    <svg className="tool-dial" viewBox="-110 -110 220 220" aria-hidden="true">
      <defs>
        <linearGradient id="tool-ray" gradientUnits="userSpaceOnUse" x2="0" y1="-74" y2="-43">
          <stop stopColor="currentColor" stopOpacity=".42"/>
          <stop offset="1" stopColor="currentColor" stopOpacity="0"/>
        </linearGradient>
      </defs>
      {Array.from({length: 96}, (_, i) =>
        <path key={i} transform={`rotate(${i * 3.75})`} d="M0 -78v-2.5"
          stroke="currentColor" opacity=".25" strokeWidth=".4" />
      )}
      {Array.from({length: 16}, (_, i) => {
        const y = i % 2 ? -97 : -93
        return (
          <g key={i} transform={`rotate(${i*22.5})`}>
            <path d="M0 -74V-43" stroke="url(#tool-ray)" strokeWidth=".55"/>
            <path d={`M0 -85V${y}`} stroke="currentColor" strokeWidth=".9"/>
            <circle cy={y} r="3.1" fill="currentColor"/>
            <circle transform="rotate(11.25)" cy="-99" r="1.1" fill="currentColor" opacity=".24"/>
          </g>
        )
      })}
    </svg>
  )
}

export function Skills() {
  const section = useRef<HTMLElement>(null)
  const trigger = useRef<ScrollTrigger | null>(null)
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [paired, setPaired] = useState(() => matchMedia(wide).matches)
  const [first, setFirst] = useState(0)
  const [preview, setPreview] = useState<Skill | null>(null)
  const [selected, setSelected] = useState<Skill | null>(null)
  const step = paired ? 2 : 1
  const start = first - first % step
  const groups = categories.slice(start, start + step)
  const active = preview ?? selected
  const page = Math.floor(first / step)
  const pages = categories.length / step

  useLayoutEffect(() => {
    const media = matchMedia(wide)
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    function resize() {
      setReduced(preference.matches)
      setPaired(media.matches)
      if (media.matches) setFirst(i => i - i % 2)
    }
    media.addEventListener('change', resize)
    preference.addEventListener('change', resize)
    return () => {
      media.removeEventListener('change', resize)
      preference.removeEventListener('change', resize)
    }
  }, [])

  useLayoutEffect(() => {
    setPreview(null)
    setSelected(null)
  }, [first, paired])

  useLayoutEffect(() => {
    if (reduced) return
    const root = section.current!
    const context = gsap.context(() => {
      gsap.timeline({scrollTrigger: {trigger: root, start: 'top 85%', end: 'top 5%', scrub: true}})
        .from('.tool-intro', {y: 22, opacity: 0, filter: 'blur(6px)'})
        .from('.tool-layout', {y: 18, opacity: 0}, .12)
      if (!paired) return
      gsap.from('.tool-dial circle', {
        scale: 0, transformOrigin: 'center', stagger: .025,
        scrollTrigger: { trigger: root, start: 'top 65%', end: 'top top', scrub: true },
      })
      const turn = gsap.to('.tool-dial', {
        rotation: 30, ease: 'none',
        scrollTrigger: {
          trigger: root, start: 'top top', end: 'bottom bottom', scrub: true,
          onUpdate: self => setFirst(Math.round(self.progress * (pages-1)) * 2),
        },
      })
      trigger.current = turn.scrollTrigger!
      setFirst(Math.round(trigger.current.progress * (pages-1)) * 2)
    }, root)
    return () => { context.revert(); trigger.current = null }
  }, [paired, reduced, pages])

  function change(next: number) {
    const scroll = trigger.current
    if (!scroll) return setFirst(next * step)
    window.scrollTo({
      top: scroll.start + (scroll.end - scroll.start) * next / (pages - 1),
      behavior: 'smooth',
    })
  }

  return (
    <section id="skills" ref={section} aria-labelledby="tools-title"
      onKeyDown={e => { if (e.key === 'Escape') { setSelected(null); setPreview(null) } }}>
      <div className="tool-stage">
        <h2 className="tool-intro" id="tools-title"><span>My toolkit — </span>from data to applications.</h2>
        <div className="tool-layout" data-preview={!!active}>
          <Dial />
          <div className="tool-center" aria-live="polite" aria-atomic="true">
            <motion.div key={active?.name ?? first}
              initial={reduced ? false : { opacity: 0, filter: 'blur(6px)' }}
              animate={{opacity: 1, filter: 'blur(0px)'}} transition={{duration: reduced ? 0 : .25}}>
              {active ? <>
                <Mark skill={active}/>
                <strong>{active.name}</strong>
                <p>{active.use}</p>
              </> : <>
                <strong>{paired ? <>Skills &amp;<br/>technologies</> : groups[0].title}</strong>
                <p>Select a skill to explore</p>
              </>}
            </motion.div>
          </div>
          {groups.map(({title, skills}, side) => (
            <div className={`tool-group side-${side}`} key={title} role="group" aria-label={title}>
              <h3>{title}</h3>
              <div className="tool-orbit" data-count={skills.length}>
                {skills.map((skill,i) => (
                  <motion.button key={skill.name} aria-pressed={selected === skill}
                    data-current={active === skill}
                    initial={reduced ? false : {opacity: 0, y: 16}}
                    animate={{opacity: 1, y: 0}} transition={{delay: reduced ? 0 : i*.05, duration: reduced ? 0 : .32}}
                    onPointerEnter={e => { if (e.pointerType === 'mouse') setPreview(skill) }}
                    onPointerLeave={() => setPreview(null)}
                    onFocus={e => { if (e.target.matches(':focus-visible')) setPreview(skill) }}
                    onBlur={() => setPreview(null)}
                    onClick={() => { setSelected(selected === skill ? null : skill); setPreview(null) }}>
                    <Mark skill={skill}/><span>{skill.name}</span>
                  </motion.button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="tool-controls" role="group" aria-label="Toolkit pages">
          <button aria-label="Previous skills" disabled={!page} onClick={() => change(page-1)}><ArrowLeft size={18}/></button>
          <span aria-live="polite">0{page+1} / 0{pages}</span>
          <button aria-label="Next skills" disabled={page===pages-1} onClick={() => change(page+1)}><ArrowRight size={18}/></button>
        </div>
      </div>
    </section>
  )
}
