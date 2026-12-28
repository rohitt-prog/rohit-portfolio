import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react'
import { credentials, displayDate } from './credentials'

type Props = {
  index: number
  onChange: (index: number) => void
  onClose: () => void
}

export function CertificateViewer({ index, onChange, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [zoomed, setZoomed] = useState(false)
  const cert = credentials[index]
  const ZoomIcon = zoomed ? ZoomOut : ZoomIn
  useLayoutEffect(() => { dialog.current?.showModal() }, [])

  function close() {
    dialog.current?.close()
    onClose()
  }

  function move(direction: number) {
    setZoomed(false)
    onChange((index + direction + credentials.length) % credentials.length)
  }

  return (
    <dialog ref={dialog} className="cert-viewer" aria-labelledby="cert-name" onCancel={e => { e.preventDefault(); close() }}
      onClick={e => { if (e.target === e.currentTarget) close() }}
      onKeyDown={e => {
        if (zoomed || e.altKey || e.metaKey || e.ctrlKey) return
        if (e.key === 'ArrowLeft') move(-1)
        if (e.key === 'ArrowRight') move(1)
      }}>
      <div className="cert-window">
        <div className="cert-toolbar">
          <div aria-live="polite">
            <p>{cert.issuer} · <time dateTime={cert.date}>{displayDate(cert.date, 'long')}</time></p>
            <h3 id="cert-name">{cert.title}</h3>
          </div>
          <button aria-label="Close certificate" onClick={close}><X size={20}/></button>
        </div>
        <div key={cert.file} className="cert-canvas" data-zoom={zoomed} tabIndex={zoomed ? 0 : -1}
          role="region" aria-label="Certificate artwork">
          <img src={`/certificates/${cert.file}-2160.jpg`} alt={`${cert.title} certificate awarded to Rohit Kumar`}/>
        </div>
        <div className="cert-actions">
          <div className="cert-controls">
            <button aria-label="Previous certificate" onClick={() => move(-1)}><ChevronLeft size={18}/></button>
            <span>{index + 1} / {credentials.length}</span>
            <button aria-label="Next certificate" onClick={() => move(1)}><ChevronRight size={18}/></button>
            <button aria-label={zoomed ? 'Fit certificate' : 'Zoom in'} onClick={() => setZoomed(!zoomed)}>
              <ZoomIcon size={18}/>
            </button>
          </div>
          {cert.issuer === 'HackerRank' && <>
            <small>Credential ID {cert.id}</small>
            <a href={'https://www.hackerrank.com/certificates/' + cert.id.toLowerCase()}
              target="_blank" rel="noopener noreferrer">Verify credential <ArrowUpRight size={15}/></a>
          </>}
          {cert.issuer === 'Infosys Springboard' && <small>Scan the QR code on the certificate to verify.</small>}
          <a className="cert-pdf" href={`/certificates/${cert.file}.pdf`} target="_blank" rel="noopener noreferrer">
            Open PDF <ArrowUpRight size={15}/>
          </a>
        </div>
      </div>
    </dialog>
  )
}
