import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { ArrowLeft, Bookmark, Check, Maximize2 } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { CertificateViewer } from './CertificateViewer'
import { credentials, displayDate } from './credentials'
import '../work/work.css'
import './certifications.css'

gsap.registerPlugin(ScrollTrigger)

const last = credentials.length - 1
const number = (i: number) => String(i + 1).padStart(2, '0')
const desktop = '(min-width: 901px) and (min-height: 650px) and (prefers-reduced-motion: no-preference)'

function CertificateCard({ index, hidden, onOpen }: {
  index: number
  hidden: boolean
  onOpen: () => void
}) {
  const cert = credentials[index]
  return (
    <article className="project-card cert-card" inert={hidden}
      style={{ '--stack-top': (112 + index * 12) + 'px' } as CSSProperties}>
      <div className="project-tab"><span>{number(index)}</span>{cert.category}</div>
      <button className="cert-open" onClick={onOpen} aria-haspopup="dialog">
        <span className="cert-papers">
          <img src={`/certificates/${cert.file}-840.jpg`} alt="" loading="lazy"/>
        </span>
        <span className="cert-info">
          <span className="cert-details">
            <time dateTime={cert.date}>{displayDate(cert.date, 'long')}</time>
            <span className="cert-course">{cert.title}</span>
            <strong>{cert.issuer}</strong>
          </span>
          <span className="cert-action">View certificate <Maximize2 size={14}/></span>
        </span>
      </button>
    </article>
  )
}

export function Certifications() {
  const root = useRef<HTMLElement>(null)
  const trigger = useRef<ScrollTrigger | null>(null)
  const [selected, setSelected] = useState<number | null>(null)
  const [viewer, setViewer] = useState<number | null>(null)

  useLayoutEffect(() => {
    const section = root.current!
    const media = gsap.matchMedia()
    media.add(desktop, () => {
      const cards = section.querySelectorAll<HTMLElement>('.cert-card')
      const pills = section.querySelectorAll<HTMLElement>('.work-picker button')
      let active = -1

      // Keep Work's card trajectory. Limit the selector arc so all six stay in view.
      function draw({progress}: ScrollTrigger) {
        const position = progress * last
        const nearest = Math.round(position)
        if (active !== nearest) {
          active = nearest
          setSelected(nearest)
        }
        const height = window.innerHeight
        const firstY = gsap.utils.clamp(height * .18 + 142, height * .94 - 26 - last * 62,
          height * .59 - position * 62)

        cards.forEach((card, i) => {
          const d = i - position
          const distance = Math.abs(d)
          card.style.transform = `translateY(${d*100}%) rotate(${d*2}deg) scale(${1-Math.min(distance,1.5)*.22})`
          card.style.opacity = String(Math.max(0, 1-distance*.7))
          const offset = Math.min(distance * distance * 7 + distance * 26, window.innerWidth * .095, 144)
          pills[i].style.transform = `translate(${offset}px,${firstY + i*62}px) scale(${1-distance*.03})`
          pills[i].style.opacity = String(Math.max(.91, 1-distance*.045))
        })
      }

      trigger.current = ScrollTrigger.create({
        trigger: section, start: 'top top', end: 'bottom bottom',
        onUpdate: draw, onRefresh: draw,
      })
      draw(trigger.current)
      return () => {
        trigger.current = null
        cards.forEach(card => { card.style.transform = ''; card.style.opacity = '' })
        pills.forEach(pill => pill.removeAttribute('style'))
        setSelected(null)
      }
    })
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from(section.querySelector('.work-title'), {
        opacity: 0, y: 20, filter: 'blur(6px)', duration: .75, ease: 'power3.out',
        scrollTrigger: { trigger: section, start: 'top 75%' },
      })
    })
    return () => media.revert()
  }, [])

  function choose(index: number) {
    const scroll = trigger.current
    if (!scroll) return
    window.scrollTo({top: scroll.start + (scroll.end - scroll.start) * index / last, behavior: 'smooth'})
  }

  return (
    <section id="certifications" ref={root} aria-labelledby="cert-heading">
      <div className="work-stage">
        <div className="work-title">
          <h2 id="cert-heading">Certifications</h2>
          <p>Six credentials in programming, AI and data science.</p>
          <small>Scroll · or select a certificate</small>
        </div>
        <div className="work-picker" role="group" aria-label="Select certificate">
          {credentials.map(({file, title, label}, i) => {
            const current = i === selected
            const Icon = current ? ArrowLeft : i < (selected ?? 0) ? Check : Bookmark
            return (
              <button key={file} title={title} aria-pressed={current} onClick={() => choose(i)}>
                <Icon size={19}/>{label}{current && <span>{number(i)}</span>}
              </button>
            )
          })}
        </div>
        <div className="work-deck">
          {credentials.map(({file}, i) => (
            <CertificateCard key={file} index={i} hidden={selected !== null && selected !== i}
              onOpen={() => setViewer(i)} />
          ))}
        </div>
        <div className="work-count">{number(selected ?? 0)} / {number(last)}</div>
      </div>
      {viewer !== null && <CertificateViewer index={viewer} onChange={setViewer} onClose={() => setViewer(null)}/>}
    </section>
  )
}
