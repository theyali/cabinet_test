const rubWhole = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0,
})
const rubKopecks = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  minimumFractionDigits: 2,
})

/** 13178600 → «131 786 ₽», 12345 → «123,45 ₽». Kopecks are shown only when present. */
export function formatMoney(kopecks: number): string {
  return kopecks % 100 === 0 ? rubWhole.format(kopecks / 100) : rubKopecks.format(kopecks / 100)
}

const qty = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 3 })
export const formatQty = (n: number, unit: string) => `${qty.format(n)} ${unit}`

/** Russian plural: plural(5, ['позиция', 'позиции', 'позиций']) → «позиций». */
export function plural(n: number, forms: [string, string, string]): string {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return forms[0]
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return forms[1]
  return forms[2]
}

export const positions = (n: number) => `${n} ${plural(n, ['позиция', 'позиции', 'позиций'])}`
