import { ArrowUpRight } from '@phosphor-icons/react'
import { motion, useScroll, useTransform } from 'motion/react'
import { useRef } from 'react'
import { find, imageOf } from './archive.ts'

const ROWS = [
  { name: 'माधवराव', roman: 'Madhavrao' },
  { name: 'भोसले', roman: 'Bhosale' },
  { name: 'निंबालकर', roman: 'Nimbalkar' },
  { name: 'पिसाल', roman: 'Pisal' },
  { name: 'पोतदार', roman: 'Potdar' },
].map(row => ({ ...row, best: find(row.name)[0] })).sort((a, b) => a.best.chance - b.best.chance)

export const Names = ({ onSearch }: { onSearch: (name: string) => void }) => {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start start'] })
  const x = useTransform(scrollYProgress, [0, 1], ['-22%', '0%'])
  const weight = useTransform(scrollYProgress, [0.1, 0.9], [100, 700])
  return (
    <section ref={ref} className="names">
      <div className="names-head">
        <motion.h2 style={{ x, fontWeight: weight }}>how sure?</motion.h2>
        <p>The heavier the name, the surer Naav is. Pick one to see its passage.</p>
      </div>
      {ROWS.map(({ name, roman, best }, i) => (
        <motion.button
          key={name}
          type="button"
          className="name-row"
          title={`Search for ${roman}`}
          onClick={() => onSearch(name)}
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.7, delay: i * 0.05, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <span className="meter"><i style={{ width: `${best.chance * 100}%` }} />{Math.round(best.chance * 100)}%</span>
          <strong style={{ fontWeight: 120 + Math.round(best.chance * 680) }}>{name}</strong>
          <em>{roman}</em>
          <img src={imageOf(best.passage)} alt="" loading="lazy" />
          <ArrowUpRight size={30} weight="bold" aria-hidden />
        </motion.button>
      ))}
    </section>
  )
}
