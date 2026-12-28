import { motion } from 'motion/react'
import type { Box } from '@naav/search'
import { imageOf } from './archive.ts'
import type { Finding } from './archive.ts'

const percent = (value: number) => `${value * 100}%`

const Ring = ({ box: [x, y, width, height], order }: { box: Box; order: number }) => (
  <motion.svg
    className="ring"
    viewBox="0 0 100 100"
    preserveAspectRatio="none"
    style={{ left: percent(x - 0.012), top: percent(y - 0.02), width: percent(width + 0.024), height: percent(height + 0.04) }}
  >
    <motion.rect
      x="2" y="2" width="96" height="96" rx="30" ry="46"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ duration: 0.6, delay: 0.25 + order * 0.2, ease: 'easeInOut' }}
    />
  </motion.svg>
)

export const PassageImage = ({ passage, boxes = [] }: { passage: Finding['passage']; boxes?: Box[] }) => (
  <div className="passage-image">
    <img src={imageOf(passage)} alt="Handwritten passage in Modi script" width="1268" height="463" loading="lazy" draggable={false} />
    {boxes.map((box, i) => <Ring key={box.join()} box={box} order={i} />)}
  </div>
)
