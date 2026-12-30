import { MagnifyingGlass } from '@phosphor-icons/react'
import Lenis from 'lenis'
import { AnimatePresence, MotionConfig, motion, useScroll, useTransform } from 'motion/react'
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { find, passages, spellingsFor, suggestions } from './archive.ts'
import type { Finding } from './archive.ts'
import { Detail } from './Detail.tsx'
import { Finale } from './Finale.tsx'
import { Wordmark } from './Logo.tsx'
import { Names } from './Names.tsx'
import { Proof } from './Proof.tsx'
import { SearchBar } from './SearchBar.tsx'
import { Story } from './Story.tsx'
import { Wall } from './Wall.tsx'

const EXAMPLES = ['माधवराव', 'भोसले', 'दौलतराव', 'पिसाल'].filter(name => suggestions.includes(name))
const TEASER = 24
const RESTING: Finding[] = passages.slice(0, TEASER).map(passage => ({
  passage, chance: 0, verdict: 'unlikely', boxes: [], reading: { before: '', name: '', after: '' },
}))

const summary = (findings: Finding[]) => {
  const close = findings.filter(f => f.verdict !== 'unlikely').length
  return close ? `${close} of ${findings.length} passages worth showing an expert` : `Not found in these ${findings.length} passages`
}

const useSmoothScroll = () =>
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ autoRaf: true, lerp: 0.11 })
    return () => lenis.destroy()
  }, [])

export const App = () => {
  const [query, setQuery] = useState('')
  const [picked, setPicked] = useState<string>()
  const [open, setOpen] = useState<Finding>()
  const input = useRef<HTMLInputElement>(null)
  const { scrollY } = useScroll()
  const dock = useTransform(scrollY, [500, 760], [120, 0])
  useSmoothScroll()

  const spellings = useMemo(() => spellingsFor(query), [query])
  const name = picked && spellings.includes(picked) ? picked : (spellings[0] ?? '')
  const settled = useDeferredValue([...name].length > 1 ? name : '')
  const findings = useMemo(() => (settled ? find(settled) : RESTING), [settled])
  const searching = Boolean(settled)

  const toTop = () => scrollTo({ top: 0, behavior: 'instant' })
  const searchFor = (next: string) => {
    toTop()
    setQuery(next)
  }
  const focusSearch = () => {
    scrollTo({ top: 0, behavior: 'smooth' })
    input.current?.focus({ preventScroll: true })
  }

  return (
    <MotionConfig reducedMotion="user">
      <main data-searching={searching}>
        <motion.section layout="position" className="hero" transition={{ type: 'spring', stiffness: 170, damping: 28 }}>
          <button type="button" className="hero-mark" title={searching ? 'Back to the start' : undefined} onClick={() => searchFor('')}><Wordmark /></button>
          <h1>Find your family’s name in records nobody at home can read.</h1>
          <div className="hero-search">
            <SearchBar input={input} query={query} onQuery={setQuery} spellings={spellings} chosen={name} onChoose={setPicked} examples={EXAMPLES} />
          </div>
        </motion.section>
        <p className="status" role="status">{searching ? summary(findings) : `${passages.length} handwritten Modi passages to search`}</p>
        <Wall findings={findings} searching={searching} onOpen={setOpen} />
      </main>
      {!searching && (
        <>
          <Story />
          <Names onSearch={searchFor} />
          <Proof onSearch={searchFor} />
          <Finale />
          <motion.button type="button" className="dock" style={{ y: dock }} onClick={focusSearch}>
            <MagnifyingGlass size={22} weight="bold" aria-hidden />Search a name
          </motion.button>
        </>
      )}
      <AnimatePresence>{open && <Detail finding={open} name={settled} onClose={() => setOpen(undefined)} />}</AnimatePresence>
    </MotionConfig>
  )
}
