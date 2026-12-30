import { motion, useScroll, useSpring, useTransform } from 'motion/react'
import type { MotionValue } from 'motion/react'
import { useRef } from 'react'
import { find, imageOf } from './archive.ts'

const NAME = 'माधवराव'
const PASSAGE = '1611.jpg'
const FINDING = find(NAME).find(finding => finding.passage.id === PASSAGE)!
const WORDS = [FINDING.reading.before, FINDING.reading.name, FINDING.reading.after].flatMap((part, index) =>
  part.trim().split(/\s+/).filter(Boolean).map(text => ({ text, isName: index === 1 })),
)

const Word = ({ text, isName, at, progress }: { text: string; isName: boolean; at: number; progress: MotionValue<number> }) => {
  const opacity = useTransform(progress, [at, at + 0.05], [0, 1])
  const y = useTransform(progress, [at, at + 0.05], [26, 0])
  const weight = useTransform(progress, [0.7, 0.8], [300, isName ? 800 : 200])
  return <motion.span style={{ opacity, y, fontWeight: weight }} data-name={isName}>{text}</motion.span>
}

const Caption = ({ from, to, progress, children }: { from: number; to: number; progress: MotionValue<number>; children: string }) => {
  const opacity = useTransform(progress, [from, from + 0.05, to - 0.05, to], [0, 1, 1, 0])
  const y = useTransform(progress, [from, from + 0.07, to - 0.05, to], [40, 0, 0, -40])
  return <motion.p style={{ opacity, y }}>{children}</motion.p>
}

export const Story = () => {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 28, restDelta: 0.0005 })
  const scale = useTransform(progress, [0, 0.22, 0.62, 0.78], [2.6, 1, 1, 1.12])
  const drift = useTransform(progress, [0, 0.22], ['-14%', '0%'])
  const rule = useTransform(progress, [0.02, 0.95], [0, 1])
  const ring = useTransform(progress, [0.68, 0.82], [0, 1])
  return (
    <section ref={ref} className="story" aria-label="How Naav finds a name">
      <div className="story-stage">
        <motion.i className="rule" style={{ scaleX: rule }} />
        <div className="story-captions">
          <Caption from={0.0} to={0.3} progress={progress}>Marathi was once written like this.</Caption>
          <Caption from={0.3} to={0.66} progress={progress}>Naav reads the letters.</Caption>
          <Caption from={0.66} to={1.08} progress={progress}>Then it circles the name you typed.</Caption>
        </div>
        <motion.div className="story-passage" style={{ scale, x: drift }}>
          <img src={imageOf(FINDING.passage)} alt="A letter that names Madhavrao, in Modi script" />
          {FINDING.boxes.map(([x, y, width, height]) => (
            <svg key={x} className="ring" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ left: `${x * 100 - 1}%`, top: `${y * 100 - 2}%`, width: `${width * 100 + 2}%`, height: `${height * 100 + 4}%` }}>
              <motion.rect x="2" y="2" width="96" height="96" rx="30" ry="46" style={{ pathLength: ring }} />
            </svg>
          ))}
        </motion.div>
        <p className="story-words" lang="mr">
          {WORDS.map((word, i) => <Word key={i} {...word} at={0.3 + (i / WORDS.length) * 0.28} progress={progress} />)}
        </p>
      </div>
    </section>
  )
}
