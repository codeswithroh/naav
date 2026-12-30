import { readFileSync, writeFileSync } from 'node:fs'
import { exactScore, fuzzyScore } from '../baselines.ts'
import { bootstrapGap, createChannel, gradeRanking, learnChannel, letters, preparePage, scorePage, squash, summarize } from '../index.ts'
import type { NameResult, Page, Ranked } from '../index.ts'

interface Example {
  filename: string
  ground_truth: string
  predicted: string
  readings?: Page['readings']
}

const CUTS = [1, 5, 10]
const FOLDS = 5
const [readingsPath, namesPath, outPath] = process.argv.slice(2)
const examples: Example[] = JSON.parse(readFileSync(readingsPath, 'utf8')).examples
const groups: Record<string, string[]> = JSON.parse(readFileSync(namesPath, 'utf8'))

const pages = examples.map(e => ({
  ...e,
  id: e.filename,
  prepared: preparePage({ id: e.filename, readings: e.readings ?? [{ text: e.predicted, weight: 1 }] }),
}))
const channels = Array.from({ length: FOLDS }, (_, fold) =>
  createChannel(learnChannel(pages.filter((_, i) => i % FOLDS !== fold).map(p => ({ truth: p.ground_truth, read: p.predicted })))),
)

const methods: Record<string, (name: string) => Ranked[]> = {
  exact: name => pages.map(p => ({ id: p.id, score: exactScore(name, p.predicted) })),
  fuzzy: name => pages.map(p => ({ id: p.id, score: fuzzyScore(name, p.predicted) })),
  naav: name => pages.map((p, i) => scorePage(letters(name), p.prepared, channels[i % FOLDS])),
}

const truthOf = (name: string) => new Set(pages.filter(p => squash(p.ground_truth).includes(squash(name))).map(p => p.id))
const grade = (names: string[], rank: (name: string) => Ranked[]): NameResult[] =>
  names.map(name => gradeRanking(name, rank(name), truthOf(name), CUTS))

const missing = Object.values(groups).flat().filter(name => !truthOf(name).size)
if (missing.length) console.log('not in these passages:', missing.join(' '))

const sets = { ...groups, people: [...groups.family, ...groups.given], all: Object.values(groups).flat() }
const report: Record<string, unknown> = {}
for (const [set, names] of Object.entries(sets)) {
  const present = [...new Set(names)].filter(name => truthOf(name).size)
  const graded = Object.fromEntries(Object.entries(methods).map(([method, rank]) => [method, grade(present, rank)]))
  const hits = (method: string) => graded[method].map(r => r.hit[5])
  const gap = bootstrapGap(hits('naav'), hits('fuzzy'))
  report[set] = { ...Object.fromEntries(Object.entries(graded).map(([m, r]) => [m, summarize(r, CUTS)])), leadOverFuzzy90: gap, tried: graded.naav.map((r, i) => ({ name: r.name, naav: r.hit[5] >= 0.5, fuzzy: graded.fuzzy[i].hit[5] >= 0.5 })) }
  console.log(`\n${set}: ${present.length} names, ${pages.length} passages, lead over fuzzy (90%): ${gap.map(g => (g * 100).toFixed(1)).join(' to ')}`)
  for (const [method, results] of Object.entries(graded)) {
    const { hit, recall } = summarize(results, CUTS)
    const row = (values: Record<number, number>) => CUTS.map(c => `@${c} ${(values[c] * 100).toFixed(1)}`).join('  ')
    console.log(`  ${method.padEnd(6)} hit ${row(hit)}   recall ${row(recall)}`)
  }
}
if (outPath) writeFileSync(outPath, JSON.stringify(report, null, 2) + '\n')
