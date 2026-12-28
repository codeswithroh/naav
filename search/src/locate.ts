import type { Span } from './types.ts'

export type Box = [x: number, y: number, width: number, height: number]

export const locate = (span: Span, length: number, lines: Box[]): Box[] => {
  const total = lines.reduce((sum, [, , width]) => sum + width, 0)
  const from = (span.start / length) * total
  const to = (span.end / length) * total
  let passed = 0
  return lines.flatMap(([x, y, width, height]): Box[] => {
    const left = Math.max(0, from - passed)
    const right = Math.min(width, to - passed)
    passed += width
    return right - left > 0.005 ? [[x + left, y, right - left, height]] : []
  })
}
