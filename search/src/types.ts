export interface Reading {
  text: string
  weight: number
}

export interface Page {
  id: string
  readings: Reading[]
}

export interface Span {
  start: number
  end: number
}

export interface Match {
  score: number
  span: Span
}

export interface Hit extends Match {
  id: string
  reading: number
}

export interface Pair {
  truth: string
  read: string
}
