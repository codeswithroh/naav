import { writeFileSync } from 'node:fs'

const INK = '#141412'
const PAPER = '#F4F4F1'
const HOT = '#F04E23'

const ring = (x: number, color: string) => `<circle cx="${x}" cy="82" r="38" stroke="${color}"/>`
const stem = (x: number, color: string) => `<path stroke="${color}" d="M${x} 40V135"/>`
const letterA = (x: number, color: string, accent: string) => stem(x + 38, color) + ring(x, accent)
const letterN = (x: number, color: string) => `${stem(x, color)}<path stroke="${color}" d="M${x} 82C${x} 26 ${x + 74} 26 ${x + 74} 82V135"/>`
const letterV = (x: number, color: string) => `<path stroke="${color}" d="M${x} 40L${x + 44} 116L${x + 88} 40"/>`
const headline = (from: number, to: number, color: string) => `<path stroke="${color}" d="M${from} 40H${to}"/>`

const frame = (box: string, width: number, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" fill="none" stroke-width="${width}" role="img" aria-label="Naav">${body}</svg>\n`

const wordmark = (color: string) =>
  frame('18 22 548 116', 30, letterN(60, color) + letterA(205, color, color) + letterA(333, color, HOT) + letterV(424, color) + headline(20, 552, color))

const mark = (color: string) =>
  `<path stroke="${color}" d="M146 40V185M34 40H176"/><circle cx="94" cy="108" r="38" stroke="${HOT}"/>`

const files = {
  'wordmark.svg': wordmark(INK),
  'wordmark-light.svg': wordmark(PAPER),
  'mark.svg': frame('26 18 158 176', 30, mark(INK)),
  'mark-light.svg': frame('26 18 158 176', 30, mark(PAPER)),
  'app-icon.svg': frame('-9 -7 220 220', 30, `<rect x="-9" y="-7" width="220" height="220" rx="50" fill="${INK}"/>${mark(PAPER)}`),
}

for (const [name, svg] of Object.entries(files)) writeFileSync(new URL(name, import.meta.url), svg)
