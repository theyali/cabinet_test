/**
 * Demo-only data that materials/order.json does not contain.
 * In production these come from the API: stage history from the order's status log,
 * the manager from the CRM assignment.
 */
import type { FlowStage } from './statuses'

export interface Manager {
  name: string
  role: string
  email: string
  phone: string
}

export const DEMO_MANAGER: Manager = {
  name: 'Анна Смирнова',
  role: 'Менеджер по заявке',
  email: 'manager@example.com',
  phone: '+7 (000) 000-00-00',
}

/** When each stage was reached (fictional dates). */
export const DEMO_STAGE_DATES: Record<FlowStage, string> = {
  received: '2026-12-15T10:12:00+03:00',
  matching: '2026-12-15T11:40:00+03:00',
  offer_ready: '2026-12-16T16:05:00+03:00',
  fulfillment: '2026-12-17T13:20:00+03:00',
  shipped: '2026-12-19T15:30:00+03:00',
}

/** Moment the order was cancelled (scenario «Отменена»). */
export const DEMO_CANCELLED_AT = '2026-12-17T11:45:00+03:00'

/** Moment the buyer reported the payment (scenario «Оплата в пути»). */
export const DEMO_PAYMENT_REPORTED_AT = '2026-12-17T09:15:00+03:00'
