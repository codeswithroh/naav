import type { Channel } from './channel.ts'
import type { Match } from './types.ts'

export const findBest = (name: string[], text: string[], channel: Channel): Match => {
  let previous = new Float64Array(text.length + 1)
  let starts = Int32Array.from({ length: text.length + 1 }, (_, j) => j)
  for (const char of name) {
    const row = new Float64Array(text.length + 1)
    const from = new Int32Array(text.length + 1)
    const drop = channel.drop(char)
    row[0] = previous[0] + drop
    for (let j = 1; j <= text.length; j++) {
      const swap = previous[j - 1] + channel.swap(char, text[j - 1])
      const skip = previous[j] + drop
      const insert = row[j - 1] + channel.insertion
      row[j] = Math.max(swap, skip, insert)
      from[j] = row[j] === swap ? starts[j - 1] : row[j] === skip ? starts[j] : from[j - 1]
    }
    previous = row
    starts = from
  }
  const score = previous.reduce((a, b) => Math.max(a, b), -Infinity)
  const end = previous.indexOf(score)
  return { score, span: { start: starts[end], end } }
}
