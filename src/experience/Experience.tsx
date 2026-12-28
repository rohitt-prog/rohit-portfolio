import { useLayoutEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ChevronRight, GraduationCap, Layers, Trophy } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './experience.css'

gsap.registerPlugin(ScrollTrigger)

const chapters = [
  {
    title: 'Education', Icon: GraduationCap, color: '#3862ee',
    caption: 'CMR Institute of Technology', detail: 'Bengaluru · 2024–2028',
    facts: [
      ['Degree', 'B.E. Computer Science and Engineering'],
      ['Specialization', 'Artificial Intelligence & Machine Learning'],
      ['Campus', 'CMR Institute of Technology, Bengaluru'],
      ['Academic years', '2024–2028'],
    ],
  },
  {
    title: 'Projects', Icon: Layers, color: '#118975',
    caption: 'Technical projects', detail: 'AI & software development',
    facts: [
      ['IrisAI', 'Deep learning for eye image analysis and screening reports.'],
      ['WorkflowOS', 'Visual workflows for repeated tasks, with approval before execution.'],
      ['CloudShare', 'Private file sharing and AI-assisted document Q&A in a local demo.'],
    ],
  },
  {
    title: 'Activities', Icon: Trophy, color: '#d68412',
    caption: 'Technomeet', detail: '2nd position',
    facts: [
      ['Hackathons', 'Smart India Hackathon 2026'],
      ['On campus', 'AI & ML college hackathons'],
      ['Technical activities', 'CodeRush'],
      ['Internal selection', 'MSME 2026'],
    ],
  },
]

function Diagram({ index }: { index: number }) {
  const { facts, caption, detail, Icon } = chapters[index]
  const reduced = useReducedMotion()
  const [highlight, setHighlight] = useState(-1)
  return (
    <div className="journey-diagram">
      <dl className="journey-facts">
        {facts.map(([label, value], i) => (
          <motion.div key={label} initial={reduced ? false : {opacity: 0, x: -12}}
            animate={{opacity: 1, x: 0}} transition={{duration: .38, delay: i * .055}}
            onMouseEnter={() => setHighlight(i)} onMouseLeave={() => setHighlight(-1)}>
            <dt>{label}</dt><dd>{value}</dd>
          </motion.div>
        ))}
      </dl>
      <svg className="journey-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {facts.map(([label], i) => {
          const y = (i + .5) * 100 / facts.length
          return <motion.path key={label} d={`M0 ${y} C50 ${y} 46 50 100 50`}
            className={highlight === i ? 'lit' : ''}
            initial={reduced ? false : {pathLength: 0}} animate={{pathLength: 1}}
            transition={{duration: .65, delay: i * .055}} />
        })}
      </svg>
      <div className="journey-portrait" aria-hidden="true">
        <motion.img src="/avatar.svg" alt="" animate={reduced ? {} : { scale: [1,1.1,1] }}
          transition={{duration: .6}} />
      </div>
      <motion.div className="journey-result" initial={reduced ? false : {opacity: 0, y: 32, scale: .92}}
        animate={{opacity: 1, y: 0, scale: 1}} transition={{duration: .65, ease: [.2,.8,.2,1]}}>
        <small>0{index+1} / 0{chapters.length}</small>
        <Icon className="journey-symbol" strokeWidth={1.35} aria-hidden="true" />
        <h3>{caption}</h3>
        <p>{detail}</p>
      </motion.div>
    </div>
  )
}

export function Experience() {
  const root = useRef<HTMLElement>(null)
  const scroll = useRef<ScrollTrigger | null>(null)
  const [index, setIndex] = useState(0)
  const reduced = useReducedMotion()

  useLayoutEffect(() => {
    if (reduced) return
    const section = root.current!
    const media = gsap.matchMedia()
    media.add('(min-width: 901px) and (min-height: 650px)', () => {
      const trigger = ScrollTrigger.create({
        trigger: section, start: 'top top', end: 'bottom bottom',
        onUpdate: self => setIndex(Math.round(self.progress * (chapters.length - 1))),
      })
      scroll.current = trigger
      setIndex(Math.round(trigger.progress * (chapters.length - 1)))
      return () => { scroll.current = null }
    })
    media.add('all', () => {
      gsap.from(section.querySelector('.journey-heading'), {
        opacity: 0, y: 24, filter: 'blur(5px)', ease: 'power3.out',
        scrollTrigger: {trigger: section, start: 'top 85%', end: 'top 25%', scrub: true},
      })
    })
    return () => media.revert()
  }, [reduced])

  function choose(next: number) {
    const trigger = scroll.current
    if (!trigger) return setIndex(next)
    const position = next / (chapters.length - 1)
    window.scrollTo({top: trigger.start + position * (trigger.end - trigger.start), behavior: 'smooth'})
  }

  return (
    <section id="experience" aria-labelledby="journey-title" ref={root}>
      <div className="journey-stage" style={{'--accent': chapters[index].color} as React.CSSProperties}>
        <h2 className="journey-heading" id="journey-title">
          <span>Experience &amp; journey</span>Inside and beyond the classroom.
        </h2>
        <div className="journey-controls" role="group" aria-label="Journey chapters">
          {chapters.map(({title, Icon}, i) => (
            <button key={title} aria-label={title} title={title} aria-pressed={i === index} onClick={() => choose(i)}>
              <Icon size={19} aria-hidden="true" />
            </button>
          ))}
          <button aria-label="Next chapter" onClick={() => choose((index+1)%chapters.length)}>
            <ChevronRight size={20} />
          </button>
        </div>
        <div aria-live="polite" aria-atomic="true">
          <Diagram key={index} index={index} />
        </div>
      </div>
    </section>
  )
}
