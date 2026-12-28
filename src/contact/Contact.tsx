import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowUp, ArrowUpRight, Check, Copy, Download } from 'lucide-react'
import { motion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { destinations, email, profiles, resumeFile, resumeUrl } from '../links'
import './contact.css'

gsap.registerPlugin(ScrollTrigger)

function EmailActions() {
  const [status, setStatus] = useState<'ready' | 'copied' | 'manual'>('ready')
  const address = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (status === 'ready') return
    const timer = window.setTimeout(() => setStatus('ready'), 3000)
    return () => window.clearTimeout(timer)
  }, [status])

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email)
      setStatus('copied')
    } catch {
      if (address.current) window.getSelection()?.selectAllChildren(address.current)
      setStatus('manual')
    }
  }

  return (
    <div className="email-actions">
      <div className="flex items-center justify-center gap-2.5">
        <a href={'mailto:' + email}>Email Rohit <ArrowUpRight size={16}/></a>
        <motion.button onClick={copyEmail} whileTap={{scale: .97}}>
          {status === 'copied' ? <Check size={15}/> : <Copy size={15}/>}
          {status === 'copied' ? 'Copied' : 'Copy email'}
        </motion.button>
      </div>
      <span ref={address}>{email}</span>
      <div role="status">{status === 'manual' ? 'Select and copy the address above.' :
        status === 'copied' ? 'Email address copied' : ''}</div>
    </div>
  )
}

function SocialLinks({ showResume = false }: { showResume?: boolean }) {
  return (
    <div className="profile-links">
      {profiles.map(({name, url}) => (
        <a href={url} key={name} target="_blank" rel="noopener noreferrer">
          {name}<ArrowUpRight size={14} aria-hidden="true"/>
        </a>
      ))}
      {showResume && (
        <a href={resumeUrl} download={resumeFile} aria-label="Download Resume (PDF)">
          Download Resume<Download size={14} aria-hidden="true"/>
        </a>
      )}
    </div>
  )
}

export function Contact() {
  const section = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.timeline({
        scrollTrigger: { trigger: section.current, start: 'top 85%', end: 'top 5%', scrub: true },
        defaults: { ease: 'power2.out' },
      })
        .from('.contact-avatar', {scale: .7, opacity: 0, duration: .35})
        .from('.contact-line > span', {opacity: 0, filter: 'blur(8px)', y: 12, stagger: .045}, .08)
        .from('.email-actions', {opacity: 0, y: 12}, .48)
        .from('.contact-stage .profile-links', {opacity: 0, y: 8}, .64)
    }, section)
    return () => media.revert()
  }, [])

  return (
    <section id="contact" ref={section} aria-labelledby="contact-title">
      <div className="contact-stage">
        <div className="contact-avatar">
          <img src="/avatar.svg" width="76" height="76" alt=""/>
        </div>
        <h2 className="contact-heading" id="contact-title">
          {['Have a project in mind?', 'Let’s build it together.'].map(line => (
            <span key={line} className="contact-line">
              {line.split(' ').map(word => <span key={word}>{word} </span>)}
            </span>
          ))}
        </h2>
        <EmailActions />
        <SocialLinks showResume />
      </div>
    </section>
  )
}

const localTime = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit',
})

function BengaluruTime() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 15000)
    return () => window.clearInterval(timer)
  }, [])
  return <p>Bengaluru, India · <time dateTime={now.toISOString()}>{localTime.format(now)}</time> local time</p>
}

function Signature() {
  const signature = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const letters = signature.current!.querySelectorAll('span')
      const wave = gsap.timeline({scrollTrigger: {
        trigger: signature.current, start: 'top bottom', end: 'bottom bottom-=40', scrub: true,
      }})
      letters.forEach((letter, i) => {
        const peak = [1.16, .93, 1.38, 1.04, 1.22][i % 5]
        wave.fromTo(letter, {scaleY: .18}, {scaleY: peak, ease: 'power2.out'}, 0)
          .to(letter, {scaleY: 1, ease: 'sine.inOut'}, .5)
      })
    })
    return () => media.revert()
  }, [])
  return (
    <div ref={signature} className="signature" aria-hidden="true">
      {[...'ROHIT KUMAR'].map((letter, i) =>
        letter === ' ' ? <i key={i}/> : <span key={i}>{letter}</span>)}
    </div>
  )
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-columns">
        <div className="footer-identity">
          <strong>Rohit Kumar</strong>
          <p>AI/ML Engineer &amp; Software Developer</p>
          <BengaluruTime />
        </div>
        <nav aria-label="Footer">
          <h3>Explore</h3>
          {destinations.map(({name, id}) => <a key={id} href={'#'+id}>{name}</a>)}
        </nav>
        <div>
          <h3>Elsewhere</h3>
          <SocialLinks />
        </div>
        <div className="footer-contact">
          <h3>Contact</h3>
          <a href={'mailto:' + email}>{email}</a>
          <a className="to-top" href="#home">Back to top <ArrowUp size={15}/></a>
        </div>
      </div>
      <Signature />
      <div className="footer-base">© {new Date().getFullYear()} Rohit Kumar</div>
    </footer>
  )
}
