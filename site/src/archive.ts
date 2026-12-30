import { chance, createChannel, isRoman, letters, locate, preparePage, scorePage, spell } from '@naav/search'
import type { Box, Calibration, ChannelData, Page, SpellingModel } from '@naav/search'
import data from './index.json'

interface Passage extends Page {
  lines: Box[]
  expert: string
  fold: number
}

interface Score {
  hit: Record<string, number>
}

export interface Results {
  passages: number
  exact: Score
  fuzzy: Score
  naav: Score
  tried: { name: string; naav: boolean; fuzzy: boolean }[]
}

interface Archive {
  results: Results
  channels: ChannelData[]
  calibration: Calibration
  spellings: SpellingModel
  pages: Passage[]
  suggestions: string[]
}

export type Verdict = 'likely' | 'possible' | 'unlikely'

export interface Finding {
  passage: Passage
  chance: number
  verdict: Verdict
  boxes: Box[]
  reading: { before: string; name: string; after: string }
}

const archive = data as unknown as Archive
const channels = archive.channels.map(createChannel)
const prepared = archive.pages.map(page => ({ passage: page, page: preparePage(page) }))

export const results = archive.results
export const passages = archive.pages
export const suggestions = archive.suggestions

export const imageOf = (passage: Passage) => `/passages/${passage.id.replace(/\.\w+$/, '.webp')}`

export const VERDICTS: Record<Verdict, { label: string; advice: string }> = {
  likely: { label: 'Likely', advice: 'Take this one to a Modi reader first.' },
  possible: { label: 'Ask an expert', advice: 'The letters are close. A Modi reader should decide.' },
  unlikely: { label: 'Not found', advice: 'The name does not appear to be here.' },
}

const verdictOf = (value: number): Verdict => (value >= 0.6 ? 'likely' : value >= 0.08 ? 'possible' : 'unlikely')

const cut = (text: string, start: number, end: number) => {
  const marks = [...text]
  const places = marks.flatMap((char, i) => (letters(char).length ? [i] : []))
  const from = places[start] ?? 0
  const to = (places[end - 1] ?? marks.length - 1) + 1
  return { before: marks.slice(0, from).join(''), name: marks.slice(from, to).join(''), after: marks.slice(to).join('') }
}

export const spellingsFor = (query: string): string[] =>
  isRoman(query) ? spell(query, archive.spellings).map(s => s.text) : letters(query).length ? [query.trim()] : []

export const find = (name: string): Finding[] => {
  const query = letters(name)
  const hits = prepared
    .map(({ passage, page }) => ({ passage, hit: scorePage(query, page, channels[passage.fold]) }))
    .sort((a, b) => b.hit.score - a.hit.score)
  return hits.map(({ passage, hit }) => {
    const { text } = passage.readings[hit.reading]
    const value = chance(hit.score, archive.calibration)
    return {
      passage,
      chance: value,
      verdict: verdictOf(value),
      boxes: locate(hit.span, letters(text), passage.lines),
      reading: cut(text, hit.span.start, hit.span.end),
    }
  })
}
