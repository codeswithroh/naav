import { motion } from 'motion/react'

const draw = (delay: number) => ({
  initial: { pathLength: 0 },
  animate: { pathLength: 1 },
  transition: { duration: 0.7, delay, ease: [0.65, 0, 0.35, 1] as const },
})

export const Wordmark = ({ still = false, className }: { still?: boolean; className?: string }) => {
  const step = (delay: number) => (still ? {} : draw(delay))
  return (
    <svg viewBox="18 22 548 116" fill="none" stroke="currentColor" strokeWidth="30" role="img" aria-label="Naav" className={className}>
      <motion.path d="M20 40H552" {...step(0)} />
      <motion.path d="M60 40V135" {...step(0.35)} />
      <motion.path d="M60 82C60 26 134 26 134 82V135" {...step(0.5)} />
      <motion.path d="M243 40V135" {...step(0.5)} />
      <motion.circle cx="205" cy="82" r="38" {...step(0.65)} />
      <motion.path d="M371 40V135" {...step(0.65)} />
      <motion.circle cx="333" cy="82" r="38" stroke="var(--hot)" {...step(0.95)} />
      <motion.path d="M424 40L468 116L512 40" {...step(0.8)} />
    </svg>
  )
}
