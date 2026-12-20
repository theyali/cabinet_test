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

const dateShort = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Moscow' })
const dateLong = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Moscow' })

/** «15 дек., 10:12» — for compact places like the stepper. */
export const formatDateShort = (iso: string) => dateShort.format(new Date(iso))
/** «16 декабря в 16:05». */
export function formatDateLong(iso: string): string {
  return dateLong.format(new Date(iso)).replace(', ', ' в ')
}

/** «2-3 рабочих дня после оплаты» → «2–3 раб. дня после оплаты» (keeps the table rows to one line). */
export function shortEta(eta: string): string {
  return eta
    .replace(/(\d)\s*-\s*(\d)/g, '$1–$2')
    .replace(/рабочих\s+(дня|дней|день)/g, 'раб. $1')
}
