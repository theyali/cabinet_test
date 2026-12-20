/**
 * Buyer-facing status model.
 *
 * Two independent dimensions:
 *  - Stage: how far the company has processed the order (what *we* are doing).
 *  - Payment: the state of the money (what happens with the buyer's invoice).
 * Payment is the gate between «Предложение готово» and «Собираем заказ»,
 * but it is shown separately so the buyer never confuses "processed" with "paid".
 */
import type { Order } from './types'
import { formatMoney, positions } from './format'

/** Stages of the normal flow (shown in the stepper). */
export type FlowStage = 'received' | 'matching' | 'offer_ready' | 'fulfillment' | 'shipped'
/** «cancelled» is a terminal state that can interrupt the flow at any stage before shipping. */
export type Stage = FlowStage | 'cancelled'
export type Payment = 'not_issued' | 'unpaid' | 'awaiting' | 'paid' | 'void'

export const STAGES: { id: FlowStage; label: string }[] = [
  { id: 'received', label: 'Заявка получена' },
  { id: 'matching', label: 'Подбор товаров' },
  { id: 'offer_ready', label: 'Предложение и счёт' },
  { id: 'fulfillment', label: 'Сборка заказа' },
  { id: 'shipped', label: 'Отгрузка' },
]

export const PAYMENT_LABEL: Record<Payment, string> = {
  not_issued: 'Счёт ещё не выставлен',
  unpaid: 'Ожидает оплаты',
  awaiting: 'Проверяем поступление',
  paid: 'Оплачено',
  void: 'Счёт аннулирован',
}

export interface StageCopy {
  title: string
  description: string
  next: string
  /** Set when the buyer has to do something. */
  action?: string
}

const pendingItems = (o: Order) => o.items.filter((i) => i.status !== 'matched')

function etaSummary(o: Order): string {
  const etas = [...new Set(o.items.map((i) => i.shippingEta?.replace(/(\d)\s*-\s*(\d)/g, '$1–$2')).filter(Boolean))] as string[]
  if (etas.length === 0) return 'Срок отгрузки сообщим дополнительно.'
  if (etas.length === 1) return `Срок отгрузки — ${etas[0]}.`
  return `Срок отгрузки зависит от позиции: ${etas.join('; ')}. Сроки указаны у каждой строки.`
}

export function stageCopy(stage: Stage, payment: Payment, o: Order): StageCopy {
  const pending = pendingItems(o)
  const matched = o.processedCount
  switch (stage) {
    case 'received':
      return {
        title: 'Заявка получена',
        description: `Мы получили вашу заявку на ${positions(o.totalCount)}. Менеджер проверяет список и передаёт его в подбор.`,
        next: 'Подберём товары у поставщиков и покажем здесь цены и сроки отгрузки.',
      }
    case 'matching':
      return {
        title: 'Подбираем товары',
        description: `Подобрано ${matched} из ${o.totalCount}. Цены по подобранным позициям уже видны ниже — они предварительные, пока подбор не завершён.`,
        next: 'Когда предложение будет готово, здесь появится счёт на оплату.',
      }
    case 'offer_ready':
      if (payment === 'awaiting') {
        return {
          title: 'Проверяем поступление оплаты',
          description: `Счёт на ${formatMoney(o.totalKopecks)} оплачен с вашей стороны. Ждём, когда деньги поступят на счёт, — обычно это до одного рабочего дня.`,
          next: 'Как только оплата поступит, начнём сборку заказа. Ничего делать не нужно.',
        }
      }
      return {
        title: 'Предложение готово — ожидаем оплату',
        description:
          pending.length > 0
            ? `Подобрали ${matched} из ${o.totalCount} — счёт выставлен на них. ${pending.length === 1 ? 'Оставшуюся позицию ещё подбираем — она не входит' : 'Оставшиеся позиции ещё подбираем — они не входят'} в счёт.`
            : `Подобрали все позиции заявки. Проверьте товары и сроки и оплатите счёт.`,
        next: 'После поступления оплаты начнём сборку заказа. ' + etaSummary(o),
        action: 'Проверьте подобранные товары и оплатите счёт',
      }
    case 'fulfillment':
      return {
        title: 'Собираем заказ',
        description: `Оплата получена. Комплектуем ${positions(matched)} у поставщиков.`,
        next: etaSummary(o),
      }
    case 'cancelled':
      return {
        title: 'Заявка отменена',
        description:
          'Заявку отменили по вашей просьбе. Счёт аннулирован — оплачивать его не нужно. Состав и цены ниже оставлены для справки.',
        next: 'Если заявка снова актуальна, напишите менеджеру: восстановим её или подготовим новое предложение с актуальными ценами.',
      }
    case 'shipped':
      return {
        title: 'Заказ отгружен',
        description: `${positions(matched)} по оплаченному счёту переданы в доставку.`,
        next:
          pending.length > 0
            ? 'По позиции, не вошедшей в счёт, пришлём отдельное предложение.'
            : 'Если что-то не так с доставкой — ответьте на письмо менеджера.',
      }
  }
}
