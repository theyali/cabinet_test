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

  const base = import.meta.env.BASE_URL // '/' or '/repo-name/' depending on hosting
  const resp = await fetch(`${base}order.json`)
  if (!resp.ok) throw new Error(`Код ответа ${resp.status}.`)
  const order = (await resp.json()) as Order
  if (order.invoice?.url.startsWith('/')) {
    order.invoice = { ...order.invoice, url: base + order.invoice.url.slice(1) }
  }
  return { order, source: 'static' }
}
