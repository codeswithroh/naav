import { motion } from 'motion/react'
import { useState } from 'react'
import { results } from './archive.ts'

const METHODS = [
  { key: 'exact', label: 'Exact text' },
  { key: 'fuzzy', label: 'Fuzzy text' },
  { key: 'naav', label: 'Naav' },
] as const

type Method = (typeof METHODS)[number]['key']

export const Proof = ({ onSearch }: { onSearch: (name: string) => void }) => {
  const [method, setMethod] = useState<Method>('naav')
  const found = (tried: (typeof results.tried)[number]) => (method === 'exact' ? undefined : tried[method])
  return (
    <section className="proof">
      <div className="proof-head">
        <h2>We tried {results.tried.length} names.</h2>
        <p>Each was searched across {results.passages} passages. Bold names had a right passage in the top five. Struck-out ones were missed.</p>
      </div>
      <div className="bars" role="group" aria-label="Compare search methods">
        {METHODS.map(({ key, label }) => (
          <button key={key} type="button" aria-pressed={method === key} disabled={key === 'exact'} onClick={() => setMethod(key)} title={key === 'exact' ? undefined : `Show the names ${label} found`}>
            <span>{label}</span>
            <i><motion.b initial={{ scaleX: 0 }} whileInView={{ scaleX: results[key].hit['5'] }} viewport={{ once: true }} transition={{ duration: 1.1, ease: [0.2, 0.8, 0.2, 1] }} /></i>
            <strong>{Math.round(results[key].hit['5'] * 100)}%</strong>
          </button>
        ))}
      </div>
      <div className="tried" lang="mr">
        {results.tried.map(tried => (
          <button key={tried.name} type="button" data-found={found(tried)} onClick={() => onSearch(tried.name)} title={found(tried) ? 'Found. Search it yourself' : 'Missed. Search it yourself'}>{tried.name}</button>
        ))}
      </div>
    </section>
  )
}
