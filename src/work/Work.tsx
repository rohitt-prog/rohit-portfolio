import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowUpRight, Bookmark, Check } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Iris, Flow, Folder } from './Covers'
import './work.css'

gsap.registerPlugin(ScrollTrigger)

const projects = [
  {
    name: 'IrisAI', category: 'Eye health', Cover: Iris,
    stack: ['PyTorch', 'React', 'MongoDB', 'Gemini'],
    description: 'Screens eye images with deep learning and explains the results in a downloadable report.',
  },
  {
    name: 'WorkflowOS', category: 'Automation', Cover: Flow,
    stack: ['Next.js', 'FastAPI', 'Python', 'MongoDB'],
    description: 'Maps repeated tasks across apps into visual workflows that you can review and approve before they run.',
  },
  {
    name: 'CloudShare', category: 'Local demo', Cover: Folder,
    stack: ['React', 'Supabase', 'FastAPI', 'Gemini'],
    description: 'Share private files with expiring links, summarize documents and ask questions about their contents.',
  },
]

const number = (index: number) => String(index + 1).padStart(2, '0')
const desktop = '(min-width: 901px) and (min-height: 650px) and (prefers-reduced-motion: no-preference)'

function ProjectCard({ index, hidden }: { index: number, hidden: boolean }) {
  const { name, category, stack, description, Cover } = projects[index]
  return (
    <article className="project-card" inert={hidden} style={{"--stack-top": (112 + index * 12) + "px"} as React.CSSProperties}>
      <div className="project-tab"><span>{number(index)}</span>{category}</div>
      <div className="project-cover" aria-hidden="true"><Cover /></div>
      <div className="project-info">
        <ul aria-label="Technology stack">{stack.map(item => <li key={item}>{item}</li>)}</ul>
        <h3>{name}</h3>
        <p>{description}</p>
        <a href={'https://github.com/rohitt-prog/' + name} aria-label={name + ' source code on GitHub'}>
          GitHub <ArrowUpRight size={16} />
        </a>
      </div>
    </article>
  )
}

export function Work() {
  const section = useRef<HTMLElement>(null)
  const [selected, setSelected] = useState<number | null>(null)
  const last = projects.length - 1

  useLayoutEffect(() => {
    const root = section.current!
    const media = gsap.matchMedia()
    media.add(desktop, () => {
      const cards = root.querySelectorAll<HTMLElement>('.project-card')
      const buttons = root.querySelectorAll<HTMLButtonElement>('.work-picker button')
      let active = -1
      function draw(progress: number) {
        const position = progress * last
        const nearest = Math.round(position)
        if (nearest !== active) {
          active = nearest
          setSelected(active)
        }
        cards.forEach((card, i) => {
          const d = i - position
          const distance = Math.abs(d)
          card.style.transform = `translateY(${d*100}%) rotate(${d*2}deg) scale(${1-Math.min(distance,1.5)*.22})`
          card.style.opacity = String(Math.max(0, 1-distance*.7))
          const button = buttons[i]
          button.style.transform = `translate(${distance*distance*7+distance*26}px,${d*62}px) scale(${1-distance*.03})`
          button.style.opacity = String(Math.max(.91, 1-distance*.045))
        })
      }
      const trigger = ScrollTrigger.create({
        trigger: root, start: 'top top', end: 'bottom bottom',
        onUpdate: self => draw(self.progress),
      })
      draw(trigger.progress)
      return () => {
        cards.forEach(card => { card.style.transform = ''; card.style.opacity = '' })
        buttons.forEach(button => button.removeAttribute('style'))
        setSelected(null)
      }
    })
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from(root.querySelector('.work-title'), {
        opacity: 0, y: 20, filter: 'blur(6px)', duration: .75, ease: 'power3.out',
        scrollTrigger: { trigger: root, start: 'top 75%' },
      })
    })
    return () => media.revert()
  }, [last])

  function choose(index: number) {
    const root = section.current!
    const range = root.offsetHeight - window.innerHeight
    window.scrollTo({ top: window.scrollY + root.getBoundingClientRect().top + range * index / last, behavior: 'smooth' })
  }

  return (
    <section id="work" ref={section} aria-labelledby="work-heading">
      <div className="work-stage">
        <div className="work-title">
          <h2 id="work-heading">Selected work</h2>
          <p>Three projects in AI and automation.</p>
          <small>Scroll · or select a project</small>
        </div>
        <div className="work-picker" role="group" aria-label="Select project">
          {projects.map(({ name }, i) => {
            const current = i === selected
            const Icon = current ? ArrowLeft : i < (selected ?? 0) ? Check : Bookmark
            return <button key={name} aria-pressed={current} onClick={() => choose(i)}>
              <Icon size={19} />{name}{current && <span>{number(i)}</span>}
            </button>
          })}
        </div>
        <div className="work-deck">
          {projects.map(({ name }, i) => (
            <ProjectCard key={name} index={i} hidden={selected !== null && selected !== i} />
          ))}
        </div>
        <div className="work-count">{number(selected ?? 0)} / {number(last)}</div>
      </div>
    </section>
  )
}
