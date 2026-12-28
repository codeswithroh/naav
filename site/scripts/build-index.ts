import { readFileSync, writeFileSync } from 'node:fs'
import { calibrate, createChannel, learnChannel, learnSpellings, letters, preparePage, scorePage, squash } from '@naav/search'
import type { Page } from '@naav/search'

interface Example {
  filename: string
  ground_truth: string
  predicted: string
  readings?: Page['readings']
}

const root = new URL('../../', import.meta.url)
const load = <T>(path: string): T => JSON.parse(readFileSync(new URL(path, root), 'utf8'))

const { examples } = load<{ examples: Example[] }>('data/baseline/public-model-readings.json')
const lines = load<Record<string, number[][]>>('data/lines.json')
const groups = load<Record<string, string[]>>('data/names.json')
const names = [...new Set(Object.values(groups).flat())]

const shown = examples.filter(e => e.filename in lines)
const hidden = examples.filter(e => !(e.filename in lines))
const pairsOf = (list: Example[]) => list.map(e => ({ truth: e.ground_truth, read: e.predicted }))
const readingsOf = (e: Example) => e.readings ?? [{ text: e.predicted, weight: 1 }]
const channel = learnChannel(pairsOf(hidden))

const FOLDS = 5
const judged = Array.from({ length: FOLDS }, (_, fold) => {
  const own = createChannel(learnChannel(pairsOf(hidden.filter((_, i) => i % FOLDS !== fold))))
  return hidden
    .filter((_, i) => i % FOLDS === fold)
    .flatMap(e => {
      const page = preparePage({ id: e.filename, readings: readingsOf(e) })
      const truth = squash(e.ground_truth)
      return names.map(name => ({ score: scorePage(letters(name), page, own).score, right: truth.includes(squash(name)) }))
    })
}).flat()

const index = {
  channel,
  calibration: calibrate(judged),
  spellings: learnSpellings(hidden.flatMap(e => e.ground_truth.split(/\s+/)), names),
  pages: shown.map(e => ({ id: e.filename, readings: readingsOf(e), lines: lines[e.filename], expert: e.ground_truth.trim() })),
  suggestions: names
    .filter(name => letters(name).length >= 4)
    .map(name => ({ name, pages: shown.filter(e => squash(e.ground_truth).includes(squash(name))).length }))
    .filter(s => s.pages)
    .map(s => s.name),
}
writeFileSync(new URL('site/src/index.json', root), JSON.stringify(index))
console.log(index.pages.length, 'passages', index.calibration, index.suggestions.join(' '))
