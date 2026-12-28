import { motion } from 'motion/react'
import { VERDICTS } from './archive.ts'
import type { Finding } from './archive.ts'
import { PassageImage } from './PassageImage.tsx'

const SPRING = { type: 'spring', stiffness: 170, damping: 26, mass: 0.9 } as const

const Card = ({ finding, searching, onOpen }: { finding: Finding; searching: boolean; onOpen: () => void }) => {
  const state = searching ? finding.verdict : 'resting'
  return (
    <motion.button
      layout
      transition={SPRING}
      type="button"
      className="card"
      data-state={state}
      onClick={onOpen}
      title="Open this passage"
      whileHover={{ y: -4 }}
    >
      <PassageImage passage={finding.passage} boxes={state === 'likely' || state === 'possible' ? finding.boxes : []} />
      {(state === 'likely' || state === 'possible') && (
        <motion.span layout="position" className="card-note" style={{ fontWeight: 200 + Math.round(finding.chance * 600) }}>
          {VERDICTS[state].label}
          <b>{Math.round(finding.chance * 100)}%</b>
        </motion.span>
      )}
    </motion.button>
  )
}

export const Wall = ({ findings, searching, onOpen }: { findings: Finding[]; searching: boolean; onOpen: (f: Finding) => void }) => (
  <div className="wall" data-searching={searching}>
    {findings.map(finding => (
      <Card key={finding.passage.id} finding={finding} searching={searching} onOpen={() => onOpen(finding)} />
    ))}
  </div>
)
