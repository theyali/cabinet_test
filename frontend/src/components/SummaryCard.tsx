import { formatMoney, positions } from '../format'
import { PAYMENT_LABEL, type Payment, type Stage } from '../statuses'
import type { Order } from '../types'

interface Props {
  order: Order
  stage: Stage
  payment: Payment
  /** The status card already shows the main «download» button — keep this one quieter. */
  secondaryDownload?: boolean
}

export function SummaryCard({ order, stage, payment, secondaryDownload }: Props) {
  const pending = order.totalCount - order.processedCount
  const hasPrices = order.processedCount > 0
  const cancelled = stage === 'cancelled'
  const final = stage === 'offer_ready' || stage === 'fulfillment' || stage === 'shipped'

  return (
    <section className="card summary" aria-labelledby="summary-title">
      <h2 id="summary-title" className="eyebrow">
        {cancelled ? 'Сумма предложения' : final ? 'Сумма по счёту' : 'Предварительная сумма'}
      </h2>

      {hasPrices ? (
        <>
          <p className={cancelled ? 'summary__total summary__total--void' : 'summary__total'}>
            {cancelled && <span className="visually-hidden">Не действует: </span>}
            {formatMoney(order.totalKopecks)}
          </p>
          <p className="summary__basis">
            за {order.processedCount} из {positions(order.totalCount)}
          </p>
          {pending > 0 && !cancelled && (
            <p className="summary__note">
              {final
                ? `${pending === 1 ? 'Одна позиция не вошла' : `${positions(pending)} не вошли`} в счёт: её ещё подбираем. Когда подберём — пришлём отдельное предложение, общая стоимость заказа увеличится.`
                : `Сумма вырастет: ещё ${positions(pending)} без цены. Итог станет окончательным, когда подбор завершится.`}
            </p>
          )}
        </>
      ) : (
        <p className="summary__empty">Появится после подбора товаров</p>
      )}

      <dl className="summary__payment">
        <dt>Оплата</dt>
        <dd>
          <span className={`pill pill--${payment}`}>{PAYMENT_LABEL[payment]}</span>
        </dd>
      </dl>

      {order.invoice ? (
        <div className="invoice">
          <a className={secondaryDownload ? 'btn btn--ghost' : 'btn btn--primary'} href={order.invoice.url} download={order.invoice.filename}>
            <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3v12m0 0l-5-5m5 5l5-5M5 21h14" />
            </svg>
            Скачать счёт PDF
          </a>
          <p className="invoice__meta">
            Счёт № {order.invoice.number}
            {payment === 'unpaid' && ' · оплатите по реквизитам в счёте'}
          </p>
          {order.invoice.isTraining && <p className="invoice__training">{order.invoice.note}</p>}
        </div>
      ) : (
        <div className="invoice invoice--disabled">
          <button type="button" className="btn btn--primary" disabled>
            Счёт PDF
          </button>
          <p className="invoice__meta">
            {cancelled ? 'Счёт аннулирован вместе с заявкой' : 'Счёт появится, когда предложение будет готово'}
          </p>
        </div>
      )}
    </section>
  )
}
