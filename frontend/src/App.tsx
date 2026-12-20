import { useEffect, useMemo, useState } from 'react'
import { loadOrder } from './api'
import { DemoSwitcher } from './components/DemoSwitcher'
import { ItemsTable } from './components/ItemsTable'
import { PayerCard } from './components/PayerCard'
import { StatusCard } from './components/StatusCard'
import { SummaryCard } from './components/SummaryCard'
import { positions } from './format'
import { applyScenario, DEFAULT_SCENARIO, SCENARIOS } from './scenarios'
import { stageCopy } from './statuses'
import type { Order } from './types'
import './App.css'

const ORDER_NUMBER = '853933'

function readScenario(): string {
  const id = new URLSearchParams(window.location.search).get('state')
  return SCENARIOS.some((s) => s.id === id) ? id! : DEFAULT_SCENARIO
}

export default function App() {
  const [base, setBase] = useState<Order | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [scenarioId, setScenarioId] = useState(readScenario)

  useEffect(() => {
    loadOrder(ORDER_NUMBER)
      .then(({ order }) => setBase(order))
      .catch((e: Error) => setError(e.message))
  }, [])

  useEffect(() => {
    const onPop = () => setScenarioId(readScenario())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const changeScenario = (id: string) => {
    setScenarioId(id)
    const url = new URL(window.location.href)
    if (id === DEFAULT_SCENARIO) url.searchParams.delete('state')
    else url.searchParams.set('state', id)
    window.history.pushState(null, '', url)
  }

  const scenario = SCENARIOS.find((s) => s.id === scenarioId)!
  const order = useMemo(() => (base ? applyScenario(base, scenario) : null), [base, scenario])

  useEffect(() => {
    if (order) document.title = `Заявка №${order.number} — кабинет покупателя`
  }, [order])

  return (
    <>
      <DemoSwitcher value={scenarioId} onChange={changeScenario} />

      <header className="topbar">
        <div className="topbar__inner">
          <span className="brand">
            <span className="brand__mark" aria-hidden>К</span>
            Кабинет покупателя
          </span>
          {order && <span className="topbar__user">{order.payer.name}</span>}
        </div>
      </header>

      <main className="page">
        {error && (
          <p className="card error" role="alert">
            Не удалось загрузить заявку. {error}
          </p>
        )}
        {!order && !error && <p className="loading">Загружаем заявку…</p>}

        {order && (
          <>
            <div className="page__head">
              <h1>Заявка № {order.number}</h1>
              <p className="muted">{positions(order.totalCount)} в заявке</p>
            </div>

            <div className="layout">
              <div className="layout__main">
                <StatusCard
                  stage={scenario.stage}
                  copy={stageCopy(scenario.stage, scenario.payment, order)}
                  awaitingPayment={scenario.payment === 'unpaid' || scenario.payment === 'awaiting'}
                />
                <PayerCard payer={order.payer} invoiceIssued={order.invoice !== null} />
              </div>
              <aside className="layout__side">
                <SummaryCard
                  order={order}
                  stage={scenario.stage}
                  payment={scenario.payment}
                  onReportPayment={() => changeScenario('payment')}
                />
              </aside>
              <div className="layout__full">
                <ItemsTable order={order} stage={scenario.stage} />
              </div>
            </div>
          </>
        )}
      </main>

      <footer className="footer">
        Учебный прототип. Все реквизиты и документы вымышленные, счёт не предназначен для оплаты.
      </footer>
    </>
  )
}
