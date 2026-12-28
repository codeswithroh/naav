import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createChannel, findBest, gradeRanking, learnChannel, letters, preparePage, search } from '../src/index.ts'

const pairs = Array.from({ length: 30 }, () => ({ truth: 'राजश्री भोसले गोसावी', read: 'राजश्री मोसले गोसावी' }))
const channel = createChannel(learnChannel(pairs))
const page = (id: string, ...texts: string[]) => preparePage({ id, readings: texts.map(text => ({ text, weight: 1 / texts.length })) })

test('finds a name through a confusion the reader makes often', () => {
  const hits = search('भोसले', [page('far', 'गोसावी राजश्री'), page('near', 'राजश्री मोसले')], channel)
  assert.equal(hits[0].id, 'near')
})

test('reports where the name sits', () => {
  const text = letters('राजश्री मोसले गोसावी')
  const { span } = findBest(letters('भोसले'), text, channel)
  assert.equal(text.slice(span.start, span.end).join(''), 'मोसले')
})

test('agreement between readings raises the score', () => {
  const [first, second] = search('गोसावी', [page('one', 'गोसावी', 'राजश्री'), page('both', 'गोसावी', 'गोसावी')], channel)
  assert.deepEqual([first.id, second.id], ['both', 'one'])
})

test('ties count by chance, not by luck of order', () => {
  const tied = ['a', 'b', 'c', 'd'].map(id => ({ id, score: 0 }))
  const result = gradeRanking('x', tied, new Set(['d']), [1])
  assert.equal(result.hit[1], 0.25)
})
