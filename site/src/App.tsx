import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { useDeferredValue, useMemo, useState } from 'react'
import { find, passages, spellingsFor, suggestions } from './archive.ts'
import type { Finding } from './archive.ts'
import { Detail } from './Detail.tsx'
import { Wordmark } from './Logo.tsx'
import { SearchBar } from './SearchBar.tsx'
import { Wall } from './Wall.tsx'

const EXAMPLES = ['माधवराव', 'भोसले', 'दौलतराव', 'पिसाल'].filter(name => suggestions.includes(name))
const RESTING: Finding[] = passages.map(passage => ({
  passage, chance: 0, verdict: 'unlikely', boxes: [], reading: { before: '', name: '', after: '' },
}))

const summary = (findings: Finding[]) => {
  const close = findings.filter(f => f.verdict !== 'unlikely').length
  return close ? `${close} of ${findings.length} passages worth showing an expert` : `Not found in these ${findings.length} passages`
}

export const App = () => {
  const [query, setQuery] = useState('')
  const [picked, setPicked] = useState<string>()
  const [open, setOpen] = useState<Finding>()
  const spellings = useMemo(() => spellingsFor(query), [query])
  const name = picked && spellings.includes(picked) ? picked : (spellings[0] ?? '')
  const settled = useDeferredValue([...name].length > 1 ? name : '')
  const findings = useMemo(() => (settled ? find(settled) : RESTING), [settled])
  return (
    <MotionConfig reducedMotion="user">
      <main data-searching={Boolean(settled)}>
        <motion.section layout className="hero" transition={{ type: 'spring', stiffness: 170, damping: 28 }}>
          <motion.div layout className="hero-mark"><Wordmark /></motion.div>
          <motion.h1 layout="position">Find your family’s name in records nobody at home can read.</motion.h1>
          <motion.div layout="position" className="hero-search">
            <SearchBar query={query} onQuery={setQuery} spellings={spellings} chosen={name} onChoose={setPicked} examples={EXAMPLES} />
          </motion.div>
        </motion.section>
        <p className="status" role="status">{settled ? summary(findings) : `${passages.length} handwritten Modi passages`}</p>
        <Wall findings={findings} searching={Boolean(settled)} onOpen={setOpen} />
      </main>
      <AnimatePresence>{open && <Detail finding={open} name={settled} onClose={() => setOpen(undefined)} />}</AnimatePresence>
    </MotionConfig>
  )
}
