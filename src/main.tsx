import { Cursor } from './Cursor'
import { Certifications } from './certifications/Certifications'
import { Work } from './work/Work'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'framer-motion'
import { Header } from './Header'
import { Hero } from './Hero'
import './style.css'
import { Experience } from './experience/Experience'
import { Skills } from './skills/Skills'

import { Contact, Footer } from './contact/Contact'

createRoot(document.getElementById('root')!).render(
  <MotionConfig reducedMotion="user">
    <Header />
    <main><Hero /><Work /><Certifications /><Experience /><Skills /><Contact /></main>
    <Footer />
    <Cursor />
  </MotionConfig>
)
