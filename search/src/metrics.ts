export interface Ranked {
  id: string
  score: number
}

export interface NameResult {
  name: string
  truths: number
  found: Record<number, number>
  hit: Record<number, number>
}

export interface Summary {
  names: number
  hit: Record<number, number>
  recall: Record<number, number>
}

const chooseNone = (group: number, wanted: number, drawn: number): number => {
  let miss = 1
  for (let i = 0; i < drawn; i++) miss *= Math.max(0, group - wanted - i) / (group - i)
  return miss
}

export const gradeRanking = (name: string, ranking: Ranked[], truth: Set<string>, cuts: number[]): NameResult => {
  const found: Record<number, number> = {}
  const hit: Record<number, number> = {}
  const levels = [...new Set(ranking.map(r => r.score))].sort((a, b) => b - a)
  for (const cut of cuts) {
    let room = cut
    let gained = 0
    let miss = 1
    for (const level of levels) {
      if (room <= 0) break
      const tied = ranking.filter(r => r.score === level)
      const right = tied.filter(r => truth.has(r.id)).length
      const drawn = Math.min(room, tied.length)
      gained += (right * drawn) / tied.length
      miss *= chooseNone(tied.length, right, drawn)
      room -= drawn
    }
    found[cut] = gained
    hit[cut] = 1 - miss
  }
  return { name, truths: truth.size, found, hit }
}

export const summarize = (results: NameResult[], cuts: number[]): Summary => {
  const truths = results.reduce((sum, r) => sum + r.truths, 0)
  const over = (pick: (r: NameResult, cut: number) => number, size: number) =>
    Object.fromEntries(cuts.map(cut => [cut, results.reduce((sum, r) => sum + pick(r, cut), 0) / size]))
  return {
    names: results.length,
    hit: over((r, cut) => r.hit[cut], results.length),
    recall: over((r, cut) => r.found[cut], truths),
  }
}

export const bootstrapGap = (a: number[], b: number[], rounds = 4000, seed = 7): [number, number] => {
  let state = seed
  const random = () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 2 ** 32
  }
  const gaps = Array.from({ length: rounds }, () => {
    let sum = 0
    for (let i = 0; i < a.length; i++) {
      const pick = Math.floor(random() * a.length)
      sum += a[pick] - b[pick]
    }
    return sum / a.length
  }).sort((x, y) => x - y)
  return [gaps[Math.floor(rounds * 0.05)], gaps[Math.floor(rounds * 0.95)]]
}
