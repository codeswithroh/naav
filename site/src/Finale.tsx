import { GithubLogo } from '@phosphor-icons/react'
import { motion, useScroll, useTransform } from 'motion/react'
import { useRef } from 'react'
import { Wordmark } from './Logo.tsx'

const LINKS = [
  { label: 'Code', href: 'https://github.com/codeswithroh/naav' },
  { label: 'Passages: MoDeTrans', href: 'https://huggingface.co/datasets/historyHulk/MoDeTrans' },
  { label: 'Readings: public Modi model', href: 'https://github.com/lgtkgtv/ai4-transliteration-modi-to-marathi' },
]

export const Finale = () => {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const clipPath = useTransform(scrollYProgress, [0, 0.8], ['inset(30% 12% 0% 12% round 120px 120px 0px 0px)', 'inset(0% 0% 0% 0% round 0px 0px 0px 0px)'])
  const y = useTransform(scrollYProgress, [0, 1], [160, 0])
  return (
    <motion.footer ref={ref} className="finale" style={{ clipPath }}>
      <p>A match is a lead, not proof. Ask a Modi reader before you rely on it for identity, land or caste.</p>
      <motion.div style={{ y }}><Wordmark still /></motion.div>
      <nav aria-label="Sources">
        {LINKS.map(({ label, href }, i) => <a key={href} href={href} target="_blank" rel="noreferrer">{i === 0 && <GithubLogo size={20} weight="fill" aria-hidden />}{label}</a>)}
      </nav>
    </motion.footer>
  )
}
