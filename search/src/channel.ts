import { letters } from './text.ts'
import type { Pair } from './types.ts'

export interface ChannelData {
  swaps: Record<string, Record<string, number>>
  drops: Record<string, number>
  background: Record<string, number>
  dropDefault: number
  insertion: number
  swapFloor: number
}

export interface Channel {
  swap: (truth: string, read: string) => number
  drop: (truth: string) => number
  insertion: number
}

type Step = [truth: string | null, read: string | null]
type Costs = Pick<Channel, 'swap' | 'drop' | 'insertion'>

const FLAT: Costs = { swap: (a, b) => (a === b ? 1 : -1), drop: () => -1, insertion: -1 }

const bump = (table: Map<string, number>, key: string, by = 1) => table.set(key, (table.get(key) ?? 0) + by)

export const align = (truth: string[], read: string[], costs: Costs): Step[] => {
  const width = read.length + 1
  const best = new Float64Array((truth.length + 1) * width)
  const move = new Uint8Array(best.length)
  for (let i = 0; i <= truth.length; i++) {
    for (let j = 0; j <= read.length; j++) {
      const at = i * width + j
      if (at === 0) continue
      const options = [
        i && j ? best[at - width - 1] + costs.swap(truth[i - 1], read[j - 1]) : -Infinity,
        i ? best[at - width] + costs.drop(truth[i - 1]) : -Infinity,
        j ? best[at - 1] + costs.insertion : -Infinity,
      ]
      const top = Math.max(...options)
      best[at] = top
      move[at] = options.indexOf(top)
    }
  }
  const steps: Step[] = []
  let i = truth.length
  let j = read.length
  while (i || j) {
    const kind = move[i * width + j]
    steps.push([kind === 2 ? null : truth[i - 1], kind === 1 ? null : read[j - 1]])
    if (kind !== 2) i--
    if (kind !== 1) j--
  }
  return steps.reverse()
}

const count = (pairs: [string[], string[]][], costs: Costs): ChannelData => {
  const seen = new Map<string, number>()
  const readCounts = new Map<string, number>()
  const drops = new Map<string, number>()
  const swaps = new Map<string, Map<string, number>>()
  let inserted = 0
  let total = 0
  for (const [truth, read] of pairs) {
    for (const char of read) bump(readCounts, char)
    for (const [from, to] of align(truth, read, costs)) {
      total++
      if (from === null) {
        inserted++
        continue
      }
      bump(seen, from)
      if (to === null) bump(drops, from)
      else {
        if (!swaps.has(from)) swaps.set(from, new Map())
        bump(swaps.get(from)!, to)
      }
    }
  }
  const alphabet = readCounts.size + 1
  const readTotal = [...readCounts.values()].reduce((a, b) => a + b, 0)
  const background = Object.fromEntries([...readCounts].map(([c, n]) => [c, (n + 0.5) / (readTotal + alphabet / 2)]))
  const seenTotal = [...seen.values()].reduce((a, b) => a + b, 0)
  const dropRate = ([...drops.values()].reduce((a, b) => a + b, 0) + 1) / (seenTotal + 2)
  const PRIOR = 8
  const swapLogs: ChannelData['swaps'] = {}
  for (const [from, row] of swaps) {
    const size = seen.get(from)! + PRIOR
    swapLogs[from] = Object.fromEntries(
      [...row].map(([to, n]) => {
        const prior = to === from ? 0.6 : 0.3 * background[to]
        return [to, Math.log((n + PRIOR * prior) / size / background[to])]
      }),
    )
  }
  return {
    swaps: swapLogs,
    drops: Object.fromEntries([...seen].map(([c, n]) => [c, Math.log(((drops.get(c) ?? 0) + PRIOR * dropRate) / (n + PRIOR))])),
    background,
    dropDefault: Math.log(dropRate),
    insertion: Math.log((inserted + 1) / (total + 2)),
    swapFloor: Math.log(0.05),
  }
}

export const createChannel = (data: ChannelData): Channel => ({
  swap: (truth, read) => data.swaps[truth]?.[read] ?? (truth === read ? 3 : data.swapFloor),
  drop: truth => data.drops[truth] ?? data.dropDefault,
  insertion: data.insertion,
})

export const learnChannel = (pairs: Pair[], rounds = 3): ChannelData => {
  const split = pairs.map(({ truth, read }): [string[], string[]] => [letters(truth), letters(read)])
  let data = count(split, FLAT)
  for (let round = 1; round < rounds; round++) data = count(split, createChannel(data))
  return data
}
