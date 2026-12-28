import { squash } from './text.ts'

const editSpan = (name: string, text: string): number => {
  let row = new Uint16Array(text.length + 1)
  for (let i = 0; i < name.length; i++) {
    const next = new Uint16Array(text.length + 1)
    next[0] = i + 1
    for (let j = 1; j <= text.length; j++)
      next[j] = Math.min(row[j - 1] + Number(name[i] !== text[j - 1]), row[j] + 1, next[j - 1] + 1)
    row = next
  }
  return row.reduce((a, b) => Math.min(a, b), Infinity)
}

export const exactScore = (name: string, text: string): number => Number(squash(text).includes(squash(name)))

export const fuzzyScore = (name: string, text: string): number => {
  const query = squash(name)
  return 1 - editSpan(query, squash(text)) / query.length
}
