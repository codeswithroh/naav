import assert from 'node:assert/strict'
import { test } from 'node:test'
import { locate } from '../src/index.ts'

test('a name that wraps gets a box on both lines', () => {
  const boxes = locate({ start: 4, end: 6 }, [...'कखगघचछजझटठ'], [[0, 0, 0.5, 0.2], [0, 0.5, 0.5, 0.2]])
  assert.deepEqual(boxes.map(([, y]) => y), [0, 0.5])
})
