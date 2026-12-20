/**
 * Demo states. The real data (materials/order.json) corresponds to «offer_ready / unpaid».
 * Other scenarios are derived from it so reviewers can see how the page changes.
 */
import type { Order, OrderItem } from './types'
import type { FlowStage, Payment, Stage } from './statuses'

export interface Scenario {
  id: string
  label: string
  stage: Stage
  payment: Payment
  /** For «cancelled»: the stage at which the order was stopped. */
  cancelledAt?: FlowStage
  /** Items with id above this number are shown as not matched yet. */
  matchedUpTo?: number
  invoice: boolean
}

export const SCENARIOS: Scenario[] = [
  { id: 'received', label: 'Заявка получена', stage: 'received', payment: 'not_issued', matchedUpTo: 0, invoice: false },
  { id: 'matching', label: 'Идёт подбор', stage: 'matching', payment: 'not_issued', matchedUpTo: 6, invoice: false },
  { id: 'offer', label: 'Предложение готово', stage: 'offer_ready', payment: 'unpaid', invoice: true },
  { id: 'payment', label: 'Оплата в пути', stage: 'offer_ready', payment: 'awaiting', invoice: true },
  { id: 'fulfillment', label: 'Сборка', stage: 'fulfillment', payment: 'paid', invoice: true },
  { id: 'shipped', label: 'Отгружено', stage: 'shipped', payment: 'paid', invoice: true },
  { id: 'cancelled', label: 'Отменена', stage: 'cancelled', payment: 'void', cancelledAt: 'offer_ready', invoice: false },
]

export const DEFAULT_SCENARIO = 'offer'

const unmatched = (i: OrderItem): OrderItem => ({
  ...i,
  supplierName: null,
  supplierSku: null,
  unitPriceKopecks: null,
  lineTotalKopecks: null,
  shippingEta: null,
  status: 'pending',
})

export function applyScenario(order: Order, s: Scenario): Order {
  const items =
    s.matchedUpTo === undefined
      ? order.items
      : order.items.map((i) => (i.id > s.matchedUpTo! ? unmatched(i) : i))
  const matched = items.filter((i) => i.status === 'matched')
  return {
    ...order,
    items,
    processedCount: matched.length,
    totalCount: items.length,
    totalKopecks: matched.reduce((sum, i) => sum + (i.lineTotalKopecks ?? 0), 0),
    invoice: s.invoice ? order.invoice : null,
  }
}
