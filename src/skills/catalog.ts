import { BrainCircuit, Database, Network, Workflow, type LucideIcon } from 'lucide-react'

export type Skill = {
  name: string
  icon: string | LucideIcon
  use: string
}

type Category = { title: string; skills: Skill[] }

export const categories: Category[] = [
  {
    title: 'Programming Languages',
    skills: [
      { name: 'Python', icon: 'python.svg', use: 'Data analysis, machine learning and automation scripts.' },
      { name: 'Java', icon: 'java.svg', use: 'Object-oriented programs and data structures.' },
      { name: 'C', icon: 'c.svg', use: 'Low-level programming and memory management.' },
      { name: 'JavaScript', icon: 'javascript.svg', use: 'Browser interactions and asynchronous requests.' },
      { name: 'SQL', icon: Database, use: 'Querying, joining and summarizing relational data.' },
    ],
  },
  {
    title: 'AI / Machine Learning',
    skills: [
      { name: 'Machine Learning', icon: Workflow, use: 'Finding patterns in data and evaluating predictions.' },
      { name: 'Deep Learning', icon: BrainCircuit, use: 'Neural networks for tasks such as eye image classification.' },
      { name: 'TensorFlow', icon: 'tensorflow.svg', use: 'Building and training neural networks.' },
      { name: 'PyTorch', icon: 'pytorch.svg', use: 'Running the deep learning models behind IrisAI.' },
      { name: 'NumPy', icon: 'numpy.svg', use: 'Numerical operations on arrays and matrices.' },
      { name: 'Pandas', icon: 'pandas.svg', use: 'Cleaning, reshaping and exploring tabular data.' },
    ],
  },
  {
    title: 'Frontend Development',
    skills: [
      { name: 'HTML', icon: 'html5.svg', use: 'Semantic structure for web pages and forms.' },
      { name: 'CSS', icon: 'css3.svg', use: 'Responsive layouts, typography and motion.' },
      { name: 'React.js', icon: 'react.svg', use: 'Reusable components and stateful interfaces.' },
      { name: 'Tailwind CSS', icon: 'tailwindcss.svg', use: 'Utility classes for consistent spacing and responsive styling.' },
    ],
  },
  {
    title: 'Backend Development',
    skills: [
      { name: 'FastAPI', icon: 'fastapi.svg', use: 'Python services for workflow automation and document Q&A.' },
      { name: 'Flask', icon: 'flask.svg', use: 'Lightweight Python web applications and routes.' },
      { name: 'Node.js', icon: 'nodejs.svg', use: 'Running JavaScript on the server.' },
      { name: 'REST APIs', icon: Network, use: 'Connecting clients and services over HTTP.' },
    ],
  },
  {
    title: 'Databases & Cloud',
    skills: [
      { name: 'MySQL', icon: 'mysql.svg', use: 'Organizing structured data in relational tables.' },
      { name: 'MongoDB', icon: 'mongodb.svg', use: 'Document storage for screening history and workflow events.' },
      { name: 'Firebase', icon: 'firebase.svg', use: 'Managed authentication and application data.' },
      { name: 'Google Cloud', icon: 'googlecloud.svg', use: 'Cloud computing, storage and managed services.' },
    ],
  },
  {
    title: 'Tools & Platforms',
    skills: [
      { name: 'Git', icon: 'git.svg', use: 'Tracking changes and combining branches.' },
      { name: 'GitHub', icon: 'github.svg', use: 'Hosting source code and documenting projects.' },
      { name: 'Docker', icon: 'docker.svg', use: 'Packaging services into reproducible development environments.' },
      { name: 'Linux', icon: 'linux.webp', use: 'Command-line workflows and process management.' },
      { name: 'Kaggle', icon: 'kaggle.svg', use: 'Exploring datasets and machine learning notebooks.' },
    ],
  },
]
