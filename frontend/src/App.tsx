import { useEffect, useState } from 'react'
import { formatKopecks, loadOrder } from './api'
import type { Order } from './types'
import './App.css'

const ORDER_NUMBER = '853933'

// Skeleton page: verifies the data pipeline end to end. The real buyer UI comes next.
export default function App() {
  const [order, setOrder] = useState<Order | null>(null)
  const [source, setSource] = useState<'api' | 'static' | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadOrder(ORDER_NUMBER)
      .then(({ order, source }) => {
        setOrder(order)
        setSource(source)
      })
      .catch((e: Error) => setError(e.message))
  }, [])

  if (error) return <main className="page"><p role="alert">{error}</p></main>
  if (!order) return <main className="page"><p>Загрузка…</p></main>

  return (
    <main className="page">
      <h1>Заявка №{order.number}</h1>
      <p className="muted">
        Источник данных: {source === 'api' ? 'Django API' : 'статический JSON'} · подобрано{' '}
        {order.processedCount} из {order.totalCount}
      </p>
      <p>Плательщик: {order.payer.name}, ИНН {order.payer.inn}</p>

      <table>
        <thead>
          <tr><th>#</th><th>Позиция заявки</th><th>Товар поставщика</th><th>Кол-во</th><th>Сумма</th></tr>
        </thead>
        <tbody>
          {order.items.map((i) => (
            <tr key={i.id}>
              <td>{i.id}</td>
              <td>{i.clientName}</td>
              <td>{i.supplierName ?? <em>ожидает подбора</em>}</td>
              <td>{i.quantity} {i.unit}</td>
              <td>{i.lineTotalKopecks != null ? formatKopecks(i.lineTotalKopecks) : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <p><strong>Итог по оценённым позициям: {formatKopecks(order.totalKopecks)}</strong></p>
      {order.invoice && (
        <a href={order.invoice.url} download={order.invoice.filename}>Скачать счёт (PDF)</a>
      )}
    </main>
  )
}
