const REMOVED = /[^\u0900-\u097F]|[\u093C\u0964\u0965\u093D]/gu

export const letters = (text: string): string[] => [...text.normalize('NFC').replace(REMOVED, '')]

export const squash = (text: string): string => letters(text).join('')
