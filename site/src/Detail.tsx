import { Eye, EyeSlash, X } from '@phosphor-icons/react'
import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { VERDICTS } from './archive.ts'
import type { Finding } from './archive.ts'
import { PassageImage } from './PassageImage.tsx'

export const Detail = ({ finding, name, onClose }: { finding: Finding; name: string; onClose: () => void }) => {
  const [checked, setChecked] = useState(false)
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose()
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [onClose])
  const { reading, verdict } = finding
  const shown = Boolean(name) && verdict !== 'unlikely'
  return (
    <motion.div className="veil" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.article
        className="detail"
        role="dialog"
        aria-modal="true"
        aria-label="Passage"
        initial={{ y: 60, scale: 0.96 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 40, scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 220, damping: 28 }}
        onClick={event => event.stopPropagation()}
      >
        <button type="button" className="close" title="Close" aria-label="Close" onClick={onClose} autoFocus><X size={22} weight="bold" /></button>
        <PassageImage passage={finding.passage} boxes={shown ? finding.boxes : []} />
        <div className="detail-text">
          {name && (
            <header>
              <h2 style={{ fontWeight: 150 + Math.round(finding.chance * 650) }}>{name}</h2>
              <p><strong>{VERDICTS[verdict].label}, {Math.round(finding.chance * 100)}%.</strong> {VERDICTS[verdict].advice}{shown && ' The circle is an estimate, so look a few letters either side.'}</p>
            </header>
          )}
          <p className="reading" lang="mr">
            {shown ? <>{reading.before}<mark>{reading.name}</mark>{reading.after}</> : finding.passage.readings[0].text}
          </p>
          <button type="button" className="check" onClick={() => setChecked(value => !value)} aria-expanded={checked}>
            {checked ? <EyeSlash size={20} weight="bold" /> : <Eye size={20} weight="bold" />}
            {checked ? 'Hide the expert reading' : 'Check against the expert reading'}
          </button>
          {checked && <motion.p className="reading expert" lang="mr" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>{finding.passage.expert}</motion.p>}
        </div>
      </motion.article>
    </motion.div>
  )
}
