import { formatMoney, formatQty, positions, shortEta } from '../format'
import type { Stage } from '../statuses'
import type { Order, OrderItem } from '../types'

interface Props {
  order: Order
  stage: Stage
  managerEmail: string
}

function pendingText(stage: Stage): { label: string; price: string } {
  if (stage === 'fulfillment' || stage === 'shipped') {
    return { label: 'Не вошла в этот счёт — подберём отдельно', price: 'Не входит в счёт' }
  }
  if (stage === 'offer_ready') {
    return { label: 'Ещё подбираем у поставщиков', price: 'Цена уточняется' }
  }
  return { label: 'Подбираем у поставщиков', price: 'Цена уточняется' }
}

interface RowProps {
  item: OrderItem
  stage: Stage
  highlightPending: boolean
  orderNumber: string
  managerEmail: string
}

function Row({ item, stage, highlightPending, orderNumber, managerEmail }: RowProps) {
  const matched = item.status === 'matched'
  const pending = pendingText(stage)
  const animated = stage === 'received' || stage === 'matching' || stage === 'offer_ready'

  return (
    <tr className={matched ? 'item' : highlightPending ? 'item item--pending' : 'item item--waiting'}>
      <td className="item__num" data-label="№">{item.id}</td>
      <td className="item__product">
        <p className="item__client">
          <span className="item__tag">Ваша позиция</span>
          {item.clientName}
        </p>
        {matched ? (
          <p className="item__supplier">
            <span className="item__arrow" aria-hidden>↳</span>
            <span>
              <span className="visually-hidden">Предложено: </span>
              {item.supplierName}
              {item.supplierSku && <span className="item__sku">арт. {item.supplierSku}</span>}
            </span>
          </p>
        ) : (
          <p className="item__supplier item__supplier--pending">
            <span className={animated ? 'dot dot--pulse' : 'dot'} aria-hidden />
            {pending.label}
          </p>
        )}
        {!matched && highlightPending && (
          <a
            className="item__analog"
            href={`mailto:${managerEmail}?subject=${encodeURIComponent(
              `Заявка №${orderNumber}, позиция ${item.id}: подойдёт аналог`,
            )}&body=${encodeURIComponent(`Позиция ${item.id}: ${item.clientName}\nМожно предложить аналог: `)}`}
          >
            Подойдёт аналог? Напишите менеджеру
          </a>
        )}
      </td>
      <td className="item__qty" data-label="Количество">{formatQty(item.quantity, item.unit)}</td>
      <td className={matched ? 'item__price num' : 'item__price item__price--empty num'} data-label="Цена">
        {item.unitPriceKopecks != null ? formatMoney(item.unitPriceKopecks) : <span className="muted">—</span>}
      </td>
      <td className="item__sum num" data-label="Сумма">
        {item.lineTotalKopecks != null ? (
          formatMoney(item.lineTotalKopecks)
        ) : (
          <span className="muted item__no-price">{pending.price}</span>
        )}
      </td>
      <td className={item.shippingEta ? 'item__eta' : 'item__eta item__eta--empty'} data-label="Отгрузка">
        {item.shippingEta ? (
          <span title={item.shippingEta}>{shortEta(item.shippingEta)}</span>
        ) : (
          <span className="muted">{matched ? 'Уточняется' : '—'}</span>
        )}
      </td>
    </tr>
  )
}

export function ItemsTable({ order, stage, managerEmail }: Props) {
  const pending = order.totalCount - order.processedCount
  const pendingIds = order.items
    .filter((i) => i.status !== 'matched')
    .map((i) => `№${i.id}`)
    .join(', ')

  return (
    <section className="card items" aria-labelledby="items-title">
      <header className="items__head">
        <h2 id="items-title" className="section-title">Товары</h2>
        <p className="items__progress">
          <span>
            Подобрано <strong>{order.processedCount}</strong> из {positions(order.totalCount)}
          </span>
          <span className="progress" aria-hidden>
            <span className="progress__bar" style={{ width: `${(order.processedCount / order.totalCount) * 100}%` }} />
          </span>
        </p>
      </header>
      <p className="items__hint">
        Для каждой строки показана ваша позиция из заявки и товар поставщика, который мы предлагаем. Названия могут отличаться — по
        характеристикам это один и тот же товар.
      </p>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th scope="col">№</th>
              <th scope="col">Позиция заявки → товар поставщика</th>
              <th scope="col">Кол-во</th>
              <th scope="col" className="num">Цена</th>
              <th scope="col" className="num">Сумма</th>
              <th scope="col">Отгрузка</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item) => (
              // Highlight a lagging position only when others are already matched;
              // at the very start every row is pending and that is the normal flow.
              <Row
                key={item.id}
                item={item}
                stage={stage}
                highlightPending={order.processedCount > 0}
                orderNumber={order.number}
                managerEmail={managerEmail}
              />
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={4} className="table__total-label">
                {order.processedCount === 0 ? (
                  <span className="muted">Цены появятся после подбора товаров</span>
                ) : (
                  <>
                    Итого по {order.processedCount} {order.processedCount === 1 ? 'подобранной позиции' : 'подобранным позициям'}
                    {pending > 0 && <span className="muted"> · {pendingIds} не {pending === 1 ? 'входит' : 'входят'} в итог</span>}
                  </>
                )}
              </td>
              <td className="num table__total">{order.processedCount > 0 ? formatMoney(order.totalKopecks) : '—'}</td>
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  )
}
