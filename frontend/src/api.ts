import type { Order } from './types'

/**
 * Loads the order from the Django API; if the API is unavailable
 * (e.g. static hosting without a backend) falls back to the bundled demo JSON.
 */
export async function loadOrder(number: string): Promise<{ order: Order; source: 'api' | 'static' }> {
  try {
    const resp = await fetch(`/api/orders/${number}/`)
    if (resp.ok && resp.headers.get('content-type')?.includes('application/json')) {
      return { order: (await resp.json()) as Order, source: 'api' }
    }
  } catch {
    // network error — use static data below
  }
  const resp = await fetch(`${import.meta.env.BASE_URL}order.json`)
  if (!resp.ok) throw new Error(`Не удалось загрузить заявку (${resp.status})`)
  return { order: (await resp.json()) as Order, source: 'static' }
}

const rub = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB' })
export const formatKopecks = (k: number) => rub.format(k / 100)
