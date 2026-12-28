import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { calibrate, chance, learnSpellings, spell } from '../src/index.ts'

const { examples } = JSON.parse(readFileSync(new URL('../../data/baseline/public-model-readings.json', import.meta.url), 'utf8'))
const model = learnSpellings(examples.flatMap((e: { ground_truth: string }) => e.ground_truth.split(/\s+/)), [])

const cases = { Bhosale: 'भोसले', Jedhe: 'जेधे', Nagarkar: 'नगरकर', Pisal: 'पिसाल', Potdar: 'पोतदार', Shahaji: 'शाहाजी', Tukoji: 'तुकोजी', Raste: 'रास्ते' }

for (const [roman, expected] of Object.entries(cases))
  test(`offers ${expected} for ${roman}`, () => assert.ok(spell(roman, model, 6).some(s => s.text === expected), JSON.stringify(spell(roman, model, 6))))

test('calibration turns scores into honest chances', () => {
  const judged = Array.from({ length: 1000 }, (_, i) => ({ score: i % 10, right: i % 10 >= 5 ? i % 3 !== 0 : i % 7 === 0 }))
  const fit = calibrate(judged)
  assert.ok(chance(9, fit) > 0.6 && chance(0, fit) < 0.25)
})
