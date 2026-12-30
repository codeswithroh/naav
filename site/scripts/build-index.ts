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

const FOLDS = 5
const foldOf = (index: number) => index % FOLDS
const readingsOf = (e: Example) => e.readings ?? [{ text: e.predicted, weight: 1 }]
const channels = Array.from({ length: FOLDS }, (_, fold) =>
  learnChannel(examples.filter((_, i) => foldOf(i) !== fold).map(e => ({ truth: e.ground_truth, read: e.predicted }))),
)
const usable = channels.map(createChannel)

const judged = examples.flatMap((e, i) => {
  const page = preparePage({ id: e.filename, readings: readingsOf(e) })
  const truth = squash(e.ground_truth)
  return names.map(name => ({ score: scorePage(letters(name), page, usable[foldOf(i)]).score, right: truth.includes(squash(name)) }))
})

const { people } = load<{ people: Record<string, unknown> }>('data/baseline/name-search-clean.json')
const passagesTested = load<{ examples: Example[] }>('data/baseline/public-model-readings-clean.json').examples.length

const index = {
  results: { ...people, passages: passagesTested },
  channels,
  calibration: calibrate(judged),
  spellings: learnSpellings(examples.flatMap(e => e.ground_truth.split(/\s+/)), names),
  pages: examples.map((e, i) => ({ id: e.filename, fold: foldOf(i), readings: readingsOf(e), lines: lines[e.filename], expert: e.ground_truth.trim() })),
  suggestions: names
    .filter(name => letters(name).length >= 4)
    .map(name => ({ name, pages: examples.filter(e => squash(e.ground_truth).includes(squash(name))).length }))
    .filter(s => s.pages)
    .map(s => s.name),
}
writeFileSync(new URL('site/src/index.json', root), JSON.stringify(index))
console.log(index.pages.length, 'passages', index.calibration, index.suggestions.join(' '))
