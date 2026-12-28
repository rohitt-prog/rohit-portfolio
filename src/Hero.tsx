import { Companion } from './companion/Companion'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { BrainCircuit, CodeXml, Eye, Workflow, Files } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const modes = [
  { word: 'Engineer', label: 'AI/ML', Icon: BrainCircuit },
  { word: 'Developer', label: 'Software', Icon: CodeXml },
]
const projects = [
  { name: 'IrisAI', Icon: Eye },
  { name: 'WorkflowOS', Icon: Workflow },
  { name: 'CloudShare', Icon: Files },
]

export function Hero() {
  const hero = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const [mode, setMode] = useState(0)
  const [manual, setManual] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    document.fonts.load('800 100px BG').finally(() => setReady(true))
  }, [])

  useEffect(() => {
    if (!ready || manual || reduced) return
    const change = () => { if (!document.hidden) setMode(m => 1-m) }
    let loop: number
    const first = window.setTimeout(() => {
      change()
      loop = window.setInterval(change, 2800)
    }, 1500)
    return () => { clearTimeout(first); clearInterval(loop) }
  }, [ready, manual, reduced])

  useLayoutEffect(() => {
    if (reduced) return
    const ctx = gsap.context(() => {
      // Keep the copy visible at the end of the hero-only preview.
      gsap.timeline({ scrollTrigger: { trigger: hero.current, start:'top top', end:'bottom bottom', scrub:true } })
        .to('.headline', { y:'-5vh', scale:.975, opacity:.66, ease:'none' }, 0)
        .to('.overlay', { y:-30, ease:'none' }, 0)
    }, hero)
    return () => ctx.revert()
  }, [reduced])

  return <section id="home" ref={hero} aria-label="Introduction">
    <div className="stage sticky top-0 overflow-hidden">
      <div className="headline" aria-hidden="true">
        {ready && modes.map(({word}, index) =>
          <div key={word} className="word">
            {[...word].map((letter,i) => <span key={i}>
              <motion.i initial={{y:index===0?'105%':'-105%'}} animate={{y:index===mode?'0%':'-105%'}}
                transition={{duration:reduced?0:.7,delay:reduced?0:index===mode ? .05+i*.04 : i*.035,ease:[.7,0,.2,1]}}>
                {letter}
              </motion.i>
            </span>)}
          </div>)}
      </div>
      <Companion ready={ready} />
      <div className="overlay absolute inset-0 pointer-events-none">
        <div className="intro reveal">
          <h1>AI/ML Engineer <br/><span>&amp; Software Developer</span></h1>
          <p className="location inline-flex items-center gap-2"><i/>Rohit Kumar · Bengaluru, India</p>
        </div>
        <div className="education reveal">
          <div><b>B.E.</b><small>Computer Science<br/>&amp; Engineering</small></div>
          <div><b>AI/ML</b><small>Specialization</small></div>
        </div>
        {projects.map(({name,Icon},i) =>
          <div className={'badge reveal badge-'+i} key={name}>
            <span><Icon size={14}/></span>{name}
          </div>)}
      </div>
      <div className="switch flex" role="group" aria-label="Choose role and stop automatic switching">
        {modes.map(({label,Icon},i) =>
          <button key={label} aria-pressed={mode===i} onClick={() => { setManual(true); setMode(i) }}>
            {mode===i && <motion.span layoutId="role" className="pill" transition={{duration:reduced?0:.45,ease:[.3,.7,.2,1]}}/>}
            <Icon size={16}/>{label}
          </button>)}
      </div>
      {!manual && <span className="hint">tap to switch</span>}
      <div className="scroll desktop flex items-center" aria-hidden="true"><span/>Scroll</div>
    </div>
  </section>
}
