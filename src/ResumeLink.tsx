import { FileText } from 'lucide-react'
import { resumeUrl } from './links'

export function ResumeLink({ className, label = 'Resume' }: { className: string; label?: string }) {
  return (
    <a className={className} href={resumeUrl} target="_blank" rel="noopener noreferrer"
      aria-label={label + ' (PDF, opens in a new tab)'}>
      {label}<FileText size={15} aria-hidden="true"/>
    </a>
  )
}
