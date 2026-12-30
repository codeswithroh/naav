import type { Span } from './types.ts'

export type Box = [x: number, y: number, width: number, height: number]

const STEMS = /[ाीोौ]/u
const MARKS = /\p{M}/u

const widthOf = (char: string): number => (STEMS.test(char) ? 0.55 : MARKS.test(char) ? 0.08 : 1)
const widthOfAll = (chars: string[]): number => chars.reduce((sum, char) => sum + widthOf(char), 0)

export const locate = (span: Span, text: string[], lines: Box[]): Box[] => {
  const whole = widthOfAll(text)
  const total = lines.reduce((sum, [, , width]) => sum + width, 0)
  const from = (widthOfAll(text.slice(0, span.start)) / whole) * total
  const to = (widthOfAll(text.slice(0, span.end)) / whole) * total
  let passed = 0
  return lines.flatMap(([x, y, width, height]): Box[] => {
    const left = Math.max(0, from - passed)
    const right = Math.min(width, to - passed)
    passed += width
    return right - left > 0.005 ? [[x + left, y, right - left, height]] : []
  })
}
