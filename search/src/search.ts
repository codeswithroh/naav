import type { Channel } from './channel.ts'
import { findBest } from './match.ts'
import { letters } from './text.ts'
import type { Hit, Page } from './types.ts'

export interface PreparedPage {
  id: string
  readings: { letters: string[]; weight: number }[]
}

export const preparePage = (page: Page): PreparedPage => ({
  id: page.id,
  readings: page.readings.map(({ text, weight }) => ({ letters: letters(text), weight })),
})

export const scorePage = (name: string[], page: PreparedPage, channel: Channel): Hit => {
  const matches = page.readings.map(reading => findBest(name, reading.letters, channel))
  const top = matches.reduce((best, match, index) => (match.score > matches[best].score ? index : best), 0)
  const peak = matches[top].score
  const evidence = matches.reduce((sum, { score }, i) => sum + page.readings[i].weight * Math.exp(score - peak), 0)
  const weight = page.readings.reduce((sum, reading) => sum + reading.weight, 0)
  return { id: page.id, reading: top, span: matches[top].span, score: peak + Math.log(evidence / weight) }
}

export const search = (name: string, pages: PreparedPage[], channel: Channel): Hit[] => {
  const query = letters(name)
  return pages.map(page => scorePage(query, page, channel)).sort((a, b) => b.score - a.score)
}
