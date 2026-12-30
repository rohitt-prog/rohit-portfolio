export type Credential = {
  file: string
  title: string
  label: string
  date: string
  category: 'Programming' | 'Data Science' | 'AI/ML'
} & (
  | { issuer: 'HackerRank'; id: string }
  | { issuer: 'Infosys Springboard' | 'AWS Training & Certification' }
)

const allCredentials: Credential[] = [
  {
    file: 'java', label: 'Java (Basic)', title: 'Java (Basic)', issuer: 'HackerRank',
    category: 'Programming', date: '2026-11-10', id: '24EF7722E661',
  },
  {
    file: 'sql', label: 'SQL (Basic)', title: 'SQL (Basic)', issuer: 'HackerRank',
    category: 'Programming', date: '2026-11-11', id: '687B0D35615A',
  },
  {
    file: 'aws-ml', label: 'ML & AI Fundamentals', title: 'Fundamentals of Machine Learning and Artificial Intelligence',
    issuer: 'AWS Training & Certification', category: 'AI/ML', date: '2026-11-15',
  },
  {
    file: 'ai', label: 'Intro to AI', title: 'Introduction to Artificial Intelligence',
    issuer: 'Infosys Springboard', category: 'AI/ML', date: '2026-04-30',
  },
  {
    file: 'data-science', label: 'Data Science', title: 'Introduction to Data Science',
    issuer: 'Infosys Springboard', category: 'Data Science', date: '2026-04-20',
  },
  {
    file: 'nlp', label: 'Intro to NLP', title: 'Introduction to Natural Language Processing',
    issuer: 'Infosys Springboard', category: 'AI/ML', date: '2026-04-28',
  },
]

const selectedFiles = ['java', 'sql', 'aws-ml']
export const credentials = allCredentials.filter(cert => selectedFiles.includes(cert.file))

export function displayDate(date: string, month: 'short' | 'long' = 'short') {
  return new Date(date).toLocaleDateString('en-GB', {
    day: 'numeric', month, year: 'numeric', timeZone: 'UTC',
  })
}
