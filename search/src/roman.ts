import { letters } from './text.ts'

export interface Spelling {
  text: string
  score: number
}

export interface SpellingModel {
  pairs: Record<string, number>
  names: string[]
}

interface Draft {
  text: string
  afterConsonant: boolean
}

const CONSONANTS: Record<string, string[]> = {
  chh: ['छ'], ksh: ['क्ष'], shr: ['श्र'], dny: ['ज्ञ'], kh: ['ख'], gh: ['घ'], ch: ['च'], jh: ['झ'], th: ['थ', 'ठ'], dh: ['ध', 'ढ'],
  ph: ['फ'], bh: ['भ'], sh: ['श', 'ष'], zh: ['झ'], k: ['क'], g: ['ग'], c: ['क'], j: ['ज'], z: ['झ', 'ज'], t: ['त', 'ट'], d: ['द', 'ड'],
  n: ['न', 'ण', 'ं'], p: ['प'], f: ['फ'], b: ['ब'], m: ['म', 'ं'], y: ['य'], r: ['र'], l: ['ल', 'ळ'], w: ['व'], v: ['व'], s: ['स'], h: ['ह'], q: ['क'], x: ['क्स'],
}

const VOWELS: Record<string, [sign: string, letter: string][]> = {
  aa: [['ा', 'आ']], ai: [['ै', 'ऐ']], au: [['ौ', 'औ']], ee: [['ी', 'ई']], oo: [['ू', 'ऊ']],
  a: [['', 'अ'], ['ा', 'आ']], i: [['ि', 'इ'], ['ी', 'ई']], u: [['ु', 'उ'], ['ू', 'ऊ']], e: [['े', 'ए']], o: [['ो', 'ओ']],
}

const WIDTH = 120
const takeKey = (table: Record<string, unknown>, text: string) => [3, 2, 1].map(n => text.slice(0, n)).find(part => part in table)

const extend = (drafts: Draft[], text: string, atEnd: boolean): Draft[] => {
  if (text in CONSONANTS)
    return drafts.flatMap(({ text: before, afterConsonant }) =>
      CONSONANTS[text].flatMap(letter => {
        if (letter === 'ं') return afterConsonant ? [] : [{ text: before + letter, afterConsonant: false }]
        const plain = { text: before + letter, afterConsonant: true }
        return afterConsonant ? [plain, { text: `${before}्${letter}`, afterConsonant: true }] : [plain]
      }),
    )
  return drafts.flatMap(({ text: before, afterConsonant }) => {
    const options = atEnd && text === 'a' ? VOWELS.aa : atEnd && text === 'i' ? VOWELS.ee : VOWELS[text]
    return options.map(([sign, letter]) => ({ text: before + (afterConsonant ? sign : letter), afterConsonant: false }))
  })
}

const chain = (text: string): string[] => ['^', ...letters(text), '$']

export const learnSpellings = (words: string[], names: string[]): SpellingModel => {
  const counts = new Map<string, number>()
  const starts = new Map<string, number>()
  for (const word of words) {
    const path = chain(word)
    for (let i = 1; i < path.length; i++) {
      counts.set(path[i - 1] + path[i], (counts.get(path[i - 1] + path[i]) ?? 0) + 1)
      starts.set(path[i - 1], (starts.get(path[i - 1]) ?? 0) + 1)
    }
  }
  const pairs = Object.fromEntries([...counts].map(([pair, n]) => [pair, +Math.log(n / starts.get([...pair][0])!).toFixed(3)]))
  return { pairs, names }
}

export const spell = (roman: string, model: SpellingModel, limit = 4): Spelling[] => {
  let rest = roman.toLowerCase().replace(/[^a-z]/g, '')
  let drafts: Draft[] = [{ text: '', afterConsonant: false }]
  const known = new Set(model.names)
  const rate = ({ text }: Draft) => {
    const path = chain(text)
    return path.slice(1).reduce((sum, char, i) => sum + (i === path.length - 2 ? 0 : (model.pairs[path[i] + char] ?? -9)), 0)
  }
  while (rest) {
    const part = takeKey(CONSONANTS, rest) ?? takeKey(VOWELS, rest)!
    rest = rest.slice(part.length)
    drafts = extend(drafts, part, !rest).sort((a, b) => rate(b) - rate(a)).slice(0, WIDTH)
  }
  return drafts
    .map(draft => ({ text: draft.text, score: rate(draft) + (known.has(draft.text) ? 12 : 0) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
}

export const isRoman = (text: string): boolean => /[a-z]/i.test(text)
