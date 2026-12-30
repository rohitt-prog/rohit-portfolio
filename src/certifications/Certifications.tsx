import { ArrowUpRight } from 'lucide-react'
import { type Credential, displayDate } from './credentials'
import './certifications.css'

export function CertificateEntry({ cert, onOpen }: { cert: Credential; onOpen: () => void }) {
  return (
    <>
      <dt>{cert.title}</dt>
      <dd>
        <span>{cert.issuer}</span>
        <div className="cert-meta">
          <time dateTime={cert.date}>{displayDate(cert.date)}</time>
          <button aria-haspopup="dialog" onClick={onOpen}>
            View Certificate<span className="sr-only"> for {cert.title}</span>
            <ArrowUpRight size={13} aria-hidden="true"/>
          </button>
        </div>
      </dd>
    </>
  )
}
