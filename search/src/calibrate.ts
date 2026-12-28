export interface Calibration {
  slope: number
  offset: number
}

export interface Judged {
  score: number
  right: boolean
}

export const chance = (score: number, { slope, offset }: Calibration): number => 1 / (1 + Math.exp(-(slope * score + offset)))

export const calibrate = (judged: Judged[], rounds = 60): Calibration => {
  let slope = 0.5
  let offset = -5
  for (let round = 0; round < rounds; round++) {
    let gs = 0, go = 0, ss = 1e-6, so = 0, oo = 1e-6
    for (const { score, right } of judged) {
      const p = chance(score, { slope, offset })
      const miss = Number(right) - p
      const w = p * (1 - p)
      gs += miss * score
      go += miss
      ss += w * score * score
      so += w * score
      oo += w
    }
    const det = ss * oo - so * so
    slope += (oo * gs - so * go) / det
    offset += (ss * go - so * gs) / det
  }
  return { slope, offset }
}
